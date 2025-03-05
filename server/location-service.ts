
import { db } from './db';
import { items } from '@shared/schema';
import { eq, and, or, like, gte, lte } from 'drizzle-orm';

interface Coordinates {
  latitude: number;
  longitude: number;
}

export async function findNearbyItems(coordinates: Coordinates, radiusInKm: number = 1) {
  // For a proper implementation, you would need to add latitude/longitude columns to your items table
  // This is a simplified example
  
  // Haversine formula could be implemented in SQL or in this function
  // For now, we'll return a mock implementation
  
  const items = await db.query.items.findMany({
    where: and(
      // This would be replaced with actual geo queries
      eq(items.status, 'open')
    ),
    orderBy: items.reportedAt,
  });
  
  return items;
}

export function calculateDistance(coord1: Coordinates, coord2: Coordinates): number {
  // Haversine formula implementation to calculate distance between two points
  const R = 6371; // Radius of the Earth in km
  const dLat = (coord2.latitude - coord1.latitude) * Math.PI / 180;
  const dLon = (coord2.longitude - coord1.longitude) * Math.PI / 180;
  
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(coord1.latitude * Math.PI / 180) * Math.cos(coord2.latitude * Math.PI / 180) * 
    Math.sin(dLon/2) * Math.sin(dLon/2);
  
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  const distance = R * c; // Distance in km
  
  return distance;
}
