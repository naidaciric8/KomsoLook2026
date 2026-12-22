import { useEffect, useState } from 'react';
import { CircleMarker, MapContainer, TileLayer, useMap, useMapEvents } from 'react-leaflet';
import { BIH_CENTER, CITIES } from '../data/locations';
import { useSettings } from '../i18n/useSettings';

type Point = { lat: number; lng: number };

interface Props {
  /** chosen city – the map moves there so the neighbour does not have to search */
  city: string;
  value: Point | null;
  onChange: (point: Point) => void;
}

/** Click picks the clicked spot. With the keyboard: arrows move the map, Enter picks its centre. */
function ClickToPick({ onPick }: { onPick: (point: Point) => void }) {
  const map = useMapEvents({
    click(event) {
      onPick({ lat: event.latlng.lat, lng: event.latlng.lng });
    },
    keypress(event) {
      if (event.originalEvent.key !== 'Enter') return;
      const center = map.getCenter();
      onPick({ lat: center.lat, lng: center.lng });
    },
  });
  return null;
}

/** Moves the map when the target changes (new city or "use my location"). */
function FlyTo({ target, zoom }: { target: Point | null; zoom: number }) {
  const map = useMap();
  useEffect(() => {
    if (target) map.flyTo([target.lat, target.lng], zoom, { duration: 0.8 });
  }, [map, target, zoom]);
  return null;
}

/**
 * Step 3 of the report form: the neighbour clicks the spot on the map or presses
 * "Use my location". They never see or type the numbers – the form sends them as hidden fields.
 */
export default function LocationPicker({ city, value, onChange }: Props) {
  const { t } = useSettings();
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState(false);
  // the phone's location, once the neighbour presses the button
  const [myLocation, setMyLocation] = useState<Point | null>(null);

  // centre of the chosen city – the map jumps there when the city changes
  const cityCenter = CITIES.find((c) => c.name === city) ?? null;

  function locateMe() {
    if (!navigator.geolocation) return setLocationError(true);
    setLocating(true);
    setLocationError(false);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const point = { lat: position.coords.latitude, lng: position.coords.longitude };
        onChange(point);
        setMyLocation(point);
        setLocating(false);
      },
      () => {
        setLocationError(true);
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000 },
    );
  }

  return (
    <div className="location-picker" role="group" aria-label={t.report.mapLabel}>
      <div className="location-picker__head">
        <span>
          <strong>{t.report.mapLabel}</strong>
          <span className="field__hint">{t.report.mapHint}</span>
        </span>
        <button type="button" className="btn btn--ghost" onClick={locateMe} disabled={locating}>
          {locating ? t.report.locating : t.report.useMyLocation}
        </button>
      </div>

      <MapContainer center={BIH_CENTER} zoom={7} className="issue-map issue-map--picker">
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <ClickToPick onPick={onChange} />
        <FlyTo target={cityCenter} zoom={13} />
        <FlyTo target={myLocation} zoom={17} />
        {value && (
          <CircleMarker
            center={[value.lat, value.lng]}
            radius={10}
            pathOptions={{ color: '#ffffff', weight: 3, fillColor: '#d8261d', fillOpacity: 1 }}
          />
        )}
      </MapContainer>

      {value && <span className="location-picker__ok" role="status">{t.report.locationPicked}</span>}
      {locationError && <span className="form-error" role="alert">{t.report.locationDenied}</span>}

      {/* the numbers travel with the form, the neighbour never sees them */}
      <input type="hidden" name="lat" value={value?.lat ?? ''} />
      <input type="hidden" name="lng" value={value?.lng ?? ''} />
    </div>
  );
}
