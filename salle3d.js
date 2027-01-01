// Décors 3D des restaurants (images de decors3d/, faites avec outils/restaurant3d.py dans Blender).
// Tant qu'une image manque ou se charge, arcade10.js garde l'ancien décor dessiné.
(() => {
  'use strict';
  const DIR = 'decors3d/', cache = new Map(), ok = im => im && im.complete && im.naturalWidth > 0;
  const img = n => { let im = cache.get(n); if (!im) { im = new Image(); im.decoding = 'async'; im.src = DIR + n + '.webp'; cache.set(n, im); } return ok(im) ? im : null; };
  const PL = /*PLACES*/{"comptoir-comtam":[220,477,721,243],"comptoir-donut":[220,477,721,243],"comptoir-bingsu":[220,477,721,243],"comptoir-canhga":[220,477,721,243],"comptoir-tokbokki":[220,477,721,243],"comptoir-banhmi":[220,477,721,243],"comptoir-banhxeo":[220,477,721,243],"comptoir-che":[220,477,721,243],"comptoir-gateau":[220,477,721,243],"comptoir-pizza":[220,477,721,243],"comptoir-quanpho":[220,477,721,243],"comptoir-sinhto":[220,477,721,243],"comptoir-tanghulu":[220,477,721,243],"m-aquarium":[578,302,228,200],"m-boisson":[275.7,428.8,118.7,140.5],"m-chat":[621.8,456,64.8,115.2],"m-etagere":[600,252,183,142],"m-etagere2":[780.2,272.2,120.8,88],"m-horloge":[767.2,154.2,68.8,126.6],"m-lampes":[293.3,0,654,144],"m-neon":[30.4,116.8,167.2,81.6],"m-patte":[670.8,468.7,23.2,50],"m-plante":[674,258,340,262],"m-poisson0":[673,341,51,44],"m-poisson1":[673,341,51,44],"m-poisson2":[673,341,51,44],"m-tableau":[612.2,136.6,152.2,118.4],"m-tapis":[473,496.3,363.8,52.4],"porte0":[26,198,172,286],"porte1":[25,198,149,296],"porte2":[24,198,110,306],"porte3":[24,198,58,314],"porte4":[0,198,59,318],"table1":[822,313,458,221],"table2":[818,400,462,208]}/*FIN*/; // place de chaque calque dans le repère 1280 × 720 : [x, y, largeur, hauteur]
  const calque = (g, n, dx = 0, dy = 0) => { const im = img(n), p = PL[n]; if (im && p) g.drawImage(im, p[0] + dx, p[1] + dy, p[2], p[3]); return !!im; };
  // meuble avec une ombre douce sur le mur ou le sol (calculée une seule fois)
  const om = new Map(), avecOmbre = (g, n) => { const im = img(n), p = PL[n]; if (!im || !p) return false; let c = om.get(n); if (!c) { const k = im.naturalWidth / p[2], m = 40; c = document.createElement('canvas'); c.width = (p[2] + 2 * m) * k; c.height = (p[3] + 2 * m) * k; const h = c.getContext('2d'); h.shadowColor = 'rgba(44,22,10,.42)'; h.shadowBlur = 16 * k; h.shadowOffsetX = 7 * k; h.shadowOffsetY = 9 * k; h.drawImage(im, m * k, m * k, p[2] * k, p[3] * k); om.set(n, c); } g.drawImage(c, p[0] - 40, p[1] - 40, p[2] + 80, p[3] + 80); return true; };
  const base = id => ['salle-' + id, 'masque-' + id, 'comptoir-' + id, 'table1', 'table2', 'porte0'];
  const charge = id => { base(id).forEach(img); for (let i = 1; i < 5; i++) img('porte' + i); ['cuisine-bois', 'cuisine-acier', 'mcuisine-bois', 'mcuisine-acier'].forEach(img); };
  const pret = id => base(id).every(n => !!img(n));
  // couleur du mur : multipliée sur le mur clair, à travers un masque (le blanc du masque devient l'opacité)
  const mel = (a, b, k) => { const h = c => [1, 3, 5].map(i => parseInt(c.substr(i, 2), 16)), x = h(a), y = h(b); return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * k)).join(',')})`; };
  const faits = new Map();
  const teinte = (fond, masque, haut, bas) => { const k = fond + haut + bas; if (faits.has(k)) return faits.get(k); const a = img(fond), m = img(masque); if (!a || !m) return null;
    const W = a.naturalWidth, H = a.naturalHeight, c = document.createElement('canvas'), t = document.createElement('canvas'); c.width = t.width = W; c.height = t.height = H;
    const h = t.getContext('2d', { willReadFrequently: true }); h.drawImage(m, 0, 0, W, H); const d = h.getImageData(0, 0, W, H), q = d.data; for (let i = 0; i < q.length; i += 4) q[i + 3] = q[i]; h.putImageData(d, 0, 0);
    h.globalCompositeOperation = 'source-in'; const l = h.createLinearGradient(0, 0, 0, H * .55); l.addColorStop(0, haut); l.addColorStop(1, bas); h.fillStyle = l; h.fillRect(0, 0, W, H);
    const g = c.getContext('2d'); g.drawImage(a, 0, 0); g.globalCompositeOperation = 'multiply'; g.drawImage(t, 0, 0); if (faits.size > 6) faits.delete(faits.keys().next().value); faits.set(k, c); return c; };
  const salle = (g, id, mur) => { const c = teinte('salle-' + id, 'masque-' + id, mel(mur[0], mur[1], .8), mel(mur[1], '#ffffff', .24)); if (!c) return false; g.drawImage(c, 0, 0, 1280, 720); return true; };
  const cuisine = (g, bois, mur) => { const n = bois ? 'bois' : 'acier', c = teinte('cuisine-' + n, 'mcuisine-' + n, mur[1], mur[1]); if (!c) return false; g.drawImage(c, 0, 0, 1280, 720); return true; };
  const porte = (g, o) => { const i = Math.round(Math.max(0, Math.min(1, o)) * 4); return calque(g, 'porte' + i) || calque(g, 'porte0'); };
  // meubles achetés : 'mur' avant les clients, 'comptoir' après
  const ORDRE = { mur: ['neon', 'tableau', 'horloge', 'etagere', 'aquarium', 'plante', 'tapis', 'lampes'], comptoir: ['boisson', 'chat'] };
  const meubles = (g, l, t, ou) => { for (const id of ORDRE[ou]) { if (!l[id]) continue;
      if (id === 'etagere') { avecOmbre(g, l.aquarium ? 'm-etagere2' : 'm-etagere'); continue; }
      if (id === 'neon') { g.save(); g.globalAlpha = Math.sin(t * 13) > -.96 ? 1 : .45; calque(g, 'm-neon'); g.restore(); continue; }
      if (id === 'lampes' || id === 'tapis') calque(g, 'm-' + id); else avecOmbre(g, 'm-' + id);
      if (id === 'chat') { const p = PL['m-patte']; if (p) { const x = p[0] + p[2] / 2, y = p[1] + p[3] * .68; g.save(); g.translate(x, y); g.rotate(.1 + Math.sin(t * 4) * .28); g.translate(-x, -y); calque(g, 'm-patte'); g.restore(); } }
      if (id === 'aquarium' && img('m-aquarium')) { g.save(); g.beginPath(); g.rect(626, 312, 148, 74); g.clip(); for (let j = 0; j < 4; j++) { const n = 'm-poisson' + j % 3, p = PL[n], im = img(n); if (!im || !p) continue; const f = (t * .05 * (1 + j * .3) + j * .27) % 1, d = j % 2 ? 1 : -1, x = 700 + d * (f * 200 - 100), y = 326 + j * 14 + Math.sin(t * 2 + j) * 3; g.save(); g.translate(x, y); g.scale(d * (1 + Math.sin(t * 9 + j) * .05), 1); g.drawImage(im, -p[2] / 2, -p[3] / 2, p[2], p[3]); g.restore(); }
        for (let j = 0; j < 6; j++) { const f = (t * .35 + j / 6) % 1; g.fillStyle = `rgba(235,250,255,${.75 - f * .5})`; g.beginPath(); g.arc(752 + Math.sin(t * 3 + j * 2) * 4, 384 - f * 66, 1.4 + (j % 3) * .6, 0, 7); g.fill(); } g.restore(); } } };
  // ombre douce au sol, allongée du côté opposé à la lumière
  const ombre = (g, x, y, r) => { g.save(); g.translate(x + r * .16, y - r * .02); g.scale(1, .24); let q = g.createRadialGradient(0, 0, 0, 0, 0, r * 1.25); q.addColorStop(0, 'rgba(38,18,8,.42)'); q.addColorStop(.45, 'rgba(38,18,8,.2)'); q.addColorStop(1, 'rgba(38,18,8,0)'); g.fillStyle = q; g.beginPath(); g.arc(0, 0, r * 1.25, 0, 7); g.fill();
    q = g.createRadialGradient(-r * .16, 0, 0, -r * .16, 0, r * .62); q.addColorStop(0, 'rgba(24,10,4,.5)'); q.addColorStop(1, 'rgba(24,10,4,0)'); g.fillStyle = q; g.beginPath(); g.arc(-r * .16, 0, r * .62, 0, 7); g.fill(); g.restore(); };
  // même lumière sur le décor et les personnages : chaude en haut à gauche, plus profonde en bas à droite
  const lumiere = g => { g.save(); g.globalCompositeOperation = 'soft-light'; const q = g.createLinearGradient(120, 0, 1160, 720); q.addColorStop(0, 'rgba(255,232,190,.42)'); q.addColorStop(.5, 'rgba(255,214,170,.12)'); q.addColorStop(1, 'rgba(70,36,40,.34)'); g.fillStyle = q; g.fillRect(0, 0, 1280, 720); g.restore(); };
  // rangées de clients : au fond sur l'estrade, puis devant ; mêmes distances que dans Blender
  const S1 = [434, .652], S2 = [540, .795], SIEGES = [[915, ...S1], [1105, ...S1], [1010, ...S1], [1200, ...S1], [962, ...S2], [1166, ...S2], [1064, ...S2], [1262, ...S2]];
  window.Salle = { charge, pret, salle, cuisine, porte, calque, meubles, ombre, lumiere, SIEGES, url: id => DIR + 'i-' + id + '.webp' };
})();
