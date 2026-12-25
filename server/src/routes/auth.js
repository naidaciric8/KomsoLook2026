import { Router } from 'express';
import { loginOfficial, logoutOfficial, requireOfficial, tokenFrom } from '../auth.js';
import { loginLimiter } from '../rateLimit.js';

const router = Router();

// POST /api/auth/official – { password } → { token }
router.post('/official', loginLimiter, (req, res) => {
  const token = loginOfficial(req.body.password);
  if (!token) return res.status(401).json({ message: 'Wrong password.' });
  res.json({ token });
});

// GET /api/auth/check – is my token still valid? (after a server restart it is not)
router.get('/check', requireOfficial, (req, res) => {
  res.json({ ok: true });
});

// POST /api/auth/logout
router.post('/logout', (req, res) => {
  logoutOfficial(tokenFrom(req));
  res.json({ ok: true });
});

export default router;
