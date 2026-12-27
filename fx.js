// Rendu « jeu vidéo » commun à tous les décors : caméra en parallaxe, étalonnage des couleurs,
// halo lumineux (bloom), particules d'ambiance, flou de premier plan, grain et lueur de survol.
(() => {
  'use strict';
  const W = 1600, H = 900, TAU = Math.PI * 2;
  const R = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const mod = (a, n) => ((a % n) + n) % n;

  // Ambiance de chaque scénario : teinte, éclaircissement des ombres, intensité du halo, particules
  const THEME = {
    class: { tint: '#ffb070', ta: .14, lift: .10, bloom: .45, p: 'dust', pc: '#ffe2b0', bokeh: '#ffcf8a' },
    ship: { tint: '#ff9a50', ta: .14, lift: .09, bloom: .5, p: 'dust', pc: '#ffd9a0', bokeh: '#ffb060' },
    temple: { tint: '#b8ff9a', ta: .10, lift: .10, bloom: .5, p: 'firefly', pc: '#d8ff7a', bokeh: '#ffb050' },
    station: { tint: '#7ad8ff', ta: .14, lift: .08, bloom: .6, p: 'spark', pc: '#bfe8ff', bokeh: '#5ad1ff' },
    city: { tint: '#9ab8ff', ta: .12, lift: .10, bloom: .5, p: 'snow', pc: '#ffffff', bokeh: '#ffd890' },
    lantern: { tint: '#ffa060', ta: .16, lift: .10, bloom: .6, p: 'ember', pc: '#ffc070', bokeh: '#ff7040' },
    train: { tint: '#ffc080', ta: .12, lift: .10, bloom: .5, p: 'dust', pc: '#ffe6c0', bokeh: '#ffd8a0' },
    halloween: { tint: '#c890ff', ta: .16, lift: .12, bloom: .55, p: 'wisp', pc: '#d8c8ff', bokeh: '#ff9a3a' },
    xmas: { tint: '#ffd0a0', ta: .12, lift: .08, bloom: .55, p: 'snow', pc: '#ffffff', bokeh: '#ffd040' },
    games: { tint: '#ffb080', ta: .12, lift: .08, bloom: .5, p: 'dust', pc: '#fff0d8', bokeh: '#ff9a4a' },
    empty: { tint: '#9a8aff', ta: .14, lift: .10, bloom: .6, p: 'spark', pc: '#d8d0ff', bokeh: '#ff4aa0' },
    magic: { tint: '#b89aff', ta: .14, lift: .10, bloom: .6, p: 'firefly', pc: '#e8d8ff', bokeh: '#8a6aff' },
    mafia: { tint: '#ffb070', ta: .14, lift: .08, bloom: .5, p: 'dust', pc: '#ffe0b0', bokeh: '#ffb060' },
    philo: { tint: '#ffd8a0', ta: .10, lift: .06, bloom: .45, p: 'dust', pc: '#fff4d8', bokeh: '#ffe0a0' },
    phare: { tint: '#9ac0ff', ta: .14, lift: .08, bloom: .55, p: 'dust', pc: '#d8e8ff', bokeh: '#ffcf80' },
    other: { tint: '#c8a0ff', ta: .12, lift: .10, bloom: .55, p: 'dust', pc: '#f0e0ff', bokeh: '#d8a8ff' },
    pho: { tint: '#ffc890', ta: .12, lift: .08, bloom: .5, p: 'dust', pc: '#fff0d0', bokeh: '#ff8a50' },
    wuxia: { tint: '#a8c8ff', ta: .12, lift: .08, bloom: .55, p: 'firefly', pc: '#ffe8f0', bokeh: '#ffd27a' },
    theatre: { tint: '#ffb070', ta: .12, lift: .06, bloom: .55, p: 'dust', pc: '#fff0d0', bokeh: '#ff5a4a' },
    musee: { tint: '#c8d8ff', ta: .1, lift: .08, bloom: .45, p: 'dust', pc: '#ffffff', bokeh: '#a8c8ff' },
    abysse: { tint: '#7adcf0', ta: .1, lift: .07, bloom: .55, p: 'dust', pc: '#c8f8ff', bokeh: '#6ae0d0' },
    cirque: { tint: '#ffc0a0', ta: .08, lift: .06, bloom: .55, p: 'dust', pc: '#fff0c0', bokeh: '#ffb04a' },
    marche: { tint: '#ffd8a0', ta: .1, lift: .06, bloom: .5, p: 'firefly', pc: '#fff0c0', bokeh: '#ffb870' },
    terrier: { tint: '#ffb8d8', ta: .1, lift: .06, bloom: .5, p: 'firefly', pc: '#ffe0f0', bokeh: '#c88aff' },
    heros: { tint: '#a8c8ff', ta: .1, lift: .06, bloom: .55, p: 'dust', pc: '#e0f0ff', bokeh: '#c88aff' },
    piege: { tint: '#ffc8a0', ta: .1, lift: .06, bloom: .5, p: 'dust', pc: '#ffffff', bokeh: '#ff8a5a' }
  };
  const theme = id => THEME[id] || THEME.class;

  // ---------- Caméra ----------
  const cam = { x: 0, y: 0, s: 1.03, lt: 0 };
  function camera(ctx, t, mx, my, fade) {
    const dt = Math.min(.1, Math.max(0, t - (cam.lt || t))); cam.lt = t; const k = 1 - Math.exp(-dt * 4);
    const tx = mx == null ? 0 : -(mx / W - .5) * 18, ty = my == null ? 0 : -(my / H - .5) * 10;
    cam.x += (tx - cam.x) * k; cam.y += (ty - cam.y) * k;
    const enter = Math.max(0, 1 - fade / 900), ee = enter * enter * enter;
    cam.s = 1.03 + .004 * Math.sin(t * .35) + .035 * ee;
    const dx = cam.x + Math.sin(t * .23) * 2, dy = cam.y + Math.cos(t * .19) * 1.5;
    ctx.setTransform(cam.s, 0, 0, cam.s, W / 2 + dx - W / 2 * cam.s, H / 2 + dy - H / 2 * cam.s);
    const hs = document.getElementById('hs');
    if (hs) hs.style.transform = `translate(${dx / W * 100}%, ${dy / H * 100}%) scale(${cam.s})`;
  }

  // ---------- Étalonnage (avant l'obscurité des pièces sombres) ----------
  function grade(ctx, id) {
    const th = theme(id);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = th.lift; ctx.fillStyle = '#3a3048'; ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'soft-light'; ctx.globalAlpha = th.ta * 2.2; ctx.fillStyle = th.tint; ctx.fillRect(0, 0, W, H);
    const g = ctx.createRadialGradient(W / 2, H * .42, 80, W / 2, H * .42, 900); g.addColorStop(0, 'rgba(255,240,215,.16)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalCompositeOperation = 'soft-light'; ctx.globalAlpha = 1; ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
  }

  // ---------- Halo lumineux ----------
  const small = document.createElement('canvas'); small.width = 320; small.height = 180; const sc = small.getContext('2d');
  const blur = document.createElement('canvas'); blur.width = 320; blur.height = 180; const bc = blur.getContext('2d');
  bc.filter = 'blur(3px)'; const canFilter = bc.filter === 'blur(3px)'; bc.filter = 'none';
  function bloom(ctx, cv, k) {
    if (!canFilter || k <= 0) return;
    sc.globalCompositeOperation = 'copy'; sc.drawImage(cv, 0, 0, 320, 180);
    bc.globalCompositeOperation = 'copy'; bc.filter = 'brightness(.55) contrast(3) saturate(1.4) blur(7px)'; bc.drawImage(small, 0, 0); bc.filter = 'none';
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = k; ctx.drawImage(blur, 0, 0, W, H);
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
  }

  // ---------- Particules d'ambiance et flou de premier plan ----------
  function particles(ctx, t, id) {
    const th = theme(id), px = cam.x * 2.2, py = cam.y * 2.2;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 46; i++) {
      let x, y, r, a;
      const s = R(i + 11), sp = .4 + R(i + 3);
      switch (th.p) {
        case 'snow': x = mod(R(i) * W + Math.sin(t * .6 + i) * 30 + t * 12, W); y = mod(R(i + 1) * H + t * (25 + s * 40), H); r = 1.5 + s * 3; a = .35 + .4 * s; break;
        case 'ember': x = mod(R(i) * W + Math.sin(t * .8 + i) * 40, W); y = mod(R(i + 1) * H - t * (20 + s * 35), H); r = 1.5 + s * 2.5; a = .3 + .6 * Math.abs(Math.sin(t * 2 + i)); break;
        case 'firefly': x = W * (.5 + .48 * Math.sin(t * .09 * sp + i * 2.1)); y = H * (.5 + .42 * Math.sin(t * .11 * sp + i)); r = 2 + s * 2; a = Math.max(0, Math.sin(t * 1.4 + i * 1.7)) ** 3; break;
        case 'spark': x = mod(R(i) * W + t * (8 + s * 20), W); y = mod(R(i + 1) * H + Math.sin(t + i) * 20, H); r = 1 + s * 1.8; a = .2 + .5 * Math.abs(Math.sin(t * 3 + i)); break;
        case 'wisp': x = mod(R(i) * W + Math.sin(t * .3 + i) * 80 + t * 10, W); y = mod(R(i + 1) * H - t * (6 + s * 10), H); r = 2 + s * 3; a = .15 + .35 * Math.abs(Math.sin(t * .8 + i)); break;
        default: x = mod(R(i) * W + t * (4 + s * 8) + Math.sin(t * .4 + i) * 20, W); y = mod(R(i + 1) * H - t * (3 + s * 6), H); r = 1 + s * 2; a = .12 + .3 * Math.abs(Math.sin(t * .7 + i * 3));
      }
      const g = ctx.createRadialGradient(x + px * s, y + py * s, 0, x + px * s, y + py * s, r * 3); g.addColorStop(0, th.pc); g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.globalAlpha = a; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x + px * s, y + py * s, r * 3, 0, TAU); ctx.fill();
    }
    for (let i = 0; i < 5; i++) {
      const x = mod(R(i + 50) * W + Math.sin(t * .05 + i) * 120 + px * 4, W + 400) - 200, y = mod(R(i + 51) * H + Math.cos(t * .04 + i) * 80 + py * 4, H + 300) - 150, r = 60 + R(i + 52) * 90;
      const g = ctx.createRadialGradient(x, y, r * .2, x, y, r); g.addColorStop(0, th.bokeh); g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.globalAlpha = .05 + .03 * Math.sin(t * .5 + i); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
    }
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
  }

  // ---------- Grain ----------
  const noise = document.createElement('canvas'); noise.width = noise.height = 128; (() => { const n = noise.getContext('2d'), d = n.createImageData(128, 128); for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } n.putImageData(d, 0, 0); })();
  let pat = null;
  function grain(ctx) {
    pat = pat || ctx.createPattern(noise, 'repeat');
    ctx.setTransform(1, 0, 0, 1, Math.random() * 128, Math.random() * 128); ctx.globalCompositeOperation = 'overlay'; ctx.globalAlpha = .05; ctx.fillStyle = pat; ctx.fillRect(-128, -128, W + 256, H + 256);
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
  }

  // ---------- Lueur sur la zone survolée ----------
  const hv = { a: 0, r: null, lt: 0 };
  function hover(ctx, t, rect) {
    const dt = Math.min(.1, Math.max(0, t - (hv.lt || t))); hv.lt = t;
    if (rect) { if (!hv.r || hv.a < .05) hv.r = rect.slice(); else { const k = 1 - Math.exp(-dt * 14); hv.r = hv.r.map((v, i) => v + (rect[i] - v) * k); } }
    hv.a += ((rect ? 1 : 0) - hv.a) * (1 - Math.exp(-dt * 10)); if (hv.a < .02 || !hv.r) return;
    const [x, y, w, h] = hv.r, cx = x + w / 2, cy = y + h / 2, A = hv.a, pulse = .75 + .25 * Math.sin(t * 3);
    ctx.save(); ctx.setTransform(cam.s, 0, 0, cam.s, W / 2 + cam.x - W / 2 * cam.s, H / 2 + cam.y - H / 2 * cam.s);
    ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(w, h) * .7); g.addColorStop(0, `rgba(255,226,160,${.14 * pulse * A})`); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.fillRect(x - w * .3, y - h * .3, w * 1.6, h * 1.6);
    ctx.globalCompositeOperation = 'source-over'; const c = Math.min(34, w * .25, h * .25), o = 6 * (1 - A) + 2 * Math.sin(t * 3);
    ctx.strokeStyle = `rgba(255,240,205,${.85 * A})`; ctx.lineWidth = 3.5; ctx.lineCap = 'round'; ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 8;
    [[x - o, y - o, 1, 1], [x + w + o, y - o, -1, 1], [x - o, y + h + o, 1, -1], [x + w + o, y + h + o, -1, -1]].forEach(([px, py, sx, sy]) => { ctx.beginPath(); ctx.moveTo(px, py + sy * c); ctx.lineTo(px, py); ctx.lineTo(px + sx * c, py); ctx.stroke(); });
    ctx.restore();
  }
  function ripple(ctx, x, y, age) {
    const p = Math.max(0, age) / .7, e = 1 - Math.pow(1 - p, 3);   // un clic peut dater d’après l’image en cours
    ctx.save(); ctx.setTransform(cam.s, 0, 0, cam.s, W / 2 + cam.x - W / 2 * cam.s, H / 2 + cam.y - H / 2 * cam.s);
    ctx.strokeStyle = `rgba(255,240,205,${.7 * (1 - p)})`; ctx.lineWidth = 4 * (1 - p) + 1; ctx.beginPath(); ctx.arc(x, y, 12 + e * 70, 0, TAU); ctx.stroke();
    ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(x, y, 0, x, y, 60); g.addColorStop(0, `rgba(255,230,170,${.35 * (1 - p)})`); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(x - 60, y - 60, 120, 120);
    ctx.restore();
  }
  window.FX = { camera, grade, bloom, particles, grain, hover, ripple, theme, reset() { const hs = document.getElementById('hs'); if (hs) hs.style.transform = ''; } };
})();
