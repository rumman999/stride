import { fileURLToPath } from 'node:url';
import { paraglideVitePlugin } from '@inlang/paraglide-js';
import { enhancedImages } from '@sveltejs/enhanced-img';
import { sveltekit } from '@sveltejs/kit/vite';
import tailwindcss from '@tailwindcss/vite';
import { playwright } from '@vitest/browser-playwright';
import devtoolsJson from 'vite-plugin-devtools-json';
import { defineConfig } from 'vitest/config';

// Frontend-only demo build (DEMO_STATIC=1): the `convex-svelte` client is replaced by an
// in-memory stand-in in src/lib/demo, so no backend or database is needed. The generated
// API import is redirected in svelte.config.js.
const isStaticDemo = process.env.DEMO_STATIC === '1';

const demoFile = (p: string) => fileURLToPath(new URL(p, import.meta.url));

export default defineConfig({
  define: {
    __DEMO__: JSON.stringify(isStaticDemo),
  },
  resolve: {
    alias: isStaticDemo
      ? [
          { find: /^convex-svelte$/, replacement: demoFile('./src/lib/demo/convex-shim.svelte.ts') },
          // The real Convex function modules import their wrappers from ./_generated/server.
          { find: /^\.\/_generated\/server$/, replacement: demoFile('./src/lib/demo/server-shim.ts') },
        ]
      : [],
  },
  plugins: [
    enhancedImages(),
    tailwindcss(),
    sveltekit(),
    devtoolsJson(),
    paraglideVitePlugin({ project: './project.inlang', outdir: './src/lib/paraglide' }),
  ],
  optimizeDeps: {
    entries: ['src/routes/**/*.svelte', 'src/lib/**/*.svelte', 'src/routes/**/*.ts', 'src/lib/**/*.ts'],
    include: [
      'phosphor-svelte',
      '@lucide/svelte',
      'convex-svelte',
      'layerchart',
      'katex',
      'gsap',
      'peerjs',
      'simple-peer',
      'codemirror',
    ],
  },
  test: {
    expect: { requireAssertions: true },
    projects: [
      {
        extends: './vite.config.ts',
        test: {
          name: 'client',
          browser: {
            enabled: true,
            provider: playwright(),
            instances: [{ browser: 'chromium', headless: true }],
          },
          include: ['src/**/*.svelte.{test,spec}.{js,ts}'],
          exclude: ['src/lib/server/**'],
        },
      },

      {
        extends: './vite.config.ts',
        test: {
          name: 'server',
          environment: 'node',
          include: ['src/**/*.{test,spec}.{js,ts}'],
          exclude: ['src/**/*.svelte.{test,spec}.{js,ts}'],
        },
      },
    ],
  },
});
