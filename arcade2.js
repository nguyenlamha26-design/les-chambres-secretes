// Jeux hors ligne, deuxième série : 18 classiques de plus. Code, dessins et règles réécrits de zéro.
(() => {
  'use strict';
  // Pièces 3D (pieces.js) ; sans elles, chaque jeu garde son ancien dessin
  const P3 = window.Pieces || { pose: () => false, dalle: () => false, sol: () => false, bois: () => false, poseEmo: () => false, bille: () => false, url: () => '', emo: e => e, charge() {} }, emo = P3.emo;
  const A = window.Arcade; if (!A || !A.kit) return;
  const { add, T, X, u, esc, store, click, beep, rnd, shuffle, fmtT } = A.kit;
  const S = {
    cpuStarts: T('L’ordinateur commence', 'The computer starts', 'Máy đi trước'), youStart: T('Tu commences', 'You start', 'Bạn đi trước'),
    draws: T('Nuls', 'Draws', 'Hòa'), mustCap: T('La prise est obligatoire !', 'Capturing is compulsory!', 'Bắt buộc phải ăn quân!'),
    fill: T('Remplir', 'Fill', 'Tô'), cross: T('Croix', 'Cross', 'Gạch'), bigOnSmall: T('Un grand disque ne va pas sur un plus petit', 'A big disc can’t go on a smaller one', 'Không đặt đĩa lớn lên đĩa nhỏ'),
    check: T('Valider', 'Check', 'Kiểm tra'), tries: T('Essais', 'Tries', 'Lượt đoán'), codeWas: T('Le code était…', 'The code was…', 'Mã bí mật là…'),
    shuffle: T('Replacer mes bateaux', 'Move my ships', 'Xếp lại tàu'), go: T('Commencer la bataille', 'Start the battle', 'Bắt đầu'),
    enemy: T('Mer ennemie : touche une case pour tirer', 'Enemy sea: tap a square to fire', 'Biển địch: chạm một ô để bắn'), mine: T('Ta flotte', 'Your fleet', 'Hạm đội của bạn'),
    hit: T('Touché !', 'Hit!', 'Trúng!'), miss: T('À l’eau', 'Miss', 'Trượt'), sunk: T('Coulé !', 'Sunk!', 'Chìm tàu!'), cpuHit: T('L’ordinateur te touche !', 'The computer hits you!', 'Máy bắn trúng bạn!'), cpuMiss: T('L’ordinateur tire à l’eau', 'The computer misses', 'Máy bắn trượt'),
    ships: T('Bateaux', 'Ships', 'Tàu'), tap: T('Touche pour commencer', 'Tap to start', 'Chạm để bắt đầu'), tapLaunch: T('Touche pour lancer la balle', 'Tap to launch the ball', 'Chạm để phóng bóng'),
    lives: T('Vies', 'Lives', 'Mạng'), timeUp: T('Temps écoulé', 'Time’s up', 'Hết giờ'), good: T('Juste !', 'Right!', 'Đúng!'), wrong: T('Faux : −3 s', 'Wrong: −3 s', 'Sai: −3 giây'),
    next: T('Suivante', 'Next', 'Tiếp'), level: T('Niveau', 'Level', 'Màn'), wallDown: T('Le plafond descend !', 'The ceiling drops!', 'Trần hạ xuống!'),
    duoPaddle: T('Joueur 1 en bas, joueur 2 en haut : chacun déplace sa raquette de son côté', 'Player 1 at the bottom, player 2 at the top: each moves their paddle on their side', 'Người 1 ở dưới, người 2 ở trên: mỗi người điều khiển vợt bên mình'),
    perfect: T('Parfait !', 'Perfect!', 'Hoàn hảo!'), first7: T('Le premier à 7 points gagne', 'First to 7 points wins', 'Ai được 7 điểm trước sẽ thắng')
  };
  const L = (key, p) => { let s = X(S[key]); if (p) for (const n in p) s = s.split('{' + n + '}').join(p[n]); return s; };
  const tally = id => Object.assign({ w: 0, l: 0, d: 0, g: 0 }, store.get('mt-arc-' + id, {}));
  const showTally = (k, t) => k.side(`${u('wins')} <b>${t.w}</b> · ${u('losses')} <b>${t.l}</b>`);
  const record = (id, t, res) => { if (res === true) t.w++; else if (res === false) t.l++; else t.d++; t.g++; store.set('mt-arc-' + id, t); };
  const tallyMsg = t => `${u('wins')} ${t.w} · ${u('losses')} ${t.l} · ${L('draws')} ${t.d}`;
  // Canevas net (écrans haute densité) qui tient dans la hauteur de l'écran.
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
  const clock = () => { const t0 = Date.now(); return () => Math.round((Date.now() - t0) / 1000); };
  const rrect = (x, x0, y0, w, h, r) => { x.beginPath(); r = Math.min(r, w / 2, h / 2); x.moveTo(x0 + r, y0); x.arcTo(x0 + w, y0, x0 + w, y0 + h, r); x.arcTo(x0 + w, y0 + h, x0, y0 + h, r); x.arcTo(x0, y0 + h, x0, y0, r); x.arcTo(x0, y0, x0 + w, y0, r); x.closePath(); };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const ball3d = (x, cx, cy, r, col) => { if (window.Pieces && Pieces.bille(x, cx, cy, r, col)) return; const g = x.createRadialGradient(cx - r * .35, cy - r * .35, r * .1, cx, cy, r); g.addColorStop(0, '#fff'); g.addColorStop(.25, col); g.addColorStop(1, col); x.fillStyle = g; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); x.strokeStyle = '#0003'; x.lineWidth = 1.5; x.stroke(); };

  // ================= Morpion =================
  add({ id: 'ttt', c: ['#6ad0ff', '#2a62d0'], name: T('Morpion', 'Tic-Tac-Toe', 'Cờ X-O'), levels: true, duo: true, net: true, nets: ['✕', '◯'],
    help: T('Aligne trois ✕ (en ligne, en colonne ou en diagonale) avant que l’ordinateur aligne trois ◯. On commence chacun son tour d’une partie à l’autre. En difficile, l’ordinateur ne se trompe jamais : vise au moins le match nul !',
      'Line up three ✕ (across, down or diagonally) before the computer lines up three ◯. You take turns starting from one game to the next. On Hard the computer never makes a mistake: aim for at least a draw!',
      'Xếp ba dấu ✕ thẳng hàng (ngang, dọc hoặc chéo) trước khi máy xếp được ba dấu ◯. Hai bên luân phiên đi trước sau mỗi ván. Ở mức Khó máy không bao giờ sai: hãy cố ít nhất là hòa!'),
    icon: '<rect x="6" y="6" width="88" height="88" rx="14" fill="#fff"/><path d="M36 14v72M64 14v72M14 36h72M14 64h72" stroke="#2a62d0" stroke-width="5" stroke-linecap="round"/><path d="M18 18l12 12M30 18L18 30M70 70l12 12M82 70L70 82M46 46l8 8M54 46l-8 8" stroke="#e8403a" stroke-width="5" stroke-linecap="round"/><circle cx="76" cy="24" r="7" fill="none" stroke="#2a62d0" stroke-width="5"/><circle cx="24" cy="76" r="7" fill="none" stroke="#2a62d0" stroke-width="5"/>',
    init(k) {
      const lvl = k.level(), rec = tally('ttt'), b = Array(9).fill(0); let over = false, cpuTurn = false, turn = 1; const duo = k.duo(), PN = p => (p === 1 ? '✕ ' : '◯ ') + u(p === 1 ? 'p1' : 'p2');
      const box = k.add('div', 'xttt'); box.innerHTML = b.map((_, i) => `<button data-i="${i}" aria-label="${i + 1}"></button>`).join(''); const els = [...box.children];
      const LN = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
      const winner = s => { for (const l of LN) if (s[l[0]] && s[l[0]] === s[l[1]] && s[l[0]] === s[l[2]]) return { p: s[l[0]], l }; return s.every(Boolean) ? { p: 0, l: [] } : null; };
      const mm = (s, p, d) => { const w = winner(s); if (w) return w.p === 2 ? 10 - d : w.p === 1 ? d - 10 : 0; let best = p === 2 ? -99 : 99;
        for (let i = 0; i < 9; i++) if (!s[i]) { s[i] = p; const v = mm(s, 3 - p, d + 1); s[i] = 0; best = p === 2 ? Math.max(best, v) : Math.min(best, v); } return best; };
      const pick = () => { const free = shuffle(b.map((v, i) => v ? -1 : i).filter(i => i >= 0)); if (Math.random() < [.55, .2, 0][lvl]) return free[0];
        let bi = free[0], bv = -99; free.forEach(i => { b[i] = 2; const v = mm(b, 1, 1); b[i] = 0; if (v > bv) { bv = v; bi = i; } }); return bi; };
      const render = w => { els.forEach((e, i) => { e.innerHTML = b[i] === 1 ? '<i class="ktx">✕</i>' : b[i] === 2 ? '<i class="kto">◯</i>' : ''; e.classList.toggle('ktw', !!(w && w.l.includes(i))); });
        k.stat(over ? '' : duo ? u('turnOf', { x: PN(turn) }) : cpuTurn ? u('thinking') : u('yourTurn')); if (!duo) showTally(k, rec); };
      const put = (i, p) => { b[i] = p; beep(p === 1 ? 560 : 400, .05, 'triangle', .04); const w = winner(b);
        if (!w) return false; if (duo) { over = true; render(w); k.later(() => k.end(w.p ? true : null, w.p ? u('winsP', { x: PN(w.p) }) : u('draw')), 700); return true; } over = true; const res = w.p === 1 ? true : w.p === 2 ? false : null; record('ttt', rec, res); render(w); k.later(() => k.end(res, tallyMsg(rec)), 700); return true; };
      const cpu = () => { cpuTurn = true; render(); k.later(() => { cpuTurn = false; if (!put(pick(), 2)) render(); }, 380); };
      k.on(box, 'click', e => { const t = e.target.closest('[data-i]'); if (!t || over || cpuTurn) return; const i = +t.dataset.i; if (b[i]) return; if (duo) { if (!put(i, turn)) { turn = 3 - turn; render(); } return; } if (!put(i, 1)) cpu(); });
      const cpuFirst = !duo && rec.g % 2 === 1; render(); if (!duo) k.toast(L(cpuFirst ? 'cpuStarts' : 'youStart')); if (cpuFirst) cpu(); k.relay(() => turn);
    } });

  // ================= Cinq en ligne =================
  add({ id: 'five', c: ['#f0c27a', '#9a5a2a'], name: T('Cinq en ligne', 'Five in a Row', 'Cờ ca-rô'), levels: true, duo: true, net: true, nets: ['⚫', '⚪'],
    help: T('Pose tes pierres noires à tour de rôle avec l’ordinateur (pierres blanches). Le premier qui aligne cinq pierres (ou plus) en ligne, en colonne ou en diagonale gagne. Pense à bloquer les rangées de trois ouvertes de l’ordinateur !',
      'Take turns with the computer (white stones) placing your black stones. The first to line up five stones or more, across, down or diagonally, wins. Remember to block the computer’s open rows of three!',
      'Lần lượt cùng máy (quân trắng) đặt quân đen của bạn. Ai xếp được năm quân trở lên thẳng hàng ngang, dọc hoặc chéo trước sẽ thắng. Nhớ chặn các hàng ba quân hở hai đầu của máy!'),
    icon: '<rect x="6" y="6" width="88" height="88" rx="10" fill="#e8c07a"/><path d="M6 22h88M6 38h88M6 54h88M6 70h88M6 86h88M22 6v88M38 6v88M54 6v88M70 6v88M86 6v88" stroke="#8a5a2a" stroke-width="1.5"/>' + [[22, 70], [38, 54], [54, 38], [70, 22]].map(([cx, cy]) => `<circle cx="${cx}" cy="${cy}" r="7" fill="#222"/>`).join('') + [[38, 70], [54, 54], [70, 70]].map(([cx, cy]) => `<circle cx="${cx}" cy="${cy}" r="7" fill="#fff" stroke="#888"/>`).join(''),
    init(k) {
      const N = 13, lvl = k.level(), rec = tally('five'), b = Array(N * N).fill(0); let over = false, busy = false, last = -1, turn = 1; const duo = k.duo(), PN = p => (p === 1 ? '⚫ ' : '⚪ ') + u(p === 1 ? 'p1' : 'p2');
      const box = k.add('div', 'xgo'); box.style.setProperty('--n', N); box.innerHTML = b.map((_, i) => `<button data-i="${i}"></button>`).join(''); const els = [...box.children];
      const D4 = [[0, 1], [1, 0], [1, 1], [1, -1]], inB = (r, c) => r >= 0 && r < N && c >= 0 && c < N;
      // Longueur de la rangée de p passant par i (en supposant p posé en i) et nombre d'extrémités libres.
      const run = (i, p, dr, dc) => { const r0 = i / N | 0, c0 = i % N; let n = 1, open = 0;
        for (const s of [1, -1]) { let r = r0 + dr * s, c = c0 + dc * s; while (inB(r, c) && b[r * N + c] === p) { n++; r += dr * s; c += dc * s; } if (inB(r, c) && !b[r * N + c]) open++; }
        return [n, open]; };
      const val = (i, p) => { let s = 0; for (const [dr, dc] of D4) { const [n, o] = run(i, p, dr, dc);
        s += n >= 5 ? 1e6 : n === 4 ? (o === 2 ? 1e5 : o ? 1.2e4 : 0) : n === 3 ? (o === 2 ? 6e3 : o ? 400 : 0) : n === 2 ? (o === 2 ? 180 : o ? 40 : 0) : (o ? 8 : 0); } return s; };
      const near = i => { const r0 = i / N | 0, c0 = i % N; for (let r = r0 - 2; r <= r0 + 2; r++) for (let c = c0 - 2; c <= c0 + 2; c++) if (inB(r, c) && b[r * N + c]) return true; return false; };
      const pick = () => { if (!b.some(Boolean)) return (N >> 1) * N + (N >> 1);
        const cand = []; for (let i = 0; i < N * N; i++) if (!b[i] && near(i)) cand.push(i);
        if (Math.random() < [.15, .03, 0][lvl]) return cand[rnd(cand.length)];
        const def = [.6, .9, 1][lvl], noise = [.5, .2, .03][lvl]; let bi = cand[0], bv = -1;
        cand.forEach(i => { const v = (val(i, 2) * 1.05 + val(i, 1) * def) * (1 + Math.random() * noise); if (v > bv) { bv = v; bi = i; } }); return bi; };
      const lineOf = (i, p) => { for (const [dr, dc] of D4) { const cells = [i]; for (const s of [1, -1]) { let r = (i / N | 0) + dr * s, c = i % N + dc * s; while (inB(r, c) && b[r * N + c] === p) { cells.push(r * N + c); r += dr * s; c += dc * s; } } if (cells.length >= 5) return cells; } return []; };
      const render = line => { els.forEach((e, i) => { e.className = (b[i] ? 'gp' + b[i] : '') + (i === last ? ' kgl' : '') + (line && line.includes(i) ? ' kgw' : ''); });
        k.stat(over ? '' : duo ? u('turnOf', { x: PN(turn) }) : busy ? u('thinking') : u('yourTurn')); if (!duo) showTally(k, rec); };
      const put = (i, p) => { b[i] = p; last = i; beep(p === 1 ? 520 : 360, .04, 'triangle', .04);
        const line = lineOf(i, p); if (duo && line.length) { over = true; render(line); k.later(() => k.end(true, u('winsP', { x: PN(p) })), 900); return true; } if (line.length) { over = true; const res = p === 1; record('five', rec, res); render(line); k.later(() => k.end(res, tallyMsg(rec)), 900); return true; }
        if (b.every(Boolean)) { over = true; record('five', rec, null); render(); k.later(() => k.end(null, tallyMsg(rec)), 600); return true; } return false; };
      const cpu = () => { busy = true; render(); k.later(() => { busy = false; if (!put(pick(), 2)) render(); }, 320); };
      k.on(box, 'click', e => { const t = e.target.closest('[data-i]'); if (!t || over || busy) return; const i = +t.dataset.i; if (b[i]) return; if (duo) { if (!put(i, turn)) { turn = 3 - turn; render(); } return; } if (!put(i, 1)) cpu(); });
      const cpuFirst = !duo && rec.g % 2 === 1; render(); if (!duo) k.toast(L(cpuFirst ? 'cpuStarts' : 'youStart')); if (cpuFirst) cpu(); k.relay(() => turn, () => !busy);
    } });

  // ================= Points et carrés =================
  add({ id: 'dots', c: ['#ff9ad0', '#8a3ad0'], name: T('Points et carrés', 'Dots and Boxes', 'Nối điểm thành ô'), levels: true, duo: true, net: true, nets: ['🔵', '🔴'],
    help: T('À tour de rôle, trace un trait entre deux points voisins. Celui qui ferme le quatrième côté d’un carré le gagne et rejoue. Quand tous les traits sont tracés, celui qui a le plus de carrés gagne. Attention à ne pas tracer le troisième côté d’un carré : l’autre le fermerait !',
      'Take turns drawing a line between two neighbouring dots. Whoever closes the fourth side of a box wins it and plays again. When every line is drawn, whoever has the most boxes wins. Be careful not to draw the third side of a box: the other player would close it!',
      'Lần lượt nối một đoạn giữa hai điểm cạnh nhau. Ai khép cạnh thứ tư của một ô thì được ô đó và đi tiếp. Khi đã nối hết, ai có nhiều ô hơn sẽ thắng. Cẩn thận đừng vẽ cạnh thứ ba của một ô: đối thủ sẽ khép nó!'),
    icon: '<rect x="6" y="6" width="88" height="88" rx="14" fill="#fdf6e8"/><rect x="22" y="22" width="28" height="28" fill="#3a7ae844"/><rect x="50" y="50" width="28" height="28" fill="#e8403a44"/><path d="M22 22h28v28H22zM50 50h28v28" stroke="#3a7ae8" stroke-width="4" fill="none"/><path d="M50 50v28h28V50z" stroke="#e8403a" stroke-width="4" fill="none"/><path d="M50 22h28" stroke="#e8403a" stroke-width="4"/>' + [22, 50, 78].map(yy => [22, 50, 78].map(xx => `<circle cx="${xx}" cy="${yy}" r="4.5" fill="#222"/>`).join('')).join(''),
    init(k) {
      const B = 4, lvl = k.level(), rec = tally('dots');
      const { cv, x, W, H, pt } = canvas(k, 1, 420); const pad = 26, st = (W - 2 * pad) / B;
      const edges = []; for (let r = 0; r <= B; r++) for (let c = 0; c < B; c++) edges.push({ h: 1, r, c, by: 0 }); for (let r = 0; r < B; r++) for (let c = 0; c <= B; c++) edges.push({ h: 0, r, c, by: 0 });
      const BE = [...Array(B * B).keys()].map(i => { const r = i / B | 0, c = i % B; return edges.filter(e => (e.h && e.c === c && (e.r === r || e.r === r + 1)) || (!e.h && e.r === r && (e.c === c || e.c === c + 1))); });
      edges.forEach(e => { e.boxes = BE.map((es, i) => es.includes(e) ? i : -1).filter(i => i >= 0); });
      const own = Array(B * B).fill(0), sc = [0, 0, 0]; const duo = k.duo(), PN = p => (p === 1 ? '🔵 ' : '🔴 ') + u(p === 1 ? 'p1' : 'p2'); let turn = !duo && rec.g % 2 ? 2 : 1, over = false, lastE = null, hover = null;
      const sides = i => BE[i].filter(e => e.by).length;
      const take = (e, p) => { e.by = p; lastE = e; let got = 0; e.boxes.forEach(i => { if (sides(i) === 4) { own[i] = p; sc[p]++; got++; } }); beep(got ? 780 : 420, .05, 'triangle', .04); return got; };
      const completes = e => e.boxes.some(i => sides(i) === 3), gives = e => e.boxes.some(i => sides(i) === 2);
      // Nombre de carrés que l'adversaire ramasse d'affilée si on joue e.
      const cost = e => { const was = edges.map(z => z.by); e.by = 9; let n = 0, f;
        while ((f = edges.find(z => !z.by && completes(z)))) { n += f.boxes.filter(i => sides(i) === 3).length; f.by = 9; }
        edges.forEach((z, j) => { z.by = was[j]; }); return n; };
      const pick = () => { const fr = edges.filter(e => !e.by), comp = fr.filter(completes);
        if (comp.length && Math.random() < [.6, .95, 1][lvl]) return comp[rnd(comp.length)];
        const safe = fr.filter(e => !gives(e) && !completes(e));
        if (safe.length && (lvl > 0 || Math.random() < .5)) return safe[rnd(safe.length)];
        if (lvl === 2 || (lvl === 1 && Math.random() < .6)) { let best = fr[0], bc = 99; shuffle(fr.slice()).forEach(e => { const c = cost(e); if (c < bc) { bc = c; best = e; } }); return best; }
        return fr[rnd(fr.length)]; };
      const seg = e => e.h ? [pad + e.c * st, pad + e.r * st, pad + (e.c + 1) * st, pad + e.r * st] : [pad + e.c * st, pad + e.r * st, pad + e.c * st, pad + (e.r + 1) * st];
      const COL = ['#c8c0b0', '#3a7ae8', '#e8403a'];
      const draw = () => {
        x.fillStyle = '#f0d8ac'; x.fillRect(0, 0, W, H); P3.bois(x, 0, 0, W, H, .35);
        own.forEach((p, i) => { if (!p) return; const r = i / B | 0, c = i % B; if (P3.dalle(x, 'tuile', pad + c * st + 3, pad + r * st + 3, st - 6, st - 6, { col: p === 1 ? '#7fb2ff' : '#ff8f80' })) { x.fillStyle = '#0000'; } else x.fillStyle = p === 1 ? '#3a7ae833' : '#e8403a33'; x.fillRect(pad + c * st + 2, pad + r * st + 2, st - 4, st - 4);
          x.font = `${Math.round(st * .42)}px Be Vietnam Pro, Segoe UI, system-ui, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(p === 1 ? (duo ? '🔵' : '🙂') : (duo ? '🔴' : '🤖'), pad + (c + .5) * st, pad + (r + .5) * st); });
        edges.forEach(e => { const [x1, y1, x2, y2] = seg(e); x.lineCap = 'round';
          if (e.by) { x.strokeStyle = COL[e.by]; x.lineWidth = e === lastE ? 8 : 6; } else { x.strokeStyle = e === hover ? '#3a7ae8aa' : '#a8784a66'; x.lineWidth = e === hover ? 6 : 3; x.setLineDash(e === hover ? [] : [3, 7]); }
          x.beginPath(); x.moveTo(x1, y1); x.lineTo(x2, y2); x.stroke(); x.setLineDash([]); });
        for (let r = 0; r <= B; r++) for (let c = 0; c <= B; c++) { if (P3.bille(x, pad + c * st, pad + r * st, 8, '#4a3a5a')) continue; x.fillStyle = '#2a2230'; x.beginPath(); x.arc(pad + c * st, pad + r * st, 5.5, 0, 7); x.fill(); }
      };
      const status = () => { if (duo) { k.stat(`🔵 <b>${sc[1]}</b> – <b>${sc[2]}</b> 🔴${over ? '' : ' · ' + u('turnOf', { x: PN(turn) })}`); return; } k.stat(`🙂 <b>${sc[1]}</b> – <b>${sc[2]}</b> 🤖${over ? '' : ' · ' + (turn === 1 ? u('yourTurn') : u('thinking'))}`); showTally(k, rec); };
      const finish = () => { if (duo) { over = true; status(); const a = sc[1], z = sc[2]; k.later(() => k.end(a !== z ? true : null, a !== z ? `${u('winsP', { x: PN(a > z ? 1 : 2) })} (${a}–${z})` : u('draw')), 700); return; } over = true; const res = sc[1] > sc[2] ? true : sc[1] < sc[2] ? false : null; record('dots', rec, res); status(); k.later(() => k.end(res, `🙂 ${sc[1]} – ${sc[2]} 🤖`), 700); };
      const after = got => { draw(); if (edges.every(e => e.by)) return finish(); if (!got) turn = 3 - turn; status(); if (turn === 2 && !duo) k.later(cpu, 450); };
      const cpu = () => { if (over) return; after(take(pick(), 2)); };
      const nearest = ([px, py]) => { let best = null, bd = st * .38; edges.forEach(e => { if (e.by) return; const [x1, y1, x2, y2] = seg(e), t = clamp(((px - x1) * (x2 - x1) + (py - y1) * (y2 - y1)) / (st * st), 0, 1), d = Math.hypot(px - x1 - t * (x2 - x1), py - y1 - t * (y2 - y1)); if (d < bd) { bd = d; best = e; } }); return best; };
      k.on(cv, 'click', e => { if (over || (!duo && turn !== 1)) return; const ed = nearest(pt(e)); if (!ed) return; hover = null; after(take(ed, turn)); });
      k.on(cv, 'pointermove', e => { if (e.pointerType !== 'mouse') return; const h = (duo || turn === 1) && !over ? nearest(pt(e)) : null; if (h !== hover) { hover = h; draw(); } });
      draw(); P3.apres && P3.apres(draw); status(); if (!duo) { k.toast(L(turn === 2 ? 'cpuStarts' : 'youStart')); if (turn === 2) k.later(cpu, 600); } k.relay(() => turn);
    } });

  // ================= Dames =================
  add({ id: 'dames', c: ['#d8905a', '#6a2a1a'], name: T('Dames', 'Checkers', 'Cờ đam'), levels: true, duo: true, net: true, nets: ['⚪', '⚫'],
    help: T('Tes pions (clairs) avancent d’une case en diagonale vers le haut. Pour prendre, saute par-dessus un pion adverse vers une case libre ; la prise est obligatoire et on enchaîne les sauts tant que c’est possible. Un pion qui atteint la dernière rangée devient une dame (♛) qui se déplace aussi en arrière. Gagne en prenant tous les pions adverses ou en les bloquant. Touche un pion, puis la case d’arrivée.',
      'Your pieces (light) move one square diagonally upwards. To capture, jump over an opposing piece onto an empty square; capturing is compulsory and you keep jumping while you can. A piece that reaches the far row becomes a king (♛), which can also move backwards. Win by taking all the opposing pieces or blocking them. Tap a piece, then the square to move to.',
      'Quân của bạn (màu sáng) đi chéo một ô về phía trước. Muốn ăn, nhảy qua quân đối phương sang ô trống; bắt buộc phải ăn và được ăn liên tiếp nếu còn ăn được. Quân đến hàng cuối thành quân vua (♛), đi được cả về phía sau. Thắng khi ăn hết hoặc chặn hết quân đối phương. Chạm quân, rồi chạm ô muốn đến.'),
    icon: '<rect x="6" y="6" width="88" height="88" rx="8" fill="#f2dcb0"/>' + [...Array(16).keys()].filter(i => ((i >> 2) + (i & 3)) % 2).map(i => `<rect x="${6 + (i & 3) * 22}" y="${6 + (i >> 2) * 22}" width="22" height="22" fill="#8a4a2a"/>`).join('') + '<circle cx="39" cy="61" r="8" fill="#fff4dc" stroke="#a08060" stroke-width="2"/><circle cx="61" cy="39" r="8" fill="#3a1a1a" stroke="#000" stroke-width="2"/><circle cx="17" cy="83" r="8" fill="#fff4dc" stroke="#a08060" stroke-width="2"/><circle cx="83" cy="17" r="8" fill="#3a1a1a" stroke="#000" stroke-width="2"/>',
    init(k) {
      const lvl = k.level(), rec = tally('dames'); let b = Array(64).fill(0);
      for (let i = 0; i < 64; i++) { const r = i >> 3, c = i & 7; if ((r + c) % 2) { if (r < 3) b[i] = -1; else if (r > 4) b[i] = 1; } }
      const DIRS = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
      // Coups légaux du camp s (1 = joueur, vers le haut ; -1 = ordinateur, vers le bas). Prises (avec sauts multiples) obligatoires.
      const gen = (bb, s) => { const caps = [], steps = [];
        for (let i = 0; i < 64; i++) { const v = bb[i]; if (Math.sign(v) !== s) continue; const r0 = i >> 3, c0 = i & 7, king = Math.abs(v) === 2;
          const dfs = (cb, r, c, path, cp) => { let ext = false;
            for (const [dr, dc] of king ? DIRS : DIRS.filter(d => d[0] === -s)) { const r2 = r + 2 * dr, c2 = c + 2 * dc; if (r2 < 0 || r2 > 7 || c2 < 0 || c2 > 7) continue;
              const m = (r + dr) * 8 + c + dc, t = r2 * 8 + c2; if (Math.sign(cb[m]) !== -s || cb[t] !== 0) continue;
              ext = true; const nb = cb.slice(); nb[t] = nb[r * 8 + c]; nb[r * 8 + c] = 0; nb[m] = 0;
              if (!king && r2 === (s === 1 ? 0 : 7)) caps.push({ path: [...path, t], caps: [...cp, m] }); else dfs(nb, r2, c2, [...path, t], [...cp, m]); }
            if (!ext && path.length > 1) caps.push({ path, caps: cp }); };
          dfs(bb, r0, c0, [i], []);
          for (const [dr, dc] of king ? DIRS : DIRS.filter(d => d[0] === -s)) { const r1 = r0 + dr, c1 = c0 + dc; if (r1 >= 0 && r1 < 8 && c1 >= 0 && c1 < 8 && bb[r1 * 8 + c1] === 0) steps.push({ path: [i, r1 * 8 + c1], caps: [] }); } }
        return caps.length ? caps : steps; };
      const apply = (bb, m) => { const nb = bb.slice(), from = m.path[0], to = m.path[m.path.length - 1]; let v = nb[from]; nb[from] = 0; m.caps.forEach(z => { nb[z] = 0; });
        const s = Math.sign(v); if (Math.abs(v) === 1 && (to >> 3) === (s === 1 ? 0 : 7)) v = 2 * s; nb[to] = v; return nb; };
      const evalB = bb => { let s = 0; for (let i = 0; i < 64; i++) { const v = bb[i]; if (!v) continue; const r = i >> 3, mid = (i & 7) > 1 && (i & 7) < 6 ? .03 : 0;
        s += v === -1 ? 1 + r * .05 + mid : v === -2 ? 1.8 : v === 1 ? -(1 + (7 - r) * .05 + mid) : -1.8; } return s; };
      const search = (bb, d, s, a, be) => { const ms = gen(bb, s); if (!ms.length) return s === -1 ? -100 - d : 100 + d; if (!d) return evalB(bb);
        if (s === -1) { let v = -1e9; for (const m of ms) { v = Math.max(v, search(apply(bb, m), d - 1, 1, a, be)); a = Math.max(a, v); if (a >= be) break; } return v; }
        let v = 1e9; for (const m of ms) { v = Math.min(v, search(apply(bb, m), d - 1, -1, a, be)); be = Math.min(be, v); if (a >= be) break; } return v; };
      let seqs = gen(b, 1), sel = -1, step = 0, cand = [], over = false, busy = false, quiet = 0, lastMove = [];
      const duo = k.duo(), PN = s => (s === 1 ? '⚪ ' : '⚫ ') + u(s === 1 ? 'p1' : 'p2'); let who = 1;
      const box = k.add('div', 'xdam'); box.innerHTML = b.map((_, i) => `<button data-i="${i}"></button>`).join(''); const els = [...box.children];
      const view = () => { if (sel < 0 || !step) return b; const m = cand[0], nb = b.slice(), v = nb[m.path[0]]; nb[m.path[0]] = 0; for (let j = 0; j < step; j++) nb[m.caps[j]] = 0; nb[m.path[step]] = v; return nb; };
      const targets = () => sel < 0 ? new Set() : new Set(cand.map(m => m.path[step + 1]).filter(t => t != null));
      const render = () => { const v = view(), tg = targets(), mv = busy || over ? new Set() : new Set(seqs.map(m => m.path[0])), cur = sel < 0 ? -1 : cand[0].path[step];
        els.forEach((e, i) => { const p = v[i], dark = ((i >> 3) + (i & 7)) % 2;
          e.className = (dark ? 'ddk' : 'dlt') + (tg.has(i) ? ' ddt' : '') + (i === cur ? ' dds' : '') + (sel < 0 && mv.has(i) ? ' ddm' : '') + (lastMove.includes(i) ? ' ddl' : '');
          e.innerHTML = p ? `<i class="${p > 0 ? 'dpw' : 'dpb'}${Math.abs(p) === 2 ? ' dkg' : ''}"></i>` : ''; });
        k.stat(`⚪ <b>${b.filter(z => z > 0).length}</b> – <b>${b.filter(z => z < 0).length}</b> ⚫${over ? '' : ' · ' + (duo ? u('turnOf', { x: PN(who) }) : busy ? u('thinking') : u('yourTurn'))}`); if (!duo) showTally(k, rec); };
      const finish = (res, w) => { if (duo) { over = true; render(); k.later(() => k.end(res === null ? null : true, res === null ? u('draw') : u('winsP', { x: PN(w) })), 700); return; } over = true; record('dames', rec, res); render(); k.later(() => k.end(res, tallyMsg(rec)), 700); };
      const commit = (m, side) => { b = apply(b, m); quiet = m.caps.length ? 0 : quiet + 1; lastMove = m.path; sel = -1; step = 0; cand = [];
        beep(m.caps.length ? 700 : 440, .06, 'triangle', .04);
        const next = gen(b, -side); if (!next.length) return finish(side === 1, side); if (quiet >= 80) return finish(null);
        if (duo) { who = -side; seqs = next; render(); return; }
        if (side === 1) { busy = true; seqs = []; render(); k.later(cpuMove, 350); } else { seqs = next; render(); } };
      const cpuMove = () => { const ms = shuffle(gen(b, -1)), D = [1, 3, 5][lvl]; let best = ms[0], bv = -1e9;
        if (lvl === 0 && Math.random() < .35) best = ms[rnd(ms.length)];
        else for (const m of ms) { const v = search(apply(b, m), D - 1, 1, -1e9, 1e9) + Math.random() * .01; if (v > bv) { bv = v; best = m; } }
        busy = false; commit(best, -1); };
      k.on(box, 'click', e => { const t = e.target.closest('[data-i]'); if (!t || over || busy) return; const i = +t.dataset.i;
        if (sel >= 0 && targets().has(i)) { cand = cand.filter(m => m.path[step + 1] === i); step++; const done = cand.find(m => m.path.length - 1 === step);
          if (done) commit(done, duo ? who : 1); else { beep(600, .04, 'triangle', .03); render(); } return; }
        if (step > 0) return;
        const c2 = seqs.filter(m => m.path[0] === i);
        if (c2.length) { sel = i; cand = c2; click(); } else { sel = -1; cand = []; if (Math.sign(b[i]) === who && seqs.length && seqs[0].caps.length) k.toast(L('mustCap')); }
        render(); });
      render(); k.relay(() => (who === 1 ? 1 : 2), () => !busy);
    } });

  // ================= Tuyaux =================
  add({ id: 'pipes', c: ['#4ad0e8', '#1a5a9a'], name: T('Tuyaux', 'Pipes', 'Nối ống nước'), levels: true, best: 'low', fmt: fmtT,
    help: T('Touche un morceau de tuyau pour le tourner d’un quart de tour. L’eau part du robinet au centre : relie toutes les cases au réseau, sans laisser aucun bout ouvert.',
      'Tap a piece of pipe to turn it a quarter turn. Water flows from the tap in the middle: connect every square to the network, leaving no open end.',
      'Chạm vào một đoạn ống để xoay một phần tư vòng. Nước chảy từ vòi ở giữa: hãy nối mọi ô vào mạng ống, không để hở đầu nào.'),
    icon: '<rect x="6" y="6" width="88" height="88" rx="12" fill="#1a2a4a"/><g stroke="#3ad0ff" stroke-width="10" stroke-linecap="round" fill="none"><path d="M50 50H20M50 50V20M50 50h30v30"/></g><g stroke="#8a94a8" stroke-width="10" stroke-linecap="round"><path d="M20 80h22"/></g><circle cx="50" cy="50" r="11" fill="#ffd27a" stroke="#a06a1a" stroke-width="3"/>',
    init(k) {
      const N = [5, 6, 8][k.level()], m = Array(N * N).fill(0), time = clock(); let moves = 0, done = false;
      const OPP = { 1: 4, 2: 8, 4: 1, 8: 2 }, DD = { 1: [-1, 0], 2: [0, 1], 4: [1, 0], 8: [0, -1] }, DS = [1, 2, 4, 8];
      const nb = (i, d) => { const r = (i / N | 0) + DD[d][0], c = i % N + DD[d][1]; return r >= 0 && r < N && c >= 0 && c < N ? r * N + c : -1; };
      const src = (N >> 1) * N + (N >> 1), inT = new Set([src]), fr = [];
      const pushF = i => DS.forEach(d => { const j = nb(i, d); if (j >= 0 && !inT.has(j)) fr.push([i, d, j]); });
      pushF(src);
      while (inT.size < N * N) { const [i, d, j] = fr.splice(rnd(fr.length), 1)[0]; if (inT.has(j)) continue; m[i] |= d; m[j] |= OPP[d]; inT.add(j); pushF(j); }
      const rot = v => ((v << 1) | (v >> 3)) & 15;
      const linked = (i, d) => { const j = nb(i, d); return j >= 0 && (m[j] & OPP[d]); };
      const flow = () => { const seen = new Set([src]), q = [src]; while (q.length) { const i = q.pop(); for (const d of DS) if ((m[i] & d) && linked(i, d)) { const j = nb(i, d); if (!seen.has(j)) { seen.add(j); q.push(j); } } } return seen; };
      const solved = () => m.every((v, i) => DS.every(d => !(v & d) || linked(i, d))) && flow().size === N * N;
      do { for (let i = 0; i < N * N; i++) { const t = rnd(4); for (let n = 0; n < t; n++) m[i] = rot(m[i]); } } while (solved());
      const box = k.add('div', 'xpipe'); box.style.setProperty('--n', N); box.innerHTML = m.map((_, i) => `<button data-i="${i}"></button>`).join(''); const els = [...box.children];
      const svg = (v, on, s) => { const deg = DS.filter(d => v & d).length;
        return `<svg viewBox="0 0 40 40"><g stroke="${on ? '#3ad0ff' : '#7a8498'}" stroke-width="10" stroke-linecap="butt">${DS.filter(d => v & d).map(d => `<line x1="20" y1="20" x2="${20 + DD[d][1] * 20}" y2="${20 + DD[d][0] * 20}"/>`).join('')}</g><circle cx="20" cy="20" r="5" fill="${on ? '#3ad0ff' : '#7a8498'}"/>${s ? '<circle cx="20" cy="20" r="11" fill="#ffd27a" stroke="#a06a1a" stroke-width="3"/>' : deg === 1 ? `<rect x="11" y="11" width="18" height="18" rx="4" fill="${on ? '#1a8ad0' : '#4a5468'}" stroke="#0004" stroke-width="2"/>` : ''}</svg>`; };
      const render = () => { const f = flow(); els.forEach((e, i) => { e.innerHTML = svg(m[i], f.has(i), i === src); }); k.stat(`${u('moves')} <b>${moves}</b> · 💧 <b>${f.size}/${N * N}</b>`); };
      k.on(box, 'click', e => { const t = e.target.closest('[data-i]'); if (!t || done) return; const i = +t.dataset.i; m[i] = rot(m[i]); moves++; beep(280 + rnd(80), .03, 'triangle', .03); render();
        if (solved()) { done = true; const s = time(); beep(880, .2, 'triangle', .05); k.later(() => k.end(true, `${u('time')} : ${fmtT(s)} · ${u('moves')} : ${moves}`, false, s), 400); } });
      render();
    } });

  // ================= Lumières =================
  add({ id: 'lights', c: ['#ffe46a', '#e8882a'], name: T('Lumières', 'Lights Off', 'Tắt đèn'), levels: true, best: 'low',
    help: T('Toucher une lampe change son état et celui de ses quatre voisines (haut, bas, gauche, droite). Éteins toutes les lampes en le moins de coups possible.',
      'Tapping a lamp switches it and its four neighbours (up, down, left, right). Switch every lamp off in as few moves as possible.',
      'Chạm vào một bóng đèn sẽ đổi trạng thái của nó và bốn đèn bên cạnh (trên, dưới, trái, phải). Hãy tắt hết đèn với ít lượt nhất.'),
    icon: '<rect x="6" y="6" width="88" height="88" rx="12" fill="#2a2440"/>' + [...Array(9).keys()].map(i => `<circle cx="${26 + (i % 3) * 24}" cy="${26 + (i / 3 | 0) * 24}" r="9" fill="${[1, 3, 4, 5, 7].includes(i) ? '#ffe46a' : '#4a4460'}"/>`).join(''),
    init(k) {
      const N = 5, g = Array(N * N).fill(0); let moves = 0, done = false;
      const press = i => { const r = i / N | 0, c = i % N; [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dr, dc]) => { const rr = r + dr, cc = c + dc; if (rr >= 0 && rr < N && cc >= 0 && cc < N) g[rr * N + cc] ^= 1; }); };
      do { g.fill(0); shuffle([...Array(N * N).keys()]).slice(0, [4, 8, 13][k.level()]).forEach(press); } while (g.every(v => !v));
      const box = k.add('div', 'xlite'); box.innerHTML = g.map((_, i) => `<button data-i="${i}"><i></i></button>`).join(''); const els = [...box.children];
      const render = () => { els.forEach((e, i) => e.classList.toggle('lon', !!g[i])); k.stat(`${u('moves')} <b>${moves}</b> · 💡 <b>${g.filter(Boolean).length}</b>`); };
      k.on(box, 'click', e => { const t = e.target.closest('[data-i]'); if (!t || done) return; press(+t.dataset.i); moves++; beep(g[+t.dataset.i] ? 620 : 380, .04, 'triangle', .03); render();
        if (g.every(v => !v)) { done = true; k.later(() => k.end(true, `${u('moves')} : ${moves}`, false, moves), 350); } });
      render();
    } });

  // ================= Nonogramme =================
  add({ id: 'nono', c: ['#7ae0a0', '#2a7a5a'], name: T('Nonogramme', 'Nonogram', 'Tô ô theo số'), levels: true, best: 'low', fmt: fmtT,
    help: T('Les nombres au bout de chaque ligne et en haut de chaque colonne donnent, dans l’ordre, la longueur des groupes de cases pleines (séparés par au moins une case vide). Remplis la grille pour respecter tous les nombres. Le mode Croix sert à marquer les cases que tu sais vides. Tu peux glisser le doigt pour remplir plusieurs cases.',
      'The numbers at the end of each row and at the top of each column give, in order, the lengths of the groups of filled squares (separated by at least one empty square). Fill the grid so that every number is respected. Cross mode marks squares you know are empty. You can slide your finger to fill several squares.',
      'Các số ở đầu mỗi hàng và trên mỗi cột cho biết, theo thứ tự, độ dài các nhóm ô tô kín (cách nhau ít nhất một ô trống). Hãy tô lưới sao cho đúng mọi con số. Chế độ Gạch dùng để đánh dấu ô chắc chắn trống. Có thể vuốt ngón tay để tô nhiều ô.'),
    icon: '<rect x="6" y="6" width="88" height="88" rx="10" fill="#fff"/><g fill="#2a7a5a">' + ['01110', '11011', '01110', '00100', '01110'].map((row, r) => [...row].map((v, c) => v === '1' ? `<rect x="${32 + c * 12}" y="${32 + r * 12}" width="11" height="11"/>` : '').join('')).join('') + '</g><g font-size="9" font-weight="800" fill="#555"><text x="12" y="41">3</text><text x="10" y="53">2 2</text><text x="12" y="65">3</text><text x="12" y="77">1</text><text x="12" y="89">3</text><text x="35" y="26">1</text><text x="47" y="26">4</text></g>',
    init(k) {
      const N = [5, 7, 10][k.level()], time = clock(); let done = false, mode = 1, paint = null;
      const sol = Array.from({ length: N * N }, () => Math.random() < .6 ? 1 : 0);
      const runs = arr => { const o = []; let n = 0; arr.forEach(v => { if (v) n++; else if (n) { o.push(n); n = 0; } }); if (n) o.push(n); return o.length ? o : [0]; };
      const row = (a, r) => a.slice(r * N, r * N + N), col = (a, c) => [...Array(N).keys()].map(r => a[r * N + c]);
      const RC = [...Array(N).keys()].map(r => runs(row(sol, r))), CC = [...Array(N).keys()].map(c => runs(col(sol, c)));
      const st = Array(N * N).fill(0);
      const tools = k.add('div', 'xntools'); tools.innerHTML = `<button data-m="1" class="on">⬛ ${esc(L('fill'))}</button><button data-m="2">✕ ${esc(L('cross'))}</button>`;
      const box = k.add('div', 'xnon'); box.style.setProperty('--n', N);
      let html = '<div class="ncor"></div>' + CC.map((c, j) => `<div class="ncc" data-c="${j}">${c.map(n => `<span>${n}</span>`).join('')}</div>`).join('');
      for (let r = 0; r < N; r++) { html += `<div class="nrc" data-r="${r}">${RC[r].map(n => `<span>${n}</span>`).join('')}</div>`;
        for (let c = 0; c < N; c++) html += `<button data-i="${r * N + c}" class="${c % 5 === 4 && c < N - 1 ? 'knvb' : ''}${r % 5 === 4 && r < N - 1 ? ' knhb' : ''}"></button>`; }
      box.innerHTML = html; const els = [...box.querySelectorAll('[data-i]')], rcs = [...box.querySelectorAll('.nrc')], ccs = [...box.querySelectorAll('.ncc')];
      const filled = () => st.map(v => v === 1 ? 1 : 0);
      const same = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);
      const refresh = () => { const f = filled(); let ok = 0;
        rcs.forEach((e, r) => { const g = same(runs(row(f, r)), RC[r]); e.classList.toggle('ndn', g); ok += g; });
        ccs.forEach((e, c) => { const g = same(runs(col(f, c)), CC[c]); e.classList.toggle('ndn', g); ok += g; });
        k.stat(`✔ <b>${ok}/${2 * N}</b>`); return ok === 2 * N; };
      const setCell = (i, v) => { st[i] = v; const base = els[i].className.replace(/\s?kn[fx]\b/g, ''); els[i].className = base + (v === 1 ? ' knf' : v === 2 ? ' knx' : ''); };
      const cellAt = e => { const el = document.elementFromPoint(e.clientX, e.clientY), b = el && el.closest && el.closest('.xnon [data-i]'); return b ? +b.dataset.i : -1; };
      const check = () => { if (!done && refresh()) { done = true; const s = time(); els.forEach((e, i) => { if (st[i] === 2) setCell(i, 0); }); beep(880, .2, 'triangle', .05); k.later(() => k.end(true, `${u('time')} : ${fmtT(s)}`, false, s), 500); } };
      k.on(box, 'pointerdown', e => { const i = cellAt(e); if (i < 0 || done) return; e.preventDefault(); paint = st[i] === mode ? 0 : mode; setCell(i, paint); beep(paint === 1 ? 520 : 360, .02, 'triangle', .02); refresh(); });
      k.on(window, 'pointermove', e => { if (paint == null) return; const i = cellAt(e); if (i >= 0 && st[i] !== paint) { setCell(i, paint); refresh(); } });
      k.on(window, 'pointerup', () => { if (paint == null) return; paint = null; check(); });
      k.on(window, 'pointercancel', () => { paint = null; });
      k.on(tools, 'click', e => { const b = e.target.closest('[data-m]'); if (!b) return; mode = +b.dataset.m; click(); tools.querySelectorAll('button').forEach(z => z.classList.toggle('on', z === b)); });
      refresh();
    } });

  // ================= Labyrinthe =================
  add({ id: 'maze', c: ['#9a8aff', '#3a2a9a'], name: T('Labyrinthe', 'Maze', 'Mê cung'), levels: true, best: 'low', fmt: fmtT,
    help: T('Mène la bille jusqu’au drapeau. Glisse le doigt sur le labyrinthe (ou utilise les flèches) : la bille file tout droit dans le couloir et s’arrête au prochain carrefour.',
      'Guide the marble to the flag. Swipe on the maze (or use the arrow keys): the marble rolls along the corridor and stops at the next junction.',
      'Đưa viên bi đến lá cờ. Vuốt trên mê cung (hoặc dùng phím mũi tên): viên bi lăn dọc hành lang và dừng ở ngã rẽ tiếp theo.'),
    icon: '<rect x="6" y="6" width="88" height="88" rx="10" fill="#efeaff"/><path d="M14 14h72v72H14zM14 32h36M68 14v36M32 50h36M32 50v18M50 68h36M68 68v18" stroke="#3a2a9a" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="23" cy="23" r="6" fill="#e8403a"/><path d="M76 74v-12l8 4z" fill="#3ab85a"/>',
    init(k) {
      const C = [8, 12, 16][k.level()]; const { cv, x, W, H } = canvas(k, 1.3, 460); const s = W / C, R = Math.max(6, Math.floor(H / s)), oy = (H - R * s) / 2;
      const w = Array(R * C).fill(15), DD = { 1: [-1, 0], 2: [0, 1], 4: [1, 0], 8: [0, -1] }, OPP = { 1: 4, 2: 8, 4: 1, 8: 2 };
      const seen = new Uint8Array(R * C), stack = [0]; seen[0] = 1;
      while (stack.length) { const i = stack[stack.length - 1], r = i / C | 0, c = i % C;
        const opts = [1, 2, 4, 8].filter(d => { const rr = r + DD[d][0], cc = c + DD[d][1]; return rr >= 0 && rr < R && cc >= 0 && cc < C && !seen[rr * C + cc]; });
        if (!opts.length) { stack.pop(); continue; } const d = opts[rnd(opts.length)], j = (r + DD[d][0]) * C + c + DD[d][1]; w[i] &= ~d; w[j] &= ~OPP[d]; seen[j] = 1; stack.push(j); }
      const goal = R * C - 1, trail = new Set([0]); let pos = 0, time = null, done = false, moving = false;
      const draw = () => {
        x.fillStyle = '#f4f0ff'; x.fillRect(0, 0, W, H); P3.sol(x, 'case', 0, 0, W, H, s, '#efe8ff');
        x.fillStyle = '#c4b2ff'; trail.forEach(i => { x.beginPath(); x.arc((i % C + .5) * s, oy + ((i / C | 0) + .5) * s, s * .14, 0, 7); x.fill(); });
        const gx = (goal % C) * s, gy = oy + (goal / C | 0) * s; x.fillStyle = '#c8f0c8'; x.fillRect(gx + 2, gy + 2, s - 4, s - 4);
        if (!P3.pose(x, 'drapeau', gx + s / 2, gy + s / 2, s * .8, s * .8)) { x.strokeStyle = '#2a7a3a'; x.lineWidth = 2; x.beginPath(); x.moveTo(gx + s * .35, gy + s * .85); x.lineTo(gx + s * .35, gy + s * .15); x.stroke(); x.fillStyle = '#3ab85a'; x.beginPath(); x.moveTo(gx + s * .35, gy + s * .15); x.lineTo(gx + s * .8, gy + s * .3); x.lineTo(gx + s * .35, gy + s * .45); x.fill(); }
        x.lineCap = 'round'; x.beginPath();
        for (let i = 0; i < R * C; i++) { const c = i % C, r = i / C | 0, x0 = c * s, y0 = oy + r * s;
          if (w[i] & 1) { x.moveTo(x0, y0); x.lineTo(x0 + s, y0); } if (w[i] & 8) { x.moveTo(x0, y0); x.lineTo(x0, y0 + s); }
          if (r === R - 1 && (w[i] & 4)) { x.moveTo(x0, y0 + s); x.lineTo(x0 + s, y0 + s); } if (c === C - 1 && (w[i] & 2)) { x.moveTo(x0 + s, y0); x.lineTo(x0 + s, y0 + s); } }
        // murs en relief : ombre, corps, reflet
        const e0 = Math.max(3, s * .17); x.save(); x.shadowColor = '#1a0a4a88'; x.shadowBlur = s * .12; x.shadowOffsetY = s * .1; x.strokeStyle = '#5a35c8'; x.lineWidth = e0; x.stroke(); x.restore(); x.strokeStyle = '#7d55ee'; x.lineWidth = e0 * .72; x.stroke(); x.save(); x.translate(-e0 * .1, -e0 * .16); x.strokeStyle = '#b79cff'; x.lineWidth = e0 * .2; x.stroke(); x.restore(); ball3d(x, (pos % C + .5) * s, oy + ((pos / C | 0) + .5) * s, s * .32, '#e8403a');
      };
      const go = d0 => { if (done || moving || k.busy()) return; if (w[pos] & d0) { beep(140, .03, 'square', .02); return; } if (!time) time = clock();
        const path = []; let p = pos, d = d0, guard = 0;
        while (guard++ < R * C) { if (w[p] & d) break; const r = p / C | 0, c = p % C; p = (r + DD[d][0]) * C + c + DD[d][1]; path.push(p); if (p === goal) break;
          const open = [1, 2, 4, 8].filter(z => !(w[p] & z) && z !== OPP[d]); if (open.length !== 1) break; d = open[0]; }
        moving = true; let n = 0; const tick = () => { pos = path[n++]; trail.add(pos); draw();
          if (n < path.length) k.later(tick, 28); else { moving = false; beep(420, .03, 'triangle', .02);
            if (pos === goal) { done = true; const t = time(); beep(880, .2, 'triangle', .05); k.later(() => k.end(true, `${u('time')} : ${fmtT(t)}`, false, t), 300); } } };
        tick(); };
      k.swipe(cv, d => go([8, 1, 2, 4][d]));
      k.key(e => { const d = { ArrowLeft: 8, ArrowUp: 1, ArrowRight: 2, ArrowDown: 4, a: 8, w: 1, d: 2, s: 4 }[e.key]; if (d) { e.preventDefault(); go(d); } });
      const pad = k.add('div', 'xdpad'); pad.innerHTML = [['1', '▲'], ['8', '◀'], ['4', '▼'], ['2', '▶']].map(([d, a]) => `<button data-d="${d}">${a}</button>`).join('');
      k.on(pad, 'click', e => { const b = e.target.closest('[data-d]'); if (b) go(+b.dataset.d); });
      k.stat(`${C} × ${R}`); draw(); P3.apres && P3.apres(draw);
    } });

  // ================= Tours de Hanoï =================
  add({ id: 'hanoi', c: ['#ffb06a', '#c8502a'], name: T('Tours de Hanoï', 'Tower of Hanoi', 'Tháp Hà Nội'), levels: true, best: 'low',
    help: T('Déplace toute la pile de disques sur la tige de droite. Touche une tige pour prendre son disque du haut, puis une autre pour l’y poser. Un disque ne se pose jamais sur un disque plus petit.',
      'Move the whole stack of discs to the right-hand peg. Tap a peg to pick up its top disc, then another peg to put it down. A disc can never go on a smaller one.',
      'Chuyển cả chồng đĩa sang cọc bên phải. Chạm một cọc để nhấc đĩa trên cùng, rồi chạm cọc khác để đặt xuống. Không bao giờ đặt đĩa lớn lên đĩa nhỏ hơn.'),
    icon: '<rect x="6" y="6" width="88" height="88" rx="12" fill="#fff4e0"/><path d="M8 82h84" stroke="#8a5a2a" stroke-width="5"/><path d="M26 30v52M50 30v52M74 30v52" stroke="#8a5a2a" stroke-width="4"/><rect x="12" y="70" width="28" height="10" rx="4" fill="#e8403a"/><rect x="16" y="60" width="20" height="10" rx="4" fill="#f6c82a"/><rect x="66" y="70" width="16" height="10" rx="4" fill="#3a8ae8"/>',
    init(k) {
      const n = [4, 5, 6][k.level()], P = [[...Array(n).keys()].map(i => n - i), [], []], minM = 2 ** n - 1; let sel = -1, moves = 0, done = false;
      const COLS = ['#e8403a', '#ff8a2a', '#f6c82a', '#3ab85a', '#3a8ae8', '#8a5ae8'];
      const box = k.add('div', 'xhan');
      const render = () => { box.innerHTML = P.map((p, i) => `<button class="hpeg${i === sel ? ' hup' : ''}" data-p="${i}"><span class="hrod"></span>${p.map((d, j) => `<i style="width:${28 + d * 66 / n}%;background:${COLS[(d - 1) % 6]}${i === sel && j === p.length - 1 ? ';transform:translateY(-22px)' : ''}"></i>`).join('')}</button>`).join('');
        k.stat(`${u('moves')} <b>${moves}</b> · min ${minM}`); };
      k.on(box, 'click', e => { const t = e.target.closest('[data-p]'); if (!t || done) return; const i = +t.dataset.p;
        if (sel < 0) { if (P[i].length) { sel = i; click(); } }
        else if (sel === i) sel = -1;
        else { const d = P[sel][P[sel].length - 1], top = P[i][P[i].length - 1];
          if (top && top < d) { beep(150, .08, 'square', .03); k.toast(L('bigOnSmall')); } else { P[i].push(P[sel].pop()); moves++; beep(330 + d * 50, .05, 'triangle', .04); } sel = -1; }
        render(); if (P[2].length === n) { done = true; k.later(() => k.end(true, `${u('moves')} : ${moves} (min ${minM})`, false, moves), 350); } });
      render();
    } });

  // ================= Code couleur =================
  add({ id: 'code', c: ['#c86ae8', '#4a2a9a'], name: T('Code couleur', 'Code Breaker', 'Đoán mã màu'), levels: true, best: 'low',
    help: T('L’ordinateur cache un code de 4 couleurs. Propose une combinaison : chaque pastille noire veut dire « une bonne couleur à la bonne place », chaque pastille blanche « une bonne couleur mal placée ». Trouve le code en 10 essais au plus. En facile, aucune couleur ne se répète.',
      'The computer hides a code of 4 colours. Make a guess: each black pin means “right colour, right place”, each white pin “right colour, wrong place”. Crack the code in at most 10 tries. On Easy, no colour repeats.',
      'Máy giấu một mã gồm 4 màu. Hãy đoán: mỗi chấm đen nghĩa là “đúng màu, đúng chỗ”, mỗi chấm trắng là “đúng màu, sai chỗ”. Tìm ra mã trong tối đa 10 lượt. Ở mức Dễ, không có màu nào lặp lại.'),
    icon: '<rect x="6" y="6" width="88" height="88" rx="12" fill="#3a2a5a"/>' + [['#e8403a', '#3a8ae8', '#f6c82a', '#3ab85a'], ['#3ab85a', '#e8403a', '#a85ae8', '#3a8ae8']].map((row, r) => row.map((c, i) => `<circle cx="${20 + i * 17}" cy="${32 + r * 30}" r="7" fill="${c}"/>`).join('') + `<circle cx="84" cy="${28 + r * 30}" r="3" fill="#111"/><circle cx="84" cy="${37 + r * 30}" r="3" fill="#fff"/>`).join(''),
    init(k) {
      const lv = k.level(), NC = [6, 6, 8][lv], rep = lv > 0, P = 4, MAX = 10;
      const COL = ['#e8403a', '#3a8ae8', '#f6c82a', '#3ab85a', '#ff8a2a', '#a85ae8', '#f4f0e8', '#e86ab8'];
      const code = rep ? [...Array(P)].map(() => rnd(NC)) : shuffle([...Array(NC).keys()]).slice(0, P);
      const rows = [], cur = []; let done = false;
      const box = k.add('div', 'xcode'), pal = k.add('div', 'xpal');
      const peg = (c, cls = '') => `<i class="cpeg ${cls}" style="${c != null ? 'background:' + COL[c] : ''}"></i>`;
      const score = g => { let bk = 0; const cg = {}, cc = {}; g.forEach((v, i) => { if (v === code[i]) bk++; else { cg[v] = (cg[v] || 0) + 1; cc[code[i]] = (cc[code[i]] || 0) + 1; } });
        let wh = 0; for (const v in cg) wh += Math.min(cg[v], cc[v] || 0); return [bk, wh]; };
      const render = () => {
        box.innerHTML = `<div class="kcrow csec">${code.map(c => done ? peg(c) : '<i class="cpeg kcq">?</i>').join('')}<span></span></div>` +
          [...Array(MAX).keys()].map(r => { const h = rows[r]; if (h) return `<div class="kcrow">${h.g.map(c => peg(c)).join('')}<span class="kcfb">${'<b class="kcb"></b>'.repeat(h.b)}${'<b class="cw"></b>'.repeat(h.w)}${'<b></b>'.repeat(P - h.b - h.w)}</span></div>`;
            if (r === rows.length && !done) return `<div class="kcrow ccur">${[...Array(P).keys()].map(i => `<button data-s="${i}">${peg(cur[i], cur[i] == null ? 'cemp' : '')}</button>`).join('')}<span></span></div>`;
            return `<div class="kcrow cfut">${peg(null, 'cemp').repeat(P)}<span></span></div>`; }).join('');
        pal.innerHTML = `<div class="cpal">${[...Array(NC).keys()].map(c => `<button data-c="${c}" style="background:${COL[c]}" ${done || (!rep && cur.includes(c)) || cur.filter(v => v != null).length >= P ? 'disabled' : ''}></button>`).join('')}</div><button class="abtn gold" data-go ${cur.filter(v => v != null).length === P && !done ? '' : 'disabled'}>✔ ${esc(L('check'))}</button>`;
        k.stat(`${esc(L('tries'))} <b>${rows.length}/${MAX}</b>`); };
      k.on(pal, 'click', e => { const b = e.target.closest('button'); if (!b || b.disabled || done) return;
        if (b.dataset.c != null) { const i = [...Array(P).keys()].find(j => cur[j] == null); if (i != null) { cur[i] = +b.dataset.c; click(); } render(); return; }
        if (b.hasAttribute('data-go')) { const g = cur.slice(), [bk, wh] = score(g); rows.push({ g, b: bk, w: wh }); cur.length = 0; beep(bk === P ? 880 : 420 + bk * 80, .08, 'triangle', .04);
          if (bk === P) { done = true; render(); k.later(() => k.end(true, `${L('tries')} : ${rows.length}`, false, rows.length), 500); }
          else if (rows.length >= MAX) { done = true; render(); k.later(() => k.end(false, L('codeWas')), 500); } else render(); } });
      k.on(box, 'click', e => { const b = e.target.closest('[data-s]'); if (!b || done) return; const i = +b.dataset.s; if (cur[i] != null) { cur[i] = null; click(); render(); } });
      render();
    } });

  // ================= Bataille navale =================
  add({ id: 'navale', c: ['#4a9ae8', '#1a2a6a'], name: T('Bataille navale', 'Sea Battle', 'Bắn tàu'), levels: true,
    help: T('Chaque camp cache 5 bateaux (4, 3, 3, 2 et 2 cases) qui ne se touchent pas. Place ta flotte (tu peux la replacer au hasard), puis tire à tour de rôle avec l’ordinateur en touchant une case de la mer ennemie : 💥 touché, • à l’eau. Coule tous ses bateaux avant qu’il coule les tiens !',
      'Each side hides 5 ships (4, 3, 3, 2 and 2 squares) that don’t touch each other. Set up your fleet (you can shuffle it), then take turns with the computer, tapping a square of the enemy sea to fire: 💥 hit, • miss. Sink all its ships before it sinks yours!',
      'Mỗi bên giấu 5 con tàu (4, 3, 3, 2 và 2 ô) không chạm nhau. Xếp hạm đội của bạn (có thể xếp lại ngẫu nhiên), rồi lần lượt cùng máy bắn bằng cách chạm một ô trên biển địch: 💥 trúng, • trượt. Hãy đánh chìm hết tàu của máy trước khi máy đánh chìm tàu của bạn!'),
    icon: '<rect x="6" y="6" width="88" height="88" rx="12" fill="#1a4a8a"/><path d="M14 30h72M14 50h72M14 70h72M30 14v72M50 14v72M70 14v72" stroke="#ffffff30" stroke-width="2"/><path d="M22 58h44l-6 12H28z" fill="#c8d0dc"/><rect x="38" y="46" width="12" height="12" fill="#8a94a8"/><circle cx="72" cy="28" r="9" fill="#ff8a2a"/><circle cx="72" cy="28" r="4" fill="#ffe46a"/>',
    init(k) {
      const N = 8, SHIPS = [4, 3, 3, 2, 2], lv = k.level(), rec = tally('navale');
      const around = i => { const r = i / N | 0, c = i % N, o = []; for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) { const rr = r + dr, cc = c + dc; if (rr >= 0 && rr < N && cc >= 0 && cc < N) o.push(rr * N + cc); } return o; };
      const place = () => { for (;;) { const g = Array(N * N).fill(-1), ships = []; let ok = true;
        for (const L0 of SHIPS) { let t = 0; for (; t < 300; t++) { const hz = Math.random() < .5, r = rnd(hz ? N : N - L0 + 1), c = rnd(hz ? N - L0 + 1 : N), cells = [...Array(L0).keys()].map(n => hz ? r * N + c + n : (r + n) * N + c);
          if (cells.every(i => around(i).every(j => g[j] < 0))) { cells.forEach(i => { g[i] = ships.length; }); ships.push({ cells, hits: 0 }); break; } } if (t >= 300) { ok = false; break; } }
        if (ok) return { g, ships }; } };
      let me = place(); const en = place(), shotMe = Array(N * N).fill(0), shotEn = Array(N * N).fill(0); let phase = 'setup', over = false, busy = false;
      const msg = k.add('p', 'xsmsg'), enBox = k.add('div', 'xsea xen'), bar = k.add('div', 'arcrow'), meBox = k.add('div', 'xsea xme');
      enBox.innerHTML = shotEn.map((_, i) => `<button data-i="${i}"></button>`).join(''); meBox.innerHTML = shotMe.map(() => '<i></i>').join('');
      const left = b => b.ships.filter(s => s.hits < s.cells.length).length;
      const render = () => {
        [...enBox.children].forEach((e, i) => { const sh = en.g[i], sunk = sh >= 0 && en.ships[sh].hits === en.ships[sh].cells.length; e.className = (shotEn[i] === 2 ? 'shit' : shotEn[i] === 1 ? 'smiss' : '') + (sunk ? ' ssunk' : '') + (over && sh >= 0 && !shotEn[i] ? ' sship' : ''); });
        [...meBox.children].forEach((e, i) => { const sh = me.g[i], sunk = sh >= 0 && me.ships[sh].hits === me.ships[sh].cells.length; e.className = (sh >= 0 ? 'sship' : '') + (shotMe[i] === 2 ? ' shit' : shotMe[i] === 1 ? ' smiss' : '') + (sunk ? ' ssunk' : ''); });
        enBox.classList.toggle('soff', phase === 'setup');
        bar.innerHTML = phase === 'setup' ? `<button class="abtn" data-a="mix">🔀 ${esc(L('shuffle'))}</button><button class="abtn gold" data-a="go">▶ ${esc(L('go'))}</button>` : '';
        k.stat(`${esc(L('ships'))} : 🙂 <b>${left(me)}</b> · 🤖 <b>${left(en)}</b>`); showTally(k, rec); };
      const say = t => { msg.textContent = t; };
      const fire = (b, shots, i) => { const sh = b.g[i]; if (sh < 0) { shots[i] = 1; return 'miss'; } shots[i] = 2; const s = b.ships[sh]; s.hits++;
        if (s.hits === s.cells.length) { s.cells.forEach(c => around(c).forEach(j => { if (!shots[j]) shots[j] = 1; })); return 'sunk'; } return 'hit'; };
      const finish = res => { over = true; record('navale', rec, res); render(); k.later(() => k.end(res, tallyMsg(rec)), 800); };
      const cpuPick = () => { const free = [...Array(N * N).keys()].filter(i => !shotMe[i]);
        if (lv === 0 && Math.random() < .6) return free[rnd(free.length)];
        const open = [...Array(N * N).keys()].filter(i => shotMe[i] === 2 && me.ships[me.g[i]].hits < me.ships[me.g[i]].cells.length);
        if (open.length) { let cand = [];
          if (open.length > 1) { const rs = new Set(open.map(i => i / N | 0)), hz = rs.size === 1, sorted = open.slice().sort((a, b) => a - b), a = sorted[0], z = sorted[sorted.length - 1];
            cand = hz ? [a % N ? a - 1 : -1, z % N < N - 1 ? z + 1 : -1] : [a - N, z + N]; cand = cand.filter(i => i >= 0 && i < N * N && !shotMe[i]); }
          if (!cand.length) open.forEach(i => { const r = i / N | 0, c = i % N; [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]].forEach(([rr, cc]) => { if (rr >= 0 && rr < N && cc >= 0 && cc < N && !shotMe[rr * N + cc]) cand.push(rr * N + cc); }); });
          if (cand.length) return cand[rnd(cand.length)]; }
        const par = lv === 2 ? free.filter(i => ((i / N | 0) + i % N) % 2 === 0) : []; const pool = par.length ? par : free; return pool[rnd(pool.length)]; };
      const cpuTurn = () => { if (over) return; const i = cpuPick(), r = fire(me, shotMe, i); beep(r === 'miss' ? 260 : 180, .1, r === 'miss' ? 'sine' : 'sawtooth', .05);
        say(r === 'miss' ? L('cpuMiss') : r === 'sunk' ? L('cpuHit') + ' ' + L('sunk') : L('cpuHit')); busy = false; render(); if (!left(me)) finish(false); };
      k.on(bar, 'click', e => { const b = e.target.closest('[data-a]'); if (!b) return; click(); if (b.dataset.a === 'mix') me = place(); else { phase = 'play'; say(L('enemy')); } render(); });
      k.on(enBox, 'click', e => { const t = e.target.closest('[data-i]'); if (!t || phase !== 'play' || over || busy) return; const i = +t.dataset.i; if (shotEn[i]) return;
        const r = fire(en, shotEn, i); beep(r === 'miss' ? 300 : 660, .08, 'triangle', .05); say(r === 'miss' ? L('miss') : r === 'sunk' ? L('sunk') : L('hit')); render();
        if (!left(en)) return finish(true); busy = true; k.later(cpuTurn, 650); });
      say(L('mine')); render();
    } });

  // ================= Calcul éclair =================
  add({ id: 'calc', c: ['#6ae0c8', '#1a7a8a'], name: T('Calcul éclair', 'Quick Maths', 'Tính nhanh'), levels: true, best: 'high',
    help: T('Tu as 60 secondes pour répondre au plus grand nombre de calculs. Une erreur coûte 3 secondes ; cinq bonnes réponses d’affilée rapportent un point bonus.',
      'You have 60 seconds to answer as many sums as you can. A mistake costs 3 seconds; five right answers in a row earn a bonus point.',
      'Bạn có 60 giây để trả lời càng nhiều phép tính càng tốt. Trả lời sai bị trừ 3 giây; năm câu đúng liên tiếp được thưởng một điểm.'),
    icon: '<rect x="6" y="6" width="88" height="88" rx="14" fill="#e8fff8"/><text x="50" y="46" font-size="26" font-weight="800" text-anchor="middle" fill="#1a7a8a">7×8</text><rect x="16" y="56" width="30" height="24" rx="6" fill="#6ae0c8"/><rect x="54" y="56" width="30" height="24" rx="6" fill="#ffd27a"/><text x="31" y="74" font-size="15" font-weight="800" text-anchor="middle" fill="#fff">56</text><text x="69" y="74" font-size="15" font-weight="800" text-anchor="middle" fill="#fff">54</text>',
    init(k) {
      const lv = k.level(), DUR = 60; let score = 0, streak = 0, left = DUR, q, over = false, lock = false;
      const ui = k.add('div', 'xcalc'); ui.innerHTML = '<div class="qbar"><i></i></div><p class="kqq"></p><p class="qfb"></p><div class="qans"></div>';
      const bar = ui.querySelector('.qbar i'), qq = ui.querySelector('.kqq'), fb = ui.querySelector('.qfb'), ans = ui.querySelector('.qans');
      const gen = () => { const ops = lv === 0 ? ['+', '−'] : ['+', '−', '×', '÷'], op = ops[rnd(ops.length)], M = [10, 30, 99][lv], F = [9, 9, 12][lv]; let a, b2, r;
        if (op === '+') { a = 1 + rnd(M); b2 = 1 + rnd(M); r = a + b2; } else if (op === '−') { a = 2 + rnd(M); b2 = 1 + rnd(a - 1); r = a - b2; }
        else if (op === '×') { a = 2 + rnd(F - 1); b2 = 2 + rnd(F - 1); r = a * b2; } else { b2 = 2 + rnd(F - 1); r = 1 + rnd(F); a = b2 * r; }
        const opts = new Set([r]); while (opts.size < 4) { const d = r + (rnd(2) ? 1 : -1) * (1 + rnd(Math.max(4, Math.round(r * .15)))); if (d >= 0) opts.add(d); }
        return { t: `${a} ${op} ${b2}`, r, opts: shuffle([...opts]) }; };
      const show = () => { q = gen(); qq.textContent = q.t + ' = ?'; ans.innerHTML = q.opts.map(v => `<button data-v="${v}">${v}</button>`).join(''); };
      const stat = () => { k.stat(`${u('score')} <b>${score}</b> · ⏱ <b>${Math.ceil(left)}</b>`); bar.style.width = `${Math.max(0, left / DUR * 100)}%`; };
      k.on(ans, 'click', e => { const b = e.target.closest('[data-v]'); if (!b || over || lock) return;
        if (+b.dataset.v === q.r) { streak++; score += 1 + (streak % 5 === 0 ? 1 : 0); fb.textContent = L('good') + (streak >= 5 ? ` 🔥${streak}` : ''); fb.className = 'qfb qok'; beep(700, .05, 'triangle', .04); show(); }
        else { streak = 0; left -= 3; fb.textContent = L('wrong'); fb.className = 'qfb qno'; beep(160, .1, 'square', .03); b.disabled = true; }
        k.high(score); stat(); });
      k.every(() => { if (over || k.busy()) return; left -= .1; stat(); if (left <= 0) { over = true; k.high(score); k.end(score > 0, `${L('timeUp')} · ${u('score')} : ${score}`); } }, 100);
      show(); stat();
    } });

  // ================= Casse-briques =================
  add({ id: 'breakout', c: ['#ff7a5a', '#9a2a6a'], name: T('Casse-briques', 'Brick Breaker', 'Phá gạch'), best: 'high',
    help: T('Déplace la raquette avec le doigt, la souris ou les flèches, et renvoie la balle pour casser toutes les briques. Les briques foncées demandent deux coups. Le bord de la raquette envoie la balle en biais. Trois vies ; chaque mur cassé en amène un nouveau, plus rapide.',
      'Move the paddle with your finger, the mouse or the arrow keys, and bounce the ball back to break every brick. Dark bricks take two hits. The edge of the paddle sends the ball at an angle. Three lives; each cleared wall brings a new, faster one.',
      'Di chuyển thanh đỡ bằng ngón tay, chuột hoặc phím mũi tên, đỡ bóng để phá hết gạch. Gạch sẫm màu cần hai lần chạm. Mép thanh đỡ sẽ đánh bóng xiên. Có ba mạng; phá hết một bức tường sẽ có tường mới nhanh hơn.'),
    icon: '<rect x="6" y="6" width="88" height="88" rx="12" fill="#1e1834"/>' + [0, 1, 2].map(r => [0, 1, 2, 3].map(c => `<rect x="${12 + c * 20}" y="${14 + r * 10}" width="18" height="8" rx="2" fill="hsl(${r * 50 + c * 12} 80% 60%)"/>`).join('')).join('') + '<circle cx="58" cy="62" r="5" fill="#fff"/><rect x="34" y="80" width="32" height="6" rx="3" fill="#6ac8ff"/>',
    init(k) {
      const { cv, x, W, H, pt } = canvas(k, 1.3, 480);
      const COLS = 8, bw = (W - 16) / COLS, bh = Math.max(14, H * .034), top = H * .1, py = H - 34, PH = 11, BR = Math.max(5, W * .015);
      let px = W / 2, pw = W * .2, lives = 3, score = 0, level = 1, bricks = [], ball, stuck = true, over = false, keys = {}, drag = false, last = 0;
      const build = () => { bricks = []; const rows = Math.min(8, 3 + level), pat = (level - 1) % 4;
        for (let r = 0; r < rows; r++) for (let c = 0; c < COLS; c++) {
          if (pat === 1 && (r + c) % 2) continue; if (pat === 2 && (c === 3 || c === 4) && r % 2) continue; if (pat === 3 && Math.abs(c - 3.5) < r * .6 - 1.2) continue;
          bricks.push({ x: 8 + c * bw, y: top + r * bh, w: bw - 3, h: bh - 3, hp: level > 1 && r < Math.min(3, level - 1) ? 2 : 1, hue: (r * 38 + level * 50) % 360 }); } };
      const speed = () => H * Math.min(1.25, .62 + level * .07);
      const reset = () => { stuck = true; ball = { x: px, y: py - BR - 1, vx: 0, vy: 0 }; };
      const launch = () => { if (!stuck || over || k.busy()) return; stuck = false; const a = -Math.PI / 2 + (Math.random() - .5) * .7, s = speed(); ball.vx = Math.cos(a) * s; ball.vy = Math.sin(a) * s; };
      const setPx = e => { px = clamp(pt(e)[0], pw / 2, W - pw / 2); };
      k.on(cv, 'pointerdown', e => { e.preventDefault(); drag = true; setPx(e); launch(); });
      k.on(window, 'pointermove', e => { if (drag || e.pointerType === 'mouse') setPx(e); });
      k.on(window, 'pointerup', () => { drag = false; });
      k.key(e => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { keys[e.key] = 1; e.preventDefault(); } if (e.key === ' ') { e.preventDefault(); launch(); } });
      k.keyup(e => { keys[e.key] = 0; });
      const step = dt => {
        px = clamp(px + ((keys.ArrowRight ? 1 : 0) - (keys.ArrowLeft ? 1 : 0)) * W * 1.3 * dt, pw / 2, W - pw / 2);
        if (stuck) { ball.x = px; ball.y = py - BR - 1; return; }
        const n = Math.ceil(speed() * dt / (BR * .7));
        for (let s = 0; s < n; s++) { ball.x += ball.vx * dt / n; ball.y += ball.vy * dt / n;
          if (ball.x < BR) { ball.x = BR; ball.vx = Math.abs(ball.vx); } if (ball.x > W - BR) { ball.x = W - BR; ball.vx = -Math.abs(ball.vx); } if (ball.y < BR) { ball.y = BR; ball.vy = Math.abs(ball.vy); }
          if (ball.vy > 0 && ball.y + BR >= py && ball.y + BR <= py + PH + 8 && Math.abs(ball.x - px) <= pw / 2 + BR) {
            const rel = clamp((ball.x - px) / (pw / 2), -1, 1), a = -Math.PI / 2 + rel * 1.05, sp = speed(); ball.vx = Math.cos(a) * sp; ball.vy = Math.sin(a) * sp; ball.y = py - BR; beep(330, .03, 'triangle', .03); }
          for (let j = 0; j < bricks.length; j++) { const b = bricks[j], nx = clamp(ball.x, b.x, b.x + b.w), ny = clamp(ball.y, b.y, b.y + b.h);
            if ((ball.x - nx) ** 2 + (ball.y - ny) ** 2 > BR * BR) continue;
            const ox = Math.min(ball.x + BR - b.x, b.x + b.w - ball.x + BR), oy = Math.min(ball.y + BR - b.y, b.y + b.h - ball.y + BR);
            if (ox < oy) ball.vx = ball.x < b.x + b.w / 2 ? -Math.abs(ball.vx) : Math.abs(ball.vx); else ball.vy = ball.y < b.y + b.h / 2 ? -Math.abs(ball.vy) : Math.abs(ball.vy);
            if (--b.hp <= 0) { bricks.splice(j, 1); score += 10 * level; beep(520 + (b.hue % 5) * 60, .04, 'square', .03); } else beep(240, .04, 'square', .03);
            k.high(score); break; }
          if (ball.y > H + BR) { lives--; beep(140, .3, 'sawtooth', .05);
            if (!lives) { over = true; k.high(score); k.later(() => k.end(false, `${u('score')} : ${score}`), 500); } else reset(); return; }
          if (!bricks.length) { level++; score += 100; k.high(score); k.toast(`${L('level')} ${level}`); build(); reset(); return; } } };
      const draw = () => {
        const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1e1834'); g.addColorStop(1, '#2e1e4a'); x.fillStyle = g; x.fillRect(0, 0, W, H); Fonds.pose(x, 'violet', 0, 0, W, H);
        bricks.forEach(b => { if (P3.dalle(x, 'tuile', b.x, b.y, b.w, b.h, { col: `hsl(${b.hue} ${b.hp > 1 ? '45%' : '88%'} ${b.hp > 1 ? '42%' : '64%'})` })) return; x.fillStyle = `hsl(${b.hue} ${b.hp > 1 ? '55%' : '80%'} ${b.hp > 1 ? '38%' : '60%'})`; rrect(x, b.x, b.y, b.w, b.h, 3); x.fill(); x.fillStyle = '#ffffff40'; x.fillRect(b.x + 2, b.y + 2, b.w - 4, 2); });
        const pg = x.createLinearGradient(0, py, 0, py + PH); pg.addColorStop(0, '#9ae0ff'); pg.addColorStop(1, '#3a8ae8'); x.fillStyle = pg; if (!P3.dalle(x, 'tuile', px - pw / 2, py - 2, pw, PH + 4, { col: '#4fb4ff', bord: .3 })) { rrect(x, px - pw / 2, py, pw, PH, 5); x.fill(); }
        ball3d(x, ball.x, ball.y, BR, '#ffe8a0');
        x.fillStyle = '#fff'; x.font = '700 14px Be Vietnam Pro, Segoe UI, system-ui, sans-serif'; x.textAlign = 'left'; x.textBaseline = 'top'; x.fillText('❤'.repeat(lives), 8, 8); x.textAlign = 'right'; x.fillText(`${L('level')} ${level}`, W - 8, 8);
        if (stuck && !over) { x.textAlign = 'center'; x.fillStyle = '#ffffffcc'; x.font = '700 15px Be Vietnam Pro, Segoe UI, system-ui, sans-serif'; x.fillText(L('tapLaunch'), W / 2, H * .62); } };
      k.frame(t => { const dt = Math.min(.033, last ? (t - last) / 1000 : 0); last = t; if (!over && !k.busy()) step(dt); draw(); k.stat(`${u('score')} <b>${score}</b>`); });
      build(); reset(); draw();
    } });

  // ================= Bulles =================
  add({ id: 'bubble', c: ['#6ac8ff', '#e85aa8'], name: T('Bulles', 'Bubble Pop', 'Bắn bóng'), levels: true, best: 'high',
    help: T('Vise avec le doigt ou la souris, puis lâche pour tirer (ou flèches et espace). Trois bulles de la même couleur qui se touchent éclatent, et celles qui ne tiennent plus au plafond tombent. Tous les 6 tirs sans éclat, le plafond descend : la partie s’arrête s’il atteint ta ligne. Les rebonds sur les murs aident à viser.',
      'Aim with your finger or the mouse, then let go to shoot (or arrows and space). Three bubbles of the same colour that touch pop, and those no longer hanging from the ceiling fall. Every 6 shots without a pop, the ceiling comes down: the game ends if it reaches your line. Bounces off the walls help you aim.',
      'Ngắm bằng ngón tay hoặc chuột, rồi thả ra để bắn (hoặc phím mũi tên và phím cách). Ba quả bóng cùng màu chạm nhau sẽ nổ, những quả không còn dính trần sẽ rơi. Cứ 6 lần bắn không nổ, trần sẽ hạ xuống: ván kết thúc nếu chạm vạch của bạn. Có thể bắn dội tường để ngắm.'),
    icon: '<rect x="6" y="6" width="88" height="88" rx="12" fill="#1a2a4a"/>' + [[20, 18, '#e8403a'], [36, 18, '#3a8ae8'], [52, 18, '#f6c82a'], [68, 18, '#3ab85a'], [28, 32, '#3a8ae8'], [44, 32, '#e8403a'], [60, 32, '#3a8ae8'], [76, 18, '#e8403a']].map(([cx, cy, c]) => `<circle cx="${cx}" cy="${cy}" r="7.5" fill="${c}"/>`).join('') + '<path d="M50 82L60 50" stroke="#fff" stroke-width="2" stroke-dasharray="3 4"/><circle cx="50" cy="82" r="8" fill="#f6c82a"/>',
    init(k) {
      const { cv, x, W, H, pt } = canvas(k, 1.45, 440); const CO = 9, R = W / (CO * 2), RH = R * Math.sqrt(3);
      const PAL = ['#e8403a', '#3a8ae8', '#f6c82a', '#3ab85a', '#a85ae8', '#ff8a2a'], NCOL = [4, 5, 6][k.level()];
      let top = 0; const g = new Map(), key = (r, c) => r * 16 + c, ncols = r => r % 2 ? CO - 1 : CO;
      const pos = (r, c) => [R + c * 2 * R + (r % 2 ? R : 0), top + R + r * RH];
      const fill = rows => { for (let r = 0; r < rows; r++) for (let c = 0; c < ncols(r); c++) g.set(key(r, c), rnd(NCOL)); };
      fill(6);
      const shY = H - R * 2.4, sx = W / 2, lineY = shY - R * 1.6;
      const nextCol = () => { const cl = [...new Set(g.values())]; return cl.length ? cl[rnd(cl.length)] : rnd(NCOL); };
      let cur = nextCol(), nxt = nextCol(), shot = null, aim = -Math.PI / 2, score = 0, misses = 0, over = false, parts = [], aiming = false, last = 0, keys = {};
      const nbrs = (r, c) => (r % 2 ? [[0, -1], [0, 1], [-1, 0], [-1, 1], [1, 0], [1, 1]] : [[0, -1], [0, 1], [-1, -1], [-1, 0], [1, -1], [1, 0]]).map(([dr, dc]) => [r + dr, c + dc]).filter(([rr, cc]) => rr >= 0 && cc >= 0 && cc < ncols(rr));
      const setAim = e => { const [ax, ay] = pt(e); let a = Math.atan2(ay - shY, ax - sx); if (a >= 0) a = ax < sx ? -Math.PI : 0; aim = clamp(a, -Math.PI + .13, -.13); };
      const fire = () => { if (shot || over || k.busy()) return; const s = W * 2.1; shot = { x: sx, y: shY, vx: Math.cos(aim) * s, vy: Math.sin(aim) * s, c: cur }; cur = nxt; nxt = nextCol(); beep(520, .04, 'triangle', .03); };
      k.on(cv, 'pointerdown', e => { if (over) return; e.preventDefault(); aiming = true; setAim(e); });
      k.on(window, 'pointermove', e => { if (aiming || e.pointerType === 'mouse') setAim(e); });
      k.on(window, 'pointerup', e => { if (!aiming) return; aiming = false; setAim(e); fire(); });
      k.on(window, 'pointercancel', () => { aiming = false; });
      k.key(e => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { keys[e.key] = 1; e.preventDefault(); } if (e.key === ' ' || e.key === 'ArrowUp') { e.preventDefault(); fire(); } });
      k.keyup(e => { keys[e.key] = 0; });
      const lose = () => { over = true; k.high(score); k.later(() => k.end(false, `${u('score')} : ${score}`), 600); };
      const snap = () => { const b = shot; shot = null; let best = null, bd = 1e9; const r0 = Math.round((b.y - top - R) / RH);
        for (let r = Math.max(0, r0 - 1); r <= Math.max(0, r0 + 1); r++) for (let c = 0; c < ncols(r); c++) { if (g.has(key(r, c))) continue; const [X0, Y0] = pos(r, c), d = (X0 - b.x) ** 2 + (Y0 - b.y) ** 2; if (d < bd) { bd = d; best = [r, c]; } }
        if (!best) return; const [r, c] = best; g.set(key(r, c), b.c);
        const grp = [[r, c]], seen = new Set([key(r, c)]);
        for (let i = 0; i < grp.length; i++) for (const [rr, cc] of nbrs(...grp[i])) { const kk = key(rr, cc); if (!seen.has(kk) && g.get(kk) === b.c) { seen.add(kk); grp.push([rr, cc]); } }
        if (grp.length >= 3) {
          grp.forEach(([rr, cc]) => { parts.push({ p: pos(rr, cc), c: g.get(key(rr, cc)), t: 0 }); g.delete(key(rr, cc)); }); score += grp.length * 10;
          const conn = new Set(), q = []; for (let c2 = 0; c2 < CO; c2++) if (g.has(key(0, c2))) { conn.add(key(0, c2)); q.push([0, c2]); }
          while (q.length) { const [rr, cc] = q.pop(); for (const [r2, c2] of nbrs(rr, cc)) { const kk = key(r2, c2); if (g.has(kk) && !conn.has(kk)) { conn.add(kk); q.push([r2, c2]); } } }
          let dropped = 0; [...g.keys()].forEach(kk => { if (!conn.has(kk)) { parts.push({ p: pos(Math.floor(kk / 16), kk % 16), c: g.get(kk), t: 0, fall: 1 }); g.delete(kk); dropped++; } });
          score += dropped * 20; beep(dropped ? 900 : 760, .08, 'triangle', .05); k.high(score);
          if (!g.size) { score += 200; k.high(score); top = 0; misses = 0; fill(6); k.toast('+200'); }
        } else { misses++; beep(300, .04, 'triangle', .03); if (misses % 6 === 0) { top += RH; k.toast(L('wallDown')); } }
        if (![...new Set(g.values())].includes(cur)) cur = nextCol(); if (![...new Set(g.values())].includes(nxt)) nxt = nextCol();
        for (const kk of g.keys()) if (pos(Math.floor(kk / 16), 0)[1] + R > lineY) { lose(); break; } };
      const step = dt => {
        aim = clamp(aim + ((keys.ArrowRight ? 1 : 0) - (keys.ArrowLeft ? 1 : 0)) * 1.6 * dt, -Math.PI + .13, -.13);
        parts.forEach(p => { p.t += dt; }); parts = parts.filter(p => p.t < .6);
        if (!shot) return; const n = Math.ceil(Math.hypot(shot.vx, shot.vy) * dt / (R * .45));
        for (let i = 0; i < n && shot; i++) { shot.x += shot.vx * dt / n; shot.y += shot.vy * dt / n;
          if (shot.x < R) { shot.x = R; shot.vx = Math.abs(shot.vx); } if (shot.x > W - R) { shot.x = W - R; shot.vx = -Math.abs(shot.vx); }
          if (shot.y < top + R) { snap(); break; }
          for (const kk of g.keys()) { const [X0, Y0] = pos(Math.floor(kk / 16), kk % 16); if ((X0 - shot.x) ** 2 + (Y0 - shot.y) ** 2 < (R * 1.7) ** 2) { snap(); break; } } } };
      const draw = () => {
        const bg = x.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#1a2a4a'); bg.addColorStop(1, '#2a1a3a'); x.fillStyle = bg; x.fillRect(0, 0, W, H); Fonds.pose(x, 'bleu', 0, 0, W, H);
        if (top > 0) { x.fillStyle = '#0e1426'; x.fillRect(0, 0, W, top); x.fillStyle = '#3a4a6a'; x.fillRect(0, top - 3, W, 3); }
        x.strokeStyle = '#ff6a6a55'; x.setLineDash([6, 6]); x.beginPath(); x.moveTo(0, lineY); x.lineTo(W, lineY); x.stroke(); x.setLineDash([]);
        g.forEach((c, kk) => { const [X0, Y0] = pos(Math.floor(kk / 16), kk % 16); ball3d(x, X0, Y0, R * .94, PAL[c]); });
        parts.forEach(p => { const a = 1 - p.t / .6; x.globalAlpha = a; ball3d(x, p.p[0], p.p[1] + (p.fall ? p.t * p.t * H * 1.6 : 0), R * (p.fall ? .9 : .9 + p.t), PAL[p.c]); x.globalAlpha = 1; });
        if (!shot && !over) { let gx = sx, gy = shY, vx = Math.cos(aim), vy = Math.sin(aim); x.fillStyle = '#ffffffaa';
          for (let d = 0; d < H * .75; d += 4) { gx += vx * 4; gy += vy * 4; if (gx < R || gx > W - R) vx = -vx; if (gy < top + R) break; if (d % 16 === 0) { x.beginPath(); x.arc(gx, gy, 2, 0, 7); x.fill(); } } }
        x.fillStyle = '#ffffff22'; x.beginPath(); x.arc(sx, shY, R * 1.5, 0, 7); x.fill();
        if (shot) ball3d(x, shot.x, shot.y, R * .94, PAL[shot.c]); else ball3d(x, sx, shY, R * .94, PAL[cur]);
        ball3d(x, R * 2, H - R * 1.4, R * .7, PAL[nxt]);
        x.fillStyle = '#fff'; x.font = '700 13px Be Vietnam Pro, Segoe UI, system-ui, sans-serif'; x.textAlign = 'right'; x.textBaseline = 'middle'; x.fillText(`🎯 ${6 - misses % 6}`, W - 10, H - R * 1.4); };
      k.frame(t => { const dt = Math.min(.033, last ? (t - last) / 1000 : 0); last = t; if (!over && !k.busy()) step(dt); draw(); k.stat(`${u('score')} <b>${score}</b>`); });
      draw();
    } });

  // ================= Envol =================
  add({ id: 'flap', c: ['#8ad8ff', '#2a8a5a'], name: T('Envol', 'Flutter', 'Vỗ cánh'), best: 'high',
    help: T('Touche l’écran (ou appuie sur espace) pour faire battre des ailes à l’oiseau et passe entre les bambous sans les toucher. Chaque passage rapporte un point.',
      'Tap the screen (or press space) to make the bird flap and fly between the bamboo stalks without touching them. Each gap you pass earns a point.',
      'Chạm màn hình (hoặc nhấn phím cách) để chim vỗ cánh, bay qua giữa các cây tre mà không chạm vào. Qua mỗi khe được một điểm.'),
    icon: '<rect x="6" y="6" width="88" height="88" rx="12" fill="#bfe8ff"/><rect x="64" y="6" width="16" height="30" fill="#5ab85a"/><rect x="64" y="62" width="16" height="32" fill="#5ab85a"/><path d="M64 24h16M64 74h16" stroke="#2a7a3a" stroke-width="3"/><circle cx="36" cy="50" r="12" fill="#3a8ae8"/><path d="M30 50q-6-10 6-6" fill="#9ad0ff"/><circle cx="41" cy="46" r="3" fill="#fff"/><circle cx="42" cy="46" r="1.5" fill="#111"/><path d="M47 51l7 2-7 3z" fill="#ff9a2a"/>',
    init(k) {
      const { cv, x, W, H } = canvas(k, 1.4, 420);
      let sol = 0; const G = H * 2.3, J = -H * .64, gap = H * .29, pw = W * .17, sp = W * .44, ground = H - 34, bx = W * .3, br = Math.max(11, W * .036);
      let y = H * .45, vy = 0, pipes = [], t = 0, score = 0, state = 'ready', last = 0;
      const flap = () => { if (k.busy() || state === 'dead') return; if (state === 'ready') state = 'run'; vy = J; beep(640, .04, 'triangle', .03); };
      k.on(cv, 'pointerdown', e => { e.preventDefault(); flap(); });
      k.key(e => { if (e.key === ' ' || e.key === 'ArrowUp') { e.preventDefault(); if (!e.repeat) flap(); } });
      const die = () => { state = 'dead'; beep(150, .3, 'sawtooth', .05); k.high(score); k.later(() => k.end(false, `${u('score')} : ${score}`), 700); };
      const step = dt => { t += dt;
        if (state === 'ready') { y = H * .45 + Math.sin(t * 4) * 6; return; }
        vy += G * dt; y += vy * dt;
        if (state === 'dead') { y = Math.min(y, ground - br); return; }
        if (!pipes.length || pipes[pipes.length - 1].x < W - W * .6) pipes.push({ x: W + 4, gy: H * .12 + Math.random() * (ground - H * .12 - gap - H * .08), passed: false });
        sol += sp * dt; pipes.forEach(p => { p.x -= sp * dt; if (!p.passed && p.x + pw < bx - br) { p.passed = true; score++; beep(880, .05, 'triangle', .04); k.high(score); } });
        pipes = pipes.filter(p => p.x > -pw - 4);
        if (y + br > ground || y - br < 0) return die();
        for (const p of pipes) if (bx + br * .85 > p.x && bx - br * .85 < p.x + pw && (y - br * .85 < p.gy || y + br * .85 > p.gy + gap)) return die(); };
      const stalk = (x0, y0, h) => { if (h <= 0) return; if (P3.teinte && P3.teinte('tuile', '#58c94a')) { const n = Math.max(1, Math.round(h / (pw * .9))), e = h / n; for (let i = 0; i < n; i++) P3.dalle(x, 'tuile', x0, y0 + i * e, pw, e, { col: i % 2 ? '#4fbf45' : '#68d656', b: pw * .24 }); return; } const g = x.createLinearGradient(x0, 0, x0 + pw, 0); g.addColorStop(0, '#3a9a4a'); g.addColorStop(.5, '#7ad86a'); g.addColorStop(1, '#2a7a3a'); x.fillStyle = g; x.fillRect(x0, y0, pw, h);
        x.fillStyle = '#2a6a2a'; for (let yy = y0 + 22; yy < y0 + h - 4; yy += 44) x.fillRect(x0 - 2, yy, pw + 4, 4); };
      const draw = () => {
        if (!Fonds.pose(x, 'prairie-haute', 0, 0, W, H) || !Fonds.bande(x, 'b-collines', ground - W * .3, W * .3, t * W * .06, W)) { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#8ad0ff'); g.addColorStop(1, '#d8f2ff'); x.fillStyle = g; x.fillRect(0, 0, W, H);
        x.fillStyle = '#b8e0c8'; x.beginPath(); x.moveTo(0, ground); for (let i = 0; i <= 6; i++) x.lineTo(i * W / 6, ground - 30 - (i % 2) * 26); x.lineTo(W, ground); x.fill(); }
        pipes.forEach(p => { stalk(p.x, 0, p.gy); stalk(p.x, p.gy + gap, ground - p.gy - gap); x.fillStyle = '#2a6a2a'; [p.gy - 14, p.gy + gap].forEach(yy => { if (!P3.dalle(x, 'tuile', p.x - 6, yy, pw + 12, 14, { col: '#36a03c', b: 6 })) x.fillRect(p.x - 4, yy, pw + 8, 8); }); });
        [[.18, .1, .3], [.62, .22, .24], [.95, .07, .26]].forEach(([a, b, c], i) => { const z = W * 1.5; P3.pose(x, 'nuage', ((a * z - t * (9 + i * 4)) % z + z) % z - W * .2, H * b, W * c, { alpha: .9 }); });
        if (!Fonds.bande(x, 'b-sol', ground - (H - ground) * .2, (H - ground) * 1.6, sol, W)) { x.fillStyle = '#c8a060'; x.fillRect(0, ground, W, H - ground); x.fillStyle = '#7ac85a'; x.fillRect(0, ground, W, 6); }
        x.save(); x.translate(bx, y); x.rotate(clamp(vy / H * 1.2, -.5, 1.1));
        if (score !== draw.s) { draw.s = score; draw.j = score ? t + .45 : 0; } const aile = [0, 1, 2, 1][Math.floor(t * (vy < 0 ? 22 : 11)) % 4];
        if (!(window.Ames && Ames.bete(x, 'oiseau', state === 'dead' ? 5 : vy > H * .75 ? 4 : t < draw.j ? 3 : aile, 0, 0, br * 1.4))) {
        x.fillStyle = '#3a8ae8'; x.beginPath(); x.arc(0, 0, br, 0, 7); x.fill(); x.fillStyle = '#9ad0ff'; x.beginPath(); x.ellipse(-br * .3, br * .15, br * .55, br * (Math.sin(t * 22) > 0 ? .3 : .5), 0, 0, 7); x.fill();
        x.fillStyle = '#fff'; x.beginPath(); x.arc(br * .4, -br * .3, br * .28, 0, 7); x.fill(); x.fillStyle = '#111'; x.beginPath(); x.arc(br * .48, -br * .3, br * .13, 0, 7); x.fill();
        x.fillStyle = '#ff9a2a'; x.beginPath(); x.moveTo(br * .8, 0); x.lineTo(br * 1.4, br * .15); x.lineTo(br * .8, br * .35); x.fill(); } x.restore();
        x.fillStyle = '#fff'; x.strokeStyle = '#0005'; x.lineWidth = 4; x.font = `800 ${Math.round(H * .08)}px Be Vietnam Pro, Segoe UI, system-ui, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'top'; x.strokeText(score, W / 2, 14); x.fillText(score, W / 2, 14);
        if (state === 'ready') { x.font = '700 16px Be Vietnam Pro, Segoe UI, system-ui, sans-serif'; x.fillStyle = '#1a3a5a'; x.fillText(L('tap'), W / 2, H * .62); } };
      k.frame(tm => { const dt = Math.min(.033, last ? (tm - last) / 1000 : 0); last = tm; if (!k.busy()) step(dt); draw(); k.stat(`${u('score')} <b>${score}</b>`); });
      draw();
    } });

  // ================= Tennis de table =================
  add({ id: 'paddle', c: ['#5ad0a0', '#1a5a8a'], name: T('Tennis de table', 'Table Tennis', 'Bóng bàn'), levels: true, duo: true, net: true, nets: ['🟡', '🟠'],
    help: T('Ta raquette est en bas : déplace-la avec le doigt, la souris ou les flèches. Renvoie la balle ; frappée avec le bord de la raquette, elle part en biais. Chaque échange accélère la balle. Le premier à 7 points gagne.',
      'Your paddle is at the bottom: move it with your finger, the mouse or the arrow keys. Return the ball; hit with the edge of the paddle, it flies off at an angle. Each rally speeds the ball up. First to 7 points wins.',
      'Vợt của bạn ở phía dưới: di chuyển bằng ngón tay, chuột hoặc phím mũi tên. Đỡ bóng về; đánh bằng mép vợt bóng sẽ bay xiên. Mỗi pha đỡ bóng lại nhanh hơn. Ai được 7 điểm trước sẽ thắng.'),
    icon: '<rect x="6" y="6" width="88" height="88" rx="12" fill="#1a6a8a"/><path d="M6 50h88" stroke="#fff" stroke-width="2" stroke-dasharray="5 4"/><rect x="36" y="14" width="28" height="7" rx="3" fill="#ff8a6a"/><rect x="28" y="80" width="28" height="7" rx="3" fill="#ffe46a"/><circle cx="58" cy="44" r="5" fill="#fff"/>',
    init(k) {
      const lv = k.level(), rec = tally('paddle'); const { cv, x, W, H, pt } = canvas(k, 1.45, 420);
      const pw = W * .24, ph = 11, br = Math.max(6, W * .02), yMe = H - 30, yAi = 19, AIS = W * [.5, .8, 1.15][lv], ERR = pw * [.55, .32, .14][lv];
      let me = W / 2, ai = W / 2, ball = null, sc = [0, 0], serveTo = 1, pause = 1, over = false, keys = {}, drag = false, err = 0, last = 0;
      const serve = () => { const s = H * .62, a = (serveTo === 1 ? Math.PI / 2 : -Math.PI / 2) + (Math.random() - .5) * .9; ball = { x: W / 2, y: H / 2, vx: Math.cos(a) * s, vy: Math.sin(a) * s, s }; pause = .9; err = (Math.random() * 2 - 1) * ERR; };
      const setMe = e => { me = clamp(pt(e)[0], pw / 2, W - pw / 2); };
      // À deux : chaque doigt pilote la raquette de la moitié de table où il s'est posé.
      const duo = k.duo(), ptrs = new Map(), setP = (e, top) => { const v = clamp(pt(e)[0], pw / 2, W - pw / 2); if (top) ai = v; else me = v; };
      // En ligne : l'hôte a la raquette du bas, l'invité celle du haut, et l'invité voit la table retournée (sa raquette en bas)
      const net = k.net(), G = !!net && net.me === 2, setN = e => { const px = pt(e)[0], v = clamp(G ? W - px : px, pw / 2, W - pw / 2); if (G) ai = v; else me = v; };
      let endMsg = '';
      k.on(cv, 'pointerdown', e => { e.preventDefault(); if (net) { drag = true; setN(e); return; } if (duo) { const top = pt(e)[1] < H / 2; ptrs.set(e.pointerId, top); setP(e, top); return; } drag = true; setMe(e); });
      k.on(window, 'pointermove', e => { if (net) { if (drag || e.pointerType === 'mouse') setN(e); return; } if (duo) { if (ptrs.has(e.pointerId)) setP(e, ptrs.get(e.pointerId)); return; } if (drag || e.pointerType === 'mouse') setMe(e); });
      k.on(window, 'pointerup', e => { drag = false; ptrs.delete(e.pointerId); }); k.on(window, 'pointercancel', e => { ptrs.delete(e.pointerId); });
      k.key(e => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight' || (duo && (e.key === 'a' || e.key === 'd'))) { keys[e.key] = 1; e.preventDefault(); } }); k.keyup(e => { keys[e.key] = 0; });
      const point = who => { sc[who]++; beep(who ? 180 : 760, .2, who ? 'sawtooth' : 'triangle', .05); serveTo = who ? 1 : 0;
        if (sc[who] >= 7 && duo) { over = true; endMsg = `${u('winsP', { x: who ? '🟠 ' + u('p2') : '🟡 ' + u('p1') })} (${sc[0]}–${sc[1]})`; k.later(() => k.end(true, endMsg), 500); } else if (sc[who] >= 7) { over = true; const res = who === 0; record('paddle', rec, res); k.later(() => k.end(res, `🙂 ${sc[0]} – ${sc[1]} 🤖`), 500); } else serve(); };
      const step = dt => {
        me = clamp(me + ((keys.ArrowRight ? 1 : 0) - (keys.ArrowLeft ? 1 : 0)) * W * 1.4 * dt, pw / 2, W - pw / 2);
        if (duo && !net) ai = clamp(ai + ((keys.d ? 1 : 0) - (keys.a ? 1 : 0)) * W * 1.4 * dt, pw / 2, W - pw / 2);
        else if (net) { /* raquette du haut : commandée par l'invité */ }
        else { const target = ball && ball.vy < 0 ? ball.x + err : W / 2; ai += clamp(target - ai, -AIS * dt, AIS * dt); ai = clamp(ai, pw / 2, W - pw / 2); }
        if (pause > 0) { pause -= dt; return; }
        const n = Math.ceil(ball.s * dt / (br * .7));
        for (let i = 0; i < n; i++) { ball.x += ball.vx * dt / n; ball.y += ball.vy * dt / n;
          if (ball.x < br) { ball.x = br; ball.vx = Math.abs(ball.vx); } if (ball.x > W - br) { ball.x = W - br; ball.vx = -Math.abs(ball.vx); }
          if (ball.vy > 0 && ball.y + br >= yMe && ball.y + br <= yMe + ph + 10 && Math.abs(ball.x - me) <= pw / 2 + br) {
            const rel = clamp((ball.x - me) / (pw / 2), -1, 1), a = -Math.PI / 2 + rel * .95; ball.s = Math.min(H * 1.5, ball.s * 1.06); ball.vx = Math.cos(a) * ball.s; ball.vy = Math.sin(a) * ball.s; ball.y = yMe - br; beep(520, .03, 'triangle', .04); err = (Math.random() * 2 - 1) * ERR; }
          if (ball.vy < 0 && ball.y - br <= yAi + ph && ball.y - br >= yAi - 10 && Math.abs(ball.x - ai) <= pw / 2 + br) {
            const rel = clamp((ball.x - ai) / (pw / 2), -1, 1), a = Math.PI / 2 - rel * .95; ball.s = Math.min(H * 1.5, ball.s * 1.06); ball.vx = Math.cos(a) * ball.s; ball.vy = Math.sin(a) * ball.s; ball.y = yAi + ph + br; beep(440, .03, 'triangle', .04); }
          if (ball.y > H + br) return point(1); if (ball.y < -br) return point(0); } };
      const draw = () => {
        if (!Fonds.pose(x, 'pingpong', 0, 0, W, H)) { { const g = x.createRadialGradient(W / 2, H / 2, H * .05, W / 2, H / 2, H * .7); g.addColorStop(0, '#2a94b8'); g.addColorStop(1, '#125a78'); x.fillStyle = g; } x.fillRect(0, 0, W, H); x.strokeStyle = '#ffffffcc'; x.lineWidth = 3; x.strokeRect(6, 6, W - 12, H - 12);
        x.lineWidth = 1.5; x.beginPath(); x.moveTo(W / 2, 6); x.lineTo(W / 2, H - 6); x.stroke(); x.fillStyle = '#ffffffaa'; x.fillRect(0, H / 2 - 2, W, 4); }
        x.font = `800 ${Math.round(H * .09)}px Be Vietnam Pro, Segoe UI, system-ui, sans-serif`; x.textAlign = 'right'; x.textBaseline = 'middle'; x.fillStyle = '#ffffff40'; x.fillText(G ? sc[0] : sc[1], W - 18, H * .32); x.fillText(G ? sc[1] : sc[0], W - 18, H * .68);
        x.save(); if (G) { x.translate(W, H); x.rotate(Math.PI); }
        x.fillStyle = '#ff8a6a'; if (!P3.dalle(x, 'tuile', ai - pw / 2, yAi - 2, pw, ph + 4, { col: '#ff6a50', bord: .3 })) { rrect(x, ai - pw / 2, yAi, pw, ph, 5); x.fill(); } x.fillStyle = '#ffe46a'; if (!P3.dalle(x, 'tuile', me - pw / 2, yMe - 2, pw, ph + 4, { col: '#ffd84a', bord: .3 })) { rrect(x, me - pw / 2, yMe, pw, ph, 5); x.fill(); }
        if (ball) { x.fillStyle = '#0003'; x.beginPath(); x.ellipse(ball.x + 4, ball.y + 5, br, br * .7, 0, 0, 7); x.fill(); ball3d(x, ball.x, ball.y, br, '#fffaf0'); } x.restore(); };
      const q = v => Math.round(v * 1e4) / 1e4;
      k.live({ hz: 15, snap: () => ({ m: q(me / W), b: ball && [q(ball.x / W), q(ball.y / H), q(ball.vx / W), q(ball.vy / H)], sc, p: pause, o: over ? endMsg : '' }),
        input: () => ({ a: q(ai / W) }), apply: i => { ai = clamp(i.a * W, pw / 2, W - pw / 2); },
        load: v => { me = v.m * W; ball = v.b ? { x: v.b[0] * W, y: v.b[1] * H, vx: v.b[2] * W, vy: v.b[3] * H, s: 0 } : null; sc = v.sc; pause = v.p; if (v.o && !over) { over = true; k.end(true, v.o); } } });
      // Invité : raquette au clavier (sens inversé, la table est retournée) et balle prolongée entre deux images reçues
      const gstep = dt => { ai = clamp(ai + ((keys.ArrowLeft ? 1 : 0) - (keys.ArrowRight ? 1 : 0)) * W * 1.4 * dt, pw / 2, W - pw / 2); if (ball && pause <= 0) { ball.x = clamp(ball.x + ball.vx * dt, br, W - br); ball.y += ball.vy * dt; } };
      k.frame(t => { const dt = Math.min(.033, last ? (t - last) / 1000 : 0); last = t; if (G) { if (!over) gstep(dt); } else if (!over && !k.busy()) step(dt); draw(); k.stat(duo ? `🟡 <b>${sc[0]}</b> – <b>${sc[1]}</b> 🟠` : `🙂 <b>${sc[0]}</b> – <b>${sc[1]}</b> 🤖`); });
      if (!duo) showTally(k, rec); k.toast(L(duo && !net ? 'duoPaddle' : 'first7')); serve(); draw();
    } });

  // ================= Tape-taupe =================
  const MOLE = (helmet, dazed) => `<svg viewBox="0 0 100 100"><ellipse cx="50" cy="72" rx="34" ry="34" fill="#8a5a3a"/><ellipse cx="50" cy="78" rx="20" ry="18" fill="#c8946a"/>${dazed ? '<path d="M30 50l10 8M40 50l-10 8M60 50l10 8M70 50l-10 8" stroke="#2a1a10" stroke-width="4" stroke-linecap="round"/>' : '<circle cx="36" cy="54" r="5" fill="#1a1008"/><circle cx="64" cy="54" r="5" fill="#1a1008"/><circle cx="38" cy="52" r="1.6" fill="#fff"/><circle cx="66" cy="52" r="1.6" fill="#fff"/>'}<ellipse cx="50" cy="66" rx="8" ry="6" fill="#ff8aa0"/><rect x="45" y="72" width="10" height="8" rx="2" fill="#fff"/>${helmet ? '<path d="M18 52a32 30 0 0 1 64 0z" fill="#f6c82a" stroke="#a07a1a" stroke-width="3"/><rect x="44" y="26" width="12" height="8" rx="3" fill="#fff4a0"/>' : ''}</svg>`;
  const BOMB = '<svg viewBox="0 0 100 100"><circle cx="50" cy="64" r="28" fill="#2a2a34"/><circle cx="40" cy="54" r="7" fill="#ffffff30"/><rect x="44" y="30" width="12" height="10" rx="2" fill="#5a5a6a"/><path d="M50 30q6-14 18-12" stroke="#a08060" stroke-width="3" fill="none"/><circle cx="70" cy="18" r="6" fill="#ff8a2a"/><circle cx="70" cy="18" r="3" fill="#ffe46a"/></svg>';
  add({ id: 'mole', c: ['#a8d870', '#6a4a2a'], name: T('Tape-taupe', 'Mole Bash', 'Đập chuột chũi'), levels: true, best: 'high',
    help: T('Les taupes sortent de leurs trous : tape-les vite avant qu’elles se cachent ! Une taupe casquée demande deux coups et vaut 3 points. Ne touche surtout pas les bombes (−5). La partie dure 30 secondes.',
      'Moles pop out of their holes: bash them quickly before they hide! A mole with a helmet takes two hits and is worth 3 points. Whatever you do, don’t touch the bombs (−5). The game lasts 30 seconds.',
      'Chuột chũi chui lên khỏi hang: đập thật nhanh trước khi chúng trốn! Con đội mũ cần hai lần đập và được 3 điểm. Tuyệt đối đừng chạm vào bom (−5). Mỗi ván kéo dài 30 giây.'),
    icon: '<rect x="6" y="6" width="88" height="88" rx="12" fill="#8ac860"/><ellipse cx="50" cy="78" rx="34" ry="10" fill="#3a2a1a"/><ellipse cx="50" cy="60" rx="22" ry="22" fill="#8a5a3a"/><circle cx="42" cy="54" r="3.5" fill="#111"/><circle cx="58" cy="54" r="3.5" fill="#111"/><ellipse cx="50" cy="63" rx="6" ry="4.5" fill="#ff8aa0"/><rect x="58" y="14" width="30" height="12" rx="4" fill="#c86a3a" transform="rotate(25 70 20)"/>',
    init(k) {
      const lv = k.level(), DUR = 30; let left = DUR, score = 0, running = false;
      const box = k.add('div', 'xmole'); box.innerHTML = [...Array(9)].map((_, i) => `<button data-i="${i}"><span class="mhole"></span><span class="mbody"></span></button>`).join(''); const els = [...box.children];
      const st = Array(9).fill(null); if (window.Ames) Ames.image('taupe');
      const paint = i => { const s = st[i], e = els[i]; e.classList.toggle('mup', !!s); if (s) e.querySelector('.mbody').innerHTML = (window.Ames && Ames.posture('taupe', s.type === 'b' ? 3 : s.hit ? 2 : s.type === 'h' && s.hp > 1 ? 1 : 0, 'position:absolute;left:-31%;width:162%;bottom:0')) || (s.type === 'b' ? BOMB : MOLE(s.type === 'h' && s.hp > 1, s.hit)); };
      const show = i => { const r = Math.random(), type = r < .1 + lv * .05 ? 'b' : r < .32 ? 'h' : 'm'; st[i] = { type, hp: type === 'h' ? 2 : 1, until: Date.now() + [1250, 950, 760][lv] * (type === 'b' ? 1.3 : type === 'h' ? 1.25 : 1) }; paint(i); };
      const hide = i => { st[i] = null; paint(i); };
      const stat = () => k.stat(`${u('score')} <b>${score}</b> · ⏱ <b>${Math.ceil(left)}</b>`);
      k.on(box, 'pointerdown', e => { const t = e.target.closest('[data-i]'); if (!t || !running) return; e.preventDefault(); const i = +t.dataset.i, s = st[i]; if (!s || s.hit) return;
        t.classList.remove('mbonk'); void t.offsetWidth; t.classList.add('mbonk');
        if (s.type === 'b') { score = Math.max(0, score - 5); beep(110, .3, 'sawtooth', .06); box.classList.remove('mboom'); void box.offsetWidth; box.classList.add('mboom'); hide(i); }
        else if (--s.hp > 0) { beep(300, .05, 'square', .04); paint(i); }
        else { score += s.type === 'h' ? 3 : 1; s.hit = true; s.until = Date.now() + 260; beep(s.type === 'h' ? 880 : 660, .06, 'triangle', .05); paint(i); }
        k.high(score); stat(); });
      k.every(() => { if (!running || k.busy()) return; left -= .1; const now = Date.now();
        st.forEach((s, i) => { if (s && now > s.until) hide(i); });
        const active = st.filter(Boolean).length, free = st.map((s, i) => s ? -1 : i).filter(i => i >= 0);
        if (free.length && active < [2, 3, 3][lv] && Math.random() < [.16, .24, .32][lv]) show(free[rnd(free.length)]);
        stat(); if (left <= 0) { running = false; st.forEach((_, i) => hide(i)); k.high(score); k.end(score > 0, `${L('timeUp')} · ${u('score')} : ${score}`); } }, 100);
      stat(); k.toast(L('tap')); k.later(() => { running = true; }, 900);
    } });

  // ================= La tour =================
  add({ id: 'stack', c: ['#ff8ab0', '#5a4ae8'], name: T('La tour', 'Stack Tower', 'Xếp tầng'), best: 'high',
    help: T('Un bloc glisse de gauche à droite : touche l’écran (ou espace) pour le lâcher sur la tour. Ce qui dépasse est coupé, et le bloc suivant est plus étroit. Pose-le pile dessus pour garder la largeur ; trois poses parfaites de suite élargissent le bloc.',
      'A block slides from side to side: tap the screen (or space) to drop it on the tower. Whatever hangs over is cut off, and the next block is narrower. Land it exactly on top to keep the width; three perfect drops in a row make the block wider.',
      'Một khối trượt qua lại: chạm màn hình (hoặc phím cách) để thả khối lên tháp. Phần thừa sẽ bị cắt, khối tiếp theo hẹp hơn. Thả thật khớp để giữ nguyên độ rộng; ba lần khớp liên tiếp khối sẽ rộng ra.'),
    icon: '<rect x="6" y="6" width="88" height="88" rx="12" fill="#2a2450"/>' + [0, 1, 2, 3, 4].map(i => `<rect x="${26 + (i % 2) * 3}" y="${78 - i * 12}" width="${48 - i * 3}" height="11" rx="2" fill="hsl(${300 + i * 25} 75% 65%)"/>`).join('') + '<rect x="46" y="12" width="40" height="11" rx="2" fill="hsl(80 75% 65%)"/>',
    init(k) {
      const { cv, x, W, H } = canvas(k, 1.4, 420); const bh = Math.max(18, H * .052), base = H - 40;
      let blocks = [{ x: W * .2, w: W * .6 }], cur, dir = 1, cam = 0, score = 0, over = false, combo = 0, falling = [], flash = 0, last = 0;
      const newBlock = () => { const prev = blocks[blocks.length - 1]; cur = { x: dir > 0 ? -prev.w * .5 : W - prev.w * .5, w: prev.w }; };
      const speed = () => W * (.5 + Math.min(1, score * .03));
      const yOf = n => base - n * bh + cam;
      const drop = () => { if (over || k.busy()) return; const prev = blocks[blocks.length - 1], l = Math.max(prev.x, cur.x), r = Math.min(prev.x + prev.w, cur.x + cur.w), ov = r - l, n = blocks.length;
        if (ov <= 0) { over = true; falling.push({ x: cur.x, w: cur.w, n, y: 0, vy: 0 }); beep(140, .3, 'sawtooth', .05); k.high(score); k.later(() => k.end(false, `${u('score')} : ${score}`), 900); return; }
        if (Math.abs(cur.x - prev.x) < Math.max(3, W * .012)) { combo++; let w = prev.w, x0 = prev.x; if (combo >= 3) { const grow = Math.min(W * .6 - w, W * .03); w += grow; x0 = clamp(x0 - grow / 2, 0, W - w); }
          blocks.push({ x: x0, w }); flash = .35; beep(660 + combo * 60, .08, 'triangle', .05); if (combo >= 2) k.toast(L('perfect') + ' ×' + combo); }
        else { combo = 0; falling.push({ x: cur.x < prev.x ? cur.x : r, w: cur.w - ov, n, y: 0, vy: 0 }); blocks.push({ x: l, w: ov }); beep(420, .05, 'triangle', .04); }
        score++; k.high(score); dir = -dir; newBlock(); };
      k.on(cv, 'pointerdown', e => { e.preventDefault(); drop(); });
      k.key(e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (!e.repeat) drop(); } });
      const step = dt => { if (!over) { cur.x += dir * speed() * dt; if (cur.x > W - cur.w * .5) { cur.x = W - cur.w * .5; dir = -1; } if (cur.x < -cur.w * .5) { cur.x = -cur.w * .5; dir = 1; } }
        const target = Math.max(0, blocks.length * bh - H * .55); cam += (target - cam) * Math.min(1, dt * 6);
        falling.forEach(f => { f.vy += H * 2.5 * dt; f.y += f.vy * dt; }); falling = falling.filter(f => f.y < H * 1.5); flash = Math.max(0, flash - dt); };
      const col = n => `hsl(${(300 + n * 13) % 360} 72% ${62 - (n % 2) * 6}%)`;
      const draw = () => {
        const g = x.createLinearGradient(0, 0, 0, H), hue = (230 + score * 4) % 360; g.addColorStop(0, `hsl(${hue} 45% 18%)`); g.addColorStop(1, `hsl(${(hue + 40) % 360} 45% 30%)`); x.fillStyle = g; x.fillRect(0, 0, W, H); if (Fonds.pose(x, 'ville', 0, 0, W, H)) { x.globalAlpha = .2; x.fillStyle = g; x.fillRect(0, 0, W, H); x.globalAlpha = 1; }
        x.fillStyle = '#ffffff18'; x.fillRect(0, yOf(0) + bh, W, H);
        blocks.forEach((b, n) => { const yy = yOf(n); if (yy > H || yy < -bh) return; if (P3.dalle(x, 'tuile', b.x, yy, b.w, bh + 1, { col: col(n), b: bh * .3 })) return; x.fillStyle = col(n); x.fillRect(b.x, yy, b.w, bh - 1); x.fillStyle = '#ffffff30'; x.fillRect(b.x, yy, b.w, 3); });
        falling.forEach(f => { x.globalAlpha = .8; x.fillStyle = col(f.n); if (!P3.dalle(x, 'tuile', f.x, yOf(f.n) + f.y, f.w, bh + 1, { col: col(f.n), b: bh * .3 })) x.fillRect(f.x, yOf(f.n) + f.y, f.w, bh - 1); x.globalAlpha = 1; });
        if (!over) { const yy = yOf(blocks.length); if (!P3.dalle(x, 'tuile', cur.x, yy, cur.w, bh + 1, { col: col(blocks.length), b: bh * .3 })) { x.fillStyle = col(blocks.length); x.fillRect(cur.x, yy, cur.w, bh - 1); x.fillStyle = '#ffffff40'; x.fillRect(cur.x, yy, cur.w, 3); } }
        if (flash) { const b = blocks[blocks.length - 1]; x.strokeStyle = `rgba(255,255,255,${flash * 2.5})`; x.lineWidth = 3; x.strokeRect(b.x - 3, yOf(blocks.length - 1) - 3, b.w + 6, bh + 5); }
        x.fillStyle = '#fff'; x.font = `800 ${Math.round(H * .085)}px Be Vietnam Pro, Segoe UI, system-ui, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'top'; x.fillText(score, W / 2, 16);
        if (!score && !over) { x.font = '700 15px Be Vietnam Pro, Segoe UI, system-ui, sans-serif'; x.fillText(L('tap'), W / 2, H * .3); } };
      newBlock(); k.frame(t => { const dt = Math.min(.033, last ? (t - last) / 1000 : 0); last = t; if (!k.busy()) step(dt); draw(); k.stat(`${u('score')} <b>${score}</b>`); });
      draw();
    } });
})();
