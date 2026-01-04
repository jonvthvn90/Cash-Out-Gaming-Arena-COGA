import { pgTable, text, serial, integer, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";
import { users } from "./models/auth";

export * from "./models/auth";

// Games
export const games = pgTable("games", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  imageUrl: text("image_url").notNull(),
  description: text("description"),
});

// Matches (1v1)
export const matches = pgTable("matches", {
  id: serial("id").primaryKey(),
  gameId: integer("game_id").notNull(),
  player1Id: text("player1_id").notNull(), // Links to authUsers.id
  player2Id: text("player2_id"), // Can be null initially (open match)
  wagerAmount: integer("wager_amount").default(0),
  status: text("status").notNull().default("open"), // open, in_progress, completed, disputed
  winnerId: text("winner_id"),
  scorePlayer1: integer("score_player1").default(0),
  scorePlayer2: integer("score_player2").default(0),
  createdAt: timestamp("created_at").defaultNow(),
});

export const matchesRelations = relations(matches, ({ one }) => ({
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
}));

// Tournaments
export const tournaments = pgTable("tournaments", {
  id: serial("id").primaryKey(),
  gameId: integer("game_id").notNull(),
  name: text("name").notNull(),
  description: text("description"),
  prizePool: integer("prize_pool").notNull(),
  startTime: timestamp("start_time").notNull(),
  status: text("status").notNull().default("upcoming"), // upcoming, live, completed
  maxPlayers: integer("max_players").default(32),
});

export const tournamentsRelations = relations(tournaments, ({ one }) => ({
  game: one(games, {
    fields: [tournaments.gameId],
    references: [games.id],
  }),
}));

export const tournamentParticipants = pgTable("tournament_participants", {
  id: serial("id").primaryKey(),
  tournamentId: integer("tournament_id").notNull(),
  userId: text("user_id").notNull(),
  joinedAt: timestamp("joined_at").defaultNow(),
});

// News
export const news = pgTable("news", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  content: text("content").notNull(),
  imageUrl: text("image_url"),
  source: text("source").default("Internal"),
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
  type: text("type").default("public"), // public, private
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
export type InsertMatch = z.infer<typeof insertMatchSchema>;
export type InsertTournament = z.infer<typeof insertTournamentSchema>;
export type InsertForumThread = z.infer<typeof insertForumThreadSchema>;
export type InsertForumPost = z.infer<typeof insertForumPostSchema>;
export type InsertChatMessage = z.infer<typeof insertChatMessageSchema>;
