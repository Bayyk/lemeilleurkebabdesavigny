// Copie le jeu dans www/. Sans rien : la version officielle. Avec TEST=1 : la version de test.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const ici = path.dirname(fileURLToPath(import.meta.url)), depot = process.env.JEU || path.join(ici, '..'), test = process.env.TEST === '1', www = path.join(ici, 'www');
fs.rmSync(www, { recursive: true, force: true }); fs.mkdirSync(www);
const src = test ? path.join(depot, 'test') : depot;
for (const d of ['ban', 'chargement', 'histoire', 'musique', 'sons']) fs.cpSync(path.join(src, d), path.join(www, d), { recursive: true });
for (const f of fs.readdirSync(src)) if (/\.(webp|png)$/.test(f) || f === 'confidentialite.html') fs.copyFileSync(path.join(src, f), path.join(www, f));
for (const f of ['lilita.woff2', 'rubik500.woff2', 'rubik700.woff2', 'three.min.js']) fs.copyFileSync(path.join(depot, f), path.join(www, f));
// dans l'appli, tout est à la racine, et ni le manifeste web ni le cache du navigateur ne servent
let h = fs.readFileSync(path.join(src, 'index.html'), 'utf8').replaceAll('../lilita.woff2', 'lilita.woff2').replaceAll('../rubik', 'rubik').replaceAll('../three.min.js', 'three.min.js').replace(/<link rel="manifest"[^>]*>/, '');
fs.writeFileSync(path.join(www, 'index.html'), h);
const manque = [...new Set([...h.matchAll(/(?:src=|url\()["']?((?:histoire|chargement|ban|sons|musique)\/[\w-]+\.\w+)/g)].map(m => m[1]))].filter(f => !fs.existsSync(path.join(www, f)));
if (manque.length) { console.error('Fichiers manquants :', manque); process.exit(1); }
console.log(`Jeu copié (${test ? 'test' : 'officiel'}, version ${(h.match(/VERSION='(\d+)'/) || [])[1]}).`);
