
import { log } from './vite';
import { storage } from './storage';
import { sendEmail, queueEmail } from './email-service';
import { db } from './db';
import { pgTable, serial, integer, text, timestamp, boolean } from 'drizzle-orm/pg-core';
import { eq, and } from 'drizzle-orm';

// Define claims schema
export const claims = pgTable('claims', {
  id: serial('id').primaryKey(),
  itemId: integer('item_id').notNull(),
  userId: integer('user_id').notNull(),
  status: text('status').notNull().default('pending'), // pending, approved, rejected
  description: text('description').notNull(),
  contactInfo: text('contact_info'),
  evidenceUrl: text('evidence_url'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
  verified: boolean('verified').default(false)
});

// Create claim interface
export interface Claim {
  id: number;
  itemId: number;
  userId: number;
  status: 'pending' | 'approved' | 'rejected';
  description: string;
  contactInfo?: string;
  evidenceUrl?: string;
  createdAt: Date;
  updatedAt: Date;
  verified: boolean;
}

// Create claim request interface
export interface CreateClaimRequest {
  itemId: number;
  userId: number;
  description: string;
  contactInfo?: string;
  evidenceUrl?: string;
}

/**
 * Create a new claim for an item
 */
export async function createClaim(claimData: CreateClaimRequest): Promise<Claim | null> {
  try {
    // First check if user already has a pending claim for this item
    const existingClaim = await db.query.claims.findFirst({
      where: and(
        eq(claims.itemId, claimData.itemId),
        eq(claims.userId, claimData.userId),
        eq(claims.status, 'pending')
      )
    });
    
    if (existingClaim) {
      log(`User already has a pending claim for this item: ${claimData.itemId}`, 'claims');
      return null;
    }
    
    // Create new claim
    const result = await db.insert(claims).values({
      itemId: claimData.itemId,
      userId: claimData.userId,
      description: claimData.description,
      contactInfo: claimData.contactInfo,
      evidenceUrl: claimData.evidenceUrl,
      createdAt: new Date(),
      updatedAt: new Date()
    }).returning();
    
    if (!result.length) {
      return null;
    }
    
    const newClaim = result[0];
    
    // Get the item details
    const item = await storage.getItem(claimData.itemId);
    if (!item) {
      return newClaim;
    }
    
    // Get the reporter of the item
    const itemOwner = await storage.getUserByUsername(item.reportedBy);
    const claimer = await storage.getUserById(claimData.userId);
    
    // Send notification to item reporter
    if (itemOwner && itemOwner.email && claimer) {
      queueEmail(itemOwner.email, 'itemClaimed', {
        itemTitle: item.title,
        userName: itemOwner.username,
        claimerName: claimer.username
      });
    }
    
    // Log the event
    const analyticsData = {
      event: 'item_claimed',
      userId: claimData.userId,
      itemId: claimData.itemId,
      timestamp: new Date(),
      metadata: {
        claimId: newClaim.id,
        itemType: item?.type
      }
    };
    storage.trackAnalytics(analyticsData);
    
    return newClaim;
  } catch (error) {
    log(`Error creating claim: ${(error as Error).message}`, 'claims');
    return null;
  }
}

/**
 * Get all claims for an item
 */
export async function getItemClaims(itemId: number): Promise<Claim[]> {
  try {
    return await db.query.claims.findMany({
      where: eq(claims.itemId, itemId),
      orderBy: (claims, { desc }) => [desc(claims.createdAt)]
    });
  } catch (error) {
    log(`Error getting item claims: ${(error as Error).message}`, 'claims');
    return [];
  }
}

/**
 * Get all claims submitted by a user
 */
export async function getUserClaims(userId: number): Promise<Claim[]> {
  try {
    return await db.query.claims.findMany({
      where: eq(claims.userId, userId),
      orderBy: (claims, { desc }) => [desc(claims.createdAt)]
    });
  } catch (error) {
    log(`Error getting user claims: ${(error as Error).message}`, 'claims');
    return [];
  }
}

/**
 * Update claim status (approve or reject)
 */
export async function updateClaimStatus(
  claimId: number,
  status: 'approved' | 'rejected',
  itemOwnerId: number
): Promise<Claim | null> {
  try {
    // Get the claim
    const claim = await db.query.claims.findFirst({
      where: eq(claims.id, claimId)
    });
    
    if (!claim) {
      return null;
    }
    
    // Get the item
    const item = await storage.getItem(claim.itemId);
    if (!item) {
      return null;
    }
    
    // Verify the item belongs to the user making the update
    const itemOwner = await storage.getUserByUsername(item.reportedBy);
    if (!itemOwner || itemOwner.id !== itemOwnerId) {
      log(`Unauthorized claim status update attempt: ${claimId}`, 'claims');
      return null;
    }
    
    // Update the claim
    const result = await db
      .update(claims)
      .set({
        status,
        updatedAt: new Date()
      })
      .where(eq(claims.id, claimId))
      .returning();
    
    if (!result.length) {
      return null;
    }
    
    const updatedClaim = result[0];
    
    // If approved, update item status to 'closed'
    if (status === 'approved') {
      await storage.updateItemStatus(item.id, 'closed');
      
      // Reject all other pending claims for this item
      await db
        .update(claims)
        .set({
          status: 'rejected',
          updatedAt: new Date()
        })
        .where(
          and(
            eq(claims.itemId, item.id),
            eq(claims.status, 'pending'),
            eq(claims.id, claimId).not()
          )
        );
    }
    
    // Get the claimer
    const claimer = await storage.getUserById(claim.userId);
    
    // Send notification to claimer
    if (claimer && claimer.email) {
      const emailTemplate = status === 'approved' ? 'claimApproved' : 'claimRejected';
      queueEmail(claimer.email, 'itemClaimed', {
        itemTitle: item.title,
        userName: claimer.username,
        status: status
      });
    }
    
    // Log the event
    const analyticsData = {
      event: `claim_${status}`,
      userId: itemOwnerId,
      itemId: item.id,
      timestamp: new Date(),
      metadata: {
        claimId: claimId,
        claimerId: claim.userId
      }
    };
    storage.trackAnalytics(analyticsData);
    
    return updatedClaim;
  } catch (error) {
    log(`Error updating claim status: ${(error as Error).message}`, 'claims');
    return null;
  }
}

/**
 * Verify a claim with provided evidence
 */
export async function verifyClaimEvidence(claimId: number): Promise<boolean> {
  try {
    const claim = await db.query.claims.findFirst({
      where: eq(claims.id, claimId)
    });
    
    if (!claim || !claim.evidenceUrl) {
      return false;
    }
    
    // In a real implementation, this would involve some verification process
    // For now, we'll just mark it as verified
    
    const result = await db
      .update(claims)
      .set({
        verified: true,
        updatedAt: new Date()
      })
      .where(eq(claims.id, claimId))
      .returning();
    
    return result.length > 0;
  } catch (error) {
    log(`Error verifying claim: ${(error as Error).message}`, 'claims');
    return false;
  }
}
