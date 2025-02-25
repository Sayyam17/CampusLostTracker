import { Item, InsertItem, Message, InsertMessage } from "@shared/schema";
import { writeFile } from "fs/promises";
import { join } from "path";

export interface IStorage {
  // Items
  getItems(): Promise<Item[]>;
  getItem(id: number): Promise<Item | undefined>;
  createItem(item: InsertItem): Promise<Item>;
  updateItemStatus(id: number, status: string): Promise<Item | undefined>;
  searchItems(query: string): Promise<Item[]>;
  uploadImage(file: Express.Multer.File): Promise<string>;

  // Messages
  getMessages(itemId: number): Promise<Message[]>;
  createMessage(message: InsertMessage): Promise<Message>;
}

export class MemStorage implements IStorage {
  private items: Map<number, Item>;
  private messages: Map<number, Message>;
  private itemId: number = 1;
  private messageId: number = 1;

  constructor() {
    this.items = new Map();
    this.messages = new Map();
  }

  async uploadImage(file: Express.Multer.File): Promise<string> {
    const uploadDir = join(process.cwd(), 'uploads');
    const filename = `${Date.now()}-${file.originalname}`;
    const filepath = join(uploadDir, filename);

    await writeFile(filepath, file.buffer);
    return `/uploads/${filename}`;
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

  async searchItems(query: string): Promise<Item[]> {
    const lowercaseQuery = query.toLowerCase();
    return Array.from(this.items.values()).filter(item =>
      item.title.toLowerCase().includes(lowercaseQuery) ||
      item.description.toLowerCase().includes(lowercaseQuery) ||
      item.location.toLowerCase().includes(lowercaseQuery)
    );
  }

  async getMessages(itemId: number): Promise<Message[]> {
    return Array.from(this.messages.values())
      .filter(msg => msg.itemId === itemId)
      .sort((a, b) => a.sentAt.getTime() - b.sentAt.getTime());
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