import { pgTable, text, timestamp, boolean, integer, uuid, primaryKey } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// === TABLE DEFINITIONS ===
export const users = pgTable("users", {
  world_id: text("world_id").primaryKey(),
  username: text("username").notNull().unique(),
  display_name: text("display_name").notNull(),
  bio: text("bio"),
  avatar_url: text("avatar_url"),
  banner_url: text("banner_url"),
  is_premium: boolean("is_premium").default(false),
  followers_count: integer("followers_count").default(0),
  following_count: integer("following_count").default(0),
  created_at: timestamp("created_at").defaultNow(),
});

export const posts = pgTable("posts", {
  id: uuid("id").primaryKey().defaultRandom(),
  user_id: text("user_id").references(() => users.world_id).notNull(),
  content: text("content").notNull(),
  image_url: text("image_url"),
  created_at: timestamp("created_at").defaultNow(),
  likes_count: integer("likes_count").default(0),
  reposts_count: integer("reposts_count").default(0),
  replies_count: integer("replies_count").default(0),
});

export const likes = pgTable("likes", {
  post_id: uuid("post_id").references(() => posts.id).notNull(),
  user_id: text("user_id").references(() => users.world_id).notNull(),
}, (t) => ({
  pk: primaryKey({ columns: [t.post_id, t.user_id] }),
}));

export const reposts = pgTable("reposts", {
  post_id: uuid("post_id").references(() => posts.id).notNull(),
  user_id: text("user_id").references(() => users.world_id).notNull(),
}, (t) => ({
  pk: primaryKey({ columns: [t.post_id, t.user_id] }),
}));

export const follows = pgTable("follows", {
  follower_id: text("follower_id").references(() => users.world_id).notNull(),
  following_id: text("following_id").references(() => users.world_id).notNull(),
}, (t) => ({
  pk: primaryKey({ columns: [t.follower_id, t.following_id] }),
}));

export const notifications = pgTable("notifications", {
  id: uuid("id").primaryKey().defaultRandom(),
  user_id: text("user_id").references(() => users.world_id).notNull(),
  type: text("type").notNull(), // 'like', 'repost', 'reply', 'follow'
  from_user_id: text("from_user_id").references(() => users.world_id).notNull(),
  post_id: uuid("post_id").references(() => posts.id),
  read: boolean("read").default(false),
  created_at: timestamp("created_at").defaultNow(),
});

// === BASE SCHEMAS ===
export const insertUserSchema = createInsertSchema(users);
export const insertPostSchema = createInsertSchema(posts).omit({ id: true, created_at: true, likes_count: true, reposts_count: true, replies_count: true });

// === EXPLICIT API CONTRACT TYPES ===
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;

export type Post = typeof posts.$inferSelect;
export type InsertPost = z.infer<typeof insertPostSchema>;

export type Like = typeof likes.$inferSelect;
export type Repost = typeof reposts.$inferSelect;
export type Follow = typeof follows.$inferSelect;
export type Notification = typeof notifications.$inferSelect;

export type CreatePostRequest = InsertPost;
export type UpdateUserRequest = Partial<InsertUser>;

// Response types
export type PostResponse = Post & { user: User };
export type FeedResponse = PostResponse[];