// Service worker: de app opent ook zonder internet.
// De build vervangt __CACHE__ en __FILES__ (zie scripts/offline-plugin.ts).
//
// Met internet krijg je altijd de nieuwste versie: de pagina zelf komt eerst van het
// netwerk, en pas als dat niet lukt uit de cache. Firebase regelt zijn eigen opslag.

const CACHE = '__CACHE__';
const FILES = __FILES__;
const PREFIX = 'typtijger-';
/** Bij traag internet niet blijven wachten */
const PAGE_TIMEOUT_MS = 4000;

// ignoreVary: scripts worden met een Origin-header gevraagd, maar zonder bewaard. Met 'Vary: Origin' zou er dan niets passen.
const fromCache = request => caches.match(request, { cacheName: CACHE, ignoreVary: true });

self.addEventListener('install', event => {
  // Alles of niets: een halve versie bewaren kan de app breken.
  // 'reload' slaat de gewone browsercache over, anders komt er misschien een oude pagina in.
  event.waitUntil(
    caches.open(CACHE)
      .then(cache => cache.addAll(FILES.map(file => new Request(file, { cache: 'reload' }))))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', event => {
  // Enkel eigen oude caches wissen: andere apps op hetzelfde adres (github.io) delen deze opslag
  event.waitUntil(
    caches.keys()
      .then(names => Promise.all(names.filter(name => name.startsWith(PREFIX) && name !== CACHE).map(name => caches.delete(name))))
      .then(() => self.clients.claim()),
  );
});

async function page(request) {
  const cached = () => fromCache('./');
  const network = fetch(request);
  const timeout = new Promise(resolve => setTimeout(resolve, PAGE_TIMEOUT_MS)).then(cached);
  try {
    // Geen cache? Dan toch op het netwerk wachten
    return (await Promise.race([network, timeout])) ?? (await network);
  } catch (error) {
    const fallback = await cached();
    if (fallback) return fallback;
    throw error;
  }
}

self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return;
  if (request.mode === 'navigate') {
    event.respondWith(page(request));
    return;
  }
  // Altijd vers: hiermee ziet de app of er een nieuwe versie is
  if (new URL(request.url).pathname.endsWith('/version.json')) return;
  event.respondWith(fromCache(request).then(cached => cached ?? fetch(request)));
});
