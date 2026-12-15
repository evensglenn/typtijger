/// <reference types="vitest/config" />
import { readFileSync } from 'fs';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig } from 'vite';

const pkg = JSON.parse(readFileSync(path.resolve(__dirname, 'package.json'), 'utf-8'));

export default defineConfig({
  base: '/typtijger/',
  plugins: [react(), tailwindcss()],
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
        // Firebase apart, zodat de app-code klein blijft en los gecachet wordt
        manualChunks(id) {
          if (id.includes('/@firebase/firestore') || id.includes('/@firebase/webchannel-wrapper')) return 'firestore';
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
