// Jeux hors ligne, huitième série : beauté. Percer les boutons,
// salon de beauté et vernis à ongles. Dessins, règles et code écrits de zéro (le jeu de rangement est dans menage.js).
(() => {
  'use strict';
  const A = window.Arcade; if (!A || !A.kit) return;
  const { add, T, X, u, esc, beep, rnd, shuffle } = A.kit;
  const S = {
    tapGo: T('Touche un bouton blanc pour commencer', 'Tap a white pimple to start', 'Chạm vào một nốt mụn đầu trắng để bắt đầu'),
    notRipe: T('Pas encore mûr : n’y touche pas ! −5', 'Not ready yet: leave it! −5', 'Mụn chưa chín, đừng nặn! −5'), soft: T('Trop doux, réessaie', 'Too gentle, try again', 'Nhẹ tay quá, thử lại'),
    hard: T('Trop fort : ça laisse une marque ! −5', 'Too hard: it leaves a mark! −5', 'Mạnh tay quá: để lại vết thâm! −5'), pop: T('Pop !', 'Pop!', 'Bụp!'), timeLeft: T('Temps', 'Time', 'Thời gian'),
    pimpleEnd: T('{n} boutons percés proprement · score {s}', '{n} pimples popped cleanly · score {s}', 'Nặn sạch {n} nốt mụn · điểm {s}'),
    wish: T('{x} voudrait :', '{x} would like:', '{x} muốn:'), doneB: T('✓ Terminé', '✓ Done', '✓ Xong'), client: T('Cliente', 'Client', 'Khách'),
    happy3: T('Parfait, elle adore !', 'Perfect, she loves it!', 'Hoàn hảo, khách rất thích!'), happy2: T('Elle est contente', 'She is happy', 'Khách hài lòng'), happy1: T('Bof…', 'Meh…', 'Tạm được…'), happy0: T('Ce n’est pas ce qu’elle voulait', 'Not what she asked for', 'Không đúng ý khách'),
    salonEnd: T('{n} demandes réalisées sur {m}', '{n} wishes granted out of {m}', 'Làm đúng {n} trên {m} yêu cầu'),
    nailsEnd: T('Score total : {s} / {m}', 'Total score: {s} / {m}', 'Tổng điểm: {s} / {m}'), nailRes: T('Ongles : {s} / 100', 'Nails: {s} / 100', 'Bộ móng: {s} / 100'),
    remover: T('Dissolvant', 'Remover', 'Tẩy sơn'), messy: T('Attention, ça déborde sur la peau !', 'Careful, it spills onto the skin!', 'Cẩn thận, sơn lem ra da rồi!'),
    nailWish: T('Modèle demandé :', 'Requested design:', 'Mẫu khách yêu cầu:'), sticker: T('Autocollant', 'Sticker', 'Hình dán'), glitter: T('Paillettes', 'Glitter', 'Kim tuyến')
  };
  const L = (key, p) => { let s = X(S[key]); if (p) for (const n in p) s = s.split('{' + n + '}').join(p[n]); return s; };
  const TAU = Math.PI * 2, EF = '"Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif';
  const canvas = (k, ratio, max = 520, extra = 250) => {
    const cv = k.add('canvas', 'xcv mkcv');
    let W = Math.max(260, Math.min(max, k.width() - 24)); const room = Math.max(300, (window.innerHeight || 800) - extra);
    if (W * ratio > room) W = Math.max(240, Math.round(room / ratio));
    const H = Math.round(W * ratio), dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + 'px'; cv.style.height = H + 'px';
    const x = cv.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0);
    const pt = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; };
    return { cv, x, W, H, pt, dpr };
  };
  const loop = (k, fn) => { let last = 0; k.frame(t => { const dt = Math.min(.05, last ? (t - last) / 1000 : 0); last = t; fn(dt, t / 1000); }); };
  const rr = (x, a, b, w, h, r) => { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); };
  const emo = (x, e, px, py, size, rot = 0) => { x.save(); x.translate(px, py); x.rotate(rot); x.font = `${Math.round(size)}px ${EF}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(e, 0, size * .04); x.restore(); };
  const txt = (x, s, px, py, size, col = '#fff', weight = 800) => { x.font = `${weight} ${Math.round(size)}px Be Vietnam Pro, Segoe UI, system-ui, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = Math.max(3, size / 5); x.strokeStyle = '#0009'; x.strokeText(s, px, py); x.fillStyle = col; x.fillText(s, px, py); };
  const ell = (x, a, b, rx, ry, col, rot = 0) => { x.beginPath(); x.ellipse(a, b, rx, ry, rot, 0, TAU); if (col) { x.fillStyle = col; x.fill(); } };
  const stars = n => '★'.repeat(n) + '☆'.repeat(3 - n);
  // Petite rangée de boutons HTML sous le dessin
  const bar = (k, cls) => k.add('div', 'mkbar' + (cls ? ' ' + cls : ''));

  // ---------- Couleurs et portrait réaliste commun (Nặn mụn, Làm đẹp) ----------
  const hx = h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16));
  const mixc = (a, b, p) => { const A = hx(a), B = hx(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * p).toString(16).padStart(2, '0')).join(''); };
  const rgba = (h, a) => { const [r, g, b] = hx(h); return `rgba(${r},${g},${b},${a})`; };
  const radial = (x, a, b, r, stops) => { const g = x.createRadialGradient(a, b, 0, a, b, r); stops.forEach(([o, c]) => g.addColorStop(o, c)); return g; };
  const facePath = (x, cx, fy, fw, fh) => { x.beginPath(); x.moveTo(cx, fy - fh);
    x.bezierCurveTo(cx + fw * .6, fy - fh, cx + fw * .98, fy - fh * .6, cx + fw * .97, fy - fh * .08); x.bezierCurveTo(cx + fw * .96, fy + fh * .3, cx + fw * .74, fy + fh * .64, cx + fw * .36, fy + fh * .93);
    x.quadraticCurveTo(cx, fy + fh * 1.15, cx - fw * .36, fy + fh * .93); x.bezierCurveTo(cx - fw * .74, fy + fh * .64, cx - fw * .96, fy + fh * .3, cx - fw * .97, fy - fh * .08);
    x.bezierCurveTo(cx - fw * .98, fy - fh * .6, cx - fw * .6, fy - fh, cx, fy - fh); x.closePath(); };
  // ---------- Ambiance glamour : étoiles, sequins, paillettes, scène, projecteurs ----------
  const star4 = (x, px, py, r, col) => { x.beginPath(); x.moveTo(px, py - r); x.quadraticCurveTo(px, py, px + r, py); x.quadraticCurveTo(px, py, px, py + r); x.quadraticCurveTo(px, py, px - r, py); x.quadraticCurveTo(px, py, px, py - r); x.fillStyle = col; x.fill(); };
  const SEQ = Array.from({ length: 170 }, () => [Math.random() * 2 - 1, Math.random(), .5 + Math.random(), Math.random() * TAU]);
  const GCOL = ['#fff6c0', '#ffd86a', '#ffffff', '#ffb8ec', '#f0c040'];
  const glitter = (W, H, n, y0 = 0, y1 = 1) => Array.from({ length: n }, () => ({ x: Math.random() * W, y: H * (y0 + Math.random() * (y1 - y0)), r: .8 + Math.random() * 2.6, ph: Math.random() * TAU, sp: 1.5 + Math.random() * 3.5, c: GCOL[Math.floor(Math.random() * GCOL.length)], vy: 3 + Math.random() * 9, vx: Math.random() * 6 - 3 }));
  const drawGlitter = (x, arr, tt, dt, H, W) => { arr.forEach(p => { if (dt) { p.y += p.vy * dt; p.x += p.vx * dt; if (p.y > H + 6) { p.y = -6; if (W) p.x = Math.random() * W; } }
    const tw = (Math.sin(tt * p.sp + p.ph) + 1) / 2; x.globalAlpha = .2 + tw * .8; if (p.r > 2.4) star4(x, p.x, p.y, p.r * (1 + tw * 1.4), p.c); else { x.beginPath(); x.arc(p.x, p.y, p.r * (.6 + tw * .5), 0, TAU); x.fillStyle = p.c; x.fill(); } }); x.globalAlpha = 1; };
  const bokeh = (b, W, H, n, y1 = 1) => { for (let i = 0; i < n; i++) { const px = Math.random() * W, py = Math.random() * H * y1, r = 5 + Math.random() * W * .045, c = ['255,220,120', '255,150,230', '200,170,255', '255,255,255'][i % 4];
    const q = b.createRadialGradient(px, py, 0, px, py, r); q.addColorStop(0, `rgba(${c},.5)`); q.addColorStop(.7, `rgba(${c},.18)`); q.addColorStop(1, `rgba(${c},0)`); b.fillStyle = q; b.beginPath(); b.arc(px, py, r, 0, TAU); b.fill(); } };
  const stageBg = (b, W, H, fl = .72) => {
    const g = b.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1e0638'); g.addColorStop(.4, '#5a1e8a'); g.addColorStop(fl, '#a04ac8'); g.addColorStop(Math.min(1, fl + .01), '#7a2aa0'); g.addColorStop(1, '#2a0a40'); b.fillStyle = g; b.fillRect(0, 0, W, H);
    for (let i = 0; i < 7; i++) { const px = W * (i + .5) / 7, lg = b.createLinearGradient(px - W * .035, 0, px + W * .035, 0); lg.addColorStop(0, 'rgba(255,200,255,0)'); lg.addColorStop(.5, 'rgba(255,215,255,.3)'); lg.addColorStop(1, 'rgba(255,200,255,0)'); b.fillStyle = lg; b.fillRect(px - W * .035, 0, W * .07, H * fl); }
    for (let i = 0; i < 9; i++) { const px = W * (i + .5) / 9; const q = b.createRadialGradient(px, H * .03, 0, px, H * .03, W * .05); q.addColorStop(0, 'rgba(255,250,230,.95)'); q.addColorStop(1, 'rgba(255,250,230,0)'); b.fillStyle = q; b.beginPath(); b.arc(px, H * .03, W * .05, 0, TAU); b.fill(); }
    bokeh(b, W, H, 30, fl);
    const fg = b.createRadialGradient(W / 2, H * (fl + .1), 6, W / 2, H * (fl + .1), W * .75); fg.addColorStop(0, 'rgba(255,235,255,.9)'); fg.addColorStop(.3, 'rgba(235,160,255,.5)'); fg.addColorStop(1, 'rgba(120,40,160,0)'); b.fillStyle = fg; b.fillRect(0, H * fl, W, H * (1 - fl));
    b.fillStyle = 'rgba(255,255,255,.35)'; b.fillRect(0, H * fl, W, 1.5);
    for (let i = 0; i < 140; i++) { const px = Math.random() * W, py = H * (fl + Math.random() * (1 - fl)); b.fillStyle = GCOL[i % GCOL.length]; b.globalAlpha = .3 + Math.random() * .6; b.beginPath(); b.arc(px, py, .6 + Math.random() * 1.6, 0, TAU); b.fill(); } b.globalAlpha = 1; };
  const beams = (x, W, H, tt, n = 5) => { x.save(); x.globalCompositeOperation = 'lighter';
    for (let i = 0; i < n; i++) { const ox = W * (i + .5) / n, an = Math.sin(tt * .45 + i * 1.7) * .32 + (i - (n - 1) / 2) * .1, len = H * 1.35, w2 = W * .1;
      x.save(); x.translate(ox, -8); x.rotate(an); const g = x.createLinearGradient(0, 0, 0, len); g.addColorStop(0, 'rgba(255,240,255,.32)'); g.addColorStop(.6, 'rgba(255,220,255,.08)'); g.addColorStop(1, 'rgba(255,220,255,0)');
      x.fillStyle = g; x.beginPath(); x.moveTo(-3, 0); x.lineTo(3, 0); x.lineTo(w2, len); x.lineTo(-w2, len); x.closePath(); x.fill(); x.restore(); } x.restore(); };
  const strands = (x, cx, fy, fw, fh, hair, n = 9) => { x.lineCap = 'round';
    for (let i = 0; i < n; i++) { const u2 = (i / (n - 1) - .5) * 2, sx = cx + u2 * fw * .15; x.lineWidth = Math.max(1, fw * .012);
      x.strokeStyle = i % 2 ? rgba(mixc(hair, '#ffffff', .6), .22) : rgba(mixc(hair, '#000000', .5), .25);
      x.beginPath(); x.moveTo(sx, fy - fh * 1.05); x.quadraticCurveTo(cx + u2 * fw * 1.05, fy - fh * .95, cx + u2 * fw * 1.15, fy + fh * (.2 + Math.abs(u2) * .5)); x.stroke(); } };
  const hairFill = (x, fy, fh, hair) => { const g = x.createLinearGradient(0, fy - fh * 1.2, 0, fy + fh * 1.6); g.addColorStop(0, mixc(hair, '#ffffff', .18)); g.addColorStop(.35, hair); g.addColorStop(1, mixc(hair, '#000000', .35)); return g; };
  // o : cx, fy, fw, fh, skin, hair, hs (0 courts, 1 carré, 2 longs, 3 queue, 4 chignons), es, lp, bl (couleurs ou null), mood (−1..1), blink, shirt, eye
  const portrait = (x, o) => {
    const { cx, fy, fw, fh, skin, hair, hs } = o, skL = mixc(skin, '#ffffff', .3), skD = mixc(skin, '#6a3020', .28), hf = hairFill(x, fy, fh, hair);
    // Cheveux de derrière
    ell(x, cx, fy - fh * .28, fw * 1.1, fh * .9, hf);
    x.fillStyle = hf; x.beginPath();
    if (hs === 2) { x.moveTo(cx - fw * 1.1, fy - fh * .5); x.bezierCurveTo(cx - fw * 1.55, fy + fh * .6, cx - fw * 1.3, fy + fh * 1.5, cx - fw * 1.55, fy + fh * 2.1); x.quadraticCurveTo(cx - fw * 1.6, fy + fh * 2.5, cx - fw * 1.2, fy + fh * 2.6); x.lineTo(cx + fw * 1.2, fy + fh * 2.6); x.quadraticCurveTo(cx + fw * 1.6, fy + fh * 2.5, cx + fw * 1.55, fy + fh * 2.1); x.bezierCurveTo(cx + fw * 1.3, fy + fh * 1.5, cx + fw * 1.55, fy + fh * .6, cx + fw * 1.1, fy - fh * .5); x.closePath(); x.fill(); }
    else if (hs === 1) { x.moveTo(cx - fw * 1.15, fy - fh * .6); x.bezierCurveTo(cx - fw * 1.35, fy + fh * .2, cx - fw * 1.3, fy + fh * .6, cx - fw * 1.12, fy + fh * .78); x.quadraticCurveTo(cx - fw * .9, fy + fh * .86, cx - fw * .7, fy + fh * .7); x.lineTo(cx + fw * .7, fy + fh * .7); x.quadraticCurveTo(cx + fw * .9, fy + fh * .86, cx + fw * 1.12, fy + fh * .78); x.bezierCurveTo(cx + fw * 1.3, fy + fh * .6, cx + fw * 1.35, fy + fh * .2, cx + fw * 1.15, fy - fh * .6); x.closePath(); x.fill(); }
    else if (hs === 3) { x.save(); x.translate(cx + fw * .92, fy - fh * .5); x.rotate(-.25); x.beginPath(); x.moveTo(-fw * .15, 0); x.bezierCurveTo(fw * .45, fh * .3, fw * .35, fh * 1.1, fw * .05, fh * 1.45); x.bezierCurveTo(-fw * .1, fh * 1.0, -fw * .35, fh * .45, -fw * .15, 0); x.fill();
      x.lineWidth = Math.max(1, fw * .012); x.strokeStyle = rgba(mixc(hair, '#ffffff', .6), .25); for (let i = 0; i < 4; i++) { x.beginPath(); x.moveTo(-fw * .05 + i * fw * .06, fh * .1); x.quadraticCurveTo(fw * .2, fh * .7, fw * .02 + i * fw * .03, fh * 1.35); x.stroke(); } x.restore(); }
    else if (hs === 4) [-1, 1].forEach(sg => { const bx = cx + sg * fw * .78, by = fy - fh * .98; ell(x, bx, by, fw * .36, fw * .36, hf); x.lineWidth = Math.max(1, fw * .014); x.strokeStyle = rgba(mixc(hair, '#000000', .5), .35);
      for (let i = 1; i < 4; i++) { x.beginPath(); x.arc(bx, by, fw * .09 * i, i, i + 4); x.stroke(); } });
    // Cou long, épaules nues, clavicules, robe bustier pailletée, collier doré
    const tt = o.tt || 0, dress = o.shirt, sy = fy + fh * 1.42, bot = fy + fh * 3.4;
    const ng = x.createLinearGradient(cx - fw * .3, 0, cx + fw * .3, 0); ng.addColorStop(0, skD); ng.addColorStop(.45, skin); ng.addColorStop(1, skD);
    x.beginPath(); x.moveTo(cx - fw * .27, fy + fh * .6); x.quadraticCurveTo(cx - fw * .25, sy - fh * .15, cx - fw * .42, sy); x.lineTo(cx + fw * .42, sy); x.quadraticCurveTo(cx + fw * .25, sy - fh * .15, cx + fw * .27, fy + fh * .6); x.closePath(); x.fillStyle = ng; x.fill();
    x.save(); x.clip(); ell(x, cx, fy + fh * .95, fw * .45, fh * .22, radial(x, cx, fy + fh * .95, fw * .45, [[0, 'rgba(60,20,10,.34)'], [1, 'rgba(60,20,10,0)']])); x.restore();
    x.beginPath(); x.moveTo(cx - fw * .4, sy - fh * .04); x.bezierCurveTo(cx - fw * 1.0, sy, cx - fw * 1.55, sy + fh * .02, cx - fw * 1.8, sy + fh * .3); x.bezierCurveTo(cx - fw * 2.0, sy + fh * .6, cx - fw * 2.05, sy + fh * 1.2, cx - fw * 2.1, bot); x.lineTo(cx + fw * 2.1, bot);
    x.bezierCurveTo(cx + fw * 2.05, sy + fh * 1.2, cx + fw * 2.0, sy + fh * .6, cx + fw * 1.8, sy + fh * .3); x.bezierCurveTo(cx + fw * 1.55, sy + fh * .02, cx + fw * 1.0, sy, cx + fw * .4, sy - fh * .04); x.closePath();
    x.fillStyle = radial(x, cx - fw * .3, sy + fh * .2, fw * 2.2, [[0, skL], [.5, skin], [1, skD]]); x.fill();
    x.lineCap = 'round'; x.lineWidth = Math.max(1, fw * .018); x.strokeStyle = rgba(skD, .45);
    [-1, 1].forEach(sg => { x.beginPath(); x.moveTo(cx + sg * fw * .12, sy + fh * .1); x.quadraticCurveTo(cx + sg * fw * .6, sy + fh * .02, cx + sg * fw * 1.15, sy + fh * .12); x.stroke(); ell(x, cx + sg * fw * 1.55, sy + fh * .2, fw * .25, fh * .12, radial(x, cx + sg * fw * 1.55, sy + fh * .2, fw * .25, [[0, 'rgba(255,255,255,.22)'], [1, 'rgba(255,255,255,0)']])); });
    // Robe : décolleté en cœur, dégradé satiné, sequins qui scintillent
    const dtop = sy + fh * .55;
    const dressPath = () => { x.beginPath(); x.moveTo(cx - fw * 1.95, dtop - fh * .02); x.quadraticCurveTo(cx - fw * 1.1, dtop - fh * .22, cx - fw * .55, dtop + fh * .02); x.quadraticCurveTo(cx - fw * .18, dtop - fh * .05, cx, dtop + fh * .25);
      x.quadraticCurveTo(cx + fw * .18, dtop - fh * .05, cx + fw * .55, dtop + fh * .02); x.quadraticCurveTo(cx + fw * 1.1, dtop - fh * .22, cx + fw * 1.95, dtop - fh * .02); x.lineTo(cx + fw * 2.25, bot); x.lineTo(cx - fw * 2.25, bot); x.closePath(); };
    dressPath(); const dg = x.createLinearGradient(cx - fw * 2, 0, cx + fw * 2, 0); dg.addColorStop(0, mixc(dress, '#000000', .45)); dg.addColorStop(.35, mixc(dress, '#ffffff', .12)); dg.addColorStop(.55, dress); dg.addColorStop(1, mixc(dress, '#000000', .5)); x.fillStyle = dg; x.fill();
    x.save(); dressPath(); x.clip(); const span = Math.max(.6, (bot - dtop) / fh);
    SEQ.forEach(([u2, v, sz, ph], i) => { const px = cx + u2 * fw * 2.1, py = dtop - fh * .1 + v * fh * span; const tw = (Math.sin(tt * 3 + ph) + 1) / 2;
      ell(x, px, py, fw * .02 * sz, fw * .02 * sz, rgba(mixc(dress, '#ffffff', .35 + tw * .55), .35 + tw * .6)); if (i % 17 === 0 && tw > .75) star4(x, px, py, fw * .07 * tw, 'rgba(255,255,255,.95)'); });
    x.restore(); dressPath(); x.lineWidth = Math.max(1, fw * .012); x.strokeStyle = rgba(mixc(dress, '#ffffff', .5), .6); x.stroke();
    // Collier doré et pendentif
    x.beginPath(); x.moveTo(cx - fw * .36, sy - fh * .08); x.quadraticCurveTo(cx, sy + fh * .42, cx + fw * .36, sy - fh * .08); x.lineWidth = Math.max(1.2, fw * .016); x.strokeStyle = '#e8c050'; x.stroke();
    for (let i = 1; i < 10; i++) { const t2 = i / 10, px = (1 - t2) * (1 - t2) * (cx - fw * .36) + 2 * t2 * (1 - t2) * cx + t2 * t2 * (cx + fw * .36), py = (1 - t2) * (1 - t2) * (sy - fh * .08) + 2 * t2 * (1 - t2) * (sy + fh * .42) + t2 * t2 * (sy - fh * .08); ell(x, px, py, fw * .016, fw * .016, '#fff0b0'); }
    const pdy = sy + fh * .2 + fw * .06; ell(x, cx, pdy, fw * .055, fw * .07, radial(x, cx - fw * .02, pdy - fw * .03, fw * .08, [[0, '#ffffff'], [.4, '#ff6ab0'], [1, '#9a1a5a']])); x.lineWidth = Math.max(1, fw * .012); x.strokeStyle = '#e8c050'; x.stroke();
    { const tw = (Math.sin(tt * 2.6) + 1) / 2; x.globalAlpha = tw; star4(x, cx + fw * .03, pdy - fw * .04, fw * .09, '#ffffff'); x.globalAlpha = 1; }
    if (hs === 2) { x.fillStyle = hf; [-1, 1].forEach(sg => { x.beginPath(); x.moveTo(cx + sg * fw * .95, fy); x.bezierCurveTo(cx + sg * fw * 1.2, fy + fh * .9, cx + sg * fw * 1.05, fy + fh * 1.4, cx + sg * fw * 1.3, fy + fh * 1.9); x.bezierCurveTo(cx + sg * fw * 1.45, fy + fh * 2.2, cx + sg * fw * 1.2, fy + fh * 2.4, cx + sg * fw * 1.35, fy + fh * 2.55);
      x.lineTo(cx + sg * fw * .95, fy + fh * 2.35); x.bezierCurveTo(cx + sg * fw * .85, fy + fh * 1.9, cx + sg * fw * .9, fy + fh * 1.3, cx + sg * fw * .78, fy + fh * .7); x.lineTo(cx + sg * fw * .7, fy); x.closePath(); x.fill();
      x.save(); x.clip(); x.lineWidth = Math.max(1, fw * .014); for (let i = 0; i < 4; i++) { x.strokeStyle = i % 2 ? rgba(mixc(hair, '#ffffff', .6), .3) : rgba(mixc(hair, '#000000', .5), .3); x.beginPath(); x.moveTo(cx + sg * fw * (.78 + i * .1), fy + fh * .2); x.bezierCurveTo(cx + sg * fw * (1.05 + i * .05), fy + fh * 1.0, cx + sg * fw * (.95 + i * .08), fy + fh * 1.6, cx + sg * fw * (1.15 + i * .06), fy + fh * 2.4); x.stroke(); } x.restore(); }); }
    // Oreilles
    [-1, 1].forEach(sg => { ell(x, cx + sg * fw * .97, fy + fh * .02, fw * .15, fh * .19, skin); x.beginPath(); x.ellipse(cx + sg * fw * .99, fy + fh * .02, fw * .07, fh * .11, 0, sg > 0 ? -1.2 : 1.9, sg > 0 ? 1.2 : 4.3); x.lineWidth = Math.max(1, fw * .02); x.strokeStyle = rgba(skD, .7); x.stroke(); });
    if (o.ear) o.ear();
    // Visage
    facePath(x, cx, fy, fw, fh); x.fillStyle = radial(x, cx - fw * .18, fy - fh * .15, fw * 1.25, [[0, skL], [.55, skin], [1, skD]]); x.fill();
    x.save(); facePath(x, cx, fy, fw, fh); x.clip();
    x.save(); x.translate(cx, fy - fh * .5); x.scale(1, .45); ell(x, 0, 0, fw * .6, fw * .6, radial(x, 0, 0, fw * .6, [[0, 'rgba(255,255,255,.16)'], [1, 'rgba(255,255,255,0)']])); x.restore();
    [-1, 1].forEach(sg => { x.save(); x.translate(cx + sg * fw * .9, fy + fh * .3); x.scale(1, 1.6); ell(x, 0, 0, fw * .32, fw * .32, radial(x, 0, 0, fw * .32, [[0, rgba(skD, .3)], [1, rgba(skD, 0)]])); x.restore(); });
    [-1, 1].forEach(sg => { ell(x, cx + sg * fw * .58, fy + fh * .1, fw * .3, fh * .1, radial(x, cx + sg * fw * .58, fy + fh * .1, fw * .3, [[0, 'rgba(255,255,255,.22)'], [1, 'rgba(255,255,255,0)']])); x.save(); x.translate(cx + sg * fw * .72, fy + fh * .45); x.rotate(sg * -.6); x.scale(1, .4); ell(x, 0, 0, fw * .35, fw * .35, radial(x, 0, 0, fw * .35, [[0, rgba(skD, .28)], [1, rgba(skD, 0)]])); x.restore(); });
    if (o.bl) [-1, 1].forEach(sg => ell(x, cx + sg * fw * .55, fy + fh * .3, fw * .3, fh * .2, radial(x, cx + sg * fw * .55, fy + fh * .3, fw * .3, [[0, rgba(o.bl, .5)], [1, rgba(o.bl, 0)]])));
    else [-1, 1].forEach(sg => ell(x, cx + sg * fw * .55, fy + fh * .3, fw * .26, fh * .16, radial(x, cx + sg * fw * .55, fy + fh * .3, fw * .26, [[0, 'rgba(255,120,130,.16)'], [1, 'rgba(255,120,130,0)']])));
    x.restore();
    // Nez
    x.lineCap = 'round'; x.lineWidth = Math.max(1.2, fw * .018); x.strokeStyle = rgba(skD, .45);
    x.beginPath(); x.moveTo(cx + fw * .07, fy - fh * .02); x.quadraticCurveTo(cx + fw * .12, fy + fh * .15, cx + fw * .1, fy + fh * .24); x.stroke();
    x.beginPath(); x.moveTo(cx - fw * .13, fy + fh * .27); x.quadraticCurveTo(cx, fy + fh * .37, cx + fw * .13, fy + fh * .27); x.strokeStyle = rgba(skD, .55); x.stroke();
    [-1, 1].forEach(sg => ell(x, cx + sg * fw * .07, fy + fh * .3, fw * .03, fh * .014, rgba('#3a1a10', .22), sg * .4));
    ell(x, cx - fw * .02, fy + fh * .12, fw * .03, fh * .09, rgba('#ffffff', .22));
    // Yeux de poupée : amande relevée, grand iris, eye-liner, longs cils
    const ey = fy - fh * .02, a = fw * .235, b = fh * .092, eye = o.eye || '#5a3420', shadow = o.es || mixc(skin, '#9a5a7a', .45);
    [-1, 1].forEach(sg => { const ex = cx + sg * fw * .4;
      x.save(); x.translate(ex + sg * a * .1, ey - b * 1.15); x.scale(1, .6); ell(x, 0, 0, a * 1.3, a * 1.3, radial(x, 0, 0, a * 1.3, [[0, rgba(shadow, o.es ? .85 : .45)], [.6, rgba(shadow, o.es ? .45 : .2)], [1, rgba(shadow, 0)]])); x.restore();
      if (o.es) { x.globalAlpha = .7; for (let i = 0; i < 5; i++) { const q = i / 4; ell(x, ex - sg * a * .6 + sg * a * 1.4 * q, ey - b * 1.2 - Math.sin(q * Math.PI) * b * .5, fw * .008, fw * .008, '#fff6d0'); } x.globalAlpha = 1; }
      x.beginPath(); x.moveTo(ex - sg * a * .95, ey - b * .1); x.quadraticCurveTo(ex - sg * a * .05, ey - b * 2.2, ex + sg * a * 1.05, ey - b * .9); x.lineWidth = Math.max(1, fw * .012); x.strokeStyle = rgba(skD, .55); x.stroke();
      const up = t2 => [ex - sg * a + sg * 2 * a * t2, (1 - t2) * (1 - t2) * (ey + b * .15) + 2 * t2 * (1 - t2) * (ey - b * 1.75) + t2 * t2 * (ey - b * .7)];
      const lid = () => { x.beginPath(); x.moveTo(ex - sg * a, ey + b * .15); x.quadraticCurveTo(ex - sg * a * .1, ey - b * 1.75, ex + sg * a, ey - b * .7); x.quadraticCurveTo(ex + sg * a * .15, ey + b * 1.35, ex - sg * a, ey + b * .15); x.closePath(); };
      if (o.blink) { lid(); x.fillStyle = skin; x.fill(); x.beginPath(); x.moveTo(ex - sg * a, ey + b * .15); x.quadraticCurveTo(ex, ey + b * .6, ex + sg * a, ey - b * .6); x.lineWidth = Math.max(2, fw * .035); x.strokeStyle = '#140808'; x.stroke();
        x.lineWidth = Math.max(1, fw * .014); for (let i = 0; i < 5; i++) { const t2 = .3 + i * .16, px = ex - sg * a + sg * 2 * a * t2, py = ey + b * (.15 + .45 * Math.sin(t2 * Math.PI)) - b * .75 * t2 * t2; x.beginPath(); x.moveTo(px, py); x.lineTo(px + sg * fw * .02, py + fh * .03); x.stroke(); } return; }
      x.save(); lid(); x.fillStyle = radial(x, ex, ey, a * 1.1, [[0, '#ffffff'], [1, '#e8dcd8']]); x.fill(); x.clip();
      const ir = fw * .118, ix = ex + sg * a * .02, iy = ey - b * .3;
      ell(x, ix, iy, ir, ir, radial(x, ix, iy, ir, [[0, '#0a0404'], [.34, '#0a0404'], [.38, mixc(eye, '#ffffff', .45)], [.7, eye], [.9, mixc(eye, '#000000', .35)], [1, mixc(eye, '#000000', .7)]]));
      x.lineWidth = Math.max(1, fw * .01); x.strokeStyle = rgba(mixc(eye, '#ffffff', .6), .5); for (let i = 0; i < 10; i++) { const an = i / 10 * TAU; x.beginPath(); x.moveTo(ix + Math.cos(an) * ir * .4, iy + Math.sin(an) * ir * .4); x.lineTo(ix + Math.cos(an) * ir * .8, iy + Math.sin(an) * ir * .8); x.stroke(); }
      ell(x, ix + ir * .32, iy - ir * .35, ir * .26, ir * .2, '#ffffff'); ell(x, ix - ir * .35, iy + ir * .3, ir * .12, ir * .12, 'rgba(255,255,255,.8)');
      const sh = x.createLinearGradient(0, ey - b * 1.8, 0, ey); sh.addColorStop(0, 'rgba(40,10,10,.45)'); sh.addColorStop(1, 'rgba(40,10,10,0)'); x.fillStyle = sh; x.fillRect(ex - a * 1.1, ey - b * 2.2, a * 2.2, b * 2.2); x.restore();
      // Eye-liner avec petite aile
      x.beginPath(); const p0 = up(0), pe = up(1); x.moveTo(p0[0], p0[1]); x.quadraticCurveTo(ex - sg * a * .1, ey - b * 1.75, pe[0], pe[1]); x.lineTo(pe[0] + sg * a * .32, pe[1] - b * .75); x.lineTo(pe[0] - sg * a * .05, pe[1] + b * .25);
      x.quadraticCurveTo(ex - sg * a * .1, ey - b * 1.45, p0[0], p0[1] + b * .1); x.closePath(); x.fillStyle = '#0e0606'; x.fill();
      // Cils supérieurs longs et recourbés
      x.lineWidth = Math.max(1, fw * .016); x.strokeStyle = '#0e0606'; x.lineCap = 'round';
      for (let i = 0; i < 6; i++) { const t2 = .38 + i * .12, [px, py] = up(t2), L2 = fh * (.06 + i * .012); x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + sg * fw * (.02 + i * .012), py - L2 * .9, px + sg * fw * (.06 + i * .02), py - L2 * .75); x.stroke(); }
      // Cils inférieurs et lumière au coin intérieur
      x.lineWidth = Math.max(.8, fw * .009); for (let i = 0; i < 4; i++) { const t2 = .55 + i * .12, px = ex - sg * a + sg * 2 * a * t2, py = (1 - t2) * (1 - t2) * (ey + b * .15) + 2 * t2 * (1 - t2) * (ey + b * 1.35) + t2 * t2 * (ey - b * .7); x.beginPath(); x.moveTo(px, py); x.lineTo(px + sg * fw * .015, py + fh * .025); x.stroke(); }
      x.beginPath(); x.moveTo(ex - sg * a * .8, ey + b * .4); x.quadraticCurveTo(ex + sg * a * .1, ey + b * 1.35, ex + sg * a * .95, ey - b * .55); x.lineWidth = Math.max(1, fw * .012); x.strokeStyle = 'rgba(60,20,20,.4)'; x.stroke();
      ell(x, ex - sg * a * .95, ey + b * .2, fw * .018, fw * .014, 'rgba(255,255,255,.8)');
    });
    // Sourcils arqués
    const brow = o.brow || mixc(hair, '#1a0c08', .55);
    [-1, 1].forEach(sg => { const inn = cx + sg * fw * .12, out = cx + sg * fw * .68, by = ey - fh * .25, pk = cx + sg * fw * .5;
      x.beginPath(); x.moveTo(inn, by + fh * .05); x.quadraticCurveTo(cx + sg * fw * .3, by - fh * .04, pk, by - fh * .06); x.quadraticCurveTo(cx + sg * fw * .62, by - fh * .05, out, by + fh * .04);
      x.quadraticCurveTo(cx + sg * fw * .6, by - fh * .015, pk, by - fh * .025); x.quadraticCurveTo(cx + sg * fw * .3, by + fh * .0, inn, by + fh * .085); x.closePath(); x.fillStyle = brow; x.fill(); });
    // Lèvres pulpeuses et brillantes
    const lc = o.lp || mixc(skin, '#d04a6a', .62), my = fy + fh * .57, w = fw * .26, s = Math.max(-1, Math.min(1, o.mood || 0)), cy0 = my - s * fh * .05, mid = my + fh * .01 + s * fh * .02;
    x.beginPath(); x.moveTo(cx - w, cy0); x.quadraticCurveTo(cx - w * .55, my - fh * .09, cx - w * .14, my - fh * .08); x.quadraticCurveTo(cx, my - fh * .045, cx + w * .14, my - fh * .08); x.quadraticCurveTo(cx + w * .55, my - fh * .09, cx + w, cy0); x.quadraticCurveTo(cx, mid, cx - w, cy0);
    const ug = x.createLinearGradient(0, my - fh * .09, 0, mid); ug.addColorStop(0, mixc(lc, '#000000', .05)); ug.addColorStop(1, mixc(lc, '#000000', .3)); x.fillStyle = ug; x.fill();
    const lg = x.createLinearGradient(0, mid, 0, my + fh * .17); lg.addColorStop(0, mixc(lc, '#000000', .18)); lg.addColorStop(.45, lc); lg.addColorStop(1, mixc(lc, '#000000', .3));
    x.beginPath(); x.moveTo(cx - w, cy0); x.quadraticCurveTo(cx, mid, cx + w, cy0); x.quadraticCurveTo(cx + w * .6, my + fh * .15 + s * fh * .03, cx, my + fh * .16 + s * fh * .03); x.quadraticCurveTo(cx - w * .6, my + fh * .15 + s * fh * .03, cx - w, cy0); x.fillStyle = lg; x.fill();
    x.beginPath(); x.moveTo(cx - w, cy0); x.quadraticCurveTo(cx, mid, cx + w, cy0); x.lineWidth = Math.max(1, fw * .014); x.strokeStyle = rgba(mixc(lc, '#000000', .65), .75); x.stroke();
    ell(x, cx - w * .15, my + fh * .085 + s * fh * .02, w * .32, fh * .022, 'rgba(255,255,255,.55)', -.05); ell(x, cx + w * .35, my + fh * .09 + s * fh * .02, w * .08, fh * .012, 'rgba(255,255,255,.45)');
    ell(x, cx - w * .3, my - fh * .055, w * .14, fh * .01, 'rgba(255,255,255,.3)');
    // Cheveux de devant
    x.fillStyle = hf; x.beginPath();
    if (hs === 1 || hs === 2) { x.moveTo(cx - fw * 1.12, fy + fh * .45); x.bezierCurveTo(cx - fw * 1.25, fy - fh * .8, cx - fw * .65, fy - fh * 1.22, cx, fy - fh * 1.2); x.bezierCurveTo(cx + fw * .65, fy - fh * 1.22, cx + fw * 1.25, fy - fh * .8, cx + fw * 1.12, fy + fh * .45);
      x.quadraticCurveTo(cx + fw * .95, fy - fh * .1, cx + fw * .82, fy - fh * .45); x.quadraticCurveTo(cx + fw * .4, fy - fh * .62, cx + fw * .06, fy - fh * .82); x.quadraticCurveTo(cx - fw * .45, fy - fh * .55, cx - fw * .82, fy - fh * .45); x.quadraticCurveTo(cx - fw * .95, fy - fh * .1, cx - fw * 1.12, fy + fh * .45); }
    else if (hs === 0) { x.moveTo(cx - fw * 1.04, fy - fh * .05); x.bezierCurveTo(cx - fw * 1.15, fy - fh * 1.48, cx + fw * 1.15, fy - fh * 1.48, cx + fw * 1.04, fy - fh * .05);
      x.quadraticCurveTo(cx + fw * .92, fy - fh * .45, cx + fw * .62, fy - fh * .55); x.quadraticCurveTo(cx + fw * .35, fy - fh * .5, cx + fw * .2, fy - fh * .62); x.quadraticCurveTo(cx - fw * .15, fy - fh * .48, cx - fw * .38, fy - fh * .62); x.quadraticCurveTo(cx - fw * .7, fy - fh * .48, cx - fw * .9, fy - fh * .5); x.quadraticCurveTo(cx - fw * 1.0, fy - fh * .3, cx - fw * 1.04, fy - fh * .05); }
    else { x.moveTo(cx - fw * 1.02, fy - fh * .15); x.bezierCurveTo(cx - fw * 1.12, fy - fh * 1.46, cx + fw * 1.12, fy - fh * 1.46, cx + fw * 1.02, fy - fh * .15); x.quadraticCurveTo(cx + fw * .95, fy - fh * .62, cx + fw * .45, fy - fh * .72); x.quadraticCurveTo(cx + fw * .12, fy - fh * .76, cx, fy - fh * .68); x.quadraticCurveTo(cx - fw * .12, fy - fh * .76, cx - fw * .45, fy - fh * .72); x.quadraticCurveTo(cx - fw * .95, fy - fh * .62, cx - fw * 1.02, fy - fh * .15); }
    x.closePath(); x.fill(); x.save(); x.clip(); strands(x, cx, fy, fw, fh, hair); x.save(); x.translate(cx - fw * .3, fy - fh * .86); x.rotate(-.25); x.scale(1, .22); ell(x, 0, 0, fw * .55, fw * .55, radial(x, 0, 0, fw * .55, [[0, rgba(mixc(hair, '#ffffff', .7), .4)], [1, rgba(hair, 0)]])); x.restore(); x.restore();
    if (hs === 3) { rr(x, cx + fw * .92, fy - fh * .6, fw * .2, fh * .14, fw * .05); x.fillStyle = '#ff5aa0'; x.fill(); }
  };

  // ================= Percer les boutons =================
  const SKIN = ['#ffe0c8', '#f6cfa8', '#e0ac82', '#b87a52'];
  add({ id: 'nanmun', grp: 'care', c: ['#ffd6d0', '#e8607a'], levels: true, best: 'high', name: T('Percer les boutons', 'Pimple popper', 'Nặn mụn'), sub: T('peau toute douce', 'smooth skin', 'da mịn màng'),
    help: T('Des boutons apparaissent sur le visage. Les rouges ne sont pas mûrs : n’y touche pas (−5). Quand une tête blanche apparaît, appuie longtemps dessus : la jauge se remplit. Lâche dans la zone verte pour le percer proprement (+10, et plus en série). Trop tôt, il ne se passe rien ; trop tard, ça laisse une marque (−5). Tu as 60 secondes. Dans la vraie vie, ne perce pas tes boutons : lave ton visage en douceur et demande conseil à un médecin.',
      'Pimples pop up on the face. Red ones are not ready: leave them alone (−5). When a white head appears, press and hold it: the gauge fills up. Let go in the green zone to pop it cleanly (+10, more in a streak). Too early and nothing happens; too late and it leaves a mark (−5). You have 60 seconds. In real life, don’t squeeze your pimples: wash your face gently and ask a doctor for advice.',
      'Mụn mọc trên mặt. Nốt mụn đỏ là chưa chín: đừng đụng vào (−5). Khi mụn có đầu trắng, hãy nhấn giữ: thanh lực sẽ đầy dần. Thả tay đúng vùng xanh để nặn sạch (+10, liên tiếp được thưởng thêm). Thả sớm quá thì không ra; giữ lâu quá sẽ để lại vết thâm (−5). Bạn có 60 giây. Ngoài đời thật, đừng tự nặn mụn nhé: rửa mặt nhẹ nhàng và hỏi ý kiến bác sĩ.'),
    icon: '<ellipse cx="50" cy="54" rx="34" ry="40" fill="#ffe0c8"/><path d="M16 44q2-32 34-32t34 32q-14-14-34-14t-34 14z" fill="#3a2418"/><circle cx="38" cy="50" r="4" fill="#2a2030"/><circle cx="62" cy="50" r="4" fill="#2a2030"/><path d="M40 72q10 7 20 0" stroke="#c0505a" stroke-width="3.5" fill="none" stroke-linecap="round"/><circle cx="30" cy="62" r="5" fill="#f07a7a"/><circle cx="30" cy="62" r="2.2" fill="#fffbe8"/><circle cx="68" cy="36" r="4" fill="#f07a7a"/><circle cx="68" cy="36" r="1.8" fill="#fffbe8"/><circle cx="60" cy="64" r="3.5" fill="#e85a5a"/>',
    init(k) {
      const lv = k.level(), { cv, x, W, H, pt } = canvas(k, 1.1, 480);
      const PS = window.Persos, iz = H / 640, iy = -30 * iz, ix = W / 2 - 364 * iz; PS.image('peau-poupee'); // repères mesurés sur l'image du visage (704 × 768)
      const cx = W / 2, cy = 312 * iz, rx = 158 * iz, ry = 186 * iz, skin = SKIN[rnd(4)], hs = [0, 3][rnd(2)], hair = ['#2a1a14', '#3a2418', '#5a3420'][rnd(3)], shirt = ['#d81e4a', '#c8962a', '#e83aa0', '#2a3a8a', '#8a3ad0'][rnd(5)];
      const EYE = [[cx - rx * .54, cy - ry * .06], [cx + rx * .54, cy - ry * .06]], MOUTH = [cx, cy + ry * .62];
      // Décor : loge violette tamisée, bokeh doux (les boutons restent bien lisibles sur la peau)
      const bgc = document.createElement('canvas'), dpr2 = Math.min(2, window.devicePixelRatio || 1); bgc.width = W * dpr2; bgc.height = H * dpr2; { const b = bgc.getContext('2d'); b.setTransform(dpr2, 0, 0, dpr2, 0, 0);
        const g = b.createRadialGradient(W / 2, H * .35, W * .05, W / 2, H * .45, W * .9); g.addColorStop(0, '#b070d8'); g.addColorStop(.5, '#6a2a9a'); g.addColorStop(1, '#260840'); b.fillStyle = g; b.fillRect(0, 0, W, H);
        b.fillStyle = 'rgba(255,220,255,.08)'; for (let i = 0; i < W; i += W / 10) b.fillRect(i, 0, W / 30, H);
        bokeh(b, W, H, 34, 1);
        [[.08, .12], [.92, .12], [.08, .5], [.92, .5]].forEach(([u2, v]) => { const q = b.createRadialGradient(W * u2, H * v, 0, W * u2, H * v, W * .12); q.addColorStop(0, 'rgba(255,245,215,.9)'); q.addColorStop(.25, 'rgba(255,230,180,.45)'); q.addColorStop(1, 'rgba(255,230,180,0)'); b.fillStyle = q; b.fillRect(0, 0, W, H); }); }
      const sparkle = glitter(W, H, 22);
      const ZONE = [.3, .22, .16][lv], RATE = [.8, 1.05, 1.3][lv], SPAWN = [2, 1.45, 1.05][lv], MAXP = [4, 6, 8][lv], DUR = 60;
      const pimples = [], marks = [], parts = [];
      let t = 0, score = 0, combo = 0, popped = 0, press = null, started = false, over = false, spawnT = 0, blink = 3, msg = '', msgT = 0;
      const say = s => { msg = s; msgT = 1.3; };
      const spot = () => { for (let i = 0; i < 60; i++) { const a = rnd(628) / 100, d = Math.sqrt(rnd(1000) / 1000) * .86, px = cx + Math.cos(a) * rx * d, py = cy + Math.sin(a) * ry * d;
        if (py < cy - ry * .84) continue; if (EYE.some(([ex, ey]) => Math.hypot(px - ex, (py - ey) * 1.3) < rx * .42)) continue; if (Math.hypot(px - MOUTH[0], (py - MOUTH[1]) * 1.6) < rx * .42) continue;
        if (pimples.some(p => Math.hypot(p.x - px, p.y - py) < rx * .2)) continue; return [px, py]; } return null; };
      const spawn = ready => { const s = spot(); if (!s) return; const z0 = .32 + rnd(Math.round((.84 - ZONE - .32) * 100)) / 100;
        pimples.push({ x: s[0], y: s[1], r: rx * (.058 + rnd(25) / 1000), st: ready ? 'ready' : 'red', ripe: ready ? 0 : 2.2 + rnd(25) / 10, age: 0, z0, p: 0, grow: 0 }); };
      for (let i = 0; i < 2; i++) spawn(true); spawn(false);
      const pop = p => { pimples.splice(pimples.indexOf(p), 1); popped++; combo++; const pts = 10 + Math.min(combo - 1, 5) * 2; score += pts; say(L('pop') + ' +' + pts);
        marks.push({ x: p.x, y: p.y, r: p.r * 1.3, t: 1.6, col: '#ff9aa8' }); for (let i = 0; i < 12; i++) { const a = rnd(628) / 100, v = 30 + rnd(70); parts.push({ x: p.x, y: p.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 20, t: .5 }); }
        beep(700 + combo * 40, .05, 'square', .04); k.later(() => beep(1100, .08, 'triangle', .04), 50); };
      const scar = p => { pimples.splice(pimples.indexOf(p), 1); score -= 5; combo = 0; marks.push({ x: p.x, y: p.y, r: p.r * 1.2, t: 99, col: '#c84050' }); say(L('hard')); beep(140, .2, 'sawtooth', .04); };
      k.on(cv, 'pointerdown', e => { e.preventDefault(); if (over || k.busy()) return; const [px, py] = pt(e);
        let hit = null, bd = 1e9; pimples.forEach(p => { const d = Math.hypot(p.x - px, p.y - py); if (d < Math.max(p.r * 2.4, 22) && d < bd) { bd = d; hit = p; } });
        if (!hit) return;
        if (hit.st === 'red') { score -= 5; combo = 0; hit.ripe = Math.max(hit.ripe, hit.age + 2); hit.grow = .3; say(L('notRipe')); beep(160, .15, 'sawtooth', .04); return; }
        started = true; press = hit; hit.p = 0; try { cv.setPointerCapture(e.pointerId); } catch (er) { /* rien */ } });
      const release = () => { if (!press) return; const p = press; press = null; if (!pimples.includes(p)) return;
        if (p.p < p.z0) { p.p = 0; say(L('soft')); beep(300, .05, 'sine', .03); } else if (p.p <= p.z0 + ZONE) pop(p); else scar(p); };
      k.on(cv, 'pointerup', release); k.on(cv, 'pointercancel', release);
      const face = (happy, tt, dt) => { x.drawImage(bgc, 0, 0, W, H); drawGlitter(x, sparkle, tt, dt, H, W); const im = PS.image('peau-poupee'); if (im) { x.imageSmoothingQuality = 'high'; x.drawImage(im, ix, iy, 704 * iz, 768 * iz); return; } portrait(x, { cx, fy: cy, fw: rx, fh: ry, skin, hair, hs, mood: happy, blink: blink < .12, shirt, tt, eye: '#4a3020' }); };
      loop(k, (dt, tt) => {
        if (started && !over) { t += dt; spawnT -= dt; if (spawnT <= 0 && pimples.length < MAXP) { spawn(rnd(3) === 0); spawnT = SPAWN * (.7 + rnd(60) / 100); }
          if (t >= DUR) { over = true; press = null; k.high(Math.max(0, score)); const s = Math.max(0, score); k.later(() => k.end(s > 0, L('pimpleEnd', { n: popped, s })), 500); } }
        pimples.forEach(p => { p.age += dt; if (p.grow > 0) p.grow -= dt; if (p.st === 'red' && p.age >= p.ripe) p.st = 'ready'; });
        if (press && pimples.includes(press)) { press.p += RATE * dt; if (press.p > 1) { const p = press; press = null; scar(p); } }
        blink -= dt; if (blink < 0) blink = 2.5 + rnd(30) / 10;
        if (msgT > 0) msgT -= dt;
        face(Math.max(-.6, 1 - pimples.length * .35), tt, dt);
        marks.forEach(m => { m.t -= dt; const al = Math.max(0, Math.min(1, m.t)); ell(x, m.x, m.y, m.r * 1.3, m.r * 1.1, radial(x, m.x, m.y, m.r * 1.3, [[0, rgba(m.col, .6 * al)], [.6, rgba(m.col, .3 * al)], [1, rgba(m.col, 0)]])); });
        for (let i = marks.length - 1; i >= 0; i--) if (marks[i].t <= 0) marks.splice(i, 1);
        pimples.forEach(p => { const sw = 1 + (p.grow > 0 ? .25 : 0) + (press === p ? p.p * .25 : 0), r = p.r * sw;
          // Rougeur autour, bosse en relief (lumière en haut à gauche), tête blanche quand il est mûr
          ell(x, p.x, p.y, r * 2.1, r * 1.9, radial(x, p.x, p.y, r * 2.1, [[0, 'rgba(220,60,70,.55)'], [.5, 'rgba(230,90,90,.25)'], [1, 'rgba(230,90,90,0)']]));
          ell(x, p.x + r * .12, p.y + r * .18, r * 1.02, r * .92, 'rgba(110,30,30,.22)');
          ell(x, p.x, p.y, r, r * .92, radial(x, p.x - r * .35, p.y - r * .4, r * 1.3, [[0, p.st === 'red' ? '#ffb0a8' : '#ffc0b0'], [.45, p.st === 'red' ? '#e0505a' : '#e86868'], [1, '#b8343e']]));
          if (p.st === 'ready') { const hd = Math.min(1, (p.age - p.ripe) * 2 + .4); ell(x, p.x, p.y - r * .05, r * .5 * hd, r * .46 * hd, radial(x, p.x - r * .12, p.y - r * .2, r * .55 * hd + .1, [[0, '#ffffff'], [.5, '#fff6d0'], [1, '#f0d890']])); }
          ell(x, p.x - r * .38, p.y - r * .42, r * .16, r * .11, 'rgba(255,255,255,.75)');
          if (press === p) { const R = Math.max(r * 2.6, 20); x.lineWidth = 7; x.lineCap = 'butt';
            x.beginPath(); x.arc(p.x, p.y, R, 0, TAU); x.strokeStyle = '#0003'; x.stroke();
            x.beginPath(); x.arc(p.x, p.y, R, -Math.PI / 2 + p.z0 * TAU, -Math.PI / 2 + (p.z0 + ZONE) * TAU); x.strokeStyle = '#3ad06a'; x.stroke();
            x.beginPath(); x.arc(p.x, p.y, R - 6, -Math.PI / 2, -Math.PI / 2 + p.p * TAU); x.lineWidth = 4; x.strokeStyle = p.p > p.z0 + ZONE ? '#e8403a' : '#fff'; x.stroke(); } });
        for (let i = parts.length - 1; i >= 0; i--) { const q = parts[i]; q.t -= dt; if (q.t <= 0) { parts.splice(i, 1); continue; } q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 160 * dt; x.globalAlpha = q.t * 2; ell(x, q.x, q.y, 2.6, 2.6, '#fff8d8'); x.globalAlpha = 1; }
        if (!started) { x.fillStyle = '#0007'; rr(x, W * .06, 10, W * .88, 32, 16); x.fill(); txt(x, L('tapGo'), W / 2, 26, Math.min(15, W * .034)); }
        if (msgT > 0) txt(x, msg, W / 2, H * .1, Math.min(18, W * .042), '#fff6c0');
        k.stat(`⏳ <b>${Math.ceil(DUR - t)}</b> s · ⭐ <b>${score}</b>${combo > 1 ? ` · 🔥 ×${combo}` : ''}`);
      });
    } });

  // ================= Salon de beauté =================
  const HC = ['#2a1a14', '#6a3a1e', '#e8c060', '#ff8ac0', '#5a9ae8', '#9a5ad0'];
  const MK = {
    hs: ['💇', T('Coiffure', 'Hairstyle', 'Kiểu tóc'), [T('Courts', 'Short', 'Tóc ngắn'), T('Carré', 'Bob', 'Tóc bob'), T('Longs', 'Long', 'Tóc dài'), T('Queue de cheval', 'Ponytail', 'Đuôi ngựa'), T('Deux chignons', 'Two buns', 'Búi hai bên')]],
    hc: ['🎨', T('Couleur', 'Hair colour', 'Màu tóc'), [T('Noirs', 'Black', 'Đen'), T('Bruns', 'Brown', 'Nâu'), T('Blonds', 'Blonde', 'Vàng'), T('Roses', 'Pink', 'Hồng'), T('Bleus', 'Blue', 'Xanh dương'), T('Violets', 'Purple', 'Tím')], HC],
    es: ['✨', T('Fard', 'Eyeshadow', 'Phấn mắt'), [T('Aucun', 'None', 'Không'), T('Rose', 'Pink', 'Hồng'), T('Violet', 'Purple', 'Tím'), T('Bleu', 'Blue', 'Xanh'), T('Doré', 'Gold', 'Nhũ vàng')], [null, '#ff8ac8', '#b07ae8', '#6ab8ff', '#e8c060']],
    lp: ['💄', T('Rouge à lèvres', 'Lipstick', 'Son môi'), [T('Naturel', 'Natural', 'Tự nhiên'), T('Rouge', 'Red', 'Đỏ'), T('Rose', 'Pink', 'Hồng'), T('Corail', 'Coral', 'San hô'), T('Prune', 'Plum', 'Mận')], ['#d88a7a', '#d81e2a', '#ff5aa0', '#ff7a50', '#8a2a7a']],
    bl: ['🌸', T('Blush', 'Blush', 'Má hồng'), [T('Aucun', 'None', 'Không'), T('Rose', 'Pink', 'Hồng'), T('Pêche', 'Peach', 'Cam đào')], [null, '#ff7aa0', '#ff9a60']],
    ac: ['👜', T('Accessoire', 'Accessory', 'Phụ kiện'), [T('Aucun', 'None', 'Không'), T('Lunettes', 'Glasses', 'Kính'), T('Nœud', 'Bow', 'Nơ'), T('Fleur', 'Flower', 'Hoa cài'), T('Diadème', 'Tiara', 'Vương miện'), T('Boucles d’oreilles', 'Earrings', 'Bông tai')], [null, '👓', '🎀', '🌺', '👑', '💎']]
  };
  const MKC = Object.keys(MK);
  add({ id: 'trangdiem', grp: 'care', c: ['#ffd6ec', '#c05aa8'], levels: true, best: 'high', name: T('Salon de beauté', 'Beauty salon', 'Làm đẹp'), sub: T('coiffure et maquillage', 'hair and make-up', 'làm tóc, trang điểm'),
    help: T('Cinq clientes viennent au salon, chacune avec ses envies (en haut). Choisis un onglet (coiffure, couleur, fard, rouge à lèvres, blush, accessoire) puis une option : le portrait change aussitôt. Quand tout te semble bon, appuie sur « Terminé ». Chaque envie réalisée rapporte 1 point. Au niveau 1, une coche verte montre les envies déjà réussies.',
      'Five clients come to the salon, each with her own wishes (at the top). Pick a tab (hairstyle, colour, eyeshadow, lipstick, blush, accessory) and then an option: the portrait changes at once. When everything looks right, press “Done”. Each wish granted earns 1 point. On level 1, a green tick shows the wishes already met.',
      'Năm vị khách lần lượt đến tiệm, mỗi người có yêu cầu riêng (ở phía trên). Chọn một mục (kiểu tóc, màu tóc, phấn mắt, son môi, má hồng, phụ kiện) rồi chọn kiểu: chân dung đổi ngay. Khi thấy ổn, bấm « Xong ». Mỗi yêu cầu làm đúng được 1 điểm. Ở cấp 1, dấu tích xanh cho biết yêu cầu nào đã đạt.'),
    icon: '<circle cx="50" cy="50" r="44" fill="#ffe8f4"/><path d="M22 58q-4-42 28-42t28 42q-6-20-28-24-22 4-28 24z" fill="#ff8ac0"/><ellipse cx="50" cy="56" rx="22" ry="26" fill="#ffe0c8"/><path d="M30 42q20-14 40 0" fill="#ff8ac0"/><ellipse cx="41" cy="54" rx="5" ry="3" fill="#b07ae8"/><ellipse cx="59" cy="54" rx="5" ry="3" fill="#b07ae8"/><circle cx="41" cy="56" r="2.4" fill="#2a2030"/><circle cx="59" cy="56" r="2.4" fill="#2a2030"/><ellipse cx="36" cy="64" rx="5" ry="3" fill="#ff7aa070"/><ellipse cx="64" cy="64" rx="5" ry="3" fill="#ff7aa070"/><path d="M43 70q7 5 14 0q-7 2-14 0z" fill="#d81e2a"/><text x="74" y="30" font-size="18" text-anchor="middle">🎀</text>',
    init(k) {
      const lv = k.level(), NW = [2, 3, 4][lv], NC = 5;
      const wishEl = k.add('div', 'mkwish'), { cv, x, W, H } = canvas(k, .95, 420, 400), tabs = bar(k, 'mktabs'), opts = bar(k, 'mkopts'), act = bar(k);
      let ci = 0, cur, wish, cl, tab = 'hs', score = 0, mood = 0, moodT = 0, busy = false; const PS = window.Persos;
      const qui = shuffle(Object.keys(PS.VISAGES)); // un visage par cliente, le premier revient pour la cinquième
      const newClient = () => { const q = qui[ci % qui.length], nq = PS.VISAGES[q].noms; PS.preparer(q); if (ci + 1 < NC) k.later(() => PS.preparer(qui[(ci + 1) % qui.length]), 2500); cl = { qui: q, name: nq[(ci + rnd(nq.length)) % nq.length], skin: SKIN[rnd(4)], shirt: ['#d81e3a', '#d8a030', '#e8309a', '#1e2a6a', '#8a2ad0', '#e85a2a'][rnd(6)], eye: ['#5a3420', '#3a2a1a', '#6a4a2a', '#3a6a8a'][rnd(4)] };
        cur = { hs: rnd(5), hc: rnd(2), es: 0, lp: 0, bl: 0, ac: 0 }; wish = {};
        shuffle(MKC.slice()).slice(0, NW).forEach(c => { const n = MK[c][2].length; let v; do { v = rnd(n); } while (v === cur[c] || ((c === 'es' || c === 'lp' || c === 'bl' || c === 'ac') && v === 0)); wish[c] = v; });
        mood = 0; tab = Object.keys(wish)[0]; renderUI(); };
      const chip = c => { const [ic, , names2, cols] = MK[c], v = wish[c], ok = lv === 0 && cur[c] === v;
        const sw = cols && cols[v] && cols[v][0] === '#' ? `<i style="background:${cols[v]}"></i>` : cols && cols[v] ? `<i class="em">${cols[v]}</i>` : '';
        return `<span class="mkchip${ok ? ' ok' : ''}">${ic} ${sw}${esc(X(names2[v]))}${ok ? ' ✓' : ''}</span>`; };
      const renderUI = () => {
        wishEl.innerHTML = `<b>💁 ${esc(L('wish', { x: cl.name }))}</b> ${Object.keys(wish).map(chip).join('')}<small>${esc(L('client'))} ${ci + 1}/${NC}</small>`;
        tabs.innerHTML = MKC.map(c => `<button class="abtn${c === tab ? ' on' : ''}" data-t="${c}">${MK[c][0]} <span>${esc(X(MK[c][1]))}</span></button>`).join('');
        const [, , nm, cols] = MK[tab];
        opts.innerHTML = nm.map((n, v) => { const col = cols && cols[v]; const sw = col && col[0] === '#' ? `<i style="background:${col}"></i>` : col ? `<i class="em">${col}</i>` : (tab === 'hs' ? `<i class="em">${['👦', '👧', '👩', '🐴', '🍡'][v]}</i>` : '<i class="none">∅</i>');
          return `<button class="abtn${cur[tab] === v ? ' on' : ''}" data-v="${v}">${sw}<span>${esc(X(n))}</span></button>`; }).join('');
        act.innerHTML = `<button class="abtn gold big" data-done>${esc(L('doneB'))}</button>`;
        k.stat(`⭐ <b>${score}</b> · 💁 ${ci + 1}/${NC}`); };
      k.on(tabs, 'click', e => { const b = e.target.closest('[data-t]'); if (!b || busy) return; beep(600, .03, 'triangle', .03); tab = b.dataset.t; renderUI(); });
      k.on(opts, 'click', e => { const b = e.target.closest('[data-v]'); if (!b || busy) return; cur[tab] = +b.dataset.v; beep(500 + cur[tab] * 60, .05, 'triangle', .04); renderUI(); });
      k.on(act, 'click', e => { if (!e.target.closest('[data-done]') || busy || k.busy()) return; busy = true;
        const ks = Object.keys(wish), n = ks.filter(c => cur[c] === wish[c]).length, st = n === ks.length ? 3 : n >= ks.length * .6 ? 2 : n ? 1 : 0;
        score += n; mood = st >= 2 ? 1 : st === 1 ? 0 : -1; moodT = 1.6; k.toast(`${stars(st)} ${L('happy' + st)}`);
        (st >= 2 ? [660, 880, 1175] : [300, 220]).forEach((f, i) => k.later(() => beep(f, .1, 'triangle', .05), i * 110));
        k.later(() => { busy = false; ci++; if (ci >= NC) { k.high(score); k.end(score > 0, L('salonEnd', { n: score, m: NC * NW })); return; } newClient(); }, 1700); });
      let cx, fy, fw, fh, ey, edx, vw, vh; const place = img => { const q = W / 640; [cx, fy, fw, fh] = img ? [W / 2, 289 * q, 122 * q, 205 * q] : [W / 2, H * .36, W * .175, H * .215]; ey = fy - fh * .02; edx = fw * (img ? .508 : .4); vw = fw * (img ? .4 : .27); vh = fh * (img ? .17 : .12); }; place(false); const dpr2 = Math.min(2, window.devicePixelRatio || 1);
      // Décor : scène de défilé violette, projecteurs, sol brillant (dessiné une fois)
      const bgc = document.createElement('canvas'); bgc.width = W * dpr2; bgc.height = H * dpr2; { const b = bgc.getContext('2d'); b.setTransform(dpr2, 0, 0, dpr2, 0, 0); stageBg(b, W, H, .74); }
      const sparkle = glitter(W, H, 46);
      const draw = (tt, dt) => {
        x.drawImage(bgc, 0, 0, W, H); beams(x, W, H, tt);
        const hc = HC[cur.hc], photo = PS.cliente({ qui: cl.qui, coupe: cur.hs, cheveux: hc, robe: cl.shirt, fard: MK.es[3][cur.es], levres: cur.lp ? MK.lp[3][cur.lp] : null, blush: MK.bl[3][cur.bl] }); place(photo);
        const earrings = () => { if (cur.ac !== 5) return; [-1, 1].forEach(sg => { const ex = cx + sg * fw * .98, ey2 = fy + fh * .24; x.lineWidth = Math.max(2, fw * .035); x.strokeStyle = '#d8a83a'; x.beginPath(); x.arc(ex, ey2 + fw * .12, fw * .11, 0, TAU); x.stroke();
          ell(x, ex, ey2 + fw * .23, fw * .06, fw * .06, radial(x, ex - fw * .02, ey2 + fw * .21, fw * .07, [[0, '#ffffff'], [.4, '#9ad8ff'], [1, '#3a7ad0']])); }); };
        if (photo) { const so = 1 + Math.sin(tt * 1.6) * .003; x.imageSmoothingQuality = 'high'; x.drawImage(photo, 0, W * (1 - so), W, W * so); earrings(); }
        else portrait(x, { cx, fy, fw, fh, skin: cl.skin, hair: hc, hs: cur.hs, es: MK.es[3][cur.es], lp: cur.lp ? MK.lp[3][cur.lp] : null, bl: MK.bl[3][cur.bl], mood: moodT > 0 ? mood : .35, blink: (tt % 4) < .12, shirt: cl.shirt, eye: cl.eye, tt, brow: cur.hc >= 2 ? '#6a4a2a' : null, ear: earrings });
        // Accessoires
        if (cur.ac === 1) { x.lineWidth = Math.max(2.5, fw * .04); x.strokeStyle = '#2a2030'; [-1, 1].forEach(sg => { rr(x, cx + sg * edx - vw, ey - vh, vw * 2, vh * 2.1, fw * .16); x.fillStyle = 'rgba(200,230,255,.18)'; x.fill(); x.stroke();
            x.beginPath(); x.moveTo(cx + sg * (edx + vw), ey - vh * .4); x.lineTo(cx + sg * fw * .98, ey - vh * .2); x.stroke(); });
          x.beginPath(); x.moveTo(cx - edx + vw, ey - vh * .2); x.quadraticCurveTo(cx, ey - vh * .6, cx + edx - vw, ey - vh * .2); x.stroke();
          x.fillStyle = 'rgba(255,255,255,.4)'; [-1, 1].forEach(sg => { const gx = cx + sg * edx - vw * .55; x.beginPath(); x.moveTo(gx, ey - vh * .75); x.lineTo(gx + vw * .3, ey - vh * .75); x.lineTo(gx - vw * .1, ey + vh * .75); x.lineTo(gx - vw * .35, ey + vh * .75); x.fill(); }); }
        if (cur.ac === 2) { x.save(); x.translate(cx + fw * .62, fy - fh * .86); x.rotate(.3); const bw = fw * .32;
          [-1, 1].forEach(sg => { x.beginPath(); x.moveTo(0, 0); x.bezierCurveTo(sg * bw * .6, -bw * .8, sg * bw * 1.4, -bw * .4, sg * bw * 1.1, bw * .1); x.bezierCurveTo(sg * bw * 1.3, bw * .6, sg * bw * .5, bw * .5, 0, 0); x.fillStyle = radial(x, sg * bw * .7, -bw * .1, bw, [[0, '#ff9ac8'], [1, '#d8307a']]); x.fill();
            x.beginPath(); x.moveTo(0, 0); x.lineTo(sg * bw * .5, bw * 1.1); x.lineTo(sg * bw * .2, bw * 1.0); x.closePath(); x.fillStyle = '#c82a6a'; x.fill(); });
          ell(x, 0, 0, bw * .25, bw * .3, '#e84a8a'); ell(x, -bw * .06, -bw * .08, bw * .08, bw * .06, 'rgba(255,255,255,.6)'); x.restore(); }
        if (cur.ac === 3) emo(x, '🌺', cx - fw * .85, fy - fh * .62, fw * .55, -.2);
        if (cur.ac === 4) { const ty = fy - fh * (photo ? .9 : .98), tw = fw * .62; x.beginPath(); x.moveTo(cx - tw, ty + fh * .05);
          for (let i = 0; i <= 6; i++) { const px = cx - tw + i * tw / 3, h2 = i === 3 ? fh * .3 : i % 2 ? fh * .14 : fh * .05; x.lineTo(px - tw / 6, ty - (i % 2 ? h2 : 0)); x.lineTo(px, ty - h2); }
          x.lineTo(cx + tw, ty + fh * .05); x.closePath(); const tg = x.createLinearGradient(0, ty - fh * .3, 0, ty + fh * .05); tg.addColorStop(0, '#fff6c0'); tg.addColorStop(.5, '#e8c050'); tg.addColorStop(1, '#a87a20'); x.fillStyle = tg; x.fill(); x.lineWidth = 1; x.strokeStyle = '#8a6010'; x.stroke();
          [[0, fh * .22, '#ff4a8a'], [-tw * .66, fh * .1, '#4ab0ff'], [tw * .66, fh * .1, '#4ab0ff']].forEach(([dx, dy, c]) => ell(x, cx + dx, ty - dy, fw * .055, fw * .055, radial(x, cx + dx - 2, ty - dy - 2, fw * .06, [[0, '#ffffff'], [.5, c], [1, mixc(c, '#000000', .4)]]))); }
        if (moodT > 0) emo(x, mood > 0 ? '💖' : mood === 0 ? '🙂' : '😕', cx + fw * 1.45, fy - fh * .9, fw * .45);
        drawGlitter(x, sparkle, tt, dt, H, W);
      };
      loop(k, (dt, tt) => { if (moodT > 0) moodT -= dt; draw(tt, dt); });
      newClient();
    } });

  // ================= Vernis à ongles =================
  const NCOL = ['#ff3a6a', '#ff8ac0', '#b07ae8', '#4a9ae8', '#3ac08a', '#ffb02a', '#e8e8f0', '#2a2030'];
  const NCN = [T('Rouge', 'Red', 'Đỏ'), T('Rose', 'Pink', 'Hồng'), T('Lilas', 'Lilac', 'Tím'), T('Bleu', 'Blue', 'Xanh dương'), T('Menthe', 'Mint', 'Xanh bạc hà'), T('Orange', 'Orange', 'Cam'), T('Nacré', 'Pearl', 'Trắng ngọc'), T('Noir', 'Black', 'Đen')];
  const STK = ['⭐', '❤️', '🌸', '🦋'];
  // Images Blender (outils/ongles3d.py). Un doigt : base (u, v), bout (u, v), rayon à la base et au bout, en fractions de la largeur ; mêmes valeurs dans le script.
  const DOIGTS = [[.212, .712, .098, .500, .056, .053], [.338, .605, .252, .232, .0535, .0485], [.458, .570, .446, .135, .055, .0495], [.578, .592, .640, .190, .0535, .048], [.688, .655, .808, .352, .0485, .0435]], PAUME = [[.385, .945], [.395, 1.02], [.455, 1.02], [.515, 1.02], [.565, 1.02]];
  const ONG = {}, ong = n => { let i = ONG[n]; if (!i) { i = ONG[n] = new Image(); i.src = 'decors3d/ongles/' + n + '.webp'; } return i.complete && i.naturalWidth ? i : null; };
  // une case d'une planche d'images, en CSS (boutons) ou sur le canevas
  const caseCss = (n, i, nb, w, h) => `display:inline-block;vertical-align:middle;border:0;border-radius:0;box-shadow:none;width:${w}px;height:${h}px;background:url(decors3d/ongles/${n}.webp) ${i / (nb - 1) * 100}% 0/${nb * 100}% 100% no-repeat`;
  const caseImg = (x, n, i, nb, a, b, w, h) => { const im = ong(n); if (!im) return false; const cw = im.naturalWidth / nb; x.drawImage(im, cw * i, 0, cw, im.naturalHeight, a, b, w, h); return true; };
  add({ id: 'sonmong', grp: 'care', c: ['#ffe0ea', '#e83a6a'], levels: true, best: 'high', name: T('Vernis à ongles', 'Nail salon', 'Sơn móng'), sub: T('pinceau et paillettes', 'brush and stickers', 'cọ sơn và hình dán'),
    help: T('Trois clientes, chacune avec son modèle (en haut). Choisis une couleur et peins chaque ongle en frottant dessus avec le doigt : couvre tout l’ongle, sans déborder sur la peau. Le dissolvant efface les bavures. Pour un autocollant, choisis-le puis touche l’ongle. Appuie sur « Terminé » : la couleur couverte, les autocollants et la propreté donnent une note sur 100.',
      'Three clients, each with her own design (at the top). Pick a colour and paint each nail by rubbing it with your finger: cover the whole nail without spilling onto the skin. The remover wipes away smudges. For a sticker, pick it and then tap the nail. Press “Done”: coverage, stickers and neatness give a score out of 100.',
      'Ba vị khách, mỗi người có một mẫu móng riêng (ở phía trên). Chọn màu rồi lấy ngón tay chà lên từng móng để sơn: phủ kín móng, đừng lem ra da. Nước tẩy sẽ lau sạch vết lem. Muốn dán hình, chọn hình rồi chạm vào móng. Bấm « Xong »: độ phủ màu, hình dán và độ gọn gàng cho điểm trên 100.'),
    icon: '<rect x="4" y="4" width="92" height="92" rx="20" fill="#ffe8f0"/><g fill="#f6cfa8"><rect x="18" y="34" width="13" height="44" rx="6.5"/><rect x="34" y="20" width="13" height="58" rx="6.5"/><rect x="50" y="16" width="13" height="62" rx="6.5"/><rect x="66" y="24" width="13" height="54" rx="6.5"/><ellipse cx="48" cy="82" rx="34" ry="14"/></g><g fill="#ff3a6a"><ellipse cx="24.5" cy="40" rx="4.5" ry="6"/><ellipse cx="40.5" cy="26" rx="4.5" ry="6"/><ellipse cx="56.5" cy="22" rx="4.5" ry="6"/><ellipse cx="72.5" cy="30" rx="4.5" ry="6"/></g><text x="84" y="22" font-size="16" text-anchor="middle">💅</text>',
    init(k) {
      const lv = k.level(), NC = 3;
      const wishEl = k.add('div', 'mkwish'), { cv, x, W, H, pt, dpr } = canvas(k, .95, 440, 380), tools = bar(k, 'mkopts nl'), act = bar(k);
      ['main0', 'main1', 'main2', 'vernis-mat', 'vernis-brillant', 'flacons', 'pinceaux', 'outils'].forEach(ong);
      // Main vue de dessus : 5 doigts (pouce à gauche) et leurs ongles, exactement ceux des images
      const fingers = DOIGTS.map(([u0, v0, u1, v1, r0, r1], n) => { const B = [u0 * W, v0 * W], tip = [u1 * W, v1 * W], ln = Math.hypot(tip[0] - B[0], tip[1] - B[1]), d = [(tip[0] - B[0]) / ln, (tip[1] - B[1]) / ln], ang = Math.atan2(d[0], -d[1]), r = r1 * W, w = r * 2, nc = [tip[0] - d[0] * r * .82, tip[1] - d[1] * r * .82];
        const glit = []; for (let g = 0; g < 26; g++) { const a = rnd(628) / 100, r = Math.sqrt(rnd(100) / 100); glit.push([Math.cos(a) * r * .9, Math.sin(a) * r * .9, .6 + rnd(10) / 10, rnd(628) / 100, rnd(3)]); }
        return { B, tip, w, ang, nc, rx: r * .8, ry: r * 1.26, glit, fin: [tip[0] - d[0] * r, tip[1] - d[1] * r], r0: r0 * W, pm: PAUME[n].map(q => q * W) }; });
      const inNail = (f, px, py, g = 1) => { const dx = px - f.nc[0], dy = py - f.nc[1], c = Math.cos(-f.ang), s = Math.sin(-f.ang), lx = dx * c - dy * s, ly = dx * s + dy * c; return (lx / f.rx) ** 2 + (ly / f.ry) ** 2 <= g * g; };
      const segD = (p, a, b) => { const vx = b[0] - a[0], vy = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * vx + (p[1] - a[1]) * vy) / (vx * vx + vy * vy))); return Math.hypot(p[0] - a[0] - vx * t, p[1] - a[1] - vy * t); };
      const onSkin = (px, py) => fingers.some(f => segD([px, py], f.B, f.fin) < (f.r0 + f.w / 2) / 2 || segD([px, py], f.B, f.pm) < W * .068);
      fingers.forEach(f => { f.smp = []; for (let i = -6; i <= 6; i++) for (let j = -7; j <= 7; j++) { const lx = i / 6 * f.rx * .92, ly = j / 7 * f.ry * .92; if ((lx / f.rx) ** 2 + (ly / f.ry) ** 2 > .85) continue;
        const c = Math.cos(f.ang), s = Math.sin(f.ang); f.smp.push({ x: f.nc[0] + lx * c - ly * s, y: f.nc[1] + lx * s + ly * c, c: -1 }); } });
      const paint = document.createElement('canvas'); paint.width = W * dpr; paint.height = H * dpr; const px2 = paint.getContext('2d'); px2.setTransform(dpr, 0, 0, dpr, 0, 0);
      const nailPath = (c, f) => { c.beginPath(); c.ellipse(f.nc[0], f.nc[1], f.rx, f.ry, f.ang, 0, TAU); };
      const teints = shuffle([0, 1, 2]); let sale = true, ci = 0, total = 0, col = 0, tool = 'p', stk = 0, design, stick, glits, smudges, painting = false, busy = false, warnT = 0, last = null;
      const BR = fingers[2].rx * [.62, .55, .48][lv];
      const newClient = () => {
        const pal = shuffle([0, 1, 2, 3, 4, 5, 6, 7]);
        design = fingers.map((_, i) => ({ c: lv === 0 ? pal[0] : lv === 1 ? pal[i % 2] : pal[[0, 1, 2, 1, 0][i]], s: -1 }));
        const ns = [0, 1, 2][lv]; shuffle([0, 1, 2, 3, 4]).slice(0, ns).forEach(i => { design[i].s = rnd(STK.length); });
        stick = [-1, -1, -1, -1, -1]; glits = [0, 0, 0, 0, 0]; smudges = []; fingers.forEach(f => f.smp.forEach(p => { p.c = -1; })); px2.clearRect(0, 0, W, H); sale = true; col = design[0].c; tool = 'p'; renderUI(); };
      const renderUI = () => {
        wishEl.innerHTML = `<b>💅 ${esc(L('nailWish'))}</b><span class="nlw">${design.map(d => `<span class="nlm" style="--c:${NCOL[d.c]}">${d.s >= 0 ? `<i style="${caseCss('outils', d.s, 6, 20, 20)}"></i>` : ''}</span>`).join('')}</span><small>${esc(L('client'))} ${ci + 1}/${NC}</small>`;
        tools.innerHTML = NCOL.map((c, i) => `<button class="abtn sw${tool === 'p' && col === i ? ' on' : ''}" data-c="${i}" title="${esc(X(NCN[i]))}" aria-label="${esc(X(NCN[i]))}"><i style="${caseCss('flacons', i, 8, 30, 48)}"></i></button>`).join('')
          + `<button class="abtn${tool === 'g' ? ' on' : ''}" data-g style="padding:4px 9px">✨ <span>${esc(L('glitter'))}</span></button>`
          + `<button class="abtn${tool === 'r' ? ' on' : ''}" data-r style="padding:4px 9px"><i style="${caseCss('outils', 5, 6, 28, 28)}"></i> <span>${esc(L('remover'))}</span></button>` + (lv ? STK.map((e, i) => `<button class="abtn${tool === 's' && stk === i ? ' on' : ''}" data-s="${i}" style="padding:4px 7px;min-width:0" title="${esc(L('sticker'))}" aria-label="${esc(L('sticker'))} ${e}"><i style="${caseCss('outils', i, 6, 28, 28)}"></i></button>`).join('') : '');
        act.innerHTML = `<button class="abtn gold big" data-done>${esc(L('doneB'))}</button>`;
        k.stat(`⭐ <b>${total}</b> · 💅 ${ci + 1}/${NC}`); };
      k.on(tools, 'click', e => { const b = e.target.closest('button'); if (!b || busy) return; beep(560, .03, 'triangle', .03);
        if (b.dataset.c != null) { tool = 'p'; col = +b.dataset.c; } else if (b.dataset.r != null) tool = 'r'; else if (b.dataset.g != null) tool = 'g'; else if (b.dataset.s != null) { tool = 's'; stk = +b.dataset.s; } renderUI(); });
      const brush = (ax, ay) => { sale = true;
        if (tool === 'r') { for (let i = smudges.length - 1; i >= 0; i--) if (Math.hypot(smudges[i].x - ax, smudges[i].y - ay) < BR * 1.6) smudges.splice(i, 1);
          fingers.forEach(f => { if (!inNail(f, ax, ay)) return; px2.save(); nailPath(px2, f); px2.clip(); px2.globalCompositeOperation = 'destination-out'; ell(px2, ax, ay, BR * 1.3, BR * 1.3, '#000'); px2.restore();
            f.smp.forEach(p => { if (Math.hypot(p.x - ax, p.y - ay) < BR * 1.3) p.c = -1; }); }); return; }
        const f = fingers.find(ff => inNail(ff, ax, ay));
        // Le pinceau peint dans l'ongle ; ce qui dépasse sur la peau fait une bavure
        fingers.forEach(ff => { px2.save(); nailPath(px2, ff); px2.clip(); ell(px2, ax, ay, BR, BR, NCOL[col]); px2.restore(); ff.smp.forEach(p => { if (Math.hypot(p.x - ax, p.y - ay) < BR) p.c = col; }); });
        for (let a = 0; a < 6; a++) { const sx = ax + Math.cos(a) * BR * .9, sy = ay + Math.sin(a) * BR * .9; if (!fingers.some(ff => inNail(ff, sx, sy, 1.15)) && onSkin(sx, sy)) {
          if (!smudges.some(m => Math.hypot(m.x - sx, m.y - sy) < BR * .5)) { smudges.push({ x: sx, y: sy, c: col }); if (warnT <= 0) { k.toast(L('messy')); warnT = 3; } } } }
        if (f && Math.random() < .3) beep(900 + rnd(300), .02, 'sine', .015); };
      k.on(cv, 'pointerdown', e => { e.preventDefault(); if (busy || k.busy()) return; const [ax, ay] = pt(e);
        if (tool === 's') { const i = fingers.findIndex(f => inNail(f, ax, ay)); if (i >= 0) { stick[i] = stick[i] === stk ? -1 : stk; beep(1000, .06, 'triangle', .04); } return; }
        if (tool === 'g') { const i = fingers.findIndex(f => inNail(f, ax, ay)); if (i >= 0) { glits[i] = 1 - glits[i]; [1400, 1800, 2200].forEach((q, j) => k.later(() => beep(q, .04, 'sine', .025), j * 50)); } return; }
        painting = true; last = [ax, ay]; brush(ax, ay); try { cv.setPointerCapture(e.pointerId); } catch (er) { /* rien */ } });
      let hov = null; k.on(cv, 'pointerleave', () => { if (!painting) hov = null; });
      k.on(cv, 'pointermove', e => { hov = pt(e); if (!painting) return; const [ax, ay] = pt(e), d = Math.hypot(ax - last[0], ay - last[1]), n = Math.max(1, Math.ceil(d / (BR * .4)));
        for (let i = 1; i <= n; i++) brush(last[0] + (ax - last[0]) * i / n, last[1] + (ay - last[1]) * i / n); last = [ax, ay]; });
      const stop = () => { painting = false; }; k.on(cv, 'pointerup', stop); k.on(cv, 'pointercancel', stop);
      k.on(act, 'click', e => { if (!e.target.closest('[data-done]') || busy || k.busy()) return; busy = true;
        const cov = fingers.reduce((a, f, i) => a + f.smp.filter(p => p.c === design[i].c).length / f.smp.length, 0) / 5;
        const need = design.filter(d => d.s >= 0).length, okS = design.filter((d, i) => d.s >= 0 && stick[i] === d.s).length, extra = stick.filter((s, i) => s >= 0 && design[i].s < 0).length;
        const sc = Math.max(0, Math.round(cov * (need ? 80 : 100) + (need ? 20 * okS / need : 0) - Math.min(30, smudges.length * 1.5) - extra * 4));
        total += sc; const st = sc >= 85 ? 3 : sc >= 65 ? 2 : sc >= 40 ? 1 : 0; k.toast(`${stars(st)} ${L('nailRes', { s: sc })}`);
        (st >= 2 ? [660, 880, 1175] : [300, 220]).forEach((f, i) => k.later(() => beep(f, .1, 'triangle', .05), i * 110));
        k.later(() => { busy = false; ci++; if (ci >= NC) { k.high(total); k.end(total > 0, L('nailsEnd', { s: total, m: NC * 100 })); return; } newClient(); }, 1800); });
      const nailGl = glitter(W, H, 14);
      // Vernis : la peinture à plat, multipliée par les ombres puis éclairée par les reflets rendus dans Blender (recalculé seulement quand elle change)
      const vern = document.createElement('canvas'); vern.width = paint.width; vern.height = paint.height; const vx = vern.getContext('2d');
      const vernir = () => { const m = ong('vernis-mat'), b = ong('vernis-brillant'), vw = vern.width, vh = vern.height; vx.globalCompositeOperation = 'source-over'; vx.clearRect(0, 0, vw, vh); vx.drawImage(paint, 0, 0);
        if (!m || !b) return; vx.globalCompositeOperation = 'multiply'; vx.drawImage(m, 0, 0, vw, vh); vx.globalCompositeOperation = 'lighter'; vx.drawImage(b, 0, 0, vw, vh); vx.globalCompositeOperation = 'destination-in'; vx.drawImage(paint, 0, 0); sale = false; };
      const secours = () => { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#8a4ac0'); g.addColorStop(1, '#5a2a8a'); x.fillStyle = g; x.fillRect(0, 0, W, H); x.lineCap = 'round'; x.strokeStyle = SKIN[1];   // tant que l'image n'est pas chargée
        fingers.forEach(f => { x.lineWidth = W * .15; x.beginPath(); x.moveTo(...f.pm); x.lineTo(...f.B); x.stroke(); x.lineWidth = f.w; x.beginPath(); x.moveTo(...f.B); x.lineTo(...f.fin); x.stroke(); }); fingers.forEach(f => { nailPath(x, f); x.fillStyle = '#f6c4cc'; x.fill(); }); };
      const full = (f, i) => f.smp.filter(p => p.c === design[i].c).length / f.smp.length >= .92;
      loop(k, (dt, tt) => { if (warnT > 0) warnT -= dt;
        const mi = ong('main' + teints[ci % 3]); x.imageSmoothingQuality = 'high'; if (mi) x.drawImage(mi, 0, 0, W, H); else secours();
        if (sale) vernir(); x.drawImage(vern, 0, 0, W, H);
        fingers.forEach((f, i) => {
          if (glits[i]) { x.save(); nailPath(x, f); x.clip(); const c = Math.cos(f.ang), sn = Math.sin(f.ang);
            f.glit.forEach(([lx, ly, sz, ph, kc]) => { const px = f.nc[0] + lx * f.rx * c - ly * f.ry * sn, py = f.nc[1] + lx * f.rx * sn + ly * f.ry * c; x.globalAlpha = .55 + .45 * Math.sin(tt * 4 + ph); ell(x, px, py, sz * f.rx * .09, sz * f.rx * .09, ['#ffffff', '#ffe27a', '#ffc8f0'][kc]); }); x.globalAlpha = 1; x.restore(); }
          if (full(f, i)) { const tw = (Math.sin(tt * 3 + i * 1.3) + 1) / 2; x.globalAlpha = .4 + tw * .6; star4(x, f.tip[0] + Math.cos(f.ang) * f.w * .5, f.tip[1], f.w * (.22 + tw * .14), '#fff6c0'); x.globalAlpha = 1; } });
        smudges.forEach(m => { x.globalAlpha = .6; ell(x, m.x, m.y, BR * .55, BR * .45, NCOL[m.c]); x.globalAlpha = .35; ell(x, m.x - BR * .15, m.y - BR * .15, BR * .16, BR * .1, '#ffffff'); x.globalAlpha = 1; });
        stick.forEach((s2, i) => { if (s2 < 0) return; const f = fingers[i], q = f.rx * 1.7; x.save(); x.translate(f.nc[0], f.nc[1]); x.rotate(f.ang); x.shadowColor = '#0006'; x.shadowBlur = 4 * dpr; x.shadowOffsetY = 1.5 * dpr; if (!caseImg(x, 'outils', s2, 6, -q / 2, -q / 2, q, q)) emo(x, STK[s2], 0, 0, f.rx * 1.25); x.restore(); });
        { const f = fingers[3], tw = (Math.sin(tt * 2.8) + 1) / 2; x.globalAlpha = tw * .9; star4(x, f.B[0] + (f.tip[0] - f.B[0]) * .25 + W * .006, f.B[1] + (f.tip[1] - f.B[1]) * .25 - W * .008, f.w * .3, '#ffffff'); x.globalAlpha = 1; }
        drawGlitter(x, nailGl, tt, 0, H);
        // Outil sous le doigt : pinceau chargé de vernis ou coton de dissolvant
        if (hov && tool !== 's' && tool !== 'g') { x.save(); x.translate(hov[0], hov[1]); x.shadowColor = '#0005'; x.shadowBlur = 8 * dpr; x.shadowOffsetX = 4 * dpr; x.shadowOffsetY = 6 * dpr;
          if (tool === 'p') { const u = BR * 3.6; x.rotate(2.5); if (!caseImg(x, 'pinceaux', col, 8, -u * .65, -u * 2.75, u * 1.3, u * 3.8)) ell(x, 0, 0, BR * .6, BR, NCOL[col]); }
          else { const q = BR * 4; if (!caseImg(x, 'outils', 4, 6, -q / 2, -q / 2, q, q)) ell(x, 0, 0, BR * 1.3, BR * 1.3, '#ffffff'); }
          x.restore(); }
      });
      newClient();
    } });
})();
