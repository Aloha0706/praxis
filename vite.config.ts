import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';

const base = process.env.VITE_BASE_PATH || '/';

export default defineConfig({
  base,
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'pwa-192.png', 'pwa-512.png'],
      manifest: {
        name: 'Praxis — Compagnon clinique',
        short_name: 'Praxis',
        description:
          'Compagnon de raisonnement clinique 100 % hors-ligne : points d’appel, bio combinatoire, scores et ECG.',
        theme_color: '#090d16',
        background_color: '#090d16',
        display: 'standalone',
        orientation: 'portrait',
        lang: 'fr',
        start_url: base,
        scope: base,
        icons: [
          {
            src: 'pwa-192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any maskable',
          },
          {
            src: 'pwa-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any maskable',
          },
          {
            src: 'favicon.svg',
            sizes: 'any',
            type: 'image/svg+xml',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,ico,woff2}'],
        cleanupOutdatedCaches: true,
        navigateFallback: 'index.html',
      },
    }),
  ],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (id.includes('react') || id.includes('lucide-react')) {
              return 'vendor-react';
            }
            return 'vendor';
          }
          if (id.includes('semiologieSheets')) {
            return 'content-semiologie';
          }
          if (id.includes('content/bio/bioContent')) {
            return 'content-bio';
          }
          if (id.includes('content/calculators/')) {
            return 'content-calculators';
          }
          if (
            id.includes('content/sheets/ibccSheetsPart6') ||
            id.includes('content/sheets/ibccSheetsPart7') ||
            id.includes('content/sheets/ibccSheetsPart8') ||
            id.includes('content/sheets/ibccSheetsPart9') ||
            id.includes('content/sheets/ibccSheetsPart10') ||
            id.includes('content/sheets/ibccSheetsPart11')
          ) {
            return 'content-ibcc-2';
          }
          if (id.includes('content/sheets/ibccSheets')) {
            return 'content-ibcc';
          }
          return undefined;
        },
      },
    },
  },
  server: {
    host: true,
    port: 5173,
    watch: {
      ignored: ['**/clinique/**', '**/android/**'],
    },
  },
});
