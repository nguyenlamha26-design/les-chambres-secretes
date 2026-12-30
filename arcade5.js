// Jeux hors ligne, cinquième série : fusion de fruits, échange de fruits, lancer de couteaux, saut vers les nuages,
// défense spatiale, traverse la route, pont-bâton et paniers. Code, dessins et règles écrits de zéro.
(() => {
  'use strict';
  // Pièces 3D (pieces.js) ; sans elles, chaque jeu garde son ancien dessin
  const P3 = window.Pieces || { pose: () => false, dalle: () => false, sol: () => false, bois: () => false, poseEmo: () => false, bille: () => false, url: () => '', emo: e => e, charge() {} }, emo = P3.emo;
  const A = window.Arcade; if (!A || !A.kit) return;
  const { add, T, X, u, click, beep, rnd } = A.kit;
  const S = {
    next: T('Suivant', 'Next', 'Tiếp'), overflow: T('Le panier déborde !', 'The basket overflows!', 'Tràn giỏ rồi!'), melon: T('Deux pastèques : bravo ! +100', 'Two watermelons: bravo! +100', 'Hai quả dưa hấu: tuyệt! +100'),
    moves: T('Coups', 'Moves', 'Lượt'), shuffled: T('Plus aucun échange possible : on mélange', 'No swap left: shuffling', 'Hết nước đi: xáo lại'),
    knives: T('Couteaux', 'Knives', 'Dao'), stage: T('Étape', 'Stage', 'Màn'), clang: T('Clang ! Le couteau a touché un autre couteau', 'Clang! The knife hit another knife', 'Keng! Dao chạm phải dao'), apple: T('Pomme ! +2', 'Apple! +2', 'Trúng táo! +2'),
    tapThrow: T('Touche l’écran pour lancer', 'Tap to throw', 'Chạm để phóng dao'), fellDown: T('Tombé !', 'Fell down!', 'Rơi mất rồi!'),
    holdSteer: T('Garde le doigt appuyé pour diriger', 'Hold your finger down to steer', 'Giữ ngón tay để điều khiển'),
    wave: T('Vague', 'Wave', 'Đợt'), landed: T('Ils ont atteint le sol', 'They reached the ground', 'Chúng đã xuống tới mặt đất'),
    tapHop: T('Touche pour avancer, glisse pour tourner', 'Tap to hop forward, swipe to turn', 'Chạm để nhảy lên, vuốt để rẽ'),
    squashed: T('Écrasé !', 'Squashed!', 'Bị xe tông!'), splash: T('Plouf !', 'Splash!', 'Ùm! Rơi xuống sông'), tooSlow: T('Trop lent !', 'Too slow!', 'Chậm quá!'),
    holdGrow: T('Garde appuyé pour allonger le bâton', 'Hold to grow the stick', 'Nhấn giữ để kéo dài que'), perfect: T('Pile au centre ! +1', 'Dead centre! +1', 'Chính giữa! +1'),
    swipeShoot: T('Glisse vers le haut pour tirer', 'Swipe up to shoot', 'Vuốt lên để ném'), swish: T('Sans toucher ! +3', 'Swish! +3', 'Vào thẳng! +3'), basket: T('Panier ! +2', 'Basket! +2', 'Vào rổ! +2'),
    timeUp: T('Temps écoulé', 'Time’s up', 'Hết giờ')
  };
  const L = (key, p) => { let s = X(S[key]); if (p) for (const n in p) s = s.split('{' + n + '}').join(p[n]); return s; };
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
  const loop = (k, fn) => { let last = 0; k.frame(t => { const dt = Math.min(.033, last ? (t - last) / 1000 : 0); last = t; fn(dt); }); };
  const rr = (x, a, b, w, h, r) => { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); };
  const TAU = Math.PI * 2, angd = (a, b) => { const d = ((a - b) % TAU + TAU) % TAU; return Math.min(d, TAU - d); };

  // ================= Fusion de fruits =================
  const FR = [['🍒', '#ff6a7a'], ['🍓', '#ff4a5a'], ['🍇', '#b07ae8'], ['🍊', '#ffa840'], ['🍋', '#ffe45a'], ['🍎', '#ff5a4a'], ['🍐', '#cce46a'], ['🍑', '#ffb896'], ['🍍', '#ffd44a'], ['🍈', '#bce890'], ['🍉', '#5ac85a']];
  const FRR = [.045, .057, .07, .084, .099, .116, .134, .153, .174, .198, .226], FPTS = [1, 3, 6, 10, 15, 21, 28, 36, 45, 55, 66];
  add({ id: 'merge', c: ['#ffd06a', '#ff5a4a'], name: T('Fusion de fruits', 'Fruit Merge', 'Gộp trái cây'), best: 'high',
    help: T('Fais tomber les fruits dans le panier en déplaçant le doigt, puis lâche. Quand deux fruits identiques se touchent, ils fusionnent en un fruit plus gros : cerise, fraise, raisin, mandarine, citron, pomme, poire, pêche, ananas, melon… jusqu’à la pastèque ! Si les fruits dépassent la ligne rouge trop longtemps, la partie s’arrête.',
      'Drop fruit into the basket by moving your finger, then letting go. When two identical fruits touch, they merge into a bigger one: cherry, strawberry, grape, tangerine, lemon, apple, pear, peach, pineapple, melon… all the way to the watermelon! If the fruit stays above the red line too long, the game ends.',
      'Di ngón tay để chọn chỗ rồi thả trái cây vào giỏ. Hai trái giống nhau chạm vào nhau sẽ gộp thành trái to hơn: anh đào, dâu, nho, quýt, chanh, táo, lê, đào, dứa, dưa lưới… cho tới dưa hấu! Nếu trái cây vượt vạch đỏ quá lâu thì thua.'),
    icon: '<rect x="6" y="6" width="88" height="88" rx="14" fill="#fff4d8"/><path d="M10 30v58h80V30" stroke="#c8a060" stroke-width="4" fill="none"/><circle cx="34" cy="68" r="18" fill="#5ac85a"/><circle cx="66" cy="72" r="14" fill="#ff5a4a"/><circle cx="60" cy="48" r="10" fill="#ffa840"/><circle cx="40" cy="42" r="7" fill="#ff6a7a"/><circle cx="50" cy="18" r="8" fill="#b07ae8"/><path d="M50 26v6" stroke="#8a6a3a" stroke-width="2" stroke-dasharray="2 2"/>',
    init(k) {
      const { cv, x, W, H, pt } = canvas(k, 1.4, 440), TOP = H * .17, G = H * 1.7, R = l => W * FRR[l];
      let balls = [], parts = [], cur = rnd(4), nxt = rnd(5), aim = W / 2, cool = 0, score = 0, danger = 0, over = false, down = false;
      const drop = () => { if (cool > 0 || over || k.busy()) return; const r = R(cur); balls.push({ x: clamp(aim, r + 2, W - r - 2), y: TOP * .5, vx: 0, vy: 0, l: cur, age: 0, pop: 0 }); cur = nxt; nxt = rnd(5); cool = .5; beep(420, .04, 'triangle', .03); };
      k.on(cv, 'pointerdown', e => { e.preventDefault(); down = true; aim = pt(e)[0]; });
      k.on(window, 'pointermove', e => { if (down || e.pointerType === 'mouse') aim = pt(e)[0]; });
      k.on(window, 'pointerup', () => { if (down) { down = false; drop(); } });
      k.key(e => { if (e.key === 'ArrowLeft') aim -= W * .04; else if (e.key === 'ArrowRight') aim += W * .04; else if (e.key === ' ' || e.key === 'ArrowDown') drop(); else return; e.preventDefault(); aim = clamp(aim, 0, W); });
      const merge = (a, b) => { a.dead = b.dead = true; const l = a.l + 1, mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
        for (let i = 0; i < 12; i++) { const an = Math.random() * TAU, v = W * (.2 + Math.random() * .4); parts.push({ x: mx, y: my, vx: Math.cos(an) * v, vy: Math.sin(an) * v, t: .5, c: FR[a.l][1] }); }
        beep(300 + l * 70, .09, 'triangle', .05);
        if (l > 10) { score += 100; k.toast(L('melon')); return; }
        score += FPTS[l]; balls.push({ x: mx, y: my, vx: (a.vx + b.vx) / 2, vy: Math.min(a.vy, b.vy) * .4, l, age: 1, pop: .25 }); };
      const sub = h => {
        for (const b of balls) { const r = R(b.l); b.vy += G * h; b.x += b.vx * h; b.y += b.vy * h; b.age += h; b.vx *= .996; b.vy *= .998;
          if (b.x < r) { b.x = r; b.vx = Math.abs(b.vx) * .3; } if (b.x > W - r) { b.x = W - r; b.vx = -Math.abs(b.vx) * .3; }
          if (b.y > H - r) { b.y = H - r; if (b.vy > 0) b.vy *= -.12; b.vx *= .97; } }
        for (let i = 0; i < balls.length; i++) for (let j = i + 1; j < balls.length; j++) { const a = balls[i], b = balls[j]; if (a.dead || b.dead) continue;
          const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || .01, ra = R(a.l), rb = R(b.l), rs = ra + rb; if (d >= rs) continue;
          if (a.l === b.l) { merge(a, b); continue; }
          const nx = dx / d, ny = dy / d, ov = rs - d, ma = ra * ra, mb = rb * rb, tt = ma + mb;
          a.x -= nx * ov * mb / tt; a.y -= ny * ov * mb / tt; b.x += nx * ov * ma / tt; b.y += ny * ov * ma / tt;
          const rv = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny; if (rv < 0) { const im = -1.1 * rv / (1 / ma + 1 / mb); a.vx -= im * nx / ma; a.vy -= im * ny / ma; b.vx += im * nx / mb; b.vy += im * ny / mb; } }
        balls = balls.filter(b => !b.dead); };
      const step = dt => { cool -= dt; for (let s = 0; s < 4; s++) sub(dt / 4); balls.forEach(b => { if (b.pop > 0) b.pop -= dt; });
        parts.forEach(p => { p.x += p.vx * dt; p.y += p.vy * dt; p.t -= dt; }); parts = parts.filter(p => p.t > 0);
        const high = balls.some(b => b.age > 1.5 && b.y - R(b.l) < TOP); danger = high ? danger + dt : Math.max(0, danger - dt * 2);
        if (danger > 2.2) { over = true; k.high(score); k.later(() => k.end(false, `${L('overflow')} · ${u('score')} ${score}`), 400); } };
      const fruit = (px, py, l, sc = 1) => { const r = R(l) * sc, g = x.createRadialGradient(px - r * .3, py - r * .35, r * .1, px, py, r); g.addColorStop(0, '#ffffffcc'); g.addColorStop(.35, FR[l][1]); g.addColorStop(1, FR[l][1]);
        x.fillStyle = g; x.beginPath(); x.arc(px, py, r, 0, TAU); x.fill(); x.strokeStyle = '#0002'; x.lineWidth = 1.5; x.stroke();
        if (P3.poseEmo(x, FR[l][0], px, py, r * 1.58)) { x.strokeStyle = '#ffffffb0'; x.lineCap = 'round'; x.lineWidth = Math.max(1.5, r * .08); x.beginPath(); x.arc(px, py, r * .86, Math.PI * 1.08, Math.PI * 1.42); x.stroke(); x.lineCap = 'butt'; return; }
        x.font = `${Math.round(r * 1.25)}px serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(FR[l][0], px, py + r * .06); };
      const draw = () => { if (!Fonds.pose(x, 'caisse', 0, 0, W, H)) { const bg = x.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#fff6e0'); bg.addColorStop(1, '#f0d8a8'); x.fillStyle = bg; x.fillRect(0, 0, W, H); P3.bois(x, 0, 0, W, H, .35);
        x.strokeStyle = '#d8b88044'; x.lineWidth = 2; for (let i = 1; i < 8; i++) { x.beginPath(); x.moveTo(i * W / 8, TOP); x.lineTo(i * W / 8, H); x.stroke(); } }
        x.setLineDash([8, 6]); x.strokeStyle = danger > 0 ? `rgba(232,64,58,${.5 + .5 * Math.sin(performance.now() / 80)})` : '#e8403a66'; x.lineWidth = 2; x.beginPath(); x.moveTo(0, TOP); x.lineTo(W, TOP); x.stroke(); x.setLineDash([]);
        if (!over && cool <= 0) { const r = R(cur), ax = clamp(aim, r + 2, W - r - 2); x.strokeStyle = '#8a6a3a55'; x.setLineDash([3, 5]); x.beginPath(); x.moveTo(ax, TOP * .5 + r); x.lineTo(ax, H); x.stroke(); x.setLineDash([]); fruit(ax, TOP * .5, cur); }
        balls.forEach(b => fruit(b.x, b.y, b.l, b.pop > 0 ? 1 + b.pop : 1));
        parts.forEach(p => { x.globalAlpha = p.t * 2; x.fillStyle = p.c; x.beginPath(); x.arc(p.x, p.y, 3, 0, TAU); x.fill(); }); x.globalAlpha = 1;
        x.fillStyle = '#8a6a3a'; x.font = `600 ${Math.round(W * .032)}px Be Vietnam Pro, Segoe UI, system-ui, sans-serif`; x.textAlign = 'right'; x.textBaseline = 'middle'; x.fillText(X(S.next), W - W * .1, TOP * .28);
        x.font = `${Math.round(W * .06)}px serif`; x.textAlign = 'center'; if (!P3.poseEmo(x, FR[nxt][0], W - W * .05, TOP * .3, W * .075)) x.fillText(FR[nxt][0], W - W * .05, TOP * .3); };
      loop(k, dt => { if (!over && !k.busy()) step(dt); draw(); k.stat(`${u('score')} <b>${score}</b>`); });
    } });

  // ================= Échange de fruits =================
  const MF = ['🍎', '🍊', '🍋', '🍇', '🍓', '🥝'];
  add({ id: 'fruitswap', c: ['#ff7a9a', '#ffd04a'], name: T('Échange de fruits', 'Fruit Swap', 'Đổi chỗ trái cây'), best: 'high',
    help: T('Échange deux fruits voisins (glisse le doigt de l’un vers l’autre, ou touche-les l’un après l’autre) pour en aligner au moins trois pareils en ligne ou en colonne : ils disparaissent et les fruits du dessus tombent. Les réactions en chaîne multiplient les points. Tu as 25 coups pour faire le meilleur score.',
      'Swap two neighbouring fruits (slide your finger from one to the other, or tap them one after the other) to line up at least three of a kind across or down: they vanish and the fruit above falls. Chain reactions multiply the points. You have 25 moves to get the best score.',
      'Đổi chỗ hai trái cạnh nhau (vuốt từ trái này sang trái kia, hoặc chạm lần lượt) để xếp ít nhất ba trái giống nhau theo hàng ngang hoặc dọc: chúng biến mất và trái phía trên rơi xuống. Nổ liên hoàn được nhân điểm. Bạn có 25 lượt để ghi điểm cao nhất.'),
    icon: '<rect x="6" y="6" width="88" height="88" rx="14" fill="#5a2a6a"/><g font-size="22" text-anchor="middle"><text x="24" y="34">🍎</text><text x="50" y="34">🍋</text><text x="76" y="34">🍎</text><text x="24" y="60">🍇</text><text x="50" y="60">🍎</text><text x="76" y="60">🍓</text><text x="24" y="86">🍊</text><text x="50" y="86">🥝</text><text x="76" y="86">🍊</text></g><path d="M44 40l6-6 6 6" stroke="#fff" stroke-width="3" fill="none"/>',
    init(k) {
      const N = 8; let g = [], sel = -1, score = 0, moves = 25, busy = false, over = false, fresh = new Set(), popS = new Set(), hint = [], idle = 0, swiped = false;
      const box = k.add('div', 'kfs');
      const matches = a => { const m = new Set();
        for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) { const i = r * N + c, v = a[i]; if (v < 0) continue;
          if (c <= N - 3 && a[i + 1] === v && a[i + 2] === v) for (let j = c; j < N && a[r * N + j] === v; j++) m.add(r * N + j);
          if (r <= N - 3 && a[i + N] === v && a[i + 2 * N] === v) for (let j = r; j < N && a[j * N + c] === v; j++) m.add(j * N + c); }
        return m; };
      const sw = (a, i, j) => { const b = a.slice(); [b[i], b[j]] = [b[j], b[i]]; return b; };
      const adj = (i, j) => (Math.abs(i - j) === 1 && (i / N | 0) === (j / N | 0)) || Math.abs(i - j) === N;
      const findMove = () => { for (let i = 0; i < N * N; i++) for (const j of [i % N < N - 1 ? i + 1 : -1, i + N < N * N ? i + N : -1]) if (j >= 0 && matches(sw(g, i, j)).size) return [i, j]; return null; };
      const fill = () => { do { g = [...Array(N * N)].map(() => rnd(MF.length)); let m; while ((m = matches(g)).size) m.forEach(i => { g[i] = rnd(MF.length); }); } while (!findMove()); };
      const render = () => { box.innerHTML = g.map((v, i) => `<button data-i="${i}" class="${i === sel ? 'on' : ''}${popS.has(i) ? ' kfsp' : ''}${fresh.has(i) ? ' kfsd' : ''}${hint.includes(i) ? ' kfsh' : ''}">${v >= 0 ? emo(MF[v]) : ''}</button>`).join('');
        k.stat(`${u('score')} <b>${score}</b> · ${X(S.moves)} <b>${moves}</b>`); };
      const resolve = combo => { const m = matches(g);
        if (!m.size) { fresh = new Set(); render(); busy = false;
          if (moves <= 0) { over = true; k.high(score); return k.later(() => k.end(true, `${u('score')} ${score}`), 500); }
          if (!findMove()) { k.toast(L('shuffled')); fill(); fresh = new Set(g.map((_, i) => i)); render(); } return; }
        score += m.size * 10 * combo + Math.max(0, m.size - 3) * 20; if (combo > 1) k.toast(`Combo ×${combo}`); popS = m; fresh = new Set(); render();
        beep(480 + combo * 120, .08, 'triangle', .05);
        k.later(() => { m.forEach(i => { g[i] = -1; }); popS = new Set(); fresh = new Set();
          for (let c = 0; c < N; c++) { const vals = []; let low = -1; for (let r = N - 1; r >= 0; r--) { const v = g[r * N + c]; if (v >= 0) vals.push(v); else if (low < 0) low = r; }
            if (low < 0) continue; for (let q = 0; q < N; q++) { const r = N - 1 - q; g[r * N + c] = q < vals.length ? vals[q] : rnd(MF.length); if (r <= low) fresh.add(r * N + c); } }
          render(); k.later(() => resolve(combo + 1), 280); }, 260); };
      const trySwap = (i, j) => { if (busy || over || !adj(i, j)) return; busy = true; sel = -1; hint = []; idle = 0; g = sw(g, i, j); fresh = new Set([i, j]); render(); click();
        if (!matches(g).size) { k.later(() => { g = sw(g, i, j); fresh = new Set([i, j]); render(); beep(160, .08, 'square', .03); busy = false; }, 240); return; }
        moves--; k.later(() => resolve(1), 200); };
      let p0 = null;
      k.on(box, 'pointerdown', e => { const b = e.target.closest('[data-i]'); p0 = b ? { i: +b.dataset.i, x: e.clientX, y: e.clientY } : null; });
      k.on(window, 'pointerup', e => { if (!p0) return; const dx = e.clientX - p0.x, dy = e.clientY - p0.y, i = p0.i; p0 = null; if (Math.max(Math.abs(dx), Math.abs(dy)) < 18) return;
        swiped = true; const j = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? (i % N < N - 1 ? i + 1 : -1) : (i % N ? i - 1 : -1)) : (dy > 0 ? i + N : i - N); if (j >= 0 && j < N * N) trySwap(i, j); });
      k.on(box, 'click', e => { if (swiped) { swiped = false; return; } const b = e.target.closest('[data-i]'); if (!b || busy || over) return; const i = +b.dataset.i; idle = 0;
        if (sel >= 0 && adj(sel, i)) return trySwap(sel, i); sel = sel === i ? -1 : i; click(); render(); });
      k.every(() => { if (busy || over || k.busy()) return; if (++idle >= 6 && !hint.length) { hint = findMove() || []; render(); } }, 1000);
      fill(); fresh = new Set(g.map((_, i) => i)); render();
    } });

  // ================= Lancer de couteaux =================
  add({ id: 'knife', c: ['#5ac85a', '#e8403a'], name: T('Lancer de couteaux', 'Knife Throw', 'Phóng dao'), best: 'high',
    help: T('Une pastèque tourne en haut de l’écran. Touche l’écran pour lancer un couteau : il se plante dedans. Plante tous tes couteaux pour passer à l’étape suivante, mais ne touche jamais un couteau déjà planté ! Les pommes posées sur le bord rapportent des points en plus. La pastèque tourne de plus en plus bizarrement.',
      'A watermelon spins at the top of the screen. Tap to throw a knife: it sticks into it. Stick all your knives to reach the next stage, but never hit a knife that is already stuck! Apples on the edge give extra points. The watermelon spins more and more strangely.',
      'Một quả dưa hấu xoay ở phía trên. Chạm màn hình để phóng dao: dao sẽ cắm vào dưa. Cắm hết dao để qua màn, nhưng đừng để chạm vào con dao đã cắm! Táo trên mép dưa cho thêm điểm. Dưa sẽ xoay ngày càng khó đoán.'),
    icon: '<rect x="6" y="6" width="88" height="88" rx="14" fill="#2a3a5a"/><circle cx="50" cy="38" r="24" fill="#3a9a3a"/><circle cx="50" cy="38" r="19" fill="#ff5a5a"/><g fill="#2a2a2a"><ellipse cx="44" cy="32" rx="1.6" ry="2.4"/><ellipse cx="56" cy="36" rx="1.6" ry="2.4"/><ellipse cx="48" cy="44" rx="1.6" ry="2.4"/></g><path d="M47 62h6l-1 16h-4z" fill="#d8dce8"/><rect x="46" y="78" width="8" height="12" rx="2" fill="#8a5a2a"/><path d="M28 20l-8-8M74 22l8-10" stroke="#d8dce8" stroke-width="4"/>',
    init(k) {
      const { cv, x, W, H } = canvas(k, 1.45, 420), cx = W / 2, cy = H * .3, R = W * .19, KL = W * .17, KY = H * .84;
      let stage = 1, rot = 0, t = 0, stuck = [], apples = [], left = 0, fly = null, fall = null, score = 0, over = false, clear = 0, burst = [], pat = 0, spd = 1.5, shake = 0;
      const setup = () => { stuck = []; apples = []; left = 5 + Math.min(5, stage); pat = stage % 5 === 0 ? 2 : stage > 3 ? 1 : 0; spd = 1.3 + stage * .1;
        const obs = stage > 2 ? 1 + rnd(Math.min(3, stage - 1)) : 0; for (let i = 0; i < obs; i++) stuck.push({ a: i * TAU / obs + Math.random() * .5, pre: true });
        if (Math.random() < .7) apples.push({ a: Math.random() * TAU }); };
      const speed = () => pat === 0 ? spd : pat === 1 ? spd * (1.1 + Math.sin(t * 1.4) * 1.0) : spd * 1.5 * (Math.sin(t * .8) > 0 ? 1 : -1);
      const shoot = () => { if (fly || over || clear > 0 || left <= 0 || k.busy()) return; fly = { y: KY }; left--; beep(700, .03, 'square', .02); };
      k.on(cv, 'pointerdown', e => { e.preventDefault(); shoot(); }); k.key(e => { if (e.key === ' ' || e.key === 'ArrowUp') { e.preventDefault(); shoot(); } });
      const step = dt => { t += dt; rot += speed() * dt; if (shake > 0) shake -= dt;
        if (clear > 0) { clear -= dt; if (clear <= 0) { stage++; setup(); } }
        if (fall) { fall.vy += H * 3 * dt; fall.y += fall.vy * dt; fall.a += 8 * dt; fall.x += fall.vx * dt; }
        if (fly) { fly.y -= H * 2.8 * dt;
          if (fly.y <= cy + R) { const rel = ((Math.PI / 2 - rot) % TAU + TAU) % TAU;
            if (stuck.some(s => angd(s.a, rel) < .19)) { over = true; fall = { x: cx, y: cy + R, vx: W * (Math.random() - .5), vy: -H * .3, a: 0 }; fly = null; beep(1400, .08, 'square', .05); k.later(() => beep(200, .3, 'sawtooth', .05), 90); k.toast(L('clang')); k.high(score); k.later(() => k.end(false, `${X(S.stage)} ${stage} · ${u('score')} ${score}`), 900); return; }
            stuck.push({ a: rel }); score++; fly = null; shake = .08; beep(240, .06, 'triangle', .05);
            const ap = apples.findIndex(p => angd(p.a, rel) < .25); if (ap >= 0) { const p = apples.splice(ap, 1)[0], w = p.a + rot; score += 2; k.toast(L('apple')); for (let i = 0; i < 10; i++) burst.push({ x: cx + Math.cos(w) * (R + W * .04), y: cy + Math.sin(w) * (R + W * .04), vx: (Math.random() - .5) * W, vy: (Math.random() - .5) * W, t: .6, c: '#ff4a3a' }); }
            if (!left) { clear = .9; [523, 659, 784, 1046].forEach((f, j) => k.later(() => beep(f, .08, 'triangle', .05), j * 70));
              for (let i = 0; i < 40; i++) { const a = Math.random() * TAU, v = W * (.3 + Math.random() * .6); burst.push({ x: cx + Math.cos(a) * R * .6, y: cy + Math.sin(a) * R * .6, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 1, c: i % 3 ? '#ff5a5a' : '#3a9a3a' }); } } } }
        burst.forEach(b => { b.vy += H * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.t -= dt; }); burst = burst.filter(b => b.t > 0); };
      const knife = (len) => { if (P3.pose(x, 'couteau', 0, len / 2, len * .27, len)) return; x.fillStyle = '#e4e8f0'; x.beginPath(); x.moveTo(0, 0); x.lineTo(W * .018, len * .12); x.lineTo(W * .016, len * .6); x.lineTo(-W * .016, len * .6); x.lineTo(-W * .012, len * .12); x.closePath(); x.fill();
        x.fillStyle = '#b8c0d0'; x.fillRect(-W * .002, len * .1, W * .004, len * .48); x.fillStyle = '#8a5a2a'; rr(x, -W * .02, len * .6, W * .04, len * .4, 4); x.fill(); x.fillStyle = '#5a3a1a'; x.fillRect(-W * .024, len * .58, W * .048, len * .05); };
      const draw = () => { x.fillStyle = '#1e2a44'; x.fillRect(0, 0, W, H); Fonds.pose(x, 'dojo', 0, 0, W, H); const sx = shake > 0 ? (Math.random() - .5) * 4 : 0;
        x.save(); x.translate(cx + sx, cy - (shake > 0 ? 4 : 0));
        stuck.forEach(s => { x.save(); x.rotate(s.a + rot - Math.PI / 2); x.translate(0, R * .82); knife(KL); x.restore(); });
        apples.forEach(p => { const w = p.a + rot, ax = Math.cos(w) * (R + W * .04), ay = Math.sin(w) * (R + W * .04); if (P3.pose(x, 'pomme', ax, ay, W * .085, W * .085, { ang: w + Math.PI / 2 })) return; x.fillStyle = '#e8403a'; x.beginPath(); x.arc(ax, ay, W * .035, 0, TAU); x.fill(); x.fillStyle = '#3a9a3a'; x.beginPath(); x.ellipse(ax + W * .01, ay - W * .035, W * .014, W * .007, -.5, 0, TAU); x.fill(); });
        if (clear <= 0) { x.rotate(rot); if (!P3.pose(x, 'tranche', 0, 0, R * 2, R * 2)) { x.fillStyle = '#2a7a2a'; x.beginPath(); x.arc(0, 0, R, 0, TAU); x.fill(); x.fillStyle = '#5ac85a'; x.beginPath(); x.arc(0, 0, R * .93, 0, TAU); x.fill(); x.fillStyle = '#f0f8d8'; x.beginPath(); x.arc(0, 0, R * .86, 0, TAU); x.fill();
          x.fillStyle = '#ff5a5a'; x.beginPath(); x.arc(0, 0, R * .8, 0, TAU); x.fill(); x.fillStyle = '#2a2020'; for (let i = 0; i < 10; i++) { const a = i * TAU / 10, d = R * (i % 2 ? .45 : .62); x.beginPath(); x.ellipse(Math.cos(a) * d, Math.sin(a) * d, 2.2, 3.6, a, 0, TAU); x.fill(); } } }
        x.restore();
        burst.forEach(b => { x.globalAlpha = Math.max(0, b.t); x.fillStyle = b.c; x.fillRect(b.x - 3, b.y - 3, 6, 6); }); x.globalAlpha = 1;
        if (fly) { x.save(); x.translate(cx, fly.y); knife(KL); x.restore(); } else if (!over && left > 0 && clear <= 0) { x.save(); x.translate(cx, KY); knife(KL); x.restore(); }
        if (fall) { x.save(); x.translate(fall.x, fall.y); x.rotate(fall.a); knife(KL); x.restore(); }
        for (let i = 0; i < left; i++) { x.save(); x.translate(W * .06, H * .95 - i * H * .035); x.rotate(Math.PI / 4); x.fillStyle = '#e4e8f0'; x.fillRect(-2, -8, 4, 10); x.fillStyle = '#8a5a2a'; x.fillRect(-2.5, 2, 5, 6); x.restore(); }
        x.fillStyle = '#fff'; x.font = `700 ${Math.round(W * .045)}px Be Vietnam Pro, Segoe UI, system-ui, sans-serif`; x.textAlign = 'center'; x.fillText(`${X(S.stage)} ${stage}`, cx, H * .07); };
      setup(); loop(k, dt => { if (!k.busy()) step(dt); draw(); k.stat(`${u('score')} <b>${score}</b> · 🔪 ${left}`); }); k.toast(L('tapThrow'));
    } });

  // ================= Saut vers les nuages =================
  add({ id: 'jump', c: ['#8ad8ff', '#7ae05a'], name: T('Saut vers les nuages', 'Cloud Jump', 'Nhảy lên mây'), best: 'high', fmt: v => `${v} m`,
    help: T('Le petit bonhomme rebondit tout seul de plateforme en plateforme. Dirige-le en gardant le doigt appuyé du côté où il doit aller (ou avec les flèches). Les plateformes bleues bougent, les brunes cassent, les ressorts propulsent très haut. En sortant d’un côté, on revient par l’autre. Ne tombe pas !',
      'The little fellow bounces by himself from platform to platform. Steer him by holding your finger down where he should go (or with the arrow keys). Blue platforms move, brown ones break, springs launch you very high. Leaving one side brings you back on the other. Don’t fall!',
      'Bạn nhỏ tự bật nhảy từ bậc này sang bậc khác. Giữ ngón tay ở phía muốn đi để điều khiển (hoặc dùng phím mũi tên). Bậc xanh dương di chuyển, bậc nâu sẽ gãy, lò xo bật rất cao. Đi ra một bên sẽ hiện lại ở bên kia. Đừng để rơi!'),
    icon: '<rect x="6" y="6" width="88" height="88" rx="14" fill="#8ad8ff"/><ellipse cx="28" cy="24" rx="14" ry="6" fill="#fff"/><rect x="14" y="78" width="30" height="7" rx="3" fill="#5ac85a"/><rect x="56" y="56" width="30" height="7" rx="3" fill="#4a8ae8"/><rect x="30" y="34" width="30" height="7" rx="3" fill="#a8703a"/><circle cx="66" cy="38" r="10" fill="#ffd84a"/><circle cx="63" cy="36" r="2" fill="#2a2030"/><circle cx="70" cy="36" r="2" fill="#2a2030"/><path d="M63 42q3 2 6 0" stroke="#2a2030" stroke-width="1.5" fill="none"/>',
    init(k) {
      const { cv, x, W, H, pt } = canvas(k, 1.5, 420), G = H * 2.4, JV = H * 1.3, PW = W * .18, PR = W * .045;
      let p = { x: W / 2, y: H * .8, vy: -JV, f: 1 }, plats = [], cam = 0, topY = H * .9, best = 0, over = false, tx = null, keys = {}, clouds = [];
      for (let i = 0; i < 6; i++) clouds.push({ x: Math.random() * W, y: Math.random() * H * 2 - H, s: .5 + Math.random() });
      const addPlat = () => { const d = Math.min(1, -topY / (H * 30)); topY -= H * (.1 + .05 * Math.random() + .1 * d * Math.random());
        const r = Math.random(), t = r < .07 ? 'spring' : r < .07 + .3 * d ? 'move' : 'norm';
        plats.push({ x: Math.random() * (W - PW), y: topY, t, vx: t === 'move' ? W * (.2 + .2 * d) * (Math.random() < .5 ? -1 : 1) : 0 });
        if (Math.random() < .15 + .25 * d) plats.push({ x: Math.random() * (W - PW), y: topY + H * .05, t: 'break', vx: 0 }); };
      plats.push({ x: W / 2 - PW / 2, y: H * .9, t: 'norm', vx: 0 }); while (topY > -H * 2) addPlat();
      k.on(cv, 'pointerdown', e => { e.preventDefault(); tx = pt(e)[0]; }); k.on(window, 'pointermove', e => { if (tx != null) tx = pt(e)[0]; }); k.on(window, 'pointerup', () => { tx = null; });
      k.key(e => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { keys[e.key] = 1; e.preventDefault(); } }); k.keyup(e => { keys[e.key] = 0; });
      const step = dt => { let vx = 0; if (keys.ArrowLeft) vx = -W * .95; else if (keys.ArrowRight) vx = W * .95; else if (tx != null) vx = tx < W / 2 ? -W * .95 : W * .95;
        if (vx) p.f = vx > 0 ? 1 : -1; const y0 = p.y; p.vy += G * dt; p.x += vx * dt; p.y += p.vy * dt; if (p.x < -PR) p.x += W + 2 * PR; if (p.x > W + PR) p.x -= W + 2 * PR;
        for (const q of plats) { if (q.t === 'move') { q.x += q.vx * dt; if (q.x < 0 || q.x > W - PW) q.vx *= -1; } if (q.gone) q.y += H * dt; }
        if (p.vy > 0) for (const q of plats) { if (q.gone || p.x < q.x - PR * .6 || p.x > q.x + PW + PR * .6 || y0 > q.y || p.y < q.y) continue;
          if (q.t === 'break') { q.gone = true; beep(180, .1, 'sawtooth', .03); continue; }
          p.y = q.y; p.vy = q.t === 'spring' ? -JV * 1.6 : -JV; beep(q.t === 'spring' ? 900 : 520, .05, 'triangle', .04); q.hit = .15; break; }
        plats.forEach(q => { if (q.hit > 0) q.hit -= dt; });
        if (p.y - cam < H * .4) cam = p.y - H * .4; best = Math.max(best, Math.round((H * .8 - p.y) / (H * .02)));
        while (topY > cam - H * .5) addPlat(); plats = plats.filter(q => q.y < cam + H + 60);
        if (p.y - cam > H + PR * 2) { over = true; beep(200, .4, 'sawtooth', .05); k.high(best); k.later(() => k.end(false, `${L('fellDown')} · ${best} m`), 300); } };
      const draw = () => { const h = clamp(-cam / (H * 40), 0, 1), g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, `hsl(${205 + h * 50},${70 - h * 30}%,${72 - h * 45}%)`); g.addColorStop(1, `hsl(${195 + h * 40},80%,${88 - h * 40}%)`); x.fillStyle = g; x.fillRect(0, 0, W, H); if (h > .02) Fonds.pose(x, 'espace', 0, 0, W, H); Fonds.pose(x, 'ciel', 0, 0, W, H, clamp(1.15 - h * 1.5, 0, 1));
        clouds.forEach(c => { let y = ((c.y - cam * .3) % (H * 1.4) + H * 1.4) % (H * 1.4) - H * .2; if (P3.pose(x, 'nuage', c.x, y, W * .3 * c.s, 0, { alpha: .9 })) return; x.fillStyle = '#ffffffb0'; x.beginPath(); x.ellipse(c.x, y, W * .12 * c.s, W * .045 * c.s, 0, 0, TAU); x.fill(); x.beginPath(); x.arc(c.x - W * .04 * c.s, y - W * .03 * c.s, W * .05 * c.s, 0, TAU); x.fill(); });
        for (const q of plats) { const y = q.y - cam + (q.hit > 0 ? 3 : 0), col = { norm: '#5ac85a', move: '#4a8ae8', break: '#a8703a', spring: '#5ac85a' }[q.t];
          x.globalAlpha = q.gone ? .5 : 1; x.fillStyle = col; if (q.t === 'norm' || q.t === 'spring' ? P3.pose(x, 'marche', q.x + PW / 2, y + PW * .115, PW * 1.06) : P3.dalle(x, 'tuile', q.x, y - 1, PW, H * .028, { col: q.t === 'move' ? '#5aa4ff' : '#c98a4e', b: H * .009 })) { /* plateforme 3D */ } else rr(x, q.x, y, PW, H * .02, 5); x.fill(); x.fillStyle = '#ffffff55'; x.fillRect(q.x + 4, y + 2, PW - 8, 3);
          if (q.t === 'break') { x.strokeStyle = '#5a3a1a'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(q.x + PW * .4, y); x.lineTo(q.x + PW * .5, y + H * .012); x.lineTo(q.x + PW * .45, y + H * .02); x.stroke(); }
          if (q.t === 'spring') { x.strokeStyle = '#888'; x.lineWidth = 2; x.beginPath(); for (let i = 0; i <= 4; i++) x.lineTo(q.x + PW / 2 + (i % 2 ? 5 : -5), y - i * 3); x.stroke(); x.fillStyle = '#e8403a'; x.fillRect(q.x + PW / 2 - 7, y - 15, 14, 3); } }
        x.globalAlpha = 1; const py = p.y - cam - PR, sq = p.vy < 0 ? 1.08 : .95;
        const e = PR * 1.45; if (window.Ames && Ames.bete(x, 'bonhomme', p.vy < -JV * .25 ? 0 : p.vy < JV * .3 ? 1 : p.vy < JV * 1.12 ? 2 : 3, p.x, p.y - cam - e * 1.28 * sq, e, { dir: p.f, sx: 1 / sq, sy: sq })) return;
        x.save(); x.translate(p.x, py); x.scale(p.f / sq, sq); x.fillStyle = '#ffd84a'; x.beginPath(); x.arc(0, 0, PR, 0, TAU); x.fill(); x.strokeStyle = '#c8a020'; x.lineWidth = 2; x.stroke();
        x.fillStyle = '#fff'; x.beginPath(); x.arc(PR * .3, -PR * .2, PR * .3, 0, TAU); x.fill(); x.fillStyle = '#2a2030'; x.beginPath(); x.arc(PR * .4, -PR * .2, PR * .14, 0, TAU); x.fill();
        x.strokeStyle = '#2a2030'; x.lineWidth = 1.6; x.beginPath(); x.arc(PR * .25, PR * .25, PR * .3, .2, 2.4); x.stroke(); x.fillStyle = '#ff9a9a'; x.beginPath(); x.arc(-PR * .3, PR * .2, PR * .14, 0, TAU); x.fill(); x.restore(); };
      loop(k, dt => { if (!over && !k.busy()) step(dt); draw(); k.stat(`⬆ <b>${best}</b> m`); }); k.toast(L('holdSteer'));
    } });

  // ================= Défense spatiale =================
  const SPR = [['00111100', '01111110', '11011011', '11111111', '00100100', '01000010'], ['01000010', '00100100', '01111110', '11011011', '11111111', '10100101'], ['00011000', '00111100', '01111110', '11011011', '01111110', '00100100']];
  const SPR2 = [['00111100', '01111110', '11011011', '11111111', '01011010', '10000001'], ['01000010', '10100101', '01111110', '11011011', '11111111', '01000010'], ['00011000', '00111100', '01111110', '11011011', '01111110', '01000010']];
  add({ id: 'invaders', c: ['#2a2a5a', '#7ae05a'], name: T('Défense spatiale', 'Space Defense', 'Phòng thủ vũ trụ'), best: 'high',
    help: T('Des rangées de petits envahisseurs descendent en zigzag. Fais glisser ton canon en bas de l’écran (doigt, souris ou flèches) : il tire tout seul. Abrite-toi derrière les boucliers, évite leurs bombes et vide chaque vague avant qu’ils n’atteignent le sol. Une soucoupe passe parfois tout en haut : elle rapporte gros.',
      'Rows of little invaders come down in a zigzag. Slide your cannon along the bottom (finger, mouse or arrow keys): it fires by itself. Hide behind the shields, dodge their bombs and clear each wave before they reach the ground. A saucer sometimes flies across the top: it is worth a lot.',
      'Từng hàng quái vật nhỏ tiến xuống theo đường zíc zắc. Kéo khẩu pháo ở dưới (ngón tay, chuột hoặc phím mũi tên): pháo tự bắn. Nấp sau lá chắn, né bom và tiêu diệt hết mỗi đợt trước khi chúng xuống tới đất. Thỉnh thoảng có đĩa bay bay ngang phía trên: bắn trúng được nhiều điểm.'),
    icon: '<rect x="6" y="6" width="88" height="88" rx="14" fill="#10122a"/>' + SPR[0].map((row, r) => [...row].map((b, c) => b === '1' ? `<rect x="${26 + c * 6}" y="${18 + r * 6}" width="6" height="6" fill="#7ae05a"/>` : '').join('')).join('') + '<rect x="42" y="74" width="16" height="8" fill="#6ad0ff"/><rect x="48" y="68" width="4" height="6" fill="#6ad0ff"/><rect x="49" y="56" width="2" height="8" fill="#ffe46a"/>',
    init(k) {
      const { cv, x, W, H, pt } = canvas(k, 1.35, 440), CO = 8, RO = 5, AW = W * .07, GX = W * .1, GY = H * .065, PY = H * .92, keys = {};
      let al, ox, oy, dir, stepT, frame = 0, wave = 1, ship = W / 2, target = W / 2, shots = [], bombs = [], parts = [], shields = [], ufo = null, score = 0, lives = 3, inv = 0, fire = 0, over = false, down = false, clearT = 0;
      const COLS = ['#ff6ab0', '#6ad0ff', '#6ad0ff', '#7ae05a', '#7ae05a'];
      const newWave = () => { al = [...Array(RO * CO)].map(() => true); ox = W * .06; oy = H * .1 + Math.min(4, wave - 1) * H * .025; dir = 1; stepT = 0; bombs = []; shots = [];
        if (wave === 1 || wave % 3 === 1) { shields = []; for (let s = 0; s < 3; s++) for (let r = 0; r < 4; r++) for (let c = 0; c < 7; c++) { if (r === 3 && c > 1 && c < 5) continue; shields.push({ x: W * (.17 + s * .33) - W * .07 + c * W * .02, y: H * .76 + r * W * .02 }); } } };
      const alive = () => al.reduce((n, a) => n + (a ? 1 : 0), 0);
      const pos = i => [ox + (i % CO) * GX, oy + (i / CO | 0) * GY];
      k.on(cv, 'pointerdown', e => { e.preventDefault(); down = true; target = pt(e)[0]; }); k.on(window, 'pointermove', e => { if (down || e.pointerType === 'mouse') target = pt(e)[0]; }); k.on(window, 'pointerup', () => { down = false; });
      k.key(e => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { keys[e.key] = 1; e.preventDefault(); } }); k.keyup(e => { keys[e.key] = 0; });
      const boom = (bx, by, c, n = 10) => { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = W * (.1 + Math.random() * .3); parts.push({ x: bx, y: by, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: .5, c }); } };
      const hitShield = (bx, by) => { const i = shields.findIndex(s => bx > s.x - 1 && bx < s.x + W * .02 + 1 && by > s.y && by < s.y + W * .02); if (i >= 0) { shields.splice(i, 1); return true; } return false; };
      const step = dt => { if (keys.ArrowLeft) target = ship - W; if (keys.ArrowRight) target = ship + W; target = clamp(target, W * .06, W * .94); ship += clamp(target - ship, -W * 1.3 * dt, W * 1.3 * dt); if (inv > 0) inv -= dt;
        if (clearT > 0) { clearT -= dt; if (clearT <= 0) { wave++; newWave(); } return; }
        fire -= dt; if (fire <= 0 && shots.length < 2) { fire = .42; shots.push({ x: ship, y: PY - H * .03 }); beep(880, .02, 'square', .015); }
        const n = alive(), interval = Math.max(.05, (.06 + n * .016) / (1 + (wave - 1) * .15)); stepT -= dt;
        if (stepT <= 0) { stepT = interval; frame ^= 1; let minX = W, maxX = 0, maxY = 0; al.forEach((a, i) => { if (!a) return; const [px, py] = pos(i); minX = Math.min(minX, px); maxX = Math.max(maxX, px + AW); maxY = Math.max(maxY, py + AW); });
          if ((dir > 0 && maxX + W * .015 > W) || (dir < 0 && minX - W * .015 < 0)) { dir *= -1; oy += H * .03; } else ox += dir * W * .015; beep(frame ? 110 : 90, .03, 'square', .02);
          if (maxY + H * .03 > H * .76 && shields.length) shields = shields.filter(s => s.y > maxY + H * .03);
          if (maxY > PY - H * .03) { over = true; k.high(score); k.toast(L('landed')); k.later(() => k.end(false, `${u('score')} ${score}`), 600); return; } }
        if (Math.random() < dt * (.8 + wave * .25)) { const cols = [...Array(CO).keys()].filter(c => al.some((a, i) => a && i % CO === c)); if (cols.length) { const c = cols[rnd(cols.length)]; let bi = -1; for (let r = RO - 1; r >= 0; r--) if (al[r * CO + c]) { bi = r * CO + c; break; } const [bx, by] = pos(bi); bombs.push({ x: bx + AW / 2, y: by + AW }); } }
        if (!ufo && Math.random() < dt * .06) ufo = { x: -W * .1, v: W * .25 }; if (ufo) { ufo.x += ufo.v * dt; if (ufo.x > W * 1.1) ufo = null; }
        for (const s of shots) { s.y -= H * 1.3 * dt; if (hitShield(s.x, s.y)) { s.dead = true; continue; }
          if (ufo && Math.abs(s.x - ufo.x) < W * .06 && Math.abs(s.y - H * .055) < H * .02) { const pts = 50 + rnd(3) * 50; score += pts; boom(ufo.x, H * .055, '#ff6a6a', 16); k.toast(`🛸 +${pts}`); ufo = null; s.dead = true; continue; }
          for (let i = 0; i < al.length; i++) { if (!al[i]) continue; const [px, py] = pos(i); if (s.x > px && s.x < px + AW && s.y > py && s.y < py + AW * .75) { al[i] = false; s.dead = true; score += [30, 20, 20, 10, 10][i / CO | 0]; boom(px + AW / 2, py + AW / 3, COLS[i / CO | 0]); beep(300, .05, 'sawtooth', .03); break; } } }
        shots = shots.filter(s => !s.dead && s.y > 0);
        for (const b of bombs) { b.y += H * .45 * dt; if (hitShield(b.x, b.y)) { b.dead = true; continue; }
          if (inv <= 0 && Math.abs(b.x - ship) < W * .045 && b.y > PY - H * .02 && b.y < PY + H * .03) { b.dead = true; lives--; inv = 1.5; boom(ship, PY, '#6ad0ff', 20); beep(140, .3, 'sawtooth', .05);
            if (lives <= 0) { over = true; k.high(score); k.later(() => k.end(false, `${X(S.wave)} ${wave} · ${u('score')} ${score}`), 700); return; } } }
        bombs = bombs.filter(b => !b.dead && b.y < H);
        parts.forEach(p => { p.x += p.vx * dt; p.y += p.vy * dt; p.t -= dt; }); parts = parts.filter(p => p.t > 0);
        if (!alive()) { clearT = 1.2; score += 100; k.toast(`${X(S.wave)} ${wave + 1}`); [523, 659, 784].forEach((f, j) => k.later(() => beep(f, .08, 'triangle', .05), j * 80)); } };
      const sprite = (pat, px, py, s, col) => { x.fillStyle = col; pat.forEach((row, r) => [...row].forEach((b, c) => { if (b === '1') x.fillRect(px + c * s, py + r * s, s + .3, s + .3); })); };
      const draw = () => { x.fillStyle = '#0c0e24'; x.fillRect(0, 0, W, H); Fonds.pose(x, 'espace', 0, 0, W, H); x.fillStyle = '#ffffff33'; for (let i = 0; i < 40; i++) x.fillRect((i * 97) % W, (i * 57) % (H * .9), 1.5, 1.5);
        al.forEach((a, i) => { if (!a) return; const [px, py] = pos(i), ty = [2, 1, 1, 0, 0][i / CO | 0]; if (window.Ames && Ames.bete(x, 'aliens', ty * 2 + frame, px + AW / 2, py + AW * .4, AW / 2.3)) return; sprite((frame ? SPR2 : SPR)[ty], px, py, AW / 8, COLS[i / CO | 0]); });
        x.fillStyle = '#5ae05a'; shields.forEach(s => x.fillRect(s.x, s.y, W * .02 + .3, W * .02 + .3));
        if (ufo && !(window.Ames && Ames.bete(x, 'aliens', 7, ufo.x, H * .052, W * .046, { ang: Math.sin(ufo.x * .05) * .12 }))) { x.fillStyle = '#ff6a6a'; x.beginPath(); x.ellipse(ufo.x, H * .055, W * .055, H * .012, 0, 0, TAU); x.fill(); x.fillStyle = '#ffd0d0'; x.beginPath(); x.ellipse(ufo.x, H * .047, W * .022, H * .012, 0, 0, TAU); x.fill(); }
        x.fillStyle = '#ffe46a'; shots.forEach(s => x.fillRect(s.x - 1.5, s.y - 8, 3, 10)); x.fillStyle = '#ff8a5a'; bombs.forEach(b => { x.fillRect(b.x - 2, b.y - 6, 4, 4); x.fillRect(b.x, b.y - 2, 4, 4); x.fillRect(b.x - 2, b.y + 2, 4, 4); });
        parts.forEach(p => { x.globalAlpha = p.t * 2; x.fillStyle = p.c; x.fillRect(p.x - 2, p.y - 2, 4, 4); }); x.globalAlpha = 1;
        if (!over && (inv <= 0 || Math.floor(inv * 10) % 2) && !(window.Ames && Ames.bete(x, 'aliens', 6, ship, PY - H * .004, W * .04, { ang: clamp((target - ship) / W, -.25, .25) }))) { x.fillStyle = '#6ad0ff'; x.fillRect(ship - W * .045, PY, W * .09, H * .022); x.fillRect(ship - W * .03, PY - H * .01, W * .06, H * .012); x.fillRect(ship - W * .008, PY - H * .026, W * .016, H * .018); }
        x.fillStyle = '#5ae05a55'; x.fillRect(0, PY + H * .035, W, 2); };
      newWave(); loop(k, dt => { if (!over && !k.busy()) step(dt); draw(); k.stat(`${u('score')} <b>${score}</b> · ${X(S.wave)} ${wave} · ${'❤️'.repeat(Math.max(0, lives))}`); });
    } });

  // ================= Traverse la route =================
  add({ id: 'cross', c: ['#7ad05a', '#5a5a6a'], name: T('Traverse la route', 'Road Crossing', 'Băng qua đường'), best: 'high',
    help: T('Aide la poule à aller le plus loin possible. Touche l’écran pour sauter en avant ; glisse à gauche, à droite ou vers le bas pour changer de direction (ou flèches). Évite les voitures, saute sur les troncs pour traverser la rivière (l’eau est profonde !) et contourne les arbres. Ne traîne pas : l’écran avance tout seul.',
      'Help the hen get as far as she can. Tap to hop forward; swipe left, right or down to change direction (or arrow keys). Dodge the cars, jump on the logs to cross the river (the water is deep!) and go round the trees. Don’t dawdle: the screen moves on by itself.',
      'Giúp cô gà đi càng xa càng tốt. Chạm màn hình để nhảy lên trước; vuốt sang trái, phải hoặc xuống để đổi hướng (hoặc phím mũi tên). Tránh ô tô, nhảy lên khúc gỗ để qua sông (nước sâu lắm!) và đi vòng qua cây. Đừng chậm trễ: màn hình tự tiến lên.'),
    icon: '<rect x="6" y="6" width="88" height="88" rx="14" fill="#7ad05a"/><rect x="6" y="34" width="88" height="24" fill="#5a5a6a"/><path d="M10 46h10M30 46h10M50 46h10M70 46h10" stroke="#fff" stroke-width="2"/><rect x="58" y="38" width="22" height="14" rx="3" fill="#e8403a"/><rect x="6" y="62" width="88" height="18" fill="#4aa8e8"/><rect x="14" y="65" width="30" height="12" rx="4" fill="#8a5a2a"/><rect x="40" y="16" width="14" height="14" rx="3" fill="#fff"/><rect x="44" y="11" width="6" height="5" fill="#e8403a"/><rect x="54" y="21" width="5" height="3" fill="#ffa030"/>',
    init(k) {
      const COLS = 9, { cv, x, W, H, pt } = canvas(k, 1.5, 420), CL = W / COLS, VIS = Math.ceil(H / CL) + 2;
      const lanes = new Map(); let pl = { r: 0, c: 4, f: 0, hop: 0 }, cam = -3, best = 0, over = false, deadT = null, lastLane = 'grass', run = 0;
      const lane = r => { if (lanes.has(r)) return lanes.get(r); let L2;
        if (r < 3) L2 = { t: 'grass', trees: r < 0 ? [0, 1, 2, 3, 5, 6, 7, 8] : [] };
        else { const d = Math.min(1, r / 150), w = Math.random(); let t = w < .35 ? 'grass' : w < .72 ? 'road' : 'river'; if (t === lastLane && t !== 'grass' && ++run > 3) t = 'grass'; if (t !== lastLane) run = 0;
          if (t === 'grass') { const trees = []; for (let c = 0; c < COLS; c++) if (Math.random() < .22) trees.push(c); while (trees.length > 4) trees.pop(); L2 = { t, trees }; }
          else if (t === 'road') { const dir = Math.random() < .5 ? -1 : 1, sp = 1.2 + Math.random() * 1.6 + d * 2, len = Math.random() < .25 ? 2 : 1, items = []; let p = -2; while (p < COLS + 3) { items.push({ x: p, len, col: ['#e8403a', '#3a8ae8', '#f0b020', '#a85ae8', '#3ab060'][rnd(5)] }); p += len + 2.5 + Math.random() * 3; } L2 = { t, dir, sp, items }; }
          else { const dir = Math.random() < .5 ? -1 : 1, sp = .8 + Math.random() * 1.1 + d, items = []; let p = -3; while (p < COLS + 3) { const len = 2 + rnd(3); items.push({ x: p, len }); p += len + 1.2 + Math.random() * 1.8; } L2 = { t, dir, sp, items }; }
          lastLane = t; }
        lanes.set(r, L2); return L2; };
      const blocked = (r, c) => { const l = lane(r); return l.t === 'grass' && l.trees.includes(c); };
      const die = why => { if (over) return; over = true; deadT = why; beep(why === 'splash' ? 200 : 120, .3, why === 'splash' ? 'sine' : 'sawtooth', .05); k.toast(L(why)); k.high(best); k.later(() => k.end(false, `${u('score')} ${best}`), 800); };
      const move = d => { if (over || k.busy()) return; const [dr, dc] = [[0, -1], [1, 0], [0, 1], [-1, 0]][d]; pl.f = d; const r = pl.r + dr, tl = lane(r); let c = pl.c + dc; if (tl.t !== 'river') c = Math.round(c);
        if (c < -.4 || c > COLS - .6 || r < cam - .5 || blocked(r, Math.round(c))) { beep(150, .03, 'square', .02); return; }
        pl.mv = performance.now(); pl.r = r; pl.c = c; pl.hop = .12; beep(600, .02, 'triangle', .03);
        if (pl.r > best) best = pl.r; };
      let p0 = null; k.on(cv, 'pointerdown', e => { e.preventDefault(); p0 = [e.clientX, e.clientY]; });
      k.on(window, 'pointerup', e => { if (!p0) return; const dx = e.clientX - p0[0], dy = e.clientY - p0[1]; p0 = null; if (Math.max(Math.abs(dx), Math.abs(dy)) < 22) return move(1); move(Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 0 : 2) : (dy < 0 ? 1 : 3)); });
      k.key(e => { const d = { ArrowLeft: 0, ArrowUp: 1, ArrowRight: 2, ArrowDown: 3 }[e.key]; if (d != null) { e.preventDefault(); move(d); } });
      const step = dt => { for (let r = Math.floor(cam) - 1; r < cam + VIS; r++) { const l = lane(r); if (l.items) for (const it of l.items) { it.x += l.dir * l.sp * dt; const span = COLS + 6; if (it.x > COLS + 3) it.x -= span; if (it.x + it.len < -3) it.x += span; } }
        if (pl.hop > 0) pl.hop -= dt; if (over) return; const l = lane(pl.r);
        if (l.t === 'road' && l.items.some(it => pl.c + .2 < it.x + it.len && pl.c + .8 > it.x)) return die('squashed');
        if (l.t === 'river' && pl.hop <= 0) { const on = l.items.find(it => pl.c + .5 > it.x && pl.c + .5 < it.x + it.len); if (!on) return die('splash'); pl.c += l.dir * l.sp * dt; if (pl.c < -.4 || pl.c > COLS - .6) return die('splash'); }
        const want = pl.r - 3; cam += (want > cam ? (want - cam) * 3 : 0) * dt + (best > 0 ? dt * (.25 + Math.min(.5, best / 200)) : 0);
        if (pl.r < cam - .6) die('tooSlow'); };
      const draw = () => { const rowY = r => H - (r - cam + 1) * CL;
        for (let r = Math.floor(cam) - 1; r < cam + VIS; r++) { const l = lane(r), y = rowY(r);
          if (l.t === 'grass') { if (!Fonds.tex(x, 'herbe', 0, y, W, CL + 1, W * .55, r * 37, r * 113)) { x.fillStyle = r % 2 ? '#7ad05a' : '#86da66'; x.fillRect(0, y, W, CL + 1); } l.trees.forEach(c => { if (P3.pose(x, 'arbre', c * CL + CL / 2, y + CL * .42, CL * 1.12, CL * 1.12)) return; x.fillStyle = '#6a4a2a'; x.fillRect(c * CL + CL * .42, y + CL * .55, CL * .16, CL * .35); x.fillStyle = '#2a8a3a'; x.beginPath(); x.arc(c * CL + CL / 2, y + CL * .42, CL * .36, 0, TAU); x.fill(); x.fillStyle = '#ffffff22'; x.beginPath(); x.arc(c * CL + CL * .4, y + CL * .32, CL * .14, 0, TAU); x.fill(); }); }
          else if (l.t === 'road') { if (!Fonds.tex(x, 'route', 0, y, W, CL + 1, W * .5, r * 61, r * 97)) { x.fillStyle = '#55565e'; x.fillRect(0, y, W, CL + 1); } x.fillStyle = '#ffffff55'; for (let c = 0; c < COLS; c += 2) x.fillRect(c * CL + CL * .2, y + CL * .48, CL * .6, 2);
            l.items.forEach(it => { const cx0 = it.x * CL; if (P3.pose(x, 'voiture', cx0 + it.len * CL / 2, y + CL * .46, it.len * CL * .98, Math.min(CL * .92, it.len * CL * .62), { col: it.col, miroir: l.dir < 0 })) return; x.fillStyle = it.col; rr(x, cx0 + 3, y + CL * .15, it.len * CL - 6, CL * .7, 6); x.fill(); x.fillStyle = '#bfe8ffcc'; const wx = l.dir > 0 ? cx0 + it.len * CL - CL * .45 : cx0 + CL * .15; x.fillRect(wx, y + CL * .25, CL * .3, CL * .5); x.fillStyle = '#222'; x.fillRect(cx0 + CL * .2, y + CL * .1, CL * .2, 3); x.fillRect(cx0 + it.len * CL - CL * .4, y + CL * .1, CL * .2, 3); x.fillRect(cx0 + CL * .2, y + CL * .87, CL * .2, 3); x.fillRect(cx0 + it.len * CL - CL * .4, y + CL * .87, CL * .2, 3); }); }
          else { if (!Fonds.tex(x, 'eau', 0, y, W, CL + 1, W * .45, -l.dir * performance.now() / 40, r * 83)) { x.fillStyle = '#3a98e0'; x.fillRect(0, y, W, CL + 1); x.strokeStyle = '#ffffff33'; x.lineWidth = 1.5; for (let c = 0; c < COLS; c++) { x.beginPath(); x.moveTo(c * CL + ((performance.now() / 40 * l.dir) % CL + CL) % CL * .3, y + CL * .3); x.lineTo(c * CL + CL * .4, y + CL * .3); x.stroke(); } }
            l.items.forEach(it => { if (P3.pose(x, 'tronc', (it.x + it.len / 2) * CL, y + CL * .5, it.len * CL - 2, CL * .74)) return; x.fillStyle = '#8a5a2a'; rr(x, it.x * CL + 2, y + CL * .15, it.len * CL - 4, CL * .7, CL * .3); x.fill(); x.strokeStyle = '#6a4220'; x.lineWidth = 2; x.beginPath(); x.moveTo(it.x * CL + CL * .3, y + CL * .5); x.lineTo(it.x * CL + it.len * CL - CL * .3, y + CL * .5); x.stroke(); }); } }
        const px = pl.c * CL + CL / 2, py = rowY(pl.r) + CL / 2 - (pl.hop > 0 ? Math.sin(pl.hop / .12 * Math.PI) * CL * .25 : 0), s = CL * .32;
        if (window.Ames && Ames.image('poule')) { const e = CL * .43, sol = rowY(pl.r) + CL * .9, now = performance.now(), saut = rowY(pl.r) + CL / 2 - py, repos = now - (pl.mv || 0) > 1300;
          if (deadT === 'squashed') { Ames.bete(x, 'poule', 4, px, sol - e * .3, e, { sx: 1.35, sy: .28 }); return; }
          if (deadT === 'splash') { draw.n = draw.n || now; const u = Math.min(1, (now - draw.n) / 700); x.save(); x.beginPath(); x.rect(0, 0, W, rowY(pl.r) + CL * .72); x.clip(); Ames.bete(x, 'poule', 4, px, sol - e * 1.2 + u * CL * .8, e); x.restore(); x.strokeStyle = '#ffffffcc'; x.lineWidth = 2; for (const q of [.5, .85]) { x.beginPath(); x.ellipse(px, rowY(pl.r) + CL * .72, CL * q * (.6 + u * .6), CL * .16 * (.6 + u * .6), 0, 0, TAU); x.stroke(); } return; }
          Ames.ancre(x, px, sol, CL * .22, .2); Ames.bete(x, 'poule', repos ? 3 : pl.f, px, sol - e * 1.2 - saut, e, { sy: 1 + (saut > 0 ? .06 : Math.sin(now / 260) * .015) }); return; }
        if (deadT === 'squashed') { x.fillStyle = '#fff'; x.fillRect(px - s * 1.3, py - s * .3, s * 2.6, s * .6); return; } if (deadT === 'splash') { x.strokeStyle = '#fff'; x.lineWidth = 2; x.beginPath(); x.arc(px, py, s, 0, TAU); x.stroke(); return; }
        x.fillStyle = '#0002'; x.beginPath(); x.ellipse(px, rowY(pl.r) + CL * .85, s, s * .3, 0, 0, TAU); x.fill();
        x.fillStyle = '#fff'; rr(x, px - s, py - s, s * 2, s * 2, s * .4); x.fill(); x.strokeStyle = '#ddd'; x.lineWidth = 1; x.stroke(); x.fillStyle = '#e8403a'; x.fillRect(px - s * .3, py - s * 1.35, s * .6, s * .4);
        const fx = [-1, 0, 1, 0][pl.f], fy = [0, -1, 0, 1][pl.f]; x.fillStyle = '#ffa030'; x.fillRect(px + fx * s * .9 - s * .25, py + fy * s * .9 - s * .2, s * .5, s * .4); x.fillStyle = '#2a2030'; x.fillRect(px + fx * s * .4 - s * .5, py - s * .4 + fy * s * .3, s * .22, s * .22); x.fillRect(px + fx * s * .4 + s * .28, py - s * .4 + fy * s * .3, s * .22, s * .22); };
      loop(k, dt => { if (!k.busy()) step(dt); draw(); k.stat(`${u('score')} <b>${best}</b>`); }); k.toast(L('tapHop'));
    } });

  // ================= Pont-bâton =================
  add({ id: 'bridge', c: ['#ffb05a', '#3a2a5a'], name: T('Pont-bâton', 'Stick Bridge', 'Cầu que'), best: 'high',
    help: T('Garde le doigt appuyé pour faire pousser le bâton, puis lâche : il bascule et forme un pont vers le pilier suivant. Trop court ou trop long, le petit héros tombe ! Si le bâton tombe pile sur la marque rouge au milieu du pilier, tu gagnes un point en plus.',
      'Hold your finger down to grow the stick, then let go: it tips over and becomes a bridge to the next pillar. Too short or too long, and the little hero falls! If the stick lands right on the red mark in the middle of the pillar, you get an extra point.',
      'Nhấn giữ để que dài ra, rồi thả tay: que đổ xuống thành cây cầu sang cột tiếp theo. Ngắn quá hay dài quá thì bạn nhỏ sẽ rơi! Nếu que chạm đúng vạch đỏ giữa cột thì được cộng thêm một điểm.'),
    icon: '<rect x="6" y="6" width="88" height="88" rx="14" fill="#ffc87a"/><circle cx="70" cy="28" r="10" fill="#fff4c0"/><rect x="10" y="60" width="20" height="34" fill="#2a2040"/><rect x="62" y="60" width="16" height="34" fill="#2a2040"/><rect x="67" y="60" width="6" height="3" fill="#e8403a"/><path d="M30 60h34" stroke="#6a4a2a" stroke-width="3"/><rect x="18" y="46" width="8" height="14" rx="2" fill="#1a1a2a"/><rect x="17" y="48" width="10" height="3" fill="#e8403a"/>',
    init(k) {
      const { cv, x, W, H } = canvas(k, 1.25, 460), BY = H * .66, HW = W * .04;
      let pil = [{ x: 0, w: W * .2 }], cam = 0, hero = W * .2 - HW, stick = 0, ang = 0, st = 'idle', score = 0, over = false, fallY = 0, target = 0, hills = [];
      for (let i = 0; i < 8; i++) hills.push({ x: i * W * .35, h: H * (.1 + Math.random() * .15) });
      const addPil = () => { const last = pil[pil.length - 1], d = Math.min(1, score / 40), w = W * (.18 - .1 * d) * (.6 + Math.random() * .7); pil.push({ x: last.x + last.w + W * (.12 + Math.random() * (.38 + .1 * d)), w: Math.max(W * .045, w) }); };
      addPil();
      const press = () => { if (st === 'idle' && !over && !k.busy()) { st = 'grow'; stick = 0; } }, release = () => { if (st === 'grow') { st = 'fall'; ang = 0; beep(300, .05, 'triangle', .03); } };
      k.on(cv, 'pointerdown', e => { e.preventDefault(); press(); }); k.on(window, 'pointerup', release);
      k.key(e => { if (e.key === ' ' && !e.repeat) { e.preventDefault(); press(); } }); k.keyup(e => { if (e.key === ' ') release(); });
      const step = dt => { const cur = pil[pil.length - 2], nx = pil[pil.length - 1], edge = cur.x + cur.w;
        if (st === 'grow') { stick += H * .5 * dt; if (Math.floor(stick / 12) !== Math.floor((stick - H * .5 * dt) / 12)) beep(200 + stick, .015, 'square', .01); }
        else if (st === 'fall') { ang = Math.min(Math.PI / 2, ang + dt * (2 + ang * 6)); if (ang >= Math.PI / 2) { const end = edge + stick;
            if (end >= nx.x && end <= nx.x + nx.w) { if (Math.abs(end - (nx.x + nx.w / 2)) < W * .012) { score++; k.toast(L('perfect')); beep(1200, .1, 'triangle', .05); } target = nx.x + nx.w - HW; st = 'walk'; }
            else { target = end; st = 'walkfail'; } beep(160, .06, 'square', .04); } }
        else if (st === 'walk' || st === 'walkfail') { hero = Math.min(target, hero + W * .55 * dt);
          if (hero >= target) { if (st === 'walk') { score++; beep(660, .06, 'triangle', .04); st = 'shift'; addPil(); } else { st = 'drop'; } } }
        else if (st === 'shift') { const want = pil[pil.length - 2].x + pil[pil.length - 2].w - W * .22; cam += (want - cam) * Math.min(1, dt * 8); if (Math.abs(want - cam) < 1) { cam = want; st = 'idle'; stick = 0; } }
        else if (st === 'drop') { ang = Math.min(Math.PI, ang + dt * 6); fallY += H * 1.6 * dt; if (fallY > H && !over) { over = true; beep(140, .4, 'sawtooth', .05); k.high(score); k.later(() => k.end(false, `${u('score')} ${score}`), 300); } } };
      const draw = () => { if (!Fonds.pose(x, 'crepuscule', 0, 0, W, H) || !Fonds.bande(x, 'b-dunes', H * .3, H * .8, cam * .3, W)) { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#ffb86a'); g.addColorStop(1, '#ffe8b0'); x.fillStyle = g; x.fillRect(0, 0, W, H);
        x.fillStyle = '#fff4c0'; x.beginPath(); x.arc(W * .75, H * .2, W * .08, 0, TAU); x.fill();
        x.fillStyle = '#e8906a88'; hills.forEach(h => { const hx = ((h.x - cam * .3) % (W * 2.8) + W * 2.8) % (W * 2.8) - W * .4; x.beginPath(); x.moveTo(hx - W * .3, BY); x.quadraticCurveTo(hx, BY - h.h * 2, hx + W * .3, BY); x.fill(); }); }
        x.save(); x.translate(-cam, 0);
        pil.forEach(p => { x.fillStyle = '#2a2040'; if (!P3.pose(x, 'pilier', p.x + p.w / 2, BY + (H - BY) * .56, p.w * 1.04, (H - BY) * 1.14)) x.fillRect(p.x, BY, p.w, H - BY); x.fillStyle = '#e8403a'; x.fillRect(p.x + p.w / 2 - W * .012, BY, W * .024, 4); });
        const cur = pil[pil.length - 2], edge = cur.x + cur.w;
        if (st !== 'shift' || stick) { x.save(); x.translate(edge, BY); x.rotate(ang); x.strokeStyle = '#6a4a2a'; x.lineWidth = 4; x.lineCap = 'round'; x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -stick); x.stroke(); x.restore(); }
        const hy = BY + fallY, bob = (st === 'walk' || st === 'walkfail') ? Math.abs(Math.sin(hero / 6)) * 2 : 0;
        const ninja = () => { if (!window.Ames) return false; const s = H * .037, m = st === 'walk' || st === 'walkfail', tb = st === 'drop', cx = hero + HW * .55, t = performance.now() / 1000, j = Ames.course(cx, hy, s, hero / (s * .62), m ? 1 : 0); if (tb) { j.mD = [cx + s * .75, j.cou[1] - s * .6]; j.mG = [cx - s * .7, j.cou[1] - s * .6]; } else if (st === 'grow') { j.mD = [cx + s * .7, j.cou[1] + s * .3]; j.mG = [cx + s * .55, j.cou[1] + s * .5]; } if (!tb) Ames.ancre(x, cx, hy + 1, s * .5);
          x.strokeStyle = '#e8403a'; x.lineWidth = s * .2; x.lineCap = 'round'; [0, .5].forEach(q => { x.beginPath(); x.moveTo(j.cou[0] - s * .1, j.cou[1] - s * .5); x.quadraticCurveTo(cx - s * .8, j.cou[1] - s * (.6 + Math.sin(t * 7 + q) * .15), cx - s * (m ? 1.6 : 1.2), j.cou[1] - s * (.35 - q * .6 + Math.sin(t * 7 + 1 + q) * .2)); x.stroke(); });
          if (score !== draw.s) { draw.s = score; draw.j = score ? t + .9 : 0; } return Ames.corps(x, j, { qui: 'minh-ninja', r: s * .5, haut: '#2b2b4c', pantalon: '#2b2b4c', manches: true, chaussure: '#e8403a', humeur: tb || st === 'walkfail' && hero > target - W * .06 ? 'surprise' : st === 'grow' || st === 'fall' ? 'concentre' : m || t < draw.j ? 'joie' : 'neutre' }); };
        if (!ninja()) { x.fillStyle = '#1a1a2a'; rr(x, hero, hy - H * .07 - bob, HW, H * .07, 4); x.fill(); x.fillStyle = '#e8403a'; x.fillRect(hero - 2, hy - H * .058 - bob, HW + 2, H * .012); x.fillRect(hero - 8, hy - H * .055 - bob, 7, 3);
        x.fillStyle = '#fff'; x.fillRect(hero + HW * .6, hy - H * .052 - bob, 3, 3); x.fillStyle = '#1a1a2a'; x.fillRect(hero + HW * .2, hy - bob - 2, 4, 2 + bob); x.fillRect(hero + HW * .6, hy - bob - 2, 4, 2 + bob); }
        x.restore(); x.fillStyle = '#2a2040'; x.font = `800 ${Math.round(W * .1)}px Be Vietnam Pro, Segoe UI, system-ui, sans-serif`; x.textAlign = 'center'; x.fillText(score, W / 2, H * .18); };
      loop(k, dt => { if (!over && !k.busy()) step(dt); draw(); k.stat(`${u('score')} <b>${score}</b>`); }); k.toast(L('holdGrow'));
    } });

  // ================= Paniers =================
  add({ id: 'basket', c: ['#ff8a3a', '#3a3a6a'], name: T('Paniers', 'Hoop Shot', 'Ném rổ'), best: 'high',
    help: T('Glisse le doigt vers le haut, depuis le ballon, pour le lancer : plus le geste est long et rapide, plus le tir est fort. Panier = 2 points, panier sans toucher le cercle = 3 points. Le ballon change de place à chaque tir, et le panier se met à bouger quand tu marques beaucoup. Tu as 45 secondes.',
      'Swipe up from the ball to throw it: the longer and faster the swipe, the stronger the shot. A basket is 2 points, a basket without touching the rim is 3. The ball moves after each shot, and the hoop starts moving once you score a lot. You have 45 seconds.',
      'Vuốt lên từ quả bóng để ném: vuốt càng dài và nhanh thì ném càng mạnh. Vào rổ được 2 điểm, vào thẳng không chạm vành được 3 điểm. Bóng đổi chỗ sau mỗi lần ném, và rổ sẽ di chuyển khi bạn ghi nhiều điểm. Bạn có 45 giây.'),
    icon: '<rect x="6" y="6" width="88" height="88" rx="14" fill="#3a3a6a"/><rect x="56" y="14" width="30" height="22" fill="#fff"/><rect x="64" y="22" width="14" height="10" fill="none" stroke="#e8403a" stroke-width="2"/><path d="M52 38h28" stroke="#ff6a2a" stroke-width="3"/><path d="M54 38l4 14h16l4-14M60 38l2 14M66 38v14M72 38l-2 14" stroke="#fff" stroke-width="1.2" fill="none"/><circle cx="28" cy="70" r="13" fill="#ff8a3a"/><path d="M15 70h26M28 57v26M19 61q9 9 0 18M37 61q-9 9 0 18" stroke="#8a3a1a" stroke-width="1.5" fill="none"/>',
    init(k) {
      const { cv, x, W, H, pt } = canvas(k, 1.4, 440), G = H * 1.8, BR = W * .055, RW = W * .19, RIM = W * .012, T0 = 45;
      let hx = W * .66, hy = H * .32, ball, score = 0, over = false, t0 = performance.now(), touched = false, scored = false, flash = 0, p0 = null, streak = 0;
      const reset = () => { ball = { x: W * (.18 + Math.random() * .5), y: H * .84, vx: 0, vy: 0, live: false, t: 0 }; touched = false; scored = false; };
      reset();
      k.on(cv, 'pointerdown', e => { e.preventDefault(); if (ball.live || over) return; const [px, py] = pt(e); p0 = { x: px, y: py, t: performance.now() }; });
      k.on(window, 'pointerup', e => { if (!p0 || ball.live || over) { p0 = null; return; } const [px, py] = pt(e), dt = Math.max(.06, (performance.now() - p0.t) / 1000), dx = px - p0.x, dy = py - p0.y; p0 = null;
        if (dy > -H * .04) return; const sp = Math.min(1, .55 + .1 / dt); ball.vx = clamp(dx * 3 * sp, -W * 1.4, W * 1.4); ball.vy = clamp(dy * 4.6 * sp, -H * 1.9, -H * .8); ball.live = true; beep(300, .05, 'triangle', .03); });
      const rimPts = () => [[hx - RW / 2, hy], [hx + RW / 2, hy]];
      const step = dt => { const el = (performance.now() - t0) / 1000; if (el >= T0) { over = true; k.high(score); k.toast(L('timeUp')); k.later(() => k.end(true, `${u('score')} ${score}`), 400); return; }
        if (score >= 10) hx = W * .62 + Math.sin(el * .9) * W * .18 * Math.min(1, (score - 8) / 12);
        if (flash > 0) flash -= dt; if (!ball.live) return;
        for (let s = 0; s < 3; s++) { const h = dt / 3, y0 = ball.y; ball.vy += G * h; ball.x += ball.vx * h; ball.y += ball.vy * h; ball.t += h;
          for (const [rx, ry] of rimPts()) { const dx = ball.x - rx, dy = ball.y - ry, d = Math.hypot(dx, dy); if (d < BR + RIM) { const nx = dx / d, ny = dy / d, vn = ball.vx * nx + ball.vy * ny; ball.x = rx + nx * (BR + RIM); ball.y = ry + ny * (BR + RIM); if (vn < 0) { ball.vx -= 1.6 * vn * nx; ball.vy -= 1.6 * vn * ny; } if (!touched) beep(500, .04, 'square', .02); touched = true; } }
          const bx = hx + RW / 2 + W * .03; if (ball.x + BR > bx && ball.x < bx + 8 && ball.y > hy - H * .16 && ball.y < hy + H * .03 && ball.vx > 0) { ball.x = bx - BR; ball.vx *= -.6; touched = true; beep(220, .04, 'square', .02); }
          if (!scored && y0 < hy && ball.y >= hy && ball.vy > 0 && ball.x > hx - RW / 2 + RIM && ball.x < hx + RW / 2 - RIM) { scored = true; const pts = touched ? 2 : 3; score += pts; streak++; flash = .6; k.toast(L(touched ? 'basket' : 'swish')); [660, 880, 1100].forEach((f, j) => k.later(() => beep(f, .07, 'triangle', .05), j * 70)); ball.vx *= .3; } }
        if (ball.y > H + BR * 2 || ball.x < -BR * 3 || ball.x > W + BR * 3 || ball.t > 4) { if (!scored) streak = 0; reset(); } };
      const draw = () => { if (!Fonds.pose(x, 'gymnase', 0, 0, W, H)) { x.fillStyle = '#2a2a4a'; x.fillRect(0, 0, W, H); x.fillStyle = '#c88a4a'; x.fillRect(0, H * .9, W, H * .1); x.strokeStyle = '#ffffff22'; for (let i = 0; i < 8; i++) { x.beginPath(); x.moveTo(i * W / 8, H * .9); x.lineTo(i * W / 8 - W * .05, H); x.stroke(); }
        P3.bois(x, 0, H * .9, W, H * .1, 0); }
        const bx = hx + RW / 2 + W * .03; x.fillStyle = flash > 0 ? '#fff8c0' : '#f4f4f8'; x.fillRect(bx, hy - H * .17, W * .025, H * .22); x.fillStyle = '#888'; x.fillRect(bx + W * .025, hy - H * .05, W * .1, 5);
        x.strokeStyle = '#ffffff99'; x.lineWidth = 1.2; for (let i = 0; i <= 5; i++) { const a = hx - RW / 2 + i * RW / 5, b = hx - RW * .32 + i * RW * .64 / 5; x.beginPath(); x.moveTo(a, hy); x.lineTo(b, hy + H * .07); x.stroke(); } for (let j = 1; j <= 3; j++) { const w = RW * (1 - j * .12); x.beginPath(); x.moveTo(hx - w / 2, hy + j * H * .022); x.lineTo(hx + w / 2, hy + j * H * .022); x.stroke(); }
        if (!P3.pose(x, 'basket', ball.x, ball.y, BR * 2.04, 0, { ang: ball.t * 6 })) { const bg = x.createRadialGradient(ball.x - BR * .3, ball.y - BR * .3, BR * .1, ball.x, ball.y, BR); bg.addColorStop(0, '#ffb07a'); bg.addColorStop(1, '#e8701a'); x.fillStyle = bg; x.beginPath(); x.arc(ball.x, ball.y, BR, 0, TAU); x.fill();
        x.strokeStyle = '#7a3a10'; x.lineWidth = 1.5; x.save(); x.translate(ball.x, ball.y); x.rotate(ball.t * 6); x.beginPath(); x.moveTo(-BR, 0); x.lineTo(BR, 0); x.moveTo(0, -BR); x.lineTo(0, BR); x.stroke(); x.beginPath(); x.arc(-BR * 1.2, 0, BR * .8, -.9, .9); x.stroke(); x.beginPath(); x.arc(BR * 1.2, 0, BR * .8, Math.PI - .9, Math.PI + .9); x.stroke(); x.restore(); }
        x.strokeStyle = '#ff6a2a'; x.lineWidth = RIM * 2; x.beginPath(); x.moveTo(hx - RW / 2, hy); x.lineTo(hx + RW / 2, hy); x.stroke();
        if (!ball.live && !over) { x.fillStyle = '#ffffff55'; x.beginPath(); x.moveTo(ball.x, ball.y - BR * 1.6); x.lineTo(ball.x - 8, ball.y - BR * 1.2); x.lineTo(ball.x + 8, ball.y - BR * 1.2); x.fill(); }
        const left = Math.max(0, T0 - (performance.now() - t0) / 1000); x.fillStyle = '#fff'; x.font = `700 ${Math.round(W * .05)}px Be Vietnam Pro, Segoe UI, system-ui, sans-serif`; x.textAlign = 'left'; x.fillText(`⏱ ${Math.ceil(left)}`, W * .04, H * .07); };
      loop(k, dt => { if (k.busy()) { t0 += dt * 1000; } else if (!over) step(dt); draw(); k.stat(`${u('score')} <b>${score}</b>${streak > 1 ? ` · 🔥${streak}` : ''}`); }); k.toast(L('swipeShoot'));
    } });
})();
