import { storage } from './storage';
import { getBrawlStarsPlayer } from './gameStatsService';
import { db } from './db';
import { playerStatsCache, matchStatsSnapshot, linkedAccounts, matches, challengeEntries, challenges, games } from '@shared/schema';
import { eq, and, inArray } from 'drizzle-orm';

// Map database game names (exact case) to gameConfig string IDs
const GAME_NAME_TO_ID: Record<string, string> = {
  'Fortnite': 'fortnite',
  'Call of Duty: Warzone': 'warzone',
  'League of Legends': 'lol',
  'Valorant': 'valorant',
  'Madden NFL': 'madden',
  'NBA 2K': 'nba2k',
  'EA FC': 'eafc',
  'MLB The Show': 'mlbtheshow',
  'Street Fighter 6': 'streetfighter',
  'Mortal Kombat 1': 'mortalkombat',
  'PUBG': 'pubg',
  'Counter-Strike 2': 'cs2',
  'Call of Duty Series': 'cod',
  'Dota 2': 'dota2',
  'Rocket League': 'rocketleague',
  'Brawl Stars': 'brawlstars',
  'Battlefield 6': 'battlefield',
  'Rainbow Six Siege': 'rainbow6',
};

export async function getGameConfigId(numericGameId: number): Promise<string | null> {
  const game = await db.select().from(games).where(eq(games.id, numericGameId)).limit(1);
  if (!game.length) return null;
  
  // Use exact name match from mapping
  return GAME_NAME_TO_ID[game[0].name] || null;
}

export function getGameConfigIdFromName(gameName: string): string | null {
  return GAME_NAME_TO_ID[gameName] || null;
}

const POLLING_INTERVAL = 60 * 1000; // Poll every minute for active matches
let isPolling = false;

interface GamePlatformMapping {
  [gameId: string]: string[]; // Which platforms can track stats for this game
}

const GAME_PLATFORM_MAPPINGS: GamePlatformMapping = {
  'brawlstars': ['supercell'],
  'lol': ['riot'],
  'valorant': ['riot'],
  'cs2': ['steam'],
  'dota2': ['steam'],
  'cod': ['activision'],
  'warzone': ['activision'],
  'fortnite': ['epic'],
  'rocketleague': ['steam', 'epic', 'psn', 'xbox'],
  'madden': ['psn', 'xbox'],
  'nba2k': ['psn', 'xbox'],
  'eafc': ['psn', 'xbox'],
  'sf6': ['psn', 'xbox', 'steam'],
  'mk1': ['psn', 'xbox', 'steam'],
};

export async function fetchPlayerStats(userId: string, gameId: string): Promise<any | null> {
  const userLinkedAccounts = await db.select().from(linkedAccounts).where(eq(linkedAccounts.userId, userId));
  
  if (!userLinkedAccounts.length) {
    console.log(`[StatsTracker] No linked accounts for user ${userId}`);
    return null;
  }

  const platformsForGame = GAME_PLATFORM_MAPPINGS[gameId] || [];
  const relevantAccount = userLinkedAccounts.find(acc => platformsForGame.includes(acc.platform));

  if (!relevantAccount) {
    console.log(`[StatsTracker] No linked account for game ${gameId}, user ${userId}`);
    return null;
  }

  // Currently only Brawl Stars has API implementation
  // Other games require screenshot/twitch verification or future API integration
  if (gameId === 'brawlstars' && relevantAccount.platform === 'supercell') {
    const stats = await getBrawlStarsPlayer(relevantAccount.platformUserId);
    if (stats) {
      await upsertPlayerStatsCache(userId, relevantAccount.platform, relevantAccount.platformUserId, gameId, stats.stats);
      return stats;
    }
  }

  // For games without API support, return null - these require manual verification
  console.log(`[StatsTracker] No API support for game ${gameId}, manual verification required`);
  return null;
}

async function upsertPlayerStatsCache(
  userId: string, 
  platform: string, 
  platformPlayerId: string, 
  gameId: string, 
  stats: Record<string, any>
): Promise<void> {
  const existing = await db.select().from(playerStatsCache)
    .where(and(
      eq(playerStatsCache.userId, userId),
      eq(playerStatsCache.gameId, gameId)
    )).limit(1);

  const wins = stats.wins || stats.soloVictories || stats.victories3v3 || 0;
  const kills = stats.kills || 0;
  const score = stats.trophies || stats.score || stats.points || 0;
  const losses = stats.losses || 0;
  const deaths = stats.deaths || 0;

  if (existing.length > 0) {
    await db.update(playerStatsCache)
      .set({ stats, wins, kills, score, losses, deaths, lastUpdated: new Date() })
      .where(eq(playerStatsCache.id, existing[0].id));
  } else {
    await db.insert(playerStatsCache).values({
      userId,
      platform,
      platformPlayerId,
      gameId,
      stats,
      wins,
      kills,
      score,
      losses,
      deaths,
    });
  }
}

