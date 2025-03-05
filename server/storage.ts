import { drizzle } from "drizzle-orm/better-sqlite3";
import Database from "better-sqlite3";
import { eq, and } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { mkdir, writeFile } from "fs/promises";
import { join } from "path";
import { createId } from "@paralleldrive/cuid2";
import type { InsertUser, InsertItem, InsertMessage } from "@shared/schema";
import * as schema from "@shared/schema";
import { db as pgDb, pool } from "./db";
import { analyzeImage, suggestItemCategory } from "./image-recognition";
import { processNewItem } from "./recommendation";
import { getCoordinates } from "./location-service";
import { trackEvent, AnalyticsEvent } from "./analytics";
import { log } from "./vite";

const sqlite = new Database("dev.db");
const db = drizzle(sqlite, { schema });

// Create additional tables for new features
sqlite.exec(`
  CREATE TABLE IF NOT EXISTS item_matches (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    item_id INTEGER NOT NULL,
    matched_item_id INTEGER NOT NULL,
    match_score REAL NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(item_id, matched_item_id)
  );
`);

sqlite.exec(`
  CREATE TABLE IF NOT EXISTS user_profiles (
    user_id INTEGER PRIMARY KEY,
    email TEXT,
    phone TEXT,
    full_name TEXT,
    avatar_url TEXT,
    preferences TEXT,
    oauth_id TEXT,
    oauth_provider TEXT,
    FOREIGN KEY (user_id) REFERENCES users (id)
  );
`);

