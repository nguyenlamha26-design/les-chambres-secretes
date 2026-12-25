/* Pièces des jeux hors ligne, modélisées dans Blender (outils/pieces3d.py → decors3d/pieces/).
   Pieces.pose() dessine une pièce sur un canevas et renvoie false tant que l'image n'est pas prête : le jeu garde alors son ancien dessin. */
(() => {
  'use strict';
  const D = 'decors3d/pieces/', im = {}, tt = new Map();
  const image = n => { let i = im[n]; if (!i) { i = im[n] = new Image(); i.decoding = 'async'; i.src = D + n + '.webp'; } return i.complete && i.naturalWidth ? i : null; };
  // Teinte une pièce d'argile blanche : la couleur prend l'ombre du rendu et garde les reflets clairs.
  const rgb = c => { const k = document.createElement('canvas'); k.width = k.height = 1; const x = k.getContext('2d', { willReadFrequently: true }); x.fillStyle = c; x.fillRect(0, 0, 1, 1); return x.getImageData(0, 0, 1, 1).data; };
  const teinte = (n, c, luit = 1) => {
    const cle = n + '|' + c, d = tt.get(cle); if (d) return d;
    const i = image(n); if (!i) return null;
    if (tt.size > 260) tt.delete(tt.keys().next().value);
    const e = Math.min(1, 160 / Math.max(i.naturalWidth, i.naturalHeight)), k = document.createElement('canvas'); k.width = Math.round(i.naturalWidth * e); k.height = Math.round(i.naturalHeight * e);
    const x = k.getContext('2d', { willReadFrequently: true }); x.drawImage(i, 0, 0, k.width, k.height);
    try { const o = x.getImageData(0, 0, k.width, k.height), p = o.data, q = rgb(c);
      for (let j = 0; j < p.length; j += 4) { if (!p[j + 3]) continue; const h = Math.max(0, p[j + 1] - 226) * 5.2 * luit; for (let z = 0; z < 3; z++) p[j + z] = Math.min(255, p[j + z] * q[z] / 226 + h); }
      x.putImageData(o, 0, 0); } catch (err) { x.globalCompositeOperation = 'multiply'; x.fillStyle = c; x.fillRect(0, 0, k.width, k.height); x.globalCompositeOperation = 'destination-in'; x.drawImage(i, 0, 0, k.width, k.height); }
    tt.set(cle, k); return k; };
  // l : largeur ; h : hauteur (sinon proportions de l'image). o : { col, ang, alpha, miroir }
  const pose = (x, n, cx, cy, l, h, o) => {
    if (h && typeof h === 'object') { o = h; h = 0; } o = o || {};
    const i = o.col ? teinte(n, o.col) : image(n); if (!i) return false;
    const iw = i.naturalWidth || i.width, ih = i.naturalHeight || i.height; if (!h) h = l * ih / iw;
    x.save(); x.translate(cx, cy); if (o.ang) x.rotate(o.ang); if (o.miroir) x.scale(-1, 1); if (o.alpha != null) x.globalAlpha *= o.alpha; x.imageSmoothingQuality = 'high';
    x.drawImage(i, -l / 2, -h / 2, l, h); x.restore(); return true; };
  // Remplit un rectangle avec une dalle étirée sans déformer ses bords (9 morceaux)
  const dalle = (x, n, X, Y, L, H, o) => { o = o || {}; const i = o.col ? teinte(n, o.col) : image(n); if (!i || L < 2 || H < 2) return false;
    const w = i.naturalWidth || i.width, h = i.naturalHeight || i.height, s = w * (o.bord || .2), b = Math.min(L / 2, H / 2, o.b || Math.min(L, H) * .3), A = [0, s, w - s, w], B = [0, s, h - s, h], U = [X, X + b, X + L - b, X + L], V = [Y, Y + b, Y + H - b, Y + H];
    if (o.alpha != null) { x.save(); x.globalAlpha *= o.alpha; }
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) if (U[c + 1] - U[c] > .1 && V[r + 1] - V[r] > .1) x.drawImage(i, A[c], B[r], A[c + 1] - A[c], B[r + 1] - B[r], U[c] - .15, V[r] - .15, U[c + 1] - U[c] + .3, V[r + 1] - V[r] + .3);
    if (o.col && H > 5) { const g = x.createLinearGradient(0, Y, 0, Y + H); g.addColorStop(0, '#ffffff85'); g.addColorStop(.3, '#ffffff10'); g.addColorStop(.62, '#0000'); g.addColorStop(1, '#00000052'); x.fillStyle = g; x.beginPath(); x.roundRect ? x.roundRect(X + .6, Y + .6, L - 1.2, H - 1.2, Math.min(b * .6, H * .3)) : x.rect(X, Y, L, H); x.fill(); }
    if (o.alpha != null) x.restore(); return true; };
    const sol = (x, n, X, Y, L, H, pas, col) => { const i = col ? teinte(n, col, 0) : image(n); if (!i) return false; for (let r = 0; r * pas < H; r++) for (let c = 0; c * pas < L; c++) x.drawImage(i, X + c * pas, Y + r * pas, pas + .6, pas + .6); return true; };
  // Change la couleur dominante d'une pièce déjà colorée (h0 : teinte d'origine en degrés ; -1 : pièce blanche ; -2 : toutes les couleurs)
  const rc = new Map(), recolore = (n, h0, c) => { const cle = n + '|' + c; let r = rc.get(cle); if (r) return r; if (h0 === -1) return url(n, c); const i = image(n); if (!i) return '';
    const k = document.createElement('canvas'); k.width = i.naturalWidth; k.height = i.naturalHeight; const x = k.getContext('2d', { willReadFrequently: true }); x.drawImage(i, 0, 0);
    try { const o = x.getImageData(0, 0, k.width, k.height), p = o.data, q = rgb(c);
      for (let j = 0; j < p.length; j += 4) { const M = Math.max(p[j], p[j + 1], p[j + 2]), m = Math.min(p[j], p[j + 1], p[j + 2]), d = M - m; if (!p[j + 3] || d < 46) continue;
        const h = (M === p[j] ? 60 * (((p[j + 1] - p[j + 2]) / d + 6) % 6) : M === p[j + 1] ? 60 * ((p[j + 2] - p[j]) / d + 2) : 60 * ((p[j] - p[j + 1]) / d + 4)), e = Math.abs((h - h0 + 540) % 360 - 180); if (h0 >= 0 && e > 34) continue;
        const f = M / 235, w = Math.max(0, m - 60) * .45; for (let z = 0; z < 3; z++) p[j + z] = Math.min(255, q[z] * f + w); }
      x.putImageData(o, 0, 0); r = k.toDataURL(); } catch (e) { return ''; }
    rc.set(cle, r); return r; };
  // Fond de bois clair d'un seul tenant (l'intérieur du plateau rendu), éclairci par v
  const bois = (x, X, Y, L, H, v = .3) => { const i = image('plateau-bois'); if (!i) return false; const w = i.naturalWidth; x.drawImage(i, w * .1, w * .1, w * .8, w * .8, X, Y, L, H); if (v) { x.fillStyle = `rgba(255,236,190,${v})`; x.fillRect(X, Y, L, H); } return true; };
  const EMO = { '🍎': 'pomme', '🍊': 'mandarine', '🍋': 'citron', '🍇': 'raisin', '🍓': 'fraise', '🍒': 'cerise', '🥝': 'kiwi', '🍑': 'peche', '🍐': 'poire', '🍍': 'ananas', '🍈': 'melon', '🍉': 'pasteque', '🥭': 'mangue', '🥥': 'coco', '🍌': 'banane',
    '🐼': 'panda', '🦊': 'renard', '🐢': 'tortue', '🐙': 'pieuvre', '🦋': 'papillon', '🌸': 'fleur', '🏮': 'lanterne', '🎐': 'furin', '🪁': 'cerfvolant', '⛵': 'voilier', '🌙': 'lune', '⭐': 'etoile', '🌻': 'tournesol', '🍀': 'trefle', '🍁': 'erable', '☀️': 'soleil', '☀': 'soleil', '❄️': 'flocon', '❄': 'flocon',
    '🐟': 'poisson', '🐦': 'oiseau', '🐱': 'chat', '🐶': 'chien', '🎈': 'ballon', '🎁': 'cadeau', '🔔': 'cloche', '🍄': 'champignon', '🐉': 'dragon', '🐸': 'grenouille', '🦄': 'licorne', '🐯': 'tigre', '🐝': 'abeille', '🛵': 'scooter', '🚲': 'velo', '🚀': 'fusee', '🍜': 'bol', '🧋': 'bulles', '🥐': 'croissant',
    '💣': 'mine', '🚩': 'drapeau', '🌳': 'arbre', '🎋': 'bambou', '🌾': 'riz', '🏺': 'jarre', '🐃': 'buffle', '🛖': 'hutte', '🧺': 'panier', '🪵': 'buche', '🛶': 'pirogue', '🌺': 'hibiscus', '🪨': 'rocher', '🏠': 'maison', '🐓': 'coq', '🌴': 'palmier', '🦌': 'cerf', '🦀': 'crabe', '🦐': 'crevette' };
  const emo = (e, cl = '') => EMO[e] ? `<img class="p3d ${cl}" src="${D}${EMO[e]}.webp" alt="${e}" draggable="false" onerror="this.outerHTML=this.alt">` : e;
  const nom = e => EMO[e];
  const poseEmo = (x, e, cx, cy, t, o) => EMO[e] ? pose(x, EMO[e], cx, cy, t, t, o) : false;
  // Bille teintée, même appel que l'ancien ball3d
  const bille = (x, cx, cy, r, col) => pose(x, 'bille', cx, cy, r * 2.04, 0, { col });
  // Pièce teintée utilisable dans un <image> SVG ('' tant qu'elle n'est pas prête)
  const uu = new Map(), url = (n, c) => { const k = n + '|' + c; let r = uu.get(k); if (r) return r; const t = teinte(n, c); if (!t) return ''; try { r = t.toDataURL(); } catch (e) { return ''; } uu.set(k, r); return r; };
  ['tuile', 'bille', 'jeton', 'disque', 'pion', 'cheval', 'plateau-bois', 'case', 'drapeau'].forEach(image);
  // Redessine un jeu fixe (sans boucle d'animation) quand les images demandées sont arrivées
  const apres = f => { const l = Object.values(im).filter(i => !i.complete); if (l.length) Promise.all(l.map(i => new Promise(r => { i.addEventListener('load', r); i.addEventListener('error', r); }))).then(f); };
  window.Pieces = { url, recolore, bois, apres, image, teinte, pose, dalle, sol, emo, nom, poseEmo, bille, charge: (...l) => l.flat().forEach(image) };
})();
