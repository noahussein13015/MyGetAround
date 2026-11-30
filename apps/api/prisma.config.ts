import { defineConfig } from 'prisma/config';
import { loadDotEnv } from './src/config/load-dotenv';

loadDotEnv();

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: { path: 'prisma/migrations' },
  datasource: {
    // Pas obligatoire pour `prisma generate` (utile en CI sans base).
    url: process.env.DATABASE_URL ?? '',
  },
});
