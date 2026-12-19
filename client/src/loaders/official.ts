import { redirect, type ActionFunctionArgs, type LoaderFunctionArgs } from 'react-router';
import { checkOfficial, getIssues, getPetitions, setIssueStatus, UnauthorizedError } from '../data/api';
import { clearSession, getRole } from '../data/session';
import type { IssueStatus } from '../types';
import { priorityScore } from '../utils/priority';

/** Only officials may open this page – everybody else goes to the welcome screen. */
export async function loader({ request }: LoaderFunctionArgs) {
  if (getRole() !== 'official') throw redirect('/welcome');

  // the server forgets tokens when it restarts – then the official has to log in again
  try {
    await checkOfficial();
  } catch (error) {
    if (error instanceof UnauthorizedError) {
      clearSession();
      throw redirect('/welcome');
    }
    throw error;
  }

  const params = new URL(request.url).searchParams;
  const filters = {
    city: params.get('city') ?? '',
    category: params.get('category') ?? '',
    status: params.get('status') ?? '',
  };

  const [issues, petitions] = await Promise.all([getIssues(), getPetitions()]);

  // every report (resolved ones too), the most urgent first
  const rows = issues
    .map((issue) => ({ issue, score: priorityScore(issue, petitions) }))
    .sort((a, b) => b.score - a.score)
    .filter(({ issue }) => !filters.city || issue.neighborhood === filters.city)
    .filter(({ issue }) => !filters.category || issue.category === filters.category)
    .filter(({ issue }) => !filters.status || issue.status === filters.status);

  const count = (status: IssueStatus) => issues.filter((issue) => issue.status === status).length;
  const totals = { open: count('open'), sent: count('sent'), in_progress: count('in_progress'), resolved: count('resolved') };

  return { rows, totals, filters };
}

/** POST /official/:issueId/status – changes the status (the server checks the token again). */
export async function statusAction({ request, params }: ActionFunctionArgs) {
  const formData = await request.formData();
  try {
    await setIssueStatus(params.issueId ?? '', formData.get('status') as IssueStatus);
    return { ok: true };
  } catch (error) {
    // the server was restarted or the token is wrong → log in again
    if (error instanceof UnauthorizedError) {
      clearSession();
      return redirect('/welcome');
    }
    throw error;
  }
}
