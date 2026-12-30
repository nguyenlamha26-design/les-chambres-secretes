// Jeux hors ligne, troisième série : moulin, hockey sur table, traînées lumineuses, inondation, écroulement, course du chaton.
// Code, dessins et règles réécrits de zéro. Plusieurs se jouent aussi à deux sur le même écran.
(() => {
  'use strict';
  // Pièces 3D (pieces.js) ; sans elles, chaque jeu garde son ancien dessin
  const P3 = window.Pieces || { pose: () => false, dalle: () => false, sol: () => false, bois: () => false, poseEmo: () => false, bille: () => false, url: () => '', emo: e => e, charge() {} }, emo = P3.emo;
  const A = window.Arcade; if (!A || !A.kit) return;
  const { add, T, X, u, esc, store, click, beep, rnd, shuffle } = A.kit;
  const S = {
    remove: T('Moulin ! Retire un pion adverse', 'Mill! Remove an opposing piece', 'Đủ ba quân! Nhấc một quân đối phương'),
    floodFail: T('Plus de coups : il restait {n} cases', 'Out of moves: {n} squares were left', 'Hết lượt: còn {n} ô chưa loang'),
    left: T('{n} blocs restants', '{n} blocks left', 'Còn {n} khối'), cleared: T('Tout est dégagé ! +1000', 'All clear! +1000', 'Sạch bóng! +1000'),
    round: T('Manche pour {x}', 'Round to {x}', '{x} thắng ván này'), first3: T('Le premier à 3 manches gagne', 'First to 3 rounds wins', 'Ai thắng 3 ván trước sẽ thắng'),
    first7: T('Le premier à 7 buts gagne', 'First to 7 goals wins', 'Ai ghi 7 bàn trước sẽ thắng'),
    duoHalf: T('Joueur 1 en bas, joueur 2 en haut : chacun joue de son côté', 'Player 1 at the bottom, player 2 at the top: each plays on their side', 'Người 1 ở dưới, người 2 ở trên: mỗi người chơi bên mình'),
    tapJump: T('Touche l’écran pour sauter, deux fois pour un double saut', 'Tap the screen to jump, twice for a double jump', 'Chạm màn hình để nhảy, chạm hai lần để nhảy đôi'),
    draws: T('Nuls', 'Draws', 'Hòa')
  };
  const L = (key, p) => { let s = X(S[key]); if (p) for (const n in p) s = s.split('{' + n + '}').join(p[n]); return s; };
  const tally = id => Object.assign({ w: 0, l: 0, d: 0, g: 0 }, store.get('mt-arc-' + id, {}));
  const showTally = (k, t) => k.side(`${u('wins')} <b>${t.w}</b> · ${u('losses')} <b>${t.l}</b>`);
  const record = (id, t, res) => { if (res === true) t.w++; else if (res === false) t.l++; else t.d++; t.g++; store.set('mt-arc-' + id, t); };
  const tallyMsg = t => `${u('wins')} ${t.w} · ${u('losses')} ${t.l} · ${L('draws')} ${t.d}`;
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
  const ball3d = (x, cx, cy, r, col) => { if (window.Pieces && Pieces.bille(x, cx, cy, r, col)) return; const g = x.createRadialGradient(cx - r * .35, cy - r * .35, r * .1, cx, cy, r); g.addColorStop(0, '#fff'); g.addColorStop(.25, col); g.addColorStop(1, col); x.fillStyle = g; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); x.strokeStyle = '#0003'; x.lineWidth = 1.5; x.stroke(); };

  // ================= Jeu du moulin =================
  const MP = [[0, 0], [3, 0], [6, 0], [6, 3], [6, 6], [3, 6], [0, 6], [0, 3], [1, 1], [3, 1], [5, 1], [5, 3], [5, 5], [3, 5], [1, 5], [1, 3], [2, 2], [3, 2], [4, 2], [4, 3], [4, 4], [3, 4], [2, 4], [2, 3]];
  const MADJ = MP.map((_, i) => { const r = i >> 3, j = i & 7, a = [r * 8 + (j + 1) % 8, r * 8 + (j + 7) % 8]; if (j % 2) { if (r > 0) a.push(i - 8); if (r < 2) a.push(i + 8); } return a; });
  const MILLS = []; for (let r = 0; r < 3; r++) for (let j = 0; j < 8; j += 2) MILLS.push([r * 8 + j, r * 8 + j + 1, r * 8 + (j + 2) % 8]); for (let j = 1; j < 8; j += 2) MILLS.push([j, 8 + j, 16 + j]);
  const cnt = (b, p) => { let n = 0; for (const v of b) if (v === p) n++; return n; };
  const inMill = (b, i) => MILLS.some(m => m.includes(i) && m.every(z => b[z] === b[i]));
  const millGen = (s, p) => { const o = 3 - p, b = s.b, mv = [], out = [];
    if (s.hand[p] > 0) { for (let i = 0; i < 24; i++) if (!b[i]) mv.push([-1, i]); }
    else { const fly = cnt(b, p) === 3; for (let i = 0; i < 24; i++) if (b[i] === p) for (let t = 0; t < 24; t++) if (!b[t] && (fly || MADJ[i].includes(t))) mv.push([i, t]); }
    for (const [f, t] of mv) { const nb = b.slice(); if (f >= 0) nb[f] = 0; nb[t] = p;
      if (inMill(nb, t)) { const opp = []; for (let i = 0; i < 24; i++) if (nb[i] === o) opp.push(i); const free = opp.filter(i => !inMill(nb, i)), rem = free.length ? free : opp;
        if (!rem.length) out.push({ f, t, r: -1 }); for (const r of rem) out.push({ f, t, r }); }
      else out.push({ f, t, r: -1 }); }
    return out; };
  const millApply = (s, m, p) => { const b = s.b.slice(), hand = s.hand.slice(); if (m.f >= 0) b[m.f] = 0; else hand[p]--; b[m.t] = p; if (m.r >= 0) b[m.r] = 0; return { b, hand }; };
  const millLost = (s, p) => cnt(s.b, p) + s.hand[p] < 3 || (!s.hand[p] && !millGen(s, p).length);
  const millEv = s => { let v = (cnt(s.b, 2) + s.hand[2] - cnt(s.b, 1) - s.hand[1]) * 20;
    for (const m of MILLS) { let a = 0, c = 0; for (const z of m) { if (s.b[z] === 2) a++; else if (s.b[z] === 1) c++; } if (a === 2 && !c) v += 3; if (c === 2 && !a) v -= 3; } return v; };
  const millSearch = (s, d, p, al, be) => { if (millLost(s, p)) return p === 2 ? -1000 - d : 1000 + d; if (!d) return millEv(s); const ms = millGen(s, p);
    if (p === 2) { let v = -1e9; for (const m of ms) { v = Math.max(v, millSearch(millApply(s, m, 2), d - 1, 1, al, be)); al = Math.max(al, v); if (al >= be) break; } return v; }
    let v = 1e9; for (const m of ms) { v = Math.min(v, millSearch(millApply(s, m, 1), d - 1, 2, al, be)); be = Math.min(be, v); if (al >= be) break; } return v; };
  add({ id: 'mill', c: ['#e8c88a', '#7a4a2a'], name: T('Jeu du moulin', 'Mill', 'Cờ cối xay'), levels: true, duo: true, net: true,
    help: T('Chacun pose à tour de rôle ses 9 pions sur les points libres, puis les déplace le long des traits vers un point voisin libre. Aligne 3 pions sur un même trait (un « moulin ») pour retirer un pion adverse. À 3 pions, on peut sauter n’importe où. Celui qui n’a plus que 2 pions, ou qui ne peut plus bouger, a perdu.',
      'Take turns placing your 9 pieces on empty points, then move them along the lines to a free neighbouring point. Line up 3 pieces on one line (a “mill”) to remove an opposing piece. With 3 pieces left, you may jump anywhere. Whoever is down to 2 pieces, or cannot move, loses.',
      'Lần lượt đặt 9 quân của mình vào các điểm trống, rồi di chuyển chúng theo đường kẻ sang điểm bên cạnh còn trống. Xếp 3 quân trên cùng một đường (một “cối xay”) để nhấc một quân của đối phương. Khi chỉ còn 3 quân, được nhảy tới bất kỳ đâu. Ai còn 2 quân, hoặc hết đường đi, sẽ thua.'),
    icon: '<rect x="6" y="6" width="88" height="88" rx="12" fill="#e8c88a"/><g fill="none" stroke="#6a4a2a" stroke-width="3"><rect x="16" y="16" width="68" height="68"/><rect x="29" y="29" width="42" height="42"/><rect x="42" y="42" width="16" height="16"/><path d="M50 16v26M50 58v26M16 50h26M58 50h26"/></g><circle cx="16" cy="16" r="7" fill="#fff6e4" stroke="#a08060" stroke-width="2"/><circle cx="50" cy="16" r="7" fill="#fff6e4" stroke="#a08060" stroke-width="2"/><circle cx="84" cy="16" r="7" fill="#fff6e4" stroke="#a08060" stroke-width="2"/><circle cx="29" cy="71" r="7" fill="#3a2420"/><circle cx="71" cy="50" r="7" fill="#3a2420"/><circle cx="58" cy="58" r="7" fill="#3a2420"/>',
    init(k) {
      const lvl = k.level(), duo = k.duo(), rec = tally('mill'), ICO = ['⚪', '⚫'];
      let s = { b: Array(24).fill(0), hand: [0, 9, 9] }, turn = 1, over = false, busy = false, sel = -1, pend = null, ms = [], quiet = 0, last = [];
      const who = p => duo ? PN(p, ICO) : p === 1 ? u('you') : u('cpu');
      const box = k.add('div', 'kmill');
      const view = () => { if (!pend) return s.b; const b = s.b.slice(); if (pend.f >= 0) b[pend.f] = 0; b[pend.t] = turn; return b; };
      const render = () => { const b = view(), human = !over && (duo || turn === 1) && !busy, rem = pend ? new Set(ms.filter(m => m.f === pend.f && m.t === pend.t).map(m => m.r)) : null;
        const tg = human && !pend ? new Set(ms.filter(m => s.hand[turn] > 0 || m.f === sel).map(m => m.t)) : new Set();
        const movable = human && !pend && !s.hand[turn] && sel < 0 ? new Set(ms.map(m => m.f)) : new Set();
        let h = '<svg viewBox="-0.6 -0.6 7.2 7.2">' + [0, 1, 2].map(r => `<rect x="${r}" y="${r}" width="${6 - 2 * r}" height="${6 - 2 * r}"/>`).join('') + '<path d="M3 0V2M3 4V6M0 3H2M4 3H6"/>';
        MP.forEach(([cx, cy], i) => { const v = b[i], cl = [tg.has(i) ? 'kmt' : '', rem && rem.has(i) ? 'kmr' : '', i === sel ? 'kms' : '', movable.has(i) ? 'kmm' : '', last.includes(i) ? 'kml' : ''].join(' ').trim();
          h += `<g data-i="${i}"${cl ? ` class="${cl}"` : ''}><circle class="kmh" cx="${cx}" cy="${cy}" r=".48"/>` + (v ? `<circle class="kmp${v}" cx="${cx}" cy="${cy}" r=".34"/>` + (P3.url('jeton', '#fff') ? `<image href="${P3.url('jeton', v === 1 ? '#fff2da' : '#8a3a2a')}" x="${cx - .35}" y="${cy - .35}" width=".7" height=".7" pointer-events="none"/>` : '') : `<circle class="kmd" cx="${cx}" cy="${cy}" r="${tg.has(i) ? .17 : .1}"/>`) + '</g>'; });
        box.innerHTML = h + '</svg>';
        const side = p => `<b>${cnt(s.b, p)}</b>${s.hand[p] ? ` <small>(+${s.hand[p]})</small>` : ''}`;
        k.stat(`${ICO[0]} ${side(1)} – ${side(2)} ${ICO[1]}${over ? '' : ' · ' + (pend ? L('remove') : duo ? u('turnOf', { x: who(turn) }) : turn === 1 ? u('yourTurn') : u('thinking'))}`); };
      const finish = w => { over = true; ms = []; render();
        if (duo) return k.later(() => k.end(w ? true : null, w ? u('winsP', { x: who(w) }) : u('draw')), 600);
        const res = w === 1 ? true : w === 2 ? false : null; record('mill', rec, res); showTally(k, rec); k.later(() => k.end(res, tallyMsg(rec)), 600); };
      const commit = m => { const p = turn; s = millApply(s, m, p); last = [m.t, m.f].filter(z => z >= 0); sel = -1; pend = null; quiet = m.r >= 0 ? 0 : quiet + 1;
        beep(m.r >= 0 ? 760 : 420, .06, 'triangle', .04);
        const o = 3 - p; if (millLost(s, o)) return finish(p); if (quiet >= 120) return finish(0);
        turn = o; ms = millGen(s, turn); if (!duo && turn === 2) { busy = true; render(); k.later(cpu, 450); } else render(); };
      const cpu = () => { const all = shuffle(millGen(s, 2)); let best = all[0];
        if (lvl === 0 && Math.random() < .4) best = all[rnd(all.length)];
        else { const D = [1, 2, 3][lvl]; let bv = -1e9; for (const m of all) { const v = millSearch(millApply(s, m, 2), D - 1, 1, -1e9, 1e9); if (v > bv) { bv = v; best = m; } } }
        busy = false; commit(best); };
      k.on(box, 'click', e => { const g = e.target.closest('[data-i]'); if (!g || over || busy || (!duo && turn !== 1)) return; const i = +g.dataset.i;
        if (pend) { const m = ms.find(z => z.f === pend.f && z.t === pend.t && z.r === i); if (m) commit(m); return; }
        const pick = f => { const c = ms.filter(z => z.f === f && z.t === i); if (!c.length) return false; if (c[0].r < 0) commit(c[0]); else { pend = { f, t: i }; sel = -1; beep(600, .05, 'triangle', .04); render(); } return true; };
        if (s.hand[turn] > 0) { pick(-1); return; }
        if (s.b[i] === turn && ms.some(z => z.f === i)) { sel = i; click(); render(); return; }
        if (sel >= 0) pick(sel); });
      ms = millGen(s, 1); render(); if (!duo) showTally(k, rec); else k.toast(u('turnOf', { x: who(1) })); k.relay(() => turn, () => !busy);
    } });

  // ================= Hockey sur table =================
  add({ id: 'hockey', c: ['#7ad8ff', '#e84a6a'], name: T('Hockey sur table', 'Air Hockey', 'Khúc côn cầu bàn'), levels: true, duo: true, net: true, nets: ['🟡', '🔴'],
    help: T('Ton poussoir est dans la moitié du bas : fais-le glisser avec le doigt ou la souris pour frapper le palet et l’envoyer dans le but d’en face. Plus tu frappes vite, plus le palet file. Le premier à 7 buts gagne. À deux, chacun joue avec son doigt dans sa moitié de table.',
      'Your mallet is in the bottom half: slide it with your finger or the mouse to hit the puck into the opposite goal. The faster you strike, the faster it flies. First to 7 goals wins. With two players, each plays with a finger in their own half.',
      'Cái đẩy của bạn ở nửa dưới: kéo bằng ngón tay hoặc chuột để đánh đĩa vào khung thành đối diện. Đánh càng nhanh đĩa càng bay nhanh. Ai ghi 7 bàn trước sẽ thắng. Chơi hai người thì mỗi người dùng ngón tay ở nửa bàn của mình.'),
    icon: '<rect x="6" y="6" width="88" height="88" rx="14" fill="#eaf6ff" stroke="#3a8ae8" stroke-width="4"/><path d="M8 50h84" stroke="#e84a6a" stroke-width="2"/><circle cx="50" cy="50" r="13" fill="none" stroke="#e84a6a" stroke-width="2"/><rect x="34" y="8" width="32" height="5" fill="#1a2a4a"/><rect x="34" y="87" width="32" height="5" fill="#1a2a4a"/><circle cx="62" cy="40" r="7" fill="#222a3a"/><circle cx="40" cy="72" r="12" fill="#ffc83a"/><circle cx="40" cy="72" r="5" fill="#ffe48a"/><circle cx="54" cy="24" r="12" fill="#ff5a6a"/><circle cx="54" cy="24" r="5" fill="#ff9aa4"/>',
    init(k) {
      const lv = k.level(), duo = k.duo(), rec = tally('hockey'); const { cv, x, W, H, pt } = canvas(k, 1.5, 420);
      const R = W * .085, r = W * .05, GW = W * .4, CS = W * [1.5, 2.4, 3.6][lv];
      const mk = y => ({ x: W / 2, y, vx: 0, vy: 0, tx: W / 2, ty: y }), me = mk(H * .85), op = mk(H * .15);
      let pk, sc = [0, 0], pause = 0, over = false, last = 0, slow = 0; const anc = { x: 0, y: 0, t: 0 };
      const reset = top => { pk = { x: W / 2, y: top ? H * .3 : H * .7, vx: 0, vy: 0 }; pause = .7; slow = 0; };
      // En ligne : l'hôte a le maillet du bas, l'invité celui du haut et voit la table retournée
      const net = k.net(), G = !!net && net.me === 2; let endMsg = '';
      const ptrs = new Map(), aim = (e, top) => { let [px, py] = pt(e); if (G) { px = W - px; py = H - py; } const m = top ? op : me; m.tx = px; m.ty = py; };
      k.on(cv, 'pointerdown', e => { e.preventDefault(); const top = net ? G : duo && pt(e)[1] < H / 2; ptrs.set(e.pointerId, top); aim(e, top); });
      k.on(window, 'pointermove', e => { if (ptrs.has(e.pointerId)) aim(e, ptrs.get(e.pointerId)); else if (e.pointerType === 'mouse' && (!duo || net)) aim(e, G); });
      k.on(window, 'pointerup', e => { ptrs.delete(e.pointerId); }); k.on(window, 'pointercancel', e => { ptrs.delete(e.pointerId); });
      const moveM = (m, top, dt, vmax) => { const lo = top ? R + 4 : H / 2 + R, hi = top ? H / 2 - R : H - R - 4, tx = clamp(m.tx, R + 4, W - R - 4), ty = clamp(m.ty, lo, hi);
        let dx = tx - m.x, dy = ty - m.y; const d = Math.hypot(dx, dy), mx = vmax * dt; if (d > mx) { dx *= mx / d; dy *= mx / d; }
        m.vx = dt ? dx / dt : 0; m.vy = dt ? dy / dt : 0; m.x += dx; m.y += dy; };
      // L'ordinateur attaque le palet par-dessus quand il est dans sa moitié, sinon il garde son but.
      // L'ordinateur se place derrière le palet, dans l'axe de ton but, puis frappe à travers ; sinon il garde son but.
      const ai = () => {
        if (pk.y > H / 2 + r) { op.tx = W / 2 + (pk.x - W / 2) * .4; op.ty = H * .12; return; }
        // Au-dessus du palet : on frappe à travers, vers ton but.
        if (op.y < pk.y - r * .2) { const dx = W / 2 - pk.x, dy = H - pk.y, d = Math.hypot(dx, dy) || 1; op.tx = pk.x + dx / d * R; op.ty = pk.y + dy / d * R; return; }
        // En dessous : on le contourne par le côté sans le pousser vers son propre but.
        const side = op.x >= pk.x ? 1 : -1; let sx = pk.x + side * (R + r) * 1.4; if (sx < R + 4 || sx > W - R - 4) sx = pk.x - side * (R + r) * 1.4;
        op.tx = sx; op.ty = Math.abs(op.x - sx) < R * .5 ? pk.y - (R + r) * 1.2 : op.y; };
      const hit = m => { const dx = pk.x - m.x, dy = pk.y - m.y, d = Math.hypot(dx, dy); if (d >= R + r || !d) return; const nx = dx / d, ny = dy / d; pk.x = m.x + nx * (R + r); pk.y = m.y + ny * (R + r);
        const rvx = pk.vx - m.vx, rvy = pk.vy - m.vy, dot = rvx * nx + rvy * ny; if (dot < 0) { pk.vx -= 1.85 * dot * nx; pk.vy -= 1.85 * dot * ny; beep(300 + rnd(80), .03, 'triangle', .04); }
        const sp = Math.hypot(pk.vx, pk.vy), mx = H * 2.4; if (sp > mx) { pk.vx *= mx / sp; pk.vy *= mx / sp; } };
      const point = w => { sc[w]++; beep(w ? 180 : 760, .25, w ? 'sawtooth' : 'triangle', .05);
        if (sc[w] >= 7) { over = true; if (duo) { endMsg = `${u('winsP', { x: w ? '🔴 ' + u('p2') : '🟡 ' + u('p1') })} (${sc[0]}–${sc[1]})`; k.later(() => k.end(true, endMsg), 500); }
          else { const res = w === 0; record('hockey', rec, res); showTally(k, rec); k.later(() => k.end(res, `🙂 ${sc[0]} – ${sc[1]} 🤖`), 500); } }
        else reset(w === 0); };
      const step = dt => { moveM(me, false, dt, W * 14); if (duo) moveM(op, true, dt, W * 14); else { ai(); moveM(op, true, dt, CS); }
        if (pause > 0) { pause -= dt; return; }
        const sp = Math.hypot(pk.vx, pk.vy), n = Math.max(1, Math.ceil(sp * dt / (r * .5)));
        for (let i = 0; i < n; i++) { pk.x += pk.vx * dt / n; pk.y += pk.vy * dt / n; hit(me); hit(op);
          if (pk.x < r) { pk.x = r; pk.vx = Math.abs(pk.vx) * .9; } if (pk.x > W - r) { pk.x = W - r; pk.vx = -Math.abs(pk.vx) * .9; }
          const inGoal = Math.abs(pk.x - W / 2) < GW / 2 - r * .3;
          if (pk.y < r && !inGoal) { pk.y = r; pk.vy = Math.abs(pk.vy) * .9; } if (pk.y > H - r && !inGoal) { pk.y = H - r; pk.vy = -Math.abs(pk.vy) * .9; }
          if (pk.y < -r) return point(0); if (pk.y > H + r) return point(1); }
        const f = Math.pow(.8, dt); pk.vx *= f; pk.vy *= f;
        // Palet coincé et immobile : une petite pichenette pour relancer.
        if (Math.hypot(pk.x - anc.x, pk.y - anc.y) < R * .6) anc.t += dt; else { anc.x = pk.x; anc.y = pk.y; anc.t = 0; }
        if (anc.t > 3) { anc.t = 0; slow = 0; { pk.vx = (W / 2 - pk.x) * 1.5 + (Math.random() - .5) * W * .3; pk.vy = (pk.y < H / 2 ? 1 : -1) * H * .22; } } };
      const mallet = (m, col) => { x.fillStyle = '#0003'; x.beginPath(); x.arc(m.x + 5, m.y + 8, R, 0, 7); x.fill(); if (P3.pose(x, 'maillet', m.x, m.y, R * 2.04, 0, { col })) return; x.fillStyle = '#0002'; x.beginPath(); x.arc(m.x + 4, m.y + 5, R, 0, 7); x.fill(); ball3d(x, m.x, m.y, R, col); x.fillStyle = '#ffffff55'; x.beginPath(); x.arc(m.x, m.y, R * .5, 0, 7); x.fill(); ball3d(x, m.x, m.y, R * .38, col); };
      const draw = () => { if (!Fonds.pose(x, 'hockey', 0, 0, W, H)) { { const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#f4fbff'); g.addColorStop(.45, '#d3ecff'); g.addColorStop(.55, '#f0faff'); g.addColorStop(1, '#c4e4fb'); x.fillStyle = g; } x.fillRect(0, 0, W, H);
        x.strokeStyle = '#e84a6a88'; x.lineWidth = 3; x.beginPath(); x.moveTo(0, H / 2); x.lineTo(W, H / 2); x.stroke(); x.beginPath(); x.arc(W / 2, H / 2, W * .16, 0, 7); x.stroke();
        x.strokeStyle = '#3a8ae855'; x.beginPath(); x.arc(W / 2, 0, GW * .6, 0, Math.PI); x.stroke(); x.beginPath(); x.arc(W / 2, H, GW * .6, Math.PI, 0); x.stroke();
        x.strokeStyle = '#3a8ae8'; x.lineWidth = 6; x.strokeRect(3, 3, W - 6, H - 6); x.fillStyle = '#1a2a4a'; x.fillRect(W / 2 - GW / 2, 0, GW, 8); x.fillRect(W / 2 - GW / 2, H - 8, GW, 8); }
        x.font = `800 ${Math.round(H * .08)}px Be Vietnam Pro, Segoe UI, system-ui, sans-serif`; x.textAlign = 'left'; x.textBaseline = 'middle'; x.fillStyle = '#3a8ae833'; x.fillText(G ? sc[0] : sc[1], 16, H * .4); x.fillText(G ? sc[1] : sc[0], 16, H * .6);
        x.save(); if (G) { x.translate(W, H); x.rotate(Math.PI); }
        x.fillStyle = '#0002'; x.beginPath(); x.arc(pk.x + 3, pk.y + 4, r, 0, 7); x.fill(); if (!P3.pose(x, 'palet', pk.x, pk.y, r * 2.04)) { x.fillStyle = '#222a3a'; x.beginPath(); x.arc(pk.x, pk.y, r, 0, 7); x.fill(); x.strokeStyle = '#5a6a8a'; x.lineWidth = 2; x.beginPath(); x.arc(pk.x, pk.y, r * .6, 0, 7); x.stroke(); }
        mallet(me, '#ffc83a'); mallet(op, '#ff5a6a'); x.restore(); };
      const q = v => Math.round(v * 1e4) / 1e4;
      k.live({ hz: 15, snap: () => ({ m: [q(me.x / W), q(me.y / H)], k: [q(pk.x / W), q(pk.y / H), q(pk.vx / W), q(pk.vy / H)], sc, p: pause, o: over ? endMsg : '' }),
        input: () => ({ t: [q(op.tx / W), q(op.ty / H)] }), apply: i => { op.tx = i.t[0] * W; op.ty = i.t[1] * H; },
        load: v => { me.x = v.m[0] * W; me.y = v.m[1] * H; pk.x = v.k[0] * W; pk.y = v.k[1] * H; pk.vx = v.k[2] * W; pk.vy = v.k[3] * H; sc = v.sc; pause = v.p; if (v.o && !over) { over = true; k.end(true, v.o); } } });
      // Invité : son maillet bouge tout de suite, le palet est prolongé entre deux images reçues
      const gstep = dt => { moveM(op, true, dt, W * 14); if (pause <= 0) { pk.x = clamp(pk.x + pk.vx * dt, r, W - r); pk.y += pk.vy * dt; const f = Math.pow(.8, dt); pk.vx *= f; pk.vy *= f; } };
      k.frame(t => { const dt = Math.min(.033, last ? (t - last) / 1000 : 0); last = t; if (G) { if (!over) gstep(dt); } else if (!over && !k.busy()) step(dt); draw();
        k.stat(duo ? `🟡 <b>${sc[0]}</b> – <b>${sc[1]}</b> 🔴` : `🙂 <b>${sc[0]}</b> – <b>${sc[1]}</b> 🤖`); });
      if (!duo) showTally(k, rec); k.toast(L(duo && !net ? 'duoHalf' : 'first7')); reset(rnd(2) === 0); draw();
    } });

  // ================= Traînées lumineuses =================
  add({ id: 'trails', c: ['#3ae0ff', '#ff8a3a'], name: T('Traînées lumineuses', 'Light Trails', 'Vệt sáng'), levels: true, duo: true, net: true, nets: ['🔵', '🟠'],
    help: T('Ta moto (bleue) avance toute seule et laisse un mur de lumière derrière elle. Tourne avec les boutons ↺ ↻, en glissant le doigt ou avec les flèches. Celui qui touche un mur ou une traînée perd la manche ; le premier à 3 manches gagne. À deux : le joueur 2 (orange) a ses boutons en haut, ou les touches Z Q S D / W A S D.',
      'Your bike (blue) moves on its own and leaves a wall of light behind. Turn with the ↺ ↻ buttons, by swiping or with the arrow keys. Whoever hits a wall or a trail loses the round; first to 3 rounds wins. With two players: player 2 (orange) has buttons at the top, or the W A S D keys.',
      'Xe của bạn (xanh) tự chạy và để lại một bức tường ánh sáng phía sau. Rẽ bằng nút ↺ ↻, vuốt màn hình hoặc phím mũi tên. Ai đâm vào tường hay vệt sáng sẽ thua ván đó; ai thắng 3 ván trước sẽ thắng. Chơi hai người: người 2 (cam) có nút ở phía trên, hoặc dùng phím W A S D.'),
    icon: '<rect x="6" y="6" width="88" height="88" rx="12" fill="#0a0e1e"/><path d="M20 86V40h30v-22" stroke="#3ae0ff" stroke-width="6" fill="none" stroke-linejoin="round"/><path d="M82 14v40H58v26" stroke="#ff8a3a" stroke-width="6" fill="none" stroke-linejoin="round"/><rect x="45" y="12" width="10" height="10" fill="#fff"/><rect x="53" y="76" width="10" height="10" fill="#fff"/>',
    init(k) {
      const lv = k.level(), duo = k.duo(), rec = tally('trails'), C = 32, RW = 44, DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0], COL = ['', '#3ae0ff', '#ff8a3a'], ICO = ['🔵', '🟠'];
      // En ligne : l'hôte pilote la moto bleue, l'invité l'orange et voit l'arène retournée (sa moto en bas) ; l'hôte fait avancer la partie
      const net = k.net(), G = !!net && net.me === 2, ME = G ? 2 : 1; let endMsg = '', ro = 0, lk = null;
      const topBar = duo && !net ? k.add('div', 'ktrb ktrtop') : null; const { cv, x, W, H } = canvas(k, RW / C, 420); const botBar = k.add('div', 'ktrb');
      const btns = p => `<button data-p="${p}" data-t="-1" aria-label="↺">↺</button><button data-p="${p}" data-t="1" aria-label="↻">↻</button>`;
      botBar.innerHTML = btns(net ? ME : 1); if (topBar) topBar.innerHTML = btns(2);
      const cs = W / C, sp = duo ? 10 : [8, 11, 14][lv];
      let grid, bikes, sc = [0, 0, 0], pause = 0, over = false, acc = 0, last = 0;
      const round = () => { ro++; grid = new Uint8Array(C * RW); bikes = [{ x: 9, y: RW - 5, d: 0, q: [] }, { x: C - 10, y: 4, d: 2, q: [] }]; bikes.forEach((b, i) => { grid[b.y * C + b.x] = i + 1; }); pause = 1.1; acc = 0; };
      const push = (p, m) => { const b = bikes[p - 1]; if (b.q.length < 3) b.q.push(m); };
      // Commande d'un joueur : l'invité l'envoie à l'hôte (direction absolue retournée, puisque son arène est à l'envers)
      const cmd = (p, m) => { if (G) { if (m.abs != null) m = { abs: (m.abs + 2) % 4 }; if (lk) lk.send({ m }); return; } push(p, m); };
      const tap = e => { const bt = e.target.closest('[data-p]'); if (!bt || over) return; e.preventDefault(); const p = +bt.dataset.p; if (p === 2 && !duo) return; cmd(p, { rel: +bt.dataset.t }); };
      k.on(botBar, 'pointerdown', tap); if (topBar) k.on(topBar, 'pointerdown', tap);
      if (!duo || net) k.swipe(cv, dir => cmd(ME, { abs: [3, 0, 1, 2][dir] }));
      const KM = { ArrowUp: [1, 0], ArrowRight: [1, 1], ArrowDown: [1, 2], ArrowLeft: [1, 3], w: [2, 0], z: [2, 0], d: [2, 1], s: [2, 2], a: [2, 3], q: [2, 3] };
      k.key(e => { const m = KM[e.key.length === 1 ? e.key.toLowerCase() : e.key]; if (!m) return; e.preventDefault(); const p = net ? ME : duo ? m[0] : 1; cmd(p, { abs: m[1] }); });
      const free = (nx, ny) => nx >= 0 && ny >= 0 && nx < C && ny < RW && !grid[ny * C + nx];
      const flood = (sx, sy, cap) => { const seen = new Uint8Array(C * RW), st = [sy * C + sx]; seen[st[0]] = 1; let n = 0;
        while (st.length && n < cap) { const q = st.pop(); n++; const qx = q % C, qy = q / C | 0; for (let d = 0; d < 4; d++) { const nx = qx + DX[d], ny = qy + DY[d]; if (!free(nx, ny)) continue; const j = ny * C + nx; if (seen[j]) continue; seen[j] = 1; st.push(j); } } return n; };
      const cpuTurn = b => { let best = b.d, bv = -1e9;
        for (const nd of [b.d, (b.d + 1) % 4, (b.d + 3) % 4]) { const nx = b.x + DX[nd], ny = b.y + DY[nd]; let v;
          if (!free(nx, ny)) v = -1e6; else v = lv === 0 ? 10 : flood(nx, ny, lv === 1 ? 160 : 700);
          v += (nd === b.d ? 1.5 : 0) + Math.random() * (lv === 0 ? 6 : .8); if (v > bv) { bv = v; best = nd; } }
        b.d = best; };
      const endRound = w => { beep(140, .35, 'sawtooth', .05); pause = 99; if (w) sc[w]++;
        const who = p => duo ? PN(p, ICO) : p === 1 ? u('you') : u('cpu');
        if (w && sc[w] >= 3) { over = true; if (duo) { endMsg = `${u('winsP', { x: who(w) })} (${sc[1]}–${sc[2]})`; k.later(() => k.end(true, endMsg), 700); }
          else { const res = w === 1; record('trails', rec, res); showTally(k, rec); k.later(() => k.end(res, `${ICO[0]} ${sc[1]} – ${sc[2]} ${ICO[1]}`), 700); } return; }
        const tt = w ? L('round', { x: who(w) }) : u('draw'); k.toast(tt); if (lk && lk.host) lk.send({ ts: tt }); k.later(round, 1300); };
      const tick = () => {
        bikes.forEach((b, i) => { if (i === 1 && !duo) return cpuTurn(b); const m = b.q.shift(); if (!m) return; const nd = m.abs != null ? m.abs : (b.d + m.rel + 4) % 4; if (nd !== (b.d + 2) % 4) b.d = nd; });
        const nx = bikes.map(b => [b.x + DX[b.d], b.y + DY[b.d]]), dead = nx.map(([a, z]) => !free(a, z));
        if (nx[0][0] === nx[1][0] && nx[0][1] === nx[1][1]) dead[0] = dead[1] = true;
        if (dead[0] || dead[1]) return endRound(dead[0] && dead[1] ? 0 : dead[0] ? 2 : 1);
        bikes.forEach((b, i) => { b.x = nx[i][0]; b.y = nx[i][1]; grid[b.y * C + b.x] = i + 1; });
        if (lk && lk.host) lk.send({ t: bikes.map(b => [b.x, b.y, b.d]), r: ro }); };
      const draw = () => { x.save(); if (G) { x.translate(W, H); x.rotate(Math.PI); } if (!Fonds.pose(x, 'neon', 0, 0, W, H)) { x.fillStyle = '#0a0e1e'; x.fillRect(0, 0, W, H); x.strokeStyle = '#ffffff0d'; x.lineWidth = 1; x.beginPath();
        for (let i = 0; i <= C; i++) { x.moveTo(i * cs, 0); x.lineTo(i * cs, H); } for (let j = 0; j <= RW; j++) { x.moveTo(0, j * cs); x.lineTo(W, j * cs); } x.stroke(); }
        for (let i = 0; i < grid.length; i++) if (grid[i]) { if (P3.dalle(x, 'tuile', (i % C) * cs, (i / C | 0) * cs, cs, cs, { col: COL[grid[i]] })) continue; x.fillStyle = COL[grid[i]] + 'aa'; x.fillRect((i % C) * cs + 1, (i / C | 0) * cs + 1, cs - 2, cs - 2); }
        bikes.forEach((b, i) => { x.shadowColor = COL[i + 1]; x.shadowBlur = 14; x.fillStyle = '#fff'; if (!P3.bille(x, (b.x + .5) * cs, (b.y + .5) * cs, cs * .85, '#ffffff')) x.fillRect(b.x * cs, b.y * cs, cs, cs); x.shadowBlur = 0; });
        x.strokeStyle = '#3a8ae8'; x.lineWidth = 2; x.strokeRect(1, 1, W - 2, H - 2); x.restore();
        if (pause > 0 && pause < 9) { x.fillStyle = '#ffffffcc'; x.font = `800 ${Math.round(H * .1)}px Be Vietnam Pro, Segoe UI, system-ui, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(Math.ceil(pause * 2.7), W / 2, H / 2); } };
      const gotTick = v => { if (v.r !== ro) { ro = v.r - 1; round(); pause = 0; } v.t.forEach((t, i) => { const bk = bikes[i]; bk.x = t[0]; bk.y = t[1]; bk.d = t[2]; grid[bk.y * C + bk.x] = i + 1; }); };
      lk = k.live({ hz: 6, snap: () => ({ sc, p: pause, o: over ? endMsg : '' }), input: () => null,
        load: v => { sc = v.sc; if (!over) pause = v.p; if (v.o && !over) { over = true; k.end(true, v.o); } },
        apply: () => {}, event: v => { if (v.t) { if (G) gotTick(v); } else if (v.m) { if (!G) push(2, v.m); } else if (v.ts) k.toast(v.ts); } });
      k.frame(t => { const dt = Math.min(.05, last ? (t - last) / 1000 : 0); last = t;
        if (G) { if (pause > 0 && pause < 9) pause -= dt; } else if (!over && !k.busy()) { if (pause > 0) { if (pause < 9) pause -= dt; } else { acc += dt; while (acc >= 1 / sp && pause <= 0) { acc -= 1 / sp; tick(); } } }
        draw(); k.stat(`${ICO[0]} <b>${sc[1]}</b> – <b>${sc[2]}</b> ${ICO[1]}`); });
      if (!duo) showTally(k, rec); k.toast(L(duo && !net ? 'duoHalf' : 'first3')); round(); draw();
    } });

  // ================= Inondation =================
  add({ id: 'flood', c: ['#ff8a5a', '#3a6ae8'], name: T('Inondation', 'Flood', 'Loang màu'), levels: true, best: 'low',
    help: T('La zone en haut à gauche s’étend : choisis une couleur (en bas, ou en touchant une case) et toute la zone prend cette couleur, en avalant les cases voisines de la même couleur. Remplis toute la grille d’une seule couleur avant d’épuiser tes coups.',
      'The area in the top left corner grows: pick a colour (below, or by tapping a square) and the whole area turns that colour, swallowing neighbouring squares of the same colour. Fill the whole grid with one colour before you run out of moves.',
      'Vùng ở góc trên bên trái sẽ loang ra: chọn một màu (bên dưới, hoặc chạm vào một ô) và cả vùng đổi sang màu đó, nuốt luôn các ô cạnh bên cùng màu. Hãy phủ kín lưới bằng một màu trước khi hết lượt.'),
    icon: '<rect x="6" y="6" width="88" height="88" rx="10" fill="#3a8ae8"/>' + [...Array(16).keys()].map(i => `<rect x="${10 + (i & 3) * 20}" y="${10 + (i >> 2) * 20}" width="20" height="20" fill="${(i & 3) + (i >> 2) < 3 ? '#ff8a5a' : ['#f6c82a', '#3ab85a', '#a85ae8', '#3a8ae8'][(i * 7) % 4]}"/>`).join(''),
    init(k) {
      const [N, MAX] = [[10, 18], [14, 25], [18, 32]][k.level()], PAL = ['#e8403a', '#f6c82a', '#3ab85a', '#3a8ae8', '#a85ae8', '#ff8ab0'];
      const g = Array.from({ length: N * N }, () => rnd(6)); let moves = 0, over = false;
      const box = k.add('div', 'kflood'); box.style.setProperty('--n', N); box.innerHTML = g.map((_, i) => `<i data-i="${i}"></i>`).join(''); const els = [...box.children];
      const pal = k.add('div', 'kflpal'); pal.innerHTML = PAL.map((c, i) => `<button data-c="${i}" style="background:${c}" aria-label="${i + 1}"></button>`).join('');
      const region = () => { const c = g[0], seen = new Set([0]), st = [0];
        while (st.length) { const q = st.pop(), r = q / N | 0, cc = q % N; for (const [dr, dc] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) { const rr = r + dr, c2 = cc + dc; if (rr < 0 || c2 < 0 || rr >= N || c2 >= N) continue; const j = rr * N + c2; if (!seen.has(j) && g[j] === c) { seen.add(j); st.push(j); } } } return seen; };
      const render = () => { els.forEach((e, i) => { e.style.background = PAL[g[i]]; }); k.stat(`${u('moves')} <b>${moves}</b> / ${MAX}`); };
      const play = c => { if (over || c === g[0]) return; region().forEach(i => { g[i] = c; }); moves++; beep(300 + c * 60, .05, 'triangle', .04); render(); const n = region().size;
        if (n === N * N) { over = true; k.later(() => k.end(true, `${u('moves')} : ${moves} / ${MAX}`, false, moves), 300); } else if (moves >= MAX) { over = true; k.later(() => k.end(false, L('floodFail', { n: N * N - n })), 300); } };
      k.on(pal, 'click', e => { const b = e.target.closest('[data-c]'); if (b) play(+b.dataset.c); });
      k.on(box, 'click', e => { const c = e.target.closest('[data-i]'); if (c) play(g[+c.dataset.i]); });
      render();
    } });

  // ================= Écroulement =================
  add({ id: 'collapse', c: ['#ffd04a', '#e8503a'], name: T('Écroulement', 'Collapse', 'Phá khối'), levels: true, best: 'high',
    help: T('Touche un groupe d’au moins deux blocs de même couleur qui se touchent : il disparaît, les blocs du dessus tombent et les colonnes vides se resserrent. Plus le groupe est grand, plus il rapporte : (taille − 2)². La partie s’arrête quand il n’y a plus de groupe ; vider toute la grille rapporte 1000 points de bonus.',
      'Tap a group of at least two touching blocks of the same colour: it vanishes, the blocks above fall and empty columns close up. Bigger groups score more: (size − 2)². The game ends when no group is left; clearing the whole grid earns a 1000-point bonus.',
      'Chạm vào một nhóm từ hai khối cùng màu nằm sát nhau: nhóm đó biến mất, các khối phía trên rơi xuống và các cột trống dồn lại. Nhóm càng lớn càng nhiều điểm: (số khối − 2)². Ván kết thúc khi không còn nhóm nào; dọn sạch cả lưới được thưởng 1000 điểm.'),
    icon: '<rect x="6" y="6" width="88" height="88" rx="12" fill="#1a1a2a"/>' + [...Array(16).keys()].map(i => `<rect x="${12 + (i & 3) * 19}" y="${12 + (i >> 2) * 19}" width="17" height="17" rx="4" fill="${['#e8403a', '#3a8ae8', '#3ab85a', '#f6c82a'][[0, 0, 1, 2, 3, 0, 1, 2, 3, 3, 1, 1, 2, 3, 3, 0][i]]}"/>`).join(''),
    init(k) {
      const CN = [3, 4, 5][k.level()], COLS = 10, ROWS = 12, PAL = ['#e8403a', '#3a8ae8', '#3ab85a', '#f6c82a', '#a85ae8'];
      let id = 0, score = 0, over = false; const col = [...Array(COLS)].map(() => [...Array(ROWS)].map(() => ({ c: rnd(CN), id: id++ })));
      const box = k.add('div', 'kcol'), els = new Map();
      const group = (cx, cy) => { const c = col[cx][cy].c, seen = new Set([cx + ',' + cy]), st = [[cx, cy]], out = [[cx, cy]];
        while (st.length) { const [a, b] = st.pop(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = a + dx, ny = b + dy; if (nx < 0 || nx >= col.length || ny < 0 || ny >= col[nx].length) continue;
          const kk = nx + ',' + ny; if (seen.has(kk) || col[nx][ny].c !== c) continue; seen.add(kk); st.push([nx, ny]); out.push([nx, ny]); } } return out; };
      const anyMove = () => col.some((cl, cx) => cl.some((t, cy) => (cy + 1 < cl.length && cl[cy + 1].c === t.c) || (cx + 1 < col.length && cy < col[cx + 1].length && col[cx + 1][cy].c === t.c)));
      const render = () => { const live = new Set();
        col.forEach((cl, cx) => cl.forEach((t, cy) => { live.add(t.id); let e = els.get(t.id); if (!e) { e = document.createElement('i'); e.style.setProperty('--k', PAL[t.c]); box.appendChild(e); els.set(t.id, e); }
          e.style.left = (cx * 100 / COLS) + '%'; e.style.top = ((ROWS - 1 - cy) * 100 / ROWS) + '%'; e.dataset.x = cx; e.dataset.y = cy; }));
        els.forEach((e, kk) => { if (!live.has(kk)) { e.classList.add('kgone'); delete e.dataset.x; els.delete(kk); k.later(() => e.remove(), 260); } });
        k.stat(`${u('score')} <b>${score}</b>`); };
      k.on(box, 'click', e => { const t = e.target.closest('i[data-x]'); if (!t || over) return; const gr = group(+t.dataset.x, +t.dataset.y);
        if (gr.length < 2) { beep(160, .05, 'square', .02); return; }
        const pts = (gr.length - 2) ** 2; score += pts; beep(400 + Math.min(gr.length, 20) * 30, .08, 'triangle', .04); if (pts) k.toast('+' + pts);
        const del = new Set(gr.map(([a, b]) => a + ',' + b)); for (let cx = 0; cx < col.length; cx++) col[cx] = col[cx].filter((_, cy) => !del.has(cx + ',' + cy));
        for (let cx = col.length - 1; cx >= 0; cx--) if (!col[cx].length) col.splice(cx, 1);
        render(); k.high(score);
        if (!anyMove()) { over = true; const left = col.reduce((n, c) => n + c.length, 0); if (!left) { score += 1000; k.high(score); render(); }
          k.later(() => k.end(true, `${left ? L('left', { n: left }) : L('cleared')} · ${u('score')} ${score}`), 500); } });
      render();
    } });

  // ================= Course du chaton =================
  add({ id: 'runner', c: ['#ffd27a', '#3aa86a'], name: T('Course du chaton', 'Kitten Run', 'Mèo con chạy'), best: 'high',
    help: T('Le chaton court tout seul sur le chemin du village. Touche l’écran (ou Espace) pour sauter par-dessus les pierres, les paniers et les flaques, et touche une deuxième fois en l’air pour un double saut. Attention aux oiseaux : ne saute pas dedans ! Les étoiles rapportent 10 points.',
      'The kitten runs by itself along the village path. Tap the screen (or Space) to jump over rocks, baskets and puddles, and tap again in the air for a double jump. Watch out for birds: don’t jump into them! Stars are worth 10 points.',
      'Mèo con tự chạy trên đường làng. Chạm màn hình (hoặc phím cách) để nhảy qua đá, thúng và vũng nước, chạm thêm lần nữa khi đang ở trên không để nhảy đôi. Coi chừng chim: đừng nhảy trúng chúng! Mỗi ngôi sao được 10 điểm.'),
    icon: '<rect x="6" y="6" width="88" height="88" rx="12" fill="#bfe8ff"/><rect x="6" y="72" width="88" height="22" fill="#d8b070"/><rect x="6" y="70" width="88" height="4" fill="#6ab84a"/><ellipse cx="44" cy="50" rx="18" ry="9" fill="#ff9a3a"/><circle cx="62" cy="42" r="9" fill="#ff9a3a"/><path d="M56 36l2-9 5 6zM64 34l5-8 2 9z" fill="#ff9a3a"/><circle cx="65" cy="41" r="1.8" fill="#2a1a10"/><path d="M27 46q-8-6-4-16" stroke="#ff9a3a" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M36 58l-4 8M52 58l4 8" stroke="#c8601a" stroke-width="4" stroke-linecap="round"/><ellipse cx="78" cy="68" rx="9" ry="6" fill="#8a8a94"/><path d="M80 20l3 6 6 1-5 4 1 6-5-3-5 3 1-6-5-4 6-1z" fill="#f6c82a"/>',
    init(k) {
      const { cv, x, W, H } = canvas(k, .62, 560), GY = H * .8, CW = H * .16, G = H * 3.4, JV = -H * 1.22, CX = W * .18;
      let cat = { y: GY, vy: 0, run: 0 }, obs = [], stars = [], speed = W * .55, dist = 0, nstar = 0, over = false, started = false, jumps = 0, spawn = 1, last = 0, wing = 0;
      const score = () => Math.floor(dist / (W * .1)) + nstar * 10;
      const jump = () => { if (over || k.busy()) return; started = true; if (jumps < 2) { cat.vy = JV * (jumps ? .85 : 1); jumps++; beep(jumps > 1 ? 720 : 560, .06, 'triangle', .04); } };
      k.on(cv, 'pointerdown', e => { e.preventDefault(); jump(); });
      k.key(e => { if (e.key === ' ' || e.key === 'ArrowUp') { e.preventDefault(); jump(); } });
      const crash = () => { over = true; beep(150, .4, 'sawtooth', .05); const s = score(); k.high(s); k.later(() => k.end(false, `${u('score')} ${s} · ⭐ ${nstar}`), 400); };
      const step = dt => { speed += W * .012 * dt; dist += speed * dt; wing += dt * 10;
        cat.vy += G * dt; cat.y += cat.vy * dt; if (cat.y >= GY) { cat.y = GY; cat.vy = 0; jumps = 0; } cat.run += dt * speed / (W * .05);
        spawn -= dt; if (spawn <= 0) { const t = ['rock', 'basket', 'puddle', 'bird'][rnd(dist > W * 6 ? 4 : 3)];
          const o = t === 'rock' ? { w: H * .1, h: H * .09 } : t === 'basket' ? { w: H * .12, h: H * .14 } : t === 'puddle' ? { w: H * .22, h: H * .03 } : { w: H * .11, h: H * .06, fly: H * (.2 + Math.random() * .12) };
          o.t = t; o.x = W + 20; obs.push(o); if (Math.random() < .6) stars.push({ x: W + 40 + o.w + rnd(60), y: GY - H * (.24 + Math.random() * .22) });
          spawn = (.75 + Math.random() * .9) * (W * .55 / speed) + .3; }
        obs.forEach(o => { o.x -= speed * dt * (o.t === 'bird' ? 1.25 : 1); }); stars.forEach(s => { s.x -= speed * dt; }); obs = obs.filter(o => o.x > -o.w - 20);
        const cb = { l: CX - CW * .32, r: CX + CW * .42, t: cat.y - CW * .7, b: cat.y };
        for (const o of obs) { const ob = o.t === 'bird' ? { l: o.x + 4, r: o.x + o.w - 4, t: GY - o.fly - o.h, b: GY - o.fly } : { l: o.x + 4, r: o.x + o.w - 4, t: o.t === 'puddle' ? GY - 3 : GY - o.h + 3, b: GY + 1 };
          if (cb.l < ob.r && cb.r > ob.l && cb.t < ob.b && cb.b > ob.t) return crash(); }
        stars = stars.filter(s => { if (Math.abs(s.x - CX) < CW * .55 && Math.abs(s.y - (cat.y - CW * .4)) < CW * .6) { nstar++; beep(1100, .06, 'triangle', .04); return false; } return s.x > -20; }); };
      const star = (sx, sy, r) => { x.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, d = i % 2 ? r * .45 : r; x.lineTo(sx + Math.cos(a) * d, sy + Math.sin(a) * d); } x.closePath(); x.fill(); };
      const drawObs = o => {
        if (window.Ames && o.t !== 'puddle') { const n = o.t === 'rock' ? 2 : o.t === 'basket' ? 3 : Math.sin(wing) > 0 ? 0 : 1, e = o.w / (o.t === 'rock' ? 2 : 2.2), cy = o.t === 'bird' ? GY - o.fly - o.h / 2 : GY - e * 1.36; if (o.t !== 'bird') Ames.ancre(x, o.x + o.w / 2, GY + 2, o.w * .42, .18); if (Ames.bete(x, 'obstacles', n, o.x + o.w / 2, cy, e)) return; }
        if (o.t === 'rock') { x.fillStyle = '#8a8a94'; x.beginPath(); x.ellipse(o.x + o.w / 2, GY - o.h / 2 + 2, o.w / 2, o.h / 2 + 2, 0, 0, 7); x.fill(); x.fillStyle = '#ffffff33'; x.beginPath(); x.ellipse(o.x + o.w * .4, GY - o.h * .7, o.w * .2, o.h * .15, 0, 0, 7); x.fill(); }
        else if (o.t === 'basket') { x.fillStyle = '#c8904a'; x.beginPath(); x.moveTo(o.x, GY - o.h); x.lineTo(o.x + o.w, GY - o.h); x.lineTo(o.x + o.w * .85, GY); x.lineTo(o.x + o.w * .15, GY); x.fill();
          x.strokeStyle = '#8a5a2a'; x.lineWidth = 2; for (let i = 1; i < 4; i++) { const yy = GY - o.h + i * o.h / 4; x.beginPath(); x.moveTo(o.x + o.w * .04 * i, yy); x.lineTo(o.x + o.w - o.w * .04 * i, yy); x.stroke(); } x.fillStyle = '#a8703a'; x.fillRect(o.x - 2, GY - o.h - 4, o.w + 4, 5); }
        else if (o.t === 'puddle') { x.fillStyle = '#5ab0e8'; x.beginPath(); x.ellipse(o.x + o.w / 2, GY + 2, o.w / 2, o.h, 0, 0, 7); x.fill(); x.fillStyle = '#ffffff66'; x.fillRect(o.x + o.w * .3, GY, o.w * .2, 2); }
        else { const by = GY - o.fly - o.h / 2, fl = Math.sin(wing) * o.h * .8; x.fillStyle = '#3a3a4a'; x.beginPath(); x.ellipse(o.x + o.w / 2, by, o.w * .3, o.h * .35, 0, 0, 7); x.fill();
          x.strokeStyle = '#3a3a4a'; x.lineWidth = 3; x.lineCap = 'round'; x.beginPath(); x.moveTo(o.x + o.w * .1, by - fl); x.quadraticCurveTo(o.x + o.w * .3, by - o.h * .4, o.x + o.w / 2, by); x.quadraticCurveTo(o.x + o.w * .7, by - o.h * .4, o.x + o.w * .9, by - fl); x.stroke();
          x.fillStyle = '#f6a02a'; x.beginPath(); x.moveTo(o.x + o.w * .2, by - 2); x.lineTo(o.x + o.w * .05, by + 1); x.lineTo(o.x + o.w * .2, by + 3); x.fill(); } };
      const drawCat = y => { const e = CW * .47, tt = performance.now() / 1000, air = y < GY - 1, n = over ? 6 : !started ? (tt % 3 < .5 ? 7 : 0) : air ? (cat.vy < 0 ? 4 : 5) : Math.floor(cat.run * 2 / (Math.PI / 2)) % 4;
        if (window.Ames) { Ames.ancre(x, CX, GY + 2, CW * .42 * (air ? .6 : 1), .2); if (Ames.bete(x, 'chat', n, CX, y - e * .97, e, { sy: started || over ? 1 : 1 + Math.sin(tt * 3) * .012 })) return; }
        const s = CW, ph = Math.sin(cat.run * 2); x.save(); x.translate(CX, y); x.lineCap = 'round';
        x.strokeStyle = '#c8601a'; x.lineWidth = s * .09; const lg = air ? .5 : ph * .45; [[-.24, lg], [-.12, -lg], [.16, -lg], [.28, lg]].forEach(([lx, a]) => { x.beginPath(); x.moveTo(s * lx, -s * .24); x.lineTo(s * lx + Math.sin(a) * s * .16, -s * .03); x.stroke(); });
        x.strokeStyle = '#ff9a3a'; x.lineWidth = s * .08; x.beginPath(); x.moveTo(-s * .38, -s * .34); x.quadraticCurveTo(-s * .62, -s * .48 - ph * s * .06, -s * .52, -s * .7); x.stroke();
        x.fillStyle = '#ff9a3a'; x.beginPath(); x.ellipse(0, -s * .34, s * .42, s * .18, 0, 0, 7); x.fill(); x.fillStyle = '#ffe8cc'; x.beginPath(); x.ellipse(s * .06, -s * .27, s * .24, s * .08, 0, 0, 7); x.fill();
        x.fillStyle = '#ff9a3a'; x.beginPath(); x.arc(s * .4, -s * .52, s * .2, 0, 7); x.fill();
        x.beginPath(); x.moveTo(s * .25, -s * .62); x.lineTo(s * .28, -s * .84); x.lineTo(s * .4, -s * .68); x.fill(); x.beginPath(); x.moveTo(s * .42, -s * .7); x.lineTo(s * .52, -s * .86); x.lineTo(s * .57, -s * .62); x.fill();
        x.fillStyle = '#2a1a10'; x.beginPath(); x.arc(s * .47, -s * .55, s * .035, 0, 7); x.fill(); x.fillStyle = '#ff7a9a'; x.beginPath(); x.arc(s * .59, -s * .48, s * .03, 0, 7); x.fill();
        x.strokeStyle = '#d8701a'; x.lineWidth = s * .04; [-.18, -.04, .1].forEach(sx => { x.beginPath(); x.moveTo(s * sx, -s * .5); x.lineTo(s * sx + s * .04, -s * .4); x.stroke(); }); x.restore(); };
      const draw = () => { if (!Fonds.pose(x, 'prairie', 0, 0, W, H)) { const sky = x.createLinearGradient(0, 0, 0, GY); sky.addColorStop(0, '#8ad8ff'); sky.addColorStop(1, '#e8f8ff'); x.fillStyle = sky; x.fillRect(0, 0, W, H);
        x.fillStyle = '#fff2a0'; x.beginPath(); x.arc(W * .82, H * .18, H * .08, 0, 7); x.fill(); }
        [[.08, .16, .3], [.5, .1, .22], [.86, .24, .26]].forEach(([a, b, c], i) => { const z = W * 1.5; P3.pose(x, 'nuage', ((a * z - dist * (.05 + i * .02)) % z + z) % z - W * .2, H * b, W * c * .8, { alpha: .92 }); });
        if (!Fonds.bande(x, 'b-collines', GY - H * .4, H * .42, dist * .28, W)) { [[.15, '#a8e08a', .52], [.35, '#7acc6a', .66]].forEach(([par, cl, hy]) => { x.fillStyle = cl; x.beginPath(); x.moveTo(0, GY); for (let px = 0; px <= W + 10; px += 10) { const wx = px + dist * par; x.lineTo(px, H * hy + Math.sin(wx / (W * .25)) * H * .06 + Math.sin(wx / (W * .09)) * H * .02); } x.lineTo(W, GY); x.fill(); }); }
        if (!Fonds.bande(x, 'b-sol', GY - (H - GY) * .15, (H - GY) * 1.2, dist, W)) { x.fillStyle = '#d8b070'; x.fillRect(0, GY, W, H - GY); x.fillStyle = '#c89a5a'; for (let i = 0; i < 9; i++) { const px = ((i * W / 6 - dist) % (W * 1.5) + W * 1.5) % (W * 1.5) - W * .2; x.fillRect(px, GY + (H - GY) * .45, W * .06, 3); }
        x.fillStyle = '#6ab84a'; x.fillRect(0, GY - 2, W, 4); }
        obs.forEach(drawObs); x.fillStyle = '#f6c82a'; stars.forEach(s => P3.pose(x, 'etoile', s.x, s.y, H * .085) || star(s.x, s.y, H * .035)); drawCat(cat.y);
        if (!started) { x.fillStyle = '#00000055'; x.fillRect(0, H * .4, W, H * .14); x.fillStyle = '#fff'; x.font = `700 ${Math.round(H * .05)}px Be Vietnam Pro, Segoe UI, system-ui, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('👆 ' + L('tapJump'), W / 2, H * .47, W - 20); } };
      k.frame(t => { const dt = Math.min(.033, last ? (t - last) / 1000 : 0); last = t; if (started && !over && !k.busy()) step(dt); draw(); k.stat(`${u('score')} <b>${score()}</b> · ⭐ ${nstar}`); });
      draw();
    } });
})();
