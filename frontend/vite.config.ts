import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    // En dev, le front appelle `/api` sur sa propre origine : pas de souci de CORS ni de cookies.
    proxy: { '/api': 'http://localhost:3000' },
  },
});
