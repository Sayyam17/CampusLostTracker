import { eq, ilike, or } from "drizzle-orm";
import { db, pool } from "../server/db.ts"; // Import db and pool from db.ts
import {
  users,
  items,
  messages,
  InsertUser,
  InsertItem,
  InsertMessage,
  User,
  Item,
  Message,
} from "@shared/schema";
import { writeFile } from "fs/promises";
import { join } from "path";
import session from "express-session";
import createPgSession from "connect-pg-simple";

// Initialize session store with PgSession
const PgSession = createPgSession(session);

export class DbStorage {
  sessionStore: session.Store;

  constructor() {
    // Initialize session store with the pool from db.ts
    this.sessionStore = new PgSession({
      pool, // Use the pool imported from db.ts
      tableName: "users", 
    });
  }

  async uploadImage(file: Express.Multer.File): Promise<string> {
    const uploadDir = join(process.cwd(), "uploads");
    const filename = `${Date.now()}-${file.originalname}`;
    const filepath = join(uploadDir, filename);

    await writeFile(filepath, file.buffer);
    return `/uploads/${filename}`;
  }

  // Users
  async getUser(id: number): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
    return result[0];
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.username, username)).limit(1);
    return result[0];
  }

  async createUser(user: InsertUser): Promise<User> {
    const result = await db.insert(users).values(user).returning();
    return result[0];
  }

  // Items
  async getItems(): Promise<Item[]> {
    return db.select().from(items);
  }

  async getItem(id: number): Promise<Item | undefined> {
    const result = await db.select().from(items).where(eq(items.id, id)).limit(1);
    return result[0];
  }

  async createItem(item: InsertItem): Promise<Item> {
    const result = await db.insert(items).values(item).returning();
    return result[0];
  }

  async updateItemStatus(id: number, status: string): Promise<Item | undefined> {
    const result = await db.update(items).set({ status }).where(eq(items.id, id)).returning();
    return result[0];
  }

  async deleteItem(id: number): Promise<boolean> {
    const result = await db.delete(items).where(eq(items.id, id)).returning();
    return result.length > 0;
  }

  async searchItems(query: string): Promise<Item[]> {
    const pattern = `%${query}%`;
    return db
      .select()
      .from(items)
      .where(
        or(
          ilike(items.title, pattern),
          ilike(items.description, pattern),
          ilike(items.location, pattern)
        )
      );
  }

  // Messages
  async getMessages(itemId?: number): Promise<Message[]> {
    const base = db.select().from(messages).orderBy(messages.sentAt);
    if (itemId !== undefined) {
      return base.where(eq(messages.itemId, itemId));
    }
    return base;
  }

  async createMessage(message: InsertMessage): Promise<Message> {
    const result = await db.insert(messages).values(message).returning();
    return result[0];
  }
}
