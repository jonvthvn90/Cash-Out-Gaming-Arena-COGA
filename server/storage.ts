import { db } from "./db";
import { 
  games, matches, tournaments, news, forumCategories, forumThreads, forumPosts, chatRooms, chatMessages, users, tournamentParticipants, bets, usersExtended, competitionRules, transactions, challenges, challengeEntries, linkedAccounts, matchVerificationRequests, esportsSites,
  type Game, type Match, type Tournament, type News, type ForumCategory, type ForumThread, type ForumPost, type ChatRoom, type ChatMessage, type Bet, type UserExtended, type CompetitionRule, type InsertCompetitionRule, type Transaction, type InsertTransaction, type Challenge, type InsertChallenge, type ChallengeEntry, type InsertChallengeEntry, type LinkedAccount, type InsertLinkedAccount, type MatchVerificationRequest, type InsertMatchVerificationRequest, type EsportsSite, type InsertEsportsSite,
  type InsertMatch, type InsertTournament, type InsertForumThread, type InsertForumPost, type InsertChatMessage, type InsertBet
} from "@shared/schema";
import { eq, desc, and, or, sql, count, ne } from "drizzle-orm";

export interface IStorage {
  // Games
  getGames(): Promise<Game[]>;
  getGame(id: number): Promise<Game | undefined>;
  
  // Matches
  getMatches(): Promise<(Match & { game: Game, player1: any, player2: any | null })[]>;
  createMatch(match: InsertMatch): Promise<Match>;
  joinMatch(matchId: number, userId: string): Promise<Match>;
  getMatch(id: number): Promise<Match | undefined>;
  updateMatchStream(id: number, url: string): Promise<Match>;

  // Tournaments
  getTournaments(): Promise<(Tournament & { game: Game })[]>;
  getTournament(id: number): Promise<(Tournament & { game: Game }) | undefined>;
  joinTournament(tournamentId: number, userId: string): Promise<void>;

  // News & Blog & Memes
  getNews(): Promise<News[]>;
  getMemes(): Promise<News[]>;
  createNews(item: any): Promise<News>;

  // Forum
  getForumCategories(): Promise<ForumCategory[]>;
  getForumThreads(categorySlug: string): Promise<(ForumThread & { author: any })[]>;
  createForumThread(thread: InsertForumThread): Promise<ForumThread>;
  getForumPosts(threadId: number): Promise<(ForumPost & { author: any })[]>;
  createForumPost(post: InsertForumPost): Promise<ForumPost>;
  getForumCategoryBySlug(slug: string): Promise<ForumCategory | undefined>;

  // Chat
  getChatRooms(): Promise<ChatRoom[]>;
  getChatMessages(roomId: number): Promise<(ChatMessage & { user: any })[]>;
  createChatMessage(message: InsertChatMessage): Promise<ChatMessage>;
  createChatRoom(name: string): Promise<ChatRoom>;

  // Bets
  createBet(bet: InsertBet): Promise<Bet>;
  getUserBets(userId: string): Promise<Bet[]>;

  // User Profiles & Admin
  getUserProfile(userId: string): Promise<(UserExtended & { username: string }) | undefined>;
  updateUserProfile(userId: string, data: Partial<UserExtended>): Promise<UserExtended>;
  getAllUsers(): Promise<(UserExtended & { username: string })[]>;
  ensureUserExtended(userId: string): Promise<void>;

  // Competition Rules
  getCompetitionRules(): Promise<CompetitionRule[]>;
  getCompetitionRule(id: number): Promise<CompetitionRule | undefined>;
  createCompetitionRule(rule: InsertCompetitionRule): Promise<CompetitionRule>;

  // Transactions
  getUserTransactions(userId: string): Promise<Transaction[]>;
  createTransaction(transaction: InsertTransaction): Promise<Transaction>;
  getTransactionByStripeId(stripeId: string): Promise<Transaction | undefined>;

