import { type LoaderFunctionArgs } from 'react-router';
import { getIssues, getPetitions } from '../data/api';
import { priorityScore } from '../utils/priority';

type SortOption = 'priority' | 'newest' | 'support';

/** Filters are kept in the URL (?q=...&category=...) so a filtered list can be shared as a link. */
export async function loader({ request }: LoaderFunctionArgs) {
  const params = new URL(request.url).searchParams;
  const filters = {
    q: params.get('q') ?? '',
    category: params.get('category') ?? '',
    status: params.get('status') ?? '',
    neighborhood: params.get('neighborhood') ?? '',
    sort: (params.get('sort') ?? 'priority') as SortOption,
  };

  const [allIssues, petitions] = await Promise.all([getIssues(), getPetitions()]);
  const search = filters.q.trim().toLowerCase();

  const issues = allIssues
    .filter((issue) => !filters.category || issue.category === filters.category)
    .filter((issue) => !filters.status || issue.status === filters.status)
    .filter((issue) => !filters.neighborhood || issue.neighborhood === filters.neighborhood)
    .filter(
      (issue) =>
        !search ||
        issue.title.toLowerCase().includes(search) ||
        issue.description.toLowerCase().includes(search) ||
        issue.address.toLowerCase().includes(search),
    )
    .map((issue) => ({ issue, score: priorityScore(issue, petitions) }));

  issues.sort((a, b) => {
    if (filters.sort === 'newest') return b.issue.createdAt.localeCompare(a.issue.createdAt);
    if (filters.sort === 'support') return b.issue.supporters.length - a.issue.supporters.length;
    return b.score - a.score;
  });

  return { issues, filters };
}
