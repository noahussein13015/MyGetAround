import type { Request, Response } from 'express';
import { isDatabaseUp } from '../config/database';

/**
 * GET /api/health — état de l'API et de la base de données.
 * Utilisé par l'hébergeur pour savoir si le serveur fonctionne.
 */
export async function getHealth(_req: Request, res: Response): Promise<void> {
  const databaseUp = await isDatabaseUp();

  res.status(databaseUp ? 200 : 503).json({
    status: databaseUp ? 'ok' : 'degraded',
    database: databaseUp ? 'up' : 'down',
    uptimeSeconds: Math.round(process.uptime()),
  });
}
