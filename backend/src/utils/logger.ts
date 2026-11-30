import pino from 'pino';
import { pinoHttp } from 'pino-http';
import { env } from '../config/env';

/** Logger de l'application (lisible en développement, JSON en production). */
export const logger = pino({
  level: env.LOG_LEVEL,
  // Jamais de secrets dans les logs.
  redact: ['req.headers.authorization', 'req.headers.cookie', 'res.headers["set-cookie"]'],
  ...(env.NODE_ENV === 'development' && {
    transport: { target: 'pino-pretty', options: { colorize: true } },
  }),
});

/** Middleware qui logge chaque requête HTTP : méthode, URL et statut (pas d'en-têtes, donc pas de données sensibles). */
export const httpLogger = pinoHttp({
  logger,
  autoLogging: env.NODE_ENV !== 'test',
  customLogLevel: (_req, res, err) => {
    if (err || res.statusCode >= 500) return 'error';
    if (res.statusCode >= 400) return 'warn';
    return 'info';
  },
  serializers: {
    req: (req: { id: unknown; method: string; url: string }) => ({
      id: req.id,
      method: req.method,
      url: req.url,
    }),
    res: (res: { statusCode: number }) => ({ statusCode: res.statusCode }),
  },
});
