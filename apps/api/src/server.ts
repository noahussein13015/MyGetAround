import { createApp } from './app';
import { env } from './config/env';
import { logger } from './lib/logger';
import { isDatabaseUp, prisma } from './lib/prisma';

const app = createApp({ checkDatabase: isDatabaseUp });

const server = app.listen(env.PORT, () => {
  logger.info(`API démarrée sur http://localhost:${env.PORT}`);
});

/** Arrêt propre : on termine les requêtes en cours puis on ferme la base. */
function shutdown(signal: string): void {
  logger.info(`${signal} reçu, arrêt de l'API...`);
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
  // Sécurité : arrêt forcé si des connexions restent bloquées.
  setTimeout(() => process.exit(1), 10_000).unref();
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
