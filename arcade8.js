// Jeux hors ligne, huitième série : beauté et maison. Ranger la chambre, percer les boutons,
// salon de beauté et vernis à ongles. Dessins, règles et code écrits de zéro.
(() => {
  'use strict';
  const A = window.Arcade; if (!A || !A.kit) return;
  const { add, T, X, u, esc, beep, rnd, shuffle } = A.kit;
  const S = {
    b0: T('Armoire', 'Wardrobe', 'Tủ đồ'), b1: T('Étagère', 'Bookshelf', 'Kệ sách'), b2: T('Jouets', 'Toy box', 'Đồ chơi'), b3: T('Poubelle', 'Bin', 'Thùng rác'), b4: T('Évier', 'Sink', 'Bồn rửa'),
    notHere: T('Pas ici ! +3 s', 'Not there! +3 s', 'Không phải chỗ này! +3 giây'), rub: T('Frotte les taches pour les nettoyer', 'Rub the stains to clean them', 'Chà các vết bẩn cho sạch'),
    startRoom: T('Fais glisser chaque objet à sa place', 'Drag each item to where it belongs', 'Kéo từng món đồ về đúng chỗ'), left: T('à ranger', 'left', 'còn lại'), stains: T('taches', 'stains', 'vết bẩn'),
    roomDone: T('Chambre impeccable en {t} !', 'Spotless room in {t}!', 'Phòng sạch bong trong {t}!'),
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
  const tenth = v => (v / 10).toFixed(1).replace('.', A.kit.lang() === 'en' ? '.' : ',') + ' s';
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
  const txt = (x, s, px, py, size, col = '#fff', weight = 800) => { x.font = `${weight} ${Math.round(size)}px sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = Math.max(3, size / 5); x.strokeStyle = '#0009'; x.strokeText(s, px, py); x.fillStyle = col; x.fillText(s, px, py); };
  const ell = (x, a, b, rx, ry, col, rot = 0) => { x.beginPath(); x.ellipse(a, b, rx, ry, rot, 0, TAU); if (col) { x.fillStyle = col; x.fill(); } };
  const stars = n => '★'.repeat(n) + '☆'.repeat(3 - n);
  // Petite rangée de boutons HTML sous le dessin
  const bar = (k, cls) => k.add('div', 'mkbar' + (cls ? ' ' + cls : ''));

  // ================= Ranger la chambre =================
  const ROOM = [['👕', '👖', '🧦', '👗', '🧥', '🧢', '👟'], ['📕', '📘', '📗', '📙', '📓'], ['🧸', '🪀', '🧩', '🚗', '⚽', '🪁', '🎲', '🤖'], ['🍌', '🥤', '📄', '🍬', '🧃', '🥡'], ['🍽️', '🥣', '☕', '🥄', '🍴', '🥛']];
  const BIN = [['🚪', '#c89a6a'], ['📚', '#8ab0d8'], ['🧸', '#f0b8d0'], ['🗑️', '#9ac89a'], ['🚰', '#b8d8e8']];
  add({ id: 'donphong', grp: 'care', c: ['#ffe2b8', '#e88a3a'], levels: true, best: 'low', fmt: tenth, name: T('Ranger la chambre', 'Tidy the room', 'Dọn phòng'), sub: T('chaque chose à sa place', 'everything in its place', 'đồ nào chỗ nấy'),
    help: T('La chambre est en désordre ! Fais glisser chaque objet vers le bon meuble : vêtements dans l’armoire, livres sur l’étagère, jouets dans le coffre, déchets à la poubelle, vaisselle dans l’évier. Une erreur coûte 3 secondes. Aux niveaux 2 et 3, il faut aussi frotter les taches du sol avec le doigt. Le chrono démarre au premier geste : range tout le plus vite possible.',
      'The room is a mess! Drag each item to the right place: clothes in the wardrobe, books on the shelf, toys in the toy box, rubbish in the bin, dishes in the sink. A mistake costs 3 seconds. On levels 2 and 3 you must also rub the stains off the floor with your finger. The clock starts with your first move: tidy up as fast as you can.',
      'Căn phòng bừa bộn quá! Kéo từng món đồ về đúng chỗ: quần áo vào tủ, sách lên kệ, đồ chơi vào thùng, rác vào thùng rác, chén bát vào bồn rửa. Đặt sai bị cộng 3 giây. Ở cấp 2 và 3, còn phải lấy ngón tay chà sạch vết bẩn trên sàn. Đồng hồ chạy từ thao tác đầu tiên: dọn càng nhanh càng tốt.'),
    icon: '<rect x="6" y="8" width="88" height="56" rx="6" fill="#ffe8c8"/><rect x="6" y="56" width="88" height="36" rx="6" fill="#d8a06a"/><path d="M6 66h88M6 78h88" stroke="#b8804a" stroke-width="2"/><rect x="14" y="16" width="26" height="22" rx="3" fill="#bfe4ff" stroke="#fff" stroke-width="3"/><text x="30" y="80" font-size="22" text-anchor="middle">🧦</text><text x="62" y="74" font-size="20" text-anchor="middle">🧸</text><text x="78" y="44" font-size="26" text-anchor="middle">🧹</text><text x="50" y="40" font-size="18" text-anchor="middle">✨</text>',
    init(k) {
      const lv = k.level(), { cv, x, W, H, pt } = canvas(k, 1.1, 560);
      const BT = H * .75, BW = W / 5, SZ = W * [.088, .078, .07][lv], N = [9, 14, 20][lv], NS = [0, 3, 6][lv], FT = H * .2;
      const pool = shuffle(ROOM.flatMap((l, b) => l.map(e => [e, b]))), pick = [];
      for (let b = 0; b < 5; b++) pick.push(pool.find(p => p[1] === b));
      pool.forEach(p => { if (pick.length < N && !pick.includes(p)) pick.push(p); });
      const items = [], spot = () => { let best = null;
        for (let t = 0; t < 40; t++) { const c = [SZ * .7 + rnd(Math.round(W - SZ * 1.4)), FT + SZ * .6 + rnd(Math.round(BT - FT - SZ * 1.3))]; const d = Math.min(99999, ...items.map(o => Math.hypot(o.x - c[0], o.y - c[1])));
          if (!best || d > best[2]) best = [c[0], c[1], d]; if (d > SZ * 1.15) break; }
        return best; };
      pick.forEach(([e, b]) => { const [px, py] = spot(); items.push({ e, b, x: px, y: py, hx: px, hy: py, r: (rnd(70) - 35) * Math.PI / 180, gone: 0, out: false }); });
      const stains = []; for (let i = 0; i < NS; i++) { const [px, py] = spot(); stains.push({ x: px, y: py, r: SZ * (.75 + rnd(5) / 10), d: 1, s: rnd(1000) }); }
      let drag = null, rubbing = false, t0 = 0, pen = 0, over = false, shake = [-1, 0], hover = -1;
      const sparks = [], spark = (px, py, col) => { for (let i = 0; i < 10; i++) { const a = rnd(628) / 100, v = 40 + rnd(80); sparks.push({ x: px, y: py, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: .6, col }); } };
      const elapsed = () => t0 ? (performance.now() - t0) / 1000 + pen : 0;
      const binAt = (px, py) => py >= BT ? Math.min(4, Math.max(0, Math.floor(px / BW))) : -1;
      const start = () => { if (!t0) t0 = performance.now(); };
      const check = () => { if (over || items.some(o => !o.out) || stains.length) return; over = true; const v = Math.round(elapsed() * 10);
        [523, 659, 784, 1047].forEach((f, i) => k.later(() => beep(f, .12, 'triangle', .05), i * 110)); k.later(() => k.end(true, L('roomDone', { t: tenth(v) }), false, v), 700); };
      k.on(cv, 'pointerdown', e => { e.preventDefault(); if (over || k.busy()) return; const [px, py] = pt(e);
        let hit = null; for (let i = items.length - 1; i >= 0; i--) { const o = items[i]; if (!o.out && Math.hypot(o.x - px, o.y - py) < SZ * .62) { hit = o; break; } }
        start(); if (hit) { drag = { o: hit, dx: hit.x - px, dy: hit.y - py }; items.splice(items.indexOf(hit), 1); items.push(hit); beep(520, .03, 'triangle', .03); try { cv.setPointerCapture(e.pointerId); } catch (er) { /* rien */ } }
        else if (py < BT) rubbing = true; });
      k.on(cv, 'pointermove', e => { if (over) return; const [px, py] = pt(e);
        if (drag) { drag.o.x = Math.max(SZ * .4, Math.min(W - SZ * .4, px + drag.dx)); drag.o.y = Math.max(SZ * .4, Math.min(H - SZ * .3, py + drag.dy)); hover = binAt(px, py); return; }
        if (rubbing) for (let i = stains.length - 1; i >= 0; i--) { const s = stains[i], d = Math.hypot(s.x - px, s.y - py); if (d < s.r * 1.1) { s.d -= .045 * (1.15 - d / s.r / 1.1); if (s.d <= 0) { stains.splice(i, 1); spark(s.x, s.y, '#fff6c0'); beep(1200, .08, 'sine', .04); check(); } } } });
      const up = e => { rubbing = false; if (!drag) return; const o = drag.o, [px, py] = pt(e), b = binAt(px, py); drag = null; hover = -1;
        if (b < 0) { o.hx = o.x; o.hy = o.y; return; }
        if (b === o.b) { o.out = true; o.gone = 1; o.x = BW * (b + .5); o.y = BT + (H - BT) * .42; spark(o.x, o.y, '#ffe27a'); beep(880, .06, 'triangle', .05); k.later(() => beep(1320, .07, 'triangle', .04), 60); check(); }
        else { pen += 3; shake = [b, .4]; o.x = o.hx; o.y = o.hy; beep(150, .15, 'sawtooth', .04); k.toast(L('notHere')); } };
      k.on(cv, 'pointerup', up); k.on(cv, 'pointercancel', up);
      const plank = ['#e2b47e', '#d8a872', '#e8bc88'];
      loop(k, dt => {
        // Mur, fenêtre, sol
        const g = x.createLinearGradient(0, 0, 0, FT); g.addColorStop(0, '#ffeeda'); g.addColorStop(1, '#ffe0c0'); x.fillStyle = g; x.fillRect(0, 0, W, FT);
        rr(x, W * .08, FT * .14, W * .22, FT * .72, 6); x.fillStyle = '#bfe6ff'; x.fill(); x.lineWidth = 4; x.strokeStyle = '#fff'; x.stroke(); x.beginPath(); x.moveTo(W * .19, FT * .14); x.lineTo(W * .19, FT * .86); x.stroke();
        rr(x, W * .7, FT * .2, W * .16, FT * .55, 4); x.fillStyle = '#ffb8c8'; x.fill(); emo(x, '🌈', W * .78, FT * .47, FT * .34);
        emo(x, '🛏️', W * .46, FT * .64, FT * .62);
        const ph = (BT - FT) / 7; for (let i = 0; i < 7; i++) { x.fillStyle = plank[i % 3]; x.fillRect(0, FT + i * ph, W, ph + 1); x.fillStyle = '#0000000f'; x.fillRect(0, FT + i * ph, W, 2); }
        ell(x, W / 2, (FT + BT) / 2, W * .3, (BT - FT) * .26, '#f6c8d6aa');
        stains.forEach(s => { x.save(); x.globalAlpha = Math.max(0, s.d) * .8; for (let j = 0; j < 4; j++) ell(x, s.x + Math.cos(s.s + j * 2) * s.r * .35, s.y + Math.sin(s.s + j * 1.7) * s.r * .25, s.r * (.55 + (j % 2) * .2), s.r * (.4 + (j % 3) * .1), '#7a5232'); x.restore(); });
        // Meubles de rangement
        for (let b = 0; b < 5; b++) { const bx = b * BW, sh = shake[0] === b ? Math.sin(shake[1] * 60) * 4 * shake[1] / .4 : 0;
          rr(x, bx + 4 + sh, BT + 4, BW - 8, H - BT - 8, 12); x.fillStyle = BIN[b][1]; x.fill();
          x.lineWidth = hover === b ? 4 : 2; x.strokeStyle = hover === b ? '#fff' : '#0003';
          if (lv === 0 && drag && drag.o.b === b) { x.strokeStyle = '#3ad06a'; x.lineWidth = 4; x.setLineDash([7, 5]); }
          x.stroke(); x.setLineDash([]);
          emo(x, BIN[b][0], bx + BW / 2, BT + (H - BT) * .4, Math.min(BW * .5, (H - BT) * .45));
          x.font = `800 ${Math.round(Math.min(BW * .16, 14))}px sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#2a2030'; x.fillText(L('b' + b), bx + BW / 2, BT + (H - BT) * .82); }
        if (shake[1] > 0) shake[1] = Math.max(0, shake[1] - dt);
        items.forEach(o => { if (o.out) { if (o.gone > 0) { o.gone -= dt * 3; x.save(); x.globalAlpha = Math.max(0, o.gone); emo(x, o.e, o.x, o.y, SZ * o.gone); x.restore(); } return; }
          const big = drag && drag.o === o; x.save(); x.shadowColor = '#0005'; x.shadowBlur = big ? 14 : 5; x.shadowOffsetY = big ? 8 : 3; emo(x, o.e, o.x, o.y, SZ * (big ? 1.25 : 1), big ? 0 : o.r); x.restore(); });
        for (let i = sparks.length - 1; i >= 0; i--) { const p = sparks[i]; p.t -= dt; if (p.t <= 0) { sparks.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; x.globalAlpha = p.t / .6; ell(x, p.x, p.y, 3, 3, p.col); x.globalAlpha = 1; }
        if (!t0) { x.fillStyle = '#0006'; rr(x, W * .1, FT + 8, W * .8, 34, 17); x.fill(); txt(x, L('startRoom'), W / 2, FT + 25, Math.min(16, W * .036)); }
        else if (!items.some(o => !o.out) && stains.length) { x.fillStyle = '#0006'; rr(x, W * .1, FT + 8, W * .8, 34, 17); x.fill(); txt(x, L('rub'), W / 2, FT + 25, Math.min(16, W * .036)); }
        k.stat(`⏱ <b>${tenth(Math.round(elapsed() * 10))}</b> · ${items.filter(o => !o.out).length} ${esc(L('left'))}${NS ? ` · ${stains.length} ${esc(L('stains'))}` : ''}`);
      });
    } });

  // ================= Percer les boutons =================
  const SKIN = ['#ffe0c8', '#f6cfa8', '#e0ac82', '#b87a52'];
  add({ id: 'nanmun', grp: 'care', c: ['#ffd6d0', '#e8607a'], levels: true, best: 'high', name: T('Percer les boutons', 'Pimple popper', 'Nặn mụn'), sub: T('peau toute douce', 'smooth skin', 'da mịn màng'),
    help: T('Des boutons apparaissent sur le visage. Les rouges ne sont pas mûrs : n’y touche pas (−5). Quand une tête blanche apparaît, appuie longtemps dessus : la jauge se remplit. Lâche dans la zone verte pour le percer proprement (+10, et plus en série). Trop tôt, il ne se passe rien ; trop tard, ça laisse une marque (−5). Tu as 60 secondes. Dans la vraie vie, ne perce pas tes boutons : lave ton visage en douceur et demande conseil à un médecin.',
      'Pimples pop up on the face. Red ones are not ready: leave them alone (−5). When a white head appears, press and hold it: the gauge fills up. Let go in the green zone to pop it cleanly (+10, more in a streak). Too early and nothing happens; too late and it leaves a mark (−5). You have 60 seconds. In real life, don’t squeeze your pimples: wash your face gently and ask a doctor for advice.',
      'Mụn mọc trên mặt. Nốt mụn đỏ là chưa chín: đừng đụng vào (−5). Khi mụn có đầu trắng, hãy nhấn giữ: thanh lực sẽ đầy dần. Thả tay đúng vùng xanh để nặn sạch (+10, liên tiếp được thưởng thêm). Thả sớm quá thì không ra; giữ lâu quá sẽ để lại vết thâm (−5). Bạn có 60 giây. Ngoài đời thật, đừng tự nặn mụn nhé: rửa mặt nhẹ nhàng và hỏi ý kiến bác sĩ.'),
    icon: '<ellipse cx="50" cy="54" rx="34" ry="40" fill="#ffe0c8"/><path d="M16 44q2-32 34-32t34 32q-14-14-34-14t-34 14z" fill="#3a2418"/><circle cx="38" cy="50" r="4" fill="#2a2030"/><circle cx="62" cy="50" r="4" fill="#2a2030"/><path d="M40 72q10 7 20 0" stroke="#c0505a" stroke-width="3.5" fill="none" stroke-linecap="round"/><circle cx="30" cy="62" r="5" fill="#f07a7a"/><circle cx="30" cy="62" r="2.2" fill="#fffbe8"/><circle cx="68" cy="36" r="4" fill="#f07a7a"/><circle cx="68" cy="36" r="1.8" fill="#fffbe8"/><circle cx="60" cy="64" r="3.5" fill="#e85a5a"/>',
    init(k) {
      const lv = k.level(), { cv, x, W, H, pt } = canvas(k, 1.1, 480);
      const cx = W / 2, cy = H * .56, rx = W * .34, ry = H * .37, skin = SKIN[rnd(4)];
      const EYE = [[cx - rx * .38, cy - ry * .06], [cx + rx * .38, cy - ry * .06]], MOUTH = [cx, cy + ry * .52];
      const ZONE = [.3, .22, .16][lv], RATE = [.8, 1.05, 1.3][lv], SPAWN = [2, 1.45, 1.05][lv], MAXP = [4, 6, 8][lv], DUR = 60;
      const pimples = [], marks = [], parts = [];
      let t = 0, score = 0, combo = 0, popped = 0, press = null, started = false, over = false, spawnT = 0, blink = 3, msg = '', msgT = 0;
      const say = s => { msg = s; msgT = 1.3; };
      const spot = () => { for (let i = 0; i < 60; i++) { const a = rnd(628) / 100, d = Math.sqrt(rnd(1000) / 1000) * .86, px = cx + Math.cos(a) * rx * d, py = cy + Math.sin(a) * ry * d;
        if (py < cy - ry * .62) continue; if (EYE.some(([ex, ey]) => Math.hypot(px - ex, (py - ey) * 1.3) < rx * .3)) continue; if (Math.hypot(px - MOUTH[0], (py - MOUTH[1]) * 1.6) < rx * .34) continue;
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
      const face = (happy, tt) => {
        const bg = x.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#d8f0ff'); bg.addColorStop(1, '#fff0f6'); x.fillStyle = bg; x.fillRect(0, 0, W, H);
        ell(x, cx, H * 1.02, rx * 1.5, ry * .55, '#7ac0e8'); x.fillStyle = skin; x.fillRect(cx - rx * .3, cy + ry * .7, rx * .6, ry * .4);
        ell(x, cx - rx * .98, cy, rx * .14, ry * .18, skin); ell(x, cx + rx * .98, cy, rx * .14, ry * .18, skin);
        ell(x, cx, cy, rx, ry, skin);
        x.beginPath(); x.ellipse(cx, cy - ry * .1, rx * 1.06, ry * 1.0, 0, Math.PI * 1.03, Math.PI * 1.97); x.quadraticCurveTo(cx + rx * .5, cy - ry * .78, cx, cy - ry * .62); x.quadraticCurveTo(cx - rx * .55, cy - ry * .75, cx - rx * 1.05, cy - ry * .2); x.fillStyle = '#3a2418'; x.fill();
        EYE.forEach(([ex, ey]) => { const b = blink < .12 ? .12 : 1; ell(x, ex, ey, rx * .13, ry * .085 * b, '#fff'); if (b === 1) { ell(x, ex, ey, rx * .07, rx * .07, '#4a2a1a'); ell(x, ex + rx * .025, ey - rx * .025, rx * .022, rx * .022, '#fff'); }
          x.beginPath(); x.moveTo(ex - rx * .15, ey - ry * .17); x.quadraticCurveTo(ex, ey - ry * .23, ex + rx * .15, ey - ry * .16); x.lineWidth = rx * .035; x.strokeStyle = '#3a2418'; x.lineCap = 'round'; x.stroke(); });
        x.beginPath(); x.moveTo(cx, cy + ry * .05); x.quadraticCurveTo(cx - rx * .08, cy + ry * .25, cx + rx * .02, cy + ry * .27); x.lineWidth = rx * .025; x.strokeStyle = '#0003'; x.stroke();
        ell(x, cx - rx * .55, cy + ry * .3, rx * .14, ry * .07, '#ff8a9a40'); ell(x, cx + rx * .55, cy + ry * .3, rx * .14, ry * .07, '#ff8a9a40');
        x.beginPath(); const sm = happy * ry * .1; x.moveTo(MOUTH[0] - rx * .2, MOUTH[1]); x.quadraticCurveTo(MOUTH[0], MOUTH[1] + sm, MOUTH[0] + rx * .2, MOUTH[1]); x.lineWidth = rx * .045; x.strokeStyle = '#c0505a'; x.stroke();
        if (tt) { /* rien */ } };
      loop(k, dt => {
        if (started && !over) { t += dt; spawnT -= dt; if (spawnT <= 0 && pimples.length < MAXP) { spawn(rnd(3) === 0); spawnT = SPAWN * (.7 + rnd(60) / 100); }
          if (t >= DUR) { over = true; press = null; k.high(Math.max(0, score)); const s = Math.max(0, score); k.later(() => k.end(s > 0, L('pimpleEnd', { n: popped, s })), 500); } }
        pimples.forEach(p => { p.age += dt; if (p.grow > 0) p.grow -= dt; if (p.st === 'red' && p.age >= p.ripe) p.st = 'ready'; });
        if (press && pimples.includes(press)) { press.p += RATE * dt; if (press.p > 1) { const p = press; press = null; scar(p); } }
        blink -= dt; if (blink < 0) blink = 2.5 + rnd(30) / 10;
        if (msgT > 0) msgT -= dt;
        face(Math.max(-.6, 1 - pimples.length * .35));
        marks.forEach(m => { m.t -= dt; x.globalAlpha = Math.max(0, Math.min(1, m.t)) * .55; ell(x, m.x, m.y, m.r, m.r * .85, m.col); x.globalAlpha = 1; });
        for (let i = marks.length - 1; i >= 0; i--) if (marks[i].t <= 0) marks.splice(i, 1);
        pimples.forEach(p => { const sw = 1 + (p.grow > 0 ? .25 : 0) + (press === p ? p.p * .25 : 0), r = p.r * sw;
          const g = x.createRadialGradient(p.x, p.y, 0, p.x, p.y, r * 1.6); g.addColorStop(0, p.st === 'red' ? '#e8505a' : '#f47a7a'); g.addColorStop(.6, '#f08a8a90'); g.addColorStop(1, '#f08a8a00'); x.fillStyle = g; x.beginPath(); x.arc(p.x, p.y, r * 1.6, 0, TAU); x.fill();
          if (p.st === 'ready') { const hd = Math.min(1, (p.age - p.ripe) * 2 + .4); ell(x, p.x, p.y - r * .08, r * .5 * hd, r * .45 * hd, '#fffbe6'); ell(x, p.x - r * .15, p.y - r * .25, r * .14, r * .1, '#fff'); }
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
  const MKC = Object.keys(MK), NAMES = ['Lan', 'Mai', 'Hoa', 'Linh', 'Chi', 'Thảo', 'Ngọc', 'Vy', 'An', 'Trang'];
  add({ id: 'trangdiem', grp: 'care', c: ['#ffd6ec', '#c05aa8'], levels: true, best: 'high', name: T('Salon de beauté', 'Beauty salon', 'Làm đẹp'), sub: T('coiffure et maquillage', 'hair and make-up', 'làm tóc, trang điểm'),
    help: T('Cinq clientes viennent au salon, chacune avec ses envies (en haut). Choisis un onglet (coiffure, couleur, fard, rouge à lèvres, blush, accessoire) puis une option : le portrait change aussitôt. Quand tout te semble bon, appuie sur « Terminé ». Chaque envie réalisée rapporte 1 point. Au niveau 1, une coche verte montre les envies déjà réussies.',
      'Five clients come to the salon, each with her own wishes (at the top). Pick a tab (hairstyle, colour, eyeshadow, lipstick, blush, accessory) and then an option: the portrait changes at once. When everything looks right, press “Done”. Each wish granted earns 1 point. On level 1, a green tick shows the wishes already met.',
      'Năm vị khách lần lượt đến tiệm, mỗi người có yêu cầu riêng (ở phía trên). Chọn một mục (kiểu tóc, màu tóc, phấn mắt, son môi, má hồng, phụ kiện) rồi chọn kiểu: chân dung đổi ngay. Khi thấy ổn, bấm « Xong ». Mỗi yêu cầu làm đúng được 1 điểm. Ở cấp 1, dấu tích xanh cho biết yêu cầu nào đã đạt.'),
    icon: '<circle cx="50" cy="50" r="44" fill="#ffe8f4"/><path d="M22 58q-4-42 28-42t28 42q-6-20-28-24-22 4-28 24z" fill="#ff8ac0"/><ellipse cx="50" cy="56" rx="22" ry="26" fill="#ffe0c8"/><path d="M30 42q20-14 40 0" fill="#ff8ac0"/><ellipse cx="41" cy="54" rx="5" ry="3" fill="#b07ae8"/><ellipse cx="59" cy="54" rx="5" ry="3" fill="#b07ae8"/><circle cx="41" cy="56" r="2.4" fill="#2a2030"/><circle cx="59" cy="56" r="2.4" fill="#2a2030"/><ellipse cx="36" cy="64" rx="5" ry="3" fill="#ff7aa070"/><ellipse cx="64" cy="64" rx="5" ry="3" fill="#ff7aa070"/><path d="M43 70q7 5 14 0q-7 2-14 0z" fill="#d81e2a"/><text x="74" y="30" font-size="18" text-anchor="middle">🎀</text>',
    init(k) {
      const lv = k.level(), NW = [2, 3, 4][lv], NC = 5;
      const wishEl = k.add('div', 'mkwish'), { cv, x, W, H } = canvas(k, .95, 420, 400), tabs = bar(k, 'mktabs'), opts = bar(k, 'mkopts'), act = bar(k);
      let ci = 0, cur, wish, cl, tab = 'hs', score = 0, mood = 0, moodT = 0, busy = false;
      const names = shuffle(NAMES.slice());
      const newClient = () => { cl = { name: names[ci % names.length], skin: SKIN[rnd(4)], shirt: ['#7ac0e8', '#ffb86a', '#9ad88a', '#c8a0f0', '#ff9ab8'][rnd(5)] };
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
      const cx = W / 2, fy = H * .47, fw = W * .23, fh = H * .3;
      const draw = tt => {
        const bg = x.createRadialGradient(cx, H * .4, 10, cx, H * .45, W * .7); bg.addColorStop(0, '#fff4fa'); bg.addColorStop(1, '#f6c6e0'); x.fillStyle = bg; x.fillRect(0, 0, W, H);
        x.beginPath(); x.arc(cx, H * .47, W * .44, 0, TAU); x.lineWidth = 10; x.strokeStyle = '#e8c060'; x.stroke(); x.fillStyle = '#e8f6ff'; x.fill();
        for (let i = 0; i < 6; i++) emo(x, '✨', W * (.08 + (i % 3) * .42), H * (.1 + Math.floor(i / 3) * .78) + Math.sin(tt * 2 + i) * 3, W * .045);
        const hc = HC[cur.hc], sk = cl.skin;
        // Cheveux derrière la tête
        x.fillStyle = hc;
        if (cur.hs === 2) { x.beginPath(); x.moveTo(cx - fw * 1.2, fy - fh * .3); x.quadraticCurveTo(cx - fw * 1.45, fy + fh * 1.3, cx - fw * .9, fy + fh * 1.55); x.lineTo(cx + fw * .9, fy + fh * 1.55); x.quadraticCurveTo(cx + fw * 1.45, fy + fh * 1.3, cx + fw * 1.2, fy - fh * .3); x.closePath(); x.fill(); }
        if (cur.hs === 1) { rr(x, cx - fw * 1.22, fy - fh * .6, fw * 2.44, fh * 1.45, fw * .5); x.fill(); }
        if (cur.hs === 3) { x.beginPath(); x.ellipse(cx + fw * 1.1, fy + fh * .3, fw * .32, fh * .75, -.35, 0, TAU); x.fill(); }
        if (cur.hs === 4) { ell(x, cx - fw * .85, fy - fh * .95, fw * .42, fw * .42, hc); ell(x, cx + fw * .85, fy - fh * .95, fw * .42, fw * .42, hc); }
        // Cou, épaules, oreilles, visage
        x.fillStyle = sk; x.fillRect(cx - fw * .3, fy + fh * .75, fw * .6, fh * .55);
        x.beginPath(); x.ellipse(cx, H * .99, fw * 1.75, fh * .55, 0, Math.PI, TAU); x.fillStyle = cl.shirt; x.fill();
        ell(x, cx - fw * .98, fy + fh * .05, fw * .16, fh * .18, sk); ell(x, cx + fw * .98, fy + fh * .05, fw * .16, fh * .18, sk);
        if (cur.ac === 5) [-1, 1].forEach(sg => { ell(x, cx + sg * fw * .98, fy + fh * .3, fw * .07, fw * .07, '#e8c060'); emo(x, '💎', cx + sg * fw * .98, fy + fh * .42, fw * .22); });
        ell(x, cx, fy, fw, fh, sk);
        // Frange et dessus de la tête
        x.fillStyle = hc; x.beginPath(); x.ellipse(cx, fy - fh * .18, fw * 1.08, fh * .92, 0, Math.PI * 1.02, Math.PI * 1.98);
        if (cur.hs === 3 || cur.hs === 4) { x.quadraticCurveTo(cx, fy - fh * .78, cx - fw * 1.07, fy - fh * .28); }
        else if (cur.hs === 0) { x.quadraticCurveTo(cx + fw * .4, fy - fh * .5, cx, fy - fh * .62); x.quadraticCurveTo(cx - fw * .5, fy - fh * .42, cx - fw * 1.07, fy - fh * .2); }
        else { x.lineTo(cx + fw * 1.06, fy + fh * .35); x.quadraticCurveTo(cx + fw * .85, fy - fh * .45, cx + fw * .1, fy - fh * .55); x.quadraticCurveTo(cx - fw * .85, fy - fh * .45, cx - fw * 1.06, fy + fh * .35); }
        x.closePath(); x.fill();
        if (cur.hs === 3) { x.fillStyle = '#ff5aa0'; rr(x, cx + fw * 1.02, fy - fh * .5, fw * .18, fh * .13, 4); x.fill(); }
        // Yeux, fard, sourcils
        const ey = fy - fh * .02, edx = fw * .4, es = MK.es[3][cur.es];
        [-1, 1].forEach(sg => { const ex = cx + sg * edx;
          if (es) { x.globalAlpha = .75; ell(x, ex, ey - fh * .1, fw * .22, fh * .1, es); x.globalAlpha = 1; }
          ell(x, ex, ey, fw * .17, fh * .085, '#fff'); ell(x, ex, ey, fw * .09, fw * .09, '#5a3420'); ell(x, ex, ey, fw * .045, fw * .045, '#1a1010'); ell(x, ex + fw * .03, ey - fw * .03, fw * .025, fw * .025, '#fff');
          x.beginPath(); x.ellipse(ex, ey, fw * .18, fh * .095, 0, Math.PI * 1.05, Math.PI * 1.95); x.lineWidth = 2.4; x.strokeStyle = '#1a1010'; x.stroke();
          x.beginPath(); x.moveTo(ex - fw * .2, ey - fh * .22); x.quadraticCurveTo(ex, ey - fh * .3, ex + fw * .2, ey - fh * .21); x.lineWidth = fw * .05; x.lineCap = 'round'; x.strokeStyle = cur.hc >= 2 ? '#6a4a2a' : '#2a1a14'; x.stroke(); });
        const bl = MK.bl[3][cur.bl]; if (bl) { x.globalAlpha = .45; ell(x, cx - fw * .55, fy + fh * .3, fw * .2, fh * .09, bl); ell(x, cx + fw * .55, fy + fh * .3, fw * .2, fh * .09, bl); x.globalAlpha = 1; }
        x.beginPath(); x.moveTo(cx, fy + fh * .05); x.quadraticCurveTo(cx - fw * .1, fy + fh * .3, cx + fw * .04, fy + fh * .32); x.lineWidth = 2; x.strokeStyle = '#0003'; x.stroke();
        // Bouche (sourit plus si la cliente est contente)
        const my = fy + fh * .55, smile = moodT > 0 ? mood : .3, lc = MK.lp[3][cur.lp];
        x.beginPath(); x.moveTo(cx - fw * .25, my); x.quadraticCurveTo(cx - fw * .1, my - fh * .07, cx, my - fh * .03); x.quadraticCurveTo(cx + fw * .1, my - fh * .07, cx + fw * .25, my);
        x.quadraticCurveTo(cx, my + fh * (.1 + smile * .1), cx - fw * .25, my); x.fillStyle = lc; x.fill();
        if (smile < 0) { x.beginPath(); x.moveTo(cx - fw * .2, my + fh * .04); x.quadraticCurveTo(cx, my - fh * .04, cx + fw * .2, my + fh * .04); x.lineWidth = 2; x.strokeStyle = '#0005'; x.stroke(); }
        // Accessoires
        if (cur.ac === 1) { x.lineWidth = 3.5; x.strokeStyle = '#2a2030'; [-1, 1].forEach(sg => { x.beginPath(); x.arc(cx + sg * edx, ey, fw * .25, 0, TAU); x.stroke(); }); x.beginPath(); x.moveTo(cx - edx + fw * .25, ey); x.lineTo(cx + edx - fw * .25, ey); x.stroke(); }
        if (cur.ac === 2) emo(x, '🎀', cx + fw * .62, fy - fh * .78, fw * .6, .25);
        if (cur.ac === 3) emo(x, '🌺', cx - fw * .85, fy - fh * .55, fw * .5, -.2);
        if (cur.ac === 4) emo(x, '👑', cx, fy - fh * 1.02, fw * .7);
        if (moodT > 0) emo(x, mood > 0 ? '💖' : mood === 0 ? '🙂' : '😕', cx + fw * 1.35, fy - fh * .9, fw * .45);
      };
      loop(k, (dt, tt) => { if (moodT > 0) moodT -= dt; draw(tt); });
      newClient();
    } });

  // ================= Vernis à ongles =================
  const NCOL = ['#ff3a6a', '#ff8ac0', '#b07ae8', '#4a9ae8', '#3ac08a', '#ffb02a', '#e8e8f0', '#2a2030'];
  const NCN = [T('Rouge', 'Red', 'Đỏ'), T('Rose', 'Pink', 'Hồng'), T('Lilas', 'Lilac', 'Tím'), T('Bleu', 'Blue', 'Xanh dương'), T('Menthe', 'Mint', 'Xanh bạc hà'), T('Orange', 'Orange', 'Cam'), T('Nacré', 'Pearl', 'Trắng ngọc'), T('Noir', 'Black', 'Đen')];
  const STK = ['⭐', '❤️', '🌸', '🦋'];
  add({ id: 'sonmong', grp: 'care', c: ['#ffe0ea', '#e83a6a'], levels: true, best: 'high', name: T('Vernis à ongles', 'Nail salon', 'Sơn móng'), sub: T('pinceau et paillettes', 'brush and stickers', 'cọ sơn và hình dán'),
    help: T('Trois clientes, chacune avec son modèle (en haut). Choisis une couleur et peins chaque ongle en frottant dessus avec le doigt : couvre tout l’ongle, sans déborder sur la peau. Le dissolvant efface les bavures. Pour un autocollant, choisis-le puis touche l’ongle. Appuie sur « Terminé » : la couleur couverte, les autocollants et la propreté donnent une note sur 100.',
      'Three clients, each with her own design (at the top). Pick a colour and paint each nail by rubbing it with your finger: cover the whole nail without spilling onto the skin. The remover wipes away smudges. For a sticker, pick it and then tap the nail. Press “Done”: coverage, stickers and neatness give a score out of 100.',
      'Ba vị khách, mỗi người có một mẫu móng riêng (ở phía trên). Chọn màu rồi lấy ngón tay chà lên từng móng để sơn: phủ kín móng, đừng lem ra da. Nước tẩy sẽ lau sạch vết lem. Muốn dán hình, chọn hình rồi chạm vào móng. Bấm « Xong »: độ phủ màu, hình dán và độ gọn gàng cho điểm trên 100.'),
    icon: '<rect x="4" y="4" width="92" height="92" rx="20" fill="#ffe8f0"/><g fill="#f6cfa8"><rect x="18" y="34" width="13" height="44" rx="6.5"/><rect x="34" y="20" width="13" height="58" rx="6.5"/><rect x="50" y="16" width="13" height="62" rx="6.5"/><rect x="66" y="24" width="13" height="54" rx="6.5"/><ellipse cx="48" cy="82" rx="34" ry="14"/></g><g fill="#ff3a6a"><ellipse cx="24.5" cy="40" rx="4.5" ry="6"/><ellipse cx="40.5" cy="26" rx="4.5" ry="6"/><ellipse cx="56.5" cy="22" rx="4.5" ry="6"/><ellipse cx="72.5" cy="30" rx="4.5" ry="6"/></g><text x="84" y="22" font-size="16" text-anchor="middle">💅</text>',
    init(k) {
      const lv = k.level(), NC = 3;
      const wishEl = k.add('div', 'mkwish'), { cv, x, W, H, pt, dpr } = canvas(k, .95, 440, 380), tools = bar(k, 'mkopts nl'), act = bar(k);
      // Main vue de dessus : 5 doigts (pouce à gauche) et leurs ongles
      const PW = W * .3, PY = H * .96, F = [[-.98, .63, -.62, .36], [-.48, .86, -.18, .34], [0, 1, 0, .35], [.48, .9, .17, .33], [.92, .7, .42, .3]];
      const fingers = F.map(([bx, len, ang, wd]) => { const B = [W / 2 + bx * PW * .95, PY - H * .2 - Math.abs(bx) * H * .05], Lf = H * .48 * len, w = W * .1 * wd / .35 * 1.05, d = [Math.sin(ang), -Math.cos(ang)];
        const tip = [B[0] + d[0] * Lf, B[1] + d[1] * Lf], nc = [tip[0] - d[0] * w * .5, tip[1] - d[1] * w * .5];
        const glit = []; for (let g = 0; g < 26; g++) { const a = rnd(628) / 100, r = Math.sqrt(rnd(100) / 100); glit.push([Math.cos(a) * r * .9, Math.sin(a) * r * .9, .6 + rnd(10) / 10, rnd(628) / 100, rnd(3)]); }
        return { B, tip, w, ang, nc, rx: w * .38, ry: w * .6, glit }; });
      const inNail = (f, px, py) => { const dx = px - f.nc[0], dy = py - f.nc[1], c = Math.cos(-f.ang), s = Math.sin(-f.ang), lx = dx * c - dy * s, ly = dx * s + dy * c; return (lx / f.rx) ** 2 + (ly / f.ry) ** 2 <= 1; };
      const segD = (p, a, b) => { const vx = b[0] - a[0], vy = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * vx + (p[1] - a[1]) * vy) / (vx * vx + vy * vy))); return Math.hypot(p[0] - a[0] - vx * t, p[1] - a[1] - vy * t); };
      const onSkin = (px, py) => fingers.some(f => segD([px, py], f.B, f.tip) < f.w / 2) || ((px - W / 2) / (PW * 1.15)) ** 2 + ((py - PY) / (H * .26)) ** 2 <= 1;
      fingers.forEach(f => { f.smp = []; for (let i = -6; i <= 6; i++) for (let j = -7; j <= 7; j++) { const lx = i / 6 * f.rx * .92, ly = j / 7 * f.ry * .92; if ((lx / f.rx) ** 2 + (ly / f.ry) ** 2 > .85) continue;
        const c = Math.cos(f.ang), s = Math.sin(f.ang); f.smp.push({ x: f.nc[0] + lx * c - ly * s, y: f.nc[1] + lx * s + ly * c, c: -1 }); } });
      const paint = document.createElement('canvas'); paint.width = W * dpr; paint.height = H * dpr; const px2 = paint.getContext('2d'); px2.setTransform(dpr, 0, 0, dpr, 0, 0);
      const nailPath = (c, f) => { c.beginPath(); c.ellipse(f.nc[0], f.nc[1], f.rx, f.ry, f.ang, 0, TAU); };
      let ci = 0, total = 0, col = 0, tool = 'p', stk = 0, design, stick, glits, smudges, painting = false, busy = false, warnT = 0, last = null;
      const BR = fingers[2].rx * [.62, .55, .48][lv];
      const newClient = () => {
        const pal = shuffle([0, 1, 2, 3, 4, 5, 6, 7]);
        design = fingers.map((_, i) => ({ c: lv === 0 ? pal[0] : lv === 1 ? pal[i % 2] : pal[[0, 1, 2, 1, 0][i]], s: -1 }));
        const ns = [0, 1, 2][lv]; shuffle([0, 1, 2, 3, 4]).slice(0, ns).forEach(i => { design[i].s = rnd(STK.length); });
        stick = [-1, -1, -1, -1, -1]; glits = [0, 0, 0, 0, 0]; smudges = []; fingers.forEach(f => f.smp.forEach(p => { p.c = -1; })); px2.clearRect(0, 0, W, H); col = design[0].c; tool = 'p'; renderUI(); };
      const renderUI = () => {
        wishEl.innerHTML = `<b>💅 ${esc(L('nailWish'))}</b><span class="nlw">${design.map(d => `<span class="nlm" style="--c:${NCOL[d.c]}">${d.s >= 0 ? STK[d.s] : ''}</span>`).join('')}</span><small>${esc(L('client'))} ${ci + 1}/${NC}</small>`;
        tools.innerHTML = NCOL.map((c, i) => `<button class="abtn sw${tool === 'p' && col === i ? ' on' : ''}" data-c="${i}" title="${esc(X(NCN[i]))}" aria-label="${esc(X(NCN[i]))}"><b class="btl" style="--c:${c}"></b></button>`).join('')
          + `<button class="abtn${tool === 'g' ? ' on' : ''}" data-g>✨ <span>${esc(L('glitter'))}</span></button>`
          + `<button class="abtn${tool === 'r' ? ' on' : ''}" data-r>🧴 <span>${esc(L('remover'))}</span></button>` + (lv ? STK.map((e, i) => `<button class="abtn${tool === 's' && stk === i ? ' on' : ''}" data-s="${i}" title="${esc(L('sticker'))}">${e}</button>`).join('') : '');
        act.innerHTML = `<button class="abtn gold big" data-done>${esc(L('doneB'))}</button>`;
        k.stat(`⭐ <b>${total}</b> · 💅 ${ci + 1}/${NC}`); };
      k.on(tools, 'click', e => { const b = e.target.closest('button'); if (!b || busy) return; beep(560, .03, 'triangle', .03);
        if (b.dataset.c != null) { tool = 'p'; col = +b.dataset.c; } else if (b.dataset.r != null) tool = 'r'; else if (b.dataset.g != null) tool = 'g'; else if (b.dataset.s != null) { tool = 's'; stk = +b.dataset.s; } renderUI(); });
      const brush = (ax, ay) => {
        if (tool === 'r') { for (let i = smudges.length - 1; i >= 0; i--) if (Math.hypot(smudges[i].x - ax, smudges[i].y - ay) < BR * 1.6) smudges.splice(i, 1);
          fingers.forEach(f => { if (!inNail(f, ax, ay)) return; px2.save(); nailPath(px2, f); px2.clip(); px2.globalCompositeOperation = 'destination-out'; ell(px2, ax, ay, BR * 1.3, BR * 1.3, '#000'); px2.restore();
            f.smp.forEach(p => { if (Math.hypot(p.x - ax, p.y - ay) < BR * 1.3) p.c = -1; }); }); return; }
        const f = fingers.find(ff => inNail(ff, ax, ay));
        // Le pinceau peint dans l'ongle ; ce qui dépasse sur la peau fait une bavure
        fingers.forEach(ff => { px2.save(); nailPath(px2, ff); px2.clip(); ell(px2, ax, ay, BR, BR, NCOL[col]); px2.restore(); ff.smp.forEach(p => { if (Math.hypot(p.x - ax, p.y - ay) < BR) p.c = col; }); });
        for (let a = 0; a < 6; a++) { const sx = ax + Math.cos(a) * BR * .9, sy = ay + Math.sin(a) * BR * .9; if (!fingers.some(ff => inNail(ff, sx, sy)) && onSkin(sx, sy)) {
          if (!smudges.some(m => Math.hypot(m.x - sx, m.y - sy) < BR * .5)) { smudges.push({ x: sx, y: sy, c: col }); if (warnT <= 0) { k.toast(L('messy')); warnT = 3; } } } }
        if (f && Math.random() < .3) beep(900 + rnd(300), .02, 'sine', .015); };
      k.on(cv, 'pointerdown', e => { e.preventDefault(); if (busy || k.busy()) return; const [ax, ay] = pt(e);
        if (tool === 's') { const i = fingers.findIndex(f => inNail(f, ax, ay)); if (i >= 0) { stick[i] = stick[i] === stk ? -1 : stk; beep(1000, .06, 'triangle', .04); } return; }
        if (tool === 'g') { const i = fingers.findIndex(f => inNail(f, ax, ay)); if (i >= 0) { glits[i] = 1 - glits[i]; [1400, 1800, 2200].forEach((q, j) => k.later(() => beep(q, .04, 'sine', .025), j * 50)); } return; }
        painting = true; last = [ax, ay]; brush(ax, ay); try { cv.setPointerCapture(e.pointerId); } catch (er) { /* rien */ } });
      k.on(cv, 'pointermove', e => { if (!painting) return; const [ax, ay] = pt(e), d = Math.hypot(ax - last[0], ay - last[1]), n = Math.max(1, Math.ceil(d / (BR * .4)));
        for (let i = 1; i <= n; i++) brush(last[0] + (ax - last[0]) * i / n, last[1] + (ay - last[1]) * i / n); last = [ax, ay]; });
      const stop = () => { painting = false; }; k.on(cv, 'pointerup', stop); k.on(cv, 'pointercancel', stop);
      k.on(act, 'click', e => { if (!e.target.closest('[data-done]') || busy || k.busy()) return; busy = true;
        const cov = fingers.reduce((a, f, i) => a + f.smp.filter(p => p.c === design[i].c).length / f.smp.length, 0) / 5;
        const need = design.filter(d => d.s >= 0).length, okS = design.filter((d, i) => d.s >= 0 && stick[i] === d.s).length, extra = stick.filter((s, i) => s >= 0 && design[i].s < 0).length;
        const sc = Math.max(0, Math.round(cov * (need ? 80 : 100) + (need ? 20 * okS / need : 0) - Math.min(30, smudges.length * 1.5) - extra * 4));
        total += sc; const st = sc >= 85 ? 3 : sc >= 65 ? 2 : sc >= 40 ? 1 : 0; k.toast(`${stars(st)} ${L('nailRes', { s: sc })}`);
        (st >= 2 ? [660, 880, 1175] : [300, 220]).forEach((f, i) => k.later(() => beep(f, .1, 'triangle', .05), i * 110));
        k.later(() => { busy = false; ci++; if (ci >= NC) { k.high(total); k.end(total > 0, L('nailsEnd', { s: total, m: NC * 100 })); return; } newClient(); }, 1800); });
      const skin = SKIN[1 + rnd(2)], mix = (h, t, p) => { const n = v => parseInt(h.substr(v, 2), 16), m = v => parseInt(t.substr(v, 2), 16); return '#' + [1, 3, 5].map(v => Math.round(n(v) + (m(v) - n(v)) * p).toString(16).padStart(2, '0')).join(''); };
      const skL = mix(skin, '#ffffff', .35), skD = mix(skin, '#a05a50', .3), skP = mix(skin, '#ff8a9a', .25);
      // Fond : coussin rose à pois de cœurs, dessiné une seule fois
      const bgc = document.createElement('canvas'); bgc.width = W * dpr; bgc.height = H * dpr; const b2 = bgc.getContext('2d'); b2.setTransform(dpr, 0, 0, dpr, 0, 0);
      { const g = b2.createRadialGradient(W / 2, H * .45, 10, W / 2, H * .5, W * .8); g.addColorStop(0, '#fff2fa'); g.addColorStop(.6, '#ffd0ea'); g.addColorStop(1, '#e8b0f0'); b2.fillStyle = g; b2.fillRect(0, 0, W, H);
        b2.globalAlpha = .35; for (let r = 0; r < 9; r++) for (let c = 0; c < 8; c++) emo(b2, '♥', (c + (r % 2) * .5) * W / 7, r * H / 8 + 10, W * .04); b2.globalAlpha = 1;
        b2.fillStyle = '#ff9ad0'; b2.font = 'bold ' + Math.round(W * .04) + 'px sans-serif';
        rr(b2, W * .03, H * .5, W * .94, H * .56, 34); const cg = b2.createLinearGradient(0, H * .5, 0, H); cg.addColorStop(0, '#ffc2e2'); cg.addColorStop(1, '#f59ad0'); b2.fillStyle = cg; b2.fill();
        rr(b2, W * .055, H * .525, W * .89, H * .5, 28); b2.setLineDash([6, 6]); b2.lineWidth = 2.5; b2.strokeStyle = '#ffffffcc'; b2.stroke(); b2.setLineDash([]);
        for (let i = 0; i < 7; i++) ell(b2, W * (.1 + i * .13), H * .97, W * .02, W * .02, '#ffffff88'); }
      const fingerPath = (c, f, grow = 0) => { const len = Math.hypot(f.tip[0] - f.B[0], f.tip[1] - f.B[1]); c.save(); c.translate(f.B[0], f.B[1]); c.rotate(f.ang); rr(c, -f.w / 2 - grow, -len - grow, f.w + grow * 2, len + f.w * .7 + grow, f.w / 2 + grow); c.restore(); return len; };
      const full = (f, i) => f.smp.filter(p => p.c === design[i].c).length / f.smp.length >= .92;
      loop(k, (dt, tt) => { if (warnT > 0) warnT -= dt;
        x.drawImage(bgc, 0, 0, W, H);
        // Ombre douce de la main
        x.save(); x.shadowColor = '#b0407060'; x.shadowBlur = 18; x.shadowOffsetY = 8; x.fillStyle = skin; ell(x, W / 2, PY, PW * 1.15, H * .26); x.fill(); fingers.forEach(f => { fingerPath(x, f); x.fill(); }); x.restore();
        // Paume
        const pg = x.createRadialGradient(W / 2, PY - H * .05, 4, W / 2, PY, PW * 1.2); pg.addColorStop(0, skL); pg.addColorStop(.7, skin); pg.addColorStop(1, skD); ell(x, W / 2, PY, PW * 1.15, H * .26, pg);
        // Doigts : dégradé en tube, plis des phalanges, bout rosé
        fingers.forEach(f => { const len = Math.hypot(f.tip[0] - f.B[0], f.tip[1] - f.B[1]); x.save(); x.translate(f.B[0], f.B[1]); x.rotate(f.ang);
          const g = x.createLinearGradient(-f.w / 2, 0, f.w / 2, 0); g.addColorStop(0, skD); g.addColorStop(.3, skL); g.addColorStop(.6, skin); g.addColorStop(1, skD);
          rr(x, -f.w / 2, -len, f.w, len + f.w * .7, f.w / 2); x.fillStyle = g; x.fill();
          ell(x, 0, -len + f.w * .35, f.w * .42, f.w * .3, skP + '55');
          x.lineCap = 'round'; x.lineWidth = 1.6; x.strokeStyle = '#8a404030';
          [.42, .66].forEach(q => { x.beginPath(); x.moveTo(-f.w * .22, -len * q); x.quadraticCurveTo(0, -len * q - f.w * .08, f.w * .22, -len * q); x.stroke(); x.beginPath(); x.moveTo(-f.w * .14, -len * q + 4); x.quadraticCurveTo(0, -len * q + 4 - f.w * .05, f.w * .14, -len * q + 4); x.stroke(); });
          x.restore(); });
        // Ongles : lit rosé, lunule, peinture, cuticule, brillance
        fingers.forEach(f => { x.save(); nailPath(x, f); x.clip();
          const ng = x.createLinearGradient(f.nc[0] - f.rx, 0, f.nc[0] + f.rx, 0); ng.addColorStop(0, '#f6c4cc'); ng.addColorStop(.5, '#ffe8ee'); ng.addColorStop(1, '#f0b8c2'); x.fillStyle = ng; x.fill();
          const dx = Math.sin(f.ang), dy = -Math.cos(f.ang); ell(x, f.nc[0] - dx * f.ry * .95, f.nc[1] - dy * f.ry * .95, f.rx * .7, f.ry * .45, '#fff8fa', f.ang); x.restore(); });
        x.drawImage(paint, 0, 0, W, H);
        fingers.forEach((f, i) => { const dx = Math.sin(f.ang), dy = -Math.cos(f.ang);
          if (glits[i]) { x.save(); nailPath(x, f); x.clip(); const c = Math.cos(f.ang), sn = Math.sin(f.ang);
            f.glit.forEach(([lx, ly, sz, ph, kc]) => { const px = f.nc[0] + lx * f.rx * c - ly * f.ry * sn, py = f.nc[1] + lx * f.rx * sn + ly * f.ry * c; x.globalAlpha = .55 + .45 * Math.sin(tt * 4 + ph); ell(x, px, py, sz * f.rx * .09, sz * f.rx * .09, ['#ffffff', '#ffe27a', '#ffc8f0'][kc]); }); x.globalAlpha = 1; x.restore(); }
          x.save(); nailPath(x, f); x.lineWidth = 1.4; x.strokeStyle = '#c07a8a80'; x.stroke(); x.clip();
          x.beginPath(); x.ellipse(f.nc[0] - dx * f.ry * 1.25, f.nc[1] - dy * f.ry * 1.25, f.rx * 1.1, f.ry * .5, f.ang, Math.PI * 1.15, Math.PI * 1.85); x.lineWidth = 2; x.strokeStyle = skD + 'aa'; x.stroke();
          x.save(); x.translate(f.nc[0], f.nc[1]); x.rotate(f.ang); const gl = x.createLinearGradient(-f.rx, 0, 0, 0); gl.addColorStop(0, '#ffffff00'); gl.addColorStop(.6, '#ffffffb0'); gl.addColorStop(1, '#ffffff00');
          x.beginPath(); x.ellipse(-f.rx * .38, -f.ry * .1, f.rx * .16, f.ry * .62, -.08, 0, TAU); x.fillStyle = gl; x.fill(); ell(x, f.rx * .35, -f.ry * .55, f.rx * .1, f.rx * .1, '#ffffffc0'); x.restore(); x.restore();
          if (full(f, i)) { const tw = (Math.sin(tt * 3 + i * 1.3) + 1) / 2; x.globalAlpha = .4 + tw * .6; emo(x, '✨', f.tip[0] + Math.cos(f.ang) * f.w * .45, f.tip[1] - f.w * .05, f.w * (.35 + tw * .15)); x.globalAlpha = 1; } });
        smudges.forEach(m => { x.globalAlpha = .55; ell(x, m.x, m.y, BR * .55, BR * .45, NCOL[m.c]); x.globalAlpha = 1; });
        stick.forEach((s2, i) => { if (s2 >= 0) { x.save(); x.shadowColor = '#0004'; x.shadowBlur = 3; emo(x, STK[s2], fingers[i].nc[0], fingers[i].nc[1], fingers[i].rx * 1.25, fingers[i].ang); x.restore(); } });
        // Flacon décoratif en coin
        x.save(); x.translate(W * .9, H * .13); x.rotate(.18); rr(x, -W * .035, -H * .02, W * .07, H * .075, 8); x.fillStyle = NCOL[col]; x.fill(); x.lineWidth = 2; x.strokeStyle = '#fff'; x.stroke(); rr(x, -W * .018, -H * .06, W * .036, H * .042, 4); x.fillStyle = '#3a2a40'; x.fill(); ell(x, -W * .015, H * .01, W * .008, H * .02, '#ffffff90'); x.restore();
      });
      newClient();
    } });
})();
