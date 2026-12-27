// Garde une copie de l'app sur le téléphone. Une mise à jour en ligne apparaît à l'ouverture suivante.
const CACHE = 'budget-quotidien';
const FICHIERS = ['./', 'index.html', 'calc.js', 'manifest.webmanifest', 'icone-180.png', 'icone-192.png', 'icone-512.png'];

self.addEventListener('install', (e) => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FICHIERS.map((f) => new Request(f, { cache: 'reload' })))));
});

self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const adresse = e.request.url.split('?')[0]; // une seule copie par fichier, sinon une vieille peut rester
    const copie = await cache.match(adresse);
    const reseau = fetch(adresse, { cache: 'no-cache' }).then(async (rep) => {
      if (rep.ok) await cache.put(adresse, rep.clone());
      return rep;
    });
    if (!copie) return reseau;
    e.waitUntil(reseau.catch(() => {})); // hors ligne : la copie suffit
    return copie;
  })());
});
