import { useState, type ChangeEvent } from 'react';
import { Form, redirect, useActionData, useNavigation, type ActionFunctionArgs } from 'react-router';
import { createIssue, ValidationError } from '../data/api';
import { CATEGORIES, CATEGORY_KEYS, SEVERITY_KEYS } from '../data/constants';
import { CITIES_BY_REGION } from '../data/locations';
import { getNeighbor, saveNeighbor } from '../data/neighbor';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import type { ErrorKey } from '../i18n/translations';
import { useSettings } from '../i18n/useSettings';
import type { Category, Severity } from '../types';
import { resizeImage } from '../utils/image';

type Field = 'title' | 'description' | 'category' | 'neighborhood' | 'address' | 'author' | 'form';
/** The action returns error KEYS (not texts) so the page can show them in the selected language. */
type FieldErrors = Partial<Record<Field, ErrorKey>>;

export async function action({ request }: ActionFunctionArgs) {
  const formData = await request.formData();
  const get = (name: string) => String(formData.get(name) ?? '').trim();

  const values = {
    title: get('title'),
    description: get('description'),
    category: get('category') as Category,
    severity: (get('severity') || 'medium') as Severity,
    neighborhood: get('neighborhood'),
    address: get('address'),
    author: get('author'),
    photo: get('photo') || undefined,
  };

  // validate in the browser first (the server validates again)
  const errors: FieldErrors = {};
  if (values.title.length < 8) errors.title = 'titleShort';
  if (values.description.length < 20) errors.description = 'descShort';
  if (!CATEGORY_KEYS.includes(values.category)) errors.category = 'category';
  if (!values.neighborhood) errors.neighborhood = 'neighborhood';
  if (values.address.length < 3) errors.address = 'address';

  if (Object.keys(errors).length > 0) return { errors };

  // remember the city (and the name, if one was given – an empty name means an anonymous report)
  saveNeighbor(values.author ? { name: values.author, neighborhood: values.neighborhood } : { neighborhood: values.neighborhood });
  try {
    const issue = await createIssue(values);
    return redirect(`/issues/${issue.id}?new=1`);
  } catch (error) {
    if (error instanceof ValidationError) return { errors: { form: 'server' } as FieldErrors };
    throw error;
  }
}

export default function ReportIssue() {
  const actionData = useActionData<typeof action>();
  const navigation = useNavigation();
  const neighbor = getNeighbor();
  const { t } = useSettings();
  useDocumentTitle(t.report.title);

  const [category, setCategory] = useState<Category | ''>('');
  const [description, setDescription] = useState('');
  const [photo, setPhoto] = useState('');
  const [photoError, setPhotoError] = useState('');

  const errors: FieldErrors = actionData?.errors ?? {};
  const isSubmitting = navigation.state === 'submitting';

  /** Shows the translated error message for one field (or nothing). */
  function errorFor(field: Field) {
    const key = errors[field];
    return key ? <span className="form-error">{t.errors[key]}</span> : null;
  }

  async function handlePhoto(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    setPhotoError('');
    if (!file) return setPhoto('');
    try {
      setPhoto(await resizeImage(file));
    } catch (error) {
      setPhotoError((error as Error).message);
    }
  }

  return (
    <section className="section">
      <div className="container container--narrow">
        <p className="eyebrow">{t.report.eyebrow}</p>
        <h1>{t.report.title}</h1>
        <p className="muted">{t.report.intro}</p>

        <Form method="post" className="form-card" noValidate>
          <fieldset className="form-step">
            <legend>
              <span>1</span> {t.report.step1}
            </legend>
            <div className="choice-grid">
              {CATEGORY_KEYS.map((key) => (
                <label key={key} className={`choice ${category === key ? 'choice--selected' : ''}`}>
                  <input
                    type="radio"
                    name="category"
                    value={key}
                    checked={category === key}
                    onChange={() => setCategory(key)}
                  />
                  <span className="choice__icon" style={{ backgroundColor: CATEGORIES[key].color }}>
                    {CATEGORIES[key].icon}
                  </span>
                  {t.categories[key].label}
                </label>
              ))}
            </div>
            {errorFor('category')}
          </fieldset>

          <fieldset className="form-step">
            <legend>
              <span>2</span> {t.report.step2}
            </legend>
            <label className="field">
              {t.report.titleLabel}
              <input name="title" className="input" placeholder={t.report.titlePlaceholder} />
              {errorFor('title')}
            </label>
            <label className="field">
              {t.report.descLabel}
              <textarea
                name="description"
                className="input"
                rows={5}
                maxLength={600}
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder={t.report.descPlaceholder}
              />
              <span className="field__hint">{description.length}/600</span>
              {errorFor('description')}
            </label>
            <label className="field">
              {t.report.severityLabel}
              <select name="severity" className="input" defaultValue="medium">
                {SEVERITY_KEYS.map((key) => (
                  <option key={key} value={key}>
                    {t.severities[key]}
                  </option>
                ))}
              </select>
            </label>
          </fieldset>

          <fieldset className="form-step">
            <legend>
              <span>3</span> {t.report.step3}
            </legend>
            <div className="field-row">
              <label className="field">
                {t.report.neighborhood}
                <select name="neighborhood" className="input" defaultValue={neighbor.neighborhood}>
                  <option value="">{t.report.choose}</option>
                  {CITIES_BY_REGION.map(({ region, cities }) => (
                    <optgroup key={region} label={region}>
                      {cities.map((name) => (
                        <option key={name} value={name}>
                          {name}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </select>
                {errorFor('neighborhood')}
              </label>
              <label className="field">
                {t.report.address}
                <input name="address" className="input" placeholder={t.report.addressPlaceholder} />
                {errorFor('address')}
              </label>
            </div>
          </fieldset>

          <fieldset className="form-step">
            <legend>
              <span>4</span> {t.report.step4}
            </legend>
            <label className="upload">
              <input type="file" accept="image/*" onChange={handlePhoto} />
              {photo ? (
                <img src={photo} alt={t.report.preview} />
              ) : (
                <span>
                  📷 <strong>{t.report.addPhoto}</strong> {t.report.photoHint}
                </span>
              )}
            </label>
            {photoError && <p className="form-error">{photoError}</p>}
            <input type="hidden" name="photo" value={photo} />

            <label className="field">
              {t.report.yourName}
              <input name="author" className="input" defaultValue={neighbor.name} placeholder={t.report.namePlaceholder} />
              {errorFor('author')}
            </label>
          </fieldset>

          {errorFor('form')}
          <button type="submit" className="btn btn--primary btn--large btn--block" disabled={isSubmitting}>
            {isSubmitting ? t.report.sending : t.report.submit}
          </button>
        </Form>
      </div>
    </section>
  );
}
