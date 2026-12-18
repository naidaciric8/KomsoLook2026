import { getPetitions, getRankedIssues, getStats } from '../data/api';

export async function loader() {
  // run the three requests in parallel
  const [stats, ranked, petitions] = await Promise.all([getStats(), getRankedIssues(), getPetitions()]);
  return {
    stats,
    urgent: ranked.slice(0, 3),
    activePetitions: petitions.filter((p) => p.status === 'active').slice(0, 2),
  };
}
