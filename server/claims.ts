
import { db } from './db';
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { pgTable, text, serial, integer, boolean, timestamp } from "drizzle-orm/pg-core";

// First, you'd need to add a claims table to your schema
export const claims = pgTable("claims", {
  id: serial("id").primaryKey(),
  itemId: integer("item_id").notNull(),
  claimantId: integer("claimant_id").notNull(),
  status: text("status").notNull().default('pending'), // 'pending', 'approved', 'rejected'
  description: text("description").notNull(),
  claimedAt: timestamp("claimed_at").notNull().defaultNow(),
  verificationCode: text("verification_code"),
  resolvedAt: timestamp("resolved_at"),
});

export const insertClaimSchema = createInsertSchema(claims)
  .omit({ id: true, status: true, claimedAt: true, verificationCode: true, resolvedAt: true });

export type Claim = typeof claims.$inferSelect;
export type InsertClaim = z.infer<typeof insertClaimSchema>;

// Generate a random verification code
function generateVerificationCode(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

export async function createClaim(data: InsertClaim) {
  const verificationCode = generateVerificationCode();
  
  const claim = await db.insert(claims)
    .values({
      ...data,
      verificationCode,
    })
    .returning();
  
  // This would trigger an email or SMS to the item owner
  // notifyItemOwner(claim[0]);
  
  return claim[0];
}

export async function verifyClaim(claimId: number, code: string) {
  const claim = await db.query.claims.findFirst({
    where: eq(claims.id, claimId)
  });
  
  if (!claim) {
    throw new Error('Claim not found');
  }
  
  if (claim.status !== 'pending') {
    throw new Error('Claim is no longer pending');
  }
  
  if (claim.verificationCode !== code) {
    throw new Error('Invalid verification code');
  }
  
  // Update claim status
  const updatedClaim = await db.update(claims)
    .set({
      status: 'approved',
      resolvedAt: new Date()
    })
    .where(eq(claims.id, claimId))
    .returning();
  
  // Update item status
  await db.update(items)
    .set({ status: 'closed' })
    .where(eq(items.id, claim.itemId));
  
  return updatedClaim[0];
}
