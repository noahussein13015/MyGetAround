import type { HealthResponse } from '@mygetaround/shared';
import { Router } from 'express';

/**
 * GET /api/health — état de l'API et de la base.
 * Utilisé par l'hébergeur pour savoir si l'instance est opérationnelle.
 */
export function createHealthRouter(checkDatabase: () => Promise<boolean>): Router {
  const router = Router();

  router.get('/', async (_req, res) => {
    const databaseUp = await checkDatabase();
    const body: HealthResponse = {
      status: databaseUp ? 'ok' : 'degraded',
      database: databaseUp ? 'up' : 'down',
      uptimeSeconds: Math.round(process.uptime()),
    };
    res.status(databaseUp ? 200 : 503).json(body);
  });

  return router;
}
