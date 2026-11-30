import type { ApiErrorBody } from '@mygetaround/shared';
import { rateLimit } from 'express-rate-limit';

const tooManyRequests: ApiErrorBody = {
  error: { code: 'TOO_MANY_REQUESTS', message: 'Trop de requêtes, réessayez plus tard' },
};

/** Limite globale de l'API, par adresse IP. */
export const globalRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 300,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: tooManyRequests,
});
