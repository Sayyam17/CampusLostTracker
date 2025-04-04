
import { db } from './db';
import { users, items, messages } from '@shared/schema';
import { eq, and, or, like } from 'drizzle-orm';

// Select all users
const allUsers = await db.select().from(users);

// Find user by username
const user = await db.select()
  .from(users)
  .where(eq(users.username, 'someuser'));

// Insert new item
const newItem = await db.insert(items)
  .values({
    title: 'Lost Phone',
    description: 'iPhone 13',
    type: 'lost',
    location: 'Library',
    reportedBy: 'user123'
  })
  .returning();

// Search items
const searchResults = await db.select()
  .from(items)
  .where(like(items.title, '%phone%'));
