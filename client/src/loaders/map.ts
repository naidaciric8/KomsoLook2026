import { getIssues } from '../data/api';

export async function loader() {
  return { issues: await getIssues() };
}