  // Challenges
  getChallenges(): Promise<Challenge[]>;
  getChallenge(id: number): Promise<Challenge | undefined>;
  createChallenge(challenge: InsertChallenge): Promise<Challenge>;
  joinChallenge(challengeId: number, userId: string): Promise<ChallengeEntry>;
  getChallengeEntries(challengeId: number): Promise<ChallengeEntry[]>;
  getChallengeEntry(challengeId: number, userId: string): Promise<ChallengeEntry | undefined>;
  updateChallengeEntry(entryId: number, data: Partial<ChallengeEntry>): Promise<ChallengeEntry>;
  getUserChallengeEntries(userId: string): Promise<(ChallengeEntry & { challenge: Challenge })[]>;
  
  // Tournament helpers
  getTournamentParticipantCount(tournamentId: number): Promise<number>;
  updateTournamentPrizePool(tournamentId: number, amount: number): Promise<Tournament>;
  getTournamentParticipant(tournamentId: number, userId: string): Promise<{ id: number; tournamentId: number; userId: string; } | undefined>;

  // Esports Sites Directory
  getEsportsSites(): Promise<EsportsSite[]>;
  getEsportsSite(slug: string): Promise<EsportsSite | undefined>;
  createEsportsSite(site: InsertEsportsSite): Promise<EsportsSite>;
  updateEsportsSite(id: number, data: Partial<InsertEsportsSite>): Promise<EsportsSite>;
}

export class DatabaseStorage implements IStorage {
  // Games
  async getGames(): Promise<Game[]> {
    return await db.select().from(games);
  }

  async getGame(id: number): Promise<Game | undefined> {
    const [game] = await db.select().from(games).where(eq(games.id, id));
    return game;
  }

  // Matches
  async getMatches(): Promise<(Match & { game: Game, player1: any, player2: any | null })[]> {
    const result = await db.query.matches.findMany({
      with: {
        game: true,
        player1: true,
        player2: true
      },
      orderBy: [desc(matches.createdAt)]
    });
    return result as any;
  }

  async createMatch(match: InsertMatch): Promise<Match> {
    const [newMatch] = await db.insert(matches).values(match).returning();
    return newMatch;
  }

  async joinMatch(matchId: number, userId: string): Promise<Match> {
    const [updated] = await db.update(matches)
      .set({ player2Id: userId, status: 'in_progress' })
      .where(and(eq(matches.id, matchId), eq(matches.status, 'open')))
      .returning();
    return updated;
  }

  async getMatch(id: number): Promise<Match | undefined> {
    const [match] = await db.select().from(matches).where(eq(matches.id, id));
    return match;
  }

  async updateMatchStream(id: number, url: string): Promise<Match> {
    const [updated] = await db.update(matches).set({ twitchUrl: url }).where(eq(matches.id, id)).returning();
    return updated;
  }

  // Tournaments
  async getTournaments(): Promise<(Tournament & { game: Game })[]> {
    const result = await db.query.tournaments.findMany({
      with: { game: true },
      orderBy: [desc(tournaments.startTime)]
    });
    return result as any;
  }

  async getTournament(id: number): Promise<(Tournament & { game: Game }) | undefined> {
    const result = await db.query.tournaments.findFirst({
      where: eq(tournaments.id, id),
      with: { game: true }
    });
    return result as any;
  }

  async joinTournament(tournamentId: number, userId: string): Promise<void> {
    await db.insert(tournamentParticipants).values({
      tournamentId,
      userId
    });
  }

  // News
  async getNews(): Promise<News[]> {
    return await db.select().from(news).where(eq(news.isMeme, false)).orderBy(desc(news.publishedAt));
  }

  async getMemes(): Promise<News[]> {
    return await db.select().from(news).where(eq(news.isMeme, true)).orderBy(desc(news.publishedAt));
  }
  
  async createNews(item: any): Promise<News> {
    const [newItem] = await db.insert(news).values(item).returning();
    return newItem;
  }

  // Forum
  async getForumCategories(): Promise<ForumCategory[]> {
    return await db.select().from(forumCategories);
  }

  async getForumCategoryBySlug(slug: string): Promise<ForumCategory | undefined> {
    const [cat] = await db.select().from(forumCategories).where(eq(forumCategories.slug, slug));
    return cat;
  }

  async getForumThreads(categorySlug: string): Promise<(ForumThread & { author: any })[]> {
    const category = await this.getForumCategoryBySlug(categorySlug);
    if (!category) return [];

    const result = await db.query.forumThreads.findMany({
      where: eq(forumThreads.categoryId, category.id),
      with: { author: true },
      orderBy: [desc(forumThreads.createdAt)]
    });
    return result as any;
  }

