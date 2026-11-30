import { Router } from 'express';
import type { AppDependencies } from './app';
import { createHealthRouter } from './modules/health/health.routes';

/** Point d'entrée de toutes les routes `/api/*`. Chaque module métier y est monté. */
export function createApiRouter(deps: AppDependencies): Router {
  const router = Router();

  router.use('/health', createHealthRouter(deps.checkDatabase));

  return router;
}
