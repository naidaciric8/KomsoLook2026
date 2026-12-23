import { CircleMarker, MapContainer, Popup, TileLayer } from 'react-leaflet';
import { Link } from 'react-router';
import { CATEGORIES, PRIORITY_COLORS, SEVERITY_WEIGHTS, STATUS_COLORS } from '../data/constants';
import { BIH_CENTER } from '../data/locations';
import { useSettings } from '../i18n/useSettings';
import type { Issue, IssueStatus, PriorityLevel } from '../types';
import { priorityLevel } from '../utils/priority';
import StatusPill from './StatusPill';

interface Props {
  issues: Issue[];
  /** false = small preview map on the home page (no dragging, zooming or popups) */
  interactive?: boolean;
  zoom?: number;
  /** where the map starts – defaults to the middle of BiH */
  center?: [number, number];
  /** priority score for each issue id – when given, dots are coloured by priority instead of status */
  scores?: Record<string, number>;
}

/**
 * Map of Bosnia and Herzegovina with one coloured dot per report.
 * Uses Leaflet (react-leaflet) with free OpenStreetMap tiles – no API key needed.
 */
export default function IssueMap({ issues, interactive = true, zoom = 8, center = BIH_CENTER, scores }: Props) {
  const { t } = useSettings();

  // old reports saved before the map existed have no location – they are simply not drawn
  const located = issues.filter((issue) => issue.lat !== null && issue.lng !== null);

  // the preview map zooms so that all dots fit nicely inside it
  const fitToDots = !interactive && located.length > 1;

  return (
    <MapContainer
      center={center}
      zoom={zoom}
      bounds={fitToDots ? located.map((issue) => [issue.lat!, issue.lng!] as [number, number]) : undefined}
      boundsOptions={{ padding: [45, 45] }}
      zoomSnap={0.25}
      className="issue-map"
      // the small preview map is only a picture – clicking it opens the big map
      dragging={interactive}
      scrollWheelZoom={interactive}
      doubleClickZoom={interactive}
      touchZoom={interactive}
      boxZoom={interactive}
      keyboard={interactive}
      zoomControl={interactive}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      {located.map((issue) => (
        <CircleMarker
          key={issue.id}
          center={[issue.lat!, issue.lng!]}
          // more serious problems get a bigger dot
          radius={5 + SEVERITY_WEIGHTS[issue.severity] * 2}
          pathOptions={{
            color: '#ffffff',
            weight: 2,
            fillColor: scores ? PRIORITY_COLORS[priorityLevel(scores[issue.id])] : STATUS_COLORS[issue.status],
            fillOpacity: 0.9,
          }}
          interactive={interactive}
        >
          {interactive && (
            <Popup>
              <div className="map-popup">
                <span className="map-popup__category">
                  {CATEGORIES[issue.category].icon} {t.categories[issue.category].label}
                </span>
                <strong className="map-popup__title">{issue.title}</strong>
                <StatusPill status={issue.status} />
                <span className="map-popup__meta">
                  {issue.address}, {issue.neighborhood}
                  <br />
                  {t.map.supports(issue.supporters.length)}
                </span>
                <Link to={`/issues/${issue.id}`} className="map-popup__link">
                  {t.map.openReport}
                </Link>
              </div>
            </Popup>
          )}
        </CircleMarker>
      ))}
    </MapContainer>
  );
}

/** Small colour key shown under/next to the map. Pass `counts` to show how many reports have each status. */
export function MapLegend({ counts }: { counts?: Record<IssueStatus, number> }) {
  const { t } = useSettings();
  return (
    <ul className="map-legend">
      {(Object.keys(STATUS_COLORS) as IssueStatus[]).map((status) => (
        <li key={status}>
          <i style={{ backgroundColor: STATUS_COLORS[status] }} />
          {t.statuses[status]}
          {counts && <strong>{counts[status]}</strong>}
        </li>
      ))}
    </ul>
  );
}

/** Colour key for the map on /issues, where dots are coloured by priority. */
export function PriorityLegend() {
  const { t } = useSettings();
  return (
    <ul className="map-legend">
      {(Object.keys(PRIORITY_COLORS) as PriorityLevel[]).map((level) => (
        <li key={level}>
          <i style={{ backgroundColor: PRIORITY_COLORS[level] }} />
          {t.priority[level]}
        </li>
      ))}
    </ul>
  );
}
