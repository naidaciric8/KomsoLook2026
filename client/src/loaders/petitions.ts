import { getPetitions } from '../data/api';

export async function loader() {
  const petitions = await getPetitions();
  return {
    active: petitions.filter((p) => p.status === 'active'),
    delivered: petitions.filter((p) => p.status === 'delivered'),
  };
}
