// Shared TypeScript types used across the whole app.

export type Category =
  | 'roads'
  | 'lighting'
  | 'waste'
  | 'water'
  | 'parks'
  | 'safety'
  | 'other';

/** How dangerous / disruptive the reporter thinks the problem is. */
export type Severity = 'low' | 'medium' | 'high' | 'critical';

/**
 * Lifecycle of an issue:
 * open -> sent (to authorities) -> in_progress -> resolved
 */
export type IssueStatus = 'open' | 'sent' | 'in_progress' | 'resolved';

export type PetitionStatus = 'active' | 'delivered';

export type PriorityLevel = 'Critical' | 'High' | 'Medium' | 'Low';

export interface Comment {
  id: string;
  author: string;
  text: string;
  createdAt: string; // ISO date string
}

export interface StatusChange {
  status: IssueStatus;
  date: string;
  note: string;
}

export interface Issue {
  id: string;
  title: string;
  description: string;
  category: Category;
  severity: Severity;
  neighborhood: string;
  address: string;
  lat: number | null; // spot on the map (null for old reports without one)
  lng: number | null;
  localAuthority: string | null; // real local company from the server, if known
  photo?: string; // base64 data URL (optional)
  author: string;
  createdAt: string;
  status: IssueStatus;
  priorityScore: number; // calculated on the server
  supporters: string[]; // ids of neighbours who supported the report
  comments: Comment[];
  history: StatusChange[];
}

export interface Signature {
  name: string;
  neighborId: string;
  date: string;
}

export interface Petition {
  id: string;
  title: string;
  description: string;
  goal: number; // signatures needed before it is delivered
  author: string;
  createdAt: string;
  issueId?: string; // optional link to an issue it is about
  status: PetitionStatus;
  signatures: Signature[];
}

/** The person using the app on this device (no real login). */
export interface Neighbor {
  id: string;
  name: string;
  neighborhood: string;
}
