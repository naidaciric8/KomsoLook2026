// All communication with the backend (Express + SQLite) goes through this file.
// Components and loaders never call fetch() directly.

import type { Category, Issue, IssueStatus, Petition, Severity } from '../types';
import { getNeighbor } from './neighbor';
import { getToken } from './session';

const API_URL = '/api'; // Vite forwards /api to http://localhost:4000 (see vite.config.ts)

/** Error thrown when the server answers 401 – the official must log in again. */
export class UnauthorizedError extends Error { }

/** Error thrown when the server answers with 400 and a list of field errors. */
export class ValidationError extends Error {
  errors: Record<string, string>;

  constructor(errors: Record<string, string>) {
    super('Validation failed');
    this.errors = errors;
  }
}

/** Error with a key, so ErrorPage can show the text in the chosen language. */
export class MessageError extends Error {
  key: 'badRequest' | 'tooMany' | 'offline';

  constructor(key: 'badRequest' | 'tooMany' | 'offline') {
    super(key);
    this.key = key;
  }
}
async function request<T>(path: string, options: { method?: string; body?: unknown } = {}): Promise<T> {
  let response: Response;
  try {
    // the language chosen in the app (SettingsContext saves it on <html lang>)
    const headers: Record<string, string> = { 'Accept-Language': document.documentElement.lang };
    if (options.body) headers['Content-Type'] = 'application/json';
    if (getToken()) headers.Authorization = `Bearer ${getToken()}`; // only officials have a token

    response = await fetch(`${API_URL}${path}`, {
      method: options.method ?? 'GET',
      headers,
      body: options.body ? JSON.stringify(options.body) : undefined,
    });
  } catch {
    throw new MessageError('offline');
  }

  const data = await response.json().catch(() => ({}));

  if (response.status === 400 && data.errors) throw new ValidationError(data.errors);
  if (response.status === 400) throw new MessageError('badRequest');
  if (response.status === 429) throw new MessageError('tooMany');
  if (response.status === 401) throw new UnauthorizedError(data.message ?? 'Unauthorized');
  if (response.status === 502) throw new MessageError('offline'); // Vite answers 502 when the API is not running
  if (response.status === 404) throw new Response(data.message ?? 'Not found', { status: 404 });
  if (!response.ok) throw new Error(data.message ?? `Request failed (${response.status})`);

  return data as T;
}

/* ---------------------------------- Issues --------------------------------- */

export const getIssues = () => request<Issue[]>('/issues');

/** All issues, the most urgent first. The server calculates the score and sorts them. */
export const getIssuesByPriority = () => request<Issue[]>('/issues?sort=priority');

export const getIssue = (id: string) => request<Issue>(`/issues/${id}`);

export interface NewIssueInput {
  title: string;
  description: string;
  category: Category;
  severity: Severity;
  neighborhood: string;
  address: string;
  author: string;
  photo?: string;
  lat: number;
  lng: number;
}

export const createIssue = (input: NewIssueInput) =>
  request<Issue>('/issues', { method: 'POST', body: { ...input, neighborId: getNeighbor().id } });

export const toggleSupport = (issueId: string) =>
  request<Issue>(`/issues/${issueId}/support`, { method: 'POST', body: { neighborId: getNeighbor().id } });

export const addComment = (issueId: string, author: string, text: string) =>
  request<Issue>(`/issues/${issueId}/comments`, { method: 'POST', body: { author, text } });

export const setIssueStatus = (issueId: string, status: IssueStatus) =>
  request<Issue>(`/issues/${issueId}/status`, { method: 'PATCH', body: { status } });

/* --------------------------------- Petitions -------------------------------- */

export const getPetitions = () => request<Petition[]>('/petitions');

export const getPetition = (id: string) => request<Petition>(`/petitions/${id}`);

export interface NewPetitionInput {
  title: string;
  description: string;
  goal: number;
  author: string;
  issueId?: string;
}

export const createPetition = (input: NewPetitionInput) =>
  request<Petition>('/petitions', { method: 'POST', body: { ...input, neighborId: getNeighbor().id } });

export const signPetition = (petitionId: string, name: string) =>
  request<Petition>(`/petitions/${petitionId}/sign`, {
    method: 'POST',
    body: { name, neighborId: getNeighbor().id },
  });

/* ---------------------------------- Stats ---------------------------------- */

export interface Stats {
  reported: number;
  resolved: number;
  sent: number;
  supports: number;
  signatures: number;
}

export const getStats = () => request<Stats>('/stats');

export const resetDemoData = () => request<{ ok: boolean }>('/reset', { method: 'POST' });

/** Unresolved issues sorted by priority score (highest first), each with its score. */
export async function getRankedIssues() {
  const issues = await getIssuesByPriority();
  return issues
    .filter((issue) => issue.status !== 'resolved')
    .map((issue) => ({ issue, score: issue.priorityScore }));
}

/* ----------------------------------- Auth ---------------------------------- */

export const loginOfficial = (password: string) =>
  request<{ token: string }>('/auth/official', { method: 'POST', body: { password } });

export const checkOfficial = () => request<{ ok: boolean }>('/auth/check');

export const logoutOfficial = () => request<{ ok: boolean }>('/auth/logout', { method: 'POST' });
