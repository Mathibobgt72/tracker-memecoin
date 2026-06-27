import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api/dexscreener': {
        target: 'https://api.dexscreener.com',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/dexscreener/, ''),
      },
      '/api/cryptopanic': {
        target: 'https://cryptopanic.com',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/cryptopanic/, ''),
      },
      '/api/rugcheck': {
        target: 'https://api.rugcheck.xyz',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/rugcheck/, ''),
      },
    },
  },
});
