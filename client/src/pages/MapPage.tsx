import { useEffect } from 'react';
import { useLoaderData, useRevalidator } from 'react-router';
import IssueMap, { MapLegend } from '../components/IssueMap';
import { STATUS_KEYS } from '../data/constants';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useSettings } from '../i18n/useSettings';
import type { loader } from '../loaders/map';
import type { IssueStatus } from '../types';

const REFRESH_EVERY_MS = 10_000;

export default function MapPage() {
  const { issues } = useLoaderData<typeof loader>();
  const revalidator = useRevalidator();
  const { t } = useSettings();
  useDocumentTitle(t.map.title);

  // "live" map: load the reports again every 10 seconds (only while the tab is visible)
  useEffect(() => {
    const timer = setInterval(() => {
      if (document.visibilityState === 'visible' && revalidator.state === 'idle') revalidator.revalidate();
    }, REFRESH_EVERY_MS);
    return () => clearInterval(timer);
  }, [revalidator]);

  // how many reports have each status – shown in the legend
  const counts = Object.fromEntries(
    STATUS_KEYS.map((status) => [status, issues.filter((issue) => issue.status === status).length]),
  ) as Record<IssueStatus, number>;
  const withoutLocation = issues.filter((issue) => issue.lat === null).length;

  return (
    <section className="section">
      <div className="container">
        <p className="eyebrow">{t.map.eyebrow}</p>
        <h1>{t.map.heading}</h1>
        <p className="muted">{t.map.intro}</p>

        <div className="map-toolbar">
          <MapLegend counts={counts} />
          <span className="map-live">
            <i /> {t.map.updated}
          </span>
        </div>

        <div className="map-frame map-frame--large">
          <IssueMap issues={issues} />
        </div>

        {withoutLocation > 0 && <p className="muted map-note">{t.map.noLocation(withoutLocation)}</p>}
      </div>
    </section>
  );
}
