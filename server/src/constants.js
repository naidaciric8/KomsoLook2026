// Values the server needs to apply the business rules.

/** Number of supports after which an issue is automatically sent to the authority. */
export const SUPPORT_THRESHOLD = 15;

export const CATEGORIES = ['roads', 'lighting', 'waste', 'water', 'parks', 'safety', 'other'];
export const SEVERITIES = ['low', 'medium', 'high', 'critical'];
export const STATUSES = ['open', 'sent', 'in_progress', 'resolved'];

/** Which local authority is responsible for each category. */
export const AUTHORITIES = {
  roads: 'Roads Directorate',
  lighting: 'Public Lighting Department',
  waste: 'Waste Management Utility',
  water: 'Water & Sewage Utility',
  parks: 'Parks & Greenery Department',
  safety: 'Traffic Safety Office',
  other: 'Municipality Citizen Office',
};

export const STATUS_NOTES = {
  open: 'Re-opened',
  sent: 'Sent to authorities manually',
  in_progress: 'Authority started working on it',
  resolved: 'Problem fixed 🎉',
};

/** Points for each severity in the priority score. */
export const SEVERITY_WEIGHTS = { low: 1, medium: 2, high: 3, critical: 4 };