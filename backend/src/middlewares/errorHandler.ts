import type { ErrorRequestHandler } from 'express';
import { ZodError, z } from 'zod';
import { HttpError } from '../utils/httpError';
import { logger } from '../utils/logger';

/** Erreurs levées par `express.json()` (JSON invalide, corps trop gros...). */
function isBodyParserError(err: unknown): err is { status: number; type: string } {
  return typeof err === 'object' && err !== null && 'type' in err && 'status' in err;
}

function toHttpError(err: unknown): HttpError {
  if (err instanceof HttpError) return err;
  if (err instanceof ZodError) {
    return new HttpError('VALIDATION_ERROR', 'Données invalides', z.flattenError(err));
  }
  if (isBodyParserError(err) && err.status < 500) {
    return new HttpError('BAD_REQUEST', 'Corps de requête invalide');
  }
  return new HttpError('INTERNAL_ERROR', 'Une erreur interne est survenue');
}

/**
 * Dernier middleware : transforme toute erreur en réponse JSON
 * au format `{ error: { code, message, details? } }`.
 */
export const errorHandler: ErrorRequestHandler = (err, req, res, _next) => {
  const httpError = toHttpError(err);

  // Les erreurs 500 sont loggées en détail mais jamais exposées au client.
  if (httpError.status >= 500) {
    logger.error({ err, method: req.method, path: req.path }, 'Erreur non gérée');
  }

  res.status(httpError.status).json({
    error: {
      code: httpError.code,
      message: httpError.message,
      ...(httpError.details !== undefined && { details: httpError.details }),
    },
  });
};
