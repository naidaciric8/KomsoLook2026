import { Link } from 'react-router';
import type { Petition } from '../types';
import { useFormat } from '../hooks/useFormat';
import { useSettings } from '../i18n/useSettings';
import ProgressBar from './ProgressBar';

export default function PetitionCard({ petition }: { petition: Petition }) {
  const count = petition.signatures.length;
  const { t } = useSettings();
  const { timeAgo } = useFormat();
  const delivered = petition.status === 'delivered';

  return (
    <article className={`petition-card ${delivered ? 'petition-card--delivered' : ''}`}>
      <div className="petition-card__top">
        <span className="petition-card__badge">{delivered ? t.card.delivered : t.card.collecting}</span>
        <span className="petition-card__time">{timeAgo(petition.createdAt)}</span>
      </div>
      <h3>
        <Link to={`/petitions/${petition.id}`}>{petition.title}</Link>
      </h3>
      <p>{petition.description}</p>
      <ProgressBar value={count} max={petition.goal} />
      <div className="petition-card__numbers">
        <strong>{count}</strong> {t.card.of} {petition.goal} {t.card.signatures}
        <Link to={`/petitions/${petition.id}`} className="petition-card__link">
          {delivered ? t.card.view : t.card.sign}
        </Link>
      </div>
    </article>
  );
}
