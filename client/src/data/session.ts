// Who is using the app: a citizen (no login) or an official (logged in with a password).
// Saved in localStorage so the choice survives a page refresh.

export type Role = 'citizen' | 'official';

const ROLE_KEY = 'komsolook:role';
const TOKEN_KEY = 'komsolook:token';

export function getRole(): Role | null {
  const role = localStorage.getItem(ROLE_KEY);
  return role === 'citizen' || role === 'official' ? role : null;
}

/** The token the server gave the official at login ('' for citizens). */
export function getToken(): string {
  return localStorage.getItem(TOKEN_KEY) ?? '';
}

export function enterAsCitizen() {
  localStorage.setItem(ROLE_KEY, 'citizen');
  localStorage.removeItem(TOKEN_KEY);
}

export function enterAsOfficial(token: string) {
  localStorage.setItem(ROLE_KEY, 'official');
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearSession() {
  localStorage.removeItem(ROLE_KEY);
  localStorage.removeItem(TOKEN_KEY);
}
