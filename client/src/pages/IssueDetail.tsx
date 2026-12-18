import { useEffect, useRef, useState } from 'react';
import {
  Link,
  useFetcher,
  useLoaderData,
  useSearchParams,
  type ActionFunctionArgs,
  type LoaderFunctionArgs,
} from 'react-router';
import CategoryTag from '../components/CategoryTag';
import PetitionCard from '../components/PetitionCard';
import PriorityBadge from '../components/PriorityBadge';
import ProgressBar from '../components/ProgressBar';
import StatusPill from '../components/StatusPill';
import SupportButton from '../components/SupportButton';
import { addComment, getIssue, getPetitions, getRankedIssues, toggleSupport } from '../data/api';
import { CATEGORIES, SUPPORT_THRESHOLD } from '../data/constants';
import { getAuthority } from '../data/locations';
import { getNeighbor, saveNeighbor } from '../data/neighbor';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useFormat } from '../hooks/useFormat';
import type { ErrorKey } from '../i18n/translations';
import { useSettings } from '../i18n/useSettings';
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

export default function IssueDetail() {
  const { issue, score, rank, linkedPetitions } = useLoaderData<typeof loader>();
  const { t } = useSettings();
  const { timeAgo, formatDate } = useFormat();
  const category = CATEGORIES[issue.category];
  const authority = getAuthority(issue, t.categories[issue.category].authority);
  useDocumentTitle(issue.title);

  const [searchParams] = useSearchParams();
  const isNew = searchParams.get('new') === '1';
  const remaining = Math.max(0, SUPPORT_THRESHOLD - issue.supporters.length);

  return (
    <section className="section">
      <div className="container">
        <Link to="/issues" className="back-link">
          {t.detail.back}
        </Link>

        {isNew && (
          <div className="banner" role="status">
            🎉 <strong>{t.detail.thanks}</strong> {t.detail.thanksText}
          </div>
        )}

        <div className="detail">
          <div className="detail__main">
            <div className="detail__media" style={{ backgroundColor: category.color }}>
              {issue.photo ? (
                <img src={issue.photo} alt={`${t.detail.photoOf} ${issue.title}`} />
              ) : (
                <span aria-hidden="true">{category.icon}</span>
              )}
            </div>

            <div className="detail__tags">
              <CategoryTag category={issue.category} />
              <StatusPill status={issue.status} />
              {rank > 0 && <span className="rank-chip">{t.detail.onBoard(rank)}</span>}
            </div>

            <h1 className="detail__title">{issue.title}</h1>
            <p className="detail__info">
              📍 {issue.address}, {issue.neighborhood} · {t.detail.reportedBy} <strong>{issue.author === 'Anonymous' ? t.report.anonymous : issue.author}</strong>{' '}
              {timeAgo(issue.createdAt)}
            </p>
            <p className="detail__desc">{issue.description}</p>

            <dl className="facts">
              <div>
                <dt>{t.detail.severity}</dt>
                <dd>{t.severities[issue.severity]}</dd>
              </div>
              <div>
                <dt>{t.detail.authority}</dt>
                <dd>{authority}</dd>
              </div>
              <div>
                <dt>{t.detail.reportedOn}</dt>
                <dd>{formatDate(issue.createdAt)}</dd>
              </div>
            </dl>

            <Comments />
          </div>

          <aside className="detail__side">
            <div className="panel panel--accent">
              <h2 className="panel__title">{t.detail.communityPriority}</h2>
              <PriorityBadge score={score} showBar />
              <div className="panel__support">
                <SupportButton issue={issue} size="large" />
                <p>{t.detail.affected}</p>
              </div>

              {issue.status === 'open' && (
                <div className="threshold">
                  <ProgressBar value={issue.supporters.length} max={SUPPORT_THRESHOLD} />
                  <p>
                    {t.detail.remaining(remaining)} <strong>{authority}</strong>.
                  </p>
                </div>
              )}
              <ShareButton />
            </div>

            <div className="panel">
              <h2 className="panel__title">{t.detail.timeline}</h2>
              <ol className="timeline">
                {issue.history.map((step, index) => (
                  <li key={index} className={`timeline__item timeline__item--${step.status}`}>
                    <strong>{t.statuses[step.status]}</strong>
                    {/* the note is built from the status so it is always in the chosen language */}
                    <span>{step.status === 'sent' ? t.history.sent(authority) : t.history[step.status]}</span>
                    <small>{formatDate(step.date)}</small>
                  </li>
                ))}
              </ol>
            </div>

            <div className="panel">
              <h2 className="panel__title">{t.detail.petitions}</h2>
              {linkedPetitions.length === 0 ? (
                <p className="muted">{t.detail.noPetition}</p>
              ) : (
                <div className="stack">
                  {linkedPetitions.map((petition) => (
                    <PetitionCard key={petition.id} petition={petition} />
                  ))}
                </div>
              )}
              <Link to={`/petitions/new?issue=${issue.id}`} className="btn btn--ghost btn--block">
                {t.detail.startPetition}
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}

function Comments() {
  const { issue } = useLoaderData<typeof loader>();
  const { t } = useSettings();
  const { timeAgo } = useFormat();
  const fetcher = useFetcher<typeof action>();
  const formRef = useRef<HTMLFormElement>(null);
  const isSending = fetcher.state !== 'idle';

  // clear the textarea after a successful comment
  useEffect(() => {
    if (fetcher.state === 'idle' && fetcher.data && 'ok' in fetcher.data) {
      const textarea = formRef.current?.elements.namedItem('text') as HTMLTextAreaElement | null;
      if (textarea) textarea.value = '';
    }
  }, [fetcher.state, fetcher.data]);

  return (
    <div className="comments">
      <h2>
        {t.detail.neighboursSay} <span className="count-chip">{issue.comments.length}</span>
      </h2>

      {issue.comments.length === 0 && <p className="muted">{t.detail.noComments}</p>}

      <ul className="comments__list">
        {issue.comments.map((comment) => (
          <li key={comment.id} className="comment">
            <span className="avatar" aria-hidden="true">
              {comment.author.charAt(0).toUpperCase()}
            </span>
            <div>
              <p className="comment__head">
                <strong>{comment.author}</strong> <small>{timeAgo(comment.createdAt)}</small>
              </p>
              <p>{comment.text}</p>
            </div>
          </li>
        ))}
      </ul>

      <fetcher.Form method="post" className="comment-form" ref={formRef}>
        <input
          name="author"
          className="input"
          placeholder={t.detail.yourName}
          defaultValue={getNeighbor().name}
          aria-label={t.detail.yourName}
        />
        <textarea
          name="text"
          className="input"
          rows={3}
          placeholder={t.detail.commentPlaceholder}
          aria-label={t.detail.comment}
        />
        {fetcher.data?.error && <p className="form-error">{t.errors[fetcher.data.error]}</p>}
        <button type="submit" className="btn btn--dark" disabled={isSending}>
          {isSending ? t.detail.posting : t.detail.post}
        </button>
      </fetcher.Form>
    </div>
  );
}

function ShareButton() {
  const [copied, setCopied] = useState(false);
  const { t } = useSettings();

  async function copyLink() {
    await navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <button type="button" className="btn btn--ghost btn--block" onClick={copyLink}>
      {copied ? t.detail.copied : t.detail.share}
    </button>
  );
}