export async function captureMatchStartSnapshot(matchId: number, userId: string, gameId: string): Promise<boolean> {
  // Check if start snapshot already exists (idempotent)
  const existingSnapshot = await db.select().from(matchStatsSnapshot)
    .where(and(
      eq(matchStatsSnapshot.matchId, matchId),
      eq(matchStatsSnapshot.userId, userId),
      eq(matchStatsSnapshot.snapshotType, 'start')
    )).limit(1);
  
  if (existingSnapshot.length > 0) {
    console.log(`[StatsTracker] Start snapshot already exists for match ${matchId}, user ${userId}`);
    return true;
  }

  const stats = await fetchPlayerStats(userId, gameId);
  if (!stats) return false;

  const userLinkedAccounts = await db.select().from(linkedAccounts).where(eq(linkedAccounts.userId, userId));
  const platformsForGame = GAME_PLATFORM_MAPPINGS[gameId] || [];
  const relevantAccount = userLinkedAccounts.find(acc => platformsForGame.includes(acc.platform));
  
  if (!relevantAccount) return false;

  await db.insert(matchStatsSnapshot).values({
    matchId,
    userId,
    snapshotType: 'start',
    platform: relevantAccount.platform,
    platformPlayerId: relevantAccount.platformUserId,
    gameId,
    stats: stats.stats,
    wins: stats.stats.wins || stats.stats.soloVictories || stats.stats.victories3v3 || 0,
    kills: stats.stats.kills || 0,
    score: stats.stats.trophies || stats.stats.score || 0,
  });

  console.log(`[StatsTracker] Captured start snapshot for match ${matchId}, user ${userId}`);
  return true;
}

export async function captureMatchEndSnapshot(matchId: number, userId: string, gameId: string): Promise<boolean> {
  // Check if start snapshot exists - required for comparison
  const startSnapshot = await db.select().from(matchStatsSnapshot)
    .where(and(
      eq(matchStatsSnapshot.matchId, matchId),
      eq(matchStatsSnapshot.userId, userId),
      eq(matchStatsSnapshot.snapshotType, 'start')
    )).limit(1);
  
  if (startSnapshot.length === 0) {
    console.log(`[StatsTracker] No start snapshot for match ${matchId}, user ${userId} - cannot capture end snapshot`);
    return false;
  }

  // Check if end snapshot already exists (idempotent)
  const existingEndSnapshot = await db.select().from(matchStatsSnapshot)
    .where(and(
      eq(matchStatsSnapshot.matchId, matchId),
      eq(matchStatsSnapshot.userId, userId),
      eq(matchStatsSnapshot.snapshotType, 'end')
    )).limit(1);
  
  if (existingEndSnapshot.length > 0) {
    console.log(`[StatsTracker] End snapshot already exists for match ${matchId}, user ${userId}`);
    return true;
  }

  const stats = await fetchPlayerStats(userId, gameId);
  if (!stats) return false;

  const userLinkedAccounts = await db.select().from(linkedAccounts).where(eq(linkedAccounts.userId, userId));
  const platformsForGame = GAME_PLATFORM_MAPPINGS[gameId] || [];
  const relevantAccount = userLinkedAccounts.find(acc => platformsForGame.includes(acc.platform));
  
  if (!relevantAccount) return false;

  await db.insert(matchStatsSnapshot).values({
    matchId,
    userId,
    snapshotType: 'end',
    platform: relevantAccount.platform,
    platformPlayerId: relevantAccount.platformUserId,
    gameId,
    stats: stats.stats,
    wins: stats.stats.wins || stats.stats.soloVictories || stats.stats.victories3v3 || 0,
    kills: stats.stats.kills || 0,
    score: stats.stats.trophies || stats.stats.score || 0,
  });

  console.log(`[StatsTracker] Captured end snapshot for match ${matchId}, user ${userId}`);
  return true;
}

