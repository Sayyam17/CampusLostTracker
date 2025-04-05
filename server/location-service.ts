import { type Item } from '@shared/schema';

const LOCATION_SYNONYMS = {
  'library': ['lib', 'reading room', 'study area'],
  'cafeteria': ['cafe', 'dining hall', 'food court', 'canteen'],
  'classroom': ['class', 'lecture hall', 'seminar room'],
  // Add more mappings as needed
};

export function calculateLocationSimilarity(loc1: string, loc2: string): number {
  const normalize = (location: string) => location.toLowerCase().trim();

  loc1 = normalize(loc1);
  loc2 = normalize(loc2);

  // Direct match
  if (loc1 === loc2) return 1.0;

  // Check synonyms
  for (const [main, synonyms] of Object.entries(LOCATION_SYNONYMS)) {
    const isLoc1Main = loc1 === main || synonyms.includes(loc1);
    const isLoc2Main = loc2 === main || synonyms.includes(loc2);
    if (isLoc1Main && isLoc2Main) return 0.9;
  }

  // Partial match
  if (loc1.includes(loc2) || loc2.includes(loc1)) return 0.7;

  return 0;
}