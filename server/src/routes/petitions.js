import { Router } from 'express';
import { signLimiter } from '../rateLimit.js';
import {
  findAllPetitions,
  findIssueById,
  findPetitionById,
  insertPetition,
  signPetition,
} from '../repository.js';
import { text, validatePetition } from '../validation.js';

const router = Router();

// GET /api/petitions
router.get('/', (req, res) => {
  res.json(findAllPetitions());
});

// GET /api/petitions/:id
router.get('/:id', (req, res) => {
  const petition = findPetitionById(req.params.id);
  if (!petition) return res.status(404).json({ message: 'Petition not found' });
  res.json(petition);
});

// POST /api/petitions – start a petition
router.post('/', (req, res) => {
  const neighborId = text(req.body.neighborId);
  const { values, errors } = validatePetition(req.body);
  if (!neighborId) errors.neighborId = 'Missing neighbour id.';
  if (values.issueId && !findIssueById(values.issueId)) errors.issueId = 'Linked issue does not exist.';
  if (Object.keys(errors).length > 0) return res.status(400).json({ errors });

  res.status(201).json(insertPetition(values, neighborId));
});

// POST /api/petitions/:id/sign
router.post('/:id/sign', signLimiter, (req, res) => {
  const name = text(req.body.name);
  const neighborId = text(req.body.neighborId);
  if (name.length < 2) return res.status(400).json({ message: 'Please enter your full name.' });
  if (!neighborId) return res.status(400).json({ message: 'Missing neighbour id.' });

  const petition = signPetition(req.params.id, name, neighborId);
  if (!petition) return res.status(404).json({ message: 'Petition not found' });
  res.json(petition);
});

export default router;