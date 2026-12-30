// Jeux hors ligne, quatrième série : mini-golf, billard, yams, billes alignées, pousse-caisses, solitaire à billes,
// mahjong, jeu des différences, tranche-fruits et pluie de météores. Code, dessins, niveaux et règles écrits de zéro.
(() => {
  'use strict';
  // Pièces 3D (pieces.js) ; sans elles, chaque jeu garde son ancien dessin
  const P3 = window.Pieces || { pose: () => false, dalle: () => false, sol: () => false, bois: () => false, poseEmo: () => false, bille: () => false, url: () => '', emo: e => e, charge() {} }, emo = P3.emo;
  const A = window.Arcade; if (!A || !A.kit) return;
  const { add, T, X, u, esc, store, click, beep, rnd, shuffle, fmtT } = A.kit;
  const S = {
    strokes: T('Coups', 'Strokes', 'Gậy'), total: T('Total', 'Total', 'Tổng'), water: T('Dans l’eau ! +1 coup', 'In the water! +1 stroke', 'Rơi xuống nước! +1 gậy'),
    inHole: T('Dans le trou en {n} !', 'In the hole in {n}!', 'Vào lỗ sau {n} gậy!'), maxStrokes: T('Trop de coups : trou suivant', 'Too many strokes: next hole', 'Quá nhiều gậy: sang lỗ tiếp'),
    pullBack: T('Tire vers l’arrière puis lâche pour frapper', 'Pull back, then let go to strike', 'Kéo ngược lại rồi thả tay để đánh'),
    foul: T('Faute : la blanche est tombée', 'Foul: the cue ball dropped', 'Lỗi: bi cái rơi xuống lỗ'), shots: T('Coups', 'Shots', 'Lượt cơ'), again: T('Bien joué, rejoue !', 'Nice, play again!', 'Hay lắm, đánh tiếp!'),
    roll: T('Lancer', 'Roll', 'Gieo'), pick: T('Choisis une case pour marquer', 'Pick a box to score', 'Chọn một ô để ghi điểm'), hold: T('Touche les dés à garder, puis relance', 'Tap the dice to keep, then roll again', 'Chạm vào xúc xắc muốn giữ, rồi gieo lại'),
    bonus: T('Bonus (63+)', 'Bonus (63+)', 'Thưởng (63+)'), next: T('Suivantes', 'Next', 'Tiếp theo'),
    level: T('Niveau', 'Level', 'Màn'), restartLv: T('Recommencer', 'Restart', 'Làm lại'), allDone: T('Tous les niveaux sont réussis ! On recommence au premier.', 'Every level solved! Back to the first one.', 'Đã qua hết các màn! Quay lại màn đầu.'),
    pegLeft: T('Il reste {n} bille(s)', '{n} peg(s) left', 'Còn {n} viên bi'), pegPerfect: T('Parfait : une seule bille, au centre !', 'Perfect: a single peg, right in the middle!', 'Hoàn hảo: chỉ còn một viên, ngay chính giữa!'),
    hint: T('Indice', 'Hint', 'Gợi ý'), shuffled: T('Plus de paire libre : on mélange', 'No free pair left: shuffling', 'Hết cặp mở: xáo lại'), tiles: T('Tuiles', 'Tiles', 'Quân'),
    diffs: T('Différences', 'Differences', 'Điểm khác'), penalty: T('Raté : +5 s', 'Miss: +5 s', 'Sai: +5 giây'),
    lives: T('Vies', 'Lives', 'Mạng'), bomb: T('Boum ! Tu as tranché une bombe', 'Boom! You sliced a bomb', 'Bùm! Bạn chém trúng bom'), dropped: T('Trop de fruits sont tombés', 'Too many fruits dropped', 'Rơi mất quá nhiều trái cây'),
    swipe: T('Glisse le doigt pour trancher les fruits, évite les bombes', 'Swipe to slice the fruit, avoid the bombs', 'Vuốt để chém trái cây, tránh bom ra'),
    drag: T('Fais glisser le vaisseau ; il tire tout seul', 'Drag the ship; it fires by itself', 'Kéo phi thuyền; nó tự bắn'), shipHit: T('Touché !', 'Hit!', 'Trúng rồi!')
  };
  const L = (key, p) => { let s = X(S[key]); if (p) for (const n in p) s = s.split('{' + n + '}').join(p[n]); return s; };
  const PN = (p, ico) => ico[p - 1] + ' ' + u(p === 1 ? 'p1' : 'p2');
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const canvas = (k, ratio, max = 480) => {
    const cv = k.add('canvas', 'xcv');
    let W = Math.max(260, Math.min(max, k.width() - 24)); const room = Math.max(320, (window.innerHeight || 800) - 190);
    if (W * ratio > room) W = Math.max(240, Math.round(room / ratio));
    const H = Math.round(W * ratio), dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + 'px'; cv.style.height = H + 'px';
    const x = cv.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0);
    const pt = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; };
    return { cv, x, W, H, pt };
  };
  const ball3d = (x, cx, cy, r, col) => { if (window.Pieces && Pieces.bille(x, cx, cy, r, col)) return; const g = x.createRadialGradient(cx - r * .35, cy - r * .35, r * .1, cx, cy, r); g.addColorStop(0, '#fff'); g.addColorStop(.25, col); g.addColorStop(1, col); x.fillStyle = g; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); x.strokeStyle = '#0003'; x.lineWidth = 1.2; x.stroke(); };
  const loop = (k, fn) => { let last = 0; k.frame(t => { const dt = Math.min(.033, last ? (t - last) / 1000 : 0); last = t; fn(dt); }); };

  // ================= Mini-golf =================
  // Terrain de 100 × 140 unités. w : murs, water : eau (on revient au coup précédent), sand : sable (freine).
  const HOLES = [
    { s: [50, 125], c: [50, 22], par: 2, w: [] },
    { s: [50, 125], c: [50, 20], par: 2, w: [[28, 66, 44, 8]] },
    { s: [20, 125], c: [20, 20], par: 3, w: [[0, 64, 70, 8]] },
    { s: [80, 126], c: [18, 18], par: 3, w: [[0, 42, 68, 7], [32, 88, 68, 7]] },
    { s: [50, 128], c: [50, 16], par: 3, w: [], water: [[22, 52, 56, 34]] },
    { s: [50, 126], c: [50, 26], par: 2, w: [[18, 64, 14, 12], [68, 64, 14, 12], [43, 92, 14, 12]], sand: [[30, 14, 40, 26]] },
    { s: [86, 128], c: [14, 14], par: 4, w: [[0, 32, 62, 6], [38, 70, 62, 6], [0, 106, 62, 6]] },
    { s: [50, 126], c: [50, 22], par: 2, w: [[0, 70, 43, 6], [57, 70, 43, 6]] },
    { s: [50, 128], c: [50, 30], par: 3, w: [], water: [[18, 8, 64, 8], [18, 8, 8, 44], [74, 8, 8, 44]] }
  ];
  add({ id: 'golf', c: ['#8ae07a', '#2a7a3a'], name: T('Mini-golf', 'Mini Golf', 'Golf mini'), best: 'low', duo: true, net: true,
    help: T('Pose le doigt n’importe où, tire vers l’arrière comme un lance-pierre, puis lâche : la balle part dans l’autre sens, d’autant plus fort que tu as tiré loin. Fais entrer la balle dans le trou en un minimum de coups sur les 9 trous. L’eau te ramène au coup précédent avec un coup de pénalité ; le sable freine. À deux, chacun joue le trou à son tour : le plus petit total gagne.',
      'Put your finger anywhere, pull back like a slingshot, then let go: the ball goes the other way, harder the further you pulled. Sink the ball in as few strokes as possible over 9 holes. Water sends you back to your previous spot with a penalty stroke; sand slows the ball down. With two players, each plays the hole in turn: the lowest total wins.',
      'Đặt ngón tay ở bất kỳ đâu, kéo ngược lại như cái ná rồi thả: bóng bay theo hướng ngược lại, kéo càng xa đánh càng mạnh. Đưa bóng vào lỗ với ít gậy nhất qua 9 lỗ. Rơi xuống nước thì quay lại chỗ cũ và bị phạt một gậy; cát làm bóng chậm lại. Chơi hai người thì lần lượt đánh từng lỗ: tổng gậy ít hơn sẽ thắng.'),
    icon: '<rect x="6" y="6" width="88" height="88" rx="14" fill="#3aa84a"/><rect x="6" y="40" width="88" height="14" fill="#ffffff14"/><rect x="18" y="52" width="40" height="8" fill="#8a5a2a"/><circle cx="66" cy="30" r="6" fill="#1a2a1a"/><path d="M66 30V8" stroke="#eee" stroke-width="2.5"/><path d="M66 8l14 4-14 4z" fill="#e8403a"/><circle cx="40" cy="78" r="6" fill="#fff"/><path d="M40 78L58 40" stroke="#fff" stroke-width="2" stroke-dasharray="3 4"/>',
    init(k) {
      const duo = k.duo(), { cv, x, W, H, pt } = canvas(k, 1.4, 420), s = W / 100, BR = 1.7, CR = 2.8, NP = duo ? 2 : 1, ICO = ['⚪', '🔴'];
      const cards = [Array(9).fill(0), Array(9).fill(0)], tot = p => cards[p].reduce((a, b) => a + b, 0);
      let hole = 0, pl = 0, strokes = 0, ball, lastPos, aim = null, over = false, sinking = 0, endMsg = '', lk = null;
      // En ligne : l'hôte fait rouler la balle ; l'invité (joueur 2) envoie ses tirs et affiche l'état reçu
      const net = k.net(), G = !!net && net.me === 2, toast = t => { k.toast(t); if (lk && lk.host) lk.send({ ts: t }); };
      const status = () => { const h = HOLES[hole]; k.stat(`⛳ ${hole + 1}/9 · Par ${h.par} · ${L('strokes')} <b>${strokes}</b>`);
        k.side(duo ? `${ICO[0]} ${tot(0)} – ${tot(1)} ${ICO[1]} · ${u('turnOf', { x: PN(pl + 1, ICO) })}` : `${L('total')} <b>${tot(0)}</b>`); };
      const start = () => { const h = HOLES[hole]; ball = { x: h.s[0], y: h.s[1], vx: 0, vy: 0, in: false }; lastPos = [ball.x, ball.y]; strokes = 0; aim = null; status(); };
      const inR = (px, py, [rx, ry, rw, rh]) => px >= rx && px <= rx + rw && py >= ry && py <= ry + rh;
      const still = () => !ball.vx && !ball.vy && !ball.in;
      k.on(cv, 'pointerdown', e => { if (over || !still() || k.busy() || (net && pl !== net.me - 1)) return; e.preventDefault(); const [px, py] = pt(e); aim = { x0: px / s, y0: py / s, x: px / s, y: py / s }; });
      k.on(window, 'pointermove', e => { if (aim) { const [px, py] = pt(e); aim.x = px / s; aim.y = py / s; } });
      k.on(window, 'pointerup', () => { if (!aim) return; const dx = aim.x0 - aim.x, dy = aim.y0 - aim.y, d = Math.hypot(dx, dy); aim = null; if (d < 3) return;
        const p = Math.min(d, 40) / 40, sp = 25 + p * 150; if (G) { lk.send({ sh: [dx / d * sp, dy / d * sp] }); beep(300 + p * 300, .05, 'triangle', .05); return; } shoot(dx / d * sp, dy / d * sp); });
      function shoot(vx, vy) { const p = (Math.hypot(vx, vy) - 25) / 150; ball.vx = vx; ball.vy = vy; lastPos = [ball.x, ball.y]; strokes++; beep(300 + p * 300, .05, 'triangle', .05); status(); }
      const holeDone = () => { cards[pl][hole] = strokes; ball.in = false;
        if (pl + 1 < NP) { pl++; start(); return; } pl = 0;
        if (hole < 8) { hole++; start(); return; }
        over = true; const par = HOLES.reduce((a, h) => a + h.par, 0);
        if (duo) { const a = tot(0), b = tot(1); endMsg = a !== b ? `${u('winsP', { x: PN(a < b ? 1 : 2, ICO) })} (${a}–${b})` : u('draw'); if (lk) lk.send({ end: [a !== b, endMsg] }); k.end(a !== b ? true : null, endMsg); }
        else k.end(true, `${L('total')} ${tot(0)} · Par ${par}`, false, tot(0)); };
      const wallHit = ([rx, ry, rw, rh]) => { const cx = clamp(ball.x, rx, rx + rw), cy = clamp(ball.y, ry, ry + rh), dx = ball.x - cx, dy = ball.y - cy, d = Math.hypot(dx, dy); if (d >= BR || !d) return;
        const nx = dx / d, ny = dy / d; ball.x = cx + nx * BR; ball.y = cy + ny * BR; const dot = ball.vx * nx + ball.vy * ny; if (dot < 0) { ball.vx -= 1.8 * dot * nx; ball.vy -= 1.8 * dot * ny; beep(500, .02, 'square', .02); } };
      const step = dt => { const h = HOLES[hole];
        if (ball.in) { sinking -= dt; if (sinking <= 0) { toast(L('inHole', { n: strokes })); holeDone(); } return; }
        const sp = Math.hypot(ball.vx, ball.vy); if (!sp) return; const n = Math.max(1, Math.ceil(sp * dt / (BR * .5)));
        for (let i = 0; i < n; i++) { ball.x += ball.vx * dt / n; ball.y += ball.vy * dt / n;
          if (ball.x < BR) { ball.x = BR; ball.vx = Math.abs(ball.vx) * .8; } if (ball.x > 100 - BR) { ball.x = 100 - BR; ball.vx = -Math.abs(ball.vx) * .8; }
          if (ball.y < BR) { ball.y = BR; ball.vy = Math.abs(ball.vy) * .8; } if (ball.y > 140 - BR) { ball.y = 140 - BR; ball.vy = -Math.abs(ball.vy) * .8; }
          h.w.forEach(wallHit);
          if (Math.hypot(ball.x - h.c[0], ball.y - h.c[1]) < CR && Math.hypot(ball.vx, ball.vy) < 75) { ball.in = true; ball.x = h.c[0]; ball.y = h.c[1]; ball.vx = ball.vy = 0; sinking = .9; beep(880, .1, 'triangle', .05); k.later(() => beep(1320, .12, 'triangle', .05), 120); return; }
          if ((h.water || []).some(r => inR(ball.x, ball.y, r))) { beep(200, .2, 'sine', .05); toast(L('water')); strokes++; ball.x = lastPos[0]; ball.y = lastPos[1]; ball.vx = ball.vy = 0; status(); return; } }
        const f = Math.pow((h.sand || []).some(r => inR(ball.x, ball.y, r)) ? .03 : .45, dt); ball.vx *= f; ball.vy *= f;
        if (Math.hypot(ball.vx, ball.vy) < 2.5) { ball.vx = ball.vy = 0; if (strokes >= 10) { toast(L('maxStrokes')); holeDone(); } } };
      const rect = (r, f) => { x.fillStyle = f; x.fillRect(r[0] * s, r[1] * s, r[2] * s, r[3] * s); };
      const draw = () => { const h = HOLES[hole]; if (!Fonds.pose(x, 'golf', 0, 0, W, H)) { { const g = x.createRadialGradient(W * .4, H * .3, 10, W / 2, H / 2, H * .8); g.addColorStop(0, '#6fd45e'); g.addColorStop(1, '#2f9a44'); x.fillStyle = g; } x.fillRect(0, 0, W, H); x.fillStyle = '#ffffff16'; for (let i = 0; i < 14; i += 2) x.fillRect(0, i * 10 * s, W, 10 * s); }
        (h.sand || []).forEach(r => { if (!Fonds.tex(x, 'sable', r[0] * s, r[1] * s, r[2] * s, r[3] * s, W * .5)) { rect(r, '#e8d49a'); x.fillStyle = '#c8b47a'; for (let i = 0; i < 30; i++) x.fillRect((r[0] + (i * 37 % r[2])) * s, (r[1] + (i * 53 % r[3])) * s, 2, 2); } });
        (h.water || []).forEach(r => { if (!Fonds.tex(x, 'eau', r[0] * s, r[1] * s, r[2] * s, r[3] * s, W * .45, Math.sin(performance.now() / 1900) * 5, performance.now() / 160)) { rect(r, '#3a8ae8'); x.strokeStyle = '#ffffff55'; x.lineWidth = 1.5; for (let yy = r[1] + 4; yy < r[1] + r[3]; yy += 6) { x.beginPath(); x.moveTo((r[0] + 2) * s, yy * s); x.lineTo((r[0] + Math.min(r[2] - 2, 10)) * s, yy * s); x.stroke(); } } });
        h.w.forEach(r => { x.fillStyle = '#0003'; x.fillRect(r[0] * s + 3, r[1] * s + 5, r[2] * s, r[3] * s); if (P3.dalle(x, 'tuile', r[0] * s, r[1] * s, r[2] * s, r[3] * s, { col: '#c98a4e', b: 6 })) return; rect(r, '#9a6a3a'); x.strokeStyle = '#5a3a1a'; x.lineWidth = 2; x.strokeRect(r[0] * s + 1, r[1] * s + 1, r[2] * s - 2, r[3] * s - 2); });
        x.strokeStyle = '#8a5a2a'; x.lineWidth = 6; x.strokeRect(3, 3, W - 6, H - 6);
        const cx = h.c[0] * s, cy = h.c[1] * s; x.fillStyle = '#1a2a1a'; x.beginPath(); x.arc(cx, cy, CR * s, 0, 7); x.fill();
        if (!P3.pose(x, 'drapeau', cx + 4 * s, cy - 7 * s, 16 * s, 16 * s)) { x.strokeStyle = '#eee'; x.lineWidth = 2; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx, cy - 12 * s); x.stroke(); x.fillStyle = '#e8403a'; x.beginPath(); x.moveTo(cx, cy - 12 * s); x.lineTo(cx + 7 * s, cy - 10 * s); x.lineTo(cx, cy - 8 * s); x.fill(); }
        if (aim) { const dx = aim.x0 - aim.x, dy = aim.y0 - aim.y, d = Math.hypot(dx, dy); if (d > 3) { const p = Math.min(d, 40) / 40, l = 8 + p * 40;
          x.strokeStyle = `hsl(${120 - p * 120},90%,60%)`; x.lineWidth = 3; x.setLineDash([5, 5]); x.beginPath(); x.moveTo(ball.x * s, ball.y * s); x.lineTo((ball.x + dx / d * l) * s, (ball.y + dy / d * l) * s); x.stroke(); x.setLineDash([]); } }
        if (!ball.in || sinking > .6) { x.fillStyle = '#0003'; x.beginPath(); x.arc(ball.x * s + 2, ball.y * s + 3, BR * s, 0, 7); x.fill(); P3.pose(x, 'golf', ball.x * s, ball.y * s, BR * s * 2.1, 0, duo && pl ? { col: '#ff9a8a' } : {}) || ball3d(x, ball.x * s, ball.y * s, BR * s, duo && pl ? '#ff9a8a' : '#ffffff'); } };
      const q = v => Math.round(v * 100) / 100;
      lk = k.live({ hz: 12, snap: () => ({ h: hole, pl, st: strokes, c: cards, b: [q(ball.x), q(ball.y), q(ball.vx), q(ball.vy), ball.in ? 1 : 0], sk: sinking }),
        load: v => { if (v.h !== hole) { hole = v.h; start(); } pl = v.pl; strokes = v.st; cards[0] = v.c[0]; cards[1] = v.c[1]; Object.assign(ball, { x: v.b[0], y: v.b[1], vx: v.b[2], vy: v.b[3], in: !!v.b[4] }); sinking = v.sk; status(); },
        event: v => { if (v.sh) { if (!G && pl === 1 && still() && !over) shoot(v.sh[0], v.sh[1]); } else if (v.ts) k.toast(v.ts); else if (v.end && !over) { over = true; k.end(v.end[0] ? true : null, v.end[1]); } } });
      // Invité : la balle avance entre deux images reçues, sans rebonds (l'hôte corrige aussitôt)
      const gstep = dt => { if (ball.in) { sinking -= dt; return; } ball.x += ball.vx * dt; ball.y += ball.vy * dt; const f = Math.pow(.45, dt); ball.vx *= f; ball.vy *= f; };
      loop(k, dt => { if (G) { if (!over) gstep(dt); } else if (!over && !k.busy()) step(dt); draw(); });
      start(); k.toast(L('pullBack'));
    } });

  // ================= Billard =================
  add({ id: 'pool', c: ['#3ac87a', '#0e4a3a'], name: T('Billard', 'Pool', 'Bi-a'), best: 'low', duo: true, net: true,
    help: T('Pose le doigt sur la table, tire vers l’arrière puis lâche pour frapper la bille blanche : le trait montre où elle va et quelle bille elle touchera. Fais tomber les 10 billes de couleur dans les poches. Seul : en un minimum de coups. À deux : chaque bille rapporte un point et on rejoue tant qu’on en fait tomber ; si la blanche tombe, c’est au tour de l’autre.',
      'Put your finger on the table, pull back and let go to strike the white ball: the line shows where it goes and which ball it will hit. Pot all 10 coloured balls. Alone: in as few shots as possible. With two players: each ball is a point and you keep playing as long as you pot; if the white ball drops, it’s the other player’s turn.',
      'Đặt ngón tay lên bàn, kéo ngược lại rồi thả để đánh bi cái: đường kẻ cho thấy bi đi đâu và sẽ chạm bi nào. Đưa hết 10 bi màu xuống lỗ. Chơi một mình: càng ít cơ càng tốt. Chơi hai người: mỗi bi một điểm, vào bi thì được đánh tiếp; bi cái rơi xuống lỗ thì đến lượt người kia.'),
    icon: '<rect x="6" y="6" width="88" height="88" rx="12" fill="#6a3a1a"/><rect x="14" y="14" width="72" height="72" rx="4" fill="#1a8a5a"/><circle cx="16" cy="16" r="6" fill="#111"/><circle cx="84" cy="16" r="6" fill="#111"/><circle cx="16" cy="84" r="6" fill="#111"/><circle cx="84" cy="84" r="6" fill="#111"/><circle cx="50" cy="30" r="6" fill="#f6c82a"/><circle cx="44" cy="40" r="6" fill="#3a6ae8"/><circle cx="56" cy="40" r="6" fill="#e8403a"/><circle cx="50" cy="70" r="6" fill="#fff"/><path d="M50 76l10 14" stroke="#d8b070" stroke-width="3"/>',
    init(k) {
      const duo = k.duo(), { cv, x, W, H, pt } = canvas(k, 1.75, 400), r = W * .033, M = W * .07, PR = r * 1.9, ICO = ['🟡', '🔴'];
      const COLS = ['#f6c82a', '#3a6ae8', '#e8403a', '#8a4ac8', '#ff8a2a', '#2a9a4a', '#8a2a2a', '#222', '#ff7ab0', '#3ac8c8'];
      const pockets = [[M, M], [W - M, M], [M - 3, H / 2], [W - M + 3, H / 2], [M, H - M], [W - M, H - M]];
      const cue = { x: W / 2, y: H * .76, vx: 0, vy: 0, n: 0, on: true }, balls = [];
      let num = 1; for (let row = 0; row < 4; row++) for (let i = 0; i <= row; i++) balls.push({ x: W / 2 + (i - row / 2) * r * 2.05, y: H * .32 - row * r * 1.8, vx: 0, vy: 0, n: num++, on: true });
      let aim = null, rolling = false, potted = [], foul = false, shots = 0, pl = 0, over = false, lk = null; const sc = [0, 0];
      // En ligne : l'hôte fait rouler les billes ; l'invité (joueur 2) envoie ses coups et affiche l'état reçu
      const net = k.net(), G = !!net && net.me === 2, toast = t => { k.toast(t); if (lk && lk.host) lk.send({ ts: t }); };
      const all = () => [cue, ...balls].filter(b => b.on);
      const status = () => { const left = balls.filter(b => b.on).length; k.stat(duo ? `${ICO[0]} <b>${sc[0]}</b> – <b>${sc[1]}</b> ${ICO[1]}${over ? '' : ' · ' + u('turnOf', { x: PN(pl + 1, ICO) })}` : `${L('shots')} <b>${shots}</b> · 🎱 ${left}`); };
      const pot = b => { b.on = false; b.vx = b.vy = 0; beep(220, .12, 'sine', .05); if (b === cue) foul = true; else potted.push(b.n); };
      const settle = () => { rolling = false;
        if (foul) { toast(L('foul')); cue.on = true; cue.vx = cue.vy = 0; cue.x = W / 2; cue.y = H * .76; while (balls.some(b => b.on && Math.hypot(b.x - cue.x, b.y - cue.y) < 2.2 * r)) cue.y -= r; if (!duo) shots++; }
        if (duo) { sc[pl] += potted.length; if (!potted.length || foul) pl = 1 - pl; else toast(L('again')); }
        potted = []; foul = false; status();
        if (!balls.some(b => b.on)) { over = true; if (duo) { const em = sc[0] !== sc[1] ? `${u('winsP', { x: PN(sc[0] > sc[1] ? 1 : 2, ICO) })} (${sc[0]}–${sc[1]})` : u('draw'); if (lk) lk.send({ end: [sc[0] !== sc[1], em] }); k.later(() => k.end(sc[0] !== sc[1] ? true : null, em), 500); }
          else k.later(() => k.end(true, `${L('shots')} : ${shots}`, false, shots), 500); } };
      k.on(cv, 'pointerdown', e => { if (over || rolling || k.busy() || (net && pl !== net.me - 1)) return; e.preventDefault(); const [px, py] = pt(e); aim = { x0: px, y0: py, x: px, y: py }; });
      k.on(window, 'pointermove', e => { if (aim) { const [px, py] = pt(e); aim.x = px; aim.y = py; } });
      k.on(window, 'pointerup', () => { if (!aim) return; const dx = aim.x0 - aim.x, dy = aim.y0 - aim.y, d = Math.hypot(dx, dy); aim = null; if (d < 8) return;
        const p = Math.min(d, W * .45) / (W * .45), sp = H * (.3 + p * 2.6); beep(180 + p * 200, .05, 'triangle', .06); if (G) { lk.send({ sh: [dx / d * sp / W, dy / d * sp / W] }); return; } cue.vx = dx / d * sp; cue.vy = dy / d * sp; rolling = true; if (!duo) shots++; status(); });
      const step = dt => { const bs = all(), maxv = Math.max(0, ...bs.map(b => Math.hypot(b.vx, b.vy))); if (!maxv) { if (rolling) settle(); return; }
        const n = Math.max(1, Math.ceil(maxv * dt / (r * .4)));
        for (let it = 0; it < n; it++) { const h = dt / n;
          for (const b of bs) { if (!b.on) continue; b.x += b.vx * h; b.y += b.vy * h;
            for (const [px, py] of pockets) if (Math.hypot(b.x - px, b.y - py) < PR) { pot(b); break; } if (!b.on) continue;
            if (b.x < M + r) { b.x = M + r; b.vx = Math.abs(b.vx) * .85; } if (b.x > W - M - r) { b.x = W - M - r; b.vx = -Math.abs(b.vx) * .85; }
            if (b.y < M + r) { b.y = M + r; b.vy = Math.abs(b.vy) * .85; } if (b.y > H - M - r) { b.y = H - M - r; b.vy = -Math.abs(b.vy) * .85; } }
          for (let i = 0; i < bs.length; i++) for (let j = i + 1; j < bs.length; j++) { const a = bs[i], b = bs[j]; if (!a.on || !b.on) continue; const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy); if (d >= 2 * r || !d) continue;
            const nx = dx / d, ny = dy / d, ov = (2 * r - d) / 2; a.x -= nx * ov; a.y -= ny * ov; b.x += nx * ov; b.y += ny * ov;
            const rv = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny; if (rv > 0) { const im = rv * .97; a.vx -= im * nx; a.vy -= im * ny; b.vx += im * nx; b.vy += im * ny; if (rv > 40) beep(700 + rnd(300), .02, 'triangle', Math.min(.05, rv / 9000)); } } }
        const f = Math.pow(.5, dt); for (const b of bs) { b.vx *= f; b.vy *= f; if (Math.hypot(b.vx, b.vy) < 5) b.vx = b.vy = 0; } };
      // Trajectoire : jusqu'à la première bille touchée (ou la bande), avec la direction que prendra la bille visée.
      const guide = (dx, dy) => { let best = Infinity, hitB = null;
        for (const b of balls) { if (!b.on) continue; const fx = b.x - cue.x, fy = b.y - cue.y, t = fx * dx + fy * dy; if (t <= 0) continue; const perp = fx * fx + fy * fy - t * t, rr = 4 * r * r; if (perp > rr) continue; const th = t - Math.sqrt(rr - perp); if (th < best) { best = th; hitB = b; } }
        const tx = dx > 0 ? (W - M - r - cue.x) / dx : dx < 0 ? (M + r - cue.x) / dx : Infinity, ty = dy > 0 ? (H - M - r - cue.y) / dy : dy < 0 ? (M + r - cue.y) / dy : Infinity, wall = Math.min(tx, ty);
        return hitB && best < wall ? { t: best, b: hitB } : { t: wall, b: null }; };
      const draw = () => { if (!Fonds.pose(x, 'billard', 0, 0, W, H)) { x.fillStyle = '#6a3a1a'; x.fillRect(0, 0, W, H); P3.bois(x, 0, 0, W, H, 0); x.fillStyle = '#4a1a0466'; x.fillRect(0, 0, W, H); { const g = x.createRadialGradient(W / 2, H * .4, 10, W / 2, H / 2, H * .7); g.addColorStop(0, '#2fc283'); g.addColorStop(1, '#0f7046'); x.fillStyle = g; } x.fillRect(M * .55, M * .55, W - M * 1.1, H - M * 1.1);
        x.strokeStyle = '#0e6a42'; x.lineWidth = 3; x.strokeRect(M, M, W - 2 * M, H - 2 * M); x.fillStyle = '#ffffff22'; x.beginPath(); x.arc(W / 2, H * .76, 3, 0, 7); x.fill();
        pockets.forEach(([px, py]) => { x.fillStyle = '#111'; x.beginPath(); x.arc(px, py, PR * .9, 0, 7); x.fill(); }); }
        if (aim && !rolling) { const dx = aim.x0 - aim.x, dy = aim.y0 - aim.y, d = Math.hypot(dx, dy); if (d > 8) { const ux = dx / d, uy = dy / d, g = guide(ux, uy), ex = cue.x + ux * g.t, ey = cue.y + uy * g.t, p = Math.min(d, W * .45) / (W * .45);
          x.strokeStyle = '#ffffffaa'; x.lineWidth = 2; x.setLineDash([6, 5]); x.beginPath(); x.moveTo(cue.x, cue.y); x.lineTo(ex, ey); x.stroke(); x.setLineDash([]);
          if (g.b) { x.strokeStyle = '#ffffffcc'; x.beginPath(); x.arc(ex, ey, r, 0, 7); x.stroke(); const nx = g.b.x - ex, ny = g.b.y - ey, nd = Math.hypot(nx, ny) || 1; x.strokeStyle = '#ffe46a'; x.beginPath(); x.moveTo(g.b.x, g.b.y); x.lineTo(g.b.x + nx / nd * r * 4, g.b.y + ny / nd * r * 4); x.stroke(); }
          x.strokeStyle = '#d8b070'; x.lineWidth = r * .55; x.lineCap = 'round'; const back = r * 1.4 + p * r * 5; x.beginPath(); x.moveTo(cue.x - ux * back, cue.y - uy * back); x.lineTo(cue.x - ux * (back + W * .45), cue.y - uy * (back + W * .45)); x.stroke(); x.lineCap = 'butt'; } }
        all().forEach(b => { x.fillStyle = '#0003'; x.beginPath(); x.arc(b.x + 2, b.y + 3, r, 0, 7); x.fill(); ball3d(x, b.x, b.y, r, b.n ? COLS[b.n - 1] : '#fffaf0');
          if (b.n) { x.fillStyle = '#fff'; x.beginPath(); x.arc(b.x, b.y, r * .48, 0, 7); x.fill(); x.fillStyle = '#222'; x.font = `700 ${Math.round(r * .75)}px Be Vietnam Pro, Segoe UI, system-ui, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(b.n, b.x, b.y + 1); } }); };
      const q = v => Math.round(v * 1e4) / 1e4, bl = [cue, ...balls];
      lk = k.live({ hz: 12, snap: () => ({ b: bl.map(b => [q(b.x / W), q(b.y / W), q(b.vx / W), q(b.vy / W), b.on ? 1 : 0]), ro: rolling ? 1 : 0, pl, sc }),
        load: v => { v.b.forEach((z, i) => Object.assign(bl[i], { x: z[0] * W, y: z[1] * W, vx: z[2] * W, vy: z[3] * W, on: !!z[4] })); rolling = !!v.ro; pl = v.pl; sc[0] = v.sc[0]; sc[1] = v.sc[1]; status(); },
        event: v => { if (v.sh) { if (!G && pl === 1 && !rolling && !over) { cue.vx = v.sh[0] * W; cue.vy = v.sh[1] * W; rolling = true; status(); } } else if (v.ts) k.toast(v.ts); else if (v.end && !over) { over = true; k.later(() => k.end(v.end[0] ? true : null, v.end[1]), 500); } } });
      // Invité : les billes avancent entre deux images reçues, sans chocs (l'hôte corrige aussitôt)
      const gstep = dt => { const f = Math.pow(.5, dt); bl.forEach(b => { if (!b.on) return; b.x += b.vx * dt; b.y += b.vy * dt; b.vx *= f; b.vy *= f; }); };
      loop(k, dt => { if (G) { if (!over) gstep(dt); } else if (!over && !k.busy()) step(dt); draw(); });
      status(); k.toast(L('pullBack'));
    } });

  // ================= Yams =================
  const YC = ['1', '2', '3', '4', '5', '6', 'brelan', 'carre', 'full', 'petite', 'grande', 'yams', 'chance'];
  const YN = { brelan: T('Brelan', 'Three of a kind', 'Bộ ba'), carre: T('Carré', 'Four of a kind', 'Tứ quý'), full: T('Full', 'Full house', 'Cù lũ'), petite: T('Petite suite', 'Small straight', 'Sảnh nhỏ'), grande: T('Grande suite', 'Large straight', 'Sảnh lớn'), yams: T('Yams', 'Five of a kind', 'Ngũ quý'), chance: T('Chance', 'Chance', 'Cơ hội') };
  const ycount = d => { const c = Array(7).fill(0); d.forEach(v => c[v]++); return c; };
  const yscore = (cat, d) => { const c = ycount(d), sum = d.reduce((a, b) => a + b, 0), has = s => s.every(v => c[v]);
    if (/^[1-6]$/.test(cat)) return c[+cat] * +cat;
    if (cat === 'brelan') return c.some(n => n >= 3) ? sum : 0; if (cat === 'carre') return c.some(n => n >= 4) ? sum : 0;
    if (cat === 'full') return c.includes(3) && c.includes(2) ? 25 : 0; if (cat === 'petite') return has([1, 2, 3, 4]) || has([2, 3, 4, 5]) || has([3, 4, 5, 6]) ? 30 : 0;
    if (cat === 'grande') return has([1, 2, 3, 4, 5]) || has([2, 3, 4, 5, 6]) ? 40 : 0; if (cat === 'yams') return c.includes(5) ? 50 : 0; return sum; };
  const PIPS = { 1: [[50, 50]], 2: [[28, 28], [72, 72]], 3: [[28, 28], [50, 50], [72, 72]], 4: [[28, 28], [72, 28], [28, 72], [72, 72]], 5: [[28, 28], [72, 28], [50, 50], [28, 72], [72, 72]], 6: [[28, 26], [72, 26], [28, 50], [72, 50], [28, 74], [72, 74]] };
  const dieSvg = v => v ? `<svg viewBox="0 0 100 100"><image href="decors3d/pieces/de${v}.webp" width="100" height="100"/></svg>` : `<svg viewBox="0 0 100 100"><rect x="4" y="4" width="92" height="92" rx="18" fill="#fffaf0"/>${(PIPS[v] || []).map(([a, b]) => `<circle cx="${a}" cy="${b}" r="9" fill="${v === 1 ? '#d8303a' : '#2a2030'}"/>`).join('')}</svg>`;
  add({ id: 'yams', c: ['#ff9a6a', '#8a2ad0'], name: T('Yams', 'Five Dice', 'Xúc xắc Yams'), best: 'high', duo: true, net: true, nets: ['🙂', '😀'],
    help: T('À chaque tour, lance les 5 dés jusqu’à trois fois ; entre deux lancers, touche les dés que tu veux garder. Puis choisis une case libre de ta colonne pour marquer : les 1 à 6 (somme des dés de cette valeur, +35 de bonus si tu atteins 63), brelan et carré (somme des 5 dés), full (25), petite suite de 4 (30), grande suite de 5 (40), yams = 5 dés pareils (50), chance (somme). Après 13 tours, le plus gros total gagne.',
      'Each turn, roll the 5 dice up to three times; between rolls, tap the dice you want to keep. Then pick a free box in your column to score: 1 to 6 (sum of dice showing that value, +35 bonus if you reach 63), three and four of a kind (sum of all 5 dice), full house (25), small straight of 4 (30), large straight of 5 (40), five of a kind (50), chance (sum). After 13 turns, the highest total wins.',
      'Mỗi lượt, gieo 5 xúc xắc tối đa ba lần; giữa các lần gieo, chạm vào những con muốn giữ. Rồi chọn một ô trống trong cột của mình để ghi điểm: 1 đến 6 (tổng các mặt có giá trị đó, thưởng +35 nếu đạt 63), bộ ba và tứ quý (tổng cả 5 con), cù lũ (25), sảnh nhỏ 4 con (30), sảnh lớn 5 con (40), ngũ quý = 5 con giống nhau (50), cơ hội (tổng). Sau 13 lượt, ai nhiều điểm hơn sẽ thắng.'),
    icon: '<rect x="6" y="6" width="88" height="88" rx="14" fill="#5a2a8a"/><g transform="rotate(-12 34 40)"><rect x="14" y="20" width="40" height="40" rx="8" fill="#fffaf0"/><circle cx="24" cy="30" r="4" fill="#2a2030"/><circle cx="34" cy="40" r="4" fill="#2a2030"/><circle cx="44" cy="50" r="4" fill="#2a2030"/></g><g transform="rotate(10 64 64)"><rect x="44" y="44" width="40" height="40" rx="8" fill="#fffaf0"/><circle cx="54" cy="54" r="4" fill="#2a2030"/><circle cx="74" cy="54" r="4" fill="#2a2030"/><circle cx="64" cy="64" r="4" fill="#2a2030"/><circle cx="54" cy="74" r="4" fill="#2a2030"/><circle cx="74" cy="74" r="4" fill="#2a2030"/></g>',
    init(k) {
      const duo = k.duo(), ICO = ['🙂', duo ? '😀' : '🤖'], names = duo ? [u('p1'), u('p2')] : [u('you'), u('cpu')];
      const sheet = [{}, {}]; let pl = 0, dice = [0, 0, 0, 0, 0], held = [false, false, false, false, false], rolls = 0, busy = false, over = false;
      const top = k.add('div', 'kyd'), btn = k.add('div', 'kyb'), tab = k.add('div', 'kyt');
      const upper = p => YC.slice(0, 6).reduce((a, c) => a + (sheet[p][c] || 0), 0), bonus = p => upper(p) >= 63 ? 35 : 0;
      const total = p => YC.reduce((a, c) => a + (sheet[p][c] || 0), 0) + bonus(p);
      const label = c => /^[1-6]$/.test(c) ? `<span class="kydi">${dieSvg(+c)}</span>` : esc(X(YN[c]));
      const human = () => !over && !busy && (duo || pl === 0);
      const render = () => {
        top.innerHTML = dice.map((v, i) => `<button data-d="${i}" class="${held[i] ? 'on' : ''}${!v ? ' kyz' : ''}" aria-label="${v || '?'}">${v ? dieSvg(v) : dieSvg(0)}</button>`).join('');
        btn.innerHTML = `<button class="abtn gold" data-roll ${!human() || rolls >= 3 ? 'disabled' : ''}>🎲 ${esc(L('roll'))} (${3 - rolls})</button>`;
        let h = `<table><tr><th></th>${names.map((n, p) => `<th class="${p === pl && !over ? 'on' : ''}">${ICO[p]} ${esc(n)}</th>`).join('')}</tr>`;
        YC.forEach((c, i) => { h += `<tr><td>${label(c)}</td>` + [0, 1].map(p => { const v = sheet[p][c], can = v == null && p === pl && rolls > 0 && human();
          return `<td${can ? ` data-c="${c}" class="kyp"` : ''}>${v != null ? v : can ? yscore(c, dice) : ''}</td>`; }).join('') + '</tr>';
          if (i === 5) h += `<tr class="kysub"><td>${esc(L('bonus'))}</td>${[0, 1].map(p => `<td>${bonus(p) || `${upper(p)}/63`}</td>`).join('')}</tr>`; });
        h += `<tr class="kysub"><td>${esc(L('total'))}</td>${[0, 1].map(p => `<td><b>${total(p)}</b></td>`).join('')}</tr></table>`; tab.innerHTML = h;
        k.stat(over ? '' : duo ? u('turnOf', { x: ICO[pl] + ' ' + names[pl] }) : pl === 0 ? (rolls ? L(rolls < 3 ? 'hold' : 'pick') : u('yourTurn')) : u('thinking')); };
      const roll = () => { dice = dice.map((v, i) => held[i] && v ? v : 1 + Math.floor(k.rand() * 6)); rolls++; [0, 60, 120].forEach(t => k.later(() => beep(300 + rnd(400), .03, 'square', .02), t)); render(); };
      const score = c => { sheet[pl][c] = yscore(c, dice); beep(660, .08, 'triangle', .05); dice = [0, 0, 0, 0, 0]; held = held.map(() => false); rolls = 0;
        if (YC.every(cc => sheet[0][cc] != null && sheet[1][cc] != null)) return finish();
        pl = 1 - pl; render(); if (!duo && pl === 1) cpu(); };
      const finish = () => { over = true; render(); const a = total(0), b = total(1);
        if (duo) return k.later(() => k.end(a !== b ? true : null, a !== b ? `${u('winsP', { x: ICO[a > b ? 0 : 1] + ' ' + names[a > b ? 0 : 1] })} (${a}–${b})` : u('draw')), 500);
        k.high(a); k.later(() => k.end(a > b ? true : a < b ? false : null, `${ICO[0]} ${a} – ${b} ${ICO[1]}`), 500); };
      // L'ordinateur : garde les dés les plus nombreux (ou une suite), puis choisit la case la plus intéressante.
      const open = c => sheet[1][c] == null;
      const cpuHold = () => { const c = ycount(dice), s = new Set(dice);
        for (const seq of [[1, 2, 3, 4, 5], [2, 3, 4, 5, 6], [3, 4, 5, 6], [2, 3, 4, 5], [1, 2, 3, 4]]) { const have = seq.filter(v => s.has(v)); if (have.length >= 4 && (open('grande') || open('petite'))) { const keep = new Set(have); held = dice.map(v => { if (keep.has(v)) { keep.delete(v); return true; } return false; }); return; } }
        let best = 0, bn = 0; for (let v = 6; v >= 1; v--) if (c[v] > bn) { bn = c[v]; best = v; }
        const pairs = [1, 2, 3, 4, 5, 6].filter(v => c[v] === 2); if (open('full') && pairs.length === 2) { held = dice.map(v => c[v] === 2); return; }
        held = dice.map(v => v === best && (bn >= 2 || v >= 5)); };
      const cpuPick = () => { let bc = null, bv = -1e9;
        YC.forEach(c => { if (!open(c)) return; const sc = yscore(c, dice); let v;
          if (/^[1-6]$/.test(c)) v = sc - +c * 3 + (ycount(dice)[+c] >= 3 ? 6 : 0); else if (c === 'chance') v = sc - 24; else if (c === 'yams') v = sc ? 80 : -9; else if (c === 'brelan') v = sc - 20; else if (c === 'carre') v = sc ? sc - 10 : -7; else v = sc || -11;
          if (v > bv) { bv = v; bc = c; } }); return bc; };
      const cpu = () => { busy = true; render(); let n = 0;
        const turn = () => { held = n ? held : held.map(() => false); roll(); n++;
          const done = YC.some(c => open(c) && ((c === 'yams' || c === 'grande' || c === 'full') && yscore(c, dice))) || n >= 3;
          if (done) k.later(() => { busy = false; score(cpuPick()); }, 900); else { cpuHold(); render(); k.later(turn, 900); } };
        k.later(turn, 600); };
      k.on(top, 'click', e => { const b = e.target.closest('[data-d]'); if (!b || !human() || !rolls || rolls >= 3) return; held[+b.dataset.d] = !held[+b.dataset.d]; click(); render(); });
      k.on(btn, 'click', e => { if (e.target.closest('[data-roll]') && human() && rolls < 3) roll(); });
      k.on(tab, 'click', e => { const c = e.target.closest('[data-c]'); if (c && human() && rolls) score(c.dataset.c); });
      render(); k.relay(() => pl + 1, () => !busy);
    } });

  // ================= Billes alignées =================
  add({ id: 'lines', c: ['#7a8aff', '#e85a8a'], name: T('Billes alignées', 'Ball Lines', 'Xếp bi'), best: 'high',
    help: T('Touche une bille, puis une case vide : la bille s’y rend si un chemin libre existe (sans passer en diagonale). Aligne 5 billes de même couleur ou plus, en ligne, colonne ou diagonale, pour les faire disparaître. Sinon, trois nouvelles billes arrivent (on voit lesquelles en haut). La partie s’arrête quand la grille est pleine.',
      'Tap a ball, then an empty square: the ball moves there if a free path exists (no diagonal steps). Line up 5 or more balls of the same colour, across, down or diagonally, to clear them. Otherwise three new balls arrive (shown at the top). The game ends when the grid is full.',
      'Chạm vào một viên bi rồi chạm vào ô trống: bi sẽ đi tới đó nếu có đường trống (không đi chéo). Xếp từ 5 viên cùng màu trở lên theo hàng ngang, dọc hoặc chéo để chúng biến mất. Nếu không, ba viên mới sẽ xuất hiện (xem trước ở phía trên). Ván kết thúc khi lưới đầy.'),
    icon: '<rect x="6" y="6" width="88" height="88" rx="12" fill="#e8e4f4"/><path d="M6 28h88M6 50h88M6 72h88M28 6v88M50 6v88M72 6v88" stroke="#c8c0e0" stroke-width="2"/>' + [[17, 83], [39, 61], [61, 39], [83, 17]].map(([cx, cy]) => `<circle cx="${cx}" cy="${cy}" r="8" fill="#e85a8a"/>`).join('') + '<circle cx="17" cy="17" r="8" fill="#3a8ae8"/><circle cx="83" cy="61" r="8" fill="#3ab85a"/><circle cx="39" cy="83" r="8" fill="#f6c82a"/>',
    init(k) {
      const N = 9, PAL = ['#e8403a', '#3a8ae8', '#3ab85a', '#f6c82a', '#a85ae8', '#ff8a2a', '#3ac8c8'], g = Array(N * N).fill(-1);
      let next = [], sel = -1, score = 0, over = false, busy = false;
      const nx = k.add('div', 'klnx'), box = k.add('div', 'kln'); box.style.setProperty('--n', N);
      box.innerHTML = g.map((_, i) => `<button data-i="${i}"></button>`).join(''); const els = [...box.children];
      const deal = () => { next = [rnd(7), rnd(7), rnd(7)]; };
      const render = () => { els.forEach((e, i) => { e.innerHTML = g[i] >= 0 ? `<i style="--k:${PAL[g[i]]}"${i === sel ? ' class="on"' : ''}></i>` : ''; });
        nx.innerHTML = `<span>${esc(L('next'))}</span>` + next.map(c => `<i style="--k:${PAL[c]}"></i>`).join(''); k.stat(`${u('score')} <b>${score}</b>`); };
      const runAt = i => { const c = g[i], r0 = i / N | 0, c0 = i % N, out = new Set();
        for (const [dr, dc] of [[0, 1], [1, 0], [1, 1], [1, -1]]) { const cells = [i]; for (const sg of [1, -1]) { let r = r0 + dr * sg, cc = c0 + dc * sg; while (r >= 0 && r < N && cc >= 0 && cc < N && g[r * N + cc] === c) { cells.push(r * N + cc); r += dr * sg; cc += dc * sg; } }
          if (cells.length >= 5) cells.forEach(z => out.add(z)); } return [...out]; };
      const clearAt = i => { const rm = runAt(i); if (!rm.length) return false; rm.forEach(z => { g[z] = -1; }); const n = rm.length; score += n * 2 + Math.max(0, n - 5) * 4; k.high(score); [660, 880, 1100].forEach((f, j) => k.later(() => beep(f, .07, 'triangle', .04), j * 60)); return true; };
      const spawn = () => { for (const c of next) { const e = g.map((v, i) => v < 0 ? i : -1).filter(i => i >= 0); if (!e.length) break; const i = e[rnd(e.length)]; g[i] = c; clearAt(i); }
        deal(); if (g.every(v => v >= 0)) { over = true; render(); k.later(() => k.end(true, `${u('score')} ${score}`), 400); } };
      const path = (a, b) => { const prev = new Map([[a, -1]]), q = [a]; while (q.length) { const v = q.shift(); if (v === b) break; const r = v / N | 0, c = v % N;
          for (const [dr, dc] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) { const rr = r + dr, cc = c + dc, w = rr * N + cc; if (rr < 0 || cc < 0 || rr >= N || cc >= N || prev.has(w) || g[w] >= 0) continue; prev.set(w, v); q.push(w); } }
        if (!prev.has(b)) return null; const p = []; for (let v = b; v !== -1; v = prev.get(v)) p.unshift(v); return p; };
      k.on(box, 'click', e => { const t = e.target.closest('[data-i]'); if (!t || over || busy) return; const i = +t.dataset.i;
        if (g[i] >= 0) { sel = i; click(); render(); return; } if (sel < 0) return; const p = path(sel, i); if (!p) { beep(160, .06, 'square', .02); return; }
        busy = true; const c = g[sel]; sel = -1;
        p.forEach((cell, j) => k.later(() => { if (j) g[p[j - 1]] = -1; g[cell] = c; render(); if (j === p.length - 1) { busy = false; if (!clearAt(cell)) spawn(); render(); } }, j * 35)); });
      deal(); spawn(); spawn(); render();
    } });

  // ================= Pousse-caisses =================
  // # mur · . cible · $ caisse · * caisse sur cible · @ joueur · + joueur sur cible
  const SOKO = [
    ['#####', '#@$.#', '#####'],
    ['######', '#    #', '# $$ #', '#.@ .#', '######'],
    [' ######', ' #    #', '##.## #', '#  .$@#', '#  #$ #', '#     #', '#######'],
    ['########', '#      #', '# #$$# #', '#  ..  #', '## @  ##', ' ###### '],
    ['#######', '#. .  #', '# $$  #', '#  #  #', '#   @ #', '#######'],
    ['########', '#   #  #', '# $   .#', '#  #$# #', '#.   @ #', '###  ###', '  ####  '],
    ['#########', '#.  #  .#', '# $ @ $ #', '#   #   #', '#########'],
    ['########', '#  #   #', '#  .$. #', '## ## ##', '#  $+$ #', '#      #', '########'],
    ['#########', '#   #   #', '# .$. . #', '# $###$ #', '#     @ #', '#### ####', '   #   # ', '   ##### '],
    ['#######', '#.....#', '#$$$$$#', '#     #', '#  @  #', '#######']
  ];
  add({ id: 'sokoban', c: ['#e8b06a', '#7a4a1a'], name: T('Pousse-caisses', 'Box Pusher', 'Đẩy thùng'), best: 'high', fmt: v => `${X(S.level)} ${v}`,
    help: T('Pousse toutes les caisses sur les cibles. Tu avances avec les flèches, en glissant le doigt sur la grille ou avec les boutons. On ne peut que pousser une caisse, jamais la tirer, et une seule à la fois : attention à ne pas la coincer dans un coin ! Le bouton ↶ annule le dernier pas.',
      'Push every box onto the targets. Move with the arrow keys, by swiping on the grid or with the buttons. You can only push a box, never pull it, and only one at a time: be careful not to wedge it in a corner! The ↶ button undoes the last step.',
      'Đẩy tất cả các thùng vào đúng chỗ đánh dấu. Di chuyển bằng phím mũi tên, vuốt trên lưới hoặc bấm nút. Chỉ đẩy được, không kéo được, và mỗi lần một thùng: cẩn thận kẻo thùng kẹt vào góc! Nút ↶ để lùi lại một bước.'),
    icon: '<rect x="6" y="6" width="88" height="88" rx="12" fill="#5a4a3a"/><rect x="14" y="14" width="72" height="72" fill="#e8dcc0"/><rect x="40" y="36" width="24" height="24" rx="3" fill="#d8903a" stroke="#8a5a1a" stroke-width="3"/><path d="M40 36l24 24M64 36L40 60" stroke="#8a5a1a" stroke-width="2"/><circle cx="74" cy="48" r="5" fill="none" stroke="#e8403a" stroke-width="3"/><circle cx="26" cy="48" r="8" fill="#3a8ae8"/><circle cx="24" cy="46" r="1.5" fill="#fff"/><circle cx="28" cy="46" r="1.5" fill="#fff"/>',
    init(k) {
      let lv = store.get('mt-arc-sokoban-lv', 0); if (!(lv >= 0 && lv < SOKO.length)) lv = 0;
      const map = SOKO[lv], R = map.length, C = Math.max(...map.map(r => r.length)), wall = new Set(), goal = new Set(); let boxes = new Set(), me = 0, moves = 0, hist = [], done = false;
      map.forEach((row, r) => [...row.padEnd(C)].forEach((ch, c) => { const i = r * C + c; if (ch === '#') wall.add(i); if ('.*+'.includes(ch)) goal.add(i); if ('$*'.includes(ch)) boxes.add(i); if ('@+'.includes(ch)) me = i; }));
      // Les cases extérieures (hors des murs) restent vides à l'écran.
      const inside = new Set([me]); { const st = [me]; while (st.length) { const v = st.pop(); for (const d of [1, -1, C, -C]) { const w = v + d; if (w < 0 || w >= R * C || wall.has(w) || inside.has(w) || (d === 1 && w % C === 0) || (d === -1 && v % C === 0)) continue; inside.add(w); st.push(w); } } }
      const box = k.add('div', 'ksk'); box.style.setProperty('--c', C);
      const pad = k.add('div', 'kskp'); pad.innerHTML = `<button data-a="undo">↶</button><button data-m="-${C}">▲</button><button data-a="reset">⟲</button><button data-m="-1">◀</button><button data-m="${C}">▼</button><button data-m="1">▶</button>`;
      let vers = 3; const heros = () => (window.Ames && Ames.posture('pingouin', [...boxes].every(b => goal.has(b)) ? 4 : vers, 'position:absolute;width:174%;left:-37%;bottom:-26%;z-index:2')) || '<u>🐧</u>';
      if (window.Ames && !Ames.image('pingouin')) k.later(() => render(), 600);
      const render = () => { let h = ''; for (let i = 0; i < R * C; i++) { const cl = wall.has(i) ? 'w' : inside.has(i) ? 'f' + (goal.has(i) ? ' g' : '') : 'o';
          h += `<i class="ksk${cl.replace(/ g/, ' kskg').replace(/^w/, 'w').replace(/^f/, 'f').replace(/^o/, 'o')}">${boxes.has(i) ? `<b class="${goal.has(i) ? 'kskon' : ''}"></b>` : i === me ? heros() : ''}</i>`; }
        box.innerHTML = h; const ok = [...boxes].filter(b => goal.has(b)).length; k.stat(`${X(S.level)} <b>${lv + 1}</b>/${SOKO.length} · ${u('moves')} <b>${moves}</b> · 📦 ${ok}/${goal.size}`); };
      const move = d => { if (done || k.busy()) return; vers = d === -1 ? 0 : d === -C ? 1 : d === 1 ? 2 : 3; const t = me + d; if (wall.has(t) || !inside.has(t)) return;
        if (boxes.has(t)) { const t2 = t + d; if (wall.has(t2) || boxes.has(t2) || !inside.has(t2)) { beep(150, .04, 'square', .02); return; } hist.push([me, new Set(boxes)]); boxes.delete(t); boxes.add(t2); beep(goal.has(t2) ? 760 : 300, .05, 'triangle', .04); }
        else hist.push([me, new Set(boxes)]);
        me = t; moves++; render();
        if ([...boxes].every(b => goal.has(b))) { done = true; k.high(lv + 1); const nl = lv + 1 >= SOKO.length ? 0 : lv + 1; store.set('mt-arc-sokoban-lv', nl);
          k.later(() => k.end(true, nl ? `${X(S.level)} ${lv + 1} ✔ · ${u('moves')} ${moves}` : L('allDone'), false, null, u('next')), 350); } };
      k.on(pad, 'click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.m) return move(+b.dataset.m); click();
        if (b.dataset.a === 'undo') { const h = hist.pop(); if (h && !done) { [me, boxes] = h; moves--; render(); } } else if (!done) { const h = hist[0]; if (h) { [me, boxes] = h; hist = []; moves = 0; render(); } } });
      k.key(e => { const m = { ArrowUp: -C, ArrowDown: C, ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (m) { e.preventDefault(); move(m); } else if (e.key === 'z' || e.key === 'Backspace') pad.querySelector('[data-a=undo]').click(); });
      k.swipe(box, dir => move([-1, -C, 1, C][dir]));
      render();
    } });

  // ================= Solitaire à billes =================
  add({ id: 'peg', c: ['#c8a0ff', '#5a3a9a'], name: T('Solitaire à billes', 'Peg Solitaire', 'Cờ nhảy một mình'), best: 'low', fmt: v => `${v} ●`,
    help: T('Une bille saute par-dessus une bille voisine (en ligne ou en colonne) pour atterrir dans un trou libre juste derrière : la bille sautée est retirée. Touche une bille, puis le trou d’arrivée. Il faut en laisser le moins possible ; le chef-d’œuvre, c’est une seule bille, au centre.',
      'A peg jumps over a neighbouring peg (across or down) into a free hole just behind it: the jumped peg is removed. Tap a peg, then the hole to land in. Leave as few pegs as possible; the masterpiece is a single peg, right in the middle.',
      'Một viên bi nhảy qua viên bên cạnh (theo hàng ngang hoặc dọc) xuống lỗ trống ngay phía sau: viên bị nhảy qua sẽ bị nhấc đi. Chạm một viên bi, rồi chạm lỗ muốn đến. Cố để lại càng ít bi càng tốt; tuyệt nhất là chỉ còn một viên, ngay chính giữa.'),
    icon: '<rect x="6" y="6" width="88" height="88" rx="44" fill="#8a5a2a"/>' + [...Array(49).keys()].filter(i => { const r = i / 7 | 0, c = i % 7; return (r >= 2 && r <= 4) || (c >= 2 && c <= 4); }).map(i => `<circle cx="${20 + (i % 7) * 10}" cy="${20 + (i / 7 | 0) * 10}" r="3.6" fill="${i === 24 ? '#5a3a1a' : '#c8a0ff'}"/>`).join(''),
    init(k) {
      const ok = i => { const r = i / 7 | 0, c = i % 7; return (r >= 2 && r <= 4) || (c >= 2 && c <= 4); };
      let b = [...Array(49).keys()].map(i => ok(i) && i !== 24 ? 1 : 0), sel = -1, hist = [], over = false;
      const box = k.add('div', 'kpeg'), bar = k.add('div', 'arcrow'); bar.innerHTML = `<button class="abtn" data-a="undo">↶ ${esc(u('undo'))}</button>`;
      const jumps = i => { const r = i / 7 | 0, c = i % 7, out = []; if (!b[i]) return out;
        for (const [dr, dc] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) { const r2 = r + 2 * dr, c2 = c + 2 * dc, m = (r + dr) * 7 + c + dc, t = r2 * 7 + c2; if (r2 < 0 || r2 > 6 || c2 < 0 || c2 > 6 || !ok(t) || b[t] || !b[m]) continue; out.push([t, m]); } return out; };
      const left = () => b.filter(Boolean).length;
      const render = () => { const tg = sel >= 0 ? jumps(sel).map(j => j[0]) : [];
        box.innerHTML = b.map((v, i) => ok(i) ? `<button data-i="${i}" class="${v ? 'kpb' : ''}${i === sel ? ' on' : ''}${tg.includes(i) ? ' kpt' : ''}"></button>` : '<i></i>').join('');
        k.stat(`● <b>${left()}</b>`); bar.querySelector('button').disabled = !hist.length || over; };
      const check = () => { if (b.some((_, i) => jumps(i).length)) return; over = true; const n = left(); render();
        k.later(() => k.end(n <= 2, n === 1 && b[24] ? L('pegPerfect') : L('pegLeft', { n }), false, n), 400); };
      k.on(box, 'click', e => { const t = e.target.closest('[data-i]'); if (!t || over) return; const i = +t.dataset.i;
        if (b[i]) { sel = jumps(i).length ? i : -1; if (sel < 0) beep(160, .05, 'square', .02); else click(); render(); return; }
        if (sel < 0) return; const j = jumps(sel).find(z => z[0] === i); if (!j) return;
        hist.push(b.slice()); b[sel] = 0; b[j[1]] = 0; b[i] = 1; sel = -1; beep(520, .06, 'triangle', .04); render(); check(); });
      k.on(bar, 'click', e => { if (!e.target.closest('[data-a]') || !hist.length || over) return; b = hist.pop(); sel = -1; click(); render(); });
      render();
    } });

  // ================= Mahjong =================
  const MJF = ['🍎', '🍊', '🍋', '🍇', '🍓', '🍒', '🥝', '🍑', '🌸', '🌻', '🍀', '🍁', '⭐', '🌙', '☀️', '❄️', '🐟', '🐦', '🐱', '🐶', '🎈', '🎁', '🔔', '🍄'];
  const MJL = [
    [[6, 4, 0, 0, 0], [4, 2, 1, 1, 1]],
    [[8, 6, 0, 0, 0], [6, 4, 1, 1, 1], [4, 2, 2, 2, 2]],
    [[8, 6, 0, 0, 0], [6, 4, 1, 1, 1], [4, 2, 2, 2, 2], [2, 2, 3, 2, 3]]
  ];
  add({ id: 'mahjong', c: ['#f4e8c8', '#2a7a5a'], name: T('Mahjong solitaire', 'Mahjong Solitaire', 'Mạt chược xếp cặp'), levels: true, best: 'low', fmt: fmtT,
    help: T('Retire les tuiles deux par deux en touchant deux tuiles identiques libres. Une tuile est libre si aucune tuile n’est posée dessus et si son côté gauche ou son côté droit est dégagé. Vide tout le plateau le plus vite possible. Le bouton Indice montre une paire ; s’il n’y a plus de paire libre, les tuiles sont mélangées.',
      'Remove the tiles two by two by tapping two matching free tiles. A tile is free if nothing lies on top of it and its left or right side is clear. Clear the whole board as fast as you can. The Hint button shows a pair; if no free pair is left, the tiles are shuffled.',
      'Nhặt các quân theo từng cặp bằng cách chạm vào hai quân giống nhau đang mở. Một quân là mở nếu không có quân nào đè lên và bên trái hoặc bên phải còn trống. Dọn sạch bàn càng nhanh càng tốt. Nút Gợi ý chỉ ra một cặp; nếu không còn cặp nào mở, các quân sẽ được xáo lại.'),
    icon: '<rect x="6" y="6" width="88" height="88" rx="12" fill="#2a7a5a"/><g><rect x="16" y="30" width="26" height="34" rx="4" fill="#c8b890"/><rect x="14" y="27" width="26" height="34" rx="4" fill="#fffaf0"/><text x="27" y="50" font-size="16" text-anchor="middle">🌸</text></g><g><rect x="42" y="30" width="26" height="34" rx="4" fill="#c8b890"/><rect x="40" y="27" width="26" height="34" rx="4" fill="#fffaf0"/><text x="53" y="50" font-size="16" text-anchor="middle">🍀</text></g><g><rect x="31" y="20" width="26" height="34" rx="4" fill="#c8b890"/><rect x="29" y="17" width="26" height="34" rx="4" fill="#fffaf0"/><text x="42" y="40" font-size="16" text-anchor="middle">🌸</text></g><rect x="66" y="52" width="24" height="32" rx="4" fill="#fffaf0"/><text x="78" y="74" font-size="15" text-anchor="middle">⭐</text>',
    init(k) {
      const lay = MJL[k.level()], pos = []; lay.forEach(([w, h, x0, y0, z]) => { for (let y = 0; y < h; y++) for (let xx = 0; xx < w; xx++) pos.push({ x: x0 + xx, y: y0 + y, z }); });
      const at = new Map(pos.map((p, i) => [p.x + ',' + p.y + ',' + p.z, i]));
      const isFree = (i, live) => { const p = pos[i], has = (x, y, z) => { const j = at.get(x + ',' + y + ',' + z); return j != null && live.has(j); };
        return !has(p.x, p.y, p.z + 1) && (!has(p.x - 1, p.y, p.z) || !has(p.x + 1, p.y, p.z)); };
      // Distribution garantie soluble : on retire au hasard des paires de tuiles libres et on leur donne la même image.
      const deal = (idx, faces) => { for (let tr = 0; tr < 300; tr++) { const live = new Set(idx), fc = {}, pf = shuffle(faces.slice()); let ok = true, n = 0;
          while (live.size) { const fr = [...live].filter(i => isFree(i, live)); if (fr.length < 2) { ok = false; break; } const a = fr.splice(rnd(fr.length), 1)[0], b2 = fr[rnd(fr.length)]; fc[a] = fc[b2] = pf[n++]; live.delete(a); live.delete(b2); }
          if (ok) return fc; } return null; };
      const pairFaces = n => [...Array(n).keys()].map(i => MJF[i % MJF.length]);
      let face = deal(pos.map((_, i) => i), pairFaces(pos.length / 2)), live = new Set(pos.map((_, i) => i)), sel = -1, hintP = [], over = false; const t0 = Date.now();
      const W = Math.max(...pos.map(p => p.x)) + 1, Hh = Math.max(...pos.map(p => p.y)) + 1;
      const tw = Math.min(50, Math.floor((k.width() - 24) / (W + .4))), th = Math.round(tw * 1.25), off = Math.max(3, Math.round(tw * .1));
      const box = k.add('div', 'kmj'); box.style.width = (W * tw + off * 4) + 'px'; box.style.height = (Hh * th + off * 4) + 'px'; box.style.setProperty('--tw', tw + 'px'); box.style.setProperty('--th', th + 'px');
      const bar = k.add('div', 'arcrow'); bar.innerHTML = `<button class="abtn" data-a="hint">💡 ${esc(L('hint'))}</button>`;
      const freePairs = () => { const fr = [...live].filter(i => isFree(i, live)), by = {}; for (const i of fr) (by[face[i]] = by[face[i]] || []).push(i); return Object.values(by).filter(v => v.length >= 2).map(v => v.slice(0, 2)); };
      const render = () => { box.innerHTML = [...live].sort((a, b) => pos[a].z - pos[b].z || pos[a].y - pos[b].y || pos[a].x - pos[b].x).map(i => { const p = pos[i];
          return `<button data-i="${i}" class="${isFree(i, live) ? '' : 'kmjb'}${i === sel ? ' on' : ''}${hintP.includes(i) ? ' kmjh' : ''}" style="left:${p.x * tw + off * 3 - p.z * off}px;top:${p.y * th + off * 3 - p.z * off}px;z-index:${p.z * 100 + p.y * 10 + p.x}">${emo(face[i])}</button>`; }).join('');
        k.stat(`${L('tiles')} <b>${live.size}</b>`); };
      const ensure = () => { if (!live.size || freePairs().length) return; const idx = [...live], fs = idx.map(i => face[i]).sort(), pf = []; for (let i = 0; i < fs.length; i += 2) pf.push(fs[i]);
        const nf = deal(idx, pf); if (nf) { Object.assign(face, nf); k.toast(L('shuffled')); } };
      k.on(box, 'click', e => { const t = e.target.closest('[data-i]'); if (!t || over) return; const i = +t.dataset.i; if (!isFree(i, live)) { beep(160, .05, 'square', .02); return; }
        if (sel < 0 || sel === i) { sel = sel === i ? -1 : i; click(); render(); return; }
        if (face[sel] !== face[i]) { sel = i; click(); render(); return; }
        live.delete(sel); live.delete(i); sel = -1; hintP = []; beep(720, .07, 'triangle', .04);
        if (!live.size) { over = true; render(); const s = Math.round((Date.now() - t0) / 1000); k.later(() => k.end(true, `${u('time')} : ${fmtT(s)}`, false, s), 300); return; }
        ensure(); render(); });
      k.on(bar, 'click', e => { if (!e.target.closest('[data-a]') || over) return; click(); hintP = freePairs()[0] || []; render(); });
      k.every(() => { if (!over) k.side(`⏱ ${fmtT(Math.round((Date.now() - t0) / 1000))}`); }, 1000);
      render();
    } });

  // ================= Jeu des différences =================
  const DCOL = ['#e8403a', '#3a8ae8', '#f6c82a', '#3ab85a', '#a85ae8', '#ff8a2a', '#ff7ab0', '#2ac8c8'];
  const DOBJ = {
    tree: (o, c) => `<rect x="${o.x - 1.2 * o.s}" y="${o.y}" width="${2.4 * o.s}" height="${7 * o.s}" fill="#8a5a2a"/><circle cx="${o.x}" cy="${o.y - 1 * o.s}" r="${5 * o.s}" fill="${c}"/>`,
    house: (o, c) => `<rect x="${o.x - 5 * o.s}" y="${o.y - 2 * o.s}" width="${10 * o.s}" height="${8 * o.s}" fill="${c}"/><path d="M${o.x - 6.5 * o.s} ${o.y - 2 * o.s}L${o.x} ${o.y - 8 * o.s}L${o.x + 6.5 * o.s} ${o.y - 2 * o.s}z" fill="#a83a2a"/><rect x="${o.x - 1.4 * o.s}" y="${o.y + 2 * o.s}" width="${2.8 * o.s}" height="${4 * o.s}" fill="#5a3a1a"/>`,
    flower: (o, c) => `<path d="M${o.x} ${o.y}v${6 * o.s}" stroke="#3a8a3a" stroke-width="${o.s}"/>${[0, 1, 2, 3, 4].map(i => { const a = i * 1.2566; return `<circle cx="${(o.x + Math.cos(a) * 2.2 * o.s).toFixed(2)}" cy="${(o.y + Math.sin(a) * 2.2 * o.s).toFixed(2)}" r="${1.8 * o.s}" fill="${c}"/>`; }).join('')}<circle cx="${o.x}" cy="${o.y}" r="${1.3 * o.s}" fill="#ffe46a"/>`,
    car: (o, c) => `<rect x="${o.x - 6 * o.s}" y="${o.y - 2 * o.s}" width="${12 * o.s}" height="${4 * o.s}" rx="${o.s}" fill="${c}"/><rect x="${o.x - 3 * o.s}" y="${o.y - 5 * o.s}" width="${6 * o.s}" height="${3.2 * o.s}" rx="${o.s}" fill="${c}"/><circle cx="${o.x - 3.5 * o.s}" cy="${o.y + 2 * o.s}" r="${1.6 * o.s}" fill="#222"/><circle cx="${o.x + 3.5 * o.s}" cy="${o.y + 2 * o.s}" r="${1.6 * o.s}" fill="#222"/>`,
    butterfly: (o, c) => `<ellipse cx="${o.x - 2 * o.s}" cy="${o.y}" rx="${2.2 * o.s}" ry="${3 * o.s}" fill="${c}"/><ellipse cx="${o.x + 2 * o.s}" cy="${o.y}" rx="${2.2 * o.s}" ry="${3 * o.s}" fill="${c}"/><rect x="${o.x - .5 * o.s}" y="${o.y - 3 * o.s}" width="${o.s}" height="${6 * o.s}" fill="#333"/>`,
    cloud: (o, c) => `<ellipse cx="${o.x}" cy="${o.y}" rx="${7 * o.s}" ry="${3 * o.s}" fill="#fff"/><circle cx="${o.x - 2 * o.s}" cy="${o.y - 2 * o.s}" r="${3 * o.s}" fill="#fff"/><circle cx="${o.x + 2.5 * o.s}" cy="${o.y - 1.5 * o.s}" r="${2.5 * o.s}" fill="${c}" opacity=".35"/>`,
    balloon: (o, c) => `<path d="M${o.x} ${o.y + 4 * o.s}q${o.s} ${3 * o.s} 0 ${6 * o.s}" stroke="#555" fill="none" stroke-width=".4"/><ellipse cx="${o.x}" cy="${o.y}" rx="${3 * o.s}" ry="${4 * o.s}" fill="${c}"/>`,
    bird: (o, c) => `<path d="M${o.x - 4 * o.s} ${o.y - 1.5 * o.s}q${2 * o.s} ${-2.5 * o.s} ${4 * o.s} ${1.5 * o.s}q${2 * o.s} ${-4 * o.s} ${4 * o.s} ${-1.5 * o.s}" stroke="${c}" stroke-width="${o.s}" fill="none" stroke-linecap="round"/>`,
    star: (o, c) => `<polygon points="${[...Array(10).keys()].map(i => { const a = i * Math.PI / 5 - Math.PI / 2, d = (i % 2 ? 1.3 : 3.2) * o.s; return `${(o.x + Math.cos(a) * d).toFixed(2)},${(o.y + Math.sin(a) * d).toFixed(2)}`; }).join(' ')}" fill="${c}"/>`
  };
  // Version 3D des objets : [pièce, teinte d'origine à remplacer, taille, décalage vertical]
  const DO3 = { tree: ['arbre', 128, 15, .5], house: ['maison', 2, 15, -1], flower: ['fleur', 335, 10, 1], car: ['voiture', -1, 15, -.5], butterfly: ['papillon', -2, 10, 0], cloud: ['nuage', -1, 15, -1], balloon: ['ballon', 2, 12, 2], bird: ['oiseau', 214, 11, 0], star: ['etoile', 44, 10, 0] };
  Object.keys(DO3).forEach(t => { const plat = DOBJ[t], [n, teinte0, tl, dy] = DO3[t]; DOBJ[t] = (o, c) => { const h = P3.recolore && P3.recolore(n, teinte0, t === 'cloud' ? `color-mix(in srgb,${c} 38%,#fff)` : c); if (!h) return plat(o, c); const z = tl * o.s; return `<image href="${h}" x="${o.x - z / 2}" y="${o.y + dy * o.s - z / 2}" width="${z}" height="${z}"/>`; }; });
  add({ id: 'diff', c: ['#ffd06a', '#3a9ae8'], name: T('Jeu des différences', 'Spot the Difference', 'Tìm điểm khác'), levels: true, best: 'low', fmt: fmtT,
    help: T('Les deux images semblent identiques, mais quelques détails changent : une couleur, un objet qui disparaît ou qui grandit. Touche les différences sur l’une ou l’autre image. Chaque erreur ajoute 5 secondes. Trouve-les toutes le plus vite possible ; chaque partie crée de nouvelles images.',
      'The two pictures look the same, but a few details change: a colour, an object that disappears or grows. Tap the differences on either picture. Each mistake adds 5 seconds. Find them all as fast as you can; every game draws new pictures.',
      'Hai bức tranh trông giống nhau, nhưng có vài chi tiết khác: một màu sắc, một đồ vật biến mất hoặc to ra. Chạm vào điểm khác ở bức nào cũng được. Mỗi lần chạm sai bị cộng 5 giây. Tìm hết càng nhanh càng tốt; mỗi ván là những bức tranh mới.'),
    icon: '<rect x="4" y="14" width="44" height="72" rx="6" fill="#bfe8ff"/><rect x="52" y="14" width="44" height="72" rx="6" fill="#bfe8ff"/><rect x="4" y="60" width="44" height="26" fill="#7acc6a"/><rect x="52" y="60" width="44" height="26" fill="#7acc6a"/><circle cx="26" cy="52" r="10" fill="#3ab85a"/><circle cx="74" cy="52" r="10" fill="#e8403a"/><circle cx="74" cy="52" r="15" fill="none" stroke="#e8403a" stroke-width="3"/><circle cx="16" cy="26" r="6" fill="#f6c82a"/><circle cx="64" cy="26" r="6" fill="#f6c82a"/>',
    init(k) {
      const ND = [4, 6, 8][k.level()], objs = [];
      [['cloud', 'balloon', 'bird', 'star', 'cloud'], ['tree', 'house', 'tree', 'car', 'house'], ['flower', 'butterfly', 'flower', 'car', 'flower']].forEach((types, row) => {
        for (let c = 0; c < 5; c++) { const t = types[rnd(types.length)]; objs.push({ t, x: 10 + c * 20 + (Math.random() - .5) * 6, y: [13, 40, 62][row] + (Math.random() - .5) * 5, s: .9 + Math.random() * .3, c: DCOL[rnd(DCOL.length)] }); } });
      const chg = shuffle(objs.map((_, i) => i)).slice(0, ND).map(i => { const o = objs[i], kind = ['color', 'gone', 'big'][rnd(3)];
        return { i, kind, c: kind === 'color' ? shuffle(DCOL.filter(z => z !== o.c))[0] : null, found: false }; });
      const scene = alt => `<svg viewBox="0 0 100 75"><defs><linearGradient id="dsk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8ad8ff"/><stop offset="1" stop-color="#d8f4ff"/></linearGradient></defs><rect width="100" height="30" fill="url(#dsk)"/><rect y="28" width="100" height="47" fill="#8ad070"/><path d="M0 30q25 -6 50 0t50 0v4h-100z" fill="#7ac060"/><image href="decors3d/fonds/diorama.webp" width="100" height="75" preserveAspectRatio="none"/>` +
        objs.map((o, i) => { const ch = alt && chg.find(z => z.i === i); if (ch && ch.kind === 'gone') return ''; const oo = ch && ch.kind === 'big' ? { ...o, s: o.s * 1.45 } : o; return DOBJ[o.t](oo, ch && ch.kind === 'color' ? ch.c : o.c); }).join('') + '<g class="kdfm"></g></svg>';
      const wrap = k.add('div', 'kdf'), peins = () => { const m = [...wrap.querySelectorAll('.kdfm')].map(g => g.innerHTML); wrap.innerHTML = `<div data-p="0">${scene(false)}</div><div data-p="1">${scene(true)}</div>`; m.forEach((h, i) => { wrap.querySelectorAll('.kdfm')[i].innerHTML = h; }); }; peins(); P3.apres && P3.apres(peins);
      let pen = 0, over = false; const t0 = Date.now(), el = () => Math.round((Date.now() - t0) / 1000) + pen;
      const status = () => k.stat(`${L('diffs')} <b>${chg.filter(z => z.found).length}</b>/${ND}`);
      k.on(wrap, 'click', e => { const pane = e.target.closest('[data-p]'); if (!pane || over) return; const svg = pane.querySelector('svg'), r = svg.getBoundingClientRect(), px = (e.clientX - r.left) * 100 / r.width, py = (e.clientY - r.top) * 75 / r.height;
        const hit = chg.find(z => !z.found && Math.hypot(objs[z.i].x - px, objs[z.i].y - py) < 8 * objs[z.i].s);
        if (!hit) { pen += 5; beep(160, .1, 'square', .03); k.toast(L('penalty')); return; }
        hit.found = true; beep(880, .1, 'triangle', .05); const o = objs[hit.i];
        wrap.querySelectorAll('.kdfm').forEach(g => { g.insertAdjacentHTML('beforeend', `<circle cx="${o.x}" cy="${o.y}" r="${8 * o.s}" fill="none" stroke="#e8403a" stroke-width="1.2"/>`); });
        status(); if (chg.every(z => z.found)) { over = true; const s = el(); k.later(() => k.end(true, `${u('time')} : ${fmtT(s)}`, false, s), 400); } });
      k.every(() => { if (!over) k.side(`⏱ ${fmtT(el())}`); }, 1000);
      status();
    } });

  // ================= Tranche-fruits =================
  const FRUITS = [['#e8403a', '#ffe8d0', '#3a8a3a'], ['#ff9a2a', '#ffd08a', '#3a8a3a'], ['#3a9a3a', '#ff5a5a', '#2a6a2a'], ['#8a4ac8', '#d8b0ff', '#3a8a3a'], ['#f6d02a', '#fff4b0', '#6a8a2a']];
  add({ id: 'slice', c: ['#ff8a5a', '#3ab85a'], name: T('Tranche-fruits', 'Fruit Slicer', 'Chém trái cây'), best: 'high',
    help: T('Les fruits sautent depuis le bas de l’écran : glisse le doigt (ou la souris en restant appuyé) pour les trancher. Trancher plusieurs fruits d’un seul geste rapporte un bonus. Ne touche jamais une bombe ! Si trois fruits retombent sans être tranchés, la partie s’arrête.',
      'Fruit leaps up from the bottom of the screen: swipe your finger (or drag the mouse) to slice it. Slicing several fruits in one stroke earns a bonus. Never touch a bomb! If three fruits fall back unsliced, the game ends.',
      'Trái cây bật lên từ dưới màn hình: vuốt ngón tay (hoặc giữ chuột kéo) để chém. Chém nhiều trái trong một đường được thưởng thêm. Đừng bao giờ chạm vào bom! Để rơi ba trái không chém là thua.'),
    icon: '<rect x="6" y="6" width="88" height="88" rx="14" fill="#5a3a2a"/><circle cx="36" cy="56" r="18" fill="#e8403a"/><path d="M36 38q4-8 10-6" stroke="#3a8a3a" stroke-width="4" fill="none"/><path d="M66 30a16 16 0 0 1 16 16H50a16 16 0 0 1 16-16z" fill="#3a9a3a"/><path d="M52 44h28a14 14 0 0 1-28 0z" fill="#ff5a5a"/><path d="M12 84L88 16" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".8"/>',
    init(k) {
      const { cv, x, W, H, pt } = canvas(k, 1.4, 440), G = H * 1.15; let items = [], halves = [], drops = [], trail = [], score = 0, lives = 3, over = false, wave = .8, level = 0, down = false;
      const spawn = () => { level++; const n = 1 + Math.min(3, rnd(2 + (level / 6 | 0)));
        for (let i = 0; i < n; i++) { const bomb = level > 3 && Math.random() < .14, r = W * (.065 + Math.random() * .02), x0 = W * (.15 + Math.random() * .7), peak = H * (.12 + Math.random() * .3);
          items.push({ x: x0, y: H + r, vx: (W / 2 - x0) * (.2 + Math.random() * .5), vy: -Math.sqrt(2 * G * (H + r - peak)), r, bomb, f: FRUITS[rnd(FRUITS.length)], a: 0, va: (Math.random() - .5) * 4 }); }
        beep(240, .05, 'sine', .03); };
      const segHit = (ax, ay, bx, by, o) => { const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1, t = clamp(((o.x - ax) * dx + (o.y - ay) * dy) / l2, 0, 1); return Math.hypot(ax + dx * t - o.x, ay + dy * t - o.y) < o.r; };
      let combo = 0, comboT = 0;
      const cut = (ax, ay, bx, by) => { for (const o of items) { if (o.dead || !segHit(ax, ay, bx, by, o)) continue; o.dead = true;
          if (o.bomb) { over = true; beep(90, .5, 'sawtooth', .07); for (let i = 0; i < 30; i++) drops.push({ x: o.x, y: o.y, vx: (Math.random() - .5) * W, vy: (Math.random() - .5) * W, c: i % 2 ? '#ff8a2a' : '#333', t: 1 }); k.high(score); k.later(() => k.end(false, `${L('bomb')} · ${u('score')} ${score}`), 700); return; }
          const ang = Math.atan2(by - ay, bx - ax); score++; combo++; comboT = .25; beep(500 + combo * 120, .05, 'triangle', .05);
          [-1, 1].forEach(sg => halves.push({ x: o.x, y: o.y, vx: o.vx + Math.cos(ang + Math.PI / 2) * sg * W * .25, vy: o.vy * .3, r: o.r, f: o.f, a: ang, va: sg * 5, sg }));
          for (let i = 0; i < 8; i++) drops.push({ x: o.x, y: o.y, vx: (Math.random() - .5) * W * .6, vy: (Math.random() - .7) * W * .6, c: o.f[1], t: .6 }); } };
      k.on(cv, 'pointerdown', e => { e.preventDefault(); down = true; const [px, py] = pt(e); trail = [{ x: px, y: py, t: performance.now() }]; });
      k.on(window, 'pointermove', e => { if (!down || over) return; const [px, py] = pt(e), p = trail[trail.length - 1]; trail.push({ x: px, y: py, t: performance.now() }); if (p) cut(p.x, p.y, px, py); });
      k.on(window, 'pointerup', () => { down = false; });
      const step = dt => { wave -= dt; if (wave <= 0) { spawn(); wave = Math.max(.7, 1.8 - level * .03); }
        if (comboT > 0) { comboT -= dt; if (comboT <= 0) { if (combo >= 3) { score += combo; k.toast(`Combo ×${combo} ! +${combo}`); beep(1200, .12, 'triangle', .05); } combo = 0; } }
        for (const o of items) { o.vy += G * dt; o.x += o.vx * dt; o.y += o.vy * dt; o.a += o.va * dt; if (!o.dead && o.vy > 0 && o.y > H + o.r) { o.dead = true; if (!o.bomb) { lives--; beep(150, .2, 'sawtooth', .04); if (lives <= 0) { over = true; k.high(score); k.later(() => k.end(false, `${L('dropped')} · ${u('score')} ${score}`), 400); } } } }
        items = items.filter(o => !o.dead); halves.forEach(h => { h.vy += G * dt; h.x += h.vx * dt; h.y += h.vy * dt; h.a += h.va * dt; }); halves = halves.filter(h => h.y < H + h.r * 2);
        drops.forEach(d => { d.vy += G * .5 * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.t -= dt; }); drops = drops.filter(d => d.t > 0); };
      const NF = ['pomme', 'mandarine', 'pasteque', 'raisin', 'citron'];
      const fruit = (o, half) => { x.save(); x.translate(o.x, o.y); x.rotate(o.a);
        if (o.bomb && P3.pose(x, 'bombe', 0, -o.r * .15, o.r * 2.5)) { x.restore(); return; }
        const nf = o.f && NF[FRUITS.indexOf(o.f)];
        if (nf && !half && P3.pose(x, nf, 0, 0, o.r * 2.2, o.r * 2.2)) { x.restore(); return; }
        if (nf && half && P3.image && P3.image(nf)) { const q = o.sg > 0 ? 1 : -1; x.save(); x.beginPath(); x.rect(-o.r * 1.3, q > 0 ? 0 : -o.r * 1.3, o.r * 2.6, o.r * 1.3); x.clip(); P3.pose(x, nf, 0, 0, o.r * 2.2, o.r * 2.2); x.restore(); x.fillStyle = o.f[0]; x.beginPath(); x.ellipse(0, 0, o.r * .98, o.r * .3, 0, 0, 7); x.fill(); x.fillStyle = o.f[1]; x.beginPath(); x.ellipse(0, 0, o.r * .86, o.r * .23, 0, 0, 7); x.fill(); x.fillStyle = '#ffffff55'; x.beginPath(); x.ellipse(-o.r * .3, -o.r * .05, o.r * .3, o.r * .07, 0, 0, 7); x.fill(); x.restore(); return; }
        if (o.bomb) { x.fillStyle = '#2a2a34'; x.beginPath(); x.arc(0, 0, o.r, 0, 7); x.fill(); x.fillStyle = '#ffffff30'; x.beginPath(); x.arc(-o.r * .3, -o.r * .3, o.r * .3, 0, 7); x.fill(); x.strokeStyle = '#a08060'; x.lineWidth = 3; x.beginPath(); x.moveTo(0, -o.r); x.quadraticCurveTo(o.r * .4, -o.r * 1.6, o.r * .8, -o.r * 1.3); x.stroke(); x.fillStyle = Math.random() < .5 ? '#ffe46a' : '#ff6a2a'; x.beginPath(); x.arc(o.r * .8, -o.r * 1.3, 4, 0, 7); x.fill(); x.restore(); return; }
        if (half) { x.beginPath(); x.arc(0, 0, o.r, o.sg > 0 ? 0 : Math.PI, o.sg > 0 ? Math.PI : 2 * Math.PI); x.closePath(); x.fillStyle = o.f[0]; x.fill(); x.beginPath(); x.arc(0, 0, o.r * .82, o.sg > 0 ? 0 : Math.PI, o.sg > 0 ? Math.PI : 2 * Math.PI); x.closePath(); x.fillStyle = o.f[1]; x.fill(); x.restore(); return; }
        const g = x.createRadialGradient(-o.r * .35, -o.r * .35, o.r * .1, 0, 0, o.r); g.addColorStop(0, '#ffffffaa'); g.addColorStop(.3, o.f[0]); g.addColorStop(1, o.f[0]); x.fillStyle = g; x.beginPath(); x.arc(0, 0, o.r, 0, 7); x.fill();
        x.fillStyle = o.f[2]; x.beginPath(); x.ellipse(o.r * .25, -o.r * .95, o.r * .3, o.r * .14, -.5, 0, 7); x.fill(); x.restore(); };
      const draw = () => { if (!Fonds.pose(x, 'planche', 0, 0, W, H)) { const bg = x.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#6a4a3a'); bg.addColorStop(1, '#3a2418'); x.fillStyle = bg; x.fillRect(0, 0, W, H); if (P3.bois(x, 0, 0, W, H, 0)) { x.fillStyle = '#3a160799'; x.fillRect(0, 0, W, H); }
        x.strokeStyle = '#ffffff10'; x.lineWidth = 2; for (let i = 1; i < 6; i++) { x.beginPath(); x.moveTo(0, i * H / 6); x.lineTo(W, i * H / 6 + 8); x.stroke(); } }
        halves.forEach(h => fruit(h, true)); items.forEach(o => fruit(o)); drops.forEach(d => { x.globalAlpha = Math.max(0, d.t); x.fillStyle = d.c; x.beginPath(); x.arc(d.x, d.y, 3, 0, 7); x.fill(); }); x.globalAlpha = 1;
        const now = performance.now(); trail = trail.filter(p => now - p.t < 160); if (trail.length > 1) { x.strokeStyle = '#ffffffdd'; x.lineCap = 'round'; for (let i = 1; i < trail.length; i++) { x.lineWidth = 2 + i * 1.2; x.beginPath(); x.moveTo(trail[i - 1].x, trail[i - 1].y); x.lineTo(trail[i].x, trail[i].y); x.stroke(); } } };
      loop(k, dt => { if (!over && !k.busy()) step(dt); draw(); k.stat(`${u('score')} <b>${score}</b> · ${'❤️'.repeat(Math.max(0, lives))}${'🖤'.repeat(3 - Math.max(0, lives))}`); });
      k.toast(L('swipe'));
    } });

  // ================= Pluie de météores =================
  add({ id: 'meteor', c: ['#6a5aff', '#ff6a3a'], name: T('Pluie de météores', 'Meteor Shower', 'Mưa thiên thạch'), best: 'high',
    help: T('Fais glisser ton vaisseau de gauche à droite (doigt, souris ou flèches) : il tire tout seul. Les gros météores se brisent en plus petits. Ne te fais pas toucher : tu as trois boucliers. Les étoiles dorées doublent ton tir pendant quelques secondes.',
      'Slide your ship left and right (finger, mouse or arrow keys): it fires by itself. Big meteors break into smaller ones. Don’t get hit: you have three shields. Golden stars double your fire for a few seconds.',
      'Kéo phi thuyền sang trái, sang phải (ngón tay, chuột hoặc phím mũi tên): nó tự bắn. Thiên thạch lớn vỡ thành những mảnh nhỏ hơn. Đừng để bị va: bạn có ba lá chắn. Ngôi sao vàng giúp bắn đôi trong vài giây.'),
    icon: '<rect x="6" y="6" width="88" height="88" rx="14" fill="#0e0a2a"/><circle cx="20" cy="18" r="1.5" fill="#fff"/><circle cx="74" cy="12" r="1.5" fill="#fff"/><circle cx="84" cy="40" r="1.2" fill="#fff"/><circle cx="62" cy="30" r="12" fill="#8a6a5a"/><circle cx="58" cy="27" r="3" fill="#6a4a3a"/><circle cx="28" cy="44" r="7" fill="#8a6a5a"/><path d="M50 62v-14" stroke="#ffe46a" stroke-width="3"/><path d="M50 66l-12 18h24z" fill="#6ad0ff"/><path d="M50 60l-5 10h10z" fill="#fff"/>',
    init(k) {
      const { cv, x, W, H, pt } = canvas(k, 1.45, 420), SY = H - H * .09, keys = {};
      let ship = W / 2, target = W / 2, bullets = [], rocks = [], stars = [], pows = [], parts = [], score = 0, lives = 3, inv = 0, fire = 0, dbl = 0, spawnT = 1, t = 0, over = false, down = false;
      for (let i = 0; i < 60; i++) stars.push({ x: Math.random() * W, y: Math.random() * H, v: 20 + Math.random() * 60 });
      k.on(cv, 'pointerdown', e => { e.preventDefault(); down = true; target = pt(e)[0]; });
      k.on(window, 'pointermove', e => { if (down || e.pointerType === 'mouse') target = pt(e)[0]; });
      k.on(window, 'pointerup', () => { down = false; });
      k.key(e => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { keys[e.key] = 1; e.preventDefault(); } }); k.keyup(e => { keys[e.key] = 0; });
      const rock = (sz, x0, y0, vx) => ({ x: x0, y: y0, vx, vy: H * (.12 + Math.random() * .1 + Math.min(.25, t / 400)), sz, r: W * [.03, .05, .075][sz], hp: sz + 1, a: Math.random() * 6, va: (Math.random() - .5) * 2, pts: [...Array(9).keys()].map(() => .78 + Math.random() * .3) });
      const boom = (x0, y0, n, c) => { for (let i = 0; i < n; i++) { const a = Math.random() * 7, v = W * (.1 + Math.random() * .4); parts.push({ x: x0, y: y0, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: .5 + Math.random() * .4, c }); } };
      const step = dt => { t += dt; if (keys.ArrowLeft) target = ship - W; if (keys.ArrowRight) target = ship + W; target = clamp(target, W * .06, W * .94);
        ship += clamp(target - ship, -W * 1.6 * dt, W * 1.6 * dt); if (inv > 0) inv -= dt; if (dbl > 0) dbl -= dt;
        fire -= dt; if (fire <= 0) { fire = .2; (dbl > 0 ? [-W * .025, W * .025] : [0]).forEach(o => bullets.push({ x: ship + o, y: SY - H * .04 })); beep(900, .015, 'square', .01); }
        spawnT -= dt; if (spawnT <= 0) { spawnT = Math.max(.45, 1.4 - t * .012); const sz = Math.random() < .35 ? 2 : Math.random() < .6 ? 1 : 0; rocks.push(rock(sz, W * (.1 + Math.random() * .8), -W * .1, (Math.random() - .5) * W * .15)); if (Math.random() < .07) pows.push({ x: W * (.1 + Math.random() * .8), y: -10 }); }
        stars.forEach(s => { s.y += s.v * dt; if (s.y > H) { s.y = 0; s.x = Math.random() * W; } });
        bullets.forEach(b => { b.y -= H * 1.2 * dt; }); bullets = bullets.filter(b => b.y > -10 && !b.dead);
        pows.forEach(p => { p.y += H * .18 * dt; if (Math.abs(p.x - ship) < W * .07 && Math.abs(p.y - SY) < H * .05) { p.dead = true; dbl = 8; beep(1320, .15, 'triangle', .05); } }); pows = pows.filter(p => !p.dead && p.y < H + 10);
        const born = [];
        for (const r of rocks) { r.x += r.vx * dt; r.y += r.vy * dt; r.a += r.va * dt; if (r.x < r.r || r.x > W - r.r) r.vx *= -1;
          for (const b of bullets) if (!b.dead && Math.hypot(b.x - r.x, b.y - r.y) < r.r) { b.dead = true; r.hp--; boom(b.x, b.y, 3, '#ffe46a');
            if (r.hp <= 0) { r.dead = true; score += [3, 2, 1][r.sz] * 5; boom(r.x, r.y, 12, '#b89a8a'); beep(200 + r.sz * 40, .08, 'sawtooth', .03); if (r.sz) for (const sg of [-1, 1]) born.push(rock(r.sz - 1, r.x, r.y, sg * W * .2)); } break; }
          if (!r.dead && inv <= 0 && Math.hypot(r.x - ship, r.y - SY) < r.r + W * .035) { r.dead = true; lives--; inv = 1.6; boom(ship, SY, 20, '#6ad0ff'); beep(120, .3, 'sawtooth', .06); k.toast(L('shipHit'));
            if (lives <= 0) { over = true; k.high(score); k.later(() => k.end(false, `${u('score')} ${score}`), 700); } } }
        rocks = rocks.filter(r => !r.dead && r.y < H + r.r * 2).concat(born);
        parts.forEach(p => { p.x += p.vx * dt; p.y += p.vy * dt; p.t -= dt; }); parts = parts.filter(p => p.t > 0); };
      const draw = () => { x.fillStyle = '#0e0a2a'; x.fillRect(0, 0, W, H); Fonds.pose(x, 'espace', 0, 0, W, H); stars.forEach(s => { x.fillStyle = `rgba(255,255,255,${s.v / 90})`; x.fillRect(s.x, s.y, 2, 2); });
        x.fillStyle = '#ffe46a'; bullets.forEach(b => x.fillRect(b.x - 1.5, b.y - 7, 3, 10));
        pows.forEach(p => { if (P3.pose(x, 'etoile', p.x, p.y, 28, 0, { ang: Math.sin(t * 3) * .4 })) return; x.fillStyle = '#ffd02a'; x.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2 + t * 3, d = i % 2 ? 5 : 11; x.lineTo(p.x + Math.cos(a) * d, p.y + Math.sin(a) * d); } x.fill(); });
        rocks.forEach(r => { if (P3.pose(x, 'meteore', r.x, r.y, r.r * 2.2, r.r * 2.2, { ang: r.a })) return; x.save(); x.translate(r.x, r.y); x.rotate(r.a); x.fillStyle = '#8a6a5a'; x.beginPath(); r.pts.forEach((m, i) => { const a = i / r.pts.length * 6.283; x.lineTo(Math.cos(a) * r.r * m, Math.sin(a) * r.r * m); }); x.closePath(); x.fill();
          x.fillStyle = '#6a4a3a'; x.beginPath(); x.arc(-r.r * .3, -r.r * .2, r.r * .22, 0, 7); x.fill(); x.beginPath(); x.arc(r.r * .3, r.r * .3, r.r * .15, 0, 7); x.fill(); x.restore(); });
        parts.forEach(p => { x.globalAlpha = Math.min(1, p.t * 2); x.fillStyle = p.c; x.fillRect(p.x - 1.5, p.y - 1.5, 3, 3); }); x.globalAlpha = 1;
        if (!over && (inv <= 0 || Math.floor(inv * 10) % 2)) { const sw = W * .05; x.fillStyle = '#ff8a3a'; x.beginPath(); x.moveTo(ship - sw * .4, SY + sw * .9); x.lineTo(ship, SY + sw * (1.3 + Math.random() * .4)); x.lineTo(ship + sw * .4, SY + sw * .9); x.fill(); if (!P3.pose(x, 'fusee', ship, SY, sw * 3, sw * 3, { ang: -.5 })) {
          x.fillStyle = '#6ad0ff'; x.beginPath(); x.moveTo(ship, SY - sw * 1.2); x.lineTo(ship + sw, SY + sw); x.lineTo(ship - sw, SY + sw); x.closePath(); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.moveTo(ship, SY - sw * .6); x.lineTo(ship + sw * .35, SY + sw * .2); x.lineTo(ship - sw * .35, SY + sw * .2); x.fill(); }
          if (dbl > 0) { x.strokeStyle = '#ffd02a88'; x.lineWidth = 2; x.beginPath(); x.arc(ship, SY, sw * 1.6, 0, 7); x.stroke(); } } };
      loop(k, dt => { if (!over && !k.busy()) step(dt); draw(); k.stat(`${u('score')} <b>${score}</b> · ${'🛡️'.repeat(Math.max(0, lives))}`); });
      k.toast(L('drag'));
    } });
})();
