import { defineConfig } from 'tsup';

/** Build de production : tout le code de l'API dans `dist/server.js`. */
export default defineConfig({
  entry: ['src/server.ts'],
  format: ['esm'],
  target: 'node24',
  platform: 'node',
  clean: true,
  sourcemap: true,
});
