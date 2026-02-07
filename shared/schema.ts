import { pgTable, text, serial, integer, boolean, timestamp, jsonb, varchar } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations, sql } from "drizzle-orm";
import { users } from "./models/auth";

export * from "./models/auth";

// Users table extension for roles and profiles
export const usersExtended = pgTable("users_extended", {
  id: text("id").primaryKey(), // Matches authUsers.id
  role: text("role").default("player").notNull(), // 'player', 'admin'
  bio: text("bio"),
  avatarUrl: text("avatar_url"),
  twitterHandle: varchar("twitter_handle", { length: 50 }),
  discordId: varchar("discord_id", { length: 50 }),
  instagramHandle: varchar("instagram_handle", { length: 50 }),
  tiktokHandle: varchar("tiktok_handle", { length: 50 }),
  xp: integer("xp").default(0),
  // Game platform linking for API integration
  psnId: varchar("psn_id", { length: 50 }),
  xboxGamertag: varchar("xbox_gamertag", { length: 50 }),
  steamId: varchar("steam_id", { length: 50 }),
  epicGamesId: varchar("epic_games_id", { length: 50 }),
  riotId: varchar("riot_id", { length: 50 }),
  activisionId: varchar("activision_id", { length: 50 }),
  balance: integer("balance").default(0), // User wallet balance for bets/wagers
  stripeCustomerId: varchar("stripe_customer_id", { length: 255 }), // Stripe customer ID for payments
});

export const insertUserExtendedSchema = createInsertSchema(usersExtended);
export type UserExtended = typeof usersExtended.$inferSelect;

// Linked Gaming Accounts - OAuth/verification based account linking
export const linkedAccounts = pgTable("linked_accounts", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull(),
  platform: text("platform").notNull(), // 'steam', 'epic', 'psn', 'xbox', 'riot', 'activision'
  platformUserId: text("platform_user_id").notNull(), // The ID from the platform
  platformUsername: text("platform_username"), // Display name on the platform
  verificationCode: text("verification_code"), // For manual verification
  verificationStatus: text("verification_status").default("pending").notNull(), // 'pending', 'verified', 'failed'
  accessToken: text("access_token"), // OAuth access token (encrypted)
  refreshToken: text("refresh_token"), // OAuth refresh token (encrypted)
  tokenExpiry: timestamp("token_expiry"),
  linkedAt: timestamp("linked_at").defaultNow(),
  verifiedAt: timestamp("verified_at"),
});

export const insertLinkedAccountSchema = createInsertSchema(linkedAccounts).omit({ id: true });
export type LinkedAccount = typeof linkedAccounts.$inferSelect;
export type InsertLinkedAccount = z.infer<typeof insertLinkedAccountSchema>;

// Gaming platforms configuration - OAuth login only (like Repeat.gg)
// Games with API-based stats (no OAuth needed): brawlstars (uses player tag), marvelrivals (uses username)
export const GAMING_PLATFORMS = [
  { id: 'steam', name: 'Steam', hasOAuth: true, icon: 'steam', authUrl: '/auth/steam', games: ['cs2', 'dota2', 'pubg'] },
  { id: 'epic', name: 'Epic Games', hasOAuth: true, icon: 'epic', authUrl: '/auth/epic', games: ['fortnite', 'rocketleague'] },
  { id: 'xbox', name: 'Xbox Live', hasOAuth: true, icon: 'xbox', authUrl: '/auth/xbox', games: ['cod', 'warzone', 'madden', 'nba2k', 'eafc', 'battlefield6'] },
  { id: 'riot', name: 'Riot Games', hasOAuth: true, icon: 'riot', authUrl: '/auth/riot', games: ['lol', 'valorant'] },
] as const;

export type GamingPlatform = typeof GAMING_PLATFORMS[number]['id'];

