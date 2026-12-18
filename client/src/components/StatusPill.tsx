import { useSettings } from '../i18n/useSettings';
import type { IssueStatus } from '../types';

export default function StatusPill({ status }: { status: IssueStatus }) {
  const { t } = useSettings();
  return <span className={`status status--${status}`}>{t.statuses[status]}</span>;
}
