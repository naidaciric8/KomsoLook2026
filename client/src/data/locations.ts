import type { Issue } from '../types';
// Real cities of Bosnia and Herzegovina and the real public utility companies that
// handle reports there. The reports in the demo data are made up, the places are not.

export const REGIONS = ['Federacija BiH', 'Republika Srpska', 'Brčko distrikt BiH'] as const;
export type Region = (typeof REGIONS)[number];

export interface City {
  name: string;
  region: Region;
  lat: number; // city centre – the report map starts here
  lng: number;
}

/** Middle of Bosnia and Herzegovina – where the maps start when no city is chosen. */
export const BIH_CENTER: [number, number] = [44.0, 17.8];

export const CITIES: City[] = [
  { name: 'Sarajevo', region: 'Federacija BiH', lat: 43.8563, lng: 18.4131 },
  { name: 'Mostar', region: 'Federacija BiH', lat: 43.3438, lng: 17.8078 },
  { name: 'Tuzla', region: 'Federacija BiH', lat: 44.5384, lng: 18.6671 },
  { name: 'Zenica', region: 'Federacija BiH', lat: 44.2017, lng: 17.9079 },
  { name: 'Bihać', region: 'Federacija BiH', lat: 44.8169, lng: 15.8708 },
  { name: 'Travnik', region: 'Federacija BiH', lat: 44.2264, lng: 17.6658 },
  { name: 'Goražde', region: 'Federacija BiH', lat: 43.6675, lng: 18.9767 },
  { name: 'Konjic', region: 'Federacija BiH', lat: 43.6519, lng: 17.9611 },
  { name: 'Visoko', region: 'Federacija BiH', lat: 43.9889, lng: 18.1781 },
  { name: 'Cazin', region: 'Federacija BiH', lat: 44.9667, lng: 15.9431 },
  { name: 'Gračanica', region: 'Federacija BiH', lat: 44.7031, lng: 18.3086 },
  { name: 'Široki Brijeg', region: 'Federacija BiH', lat: 43.3833, lng: 17.5939 },
  { name: 'Livno', region: 'Federacija BiH', lat: 43.8269, lng: 17.0075 },
  { name: 'Orašje', region: 'Federacija BiH', lat: 45.0369, lng: 18.6936 },
  { name: 'Banja Luka', region: 'Republika Srpska', lat: 44.7722, lng: 17.191 },
  { name: 'Bijeljina', region: 'Republika Srpska', lat: 44.7569, lng: 19.2161 },
  { name: 'Prijedor', region: 'Republika Srpska', lat: 44.98, lng: 16.7136 },
  { name: 'Doboj', region: 'Republika Srpska', lat: 44.7319, lng: 18.0844 },
  { name: 'Istočno Sarajevo', region: 'Republika Srpska', lat: 43.8239, lng: 18.3531 },
  { name: 'Trebinje', region: 'Republika Srpska', lat: 42.7119, lng: 18.3439 },
  { name: 'Zvornik', region: 'Republika Srpska', lat: 44.3858, lng: 19.1028 },
  { name: 'Gradiška', region: 'Republika Srpska', lat: 45.145, lng: 17.2547 },
  { name: 'Brčko', region: 'Brčko distrikt BiH', lat: 44.8728, lng: 18.8106 },
];

/** Cities grouped by region, used for <optgroup> in the selects. */
export const CITIES_BY_REGION = REGIONS.map((region) => ({
  region,
  cities: CITIES.filter((city) => city.region === region).map((city) => city.name),
}));

/**
 * Real companies responsible for a category in a given city.
 * When a city/category is not listed here, the general authority name from translations is used.
 */
/**
 * Who should receive a report: the real local company (sent by the server), otherwise the
 * city's general service in the current language. The list of real companies lives only in
 * server/src/authorities.js.
 */
export function getAuthority(issue: Issue, generalName: string): string {
  return issue.localAuthority ?? `${generalName} – ${issue.neighborhood}`;
}
