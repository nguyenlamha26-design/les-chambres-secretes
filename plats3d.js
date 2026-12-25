// Bingsu et ailes de poulet en 3D : plats et garnitures rendus dans Blender (outils/plats3d.py), posés avec un rebond.
// Tant qu'une image manque, cuisine.js garde l'ancien dessin.
window.Plats = (() => {
  'use strict';
  const DIR = 'decors3d/plats3d/', TAU = Math.PI * 2, H = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const GL = ['lait', 'mangue', 'matcha', 'choco'], TON = [['#f4f8fd', '#c4d6e8'], ['#ffdc94', '#cf9a3c'], ['#b8cf88', '#74904a'], ['#b98d6c', '#6f4527']];
  // [nombre d'angles, taille à l'écran, souplesse du rebond, part enfoncée dans la glace]
  const G = { dautay: [3, 76, .2, .1], xoaid: [3, 42, .26, .12], mochi: [2, 60, .34, .1], hanhnhan: [3, 34, .06, .14], kem: [1, 122, .2, .1], banhquy: [3, 80, .07, .2], bacha: [2, 84, .22, .06], viet: [2, 33, .16, .12], kiwi: [3, 74, .1, .2], tranchau: [1, 26, .3, .1], CK: [1, 112, .26, .02],
    me: [3, 13, .05, 0], hanhla: [3, 27, .16, 0], cucai: [3, 66, .24, 0], khoait: [3, 84, .14, 0], phong: [2, 27, .06, 0], toi: [2, 29, .08, 0], ot: [2, 29, .14, 0], carotq: [3, 78, .12, 0], botpm: [2, 36, .1, 0], chanh: [2, 66, .16, 0], bap: [2, 23, .14, 0], nam: [2, 56, .18, 0] }, POUL = ['me', 'hanhla', 'cucai', 'khoait', 'phong', 'toi', 'ot', 'carotq', 'botpm', 'chanh', 'bap', 'nam'], COUCHE = ['khoait', 'carotq'];
  const im = {}, img = n => { let i = im[n]; if (!i) { i = im[n] = new Image(); i.decoding = 'async'; i.src = DIR + n + '.webp'; } return i.complete && i.naturalWidth ? i : null; };
  const nom = (id, cuit, v = 0) => id === 'CK' ? cuit + '0' : id + v;
  const charge = game => { if (game === 'canhga') { ['assiette', 'sauce'].forEach(img); for (const n of ['canhg', 'canhm', 'duig', 'duim', 'duios', 'vieng', 'vienm']) for (let v = 0; v < 3; v++) img(n + v); POUL.forEach(n => { for (let v = 0; v < G[n][0]; v++) img(n + v); }); return; } img('bol'); GL.forEach(n => img('glace-' + n)); ['dodo'].forEach(n => img(n + '0')); for (const n in G) if (n !== 'CK' && !POUL.includes(n)) for (let v = 0; v < G[n][0]; v++) img(n + v); };
  // la compote fonce avec la cuisson
  const fonce = new Map(), cuite = (n, p) => { const i = img(n); if (!i) return null; const q = Math.round(p * 10), k = n + q; if (q < 7) return i; if (!fonce.has(k)) { const c = document.createElement('canvas'); c.width = i.naturalWidth; c.height = i.naturalHeight; const x = c.getContext('2d'); x.drawImage(i, 0, 0); x.globalCompositeOperation = 'source-atop'; x.fillStyle = `rgba(30,8,4,${Math.min(.75, (q - 6) * .11)})`; x.fillRect(0, 0, c.width, c.height); fonce.set(k, c); } return fonce.get(k); };
  const ell = (g, x, y, a, b, c) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, a, b, 0, 0, TAU); g.fill(); };
  const cadre = (g, i) => g.drawImage(i, -220, -190, 440, 360);
  // poulet : la chair claire prend la couleur de la cuisson et de la sauce, les reflets restent blancs
  const chair = new Map(), rgb = c => c[0] === '#' ? [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)) : c.match(/\d+/g).slice(0, 3).map(Number);
  const teint = (n, c) => { const i = img(n); if (!i) return null; const q = rgb(c).map(v => v >> 3 << 3), k = n + q; let r = chair.get(k); if (r) return r; if (chair.size > 160) chair.delete(chair.keys().next().value); r = document.createElement('canvas'); r.width = i.naturalWidth; r.height = i.naturalHeight; const x = r.getContext('2d', { willReadFrequently: true }); x.drawImage(i, 0, 0);
    try { const o = x.getImageData(0, 0, r.width, r.height), p = o.data; for (let j = 0; j < p.length; j += 4) { if (!p[j + 3]) continue; const l = p[j + 1] / 232, s = l * l, h = Math.max(0, p[j + 1] - 238) * 4.5; for (let z = 0; z < 3; z++) p[j + z] = Math.min(255, q[z] * s * 1.12 + h); } x.putImageData(o, 0, 0); } catch (e) { x.globalCompositeOperation = 'source-atop'; x.globalAlpha = .75; x.fillStyle = c; x.fillRect(0, 0, r.width, r.height); }
    chair.set(k, r); return r; };
  const poulet = (g, id, col, s, v = 0, brille = false) => { const p = teint(id + (brille ? 'g' : 'm') + v, col); if (!p) return false; const t = s * 1.5, os = id === 'dui' && img('duios' + v); if (os) g.drawImage(os, -t / 2, -t / 2, t, t); g.drawImage(p, -t / 2, -t / 2, t, t); return true; };
  const pret = tk => !!(img('bol') && img('glace-' + GL[(tk && tk.optv) || 0]));

  const morceau = (g, e, p, i, tk, ton, neige = true) => {
    const [nv, s, mou, enf] = G[e.id] || [1, 50, .1, .1], k = e.sd + i * 7, v = Math.floor(H(k) * nv) % nv, pic = e.id === 'CK' ? cuite(nom('CK', tk.cook.it.id), tk.ck ? tk.ck[0] : .6) : img(nom(e.id, '', v)); if (!pic) return;
    const f = p.f == null ? 1 : p.f, a = p.a == null ? 9 : p.a, ch = (1 - f * f) * 130, r = f < 1 ? mou * .35 * f : -mou * Math.exp(-6.5 * a) * Math.cos(21 * a), t = s * (.93 + H(k + 3) * .14);
    ell(g, p.x + s * .07 + ch * .12, p.y + s * .14, s * .42 * (.6 + .4 * f), s * .17, ton[1] + (neige ? f < 1 ? '55' : '8c' : f < 1 ? '30' : '55'));
    g.save(); g.globalAlpha *= Math.min(1, f * 4); g.translate(p.x, p.y + s * .22 - ch); g.rotate(neige ? p.x / 122 * .32 + p.r * .16 : COUCHE.includes(e.id) || s < 40 ? p.r : p.r * .4);  g.rotate(0 + (1 - f) * (H(k + 1) - .5) * 1.6); g.scale((1 - r) * (nv > 1 && H(k + 5) > .5 ? -1 : 1), 1 + r); g.drawImage(pic, -t / 2, -t * (1 - enf), t, t); g.restore();
    if (f < 1) return; if (!neige) { if (a < .4 && s > 20) for (let j = 0; j < 5; j++) { const an = Math.PI * (1.1 + .8 * j / 4), vi = 60 + H(k + j) * 60; g.globalAlpha = 1 - a / .4; ell(g, p.x + Math.cos(an) * vi * a, p.y + Math.sin(an) * vi * a + 260 * a * a, 2.2, 1.8, '#e8b060'); g.globalAlpha = 1; } return; }
    // la glace remonte un peu autour de la garniture
    const m = Math.min(1, a * 5), n = s > 45 ? 5 : 3; for (let j = 0; j < n; j++) { const q = (j / (n - 1) - .5) * 2, w = s * (.12 + H(k + j) * .06); ell(g, p.x + q * s * .36, p.y + s * (.2 - Math.abs(q) * .07) + (1 - m) * 4, w * m, w * .55 * m, j % 2 ? ton[0] : ton[0] + 'dd'); }
    // petite gerbe de neige à l'atterrissage
    if (a < .55) for (let j = 0; j < 9; j++) { const an = Math.PI * (1.08 + .84 * j / 8), vi = s * (1.3 + H(k + j + 20) * 1.6), z = 1 - a / .55; g.globalAlpha = z; ell(g, p.x + Math.cos(an) * vi * a, p.y + s * .1 + Math.sin(an) * vi * a * 1.5 + 330 * a * a, (2 + H(k + j) * 3.6) * z + .5, (2 + H(k + j) * 3) * z + .5, ton[0]); g.globalAlpha = 1; } };

  // lait concentré : une nappe au sommet et des coulures arrondies qui suivent la pente
  const lait = (g, v) => { if (v <= 0) return; const l = [-2.35, -1.6, -.95, -.3, .4, 1.05, 1.75, 2.4]; g.lineCap = g.lineJoin = 'round';
    for (const [c, w, d] of [['#b8924e4d', 19, 5], ['#f3dfae', 16, 1.5], ['#fff6dc', 13, 0], ['#ffffffcc', 3.4, -3]]) { l.forEach((z, i) => { const L = v * (.55 + .45 * H(i + 3)), N = 16; let X = 0, Y = -140; for (let j = 1; j <= N; j++) { const q = j / N * L, x = Math.sin(z * .62) * 150 * Math.pow(q, .85) + Math.sin(q * 7 + i) * 4, y = -142 + 142 * q * q + 34 * q * Math.cos(z * .62); g.strokeStyle = c; g.lineWidth = w * (.72 + .38 * H(i) + (j > N - 3 && w > 5 ? .22 : 0)); g.beginPath(); g.moveTo(X + (d < 0 ? d : 0), Y + d); g.lineTo(x + (d < 0 ? d : 0), y + d); g.stroke(); X = x; Y = y; } }); if (w > 5) ell(g, 0, -140 + d, 24 + 22 * v + w * .3, 10 + 7 * v + w * .15, c); }
    ell(g, -9, -145, 15, 4, '#ffffffcc'); };

  const plat = (g, tk, t) => { const o = tk.optv || 0, ton = TON[o]; let a = 9; tk.placed.forEach(e => e.pts.forEach(p => { if (p.f >= 1 && p.a != null && p.a < a) a = p.a; }));
    ell(g, 0, 146, 120, 15, '#00000040'); cadre(g, img('bol')); const q = .016 * Math.exp(-6 * a) * Math.sin(25 * a);
    g.save(); g.translate(0, 80); g.scale(1 + q, 1 - q); g.translate(0, -80); cadre(g, img('glace-' + GL[o]));
    for (let j = 0; j < 14; j++) { const f = Math.max(0, Math.sin(t * 1.9 + j * 1.9)); if (f > .1) { const x = (H(j + 70) - .5) * 210, y = -112 + H(j + 90) * 140, r = 5 * f; g.fillStyle = '#ffffffd0'; g.beginPath(); for (let z = 0; z < 8; z++) { const w = z % 2 ? r * .22 : r; g.lineTo(x + Math.cos(z * TAU / 8) * w, y + Math.sin(z * TAU / 8) * w); } g.fill(); } }
    const l = []; tk.placed.forEach(e => e.pts.forEach((p, i) => l.push([e, p, i]))); l.sort((m, n) => (m[1].f < 1 ? 999 : m[1].y) - (n[1].f < 1 ? 999 : n[1].y)).forEach(([e, p, i]) => morceau(g, e, p, i, tk, ton)); lait(g, Math.min(1.1, tk.pl || 0)); g.restore(); };
  // corbeille de poulet ; ailes : [x, y, taille, miroir], col : couleur de la chair, brille : enrobage luisant
  const pretP = tk => !!img('assiette') && (!tk.ck || !!img(tk.cook.it.id + 'm0') && !!img(tk.cook.it.id + 'g0'));
  const corbeille = (g, tk, t, ailes, col, brille) => { ell(g, 4, 34, 212, 112, '#00000030'); g.drawImage(img('assiette'), -230, -144, 460, 300); if (!tk.ck) return; const id = tk.cook.it.id; let a = 9; tk.placed.forEach(e => e.pts.forEach(p => { if (p.f >= 1 && p.a != null && p.a < a) a = p.a; }));
    ailes.forEach(([x, y, s, m], i) => { const q = .03 * Math.exp(-6 * a) * Math.sin(24 * a + i); ell(g, x + 5, y + s * .2, s * .5, s * .2, '#4a1c0845'); g.save(); g.translate(x, y); g.rotate((H(i + tk.n) - .5) * .5); g.scale(m ? -1 : 1, 1 - q); poulet(g, id, col, id === 'vien' ? s * .92 : s * 1.08, (i + tk.n) % 3, brille); g.restore(); });
    const l = []; tk.placed.forEach(e => e.pts.forEach((p, i) => l.push([e, p, i]))); l.sort((m, n) => (m[1].f < 1 ? 999 : m[1].y) - (n[1].f < 1 ? 999 : n[1].y)).forEach(([e, p, i]) => morceau(g, e, p, i, tk, ['#e8b060', '#4a1c08'], false));
    if (tk.pl > 0) { const s = img('sauce'); if (s) { const v = Math.min(1, tk.pl), k = 104; ell(g, 170, 100, 46, 14, '#00000038'); g.save(); g.globalAlpha *= Math.min(1, tk.pl * 8); g.drawImage(s, 166 - k / 2, 66 - k / 2, k, k); if (v < 1) { g.globalAlpha *= (1 - v) * .55; ell(g, 166, 46, 39, 17, '#c8ccd8'); } g.restore(); } } };
  // garniture tenue au-dessus du bol
  const outil = (g, id, tk, t, bas) => { const q = G[id]; if (!q) return false; const n = nom(id, tk ? tk.cook.it.id : 'dodo'), pic = img(n); if (!pic) return false; const s = q[1], petit = s < 45; g.save(); g.translate(0, -s * .35 + Math.sin(t * 3) * 3 + (bas && petit ? Math.sin(t * 34) * 4 : 0)); g.rotate(Math.sin(t * 2.6) * .09);
    if (petit) for (let j = 0; j < 6; j++) { const z = img(nom(id, '', j % q[0])) || pic, a = j * 1.05; g.drawImage(z, Math.cos(a) * s * .5 - s / 2, Math.sin(a) * s * .32 - s / 2, s, s); } else { g.globalAlpha = .95; g.drawImage(pic, -s / 2, -s / 2, s, s); } g.restore(); return true; };
  const icone = (g, id, cuit, x, y, s) => { const i = img(nom(id, cuit)); if (!i || !(id in G)) return false; g.drawImage(i, x - s / 2, y - s / 2, s, s); return true; };
  const url = (id, cuit) => DIR + 'bac-' + (id === 'CK' ? cuit : id) + '.webp';
  return { img, teint, cuite, lien: n => DIR + 'bac-' + n + '.webp', charge, pret, plat, pretP, corbeille, poulet, outil, icone, url, a: id => id in G };
})();
