// La troupe des jeux hors ligne : corps articulés et visages expressifs rendus dans Blender (outils/ames3d.py, images dans decors3d/ames/).
// Chaque jeu garde ses règles et ses mouvements : il donne la position des articulations et l'humeur ; ici on habille le squelette.
// Tant que les images ne sont pas chargées (ou s'il en manque une), Ames.corps renvoie false et le jeu garde son ancien dessin.
(() => {
  'use strict';
  const DIR = 'decors3d/ames/', HUM = ['neutre', 'joie', 'effort', 'surprise', 'triste', 'concentre', 'clin'];
  const PIECES = ['bras', 'avant', 'ouverte', 'manche', 'cuisse', 'jambe', 'short', 'pied', 'patin', 'torse', 'torsef', 'bassin', 'jupe', 'masque'];
  // peau : couleur du corps assortie au visage ; f : silhouette fine
  const QUI = { linh: { peau: '#f8c299', f: 1 }, omar: { peau: '#96552e' }, tom: { peau: '#fdcbaa' }, aya: { peau: '#844624', f: 1 }, minh: { peau: '#f0b286' }, lea: { peau: '#fbccb2', f: 1 } };
  const imgs = {}, teintes = new Map(), etats = new Map();
  const image = n => { let i = imgs[n]; if (!i) { i = imgs[n] = new Image(); i.decoding = 'async'; i.src = DIR + n + '.webp'; } return i.complete && i.naturalWidth ? i : null; };
  const pret = (...q) => { let ok = !!image('corps'); for (const n of q) if (!image(n)) ok = false; return ok; };
  const ombre = (h, k) => '#' + [1, 3, 5].map(i => Math.min(255, Math.round(parseInt(h.substr(i, 2), 16) * k)).toString(16).padStart(2, '0')).join('');
  // pièce teintée, gardée en mémoire
  const piece = (nom, col) => {
    const k = nom + col; let c = teintes.get(k); if (c) return c; const im = imgs.corps, w = im.naturalWidth / PIECES.length, h = im.naturalHeight, i = PIECES.indexOf(nom);
    c = document.createElement('canvas'); c.width = Math.round(w); c.height = h; const g = c.getContext('2d'); g.drawImage(im, i * w, 0, w, h, 0, 0, c.width, h);
    if (col) { g.globalCompositeOperation = 'multiply'; g.fillStyle = col; g.fillRect(0, 0, c.width, h); g.globalCompositeOperation = 'destination-in'; g.drawImage(im, i * w, 0, w, h, 0, 0, c.width, h); }
    if (teintes.size > 260) teintes.clear(); teintes.set(k, c); return c; };
  const A = .225, B = .725;                                // hauteur des deux articulations dans une case
  // pièce étirée de a vers b ; e = pixels par unité de largeur
  const membre = (x, nom, col, a, b, e, dir = 1) => { const c = piece(nom, col), L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, w = 1.6 * e, h = L / (B - A); x.save(); x.translate(a[0], a[1]); x.rotate(Math.atan2(b[1] - a[1], b[0] - a[0]) - Math.PI / 2); x.scale(dir, 1); x.drawImage(c, -w / 2, -A * h, w, h); x.restore(); };
  const pose = (x, nom, col, p, e, ang, dir, z) => { const c = piece(nom, col), w = 1.6 * e, h = 2 * e; x.save(); x.translate(p[0], p[1]); x.rotate(ang); x.scale(dir, 1); x.drawImage(c, -w / 2, -(1.45 - z) * e, w, h); x.restore(); };
  // articulation manquante (coude, genou) : deux os de longueurs l1 et l2, pliés du côté s
  const pli = (a, b, l1, l2, s) => { let dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || .001; const m = l1 + l2; if (d >= m * .995) return [a[0] + dx * l1 / m, a[1] + dy * l1 / m]; const u = (l1 * l1 - l2 * l2 + d * d) / (2 * d), v = Math.sqrt(Math.max(0, l1 * l1 - u * u)); dx /= d; dy /= d; return [a[0] + dx * u - dy * v * s, a[1] + dy * u + dx * v * s]; };
  // tête seule : p = centre du crâne, r = rayon
  const tete = (x, qui, p, r, o = {}) => {
    const im = image(qui); if (!im) return false; const t = performance.now() / 1000, cle = o.id || qui; let hum = HUM.includes(o.humeur) ? o.humeur : 'neutre', e = etats.get(cle); if (!e || e.h !== hum) { e = { h: hum, t }; etats.set(cle, e); }
    let g = 0; for (const ch of cle) g += ch.charCodeAt(0); if ((hum === 'neutre' || hum === 'concentre' || hum === 'triste') && (t + g * .37) % 3.3 < .13) hum = 'clin';
    const n = im.naturalHeight, q = im.naturalWidth / HUM.length, u = Math.min(1, (t - e.t) / .28), pop = Math.sin(u * Math.PI) * .1, d = r * 3.4;
    x.save(); x.translate(p[0], p[1]); x.rotate(o.ang || 0); x.scale((o.dir || 1) * (1 - pop * .5), 1 + pop); x.imageSmoothingQuality = 'high'; x.drawImage(im, HUM.indexOf(hum) * q, 0, q, n, -d / 2, -d * .553, d, d);
    if (o.masque && imgs.corps) { const c = piece('masque', ''), k = r * 2.62; x.drawImage(c, -k * .8 + r * .12, -k * .9, k * 1.6, k * 2); }
    x.restore(); return true; };
  // j : articulations en pixels { tete, cou, bassin, mG, mD (mains), pG, pD (chevilles), et si connus cG, cD (coudes), gG, gD (genoux) } ; G = côté éloigné, dessiné derrière
  // o : { qui, r (rayon de la tête), dir, humeur, id, haut, bas, pantalon, chaussure, patin, jupe, manches, ouverte, aP (angle des pieds), ang, masque, gant }
  const corps = (x, j, o) => {
    const base = o.qui.split('-')[0], P = QUI[base]; if (!pret(o.qui)) return false; const r = o.r, d = o.dir || 1, e = r * (o.large || 1.72), pe = o.peau || P.peau, haut = o.haut || '#f4f4f6', bas = o.bas || '#2a3a6a', sh = .8;
    const K = Math.hypot(j.cou[0] - j.bassin[0], j.cou[1] - j.bassin[1]) || 1, ux = (j.bassin[0] - j.cou[0]) / K, uy = (j.bassin[1] - j.cou[1]) / K, ep = [j.cou[0] + ux * K * .14, j.cou[1] + uy * K * .14], tr = o.face ? r * .52 : r * .2;
    const eG = o.eG || [ep[0] + uy * tr * d, ep[1] - ux * tr * d], eD = o.eD || [ep[0] - uy * tr * d, ep[1] + ux * tr * d], hx = o.face ? r * .3 : r * .1, bG = o.hG || [j.bassin[0] + uy * hx * d, j.bassin[1] - ux * hx * d], bD = o.hD || [j.bassin[0] - uy * hx * d, j.bassin[1] + ux * hx * d];
    const lb = o.lb || K * .56, lj = o.lj || K * .6;
    const bras = (ep0, c, m, s, loin) => { if (!m) return; const k = loin ? sh : 1; c = c || pli(ep0, m, lb, lb, s); const mc = o.manches ? haut : pe; membre(x, 'bras', ombre(mc, k), ep0, c, e, d); membre(x, o.ouverte ? 'ouverte' : 'avant', ombre(o.manches ? haut : pe, k), c, m, e, d); if (o.gant) { const a = Math.atan2(m[1] - c[1], m[0] - c[0]); x.fillStyle = ombre(o.gant, k); x.beginPath(); x.ellipse(m[0] + Math.cos(a) * e * .06, m[1] + Math.sin(a) * e * .06, e * .19, e * .15, a, 0, 7); x.fill(); } if (!o.manches && !o.bain) membre(x, 'manche', ombre(haut, k), ep0, c, e, d); };
    const jambe = (h, g, p, s, loin, ap) => { if (!p) return; const k = loin ? sh : 1; g = g || pli(h, p, lj, lj, s); const cc = o.pantalon || pe; membre(x, 'cuisse', ombre(cc, k), h, g, e, d); membre(x, 'jambe', ombre(cc, k), g, p, e, d); if (!o.pantalon && !o.bain && !o.jupe) membre(x, 'short', ombre(bas, k), h, g, e, d);
      if (!o.pieds) pose(x, o.patin ? 'patin' : 'pied', ombre(o.chaussure || '#f4f4f6', k), p, e * .78, (ap || 0), d, o.patin ? .66 : .6); };
    bras(eG, j.cG, j.mG, o.sG || -d, true); jambe(bG, j.gG, j.pG, o.tG || -d, true, j.aG); jambe(bD, j.gD, j.pD, o.tD || -d, false, j.aD);
    if (!o.jupe) membre(x, 'bassin', o.pantalon || bas, [j.bassin[0] - ux * e * .5, j.bassin[1] - uy * e * .5], [j.bassin[0] + ux * e * .5, j.bassin[1] + uy * e * .5], e, d);
    membre(x, P.f ? 'torsef' : 'torse', haut, j.cou, j.bassin, e, d);
    if (o.dos) o.dos(x);
    if (o.jupe) { x.save(); x.translate(j.bassin[0], j.bassin[1]); x.rotate(Math.atan2(uy, ux) - Math.PI / 2); const w = 1.6 * e * (.86 + (o.evase || 0) * .65), c = piece('jupe', o.jupe), h = 2 * e * (1 - (o.evase || 0) * .35); x.drawImage(c, -w / 2, -h * .33, w, h); x.restore(); }
    tete(x, o.qui, j.tete || [j.cou[0] - ux * r * .92, j.cou[1] - uy * r * .92], r, { dir: o.regard || d, humeur: o.humeur, id: o.id, ang: o.ang, masque: o.masque });
    bras(eD, j.cD, j.mD, o.sD || -d, false); return true; };
  // foulée de profil : pieds au sol en (bx, by), s = longueur de jambe, ph = phase, a = amplitude (0 : debout)
  const course = (bx, by, s, ph, a, d = 1) => { const so = s * .24, t = performance.now() / 1000, bob = Math.abs(Math.sin(ph)) * .07 * s * a + (1 - a) * Math.sin(t * 2.4 + bx * .01) * .012 * s, h = [bx, by - s * 1.12 - bob], c = [bx + d * .2 * s * a, h[1] - s * .8], k = Math.sin(ph), l = Math.cos(ph);
    const pied = (u, v, w) => [bx + d * (u * .6 * s * a + w * .15 * s * (1 - a)), by - so - Math.max(0, v) * .42 * s * a]; const main = (u, w) => [c[0] + d * (u * .55 * a + w * (1 - a) * .3 + .05) * s, c[1] + s * (.74 - .32 * a - Math.abs(u) * .12 * a)];
    return { bassin: h, cou: c, pD: pied(k, l, 1), pG: pied(-k, -l, -1), mD: main(-k, 1), mG: main(k, -1), aD: d * (l > 0 ? .5 * a : 0), aG: d * (l < 0 ? .5 * a : 0) }; };
  const ancre = (x, bx, by, r, a = .22) => { x.fillStyle = `rgba(0,0,0,${a})`; x.beginPath(); x.ellipse(bx, by, r * 1.5, r * .32, 0, 0, 7); x.fill(); };
  // tête en HTML (pour les jeux sans canvas)
  const vignette = (qui, humeur, taille) => `<i class="ame" style="display:inline-block;width:${taille}px;height:${taille}px;background:url(${DIR}${qui}.webp) ${HUM.indexOf(humeur) / (HUM.length - 1) * 100}% 0/${HUM.length * 100}% 100% no-repeat"></i>`;
  // animaux et petits héros (outils/betes3d.py) : pose n du personnage, centrée en (px, py), e = pixels par unité (une case fait 3 unités)
  const bete = (x, nom, n, px, py, e, o = {}) => { const im = image(nom); if (!im) return false; const q = im.naturalHeight, d = e * 3 / .86; x.save(); x.translate(px, py); if (o.ang) x.rotate(o.ang); x.scale((o.dir || 1) * (o.sx || 1), o.sy || 1); x.imageSmoothingQuality = 'high'; x.drawImage(im, n * q, 0, q, q, -d / 2, -d / 2, d, d); x.restore(); return true; };
  const posture = (nom, n, style = '') => { const im = image(nom); if (!im) return ''; const c = Math.round(im.naturalWidth / im.naturalHeight); return `<i style="display:block;aspect-ratio:1;background:url(${DIR}${nom}.webp) ${n / (c - 1) * 100}% 0/${c * 100}% 100% no-repeat;${style}"></i>`; };
  window.Ames = { bete, posture, vignette, course, ancre, corps, tete, pret, pli, piece, image, QUI, HUM };
})();
