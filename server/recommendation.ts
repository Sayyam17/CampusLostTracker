
import { db } from './db';
import { items } from '@shared/schema';
import { eq, and, not, like } from 'drizzle-orm';

export async function findPotentialMatches(itemId: number) {
  // Get the target item
  const targetItem = await db.query.items.findFirst({
    where: eq(items.id, itemId)
  });
  
  if (!targetItem) {
    throw new Error('Item not found');
  }
  
  // Determine the complementary type
  const complementaryType = targetItem.type === 'lost' ? 'found' : 'lost';
  
  // Find potential matches based on keywords in title and description
  // This is a simple implementation - could be enhanced with NLP or ML
  const keywords = extractKeywords(targetItem.title + ' ' + targetItem.description);
  
  let matchQuery = and(
    eq(items.type, complementaryType),
    eq(items.status, 'open'),
    not(eq(items.id, targetItem.id))
  );
  
  // Add conditions for each keyword
  for (const keyword of keywords) {
    if (keyword.length > 3) { // Only use meaningful keywords
      matchQuery = and(
        matchQuery,
        or(
          like(items.title, `%${keyword}%`),
          like(items.description, `%${keyword}%`)
        )
      );
    }
  }
  
  const potentialMatches = await db.query.items.findMany({
    where: matchQuery,
    orderBy: items.reportedAt,
  });
  
  return potentialMatches;
}

import natural from 'natural';
const tokenizer = new natural.WordTokenizer();
const tfidf = new natural.TfIdf();

function extractKeywords(text: string): string[] {
  // Remove punctuation and normalize
  const normalized = text.toLowerCase().replace(/[^\w\s]/g, '');
  
  // Tokenize and remove stopwords
  const tokens = tokenizer.tokenize(normalized) || [];
  const stopwords = new Set(natural.stopwords);
  
  // Use Porter stemming
  const stemmer = natural.PorterStemmer;
  return tokens
    .filter(token => token.length > 2 && !stopwords.has(token))
    .map(token => stemmer.stem(token));
}

export async function calculateMatchScore(item1: any, item2: any): Promise<number> {
  // Simple scoring based on text similarity
  // Could be enhanced with more sophisticated NLP techniques
  
  const keywords1 = extractKeywords(item1.title + ' ' + item1.description);
  const keywords2 = extractKeywords(item2.title + ' ' + item2.description);
  
  const set1 = new Set(keywords1);
  const set2 = new Set(keywords2);
  
  // Count matches
  let matchCount = 0;
  for (const word of set1) {
    if (set2.has(word)) {
      matchCount++;
    }
  }
  
  // Calculate Jaccard similarity
  const union = new Set([...set1, ...set2]).size;
  const similarity = union === 0 ? 0 : matchCount / union;
  
  // Location similarity (if locations match exactly, boost score)
  const locationMatch = item1.location === item2.location ? 0.3 : 0;
  
  // Time proximity (items reported close in time might be related)
  const timeProximity = Math.max(0, 0.2 - Math.abs(
    (new Date(item1.reportedAt).getTime() - new Date(item2.reportedAt).getTime()) / (1000 * 60 * 60 * 24 * 7) * 0.2
  ));
  
  return Math.min(1, similarity + locationMatch + timeProximity);
}
