import { useSettings } from '../i18n/useSettings';
import { priorityLevel } from '../utils/priority';

/** Score that fills the bar completely. */
const MAX_SCORE = 150;

interface Props {
  score: number;
  showBar?: boolean;
}

export default function PriorityBadge({ score, showBar = false }: Props) {
  const { t } = useSettings();
  const level = priorityLevel(score);
  const percent = Math.min(100, Math.round((score / MAX_SCORE) * 100));

  return (
    <div className={`priority priority--${level.toLowerCase()}`}>
      <span className="priority__label">
        {t.priority[level]}{' '}
        <small>
          · {score} {t.priority.pts}
        </small>
      </span>
      {showBar && (
        <span className="priority__bar">
          <span style={{ width: `${percent}%` }} />
        </span>
      )}
    </div>
  );
}
