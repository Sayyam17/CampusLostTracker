
import axios from 'axios';
import { log } from './vite';

const GEOCODING_API_KEY = process.env.GEOCODING_API_KEY || '';
const GEOCODING_API_URL = 'https://maps.googleapis.com/maps/api/geocode/json';

// Map coordinates cache to avoid repeated API calls
const coordinatesCache = new Map<string, { lat: number; lng: number }>();

interface GeocodeResult {
  lat: number;
  lng: number;
  formattedAddress: string;
  success: boolean;
}

/**
 * Get coordinates for a location string
 */
export async function getCoordinates(location: string): Promise<GeocodeResult> {
  try {
    // Check cache first
    if (coordinatesCache.has(location)) {
      const cachedCoords = coordinatesCache.get(location)!;
      return {
        lat: cachedCoords.lat,
        lng: cachedCoords.lng,
        formattedAddress: location,
        success: true
      };
    }
    
    // If no API key, return default campus coordinates
    if (!GEOCODING_API_KEY) {
      log('Geocoding API key not configured, using default coordinates', 'location');
      return defaultCampusLocation(location);
    }
    
    // Make API request to geocoding service
    const response = await axios.get(GEOCODING_API_URL, {
      params: {
        address: location,
        key: GEOCODING_API_KEY
      }
    });
    
    if (response.data.status !== 'OK' || !response.data.results.length) {
      log(`Geocoding failed for location: ${location}`, 'location');
      return defaultCampusLocation(location);
    }
    
    const result = response.data.results[0];
    const coordinates = {
      lat: result.geometry.location.lat,
      lng: result.geometry.location.lng
    };
    
    // Cache the result
    coordinatesCache.set(location, coordinates);
    
    return {
      ...coordinates,
      formattedAddress: result.formatted_address,
      success: true
    };
  } catch (error) {
    log(`Geocoding error: ${(error as Error).message}`, 'location');
    return defaultCampusLocation(location);
  }
}

/**
 * Calculate distance between two coordinates in kilometers (Haversine formula)
 */
export function calculateDistance(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const R = 6371; // Earth's radius in km
  const dLat = deg2rad(lat2 - lat1);
  const dLng = deg2rad(lng2 - lng1);
  
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) *
    Math.sin(dLng / 2) * Math.sin(dLng / 2);
  
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

/**
 * Convert degrees to radians
 */
import { log } from './vite';
import axios from 'axios';

function deg2rad(deg: number): number {
  return deg * (Math.PI / 180);
}

/**
 * Calculate distance between two coordinates using Haversine formula
 */
function getDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Radius of the earth in km
  const dLat = deg2rad(lat2 - lat1);
  const dLon = deg2rad(lon2 - lon1);
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) * 
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a)); 
  const d = R * c; // Distance in km
  return d;
}

/**
 * Check if two locations are similar based on name or coordinates
 */
export function areSimilarLocations(location1: string, location2: string): boolean {
  // Direct string comparison with some normalization
  const norm1 = location1.toLowerCase().replace(/\s+/g, ' ').trim();
  const norm2 = location2.toLowerCase().replace(/\s+/g, ' ').trim();
  
  // If exact match after normalization
  if (norm1 === norm2) return true;
  
  // Check for common substrings (building names, etc.)
  const words1 = norm1.split(/\s+/);
  const words2 = norm2.split(/\s+/);
  
  // Count significant matching words
  const significantWords = ['library', 'building', 'hall', 'center', 'room', 'campus'];
  
  let matchingSignificantWords = 0;
  for (const word of significantWords) {
    if (norm1.includes(word) && norm2.includes(word)) {
      matchingSignificantWords++;
    }
  }
  
  // If they share multiple significant location words
  if (matchingSignificantWords >= 2) return true;
  
  // Check for partial matches
  const commonWords = words1.filter(word => words2.includes(word) && word.length > 3);
  if (commonWords.length >= 2) return true;
  
  return false;
}

/**
 * Get coordinates from a location string using geocoding
 */
