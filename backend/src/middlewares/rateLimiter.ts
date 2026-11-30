import { rateLimit } from 'express-rate-limit';

/** Limite globale de l'API : 300 requêtes par tranche de 15 minutes et par adresse IP. */
export const rateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 300,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: {
    error: { code: 'TOO_MANY_REQUESTS', message: 'Trop de requêtes, réessayez plus tard' },
  },
});