// Wallet Transactions
export const transactions = pgTable("transactions", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull(),
  type: text("type").notNull(), // 'deposit', 'withdrawal', 'wager', 'winnings', 'refund'
  amount: integer("amount").notNull(), // Amount in cents
  status: text("status").notNull().default("pending"), // 'pending', 'completed', 'failed'
  description: text("description"),
  stripePaymentId: varchar("stripe_payment_id", { length: 255 }),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertTransactionSchema = createInsertSchema(transactions);
export type Transaction = typeof transactions.$inferSelect;
export type InsertTransaction = z.infer<typeof insertTransactionSchema>;

// Games
export const games = pgTable("games", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  imageUrl: text("image_url").notNull(),
  description: text("description"),
});

// Competition Rules - Rules from 1v1Me, Players Lounge, Repeat.gg, Checkmate Gaming
export const competitionRules = pgTable("competition_rules", {
  id: serial("id").primaryKey(),
  organizer: text("organizer").notNull(), // '1v1me', 'playerslounge', 'repeatgg', 'checkmategaming'
  gameId: text("game_id").notNull(), // References game config id
  format: text("format").notNull(), // '1v1', '2v2', 'tournament', 'ladder'
  title: text("title").notNull(),
  description: text("description"),
  eligibility: jsonb("eligibility"), // Age, region, account requirements
  matchSettings: jsonb("match_settings"), // Game-specific settings
  scoringRules: jsonb("scoring_rules"), // How winners are determined
  disputeProcess: jsonb("dispute_process"), // How disputes are handled
  prizeInfo: jsonb("prize_info"), // Prize structure
  version: integer("version").default(1),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertCompetitionRulesSchema = createInsertSchema(competitionRules);
export type CompetitionRule = typeof competitionRules.$inferSelect;
export type InsertCompetitionRule = z.infer<typeof insertCompetitionRulesSchema>;

// Matches (1v1)
export const matches = pgTable("matches", {
  id: serial("id").primaryKey(),
  gameId: integer("game_id").notNull(),
  player1Id: text("player1_id").notNull(), 
  player2Id: text("player2_id"), 
  wagerAmount: integer("wager_amount").default(0),
  status: text("status").notNull().default("open"), // open, in_progress, completed, disputed
  winnerId: text("winner_id"),
  scorePlayer1: integer("score_player1").default(0),
  scorePlayer2: integer("score_player2").default(0),
  twitchUrl: text("twitch_url"), // Added for streaming
  createdAt: timestamp("created_at").defaultNow(),
});

export const matchesRelations = relations(matches, ({ one, many }) => ({
  game: one(games, {
    fields: [matches.gameId],
    references: [games.id],
  }),
  player1: one(users, {
    fields: [matches.player1Id],
    references: [users.id],
  }),
  player2: one(users, {
    fields: [matches.player2Id],
    references: [users.id],
  }),
  bets: many(bets),
}));

// Bets on matches or tournaments
export const bets = pgTable("bets", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull(),
  matchId: integer("match_id"),
  tournamentId: integer("tournament_id"),
  predictedWinnerId: text("predicted_winner_id").notNull(),
  amount: integer("amount").notNull(),
  status: text("status").notNull().default("pending"), // pending, won, lost
  createdAt: timestamp("created_at").defaultNow(),
});

// Tournaments
export const tournaments = pgTable("tournaments", {
  id: serial("id").primaryKey(),
  gameId: integer("game_id").notNull(),
  gameConfigId: text("game_config_id"), // References gameConfig.id for category lookup
  name: text("name").notNull(),
  description: text("description"),
  category: text("category"), // sports, fighting, battle_royale, tactical_shooter, moba, racing, other
  prizePool: integer("prize_pool").notNull().default(500), // Legacy field, use prizePoolCurrent instead
  prizePoolBase: integer("prize_pool_base").notNull().default(500), // Base $5 seeded from platform reserve (500 cents)
  prizePoolCurrent: integer("prize_pool_current").notNull().default(500), // Dynamic prize pool that grows as players join
  prizePoolCap: integer("prize_pool_cap").notNull().default(8000), // Max $80 prize pool (8000 cents)
  entryFee: integer("entry_fee").notNull().default(50), // $0.50 entry fee in cents
  entryContribution: integer("entry_contribution").notNull().default(75), // Amount each entry adds to prize pool (75 cents)
  startTime: timestamp("start_time").notNull(),
  joinCutoffMinutes: integer("join_cutoff_minutes").notNull().default(60), // Players must finish first match within this time
  status: text("status").notNull().default("upcoming"), 
  minPlayers: integer("min_players").notNull().default(2), // Minimum 2 players to start
  maxPlayers: integer("max_players").notNull().default(100), // Cap at 100 players
  twitchUrl: text("twitch_url"), // Added for streaming
  imageUrl: text("image_url"), // Tournament banner image
});

// Platform Reserve - Tracks profit recycled to fund tournament base pools
export const platformReserve = pgTable("platform_reserve", {
  id: serial("id").primaryKey(),
  balance: integer("balance").notNull().default(0), // Current reserve balance in cents
  totalDeposited: integer("total_deposited").notNull().default(0), // Total profit deposited
  totalWithdrawn: integer("total_withdrawn").notNull().default(0), // Total used to fund tournaments
  updatedAt: timestamp("updated_at").defaultNow(),
});

export type PlatformReserve = typeof platformReserve.$inferSelect;

// Tournament Finance Ledger - Tracks inflows/outflows per tournament
export const tournamentFinanceLedger = pgTable("tournament_finance_ledger", {
  id: serial("id").primaryKey(),
  tournamentId: integer("tournament_id").notNull(),
  type: text("type").notNull(), // 'base_seed', 'entry_contribution', 'surplus_to_reserve', 'prize_payout'
  amount: integer("amount").notNull(), // Amount in cents
  description: text("description"),
  createdAt: timestamp("created_at").defaultNow(),
});

export type TournamentFinanceLedger = typeof tournamentFinanceLedger.$inferSelect;

export const tournamentsRelations = relations(tournaments, ({ one, many }) => ({
  game: one(games, {
    fields: [tournaments.gameId],
    references: [games.id],
  }),
  bets: many(bets),
}));

export const tournamentParticipants = pgTable("tournament_participants", {
  id: serial("id").primaryKey(),
  tournamentId: integer("tournament_id").notNull(),
  userId: text("user_id").notNull(),
  joinedAt: timestamp("joined_at").defaultNow(),
});

// Challenges - Tiered progression challenges with AI-generated goals
export const challenges = pgTable("challenges", {
  id: serial("id").primaryKey(),
  gameId: text("game_id").notNull(), // References gameConfig id (string)
  name: text("name").notNull(),
  description: text("description"),
  metric: text("metric").notNull(), // 'kills', 'xp', 'points', 'score'
  entryFee: integer("entry_fee").notNull().default(300), // $3 entry fee
  // Tier targets (AI-generated goals for each tier)
  tier1Target: integer("tier1_target").notNull(), // Target for $5 prize
  tier2Target: integer("tier2_target").notNull(), // Target for $10 prize
  tier3Target: integer("tier3_target").notNull(), // Target for $20 prize
  tier4Target: integer("tier4_target").notNull(), // Target for $50 prize
  // Tier descriptions (AI-generated challenge descriptions)
  tier1Description: text("tier1_description"),
  tier2Description: text("tier2_description"),
  tier3Description: text("tier3_description"),
  tier4Description: text("tier4_description"),
  status: text("status").notNull().default("active"), // 'active', 'inactive'
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertChallengeSchema = createInsertSchema(challenges);
export type Challenge = typeof challenges.$inferSelect;
export type InsertChallenge = z.infer<typeof insertChallengeSchema>;

// Challenge Entries - User participation and tier completion
export const challengeEntries = pgTable("challenge_entries", {
  id: serial("id").primaryKey(),
  challengeId: integer("challenge_id").notNull(),
  userId: text("user_id").notNull(),
  currentScore: integer("current_score").default(0), // Current progress
  tier1Completed: boolean("tier1_completed").default(false), // $5 earned
  tier2Completed: boolean("tier2_completed").default(false), // $10 earned
  tier3Completed: boolean("tier3_completed").default(false), // $20 earned
  tier4Completed: boolean("tier4_completed").default(false), // $50 earned
  totalEarned: integer("total_earned").default(0), // Total prize money earned (in cents)
  proofUrl: text("proof_url"), // Screenshot or clip URL
  joinedAt: timestamp("joined_at").defaultNow(),
  completedAt: timestamp("completed_at"),
});

export const insertChallengeEntrySchema = createInsertSchema(challengeEntries);
export type ChallengeEntry = typeof challengeEntries.$inferSelect;
export type InsertChallengeEntry = z.infer<typeof insertChallengeEntrySchema>;

// Player Stats Cache - Stores fetched stats from game APIs for linked accounts
export const playerStatsCache = pgTable("player_stats_cache", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull(),
  platform: text("platform").notNull(), // steam, psn, xbox, riot, epic, activision
  platformPlayerId: text("platform_player_id").notNull(), // The player's ID on the platform
  gameId: text("game_id").notNull(), // Game identifier (lol, cs2, valorant, etc.)
  stats: jsonb("stats").notNull().default({}), // Full stats object from API
  wins: integer("wins").default(0),
  losses: integer("losses").default(0),
  kills: integer("kills").default(0),
  deaths: integer("deaths").default(0),
  score: integer("score").default(0),
  lastUpdated: timestamp("last_updated").defaultNow(),
});

export type PlayerStatsCache = typeof playerStatsCache.$inferSelect;

// Match Stats Snapshot - Records player stats at match start/end for verification
export const matchStatsSnapshot = pgTable("match_stats_snapshot", {
  id: serial("id").primaryKey(),
  matchId: integer("match_id").notNull(),
  userId: text("user_id").notNull(),
  snapshotType: text("snapshot_type").notNull(), // 'start' or 'end'
  platform: text("platform").notNull(),
  platformPlayerId: text("platform_player_id").notNull(),
  gameId: text("game_id").notNull(),
  stats: jsonb("stats").notNull().default({}),
  wins: integer("wins").default(0),
  kills: integer("kills").default(0),
  score: integer("score").default(0),
  createdAt: timestamp("created_at").defaultNow(),
});

export type MatchStatsSnapshot = typeof matchStatsSnapshot.$inferSelect;

// Match Verification Requests - For admin review of match results
export const matchVerificationRequests = pgTable("match_verification_requests", {
  id: serial("id").primaryKey(),
  matchId: integer("match_id").notNull(),
  submittedBy: text("submitted_by").notNull(), // User ID who submitted the result
  claimedWinnerId: text("claimed_winner_id").notNull(), // The claimed winner
  scorePlayer1: integer("score_player1").default(0),
  scorePlayer2: integer("score_player2").default(0),
  proofType: text("proof_type").notNull(), // 'api', 'screenshot', 'twitch'
  proofUrl: text("proof_url"), // Screenshot or Twitch clip URL
  apiVerified: boolean("api_verified").default(false), // If verified by game API
  apiVerificationData: jsonb("api_verification_data"), // Stats diff from API
  status: text("status").notNull().default("pending"), // 'pending', 'approved', 'rejected', 'auto_approved'
  reviewedBy: text("reviewed_by"), // Admin ID who reviewed
  reviewNotes: text("review_notes"),
  createdAt: timestamp("created_at").defaultNow(),
  reviewedAt: timestamp("reviewed_at"),
});

export const insertMatchVerificationRequestSchema = createInsertSchema(matchVerificationRequests).omit({ id: true, createdAt: true, reviewedAt: true });
export type MatchVerificationRequest = typeof matchVerificationRequests.$inferSelect;
export type InsertMatchVerificationRequest = z.infer<typeof insertMatchVerificationRequestSchema>;

// News/Blog
export const news = pgTable("news", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  content: text("content").notNull(),
  imageUrl: text("image_url"),
  source: text("source").default("Internal"),
  isMeme: boolean("is_meme").default(false), // Added for meme feed
  publishedAt: timestamp("published_at").defaultNow(),
});

// Forum
export const forumCategories = pgTable("forum_categories", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description"),
  slug: text("slug").notNull().unique(),
});

