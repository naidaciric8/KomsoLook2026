import L from 'leaflet';
import type { Category, Issue } from '../types';

/** Reports closer than this (in metres) are probably about the same problem. */
const NEARBY_METERS = 300;

/** Unresolved reports of the same category close to the chosen spot. */
export function findSimilarIssues(
  issues: Issue[],
  category: Category | '',
  location: { lat: number; lng: number } | null,
): Issue[] {
  if (!category || !location) return [];
  const spot = L.latLng(location.lat, location.lng);

  return issues.filter(
    (issue) =>
      issue.status !== 'resolved' &&
      issue.category === category &&
      issue.lat !== null &&
      issue.lng !== null &&
      spot.distanceTo([issue.lat, issue.lng]) <= NEARBY_METERS,
  );
}