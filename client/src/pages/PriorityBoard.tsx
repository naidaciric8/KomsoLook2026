import { Link, useLoaderData } from 'react-router';
import CategoryTag from '../components/CategoryTag';
import EmptyState from '../components/EmptyState';
import PriorityBadge from '../components/PriorityBadge';
import StatusPill from '../components/StatusPill';
import { getRankedIssues } from '../data/api';
import { CITIES, getAuthority } from '../data/locations';
import { getRole } from '../data/session';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useSettings } from '../i18n/useSettings';
import type { Issue } from '../types';

export async function loader() {
  const ranked = await getRankedIssues();

  // issues per city, for the small bar chart (only cities that have at least one report)
  const byNeighborhood = CITIES.map(({ name }) => ({
    name,
    count: ranked.filter(({ issue }) => issue.neighborhood === name).length,
  }))
    .filter((city) => city.count > 0)
    .sort((a, b) => b.count - a.count);

  return { ranked, byNeighborhood };
}

export default function PriorityBoard() {
  const { ranked, byNeighborhood } = useLoaderData<typeof loader>();
  const isOfficial = getRole() === 'official';
  const { t } = useSettings();
  useDocumentTitle(t.board.title);

  const maxCount = Math.max(1, ...byNeighborhood.map((n) => n.count));

  return (
    <section className="section">
      <div className="container">
        <div className="page-head">
          <div>
            <p className="eyebrow">{t.board.eyebrow}</p>
            <h1>{t.board.title}</h1>
            <p className="muted">
              {t.board.intro} <Link to="/about#score">{t.board.how}</Link>
            </p>
          </div>
          {/* officials change statuses on their own page */}
          {isOfficial && (
            <Link to="/official" className="btn btn--primary">
              {t.board.officialLink}
            </Link>
          )}
        </div>

        <div className="board">
          {ranked.length === 0 ? (
            <EmptyState icon="🎉" title={t.board.allResolved} />
          ) : (
            <ol className="board__list">
              {ranked.map(({ issue, score }, index) => (
                <BoardRow key={issue.id} issue={issue} score={score} rank={index + 1} />
              ))}
            </ol>
          )}

          <aside className="panel board__side">
            <h2 className="panel__title">{t.board.byNeighborhood}</h2>
            <ul className="bars">
              {byNeighborhood.map((item) => (
                <li key={item.name}>
                  <span>{item.name}</span>
                  <span className="bars__track">
                    <span style={{ width: `${(item.count / maxCount) * 100}%` }} />
                  </span>
                  <strong>{item.count}</strong>
                </li>
              ))}
            </ul>
          </aside>
        </div>
      </div>
    </section>
  );
}

interface RowProps {
  issue: Issue;
  score: number;
  rank: number;
}

function BoardRow({ issue, score, rank }: RowProps) {
  const { t } = useSettings();

  return (
    <li className={`board-row ${rank <= 3 ? 'board-row--top' : ''}`}>
      <span className="board-row__rank">{rank}</span>
      <div className="board-row__main">
        <Link to={`/issues/${issue.id}`} className="board-row__title">
          {issue.title}
        </Link>
        <div className="board-row__meta">
          <CategoryTag category={issue.category} />
          <span>📍 {issue.neighborhood}</span>
          <span>✋ {issue.supporters.length}</span>
          <span>→ {getAuthority(issue, t.categories[issue.category].authority)}</span>
        </div>
      </div>
      <div className="board-row__score">
        <PriorityBadge score={score} showBar />
        <StatusPill status={issue.status} />
      </div>
    </li>
  );
}
