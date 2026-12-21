import { useNavigate } from 'react-router';
import { useSettings } from '../i18n/useSettings';
import type { Issue } from '../types';
import IssueMap, { MapLegend } from './IssueMap';

/**
 * Real map in the top-right corner of the home page: every report from the database is a dot
 * (colour = status). It is only a preview – clicking anywhere on it opens the big map on /mapa.
 */
export default function HeroMap({ issues }: { issues: Issue[] }) {
  const { t } = useSettings();
  const navigate = useNavigate();

  return (
    <div className="hero-map">
      <div
        className="hero-map__card"
        role="link"
        tabIndex={0}
        aria-label={t.map.open}
        onClick={() => navigate('/mapa')}
        onKeyDown={(event) => event.key === 'Enter' && navigate('/mapa')}
      >
        <IssueMap issues={issues} interactive={false} zoom={7} />

        <span className="hero-map__live">
          <i /> {t.home.mapLive}
        </span>
        <span className="map-frame__hint">{t.map.clickHint} →</span>
      </div>
      <MapLegend />
    </div>
  );
}