export const forumThreads = pgTable("forum_threads", {
  id: serial("id").primaryKey(),
  categoryId: integer("category_id").notNull(),
  authorId: text("author_id").notNull(),
  title: text("title").notNull(),
  content: text("content").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  viewCount: integer("view_count").default(0),
});

export const forumThreadsRelations = relations(forumThreads, ({ one }) => ({
  author: one(users, {
    fields: [forumThreads.authorId],
    references: [users.id],
  }),
}));

export const forumPosts = pgTable("forum_posts", {
  id: serial("id").primaryKey(),
  threadId: integer("thread_id").notNull(),
  authorId: text("author_id").notNull(),
  content: text("content").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const forumPostsRelations = relations(forumPosts, ({ one }) => ({
  author: one(users, {
    fields: [forumPosts.authorId],
    references: [users.id],
  }),
}));

// Chat Rooms
export const chatRooms = pgTable("chat_rooms", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  type: text("type").default("public"), 
});

export const chatMessages = pgTable("chat_messages", {
  id: serial("id").primaryKey(),
  roomId: integer("room_id").notNull(),
  userId: text("user_id").notNull(),
  content: text("content").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const chatMessagesRelations = relations(chatMessages, ({ one }) => ({
  user: one(users, {
    fields: [chatMessages.userId],
    references: [users.id],
  }),
}));

// Schemas
export const insertGameSchema = createInsertSchema(games).omit({ id: true });
export const insertMatchSchema = createInsertSchema(matches).omit({ id: true, createdAt: true, winnerId: true });
export const insertTournamentSchema = createInsertSchema(tournaments).omit({ id: true });
export const insertNewsSchema = createInsertSchema(news).omit({ id: true, publishedAt: true });
export const insertForumThreadSchema = createInsertSchema(forumThreads).omit({ id: true, createdAt: true, viewCount: true });
export const insertForumPostSchema = createInsertSchema(forumPosts).omit({ id: true, createdAt: true });
export const insertChatMessageSchema = createInsertSchema(chatMessages).omit({ id: true, createdAt: true });
export const insertBetSchema = createInsertSchema(bets).omit({ id: true, createdAt: true, status: true });

// Esports Sites Directory - Repository of competition platforms
export const esportsSites = pgTable("esports_sites", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  description: text("description"),
  longDescription: text("long_description"),
  logoUrl: text("logo_url"),
  websiteUrl: text("website_url").notNull(),
  referralUrl: text("referral_url"),
  founded: text("founded"),
  headquarters: text("headquarters"),
  totalPrizesPaid: text("total_prizes_paid"),
  registeredUsers: text("registered_users"),
  platforms: text("platforms").array(),
  paymentMethods: text("payment_methods").array(),
  competitionTypes: text("competition_types").array(),
  gameIds: text("game_ids").array(),
  entryFeeRange: text("entry_fee_range"),
  prizeRange: text("prize_range"),
  features: jsonb("features"),
  pros: text("pros").array(),
  cons: text("cons").array(),
  rating: integer("rating").default(0),
  featured: boolean("featured").default(false),
  active: boolean("active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertEsportsSiteSchema = createInsertSchema(esportsSites).omit({ id: true, createdAt: true });
export type EsportsSite = typeof esportsSites.$inferSelect;
export type InsertEsportsSite = z.infer<typeof insertEsportsSiteSchema>;

// Types
export type Game = typeof games.$inferSelect;
export type Match = typeof matches.$inferSelect;
export type Tournament = typeof tournaments.$inferSelect;
export type News = typeof news.$inferSelect;
export type ForumCategory = typeof forumCategories.$inferSelect;
export type ForumThread = typeof forumThreads.$inferSelect;
export type ForumPost = typeof forumPosts.$inferSelect;
export type ChatRoom = typeof chatRooms.$inferSelect;
export type ChatMessage = typeof chatMessages.$inferSelect;
export type Bet = typeof bets.$inferSelect;

export type InsertMatch = z.infer<typeof insertMatchSchema>;
export type InsertTournament = z.infer<typeof insertTournamentSchema>;
export type InsertForumThread = z.infer<typeof insertForumThreadSchema>;
export type InsertForumPost = z.infer<typeof insertForumPostSchema>;
export type InsertChatMessage = z.infer<typeof insertChatMessageSchema>;
export type InsertBet = z.infer<typeof insertBetSchema>;