  async createForumThread(thread: InsertForumThread): Promise<ForumThread> {
    const [newThread] = await db.insert(forumThreads).values(thread).returning();
    return newThread;
  }

  async getForumPosts(threadId: number): Promise<(ForumPost & { author: any })[]> {
    const result = await db.query.forumPosts.findMany({
      where: eq(forumPosts.threadId, threadId),
      with: { author: true },
      orderBy: [desc(forumPosts.createdAt)]
    });
    return result as any;
  }

  async createForumPost(post: InsertForumPost): Promise<ForumPost> {
    const [newPost] = await db.insert(forumPosts).values(post).returning();
    return newPost;
  }

  // Chat
  async getChatRooms(): Promise<ChatRoom[]> {
    return await db.select().from(chatRooms);
  }

  async getChatMessages(roomId: number): Promise<(ChatMessage & { user: any })[]> {
    const result = await db.query.chatMessages.findMany({
      where: eq(chatMessages.roomId, roomId),
      with: { user: true },
      orderBy: [desc(chatMessages.createdAt)],
      limit: 50
    });
    return (result as any).reverse(); 
  }

  async createChatMessage(message: InsertChatMessage): Promise<ChatMessage> {
    const [newMessage] = await db.insert(chatMessages).values(message).returning();
    return newMessage;
  }

  async createChatRoom(name: string): Promise<ChatRoom> {
    const [room] = await db.insert(chatRooms).values({ name }).returning();
    return room;
  }

  // Bets
  async createBet(bet: InsertBet): Promise<Bet> {
    const [newBet] = await db.insert(bets).values(bet).returning();
    return newBet;
  }

  async getUserBets(userId: string): Promise<Bet[]> {
    return await db.select().from(bets).where(eq(bets.userId, userId)).orderBy(desc(bets.createdAt));
  }

  // User Profiles & Admin
  async getUserProfile(userId: string): Promise<(UserExtended & { username: string }) | undefined> {
    const [userExt] = await db.select().from(usersExtended).where(eq(usersExtended.id, userId));
    const [authUser] = await db.select().from(users).where(eq(users.id, userId));
    if (!authUser) return undefined;
    
    return {
      ...(userExt || { id: userId, role: 'player', xp: 0 }),
      username: authUser.firstName || authUser.email || 'User'
    };
  }

  async updateUserProfile(userId: string, data: Partial<UserExtended>): Promise<UserExtended> {
    if (!userId) {
      throw new Error('userId is required for updateUserProfile');
    }
    
    // Check if user profile exists
    const [existing] = await db.select().from(usersExtended).where(eq(usersExtended.id, userId));
    
    if (existing) {
      // Update existing profile
      const [updated] = await db.update(usersExtended)
        .set(data)
        .where(eq(usersExtended.id, userId))
        .returning();
      return updated;
    } else {
      // Create new profile with required fields
      const [created] = await db.insert(usersExtended)
        .values({ 
          id: userId, 
          role: 'player',
          ...data 
        })
        .returning();
      return created;
    }
  }

  async getAllUsers(): Promise<(UserExtended & { username: string })[]> {
    const allUsers = await db.select().from(users);
    const profiles = await db.select().from(usersExtended);
    
    return allUsers.map(u => ({
      username: u.firstName || u.email || 'User',
      ...(profiles.find(p => p.id === u.id) || { id: u.id, role: 'player', xp: 0, bio: null, avatarUrl: null, twitterHandle: null, discordId: null })
    })) as any;
  }

  async ensureUserExtended(userId: string): Promise<void> {
    const [existing] = await db.select().from(usersExtended).where(eq(usersExtended.id, userId));
    if (!existing) {
      await db.insert(usersExtended).values({ id: userId, role: 'player' });
    }
  }

  // Competition Rules
  async getCompetitionRules(): Promise<CompetitionRule[]> {
    return await db.select().from(competitionRules);
  }

  async getCompetitionRule(id: number): Promise<CompetitionRule | undefined> {
    const [rule] = await db.select().from(competitionRules).where(eq(competitionRules.id, id));
    return rule;
  }