export async function getCoordinates(location: string): Promise<{
  success: boolean;
  lat?: number;
  lng?: number;
  formatted_address?: string;
}> {
  try {
    // Default campus coordinates if no API key
    if (!process.env.GEOCODING_API_KEY) {
      return {
        success: true,
        lat: 40.7128, // Default coordinates (example: NYC)
        lng: -74.0060,
        formatted_address: location
      };
    }
    
    const response = await axios.get(
      'https://maps.googleapis.com/maps/api/geocode/json',
      {
        params: {
          address: `${location}, campus`,
          key: process.env.GEOCODING_API_KEY
        }
      }
    );
    
    if (response.data.status !== 'OK' || response.data.results.length === 0) {
      return { success: false };
    }
    
    const result = response.data.results[0];
    return {
      success: true,
      lat: result.geometry.location.lat,
      lng: result.geometry.location.lng,
      formatted_address: result.formatted_address
    };
  } catch (error) {
    log(`Geocoding error: ${(error as Error).message}`, 'location');
    return { success: false };
  }
}

/**
 * Get nearby places of interest
 */
export async function getNearbyPlaces(lat: number, lng: number, radius: number = 500): Promise<string[]> {
  try {
    // Default places if no API key
    if (!process.env.PLACES_API_KEY) {
      return [
        'University Center',
        'Main Library',
        'Student Union',
        'Science Building',
        'Campus Cafe'
      ];
    }
    
    const response = await axios.get(
      'https://maps.googleapis.com/maps/api/place/nearbysearch/json',
      {
        params: {
          location: `${lat},${lng}`,
          radius,
          key: process.env.PLACES_API_KEY
        }
      }
    );
    
    if (response.data.status !== 'OK') {
      return [];
    }
    
    return response.data.results
      .slice(0, 10)
      .map((place: any) => place.name);
  } catch (error) {
    log(`Failed to get nearby places: ${(error as Error).message}`, 'location');
    return [];
  }
}

/**
 * Provide default campus location when geocoding fails
 */
export function getDefaultCampusLocation() {
  return {
    lat: 40.7128, // Default coordinates (example: NYC)
    lng: -74.0060,
    name: 'Campus Center'
  };
}
function defaultCampusLocation(originalLocation: string): GeocodeResult {
  // Default campus coordinates
  return {
    lat: 34.0224,   // Default latitude
    lng: -118.2851, // Default longitude
    formattedAddress: originalLocation,
    success: false
  };
}

/**
 * Normalize location strings for better matching
 */
export function normalizeLocation(location: string): string {
  return location
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/building|hall|room|floor|level/g, '')
    .trim();
}

/**
 * Check if two locations might be the same place
 */
export function areSimilarLocations(location1: string, location2: string): boolean {
  const norm1 = normalizeLocation(location1);
  const norm2 = normalizeLocation(location2);
  
  // Exact match
  if (norm1 === norm2) return true;
  
  // Check if one contains the other
  if (norm1.includes(norm2) || norm2.includes(norm1)) return true;
  
  // Calculate string similarity using Levenshtein distance
  const distance = levenshteinDistance(norm1, norm2);
  const maxLength = Math.max(norm1.length, norm2.length);
  
  // If the strings are more than 70% similar, consider them as matching
  return distance / maxLength < 0.3;
}

/**
 * Calculate Levenshtein distance between two strings
 */
function levenshteinDistance(str1: string, str2: string): number {
  const m = str1.length;
  const n = str2.length;
  
  const dp: number[][] = Array(m + 1)
    .fill(null)
    .map(() => Array(n + 1).fill(0));
  
  for (let i = 0; i <= m; i++) {
    dp[i][0] = i;
  }
  
  for (let j = 0; j <= n; j++) {
    dp[0][j] = j;
  }
  
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (str1[i - 1] === str2[j - 1]) {
        dp[i][j] = dp[i - 1][j - 1];
      } else {
        dp[i][j] = 1 + Math.min(
          dp[i - 1][j],    // deletion
          dp[i][j - 1],    // insertion
          dp[i - 1][j - 1] // substitution
        );
      }
    }
  }
  
  return dp[m][n];
}