export async function determineMatchWinner(matchId: number): Promise<{ winnerId: string | null; player1Score: number; player2Score: number }> {
  const snapshots = await db.select().from(matchStatsSnapshot)
    .where(eq(matchStatsSnapshot.matchId, matchId));

  const startSnapshots = snapshots.filter(s => s.snapshotType === 'start');
  const endSnapshots = snapshots.filter(s => s.snapshotType === 'end');

  if (startSnapshots.length < 2 || endSnapshots.length < 2) {
    console.log(`[StatsTracker] Incomplete snapshots for match ${matchId}`);
    return { winnerId: null, player1Score: 0, player2Score: 0 };
  }

  const playerScores: { [userId: string]: number } = {};

  for (const endSnap of endSnapshots) {
    const startSnap = startSnapshots.find(s => s.userId === endSnap.userId);
    if (!startSnap) continue;

    const winsDelta = (endSnap.wins || 0) - (startSnap.wins || 0);
    const killsDelta = (endSnap.kills || 0) - (startSnap.kills || 0);
    const scoreDelta = (endSnap.score || 0) - (startSnap.score || 0);
    
    playerScores[endSnap.userId] = winsDelta * 100 + killsDelta * 10 + scoreDelta;
  }

  const userIds = Object.keys(playerScores);
  if (userIds.length < 2) {
    return { winnerId: null, player1Score: 0, player2Score: 0 };
  }

  const [player1Id, player2Id] = userIds;
  const player1Score = playerScores[player1Id] || 0;
  const player2Score = playerScores[player2Id] || 0;

  let winnerId: string | null = null;
  if (player1Score > player2Score) {
    winnerId = player1Id;
  } else if (player2Score > player1Score) {
    winnerId = player2Id;
  }

  console.log(`[StatsTracker] Match ${matchId} scores: P1=${player1Score}, P2=${player2Score}, winner=${winnerId}`);
  return { winnerId, player1Score, player2Score };
}

async function creditWallet(userId: string, amount: number): Promise<void> {
  const currentProfile = await storage.getUserProfile(userId);
  const currentBalance = currentProfile?.balance || 0;
  const newBalance = currentBalance + amount;
  await storage.updateUserProfile(userId, { balance: newBalance });
}

export async function processMatchPayout(matchId: number, winnerId: string, wagerAmount: number): Promise<boolean> {
  // Platform fee was already deducted at match creation, so winner gets full pot (both players' wagers)
  const winnings = wagerAmount * 2;

  try {
    await creditWallet(winnerId, winnings);
    await storage.createTransaction({
      userId: winnerId,
      type: 'winnings',
      amount: winnings,
      status: 'completed',
      description: `1v1 match #${matchId} winnings`,
    });

    console.log(`[StatsTracker] Processed payout for match ${matchId}: ${winnings} cents to ${winnerId}`);
    return true;
  } catch (error) {
    console.error(`[StatsTracker] Failed to process payout for match ${matchId}:`, error);
    return false;
  }
}

export async function updateChallengeProgress(userId: string, gameId: string): Promise<void> {
  const stats = await fetchPlayerStats(userId, gameId);
  if (!stats) return;

  const userEntries = await db.select({
    entry: challengeEntries,
    challenge: challenges,
  }).from(challengeEntries)
    .innerJoin(challenges, eq(challengeEntries.challengeId, challenges.id))
    .where(and(
      eq(challengeEntries.userId, userId),
      eq(challenges.gameId, gameId)
    ));

  for (const { entry, challenge } of userEntries) {
    const metricValue = getMetricValue(stats.stats, challenge.metric);
    if (metricValue === null) continue;

    let totalEarned = entry.totalEarned || 0;
    const updates: Partial<typeof entry> = { currentScore: metricValue };

    if (!entry.tier1Completed && metricValue >= challenge.tier1Target) {
      updates.tier1Completed = true;
      totalEarned += 500; // $5
      await creditWallet(userId, 500);
      await storage.createTransaction({ userId, type: 'winnings', amount: 500, status: 'completed', description: `Challenge tier 1 completed` });
    }
    if (!entry.tier2Completed && metricValue >= challenge.tier2Target) {
      updates.tier2Completed = true;
      totalEarned += 1000; // $10
      await creditWallet(userId, 1000);
      await storage.createTransaction({ userId, type: 'winnings', amount: 1000, status: 'completed', description: `Challenge tier 2 completed` });
    }
    if (!entry.tier3Completed && metricValue >= challenge.tier3Target) {
      updates.tier3Completed = true;
      totalEarned += 2000; // $20
      await creditWallet(userId, 2000);
      await storage.createTransaction({ userId, type: 'winnings', amount: 2000, status: 'completed', description: `Challenge tier 3 completed` });
    }
    if (!entry.tier4Completed && metricValue >= challenge.tier4Target) {
      updates.tier4Completed = true;
      totalEarned += 5000; // $50
      await creditWallet(userId, 5000);
      await storage.createTransaction({ userId, type: 'winnings', amount: 5000, status: 'completed', description: `Challenge tier 4 completed` });
    }

    updates.totalEarned = totalEarned;
    await db.update(challengeEntries).set(updates).where(eq(challengeEntries.id, entry.id));
  }
}

