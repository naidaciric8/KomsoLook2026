import type { Issue } from '../types';
// Real cities of Bosnia and Herzegovina and the real public utility companies that
// handle reports there. The reports in the demo data are made up, the places are not.

export const REGIONS = ['Federacija BiH', 'Republika Srpska', 'Brčko distrikt BiH'] as const;
export type Region = (typeof REGIONS)[number];

export interface City {
  name: string;
  region: Region;
}

export const CITIES: City[] = [
  { name: 'Sarajevo', region: 'Federacija BiH' },
  { name: 'Mostar', region: 'Federacija BiH' },
  { name: 'Tuzla', region: 'Federacija BiH' },
  { name: 'Zenica', region: 'Federacija BiH' },
  { name: 'Bihać', region: 'Federacija BiH' },
  { name: 'Travnik', region: 'Federacija BiH' },
  { name: 'Goražde', region: 'Federacija BiH' },
  { name: 'Konjic', region: 'Federacija BiH' },
  { name: 'Visoko', region: 'Federacija BiH' },
  { name: 'Cazin', region: 'Federacija BiH' },
  { name: 'Gračanica', region: 'Federacija BiH' },
  { name: 'Široki Brijeg', region: 'Federacija BiH' },
  { name: 'Livno', region: 'Federacija BiH' },
  { name: 'Orašje', region: 'Federacija BiH' },
  { name: 'Banja Luka', region: 'Republika Srpska' },
  { name: 'Bijeljina', region: 'Republika Srpska' },
  { name: 'Prijedor', region: 'Republika Srpska' },
  { name: 'Doboj', region: 'Republika Srpska' },
  { name: 'Istočno Sarajevo', region: 'Republika Srpska' },
  { name: 'Trebinje', region: 'Republika Srpska' },
  { name: 'Zvornik', region: 'Republika Srpska' },
  { name: 'Gradiška', region: 'Republika Srpska' },
  { name: 'Brčko', region: 'Brčko distrikt BiH' },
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
