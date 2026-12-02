import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

const staticAssets = ['manifest.webmanifest', 'icons/heart-192.png', 'icons/heart-512.png'];

export default defineConfig({
  root: 'web',
  publicDir: '../public',
  resolve: {
    alias: { '/src': fileURLToPath(new URL('./src', import.meta.url)) }
  },
  base: process.env.APP_BASE || '/',
  build: { outDir: '../dist', emptyOutDir: true },
  plugins: [{
    name: 'living-artwork-offline',
    apply: 'build',
    generateBundle(_, bundle) {
      const version = createHash('sha256');
      for (const item of Object.values(bundle)) {
        version.update(item.type === 'asset' ? item.source : item.code);
      }
      for (const file of staticAssets) version.update(readFileSync('public/' + file));
      const cacheVersion = JSON.stringify(version.digest('hex').slice(0, 16));
      const shell = JSON.stringify(['index.html', ...Object.keys(bundle).filter(file => file !== 'index.html'), ...staticAssets]);
      this.emitFile({
        type: 'asset',
        fileName: 'sw.js',
        source: `
const scope = self.registration.scope;
const prefix = 'living-artwork:' + scope + ':';
const cacheName = prefix + ${cacheVersion};
const shell = ${shell}.map(file => new URL(file, scope).href);
const index = new URL('index.html', scope).href;
self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache =>
    cache.addAll(shell.map(url => new Request(url, { cache: 'reload' })))
  ));
});
self.addEventListener('message', event => {
  if (event.data === 'activate') event.waitUntil(self.skipWaiting());
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith(prefix) && key !== cacheName)
      .map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  const navigation = event.request.mode === 'navigate' && (url.href.split('?')[0] === scope || url.href.split('?')[0] === index);
  if (!navigation && !shell.includes(url.href)) return;
  event.respondWith(caches.open(cacheName).then(async cache => {
    return (await cache.match(navigation ? index : url.href)) || fetch(event.request);
  }));
});
`
      });
    }
  }]
});
