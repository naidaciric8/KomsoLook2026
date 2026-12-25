import { useEffect, useRef } from 'react';
import { Form, Link, useLoaderData, useSubmit } from 'react-router';
import EmptyState from '../components/EmptyState';
import IssueCard from '../components/IssueCard';
import IssueMap, { PriorityLegend } from '../components/IssueMap';
import { CATEGORIES, CATEGORY_KEYS, STATUS_KEYS } from '../data/constants';
import { CITIES_BY_REGION } from '../data/locations';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useSettings } from '../i18n/useSettings';
import type { loader } from '../loaders/issues';

export default function Issues() {
  const { issues, filters } = useLoaderData<typeof loader>();
  const submit = useSubmit();
  const formRef = useRef<HTMLFormElement>(null);
  const { t } = useSettings();
  useDocumentTitle(t.issues.title);

  // Keep the form fields in sync when the URL changes from outside (e.g. "Clear filters" or back button)
  const { q, category, status, neighborhood, sort } = filters;
  useEffect(() => {
    const form = formRef.current;
    if (!form) return;
    const values: Record<string, string> = { q, category, status, neighborhood, sort };
    for (const [name, value] of Object.entries(values)) {
      const field = form.elements.namedItem(name) as HTMLInputElement | HTMLSelectElement | null;
      // skip the field the user is typing in, otherwise fast typing loses letters
      if (field && field !== document.activeElement && field.value !== value) field.value = value;
    }
  }, [q, category, status, neighborhood, sort]);

  const hasFilters = Boolean(q || category || status || neighborhood);

  return (
    <section className="section">
      <div className="container">
        <div className="page-head">
          <div>
            <p className="eyebrow">{t.issues.eyebrow}</p>
            <h1>{t.issues.heading}</h1>
            <p className="muted">{t.issues.found(issues.length)}</p>
          </div>
          <Link to="/report" className="btn btn--primary">
            {t.nav.report}
          </Link>
        </div>

        {/* Every change re-submits the GET form, which updates the URL and re-runs the loader */}
        <Form
          ref={formRef}
          method="get"
          className="filters"
          onChange={(event) => submit(event.currentTarget, { replace: true })}
        >
          <input
            type="search"
            name="q"
            placeholder={t.issues.search}
            defaultValue={filters.q}
            className="input filters__search"
            aria-label={t.issues.search}
          />
          <select name="category" defaultValue={filters.category} className="input" aria-label={t.issues.allCategories}>
            <option value="">{t.issues.allCategories}</option>
            {CATEGORY_KEYS.map((key) => (
              <option key={key} value={key}>
                {CATEGORIES[key].icon} {t.categories[key].label}
              </option>
            ))}
          </select>
          <select name="neighborhood" defaultValue={filters.neighborhood} className="input" aria-label={t.issues.allNeighborhoods}>
            <option value="">{t.issues.allNeighborhoods}</option>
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
          <select name="status" defaultValue={filters.status} className="input" aria-label={t.issues.anyStatus}>
            <option value="">{t.issues.anyStatus}</option>
            {STATUS_KEYS.map((key) => (
              <option key={key} value={key}>
                {t.statuses[key]}
              </option>
            ))}
          </select>
          <select name="sort" defaultValue={filters.sort} className="input" aria-label={t.issues.sortPriority}>
            <option value="priority">{t.issues.sortPriority}</option>
            <option value="newest">{t.issues.sortNewest}</option>
            <option value="support">{t.issues.sortSupport}</option>
          </select>
        </Form>

        {hasFilters && (
          <Link to="/issues" className="clear-filters">
            {t.issues.clear}
          </Link>
        )}

        {issues.length === 0 ? (
          <EmptyState icon="🔍" title={t.issues.emptyTitle}>
            <p>
              {t.issues.emptyText} <Link to="/report">{t.issues.emptyLink}</Link>.
            </p>
          </EmptyState>
        ) : (
          <>
            <div className="map-frame issues-map">
              <IssueMap
                issues={issues.map(({ issue }) => issue)}
                scores={Object.fromEntries(issues.map(({ issue, score }) => [issue.id, score]))}
              />
            </div>
            <PriorityLegend />

            <div className="grid grid--3 issues-grid">
              {issues.map(({ issue, score }) => (
                <IssueCard key={issue.id} issue={issue} score={score} />
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
