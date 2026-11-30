import type { RequestHandler } from 'express';
import { HttpError } from '../utils/httpError';

/** Appelé quand aucune route ne correspond à la requête. */
export const notFound: RequestHandler = (req) => {
  throw new HttpError('NOT_FOUND', `Route introuvable : ${req.method} ${req.path}`);
};
