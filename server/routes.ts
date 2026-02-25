import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";

// Mock verification for MiniKit development
async function verifyMiniKitPayload(payload: any) {
  // Trust the payload for demo to let the app work
  if (!payload || !payload.nullifier_hash) {
    throw new Error("Invalid payload");
  }
  return {
    world_id: payload.nullifier_hash,
    verified: payload.verification_level === 'orb',
  };
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  app.get(api.users.me.path, async (req, res) => {
    return res.status(401).json({ message: "Not authenticated" });
  });

  app.post(api.users.verify.path, async (req, res) => {
    try {
      const input = api.users.verify.input.parse(req.body);
      
      // Fallback for demo if nullifier_hash is not provided correctly in the payload
      const worldId = input.payload?.nullifier_hash || input.world_id || 'demo_world_id';
      
      let user = await storage.getUser(worldId);
      if (!user) {
        user = await storage.createUser({
          world_id: worldId,
          username: `user_${worldId.substring(0, 8)}`,
          display_name: "World App User",
        });
      }
      res.status(200).json(user);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      res.status(400).json({ message: (err as Error).message });
    }
  });

  app.get(api.users.get.path, async (req, res) => {
    const user = await storage.getUser(req.params.world_id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json(user);
  });

  app.put(api.users.update.path, async (req, res) => {
    try {
      const input = api.users.update.input.parse(req.body);
      const user = await storage.updateUser(req.params.world_id, input);
      res.status(200).json(user);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  app.post(api.users.premium.path, async (req, res) => {
    return res.status(400).json({ message: "Needs world_id to upgrade" });
  });

  app.get(api.posts.feed.path, async (req, res) => {
    const posts = await storage.getPosts(req.query.cursor as string);
    res.json(posts);
  });

  app.post(api.posts.create.path, async (req, res) => {
    try {
      const input = api.posts.create.input.parse(req.body);
      const post = await storage.createPost(input);
      res.status(201).json(post);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  app.post(api.posts.like.path, async (req, res) => {
    const userId = req.body.userId;
    if (!userId) return res.status(400).json({ message: "userId required" });
    
    const liked = await storage.toggleLike(req.params.id, userId);
    res.status(200).json({ success: true, liked });
  });

  app.post(api.posts.repost.path, async (req, res) => {
    const userId = req.body.userId;
    if (!userId) return res.status(400).json({ message: "userId required" });
    
    const reposted = await storage.toggleRepost(req.params.id, userId);
    res.status(200).json({ success: true, reposted });
  });

  app.get(api.notifications.list.path, async (req, res) => {
    const userId = req.query.userId as string;
    if (!userId) return res.json([]);
    const notifs = await storage.getNotifications(userId);
    res.json(notifs);
  });

  // Seed the database
  seedDatabase().catch(console.error);

  return httpServer;
}

async function seedDatabase() {
  const posts = await storage.getPosts();
  if (posts.length === 0) {
    const worldId = "seed_world_id_12345";
    await storage.createUser({
      world_id: worldId,
      username: "sam_altman",
      display_name: "Sam Altman",
      bio: "building AGI",
      is_premium: true,
      followers_count: 1000000,
    });

    await storage.createPost({
      user_id: worldId,
      content: "just verified with World App! The experience is incredibly smooth. Tweeter clone on MiniKit is the future.",
    });

    await storage.createPost({
      user_id: worldId,
      content: "What if we put the whole backend on Replit?",
    });
  }
}