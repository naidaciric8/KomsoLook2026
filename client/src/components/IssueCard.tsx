import { Link } from 'react-router';
import { CATEGORIES } from '../data/constants';
import type { Issue } from '../types';
import { useFormat } from '../hooks/useFormat';
import { useSettings } from '../i18n/useSettings';
import CategoryTag from './CategoryTag';
import PriorityBadge from './PriorityBadge';
import StatusPill from './StatusPill';
import SupportButton from './SupportButton';

interface Props {
  issue: Issue;
  score: number;
  rank?: number;
}

export default function IssueCard({ issue, score, rank }: Props) {
  const category = CATEGORIES[issue.category];
  const { t } = useSettings();
  const { timeAgo, authorName } = useFormat();

  return (
    <article className="issue-card">
      <div className="issue-card__media" style={{ backgroundColor: category.color }}>
        {issue.photo ? (
          <img src={issue.photo} alt="" />
        ) : (
          <span className="issue-card__icon" aria-hidden="true">
            {category.icon}
          </span>
        )}
        {rank !== undefined && <span className="issue-card__rank">#{rank}</span>}
        <StatusPill status={issue.status} />
      </div>

      <div className="issue-card__body">
        <div className="issue-card__meta">
          <CategoryTag category={issue.category} />
          <span>📍 {issue.neighborhood}</span>
        </div>

        <h3 className="issue-card__title">
          <Link to={`/issues/${issue.id}`}>{issue.title}</Link>
        </h3>
        <p className="issue-card__desc">{issue.description}</p>

        <div className="issue-card__footer">
          <PriorityBadge score={score} />
          <SupportButton issue={issue} />
        </div>
        <p className="issue-card__time">
          {t.card.by} {authorName(issue.author)} · {timeAgo(issue.createdAt)} · 💬 {issue.comments.length}
        </p>
      </div>
    </article>
  );
}
