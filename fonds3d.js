/* Terrains, ciels et salles des jeux hors ligne, rendus dans Blender (outils/fonds3d.py → decors3d/fonds/).
   Chaque fonction renvoie false tant que l'image n'est pas prête : le jeu garde alors son ancien dessin. */
(() => {
  'use strict';
  const D = 'decors3d/fonds/', im = {};
  const image = n => { let i = im[n]; if (!i) { i = im[n] = new Image(); i.decoding = 'async'; i.src = D + n + '.webp'; } return i.complete && i.naturalWidth ? i : null; };
  // Image entière, étirée sur le rectangle ; a : opacité
  const pose = (x, n, X, Y, L, H, a = 1) => { const i = image(n); if (!i) return false; x.save(); x.globalAlpha *= a; x.imageSmoothingQuality = 'high'; x.drawImage(i, X, Y, L, H); x.restore(); return true; };
  // Bande qui se répète à l'horizontale ; off : défilement en pixels
  const bande = (x, n, Y, H, off, W) => { const i = image(n); if (!i) return false; const L = H * i.naturalWidth / i.naturalHeight; for (let p = -(((off % L) + L) % L); p < W; p += L) x.drawImage(i, p - .4, Y, L + .8, H); return true; };
  // Matière carrée répétée en miroir (raccords invisibles) dans un rectangle ; dx, dy : défilement
  const tex = (x, n, X, Y, L, H, pas, dx = 0, dy = 0) => { const i = image(n); if (!i) return false; const h = pas * i.naturalHeight / i.naturalWidth; x.save(); x.beginPath(); x.rect(X, Y, L, H); x.clip();
    for (let r = Math.floor((Y + dy) / h); r * h - dy < Y + H; r++) for (let c = Math.floor((X + dx) / pas); c * pas - dx < X + L; c++) { x.save(); x.translate(c * pas - dx + (c & 1 ? pas : 0), r * h - dy + (r & 1 ? h : 0)); x.scale(c & 1 ? -1 : 1, r & 1 ? -1 : 1); x.drawImage(i, -.4, -.4, pas + .8, h + .8); x.restore(); }
    x.restore(); return true; };
  // Bord intérieur ombré d'un creux (bunker, bassin)
  const creux = (x, X, Y, L, H, e) => { x.save(); x.beginPath(); x.rect(X, Y, L, H); x.clip(); x.shadowColor = '#0008'; x.shadowBlur = e * 1.6; x.shadowOffsetX = e * .5; x.shadowOffsetY = e * .6; x.strokeStyle = '#3a2a1a66'; x.lineWidth = e * .5; x.strokeRect(X - e * .2, Y - e * .2, L + e * .4, H + e * .4); x.restore(); };
  window.Fonds = { image, pose, bande, tex, creux, charge: (...l) => l.forEach(image) };
})();
