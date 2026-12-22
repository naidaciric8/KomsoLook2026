import { Link, useFetcher, useLoaderData } from 'react-router';
import ProgressBar from '../components/ProgressBar';
import { getNeighbor } from '../data/neighbor';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useFormat } from '../hooks/useFormat';
import { useSettings } from '../i18n/useSettings';
import type { loader, action } from '../loaders/petitionDetail';

export default function PetitionDetail() {
  const { petition, issue, hasSigned } = useLoaderData<typeof loader>();
  const fetcher = useFetcher<typeof action>();
  const { t } = useSettings();
  const { timeAgo, formatDate } = useFormat();
  useDocumentTitle(petition.title);

  const count = petition.signatures.length;
  const delivered = petition.status === 'delivered';
  const latest = [...petition.signatures].reverse().slice(0, 8);

  return (
    <section className="section">
      <div className="container">
        <Link to="/petitions" className="back-link">
          {t.petition.back}
        </Link>

        <div className="detail">
          <div className="detail__main">
            <span className={`petition-status ${delivered ? 'petition-status--delivered' : ''}`}>
              {delivered ? t.petition.delivered : t.petition.collecting}
            </span>
            <h1 className="detail__title">{petition.title}</h1>
            <p className="detail__info">
              {t.petition.startedBy} <strong>{petition.author}</strong> {t.petition.on} {formatDate(petition.createdAt)}
            </p>
            <p className="detail__desc">{petition.description}</p>

            {issue && (
              <Link to={`/issues/${issue.id}`} className="linked-issue">
                <small>{t.petition.aboutIssue}</small>
                <strong>{issue.title} →</strong>
              </Link>
            )}

            <h2 className="subhead">{t.petition.latest}</h2>
            <ul className="signatures">
              {latest.map((signature) => (
                <li key={signature.neighborId + signature.date}>
                  <span className="avatar" aria-hidden="true">
                    {signature.name.charAt(0)}
                  </span>
                  <strong>{signature.name}</strong>
                  <small>{timeAgo(signature.date)}</small>
                </li>
              ))}
            </ul>
          </div>

          <aside className="detail__side">
            <div className="panel panel--accent">
              <p className="big-number">
                {count}
                <small> / {petition.goal}</small>
              </p>
              <p className="muted">{t.petition.collected}</p>
              <ProgressBar value={count} max={petition.goal} />

              {delivered ? (
                <p className="success-note">{t.petition.goalReached}</p>
              ) : hasSigned ? (
                <p className="success-note">{t.petition.youSigned}</p>
              ) : (
                <fetcher.Form method="post" className="sign-form">
                  <label className="field">
                    {t.petition.fullName}
                    <input name="name" className="input" defaultValue={getNeighbor().name} placeholder={t.petition.fullName} />
                  </label>
                  <label className="checkbox">
                    <input type="checkbox" name="agree" /> {t.petition.livesHere}
                  </label>
                  {fetcher.data?.error && <p className="form-error" role="alert">{t.errors[fetcher.data.error]}</p>}
                  <button type="submit" className="btn btn--primary btn--block" disabled={fetcher.state !== 'idle'}>
                    {fetcher.state !== 'idle' ? t.petition.signing : t.petition.sign}
                  </button>
                </fetcher.Form>
              )}
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
