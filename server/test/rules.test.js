import './setup.js';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { SUPPORT_THRESHOLD } from '../src/constants.js';
import { priorityScore } from '../src/priority.js';
import { insertIssue, insertPetition, signPetition, toggleSupport } from '../src/repository.js';
import { validateIssue } from '../src/validation.js';

const validIssue = {
  title: 'Broken street light',
  description: 'The light in front of the school has not worked for days.',
  category: 'lighting',
  severity: 'high',
  neighborhood: 'Sarajevo',
  address: 'Zmaja od Bosne 12',
  author: 'Test',
  lat: 43.85,
  lng: 18.39,
};

test('a complete report is valid', () => {
  assert.deepEqual(validateIssue(validIssue).errors, {});
});

test('an empty report returns an error for every required field', () => {
  const { errors } = validateIssue({});
  assert.deepEqual(Object.keys(errors).sort(), ['address', 'category', 'description', 'location', 'neighborhood', 'title']);
});

test('a spot outside Bosnia and Herzegovina is rejected', () => {
  const { errors } = validateIssue({ ...validIssue, lat: 48.2, lng: 16.37 }); // Vienna
  assert.ok(errors.location);
});

test('priority score = severity * 10 + supports * 3 + days open + signatures / 10', () => {
  const createdAt = new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString();
  const issue = { severity: 'high', status: 'open', createdAt, supports: 4, signatures: 20 };
  assert.equal(priorityScore(issue), 30 + 12 + 5 + 2);
  assert.equal(priorityScore({ ...issue, status: 'resolved' }), 0);
});

test('pressing "Me too" twice removes the support', () => {
  const issue = insertIssue(validIssue, 'reporter');
  assert.equal(toggleSupport(issue.id, 'neighbor').supporters.length, 2);
  assert.equal(toggleSupport(issue.id, 'neighbor').supporters.length, 1);
});

test('an issue is sent to the authority when it reaches 15 supports', () => {
  let issue = insertIssue(validIssue, 'reporter'); // the reporter is the first supporter
  for (let i = 2; i < SUPPORT_THRESHOLD; i++) issue = toggleSupport(issue.id, `neighbor-${i}`);
  assert.equal(issue.status, 'open');

  issue = toggleSupport(issue.id, 'last-neighbor');
  assert.equal(issue.supporters.length, SUPPORT_THRESHOLD);
  assert.equal(issue.status, 'sent');
});

test('a neighbour can sign a petition only once', () => {
  const petition = insertPetition({ title: 'New playground', description: 'We need one.', goal: 10, author: 'Test' }, 'author');
  signPetition(petition.id, 'Neighbour', 'neighbor');
  const signed = signPetition(petition.id, 'Neighbour', 'neighbor');
  assert.equal(signed.signatures.length, 2); // the author + one neighbour
});