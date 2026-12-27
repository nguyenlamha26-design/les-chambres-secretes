// Décors 3D des jeux d'évasion : images rendues dans Blender (outils/evasion3d.py), animées et mises à jour selon la partie.
// Tant que les images d'une pièce ne sont pas chargées (ou si l'une manque), l'ancien décor dessiné reste affiché.
(() => {
  'use strict';
  const W = 1600, H = 900, { TAU, R, mod, lg, rg, glow, flick, dust, flame, OCT, rr, uvLamp, uvText, lightning } = window.SK, DIR = 'decors3d/evasion/';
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
  const PERSO = ['chaise', 'fantome', 'fantome-rire', 'fantome-edgar', 'araignee', 'chauve1', 'chauve2'].map(k => 'hallS-' + k), BO = { hallA: [[155, 588, .8], [464, 588, .8], [694, 36, .7], [907, 36, .7], [832, 52, .7], [735, 52, .7]], hallB: [[454, 730, 1.1], [510, 748, 1.1]], hallC: [[400, 684, .8], [890, 755, .9], [1075, 684, .8]] };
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

  // manoir hanté : personnages découpés (case de 420 × 400), centrés en (x, y)
  const perso = (c, I, n, x, y, k, a = 1, rot = 0, dir = 1) => { const i = I['hallS-' + n]; if (!i) return; c.save(); c.globalAlpha = a; c.translate(x, y); c.rotate(rot); c.scale(k * dir, k); c.drawImage(i, -210, -200, 420, 400); c.restore(); };
  const bougies = (c, t, L) => { for (const [x, y, k] of L) { const f = flick(t, x * .01); c.fillStyle = '#ffe09a'; c.beginPath(); c.ellipse(x, y - 9 * k, 3.6 * k, 10 * k * f, Math.sin(t * 3 + x) * .06, 0, TAU); c.fill(); glow(c, x, y - 9 * k, 26 * k, '#fff0c0', .7 * f); glow(c, x, y - 8 * k, 130 * k, '#ffa84a', .26 * f); } };
  const lueurs = (c, t, L) => { for (const [x, y, r] of L) { const f = flick(t * 1.2, x); glow(c, x, y, r, '#ffb040', .32 * f); glow(c, x, y, r * 2.6, '#ff8a2a', .13 * f); } };
  const lune = (c, x, y, r) => { glow(c, x, y, r * 4.4, '#cfd8ff', .5); c.fillStyle = rg(c, x - r * .2, y - r * .2, r * 1.1, 0, '#fffdf2', 1, '#f1e3b4'); c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.fillStyle = 'rgba(205,185,130,.35)'; for (const [a, b, q] of [[-.3, -.15, .2], [.3, .3, .24], [.15, -.4, .13], [-.25, .45, .11]]) { c.beginPath(); c.arc(x + a * r, y + b * r, q * r, 0, TAU); c.fill(); } };
  const nues = (c, t, y0, n, w, col) => { for (let i = 0; i < n; i++) { const x = mod(R(i + 2) * 2200 + t * (7 + i * 2), 2200) - 300, y = y0 + R(i + 8) * 170, g = c.createRadialGradient(0, 0, 0, 0, 0, 200); g.addColorStop(0, col); g.addColorStop(1, col.replace(/[\d.]+\)$/, '0)')); c.save(); c.translate(x, y); c.scale(w, .2); c.fillStyle = g; c.fillRect(-200, -200, 400, 400); c.restore(); } };
  Object.assign(D, {
    hallA: { img: ['hallA', 'hallA-ancetres', ...PERSO], vie(c, t, st, I) {
      plein(c, I['hallA']); const CA = [[590, 140, 120, 160], [750, 120, 120, 190], [910, 140, 120, 160], [650, 340, 100, 90], [810, 340, 100, 90]];
      if (st.f.pz_catch) zone(c, I['hallA-ancetres'], [560, 96, 500, 356]);
      else CA.forEach(([x, y, w, h], k) => { const u = Math.sin(t * .8 + k * 1.7), a = Math.max(0, u); glow(c, x + w / 2, y + h / 2, w * .9, '#a8c0ff', .12 + .14 * a); c.save(); c.beginPath(); c.rect(x + 5, y + 5, w - 10, h - 10); c.clip(); perso(c, I, k === 1 ? 'fantome-edgar' : k % 2 ? 'fantome-rire' : 'fantome', x + w / 2 + Math.sin(t * .6 + k) * 6, y + h * (1.22 - .68 * Math.min(1, a * 1.6)) + Math.sin(t * 2 + k) * 3, w / 330, .95); c.restore(); });
      { const pa = Math.sin(t * 2.4) * .13; c.save(); c.beginPath(); c.rect(1088, 332, 84, 270); c.clip(); c.translate(1130, 330); c.rotate(pa); c.strokeStyle = '#e0b04a'; c.lineWidth = 3.4; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 200); c.stroke(); c.fillStyle = rg(c, -6, 204, 26, 0, '#fff0b8', .5, '#e0a83a', 1, '#8a5a1a'); c.beginPath(); c.arc(0, 212, 22, 0, TAU); c.fill(); c.restore(); }
      c.textAlign = 'center'; c.fillStyle = '#4a3208'; c.font = 'bold 15px "Segoe UI Symbol",Georgia'; c.fillText('★●▲', 1387, 512); c.fillText('■◆♥', 1387, 531); c.textAlign = 'left';
      const p = .3 + .18 * Math.sin(t * 2); glow(c, 270, 595, 150, '#9ec4ff', p); glow(c, 262, 584, 22, '#ffffff', .5 + .3 * Math.sin(t * 2)); for (let i = 0; i < 7; i++) { const a = t * .7 + i * TAU / 7; glow(c, 270 + Math.cos(a) * 58, 594 + Math.sin(a) * 20, 7, '#d8e6ff', .5 + .4 * Math.sin(t * 3 + i)); }
      bougies(c, t, BO.hallA); lueurs(c, t, [[86, 798, 70], [976, 778, 78], [1074, 810, 52]]); if (!st.f.doc_dare) glow(c, 692, 688, 70, '#fff0c8', .1 + .1 * Math.sin(t * 2.2));
      { const u = mod(t * .05, 1); if (u < .55) { const x = -120 + u / .55 * 1850, y = 200 + Math.sin(u * 22) * 46; perso(c, I, Math.sin(t * 15) > 0 ? 'chauve1' : 'chauve2', x, y, .3, 1, Math.cos(u * 22) * .16); } }
      dust(c, t, 24, 60, 80, 1480, 620, '#d8c8ff'); ombre(c, .5);
    } },
    hallB: { img: ['hallB', 'hallB-ouvert', ...PERSO], vie(c, t, st, I) {
      c.save(); c.beginPath(); c.arc(800, 300, 200, 0, TAU); c.clip(); c.fillStyle = lg(c, 0, 100, 0, 500, 0, '#182258', 1, '#4a3a86'); c.fillRect(590, 90, 420, 420); for (let i = 0; i < 34; i++) { c.fillStyle = `rgba(255,255,255,${.3 + .6 * Math.abs(Math.sin(t * .8 + i))})`; c.beginPath(); c.arc(610 + R(i) * 380, 110 + R(i + 9) * 370, .8 + R(i + 4), 0, TAU); c.fill(); } lune(c, 884, 216, 48); nues(c, t, 330, 6, .9, 'rgba(120,120,200,.4)'); { const u = mod(t * .07, 1); perso(c, I, Math.sin(t * 14) > 0 ? 'chauve1' : 'chauve2', 560 + u * 480, 240 + Math.sin(u * 14) * 24, .17); } c.restore();
      plein(c, I['hallB']); if (st.f.pz_pins) { zone(c, I['hallB-ouvert'], [1070, 440, 390, 350]); glow(c, 1262, 620, 150, '#ffd68a', .22 + .06 * Math.sin(t * 2)); } else glow(c, 1262, 668, 46, '#ffe0a0', .12 + .12 * Math.sin(t * 2));
      { const y = st.f.pz_web ? 214 + Math.sin(t * .9) * 10 : 300 + Math.sin(t * .7) * 62, x = 790 + Math.sin(t * .45) * 26; c.strokeStyle = 'rgba(230,234,255,.7)'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(800, 106); c.lineTo(x, y - 34); c.stroke(); perso(c, I, 'araignee', x, y, .33, 1, Math.sin(t * .9) * .08); }
      { const a = Math.sin(t * 1.25) * .055; c.save(); c.fillStyle = 'rgba(12,4,10,.35)'; c.beginPath(); c.ellipse(742, 832, 105, 13, 0, 0, TAU); c.fill(); c.translate(742, 700); c.rotate(a); c.translate(-742 + a * 90, -700); c.drawImage(I['hallS-chaise'], 540, 420, 400, 460); c.restore(); }
      if (st.f.doc_edgar) perso(c, I, 'fantome-edgar', 1010 + Math.sin(t * .5) * 16, 560 + Math.sin(t * 1.4) * 12, .4, .72);
      bougies(c, t, BO.hallB); lueurs(c, t, [[1478, 806, 66]]); { const f = flick(t, 1); glow(c, 1040, 112, 300, '#ffc070', .22 * f); glow(c, 1040, 112, 46, '#fff0c0', .6 * f); }
      dust(c, t, 34, 100, 80, 1400, 720, '#ffe6d0'); ombre(c, .5);
    } },
    hallC: { img: ['hallC', ...PERSO], vie(c, t, st, I) {
      c.fillStyle = lg(c, 0, 0, 0, 520, 0, '#101a4c', .6, '#3a3588', 1, '#7a5a9c'); c.fillRect(0, 0, W, 560); for (let i = 0; i < 90; i++) { c.fillStyle = `rgba(255,255,255,${.25 + .55 * Math.abs(Math.sin(t * .7 + i))})`; c.beginPath(); c.arc(R(i) * W, R(i + 5) * 380, .7 + R(i + 3), 0, TAU); c.fill(); }
      lune(c, 1060, 128, 62); nues(c, t, 90, 9, 1.5, 'rgba(150,135,215,.32)');
      for (let i = 0; i < 4; i++) { const u = mod(t * .03 + i * .27, 1), x = -100 + u * 1800, y = 110 + i * 46 + Math.sin(u * 20 + i) * 26; perso(c, I, Math.sin(t * 14 + i * 2) > 0 ? 'chauve1' : 'chauve2', x, y, .2 + (i % 2) * .07, 1, Math.cos(u * 20 + i) * .14); }
      plein(c, I['hallC']);
      const G = st.f.pz_mines ? 'fantome-rire' : 'fantome', gx = 640 + Math.sin(t * .35) * 300; perso(c, I, G, gx, 520 + Math.sin(t * 1.3) * 16, .3, .78, Math.cos(t * .35) * .1); if (st.f.pz_mines) { perso(c, I, 'fantome-edgar', 1010 + Math.sin(t * .6) * 40, 500 + Math.sin(t * 1.6) * 14, .32, .85); perso(c, I, 'fantome-rire', 330 + Math.sin(t * .5 + 2) * 40, 540 + Math.sin(t * 1.5 + 1) * 14, .26, .8); }
      bougies(c, t, BO.hallC); lueurs(c, t, [[1455, 735, 84], [568, 168, 50], [1031, 168, 50]]);
      for (let i = 0; i < 9; i++) { const x = mod(R(i) * 2200 + t * (10 + R(i + 2) * 14), 2200) - 300, y = 600 + R(i + 4) * 260, g = c.createRadialGradient(0, 0, 0, 0, 0, 260); g.addColorStop(0, `rgba(190,200,240,${.15 + .04 * Math.sin(t * .6 + i)})`); g.addColorStop(1, 'rgba(190,200,240,0)'); c.save(); c.translate(x, y); c.scale(1.4, .2); c.fillStyle = g; c.fillRect(-260, -260, 520, 520); c.restore(); }
      lucioles(c, t, 9); ombre(c, .5);
    } }
  });

  // atelier de Noël
  const NOEL = ['cloche', 'lutin', 'lutin-joie', 'lutine', 'lutine-joie', 'renne', 'renne-nez', 'traineau'].map(k => 'xmasS-' + k);
  const pere = (c, I, n, x, y, k, rot = 0, dir = 1, sy = 1) => { const i = I['xmasS-' + n]; if (!i) return; c.save(); c.translate(x, y); c.rotate(rot); c.scale(k * dir, k * sy); c.drawImage(i, -210, -200, 420, 400); c.restore(); };
  // lutin debout : (x, y) = ses pieds ; il respire, et saute de joie quand l'épreuve de la pièce est réussie
  const debout = (c, t, I, n, x, y, k, gai) => { const s = gai ? Math.abs(Math.sin(t * 3.2)) * 26 * k : 0, q = gai ? 1 : 1 + Math.sin(t * 2.2) * .012; c.fillStyle = `rgba(20,10,20,${.28 - s * .004})`; c.beginPath(); c.ellipse(x, y, 62 * k, 11 * k, 0, 0, TAU); c.fill(); pere(c, I, gai || mod(t, 9) > 7.6 ? n + '-joie' : n, x, y - 162 * k * q - s, k, Math.sin(t * 1.1) * .02, 1, q); };
  const boreale = (c, t, x, y, w, h) => { ajoute(c, 1, () => { for (let k = 0; k < 3; k++) for (let i = 0; i < 44; i++) { const u = i / 43, X = x + u * w, v = Math.sin(u * 7 + t * .35 + k * 1.7) * .16 + Math.sin(u * 15 - t * .22 + k) * .06, Y = y + h * (.3 + k * .13 + v), L = h * (.34 + .12 * Math.sin(u * 11 + t * .5 + k)); c.globalAlpha = .1 + .09 * Math.sin(u * 23 + t * .9 + k * 2); c.fillStyle = lg(c, 0, Y - L, 0, Y + 14, 0, 'rgba(120,90,255,0)', .5, k === 1 ? '#5ad0ff' : '#6a8aff', .85, '#5affb0', 1, 'rgba(90,255,176,0)'); c.fillRect(X - w / 80, Y - L, w / 36, L + 14); } }); };
  const etoiles = (c, t, n, x, y, w, h) => { for (let i = 0; i < n; i++) { c.fillStyle = `rgba(255,255,255,${.25 + .6 * Math.abs(Math.sin(t * .8 + i))})`; c.beginPath(); c.arc(x + R(i) * w, y + R(i + 5) * h, .7 + R(i + 3), 0, TAU); c.fill(); } };
  Object.assign(D, {
    xmasA: { img: ['xmasA', ...NOEL], vie(c, t, st, I) {
      plein(c, I['xmasA']); const ok = st.f.pz_bells, OR = [[0, .3], [1, .34], [2, .38], [3, .42], [4, .46]];
      for (const [k, e] of OR) { const x = 150 + k * 80, a = Math.sin(t * 2.6 + k * .9) * (ok ? .24 : .05); c.save(); c.translate(x, 134); c.rotate(a); c.strokeStyle = '#c8322a'; c.lineWidth = 4; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 34 + k * 8); c.stroke(); pere(c, I, 'cloche', 0, 34 + k * 8 + 105 * e, e); c.restore(); if (ok) glow(c, x, 210, 60, '#ffe08a', .14 + .12 * Math.sin(t * 5 + k * 2)); }
      for (let k = 0; k < 16; k++) { const col = ['#ff5a4a', '#ffd040', '#5ab0ff', '#6aff90'][k % 4], a = Math.max(0, Math.sin(t * 2.4 + k * 1.3)); glow(c, 50 + k * 100, 72 + 16 * Math.sin((50 + k * 100 - 160) / 400 * TAU + Math.PI / 2), 30, col, .75 * a); }
      debout(c, t, I, 'lutin', 520, 786, .66, st.f.pz_wrap); debout(c, t + 3, I, 'lutine', 1086, 778, .6, ok);
      c.textAlign = 'center'; c.fillStyle = '#4a3208'; c.font = 'bold 15px "Segoe UI Symbol",Georgia'; c.fillText('★●▲', 1346, 512); c.fillText('■◆♥', 1346, 531); c.textAlign = 'left';
      { const f = flick(t * 1.4, 2); glow(c, 74, 715, 180, '#ff8a3a', .3 * f); } [546, 1130].forEach((x, i) => { const f = flick(t * .3, i); glow(c, x, 60, 360, '#ffd8a0', .16 * f); glow(c, x, 58, 44, '#fff2cc', .5 * f); }); if (!st.f.doc_mother) glow(c, 270, 530, 130, '#fff0c0', .06 + .07 * Math.sin(t * 2.2));
      vapeur(c, t, 118, 556, 90, .3); dust(c, t, 24, 100, 100, 1400, 640, '#ffe6b8'); ombre(c, .42);
    } },
    xmasB: { img: ['xmasB', 'xmasB-ouvert', ...NOEL], vie(c, t, st, I) {
      c.save(); c.beginPath(); c.rect(1140, 110, 350, 300); c.clip(); c.fillStyle = lg(c, 0, 110, 0, 400, 0, '#0b1540', 1, '#2a4a86'); c.fillRect(1140, 110, 350, 300); etoiles(c, t, 26, 1140, 110, 350, 160); boreale(c, t, 1140, 110, 350, 200); c.fillStyle = '#dfeaff'; c.beginPath(); c.moveTo(1140, 372); c.quadraticCurveTo(1240, 330, 1330, 358); c.quadraticCurveTo(1420, 380, 1490, 348); c.lineTo(1490, 412); c.lineTo(1140, 412); c.fill();
      for (let k = 0; k < 6; k++) { const x = 1166 + k * 60, h = 54 + R(k) * 30, y = 366 - R(k + 4) * 10; for (let j = 0; j < 3; j++) { c.fillStyle = j % 2 ? '#2a5f58' : '#23514c'; c.beginPath(); c.moveTo(x, y - h + j * h * .24); c.lineTo(x - 11 - j * 6, y - h * .55 + j * h * .27); c.lineTo(x + 11 + j * 6, y - h * .55 + j * h * .27); c.fill(); } c.fillStyle = 'rgba(240,248,255,.85)'; c.beginPath(); c.moveTo(x, y - h); c.lineTo(x - 7, y - h * .76); c.lineTo(x + 7, y - h * .76); c.fill(); } flocons(c, t, 40, 1140, 110, 350, 300); c.restore();
      plein(c, I['xmasB']); if (st.f.pz_advent) { zone(c, I['xmasB-ouvert'], [610, 50, 430, 400]); glow(c, 820, 270, 280, '#ffe08a', .12 + .05 * Math.sin(t * 2)); }
      { const g = st.f.pz_cookies, s = g ? Math.abs(Math.sin(t * 3.2)) * 18 : 0; c.save(); c.beginPath(); c.rect(400, 300, 760, 387); c.clip(); pere(c, I, g || mod(t, 8) > 6.6 ? 'lutine-joie' : 'lutine', 880 + Math.sin(t * .4) * 14, 640 - s, .82, Math.sin(t * 1.2) * .025); c.restore(); }
      { const f = flick(t * 1.2, 4); glow(c, 272, 628, 190, '#ff9a3a', .26 * f); } vapeur(c, t, 190, 418, 110, .34); vapeur(c, t * 1.3, 404, 440, 70, .3, 3); [520, 1080].forEach((x, i) => { const f = flick(t * .3, i); glow(c, x, 66, 380, '#ffe0b0', .15 * f); glow(c, x, 66, 44, '#fff6dc', .5 * f); });
      glow(c, 1265, 650, 60, '#fff1c0', .1 + .1 * Math.sin(t * 2)); dust(c, t, 20, 100, 100, 1400, 600, '#fff0d0'); ombre(c, .36);
    } },
    xmasC: { img: ['xmasC', ...NOEL], vie(c, t, st, I) {
      c.fillStyle = lg(c, 0, 0, 0, 480, 0, '#081238', .6, '#20407e', 1, '#5a7ab8'); c.fillRect(0, 0, W, 520); etoiles(c, t, 100, 0, 0, W, 380); boreale(c, t, -40, 10, 1680, 360); plein(c, I['xmasC']);
      [[970, 'renne', 0], [1230, 'renne-nez', 2]].forEach(([x, n, p]) => { c.save(); c.beginPath(); c.rect(x - 68, 292, 136, 160); c.clip(); pere(c, I, n, x + Math.sin(t * .6 + p) * 6, 430 + Math.sin(t * 1.5 + p) * 3, n === 'renne' ? .5 : .43, Math.sin(t * .8 + p) * .03); c.restore(); }); { const a = .55 + .35 * Math.sin(t * 3); glow(c, 1208 + Math.sin(t * .6 + 2) * 6, 421, 40, '#ff4030', a); }
      const lit = st.f.pz_garland; for (let k = 0; k < 40; k++) { const v = Math.floor(k / 7), u = R(k + 3) * 2 - 1, y = 226 + v * 82 + (1 - u * u) * 14, x = 380 + u * (52 + v * 33), col = ['#ff5a4a', '#ffd040', '#5ab0ff', '#6aff90'][k % 4], a = lit ? .55 + .4 * Math.sin(t * 3 + k) : Math.sin(t * 6 + k * 2.3) > .8 ? .7 : 0; if (a > 0) glow(c, x, y, 20, col, a); } glow(c, 380, 108, lit ? 190 : 80, '#fff0a0', lit ? .55 + .1 * Math.sin(t * 3) : .25);
      const G = st.f.pz_sled, a = t * .5, sx = G ? 1110 + Math.cos(a) * 250 : 900 + Math.sin(t * .6) * 50, sy = G ? 700 + Math.sin(a) * 66 : 742, k = .34 + (sy - 640) * .0011, dir = G ? (Math.sin(a) > 0 ? -1 : 1) : 1;
      c.fillStyle = 'rgba(40,80,140,.22)'; c.beginPath(); c.ellipse(sx, sy + 4, 150 * k, 20 * k, 0, 0, TAU); c.fill(); if (G) pere(c, I, 'lutin-joie', sx - 20 * dir, sy - 200 * k, k * .8, Math.sin(t * 3) * .05); pere(c, I, 'traineau', sx, sy - 100 * k, k, 0, dir);
      debout(c, t, I, 'lutine', 610, 716, .42, lit || G);
      { const f = flick(t * .4, 2); glow(c, 1500, 160, 0, '#fff', 0); glow(c, 1500, 324, 60, '#fff0c8', .55 * f); glow(c, 1500, 324, 300, '#ffc070', .2 * f); [970, 1230].forEach(x => glow(c, x, 370, 120, '#ffb45a', .16 * f)); }
      flocons(c, t, 170, 0, 0, W, H); ombre(c, .38);
    } }
  });

  // Le Grand Jeu : dortoir, cour peinte, grotte
  const JEU = ['hote', 'hote-gagne', 'hote-perdu', 'bascule'].map(k => 'gamesS-' + k);
  Object.assign(D, {
    gamesA: { img: ['gamesA', 'gamesA-billes'], vie(c, t, st, I) {
      plein(c, I['gamesA']); if (st.f.pz_nim) zone(c, I['gamesA-billes'], [290, 520, 210, 90]); else for (let i = 0; i < 4; i++) glow(c, 340 + i * 42, 566 + (i % 2) * 6, 11, '#ffffff', Math.max(0, Math.sin(t * 2.4 + i * 1.9)) * .8);
      [160, 560, 960, 1400].forEach((x, i) => { const f = Math.sin(t * 9 + i * 40) > .985 ? .5 : 1; glow(c, x, 40, 300, '#fff0d0', .16 * f); });
      c.textAlign = 'center'; [[256, 168], [424, 330], [688, 262]].forEach(([x, y], i) => { for (let k = 0; k < 3; k++) { const u = mod(t * .22 + k / 3 + i * .2, 1); c.fillStyle = `rgba(255,255,255,${.85 * Math.sin(u * Math.PI)})`; c.font = `italic bold ${13 + u * 13}px Georgia`; if (y < 400 && !(x > 620 && x < 980 && y < 350)) c.fillText('z', x + u * 26 + Math.sin(u * 8) * 5, y - u * 46); } });
      c.fillStyle = '#d8232f'; c.font = 'bold 17px "Segoe UI Symbol",Georgia'; c.fillText('★●▲■◆♥', 706, 290);
      for (let k = 0; k < 4; k++) { const u = mod(t * .4 + k / 4, 1); c.font = `${22 + u * 8}px Georgia`; c.fillStyle = `rgba(255,226,130,${.9 * Math.sin(u * Math.PI)})`; c.fillText(k % 2 ? '♪' : '♫', 836 + Math.sin(u * 5 + k * 2) * 34, 700 - u * 110); } c.textAlign = 'left';
      { const p = .5 + .5 * Math.sin(t * 3); c.lineCap = 'round'; c.lineWidth = 5; for (let k = 1; k < 4; k++) { c.strokeStyle = `rgba(255,226,140,${.6 * Math.max(0, Math.sin(t * 3 - k * .7))})`; c.beginPath(); c.arc(1452, 205, 74 + k * 16 + p * 4, Math.PI * .78, Math.PI * 1.12); c.stroke(); } }
      if (!st.f.locker) glow(c, 1268, 420, 46, '#fff0c0', .12 + .12 * Math.sin(t * 2)); dust(c, t, 18, 60, 80, 1480, 620, '#ffffff'); ombre(c, .4);
    } },
    gamesB: { img: ['gamesB', ...JEU], vie(c, t, st, I) {
      plein(c, I['gamesB']); const u = Math.sin(t * .8), g = st.f.pz_soleil || u > .25, o = !g && u > -.05;
      for (const [y, col, on] of [[160, '#ff4a34', !g && !o], [240, '#ffc030', o], [320, '#4aff8a', g]]) if (on) { c.save(); c.beginPath(); c.arc(1361, y, 33, 0, TAU); c.clip(); c.globalCompositeOperation = 'lighter'; c.fillStyle = rg(c, 1356, y - 5, 36, 0, '#ffffff', .4, col, 1, col); c.globalAlpha = .75; c.fillRect(1320, y - 40, 80, 80); c.restore(); glow(c, 1361, y, 150, col, .5); }
      { const a = st.f.pz_seesaw ? Math.sin(t * 1.2) * .012 : Math.sin(t * .9) * .1; c.save(); c.translate(440, 648); c.rotate(a); c.drawImage(I['gamesS-bascule'], 420 - 800, 240 - 450, 760, 260); c.restore(); }
      { const n = st.f.pz_rps ? 'hote-perdu' : mod(t, 7) > 5.4 ? 'hote-gagne' : 'hote', s = Math.sin(t * 1.7); c.save(); c.beginPath(); c.rect(760, 200, 460, 422); c.clip(); c.translate(990 + Math.sin(t * .7) * 5, 530 + s * 3); c.rotate(Math.sin(t * .9) * .03); c.scale(.92, .92); c.drawImage(I['gamesS-' + n], -210, -160, 420, 460); c.restore(); }
      c.textAlign = 'center'; c.font = '34px "Segoe UI Emoji","Noto Color Emoji"'; c.fillStyle = '#fff'; ['✊', '✋', '✌️'].forEach((h, k) => c.fillText(h, 912 + k * 78, 628 - Math.max(0, Math.sin(t * 2.6 - k * .8)) * 6)); if (st.f.pz_rps) { c.fillStyle = '#6a2ab0'; c.font = 'bold 34px "Segoe UI Symbol"'; c.fillText('■', 990, 720); } c.textAlign = 'left';
      for (let i = 0; i < 3; i++) { const v = mod(t * .05 + i * .37, 1), x = -40 + v * 1700, y = 360 + i * 60 + Math.sin(v * 30 + i) * 34, w = Math.abs(Math.sin(t * 11 + i)) * .9 + .1; c.save(); c.translate(x, y); c.rotate(Math.sin(v * 30) * .4); c.fillStyle = ['#ff8ab0', '#ffd24a', '#7ac8ff'][i]; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * 7 * w, -3, 8 * w, 9, s * .5, 0, TAU); c.ellipse(s * 5 * w, 6, 5 * w, 6, 0, 0, TAU); c.fill(); } c.fillStyle = '#3a2a30'; c.fillRect(-1.2, -7, 2.4, 15); c.restore(); }
      dust(c, t, 14, 0, 300, W, 500, '#fff8e0'); ombre(c, .3);
    } },
    gamesC: { img: ['gamesC', 'gamesC-gue'], vie(c, t, st, I) {
      plein(c, I['gamesC']); if (st.f.pz_stones) zone(c, I['gamesC-gue'], [270, 560, 1010, 230]);
      c.lineCap = 'round'; for (let k = 0; k < 26; k++) { const y = 586 + R(k) * 250, q = (y - 540) / 260, x = mod(R(k + 9) * 1900 + t * (26 + 60 * q), 1900) - 150, w = 40 + 90 * q; c.strokeStyle = `rgba(170,240,250,${(.1 + .16 * q) * (.6 + .4 * Math.sin(t * 2 + k))})`; c.lineWidth = 1 + 1.6 * q; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + w * .5, y - 6 * q - 2, x + w, y); c.stroke(); }
      for (const [x, y, k] of [[372, 334, 1], [800, 312, 1], [1212, 346, 1]]) { flame(c, t + x, x, y, .62); const f = flick(t, x); glow(c, x, y - 18, 300, '#ff9a3a', .26 * f); glow(c, x, y - 14, 60, '#ffe0a0', .6 * f); ajoute(c, .16 * f, () => { c.fillStyle = lg(c, 0, 590, 0, 840, 0, '#ffb060', 1, 'rgba(0,0,0,0)'); for (let j = 0; j < 9; j++) c.fillRect(x - 26 + Math.sin(t * 3 + j * 1.8) * 16, 596 + j * 26, 52 - j * 3, 5); }); }
      c.textAlign = 'center'; c.fillStyle = '#b8481a'; c.font = 'bold 22px "Segoe UI Symbol",Georgia'; c.fillText('★●▲', 1410, 396); c.fillText('■◆♥', 1410, 424); c.textAlign = 'left';
      for (let i = 0; i < 5; i++) { const u = mod(t * .5 + R(i), 1), x = 180 + R(i + 4) * 1240, y0 = 90 + R(i + 6) * 60; if (u < .55) { c.fillStyle = 'rgba(190,240,255,.8)'; c.beginPath(); c.ellipse(x, y0 + (u / .55) ** 2 * 560, 2, 5, 0, 0, TAU); c.fill(); } else { const v = (u - .55) / .45; c.strokeStyle = `rgba(200,245,255,${.6 * (1 - v)})`; c.lineWidth = 1.6; c.beginPath(); c.ellipse(x, y0 + 562, 6 + v * 46, 2 + v * 11, 0, 0, TAU); c.stroke(); } }
      lucioles(c, t, 10); glow(c, 180, 270, 200, '#8affe0', .08 + .05 * Math.sin(t * 1.4)); ombre(c, .45);
    } }
  });

  // La ville vide : rue, métro, toit ; le Joker anime les écrans
  const joker = (c, I, x, y, k, t, rit) => { c.save(); c.translate(x + Math.sin(t * .9) * 6 * k, y + Math.sin(t * 2.1) * 7 * k); c.rotate(Math.sin(t * 1.3) * .05); c.scale(k, k); c.drawImage(I['emptyS-joker' + (rit ? '-rit' : '')], -230, -210, 460, 420); c.restore(); };
  const trame = (c, x, y, w, h, t) => { c.fillStyle = 'rgba(0,0,0,.13)'; for (let q = y; q < y + h; q += 4) c.fillRect(x, q, w, 1.6); const b = y + mod(t * 70, h + 80) - 80; c.fillStyle = 'rgba(255,255,255,.05)'; c.fillRect(x, Math.max(y, b), w, Math.max(0, Math.min(60, y + h - b, b + 60 - y))); };
  Object.assign(D, {
    emptyA: { img: ['emptyA', 'emptyA-carte', 'emptyS-joker', 'emptyS-joker-rit'], vie(c, t, st, I) {
      plein(c, I['emptyA']); if (!st.f.doc_card) { zone(c, I['emptyA-carte'], [420, 715, 180, 160]); glow(c, 508, 795, 90, '#ffe9b0', .22 + .14 * Math.sin(t * 3)); }
      const ok = st.f.pz_knights; c.save(); c.beginPath(); c.rect(74, 84, 612, 312); c.clip(); c.fillStyle = lg(c, 74, 84, 686, 396, 0, ok ? '#7a1f4a' : '#3a1c86', 1, ok ? '#c8406a' : '#7a2f9a'); c.fillRect(74, 84, 612, 312);
      c.save(); c.translate(560, 260); for (let i = 0; i < 14; i++) { c.rotate(TAU / 14); c.fillStyle = 'rgba(255,255,255,.05)'; c.beginPath(); c.moveTo(0, 0); c.lineTo(700, -70 + Math.sin(t * .4) * 40); c.lineTo(700, 60); c.fill(); } c.restore();
      [['J', '♠'], ['Q', '♥'], ['K', '♣'], ['A', '♦']].forEach(([l, q], k) => { const x = 132 + k * 98, y = 240 + Math.sin(t * 1.5 + k * .9) * 9, r = q === '♥' || q === '♦', col = r ? '#e03a5a' : '#2a2350'; c.save(); c.translate(x, y); c.rotate(Math.sin(t * 1.1 + k) * .06); c.fillStyle = 'rgba(0,0,0,.3)'; rr(c, -38, -56, 84, 122, 10); c.fill(); c.fillStyle = '#fffaf2'; rr(c, -42, -61, 84, 122, 10); c.fill(); c.textAlign = 'center'; c.fillStyle = col; c.font = 'bold 21px Georgia'; c.fillText(l, -28, -38); c.fillText(l, 28, 52); c.font = '54px "Segoe UI Symbol",Georgia'; c.fillText(q, 0, 8); 
        const cl = mod(t + k * 1.3, 4) < .14; c.fillStyle = '#2a2350'; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * 11, 25, 3.4, cl ? .8 : 4.6, 0, 0, TAU); c.fill(); } c.strokeStyle = '#2a2350'; c.lineWidth = 2.4; c.lineCap = 'round'; c.beginPath(); k % 2 ? c.arc(0, 42, 6, Math.PI * 1.15, Math.PI * 1.85) : c.arc(0, 32, 7, .3, Math.PI - .3); c.stroke(); c.restore(); });
      joker(c, I, 566, 286, .62, t, ok || mod(t, 6) > 4.6); trame(c, 74, 84, 612, 312, t); c.restore(); glow(c, 380, 240, 460, ok ? '#ff5a8a' : '#8a5aff', .2 + .06 * Math.sin(t * 2));
      const n = Math.sin(t * 17) > .2 && Math.sin(t * .9) > .93 ? .45 : 1; c.textAlign = 'center'; c.save(); c.shadowBlur = 16; c.shadowColor = '#ff4aa0'; c.fillStyle = `rgba(255,190,225,${n})`; c.font = 'bold 34px Consolas,monospace'; c.fillText('DÉPANNEUR', 1090, 184); c.shadowColor = '#3affea'; c.fillStyle = `rgba(190,255,248,${n})`; c.font = 'bold 46px Consolas,"Segoe UI Symbol",monospace'; c.fillText(st.f.pz_matches ? '♥' : '8 + 3 = 4 ?', 1090, 264); c.restore(); c.textAlign = 'left'; glow(c, 1090, 220, 330, '#ff4aa0', .16 * n);
      if (Math.sin(t * 4) > 0) glow(c, 1468, 637, 70, '#ff4a2a', .6); glow(c, 866, 44, 260, '#ffdf9a', .22);
      for (let i = 0; i < 3; i++) { const u = mod(t * .045 + i * .36, 1), x = W + 80 - u * 1800, y = 560 + i * 90 + Math.sin(u * 26 + i) * 46; c.save(); c.translate(x, y); c.rotate(u * 22 + i); c.scale(1, .5 + .4 * Math.sin(u * 40)); c.fillStyle = '#f4f0e4'; c.fillRect(-19, -13, 38, 26); c.fillStyle = '#9a96a8'; for (let l = 0; l < 3; l++) c.fillRect(-14, -8 + l * 7, 28 - l * 5, 2.4); c.restore(); }
      dust(c, t, 14, 0, 100, W, 700, '#d8d0ff'); ombre(c, .35);
    } },
    emptyB: { img: ['emptyB', 'emptyB-juste', 'emptyS-joueurs'], vie(c, t, st, I) {
      plein(c, I['emptyB']); if (st.f.pz_coins) zone(c, I['emptyB-juste'], [755, 325, 370, 200]); const ok = st.f.pz_torch;
      const p = ok ? 1 : .55 + .45 * Math.abs(Math.sin(t * 1.3)) * (Math.sin(t * 13) > .8 ? .5 : 1); glow(c, 430, 470, 210, '#ffd890', .22 * p);
      ajoute(c, .3 * p, () => { const g = lg(c, 330, 0, 640, 0, 0, '#ffe9b0', 1, 'rgba(255,220,150,0)'); c.fillStyle = g; const a = Math.sin(t * .8) * 26; c.beginPath(); c.moveTo(321, 646); c.lineTo(640, 520 + a); c.lineTo(640, 700 + a); c.fill(); });
      { const sa = ok ? Math.abs(Math.sin(t * 5)) * 14 : 0, k = .72; c.save(); c.translate(360, 770 - sa); c.rotate(Math.sin(t * 1.4) * .012); c.scale(k, k * (1 + Math.sin(t * 2.2) * .008)); c.drawImage(I['emptyS-joueurs'], -310, -300, 620, 340); c.restore(); }
      if (!st.f.pz_ropes) { const u = mod(t * .06, 1), x = 1236 + u * 236, y = 607 - Math.sin(u * 9) * 5, f = flick(t, 3); glow(c, x, y, 60, '#ffb040', .85 * f); c.strokeStyle = '#ffe9a0'; c.lineWidth = 2; for (let i = 0; i < 7; i++) { const a = R(i + Math.floor(t * 14)) * TAU, r = 7 + R(i * 3 + Math.floor(t * 14)) * 15; c.beginPath(); c.moveTo(x + Math.cos(a) * 4, y + Math.sin(a) * 4); c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); c.stroke(); } }
      glow(c, 1362, 706, 44, '#ff5a3a', Math.sin(t * 4) > 0 ? .5 : .1);
      { const pts = [[1244, 224], [1330, 224], [1370, 210], [1478, 210]], u = mod(t * .12, 1) * 3, i = Math.floor(u), q = u - i, a = pts[i], b = pts[i + 1], x = a[0] + (b[0] - a[0]) * q, y = a[1] + (b[1] - a[1]) * q; c.fillStyle = '#e84a5a'; c.beginPath(); c.arc(x, y, 6, 0, TAU); c.fill(); glow(c, x, y, 26, '#ff6a7a', .5); }
      [900, 1360].forEach((x, i) => glow(c, x, 36, 260, '#fff2d8', Math.sin(t * 11 + i * 30) > .97 ? .04 : .16)); dust(c, t, 14, 700, 60, 860, 700, '#ffffff'); ombre(c, .35);
    } },
    emptyC: { img: ['emptyC', 'emptyS-joker', 'emptyS-joker-rit'], vie(c, t, st, I) {
      c.fillStyle = lg(c, 0, 0, 0, 640, 0, '#141a4e', .6, '#4a3a8a', 1, '#c86a9a'); c.fillRect(0, 0, W, 660); etoiles(c, t, 90, 0, 0, W, 380); lune(c, 1470, 110, 44); nues(c, t, 200, 4, 1.4, 'rgba(190,170,255,.12)');
      const ok = st.f.pz_countdown; if (ok) { for (const [x, s] of [[180, 1], [1330, -1]]) ajoute(c, .35, () => { const a = -Math.PI / 2 + Math.sin(t * .5 + x) * .5; c.fillStyle = rg(c, x, 640, 800, 0, '#fff0c0', 1, 'rgba(255,240,190,0)'); c.beginPath(); c.moveTo(x, 640); c.lineTo(x + Math.cos(a - .07) * 900, 640 + Math.sin(a - .07) * 900); c.lineTo(x + Math.cos(a + .07) * 900, 640 + Math.sin(a + .07) * 900); c.fill(); }); }
      plein(c, I['emptyC']); c.save(); c.beginPath(); c.rect(386, 126, 828, 196); c.clip(); c.fillStyle = lg(c, 386, 0, 1214, 0, 0, '#3a1c86', 1, '#8a2f7a'); c.fillRect(386, 126, 828, 196); joker(c, I, 520, 250, .5, t, !ok && mod(t, 6) > 3.4);
      c.textAlign = 'center'; c.shadowBlur = 24; c.shadowColor = '#ffb020'; c.fillStyle = '#ffd870'; c.font = 'bold 140px Consolas,"Segoe UI Symbol",monospace'; c.fillText(ok ? '◆' : String(100 + Math.floor(t * 7) % 900), 860, 272); c.shadowBlur = 0; trame(c, 386, 126, 828, 196, t); c.restore();
      c.textAlign = 'center'; [25, 50, 7, 3, 9, 100].forEach((n, k) => { c.fillStyle = '#8af0ff'; c.font = 'bold 50px Consolas,monospace'; c.fillText(String(n), 454 + k * 131, 398 + Math.sin(t * 2 + k) * 2); }); c.fillStyle = '#ffd27a'; c.font = 'bold 17px "Segoe UI Symbol",Georgia'; c.fillText('★●▲', 1400, 588); c.fillText('■◆♥', 1400, 614); c.textAlign = 'left'; glow(c, 800, 280, 560, '#b07aff', .14 + .04 * Math.sin(t * 2));
      if (Math.sin(t * 3) > 0) glow(c, 1400, 426, 90, '#ff4a3a', .7); for (let i = 0; i < 12; i++) { const a = i * TAU / 12, y = 1.2; glow(c, 800 + Math.cos(a) * 292, 764 - Math.sin(a) * 74, 40, '#7affc8', .25 + .35 * Math.max(0, Math.sin(t * 3 - i * .52))); }
      dust(c, t, 12, 0, 0, W, 600, '#ffffff'); ombre(c, .35);
    } }
  });

  // L'Académie de Brumeval : un crapaud apprenti, un hibou savant, un miroir qui a du caractère
  const MAGIE = ['crapaud', 'crapaud-joie', 'hibou', 'hibou-joie', 'livre', 'livre-joie', 'masque', 'masque-joie', 'balai', 'roue', 'roue-b', 'parchemin'].map(k => 'magicS-' + k);
  const mage = (c, I, n, x, y, k, rot = 0, sx = 1, sy = 1) => { const i = I['magicS-' + n]; if (!i) return; c.save(); c.translate(x, y); c.rotate(rot); c.scale(k * sx, k * sy); c.drawImage(i, -210, -200, 420, 400); c.restore(); };
  const etinc = (c, t, x, y, r, n, col) => { for (let i = 0; i < n; i++) { const u = mod(t * (.25 + R(i) * .3) + R(i + 3), 1), a = R(i + 7) * TAU + t * .4, q = r * (.3 + u * .7), s = 5 * Math.sin(u * Math.PI) * (.6 + R(i + 2)); c.fillStyle = col; c.globalAlpha = Math.sin(u * Math.PI); c.save(); c.translate(x + Math.cos(a) * q, y + Math.sin(a) * q * .8 - u * 26); c.beginPath(); for (let k = 0; k < 8; k++) { const b = k * Math.PI / 4, w = k % 2 ? s * .3 : s; c.lineTo(Math.cos(b) * w, Math.sin(b) * w); } c.fill(); c.restore(); } c.globalAlpha = 1; };
  const bougeoirs = (c, t, L) => { for (const [x, y, k] of L) { flame(c, t + x, x, y, k); const f = flick(t, x); glow(c, x, y - 8, 34 * k / .4, '#fff0c0', .5 * f); glow(c, x, y - 8, 210, '#ffa84a', .16 * f); } };
  Object.assign(D, {
    magicA: { img: ['magicA', 'magicA-fait', ...MAGIE], vie(c, t, st, I) {
      plein(c, I['magicA']); const ok = st.f.pz_potion, col = ok ? '#ffe27a' : '#74f0a0'; if (ok) zone(c, I['magicA-fait'], [520, 420, 560, 360]);
      c.save(); c.beginPath(); c.rect(560, 0, 480, 531); c.clip(); const sa = ok ? Math.abs(Math.sin(t * 3.4)) * 16 : 0; mage(c, I, 'crapaud' + (ok || mod(t, 8) > 6.8 ? '-joie' : ''), 800 + Math.sin(t * 1.6) * 7, 462 - sa, .78, Math.sin(t * 1.6) * .04, 1, 1 + Math.sin(t * 2.4) * .008); c.restore();
      glow(c, 800, 556, 300, col, .22 + .05 * Math.sin(t * 2)); for (let k = 0; k < 13; k++) { const u = mod(t * .32 + R(k), 1), x = 620 + R(k + 5) * 360, r = 5 + R(k + 2) * 10; if (Math.abs(x - 800) < 90 && u > .12) continue; c.globalAlpha = Math.min(1, u * 6) * (1 - u) * .85; const y = 552 - u * 170, q = x + Math.sin(t * 2 + k) * 9; c.fillStyle = rg(c, q - r * .3, y - r * .3, r, 0, '#ffffff', .35, col, 1, col); c.beginPath(); c.arc(q, y, r * (.7 + u * .5), 0, TAU); c.fill(); } c.globalAlpha = 1; etinc(c, t, 800, 440, ok ? 330 : 240, ok ? 26 : 10, ok ? '#fff2a8' : '#c8ffd8');
      for (let k = 0; k < 6; k++) flame(c, t * 1.2 + k * 3, 690 + k * 44, 806 - (k % 2) * 10, .8 + (k % 3) * .16); glow(c, 800, 790, 330, '#ff8a3a', .3 * flick(t, 2));
      { const y = 180 + Math.sin(t * 1.3) * 11, a = Math.sin(t * .9) * .035; glow(c, 800, y, 270, '#ffe9b0', .22); mage(c, I, 'parchemin', 800, y, .86, a); c.save(); c.translate(800, y); c.rotate(a); c.textAlign = 'center'; c.fillStyle = '#7a3a9a'; c.font = 'bold 26px "Segoe UI Symbol",Georgia'; c.fillText('★ ● ▲ ■ ◆ ♥', 0, -14); c.restore(); c.textAlign = 'left'; }
      glow(c, 392, 540, 60, '#d8c0ff', .5 + .3 * Math.sin(t * 4)); etinc(c, t + 4, 392, 540, 60, 9, '#f0e0ff');
      for (let k = 0; k < 28; k++) { const w = Math.max(0, Math.sin(t * 1.3 + R(k) * 60) - .72) * 3; if (w > 0) glow(c, 1156 + (k % 7) * 54, 204 + Math.floor(k / 7) * 104, 34, '#ffffff', .4 * w); }
      bougeoirs(c, t, [[172, 288, .4], [1021, 288, .4]]); dust(c, t, 18, 0, 0, W, 700, '#e8d0ff'); ombre(c, .4);
    } },
    magicB: { img: ['magicB', ...MAGIE], vie(c, t, st, I) {
      c.save(); c.beginPath(); c.rect(1120, 70, 400, 570); c.clip(); c.fillStyle = lg(c, 0, 80, 0, 620, 0, '#141c5a', .6, '#4a4ab0', 1, '#c88ac8'); c.fillRect(1120, 70, 400, 570); etoiles(c, t, 50, 1130, 90, 360, 420); lune(c, 1400, 200, 34);
      { const u = mod(t * .16, 1); if (u < .22) { const q = u / .22; c.strokeStyle = `rgba(255,255,230,${Math.sin(q * Math.PI)})`; c.lineWidth = 2.6; c.beginPath(); c.moveTo(1160 + q * 280, 130 + q * 150); c.lineTo(1160 + q * 280 - 64, 130 + q * 150 - 34); c.stroke(); } }
      c.fillStyle = '#232a6a'; c.beginPath(); c.moveTo(1120, 640); for (let i = 0; i <= 12; i++) c.lineTo(1120 + i * 34, 560 - Math.abs(Math.sin(i * 1.7)) * 62); c.lineTo(1530, 640); c.fill(); for (let i = 0; i < 5; i++) glow(c, 1160 + i * 74, 590 + (i % 2) * 12, 15, '#ffd88a', .8);
      const bu = st.f.pz_broom ? 1.6 : 1; mage(c, I, 'balai', 1310 + Math.sin(t * .8 * bu) * 26, 440 + Math.sin(t * 1.9 * bu) * 16, .66, -.14 + Math.sin(t * 1.3 * bu) * .1); etinc(c, t, 1400, 440, 70, 9, '#ffe9a0'); c.restore();
      plein(c, I['magicB']); const ok = st.f.pz_clock, w = ok ? .5 : .9;
      mage(c, I, 'roue', 292, 470, .4, t * w); mage(c, I, 'roue-b', 380, 448, .27, -t * w * 1.48 + .2); mage(c, I, 'roue-b', 312, 372, .25, -t * w * 1.6); glow(c, 330, 400, 230, '#ffe0b0', .1);
      { const mn = ok ? 0 : t * .6, h = ok ? 0 : t * .05; c.lineCap = 'round'; for (const [a, l, e, col] of [[h, 92, 13, '#6a3ab0'], [mn, 138, 9, '#e8407a']]) { c.save(); c.translate(330, 400); c.rotate(a); c.strokeStyle = 'rgba(40,20,60,.25)'; c.lineWidth = e; c.beginPath(); c.moveTo(4, 12); c.lineTo(4, -l + 6); c.stroke(); c.strokeStyle = col; c.beginPath(); c.moveTo(0, 16); c.lineTo(0, -l); c.stroke(); c.restore(); } c.fillStyle = rg(c, 326, 396, 14, 0, '#fff6d0', 1, '#d89a30'); c.beginPath(); c.arc(330, 400, 13, 0, TAU); c.fill(); }
      { const g = st.f.pz_stars, sa = g ? Math.abs(Math.sin(t * 3.4)) * 15 : 0, p = Math.sin(t * .5) > .55 ? .14 : 0; mage(c, I, 'hibou' + (g || mod(t, 7) > 5.8 ? '-joie' : ''), 330, 119 - sa, .5, Math.sin(t * 1.2) * .03 + p, 1, 1 + Math.sin(t * 2) * .01); }
      if (!st.f.pz_stars) for (let i = 0; i < 5; i++) glow(c, 650 + i * 90, 548, 26, '#fff0a8', .35 * Math.max(0, Math.sin(t * 2 + i * 1.3))); glow(c, 958, 218, 50, '#a8dcff', .3 + .15 * Math.sin(t * 1.7));
      bougeoirs(c, t, [[602, 206, .4], [661, 503, .34], [992, 488, .34]]); dust(c, t, 16, 0, 0, W, 700, '#d8e0ff'); ombre(c, .35);
    } },
    magicC: { img: ['magicC', ...MAGIE], vie(c, t, st, I) {
      plein(c, I['magicC']); const ok = st.f.pz_mirror;
      c.save(); c.beginPath(); c.moveTo(604, 688); c.lineTo(604, 320); c.ellipse(800, 320, 196, 168, 0, Math.PI, TAU); c.lineTo(996, 688); c.closePath(); c.clip(); c.fillStyle = lg(c, 0, 140, 0, 700, 0, 'rgba(120,90,230,.35)', 1, 'rgba(60,200,230,.28)'); c.fillRect(590, 130, 420, 570);
      for (let i = 0; i < 5; i++) { const u = mod(t * .1 + i / 5, 1); c.strokeStyle = `rgba(210,200,255,${.4 * (1 - u)})`; c.lineWidth = 3; c.beginPath(); c.ellipse(800, 440, 40 + u * 260, 34 + u * 290, 0, 0, TAU); c.stroke(); } { const x = 560 + mod(t * .16, 1.6) * 420; c.fillStyle = 'rgba(255,255,255,.1)'; c.beginPath(); c.moveTo(x, 130); c.lineTo(x + 70, 130); c.lineTo(x - 60, 700); c.lineTo(x - 130, 700); c.fill(); }
      c.save(); c.translate(800, 440 + Math.sin(t * 1.4) * 8); c.shadowBlur = 26; if (ok) { c.shadowColor = '#ff5a9a'; c.fillStyle = '#ffb0cc'; c.textAlign = 'center'; const p = 1 + Math.max(0, Math.sin(t * 5)) * .08; c.scale(p, p); c.font = 'bold 150px "Segoe UI Symbol",Georgia'; c.fillText('♥', 0, 50); } else { c.shadowColor = '#b08aff'; c.strokeStyle = `rgba(235,225,255,${.75 + .2 * Math.sin(t * 2)})`; c.lineWidth = 10; c.lineJoin = c.lineCap = 'round'; c.beginPath(); c.moveTo(-60, -100); c.lineTo(60, -100); c.lineTo(0, 24); c.lineTo(60, 104); c.stroke(); } c.restore(); etinc(c, t, 800, 440, 210, ok ? 24 : 12, ok ? '#ffd0e4' : '#d8ccff'); c.restore();
      mage(c, I, 'masque' + (ok || mod(t, 8) > 6.6 ? '-joie' : ''), 800, 128 + Math.sin(t * 1.5) * 2, .54, Math.sin(t * .8) * .03);
      for (const [x, y, k, i] of [[1106, 520, .34, 0], [470, 150, .3, 2], [1100, 120, .26, 4]]) { const b = t * .55 + i * 1.7, q = Math.sin(t * 7 + i); mage(c, I, 'livre' + (ok || Math.sin(b) > .6 ? '-joie' : ''), x + Math.sin(b) * 34, y + Math.sin(b * 2) * 18 - q * 4, k, Math.sin(b * 1.3) * .14, .9 + .1 * q); etinc(c, t + i, x + Math.sin(b) * 34, y + 40, 40, 4, '#ffe0a8'); }
      c.textAlign = 'center'; c.font = 'bold 25px "Segoe UI Symbol",Georgia'; ['★', '●', '▲', '■', '◆', '♥'].forEach((s, k) => { const a = Math.PI - (k + .5) * Math.PI / 6, x = 1350 + Math.cos(a) * 109, y = 304 - Math.sin(a) * 109, p = .55 + .45 * Math.sin(t * 2 - k * .8); glow(c, x, y, 42, '#c8b0ff', .5 * p); c.fillStyle = `rgba(255,240,190,${.65 + .35 * p})`; c.fillText(s, x, y + 9); }); c.textAlign = 'left';
      bougeoirs(c, t, [[522, 205, .4], [1107, 205, .4], [548, 632, .4], [1560, 648, .4]]); dust(c, t, 20, 0, 0, W, 800, '#ffe8d0'); ombre(c, .4);
    } }
  });

  // La Famille Corsetti : tout le monde a filé, sauf le chat, la souris et la mouette
  const CORSE = ['chat', 'chat-joie', 'souris', 'souris-joie', 'mouette', 'mouette-joie'].map(k => 'mafiaS-' + k);
  const bete = (c, t, I, n, x, y, k, gai, bas, dir = 1) => { const i = I['mafiaS-' + n + (gai || mod(t + x, 8) > 6.9 ? '-joie' : '')]; if (!i) return; const sa = gai ? Math.abs(Math.sin(t * 3.4)) * 14 * k : 0, q = 1 + Math.sin(t * 2.1) * .012; c.fillStyle = 'rgba(20,8,10,.28)'; c.beginPath(); c.ellipse(x, y, 74 * k, 11 * k, 0, 0, TAU); c.fill(); c.save(); c.translate(x, y - sa); c.rotate(Math.sin(t * 1.1) * .018); c.scale(k * dir, k * q); c.drawImage(i, -210, -200 - bas, 420, 400); c.restore(); };
  const fumee = (c, t, x, y, n) => { for (let i = 0; i < n; i++) { const u = mod(t * .09 + i / n, 1); c.fillStyle = `rgba(255,240,225,${.1 * Math.sin(u * Math.PI)})`; c.beginPath(); c.ellipse(x + Math.sin(u * 7 + i) * 40, y - u * 230, 24 + u * 70, 12 + u * 28, 0, 0, TAU); c.fill(); } };
  Object.assign(D, {
    mafiaA: { img: ['mafiaA', 'mafiaA-mot', ...CORSE], vie(c, t, st, I) {
      plein(c, I['mafiaA']); if (!st.f.doc_note) { zone(c, I['mafiaA-mot'], [90, 690, 220, 90]); glow(c, 192, 738, 70, '#fff0c0', .2 + .14 * Math.sin(t * 3)); }
      bete(c, t, I, 'chat', 650, 436, .62, st.f.pz_poker, 181); [500, 800, 1100].forEach((x, k) => { const f = flick(t, k); glow(c, x, 116, 270, '#ffb866', .24 * f); glow(c, x, 110, 60, '#fff0c8', .45 * f); });
      if (!st.f.pz_phone) { const s = Math.sin(t * 5) > 0; glow(c, 1306, 300, 54, '#ff4a3a', s ? .6 : .15); glow(c, 1374, 300, 54, '#ff4a3a', s ? .15 : .6); if (mod(t, 3) < 1.2) { c.strokeStyle = 'rgba(255,220,150,.7)'; c.lineWidth = 3; c.lineCap = 'round'; for (const q of [-1, 1]) for (let i = 1; i < 3; i++) { c.beginPath(); c.arc(1340, 290, 70 + i * 14 + Math.sin(t * 40) * 2, q > 0 ? -.45 : Math.PI - .35, q > 0 ? .35 : Math.PI + .45); c.stroke(); } } }
      for (let i = 0; i < 9; i++) { const w = Math.max(0, Math.sin(t * 1.2 + R(i) * 40) - .75) * 4; if (w) glow(c, 420 + R(i + 3) * 780, 200 + (i % 2) * 118, 34, '#ffffff', .5 * w); } fumee(c, t, 960, 600, 6); dust(c, t, 22, 0, 0, W, 700, '#ffd8a0'); ombre(c, .4);
    } },
    mafiaB: { img: ['mafiaB', ...CORSE], vie(c, t, st, I) {
      plein(c, I['mafiaB']); const ok = st.f.pz_ledger; bete(c, t, I, 'souris', 1300, 605, .46, ok, 163);
      if (!ok) for (let i = 0; i < 4; i++) { const u = mod(t * .35 + i / 4, 1); c.globalAlpha = Math.sin(u * Math.PI); c.fillStyle = '#8a4a2a'; c.font = 'italic bold 19px Georgia'; c.fillText('?$+%'[i], 744 + i * 32 + Math.sin(u * 6 + i) * 6, 512 - u * 62); c.globalAlpha = 1; } else glow(c, 800, 520, 150, '#ffe08a', .4);
      [[190, 316, '#e8324a'], [324, 220, '#3a6ae8'], [412, 262, '#3ab86a'], [300, 372, '#f0b030']].forEach(([x, y, k], i) => glow(c, x, y - 2, 34, k, st.f.pz_map ? .55 : Math.max(0, Math.sin(t * 2 - i * 1.4)) * .7));
      bougies(c, t, [[624, 482, 1.3]]); glow(c, 1070, 476, 170, '#c8ffb0', .26 + .02 * Math.sin(t * 9)); glow(c, 750, 150, 200, '#ffd8a0', .18); fumee(c, t, 640, 470, 4); dust(c, t, 18, 0, 0, W, 700, '#ffe8c0'); ombre(c, .4);
    } },
    mafiaC: { img: ['mafiaC', ...CORSE], vie(c, t, st, I) {
      plein(c, I['mafiaC']); bete(c, t, I, 'mouette', 686, 371, .6, st.f.pz_cargo, 193);
      { const a = Math.sin(t * 1.2) * .16, x = 1000 - 260 + Math.sin(a) * 150, y = Math.cos(a) * 150; c.strokeStyle = '#20242e'; c.lineWidth = 3; c.beginPath(); c.moveTo(740, 0); c.lineTo(x, y - 14); c.stroke(); c.save(); c.translate(x, y); c.rotate(-a); c.fillStyle = '#e8763a'; c.beginPath(); c.moveTo(-34, 0); c.quadraticCurveTo(-28, -26, -8, -28); c.lineTo(8, -28); c.quadraticCurveTo(28, -26, 34, 0); c.fill(); c.fillStyle = '#fff4d0'; c.beginPath(); c.arc(0, 4, 13, 0, TAU); c.fill(); c.restore(); const f = flick(t, 1); glow(c, x, y + 6, 70, '#fff0c0', .7 * f); glow(c, x, y + 30, 520, '#ffd890', .22 * f); }
      [180, 420, 660].forEach((x, i) => { const u = mod(t * .13, 1) * 1900 - 200 - x; glow(c, x + 85, 58, 130, '#fff0c0', .12 + .5 * Math.max(0, 1 - Math.abs(u) / 200)); });
      c.textAlign = 'center'; c.fillStyle = '#ffd27a'; c.font = 'bold 17px "Segoe UI Symbol",Georgia'; c.fillText('★●▲', 1370, 623); c.fillText('■◆♥', 1370, 649); c.textAlign = 'left'; if (!st.f.pz_alibi) for (let i = 0; i < 5; i++) glow(c, 1142 + i % 3 * 108 + (i > 2 ? 54 : 0), 156 + (i > 2 ? 140 : 0), 26, '#ff5a6a', Math.max(0, Math.sin(t * 2 - i * 1.25)) * .7); else glow(c, 1250, 280, 230, '#ffe08a', .25);
      nues(c, t, 700, 5, 1.6, 'rgba(180,210,230,.12)'); dust(c, t, 22, 0, 0, W, 800, '#ffe8c0'); ombre(c, .4);
    } }
  });

  // L'Agora du temps : les penseurs en personne
  const PENSE = ['socrate', 'platon', 'descartes', 'rousseau', 'marx'], penseur = (c, t, I, n, x, y, k, gai, dir = 1) => { const i = I['philoS-' + n + (gai || mod(t + x * .01, 8) > 6.8 ? '-joie' : '')]; if (!i) return; const sa = gai ? Math.abs(Math.sin(t * 3.3)) * 20 * k : 0, q = 1 + Math.sin(t * 2 + x) * .009; c.fillStyle = `rgba(50,30,20,${.28 - sa * .005})`; c.beginPath(); c.ellipse(x, y, 92 * k, 14 * k, 0, 0, TAU); c.fill(); c.save(); c.translate(x, y - sa); c.rotate(Math.sin(t * 1.1 + x) * .018); c.scale(k * dir, k * q); c.drawImage(i, -210, -382, 420, 400); c.restore(); };
  const P2 = n => [n, n + '-joie'].map(k => 'philoS-' + k);
  const colombe = (c, t, x, y, k) => { const b = Math.sin(t * 7 + x); c.save(); c.translate(x, y); c.scale(k, k); c.fillStyle = '#ffffff'; c.beginPath(); c.ellipse(0, 0, 17, 7, -.12, 0, TAU); c.fill(); c.beginPath(); c.arc(16, -6, 6, 0, TAU); c.fill(); c.fillStyle = '#f0e6e0'; c.beginPath(); c.moveTo(-6, -2); c.quadraticCurveTo(-12, -26 * b, -24, -30 * b); c.quadraticCurveTo(-2, -20 * b, 9, -2); c.fill(); c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(-14, 0); c.lineTo(-32, -4); c.lineTo(-30, 7); c.fill(); c.fillStyle = '#f0a040'; c.beginPath(); c.moveTo(21, -7); c.lineTo(28, -5); c.lineTo(21, -3); c.fill(); c.fillStyle = '#3a2a30'; c.beginPath(); c.arc(18, -8, 1.5, 0, TAU); c.fill(); c.restore(); };
  Object.assign(D, {
    philoA: { img: ['philoA', 'philoA-feu', ...P2('socrate'), ...P2('platon'), 'philoS-solide0', 'philoS-solide1', 'philoS-solide2'], vie(c, t, st, I) {
      c.fillStyle = lg(c, 0, 0, 0, 560, 0, '#6fb4e8', .45, '#ffd9a8', 1, '#fff0d0'); c.fillRect(0, 0, W, 600); glow(c, 1130, 150, 420, '#fff2c0', .7); c.fillStyle = '#fffbe4'; c.beginPath(); c.arc(1130, 150, 42, 0, TAU); c.fill(); nues(c, t, 60, 6, 1.1, 'rgba(255,255,255,.75)');
      plein(c, I['philoA']); for (let i = 0; i < 4; i++) { const u = mod(t * .035 + i * .26, 1); colombe(c, t + i, -60 + u * 1740, 210 + i * 26 + Math.sin(u * 14 + i) * 34, .7 + (i % 2) * .22); }
      if (!st.f.lant) { zone(c, I['philoA-feu'], [1360, 560, 100, 200]); glow(c, 1409, 698, 90, '#ffb850', .5 * flick(t, 4)); }
      penseur(c, t, I, 'socrate', 400, 782, .95, st.f.pz_socrates); penseur(c, t, I, 'platon', 1100, 800, .95, st.f.pz_plato);
      [[1226, 500, 0, '#8adcff'], [1290, 440, 1, '#ffd27a'], [1354, 508, 2, '#d8b8ff']].forEach(([x, y, k, col]) => { const i = I['philoS-solide' + k], q = y + Math.sin(t * 1.5 + k * 1.4) * 11, z = st.f.pz_plato ? .3 : .26; glow(c, x, q, 86, col, .42); c.save(); c.translate(x, q); c.rotate(t * .5 + k); c.scale(z * (1 + .1 * Math.sin(t * 1.3 + k)), z); c.drawImage(i, -210, -182, 420, 400); c.restore(); });
      glow(c, 790, 640, 130, '#fff6d8', st.f.doc_scroll ? .1 : .25 + .1 * Math.sin(t * 2.4)); dust(c, t, 18, 0, 0, W, 700, '#fff8dc'); ombre(c, .2);
    } },
    philoB: { img: ['philoB', ...P2('descartes'), ...P2('rousseau')], vie(c, t, st, I) {
      plein(c, I['philoB']); const ok = st.f.pz_descartes, u = ok ? 2.2 : t, x = 300 + Math.sin(u) * 82 + Math.sin(u * 2.7) * 18, y = 238 + Math.cos(u * 1.3) * 62;
      c.setLineDash([5, 6]); c.lineWidth = 2.5; c.strokeStyle = '#ff6a8a'; c.beginPath(); c.moveTo(x, y); c.lineTo(x, 330); c.moveTo(x, y); c.lineTo(183, y); c.stroke(); c.setLineDash([]); c.fillStyle = '#ff6a8a'; for (const [a, b] of [[x, 330], [183, y]]) { c.beginPath(); c.arc(a, b, 5, 0, TAU); c.fill(); }
      c.save(); c.translate(x, y); c.rotate(Math.cos(u) * .5); c.fillStyle = 'rgba(180,215,240,.85)'; for (const q of [-1, 1]) { c.beginPath(); c.ellipse(q * 8, -7 + (ok ? 0 : Math.sin(t * 60) * 2), 9, 5, q * -.6, 0, TAU); c.fill(); } c.fillStyle = '#4a4258'; c.beginPath(); c.ellipse(0, 0, 7, 9, 0, 0, TAU); c.fill(); for (const q of [-1, 1]) { c.fillStyle = '#ffffff'; c.beginPath(); c.arc(q * 4, -8, 4, 0, TAU); c.fill(); c.fillStyle = '#20202a'; c.beginPath(); c.arc(q * 4, -8.6, 2, 0, TAU); c.fill(); } c.restore();
      penseur(c, t, I, 'descartes', 390, 812, 1.02, ok); penseur(c, t, I, 'rousseau', 1170, 812, 1.02, st.f.pz_rousseau);
      if (st.f.pz_rousseau) for (let i = 0; i < 12; i++) { const v = mod(t * .22 + R(i), 1); c.save(); c.translate(1000 + R(i + 3) * 460, 80 + v * 640); c.rotate(v * 9 + i); c.fillStyle = ['#ff7a8a', '#ffd24a', '#7ac8ff', '#8ae0a0'][i % 4]; c.globalAlpha = Math.min(1, 4 * (1 - v)); c.fillRect(-7, -5, 14, 10); c.restore(); }
      [[650, 74], [684, 66], [720, 62], [764, 58], [836, 58], [880, 62], [916, 68], [948, 76]].forEach(([a, b], i) => glow(c, a, b, 40, '#ffe0a0', .3 * flick(t, i))); ajoute(c, .1, () => { c.fillStyle = lg(c, 865, 110, 700, 820, 0, '#fff8e0', 1, 'rgba(255,248,224,0)'); c.beginPath(); c.moveTo(788, 112); c.lineTo(942, 112); c.lineTo(900, 840); c.lineTo(560, 840); c.fill(); }); dust(c, t, 22, 560, 100, 420, 720, '#fff8e0'); ombre(c, .22);
    } },
    philoC: { img: ['philoC', ...P2('marx')], vie(c, t, st, I) {
      c.save(); c.beginPath(); c.rect(1180, 130, 340, 610); c.clip(); c.fillStyle = rg(c, 1350, 420, 330, 0, '#fff6d0', .35, '#ffc86a', .75, '#c86ab0', 1, '#4a3aa0'); c.fillRect(1180, 130, 340, 610); c.lineCap = 'round'; for (let k = 0; k < 7; k++) { const u = mod(t * .14 + k / 7, 1); c.strokeStyle = `rgba(255,250,225,${.75 * Math.sin(u * Math.PI)})`; c.lineWidth = 3 + 5 * u; for (let j = 0; j < 3; j++) { c.beginPath(); c.ellipse(1350, 420, 14 + u * 230, 18 + u * 320, .2, t * .7 + j * 2.1 + k, t * .7 + j * 2.1 + k + 1.3); c.stroke(); } } c.restore(); 
      plein(c, I['philoC']); glow(c, 1350, 420, 380, '#ffd890', .22 + .05 * Math.sin(t * 1.6)); c.textAlign = 'center'; c.fillStyle = '#ffd27a'; c.font = 'bold 18px "Segoe UI Symbol",Georgia'; c.fillText('★●▲', 1350, 590); c.fillText('■◆♥', 1350, 616); c.textAlign = 'left';
      penseur(c, t, I, 'marx', 235, 806, .98, st.f.pz_marx);
      c.save(); c.setLineDash([7, 8]); c.lineDashOffset = -t * 26; c.lineWidth = 3.5; c.strokeStyle = '#ffe9a0'; c.beginPath(); c.moveTo(822, 560); c.bezierCurveTo(800, 470, 860, 400, 930, 440); c.stroke(); c.restore(); { const u = st.f.pz_hcm ? 1 : .5 - .5 * Math.cos(t * .5), q = 1 - u, bz = (a, b, d, e) => q * q * q * a + 3 * q * q * u * b + 3 * q * u * u * d + u * u * u * e, x = bz(822, 800, 860, 930), y = bz(560, 470, 400, 440) + Math.sin(t * 3) * 2; glow(c, x, y, 34, '#fff4c0', .5); c.save(); c.translate(x, y); c.rotate(Math.sin(t * 2) * .1); c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(0, -20); c.lineTo(13, -3); c.lineTo(0, -3); c.fill(); c.beginPath(); c.moveTo(-2, -16); c.lineTo(-11, -3); c.lineTo(-2, -3); c.fill(); c.fillStyle = '#e8574a'; c.beginPath(); c.moveTo(-15, 0); c.lineTo(16, 0); c.lineTo(9, 9); c.lineTo(-9, 9); c.fill(); c.restore(); }
      glow(c, 412, 540, 150, '#c8ffb8', .2); glow(c, 850, 440, 110, '#ffffff', .1); lucioles(c, t, 6); dust(c, t, 20, 0, 0, W, 800, '#ffe8c0'); ombre(c, .38);
    } }
  });

  // Le Phare de Cap-aux-Brumes : la tempête dehors, le vieux chat marin dedans
  const marin = (c, t, I, n, x, y, k, gai, bas, dir = 1) => { const i = I['phareS-' + n + (gai || mod(t + x, 9) > 7.8 ? '-joie' : '')]; if (!i) return; const sa = gai ? Math.abs(Math.sin(t * 3.2)) * 14 * k : 0; c.fillStyle = 'rgba(10,14,30,.3)'; c.beginPath(); c.ellipse(x, y, 78 * k, 12 * k, 0, 0, TAU); c.fill(); c.save(); c.translate(x, y - sa); c.rotate(Math.sin(t * 1.1) * .018); c.scale(k * dir, k * (1 + Math.sin(t * 2) * .012)); c.drawImage(i, -210, -200 - bas, 420, 400); c.restore(); };
  const houle = (c, t, x, y, w, h, sea, terre) => {
    const L = lightning(t), sy = y + h * sea; c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.fillStyle = lg(c, 0, y, 0, sy, 0, '#1c2a5c', .7, '#46609e', 1, '#7a9ac8'); c.fillRect(x, y, w, h);
    for (let i = 0; i < 9; i++) { const X = x + mod(R(i) * w * 1.4 + t * (12 + i * 3), w * 1.4) - w * .2, Y = y + h * (.06 + R(i + 4) * .26), q = 60 + R(i + 2) * 90; c.fillStyle = `rgba(${40 + i * 6},${52 + i * 6},${100 + i * 7},.55)`; c.beginPath(); for (let j = -2; j < 3; j++) { c.moveTo(X + j * q * .55 + q * .5, Y); c.ellipse(X + j * q * .55, Y + Math.abs(j) * 7, q * .5, q * (.26 - Math.abs(j) * .04), 0, 0, TAU); } c.fill(); }
    if (L) { c.fillStyle = `rgba(225,232,255,${L * .5})`; c.fillRect(x, y, w, h); } if (terre) terre(sy);
    for (let k = 0; k < 6; k++) { const Y = sy + 4 + k * k * h * .011 + k * 6, a = 3 + k * 2.6; c.fillStyle = ['#2f5a96', '#2a5490', '#254c86', '#20447c', '#1b3c70', '#163464'][k]; c.beginPath(); c.moveTo(x, y + h); for (let q = x; q <= x + w + 14; q += 14) c.lineTo(q, Y + Math.sin(q * (.02 - k * .0015) + t * (1.2 + k * .22) + k * 2) * a - Math.max(0, Math.sin(q * .011 + t * .8 + k)) * a); c.lineTo(x + w, y + h); c.fill(); c.strokeStyle = `rgba(235,246,255,${.2 + k * .06})`; c.lineWidth = 1.6 + k * .3; c.beginPath(); let on = 0; for (let q = x; q <= x + w; q += 14) { if (Math.sin(q * .03 + k * 3 + t * .6) > .1) { const v = Y + Math.sin(q * (.02 - k * .0015) + t * (1.2 + k * .22) + k * 2) * a - Math.max(0, Math.sin(q * .011 + t * .8 + k)) * a; on ? c.lineTo(q, v) : c.moveTo(q, v); on = 1; } else on = 0; } c.stroke(); }
    c.strokeStyle = 'rgba(220,235,255,.34)'; c.lineWidth = 1.5; c.beginPath(); for (let k = 0; k < w * h / 2600; k++) { const X = x + mod(R(k) * w - t * 120, w), Y = y + mod(R(k + 3) * h + t * 640 * (.7 + R(k + 5) * .5), h); c.moveTo(X, Y); c.lineTo(X - 5, Y + 19); } c.stroke(); c.restore(); return L;
  };
  const PHARE = ['chat', 'chat-joie', 'mouette', 'mouette-joie', 'ballerine'].map(k => 'phareS-' + k);
  Object.assign(D, {
    phareA: { img: ['phareA', ...PHARE], vie(c, t, st, I) {
      houle(c, t, 70, 100, 370, 380, .62); plein(c, I['phareA']); const ok = st.f.pz_clock, h = ok ? (2.5 + t / 3600) * TAU / 12 : 0, m = ok ? (30 + t / 60) * TAU / 60 : 0;
      c.lineCap = 'round'; for (const [a, l, w] of [[h, 25, 6], [m, 37, 4]]) { c.strokeStyle = '#3a2a4a'; c.lineWidth = w; c.beginPath(); c.moveTo(560, 160); c.lineTo(560 + Math.sin(a) * l, 160 - Math.cos(a) * l); c.stroke(); } c.fillStyle = '#d8a040'; c.beginPath(); c.arc(560, 160, 5, 0, TAU); c.fill();
      c.save(); c.beginPath(); c.rect(527, 231, 66, 142); c.clip(); c.translate(560, 232); c.rotate(ok ? Math.sin(t * 3) * .2 : .1); c.strokeStyle = '#e8b850'; c.lineWidth = 4; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 100); c.stroke(); c.fillStyle = rg(c, -5, 101, 22, 0, '#fff2b8', .5, '#f0b840', 1, '#a86a18'); c.beginPath(); c.arc(0, 106, 17, 0, TAU); c.fill(); c.restore();
      if (!ok) { c.strokeStyle = '#1a1626'; c.lineWidth = 8; c.beginPath(); c.moveTo(526, 296); c.quadraticCurveTo(560, 318, 594, 304); c.stroke(); c.fillStyle = '#1a1626'; const q = Math.sin(t * 1.6) * 3; c.beginPath(); c.moveTo(594, 304); c.lineTo(608 + q, 340); c.lineTo(596 + q, 338); c.fill(); c.beginPath(); c.moveTo(594, 304); c.lineTo(588 + q, 348); c.lineTo(578 + q, 342); c.fill(); }
      { const mu = st.f.pz_music, a = mu ? t * 2.4 : .3, i = I['phareS-ballerine']; if (i) { c.save(); c.translate(1237, 316 - (mu ? Math.abs(Math.sin(t * 2.4)) * 4 : 0)); c.scale(.29 * (mu ? Math.cos(a) || .02 : 1), .29); c.drawImage(i, -210, -200, 420, 400); c.restore(); } if (mu) { glow(c, 1237, 330, 110, '#ffc8dc', .35); c.fillStyle = '#fff0a8'; for (let k = 0; k < 4; k++) { const u = mod(t * .35 + k / 4, 1); c.globalAlpha = Math.sin(u * Math.PI); c.font = '26px Georgia'; c.fillText(k % 2 ? '♪' : '♫', 1260 + Math.sin(u * 5 + k) * 40, 320 - u * 130); } c.globalAlpha = 1; } }
      marin(c, t, I, 'chat', 640, 862, .74, st.f.pz_music && ok, 182); { const f = flick(t, 2); glow(c, 988, 440, 330, '#ffb866', .28 * f); glow(c, 988, 436, 60, '#ffe9b0', .55 * f); } vapeur(c, t, 892, 512, 70, .07, 2); vapeur(c, t + 3, 950, 512, 70, .07, 2); if (lightning(t)) glow(c, 250, 300, 500, '#d8e4ff', .3 * lightning(t));
      dust(c, t, 16, 0, 0, W, 700, '#ffe8c8'); ombre(c, .38);
    } },
    phareB: { img: ['phareB', 'phareB-ecrit', ...PHARE], vie(c, t, st, I) {
      const L = houle(c, t, 505, 80, 590, 410, .64, sy => { c.fillStyle = '#1a2850'; c.beginPath(); c.moveTo(850, sy + 14); c.quadraticCurveTo(900, sy - 34, 970, sy - 30); c.quadraticCurveTo(1040, sy - 44, 1110, sy - 18); c.lineTo(1110, sy + 14); c.fill(); for (let i = 0; i < 4; i++) glow(c, 990 + i * 26, sy - 12 - i % 2 * 6, 9, '#ffd890', .8); const on = st.morse; c.fillStyle = on ? '#fffbe0' : '#5a5a70'; c.beginPath(); c.arc(944, sy - 34, 6, 0, TAU); c.fill(); if (on) glow(c, 944, sy - 34, 110, '#fff2b0', .95); });
      plein(c, I['phareB']); if (st.f.pz_log) zone(c, I['phareB-ecrit'], [640, 500, 330, 130]); { const a = Math.PI + .1 + Math.sin(t * 1.7) * .05; c.strokeStyle = '#c0383a'; c.lineCap = 'round'; c.lineWidth = 4; c.beginPath(); c.moveTo(180, 200); c.lineTo(180 + Math.cos(a) * 36, 200 + Math.sin(a) * 36); c.stroke(); c.fillStyle = '#d8a040'; c.beginPath(); c.arc(180, 200, 6, 0, TAU); c.fill(); }
      marin(c, t, I, 'chat', 1296, 722, .62, st.f.pz_log, 182); glow(c, 1390, 458, 60, '#ffe9a0', .3 + .1 * Math.sin(t * 5)); { c.strokeStyle = '#e8574a'; c.lineWidth = 3; const x = 1390 + Math.sin(t * .4) * 30; c.beginPath(); c.moveTo(x, 446); c.lineTo(x, 470); c.stroke(); }
      glow(c, 1096, 520, 290, '#ffd08a', .26 * flick(t, 4)); vapeur(c, t, 550, 528, 70, .07, 2); if (L) glow(c, 800, 280, 620, '#d8e4ff', .28 * L); if (!st.f.pz_report) glow(c, 212, 380, 60, '#fff4c8', .2 + .12 * Math.sin(t * 2.6)); dust(c, t, 14, 0, 0, W, 640, '#d8e8ff'); ombre(c, .38);
    } },
    phareC: { img: ['phareC', ...PHARE], vie(c, t, st, I) {
      const L = houle(c, t, 0, 0, W, 600, .66), u = mod(t * .05, 1.3); c.save(); c.translate(-80 + u * 1700, 180 + Math.sin(t * 1.3) * 26); c.rotate(Math.sin(t * 1.3) * .12); { const i = I['phareS-mouette-joie']; c.scale(.42, .42); c.drawImage(i, -210, -200, 420, 400); } c.restore();
      ajoute(c, .2 + .05 * Math.sin(t * 1.5), () => { for (const s of [-1, 1]) { const a = Math.sin(t * .35) * .22, x = 800 + s * 900; c.fillStyle = lg(c, 800, 0, x, 0, 0, '#ffe9a8', 1, 'rgba(255,233,168,0)'); c.beginPath(); c.moveTo(800, 400); c.lineTo(x, 330 + a * 500 * s); c.lineTo(x, 520 + a * 500 * s); c.lineTo(800, 440); c.fill(); } });
      plein(c, I['phareC']); glow(c, 800, 420, 330, '#fff0b8', .28 + .08 * Math.sin(t * 1.5)); glow(c, 800, 420, 90, '#fffbe8', .5); for (let i = 0; i < 8; i++) { const w = Math.max(0, Math.sin(t * 1.4 + i * 1.7)); glow(c, 800 + Math.sin(i * 2.4) * 110, 250 + i * 44, 26, '#ffffff', .6 * w); }
      c.textAlign = 'center'; c.fillStyle = '#ffd27a'; c.font = 'bold 17px "Segoe UI Symbol",Georgia'; c.fillText('★●▲', 800, 698); c.fillText('■◆♥', 800, 724); c.textAlign = 'left'; marin(c, t, I, 'chat', 1070, 826, .72, st.f.pz_last || st.f.pz_letter, 182); marin(c, t, I, 'mouette', 1440, 636, .5, false, 181); if (L) glow(c, 800, 200, 1000, '#d8e4ff', .25 * L); dust(c, t, 20, 0, 0, W, 900, '#e0e8ff'); ombre(c, .36);
    } }
  });

  // L'Autre Moi : un reflet qui a sa propre volonté, et le doudou de Lou
  const AUTRE = ['lapin', 'lapin-joie', 'reflet', 'reflet-joie', 'reflet-triste'].map(k => 'otherS-' + k);
  const doudou = (c, t, I, x, y, k, gai) => { const i = I['otherS-lapin' + (gai || mod(t + x, 9) > 7.6 ? '-joie' : '')]; if (!i) return; const sa = gai ? Math.abs(Math.sin(t * 3.4)) * 18 * k : 0; c.fillStyle = 'rgba(40,16,50,.28)'; c.beginPath(); c.ellipse(x, y, 74 * k, 12 * k, 0, 0, TAU); c.fill(); c.save(); c.translate(x, y - sa); c.rotate(Math.sin(t * 1.3) * .03); c.scale(k, k * (1 + Math.sin(t * 2.1) * .012)); c.drawImage(i, -210, -382, 420, 400); c.restore(); };
  Object.assign(D, {
    otherA: { img: ['otherA', 'otherA-peint', ...AUTRE], vie(c, t, st, I) {
      c.save(); c.beginPath(); c.rect(90, 130, 322, 360); c.clip(); c.fillStyle = lg(c, 0, 140, 0, 480, 0, '#9ab8e0', 1, '#e8eef8'); c.fillRect(90, 130, 322, 360);
      [[96, 270, 84, '#e08a6a'], [184, 236, 78, '#f0c078'], [266, 288, 70, '#8ab0c8'], [338, 252, 80, '#d87a8a']].forEach(([x, y, w, k], i) => { c.fillStyle = k; c.fillRect(x, y, w, 260); c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(x - 6, y + 4); c.lineTo(x + w / 2, y - 34); c.lineTo(x + w + 6, y + 4); c.quadraticCurveTo(x + w / 2, y + 14, x - 6, y + 4); c.fill(); for (let j = 0; j < 6; j++) { c.fillStyle = (i + j) % 3 ? '#ffe9b0' : '#5a6a88'; rr(c, x + 14 + j % 2 * (w / 2 - 6), y + 26 + (j >> 1) * 46, 20, 28, 3); c.fill(); } }); c.fillStyle = '#ffffff'; c.beginPath(); c.ellipse(250, 492, 200, 34, 0, 0, TAU); c.fill(); flocons(c, t, 50, 90, 130, 322, 360); c.restore();
      plein(c, I['otherA']); if (st.f.pz_paint) zone(c, I['otherA-peint'], [610, 385, 100, 100]); else glow(c, 666, 438, 60, '#f0e0ff', .18 + .14 * Math.sin(t * 2.6));
      { const on = Math.sin(t * 6) > 0; glow(c, 922, 292, 24, '#ff4a4a', on ? .9 : .15); } { const v = mod(t, 7) < .7 ? Math.sin(t * 90) * 1.6 : 0; glow(c, 958 + v, 690, 80, '#a8c8ff', .32 + .1 * Math.sin(t * 2)); if (v) { c.strokeStyle = 'rgba(190,215,255,.8)'; c.lineWidth = 3; for (const s of [-1, 1]) { c.beginPath(); c.arc(958, 686, 74, s > 0 ? -.3 : Math.PI - .3, s > 0 ? .3 : Math.PI + .3); c.stroke(); } } }
      glow(c, 1256, 440, 22, Math.sin(t * 3) > -.3 ? '#ff5a4a' : '#5a1a1a', .8); vapeur(c, t, 1040, 652, 76, .07, 2); doudou(c, t, I, 1210, 862, .52, st.f.pz_paint && st.f.pz_notes); dust(c, t, 12, 0, 0, W, 700, '#fff4e0'); ombre(c, .28);
    } },
    otherB: { img: ['otherB', 'otherB-ouvert', ...AUTRE], vie(c, t, st, I) {
      plein(c, I['otherB']); if (st.f.pz_box) zone(c, I['otherB-ouvert'], [1130, 540, 200, 160]); const ok = st.f.pz_reflet, L = (window.GameKit && window.GameKit.lang) || 'fr';
      c.save(); rr(c, 668, 140, 264, 604, 126); c.clip(); c.fillStyle = lg(c, 0, 140, 0, 744, 0, ok ? 'rgba(255,200,230,.5)' : 'rgba(120,110,220,.4)', 1, ok ? 'rgba(255,220,170,.45)' : 'rgba(50,40,120,.5)'); c.fillRect(660, 130, 280, 620);
      for (let i = 0; i < 4; i++) { const u = mod(t * .09 + i / 4, 1); c.strokeStyle = `rgba(225,215,255,${.3 * (1 - u)})`; c.lineWidth = 3; c.beginPath(); c.ellipse(800, 540, 30 + u * 190, 40 + u * 330, 0, 0, TAU); c.stroke(); }
      const n = ok ? 'reflet-joie' : mod(t, 9) > 6 ? 'reflet-triste' : 'reflet', i = I['otherS-' + n], q = ok ? 0 : Math.max(0, Math.sin(t * .37)) * .1; c.save(); c.translate(800 + Math.sin(t * .8) * 7, 566 + Math.sin(t * 1.7) * 3); c.rotate(q); c.scale(.98, .98 * (1 + Math.sin(t * 1.9) * .008)); c.globalAlpha = .93; c.drawImage(i, -210, -200, 420, 400); c.restore();
      if (!ok) { const M = { fr: ['Ne va pas', 'au rendez-vous', '— L.'], en: ['Don’t go to', 'the appointment', '— L.'], vi: ['Đừng đến', 'buổi hẹn', '— L.'] }[L.slice(0, 2)] || ['Ne va pas', 'au rendez-vous', '— L.']; c.save(); c.translate(800, 262); c.rotate(-.06); c.textAlign = 'center'; c.fillStyle = '#ff9ab4'; c.shadowColor = '#3a1040'; c.shadowBlur = 8; M.forEach((s, k) => { c.font = 'bold 29px "Segoe Print","Comic Sans MS",cursive'; c.fillText(s, k === 2 ? 46 : 0, k * 42, 236); }); c.restore(); }
      else { c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 6; c.lineCap = 'round'; const p = 1 + Math.max(0, Math.sin(t * 5)) * .07; c.save(); c.translate(800, 270); c.scale(p, p); c.beginPath(); c.moveTo(0, 40); c.bezierCurveTo(-72, -4, -38, -46, 0, -12); c.bezierCurveTo(38, -46, 72, -4, 0, 40); c.stroke(); c.restore(); etinc(c, t, 800, 270, 120, 10, '#fff0c8'); }
      { const x = 620 + mod(t * 60, 700); c.fillStyle = 'rgba(255,255,255,.1)'; c.beginPath(); c.moveTo(x, 130); c.lineTo(x + 60, 130); c.lineTo(x - 90, 750); c.lineTo(x - 150, 750); c.fill(); } c.restore();
      glow(c, 800, 440, 400, ok ? '#ffd0e8' : '#c0b0ff', .13 + .04 * Math.sin(t)); glow(c, 594, 540, 210, '#ffe0a8', .26); if (!st.f.pz_diary) glow(c, 516, 588, 50, '#ffc8dc', .2 + .14 * Math.sin(t * 2.4)); dust(c, t, 14, 0, 0, W, 700, '#f4e6ff'); ombre(c, .32);
    } },
    otherC: { img: ['otherC', 'otherC-vide', ...AUTRE], vie(c, t, st, I) {
      plein(c, I['otherC']); if (st.f.pz_letter) zone(c, I['otherC-vide'], [1280, 590, 180, 90]); else glow(c, 1366, 640, 80, '#e8d0ff', .2 + .14 * Math.sin(t * 2.4));
      for (let k = 0; k < 33; k++) { const x = -20 + k * 50, y = 72 + 34 * Math.sin((mod(x, 200) / 200) * Math.PI), w = .5 + .5 * Math.sin(t * 2.2 + k * 1.1); glow(c, x, y, 34, ['#ffd860', '#ff9ad8', '#9ad8ff'][k % 3], .25 + .55 * w); }
      glow(c, 790, 302, 250, '#fff0a8', .34 + .05 * Math.sin(t * 1.3)); etinc(c, t, 800, 300, 110, 9, '#fff6c8'); vapeur(c, t, 1180, 462, 90, .09, 3); vapeur(c, t + 2, 1270, 490, 60, .06, 2); doudou(c, t, I, 690, 838, .72, st.f.pz_letter); dust(c, t, 18, 0, 0, W, 700, '#ffe0ff'); ombre(c, .32);
    } }
  });

  // La Recette de Bà Hạnh : la chatte du restaurant, et la grand-mère qui revient dans la vapeur
  const PHO = ['chat', 'chat-joie', 'ba', 'ba-joie'].map(k => 'phoS-' + k);
  const fondu = i => { if (i.fondu) return i.fondu; const k = document.createElement('canvas'); k.width = i.naturalWidth; k.height = i.naturalHeight; const g = k.getContext('2d'); g.drawImage(i, 0, 0); g.globalCompositeOperation = 'destination-in'; const d = g.createLinearGradient(0, k.height * .66, 0, k.height * .94); d.addColorStop(0, '#000'); d.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = d; g.fillRect(0, 0, k.width, k.height); return i.fondu = k; };   // le bas se dissout dans la vapeur
  const minou = (c, t, I, x, y, k, gai) => { const i = I['phoS-chat' + (gai || mod(t + x, 9) > 7.4 ? '-joie' : '')]; if (!i) return; const sa = gai ? Math.abs(Math.sin(t * 3.4)) * 18 * k : 0; c.fillStyle = 'rgba(50,20,10,.28)'; c.beginPath(); c.ellipse(x, y, 84 * k, 12 * k, 0, 0, TAU); c.fill(); c.save(); c.translate(x, y - sa); c.rotate(Math.sin(t * 1.3) * .025); c.scale(k, k * (1 + Math.sin(t * 2.1) * .012)); c.drawImage(i, -210, -390, 420, 400); c.restore(); };
  const nuit = (c, t, x, y, w, h) => { c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.fillStyle = lg(c, 0, y, 0, y + h, 0, '#2a3a78', 1, '#8a90c8'); c.fillRect(x, y, w, h); [[0, .42, .3, '#5a5a98'], [.26, .3, .28, '#6a5a90'], [.5, .46, .26, '#4a5a90'], [.74, .34, .3, '#625a9c']].forEach(([u, v, l, k], i) => { const bx = x + u * w, by = y + v * h, bw = l * w; c.fillStyle = k; c.fillRect(bx, by, bw, h); c.fillStyle = '#eef2ff'; c.fillRect(bx - 4, by - 8, bw + 8, 12); for (let j = 0; j < 8; j++) { c.fillStyle = (i * 3 + j) % 3 ? '#ffd88a' : '#3a3a70'; rr(c, bx + 14 + j % 2 * (bw / 2 - 4), by + 24 + (j >> 1) * 44, 20, 26, 3); c.fill(); } }); c.fillStyle = '#eef2ff'; c.beginPath(); c.ellipse(x + w / 2, y + h, w * .62, 34, 0, 0, TAU); c.fill(); flocons(c, t, 60, x, y, w, h); c.restore(); };
  Object.assign(D, {
    phoA: { img: ['phoA', 'phoA-carnet', ...PHO], vie(c, t, st, I) {
      nuit(c, t, 66, 106, 330, 330); plein(c, I['phoA']); if (st.f.pz_log) zone(c, I['phoA-carnet'], [1170, 515, 130, 60]); else glow(c, 1222, 552, 64, '#ffe9b0', .16 + .12 * Math.sin(t * 2.6));
      c.textAlign = 'center'; c.fillStyle = '#fff'; c.font = 'bold 13px "Segoe UI",sans-serif'; c.fillText('THÁNG 12', 492, 159); c.fillStyle = '#c0282a'; c.font = 'bold 48px Georgia'; c.fillText('28', 492, 222); c.fillStyle = '#5a4a3a'; c.font = '13px "Segoe UI",sans-serif'; c.fillText('Thứ Bảy', 492, 247); c.textAlign = 'left';
      for (const x of [1208, 1254]) { c.fillStyle = '#f4e8d0'; c.beginPath(); c.arc(x, 225, 14, 0, TAU); c.fill(); c.strokeStyle = '#20323c'; c.lineWidth = 3; for (let k = 0; k < 3; k++) { const a = t * 2 + k * TAU / 3; c.beginPath(); c.moveTo(x + Math.cos(a) * 4, 225 + Math.sin(a) * 4); c.lineTo(x + Math.cos(a) * 10, 225 + Math.sin(a) * 10); c.stroke(); } }
      c.fillStyle = '#fff2c0'; for (let k = 0; k < 3; k++) { const u = mod(t * .22 + k / 3, 1); c.globalAlpha = Math.sin(u * Math.PI) * .8; c.font = '24px Georgia'; c.fillText(k % 2 ? '♪' : '♫', 1270 + u * 90 + Math.sin(t + k) * 8, 176 - u * 80); } c.globalAlpha = 1;
      flame(c, t, 613, 334, .42); flame(c, t + 2, 993, 334, .42); for (let k = 0; k < 3; k++) glow(c, 772 + k * 13, 320, 9, '#ff7a30', .7 + .2 * Math.sin(t * 3 + k)); fumee(c, t, 785, 312, 4); glow(c, 1309, 470, 230, '#ffdca0', .28); glow(c, 785, 300, 300, '#ffc070', .16);
      minou(c, t, I, 1090, 846, .62, st.f.pz_log); dust(c, t, 14, 0, 0, W, 700, '#ffe8c0'); ombre(c, .32);
    } },
    phoB: { img: ['phoB', 'phoB-herbes', 'phoB-bol', ...PHO], vie(c, t, st, I) {
      nuit(c, t + 3, 66, 86, 340, 340); plein(c, I['phoB']); if (st.f.pz_herbs) zone(c, I['phoB-herbes'], [230, 545, 210, 75]); else glow(c, 340, 590, 80, '#d8ffb0', .14 + .12 * Math.sin(t * 2.6)); if (st.f.pz_bowl) { zone(c, I['phoB-bol'], [1045, 385, 210, 95]); vapeur(c, t, 1144, 418, 110, .1, 3); } else glow(c, 1144, 440, 80, '#fff0c8', .12 + .1 * Math.sin(t * 2.2));
      c.save(); c.translate(235, 170); c.scale(-1, 1); c.textAlign = 'center'; c.shadowColor = '#ff5a4a'; c.shadowBlur = 14; c.fillStyle = `rgba(255,120,100,${Math.sin(t * 13) > .97 ? .4 : .95})`; c.font = 'bold 40px Georgia'; c.fillText('Phở Hạnh', 0, 0); c.shadowBlur = 6; c.fillStyle = 'rgba(255,226,190,.95)'; c.font = 'italic 18px Georgia'; c.fillText('depuis 1982', 0, 30); c.restore();
      c.textAlign = 'center'; c.fillStyle = '#ffd27a'; c.font = 'bold 26px Georgia'; c.fillText('THỰC ĐƠN', 800, 154); c.font = '20px "Segoe UI",sans-serif'; [['Phở tái', '14,50'], ['Phở chín', '14,50'], ['Phở nạm', '15,00'], ['Phở gầu', '15,50'], ['Phở đặc biệt', '16,50'], ['Cà phê sữa đá', '4,50']].forEach(([a, b], k) => { const x = k < 3 ? 550 : 820, y = 194 + (k % 3) * 38; c.textAlign = 'left'; c.fillStyle = '#fff6e4'; c.fillText(a, x, y); c.textAlign = 'right'; c.fillStyle = '#ffd27a'; c.fillText(b + ' $', x + 230, y); }); c.textAlign = 'center'; c.fillStyle = '#9affb8'; c.font = 'bold 26px Consolas,monospace'; c.fillText('0,00', 1408, 366); c.textAlign = 'left';
      for (const [x, y] of [[470, 74], [1110, 74], [1520, 60]]) glow(c, x, y, 170, '#ff8a50', .26 + .04 * Math.sin(t * 1.6 + x)); minou(c, t, I, 760, 850, .74, st.f.pz_bowl && st.f.pz_herbs); dust(c, t, 12, 0, 0, W, 700, '#fff4d8'); ombre(c, .3);
    } },
    phoC: { img: ['phoC', ...PHO], vie(c, t, st, I) {
      const feu = st.f.spiced || st.f.pz_spice, bon = st.f.tasted || st.f.pz_taste; plein(c, I['phoC']);
      c.save(); c.translate(770, 150); c.rotate(.01); c.textAlign = 'left'; c.font = 'italic 19px "Segoe Print","Comic Sans MS",cursive'; c.fillStyle = '#3a3a6a'; c.fillText('Mặn · Ngọt · Thơm', -122, -16); c.fillText('Nếm trước, nêm sau', -122, 12); c.fillStyle = '#c02a2a'; c.fillText('Ít thôi !', -122, 40); c.restore();
      if (feu) { for (let k = 0; k < 15; k++) { const x = 612 + k * 21, f = flick(t, k); c.fillStyle = 'rgba(90,160,255,.75)'; c.beginPath(); c.ellipse(x, 692, 6, 13 * f, 0, 0, TAU); c.fill(); c.fillStyle = 'rgba(210,240,255,.8)'; c.beginPath(); c.ellipse(x, 696, 3, 6 * f, 0, 0, TAU); c.fill(); } glow(c, 760, 690, 220, '#6ab0ff', .2); for (const x of [660, 760, 860]) vapeur(c, t + x, x, 420, 230, .11, 3); }
      if (bon && I['phoS-ba']) { const e = I['phoS-ba' + (mod(t, 7) > 3.5 ? '-joie' : '')]; glow(c, 1010, 250, 230, '#ffe0a8', .5); c.save(); c.globalAlpha = .84 + .06 * Math.sin(t * 1.7); c.translate(1010, 262 + Math.sin(t * 1.2) * 7); c.scale(.62, .62); c.drawImage(fondu(e), -210, -200, 420, 400); c.restore(); etinc(c, t, 1010, 250, 150, 12, '#fff0c0'); }
      for (let k = 0; k < 6; k++) glow(c, 1072 + k * 15, 560, 20, '#ff7a30', .4 + .3 * Math.sin(t * 3 + k)); fumee(c, t, 1106, 528, 4); glow(c, 780, 70, 420, '#fff0c0', .2);
      minou(c, t, I, 1040, 858, .72, bon); dust(c, t, 12, 0, 0, W, 700, '#fff4d8'); ombre(c, .3);
    } }
  });

  // Le Serment du Lac de Jade : la grue gardienne et la Maîtresse, de l'autre côté du miroir
  const WUX = ['grue', 'grue-joie', 'su', 'su-joie'].map(k => 'wuxS-' + k);
  const monts = (c, t, x, y, w, h, lx, ly, lr) => { c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.fillStyle = lg(c, 0, y, 0, y + h, 0, '#1c2a68', .55, '#5a5aa8', 1, '#c89ac0'); c.fillRect(x, y, w, h); etoiles(c, t, 46, x, y, w, h * .5); lune(c, lx, ly, lr); glow(c, lx, ly, lr * 4, '#fff0d0', .3);
    [['#7a78b8', .52, 0], ['#5a62a0', .68, 5], ['#3f4c84', .84, 9]].forEach(([k, b, q]) => { c.fillStyle = k; c.beginPath(); c.moveTo(x, y + h); const n = 9; let px = x, py = y + h * b; c.lineTo(px, py); for (let i = 1; i <= n; i++) { const xx = x + i * w / n, yy = y + h * (b - (i % 2 ? .06 + R(i + q) * .16 : R(i + q) * .05)); c.bezierCurveTo(px + w / n * .5, py, xx - w / n * .5, yy, xx, yy); px = xx; py = yy; } c.lineTo(x + w, y + h); c.fill(); });
    for (let i = 0; i < 4; i++) { const u = x + mod(R(i) * w + t * 9, w + 500) - 250; c.fillStyle = 'rgba(255,236,246,.13)'; c.beginPath(); c.ellipse(u, y + h * (.62 + i * .09), 230, 20, 0, 0, TAU); c.fill(); } c.restore(); };
  const grue = (c, t, I, x, y, k, gai, sens = 1) => { const i = I['wuxS-grue' + (gai || mod(t + x, 10) > 8.2 ? '-joie' : '')]; if (!i) return; const sa = gai ? Math.abs(Math.sin(t * 2.6)) * 26 * k : 0; c.fillStyle = 'rgba(20,20,50,.25)'; c.beginPath(); c.ellipse(x, y, 60 * k, 9 * k, 0, 0, TAU); c.fill(); c.save(); c.translate(x, y - sa); c.rotate(Math.sin(t * 1.1) * .025); c.scale(k * sens, k * (1 + Math.sin(t * 1.9) * .01)); c.drawImage(i, -210, -396, 420, 400); c.restore(); };
  const petales = (c, t, n) => { for (let k = 0; k < n; k++) { const u = mod(t * .07 + R(k), 1); c.save(); c.translate(1560 - R(k + 2) * 500 - u * 620 + Math.sin(t + k) * 24, 110 + u * 720); c.rotate(t * 1.4 + k); c.fillStyle = k % 2 ? 'rgba(255,186,206,.9)' : 'rgba(255,216,228,.9)'; c.beginPath(); c.ellipse(0, 0, 7, 4, 0, 0, TAU); c.fill(); c.restore(); } };
  Object.assign(D, {
    wuxA: { img: ['wuxA', 'wuxA-chron', 'wuxA-tiroirs', 'wuxA-forme', ...WUX], vie(c, t, st, I) {
      monts(c, t, 640, 70, 320, 320, 860, 168, 34); plein(c, I['wuxA']); if (st.f.pz_chron) zone(c, I['wuxA-chron'], [285, 375, 235, 130]); else glow(c, 400, 440, 100, '#ffe9b0', .14 + .1 * Math.sin(t * 2.4)); if (st.f.pz_wuxing) zone(c, I['wuxA-tiroirs'], [1075, 325, 230, 270]);
      const ok = st.f.pz_bagua; if (ok) { zone(c, I['wuxA-forme'], [420, 655, 760, 175]); glow(c, 800, 726, 420, '#ffd27a', .2 + .07 * Math.sin(t * 2)); etinc(c, t, 800, 690, 320, 26, '#fff0b8'); } else { const a = t * .7; glow(c, 800 + Math.cos(a) * 250, 726 + Math.sin(a) * 58, 60, '#ffd890', .3); }
      fumee(c, t, 915, 470, 4); for (const x of [470, 1130]) glow(c, x, 160, 190, '#ff9a5a', .3 + .05 * Math.sin(t * 1.5 + x)); grue(c, t, I, 1240, 862, .66, ok, -1); dust(c, t, 20, 0, 0, W, 700, '#ffe8c0'); ombre(c, .36);
    } },
    wuxB: { img: ['wuxB', 'wuxB-ouvert', ...WUX], vie(c, t, st, I) {
      monts(c, t, 0, 0, W, 660, 800, 178, 74); plein(c, I['wuxB']); if (st.f.pz_letter) zone(c, I['wuxB-ouvert'], [1160, 600, 280, 125]); else glow(c, 1300, 662, 100, '#a8d8ff', .14 + .1 * Math.sin(t * 2.4));
      const q = st.f.pz_qin; if (q) { glow(c, 830, 610, 280, '#ffe8b0', .28); c.textAlign = 'center'; for (let k = 0; k < 6; k++) { const u = mod(t * .2 + k / 6, 1); c.globalAlpha = Math.sin(u * Math.PI); c.fillStyle = '#fff0b8'; c.font = '30px Georgia'; c.fillText(k % 2 ? '♪' : '♫', 640 + k * 76 + Math.sin(t + k) * 16, 590 - u * 210); } c.globalAlpha = 1; c.textAlign = 'left'; }
      for (let k = 0; k < 5; k++) { const u = mod(t * .22 + R(k), 1); c.strokeStyle = `rgba(210,235,255,${.4 * (1 - u)})`; c.lineWidth = 2; c.beginPath(); c.ellipse(140 + R(k + 3) * 1320, 850 + R(k + 5) * 30, 20 + u * 90, 4 + u * 12, 0, 0, TAU); c.stroke(); } c.fillStyle = 'rgba(255,246,214,.35)'; for (let k = 0; k < 5; k++) { c.beginPath(); c.ellipse(800 + Math.sin(t * 1.3 + k) * 9, 838 + k * 12, 54 - k * 7, 3.4, 0, 0, TAU); c.fill(); }
      for (const x of [520, 1080]) glow(c, x, 150, 180, '#ff9a5a', .3 + .05 * Math.sin(t * 1.5 + x)); grue(c, t, I, 1030, 846, .74, q && st.f.pz_letter); petales(c, t, 18); lucioles(c, t, 10); ombre(c, .32);
    } },
    wuxC: { img: ['wuxC', ...WUX], vie(c, t, st, I) {
      plein(c, I['wuxC']); const on = st.f.pz_mirror; [['★', 'bagua'], ['●', 'wuxing'], ['▲', 'qin'], ['■', 'chron'], ['◆', 'letter'], ['♥', 'mirror']].forEach(([g, id], k) => { const x = k < 3 ? 710 : 890, y = 340 + k % 3 * 130, v = st.f['pz_' + id]; if (v) { c.fillStyle = rg(c, x - 12, y - 14, 52, 0, '#fff4b8', .6, '#ffc84a', 1, '#d88a1a'); c.beginPath(); c.arc(x, y, 40, 0, TAU); c.fill(); glow(c, x, y, 95, '#ffd27a', .4 + .1 * Math.sin(t * 2 + k)); } c.textAlign = 'center'; c.font = 'bold 40px "Segoe UI Symbol",sans-serif'; c.fillStyle = v ? '#7a3a10' : '#ffe2c0'; c.fillText(g, x, y + 14); }); c.textAlign = 'left';
      c.save(); c.beginPath(); c.arc(320, 380, 96, 0, TAU); c.clip(); c.fillStyle = rg(c, 320, 360, 120, 0, on ? '#fff2c8' : '#d8e4ff', 1, on ? '#f0b060' : '#5a74b8'); c.fillRect(220, 280, 200, 200); const e = I[on || mod(t, 11) > 9 ? 'wuxS-su-joie' : 'wuxS-su']; if (e) { c.globalAlpha = .94; c.drawImage(e, 320 - 126 + Math.sin(t * .9) * 4, 380 - 112 + Math.sin(t * 1.4) * 2, 252, 240); c.globalAlpha = 1; } { const u = 200 + mod(t * 46, 420); c.fillStyle = 'rgba(255,255,255,.2)'; c.beginPath(); c.moveTo(u, 270); c.lineTo(u + 34, 270); c.lineTo(u - 50, 490); c.lineTo(u - 84, 490); c.fill(); } c.restore();
      glow(c, 320, 380, 250, on ? '#ffd890' : '#b8d0ff', on ? .34 : .16 + .06 * Math.sin(t)); for (let k = 0; k < 9; k++) { const p = Math.max(0, Math.sin(t * 1.5 + k * 2.1)) ** 6; glow(c, 1210 + R(k) * 300, 300 + R(k + 4) * 260, 26, '#ffffff', .8 * p); } glow(c, 1350, 440, 300, '#a8dcff', .15);
      grue(c, t, I, 1106, 868, .7, on, -1); flocons(c, t, 60, 0, 0, W, H, .6); ombre(c, .34);
    } }
  });

  // Le Dernier Rappel : la troupe, et la souris qui a tout vu
  const TH = ['souris', 'souris-joie', 'paul', 'paul-joie', 'paul-peur', 'armand', 'armand-joie', 'armand-peur'].map(k => 'thS-' + k);
  const acteur = (c, t, I, n, x, y, k, hum, sens = 1) => { const i = I['thS-' + n + (hum ? '-' + hum : '')]; if (!i) return; const sa = hum === 'joie' ? Math.abs(Math.sin(t * 3.2)) * 16 * k : 0, tr = hum === 'peur' ? Math.sin(t * 26) * 1.3 : 0; c.fillStyle = 'rgba(40,14,24,.3)'; c.beginPath(); c.ellipse(x, y, 76 * k, 11 * k, 0, 0, TAU); c.fill(); c.save(); c.translate(x + tr, y - sa); c.rotate(Math.sin(t * 1.2 + x) * .02); c.scale(k * sens, k * (1 + Math.sin(t * 2 + x) * .01)); c.drawImage(i, -210, -392, 420, 400); c.restore(); };
  const mot = (c, s, x, y, f, col) => { c.textAlign = 'center'; c.font = f; c.fillStyle = col; c.fillText(s, x, y); c.textAlign = 'left'; };
  Object.assign(D, {
    thA: { img: ['thA', 'thA-poche', 'thA-flasque', ...TH], vie(c, t, st, I) {
      plein(c, I['thA']); if (st.f.ev_letter) zone(c, I['thA-poche'], [268, 380, 62, 72]); else glow(c, 298, 410, 46, '#fff0c0', .14 + .12 * Math.sin(t * 2.4)); if (st.f.ev_flask) zone(c, I['thA-flasque'], [880, 370, 100, 104]); else glow(c, 930, 430, 56, '#e0f0ff', .14 + .12 * Math.sin(t * 2.4 + 1));
      c.save(); c.beginPath(); c.rect(588, 138, 424, 234); c.clip(); { const u = 560 + mod(t * 60, 760); c.fillStyle = 'rgba(255,255,255,.16)'; c.beginPath(); c.moveTo(u, 130); c.lineTo(u + 70, 130); c.lineTo(u - 40, 380); c.lineTo(u - 110, 380); c.fill(); } c.restore(); mot(c, 'Merde pour ce soir !', 790, 216, 'italic bold 32px "Segoe Print",Cambria,cursive', 'rgba(214,30,66,.9)');
      for (let k = 0; k < 10; k++) for (const y of [120, 390]) glow(c, 570 + k * 51, y, 34, '#ffe2a0', .32 + .16 * Math.sin(t * 3 + k * .9)); for (let k = 0; k < 4; k++) for (const x of [570, 1029]) glow(c, x, 174 + k * 54, 34, '#ffe2a0', .32 + .16 * Math.sin(t * 3 + k)); glow(c, 800, 260, 420, '#ffe0b0', .1);
      mot(c, 'V. DELORME', 1384, 384, 'bold 17px Cambria,Georgia', '#4a2a10'); mot(c, 'SÛRETÉ · LABO', 1276, 705, 'bold 16px "Segoe UI",sans-serif', '#3a4a5a'); mot(c, 'DOSSIER', 548, 446, 'bold 14px "Segoe UI",sans-serif', '#8a4a2a'); acteur(c, t, I, 'souris', 1070, 858, .56, st.f.pz_lab && st.f.pz_clue ? 'joie' : mod(t, 9) > 7.6 ? 'joie' : ''); dust(c, t, 14, 0, 0, W, 700, '#ffe8d0'); ombre(c, .32);
    } },
    thB: { img: ['thB', 'thB-coupe', 'thB-cle', ...TH], vie(c, t, st, I) {
      plein(c, I['thB']); if (st.f.ev_goblet) zone(c, I['thB-coupe'], [730, 470, 135, 80]); else glow(c, 800, 510, 70, '#fff0b0', .2 + .14 * Math.sin(t * 2.4)); if (st.f.gotkey) zone(c, I['thB-cle'], [140, 516, 50, 56]);
      ajoute(c, .16, () => { c.fillStyle = lg(c, 0, 0, 0, 700, 0, '#fff4d0', 1, 'rgba(255,240,200,0)'); c.beginPath(); c.moveTo(770, 0); c.lineTo(830, 0); c.lineTo(1040, 690); c.lineTo(560, 690); c.fill(); }); glow(c, 800, 560, 330, '#fff0c8', .14); glow(c, 782, 178, 120, '#fff0b8', .26 + .05 * Math.sin(t)); flame(c, t, 742, 470, .36); flame(c, t + 2, 1010, 470, .36);
      mot(c, 'ENTRÉE DES ARTISTES', 165, 258, 'bold 12px "Segoe UI",sans-serif', '#5a3a2a'); mot(c, 'CLEFS', 156, 471, 'bold 13px "Segoe UI",sans-serif', '#6a4424'); mot(c, 'SCELLÉS', 1398, 621, 'bold 14px "Segoe UI",sans-serif', '#4a3a2a');
      acteur(c, t, I, 'paul', 395, 706, .66, st.f.pz_paul ? (st.f.pz_accuse ? 'joie' : mod(t, 8) > 5 ? 'joie' : '') : mod(t, 6) > 2.4 ? 'peur' : ''); const va = st.f.pz_armand || st.f.pz_accuse ? 0 : Math.sin(t * .5) * 26; acteur(c, t, I, 'armand', 1188 + va, 748, .84, st.f.pz_accuse || (st.f.pz_armand && mod(t, 7) > 3) ? 'peur' : ''); acteur(c, t, I, 'souris', 640, 862, .5, mod(t, 9) > 7 ? 'joie' : '');
      if (!st.f.pz_accuse && Math.sin(t * .8) > .7) { c.strokeStyle = 'rgba(255,240,200,.8)'; c.lineWidth = 3; for (const s of [-1, 1]) { c.beginPath(); c.arc(1409, 412, 62, s > 0 ? -.5 : Math.PI - .5, s > 0 ? .3 : Math.PI + .3); c.stroke(); } } dust(c, t, 22, 300, 60, 1000, 640, '#fff4d0'); ombre(c, .32);
    } },
    thC: { img: ['thC', 'thC-boite', ...TH], vie(c, t, st, I) {
      plein(c, I['thC']); if (st.f.ev_rat) zone(c, I['thC-boite'], [155, 300, 145, 104]); else { mot(c, 'RATICIDE', 233, 351, 'bold 16px "Segoe UI",sans-serif', '#fff4e4'); glow(c, 228, 350, 80, '#fff0a0', .14 + .1 * Math.sin(t * 2.4)); }
      ajoute(c, .2, () => { c.fillStyle = lg(c, 0, 40, 0, 860, 0, '#fff0c0', 1, 'rgba(255,236,190,0)'); c.beginPath(); c.moveTo(730, 40); c.lineTo(870, 40); c.lineTo(1060 + Math.sin(t * .4) * 12, 880); c.lineTo(540, 880); c.fill(); }); glow(c, 800, 50, 240, '#fff0c0', .4 + .04 * Math.sin(t * 1.4));
      acteur(c, t, I, 'souris', 1010, 830, .6, st.f.pz_prints ? 'joie' : mod(t, 9) > 7.4 ? 'joie' : ''); dust(c, t, 40, 560, 40, 480, 820, '#fff0c8'); ombre(c, .4);
    } }
  });

  // La Toile disparue : salle 3, atelier de restauration, poste de sécurité
  const MU = ['chloe', 'ines', 'julien'].flatMap(n => ['', '-joie', '-peur'].map(h => 'muS-' + n + h));
  const garde = (c, t, I, n, x, y, k, hum) => { const i = I['muS-' + n + (hum ? '-' + hum : '')]; if (!i) return; const sa = hum === 'joie' ? Math.abs(Math.sin(t * 3)) * 12 * k : 0, tr = hum === 'peur' ? Math.sin(t * 24) * 1.2 : 0; c.fillStyle = 'rgba(20,14,34,.3)'; c.beginPath(); c.ellipse(x, y, 74 * k, 11 * k, 0, 0, TAU); c.fill(); c.save(); c.translate(x + tr, y - sa); c.rotate(Math.sin(t * 1.1 + x) * .014); c.scale(k, k * (1 + Math.sin(t * 1.9 + x) * .009)); c.drawImage(i, -210, -392, 420, 400); c.restore(); };
  const neigeVitre = (c, t, x, y, w, h, n) => { c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); for (let i = 0; i < n; i++) { const p = R(i + 11), r = 1.4 + p * 2.6; c.fillStyle = `rgba(255,255,255,${.55 + p * .4})`; c.beginPath(); c.arc(x + mod(R(i) * w + Math.sin(t * .8 + i) * 14 - t * 9, w), y + mod(R(i + 40) * h + t * (22 + p * 34), h), r, 0, TAU); c.fill(); } c.restore(); };
  const spot = (c, x, y, X, Y, l) => { c.fillStyle = lg(c, 0, y, 0, Y, 0, 'rgba(255,240,200,.26)', 1, 'rgba(255,240,200,0)'); c.beginPath(); c.moveTo(x - 12, y); c.lineTo(x + 12, y); c.lineTo(X + l, Y); c.lineTo(X - l, Y); c.fill(); };
  Object.assign(D, {
    muA: { img: ['muA', ...MU], vie(c, t, st, I) {
      plein(c, I['muA']); neigeVitre(c, t, 1284, 212, 192, 284, 46); ajoute(c, .55 + .06 * Math.sin(t * .7), () => { spot(c, 250, 98, 240, 420, 150); spot(c, 700, 98, 740, 470, 170); spot(c, 900, 98, 860, 470, 170); });
      c.save(); c.beginPath(); c.rect(622, 300, 356, 98); c.clip(); for (let k = 0; k < 7; k++) glow(c, 871 + Math.sin(t * 1.1 + k * 1.7) * 14, 314 + k * 12, 26 - k * 2, '#ffe0a0', .3 + .2 * Math.sin(t * 2 + k)); c.restore(); glow(c, 871, 286, 60, '#fff0c0', .22);
      glow(c, 126, 82, 20, '#5aff8a', Math.sin(t * 3) > -.4 ? .7 : .1); mot(c, 'VESTIAIRE', 205, 415, 'bold 17px "Segoe UI",sans-serif', '#4a3a2a'); mot(c, 'M. ARSENAULT', 800, 452, 'bold 11px Cambria,Georgia', '#4a2a08'); mot(c, '1912', 800, 464, 'bold 10px Cambria,Georgia', '#4a2a08'); mot(c, 'SORTIE · EXIT', 1380, 162, 'bold 19px "Segoe UI",sans-serif', '#fff'); glow(c, 1380, 155, 110, '#50f090', .28);
      if (!st.f.pz_prints) glow(c, 1380, 640, 90, '#fff0c0', .1 + .08 * Math.sin(t * 2.4)); garde(c, t, I, 'chloe', 482, 706, .88, st.f.pz_accuse ? 'joie' : st.f.pz_prints ? (mod(t, 9) > 6 ? 'joie' : '') : mod(t, 9) > 6 ? 'peur' : ''); dust(c, t, 16, 200, 60, 1000, 640, '#fff4dc'); ombre(c, .34);
    } },
    muB: { img: ['muB', 'muB-carnet', ...MU], vie(c, t, st, I) {
      plein(c, I['muB']); if (st.f.ev_sketch) zone(c, I['muB-carnet'], [985, 480, 180, 90]); else glow(c, 1076, 526, 90, '#fff0c0', .14 + .12 * Math.sin(t * 2.4)); neigeVitre(c, t, 90, 438, 108, 260, 26); neigeVitre(c, t, 218, 438, 112, 260, 26);
      const f = flick(t, 3); ajoute(c, .3 * f, () => { c.fillStyle = lg(c, 0, 290, 0, 640, 0, '#9a50ff', 1, 'rgba(90,30,200,0)'); c.beginPath(); c.moveTo(392, 262); c.lineTo(504, 312); c.lineTo(640, 640); c.lineTo(400, 640); c.fill(); }); glow(c, 446, 292, 130, '#a060ff', .4 * f); for (const x of [625, 1185]) glow(c, x, 62, 190, '#ffe0a0', .34 + .03 * Math.sin(t * 1.3 + x));
      mot(c, 'SAISIE', 1202, 219, 'bold 17px "Segoe UI",sans-serif', '#fff4e4'); garde(c, t, I, 'ines', 1392, 762, .96, st.f.pz_ines ? (mod(t, 8) > 5 ? 'joie' : '') : mod(t, 6) > 3 ? 'peur' : ''); dust(c, t, 26, 400, 60, 900, 640, '#ffecc8'); ombre(c, .36);
    } },
    muC: { img: ['muC', 'muC-bordereau', ...MU], vie(c, t, st, I) {
      plein(c, I['muC']); if (st.f.ev_manifest) zone(c, I['muC-bordereau'], [1098, 312, 164, 106]); else glow(c, 1178, 368, 80, '#fff0c0', .13 + .11 * Math.sin(t * 2.4)); neigeVitre(c, t, 1120, 92, 178, 188, 30); neigeVitre(c, t, 1318, 92, 180, 188, 30);
      for (let k = 0; k < 6; k++) { const x = 114 + (k % 3) * 148, y = 114 + Math.floor(k / 3) * 140; c.save(); c.beginPath(); c.rect(x, y, 136, 128); c.clip(); if (!k) { for (let j = 0; j < 60; j++) { c.fillStyle = `rgba(200,190,255,${.08 + R(j + Math.floor(t * 12)) * .22})`; c.fillRect(x + R(j * 3 + Math.floor(t * 14)) * 136, y + R(j * 7 + Math.floor(t * 11)) * 128, 22, 2); } if (Math.sin(t * 4) > -.3) { mot(c, 'SALLE 3', x + 68, y + 60, 'bold 17px Consolas,monospace', '#ff8a80'); mot(c, 'NO SIGNAL', x + 68, y + 80, 'bold 14px Consolas,monospace', '#ff8a80'); } } else { c.fillStyle = 'rgba(255,255,255,.07)'; c.fillRect(x, y + mod(t * 40 + k * 30, 160) - 30, 136, 26); if (Math.sin(t * 3) > 0) { c.fillStyle = '#ff5048'; c.beginPath(); c.arc(x + 12, y + 13, 4, 0, TAU); c.fill(); } } c.restore(); }
      ['23:30 J.ROY CAM-3 OFF', '23:41 J.ROY EXIT-3', '23:52 J.ROY DOCK', '23:55 J.ROY CAM-3 ON', '06:12 I.HADDAD ATL'].forEach((s, k) => { c.font = 'bold 13px Consolas,monospace'; c.fillStyle = '#7affb0'; c.fillText(s, 204, 430 + k * 15); }); glow(c, 604, 478, 26, '#ff5a40', Math.sin(t * 4) > 0 ? .7 : .15); glow(c, 330, 250, 420, '#80c0ff', .12);
      mot(c, 'J. ROY', 691, 394, 'bold 13px "Segoe UI",sans-serif', '#4a3a2a'); mot(c, 'N° 12', 1300, 566, 'bold 62px Cambria,Georgia', '#5a3214'); mot(c, '↑ FRAGILE ↑', 1300, 620, 'bold 25px "Segoe UI",sans-serif', '#b8261c'); garde(c, t, I, 'julien', 966, 750, .98, st.f.pz_julien ? (st.f.pz_accuse && mod(t, 6) > 3 ? 'joie' : '') : mod(t, 6) > 2.4 ? 'peur' : ''); dust(c, t, 14, 0, 0, W, 640, '#c8d8ff'); ombre(c, .4);
    } }
  });

  // Les abysses, Le cirque de minuit, Le marché flottant (outils/evasion3d_2.py)
  const NV = (...n) => n.flatMap(a => ['nvS-' + a, 'nvS-' + a + '-joie']);
  const hote = (c, t, I, n, x, y, k, joie, sens = 1) => { const i = I['nvS-' + n + (joie ? '-joie' : '')]; if (!i) return; const sa = joie ? Math.abs(Math.sin(t * 3.1 + x)) * 14 * k : 0; c.fillStyle = 'rgba(20,14,34,.3)'; c.beginPath(); c.ellipse(x, y, 92 * k, 12 * k, 0, 0, TAU); c.fill(); c.save(); c.translate(x, y - sa); c.rotate(Math.sin(t * 1.2 + x) * .016); c.scale(k * sens, k * (1 + Math.sin(t * 2 + x) * .011)); c.drawImage(i, -210, -392, 420, 400); c.restore(); };
  const bulles = (c, t, x, y, w, h, n, col, v = 40) => { c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); for (let i = 0; i < n; i++) { const p = R(i + 3), r = 2 + p * 5, bx = x + R(i) * w + Math.sin(t * 1.4 + i) * 6, by = y + h - mod(R(i + 9) * h + t * v * (.6 + p), h + 20); c.strokeStyle = col; c.lineWidth = 1.6; c.globalAlpha = .65; c.beginPath(); c.arc(bx, by, r, 0, TAU); c.stroke(); c.globalAlpha = .9; c.fillStyle = '#fff'; c.beginPath(); c.arc(bx - r * .3, by - r * .35, r * .24, 0, TAU); c.fill(); } c.restore(); };
  // l'océan derrière un hublot : lueur, neige marine, poissons-lanternes, silhouette de baleine
  const abime = (c, t, x, y, r, grand) => {
    c.save(); c.beginPath(); c.arc(x, y, r + 14, 0, TAU); c.clip(); c.fillStyle = lg(c, 0, y - r, 0, y + r, 0, '#1a6a8c', .55, '#0c3a5c', 1, '#06203a'); c.fillRect(x - r - 20, y - r - 20, 2 * r + 40, 2 * r + 40);
    if (grand) { const bx = x - 460 + mod(t * 16, 920), by = y - 40 + Math.sin(t * .4) * 14; c.fillStyle = 'rgba(6,30,52,.75)'; c.beginPath(); c.ellipse(bx, by, 118, 36, .05, 0, TAU); c.fill(); c.beginPath(); c.moveTo(bx - 100, by); c.quadraticCurveTo(bx - 160, by - 8, bx - 178, by - 40 + Math.sin(t * 1.6) * 10); c.quadraticCurveTo(bx - 168, by, bx - 182, by + 26 + Math.sin(t * 1.6) * 10); c.quadraticCurveTo(bx - 150, by + 10, bx - 96, by + 14); c.fill(); c.fillStyle = 'rgba(190,240,255,.7)'; c.beginPath(); c.arc(bx + 84, by - 4, 2.6, 0, TAU); c.fill(); }
    for (let i = 0; i < (grand ? 7 : 3); i++) { const d = i % 2 ? 1 : -1, fx = x + d * (mod(R(i + 4) * 600 + t * (18 + i * 5), 2 * r + 160) - r - 80), fy = y - r * .6 + R(i + 1) * r * 1.3 + Math.sin(t * .8 + i) * 10, k = (grand ? .8 : .45) + R(i) * .5; glow(c, fx + d * 30 * k, fy - 16 * k, 34 * k, ['#ffe08a', '#8affe0', '#ff9ad0'][i % 3], .7); c.fillStyle = ['#e8785a', '#4ab8c8', '#a87ae0'][i % 3]; c.beginPath(); c.ellipse(fx, fy, 20 * k, 13 * k, 0, 0, TAU); c.fill(); c.beginPath(); c.moveTo(fx - d * 16 * k, fy); c.lineTo(fx - d * 32 * k, fy - 11 * k + Math.sin(t * 7 + i) * 4); c.lineTo(fx - d * 32 * k, fy + 11 * k + Math.sin(t * 7 + i) * 4); c.fill(); c.strokeStyle = '#ffe9b0'; c.lineWidth = 1.6 * k; c.beginPath(); c.moveTo(fx + d * 6 * k, fy - 11 * k); c.quadraticCurveTo(fx + d * 16 * k, fy - 28 * k, fx + d * 30 * k, fy - 16 * k); c.stroke(); c.fillStyle = '#fff'; c.beginPath(); c.arc(fx + d * 9 * k, fy - 3 * k, 4.4 * k, 0, TAU); c.fill(); c.fillStyle = '#122'; c.beginPath(); c.arc(fx + d * 10 * k, fy - 3 * k, 2.2 * k, 0, TAU); c.fill(); }
    for (let i = 0; i < (grand ? 46 : 16); i++) { c.fillStyle = `rgba(200,240,255,${.15 + R(i) * .35})`; c.beginPath(); c.arc(x - r + mod(R(i) * 2 * r + Math.sin(t * .3 + i) * 12, 2 * r), y - r + mod(R(i + 30) * 2 * r + t * (5 + R(i) * 8), 2 * r), 1 + R(i + 6) * 1.6, 0, TAU); c.fill(); } c.restore();
  };
  const nPz = st => Object.keys(st.f).filter(k => k.startsWith('pz_')).length;
  // l'aube sur le delta : le soleil monte à chaque épreuve réussie
  const aube = (c, t, k, hy) => {
    c.fillStyle = lg(c, 0, 0, 0, hy, 0, k > .7 ? '#6ab8e8' : k > .3 ? '#7a8ad0' : '#4a4a90', .5, k > .7 ? '#ffd9a8' : '#f09a90', 1, k > .5 ? '#fff0c0' : '#ffc890'); c.fillRect(0, 0, W, hy + 4); const sx = 1100, sy = hy - 60 - k * 230; glow(c, sx, sy, 420, '#ffd890', .5 + k * .2); glow(c, sx, sy, 130, '#fff4d0', .8); c.fillStyle = '#fff2c4'; c.beginPath(); c.arc(sx, sy, 52, 0, TAU); c.fill();
    for (let i = 0; i < 7; i++) { const x = mod(R(i + 2) * 1900 + t * (5 + i), 1900) - 150, y = 50 + i * 34; c.fillStyle = 'rgba(255,244,232,.5)'; for (const [a, b, r] of [[0, 0, 30], [34, -10, 36], [72, -2, 28], [104, 6, 20], [-30, 8, 20]]) { c.beginPath(); c.ellipse(x + a, y + b, r * 1.25, r * .6, 0, 0, TAU); c.fill(); } }
    c.strokeStyle = 'rgba(60,40,70,.65)'; c.lineWidth = 2.6; c.lineCap = 'round'; for (let i = 0; i < 6; i++) { const x = mod(t * 34 + i * 46 + R(i) * 40, 1900) - 120, y = 120 + (i % 3) * 22 + Math.sin(t + i) * 8, a = Math.sin(t * 6 + i) * 7; c.beginPath(); c.moveTo(x - 13, y - a); c.quadraticCurveTo(x - 5, y - 6, x, y); c.quadraticCurveTo(x + 5, y - 6, x + 13, y - a); c.stroke(); }
  };
  const reflets = (c, t, x, y, w, h, n) => { for (let i = 0; i < n; i++) { const p = R(i + 5), px = x + R(i) * w + Math.sin(t * .6 + i) * 12, py = y + p * h, a = Math.max(0, Math.sin(t * 1.7 + i * 2.1)); c.fillStyle = `rgba(255,250,224,${.5 * a})`; c.beginPath(); c.ellipse(px, py, 9 + p * 22, 1.4 + p * 1.8, 0, 0, TAU); c.fill(); } };
  const fumet = (c, t, x, y, k) => { for (let i = 0; i < 6; i++) { const p = mod(t * .28 + i / 6, 1), r = (14 + p * 40) * k; c.fillStyle = rg(c, x + Math.sin(t + i * 2) * 14 * k * (1 + p), y - p * 150 * k, r, 0, `rgba(255,252,244,${.34 * (1 - p)})`, 1, 'rgba(255,252,244,0)'); c.fillRect(x - 90 * k, y - 220 * k, 180 * k, 240 * k); } };
  const ampoules = (c, t, L, r = 26) => L.forEach(([x, y], i) => glow(c, x, y, r, i % 3 ? '#ffe0a0' : '#ffb0a0', .35 + .35 * Math.sin(t * 3 + i * 2.1)));
  Object.assign(D, {
    abyA: { img: ['abyA', ...NV('octave')], vie(c, t, st, I) {
      abime(c, t, 800, 268, 214, true); plein(c, I['abyA']); const ok = st.f.pz_sonar, w = st.f.pz_onde;
      c.save(); c.beginPath(); c.ellipse(265, 449, 106, 112, 0, 0, TAU); c.clip(); c.strokeStyle = 'rgba(110,255,190,.4)'; c.lineWidth = 1.6; for (const r of [34, 68, 102]) { c.beginPath(); c.ellipse(265, 449, r, r * 1.05, 0, 0, TAU); c.stroke(); } c.beginPath(); c.moveTo(155, 449); c.lineTo(375, 449); c.moveTo(265, 335); c.lineTo(265, 565); c.stroke(); const a = t * 1.6; for (let k = 0; k < 22; k++) { c.fillStyle = `rgba(110,255,190,${.32 * (1 - k / 22)})`; c.beginPath(); c.moveTo(265, 449); c.arc(265, 449, 116, a - k * .05 - .055, a - k * .05); c.fill(); } for (const [x, y] of ok ? [[300, 400]] : [[222, 420], [316, 478], [262, 520]]) glow(c, x, y, ok ? 34 : 18, ok ? '#ffd24a' : '#8affc8', .35 + .5 * Math.max(0, Math.sin(t * (ok ? 4 : 1.6) - x))); c.restore(); glow(c, 265, 449, 190, '#5affb0', .12);
      c.save(); c.beginPath(); c.rect(1208, 374, 250, 148); c.clip(); c.strokeStyle = 'rgba(110,230,255,.18)'; c.lineWidth = 1; c.beginPath(); for (let x = 1210; x < 1460; x += 25) { c.moveTo(x, 374); c.lineTo(x, 522); } for (let y = 386; y < 522; y += 25) { c.moveTo(1208, y); c.lineTo(1458, y); } c.stroke(); c.strokeStyle = w ? '#8affb0' : '#6ae0ff'; c.lineWidth = 3.4; c.beginPath(); for (let x = 1208; x <= 1458; x += 4) c.lineTo(x, 448 + Math.sin(x * .06 + t * 4) * (w ? 40 : 26 + 14 * Math.sin(t * .7)) + (w ? 0 : (R(Math.floor(x / 4 + t * 20)) - .5) * 14)); c.stroke(); c.restore(); glow(c, 1333, 448, 200, '#5ad8ff', .12);
      if (!st.f.pz_journal) glow(c, 800, 690, 120, '#fff0c0', .12 + .1 * Math.sin(t * 2.4)); hote(c, t, I, 'octave', 1062, 812, .56, ok || w ? mod(t, 8) > 4 : mod(t, 12) > 10); glow(c, 800, 300, 420, '#5ac8f0', .1); dust(c, t, 14, 200, 60, 1200, 700, '#d8f8ff'); ombre(c, .34);
    } },
    abyB: { img: ['abyB', ...NV('octave')], vie(c, t, st, I) {
      abime(c, t, 706, 200, 88); plein(c, I['abyB']); const air = st.f.pz_algues; bulles(c, t, 98, 160, 452, 400, 16, '#d8fbff', 34); for (const [x, y, q, k] of [[190, 265, '#ff8ad0', 1], [330, 215, '#8ad8ff', 2], [450, 300, '#c8a0ff', 3], [300, 400, '#ffd08a', 4]]) glow(c, x, y, 105, q, (st.f.pz_meduses ? .34 : .16) + .13 * Math.sin(t * 1.3 + k * 1.7));
      for (let i = 0; i < 4; i++) { const x = 1092 + i * 108; bulles(c, t + i * 3, x - 14, 165, 74, 380, air ? 13 : 4, '#f0fff4', air ? 70 : 16); glow(c, x + 22, 350, 190, '#5affa0', air ? .2 + .04 * Math.sin(t * 2 + i) : .05 + .05 * Math.sin(t * 5 + i)); }
      const c2 = st.f.pz_meduses; hote(c, t, I, 'octave', 978, 806, .58, c2 && mod(t, 7) > 2.5); if (!c2 && mod(t, 6) > 3.4) { c.fillStyle = 'rgba(255,255,255,.92)'; c.beginPath(); c.arc(1066, 560, 25, 0, TAU); c.arc(1040, 592, 7, 0, TAU); c.fill(); mot(c, '?', 1066, 571, 'bold 32px "Noto Serif",serif', '#d8485a'); } dust(c, t, 14, 100, 60, 1400, 700, '#d8f8ff'); ombre(c, .32);
    } },
    abyC: { img: ['abyC', ...NV('octave')], vie(c, t, st, I) {
      plein(c, I['abyC']); const ok = st.f.pz_pompes, p = ok ? 100 : 40 + Math.round(18 * Math.sin(t * .7)); mot(c, ok ? 'SAS OK' : p + ' bar', 276, 330, 'bold 38px Consolas,monospace', ok ? '#8affb0' : '#ffb06a'); glow(c, 276, 318, 150, ok ? '#5affa0' : '#ff9a4a', .14); glow(c, 798, 288, 74, ok ? '#8affd0' : '#6ad0ff', .3 + .12 * Math.sin(t * 1.8)); if (!ok && Math.sin(t * 3) > 0) { glow(c, 560, 60, 150, '#ff5a40', .35); glow(c, 1040, 60, 150, '#ff5a40', .35); } if (ok) bulles(c, t, 540, 140, 520, 560, 20, '#e8ffff', 90);
      mot(c, 'CAPSULE', 800, 569, 'bold 26px "Segoe UI",sans-serif', '#d8f4f8'); hote(c, t, I, 'octave', 1090, 846, .52, ok); dust(c, t, 14, 100, 60, 1400, 700, '#d8f8ff'); ombre(c, .36);
    } },
    cirA: { img: ['cirA', ...NV('pipo')], vie(c, t, st, I) {
      plein(c, I['cirA']); ampoules(c, t, [...Array(16).keys()].map(i => [50 + i * 100, 128]), 40); ampoules(c, t + 1, [[610, 206], [660, 206], [710, 206], [890, 206], [940, 206], [990, 206]], 26);
      ajoute(c, .13, () => { for (const [x, X, q] of [[260, 700 + Math.sin(t * .5) * 160, '#fff0c0'], [1340, 900 - Math.sin(t * .6) * 180, '#ffd0e0']]) { c.fillStyle = lg(c, 0, 0, 0, 820, 0, q, 1, 'rgba(255,240,200,0)'); c.beginPath(); c.moveTo(x - 16, 0); c.lineTo(x + 16, 0); c.lineTo(X + 150, 820); c.lineTo(X - 150, 820); c.fill(); } }); if (!st.f.doc_invit) glow(c, 800, 716, 130, '#fff0b0', .16 + .12 * Math.sin(t * 2.4));
      if (mod(t, 2.4) < .5 && !st.f.pz_tambour) glow(c, 296, 600, 130, '#fff0c0', .3 * (1 - mod(t, 2.4) * 2)); hote(c, t, I, 'pipo', 1068, 812, .72, st.f.pz_corde || st.f.pz_tambour || st.f.pz_programme ? mod(t, 7) > 3 : mod(t, 9) > 7); if (st.f.pz_corde) for (let i = 0; i < 34; i++) { c.save(); c.translate(R(i) * W + Math.sin(t + i) * 24, mod(R(i + 8) * H + t * (40 + R(i) * 50), H)); c.rotate(t * 2 + i); c.fillStyle = ['#ffd24a', '#ff6a6a', '#6ac8ff', '#8ae0a0', '#fff'][i % 5]; c.fillRect(-5, -3, 10, 6); c.restore(); }
      dust(c, t, 26, 200, 60, 1200, 700, '#fff0c8'); ombre(c, .36);
    } },
    cirB: { img: ['cirB', ...NV('pipo')], vie(c, t, st, I) {
      c.save(); c.beginPath(); c.rect(130, 130, 260, 260); c.clip(); c.fillStyle = lg(c, 0, 130, 0, 390, 0, '#1c2256', 1, '#5a4a8a'); c.fillRect(130, 130, 260, 260); for (let i = 0; i < 22; i++) { c.fillStyle = `rgba(255,250,220,${.4 + .5 * Math.sin(t * 2 + i)})`; c.fillRect(135 + R(i) * 250, 135 + R(i + 5) * 150, 2.4, 2.4); } for (let i = 0; i < 10; i++) glow(c, 150 + i * 24, 330 - Math.sin(i * .7) * 40, 26, ['#ffd24a', '#ff6a8a', '#6ad0ff'][i % 3], Math.floor(t * 2) % 10 === i ? 1 : .3); c.restore();
      plein(c, I['cirB']); ampoules(c, t, [...Array(14).keys()].map(i => [790 + Math.cos(i * TAU / 14) * 146, 262 + Math.sin(i * TAU / 14) * 146]), 34); ajoute(c, .16, () => { c.fillStyle = lg(c, 680, 140, 900, 380, 0, 'rgba(255,255,255,0)', .5 + .3 * Math.sin(t * .5), '#fff', 1, 'rgba(255,255,255,0)'); c.beginPath(); c.arc(790, 262, 126, 0, TAU); c.fill(); });
      if (!st.f.pz_gobelets) { const k = Math.floor(mod(t * 1.2, 3)); glow(c, 686 + k * 104, 470, 70, '#fff0b0', .3); } for (const x of [560, 1080]) glow(c, x, 110, 170, '#ffe0a8', .22); hote(c, t, I, 'pipo', 1056, 838, .78, st.f.pz_lettre ? mod(t, 8) > 3 : mod(t, 10) > 8); dust(c, t, 18, 300, 60, 1100, 700, '#ffeccc'); ombre(c, .34);
    } },
    cirC: { img: ['cirC', ...NV('praline')], vie(c, t, st, I) {
      const ok = st.f.pz_manege; c.fillStyle = lg(c, 0, 0, 0, 640, 0, '#141a4a', .6, '#4a3a86', 1, '#c8688a'); c.fillRect(0, 0, W, 700); for (let i = 0; i < 80; i++) { c.fillStyle = `rgba(255,250,226,${.3 + .6 * Math.abs(Math.sin(t * .9 + i * 1.7))})`; c.beginPath(); c.arc(R(i) * W, R(i + 40) * 380, .8 + R(i + 3) * 1.6, 0, TAU); c.fill(); } glow(c, 1160, 120, 180, '#fff0c8', .45); c.fillStyle = '#fff6dc'; c.beginPath(); c.arc(1160, 120, 44, 0, TAU); c.fill();
      for (let k = 0; k < (ok ? 5 : 2); k++) { const u = mod(t * .45 + k * .37, 1), g = Math.floor(t * .45 + k * .37) + k * 13, fx = 120 + R(g) * 1360, fy = 60 + R(g + 5) * 200, q = ['#ffd24a', '#ff6a8a', '#6ad0ff', '#8affb0', '#e09aff'][g % 5]; if (u < .75) for (let i = 0; i < 20; i++) { const a = i * TAU / 20, r = 120 * Math.sqrt(u) * (i % 2 ? 1 : .65); glow(c, fx + Math.cos(a) * r, fy + Math.sin(a) * r + u * u * 60, 9, q, 1 - u / .75); } }
      plein(c, I['cirC']); ampoules(c, t * (ok ? 2 : 1), [...Array(20).keys()].map(i => [352 + i * 47, 186 + Math.sin(i / 19 * Math.PI) * 38]), 28); ampoules(c, t + 2, [...Array(13).keys()].map(i => [440 + i * 60, 792 + Math.sin(i / 12 * Math.PI) * 44]), 24); glow(c, 800, 330, 360, '#ffd8a0', ok ? .26 + .06 * Math.sin(t * 4) : .12);
      if (!ok) [[545, 500], [800, 560], [1090, 500]].forEach(([x, y], k) => { if (Math.floor(mod(t * 1.4, 4)) === k) glow(c, x, y, 130, ['#ff9ac8', '#8ad8ff', '#ffe07a'][k], .5); }); for (let i = 0; i < 7; i++) { const p = mod(t * .7 + i / 7, 1); c.fillStyle = '#fff4d0'; c.beginPath(); c.arc(270 + Math.sin(i * 9) * 70 * p, 420 - Math.sin(p * Math.PI) * 70, 6, 0, TAU); c.fill(); }
      hote(c, t, I, 'praline', 1150, 872, .84, ok); dust(c, t, 20, 100, 200, 1400, 600, '#ffe8c0'); ombre(c, .42);
    } },
    marA: { img: ['marA', ...NV('sau', 'canard')], vie(c, t, st, I) {
      const n = nPz(st); aube(c, t, n / 6, 520); plein(c, I['marA']); reflets(c, t, 0, 566, W, 120, 46); for (let i = 0; i < 4; i++) { c.fillStyle = 'rgba(255,240,224,' + (.2 * (1 - n / 8)) + ')'; c.beginPath(); c.ellipse(mod(R(i) * 2200 + t * 10, 2200) - 300, 470 + i * 26, 330, 22, 0, 0, TAU); c.fill(); } if (!st.f.doc_beo) glow(c, 165, 775, 110, '#fff0b0', .16 + .12 * Math.sin(t * 2.4));
      hote(c, t, I, 'canard', 720, 838, .5, st.f.pz_caisse ? mod(t, 6) > 3 : mod(t, 9) > 7.6); hote(c, t, I, 'sau', 1250, 850, .84, st.f.pz_perches ? mod(t, 8) > 4 : false); dust(c, t, 16, 0, 200, W, 600, '#fff4d0'); ombre(c, .26);
    } },
    marB: { img: ['marB', ...NV('sau', 'canard')], vie(c, t, st, I) {
      const n = nPz(st); aube(c, t, n / 6, 420); c.fillStyle = lg(c, 0, 420, 0, 560, 0, '#f0b890', .3, '#5aa898', 1, '#2f8a80'); c.fillRect(560, 420, 480, 150); c.fillStyle = '#4f9068'; for (let i = 0; i < 12; i++) { c.beginPath(); c.ellipse(580 + i * 42, 418, 34, 20 + R(i) * 18, 0, 0, TAU); c.fill(); } reflets(c, t, 570, 436, 460, 110, 18); const bx = mod(t * 22, 900) + 350; c.fillStyle = '#7a3a28'; c.beginPath(); c.moveTo(bx - 62, 466); c.quadraticCurveTo(bx, 500, bx + 62, 466); c.quadraticCurveTo(bx + 44, 498, bx, 500); c.quadraticCurveTo(bx - 44, 498, bx - 62, 466); c.fill(); for (let i = 0; i < 7; i++) { c.fillStyle = ['#ff8ab0', '#ffd24a', '#fff'][i % 3]; c.beginPath(); c.arc(bx - 34 + i * 10, 468 - (i % 2) * 7, 8, 0, TAU); c.fill(); }
      plein(c, I['marB']); fumet(c, t, 262, 470, 1); for (const x of [560, 1040]) glow(c, x, 170, 170, '#ffc070', .3 + .05 * Math.sin(t * 1.7 + x)); glow(c, 262, 590, 120, '#ff8a3a', .3 * flick(t, 2)); flame(c, t, 1160, 306, .22); flame(c, t + 2, 1430, 306, .22); if (!st.f.pz_carnet) glow(c, 770, 678, 110, '#fff0c0', .12 + .1 * Math.sin(t * 2.4));
      hote(c, t, I, 'canard', 500, 862, .46, mod(t, 8) > 6); hote(c, t, I, 'sau', 1050, 828, .8, st.f.pz_soupe ? mod(t, 8) > 4 : false); if (mod(t, 9) < 5) for (let i = 0; i < 3; i++) mot(c, i % 2 ? '♪' : '♫', 510 + i * 26 + Math.sin(t * 2 + i) * 8, 330 - mod(t * 22 + i * 24, 80), '26px serif', 'rgba(255,240,200,.75)'); dust(c, t, 22, 200, 60, 1200, 700, '#ffe8c0'); ombre(c, .36);
    } },
    marC: { img: ['marC', ...NV('canard')], vie(c, t, st, I) {
      aube(c, t, nPz(st) / 6, 440); plein(c, I['marC']); reflets(c, t, 380, 600, 780, 230, 44); for (let i = 0; i < 5; i++) { const x = 560 + R(i) * 500 + Math.sin(t * .7 + i * 2) * 60, y = 330 + R(i + 3) * 200 + Math.sin(t * 1.3 + i) * 30, a = Math.abs(Math.sin(t * 9 + i)); c.fillStyle = ['#ffd24a', '#ff8ab0', '#8ad8ff', '#fff', '#ffa05a'][i]; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(x + s * 6 * a, y, 7 * a + 1, 9, s * .4, 0, TAU); c.fill(); } }
      hote(c, t, I, 'canard', 1440, 812, .62, st.f.pz_bouchon); dust(c, t, 16, 0, 200, W, 600, '#fff4d0'); ombre(c, .26);
    } }
  });

  // L'autre côté du terrier, L'Alliance des mondes, Noël piégé (outils/evasion3d_3.py)
  const poudrerie = (c, t, n, x, y, w, h, v = 60, a = .85) => { c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.fillStyle = '#fff'; for (let i = 0; i < n; i++) { const p = R(i + 2); c.globalAlpha = a * (.4 + p * .6); c.beginPath(); c.arc(x + mod(R(i) * w + Math.sin(t * .8 + i) * 26 + t * v * .3, w), y + mod(R(i + 20) * h + t * v * (.5 + p), h), 1.4 + p * 3.2, 0, TAU); c.fill(); } c.restore(); };
  const feuillesB = (c, t, n, k) => { for (let i = 0; i < n; i++) { const p = mod(R(i) + t * .05 * (1 + R(i + 4)), 1), x = mod(R(i + 9) * 1700 + Math.sin(t * .7 + i) * 60, 1700) - 50, y = 900 - p * 980; c.save(); c.translate(x, y); c.rotate(t * (.4 + R(i)) + i); c.scale(1, .3 + .7 * Math.abs(Math.sin(t * 1.1 + i))); c.fillStyle = `rgba(255,255,255,${k * (.4 + R(i + 1) * .6)})`; c.fillRect(-11, -8, 22, 16); c.restore(); } };
  const petalesR = (c, t, n, q) => { for (let i = 0; i < n; i++) { c.save(); c.translate(mod(R(i) * 1700 + t * (16 + R(i) * 24), 1700) - 50, mod(R(i + 7) * 900 + t * (26 + R(i + 1) * 26), 940) - 20); c.rotate(t * (.6 + R(i)) + i); c.fillStyle = q[i % q.length]; c.beginPath(); c.ellipse(0, 0, 9, 5 * Math.abs(Math.sin(t + i)) + 1, 0, 0, TAU); c.fill(); c.restore(); } };
  const nuitE = (c, t, hy, a, b, d) => { c.fillStyle = lg(c, 0, 0, 0, hy, 0, a, .6, b, 1, d); c.fillRect(0, 0, W, H); for (let i = 0; i < 70; i++) { c.fillStyle = `rgba(255,252,236,${.25 + .6 * Math.abs(Math.sin(t * .8 + i * 1.9))})`; c.beginPath(); c.arc(R(i) * W, R(i + 40) * hy * .7, .8 + R(i + 3) * 1.5, 0, TAU); c.fill(); } };
  const planeteV = (c, x, y, r, a, b, t, k) => { glow(c, x, y, r * 1.8, a, .3); c.save(); c.beginPath(); c.arc(x, y, r, 0, TAU); c.clip(); c.fillStyle = rg(c, x - r * .35, y - r * .35, r * 1.7, 0, a, 1, b); c.fillRect(x - r, y - r, 2 * r, 2 * r); c.fillStyle = 'rgba(255,255,255,.18)'; for (let i = 0; i < 4; i++) { c.beginPath(); c.ellipse(x - r + mod(R(i + k) * 3 * r + t * 7, 3 * r) - r * .3, y - r * .7 + i * r * .45, r * .5, r * .1, 0, 0, TAU); c.fill(); } c.restore(); };
  // quatre mondes vus à travers les anneaux
  const mondeP = (c, t, n, x, y, r) => {
    c.save(); c.beginPath(); c.arc(x, y, r + 6, 0, TAU); c.clip(); const f = [['#2a1a6a', '#e05aa8'], ['#7ad0c8', '#fff0d0'], ['#a84a2a', '#ffc870'], ['#8ad0f0', '#e8f8c0']][n]; c.fillStyle = lg(c, 0, y - r, 0, y + r, 0, f[0], 1, f[1]); c.fillRect(x - r - 8, y - r - 8, 2 * r + 16, 2 * r + 16);
    if (n === 0) { for (let i = 0; i < 9; i++) { const h = 90 + R(i) * 170, bx = x - r + i * 38; c.fillStyle = i % 2 ? '#2c1c5c' : '#3c2a78'; c.fillRect(bx, y + r - h, 34, h); for (let j = 0; j < h / 18; j++) if (R(i * 9 + j + Math.floor(t * .3)) > .4) { c.fillStyle = ['#ffd86a', '#6af0ff', '#ff8ad0'][(i + j) % 3]; c.fillRect(bx + 6 + (j % 2) * 13, y + r - h + 8 + j * 18, 7, 7); } } const u = mod(t * .16, 1); glow(c, x - r + u * 2.4 * r, y - 90 + u * 70, 34, '#fff', .9); c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 4; c.beginPath(); c.moveTo(x - r + u * 2.4 * r - 70, y - 110 + u * 70); c.lineTo(x - r + u * 2.4 * r, y - 90 + u * 70); c.stroke(); }
    if (n === 1) { for (let i = 0; i < 4; i++) { const bx = x - 130 + i * 86, by = y + 20 + (i % 2) * 34; c.fillStyle = i % 2 ? '#3f9a80' : '#5ab498'; c.beginPath(); c.moveTo(bx - 60, by + 110); c.quadraticCurveTo(bx - 20, by - 90, bx + 4, by - 96); c.quadraticCurveTo(bx + 34, by - 70, bx + 62, by + 110); c.fill(); } const dr = i => [x - 118 + i * 5.4 + Math.sin(t * .3) * 34, y - 72 + Math.sin(i * .24 - t * 2.4) * (8 + i * .3)]; for (let i = 0; i < 38; i++) { const [a, b] = dr(i), q = 3 + 11 * Math.sin(Math.min(1, i / 26) * 1.5); if (i % 4 === 0) { c.fillStyle = '#ffd24a'; c.beginPath(); c.moveTo(a - 5, b - q + 2); c.lineTo(a, b - q - 9); c.lineTo(a + 5, b - q + 2); c.fill(); } c.fillStyle = i % 2 ? '#e8485a' : '#d83a50'; c.beginPath(); c.arc(a, b, q, 0, TAU); c.fill(); } const [hx, hy] = dr(38); c.strokeStyle = '#ffd24a'; c.lineCap = 'round'; c.lineWidth = 4; c.beginPath(); c.moveTo(hx - 4, hy - 14); c.lineTo(hx - 16, hy - 32); c.moveTo(hx + 5, hy - 15); c.lineTo(hx - 1, hy - 34); c.stroke(); c.fillStyle = '#e8485a'; c.beginPath(); c.arc(hx, hy, 19, 0, TAU); c.ellipse(hx + 17, hy + 5, 15, 10, 0, 0, TAU); c.fill(); c.lineWidth = 2.4; c.beginPath(); c.moveTo(hx + 26, hy + 4); c.quadraticCurveTo(hx + 44, hy - 8 + Math.sin(t * 3) * 5, hx + 52, hy + 6 + Math.sin(t * 3) * 7); c.stroke(); c.fillStyle = '#fff'; c.beginPath(); c.arc(hx + 6, hy - 6, 6.5, 0, TAU); c.fill(); c.fillStyle = '#2a1430'; c.beginPath(); c.arc(hx + 8, hy - 6, 3.4, 0, TAU); c.fill(); for (let i = 0; i < 6; i++) { c.fillStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.ellipse(x - r + mod(i * 74 + t * 9, 2 * r + 100) - 50, y + 110 + (i % 2) * 26, 70, 26, 0, 0, TAU); c.fill(); } }
    if (n === 2) { for (const [a, b, q, s, v] of [[-70, 40, 84, '#6a3020', 1], [66, -30, 66, '#8a4a28', -1.27], [70, 110, 74, '#5a281c', 1.13]]) { c.save(); c.translate(x + a, y + b); c.rotate(t * .4 * v); c.fillStyle = s; for (let i = 0; i < 12; i++) { c.rotate(TAU / 12); c.fillRect(-9, -q - 13, 18, 24); } c.beginPath(); c.arc(0, 0, q, 0, TAU); c.fill(); c.fillStyle = '#ffc870'; c.beginPath(); c.arc(0, 0, q * .34, 0, TAU); c.fill(); c.restore(); } fumet(c, t, x - 90, y - 40, .7); }
    if (n === 3) { for (let i = 0; i < 5; i++) { const bx = x - 150 + i * 76, k = .8 + R(i) * .5; c.fillStyle = '#8a5a34'; c.fillRect(bx - 13, y - 10, 26, 190); c.fillStyle = i % 2 ? '#4a9a4a' : '#6ab04a'; for (const [a, b, q] of [[0, -50, 62], [-38, -16, 42], [38, -16, 42]]) { c.beginPath(); c.arc(bx + a * k + Math.sin(t + i) * 3, y + b * k, q * k, 0, TAU); c.fill(); } c.fillStyle = '#ffd86a'; c.beginPath(); c.arc(bx, y + 60, 9, 0, TAU); c.fill(); } c.fillStyle = '#7ab84a'; c.fillRect(x - r, y + 120, 2 * r, 80); }
    ajoute(c, .16, () => { c.fillStyle = lg(c, x - r, y - r, x + r, y + r, 0, 'rgba(255,255,255,0)', .5 + .35 * Math.sin(t * .6 + n), '#fff', 1, 'rgba(255,255,255,0)'); c.fillRect(x - r, y - r, 2 * r, 2 * r); }); c.restore();
  };
  Object.assign(D, {
    aliA: { img: ['aliA', ...NV('lapin', 'chat')], vie(c, t, st, I) {
      plein(c, I['aliA']); const ok = st.f.pz_taille, ch = st.f.pz_chat; c.save(); c.translate(800, 262); for (const [l, w, v] of [[92, 9, -.9], [62, 13, -.17]]) { c.save(); c.rotate(t * v); c.fillStyle = '#3a2450'; c.beginPath(); c.roundRect(-w / 2, -l, w, l + 14, w / 2); c.fill(); c.restore(); } c.fillStyle = '#ffd27a'; c.beginPath(); c.arc(0, 0, 11, 0, TAU); c.fill(); c.restore();
      if (!ok) glow(c, 560, 590, 190, '#fff0b8', .16 + .1 * Math.sin(t * 2.2)); else { glow(c, 800, 640, 170, '#ffe08a', .5 + .1 * Math.sin(t * 2)); }
      if (!st.f.doc_carton) { const y = 420 + Math.sin(t * 1.6) * 12; c.save(); c.translate(607, y); c.rotate(Math.sin(t * 1.1) * .14); c.fillStyle = 'rgba(30,16,50,.28)'; c.fillRect(-28, -40, 64, 88); c.fillStyle = '#fffaf0'; c.beginPath(); c.roundRect(-33, -46, 66, 90, 8); c.fill(); c.strokeStyle = '#e0a8b0'; c.lineWidth = 2; c.stroke(); mot(c, '♥', 0, 16, 'bold 50px serif', '#d8344a'); c.restore(); glow(c, 607, y, 100, '#ffd0d8', .2); }
      const vis = ch ? .35 + .35 * Math.sin(t * .7) : Math.min(1, Math.max(0, .55 + Math.sin(t * .6) * .9)); c.save(); c.globalAlpha = vis; hote(c, t, I, 'chat', 1336, 328, .44, false); c.restore(); c.save(); c.globalAlpha = 1 - vis; hote(c, t, I, 'chat', 1336, 328, .44, true); c.restore();
      hote(c, t, I, 'lapin', 1000, 842, .66, ok ? mod(t, 7) > 3 : mod(t, 9) > 7.5); dust(c, t, 24, 150, 60, 1300, 700, '#ffe8c8'); ombre(c, .36);
    } },
    aliB: { img: ['aliB', ...NV('lapin', 'chapelier')], vie(c, t, st, I) {
      c.fillStyle = lg(c, 0, 0, 0, 600, 0, '#7a5ab8', .5, '#f09ab8', 1, '#ffe0a8'); c.fillRect(0, 0, W, H); glow(c, 800, 330, 420, '#fff0c0', .6); for (let i = 0; i < 7; i++) { const x = mod(R(i) * 1900 + t * (7 + i), 1900) - 150, y = 60 + i * 32; c.fillStyle = 'rgba(255,240,248,.55)'; for (const [a, b, r] of [[0, 0, 32], [36, -10, 38], [74, -2, 28]]) { c.beginPath(); c.ellipse(x + a, y + b, r * 1.25, r * .7, 0, 0, TAU); c.fill(); } }
      plein(c, I['aliB']); hote(c, t, I, 'chapelier', 250, 858, .86, st.f.pz_table ? mod(t, 7) > 3 : mod(t, 9) > 7); fumet(c, t, 500, 320, .7); if (st.f.pz_montre) { glow(c, 170, 380, 150, '#ffe08a', .3 + .15 * Math.sin(t * 6.28)); } else if (mod(t, 5) < 1) mot(c, '…', 170, 270, 'bold 44px serif', '#fff4d8');
      hote(c, t, I, 'lapin', 1390, 838, .66, st.f.pz_montre ? mod(t, 7) > 3 : mod(t, 6) > 5); for (let i = 0; i < 5; i++) { const x = 300 + R(i) * 1000 + Math.sin(t * .6 + i * 2) * 80, y = 130 + R(i + 3) * 160 + Math.sin(t * 1.2 + i) * 26, a = Math.abs(Math.sin(t * 9 + i)); c.fillStyle = ['#ffd24a', '#ff8ab0', '#8ad8ff', '#fff', '#c8a0ff'][i]; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(x + s * 6 * a, y, 7 * a + 1, 9, s * .4, 0, TAU); c.fill(); } } dust(c, t, 20, 100, 60, 1400, 700, '#fff0d0'); ombre(c, .28);
    } },
    aliC: { img: ['aliC', ...NV('reine', 'chat')], vie(c, t, st, I) {
      c.fillStyle = lg(c, 0, 0, 0, 620, 0, '#4a86d8', .6, '#b8d8f0', 1, '#fff0d0'); c.fillRect(0, 0, W, H); glow(c, 800, 280, 380, '#fffbe0', .55); for (let i = 0; i < 6; i++) { const x = mod(R(i + 2) * 1900 + t * (6 + i), 1900) - 150, y = 60 + i * 36; c.fillStyle = 'rgba(255,255,255,.75)'; for (const [a, b, r] of [[0, 0, 32], [36, -10, 40], [76, -2, 30], [108, 6, 20]]) { c.beginPath(); c.ellipse(x + a, y + b, r * 1.25, r * .7, 0, 0, TAU); c.fill(); } }
      plein(c, I['aliC']); const n = nPz(st); petalesR(c, t, 18, st.f.pz_roses ? ['#e8344a', '#ff6a7a'] : ['#fff', '#ffd8e0', '#e8344a']); if (n >= 6) glow(c, 800, 320, 300, '#fff4c0', .55 + .1 * Math.sin(t * 2)); if (!st.f.pz_echecs) glow(c, 840, 700, 180, '#fff0b0', .14 + .1 * Math.sin(t * 2.2));
      hote(c, t, I, 'reine', 1334, 640, .84, st.f.pz_roses && st.f.pz_echecs); c.save(); c.globalAlpha = .5 + .5 * Math.sin(t * .5); hote(c, t, I, 'chat', 470, 866, .42, true); c.restore(); dust(c, t, 14, 0, 100, W, 700, '#fff8e0'); ombre(c, .26);
    } },
    herA: { img: ['herA', ...NV('noisette', 'boulon')], vie(c, t, st, I) {
      c.fillStyle = lg(c, 0, 0, 0, 450, 0, '#050a24', 1, '#1a1a58'); c.fillRect(440, 20, 740, 430); for (let i = 0; i < 80; i++) { c.fillStyle = `rgba(230,240,255,${.3 + .6 * Math.abs(Math.sin(t + i * 1.7))})`; c.fillRect(450 + mod(R(i) * 710 + t * 3, 710), 40 + R(i + 9) * 370, 1.6 + R(i) * 1.8, 1.6 + R(i) * 1.8); } glow(c, 900, 150, 260, '#7a4ad8', .3);
      const n = nPz(st); planeteV(c, 572, 200, 54, '#ff7ac8', '#3a1a7a', t, 1); c.fillStyle = 'rgba(255,255,255,.95)'; c.save(); c.beginPath(); c.arc(572, 200, 54, 0, TAU); c.clip(); c.beginPath(); const e = 46 - n * 7 + Math.sin(t) * 2; for (let a = 0; a < 20; a++) c.lineTo(604 + Math.cos(a * TAU / 20) * Math.max(0, e) * (.8 + R(a) * .4), 228 + Math.sin(a * TAU / 20) * Math.max(0, e) * (.8 + R(a) * .4)); c.fill(); c.restore(); planeteV(c, 736, 300, 46, '#8af0d8', '#1a7a7a', t, 2); planeteV(c, 890, 180, 50, '#ffc870', '#8a3a1a', t, 3); planeteV(c, 1050, 286, 48, '#b0f07a', '#2a7a3a', t, 4);
      plein(c, I['herA']); const ok = st.f.pz_onde; c.save(); c.beginPath(); c.rect(1196, 218, 324, 182); c.clip(); c.strokeStyle = 'rgba(110,230,255,.16)'; c.lineWidth = 1; c.beginPath(); for (let x = 1196; x < 1524; x += 27) { c.moveTo(x, 218); c.lineTo(x, 400); } for (let y = 226; y < 400; y += 27) { c.moveTo(1196, y); c.lineTo(1520, y); } c.stroke(); for (const [q, d] of ok ? [['#8affb0', 0]] : [['#6ae0ff', 0], ['#ff8ad0', 1.6]]) { c.strokeStyle = q; c.lineWidth = 4; c.beginPath(); for (let x = 1196; x <= 1522; x += 4) c.lineTo(x, 309 + Math.sin(x * .05 + t * 4 + d) * (ok ? 52 : 34 + 16 * Math.sin(t * .8 + d)) + (ok ? 0 : (R(Math.floor(x / 4 + t * 20)) - .5) * 12)); c.stroke(); } c.restore(); glow(c, 1358, 309, 220, '#5ad8ff', .12);
      ajoute(c, .5, () => { const y = 590; c.fillStyle = lg(c, 0, y - 190, 0, y + 20, 0, 'rgba(90,210,255,0)', 1, 'rgba(90,210,255,.42)'); c.beginPath(); c.moveTo(520, y - 190); c.lineTo(1080, y - 190); c.lineTo(960, y + 20); c.lineTo(640, y + 20); c.fill(); }); const L = ['☄', '☁', '⚙', '❦']; L.forEach((s, i) => { const a = t * .6 + i * TAU / 4, x = 800 + Math.cos(a) * 150, y = 520 + Math.sin(a) * 26; const r = 30 + Math.sin(a) * 6; c.fillStyle = rg(c, x - r * .3, y - r * .4, r * 1.5, 0, '#ffffff', .25, ['#c87aff', '#4ad0b8', '#ffb040', '#78c84a'][i], 1, ['#5a1a9a', '#0c6a6a', '#a05a10', '#2a6a1c'][i]); c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); mot(c, s, x, y + r * .42, `bold ${Math.round(r * 1.15)}px "Segoe UI Symbol",serif`, '#fff'); });
      if (!ok && Math.sin(t * 3) > 0) { glow(c, 250, 40, 180, '#ff5a50', .28); glow(c, 1350, 40, 180, '#ff5a50', .28); } hote(c, t, I, 'boulon', 1090, 850, .82, st.f.pz_equipe ? mod(t, 8) > 4 : false); hote(c, t, I, 'noisette', 500, 852, .6, st.f.pz_equipe ? mod(t, 6) > 3 : mod(t, 8) > 6); dust(c, t, 14, 200, 60, 1200, 700, '#d8f0ff'); ombre(c, .32);
    } },
    herB: { img: ['herB', ...NV('may', 'boulon')], vie(c, t, st, I) {
      nuitE(c, t, 700, '#120a3a', '#3a2a8a', '#c86ab8'); [214, 604, 996, 1386].forEach((x, n) => mondeP(c, t, n, x, 420, 168)); plein(c, I['herB']); const g = st.f.pz_generateur; [['#e07aff', 214], ['#7affe0', 604], ['#ffc85a', 996], ['#a8f06a', 1386]].forEach(([q, x], i) => { c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = q; c.globalAlpha = (g ? .55 : .2) + .15 * Math.sin(t * 2 + i); c.lineWidth = 7; c.beginPath(); c.arc(x, 420, 172, 0, TAU); c.stroke(); c.restore(); glow(c, x, 420, 260, q, g ? .2 : .07); });
      if (!st.f.pz_bouclier) glow(c, 640, 640, 170, '#fff4c0', .18 + .12 * Math.sin(t * 2.4)); if (g) glow(c, 1020, 720, 200, '#7ae0ff', .3 + .06 * Math.sin(t * 9)); hote(c, t, I, 'may', 330, 866, .72, st.f.pz_bouclier ? mod(t, 7) > 3 : mod(t, 9) > 7); hote(c, t, I, 'boulon', 1330, 872, .8, g ? mod(t, 7) > 3.5 : false); dust(c, t, 22, 100, 60, 1400, 750, '#f0e0ff'); ombre(c, .32);
    } },
    herC: { img: ['herC', ...NV('comete', 'noisette')], vie(c, t, st, I) {
      const m = st.f.pz_machine, l = st.f.pz_lumieres; c.fillStyle = lg(c, 0, 0, 0, 700, 0, '#c8d0e8', 1, '#ffffff'); c.fillRect(0, 0, W, H); for (let i = 0; i < 9; i++) { c.fillStyle = `rgba(150,164,200,${.12 + R(i) * .1})`; c.beginPath(); c.ellipse(mod(R(i) * 1900 + t * 5, 1900) - 150, 120 + i * 46, 190, 40, 0, 0, TAU); c.fill(); }
      glow(c, 800, 400, 240, '#fff', l ? .4 : .7);
      plein(c, I['herC']); const k = l ? .85 : .16; [['#c87aff', 0], ['#5ad8c8', 1], ['#ffc04a', 2], ['#8ad04a', 3]].forEach(([q, i]) => { c.save(); c.globalAlpha = k; c.beginPath(); c.arc(800, 400, 186, 0, TAU); c.moveTo(858, 404); c.arc(800, 404, 58, 0, TAU); c.clip('evenodd'); c.translate(800, 400); c.rotate(t * .5 + i * TAU / 4); c.fillStyle = q; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(120, -90, 220, 0); c.quadraticCurveTo(160, 120, 0, 0); c.fill(); c.restore(); }); if (l) [['#c87aff', -14], ['#5ad8c8', -5], ['#ffc04a', 5], ['#8ad04a', 14]].forEach(([q, d]) => ajoute(c, .55 + .2 * Math.sin(t * 6 + d), () => { c.strokeStyle = q; c.lineWidth = 8; c.beginPath(); c.moveTo(1180, 520 + d); c.lineTo(930, 420 + d); c.stroke(); })); if (!m && Math.sin(t * 4) > 0) glow(c, 270, 230, 130, '#ff5a5a', .3); feuillesB(c, t, m ? 10 : 30, .85); if (!m) for (let i = 0; i < 12; i++) { const p = mod(t * 1.1 + i / 12, 1); c.fillStyle = `rgba(255,190,200,${1 - p})`; c.beginPath(); c.arc(270 + (R(i) - .5) * 260 * p, 690 - Math.sin(p * 3) * 60, 5, 0, TAU); c.fill(); }
      hote(c, t, I, 'comete', 1010, 862, .76, m && l); hote(c, t, I, 'noisette', 580, 868, .56, m ? mod(t, 6) > 3 : mod(t, 4) > 2); ombre(c, .2);
    } },
    maiA: { img: ['maiA', ...NV('zoe', 'biscuit')], vie(c, t, st, I) {
      c.save(); c.beginPath(); c.rect(90, 144, 282, 300); c.clip(); c.fillStyle = lg(c, 0, 144, 0, 440, 0, '#101a4a', 1, '#5a6ab0'); c.fillRect(90, 144, 282, 300); c.fillStyle = '#c8d4f0'; c.fillRect(90, 386, 282, 60); c.fillStyle = '#4a4a6a'; c.beginPath(); c.roundRect(250, 346, 84, 46, 8); c.fill(); c.fillStyle = '#2a2a44'; for (const x of [270, 314]) { c.beginPath(); c.arc(x, 392, 10, 0, TAU); c.fill(); } const sx = 180 + Math.sin(t * .4) * 40; c.fillStyle = '#22223c'; for (const [d, h] of [[0, 44], [26, 34]]) { c.beginPath(); c.arc(sx + d, 392 - h, 9, 0, TAU); c.roundRect(sx + d - 10, 402 - h, 20, h, 6); c.fill(); } c.restore(); poudrerie(c, t, 60, 92, 146, 276, 296, 70);
      plein(c, I['maiA']); c.save(); c.beginPath(); c.rect(690, 486, 220, 234); c.clip(); flame(c, t, 770, 696, .8); flame(c, t + 2, 836, 700, .9); flame(c, t + 4, 800, 696, 1.1); c.restore(); glow(c, 800, 640, 330, '#ff9a4a', .26 * flick(t, 2)); const g = st.f.pz_guirlande; for (let i = 0; i < 26; i++) { const p = i / 26, y = 210 + p * 440, x = 1320 + Math.sin(i * 2.3) * (30 + p * 180); glow(c, x, y, 26, ['#ffd24a', '#ff6a6a', '#6ad0ff', '#8af0a0', '#ff9ae0'][i % 5], g ? .35 + .5 * Math.abs(Math.sin(t * 2 + i)) : i % 3 ? .1 : .4); }
      if (!st.f.doc_plan) glow(c, 800, 390, 160, '#fff0b8', .14 + .1 * Math.sin(t * 2.3)); if (!st.f.pz_pieges) glow(c, 690, 748, 210, '#a8d8ff', .14 + .08 * Math.sin(t * 2)); hote(c, t, I, 'zoe', 1120, 866, .8, st.f.pz_pieges || g ? mod(t, 7) > 3 : mod(t, 9) > 7); hote(c, t, I, 'biscuit', 300, 874, .62, mod(t, 6) > 3.6); dust(c, t, 16, 200, 60, 1200, 700, '#ffe8c0'); ombre(c, .36);
    } },
    maiB: { img: ['maiB', ...NV('zoe', 'biscuit')], vie(c, t, st, I) {
      plein(c, I['maiB']); const p = st.f.pz_piano; if (!p) { const k = Math.floor(mod(t * 1.6, 5)); glow(c, 380 + k * 50, 690, 60, ['#ff8a8a', '#ffd24a', '#8af0a0', '#6ad0ff', '#d09aff'][k], .4); } else if (mod(t, 7) < 4) for (let i = 0; i < 3; i++) mot(c, i % 2 ? '♪' : '♫', 440 + i * 34 + Math.sin(t * 2 + i) * 8, 540 - mod(t * 26 + i * 26, 100), '30px serif', '#fff0c0'); if (st.f.pz_pots) [[700, 236], [862, 176], [1010, 116]].forEach(([x, y], i) => glow(c, x, y, 90, ['#6ab8ff', '#ff8a8a', '#ffd86a'][i], .22 + .1 * Math.sin(t * 2 + i)));
      for (let i = 0; i < 7; i++) { const u = mod(t * .16 + i / 7, 1), x = 280 + u * 420, y = 640 - Math.sin(u * 3.1) * 90 + Math.sin(t + i) * 16; c.save(); c.translate(x, y); c.rotate(Math.sin(t * 2 + i)); c.fillStyle = `rgba(255,255,255,${.85 * (1 - u)})`; c.beginPath(); c.ellipse(0, 0, 13, 4, .3, 0, TAU); c.fill(); c.restore(); }
      hote(c, t, I, 'zoe', 1130, 876, .82, p || st.f.pz_pots ? mod(t, 7) > 3 : mod(t, 9) > 7.4); hote(c, t, I, 'biscuit', 1420, 880, .6, mod(t, 7) > 4); dust(c, t, 16, 200, 60, 1200, 700, '#ffe8c8'); ombre(c, .36);
    } },
    maiC: { img: ['maiC', ...NV('zoe', 'crochet', 'filou')], vie(c, t, st, I) {
      nuitE(c, t, 640, '#0c1440', '#2a3a86', '#7a8ac8'); glow(c, 700, 110, 170, '#e8f0ff', .5); c.fillStyle = '#f4f8ff'; c.beginPath(); c.arc(700, 110, 40, 0, TAU); c.fill(); plein(c, I['maiC']); const j = st.f.pz_jardin, l = st.f.pz_talkie, pris = j && l;
      if (!pris) ajoute(c, .3, () => { for (const [x, y, a] of [[560, 800, .5 * Math.sin(t * .6)], [980, 730, Math.PI + .5 * Math.sin(t * .5 + 1)]]) { c.save(); c.translate(x, y - 90); c.rotate(a + .25); c.fillStyle = lg(c, 0, 0, 300, 0, 0, '#fff2b8', 1, 'rgba(255,240,180,0)'); c.beginPath(); c.moveTo(0, -5); c.lineTo(300, -56); c.lineTo(300, 56); c.lineTo(0, 5); c.fill(); c.restore(); } }); else { glow(c, 60, 300, 300, '#ff4a4a', Math.max(0, .4 * Math.sin(t * 5))); glow(c, 60, 300, 300, '#4a7aff', Math.max(0, -.4 * Math.sin(t * 5))); }
      hote(c, t, I, 'filou', 960, 772, .62, pris); hote(c, t, I, 'crochet', 720, 850, .74, pris); hote(c, t, I, 'zoe', 1290, 868, .62, j ? mod(t, 6) > 2.5 : false); if (st.f.pz_talkie) glow(c, 330, 790, 90, '#8affb0', .4); else glow(c, 330, 790, 80, '#ff8a6a', .2 + .2 * Math.sin(t * 4)); glow(c, 1200, 290, 200, '#ffd890', .3); poudrerie(c, t, 130, 0, 0, W, H, 90); ombre(c, .34);
    } }
  });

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
