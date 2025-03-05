
import { Pool } from '@neondatabase/serverless';
import { log } from './vite';

// Analytics event types
export interface AnalyticsEvent {
  event: string;
  userId?: number;
  itemId?: number;
  timestamp: Date;
  metadata?: Record<string, any>;
}

// Analytics tables in database
const ANALYTICS_TABLE = 'analytics_events';
const REPORTING_TABLE = 'analytics_reporting';

/**
 * Initialize analytics tables if they don't exist
 */
export async function initializeAnalytics(pool: Pool): Promise<void> {
  try {
    // Create events table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS ${ANALYTICS_TABLE} (
        id SERIAL PRIMARY KEY,
        event_name VARCHAR(50) NOT NULL,
        user_id INTEGER,
        item_id INTEGER,
        timestamp TIMESTAMP NOT NULL DEFAULT NOW(),
        metadata JSONB
      )
    `);
    
    // Create reporting table for aggregated data
    await pool.query(`
      CREATE TABLE IF NOT EXISTS ${REPORTING_TABLE} (
        id SERIAL PRIMARY KEY,
        report_name VARCHAR(50) NOT NULL,
        report_date DATE NOT NULL,
        data JSONB NOT NULL,
        created_at TIMESTAMP NOT NULL DEFAULT NOW()
      )
    `);
    
    log('Analytics tables initialized', 'analytics');
  } catch (error) {
    log(`Failed to initialize analytics: ${(error as Error).message}`, 'analytics');
  }
}

/**
 * Track an analytics event
 */
export async function trackEvent(pool: Pool, event: AnalyticsEvent): Promise<void> {
  try {
    await pool.query(`
      INSERT INTO ${ANALYTICS_TABLE} 
      (event_name, user_id, item_id, timestamp, metadata)
      VALUES ($1, $2, $3, $4, $5)
    `, [
      event.event,
      event.userId || null,
      event.itemId || null,
      event.timestamp,
      event.metadata ? JSON.stringify(event.metadata) : null
    ]);
  } catch (error) {
    log(`Error tracking event: ${(error as Error).message}`, 'analytics');
  }
}

/**
 * Generate daily report aggregating events
 */
export async function generateDailyReport(pool: Pool, date: Date = new Date()): Promise<void> {
  try {
    // Format date to YYYY-MM-DD
    const formattedDate = date.toISOString().split('T')[0];
    
    // Get start and end of the specified day
    const startDate = new Date(formattedDate);
    const endDate = new Date(formattedDate);
    endDate.setDate(endDate.getDate() + 1);
    
    // Count events by type
    const eventCountsResult = await pool.query(`
      SELECT event_name, COUNT(*) as count
      FROM ${ANALYTICS_TABLE}
      WHERE timestamp >= $1 AND timestamp < $2
      GROUP BY event_name
      ORDER BY count DESC
    `, [startDate, endDate]);
    
    // User activity
    const userActivityResult = await pool.query(`
      SELECT user_id, COUNT(*) as event_count
      FROM ${ANALYTICS_TABLE}
      WHERE timestamp >= $1 AND timestamp < $2 AND user_id IS NOT NULL
      GROUP BY user_id
      ORDER BY event_count DESC
      LIMIT 10
    `, [startDate, endDate]);
    
    // Item activity
    const itemActivityResult = await pool.query(`
      SELECT item_id, COUNT(*) as event_count
      FROM ${ANALYTICS_TABLE}
      WHERE timestamp >= $1 AND timestamp < $2 AND item_id IS NOT NULL
      GROUP BY item_id
      ORDER BY event_count DESC
      LIMIT 10
    `, [startDate, endDate]);
    
    // Count new users
    const newUsersResult = await pool.query(`
      SELECT COUNT(*) as count
      FROM ${ANALYTICS_TABLE}
      WHERE timestamp >= $1 AND timestamp < $2 AND event_name = 'registration'
    `, [startDate, endDate]);
    
    // Count new items
    const newItemsResult = await pool.query(`
      SELECT COUNT(*) as count
      FROM ${ANALYTICS_TABLE}
      WHERE timestamp >= $1 AND timestamp < $2 AND event_name = 'item_created'
    `, [startDate, endDate]);
    
    // Build report data
    const reportData = {
      date: formattedDate,
      events: eventCountsResult.rows,
      topUsers: userActivityResult.rows,
      topItems: itemActivityResult.rows,
      newUsers: parseInt(newUsersResult.rows[0]?.count || '0'),
      newItems: parseInt(newItemsResult.rows[0]?.count || '0')
    };
    
    // Store report
    await pool.query(`
      INSERT INTO ${REPORTING_TABLE} (report_name, report_date, data)
      VALUES ($1, $2, $3)
    `, ['daily_summary', formattedDate, JSON.stringify(reportData)]);
    
    log(`Generated daily analytics report for ${formattedDate}`, 'analytics');
  } catch (error) {
    log(`Error generating report: ${(error as Error).message}`, 'analytics');
  }
}

/**
 * Get analytics report
 */
export async function getAnalyticsReport(
  pool: Pool,
  reportName: string,
  date: Date
): Promise<Record<string, any> | null> {
  try {
    const formattedDate = date.toISOString().split('T')[0];
    
    const result = await pool.query(`
      SELECT data
      FROM ${REPORTING_TABLE}
      WHERE report_name = $1 AND report_date = $2
      ORDER BY created_at DESC
      LIMIT 1
    `, [reportName, formattedDate]);
    
    if (result.rows.length === 0) {
      return null;
    }
    
    return result.rows[0].data;
  } catch (error) {
    log(`Error retrieving report: ${(error as Error).message}`, 'analytics');
    return null;
  }
}

/**
 * Schedule automatic report generation
 */
export function scheduleReportGeneration(pool: Pool): void {
  // Generate report for yesterday
  const generateYesterdayReport = async () => {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    await generateDailyReport(pool, yesterday);
  };
  
  // Run daily at 1:00 AM
  setInterval(() => {
    const now = new Date();
    if (now.getHours() === 1 && now.getMinutes() === 0) {
      generateYesterdayReport().catch(err => {
        log(`Scheduled report generation error: ${err.message}`, 'analytics');
      });
    }
  }, 60 * 1000); // Check every minute
  
  // Also generate a report for yesterday on startup
  generateYesterdayReport().catch(err => {
    log(`Initial report generation error: ${err.message}`, 'analytics');
  });
}