  async createCompetitionRule(rule: InsertCompetitionRule): Promise<CompetitionRule> {
    const [newRule] = await db.insert(competitionRules).values(rule).returning();
    return newRule;
  }

  // Transactions
  async getUserTransactions(userId: string): Promise<Transaction[]> {
    return await db.select().from(transactions)
      .where(eq(transactions.userId, userId))
      .orderBy(desc(transactions.createdAt));
  }

  async createTransaction(transaction: InsertTransaction): Promise<Transaction> {
    const [newTx] = await db.insert(transactions).values(transaction).returning();
    return newTx;
  }

  async getTransactionByStripeId(stripeId: string): Promise<Transaction | undefined> {
    const [tx] = await db.select().from(transactions)
      .where(eq(transactions.stripePaymentId, stripeId));
    return tx;
  }

  // Challenges
  async getChallenges(): Promise<Challenge[]> {
    // Only return active challenges (exclude expired)
    return await db.select().from(challenges)
      .where(ne(challenges.status, 'expired'))
      .orderBy(desc(challenges.createdAt));
  }
  
  async getActiveChallenges(): Promise<Challenge[]> {
    return await db.select().from(challenges)
      .where(eq(challenges.status, 'active'))
      .orderBy(desc(challenges.createdAt));
  }

  async getChallenge(id: number): Promise<Challenge | undefined> {
    const [challenge] = await db.select().from(challenges).where(eq(challenges.id, id));
    return challenge;
  }

  async createChallenge(challenge: InsertChallenge): Promise<Challenge> {
    const [newChallenge] = await db.insert(challenges).values(challenge).returning();
    return newChallenge;
  }

  async joinChallenge(challengeId: number, userId: string): Promise<ChallengeEntry> {
    const [entry] = await db.insert(challengeEntries).values({
      challengeId,
      userId
    }).returning();
    return entry;
  }

  async getChallengeEntries(challengeId: number): Promise<ChallengeEntry[]> {
    return await db.select().from(challengeEntries)
      .where(eq(challengeEntries.challengeId, challengeId))
      .orderBy(desc(challengeEntries.totalEarned));
  }

  async getChallengeEntry(challengeId: number, userId: string): Promise<ChallengeEntry | undefined> {
    const [entry] = await db.select().from(challengeEntries)
      .where(and(
        eq(challengeEntries.challengeId, challengeId),
        eq(challengeEntries.userId, userId)
      ));
    return entry;
  }

  async updateChallengeEntry(entryId: number, data: Partial<ChallengeEntry>): Promise<ChallengeEntry> {
    const [updated] = await db.update(challengeEntries)
      .set(data)
      .where(eq(challengeEntries.id, entryId))
      .returning();
    return updated;
  }

  async getUserChallengeEntries(userId: string): Promise<(ChallengeEntry & { challenge: Challenge })[]> {
    const entries = await db.select().from(challengeEntries)
      .where(eq(challengeEntries.userId, userId))
      .orderBy(desc(challengeEntries.joinedAt));
    
    const enriched = await Promise.all(entries.map(async (entry) => {
      const [challenge] = await db.select().from(challenges).where(eq(challenges.id, entry.challengeId));
      return { ...entry, challenge };
    }));
    
    return enriched;
  }

  // Tournament helpers
  async getTournamentParticipantCount(tournamentId: number): Promise<number> {
    const result = await db.select({ count: count() })
      .from(tournamentParticipants)
      .where(eq(tournamentParticipants.tournamentId, tournamentId));
    return result[0]?.count || 0;
  }

  async updateTournamentPrizePool(tournamentId: number, amount: number): Promise<Tournament> {
    const [updated] = await db.update(tournaments)
      .set({ prizePool: sql`${tournaments.prizePool} + ${amount}` })
      .where(eq(tournaments.id, tournamentId))
      .returning();
    return updated;
  }

  async getTournamentParticipant(tournamentId: number, userId: string): Promise<{ id: number; tournamentId: number; userId: string; } | undefined> {
    const [participant] = await db.select().from(tournamentParticipants)
      .where(and(
        eq(tournamentParticipants.tournamentId, tournamentId),
        eq(tournamentParticipants.userId, userId)
      ));
    return participant;
  }

