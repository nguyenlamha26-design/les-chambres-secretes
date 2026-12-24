// Décors 3D des jeux d'évasion : images rendues dans Blender (outils/evasion3d.py), animées et mises à jour selon la partie.
// Tant que les images d'une pièce ne sont pas chargées (ou si l'une manque), l'ancien décor dessiné reste affiché.
(() => {
  'use strict';
  const W = 1600, H = 900, { TAU, R, mod, lg, rg, glow, flick, dust, uvLamp, uvText, lightning } = window.SK, DIR = 'decors3d/evasion/';
  const plein = (c, i) => c.drawImage(i, 0, 0, W, H);
  const zone = (c, i, r) => c.drawImage(i, r[0], r[1], r[2], r[3]);
  const ombre = (c, a) => { c.fillStyle = rg(c, W / 2, H / 2, 1000, 0, 'rgba(0,0,0,0)', .6, 'rgba(0,0,0,0)', 1, `rgba(4,6,18,${a})`); c.fillRect(0, 0, W, H); };
  const ajoute = (c, a, f) => { c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = a; f(); c.restore(); };

  // nuit d'orage derrière une fenêtre dont les vitres sont vides dans l'image
  function orage(c, t, x, y, w, h, fl) {
    c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
    c.fillStyle = lg(c, 0, y, 0, y + h, 0, '#2b467f', .7, '#1a2c57', 1, '#14213f'); c.fillRect(x, y, w, h);
    glow(c, x + w * .74, y + h * .24, 170, '#b9cfff', .55); c.fillStyle = '#f2f6ff'; c.beginPath(); c.arc(x + w * .74, y + h * .24, 33, 0, TAU); c.fill();
    for (let i = 0; i < 6; i++) { const nx = x + mod(R(i) * 700 + t * (6 + i * 2), 700) - 140, ny = y + 55 + i * 27; const g = c.createRadialGradient(nx, ny, 0, nx, ny, 150); g.addColorStop(0, 'rgba(30,44,84,.85)'); g.addColorStop(1, 'rgba(30,44,84,0)'); c.save(); c.translate(0, ny * .68); c.scale(1, .32); c.fillStyle = g; c.fillRect(nx - 150, ny - 150, 300, 300); c.restore(); }
    for (const [k, col, b] of [[1, '#101b36', 95], [2, '#0a1226', 52]]) { c.fillStyle = col; c.beginPath(); c.moveTo(x, y + h); for (let i = 0; i <= w + 24; i += 24) c.quadraticCurveTo(x + i - 12, y + h - b - 34 - R(i * k) * 26, x + i, y + h - b - R(i + k) * 18 - Math.sin(t * .8 + i * .02) * 2); c.lineTo(x + w + 24, y + h); c.fill(); }
    if (fl) { c.fillStyle = `rgba(225,234,255,${fl * .75})`; c.fillRect(x, y, w, h); }
    c.strokeStyle = 'rgba(200,220,255,.34)'; c.lineWidth = 1.5; c.beginPath();
    for (let i = 0; i < 90; i++) { const px = x - 40 + mod(R(i) * (w + 80) - t * 90, w + 80), py = y + mod(R(i + 7) * h + t * (760 + R(i + 3) * 420), h); c.moveTo(px, py); c.lineTo(px - 6, py + 26); }
    c.stroke();
    for (let i = 0; i < 26; i++) { const px = x + 14 + R(i + 80) * (w - 28) + Math.sin(t + i) * 2, py = y + mod(R(i + 90) * h + t * (8 + R(i + 2) * 28), h), r = 2 + R(i) * 2; c.fillStyle = 'rgba(205,222,255,.3)'; c.beginPath(); c.ellipse(px, py, r, r * 1.4, 0, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.arc(px - r * .3, py - r * .4, r * .3, 0, TAU); c.fill(); }
    c.restore();
  }
  // texte illisible à la craie : le vrai texte s'ouvre en touchant le tableau
  let craie = null;
  function tableau(c) {
    if (!craie) {
      craie = document.createElement('canvas'); craie.width = 620; craie.height = 320; const g = craie.getContext('2d'); g.translate(-185, -155);
      for (let i = 0; i < 7; i++) { g.fillStyle = `rgba(255,255,255,${.012 + R(i) * .022})`; g.beginPath(); g.ellipse(260 + R(i + 3) * 460, 210 + R(i + 6) * 200, 80 + R(i) * 80, 22 + R(i + 1) * 26, R(i) * 3, 0, TAU); g.fill(); }
      g.lineCap = g.lineJoin = 'round'; g.strokeStyle = '#ffe48a'; g.lineWidth = 3.4; g.beginPath(); g.moveTo(232, 200); g.quadraticCurveTo(350, 195, 474, 199); g.stroke();
      g.strokeStyle = '#f4f7ee'; g.lineWidth = 2.6;
      for (let r = 0; r < 6; r++) { let x = 232; while (x < 730 - R(r) * 160) { const n = 2 + Math.floor(R(x + r) * 5); g.beginPath(); g.moveTo(x, 232 + r * 38); for (let k = 0; k < n; k++) { const u = 5 + R(x + k) * 14; g.quadraticCurveTo(x + 2, 232 + r * 38 - u, x + 6, 232 + r * 38 - u * .5); g.quadraticCurveTo(x + 7, 232 + r * 38 + 2, x + 11, 232 + r * 38 - 1); x += 11; } g.stroke(); x += 13; } }
      g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(0,0,0,${.3 + R(i) * .5})`; g.fillRect(190 + R(i + 1) * 600, 160 + R(i + 2) * 310, 1.6, 1.6); }
    }
    c.save(); c.globalAlpha = .82; c.drawImage(craie, 185, 155); c.restore();
  }

  const LIVRES = ['red', 'orange', 'yellow', 'green', 'blue', 'indigo', 'violet', 'brown', 'black', 'pink', 'white'];
  const D = {
    classA: { img: ['classA', 'classA-eclair', 'classA-tiroir', 'classA-lampe'], vie(c, t, st, I) {
      const fl = lightning(t), f = flick(t * .35, 2);
      c.fillStyle = '#0b1122'; c.fillRect(0, 0, W, H); orage(c, t, 985, 95, 430, 400, fl); plein(c, I['classA']); { const i = I['classA'], k = i.naturalWidth / W; c.drawImage(i, 1194 * k, 283 * k, 12 * k, 11 * k, 1194, 270, 12, 11); } tableau(c);
      if (st.f.drawer) zone(c, I['classA-tiroir'], [180, 700, 440, 200]);
      const pres = st.held === 'uv' ? Math.max(0, 1 - Math.hypot(st.mx - 895, st.my - 265) / 170) : 0;
      if (st.f.uvPoster || pres) uvText(c, '▲ ' + st.code['▲'], 895, 336, st.f.uvPoster ? 1 : pres);
      const a = .06 * Math.sin(t * 1.2), lx = 600 - Math.sin(a) * 152, ly = Math.cos(a) * 152;
      c.save(); c.translate(600, 0); c.rotate(a); c.drawImage(I['classA-lampe'], -80, 0, 160, 185); c.restore();
      ajoute(c, .1 * f, () => { c.fillStyle = rg(c, lx, ly, 640, 0, '#ffdca6', 1, 'rgba(0,0,0,0)'); c.beginPath(); c.moveTo(lx - 50, ly); c.lineTo(lx + 50, ly); c.lineTo(lx + 400, 820); c.lineTo(lx - 400, 820); c.fill(); });
      glow(c, lx, ly, 95, '#ffe0ad', .5 * f);
      if (fl) ajoute(c, Math.min(1, fl), () => plein(c, I['classA-eclair']));
      glow(c, 1250, 716, 46, '#fff1b0', .18 + .2 * Math.sin(t * 2.6));
      dust(c, t, 26, lx - 300, 160, 600, 480, '#ffe6b8'); ombre(c, .42); uvLamp(c, st);
    } },
    classB: { img: ['classB', 'classB-livres', 'classB-secret'], vie(c, t, st, I) {
      plein(c, I['classB']); const Z = [232, 428, 256, 122], s = st.v.shelf || LIVRES;
      if (st.f.pz_books) zone(c, I['classB-secret'], Z);
      else { // les livres de l'énigme, dans l'ordre tiré au sort pour cette partie
        const im = I['classB-livres'], k = im.naturalWidth / Z[2], w = 242 / s.length;
        s.forEach((n, i) => { const q = LIVRES.indexOf(n); if (q < 0) return; const h = [30, 22, 14.2, 26.2, 18.2][q % 5];   // seulement le livre, pas l'ombre de son voisin
          c.drawImage(im, (10.3 + q * 21.8) * k, h * k, 20.7 * k, (114 - h) * k, 236 + i * w, Z[1] + h, w * .97, 114 - h); });
      }
      const cx = 800, cy = 230; let hh = 6, mm = 0, ss = 0;
      if (st.f.pz_clock) { const tot = st.v.cm + t / 60; hh = st.v.ch + tot / 60; mm = tot % 60; ss = t % 60; }
      const aig = (a, l, w, col) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(cx - Math.sin(a) * 9, cy + Math.cos(a) * 9); c.lineTo(cx + Math.sin(a) * l, cy - Math.cos(a) * l); c.stroke(); };
      c.save(); c.shadowColor = 'rgba(40,25,10,.45)'; c.shadowBlur = 5; c.shadowOffsetX = 2; c.shadowOffsetY = 4;
      aig((st.f.pz_clock ? hh % 12 : 6) * TAU / 12, 37, 7, '#2a2130'); aig(mm * TAU / 60, 58, 4.5, '#2a2130'); if (st.f.pz_clock) aig(ss * TAU / 60, 63, 1.8, '#d8342c');
      c.fillStyle = '#d9a441'; c.beginPath(); c.arc(cx, cy, 6.5, 0, TAU); c.fill(); c.restore();
      dust(c, t, 22, 300, 100, 1000, 600, '#ffe6b8'); ombre(c, .42); uvLamp(c, st);
    } },
    classC: { img: ['classC', 'classC-lum', 'classC-casier', 'classC-casier-lum', 'classC-poche', 'classC-poche-lum'], vie(c, t, st, I) {
      const on = !!st.f.lights, s = on ? '-lum' : ''; plein(c, I['classC' + s]);
      if (st.f.pz_locker) zone(c, I['classC-casier' + s], [50, 170, 340, 640]);
      if (st.f.pocket) zone(c, I['classC-poche' + s], [1024, 340, 100, 150]);
      c.fillStyle = '#07391a'; c.fillRect(764, 92, 15, 20); c.fillStyle = '#d9ffe6'; c.fillRect(767, 95, 9, 17); c.fillStyle = '#07391a'; c.beginPath(); for (const [x, y] of [[704, 99], [738, 99], [738, 92], [755, 102], [738, 112], [738, 105], [704, 105]]) c.lineTo(x, y); c.fill();   // flèche vers la porte
      if (!on) glow(c, 740, 102, 190 + 6 * Math.sin(t * 2), '#3dff7a', .2);
      const vx = 740 + Math.sin(t * .35) * 150; if (!on) { c.save(); c.beginPath(); c.rect(663, 180, 154, 170); c.clip(); glow(c, vx, 300, 90, '#ffd9a0', .4); c.restore(); }   // quelqu'un bouge derrière la porte
      for (let k = 0; k < 4; k++) { const v = on || k === 1, x = 930 + (k % 2) * 30, y = 395 + Math.floor(k / 2) * 34; c.fillStyle = v ? '#5dff94' : '#ff5a5a'; c.beginPath(); c.arc(x, y, 5.5, 0, TAU); c.fill(); glow(c, x, y, 18, v ? '#4dff88' : '#ff4d4d', .45); }
      if (on) { c.fillStyle = '#7ae0ff'; c.font = 'bold 13px Consolas, monospace'; c.textAlign = 'center'; c.fillText('♪ 120', 1345, 610); c.textAlign = 'left'; glow(c, 1345, 605, 55, '#7ae0ff', .25); }
      dust(c, t, 18, 0, 100, W, 600, '#d8e4ff'); ombre(c, on ? .3 : .4); uvLamp(c, st);
    } }
  };

  const etat = {}, est = window.Photos && window.Photos.est;
  for (const [id, d] of Object.entries(D)) {
    const vieux = window.Scenes[id], I = {}; let reste = d.img.length, lance = false;
    d.charge = () => { if (lance) return; lance = true; for (const n of d.img) { const i = new Image(); i.decoding = 'async'; i.onload = () => { I[n] = i; if (!--reste) { etat[id] = 1; if (window.Photos.pret) window.Photos.pret(id); } }; i.src = DIR + n + '.webp'; } };
    window.Scenes[id] = (c, t, st) => {
      d.charge(); if (!etat[id]) return vieux(c, t, st);
      const m = id.slice(0, -1); if (st.v && st.v.shelf) for (const k in D) if (k.startsWith(m)) D[k].charge();   // prépare les pièces voisines
      c.imageSmoothingQuality = 'high'; d.vie(c, t, st, I);
    };
  }
  window.Photos.est = id => !!etat[id] || est(id);
})();