function getMetricValue(stats: Record<string, any>, metric: string): number | null {
  const metricMappings: Record<string, string[]> = {
    'kills': ['kills', 'totalKills', 'eliminations'],
    'wins': ['wins', 'victories', 'soloVictories', 'victories3v3'],
    'score': ['score', 'trophies', 'points', 'rating'],
    'xp': ['xp', 'experience', 'expLevel'],
  };

  const keys = metricMappings[metric] || [metric];
  for (const key of keys) {
    if (stats[key] !== undefined) {
      return stats[key];
    }
  }
  return null;
}

// Games that have API support for automatic stat tracking
const API_SUPPORTED_GAMES = ['brawlstars'];

export async function pollActiveMatches(): Promise<void> {
  if (isPolling) return;
  isPolling = true;

  try {
    const allMatches = await storage.getMatches();
    const activeMatches = allMatches.filter(m => m.status === 'in_progress');
    console.log(`[StatsTracker] Polling ${activeMatches.length} active matches`);

    for (const match of activeMatches) {
      // match.game is populated via Drizzle relations
      if (!match.game) {
        console.log(`[StatsTracker] Match ${match.id} missing game data`);
        continue;
      }

      // Use centralized game ID mapping
      const gameConfigId = getGameConfigIdFromName(match.game.name);
      
      // Only poll for games that have API support
      if (!gameConfigId || !API_SUPPORTED_GAMES.includes(gameConfigId)) {
        continue;
      }
      
      if (match.player1Id) {
        await fetchPlayerStats(match.player1Id, gameConfigId);
      }
      if (match.player2Id) {
        await fetchPlayerStats(match.player2Id, gameConfigId);
      }
    }
  } catch (error) {
    console.error('[StatsTracker] Polling error:', error);
  } finally {
    isPolling = false;
  }
}

export function startStatsPolling(): void {
  console.log('[StatsTracker] Starting stats polling service...');
  setInterval(pollActiveMatches, POLLING_INTERVAL);
  pollActiveMatches();
}

export async function getPlayerStatsForGame(userId: string, gameId: string): Promise<any | null> {
  const cached = await db.select().from(playerStatsCache)
    .where(and(
      eq(playerStatsCache.userId, userId),
      eq(playerStatsCache.gameId, gameId)
    )).limit(1);

  if (cached.length > 0) {
    return cached[0];
  }
  return await fetchPlayerStats(userId, gameId);
}

export async function verifyLinkedAccountHasStats(userId: string, gameId: string): Promise<{ hasStats: boolean; message: string; supportsAutoTracking: boolean }> {
  // Check if this game supports automatic stat tracking
  const supportsAutoTracking = API_SUPPORTED_GAMES.includes(gameId);
  
  if (!supportsAutoTracking) {
    return { 
      hasStats: false, 
      supportsAutoTracking: false,
      message: 'This game requires screenshot/Twitch verification - automatic stat tracking not available' 
    };
  }
  
  const stats = await fetchPlayerStats(userId, gameId);
  if (stats) {
    return { hasStats: true, supportsAutoTracking: true, message: 'Player stats found and cached' };
  }
  
  const userLinkedAccounts = await db.select().from(linkedAccounts).where(eq(linkedAccounts.userId, userId));
  const platformsForGame = GAME_PLATFORM_MAPPINGS[gameId] || [];
  
  if (!userLinkedAccounts.length) {
    return { hasStats: false, supportsAutoTracking: true, message: 'No gaming accounts linked' };
  }
  
  const hasRelevantPlatform = userLinkedAccounts.some(acc => platformsForGame.includes(acc.platform));
  if (!hasRelevantPlatform) {
    return { hasStats: false, supportsAutoTracking: true, message: `Link a ${platformsForGame.join(' or ')} account to track stats for this game` };
  }
  
  return { hasStats: false, supportsAutoTracking: true, message: 'Unable to fetch stats - API may be unavailable' };
}

export function isGameSupported(gameId: string): boolean {
  return API_SUPPORTED_GAMES.includes(gameId);
}
