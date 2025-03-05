
import { log } from './vite';
import { storage } from './storage';
import { areSimilarLocations, getCoordinates } from './location-service';
import { type Item } from '@shared/schema';
import { analyzeImage, suggestItemCategory } from './image-recognition';
import { queueEmail } from './email-service';

/**
 * Calculate similarity score between two items
 */
function calculateSimilarity(lostItem: Item, foundItem: Item): number {
  let score = 0;
  
  // Title and description similarity (basic word matching)
  const lostWords = (lostItem.title + ' ' + lostItem.description).toLowerCase().split(/\s+/);
  const foundWords = (foundItem.title + ' ' + foundItem.description).toLowerCase().split(/\s+/);
  
  // Count matching words
  const uniqueLostWords = [...new Set(lostWords)];
  const uniqueFoundWords = [...new Set(foundWords)];
  
  // Calculate word overlap
  const matchingWords = uniqueLostWords.filter(word => 
    uniqueFoundWords.includes(word) && word.length > 3
  ).length;
  
  // Base similarity on matching words
  score += matchingWords * 10;
  
  // Location similarity
  if (lostItem.location && foundItem.location) {
    if (lostItem.location.toLowerCase() === foundItem.location.toLowerCase()) {
      score += 30; // Exact location match
    } else if (areSimilarLocations(lostItem.location, foundItem.location)) {
      score += 20; // Similar location
    }
  }
  
  // Category similarity
  if (lostItem.category && foundItem.category && 
      lostItem.category.toLowerCase() === foundItem.category.toLowerCase()) {
    score += 20;
  }
  
  // Time proximity (items reported within a week of each other)
  const lostTime = new Date(lostItem.reportedAt).getTime();
  const foundTime = new Date(foundItem.reportedAt).getTime();
  const daysDifference = Math.abs(lostTime - foundTime) / (1000 * 60 * 60 * 24);
  
  if (daysDifference < 7) {
    score += Math.max(0, 10 - daysDifference); // More points for closer dates
  }
  
  return Math.min(100, score); // Cap at 100
}

/**
 * Process a new item and find potential matches
 */
export async function processNewItem(item: Item): Promise<void> {
  try {
    // Only process lost or found items
    if (item.type !== 'lost' && item.type !== 'found') {
      return;
    }
    
    // Get items of the opposite type
    const allItems = await storage.getItems();
    const oppositeType = item.type === 'lost' ? 'found' : 'lost';
    const potentialMatches = allItems.filter(i => i.type === oppositeType);
    
    // Calculate similarity scores
    const matchResults = potentialMatches.map(potentialMatch => ({
      item: potentialMatch,
      score: calculateSimilarity(
        item.type === 'lost' ? item : potentialMatch,
        item.type === 'found' ? item : potentialMatch
      )
    }));
    
    // Sort by score (highest first)
    matchResults.sort((a, b) => b.score - a.score);
    
    // Get top matches (score > 30)
    const topMatches = matchResults.filter(m => m.score > 30);
    
    // Store matches in database
    for (const match of topMatches) {
      await storage.createItemMatch(
        item.id,
        match.item.id,
        match.score
      );
    }
    
    // Send email notification for high matches (score > 70)
    const highMatches = matchResults.filter(m => m.score > 70);
    if (highMatches.length > 0) {
      // Get users to notify
      const reportedByUsername = item.reportedBy;
      const matchUsernames = highMatches.map(m => m.item.reportedBy);
      
      // Send emails
      for (const username of [reportedByUsername, ...matchUsernames]) {
        // Queue email notification
        queueEmail({
          recipient: username,
          subject: 'Potential item match found!',
          body: `We found a potential match for your ${item.type === 'lost' ? 'lost' : 'found'} item. 
                Please check your dashboard for more details.`,
          priority: 'high'
        });
      }
    }
    
    log(`Processed ${item.type} item ${item.id} and found ${topMatches.length} potential matches`, 'recommendation');
  } catch (error) {
    log(`Error processing new item: ${(error as Error).message}`, 'recommendation');
  }
}

