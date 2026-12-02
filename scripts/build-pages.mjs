import { cpSync, mkdirSync, readdirSync, rmSync } from 'node:fs';
import { build } from 'vite';

// GitHub Pages serves main directly. Keep generated files apart from the Vite source.
await build({
  base: '/amheart/',
  build: { assetsDir: 'pages-assets' }
});

mkdirSync('pages-assets', { recursive: true });
for (const entry of readdirSync('pages-assets')) {
  rmSync(`pages-assets/${entry}`);
}
cpSync('dist/pages-assets', 'pages-assets', { recursive: true });
cpSync('dist/icons', 'icons', { recursive: true });
for (const file of ['index.html', 'about.html', 'manifest.webmanifest', 'sw.js']) {
  cpSync(`dist/${file}`, file);
}
