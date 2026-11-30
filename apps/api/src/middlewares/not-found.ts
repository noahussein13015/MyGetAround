import type { RequestHandler } from 'express';
import { HttpError } from '../lib/http-error';

export const notFound: RequestHandler = (req) => {
  throw new HttpError('NOT_FOUND', `Route introuvable : ${req.method} ${req.path}`);
};
