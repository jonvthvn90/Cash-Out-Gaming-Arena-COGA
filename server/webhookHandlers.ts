// Stripe Webhook Handlers for Cash Out Gaming Arena

import { getStripeSync, getUncachableStripeClient } from './stripeClient';
import { storage } from './storage';

export class WebhookHandlers {
  static async processWebhook(payload: Buffer, signature: string): Promise<void> {
    if (!Buffer.isBuffer(payload)) {
      throw new Error(
        'STRIPE WEBHOOK ERROR: Payload must be a Buffer. ' +
        'Received type: ' + typeof payload + '. ' +
        'This usually means express.json() parsed the body before reaching this handler. ' +
        'FIX: Ensure webhook route is registered BEFORE app.use(express.json()).'
      );
    }

    const sync = await getStripeSync();
    
    // Parse the event to handle custom logic
    const event = JSON.parse(payload.toString());
    console.log(`Received webhook ${event.id}: ${event.type} for ${event.data.object.id}`);

    // Handle checkout.session.completed for wallet deposits
    if (event.type === 'checkout.session.completed') {
      await this.handleCheckoutComplete(event.data.object);
    }

    // Continue with standard sync processing
    await sync.processWebhook(payload, signature);
  }

  static async handleCheckoutComplete(session: any): Promise<void> {
    try {
      // Check if this is a wallet deposit
      if (session.metadata?.type === 'wallet_deposit') {
        const userId = session.metadata.userId;
        const amountCents = parseInt(session.metadata.amountCents, 10);
        
        if (userId && amountCents > 0) {
          // Credit the user's wallet
          const currentProfile = await storage.getUserProfile(userId);
          const currentBalance = currentProfile?.balance || 0;
          const newBalance = currentBalance + amountCents;
          
          await storage.updateUserProfile(userId, { balance: newBalance });
          
          // Record the transaction
          await storage.createTransaction({
            userId: userId,
            amount: amountCents,
            type: 'deposit',
            status: 'completed',
            description: `Stripe deposit - Session ${session.id}`,
            stripePaymentId: session.payment_intent || session.id,
          });
          
          console.log(`Wallet credited: User ${userId} +${amountCents} cents. New balance: ${newBalance}`);
        }
      }
    } catch (error) {
      console.error('Error processing checkout completion:', error);
    }
  }
}
