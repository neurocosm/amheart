
const scope = self.registration.scope;
const prefix = 'living-artwork:' + scope + ':';
const cacheName = prefix + "41c0288d8df1de53";
const shell = ["index.html","pages-assets/index-BiAGoGL7.js","pages-assets/index-DHeC8tr-.css","manifest.webmanifest","icons/heart-192.png","icons/heart-512.png"].map(file => new URL(file, scope).href);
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
