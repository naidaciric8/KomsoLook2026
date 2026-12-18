import { useEffect, useRef } from 'react';
import {
  Form,
  Link,
  redirect,
  useFetcher,
  useLoaderData,
  type ActionFunctionArgs,
  type LoaderFunctionArgs,
} from 'react-router';
import CategoryTag from '../components/CategoryTag';
import PriorityBadge from '../components/PriorityBadge';
import { checkOfficial, getIssues, getPetitions, setIssueStatus, UnauthorizedError } from '../data/api';
import { CATEGORIES, CATEGORY_KEYS, STATUS_KEYS } from '../data/constants';
import { CITIES_BY_REGION, getAuthority } from '../data/locations';
import { clearSession, getRole } from '../data/session';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useSettings } from '../i18n/useSettings';
import type { Issue, IssueStatus } from '../types';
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

export default function OfficialDashboard() {
  const { rows, totals, filters } = useLoaderData<typeof loader>();
  const { t } = useSettings();
  useDocumentTitle(t.official.title);

  // keep the selects in sync with the URL (e.g. after "Clear")
  const formRef = useRef<HTMLFormElement>(null);
  const { city, category, status } = filters;
  useEffect(() => {
    const form = formRef.current;
    if (!form) return;
    const values: Record<string, string> = { city, category, status };
    Object.entries(values).forEach(([name, value]) => {
      const field = form.elements.namedItem(name) as HTMLSelectElement | null;
      if (field) field.value = value;
    });
  }, [city, category, status]);

  const stats = [
    { key: 'open', label: t.official.open, value: totals.open },
    { key: 'sent', label: t.official.sent, value: totals.sent },
    { key: 'in_progress', label: t.official.inProgress, value: totals.in_progress },
    { key: 'resolved', label: t.official.resolved, value: totals.resolved },
  ];

  return (
    <section className="section">
      <div className="container">
        <div className="page-head">
          <div>
            <p className="eyebrow">🏛️ {t.official.eyebrow}</p>
            <h1>{t.official.title}</h1>
            <p className="muted">{t.official.intro}</p>
          </div>
        </div>

        <div className="official-stats">
          {stats.map((stat) => (
            <Link key={stat.key} to={`/official?status=${stat.key}`} className={`official-stat official-stat--${stat.key}`}>
              <strong>{stat.value}</strong>
              <span>{stat.label}</span>
            </Link>
          ))}
        </div>

        <Form ref={formRef} method="get" className="filters official-filters">
          <select name="city" defaultValue={city} className="input" aria-label={t.official.allCities}>
            <option value="">{t.official.allCities}</option>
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
          <select name="category" defaultValue={category} className="input" aria-label={t.official.allCategories}>
            <option value="">{t.official.allCategories}</option>
            {CATEGORY_KEYS.map((key) => (
              <option key={key} value={key}>
                {CATEGORIES[key].icon} {t.categories[key].label}
              </option>
            ))}
          </select>
          <select name="status" defaultValue={status} className="input" aria-label={t.official.allStatuses}>
            <option value="">{t.official.allStatuses}</option>
            {STATUS_KEYS.map((key) => (
              <option key={key} value={key}>
                {t.statuses[key]}
              </option>
            ))}
          </select>
          <button type="submit" className="btn btn--primary">
            {t.official.apply}
          </button>
          <Link to="/official" className="btn btn--ghost">
            {t.official.clear}
          </Link>
        </Form>

        {rows.length === 0 ? (
          <p className="muted official-empty">{t.official.empty}</p>
        ) : (
          <div className="table-wrap">
            <table className="official-table">
              <thead>
                <tr>
                  <th>{t.official.colRank}</th>
                  <th>{t.official.colIssue}</th>
                  <th>{t.official.colCity}</th>
                  <th>{t.official.colSupports}</th>
                  <th>{t.official.colPriority}</th>
                  <th>{t.official.colStatus}</th>
                </tr>
              </thead>
              <tbody>
                {rows.map(({ issue, score }, index) => (
                  <OfficialRow key={issue.id} issue={issue} score={score} rank={index + 1} />
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}

function OfficialRow({ issue, score, rank }: { issue: Issue; score: number; rank: number }) {
  const fetcher = useFetcher();
  const { t } = useSettings();
  const authority = getAuthority(issue, t.categories[issue.category].authority);

  return (
    <tr className={issue.status === 'resolved' ? 'is-resolved' : ''}>
      <td data-label={t.official.colRank}>{rank}</td>
      <td data-label={t.official.colIssue}>
        <Link to={`/issues/${issue.id}`} className="official-table__title">
          {issue.title}
        </Link>
        <div className="official-table__meta">
          <CategoryTag category={issue.category} />
          <span>→ {authority}</span>
        </div>
      </td>
      <td data-label={t.official.colCity}>
        {issue.neighborhood}
        <small>{issue.address}</small>
      </td>
      <td data-label={t.official.colSupports}>✋ {issue.supporters.length}</td>
      <td data-label={t.official.colPriority}>
        <PriorityBadge score={score} />
      </td>
      <td data-label={t.official.colStatus}>
        <fetcher.Form method="post" action={`/official/${issue.id}/status`}>
          <select
            name="status"
            className="input input--small"
            defaultValue={issue.status}
            onChange={(e) => fetcher.submit(e.currentTarget.form)}
            aria-label={t.board.changeStatus}
          >
            {STATUS_KEYS.map((key) => (
              <option key={key} value={key}>
                {t.statuses[key]}
              </option>
            ))}
          </select>
        </fetcher.Form>
      </td>
    </tr>
  );
}
