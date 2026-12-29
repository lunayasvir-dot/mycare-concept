import { existsSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

const brandDir = fileURLToPath(new URL('./public/brand', import.meta.url));

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  // Lets the Logo component know which files exist, without requesting missing ones.
  define: { __BRAND_FILES__: JSON.stringify(existsSync(brandDir) ? readdirSync(brandDir) : []) },
  // One script file, so that nothing has to be fetched later when the internet is gone.
  build: {
    // Fonts travel inside the stylesheet, so they cannot be missing when the internet drops.
    assetsInlineLimit: 32 * 1024, chunkSizeWarningLimit: 900, rolldownOptions: { output: { codeSplitting: false } } },
  test: { include: ['src/**/*.test.ts'] },
});
