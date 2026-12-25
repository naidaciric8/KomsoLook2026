// Who receives a report. This is the ONLY list of real local companies in the project:
// the server uses it for the e-mail and sends `localAuthority` with every issue to the client.

import { AUTHORITIES } from './constants.js';

// General service per category in Bosnian (the English names are AUTHORITIES in constants.js),
// used when we do not know the real company in that city.
const GENERAL_AUTHORITIES = {
  roads: 'Direkcija za ceste',
  lighting: 'Služba za javnu rasvjetu',
  waste: 'Komunalno preduzeće za otpad',
  water: 'Vodovod i kanalizacija',
  parks: 'Služba za parkove i zelenilo',
  safety: 'Ured za sigurnost saobraćaja',
  other: 'Općinski ured za građane',
};

// Real companies per city and category.
const LOCAL_SERVICES = {
  Sarajevo: {
    roads: 'Direkcija za puteve Kantona Sarajevo',
    waste: 'KJKP Rad d.o.o. Sarajevo',
    water: 'KJKP Vodovod i kanalizacija d.o.o. Sarajevo',
    parks: 'KJKP Park d.o.o. Sarajevo',
  },
  'Banja Luka': { waste: 'Čistoća a.d. Banja Luka', water: 'Vodovod a.d. Banja Luka' },
  Bijeljina: { waste: 'A.D. Komunalac Bijeljina', water: 'A.D. Vodovod i kanalizacija Bijeljina' },
  Tuzla: { water: 'Vodovod i kanalizacija d.o.o. Tuzla' },
  Zenica: { waste: 'ALBA Zenica d.o.o.', water: 'JP Vodovod i kanalizacija d.o.o. Zenica' },
};

/** The real company for this city + category, or null if we do not know it. */
export function getLocalAuthority(city, category) {
  return LOCAL_SERVICES[city]?.[category] ?? null;
}

/** Full name used in the e-mail: the real company, otherwise the city's general service. */
export function getAuthority(city, category, language) {
  const general = language === 'bs' ? GENERAL_AUTHORITIES : AUTHORITIES;
  return getLocalAuthority(city, category) ?? `${general[category]} – ${city}`;
}
