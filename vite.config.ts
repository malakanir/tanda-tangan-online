import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Deployed as a GitHub Pages project site at https://<owner>.github.io/olsign/.
// For a user site (or a custom domain) change this to '/' or the domain root.
export default defineConfig({
  base: '/olsign/',
  plugins: [react()],
  server: {
    host: '127.0.0.1',
    port: 5173,
  },
  preview: {
    host: '127.0.0.1',
    port: 4173,
  },
});
