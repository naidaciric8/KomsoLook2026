// Server-side validation. Never trust data coming from the browser.

import { CATEGORIES, SEVERITIES } from './constants.js';

const text = (value) => (typeof value === 'string' ? value.trim() : '');

/** Returns { values, errors }. `errors` is empty when everything is valid. */
export function validateIssue(body) {
  const values = {
    title: text(body.title),
    description: text(body.description),
    category: text(body.category),
    severity: text(body.severity) || 'medium',
    neighborhood: text(body.neighborhood),
    address: text(body.address),
    author: text(body.author) || 'Anonymous', // citizens may report without a name
    photo: text(body.photo) || undefined,
    lat: Number(body.lat),
    lng: Number(body.lng),
  };

  const errors = {};
  if (values.title.length < 8) errors.title = 'Give the issue a short but clear title (min. 8 characters).';
  if (values.description.length < 20) errors.description = 'Describe the problem in a bit more detail (min. 20 characters).';
  if (!CATEGORIES.includes(values.category)) errors.category = 'Choose a category.';
  if (!SEVERITIES.includes(values.severity)) errors.severity = 'Choose how serious it is.';
  if (!values.neighborhood) errors.neighborhood = 'Choose your city or municipality.';
  if (values.address.length < 3) errors.address = 'Where exactly is it?';
  // the point picked on the map must be inside Bosnia and Herzegovina (roughly)
  if (!(values.lat >= 42.5 && values.lat <= 45.3 && values.lng >= 15.7 && values.lng <= 19.7)) {
    errors.location = 'Mark the place on the map.';
  }
  if (values.photo && !values.photo.startsWith('data:image/')) errors.photo = 'Invalid photo.';

  return { values, errors };
}

export function validatePetition(body) {
  const values = {
    title: text(body.title),
    description: text(body.description),
    author: text(body.author),
    goal: Number(body.goal),
    issueId: text(body.issueId) || undefined,
  };

  const errors = {};
  if (values.title.length < 8) errors.title = 'The title should be at least 8 characters.';
  if (values.description.length < 30) errors.description = 'Explain what you are asking for (min. 30 characters).';
  if (values.author.length < 2) errors.author = 'Please enter your name.';
  if (!Number.isInteger(values.goal) || values.goal < 10 || values.goal > 5000) errors.goal = 'Goal must be between 10 and 5000.';

  return { values, errors };
}

export { text };
