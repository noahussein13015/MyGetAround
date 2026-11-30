import { existsSync } from 'node:fs';
import { z } from 'zod';

// En développement, on lit le fichier `.env`. En production, l'hébergeur fournit les variables.
if (process.env.NODE_ENV !== 'production' && existsSync('.env')) {
  process.loadEnvFile('.env');
}

/** Toutes les variables d'environnement sont validées au démarrage : l'API refuse de démarrer si une valeur est invalide. */
const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(3000),
  LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent']).default('info'),
  DATABASE_URL: z.url({ protocol: /^postgres(ql)?$/ }),
  CORS_ORIGINS: z
    .string()
    .min(1)
    .transform((value) => value.split(',').map((origin) => origin.trim()))
    .pipe(z.array(z.url())),
  TRUST_PROXY: z.coerce.number().int().min(0).default(0),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  // Le logger dépend de `env` : impossible de l'utiliser ici.
  // eslint-disable-next-line no-console
  console.error("Variables d'environnement invalides :", z.prettifyError(parsed.error));
  process.exit(1);
}

export const env = parsed.data;
