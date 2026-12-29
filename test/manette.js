/* ================= MANETTE =================
   À charger juste après le script du jeu :  <script src="manette.js"></script>
   Le fichier ne modifie rien au jeu : il remplit inp et appelle frapper(), lancer(), pause().
   En jeu : stick gauche ou croix pour bouger, bouton du bas pour sauter, gauche ou droite pour taper,
            haut (ou R1, R2) pour lancer, Start pour la pause.
   Menus  : stick ou croix pour choisir, bas pour valider, droite pour revenir, L1 et R1 pour changer d'onglet. */
(() => {
  const M = { id:-1, was:[], actif:false, bouge:false, saut:false, dir:'', rep:0, c:null, rep0:null, cur:null, pos:null, st:'', t:0, son:0 };
  const css = document.createElement('style');
  css.textContent = `.mf{outline:4px solid #ff5a3c!important;outline-offset:3px!important}
.manette #stick{opacity:0}
.mk{display:none;position:absolute;left:-6px;top:-6px;z-index:2;min-width:26px;height:26px;padding:0 5px;border-radius:13px;background:#14213d;color:#fff;border:2px solid #fff;font:700 15px/22px Rubik,sans-serif;text-align:center;-webkit-text-stroke:0;pointer-events:none}
.manette .mk{display:block}`;
  document.head.append(css);

  /* Le nom des boutons dépend de la manette */
  const noms = id => /sony|playstation|dualsense|dualshock|054c/i.test(id) ? ['✕','○','□','△'] : /nintendo|switch|joy-?con|057e/i.test(id) ? ['B','A','Y','X'] : ['A','B','X','Y'];
  const etiq = {};
  for (const id of ['jump','taper','lancer']) { const e = document.createElement('span'); e.className = 'mk'; e.setAttribute('aria-hidden','true'); etiq[id] = e; $(id).prepend(e); }
  const tutoDoigt = TUTO.map(t => t[0]);
  let L = noms('');
  function allume(v) {
    if (M.actif === v) return; M.actif = v; document.body.classList.toggle('manette', v);
    const T2 = [`Stick gauche pour courir`, `${L[0]} pour sauter`, `${L[2]} pour taper Laurent`]; TUTO.forEach((t,i) => t[0] = v && T2[i] || tutoDoigt[i]);
    if (!v) { vise(null); lache(); }
  }
  function lache() { if (M.bouge) { M.bouge = false; inp.x = inp.y = 0; } if (M.saut) { M.saut = false; inp.held = false; $('jump').className = $('jump').className.replace(/\bon\b/,''); } }
  for (const e of ['touchstart','mousedown','keydown']) addEventListener(e, ev => { if (ev.isTrusted) allume(false); }, { capture:true, passive:true });

  /* Repos du stick : mesuré quand il ne bouge pas, hors partie, pour les manettes qui dérivent */
  function centrer(g, dt) {
    const v = [g.axes[0]||0, g.axes[1]||0], r = M.rep0;
    if (!r || Math.hypot(v[0]-r.v[0], v[1]-r.v[1]) > .04) { M.rep0 = { v, t:0 }; return; }
    if ((r.t += dt) > .5 && Math.hypot(...v) < .6) M.c = r.v;
  }
  function lire(g) {
    const c = M.c || [0,0], f = i => { const d = (g.axes[i]||0) - c[i]; return clamp(d / (1 - Math.sign(d)*c[i]), -1, 1); };
    let x = f(0), y = f(1); const l = Math.hypot(x,y), m = l < .22 ? 0 : Math.min(1, (l-.22)/.68); x = l ? x/l*m : 0; y = l ? y/l*m : 0;
    if (g.mapping === 'standard') { const b = i => g.buttons[i]?.pressed ? 1 : 0, cx = b(15)-b(14), cy = b(13)-b(12); if (cx||cy) { const n = Math.hypot(cx,cy); x = cx/n; y = cy/n; } }
    return [x,y];
  }

  /* ----- Menus ----- */
  const vu = e => { const r = e.getBoundingClientRect(); return r.width > 4 && r.height > 4 && getComputedStyle(e).visibility !== 'hidden' && r; };
  function cibles() {
    const racine = !$('modale').hidden ? $('modale') : document.body, l = [];
    for (const e of racine.querySelectorAll('*')) {
      if (!(e.onclick || /^(BUTTON|INPUT|SELECT)$/.test(e.tagName) || e.tagName === 'A' && e.href) || e.disabled || e.closest('#ctrl,#hud')) continue;
      const r = vu(e); if (!r) continue;
      const x = r.left + r.width/2, y = r.top + r.height/2;
      if (x > 0 && y > 0 && x < innerWidth && y < innerHeight) { // caché derrière un autre écran : on l'écarte. Derrière une barre fixe : la page défilera
        const h = document.elementFromPoint(x,y); if (h && h !== e && !e.contains(h) && !h.contains(e) && !(h.closest('#nav,#entete,header') && !e.closest('#nav,#entete,header'))) continue;
        if (h && h !== e && h.contains(e) && getComputedStyle(e).pointerEvents === 'none') continue;
      } else if (!e.closest('.corps,.panel,.page,#bande,#modale')) continue;
      l.push({ e, x, y, w:r.width, h:r.height, plein:r.width*r.height > innerWidth*innerHeight*.6 });
    }
    return l;
  }
  function vise(o) {
    if (M.cur && M.cur !== o?.e) M.cur.classList.remove('mf');
    M.cur = o ? o.e : null; M.pos = o ? [o.x,o.y] : null;
    if (o && !o.plein && M.actif) o.e.classList.add('mf');
  }
  const cle = () => G.st + ($('modale').hidden ? '' : '+m');
  /* Garde une cible valable : la même, sinon la plus proche si la page s'est redessinée, sinon le bouton principal */
  function suivre() {
    const l = cibles(), k = cle() + (l.some(o => o.plein) ? '+p' : ''); let o = l.find(o => o.e === M.cur);
    if (!o || k !== M.st || o.plein) { const go = o => o.e.matches('.go') && !o.e.closest('#nav,#entete'), pl = l.find(o => o.plein), pr = pl && l.find(o => go(o) && pl.e.contains(o.e)) || pl || l.find(go) || l.find(o => o.e.matches('[aria-current]')) || l.find(o => !o.e.closest('#nav,#entete,header,#rTop')) || l[0];
      o = !pl && k === M.st && M.pos && l.length ? l.reduce((a,b) => Math.hypot(a.x-M.pos[0],a.y-M.pos[1]) <= Math.hypot(b.x-M.pos[0],b.y-M.pos[1]) ? a : b) : pr; }
    M.st = k; vise(o || null); return l;
  }
  function aller2(d) {
    const l = suivre(), a = l.find(o => o.e === M.cur); if (!a) return;
    if (a.e.type === 'range' && (d === 'g' || d === 'd')) { a.e.value = +a.e.value + (d === 'd' ? 1 : -1) * (+a.e.step || 1) * 2; a.e.dispatchEvent(new Event('input',{bubbles:true})); a.e.dispatchEvent(new Event('change',{bubbles:true})); return; }
    let best = null, s = 1e9;
    for (const o of l) { if (o === a || o.plein) continue;
      /* écart entre les bords, pour qu'un grand bouton ne soit pas sauté */
      const dx = o.x-a.x, dy = o.y-a.y, ex = Math.max(0, Math.abs(dx)-(a.w+o.w)/2), ey = Math.max(0, Math.abs(dy)-(a.h+o.h)/2), v = d === 'h' || d === 'b', av = v ? (d === 'b' ? dy : -dy) : (d === 'd' ? dx : -dx);
      if (av < 6 || (v ? ey === 0 && Math.abs(dy) < (a.h+o.h)/4 : ey > 0)) continue;
      const n = v ? ey + ex*2 + Math.abs(dx)*.15 : ex + Math.abs(dy)*1.5; if (n < s) { s = n; best = o; } }
    if (!best) return;
    best.e.scrollIntoView({ block:'nearest', inline:'nearest' });
    const q = best.e.closest('.corps'); if (q) { const r = best.e.getBoundingClientRect(), z = q.getBoundingClientRect(), cs = getComputedStyle(q), ht = z.top + parseFloat(cs.paddingTop), bs = z.bottom - parseFloat(cs.paddingBottom); if (r.bottom > bs) q.scrollTop += r.bottom - bs + 8; else if (r.top < ht) q.scrollTop -= ht - r.top + 8; }
    const r = best.e.getBoundingClientRect(); vise({ ...best, x:r.left+r.width/2, y:r.top+r.height/2 }); bip(520,.04,'square',.02);
  }
  function presser(e) {
    const o = { bubbles:true, cancelable:true, pointerType:'gamepad', pointerId:1 };
    if (e.tagName === 'INPUT' && e.type !== 'range') { e.focus(); return; }
    if (e.onpointerdown || e.id === 'rAct') { e.dispatchEvent(new PointerEvent('pointerdown',o)); e.dispatchEvent(new PointerEvent('pointerup',o)); }
    e.click();
  }
  function retour2() {
    const m = $('modale'), clic = e => { if (e) presser(e); };
    if (!m.hidden) return clic(m.querySelector('[data-a="non"]') || [...m.querySelectorAll('[data-a]')].pop());
    if (G.st === 'pause') return $('bRes').click();
    if (G.st === 'salon') return; // quitter un groupe se fait exprès, avec le bouton
    const l = cibles(), r = l.find(o => o.plein) || l.find(o => o.e.matches('.ret,.ret2,#bParR'));
    if (r) return clic(r.e);
    if (!$('nav').hidden && G.st !== 'menu') $('nav').querySelector('[data-p="menu"]').click();
  }
  function onglet2(k) { if ($('nav').hidden || !$('modale').hidden) return; const b = [...$('nav').children].filter(vu), i = b.findIndex(x => x.hasAttribute('aria-current')); b[(i+k+b.length)%b.length]?.click(); }

  /* ----- Boucle ----- */
  let avant = 0;
  function tour(now) {
    requestAnimationFrame(tour); const dt = Math.min(.05,(now-avant)/1000||0); avant = now;
    let l = []; try { l = [...navigator.getGamepads()].filter(g => g && g.connected && g.axes.length > 1 && g.buttons.length > 3); } catch (_) {}
    const hit = l.find(g => g.buttons.some(b => b.pressed)); let g = l.find(g => g.index === M.id); if (hit && !(g && g.buttons.some(b => b.pressed))) g = hit; if (!g && l.length) g = l[0];
    if (!g) { if (M.id >= 0) { M.id = -1; M.was = []; const j = M.actif && G.st === 'play'; allume(false); if (j && $('modale').hidden) pause(); } return; }
    if (g.index !== M.id) { M.id = g.index; M.was = g.buttons.map(b => b.pressed); M.c = M.rep0 = null; L = noms(g.id); etiq.jump.textContent = L[0]; etiq.taper.textContent = L[2]; etiq.lancer.textContent = L[3]; }
    const jeu = G.st === 'play' && $('modale').hidden, resto = G.st === 'resto' && $('modale').hidden && !$('ctrl').hidden;
    if (!M.c || !jeu && !resto) centrer(g,dt);
    const etat = g.buttons.map(b => b.pressed), old = M.was, B = i => !!etat[i], P1 = i => B(i) && !old[i], [x,y] = M.c || g.mapping === 'standard' && etat.some((b,i) => b && i > 11) ? lire(g) : [0,0];
    M.was = etat;
    if (x || y || etat.some((b,i) => P1(i) || b && i < 4)) { if (!M.actif) { allume(true); toast(`Manette : ${L[0]} sauter, ${L[2]} taper, ${L[3]} lancer`); if (!jeu && !resto) suivre(); } }
    if (!M.actif) return;
    if ((x || y || etat.includes(true)) && typeof actifT !== 'undefined') actifT = now; // le jeu ralentit l'image quand personne ne joue
    if (jeu || resto) {
      if (M.cur) vise(null); M.st = ''; M.dir = '-';
      if (x || y || M.bouge) { inp.x = x; inp.y = y; M.bouge = !!(x || y); }
      if (jeu) {
        if (P1(0)) { inp.jump = inp.held = M.saut = true; $('jump').classList.add('on'); } else if (M.saut && !B(0)) { M.saut = false; inp.held = false; $('jump').classList.remove('on'); }
        if (P1(1) || P1(2)) frapper(); if (P1(3) || P1(5) || P1(7)) lancer(); if (P1(9)) { lache(); pause(); }
        /* Les navigateurs ne lancent le son qu'après un vrai toucher ou une touche du clavier */
        if (!M.son && (M.t += dt) > 1.5) { M.son = 1; if (son && ac?.state !== 'running') toast('Touche l\'écran une fois pour avoir le son'); }
      } else { if (P1(0) && !$('rAct').hidden) presser($('rAct')); if (P1(1) || P1(9)) $('rRet').click(); }
      return;
    }
    lache();
    const d = Math.max(Math.abs(x),Math.abs(y)) < .5 ? '' : Math.abs(x) > Math.abs(y) ? x > 0 ? 'd' : 'g' : y > 0 ? 'b' : 'h';
    if (M.dir === '-') { if (!d) M.dir = ''; } else if (d !== M.dir) { M.dir = d; M.rep = .4; if (d) aller2(d); } else if (d && (M.rep -= dt) <= 0) { M.rep = .14; aller2(d); }
    if (P1(0)) { suivre(); if (M.cur) presser(M.cur); M.t2 = 0; return; }
    if (P1(1)) return retour2(); if (P1(9) && G.st === 'pause') return $('bRes').click();
    if (P1(4)) onglet2(-1); if (P1(5)) onglet2(1);
    if ((M.t2 = (M.t2||0) - dt) <= 0) { M.t2 = .25; suivre(); }
  }
  requestAnimationFrame(tour);
})();
