import { redirect, type ActionFunctionArgs, type LoaderFunctionArgs } from 'react-router';
import { createPetition, getIssues, ValidationError } from '../data/api';
import { saveNeighbor } from '../data/neighbor';
import type { ErrorKey } from '../i18n/translations';

export type Field = 'title' | 'description' | 'author' | 'goal' | 'form';

export type FieldErrors = Partial<Record<Field, ErrorKey>>;

export async function loader({ request }: LoaderFunctionArgs) {
  const selectedIssue = new URL(request.url).searchParams.get('issue') ?? '';
  const issues = (await getIssues()).filter((issue) => issue.status !== 'resolved');
  return { issues, selectedIssue };
}

export async function action({ request }: ActionFunctionArgs) {
  const formData = await request.formData();
  const title = String(formData.get('title') ?? '').trim();
  const description = String(formData.get('description') ?? '').trim();
  const author = String(formData.get('author') ?? '').trim();
  const goal = Number(formData.get('goal'));
  const issueId = String(formData.get('issueId') ?? '') || undefined;

  const errors: FieldErrors = {};
  if (title.length < 8) errors.title = 'titleShort';
  if (description.length < 30) errors.description = 'petitionDescShort';
  if (author.length < 2) errors.author = 'name';
  if (!Number.isInteger(goal) || goal < 10 || goal > 5000) errors.goal = 'goal';

  if (Object.keys(errors).length > 0) return { errors };

  saveNeighbor({ name: author });
  try {
    const petition = await createPetition({ title, description, author, goal, issueId });
    return redirect(`/petitions/${petition.id}`);
  } catch (error) {
    if (error instanceof ValidationError) return { errors: { form: 'server' } as FieldErrors };
    throw error;
  }
}
