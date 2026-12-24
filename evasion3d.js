// Décors 3D des jeux d'évasion : images rendues dans Blender (outils/evasion3d.py), animées et mises à jour selon la partie.
// Tant que les images d'une pièce ne sont pas chargées (ou si l'une manque), l'ancien décor dessiné reste affiché.
(() => {
  'use strict';
  const W = 1600, H = 900, { TAU, R, mod, lg, rg, glow, flick, dust, flame, OCT, uvLamp, uvText, lightning } = window.SK, DIR = 'decors3d/evasion/';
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

  // temple : flammes, rayon de soleil, lucioles
  const torche = (c, t, x, y, g) => { const f = flick(t, g); flame(c, t + g * 1.7, x, y + 26, .95); glow(c, x, y - 6, 420, '#ff7a1f', .2 * f); glow(c, x, y, 85, '#ffd27a', .65 * f); };
  const rayon = (c, t, p) => ajoute(c, .1 + .025 * Math.sin(t * .5), () => { c.fillStyle = lg(c, p[0][0], 0, p[3][0] + 100, 800, 0, '#fff1c0', 1, 'rgba(0,0,0,0)'); c.beginPath(); p.forEach(q => c.lineTo(...q)); c.fill(); });
  const lucioles = (c, t, n) => { for (let i = 0; i < n; i++) glow(c, W * (.5 + .47 * Math.sin(t * .11 * (1 + R(i)) + i * 2.1)), H * (.5 + .4 * Math.sin(t * .13 * (1 + R(i + 5)) + i)), 14, '#c8ff7a', Math.max(0, Math.sin(t * 1.5 + i * 1.7)) * .9); };

  // station : espace étoilé (et Terre) derrière les hublots
  function espace(c, t, x, y, w, h, terre) {
    c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.fillStyle = '#02030a'; c.fillRect(x, y, w, h); glow(c, x + w * .22, y + h * .25, w * .43, '#5b3fa8', .26); glow(c, x + w * .82, y + h * .16, w * .3, '#27508f', .24);
    for (let i = 0; i < (terre ? 130 : 46); i++) { const s = R(i + 5), v = terre ? 1.5 + R(i + 3) * 4 : 12; c.fillStyle = `rgba(255,255,255,${.35 + .6 * Math.abs(Math.sin(t * (1 + s * 2) + i))})`; c.beginPath(); c.arc(x + mod(R(i) * w - t * v, w), y + R(i + 200) * h, .6 + s * 1.1, 0, TAU); c.fill(); }
    if (terre) {
      const ex = 540, ey = 740, er = 440; glow(c, ex, ey, er + 46, '#58b8ff', .55); c.save(); c.beginPath(); c.arc(ex, ey, er, 0, TAU); c.clip();
      c.fillStyle = rg(c, ex - 120, ey - 330, 620, 0, '#7fd0ff', .3, '#2f86de', .75, '#0e3f8c', 1, '#062052'); c.fillRect(ex - er, ey - er, er * 2, er * 2);
      for (let i = 0; i < 9; i++) {          // continents découpés
        const X = ex - er + mod(R(i + 300) * 1100 + t * 7, 1100) - 100, Y = ey - er + 46 + R(i + 310) * 150, a = 52 + R(i + 320) * 60, b = 16 + R(i + 330) * 22;
        for (const [k, col] of [[1.12, 'rgba(120,200,215,.35)'], [1, i % 3 ? '#5f9a55' : '#b59a5e'], [.6, i % 3 ? '#7db068' : '#cdb57c']]) { c.fillStyle = col; c.beginPath(); for (let q = 0; q < 16; q++) { const u = q * TAU / 16, z = k * (.72 + R(i * 17 + q) * .5); c.lineTo(X + Math.cos(u) * a * z, Y + Math.sin(u) * b * z); } c.fill(); }
      }
      for (let i = 0; i < 18; i++) { const X = ex - er + mod(R(i + 400) * 1200 + t * 13, 1200) - 150, Y = ey - er + 10 + R(i + 410) * 190; c.fillStyle = `rgba(255,255,255,${.22 + R(i) * .3})`; for (let q = 0; q < 4; q++) { c.beginPath(); c.ellipse(X + q * 34 - 50, Y + Math.sin(q * 2 + i) * 7, 30 + R(i + q) * 34, 4 + R(i + q + 9) * 7, .12, 0, TAU); c.fill(); } }
      c.fillStyle = lg(c, 600, 0, 900, 0, 0, 'rgba(0,0,12,0)', 1, 'rgba(0,0,12,.9)'); c.fillRect(ex - er, ey - er, er * 2, er * 2); c.restore();
      ajoute(c, 1, () => { c.strokeStyle = 'rgba(130,210,255,.5)'; c.lineWidth = 5; c.beginPath(); c.arc(ex, ey, er + 2, Math.PI * 1.15, Math.PI * 1.75); c.stroke(); });
    }
    c.fillStyle = 'rgba(255,255,255,.05)'; c.beginPath(); c.moveTo(x + w * .14, y); c.lineTo(x + w * .3, y); c.lineTo(x + w * .05, y + h); c.lineTo(x - w * .1, y + h); c.fill(); c.restore();
  }
  const cran = (c, s, x, y, q, col, al = 'center') => { c.save(); c.textAlign = al; c.font = `bold ${q}px Consolas, monospace`; c.fillStyle = col; c.shadowColor = col; c.shadowBlur = 10; c.fillText(s, x, y); c.restore(); };

  // roulis : toute la cabine penche doucement avec la houle
  const roulis = (c, t) => { const r = Math.sin(t * .7) * .014; c.fillStyle = '#0b0705'; c.fillRect(0, 0, W, H); c.save(); c.translate(W / 2, H / 2); c.rotate(r); c.scale(1.05, 1.05); c.translate(-W / 2, -H / 2); return r; };
  // la mer, la lune et le phare (qui clignote en morse) derrière le hublot
  function mer(c, t, px, py, pr, rock, morse) {
    c.save(); c.beginPath(); c.arc(px, py, pr, 0, TAU); c.clip();
    c.fillStyle = lg(c, 0, py - pr, 0, py + pr, 0, '#142350', .5, '#37578c', .56, '#5274a4', 1, '#123050'); c.fillRect(px - pr, py - pr, pr * 2, pr * 2);
    c.translate(px, py); c.rotate(-rock * 6);
    for (let i = 0; i < 34; i++) { c.fillStyle = `rgba(255,255,255,${.3 + .5 * Math.abs(Math.sin(t * 1.3 + i * 2.2))})`; c.beginPath(); c.arc(-190 + R(i) * 380, -190 + R(i + 11) * 180, .8 + R(i + 5) * .9, 0, TAU); c.fill(); }
    glow(c, 80, -85, 90, '#dfe8ff', .6); c.fillStyle = rg(c, 74, -91, 30, 0, '#ffffff', 1, '#d3def8'); c.beginPath(); c.arc(80, -85, 21, 0, TAU); c.fill();
    const hz = 22 + Math.sin(t * .7 + 1) * 16;
    c.fillStyle = lg(c, -150, hz - 30, -30, hz, 0, '#22385c', 1, '#101d36'); c.beginPath(); c.moveTo(-160, hz + 4); c.bezierCurveTo(-130, hz - 26, -100, hz - 20, -84, hz - 21); c.bezierCurveTo(-60, hz - 22, -40, hz - 4, -22, hz + 4); c.fill();
    c.fillStyle = lg(c, -93, 0, -73, 0, 0, '#ffffff', .6, '#dfe5f2', 1, '#93a1bd'); c.beginPath(); c.moveTo(-94, hz - 18); c.lineTo(-72, hz - 18); c.lineTo(-77, hz - 78); c.lineTo(-89, hz - 78); c.fill();
    c.fillStyle = '#d8453a'; for (const [y, w] of [[-34, 10], [-56, 8.2]]) c.fillRect(-83 - w, hz + y, w * 2, 11);
    c.fillStyle = morse ? '#fffbe0' : '#47536e'; c.fillRect(-90, hz - 90, 14, 12); c.fillStyle = '#b3322c'; c.beginPath(); c.moveTo(-93, hz - 90); c.lineTo(-83, hz - 101); c.lineTo(-73, hz - 90); c.fill(); c.fillRect(-92, hz - 79, 18, 3);
    if (morse) {
      ajoute(c, .32, () => { c.fillStyle = lg(c, -83, 0, 200, 0, 0, '#fff4c8', 1, 'rgba(0,0,0,0)'); c.beginPath(); c.moveTo(-83, hz - 84); c.lineTo(200, hz - 150); c.lineTo(200, hz - 10); c.fill(); });
      glow(c, -83, hz - 84, 130, '#fff2c0', .95); glow(c, -83, hz - 84, 30, '#ffffff', 1);
    } else glow(c, -83, hz - 84, 16, '#fff2c0', .18);
    for (let k = 0; k < 6; k++) {
      c.fillStyle = `rgb(${46 - k * 5},${104 - k * 12},${146 - k * 14})`; c.beginPath(); c.moveTo(-220, 260);
      const v = x => hz + k * 22 + Math.sin(x * .03 * (1 + k * .15) + t * (1.1 + k * .28) + k * 1.7) * (3 + k * 2.6);
      for (let x = -220; x <= 220; x += 10) c.lineTo(x, v(x)); c.lineTo(220, 260); c.fill();
      c.strokeStyle = `rgba(200,225,250,${.28 - k * .03})`; c.lineWidth = 1.6; c.beginPath(); for (let x = -220; x <= 220; x += 10) c.lineTo(x, v(x)); c.stroke();
    }
    ajoute(c, 1, () => { c.fillStyle = '#dbe6ff'; for (let i = 0; i < 22; i++) { c.globalAlpha = .1 + .4 * Math.abs(Math.sin(t * 3 + i * 1.9)); c.beginPath(); c.ellipse(70 + (R(i) - .5) * 60 * (1 + i * .08), hz + 9 + i * 6, 5 + R(i + 4) * 9, 1.3, 0, 0, TAU); c.fill(); } });
    c.restore();
    ajoute(c, .13, () => { c.strokeStyle = '#fff'; c.lineWidth = 15; c.lineCap = 'round'; c.beginPath(); c.arc(px, py, pr - 28, Math.PI * 1.1, Math.PI * 1.42); c.stroke(); });
  }
  function carteMarine(c, st) {
    const m = st.v.map; if (!m) return; const n = m.n, gx = 190, gy = 170, cs = Math.min(440 / n, 300 / n), L = cs * n;
    c.save(); c.beginPath(); c.rect(gx, gy, L, L); c.clip(); c.globalAlpha = .88; c.fillStyle = '#8fbcc4'; c.fillRect(gx, gy, L, L);
    for (let i = 0; i < 5; i++) { const x = gx + R(i + 70) * L, y = gy + R(i + 71) * L, q = 18 + R(i) * 26; for (const [k, col] of [[1.35, '#a9d0d0'], [1, '#cfae72']]) { c.fillStyle = col; c.beginPath(); for (let a = 0; a < 12; a++) { const u = a * TAU / 12, z = q * k * (.8 + R(i * 13 + a) * .45); c.lineTo(x + Math.cos(u) * z * 1.25, y + Math.sin(u) * z); } c.fill(); } }
    c.restore();
    c.strokeStyle = 'rgba(80,55,30,.5)'; c.lineWidth = 1.2; c.beginPath(); for (let i = 0; i <= n; i++) { c.moveTo(gx + i * cs, gy); c.lineTo(gx + i * cs, gy + L); c.moveTo(gx, gy + i * cs); c.lineTo(gx + L, gy + i * cs); } c.stroke();
    const [sr, sc] = m.start, x = gx + sc * cs + cs / 2, y = gy + sr * cs + cs / 2, u = cs / 60;   // le phare entouré de rouge
    c.save(); c.translate(x, y); c.scale(u, u); c.fillStyle = '#fbf6ea'; c.strokeStyle = '#5a3a20'; c.lineWidth = 2; c.beginPath(); c.moveTo(-8, 18); c.lineTo(8, 18); c.lineTo(5, -10); c.lineTo(-5, -10); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#cf4436'; c.fillRect(-6.6, 3, 13.2, 6); c.beginPath(); c.moveTo(-8, -10); c.lineTo(0, -20); c.lineTo(8, -10); c.closePath(); c.fill(); c.stroke(); c.restore();
    c.strokeStyle = '#c0392b'; c.lineWidth = 3; c.beginPath(); c.arc(x, y, cs * .47, 0, TAU); c.stroke();
    if (st.f.pz_map) { const [er, ec] = m.end, X = gx + ec * cs, Y = gy + er * cs; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(X + 9, Y + 9); c.lineTo(X + cs - 9, Y + cs - 9); c.moveTo(X + cs - 9, Y + 9); c.lineTo(X + 9, Y + cs - 9); c.stroke(); }
    c.save(); c.translate(590, 420); for (let i = 0; i < 8; i++) { const l = i % 2 ? 24 : 42; c.fillStyle = '#7a5230'; c.beginPath(); c.moveTo(0, -l); c.lineTo(6, -7); c.lineTo(0, 0); c.fill(); c.fillStyle = '#c9a56a'; c.beginPath(); c.moveTo(0, -l); c.lineTo(-6, -7); c.lineTo(0, 0); c.fill(); c.rotate(TAU / 8); } c.restore();
    c.fillStyle = '#6b4a2a'; c.font = 'bold 18px Georgia'; c.textAlign = 'center'; c.fillText('N', 590, 372); c.textAlign = 'left';
  }
  const aiguille = (c, x, y, a, l, col, l2, col2) => { c.save(); c.translate(x, y); c.rotate(a); c.shadowColor = 'rgba(40,20,5,.5)'; c.shadowBlur = 4; c.shadowOffsetY = 3; c.fillStyle = col; c.beginPath(); c.moveTo(0, -l); c.lineTo(5.5, 0); c.lineTo(-5.5, 0); c.fill(); c.fillStyle = col2; c.beginPath(); c.moveTo(0, l2); c.lineTo(5.5, 0); c.lineTo(-5.5, 0); c.fill(); c.fillStyle = '#e0b050'; c.beginPath(); c.arc(0, 0, 5, 0, TAU); c.fill(); c.restore(); };

  // ville : flocons, ciel d'hiver
  function flocons(c, t, n, x, y, w, h, a = .85) {
    c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.fillStyle = '#fff';
    for (let i = 0; i < n; i++) { const p = R(i + 5), sp = 18 + p * 46, u = x + mod(R(i) * w + Math.sin(t * .7 + i) * 16 + t * (5 + p * 10), w), v = y + mod(R(i + 7) * h + t * sp, h); c.globalAlpha = a * (.35 + p * .6); c.beginPath(); c.arc(u, v, .9 + p * 2.3, 0, TAU); c.fill(); }
    c.restore();
  }
  function cielHiver(c, t, h) {
    c.fillStyle = lg(c, 0, 0, 0, h, 0, '#0a1230', 1, '#2b3c74'); c.fillRect(0, 0, W, h);
    for (let i = 0; i < 70; i++) { c.fillStyle = `rgba(255,255,255,${.25 + .55 * Math.abs(Math.sin(t * .7 + i))})`; c.fillRect(R(i) * W, R(i + 9) * h * .8, 2, 2); }
    glow(c, 1490, 34, 130, '#cfdcff', .5); c.fillStyle = '#f4f7ff'; c.beginPath(); c.arc(1490, 34, 21, 0, TAU); c.fill();
  }
  const COMM = ['ludo', 'bake', 'book', 'flow', 'hard', 'phar'];
  function rue(c, t, st, I, cote) {
    const nom = cote ? 'cityC' : 'cityB', libre = st.f.map && st.v.street; cielHiver(c, t, 200); plein(c, I[nom + (libre ? '-libre' : '')]);
    for (let k = 0; k < 3; k++) {
      const l = k + 3 * cote, x = 80 + 500 * k;
      if (libre) { const s = COMM[st.v.street.L.indexOf(l)], i = I['cityS-' + s], q = i.naturalWidth / 420;      // enseigne puis vitrine
        const part = (a, b, w, h) => c.drawImage(i, a * q, b * q, w * q, h * q, x + 10 + a, 136 + b, w, h);
        c.save(); if (!cote && k === 1) { c.beginPath(); c.rect(0, 0, W, 461); c.rect(0, 461, 674, 200); c.clip(); } part(0, 0, 420, 128); part(10, 136, 264, 272); c.restore();
        glow(c, x + 151, 400, 230, '#ffc070', .1 + .02 * Math.sin(t * 1.3 + k)); if (s === 'phar') glow(c, x + 220, 205, 110, '#58ffa0', .25 + .15 * Math.sin(t * 2.4)); }
      if (l !== 1 && l !== 3 && l !== 4) for (let n = 0; n < 7; n++) { const u = mod(t * .11 + n / 7, 1); glow(c, x + 326 + Math.sin(u * 5 + l) * 10 + u * 26, 44 - u * 80, 14 + u * 34, '#c9d4ee', .26 * (1 - u)); }
      if (libre) for (let n = 0; n < 12; n++) { const v = .5 + .5 * Math.sin(t * 2.6 + n * 1.9 + k); glow(c, 800 + (x + 26 + n * 35.3 - 800) * 1.044, 139, 20, ['#ff5a4a', '#ffd24a', '#5affa0', '#5ab4ff'][n % 4], .25 + .7 * v); }
    }
    for (const [x, i] of [[580, 0], [1090, 1]]) { const f = flick(t * .2, i); glow(c, x, 240, 300, '#ffd890', .22 * f); glow(c, x, 240, 46, '#fff3c4', .7 * f); }
    flocons(c, t, 230, 0, 0, W, H, .9); ombre(c, .45);
  }

  // maison des lanternes : lanternes de soie qui se balancent, carpes
  const SOIES = ['ronde', 'goutte', 'losange', 'lotus', 'etoile', 'carpe', 'eteinte'], TEINTES = { ronde: '#ff5a3a', goutte: '#ffc04a', losange: '#5affb8', lotus: '#ff8ab8', etoile: '#ff5a3a', carpe: '#ff9a4a' };
  function lampion(c, I, k, x, y, s, t, i) {
    const a = Math.sin(t * 1.1 + i * 1.7) * .055 + Math.sin(t * .43 + i) * .03, yy = y + Math.cos(a) * 138 * s, xx = x - Math.sin(a) * 138 * s;
    c.save(); c.translate(x, y); c.rotate(a); c.drawImage(I['lanternS-' + k], -120 * s, -12 * s, 240 * s, 340 * s); c.restore();
    if (k !== 'eteinte') { const f = flick(t * .6, i); glow(c, xx, yy, 62 * s, '#ffd890', .5 * f); glow(c, xx, yy, 200 * s, TEINTES[k], .24 * f); }
  }
  function carpe(c, x, y, a, l, t, i, col, tache) {      // vue de dessus, le corps ondule
    const P = []; for (let n = 0; n <= 10; n++) { const u = n / 10; P.push([(.42 - u) * l, Math.sin(t * 5 + i - u * 4.5) * l * .07 * (.25 + u)]); }
    c.save(); c.translate(x, y); c.scale(1, .55); c.rotate(a); c.fillStyle = tache; c.globalAlpha *= .8; c.beginPath(); c.ellipse(l * .12, l * .15, l * .13, l * .05, .9, 0, TAU); c.ellipse(l * .12, -l * .15, l * .13, l * .05, -.9, 0, TAU); c.fill();
    const q = P[10]; c.beginPath(); c.moveTo(q[0] + 4, q[1]); c.quadraticCurveTo(q[0] - l * .12, q[1] - l * .13, q[0] - l * .24, q[1] - l * .1); c.lineTo(q[0] - l * .13, q[1]); c.lineTo(q[0] - l * .24, q[1] + l * .1); c.quadraticCurveTo(q[0] - l * .12, q[1] + l * .13, q[0] + 4, q[1]); c.fill(); c.globalAlpha /= .8;
    const r = [.07, .115, .13, .13, .12, .105, .085, .065, .048, .034, .02]; c.fillStyle = col; c.beginPath(); P.forEach((p, n) => c.lineTo(p[0], p[1] - r[n] * l)); [...P].reverse().forEach((p, n) => c.lineTo(p[0], p[1] + r[10 - n] * l)); c.fill(); c.beginPath(); c.arc(P[0][0], P[0][1], l * .07, 0, TAU); c.fill();
    c.fillStyle = tache; for (const [n, k] of [[1, .8], [4, .95], [7, 1]]) { c.beginPath(); c.ellipse(P[n][0], P[n][1], l * .075, r[n] * l * k, 0, 0, TAU); c.fill(); } c.fillStyle = '#1a1416'; for (const s of [-1, 1]) { c.beginPath(); c.arc(P[0][0] + l * .01, P[0][1] + s * l * .055, l * .014, 0, TAU); c.fill(); } c.restore();
  }

  // train : la campagne sous la tempête, vue par les fenêtres
  function tempete(c, t, x, y, w, h, n, poteaux) {
    c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.fillStyle = lg(c, 0, y, 0, y + h, 0, '#0e1a40', .6, '#2c4078', 1, '#5a6ea6'); c.fillRect(x, y, w, h);
    for (let i = 0; i < 6; i++) { const u = x - 200 + mod(R(i) * w + t * (14 + i * 4), w + 400), v = y + 20 + R(i + 2) * h * .5, g = c.createRadialGradient(0, 0, 0, 0, 0, 170); g.addColorStop(0, 'rgba(120,140,195,.35)'); g.addColorStop(1, 'rgba(120,140,195,0)'); c.save(); c.translate(u, v); c.scale(1.4, .3); c.fillStyle = g; c.fillRect(-170, -170, 340, 340); c.restore(); }
    const sol = (k, u) => y + h * (.74 + k * .1) - Math.sin(u * .006 + k * 2.1) * 13 - Math.sin(u * .013 + k) * 5;
    for (let k = 0; k < 3; k++) {
      if (k < 2) for (let i = 0; i < w / 42; i++) if (R(i * 3 + k) > .35) { const u = x + i * 42 + R(i + k) * 26, v = sol(k, u) + 5, s = (14 + R(i + 5) * 16) * (1 + k * .5); for (let q = 0; q < 3; q++) { const b = v - q * s * .5, l = s * (.62 - q * .14); c.fillStyle = ['#1c2c56', '#16244a'][k]; c.beginPath(); c.moveTo(u - l, b); c.lineTo(u, b - s * .95); c.lineTo(u + l, b); c.fill(); c.fillStyle = 'rgba(214,226,250,.75)'; c.beginPath(); c.moveTo(u - l * .45, b - s * .48); c.lineTo(u, b - s * .95); c.lineTo(u + l * .45, b - s * .48); c.fill(); } }
      if (k === 1) { const u = x + w * .72, v = sol(1, u) + 4; c.fillStyle = '#2b2f52'; c.fillRect(u - 21, v - 25, 42, 27); c.fillStyle = '#e6edfb'; c.beginPath(); c.moveTo(u - 28, v - 23); c.lineTo(u, v - 45); c.lineTo(u + 28, v - 23); c.fill(); c.fillStyle = '#ffc766'; c.fillRect(u - 13, v - 18, 10, 11); c.fillRect(u + 4, v - 18, 10, 11); glow(c, u, v - 12, 55, '#ffbe5a', .5); }
      c.fillStyle = lg(c, 0, y + h * .6, 0, y + h, 0, ['#8fa3d2', '#b3c4e8', '#dbe6fa'][k], 1, ['#7488bd', '#92a6d4', '#b4c5ea'][k]); c.beginPath(); c.moveTo(x, y + h); for (let u = x; u <= x + w + 12; u += 12) c.lineTo(u, sol(k, u)); c.lineTo(x + w + 12, y + h); c.fill();
    }
    c.lineCap = 'round'; for (const [i, u] of poteaux.entries()) { const b = sol(2, u) + 8, z = y + h * .2; c.strokeStyle = '#1a1c30'; c.lineWidth = 6; c.beginPath(); c.moveTo(u, b); c.lineTo(u, z - 12); c.stroke(); c.lineWidth = 5; c.beginPath(); c.moveTo(u - 26, z); c.lineTo(u + 26, z); c.stroke(); c.strokeStyle = '#eef4ff'; c.lineWidth = 3; c.beginPath(); c.moveTo(u - 26, z - 3); c.lineTo(u + 26, z - 3); c.stroke();
      const v = poteaux[i + 1] || x + w + 200; c.strokeStyle = 'rgba(20,24,46,.8)'; c.lineWidth = 1.6; c.beginPath(); for (const o of [-22, 22]) { c.moveTo(u + o, z - 5); c.quadraticCurveTo((u + v) / 2, z + 32 + Math.sin(t * 2.2 + i + o) * 4, v + o, z - 5); if (!i) { c.moveTo(u + o, z - 5); c.quadraticCurveTo(u - 130, z + 32 + Math.sin(t * 2.2 + o) * 4, u - 260, z - 5); } } c.stroke(); }
    c.strokeStyle = '#fff'; for (let i = 0; i < n; i++) { const p = R(i + 5), sp = 70 + p * 130, vent = 190 + p * 190 + Math.sin(t * .6) * 50, u = x - 20 + mod(R(i) * w + t * vent, w + 40), v = y + mod(R(i + 7) * h + t * sp + Math.sin(t * 1.3 + i) * 8, h); c.globalAlpha = .3 + p * .6; c.lineWidth = 1.2 + p * 3; c.beginPath(); c.moveTo(u, v); c.lineTo(u - 3 - p * 5, v - 1.5 - p * 2.4); c.stroke(); } c.globalAlpha = 1; c.restore();
  }
  function givre(c, x, y, w, h, k) {                       // fougères de givre dans les coins bas d'une vitre
    c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); for (const s of [0, 1]) { glow(c, x + s * w, y + h, 120, '#e8f2ff', .5); }
    c.strokeStyle = 'rgba(236,245,255,.55)'; for (let i = 0; i < 7; i++) { const s = i % 2, a = -Math.PI / 2 + (s ? -1 : 1) * (.15 + R(i + k) * .9), L = 50 + R(i * 3 + k) * 60, x0 = x + (s ? w - R(i + k * 2) * 60 : R(i + k * 2) * 60); for (let j = 1; j < 11; j++) { const u = j / 11, px = x0 + Math.cos(a) * L * u, py = y + h + Math.sin(a) * L * u, l = (1 - u) * 20; c.lineWidth = 1.5 * (1 - u) + .5; c.beginPath(); for (const e of [-1, 1]) { c.moveTo(px, py); c.lineTo(px + Math.cos(a + e * .8) * l, py + Math.sin(a + e * .8) * l); } c.stroke(); } c.lineWidth = 1.6; c.beginPath(); c.moveTo(x0, y + h); c.lineTo(x0 + Math.cos(a) * L, y + h + Math.sin(a) * L); c.stroke(); }
    c.fillStyle = '#eef4ff'; c.beginPath(); c.moveTo(x, y + h); c.lineTo(x, y + h - 16); for (let u = 0; u <= w; u += 20) c.lineTo(x + u, y + h - 7 - R(Math.floor(u / 40) + k) * 7 - 8 * Math.pow(Math.abs(u / w - .5) * 2, 3)); c.lineTo(x + w, y + h); c.fill(); c.restore();
  }
  const vapeur = (c, t, x, y, h, a, n = 4) => { for (let i = 0; i < n * 4; i++) { const u = mod(t * .16 + i / (n * 4), 1); glow(c, x + Math.sin(t * .8 + u * 5) * u * 16, y - u * h, 7 + u * 20, '#fff4e6', a * Math.min(1, u * 6) * (1 - u)); } };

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
    } },
    shipA: { img: ['shipA', 'shipA-lampe'], vie(c, t, st, I) {
      const r = roulis(c, t); mer(c, t, 1050, 300, 156, r, st.morse); plein(c, I['shipA']);
      const la = .15 * Math.sin(t * .7 + .6), f = flick(t, 1), lx = 470 - Math.sin(la) * 172, ly = 64 + Math.cos(la) * 172;
      aiguille(c, 925, 655, -r * 22 + Math.sin(t * 1.4) * .22 - .5, 35, '#cf3a34', 35, '#5b6478');
      c.save(); c.translate(470, 64); c.rotate(la); c.drawImage(I['shipA-lampe'], -70, -4, 140, 225); c.restore();
      glow(c, lx, ly, 560, '#ff9b3d', .13 * f); glow(c, lx, ly, 120, '#ffe2a8', .6 * f); glow(c, 130, 640, 90, '#ffc070', .3 * flick(t, 6)); glow(c, 1315, 656, 48, '#fff1b0', .15 + .2 * Math.sin(t * 2.4));
      c.restore(); dust(c, t, 22, lx - 320, 120, 640, 520, '#ffd9a0'); ombre(c, .42);
    } },
    shipB: { img: ['shipB', 'shipB-boite', 'shipB-tiroir'], vie(c, t, st, I) {
      roulis(c, t); plein(c, I['shipB']); carteMarine(c, st);
      if (st.f.box) zone(c, I['shipB-boite'], [1420, 270, 170, 150]);
      if (st.f.pz_drawer || st.f.pz_odd) zone(c, I['shipB-tiroir'], [700, 660, 380, 170]);
      aiguille(c, 980, 240, -1.6 + Math.sin(t * .5) * .08, 38, '#cf3a34', 14, '#cf3a34');
      const f = flick(t, 4); glow(c, 1120, 126, 420, '#ff9b3d', .11 * f); glow(c, 1120, 126, 80, '#ffe2a8', .5 * f);
      c.restore(); dust(c, t, 20, 700, 60, 700, 600, '#ffd9a0'); ombre(c, .42);
    } },
    shipC: { img: ['shipC', 'shipC-flotteur'], vie(c, t, st, I) {
      roulis(c, t); plein(c, I['shipC']); if (st.f.float) zone(c, I['shipC-flotteur'], [1290, 285, 130, 110]);
      const fl = (t % 9) < .5 ? Math.max(0, 1 - (t % 9) * 2) : 0; if (fl) { c.fillStyle = `rgba(225,234,255,${fl * .85})`; c.beginPath(); c.arc(800, 330, 50, 0, TAU); c.fill(); glow(c, 800, 330, 190, '#cfdcff', fl * .5); }
      const nx = 380 + Math.sin(t * .6) * (st.f.radio ? 4 : 60); c.strokeStyle = '#cf3a34'; c.lineWidth = 3.2; c.lineCap = 'round'; c.beginPath(); c.moveTo(nx, 419); c.lineTo(nx, 471); c.stroke(); glow(c, 380, 445, 120, '#ffb347', .22);
      c.fillStyle = st.f.radio ? '#5dff94' : '#7a2020'; c.beginPath(); c.arc(446, 398, 6, 0, TAU); c.fill(); if (st.f.radio) glow(c, 446, 398, 22, '#4dff88', .6);
      c.save(); c.textAlign = 'center'; c.fillStyle = 'rgba(30,14,4,.45)'; c.fillRect(1090, 706, 144, 50); c.fillStyle = '#e9d8b0'; c.fillRect(1087, 702, 144, 50); c.strokeStyle = '#a5482f'; c.lineWidth = 2; c.strokeRect(1091, 706, 136, 42);   // étiquette collée sur la caisse
      c.fillStyle = '#3a2010'; c.globalAlpha = .8; for (const [s, x, y, q] of [['🐈 🐦 🍚', 1159, 737, 28], ['HL-58', 1360, 750, 34], ['→ ■', 1235, 592, 36]]) { c.font = `900 ${q}px "Arial Black","Segoe UI Emoji","Noto Color Emoji",sans-serif`; c.fillText(s, x, y); } c.restore();
      const f = flick(t, 7); glow(c, 560, 166, 420, '#ff9b3d', .11 * f); glow(c, 560, 166, 80, '#ffe2a8', .5 * f);
      c.restore(); dust(c, t, 20, 300, 60, 900, 600, '#ffd9a0'); ombre(c, .42);
    } },
    templeA: { img: ['templeA', 'templeA-torche', 'templeA-croc', 'templeA-equilibre', 'templeA-croc-equilibre'], vie(c, t, st, I) {
      plein(c, I['templeA']); const cr = st.f.croc, eq = st.f.pz_weights;
      if (cr || eq) zone(c, I['templeA' + (cr ? '-croc' : '') + (eq ? '-equilibre' : '')], [1130, 290, 340, 364]);
      if (st.f.torch) zone(c, I['templeA-torche'], [455, 265, 130, 230]);
      const lit = st.f.pz_magic; c.textAlign = 'center'; c.font = 'bold 30px Georgia'; c.fillStyle = lit ? '#b3322c' : 'rgba(40,30,15,.55)';
      [0, 4, 8].forEach(i => c.fillText(lit ? '♥' : '·', 1236 + (i % 3) * 59, 106 + Math.floor(i / 3) * 59)); c.textAlign = 'left'; if (lit) glow(c, 1295, 155, 170, '#ffc94a', .3 + .1 * Math.sin(t * 2));
      if (cr) for (const x of [1262, 1358]) { glow(c, x, 380, 80, '#5dff9a', .75 + .15 * Math.sin(t * 2.4)); glow(c, x, 380, 20, '#ffffff', .7); }
      glow(c, 800, 560, 80, '#ffb347', .16 + .12 * Math.sin(t * 2)); glow(c, 800, 380, 170, '#ffd27a', .07 + .04 * Math.sin(t * .9));
      if (!st.f.torch) torche(c, t, 520, 304, 0); torche(c, t, 1080, 304, 3);
      rayon(c, t, [[160, 0], [380, 0], [780, 900], [320, 900]]); dust(c, t, 30, 180, 0, 520, 800, '#fff1c0'); lucioles(c, t, 16); ombre(c, .5);
    } },
    templeB: { img: ['templeB', 'templeB-niche', 'templeB-vide', 'templeB-eau'], vie(c, t, st, I) {
      plein(c, I['templeB']);
      if (st.f.niche) { const la = !st.f.disc && !st.inv.includes('disc'); zone(c, I[la ? 'templeB-niche' : 'templeB-vide'], [700, 90, 200, 180]); if (la) glow(c, 800, 180, 130, '#ffcf5a', .4 + .2 * Math.sin(t * 2)); }
      if (st.f.pz_pipes) { zone(c, I['templeB-eau'], [480, 660, 640, 190]); c.save(); c.beginPath(); c.ellipse(800, 762, 236, 44, 0, 0, TAU); c.clip(); for (let i = 0; i < 4; i++) { const r = (t * 34 + i * 62) % 248; c.strokeStyle = `rgba(225,250,255,${.45 * (1 - r / 248)})`; c.lineWidth = 2; c.beginPath(); c.ellipse(800, 762, r, r * .19, 0, 0, TAU); c.stroke(); } c.restore(); }
      if (st.f.pz_statues) for (const [x, y] of [[237, 324], [263, 324], [544, 293], [564, 293], [1036, 350], [1064, 350], [1313, 394], [1347, 394]]) { glow(c, x, y, 34, '#ffc94a', .8 + .15 * Math.sin(t * 2.2)); glow(c, x, y, 9, '#fffbe0', 1); }
      torche(c, t, 400, 234, 2); torche(c, t, 1200, 234, 5);
      rayon(c, t, [[700, 0], [900, 0], [1050, 900], [550, 900]]); dust(c, t, 30, 500, 0, 600, 800, '#fff1c0'); lucioles(c, t, 8); ombre(c, .5);
    } },
    templeC: { img: ['templeC', 'templeC-ouvert', 'templeC-hanoi'], vie(c, t, st, I) {
      plein(c, I['templeC']); const ph = 'Segoe UI Symbol,Noto Sans Symbols 2,Georgia';
      const grave = (s, x, y, f, col) => { c.font = f; c.fillStyle = 'rgba(255,240,205,.28)'; c.fillText(s, x + 1.5, y + 2); c.fillStyle = col; c.fillText(s, x, y); };
      c.textAlign = 'center'; Object.entries(st.v.glyph || {}).forEach(([l, s], i) => { const x = 180 + Math.floor(i / 13) * 200, y = 198 + (i % 13) * 28; grave(s, x - 24, y, 'bold 22px ' + ph, '#2b2110'); grave(l, x + 24, y, 'bold 22px Georgia', '#2b2110'); });
      grave('▲', 1340, 222, 'bold 40px Georgia', '#8a3a1c'); const gw = [...(st.glyphWord || '')], q = Math.min(60, 330 / Math.max(1, gw.length));
      grave(gw.map(x => (st.v.glyph || {})[x] || x).join(' '), 1340, 345, `bold ${q}px ${ph}`, st.f.pz_glyph ? '#ffe9a0' : '#2b2110'); if (st.f.pz_glyph) glow(c, 1340, 330, 200, '#ffc94a', .4);
      if (st.f.pz_hanoi) { zone(c, I['templeC-hanoi'], [570, 180, 460, 200]); grave('◆', 960, 168, 'bold 30px Georgia', '#ffd27a'); glow(c, 960, 158, 50, '#ffc94a', .5); }
      if (st.f.pz_relief) { zone(c, I['templeC-ouvert'], [500, 480, 780, 330]); grave('★', 610, 596, 'bold 34px Georgia', '#ffd27a'); glow(c, 610, 586, 90, '#ffc94a', .5 + .15 * Math.sin(t * 2)); c.fillStyle = rg(c, 980, 558, 30, 0, '#ffe9a0', .6, '#e0a02c', 1, '#96610f'); c.beginPath(); c.arc(987, 565, 23, 0, TAU); c.fill(); }
      else if (st.f.disc) glow(c, 800, 560, 60, '#ffcf5a', .6);
      c.textAlign = 'left'; const f = flick(t, 2); glow(c, 800, 330, 900, '#ff9b3d', .07 * f); dust(c, t, 20, 0, 0, W, 800, '#fff1c0'); ombre(c, .5);
    } },
    stationA: { img: ['stationA', 'stationA-soude'], vie(c, t, st, I) {
      espace(c, t, 296, 104, 570, 350, true); plein(c, I['stationA']); if (st.f.weld) zone(c, I['stationA-soude'], [30, 560, 230, 160]); else if ((t * 5) % 2 < .3) glow(c, 150, 660, 70, '#ffd27a', .9);
      const pulse = .6 + .25 * Math.sin(t * 2); ajoute(c, 1, () => { c.fillStyle = lg(c, 0, 48, 0, 260, 0, `rgba(80,200,255,${.14 * pulse})`, 1, 'rgba(0,0,0,0)'); c.fillRect(0, 48, W, 212); });
      if (st.morse) { glow(c, 960, 213, 210, '#ffb030', .9); glow(c, 960, 213, 50, '#fff6d8', .95); } else { c.fillStyle = 'rgba(20,12,4,.45)'; c.beginPath(); c.arc(960, 213, 31, 0, TAU); c.fill(); }
      const al = .5 + .5 * Math.sin(t * 5); glow(c, 1260, 250, 80, '#ff3030', .7 * al); cran(c, st.f.power ? 'READY' : 'LOCK', 1260, 683, 26, st.f.power ? '#6dff9a' : `rgba(255,80,80,${.6 + .4 * al})`);
      c.save(); c.translate(1260, 470); c.rotate(Math.sin(t * .5) * .25); c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 12; c.shadowOffsetY = 6;   // volant du sas
      c.lineCap = 'round'; const barres = () => { c.beginPath(); c.arc(0, 0, 66, 0, TAU); for (let i = 0; i < 5; i++) { const a = i * TAU / 5; c.moveTo(0, 0); c.lineTo(Math.cos(a) * 64, Math.sin(a) * 64); } c.stroke(); };
      c.strokeStyle = '#8f2f26'; c.lineWidth = 14; barres(); c.shadowColor = 'transparent'; c.strokeStyle = '#d2513f'; c.lineWidth = 9; barres(); c.strokeStyle = 'rgba(255,220,205,.45)'; c.lineWidth = 2.5; c.beginPath(); c.arc(-1, -2, 66, Math.PI * 1.05, Math.PI * 1.85); c.stroke(); c.fillStyle = rg(c, -5, -6, 20, 0, '#f0f3f8', 1, '#75808f'); c.beginPath(); c.arc(0, 0, 17, 0, TAU); c.fill(); c.restore();
      c.save(); c.beginPath(); c.moveTo(302, 552); c.lineTo(516, 552); c.lineTo(514, 694); c.lineTo(297, 694); c.clip(); const sc = Math.floor(t * 2.2); for (let r = 0; r < 10; r++) { c.fillStyle = `rgba(90,255,160,${.5 + .4 * R(r + sc)})`; c.fillRect(312, 562 + r * 13.2, 30 + R(r + sc + 7) * 150, 5); } c.fillStyle = 'rgba(120,255,180,.08)'; c.fillRect(296, 550 + mod(t * 60, 146), 222, 14); c.restore(); glow(c, 405, 622, 170, '#30ff90', .12);
      for (let i = 0; i < 15; i++) if (Math.sin(t * (1 + R(i) * 3) + i * 2) > .2) { const x = 558 + (i % 5) * 28, y = 630 + Math.floor(i / 5) * 28, col = ['#ff5a5a', '#ffd24a', '#5ad1ff', '#6dff9a'][i % 4]; c.globalAlpha = .85; c.fillStyle = col; c.fillRect(x - 8, y - 6, 16, 11); c.globalAlpha = 1; glow(c, x, y, 20, col, .6); }
      cran(c, '> ' + '_ _ _ _'.slice(0, 1 + (Math.floor(t * 1.5) % 4) * 2), 730, 594, 17, '#6dff9a', 'left'); { const k = Math.floor(t * 2.5) % 12; glow(c, 741 + (k % 3) * 44, 619 + Math.floor(k / 3) * 26, 30, '#3fd2ff', .8); }
      const hf = (st.f.lights ? .8 : .14) + (st.f.lights ? .15 : .08) * Math.sin(t * 17) * Math.sin(t * 3.1);
      ajoute(c, 1, () => { c.globalAlpha = .13 * hf; c.fillStyle = lg(c, 0, 560, 0, 350, 0, '#7ae8ff', 1, 'rgba(0,0,0,0)'); c.beginPath(); c.moveTo(570, 556); c.lineTo(660, 556); c.lineTo(712, 350); c.lineTo(518, 350); c.fill(); c.globalAlpha = hf; c.strokeStyle = '#8cf0ff'; c.lineWidth = 2.5;
        const P = OCT.map(([x, y, z]) => { const a = t * .9, x1 = x * Math.cos(a) + z * Math.sin(a), z1 = -x * Math.sin(a) + z * Math.cos(a); return [615 + x1 * 52, 445 + y * 62 + z1 * 14 + Math.sin(t * 1.3) * 6]; });
        for (let i = 0; i < 6; i++) for (let j = i + 1; j < 6; j++) { if ((i ^ j) === 1) continue; c.beginPath(); c.moveTo(...P[i]); c.lineTo(...P[j]); c.stroke(); }
        c.fillStyle = '#c8f8ff'; c.font = 'bold 40px Georgia'; c.textAlign = 'center'; c.fillText('?', 615, 460 + Math.sin(t * 1.3) * 6); c.textAlign = 'left'; c.globalAlpha = .25 * hf; c.fillStyle = '#8cf0ff'; c.fillRect(540, 370 + mod(t * 70, 170), 150, 3); }); glow(c, 615, 450, 140, '#40d8ff', .2 * hf);
      c.save(); c.translate(1010 + Math.sin(t * .23) * 40, 600 + Math.cos(t * .19) * 50); c.rotate(t * .35); c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = 14; c.shadowOffsetY = 12;   // clé qui flotte
      c.fillStyle = lg(c, 0, -12, 0, 12, 0, '#eef2f7', .5, '#a7b1c0', 1, '#5f6a7a'); c.beginPath(); c.moveTo(-28, -6); c.lineTo(28, -6); c.lineTo(28, 6); c.lineTo(-28, 6); c.closePath(); c.moveTo(-46, -5); c.lineTo(-38, -5); c.lineTo(-34, 0); c.lineTo(-38, 5); c.lineTo(-46, 5); c.arc(-36, 0, 13, 2.75, -2.75, true); c.moveTo(48, 0); c.arc(36, 0, 12, 0, TAU); c.moveTo(42, 0); c.arc(36, 0, 6, 0, TAU, true); c.fill(); c.restore();
      dust(c, t, 36, 0, 0, W, H, '#bfe6ff'); ajoute(c, 1, () => { c.fillStyle = `rgba(255,30,30,${.02 + .05 * Math.max(0, Math.sin(t * 3))})`; c.fillRect(0, 0, W, H); }); ombre(c, .5);
    } },
    stationB: { img: ['stationB', 'stationB-courant', 'stationL', 'stationL-courant', 'stationL-ouvert'], vie(c, t, st, I) {
      const b = st.f.lights ? 'stationL' : 'stationB'; plein(c, I[b]); const volt = () => { c.fillStyle = '#17140a'; c.font = 'bold 15px Consolas, monospace'; c.textAlign = 'center'; c.fillText('⚡ 480 V', 660, 226); c.textAlign = 'left'; }; volt();
      if (st.f.power) { zone(c, I[b + '-courant'], [470, 190, 380, 320]); ['#ff5a5a', '#5ad1ff', '#ffd24a', '#6dff9a'].forEach((q, i) => { const u = mod(t * .5 + i * .23, 1); glow(c, 510 + u * 300, 262 + i * 55 + Math.sin(u * 5) * 6, 24, q, .9); }); volt(); }
      else if ((t * 7) % 3 < .4) { const k = Math.floor(t * 7), x = 700 + R(k) * 80, y = 330 + R(k + 3) * 80; glow(c, x, y, 70, '#bfe6ff', 1); c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y); for (let q = 0; q < 4; q++) c.lineTo(x + (R(q + k) - .5) * 60, y + (R(q + 9 + k) - .5) * 60); c.stroke(); }
      if (st.f.fridge) { if (st.f.lights) zone(c, I['stationL-ouvert'], [1140, 470, 380, 345]); glow(c, 1355, 775, 30, '#4dff88', .8); } else glow(c, 1355, 775, 24, '#ff4d4d', .4 + .2 * Math.sin(t * 3));
      c.save(); c.strokeStyle = 'rgba(30,60,160,.72)'; c.lineWidth = 2.5; for (let r = 0; r < 6; r++) { c.beginPath(); let x = 930; c.moveTo(x, 190 + r * 40); while (x < 1090 + R(r) * 170) { x += 6; c.lineTo(x, 190 + r * 40 + Math.sin(x * .3 + r) * 4 * (.4 + R(Math.floor(x / 18)))); } c.stroke(); }
      c.textAlign = 'center'; c.fillStyle = '#c0392b'; c.font = 'italic 26px Georgia'; c.fillText('∫ Δv = ?', 1322, 200); c.font = 'bold 30px Georgia'; c.fillText('▲ = ?', 1310, 400); c.strokeStyle = '#c0392b'; c.beginPath(); c.ellipse(1310, 390, 58, 28, -.04, 0.2, TAU + .1); c.stroke(); c.restore();
      if (st.f.lights) for (const x of [300, 800, 1300]) glow(c, x, 124, 420, '#d8f0ff', .1); else ajoute(c, 1, () => { c.fillStyle = `rgba(255,30,30,${.05 + .04 * Math.sin(t * 3)})`; c.fillRect(0, 0, W, H); });
      dust(c, t, 30, 0, 0, W, H, '#bfe6ff'); ombre(c, .5);
    } },
    stationC: { img: ['stationC', 'stationC-tiroir', 'stationC-ouvert', 'stationC-lampe'], vie(c, t, st, I) {
      espace(c, t, 550, 460, 240, 180); plein(c, I[st.f.pz_locker ? 'stationC-ouvert' : 'stationC']); cran(c, 'SATO', 1080, 169, 18, '#cfe6ff'); if (st.f.flash) zone(c, I['stationC-tiroir'], [110, 620, 310, 125]);
      if (!st.f.pz_locker) for (let k = 0; k < 4; k++) cran(c, '?', 1041 + k * 26, 439, 24, `rgba(109,255,154,${.6 + .4 * Math.sin(t * 3 + k)})`);
      glow(c, 265, 420, 230, '#6fd8ff', .2 + .08 * Math.sin(t * 2)); const cur = Math.floor(t * 2) % 4, col = ['#ff5a5a', '#5ad1ff', '#ffd24a', '#6dff9a'][cur]; c.globalAlpha = .75; c.fillStyle = col; c.fillRect(1281 + (cur % 2) * 85, 617 + Math.floor(cur / 2) * 48, 73, 40); c.globalAlpha = 1; glow(c, 1317 + (cur % 2) * 85, 637 + Math.floor(cur / 2) * 48, 60, col, .6);
      const bx = 1390 + Math.cos(t * .5) * 10, by = 318 + Math.sin(t * .8) * 12; c.strokeStyle = '#d8dee8'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(1400, 420); c.quadraticCurveTo(1420 + Math.sin(t) * 10, 395, bx, by + 30); c.stroke();
      c.save(); c.translate(bx, by); c.rotate(Math.sin(t * .6) * .3); c.drawImage(I['stationC-lampe'], -60, -65, 120, 130); c.restore();
      dust(c, t, 26, 0, 0, W, H, '#bfe6ff'); ajoute(c, 1, () => { c.fillStyle = `rgba(255,30,30,${.015 + .03 * Math.max(0, Math.sin(t * 3))})`; c.fillRect(0, 0, W, H); }); ombre(c, .5);
    } },
    cityA: { img: ['cityA', 'cityA-coffre'], vie(c, t, st, I) {
      c.save(); c.beginPath(); c.rect(90, 100, 380, 356); c.clip(); c.fillStyle = lg(c, 0, 110, 0, 450, 0, '#101c48', .7, '#33467f', 1, '#4a5b92'); c.fillRect(90, 100, 380, 356);      // la ville, le fleuve et le phare
      c.fillStyle = '#16224a'; c.fillRect(90, 338, 380, 120); for (let i = 0; i < 16; i++) { c.fillStyle = `rgba(170,195,255,${.1 + .12 * Math.abs(Math.sin(t * .8 + i))})`; c.fillRect(90 + mod(R(i) * 380 + t * 4, 380), 344 + R(i + 4) * 40, 26, 2); }
      c.fillStyle = '#d9e2f6'; c.beginPath(); c.moveTo(380, 352); c.quadraticCurveTo(420, 328, 474, 330); c.lineTo(474, 400); c.lineTo(372, 400); c.fill();
      const ph = mod(t * .16, 1), an = ph * TAU, L = Math.cos(an), px = 432, py = 264; ajoute(c, 1, () => { const g = c.createRadialGradient(px, py, 0, px, py, 330); g.addColorStop(0, 'rgba(255,240,190,.55)'); g.addColorStop(1, 'rgba(255,240,190,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(px, py); c.lineTo(px + 340 * L, py - 34 * Math.abs(L) - 6); c.lineTo(px + 340 * L, py + 34 * Math.abs(L) + 6); c.fill(); });
      c.fillStyle = lg(c, 420, 0, 446, 0, 0, '#ffffff', 1, '#9fb0d4'); c.beginPath(); c.moveTo(424, 276); c.lineTo(440, 276); c.lineTo(446, 336); c.lineTo(418, 336); c.fill(); c.fillStyle = '#c4403a'; c.fillRect(421, 296, 22, 12); c.fillRect(422, 270, 20, 6); c.beginPath(); c.moveTo(422, 257); c.lineTo(432, 246); c.lineTo(442, 257); c.fill(); c.fillStyle = '#fff4c4'; c.fillRect(425, 257, 14, 13); glow(c, px, py, 40 + 60 * Math.max(0, Math.sin(an)), '#fff0b0', .7);
      for (let i = 0; i < 9; i++) { const x = 96 + i * 38, h = 44 + R(i) * 54, y = 440 - h; c.fillStyle = ['#2c3764', '#343d6c', '#27315a'][i % 3]; c.fillRect(x, y, 35, h + 30); c.fillStyle = '#eaf0fc'; c.beginPath(); c.moveTo(x - 3, y + 2); c.lineTo(x + 17, y - 16); c.lineTo(x + 38, y + 2); c.fill(); for (let k = 0; k < 6; k++) if (R(i * 7 + k) > .42) { c.fillStyle = '#ffcf7a'; c.fillRect(x + 7 + (k % 2) * 13, y + 11 + Math.floor(k / 2) * 19, 7, 9); } }
      c.restore(); flocons(c, t, 70, 90, 100, 380, 356); plein(c, I['cityA']); if (st.f.scraps) zone(c, I['cityA-coffre'], [100, 620, 290, 230]);
      c.save(); c.beginPath(); c.rect(575, 315, 300, 200); c.clip();      // écran
      if (st.f.pc) { c.fillStyle = lg(c, 0, 315, 0, 515, 0, '#f7b46c', .55, '#d7768a', 1, '#3b4a7c'); c.fillRect(575, 315, 300, 200); c.fillStyle = 'rgba(30,40,80,.75)'; c.beginPath(); c.moveTo(575, 515); c.quadraticCurveTo(690, 440, 780, 482); c.quadraticCurveTo(830, 460, 875, 474); c.lineTo(875, 515); c.fill();
        for (const [x, y] of [[596, 334], [596, 384], [654, 334]]) { c.fillStyle = '#f5c14e'; c.beginPath(); c.roundRect(x, y, 15, 9, 3); c.fill(); c.fillStyle = '#ffdf8e'; c.beginPath(); c.roundRect(x, y + 5, 36, 25, 4); c.fill(); }
        c.fillStyle = '#fdf8ea'; c.beginPath(); c.roundRect(716, 346, 132, 106, 6); c.fill(); c.fillStyle = '#5f7fb5'; c.fillRect(716, 346, 132, 13); c.strokeStyle = '#8a94a4'; c.lineWidth = 9; c.beginPath(); c.moveTo(722, 408); c.lineTo(842, 402); c.stroke(); for (let k = 0; k < 6; k++) { c.fillStyle = ['#d2382f', '#3b78c8', '#f2bb3d'][k % 3]; c.fillRect(730 + (k % 3) * 40, k < 3 ? 374 : 420, 24, 16); } }
      else { c.fillStyle = lg(c, 0, 315, 0, 515, 0, '#2b66b4', 1, '#12305f'); c.fillRect(575, 315, 300, 200); c.fillStyle = 'rgba(255,255,255,.12)'; c.beginPath(); c.arc(725, 384, 38, 0, TAU); c.fill(); c.fillStyle = '#e8eef8'; c.beginPath(); c.arc(725, 374, 13, 0, TAU); c.fill(); c.beginPath(); c.arc(725, 412, 23, Math.PI, TAU); c.fill(); c.fillStyle = '#f4f7fc'; c.beginPath(); c.roundRect(646, 440, 158, 26, 13); c.fill(); c.fillStyle = '#23406e'; const n = Math.floor(t * 1.4) % 7; for (let k = 0; k < n; k++) { c.beginPath(); c.arc(662 + k * 13, 453, 3.6, 0, TAU); c.fill(); } if (Math.sin(t * 6) > 0) c.fillRect(658 + n * 13, 445, 2, 16); }
      c.fillStyle = 'rgba(255,255,255,.06)'; c.beginPath(); c.moveTo(575, 315); c.lineTo(740, 315); c.lineTo(640, 515); c.lineTo(575, 515); c.fill(); c.restore(); glow(c, 725, 415, 280, st.f.pc ? '#ffcf8a' : '#5aa0ff', .15);
      c.strokeStyle = 'rgba(90,110,150,.65)'; c.lineWidth = 1.2; c.beginPath(); for (let i = 0; i < 6; i++) { c.moveTo(1254, 318 + i * 18); c.lineTo(1406, 318 + i * 18); } for (let k = 1; k < 5; k++) { c.moveTo(1250 + k * 32, 306); c.lineTo(1250 + k * 32, 416); } c.stroke();
      if (st.f.pz_color) { c.fillStyle = 'rgba(232,176,60,.8)'; (st.v.color ? st.v.color.bm : []).forEach((b, i) => { if (b) c.fillRect(1250 + (i % 5) * 32 + 2, 320 + Math.floor(i / 5) * 18, 28, 16); }); }
      const aig = (a, l, w, col) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(1058, 187); c.lineTo(1058 + Math.sin(a) * l, 187 - Math.cos(a) * l); c.stroke(); }; c.lineCap = 'round'; aig((4 + (40 + t / 60) / 60) * TAU / 12, 21, 5, '#2a2130'); aig((40 + t / 60) * TAU / 60, 33, 3.4, '#2a2130'); aig(Math.floor(t % 60) * TAU / 60, 36, 1.3, '#d2382f'); c.fillStyle = '#d9a441'; c.beginPath(); c.arc(1058, 187, 4, 0, TAU); c.fill();
      for (let i = 0; i < 3; i++) { c.strokeStyle = `rgba(255,255,255,${.13 + .08 * Math.sin(t + i)})`; c.lineWidth = 3; c.beginPath(); c.moveTo(1314 + i * 8, 566); c.quadraticCurveTo(1304 + i * 8 + Math.sin(t * 2 + i) * 8, 540, 1318 + i * 8, 512); c.stroke(); }
      const f = flick(t * .3, 3); glow(c, 305, 500, 400, '#ffd27a', .14 * f); glow(c, 305, 492, 60, '#fff1c0', .5 * f); if (!st.f.scraps) glow(c, 275, 735, 60, '#dfe8ff', .1 + .1 * Math.sin(t * 2.2));
      dust(c, t, 20, 140, 480, 420, 300, '#ffe6b8'); ombre(c, .5);
    } },
    cityB: { img: ['cityB', 'cityB-libre', ...COMM.map(k => 'cityS-' + k)], vie(c, t, st, I) { rue(c, t, st, I, 0); } },
    cityC: { img: ['cityC', 'cityC-libre', ...COMM.map(k => 'cityS-' + k)], vie(c, t, st, I) { rue(c, t, st, I, 1); } },
    cityD: { img: ['cityD'], vie(c, t, st, I) {
      plein(c, I['cityD']); flocons(c, t, 55, 562, 122, 356, 296); glow(c, 700, 330, 130, '#ffc070', .22);
      c.textAlign = 'center'; c.font = 'bold 25px Georgia, "Segoe UI Emoji","Noto Color Emoji"'; c.fillStyle = st.f.quiz ? '#2e7d32' : '#7a2a1a'; c.fillText(st.f.quiz ? '✔ OK' : '🔒 🌎 ?', 1315, 344); c.textAlign = 'left';
      glow(c, 1430, 488, 46, '#fff1b0', .2 + .2 * Math.sin(t * 2.4)); if (!st.f.quiz) glow(c, 960, 596, 90, '#9fd8ff', .16 + .12 * Math.sin(t * 1.8));
      for (const [x, i] of [[300, 0], [800, 1], [1300, 2]]) { const f = flick(t * .2, i); glow(c, x, 40, 380, '#ffcf8a', .12 * f); glow(c, x, 38, 40, '#fff1c8', .7 * f); }
      dust(c, t, 26, 100, 100, 1400, 600, '#ffe6b8'); ombre(c, .45);
    } },
    lanternA: { img: ['lanternA', 'lanternA-soie', ...SOIES.map(k => 'lanternS-' + k)], vie(c, t, st, I) {
      c.save(); c.beginPath(); c.rect(90, 90, 340, 320); c.clip(); c.fillStyle = lg(c, 0, 90, 0, 410, 0, '#0f1a48', 1, '#3b4a8c'); c.fillRect(90, 90, 340, 320); for (let i = 0; i < 26; i++) { c.fillStyle = `rgba(255,255,255,${.3 + .5 * Math.abs(Math.sin(t * .7 + i))})`; c.fillRect(90 + R(i) * 340, 90 + R(i + 4) * 200, 2, 2); }
      glow(c, 300, 180, 160, '#fff0c0', .6); c.fillStyle = rg(c, 294, 172, 40, 0, '#fffdf0', 1, '#ffe7a8'); c.beginPath(); c.arc(300, 180, 39, 0, TAU); c.fill(); c.fillStyle = 'rgba(220,190,120,.35)'; for (const [x, y, r] of [[290, 172, 8], [312, 190, 10], [306, 164, 5]]) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
      for (let i = 0; i < 3; i++) { const x = 60 + mod(R(i) * 460 + t * (4 + i), 460), y = 214 + i * 24, g = c.createRadialGradient(0, 0, 0, 0, 0, 70); g.addColorStop(0, 'rgba(120,130,190,.5)'); g.addColorStop(1, 'rgba(120,130,190,0)'); c.save(); c.translate(x, y); c.scale(1.3, .22); c.fillStyle = g; c.fillRect(-70, -70, 140, 140); c.restore(); }
      for (let i = 0; i < 4; i++) { const x = 96 + i * 92, y = 356 - R(i) * 26; c.fillStyle = '#3a2440'; c.fillRect(x + 8, y, 76, 80); c.fillStyle = '#582e3c'; c.beginPath(); c.moveTo(x - 12, y + 6); c.quadraticCurveTo(x + 16, y - 4, x + 28, y - 26); c.lineTo(x + 64, y - 26); c.quadraticCurveTo(x + 76, y - 4, x + 104, y + 6); c.fill(); c.fillStyle = '#ffbe62'; c.fillRect(x + 24, y + 14, 16, 18); c.fillRect(x + 52, y + 14, 16, 18); glow(c, x + 46, y + 22, 40, '#ffb050', .3); } c.restore();
      plein(c, I['lanternA']); if (st.f.pz_symmetry) { zone(c, I['lanternA-soie'], [556, 156, 388, 368]); glow(c, 750, 340, 260, '#ffd890', .12 + .05 * Math.sin(t * 2)); }
      ['carpe', 'goutte', 'etoile', 'lotus', 'ronde'].forEach((k, i) => lampion(c, I, k, 1106 + i * 88, 122, .52 + (i % 2) * .1, t, i));
      dust(c, t, 22, 200, 100, 1200, 500, '#ffe6b8'); ombre(c, .5);
    } },
    lanternB: { img: ['lanternB', ...SOIES.map(k => 'lanternS-' + k)], vie(c, t, st, I) {
      c.fillStyle = lg(c, 0, 0, 0, 420, 0, '#0b1440', .7, '#34408a', 1, '#5a5090'); c.fillRect(0, 0, W, 430); for (let i = 0; i < 80; i++) { c.fillStyle = `rgba(255,255,255,${.25 + .5 * Math.abs(Math.sin(t * .6 + i))})`; c.fillRect(R(i) * W, R(i + 4) * 250, 2, 2); }
      glow(c, 1290, 104, 230, '#fff0c0', .6); c.fillStyle = rg(c, 1282, 94, 54, 0, '#fffdf0', 1, '#ffe7a8'); c.beginPath(); c.arc(1290, 104, 52, 0, TAU); c.fill(); c.fillStyle = 'rgba(220,190,120,.35)'; for (const [x, y, r] of [[1276, 94, 11], [1306, 118, 13], [1300, 84, 7]]) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
      for (let i = 0; i < 7; i++) { const u = mod(t * .012 + R(i), 1), x = 100 + R(i + 3) * 1400 + Math.sin(t * .3 + i) * 20, y = 300 - u * 320, s = 5 + R(i + 6) * 5; c.globalAlpha = Math.min(1, u * 5); c.fillStyle = '#ffb454'; c.beginPath(); c.moveTo(x - s * .7, y + s); c.lineTo(x + s * .7, y + s); c.lineTo(x + s, y - s); c.lineTo(x - s, y - s); c.fill(); glow(c, x, y, s * 5, '#ffa040', .5); c.globalAlpha = 1; }      // lanternes célestes
      plein(c, I['lanternB']);
      c.save(); c.beginPath(); c.ellipse(800, 713, 222, 79, 0, 0, TAU); for (const [x, y, a, b] of [[650, 668, 58, 15], [650, 652, 36, 20], [720, 670, 36, 10], [946, 740, 50, 13], [948, 722, 32, 18], [988, 726, 30, 9], [760, 780, 36, 10]]) { c.moveTo(x + a, y); c.ellipse(x, y, a, b, 0, 0, TAU); } c.clip('evenodd');
      c.globalAlpha = .9;
      [['#fdf6ea', '#e8602a'], ['#f08a3a', '#fff4e0'], ['#fdf6ea', '#c43a2a'], ['#3a3a48', '#c9ccd8']].forEach(([a, b], i) => { const v = (i % 2 ? -1 : 1) * (.24 + i * .05), g = t * v + i * 1.7, ex = 96 + i * 24, ey = 32 + i * 7; carpe(c, 800 + Math.cos(g) * ex, 716 + Math.sin(g) * ey, Math.atan2(Math.cos(g) * ey / .55 * Math.sign(v), -Math.sin(g) * ex * Math.sign(v)), 62, t, i * 2, a, b); });
      if (st.f.pz_rush) { const g = t * .5; carpe(c, 800 + Math.cos(g) * 90, 714 + Math.sin(2 * g) * 34, Math.atan2(2 * Math.cos(2 * g) * 34 / .55, -Math.sin(g) * 90), 84, t, 1, '#ffd24a', '#fff3b8'); glow(c, 800 + Math.cos(g) * 90, 714 + Math.sin(2 * g) * 34, 80, '#ffd24a', .4); } else { carpe(c, 850, 700, .3 + Math.sin(t * 2) * .12, 74, t * 1.4, 1, '#ffc93a', '#fff0a8'); glow(c, 850, 700, 60, '#ffd24a', .2 + .12 * Math.sin(t * 2)); }
      c.globalAlpha = 1; for (let i = 0; i < 4; i++) { const u = mod(t * .22 + i * .25, 1), x = 700 + R(i + Math.floor(t * .22 + i * .25) * 7) * 220; c.strokeStyle = `rgba(210,245,255,${.35 * (1 - u)})`; c.lineWidth = 1.6; c.beginPath(); c.ellipse(x, 716, 8 + u * 90, 3 + u * 32, 0, 0, TAU); c.stroke(); } c.restore();
      c.textAlign = 'center'; c.fillStyle = '#4a3208'; c.font = 'bold 15px "Segoe UI Symbol",Georgia'; c.fillText('★●▲', 800, 360); c.fillText('■◆♥', 800, 380);
      const hit = st.f.pz_rhythm ? Math.max(0, Math.sin(t * 6)) : 0; c.fillStyle = '#b3261c'; c.font = 'bold ' + (92 + hit * 5) + 'px "Noto Serif SC","Microsoft YaHei",SimSun,serif'; c.fillText('福', 1350, 594); c.textAlign = 'left'; if (hit) { const u = mod(t * 6 / TAU, 1); c.strokeStyle = `rgba(255,220,150,${.6 * (1 - u)})`; c.lineWidth = 3; c.beginPath(); c.arc(1350, 560, 100 + u * 70, 0, TAU); c.stroke(); }
      c.strokeStyle = '#3a2416'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(0, 20); c.quadraticCurveTo(800, 100, W, 20); c.stroke();
      ['ronde', 'goutte', 'eteinte', 'losange', 'etoile', 'lotus', 'goutte', 'ronde', 'carpe'].forEach((k, i) => { const x = [60, 230, 450, 575, 716, 884, 1040, 1190, 1470][i], u = x / W; lampion(c, I, k, x, 20 + 160 * u * (1 - u) - 6, k === 'eteinte' ? .56 : .46 + (i % 2) * .07, t, i); });
      for (const [x, y, r] of [[1130, 414, 90], [640, 180, 0]]) if (r) glow(c, x, y, r, '#ffb45a', .3 * flick(t, x)); lucioles(c, t, 14); ombre(c, .45);
    } },
    lanternC: { img: ['lanternC', 'lanternS-ronde', 'lanternS-goutte'], vie(c, t, st, I) {
      plein(c, I['lanternC']); const ser = '"Noto Serif SC","Microsoft YaHei",SimSun,serif'; c.textAlign = 'center';
      c.fillStyle = '#ffe2a0'; c.font = 'bold 34px ' + ser; c.fillText('月', 240, 208); c.fillStyle = '#f0c250'; c.font = 'bold 60px ' + ser; c.fillText('壽', 800, 656);
      c.fillStyle = 'rgba(38,22,16,.85)'; c.font = '38px KaiTi,STKaiti,' + ser; ['中秋佳節', '月圓人團', '燈籠高掛', '鯉魚化龍'].forEach((s, k) => [...s].forEach((h, i) => c.fillText(h, 1450 - k * 60, 214 + i * 76))); c.fillStyle = '#c4281e'; c.fillRect(1252, 506, 34, 34); c.fillStyle = '#fbeed2'; c.font = 'bold 24px ' + ser; c.fillText('蘭', 1269, 532); c.textAlign = 'left'; if (st.f.pz_riddle) { c.fillStyle = '#c4281e'; c.font = '30px Georgia'; c.fillText('♥', 1306, 534); }
      if (st.f.pz_zodiac) for (let i = 0; i < 12; i++) glow(c, 150 + (i % 4) * 60, 262 + Math.floor(i / 4) * 72, 34, '#ffd24a', .2 + .2 * Math.max(0, Math.sin(t * 2 - i * .5)));
      for (let k = 0; k < 3; k++) for (let i = 0; i < 12; i++) { const u = mod(t * .1 + i / 12, 1), x = 800 + (k - 1) * 13 + Math.sin(t * .9 + u * 6 + k) * u * 22, y = 262 - u * 200; glow(c, x, y, 7 + u * 20, '#e8dccf', .16 * (1 - u)); }
      for (const [x, k] of [[560, 0], [1040, 1]]) { const f = flick(t, k); c.fillStyle = '#ffe09a'; c.beginPath(); c.ellipse(x, 316, 4.5, 13 * f, Math.sin(t * 3 + k) * .06, 0, TAU); c.fill(); glow(c, x, 316, 30, '#fff0c0', .7 * f); glow(c, x, 318, 170, '#ffb050', .28 * f); }
      lampion(c, I, 'ronde', 540, -8, .56, t, 3); lampion(c, I, 'goutte', 1060, -8, .56, t, 5);
      { const u = mod(t * .3, 1); c.fillStyle = `rgba(255,240,215,${.7 * (1 - u)})`; c.font = `italic bold ${14 + u * 14}px Georgia`; c.fillText('z', 232 + u * 22 + Math.sin(u * 8) * 5, 790 - u * 60); }
      dust(c, t, 24, 300, 100, 1000, 500, '#ffd8a0'); ombre(c, .5);
    } },
    trainA: { img: ['trainA', 'trainA-range'], vie(c, t, st, I) {
      tempete(c, t, 494, 104, 612, 352, 170, [700, 1010]); givre(c, 508, 118, 584, 324, 1); plein(c, I[st.f.pz_pack ? 'trainA-range' : 'trainA']);
      c.fillStyle = 'rgba(60,64,72,.85)'; c.font = 'italic bold 19px "Segoe Print","Comic Sans MS",cursive'; c.textAlign = 'center'; c.fillText(st.f.pz_schedule ? '★ ✓' : '★ = ?', 180, 446); c.textAlign = 'left';
      const f = flick(t * .4, 3); glow(c, 800, 44, 420, '#ffd8a0', .2 * f); glow(c, 800, 44, 60, '#fff2cc', .5 * f); glow(c, 432, 236, 120, '#ffc887', .24 * flick(t * .3, 5));
      if (!st.f.doc_ticket) glow(c, 486, 876, 40, '#fff0b8', .1 + .12 * Math.sin(t * 2)); dust(c, t, 22, 200, 100, 1200, 640, '#ffe6b8'); ombre(c, .5);
    } },
    trainB: { img: ['trainB'], vie(c, t, st, I) {
      tempete(c, t, 94, 104, 1412, 272, 260, [330, 700, 1080, 1400]); for (let k = 0; k < 4; k++) givre(c, 108 + k * 360, 118, 304, 244, k * 5 + 2); plein(c, I['trainB']);
      [400, 800, 1200].forEach((x, i) => { const f = flick(t * .4, i); glow(c, x, 40, 330, '#ffd8a0', .17 * f); glow(c, x, 40, 46, '#fff2cc', .5 * f); }); [440, 800, 1160].forEach((x, i) => glow(c, x, 212, 110, '#ffc887', .22 * flick(t * .3, i + 4))); [200, 585].forEach((x, i) => glow(c, x, 490, 170, '#ffb878', .24 * flick(t * .3, i + 8)));
      vapeur(c, t, 310, 520, 100, .34); vapeur(c, t * 1.3, 1488, 356, 90, .26, 3); dust(c, t, 22, 100, 100, 1400, 600, '#ffe6b8'); ombre(c, .48);
    } },
    trainC: { img: ['trainC'], vie(c, t, st, I) {
      plein(c, I['trainC']); const ok = st.f.pz_valves; c.lineCap = 'round';
      for (let k = 0; k < 3; k++) { const x = 170 + k * 100, a = (ok ? .35 : -1.5 + k * .25) + Math.sin(t * (ok ? 2 : 9) + k * 2) * (ok ? .06 : .05); c.strokeStyle = '#c0392b'; c.lineWidth = 3.4; c.beginPath(); c.moveTo(x - Math.sin(a) * 7, 360 + Math.cos(a) * 7); c.lineTo(x + Math.sin(a) * 23, 360 - Math.cos(a) * 23); c.stroke(); c.fillStyle = '#3a2a20'; c.beginPath(); c.arc(x, 360, 4.5, 0, TAU); c.fill(); }
      c.textAlign = 'center'; c.fillStyle = '#c0392b'; c.font = 'bold 15px "Segoe UI Symbol",Georgia'; c.fillText('▲', 270, 384); c.fillStyle = '#2a1c08'; c.font = 'bold 17px Consolas, monospace'; c.fillText('⚡ CHAUFFAGE · RADIO', 1310, 172); c.fillStyle = '#28303a'; c.font = 'bold 27px "Segoe UI Symbol",Georgia'; ['★', '●', '▲', '■', '◆', '♥'].forEach((s, k) => c.fillText(s, 1200 + (k % 3) * 110, 250 + Math.floor(k / 3) * 120)); c.textAlign = 'left';
      const f = flick(t * 1.4, 2) * (ok ? 1 : .5); ajoute(c, 1, () => { glow(c, 270, 612, 90, '#ff9a3a', .5 * f); glow(c, 270, 660, ok ? 420 : 260, '#ff6a2a', .26 * f); }); if (ok) for (let i = 0; i < 9; i++) { const u = mod(t * .35 + R(i), 1); glow(c, 220 + R(i + 3) * 100 + Math.sin(t * 2 + i) * 8, 640 - u * 110, 5, '#ffb050', .9 * (1 - u)); }
      if (!ok) vapeur(c, t * 2.4, 472, 470, 120, .3, 4); glow(c, 912, 192, 34, '#ff4a3a', .45 + .4 * Math.sin(t * 3)); glow(c, 912, 318, 34, '#5aff7a', .45 - .4 * Math.sin(t * 3));
      const l = flick(t, 1); glow(c, 1070, 140, 300, '#ffc070', .24 * l); glow(c, 1070, 140, 50, '#ffe6a8', .6 * l); dust(c, t, 26, 100, 100, 1400, 640, '#ffe0b0'); ombre(c, .5);
    } }
  };

  const etat = {}, est = window.Photos && window.Photos.est;
  for (const [id, d] of Object.entries(D)) {
    const vieux = window.Scenes[id], I = {}; let reste = d.img.length, lance = false;
    d.charge = () => { if (lance) return; lance = true; for (const n of d.img) { const i = new Image(); i.decoding = 'async'; i.onload = () => { I[n] = i; if (!--reste) { etat[id] = 1; if (window.Photos.pret) window.Photos.pret(id); } }; i.src = DIR + n + '.webp'; } };
    window.Scenes[id] = (c, t, st) => {
      d.charge(); if (!etat[id]) return vieux(c, t, st);
      const m = id.slice(0, -1); if (st.v && Object.keys(st.v).length) for (const k in D) if (k.startsWith(m)) D[k].charge();   // prépare les pièces voisines
      c.imageSmoothingQuality = 'high'; d.vie(c, t, st, I);
    };
  }
  window.Evasion3D = { prepare: id => { const m = id.slice(0, -1); for (const k in D) if (k.startsWith(m)) D[k].charge(); } };   // toutes les pièces d'une aventure, dès l'entrée
  window.Photos.est = id => !!etat[id] || est(id);
})();
