// Garde le jeu dans le téléphone pour l'ouvrir sans réseau. Le réseau passe en premier, sauf pour la musique.
const NOM = 'kebab-test-26', MUSIQUE = 'kebab-musique-test-1';
const FICHIERS = ['./', 'manifest.webmanifest', 'icones.webp', 'chargement/d-fond.webp', 'chargement/d-0.webp', 'chargement/d-1.webp', 'chargement/d-2.webp', 'chargement/d-3.webp', 'chargement/a-chef.webp', 'chargement/b-four.webp', 'chargement/b-viande.webp', 'chargement/b-chef.webp', 'chargement/c-fond.webp', 'chargement/c-chef.webp', 'chargement/c-laurent.webp', 'histoire/p1.webp', 'histoire/p2.webp', 'histoire/p3.webp', 'histoire/e1.webp', 'histoire/e2.webp', 'histoire/e3.webp', 'histoire/e4.webp', 'histoire/e5.webp', 'histoire/n0.webp', 'histoire/n1.webp', 'histoire/n2.webp', 'histoire/n3.webp', 'histoire/savigny.webp', 'histoire/rer.webp', 'histoire/bus.webp', 'histoire/mondes.webp', 'histoire/n4.webp', 'histoire/n5.webp', 'histoire/n6.webp', 'histoire/n7.webp', 'histoire/n8.webp', 'icone-180.png', 'icone-192.png', 'icone-512.png', '../three.min.js', '../lilita.woff2', '../rubik500.woff2', '../rubik700.woff2'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(NOM).then(k => k.addAll(FICHIERS.map(u => new Request(u, { cache: 'reload' }))))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(n => n.startsWith('kebab-test-') && n !== NOM).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const reseau = nom => fetch(e.request).then(r => { if (r.status === 200) { const c = r.clone(); caches.open(nom).then(k => k.put(e.request, c)); } return r; });
  if (u.pathname.includes('/musique/')) { e.respondWith(caches.match(e.request).then(r => r || reseau(MUSIQUE))); return; }
  e.respondWith(reseau(NOM).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
