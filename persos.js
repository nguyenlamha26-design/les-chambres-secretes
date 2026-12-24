// Personnages en images (dossier persos/) : clients des restaurants et clientes du salon.
// Tant qu'une image n'est pas chargée (ou si elle manque), l'ancien personnage dessiné reste affiché.
(() => {
  'use strict';
  const cache = new Map(), ok = im => im && im.complete && im.naturalWidth > 0;
  const image = nom => { let im = cache.get(nom); if (!im) { im = new Image(); im.decoding = 'async'; im.src = 'persos/' + nom + '.webp'; cache.set(nom, im); } return ok(im) ? im : null; };
  // ---- clients des restaurants : trois humeurs chacun, avec des prénoms qui leur vont
  const TROUPE = { mai: ['Mai', 'Lan', 'Linh', 'Vy'], omar: ['Omar', 'Sam', 'Malik'], ines: ['Nina', 'Léa', 'Yasmine'], lucas: ['Hugo', 'Tom', 'Lucas'], rosa: ['Rosa', 'Carmen'], bao: ['Bảo', 'Phúc', 'Minh'], aya: ['Aya', 'Jade', 'Chloé'], kenji: ['Khoa', 'Tuấn', 'Quân'] };
  const QUI = Object.keys(TROUPE), HUM = { joy: 'content', happy: 'content', neutral: 'neutre', annoyed: 'fache', angry: 'fache' };
  const sprite = (c, mood) => c.qui ? image(c.qui + '-' + (HUM[mood] || 'neutre')) || image(c.qui + '-neutre') : null;
  // dessine le personnage debout, les pieds en (0, 0) ; h = hauteur
  const debout = (g, c, mood, o, h) => { const im = sprite(c, mood); if (!im) return false;
    const t = o.t || 0, wk = typeof o.walk === 'number' ? o.walk : o.walk ? 1 : 0, ph = o.ph != null ? o.ph : t * 9 + c.seed, w = h * im.naturalWidth / im.naturalHeight;
    const pas = Math.abs(Math.sin(ph)) * 8 * wk, souffle = Math.sin(t * 2.2 + c.seed) * .006 * (1 - wk);
    g.save(); g.translate(0, -pas); g.rotate(Math.sin(ph) * .045 * wk + (o.lean || 0) + (o.talk ? Math.sin(t * 6) * .018 : 0) + (mood === 'angry' ? Math.sin(t * 34) * .006 : 0));
    if (mood === 'joy' && !wk) g.translate(0, -Math.abs(Math.sin(t * 5 + c.seed)) * 5);
    g.scale(1 - souffle * .6, 1 + souffle); g.imageSmoothingQuality = 'high'; g.drawImage(im, -w / 2, -h + 4, w, h); g.restore();
    if (mood === 'annoyed') { const y = -h * .9 + Math.sin(t * 2) * 3; g.fillStyle = '#7ac8ff'; g.beginPath(); g.moveTo(w * .36, y - 12); g.quadraticCurveTo(w * .36 + 10, y + 8, w * .36, y + 10); g.quadraticCurveTo(w * .36 - 10, y + 8, w * .36, y - 12); g.fill(); }
    if (mood === 'angry') for (let j = 0; j < 3; j++) { const f = (t * 1.6 + j / 3) % 1; g.fillStyle = `rgba(255,255,255,${.7 - f * .6})`; g.beginPath(); g.arc((j - 1) * 26 + Math.sin(t * 5 + j) * 4, -h - f * 28, 6 + f * 7, 0, 7); g.fill(); }
    return true; };
  // visage rond des tickets : part de la hauteur occupée par la tête
  const TETE = { rosa: .39, critique: .39, lucas: .37, bao: .4, kenji: .36, aya: .3 };
  const tete = (g, c, mood, z) => { const im = sprite(c, mood); if (!im) return false; const n = im.naturalHeight * (TETE[c.qui] || .28), x = (im.naturalWidth - n) / 2; g.drawImage(im, x, 0, n, n, 0, 0, z, z); return true; };

  // ---- salon : poupées 3D, même rendu que les clients des restaurants. Les cheveux sont bleus et la robe rouge dans l'image, teints ici ;
  // toutes les coiffures sont alignées sur les mêmes yeux, le maquillage tombe donc toujours au bon endroit.
  const N = 640, COUPES = ['courts', 'carre', 'longs', 'queue', 'chignons'], REPERES = { oeil: [[258, 285], [382, 285]], bouche: [321, 374], joue: [[226, 336], [414, 336]] };
  // selon le teint : rouge = robe, levre = rougeur des lèvres (début, fin), nature = lèvres sans rouge, clarte = lumière du maquillage, cil = noir des cils à garder
  const VISAGES = {
    a: { noms: ['Lan', 'Mai', 'Linh', 'Vy', 'Trang'], rouge: [.58, .47], levre: [.42, .54], nature: '#d88a7a', clarte: 560, cil: [90, 160] },
    b: { noms: ['Aya', 'Jade', 'Awa', 'Naomi'], rouge: [.42, .3], levre: [.5, .58], nature: '#a8604e', clarte: 400, cil: [60, 120] },
    c: { noms: ['Maria', 'Liza', 'Thảo', 'Chi'], rouge: [.42, .3], levre: [.45, .57], nature: '#c87a66', clarte: 520, cil: [80, 150] },
    d: { noms: ['Emma', 'Clara', 'Nina', 'Alice'], rouge: [.42, .3], levre: [.45, .57], nature: '#dc9086', clarte: 570, cil: [90, 160] } };
  for (const q in VISAGES) Object.assign(VISAGES[q], REPERES);
  const hx = h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16)), pas = (a, b, v) => { const q = Math.max(0, Math.min(1, (v - a) / (b - a))); return q * q * (3 - 2 * q); };
  const toile = document.createElement('canvas'); toile.width = toile.height = N; let clef = '';
  // o : qui, coupe (0-4), cheveux, robe, fard, levres, blush (couleurs ou null)
  const cliente = o => { const im = image('poupee-' + o.qui + '-' + COUPES[o.coupe]); if (!im) return null;
    const k = JSON.stringify(o); if (k === clef) return toile; const v = VISAGES[o.qui], g = toile.getContext('2d', { willReadFrequently: true });
    g.clearRect(0, 0, N, N); g.drawImage(im, 0, 0, N, N); const d = g.getImageData(0, 0, N, N), q = d.data, hc = hx(o.cheveux), rb = hx(o.robe), fa = o.fard && hx(o.fard), lv = hx(o.levres || v.nature), bl = o.blush && hx(o.blush);
    const clair = (hc[0] * .3 + hc[1] * .59 + hc[2] * .11) / 255;
    const teint = (i, c, w, l) => { for (let j = 0; j < 3; j++) { const n = l <= 1 ? c[j] * l : c[j] + (255 - c[j]) * Math.min(.75, (l - 1) * .55); q[i + j] += (n - q[i + j]) * w; } };
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = (y * N + x) * 4; if (!q[i + 3]) continue; const r = q[i], G = q[i + 1], b = q[i + 2];
      const bleu = pas(.06, .26, (b - r) / (b + 10));
      // robe : tout ce qui est franchement rouge en bas de l'image, liserés compris
      if (y > 430 && bleu < .5 && r > 18) { const w = o.qui === 'a' && Math.abs(x - 320) > 122 ? 1 : pas(v.rouge[0], v.rouge[1], Math.max(G, b * .8) / r); if (w > 0) { teint(i, rb, w, r / 175); continue; } }
      // reflet bleu des cheveux sur la peau : ramené vers une teinte de peau
      if (b > G * .9 && bleu < 1 && Math.hypot((x - v.bouche[0]) / 60, (y - v.bouche[1]) / 30) > 1 && !v.oeil.some(p => Math.hypot((x - p[0]) / 40, (y - p[1]) / 27) < 1)) { q[i] = Math.max(r, G * 1.16); q[i + 2] = G * .86; }
      if (bleu > 0) { teint(i, hc, bleu, Math.pow(b / 165, .85 - .4 * clair)); continue; }
      { const e = Math.hypot((x - v.bouche[0]) / 54, (y - v.bouche[1]) / 27); if (e < 1) { const w = pas(v.levre[0], v.levre[1], (r - G) / r) * pas(1, .8, e); if (w > 0) teint(i, lv, w * .9, (r * .5 + G * .3 + b * .2) / 135); } }
      if (fa) for (const [ex, ey] of v.oeil) { const e = Math.hypot((x - ex) / 46, (y - ey + 25) / 21), w = pas(1, .35, e) * pas(v.cil[0], v.cil[1], r) * pas(.08, .22, (r - b) / r) * pas(ey - 8, ey - 14, y); if (w > 0) teint(i, fa, w * .75, (r + G + b) / v.clarte); }
      if (bl) for (const [ex, ey] of v.joue) { const w = pas(1, 0, Math.hypot((x - ex) / 42, (y - ey) / 34)); if (w > 0) teint(i, bl, w * .55, (r + G + b) / v.clarte); } }
    g.putImageData(d, 0, 0); clef = k; return toile; };
  const preparer = q => COUPES.forEach(c => image('poupee-' + q + '-' + c));

  window.Persos = { cliente, preparer, VISAGES, N, image, sprite, debout, tete, QUI, noms: q => TROUPE[q] || ['Auguste'], charge: () => [...QUI, 'critique'].forEach(q => ['content', 'neutre', 'fache'].forEach(m => image(q + '-' + m))) };
})();
