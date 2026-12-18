import {
  Form,
  redirect,
  useActionData,
  useLoaderData,
  useNavigation,
  type ActionFunctionArgs,
  type LoaderFunctionArgs,
} from 'react-router';
import { createPetition, getIssues, ValidationError } from '../data/api';
import { getNeighbor, saveNeighbor } from '../data/neighbor';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import type { ErrorKey } from '../i18n/translations';
import { useSettings } from '../i18n/useSettings';

type Field = 'title' | 'description' | 'author' | 'goal' | 'form';
type FieldErrors = Partial<Record<Field, ErrorKey>>;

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

export default function NewPetition() {
  const { issues, selectedIssue } = useLoaderData<typeof loader>();
  const errors: FieldErrors = useActionData<typeof action>()?.errors ?? {};
  const isSubmitting = useNavigation().state === 'submitting';
  const { t } = useSettings();
  useDocumentTitle(t.newPetition.title);

  function errorFor(field: Field) {
    const key = errors[field];
    return key ? <span className="form-error">{t.errors[key]}</span> : null;
  }

  return (
    <section className="section">
      <div className="container container--narrow">
        <p className="eyebrow">{t.newPetition.eyebrow}</p>
        <h1>{t.newPetition.title}</h1>
        <p className="muted">{t.newPetition.intro}</p>

        <Form method="post" className="form-card" noValidate>
          <label className="field">
            {t.newPetition.ask}
            <input name="title" className="input" placeholder={t.newPetition.askPlaceholder} />
            {errorFor('title')}
          </label>
          <label className="field">
            {t.newPetition.why}
            <textarea name="description" className="input" rows={5} placeholder={t.newPetition.whyPlaceholder} />
            {errorFor('description')}
          </label>
          <div className="field-row">
            <label className="field">
              {t.newPetition.goal}
              <input name="goal" type="number" className="input" defaultValue={100} min={10} max={5000} />
              {errorFor('goal')}
            </label>
            <label className="field">
              {t.newPetition.yourName}
              <input name="author" className="input" defaultValue={getNeighbor().name} />
              {errorFor('author')}
            </label>
          </div>
          <label className="field">
            {t.newPetition.related}
            <select name="issueId" className="input" defaultValue={selectedIssue}>
              <option value="">{t.newPetition.none}</option>
              {issues.map((issue) => (
                <option key={issue.id} value={issue.id}>
                  {issue.title}
                </option>
              ))}
            </select>
            <span className="field__hint">{t.newPetition.relatedHint}</span>
          </label>
          {errorFor('form')}
          <button type="submit" className="btn btn--primary btn--large btn--block" disabled={isSubmitting}>
            {isSubmitting ? t.newPetition.creating : t.newPetition.publish}
          </button>
        </Form>
      </div>
    </section>
  );
}
