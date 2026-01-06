import { db } from "./db";
import * as schema from "@shared/schema";
import { SUPPORTED_GAMES } from "./gameConfig";
import { eq, and, gte, lte, sql } from "drizzle-orm";

const HOURS_AHEAD = 24;
const SCHEDULER_INTERVAL_MS = 30 * 60 * 1000;

function getNextHourTimestamp(): Date {
  const now = new Date();
  const next = new Date(now);
  next.setMinutes(0, 0, 0);
  if (now.getMinutes() > 0 || now.getSeconds() > 0) {
    next.setHours(next.getHours() + 1);
  }
  return next;
}

function getHourlySlots(startHour: Date, count: number): Date[] {
  const slots: Date[] = [];
  for (let i = 0; i < count; i++) {
    const slot = new Date(startHour);
    slot.setHours(slot.getHours() + i);
    slots.push(slot);
  }
  return slots;
}

async function getExistingTournamentSlots(gameId: number, fromTime: Date): Promise<Set<string>> {
  const existing = await db
    .select({ startTime: schema.tournaments.startTime })
    .from(schema.tournaments)
    .where(
      and(
        eq(schema.tournaments.gameId, gameId),
        gte(schema.tournaments.startTime, fromTime)
      )
    );
  
  return new Set(existing.map(t => t.startTime.toISOString()));
}

async function getGameIdByName(gameName: string): Promise<number | null> {
  const games = await db
    .select({ id: schema.games.id, name: schema.games.name })
    .from(schema.games);
  
  const game = games.find(g => 
    g.name.toLowerCase().includes(gameName.toLowerCase()) ||
    gameName.toLowerCase().includes(g.name.toLowerCase())
  );
  
  return game?.id ?? null;
}

async function ensureGamesExist(): Promise<Map<string, number>> {
  const existingGames = await db.select().from(schema.games);
  const gameNameToId = new Map<string, number>();
  
  for (const game of existingGames) {
    gameNameToId.set(game.name.toLowerCase(), game.id);
  }
  
  const gamesToCreate = SUPPORTED_GAMES.filter(
    sg => !existingGames.some(eg => 
      eg.name.toLowerCase() === sg.name.toLowerCase()
    )
  );
  
  if (gamesToCreate.length > 0) {
    const inserted = await db
      .insert(schema.games)
      .values(gamesToCreate.map(g => ({
        name: g.name,
        imageUrl: g.imageUrl,
        description: g.description
      })))
      .returning();
    
    for (const game of inserted) {
      gameNameToId.set(game.name.toLowerCase(), game.id);
    }
    console.log(`[TournamentScheduler] Created ${inserted.length} new games in database`);
  }
  
  const allGames = await db.select().from(schema.games);
  for (const game of allGames) {
    gameNameToId.set(game.name.toLowerCase(), game.id);
  }
  
  return gameNameToId;
}

export async function seedHourlyTournaments(): Promise<number> {
  console.log("[TournamentScheduler] Starting hourly tournament seed...");
  
  const gameNameToId = await ensureGamesExist();
  const nextHour = getNextHourTimestamp();
  const timeSlots = getHourlySlots(nextHour, HOURS_AHEAD);
  
  let created = 0;
  
  for (const supportedGame of SUPPORTED_GAMES) {
    const gameId = gameNameToId.get(supportedGame.name.toLowerCase());
    if (!gameId) {
      console.warn(`[TournamentScheduler] Could not find game ID for ${supportedGame.name}`);
      continue;
    }
    
    const existingSlots = await getExistingTournamentSlots(gameId, nextHour);
    
    const tournamentsToCreate = [];
    
    for (const slot of timeSlots) {
      if (!existingSlots.has(slot.toISOString())) {
        const hourStr = slot.toLocaleTimeString("en-US", { 
          hour: "numeric", 
          minute: "2-digit",
          hour12: true 
        });
        
        tournamentsToCreate.push({
          gameId,
          gameConfigId: supportedGame.id,
          category: supportedGame.category,
          name: `${supportedGame.name} Hourly - ${hourStr}`,
          description: `Join this ${supportedGame.name} tournament! Min 2 players, max 100. Prize pool grows as players join (up to $80). Finish your first match within 1 hour of start time.`,
          prizePool: 500,
          prizePoolBase: 500,
          prizePoolCurrent: 500,
          prizePoolCap: 8000,
          entryFee: 250,
          entryContribution: 75,
          joinCutoffMinutes: 60,
          minPlayers: 2,
          maxPlayers: 100,
          startTime: slot,
          status: "upcoming",
          imageUrl: supportedGame.imageUrl
        });
      }
    }
    
    if (tournamentsToCreate.length > 0) {
      await db.insert(schema.tournaments).values(tournamentsToCreate);
      created += tournamentsToCreate.length;
    }
  }
  
  console.log(`[TournamentScheduler] Created ${created} new hourly tournaments`);
  return created;
}

