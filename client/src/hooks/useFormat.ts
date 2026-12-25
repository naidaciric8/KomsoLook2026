import { useSettings } from '../i18n/useSettings';
import { formatDate, timeAgo } from '../utils/format';

/** Date and name helpers that already know the current language. */
export function useFormat() {
  const { language, t } = useSettings();
  return {
    timeAgo: (iso: string) => timeAgo(iso, language, t.time.justNow),
    formatDate: (iso: string) => formatDate(iso, language),
    // the server saves reports without a name as 'Anonymous'
    authorName: (author: string) => (author === 'Anonymous' ? t.report.anonymous : author),
  };
}
