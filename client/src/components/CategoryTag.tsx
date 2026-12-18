import { CATEGORIES } from '../data/constants';
import { useSettings } from '../i18n/useSettings';
import type { Category } from '../types';

export default function CategoryTag({ category }: { category: Category }) {
  const { t } = useSettings();
  return (
    <span className="tag" style={{ backgroundColor: CATEGORIES[category].color }}>
      <span aria-hidden="true">{CATEGORIES[category].icon}</span> {t.categories[category].label}
    </span>
  );
}
