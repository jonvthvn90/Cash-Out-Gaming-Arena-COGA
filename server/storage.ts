import { db } from "./db";
import { 
  games, matches, tournaments, news, forumCategories, forumThreads, forumPosts, chatRooms, chatMessages, users, tournamentParticipants, bets,
  type Game, type Match, type Tournament, type News, type ForumCategory, type ForumThread, type ForumPost, type ChatRoom, type ChatMessage, type Bet,
  type InsertMatch, type InsertTournament, type InsertForumThread, type InsertForumPost, type InsertChatMessage, type InsertBet
} from "@shared/schema";
import { eq, desc, and, or } from "drizzle-orm";
import { authStorage } from "./replit_integrations/auth/storage";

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
}

export const storage = new DatabaseStorage();
