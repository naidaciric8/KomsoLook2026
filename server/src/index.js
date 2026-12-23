// Entry point of the Komšolook REST API.
// Start with `npm run dev` – the API runs on http://localhost:4000

import './env.js'; // must be the first import – loads server/.env
import cors from 'cors';
import express from 'express';
import { getStats } from './repository.js';
import authRouter from './routes/auth.js';
import issuesRouter from './routes/issues.js';
import petitionsRouter from './routes/petitions.js';
import { seedDatabase, seedIfEmpty } from './seed.js';
import { requireOfficial } from './auth.js';

const PORT = process.env.PORT ?? 4000;
const app = express();

seedIfEmpty();

app.use(cors());
app.use(express.json({ limit: '5mb' })); // photos are sent as base64 
// requests without a body get an empty object, so the routes can answer 400
app.use((req, res, next) => {
  req.body ??= {};
  next();
});

// simple request logger – useful during the demo
app.use((req, res, next) => {
  console.log(`${new Date().toLocaleTimeString()}  ${req.method} ${req.url}`);
  next();
});

app.use('/api/auth', authRouter);
app.use('/api/issues', issuesRouter);
app.use('/api/petitions', petitionsRouter);

app.get('/api/stats', (req, res) => {
  res.json(getStats());
});

// Puts the demo data back
app.post('/api/reset', requireOfficial, (req, res) => {
   seedDatabase();
  res.json({ ok: true });
});

app.use((req, res) => {
  res.status(404).json({ message: `Route ${req.method} ${req.url} not found` });
});
// central error handler – any thrown error ends up here

app.use((error, req, res, _next) => {
  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Invalid JSON.' });
  }
  console.error(error);
  res.status(500).json({ message: 'Something went wrong on the server.' });
});
 
// exported so the tests can stop the server when they finish
export const server = app.listen(PORT, () => {
    console.log(`✔ Komšolook API running on http://localhost:${PORT}`);
});