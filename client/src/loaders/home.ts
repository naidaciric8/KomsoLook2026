import { getIssues, getPetitions, getRankedIssues, getStats } from '../data/api';

export async function loader() {
  // run the requests in parallel
  const [stats, ranked, petitions, issues] = await Promise.all([
    getStats(),
    getRankedIssues(),
    getPetitions(),
    getIssues(), // all reports (also resolved ones) for the map in the hero
  ]);
  return {
    stats,
    issues,
    urgent: ranked.slice(0, 3),
    activePetitions: petitions.filter((p) => p.status === 'active').slice(0, 2),
  };
}
