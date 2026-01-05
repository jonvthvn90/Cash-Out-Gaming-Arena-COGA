// Stripe Service for Cash Out Gaming Arena
// Handles deposits, withdrawals, and Cash App Pay

import { getUncachableStripeClient, getStripePublishableKey } from './stripeClient';
import { db } from './db';
import { sql } from 'drizzle-orm';

export class StripeService {
  // Create customer in Stripe
  async createCustomer(email: string, userId: string) {
    const stripe = await getUncachableStripeClient();
    return await stripe.customers.create({
      email,
      metadata: { userId },
    });
  }

  // Create checkout session for wallet deposit with Cash App Pay support
  async createDepositSession(
    customerId: string, 
    amount: number,
    userId: string,
    successUrl: string, 
    cancelUrl: string
  ) {
    const stripe = await getUncachableStripeClient();
    return await stripe.checkout.sessions.create({
      customer: customerId,
      payment_method_types: ['card', 'cashapp'], // Card and Cash App Pay
      line_items: [{
        price_data: {
          currency: 'usd',
          product_data: {
            name: 'Wallet Deposit',
            description: 'Add funds to your Cash Out Gaming Arena wallet',
          },
          unit_amount: amount, // Amount in cents
        },
        quantity: 1,
      }],
      mode: 'payment',
      success_url: successUrl,
      cancel_url: cancelUrl,
      metadata: {
        type: 'wallet_deposit',
        userId: userId, // Actual user ID for webhook reconciliation
        amountCents: String(amount),
      },
    });
  }

  // Create payment intent for direct Cash App Pay
  async createCashAppPayment(customerId: string, amount: number, userId: string) {
    const stripe = await getUncachableStripeClient();
    return await stripe.paymentIntents.create({
      amount,
      currency: 'usd',
      customer: customerId,
      payment_method_types: ['cashapp'],
      metadata: {
        type: 'wallet_deposit',
        userId: userId, // Actual user ID for webhook reconciliation
        amountCents: String(amount),
      },
    });
  }

  // Get publishable key for frontend
  async getPublishableKey() {
    return await getStripePublishableKey();
  }

  // Retrieve checkout session to verify payment
  async retrieveSession(sessionId: string) {
    const stripe = await getUncachableStripeClient();
    return await stripe.checkout.sessions.retrieve(sessionId);
  }

  // Query products from stripe schema
  async getProduct(productId: string) {
    const result = await db.execute(
      sql`SELECT * FROM stripe.products WHERE id = ${productId}`
    );
    return result.rows[0] || null;
  }

  // List products with prices
  async listProductsWithPrices(active = true, limit = 20, offset = 0) {
    const result = await db.execute(
      sql`
        WITH paginated_products AS (
          SELECT id, name, description, metadata, active
          FROM stripe.products
          WHERE active = ${active}
          ORDER BY id
          LIMIT ${limit} OFFSET ${offset}
        )
        SELECT 
          p.id as product_id,
          p.name as product_name,
          p.description as product_description,
          p.active as product_active,
          p.metadata as product_metadata,
          pr.id as price_id,
          pr.unit_amount,
          pr.currency,
          pr.recurring,
          pr.active as price_active
        FROM paginated_products p
        LEFT JOIN stripe.prices pr ON pr.product = p.id AND pr.active = true
        ORDER BY p.id, pr.unit_amount
      `
    );
    return result.rows;
  }
}

export const stripeService = new StripeService();
