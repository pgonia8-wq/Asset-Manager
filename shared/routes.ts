import { z } from 'zod';
import { insertUserSchema, insertPostSchema, posts, users, notifications, type Post, type User } from './schema';

export const errorSchemas = {
  validation: z.object({ message: z.string(), field: z.string().optional() }),
  notFound: z.object({ message: z.string() }),
  internal: z.object({ message: z.string() }),
  unauthorized: z.object({ message: z.string() }),
};

// Custom combined schemas
const userSchema = z.custom<typeof users.$inferSelect>();
const postSchema = z.custom<typeof posts.$inferSelect>();
const postWithUserSchema = z.custom<Post & { user: User }>();
const notificationSchema = z.custom<typeof notifications.$inferSelect>();

export const api = {
  users: {
    me: {
      method: 'GET' as const,
      path: '/api/users/me' as const,
      responses: {
        200: userSchema,
        401: errorSchemas.unauthorized,
      }
    },
    get: {
      method: 'GET' as const,
      path: '/api/users/:world_id' as const,
      responses: {
        200: userSchema,
        404: errorSchemas.notFound,
      }
    },
    verify: {
      method: 'POST' as const,
      path: '/api/users/verify' as const,
      input: z.object({ 
        payload: z.any(),
        world_id: z.string() 
      }), // MiniKit payload
      responses: {
        200: userSchema,
        400: errorSchemas.validation,
      }
    },
    update: {
      method: 'PUT' as const,
      path: '/api/users/:world_id' as const,
      input: insertUserSchema.partial(),
      responses: {
        200: userSchema,
        400: errorSchemas.validation,
      }
    },
    premium: {
      method: 'POST' as const,
      path: '/api/users/premium' as const,
      input: z.object({ transaction_id: z.string() }),
      responses: {
        200: userSchema,
        400: errorSchemas.validation,
      }
    }
  },
  posts: {
    feed: {
      method: 'GET' as const,
      path: '/api/posts' as const,
      input: z.object({ cursor: z.string().optional() }).optional(),
      responses: {
        200: z.array(postWithUserSchema),
      }
    },
    create: {
      method: 'POST' as const,
      path: '/api/posts' as const,
      input: insertPostSchema,
      responses: {
        201: postWithUserSchema,
        400: errorSchemas.validation,
      }
    },
    like: {
      method: 'POST' as const,
      path: '/api/posts/:id/like' as const,
      responses: {
        200: z.object({ success: z.boolean() }),
        400: errorSchemas.validation,
      }
    },
    repost: {
      method: 'POST' as const,
      path: '/api/posts/:id/repost' as const,
      responses: {
        200: z.object({ success: z.boolean() }),
        400: errorSchemas.validation,
      }
    }
  },
  notifications: {
    list: {
      method: 'GET' as const,
      path: '/api/notifications' as const,
      responses: {
        200: z.array(notificationSchema),
      }
    }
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