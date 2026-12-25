/* global process */
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

/*
 * BASE_PATH lets the site be built for a sub-path (default '/'). Everything
 * that references a file in /public resolves through import.meta.env.BASE_URL,
 * so a sub-path build loads its own assets.
 */
const base = process.env.BASE_PATH || '/'

/*
 * virtual:i18n-dicts - lazy loaders for the ENABLED languages only
 * (VITE_LANGS). A language that is not enabled is not in the build at all,
 * so unreviewed translations are never published.
 */
const LANGS = (process.env.VITE_LANGS || 'en').split(',').map(s => s.trim()).filter(l => l && l !== 'en')
function i18nDicts() {
  const id = 'virtual:i18n-dicts'
  return {
    name: 'i18n-dicts',
    resolveId: (s) => (s === id ? '\0' + id : null),
    load: (s) => s === '\0' + id
      ? 'export default {' + LANGS.map(l => `${JSON.stringify(l)}: () => import(${JSON.stringify('/src/i18n/dict/' + l + '.json')})`).join(',') + '};'
      : null,
  }
}

export default defineConfig({
  base,
  plugins: [react(), i18nDicts()],
  // Footer copyright year, fixed at build time so the prerendered HTML and
  // the hydrated page always agree.
  define: { __BUILD_YEAR__: JSON.stringify(String(new Date().getUTCFullYear())) },
  build: {
    // The prerender reads the manifest to give each static page the CSS and
    // JS chunks of its own route, so it paints styled before any JS runs.
    manifest: true,
    outDir: process.env.OUT_DIR || 'dist',
    sourcemap: false,
    rollupOptions: {
      output: {
        // Function form required by rolldown
        manualChunks(id) {
          if (id.includes('node_modules/react-dom') || id.includes('node_modules/react/')) {
            return 'vendor-react';
          }
          if (id.includes('node_modules/react-router')) {
            return 'vendor-router';
          }
        }
      }
    }
  }
})
