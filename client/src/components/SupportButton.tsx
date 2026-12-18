import { useFetcher } from 'react-router';
import { getNeighbor } from '../data/neighbor';
import { useSettings } from '../i18n/useSettings';
import type { Issue } from '../types';

interface Props {
  issue: Issue;
  size?: 'small' | 'large';
}

/**
 * "Me too!" button. Uses a fetcher so supporting does not navigate away,
 * and shows the new value immediately (optimistic UI) while the action runs.
 */
export default function SupportButton({ issue, size = 'small' }: Props) {
  const fetcher = useFetcher();
  const { t } = useSettings();
  const neighborId = getNeighbor().id;

  const supportsNow = issue.supporters.includes(neighborId);
  const supports = fetcher.formData ? !supportsNow : supportsNow;
  const count = issue.supporters.length + (supports === supportsNow ? 0 : supports ? 1 : -1);

  return (
    <fetcher.Form method="post" action={`/issues/${issue.id}/support`}>
      <button
        type="submit"
        className={`support support--${size} ${supports ? 'support--active' : ''}`}
        disabled={issue.status === 'resolved'}
        aria-pressed={supports}
      >
        <span className="support__icon" aria-hidden="true">
          {supports ? '✊' : '✋'}
        </span>
        <span className="support__count">{count}</span>
        <span className="support__text">{supports ? t.card.supported : t.card.meToo}</span>
      </button>
    </fetcher.Form>
  );
}
