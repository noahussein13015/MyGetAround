import compression from 'compression';
import cors from 'cors';
import express, { type Express } from 'express';
import helmet from 'helmet';
import { pinoHttp } from 'pino-http';
import { env } from './config/env';
import { logger } from './lib/logger';
import { errorHandler } from './middlewares/error-handler';
import { notFound } from './middlewares/not-found';
import { globalRateLimit } from './middlewares/rate-limit';
import { createApiRouter } from './routes';

/** Dépendances externes injectées : permet de tester l'app sans vraie base de données. */
export interface AppDependencies {
  checkDatabase: () => Promise<boolean>;
}

export function createApp(deps: AppDependencies): Express {
  const app = express();

  // Nécessaire pour récupérer la vraie IP du client derrière un proxy (rate limit, logs).
  app.set('trust proxy', env.TRUST_PROXY);

  // --- Sécurité ---
  app.use(helmet());
  app.use(cors({ origin: env.CORS_ORIGINS, credentials: true }));
  app.use('/api', globalRateLimit);

  // --- Performance et parsing ---
  app.use(compression());
  app.use(express.json({ limit: '100kb' }));

  // --- Logs ---
  app.use(
    pinoHttp({
      logger,
      autoLogging: env.NODE_ENV !== 'test',
      customLogLevel: (_req, res, err) => {
        if (err || res.statusCode >= 500) return 'error';
        if (res.statusCode >= 400) return 'warn';
        return 'info';
      },
      // Logs courts : méthode, URL et statut suffisent (pas d'en-têtes, donc pas de données sensibles).
      serializers: {
        req: (req: { id: unknown; method: string; url: string }) => ({
          id: req.id,
          method: req.method,
          url: req.url,
        }),
        res: (res: { statusCode: number }) => ({ statusCode: res.statusCode }),
      },
    }),
  );

  // --- Routes ---
  app.use('/api', createApiRouter(deps));

  // --- Erreurs (toujours en dernier) ---
  app.use(notFound);
  app.use(errorHandler);

  return app;
}
