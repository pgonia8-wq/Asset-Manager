import { db } from "./db";
import {
  users, posts, likes, reposts, follows, notifications,
  type User, type InsertUser, type UpdateUserRequest,
  type Post, type InsertPost,
  type Like, type Repost, type Follow, type Notification
} from "@shared/schema";
import { eq, desc, and } from "drizzle-orm";

export interface IStorage {
  getUser(world_id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(world_id: string, updates: UpdateUserRequest): Promise<User>;
  
  getPosts(cursor?: string): Promise<(Post & { user: User })[]>;
  createPost(post: InsertPost): Promise<Post & { user: User }>;
  getPost(id: string): Promise<Post | undefined>;
  
  toggleLike(postId: string, userId: string): Promise<boolean>;
  toggleRepost(postId: string, userId: string): Promise<boolean>;
  
  getNotifications(userId: string): Promise<Notification[]>;
}

export class DatabaseStorage implements IStorage {
  async getUser(world_id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.world_id, world_id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async updateUser(world_id: string, updates: UpdateUserRequest): Promise<User> {
    const [user] = await db.update(users).set(updates).where(eq(users.world_id, world_id)).returning();
    return user;
  }

  async getPosts(cursor?: string): Promise<(Post & { user: User })[]> {
    // Basic implementation without pagination for simplicity
    const results = await db.select({
      post: posts,
      user: users,
    })
    .from(posts)
    .innerJoin(users, eq(posts.user_id, users.world_id))
    .orderBy(desc(posts.created_at))
    .limit(50);
    
    return results.map(row => ({
      ...row.post,
      user: row.user,
    }));
  }

  async createPost(post: InsertPost): Promise<Post & { user: User }> {
    const [newPost] = await db.insert(posts).values(post).returning();
    const user = await this.getUser(post.user_id);
    return { ...newPost, user: user! };
  }

  async getPost(id: string): Promise<Post | undefined> {
    const [post] = await db.select().from(posts).where(eq(posts.id, id));
    return post;
  }

  async toggleLike(postId: string, userId: string): Promise<boolean> {
    const existing = await db.select().from(likes).where(and(eq(likes.post_id, postId), eq(likes.user_id, userId)));
    if (existing.length > 0) {
      await db.delete(likes).where(and(eq(likes.post_id, postId), eq(likes.user_id, userId)));
      return false; // unliked
    } else {
      await db.insert(likes).values({ post_id: postId, user_id: userId });
      return true; // liked
    }
  }

  async toggleRepost(postId: string, userId: string): Promise<boolean> {
    const existing = await db.select().from(reposts).where(and(eq(reposts.post_id, postId), eq(reposts.user_id, userId)));
    if (existing.length > 0) {
      await db.delete(reposts).where(and(eq(reposts.post_id, postId), eq(reposts.user_id, userId)));
      return false; // unreposted
    } else {
      await db.insert(reposts).values({ post_id: postId, user_id: userId });
      return true; // reposted
    }
  }

  async getNotifications(userId: string): Promise<Notification[]> {
    return await db.select().from(notifications).where(eq(notifications.user_id, userId)).orderBy(desc(notifications.created_at));
  }
}

export const storage = new DatabaseStorage();