import { Router } from 'express';
import { requireOfficial } from '../auth.js';
import { STATUSES } from '../constants.js';
import { supportLimiter } from '../rateLimit.js';
import {
  findAllIssues,
  findIssueById,
  insertComment,
  insertIssue,
  toggleSupport,
  updateIssueStatus,
} from '../repository.js';
import { text, validateIssue } from '../validation.js';

const router = Router();

/** The app's language, sent by the client with every request. The e-mail to the authority uses it. */
const languageOf = (req) => (req.get('Accept-Language') === 'bs' ? 'bs' : 'en');

// GET /api/issues – all issues, newest first (?sort=priority – most urgent first)
router.get('/', (req, res) => {
  const issues = findAllIssues();
  if (req.query.sort === 'priority') issues.sort((a, b) => b.priorityScore - a.priorityScore);
  res.json(issues);
});

// GET /api/issues/:id – one issue
router.get('/:id', (req, res) => {
  const issue = findIssueById(req.params.id);
  if (!issue) return res.status(404).json({ message: 'Issue not found' });
  res.json(issue);
});

// POST /api/issues – report a new issue
router.post('/', (req, res) => {
  const neighborId = text(req.body.neighborId);
  const { values, errors } = validateIssue(req.body);
  if (!neighborId) errors.neighborId = 'Missing neighbour id.';
  if (Object.keys(errors).length > 0) return res.status(400).json({ errors });

  res.status(201).json(insertIssue(values, neighborId));
});

// POST /api/issues/:id/support – toggle "Me too"
router.post('/:id/support', supportLimiter, (req, res) => {
  const neighborId = text(req.body.neighborId);
  if (!neighborId) return res.status(400).json({ message: 'Missing neighbour id.' });

  const issue = toggleSupport(req.params.id, neighborId, languageOf(req));
  if (!issue) return res.status(404).json({ message: 'Issue not found' });
  res.json(issue);
});

// POST /api/issues/:id/comments – add a comment
router.post('/:id/comments', (req, res) => {
  const author = text(req.body.author);
  const body = text(req.body.text);
  if (author.length < 2) return res.status(400).json({ message: 'Please enter your name.' });
  if (body.length < 3) return res.status(400).json({ message: 'The comment is too short.' });

  const issue = insertComment(req.params.id, author, body);
  if (!issue) return res.status(404).json({ message: 'Issue not found' });
  res.status(201).json(issue);
});

// PATCH /api/issues/:id/status – officials only
router.patch('/:id/status', requireOfficial, (req, res) => {
  const status = text(req.body.status);
  if (!STATUSES.includes(status)) return res.status(400).json({ message: 'Invalid status.' });

  const issue = updateIssueStatus(req.params.id, status, languageOf(req));
  if (!issue) return res.status(404).json({ message: 'Issue not found' });
  res.json(issue);
});

export default router;