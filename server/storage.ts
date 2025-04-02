import { Item, InsertItem, Message, InsertMessage, User, InsertUser } from "@shared/schema";
import { writeFile } from "fs/promises";
import { join } from "path";
import session from "express-session";
import createMemoryStore from "memorystore";

const MemoryStore = createMemoryStore(session);

export interface IStorage {
  // Users
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Items
  getItems(): Promise<Item[]>;
  getItem(id: number): Promise<Item | undefined>;
  createItem(item: InsertItem): Promise<Item>;
  updateItemStatus(id: number, status: string): Promise<Item | undefined>;
  deleteItem(id: number): Promise<boolean>;
  searchItems(query: string): Promise<Item[]>;
  uploadImage(file: Express.Multer.File): Promise<string>;

  // Messages
  getMessages(itemId?: number): Promise<Message[]>;
  createMessage(message: InsertMessage): Promise<Message>;

  // Session
  sessionStore: session.Store;
}

export class MemStorage implements IStorage {
  private items: Map<number, Item>;
  private messages: Map<number, Message>;
  private users: Map<number, User>;
  private usernames: Map<string, number>;
  private userId: number = 1;
  private itemId: number = 1;
  private messageId: number = 1;
  sessionStore: session.Store;

  constructor() {
    this.items = new Map();
    this.messages = new Map();
    this.users = new Map();
    this.usernames = new Map();
    this.sessionStore = new MemoryStore({
      checkPeriod: 86400000 // prune expired entries every 24h
    });
  }

  async uploadImage(file: Express.Multer.File): Promise<string> {
    const uploadDir = join(process.cwd(), 'uploads');
    const filename = `${Date.now()}-${file.originalname}`;
    const filepath = join(uploadDir, filename);

    await writeFile(filepath, file.buffer);
    return `/uploads/${filename}`;
  }

  async getUser(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const userId = this.usernames.get(username);
    if (userId === undefined) return undefined;
    return this.users.get(userId);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = this.userId++;
    const user: User = {
      ...insertUser,
      id,
      email: insertUser.email || null,
      fullName: insertUser.fullName || null,
      phone: insertUser.phone || null,
      studentId: insertUser.studentId || null,
      department: insertUser.department || null,
      bio: insertUser.bio || null,
      avatarUrl: insertUser.avatarUrl || null,
      createdAt: new Date()
    };
    this.users.set(id, user);
    this.usernames.set(user.username, id);
    return user;
  }

  async getItems(): Promise<Item[]> {
    return Array.from(this.items.values());
  }

  async getItem(id: number): Promise<Item | undefined> {
    return this.items.get(id);
  }

  async createItem(insertItem: InsertItem): Promise<Item> {
    const id = this.itemId++;
    const item: Item = {
      ...insertItem,
      id,
      status: 'open',
      category: insertItem.category || null,
      imageUrl: insertItem.imageUrl || null,
      contactPhone: insertItem.contactPhone || null,
      lostFoundDate: insertItem.lostFoundDate || null,
      reportedAt: new Date()
    };
    this.items.set(id, item);
    return item;
  }

  async updateItemStatus(id: number, status: string): Promise<Item | undefined> {
    const item = this.items.get(id);
    if (!item) return undefined;

    const updatedItem = { ...item, status };
    this.items.set(id, updatedItem);
    return updatedItem;
  }

  async deleteItem(id: number): Promise<boolean> {
    const item = this.items.get(id);
    if (!item) return false;
    
    return this.items.delete(id);
  }

  async searchItems(query: string): Promise<Item[]> {
    const lowercaseQuery = query.toLowerCase();
    return Array.from(this.items.values()).filter(item =>
      item.title.toLowerCase().includes(lowercaseQuery) ||
      item.description.toLowerCase().includes(lowercaseQuery) ||
      item.location.toLowerCase().includes(lowercaseQuery)
    );
  }

  async getMessages(itemId?: number): Promise<Message[]> {
    const allMessages = Array.from(this.messages.values());
    
    if (itemId !== undefined) {
      return allMessages
        .filter(msg => msg.itemId === itemId)
        .sort((a, b) => a.sentAt.getTime() - b.sentAt.getTime());
    }
    
    return allMessages.sort((a, b) => a.sentAt.getTime() - b.sentAt.getTime());
  }

  async createMessage(insertMessage: InsertMessage): Promise<Message> {
    const id = this.messageId++;
    const message: Message = {
      ...insertMessage,
      id,
      sentAt: new Date()
    };
    this.messages.set(id, message);
    return message;
  }
}

export const storage = new MemStorage();