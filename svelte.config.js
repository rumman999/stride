import { relative, sep } from 'node:path';
import adapterStatic from '@sveltejs/adapter-static';
import { mdsvex } from 'mdsvex';
import adapterBun from 'svelte-adapter-bun';

// Static demo build (GitHub Pages): set DEMO_STATIC=1 and optionally BASE_PATH=/repo-name.
// Otherwise the normal Bun server adapter is used (Docker deployment).
const isStaticDemo = process.env.DEMO_STATIC === '1';
const basePath = isStaticDemo ? (process.env.BASE_PATH ?? '') : '';

/** @type {import('@sveltejs/kit').Config} */
const config = {
  compilerOptions: {
    // defaults to rune mode for the project, except for `node_modules`. Can be removed in svelte 6.
    runes: ({ filename }) => {
      const relativePath = relative(import.meta.dirname, filename);
      const pathSegments = relativePath.toLowerCase().split(sep);
      const isExternalLibrary = pathSegments.includes('node_modules');

      return isExternalLibrary ? undefined : true;
    },
  },
  kit: {
    // adapter-auto only supports some environments, see https://svelte.dev/docs/kit/adapter-auto for a list.
    // If your environment is not supported, or you settled on a specific environment, switch out the adapter.
    // See https://svelte.dev/docs/kit/adapters for more information about adapters.
    adapter: isStaticDemo ? adapterStatic({ fallback: '404.html' }) : adapterBun(),
    paths: {
      base: basePath,
    },
    alias: {
      // The demo build points $convex at an in-memory stand-in (src/lib/demo) instead of the backend.
      $convex: isStaticDemo ? './src/lib/demo/convex' : './src/convex',
    },
  },
  preprocess: [mdsvex({ extensions: ['.svx', '.md'] })],
  extensions: ['.svelte', '.svx', '.md'],
};

export default config;
