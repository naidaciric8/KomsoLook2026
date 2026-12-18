import { getRankedIssues } from '../data/api';
import { CITIES } from '../data/locations';

export async function loader() {
  const ranked = await getRankedIssues();

  // issues per city, for the small bar chart (only cities that have at least one report)
  const byNeighborhood = CITIES.map(({ name }) => ({
    name,
    count: ranked.filter(({ issue }) => issue.neighborhood === name).length,
  }))
    .filter((city) => city.count > 0)
    .sort((a, b) => b.count - a.count);

  return { ranked, byNeighborhood };
}
