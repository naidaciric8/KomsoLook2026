import { useSettings } from '../i18n/useSettings';

interface Props {
  value: number;
  max: number;
}

export default function ProgressBar({ value, max }: Props) {
  const { t } = useSettings();
  const percent = Math.min(100, Math.round((value / max) * 100));
  return (
    <div
      className="progress"
      role="progressbar"
      aria-label={t.card.progress}
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={max}
    >
      <div className="progress__fill" style={{ width: `${percent}%` }} />
    </div>
  );
}
