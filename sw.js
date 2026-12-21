// Lets the app open with no internet. Online, it always checks for the newest files.
const CACHE = 'hangboard-2';
const FILES = ['./', 'index.html', 'app.js', 'program.js', 'store.js', 'art.js', 'puppy.js', 'intro.js', 'walk.js', 'manifest.json', 'icon-180.png', 'icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('hangboard-') && x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE), saved = await c.match(e.request, { ignoreSearch: true });
    const fresh = fetch(e.request.url, { cache: 'no-cache' }).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; });
    if (!saved) return fresh;
    fresh.catch(() => {});
    return Promise.race([fresh.then(r => r.ok ? r : saved).catch(() => saved), new Promise(ok => setTimeout(() => ok(saved), 2500))]);
  })());
});
