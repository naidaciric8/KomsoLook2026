import { Form, useActionData, useLoaderData, useNavigation } from 'react-router';
import { getNeighbor } from '../data/neighbor';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useSettings } from '../i18n/useSettings';
import type { loader, action, Field, FieldErrors } from '../loaders/newPetition';

export default function NewPetition() {
  const { issues, selectedIssue } = useLoaderData<typeof loader>();
  const errors: FieldErrors = useActionData<typeof action>()?.errors ?? {};
  const isSubmitting = useNavigation().state === 'submitting';
  const { t } = useSettings();
  useDocumentTitle(t.newPetition.title);

  function errorFor(field: Field) {
    const key = errors[field];
    return key ? <span className="form-error" role="alert">{t.errors[key]}</span> : null;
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
