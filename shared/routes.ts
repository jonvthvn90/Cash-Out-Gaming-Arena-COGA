import { z } from 'zod';
import { 
  insertGameSchema, 
  insertMatchSchema, 
  insertTournamentSchema, 
  insertNewsSchema, 
  insertForumThreadSchema, 
  insertForumPostSchema,
  insertChatMessageSchema,
  insertBetSchema,
  insertUserExtendedSchema,
  games, matches, tournaments, news, forumCategories, forumThreads, forumPosts, chatRooms, chatMessages,
  users, bets, UserExtended
} from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};

export const api = {
  games: {
    list: {
      method: 'GET' as const,
      path: '/api/games',
      responses: {
        200: z.array(z.custom<typeof games.$inferSelect>()),
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/games/:id',
      responses: {
        200: z.custom<typeof games.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
  },
  matches: {
    list: {
      method: 'GET' as const,
      path: '/api/matches',
      responses: {
        200: z.array(z.custom<typeof matches.$inferSelect & { game: typeof games.$inferSelect, player1: typeof users.$inferSelect, player2: typeof users.$inferSelect | null }>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/matches',
      input: insertMatchSchema.omit({ player1Id: true, status: true, winnerId: true }),
      responses: {
        201: z.custom<typeof matches.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    join: {
      method: 'POST' as const,
      path: '/api/matches/:id/join',
      responses: {
        200: z.custom<typeof matches.$inferSelect>(),
        400: errorSchemas.validation,
        404: errorSchemas.notFound,
      },
    },
    updateStream: {
      method: 'PATCH' as const,
      path: '/api/matches/:id/stream',
      input: z.object({ twitchUrl: z.string().url() }),
      responses: {
        200: z.custom<typeof matches.$inferSelect>(),
      },
    },
  },
  tournaments: {
    list: {
      method: 'GET' as const,
      path: '/api/tournaments',
      responses: {
        200: z.array(z.custom<typeof tournaments.$inferSelect & { game: typeof games.$inferSelect }>()),
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/tournaments/:id',
      responses: {
        200: z.custom<typeof tournaments.$inferSelect & { game: typeof games.$inferSelect }>(),
        404: errorSchemas.notFound,
      },
    },
    join: {
      method: 'POST' as const,
      path: '/api/tournaments/:id/join',
      responses: {
        200: z.object({ success: z.boolean() }),
        404: errorSchemas.notFound,
      },
    },
  },
  bets: {
    create: {
      method: 'POST' as const,
      path: '/api/bets',
      input: insertBetSchema,
      responses: {
        201: z.custom<typeof bets.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    list: {
      method: 'GET' as const,
      path: '/api/bets',
      responses: {
        200: z.array(z.custom<typeof bets.$inferSelect>()),
      },
    },
  },
  news: {
    list: {
      method: 'GET' as const,
      path: '/api/news',
      responses: {
        200: z.array(z.custom<typeof news.$inferSelect>()),
      },
    },
    memes: {
      method: 'GET' as const,
      path: '/api/memes',
      responses: {
        200: z.array(z.custom<typeof news.$inferSelect>()),
      },
    },
  },
  forum: {
    categories: {
      method: 'GET' as const,
      path: '/api/forum/categories',
      responses: {
        200: z.array(z.custom<typeof forumCategories.$inferSelect>()),
      },
    },
    threads: {
      method: 'GET' as const,
      path: '/api/forum/categories/:slug',
      responses: {
        200: z.array(z.custom<typeof forumThreads.$inferSelect & { author: typeof users.$inferSelect }>()),
      },
    },
    createThread: {
      method: 'POST' as const,
      path: '/api/forum/threads',
      input: insertForumThreadSchema.omit({ authorId: true, viewCount: true }),
      responses: {
        201: z.custom<typeof forumThreads.$inferSelect>(),
      },
    },
    posts: {
      method: 'GET' as const,
      path: '/api/forum/threads/:id/posts',
      responses: {
        200: z.array(z.custom<typeof forumPosts.$inferSelect & { author: typeof users.$inferSelect }>()),
      },
    },
    createPost: {
      method: 'POST' as const,
      path: '/api/forum/posts',
      input: insertForumPostSchema.omit({ authorId: true }),
      responses: {
        201: z.custom<typeof forumPosts.$inferSelect>(),
      },
    },
  },
  chat: {
    rooms: {
      method: 'GET' as const,
      path: '/api/chat/rooms',
      responses: {
        200: z.array(z.custom<typeof chatRooms.$inferSelect>()),
      },
    },
    messages: {
      method: 'GET' as const,
      path: '/api/chat/rooms/:roomId/messages',
      responses: {
        200: z.array(z.custom<typeof chatMessages.$inferSelect & { user: typeof users.$inferSelect }>()),
      },
    },
    sendMessage: {
      method: 'POST' as const,
      path: '/api/chat/rooms/:roomId/messages',
      input: z.object({ content: z.string() }),
      responses: {
        201: z.custom<typeof chatMessages.$inferSelect>(),
      },
    },
  },
  users: {
    getProfile: {
      method: 'GET' as const,
      path: '/api/users/:id/profile',
      responses: {
        200: z.custom<UserExtended & { username: string }>(),
        404: errorSchemas.notFound,
      },
    },
    updateProfile: {
      method: 'PATCH' as const,
      path: '/api/users/profile',
      input: insertUserExtendedSchema.omit({ id: true, role: true, xp: true }),
      responses: {
        200: z.custom<UserExtended>(),
      },
    },
    list: {
      method: 'GET' as const,
      path: '/api/admin/users',
      responses: {
        200: z.array(z.custom<UserExtended & { username: string }>()),
      },
    },
  }
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