/**
 * Get recommended matches for an item
 */
export async function getRecommendations(itemId: number): Promise<Item[]> {
  try {
    const matches = await storage.getItemMatches(itemId);
    return matches.map((match: any) => ({
      id: match.id,
      title: match.title,
      description: match.description,
      type: match.type,
      status: match.status,
      location: match.location,
      imageUrl: match.image_url,
      reportedBy: match.reported_by,
      reportedAt: match.reported_at,
      category: match.category,
      matchScore: match.match_score
    }));
  } catch (error) {
    log(`Error getting recommendations: ${(error as Error).message}`, 'recommendation');
    return [];
  }
}

interface RecommendationResult {
  matchedItems: Item[];
  score: number[];
}

/**
 * Find potential matches for a lost/found item
 */
export async function findMatches(item: Item): Promise<RecommendationResult> {
  try {
    // Get all items of the opposite type (lost <-> found)
    const oppositeType = item.type === 'lost' ? 'found' : 'lost';
    const allItems = await storage.getItems();
    const potentialMatches = allItems.filter(i => 
      i.type === oppositeType && 
      i.status === 'open' &&
      i.reportedBy !== item.reportedBy
    );
    
    if (potentialMatches.length === 0) {
      return { matchedItems: [], score: [] };
    }
    
    // Calculate similarity scores
    const scores: { item: Item; score: number }[] = [];
    
    for (const match of potentialMatches) {
      const score = await calculateMatchScore(item, match);
      scores.push({ item: match, score });
    }
    
    // Sort by score (descending) and pick top matches
    scores.sort((a, b) => b.score - a.score);
    const topMatches = scores
      .filter(s => s.score > 0.5) // Only include good matches (>50% confidence)
      .slice(0, 5);               // Top 5 matches
    
    return {
      matchedItems: topMatches.map(m => m.item),
      score: topMatches.map(m => m.score)
    };
  } catch (error) {
    log(`Error finding matches: ${(error as Error).message}`, 'recommendation');
    return { matchedItems: [], score: [] };
  }
}

/**
 * Calculate match score between two items (0-1, higher is better match)
 */
async function calculateMatchScore(item1: Item, item2: Item): Promise<number> {
  // Calculate various similarity metrics
  const titleSimilarity = calculateTextSimilarity(item1.title, item2.title);
  const descriptionSimilarity = calculateTextSimilarity(item1.description, item2.description);
  const locationSimilarity = areSimilarLocations(item1.location, item2.location) ? 1 : 0.3;
  
  // Get time difference in days (newer items should match better)
  const date1 = new Date(item1.reportedAt);
  const date2 = new Date(item2.reportedAt);
  const daysDifference = Math.abs(date1.getTime() - date2.getTime()) / (1000 * 60 * 60 * 24);
  const timeSimilarity = Math.max(0, 1 - (daysDifference / 30)); // Scale to 0-1, older than 30 days = 0
  
  // Image similarity (if both have images)
  let imageSimilarity = 0.5; // Default neutral value
  if (item1.imageUrl && item2.imageUrl) {
    imageSimilarity = await compareImages(item1.imageUrl, item2.imageUrl);
  }
  
  // Calculate weighted score (adjust weights based on importance)
  return (
    titleSimilarity * 0.35 +
    descriptionSimilarity * 0.25 +
    locationSimilarity * 0.20 +
    timeSimilarity * 0.10 +
    imageSimilarity * 0.10
  );
}

/**
 * Calculate text similarity using Jaccard index of words
 */
