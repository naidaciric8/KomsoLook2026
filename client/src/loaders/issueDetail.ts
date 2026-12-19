import { type ActionFunctionArgs, type LoaderFunctionArgs } from 'react-router';
import { addComment, getIssue, getPetitions, getRankedIssues, toggleSupport } from '../data/api';
import { saveNeighbor } from '../data/neighbor';
import type { ErrorKey } from '../i18n/translations';
import { priorityScore } from '../utils/priority';

export async function loader({ params }: LoaderFunctionArgs) {
  // getIssue throws a 404 Response if the id does not exist -> ErrorPage shows "not found"
  const [issue, petitions, ranked] = await Promise.all([
    getIssue(params.issueId ?? ''),
    getPetitions(),
    getRankedIssues(),
  ]);
  const rank = ranked.findIndex((item) => item.issue.id === issue.id) + 1; // 0 means resolved

  return {
    issue,
    score: priorityScore(issue, petitions),
    rank,
    linkedPetitions: petitions.filter((p) => p.issueId === issue.id),
  };
}

/** Handles the comment form on this page. Returns an error KEY – the component translates it. */
export async function action({ request, params }: ActionFunctionArgs) {
  const formData = await request.formData();
  const author = String(formData.get('author') ?? '').trim();
  const text = String(formData.get('text') ?? '').trim();

  if (author.length < 2) return { error: 'name' as ErrorKey };
  if (text.length < 3) return { error: 'commentShort' as ErrorKey };

  saveNeighbor({ name: author }); // remember the name for next time
  await addComment(params.issueId ?? '', author, text);
  return { ok: true };
}

/** POST /issues/:issueId/support – used by <SupportButton /> */
export async function supportAction({ params }: ActionFunctionArgs) {
  await toggleSupport(params.issueId ?? '');
  return { ok: true }; // returning data (not a redirect) keeps the user on the current page
}