  // Admin Tournament Management
  async createTournament(data: any): Promise<Tournament> {
    const [tournament] = await db.insert(tournaments).values(data).returning();
    return tournament;
  }

  async updateTournament(id: number, data: any): Promise<Tournament> {
    const [updated] = await db.update(tournaments).set(data).where(eq(tournaments.id, id)).returning();
    return updated;
  }

  async deleteTournament(id: number): Promise<void> {
    await db.delete(tournaments).where(eq(tournaments.id, id));
  }

  // Admin Blog Management
  async updateNews(id: number, data: any): Promise<News> {
    const [updated] = await db.update(news).set(data).where(eq(news.id, id)).returning();
    return updated;
  }

  async deleteNews(id: number): Promise<void> {
    await db.delete(news).where(eq(news.id, id));
  }

  // Admin Forum Management
  async createForumCategory(data: any): Promise<ForumCategory> {
    const [category] = await db.insert(forumCategories).values(data).returning();
    return category;
  }

  async deleteForumCategory(id: number): Promise<void> {
    await db.delete(forumCategories).where(eq(forumCategories.id, id));
  }

  // Admin Payout Management
  async getPendingPayouts(): Promise<Transaction[]> {
    return await db.select().from(transactions)
      .where(and(eq(transactions.type, 'withdrawal'), eq(transactions.status, 'pending')))
      .orderBy(desc(transactions.createdAt));
  }

  async approveTransaction(id: number): Promise<void> {
    await db.update(transactions).set({ status: 'completed' }).where(eq(transactions.id, id));
  }

  async rejectTransaction(id: number): Promise<void> {
    const [tx] = await db.select().from(transactions).where(eq(transactions.id, id));
    if (tx) {
      await db.update(transactions).set({ status: 'failed' }).where(eq(transactions.id, id));
      const profile = await this.getUserProfile(tx.userId);
      if (profile) {
        await this.updateUserProfile(tx.userId, { balance: (profile.balance || 0) + tx.amount });
      }
    }
  }

  // Admin Game Management
  async createGame(data: any): Promise<Game> {
    const [game] = await db.insert(games).values(data).returning();
    return game;
  }

  async deleteGame(id: string): Promise<void> {
    await db.delete(games).where(eq(games.id, parseInt(id)));
  }

  // Admin Match Management
  async verifyMatch(id: number, winnerId: string): Promise<Match> {
    const [updated] = await db.update(matches)
      .set({ winnerId, status: 'completed' })
      .where(eq(matches.id, id))
      .returning();
    return updated;
  }

  async cancelMatch(id: number): Promise<void> {
    const [match] = await db.select().from(matches).where(eq(matches.id, id));
    if (match) {
      await db.update(matches).set({ status: 'cancelled' }).where(eq(matches.id, id));
      if (match.wagerAmount && match.wagerAmount > 0) {
        const p1Profile = await this.getUserProfile(match.player1Id);
        if (p1Profile) {
          await this.updateUserProfile(match.player1Id, { balance: (p1Profile.balance || 0) + match.wagerAmount });
        }
        if (match.player2Id) {
          const p2Profile = await this.getUserProfile(match.player2Id);
          if (p2Profile) {
            await this.updateUserProfile(match.player2Id, { balance: (p2Profile.balance || 0) + match.wagerAmount });
          }
        }
      }
    }
  }

  // Linked Gaming Accounts
  async getLinkedAccounts(userId: string): Promise<LinkedAccount[]> {
    return await db.select().from(linkedAccounts).where(eq(linkedAccounts.userId, userId));
  }

  async getLinkedAccountByPlatform(userId: string, platform: string): Promise<LinkedAccount | undefined> {
    const [account] = await db.select().from(linkedAccounts)
      .where(and(eq(linkedAccounts.userId, userId), eq(linkedAccounts.platform, platform)));
    return account;
  }

  async createLinkedAccount(data: InsertLinkedAccount): Promise<LinkedAccount> {
    const [account] = await db.insert(linkedAccounts).values(data).returning();
    return account;
  }

