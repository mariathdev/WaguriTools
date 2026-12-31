import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { fileURLToPath } from 'url';

const dirname = path.dirname(fileURLToPath(import.meta.url));

// Brand assets (currently: Satoshi font files) shared across every app in
// the monorepo live in shared/assets/, not duplicated per-app — see
// shared/assets/fonts/. Referenced from CSS via the @shared-assets alias
// below, e.g. url('@shared-assets/fonts/Satoshi-Regular.otf').
const sharedAssetsDir = path.resolve(dirname, '../../../../shared/assets');

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(dirname, './src'),
      '@shared-assets': sharedAssetsDir
    }
  },
  worker: {
    format: 'es'
  },
  server: {
    port: 5174,
    fs: {
      allow: ['..', sharedAssetsDir]
    }
  }
});