export async function updateTournamentStatuses(): Promise<void> {
  const now = new Date();
  const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000);
  
  await db
    .update(schema.tournaments)
    .set({ status: "active" })
    .where(
      and(
        eq(schema.tournaments.status, "upcoming"),
        lte(schema.tournaments.startTime, now)
      )
    );
  
  await db
    .update(schema.tournaments)
    .set({ status: "completed" })
    .where(
      and(
        eq(schema.tournaments.status, "active"),
        eq(schema.tournaments.maxPlayers, 2),
        lte(schema.tournaments.startTime, oneHourAgo)
      )
    );
}

export async function expireChallenges(): Promise<number> {
  const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
  
  // Find challenges that should expire
  const expiring = await db
    .select({ id: schema.challenges.id, entryFee: schema.challenges.entryFee })
    .from(schema.challenges)
    .where(
      and(
        eq(schema.challenges.status, "active"),
        lte(schema.challenges.createdAt, oneHourAgo)
      )
    );
  
  if (expiring.length === 0) return 0;
  
  // Process each expiring challenge in a transaction
  for (const challenge of expiring) {
    try {
      await db.transaction(async (tx) => {
        // Check if already expired (idempotent guard)
        const [currentChallenge] = await tx
          .select({ status: schema.challenges.status })
          .from(schema.challenges)
          .where(eq(schema.challenges.id, challenge.id));
        
        if (currentChallenge?.status !== 'active') return;
        
        // Get all entries for this challenge
        const entries = await tx
          .select()
          .from(schema.challengeEntries)
          .where(eq(schema.challengeEntries.challengeId, challenge.id));
        
        // Process refunds and close entries atomically
        for (const entry of entries) {
          // Only refund if no progress made (totalEarned=0 and currentScore=0)
          if ((entry.totalEarned || 0) === 0 && (entry.currentScore || 0) === 0) {
            const refundAmount = challenge.entryFee || 0;
            if (refundAmount > 0) {
              // Check if refund already processed (idempotent guard)
              const existingRefund = await tx
                .select({ id: schema.transactions.id })
                .from(schema.transactions)
                .where(
                  and(
                    eq(schema.transactions.userId, entry.userId),
                    eq(schema.transactions.type, 'refund'),
                    sql`${schema.transactions.description} LIKE ${'%challenge #' + challenge.id + '%'}`
                  )
                )
                .limit(1);
              
              if (existingRefund.length === 0) {
                // Record refund transaction
                await tx.insert(schema.transactions).values({
                  userId: entry.userId,
                  type: 'refund',
                  amount: refundAmount,
                  status: 'completed',
                  description: `Challenge expired - entry fee refund for challenge #${challenge.id}`
                });
                
                // Update balance
                await tx
                  .update(schema.usersExtended)
                  .set({ balance: sql`${schema.usersExtended.balance} + ${refundAmount}` })
                  .where(eq(schema.usersExtended.id, entry.userId));
                
                console.log(`[TournamentScheduler] Refunded $${(refundAmount / 100).toFixed(2)} to user ${entry.userId} for expired challenge ${challenge.id}`);
              }
            }
          }
          
          // Mark entry as completed (closed) with timestamp
          await tx
            .update(schema.challengeEntries)
            .set({ completedAt: new Date() })
            .where(
              and(
                eq(schema.challengeEntries.id, entry.id),
                sql`${schema.challengeEntries.completedAt} IS NULL`
              )
            );
        }
        
        // Mark challenge as expired (all changes atomic)
        await tx
          .update(schema.challenges)
          .set({ status: "expired" })
          .where(eq(schema.challenges.id, challenge.id));
      });
    } catch (err) {
      console.error(`[TournamentScheduler] Failed to expire challenge ${challenge.id}:`, err);
      // Transaction rolled back, will retry next scheduler run
    }
  }
  
  console.log(`[TournamentScheduler] Expired ${expiring.length} challenges`);
  return expiring.length;
}

let schedulerInterval: NodeJS.Timeout | null = null;

export function startTournamentScheduler(): void {
  console.log("[TournamentScheduler] Initializing tournament scheduler...");
  
  // Run initial tasks
  seedHourlyTournaments().catch(err => {
    console.error("[TournamentScheduler] Initial seed failed:", err);
  });
  
  expireChallenges().catch(err => {
    console.error("[TournamentScheduler] Initial challenge expiration failed:", err);
  });
  
  schedulerInterval = setInterval(async () => {
    try {
      await seedHourlyTournaments();
      await updateTournamentStatuses();
      await expireChallenges();
    } catch (err) {
      console.error("[TournamentScheduler] Scheduled run failed:", err);
    }
  }, SCHEDULER_INTERVAL_MS);
  
  console.log(`[TournamentScheduler] Scheduler started, running every ${SCHEDULER_INTERVAL_MS / 60000} minutes`);
}

export function stopTournamentScheduler(): void {
  if (schedulerInterval) {
    clearInterval(schedulerInterval);
    schedulerInterval = null;
    console.log("[TournamentScheduler] Scheduler stopped");
  }
}
