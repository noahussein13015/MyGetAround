import { defineConfig } from 'tsup';

export default defineConfig({
  entry: ['src/server.ts'],
  format: ['esm'],
  target: 'node24',
  platform: 'node',
  clean: true,
  sourcemap: true,
  // Le package partagé est en TypeScript source : on l'inclut dans le bundle.
  noExternal: ['@mygetaround/shared'],
});
