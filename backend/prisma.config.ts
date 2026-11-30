import { existsSync } from 'node:fs';
import { defineConfig } from 'prisma/config';

// Lit le `.env` local s'il existe (le CLI Prisma en a besoin pour les migrations).
if (existsSync('.env')) {
  process.loadEnvFile('.env');
}

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: { path: 'prisma/migrations' },
  datasource: {
    // Pas obligatoire pour `prisma generate` (utile en CI sans base).
    url: process.env.DATABASE_URL ?? '',
  },
});