// Initialize the database
export const storage = {
  /**
   * Initialize the database and create tables if they don't exist
   */
  async initialize() {
    // Users table
    sqlite.exec(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT NOT NULL UNIQUE,
        password TEXT NOT NULL,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Items table
    sqlite.exec(`
      CREATE TABLE IF NOT EXISTS items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        description TEXT NOT NULL,
        type TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'open',
        location TEXT NOT NULL,
        image_url TEXT,
        reported_by TEXT NOT NULL,
        reported_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        category TEXT,
        location_lat REAL,
        location_lng REAL
      );
    `);

    // Messages table
    sqlite.exec(`
      CREATE TABLE IF NOT EXISTS messages (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        item_id INTEGER NOT NULL,
        sender TEXT NOT NULL,
        receiver TEXT NOT NULL,
        content TEXT NOT NULL,
        sent_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        read BOOLEAN NOT NULL DEFAULT 0
      );
    `);
  },

  /**
   * Get a user by username
   */
  async getUser(username: string) {
    return db.query.users.findFirst({
      where: eq(schema.users.username, username),
    });
  },

  /**
   * Get a user by ID
   */
  async getUserById(id: number) {
    return db.query.users.findFirst({
      where: eq(schema.users.id, id),
    });
  },

  /**
   * Get a user by OAuth ID
   */
  async getUserByOAuthId(oauthId: string) {
    const result = await sqlite.prepare(`
      SELECT u.* FROM users u
      JOIN user_profiles p ON u.id = p.user_id
      WHERE p.oauth_id = ?
    `).all(oauthId);

    if (result.length === 0) return null;
    return result[0];
  },

  /**
   * Get user by username with profile data
   */
  async getUserByUsername(username: string) {
    const user = await this.getUser(username);
    if (!user) return null;

    const profile = await sqlite.prepare(`
      SELECT * FROM user_profiles WHERE user_id = ?
    `).get(user.id);

    return {
      ...user,
      email: profile?.email,
      phone: profile?.phone,
      fullName: profile?.full_name,
      avatarUrl: profile?.avatar_url,
      preferences: profile?.preferences ? JSON.parse(profile?.preferences) : {}
    };
  },

  /**
   * Verify a user's password
   */
  async verifyPassword(userId: number, password: string) {
    const user = await this.getUserById(userId);
    if (!user) return false;
    return bcrypt.compare(password, user.password);
  },

  /**
   * Create a new user
   */
  async createUser(userData: InsertUser & { oauthId?: string; oauthProvider?: string; email?: string }) {
    const hashedPassword = await bcrypt.hash(userData.password, 10);
    const result = await db
      .insert(schema.users)
      .values({
        username: userData.username,
        password: hashedPassword,
      })
      .returning();
    const newUser = result[0];

    // Add user profile if OAuth data present
    if (userData.oauthId || userData.email) {
      await sqlite.prepare(`
        INSERT INTO user_profiles (user_id, email, oauth_id, oauth_provider)
        VALUES (?, ?, ?, ?)
      `).run(
        newUser.id,
        userData.email || null,
        userData.oauthId || null,
        userData.oauthProvider || null
      );
    }

    // Track analytics
    this.trackAnalytics({
      event: 'user_created',
      userId: newUser.id,
      timestamp: new Date(),
      metadata: {
        method: userData.oauthProvider || 'local'
      }
    });

    return {
      id: newUser.id,
      username: newUser.username,
      oauthId: userData.oauthId,
      oauthProvider: userData.oauthProvider
    };
  },

  /**
   * Get all items
   */
  async getItems() {
    return db.query.items.findMany({
      orderBy: (items, { desc }) => [desc(items.reportedAt)],
    });
  },

  /**
   * Get a specific item by ID
   */
  async getItem(id: number) {
    return db.query.items.findFirst({
      where: eq(schema.items.id, id),
    });
  },

  /**
   * Create a new item
   */
  async createItem(itemData: InsertItem) {
    try {
      // Get location coordinates
      let locationLat = null;
      let locationLng = null;

      if (itemData.location) {
        const locationData = await getCoordinates(itemData.location);
        if (locationData.success) {
          locationLat = locationData.lat;
          locationLng = locationData.lng;
        }
      }

      // Determine category from image if available
      let category = null;
      if (itemData.imageUrl) {
        // Get full path to image
        const imagePath = itemData.imageUrl.startsWith('/uploads/') 
          ? `${process.cwd()}${itemData.imageUrl}`
          : `${process.cwd()}/uploads/${itemData.imageUrl.split('/').pop()}`;

        // Analyze image
        const analysis = await analyzeImage(imagePath);
        category = suggestItemCategory(analysis);
      }

      // Insert with additional data
      const stmt = sqlite.prepare(`
        INSERT INTO items 
        (title, description, type, location, image_url, reported_by, category, location_lat, location_lng)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);

      const info = stmt.run(
        itemData.title,
        itemData.description,
        itemData.type,
        itemData.location,
        itemData.imageUrl || null,
        itemData.reportedBy,
        category,
        locationLat,
        locationLng
      );

      const newItem = await this.getItem(info.lastInsertRowid as number);

      if (newItem) {
        // Track analytics
        this.trackAnalytics({
          event: 'item_created',
          userId: null, // We don't have user ID here, only username
          itemId: newItem.id,
          timestamp: new Date(),
          metadata: {
            type: newItem.type,
            category: category
          }
        });

        // Process for recommendations asynchronously
        processNewItem(newItem).catch(err => {
          log(`Error processing item for recommendations: ${err.message}`, 'storage');
        });
      }

      return newItem;
    } catch (error) {
      log(`Error creating item: ${(error as Error).message}`, 'storage');
      // Fallback to basic insert
      const result = await db.insert(schema.items).values(itemData).returning();
      return result[0];
    }
  },

  /**
   * Update an item's status
   */
  async updateItemStatus(id: number, status: string) {
    const result = await db
      .update(schema.items)
      .set({ status })
      .where(eq(schema.items.id, id))
      .returning();

    // Track status change
    this.trackAnalytics({
      event: 'item_status_updated',
      itemId: id,
      timestamp: new Date(),
      metadata: {
        status
      }
    });

    return result[0];
  },

  /**
   * Search for items matching a query
   */
  async searchItems(query: string) {
    const normalizedQuery = query.toLowerCase();
    const items = await this.getItems();

    // Track search query
    this.trackAnalytics({
      event: 'search_performed',
      timestamp: new Date(),
      metadata: {
        query: normalizedQuery
      }
    });

    return items.filter(item => 
      item.title.toLowerCase().includes(normalizedQuery) ||
      item.description.toLowerCase().includes(normalizedQuery) ||
      item.location.toLowerCase().includes(normalizedQuery)
    );
  },

  /**
   * Get messages for an item
   */
  async getMessages(itemId?: number) {
    if (itemId) {
      return db.query.messages.findMany({
        where: eq(schema.messages.itemId, itemId),
        orderBy: (messages, { asc }) => [asc(messages.sentAt)],
      });
    }
    return db.query.messages.findMany({
      orderBy: (messages, { asc }) => [asc(messages.sentAt)],
    });
  },

  /**
   * Create a new message
   */
  async createMessage(messageData: InsertMessage) {
    const result = await db
      .insert(schema.messages)
      .values(messageData)
      .returning();

    // Track message creation
    this.trackAnalytics({
      event: 'message_sent',
      itemId: messageData.itemId,
      timestamp: new Date(),
      metadata: {
        sender: messageData.sender,
        receiver: messageData.receiver
      }
    });

    return result[0];
  },

  /**
   * Mark messages as read
   */
  async markMessagesAsRead(receiver: string) {
    await db
      .update(schema.messages)
      .set({ read: true })
      .where(eq(schema.messages.receiver, receiver));

    // Track messages read
    this.trackAnalytics({
      event: 'messages_read',
      timestamp: new Date(),
      metadata: {
        receiver
      }
    });
  },

  /**
   * Upload an image and return its URL
   */
  async uploadImage(file: Express.Multer.File) {
    const uploadDir = join(process.cwd(), 'uploads');
    const filename = `${Date.now()}-${file.originalname.replace(/\s+/g, '-')}`;
    const filePath = join(uploadDir, filename);

    await writeFile(filePath, file.buffer);

    // Track image upload
    this.trackAnalytics({
      event: 'image_uploaded',
      timestamp: new Date(),
      metadata: {
        filename,
        size: file.size
      }
    });

    return `/uploads/${filename}`;
  },

  /**
   * Create a match between two items
   */
  async createItemMatch(itemId: number, matchedItemId: number, score: number) {
    try {
      const stmt = sqlite.prepare(`
        INSERT OR REPLACE INTO item_matches
        (item_id, matched_item_id, match_score)
        VALUES (?, ?, ?)
      `);

      stmt.run(itemId, matchedItemId, score);
      return true;
    } catch (error) {
      log(`Error creating item match: ${(error as Error).message}`, 'storage');
      return false;
    }
  },

  /**
   * Get matches for an item
   */
  async getItemMatches(itemId: number) {
    try {
      const matches = await sqlite.prepare(`
        SELECT m.*, i.* FROM item_matches m
        JOIN items i ON m.matched_item_id = i.id
        WHERE m.item_id = ?
        ORDER BY m.match_score DESC
      `).all(itemId);

      return matches;
    } catch (error) {
      log(`Error getting item matches: ${(error as Error).message}`, 'storage');
      return [];
    }
  },

  /**
   * Track analytics event
   */
  async trackAnalytics(event: AnalyticsEvent) {
    try {
      if (pool) {
        await trackEvent(pool, event);
      }
    } catch (error) {
      log(`Error tracking analytics: ${(error as Error).message}`, 'storage');
    }
  },

  /**
   * Update user profile
   */
  async updateUserProfile(userId: number, profileData: {
    email?: string;
    phone?: string;
    fullName?: string;
    avatarUrl?: string;
    preferences?: Record<string, any>;
  }) {
    try {
      // Check if profile exists
      const existingProfile = await sqlite.prepare(`
        SELECT * FROM user_profiles WHERE user_id = ?
      `).get(userId);

      if (existingProfile) {
        // Update existing profile
        await sqlite.prepare(`
          UPDATE user_profiles
          SET 
            email = COALESCE(?, email),
            phone = COALESCE(?, phone),
            full_name = COALESCE(?, full_name),
            avatar_url = COALESCE(?, avatar_url),
            preferences = COALESCE(?, preferences)
          WHERE user_id = ?
        `).run(
          profileData.email || null,
          profileData.phone || null,
          profileData.fullName || null,
          profileData.avatarUrl || null,
          profileData.preferences ? JSON.stringify(profileData.preferences) : null,
          userId
        );
      } else {
        // Create new profile
        await sqlite.prepare(`
          INSERT INTO user_profiles
          (user_id, email, phone, full_name, avatar_url, preferences)
          VALUES (?, ?, ?, ?, ?, ?)
        `).run(
          userId,
          profileData.email || null,
          profileData.phone || null,
          profileData.fullName || null,
          profileData.avatarUrl || null,
          profileData.preferences ? JSON.stringify(profileData.preferences) : null
        );
      }

      return true;
    } catch (error) {
      log(`Error updating user profile: ${(error as Error).message}`, 'storage');
      return false;
    }
  }
};