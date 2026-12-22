import { rateLimit } from 'express-rate-limit'
function limiter(max) {
  return rateLimit({
    windowMs: 60 * 1000,
    limit: max,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: { message: 'Too many requests. Please wait a minute and try again.' },
  });
}

export const supportLimiter = limiter(30);
export const signLimiter = limiter(10);