import compression from 'compression';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { env } from './config/env';
import { errorHandler } from './middlewares/errorHandler';
import { notFound } from './middlewares/notFound';
import { rateLimiter } from './middlewares/rateLimiter';
import routes from './routes';
import { httpLogger } from './utils/logger';

/** L'application Express : middlewares dans l'ordre, puis routes, puis gestion des erreurs. */
const app = express();

// Nécessaire pour récupérer la vraie IP du client derrière un proxy (rate limit, logs).
app.set('trust proxy', env.TRUST_PROXY);

// Sécurité
app.use(helmet());
app.use(cors({ origin: env.CORS_ORIGINS, credentials: true }));
app.use('/api', rateLimiter);

// Performance et lecture du corps des requêtes
app.use(compression());
app.use(express.json({ limit: '100kb' }));

// Logs
app.use(httpLogger);

// Routes
app.use('/api', routes);

// Erreurs (toujours en dernier)
app.use(notFound);
app.use(errorHandler);

export default app;
