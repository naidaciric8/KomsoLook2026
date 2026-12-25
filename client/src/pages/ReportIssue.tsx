import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { Form, Link, useActionData, useLoaderData, useNavigation } from 'react-router';
import LocationPicker from '../components/LocationPicker';
import { CATEGORIES, CATEGORY_KEYS, SEVERITY_KEYS } from '../data/constants';
import { CITIES_BY_REGION } from '../data/locations';
import { getNeighbor } from '../data/neighbor';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useSettings } from '../i18n/useSettings';
import type { Category } from '../types';
import { resizeImage } from '../utils/image';
import { findSimilarIssues } from '../utils/similar';
import type { action, loader, Field, FieldErrors } from '../loaders/report';

export default function ReportIssue() {
  const actionData = useActionData<typeof action>();
  const { issues } = useLoaderData<typeof loader>();
  const navigation = useNavigation();
  const neighbor = getNeighbor(); 
  const { t } = useSettings();
  useDocumentTitle(t.report.title);

  const [category, setCategory] = useState<Category | ''>('');
  const [description, setDescription] = useState('');
  const [photo, setPhoto] = useState('');
  const [photoError, setPhotoError] = useState(false);
  const [city, setCity] = useState(neighbor.neighborhood ?? '');
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);

  const errors: FieldErrors = actionData?.errors ?? {};

  // fields the user changed after the last submit, their old error message is hidden
  const [editedFields, setEditedFields] = useState<string[]>([]);
  const [lastActionData, setLastActionData] = useState(actionData);
  if (actionData !== lastActionData) {
    // new answer from the server, start over
    setLastActionData(actionData);
    setEditedFields([]);
  }

  // after a failed submit, move to the first error (the button is at the bottom of a long form)
  useEffect(() => {
    if (actionData) document.querySelector('.form-error')?.scrollIntoView({ block: 'center' });
  }, [actionData]);

  function markEdited(event: FormEvent<HTMLFormElement>) {
    const { name } = event.target as HTMLInputElement;
    if (name && !editedFields.includes(name)) setEditedFields([...editedFields, name]);
  }

  // a click on the map is not a form "change" event, so the old error is hidden here
  function handleLocation(point: { lat: number; lng: number }) {
    setLocation(point);
    setEditedFields((fields) => [...fields, 'location']);
  }

  const similar = findSimilarIssues(issues, category, location);
  const isSubmitting = navigation.state === 'submitting';

  /** Shows the translated error message for one field (or nothing). */
  function errorFor(field: Field) {
    const key = errors[field];
    return key && !editedFields.includes(field) ? <span className="form-error" role="alert">{t.errors[key]}</span> : null;
  }

  async function handlePhoto(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    setPhotoError(false);
    if (!file) return setPhoto('');
    try {
      setPhoto(await resizeImage(file));
    } catch {
      setPhoto('');
      setPhotoError(true);
    }
  }

  return (
    <section className="section">
      <div className="container container--narrow">
        <p className="eyebrow">{t.report.eyebrow}</p>
        <h1>{t.report.title}</h1>
        <p className="muted">{t.report.intro}</p>

        <Form method="post" className="form-card" noValidate onChange={markEdited}>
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
                <select
                  name="neighborhood"
                  className="input"
                  value={city}
                  onChange={(event) => setCity(event.target.value)}
                >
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
            <LocationPicker city={city} value={location} onChange={handleLocation} />
            {errorFor('location')}
            {similar.length > 0 && (
              <div className="similar-issues" role="status">
                <strong>{t.report.similarTitle}</strong>
                <p>{t.report.similarHint}</p>
                <ul>
                  {similar.map((issue) => (
                    <li key={issue.id}>
                      <Link to={`/issues/${issue.id}`}>{issue.title}</Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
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
            {photoError && <p className="form-error" role="alert">{t.errors.photo}</p>}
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