  async updateLinkedAccount(id: number, data: Partial<LinkedAccount>): Promise<LinkedAccount> {
    const [updated] = await db.update(linkedAccounts)
      .set(data)
      .where(eq(linkedAccounts.id, id))
      .returning();
    return updated;
  }

  async deleteLinkedAccount(id: number): Promise<void> {
    await db.delete(linkedAccounts).where(eq(linkedAccounts.id, id));
  }

  async findUserByLinkedAccount(platform: string, platformUserId: string): Promise<string | undefined> {
    const [account] = await db.select().from(linkedAccounts)
      .where(and(
        eq(linkedAccounts.platform, platform),
        eq(linkedAccounts.platformUserId, platformUserId),
        eq(linkedAccounts.verificationStatus, 'verified')
      ));
    return account?.userId;
  }

  generateVerificationCode(): string {
    return 'CASHOUT-' + Math.random().toString(36).substring(2, 8).toUpperCase();
  }

  // Match Verification Requests
  async createMatchVerificationRequest(data: InsertMatchVerificationRequest): Promise<MatchVerificationRequest> {
    const [request] = await db.insert(matchVerificationRequests).values(data).returning();
    return request;
  }

  async getMatchVerificationRequest(id: number): Promise<MatchVerificationRequest | undefined> {
    const [request] = await db.select().from(matchVerificationRequests).where(eq(matchVerificationRequests.id, id));
    return request;
  }

  async getMatchVerificationRequestByMatchId(matchId: number): Promise<MatchVerificationRequest | undefined> {
    const [request] = await db.select().from(matchVerificationRequests)
      .where(eq(matchVerificationRequests.matchId, matchId))
      .orderBy(desc(matchVerificationRequests.createdAt));
    return request;
  }

  async getPendingVerificationRequests(): Promise<(MatchVerificationRequest & { match: Match })[]> {
    const requests = await db.select().from(matchVerificationRequests)
      .where(eq(matchVerificationRequests.status, 'pending'))
      .orderBy(desc(matchVerificationRequests.createdAt));
    
    const withMatches = await Promise.all(requests.map(async (req) => {
      const match = await this.getMatch(req.matchId);
      return { ...req, match: match! };
    }));
    
    return withMatches.filter(r => r.match);
  }

  async updateMatchVerificationRequest(id: number, data: Partial<MatchVerificationRequest>): Promise<MatchVerificationRequest> {
    const [updated] = await db.update(matchVerificationRequests)
      .set(data)
      .where(eq(matchVerificationRequests.id, id))
      .returning();
    return updated;
  }

  async approveVerificationRequest(id: number, adminId: string, notes?: string): Promise<MatchVerificationRequest> {
    const [updated] = await db.update(matchVerificationRequests)
      .set({ 
        status: 'approved', 
        reviewedBy: adminId, 
        reviewNotes: notes,
        reviewedAt: new Date()
      })
      .where(eq(matchVerificationRequests.id, id))
      .returning();
    return updated;
  }

  async rejectVerificationRequest(id: number, adminId: string, notes?: string): Promise<MatchVerificationRequest> {
    const [updated] = await db.update(matchVerificationRequests)
      .set({ 
        status: 'rejected', 
        reviewedBy: adminId, 
        reviewNotes: notes,
        reviewedAt: new Date()
      })
      .where(eq(matchVerificationRequests.id, id))
      .returning();
    return updated;
  }

  async getEsportsSites(): Promise<EsportsSite[]> {
    return db.select().from(esportsSites).where(eq(esportsSites.active, true)).orderBy(desc(esportsSites.featured), esportsSites.name);
  }

  async getEsportsSite(slug: string): Promise<EsportsSite | undefined> {
    const [site] = await db.select().from(esportsSites).where(eq(esportsSites.slug, slug));
    return site;
  }

  async createEsportsSite(site: InsertEsportsSite): Promise<EsportsSite> {
    const [created] = await db.insert(esportsSites).values(site).returning();
    return created;
  }

  async updateEsportsSite(id: number, data: Partial<InsertEsportsSite>): Promise<EsportsSite> {
    const [updated] = await db.update(esportsSites).set(data).where(eq(esportsSites.id, id)).returning();
    return updated;
  }
}

export const storage = new DatabaseStorage();
