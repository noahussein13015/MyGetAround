import { existsSync } from 'node:fs';

/**
 * Charge le fichier `.env` local s'il existe (développement).
 * En production, les variables sont fournies par l'hébergeur : aucun fichier n'est lu.
 */
export function loadDotEnv(path = '.env'): void {
  if (process.env.NODE_ENV !== 'production' && existsSync(path)) {
    process.loadEnvFile(path);
  }
}
