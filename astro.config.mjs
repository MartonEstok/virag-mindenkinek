import { defineConfig } from 'astro/config';

// Static output. Pages are emitted as flat files (bolt.html, bolt/<slug>.html) and
// scripts/postbuild.mjs rewrites root-absolute URLs to relative ones, so the build
// works from any folder or preview path.
export default defineConfig({
  output: 'static',
  trailingSlash: 'ignore',
  build: { format: 'file', assets: 'assets', inlineStylesheets: 'auto' },
  compressHTML: true,
  devToolbar: { enabled: false },
  vite: { build: { assetsInlineLimit: 0 } },
});
