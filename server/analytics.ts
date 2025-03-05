
import { db } from './db';
import { pgTable, text, serial, integer, timestamp } from "drizzle-orm/pg-core";

// First create an analytics event table
export const analyticsEvents = pgTable("analytics_events", {
  id: serial("id").primaryKey(),
  eventType: text("event_type").notNull(),
  userId: integer("user_id"),
  metadata: text("metadata"), // JSON stringified data
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Track various types of events
export async function trackEvent(eventType: string, userId?: number, metadata?: Record<string, any>) {
  await db.insert(analyticsEvents)
    .values({
      eventType,
      userId,
      metadata: metadata ? JSON.stringify(metadata) : null,
    });
}

// Generate reports
export async function generateItemsReport(startDate: Date, endDate: Date) {
  // Items reported by type and status
  const itemStats = await db.query(`
    SELECT 
      type, 
      status, 
      COUNT(*) as count 
    FROM items 
    WHERE reported_at BETWEEN $1 AND $2 
    GROUP BY type, status
  `, [startDate, endDate]);
  
  // Success rate (items marked as closed)
  const successRate = await db.query(`
    SELECT 
      type,
      SUM(CASE WHEN status = 'closed' THEN 1 ELSE 0 END)::float / COUNT(*)::float as success_rate
    FROM items
    WHERE reported_at BETWEEN $1 AND $2
    GROUP BY type
  `, [startDate, endDate]);
  
  // Average time to close
  const timeToClose = await db.query(`
    SELECT 
      AVG(EXTRACT(EPOCH FROM (updated_at - reported_at)) / 86400) as avg_days_to_close
    FROM items
    WHERE status = 'closed' AND reported_at BETWEEN $1 AND $2
  `, [startDate, endDate]);
  
  return {
    itemStats,
    successRate,
    timeToClose: timeToClose[0]?.avg_days_to_close || 0
  };
}
