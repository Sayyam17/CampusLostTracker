import { pgTable, text, serial, integer, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull(),
  password: text("password").notNull(),
  email: text("email"),
  fullName: text("full_name"),
  phone: text("phone"),
  studentId: text("student_id"),
  department: text("department"),
  bio: text("bio"),
  avatarUrl: text("avatar_url"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const items = pgTable("items", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  type: text("type").notNull(), // 'lost' or 'found'
  category: text("category"),
  status: text("status").notNull().default('open'), // 'open', 'closed'
  location: text("location").notNull(),
  contactPhone: text("contact_phone"),
  lostFoundDate: timestamp("lost_found_date"),
  imageUrl: text("image_url"),
  reportedBy: text("reported_by").notNull(),
  reportedAt: timestamp("reported_at").notNull().defaultNow(),
});

export const messages = pgTable("messages", {
  id: serial("id").primaryKey(),
  itemId: integer("item_id").notNull(),
  sender: text("sender").notNull(),
  receiver: text("receiver").notNull(),
  content: text("content").notNull(),
  sentAt: timestamp("sent_at").notNull().defaultNow(),
});

export const insertUserSchema = createInsertSchema(users)
  .omit({ id: true, createdAt: true })
  .extend({
    email: z.string().email().optional(),
    fullName: z.string().optional(),
    phone: z.string().optional(),
    studentId: z.string().optional(),
    department: z.string().optional(),
    bio: z.string().optional(),
    avatarUrl: z.string().optional(),
  });

export const insertItemSchema = createInsertSchema(items)
  .omit({ id: true, status: true, reportedAt: true })
  .extend({
    type: z.enum(['lost', 'found']),
    category: z.enum(['electronics', 'clothing', 'jewelry', 'documents', 'keys', 'other']).optional(),
    imageUrl: z.string().optional(),
    contactPhone: z.string().optional(),
    lostFoundDate: z.date().optional()
  });

export const insertMessageSchema = createInsertSchema(messages)
  .omit({ id: true, sentAt: true });

export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type Item = typeof items.$inferSelect;
export type InsertItem = z.infer<typeof insertItemSchema>;
export type Message = typeof messages.$inferSelect;
export type InsertMessage = z.infer<typeof insertMessageSchema>;