function calculateTextSimilarity(text1: string, text2: string): number {
  if (!text1 || !text2) return 0;
  
  // Normalize and tokenize texts
  const words1 = new Set(
    text1.toLowerCase()
      .replace(/[^\w\s]/g, '')
      .split(/\s+/)
      .filter(word => word.length > 2) // Skip small words
  );
  
  const words2 = new Set(
    text2.toLowerCase()
      .replace(/[^\w\s]/g, '')
      .split(/\s+/)
      .filter(word => word.length > 2)
  );
  
  // Calculate Jaccard similarity: intersection size / union size
  const intersection = new Set([...words1].filter(word => words2.has(word)));
  const union = new Set([...words1, ...words2]);
  
  if (union.size === 0) return 0;
  return intersection.size / union.size;
}

/**
 * Compare images using their analysis results
 */
async function compareImages(imagePath1: string, imagePath2: string): Promise<number> {
  try {
    // Extract full paths
    const fullPath1 = imagePath1.startsWith('/uploads/') 
      ? `${process.cwd()}${imagePath1}`
      : `${process.cwd()}/uploads/${imagePath1.split('/').pop()}`;
      
    const fullPath2 = imagePath2.startsWith('/uploads/') 
      ? `${process.cwd()}${imagePath2}`
      : `${process.cwd()}/uploads/${imagePath2.split('/').pop()}`;
    
    // Analyze both images
    const [analysis1, analysis2] = await Promise.all([
      analyzeImage(fullPath1),
      analyzeImage(fullPath2)
    ]);
    
    // Compare extracted text
    const textSimilarity = calculateTextSimilarity(analysis1.text, analysis2.text);
    
    // Compare detected categories
    const categories1 = new Set(analysis1.categories.map(c => c.toLowerCase()));
    const categories2 = new Set(analysis2.categories.map(c => c.toLowerCase()));
    
    const intersection = new Set([...categories1].filter(c => categories2.has(c)));
    const union = new Set([...categories1, ...categories2]);
    
    const categorySimilarity = union.size === 0 ? 0 : intersection.size / union.size;
    
    // Weighted average
    return textSimilarity * 0.6 + categorySimilarity * 0.4;
  } catch (error) {
    log(`Image comparison error: ${(error as Error).message}`, 'recommendation');
    return 0.5; // Default neutral value on error
  }
}

/**
 * Process a new item and notify potential matches
 */
export async function processNewItem(item: Item): Promise<void> {
  try {
    // Find potential matches
    const { matchedItems, score } = await findMatches(item);
    
    if (matchedItems.length === 0) {
      return;
    }
    
    // Store matches in database for later reference
    await Promise.all(
      matchedItems.map((matchedItem, index) => 
        storage.createItemMatch(item.id, matchedItem.id, score[index])
      )
    );
    
    // Get user details for notifications
    const oppositeType = item.type === 'lost' ? 'found' : 'lost';
    const itemOwnerText = item.type === 'lost' ? 'owner' : 'finder';
    const matchedOwnerText = oppositeType === 'lost' ? 'owner' : 'finder';
    
    // Notify users via email
    for (const matchedItem of matchedItems) {
      const itemOwner = await storage.getUserByUsername(item.reportedBy);
      const matchedOwner = await storage.getUserByUsername(matchedItem.reportedBy);
      
      if (itemOwner && itemOwner.email) {
        queueEmail(itemOwner.email, 'itemMatched', {
          itemTitle: item.title,
          matchedItemTitle: matchedItem.title,
          userName: itemOwner.username,
          itemOwnerType: itemOwnerText,
          matchedOwnerType: matchedOwnerText
        });
      }
      
      if (matchedOwner && matchedOwner.email) {
        queueEmail(matchedOwner.email, 'itemMatched', {
          itemTitle: matchedItem.title,
          matchedItemTitle: item.title,
          userName: matchedOwner.username,
          itemOwnerType: matchedOwnerText,
          matchedOwnerType: itemOwnerText
        });
      }
    }
  } catch (error) {
    log(`Error processing new item: ${(error as Error).message}`, 'recommendation');
  }
}
