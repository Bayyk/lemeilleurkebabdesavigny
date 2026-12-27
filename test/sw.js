// Garde le jeu dans le téléphone pour l'ouvrir sans réseau. Le réseau passe en premier, sauf pour la musique.
const NOM = 'kebab-test-18', MUSIQUE = 'kebab-musique-test-1';
const FICHIERS = ['./', 'manifest.webmanifest', 'icones.webp', 'accueil-ville.webp', 'accueil-laurent.webp', 'accueil-potes.webp', 'icone-180.png', 'icone-192.png', 'icone-512.png', '../three.min.js', '../lilita.woff2', '../rubik500.woff2', '../rubik700.woff2'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(NOM).then(k => k.addAll(FICHIERS.map(u => new Request(u, { cache: 'reload' }))))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(n => n.startsWith('kebab-test-') && n !== NOM).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const reseau = nom => fetch(e.request).then(r => { if (r.status === 200) { const c = r.clone(); caches.open(nom).then(k => k.put(e.request, c)); } return r; });
  if (u.pathname.includes('/musique/')) { e.respondWith(caches.match(e.request).then(r => r || reseau(MUSIQUE))); return; }
  e.respondWith(reseau(NOM).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
