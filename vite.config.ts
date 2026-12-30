import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

const brandDir = fileURLToPath(new URL('./public/brand', import.meta.url));

const brand = Object.fromEntries((existsSync(brandDir) ? readdirSync(brandDir) : []).filter((f) => /\.(svg|png)$/.test(f))
  .map((f) => [f, `data:image/${f.endsWith('svg') ? 'svg+xml' : 'png'};base64,${readFileSync(join(brandDir, f)).toString('base64')}`]));

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  // Logos travel inside the script: they show offline, and a missing file is never requested.
  define: { __BRAND_FILES__: JSON.stringify(brand) },
  // One script file, so that nothing has to be fetched later when the internet is gone.
  build: {
    // Fonts travel inside the stylesheet, so they cannot be missing when the internet drops.
    assetsInlineLimit: 64 * 1024, chunkSizeWarningLimit: 900, rolldownOptions: { output: { codeSplitting: false } } },
  test: { include: ['src/**/*.test.ts'] },
});
