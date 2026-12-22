/// <reference types="vitest/config" />
import { readFileSync } from 'fs';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig } from 'vite';
import { offlinePlugin } from './scripts/offline-plugin';

const pkg = JSON.parse(readFileSync(path.resolve(__dirname, 'package.json'), 'utf-8'));

export default defineConfig({
  base: '/typtijger/',
  plugins: [react(), tailwindcss(), offlinePlugin()],
  define: {
    __APP_VERSION__: JSON.stringify(pkg.version),
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, '.'),
    },
  },
  build: {
    rollupOptions: {
      output: {
        // Firebase in één apart bestand, zodat het los gecachet wordt.
        // Niet verder opsplitsen: firebase en firestore verwijzen naar elkaar,
        // en twee aparte bestanden gaven een crash bij het opstarten.
        manualChunks(id) {
          if (id.includes('/firebase/') || id.includes('/@firebase/')) return 'firebase';
        },
      },
    },
  },
  test: {
    include: ['tests/**/*.test.ts'],
    environment: 'node',
  },
  server: {
    // Set DISABLE_HMR=true to turn off hot module reload, e.g. to avoid
    // flickering while an external tool is editing files.
    hmr: process.env.DISABLE_HMR !== 'true',
  },
});
