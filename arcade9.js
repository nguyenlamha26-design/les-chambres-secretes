// Jeux hors ligne, neuvième série : encore du sport. Curling, haltérophilie, cầu lông (badminton) et 110 m haies.
// Code, dessins et règles écrits de zéro. Chaque jeu affiche en haut de l'écran la consigne de l'étape en cours.
(() => {
  'use strict';
  // Pièces 3D (pieces.js) ; sans elles, chaque jeu garde son ancien dessin
  const P3 = window.Pieces || { pose: () => false, dalle: () => false, sol: () => false, bois: () => false, poseEmo: () => false, bille: () => false, url: () => '', emo: e => e, charge() {} };
  const A = window.Arcade; if (!A || !A.kit) return;
  const { add, T, X, beep } = A.kit;
  const S = {
    // Curling
    cuAim: T('① Touche pour choisir la direction', '① Tap to set the direction', '① Chạm để chọn hướng'),
    cuPow: T('② Touche quand la force est dans le VERT', '② Tap when the power is in the GREEN', '② Chạm khi lực ở vùng XANH'),
    cuSweep: T('③ Tape vite pour BALAYER : la pierre glisse plus loin', '③ Tap fast to SWEEP: the stone slides further', '③ Bấm nhanh để QUÉT BĂNG: đá trượt xa hơn'),
    cuBtnAim: T('🎯 Viser', '🎯 Aim', '🎯 Ngắm'), cuBtnPow: T('💪 Lancer', '💪 Throw', '💪 Ném'), cuBtnSweep: T('🧹 Balayer !', '🧹 Sweep!', '🧹 Quét!'),
    cuStone: T('Pierre {n}/6', 'Stone {n}/6', 'Viên {n}/6'), cuOut: T('Sortie !', 'Out!', 'Ra ngoài!'),
    cuTot: T('Points', 'Points', 'Điểm'), cuEnd: T('Tes pierres jaunes : {y} · rouges adverses : −{r}', 'Your yellow stones: {y} · opponent red: −{r}', 'Đá vàng của bạn: {y} · đá đỏ đối thủ: −{r}'),
    // Haltérophilie
    haLift: T('① Tape très vite pour soulever la barre', '① Tap very fast to lift the bar', '① Bấm thật nhanh để nâng tạ'),
    haHold: T('② Garde la barre droite : ◀ ▶ pendant 3 secondes', '② Keep the bar level: ◀ ▶ for 3 seconds', '② Giữ tạ thăng bằng: ◀ ▶ trong 3 giây'),
    haBtn: T('💪 Soulever', '💪 Lift', '💪 Nâng'), haGood: T('Barre validée !', 'Good lift!', 'Cử tạ thành công!'), haFail: T('Barre ratée', 'No lift', 'Cử tạ hỏng'),
    haTry: T('Essai {n}/2', 'Attempt {n}/2', 'Lượt {n}/2'), haBest: T('Meilleure barre', 'Best lift', 'Mức tạ cao nhất'), haTime: T('Trop lent !', 'Too slow!', 'Chậm quá!'),
    // Cầu lông
    clHelp: T('Touche quand le volant passe dans le cercle de ta raquette', 'Tap when the shuttle passes through your racket circle', 'Chạm khi quả cầu bay vào vòng tròn của vợt'),
    clServe: T('Touche pour servir', 'Tap to serve', 'Chạm để giao cầu'), clBtn: T('🏸 Frapper', '🏸 Hit', '🏸 Đánh'),
    clSmash: T('SMASH !', 'SMASH!', 'ĐẬP CẦU!'), clClear: T('Lob', 'Clear', 'Lốp cầu'), clPt: T('Point pour toi', 'Your point', 'Bạn ghi điểm'), clPtC: T('Point pour l’ordi', 'CPU point', 'Máy ghi điểm'),
    clNet: T('Dans le filet', 'Into the net', 'Mắc lưới'), clWin: T('Tu gagnes {a}–{b} !', 'You win {a}–{b}!', 'Bạn thắng {a}–{b}!'), clLose: T('L’ordi gagne {b}–{a}', 'The CPU wins {b}–{a}', 'Máy thắng {b}–{a}'),
    // Haies
    hhHelp: T('Tape vite sur Courir · Saute quand tu es sur le repère jaune avant chaque haie', 'Tap Run fast · Jump when you are on the yellow mark before each hurdle', 'Bấm Chạy thật nhanh · Nhảy khi tới vạch vàng trước mỗi rào'),
    hhRun: T('🏃 Courir', '🏃 Run', '🏃 Chạy'), hhJump: T('🦘 Sauter', '🦘 Jump', '🦘 Nhảy'), hhMarks: T('À vos marques…', 'On your marks…', 'Vào vị trí…'), hhSet: T('Prêts…', 'Set…', 'Sẵn sàng…'),
    hhGo: T('PARTEZ !', 'GO!', 'CHẠY!'), hhFalse: T('Faux départ ! On recommence', 'False start! Again', 'Xuất phát sớm! Làm lại'), hhHit: T('Haie touchée', 'Hurdle hit', 'Chạm rào'),
    hhPlace: T('Classement : {n}/4 en {t}', 'Finished {n}/4 in {t}', 'Về thứ {n}/4 với {t}'), you: T('Toi', 'You', 'Bạn')
  };
  const L = (key, p) => { let s = X(S[key]); if (p) for (const n in p) s = s.split('{' + n + '}').join(p[n]); return s; };
  const TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const canvas = (k, ratio, max = 520) => {
    const cv = k.add('canvas', 'xcv');
    let W = Math.max(260, Math.min(max, k.width() - 24)); const room = Math.max(300, (window.innerHeight || 800) - 250);
    if (W * ratio > room) W = Math.max(240, Math.round(room / ratio));
    const H = Math.round(W * ratio), dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + 'px'; cv.style.height = H + 'px';
    const x = cv.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { cv, x, W, H };
  };
  const loop = (k, fn) => { let last = 0; k.frame(t => { const dt = Math.min(.033, last ? (t - last) / 1000 : 0); last = t; fn(dt); }); };
  const pad = (k, btns) => {
    const row = k.add('div', 'spad');
    btns.forEach(b => { const e = document.createElement('button'); e.type = 'button'; e.className = 'abtn' + (b.gold ? ' gold' : '') + (b.big ? ' skbig' : ''); e.innerHTML = b.label; row.appendChild(e);
      e.addEventListener('pointerdown', ev => { ev.preventDefault(); if (k.busy()) return; if (b.hold) b.hold(true); if (b.tap) b.tap(); });
      ['pointerup', 'pointerleave', 'pointercancel'].forEach(t => e.addEventListener(t, () => { if (b.hold) b.hold(false); }));
      e.addEventListener('contextmenu', ev => ev.preventDefault()); b.el = e; });
    return row;
  };
  const txt = (x, s, px, py, size, col = '#fff', align = 'center', weight = 800) => { x.font = `${weight} ${Math.round(size)}px Be Vietnam Pro, Segoe UI, system-ui, sans-serif`; x.textAlign = align; x.textBaseline = 'middle'; const lw = x.canvas.width / Math.abs(x.getTransform().a || 1) * .95, mw = align === 'center' ? x.measureText(s).width : 0; if (mw > lw) { size *= lw / mw; x.font = `${weight} ${size.toFixed(1)}px Be Vietnam Pro, Segoe UI, system-ui, sans-serif`; } x.lineJoin = 'round'; x.lineWidth = Math.max(2.4, size / 6); const cl = /^#([0-9a-f]{6}|[0-9a-f]{3})/i.exec(col), v = cl ? (cl[1].length === 3 ? [...cl[1]].map(c => c + c) : cl[1].match(/../g)).map(c => parseInt(c, 16)) : [255, 255, 255]; x.strokeStyle = v[0] * .3 + v[1] * .59 + v[2] * .11 < 128 ? '#fffc' : '#000a'; x.strokeText(s, px, py); x.fillStyle = col; x.fillText(s, px, py); };
  // Bandeau de consigne en haut du terrain
  const tipBar = (x, W, H, s) => { if (!s) return; let sz = Math.min(W * .034, H * .04); x.font = `800 ${Math.round(sz)}px Be Vietnam Pro, Segoe UI, system-ui, sans-serif`; const w = x.measureText(s).width; if (w > W * .94) sz *= W * .94 / w; x.fillStyle = '#000a'; x.fillRect(0, 0, W, sz * 2.2); txt(x, s, W / 2, sz * 1.1, sz, '#fff', 'center', 800); };

  // ================= Curling =================
  // 6 pierres jaunes à lancer vers la maison (cible). Trois pierres rouges adverses y sont déjà : les pousser dehors fait gagner.
  // Viser (flèche qui balance), choisir la force (jauge qui monte et descend), puis balayer en tapant vite (moins de frottement).
  add({ id: 'curling', grp: 'sport', c: ['#e8f4ff', '#d83a3a'], name: T('Curling', 'Curling', 'Bi đá trên băng'), best: 'high',
    help: T('Lance 6 pierres jaunes vers la maison (la cible). ① Touche quand la flèche vise bien ; ② touche quand la jauge de force est dans le vert ; ③ pendant que la pierre glisse, tape vite pour balayer : elle va plus loin. À la fin, chaque pierre jaune rapporte selon l’anneau où elle s’arrête (centre 5, puis 3, 2, 1), et chaque pierre rouge adverse restée dans la maison enlève ses points : pousse-les dehors !',
      'Throw 6 yellow stones toward the house (the target). ① Tap when the arrow points the right way; ② tap when the power gauge is in the green; ③ while the stone slides, tap fast to sweep: it goes further. At the end, each yellow stone scores by the ring it stops in (centre 5, then 3, 2, 1), and each red opponent stone left in the house takes points away: knock them out!',
      'Ném 6 viên đá vàng về phía nhà (hồng tâm). ① Chạm khi mũi tên ngắm đúng; ② chạm khi thanh lực ở vùng xanh; ③ khi đá đang trượt, bấm nhanh để quét băng: đá trượt xa hơn. Cuối ván, mỗi viên đá vàng được điểm theo vòng nó dừng lại (tâm 5, rồi 3, 2, 1), còn mỗi viên đá đỏ của đối thủ nằm trong nhà sẽ bị trừ điểm: hãy đẩy chúng ra ngoài!'),
    icon: '<rect x="6" y="6" width="88" height="88" rx="14" fill="#eef8ff"/><circle cx="50" cy="34" r="24" fill="#3a7ae8"/><circle cx="50" cy="34" r="16" fill="#fff"/><circle cx="50" cy="34" r="8" fill="#e84a4a"/><circle cx="50" cy="76" r="11" fill="#9aa0aa"/><circle cx="50" cy="76" r="7" fill="#ffd84a"/><rect x="46" y="64" width="8" height="6" rx="2" fill="#555"/>',
    init(k) {
      const { cv, x, W, H } = canvas(k, 1.25, 470), HX = W / 2, HY = H * .22, R = [W * .05, W * .11, W * .17, W * .23], PTS = [5, 3, 2, 1], SR = W * .033, Y0 = H * .9;
      const A0 = H * .32, VI = Math.sqrt(2 * A0 * (Y0 - HY));
      let phase = 'aim', t = 0, aim = 0, pow = 0, n = 0, over = false, sweepT = -1, msg = null, brooms = 0;
      const stones = [];
      const red = (px, py) => stones.push({ x: px, y: py, vx: 0, vy: 0, red: true, on: true });
      red(HX + (Math.random() - .5) * W * .12, HY + R[1] * (.2 + Math.random() * .6)); red(HX + (Math.random() < .5 ? -1 : 1) * R[2] * .8, HY - R[1] * .4); red(HX + (Math.random() - .5) * W * .2, H * .46);
      let cur = null;
      const ptsOf = s => { if (!s.on) return 0; const d = Math.hypot(s.x - HX, s.y - HY); for (let i = 0; i < 4; i++) if (d < R[i] + SR * .5) return PTS[i]; return 0; };
      const score = () => { let y = 0, r = 0; stones.forEach(s => { const p = ptsOf(s); if (s.red) r += p; else y += p; }); return { y, r, tot: Math.max(0, y - r) }; };
      const main = pad(k, [{ label: L('cuBtnAim'), tap: () => act(), gold: true, big: true }]), btn = main.querySelector('button');
      const setBtn = () => { btn.textContent = L(phase === 'aim' ? 'cuBtnAim' : phase === 'power' ? 'cuBtnPow' : 'cuBtnSweep'); };
      k.key(e => { if (e.key === ' ' || e.key === 'ArrowUp' || e.key === 'Enter') { e.preventDefault(); if (!e.repeat) act(); } });
      cv.addEventListener('pointerdown', e => { e.preventDefault(); act(); });
      function act() {
        if (over || k.busy()) return;
        if (phase === 'aim') { phase = 'power'; t = 0; beep(500, .05, 'triangle', .04); }
        else if (phase === 'power') { phase = 'slide'; const v = VI * (.45 + pow * .8); cur = { x: HX, y: Y0, vx: Math.sin(aim) * v, vy: -Math.cos(aim) * v, red: false, on: true }; stones.push(cur); beep(300, .2, 'sine', .05); }
        else if (phase === 'slide') { sweepT = t; brooms += 1; beep(900 + Math.random() * 200, .02, 'square', .015); }
        setBtn();
      }
      setBtn();
      loop(k, dt => {
        if (!k.busy() && !over) { t += dt; if (msg) { msg.t -= dt; if (msg.t <= 0) msg = null; }
          if (phase === 'aim') aim = Math.sin(t * 1.6) * .2;
          if (phase === 'power') pow = 1 - Math.abs(1 - (t * .8) % 2);
          if (phase === 'slide') {
            const sweeping = t - sweepT < .28;
            let moving = false;
            for (const s of stones) { if (!s.on) continue; const sp = Math.hypot(s.vx, s.vy); if (sp < 1) { s.vx = s.vy = 0; continue; } moving = true;
              const a = (s === cur && sweeping ? A0 * .5 : A0) * dt, f = Math.max(0, sp - a) / sp; s.vx *= f; s.vy *= f; s.x += s.vx * dt; s.y += s.vy * dt;
              if (s.x < SR || s.x > W - SR || s.y < SR * .5 || s.y > H + SR) { s.on = false; s.vx = s.vy = 0; if (!s.red || s === cur) msg = { s: L('cuOut'), t: 1 }; else msg = { s: '👋 ' + L('cuOut'), t: 1 }; beep(220, .15, 'sawtooth', .04); } }
            // chocs entre pierres (masses égales)
            for (let i = 0; i < stones.length; i++) for (let j = i + 1; j < stones.length; j++) { const a = stones[i], b = stones[j]; if (!a.on || !b.on) continue;
              const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy); if (d >= SR * 2 || d === 0) continue;
              const nx = dx / d, ny = dy / d, rel = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny, ov = SR * 2 - d; a.x -= nx * ov / 2; a.y -= ny * ov / 2; b.x += nx * ov / 2; b.y += ny * ov / 2;
              if (rel > 0) { a.vx -= rel * nx * .95; a.vy -= rel * ny * .95; b.vx += rel * nx * .95; b.vy += rel * ny * .95; beep(180 + rel * .5, .06, 'square', .05); } }
            if (!moving) { n++; cur = null; if (n >= 6) { over = true; const sc = score(); k.high(sc.tot); k.later(() => k.end(true, L('cuEnd', { y: sc.y, r: sc.r }) + ' → ' + sc.tot), 600); }
              else { phase = 'aim'; t = 0; setBtn(); } } }
          if (brooms > 0) brooms = Math.max(0, brooms - dt * 3);
        }
        // piste de glace
        if (!Fonds.pose(x, 'curling', 0, 0, W, H)) { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#f4fbff'); g.addColorStop(1, '#dceefa'); x.fillStyle = g; x.fillRect(0, 0, W, H);
        x.fillStyle = '#c8d8e8'; x.fillRect(0, 0, W * .02, H); x.fillRect(W * .98, 0, W * .02, H);
        [['#3a7ae8', 3], ['#fff', 2], ['#e84a4a', 1], ['#fff', 0]].forEach(([c, i]) => { x.fillStyle = c; x.beginPath(); x.arc(HX, HY, R[i], 0, TAU); x.fill(); });
        x.strokeStyle = '#8ab'; x.lineWidth = 1; x.beginPath(); x.moveTo(HX, 0); x.lineTo(HX, H); x.moveTo(0, HY); x.lineTo(W, HY); x.stroke();
        x.strokeStyle = '#e84a4a'; x.lineWidth = 2; x.beginPath(); x.moveTo(0, H * .55); x.lineTo(W, H * .55); x.stroke(); }
        [0, 1, 2, 3].forEach(i => txt(x, String(PTS[i]), HX + R[i] - (i ? (R[i] - R[i - 1]) / 2 : R[0] * .5), HY, W * .026, '#1a2a4a', 'center', 800));
        // pierres
        for (const s of stones) { if (!s.on) continue; x.fillStyle = '#0002'; x.beginPath(); x.arc(s.x + 2, s.y + 3, SR, 0, TAU); x.fill();
          if (P3.pose(x, 'galet', s.x, s.y, SR * 2.1, 0, { col: s.red ? '#ff6a5a' : '#ffd84a', ang: (s.x + s.y) * .02 })) continue; x.fillStyle = '#8a909a'; x.beginPath(); x.arc(s.x, s.y, SR, 0, TAU); x.fill(); x.fillStyle = s.red ? '#e84a4a' : '#ffd84a'; x.beginPath(); x.arc(s.x, s.y, SR * .66, 0, TAU); x.fill();
          x.fillStyle = '#333'; x.fillRect(s.x - SR * .18, s.y - SR * .5, SR * .36, SR * .5);
          const p = ptsOf(s); if (p && phase !== 'slide') txt(x, (s.red ? '−' : '+') + p, s.x + SR * 1.3, s.y - SR, W * .03, s.red ? '#c83a3a' : '#2a8a3a'); }
        // balais devant la pierre qui glisse
        if (cur && cur.on && phase === 'slide') { const sw = Math.sin(t * 30) * SR * (brooms > 0 ? 1 : .2); x.strokeStyle = '#5a3a1a'; x.lineWidth = 3;
          [-1, 1].forEach(sd => { const bx = cur.x + sd * SR * .5 + sw * sd, by = cur.y - SR * 2; x.beginPath(); x.moveTo(bx, by); x.lineTo(bx + sd * SR * 1.5, by + SR * 2.5); x.stroke(); x.fillStyle = '#3a7ae8'; x.fillRect(bx - SR * .6, by - SR * .2, SR * 1.2, SR * .4); }); }
        // flèche de visée et jauge de force
        if (phase === 'aim' || phase === 'power') { const L2 = H * .3; x.setLineDash([8, 6]); x.strokeStyle = '#2a4a8a'; x.lineWidth = 3; x.beginPath(); x.moveTo(HX, Y0); x.lineTo(HX + Math.sin(aim) * L2, Y0 - Math.cos(aim) * L2); x.stroke(); x.setLineDash([]);
          if (!P3.pose(x, 'galet', HX, Y0, SR * 2.1, 0, { col: '#ffd84a' })) { x.fillStyle = '#8a909a'; x.beginPath(); x.arc(HX, Y0, SR, 0, TAU); x.fill(); x.fillStyle = '#ffd84a'; x.beginPath(); x.arc(HX, Y0, SR * .66, 0, TAU); x.fill(); } }
        if (phase === 'power') { const bx = W * .82, by = H * .5, bh = H * .38, bw = W * .07, lo = (.8 - .45) / .8, hi = (1.02 - .45) / .8;
          x.fillStyle = '#0006'; x.fillRect(bx - 3, by - 3, bw + 6, bh + 6); x.fillStyle = '#ff8a6a'; x.fillRect(bx, by, bw, bh);
          x.fillStyle = '#3ae86a'; x.fillRect(bx, by + bh * (1 - hi), bw, bh * (hi - lo)); x.fillStyle = '#fff'; x.fillRect(bx - 6, by + bh * (1 - pow) - 3, bw + 12, 6); }
        tipBar(x, W, H, phase === 'aim' ? L('cuAim') : phase === 'power' ? L('cuPow') : phase === 'slide' ? L('cuSweep') : '');
        if (msg) txt(x, msg.s, W / 2, H * .62, W * .07, '#e84a4a');
        const sc = score(); k.stat(`${L('cuStone', { n: Math.min(6, n + 1) })} · ${L('cuTot')} <b>${sc.tot}</b>`);
      });
    } });

  // ================= Haltérophilie =================
  // Barres de plus en plus lourdes, 2 essais par barre. ① Taper vite pour monter la barre avant la fin du chrono ;
  // ② la garder droite 3 secondes en corrigeant avec ◀ ▶ (elle penche toute seule, de plus en plus fort).
  const KG = [40, 60, 80, 100, 120, 140, 160, 180, 200, 220, 240];
  add({ id: 'halteres', grp: 'sport', c: ['#ffd84a', '#3a3a5a'], name: T('Haltérophilie', 'Weightlifting', 'Cử tạ'), best: 'high', fmt: v => v + ' kg',
    help: T('Soulève des barres de plus en plus lourdes (2 essais par barre). ① Tape très vite sur « Soulever » pour monter la barre au-dessus de la tête avant la fin du chrono. ② La barre penche toute seule : corrige avec ◀ et ▶ (ou les flèches) pour la garder droite pendant 3 secondes. Les trois lampes blanches des juges valident la barre. Ton score est la barre la plus lourde réussie.',
      'Lift heavier and heavier bars (2 attempts per bar). ① Tap “Lift” very fast to raise the bar above your head before time runs out. ② The bar tilts by itself: correct it with ◀ and ▶ (or the arrow keys) to keep it level for 3 seconds. The judges’ three white lights validate the lift. Your score is the heaviest bar you lift.',
      'Nâng các mức tạ ngày càng nặng (mỗi mức 2 lượt). ① Bấm thật nhanh « Nâng » để đưa tạ lên quá đầu trước khi hết giờ. ② Tạ tự nghiêng: chỉnh bằng ◀ và ▶ (hoặc phím mũi tên) để giữ thăng bằng trong 3 giây. Ba đèn trắng của trọng tài là cử tạ thành công. Điểm của bạn là mức tạ nặng nhất nâng được.'),
    icon: '<rect x="6" y="6" width="88" height="88" rx="14" fill="#2a2a4a"/><rect x="14" y="26" width="72" height="5" fill="#ccc"/><rect x="12" y="14" width="8" height="30" rx="2" fill="#e84a4a"/><rect x="80" y="14" width="8" height="30" rx="2" fill="#e84a4a"/><circle cx="50" cy="44" r="7" fill="#f0c8a0"/><path d="M50 51v20M50 71l-10 16M50 71l10 16M50 56l-16-26M50 56l16-26" stroke="#3a7ae8" stroke-width="6" stroke-linecap="round"/>',
    init(k) {
      const { x, W, H } = canvas(k, .78, 560), GY = H * .86, CX = W / 2, SZ = H * .12;
      let wi = 0, tries = 2, best = 0, phase = 'lift', hp = 0, tl = 5, ang = 0, av = 0, hold = 0, push = 0, left = false, right = false, t = 0, msg = null, lights = null, over = false, strain = 0;
      const need = () => .1, fallR = () => .2 + wi * .055, wobble = () => .15 + wi * .09;
      const reset = () => { phase = 'lift'; hp = 0; tl = 5; ang = 0; av = 0; hold = 0; lights = null; };
      const lift = () => { if (over || k.busy() || phase !== 'lift') return; hp = Math.min(1, hp + need()); strain = 1; beep(200 + hp * 300, .03, 'square', .02); if (hp >= 1) { phase = 'hold'; ang = (Math.random() - .5) * .08; beep(700, .1, 'triangle', .05); } };
      const result = ok => { phase = 'res'; lights = ok; msg = { s: L(ok ? 'haGood' : 'haFail'), t: 1.8 };
        if (ok) { best = KG[wi]; k.high(best); beep(880, .25, 'triangle', .06); k.later(() => beep(1100, .3, 'triangle', .05), 160); } else { tries--; beep(140, .4, 'sawtooth', .06); }
        k.later(() => { if (ok) { wi++; tries = 2; } if (wi >= KG.length || tries <= 0) { over = true; k.end(best > 0 ? true : false, `${L('haBest')} : ${best} kg`, false, null); } else reset(); }, 2000); };
      pad(k, [{ label: '◀', hold: v => { left = v; } }, { label: L('haBtn'), tap: lift, gold: true, big: true }, { label: '▶', hold: v => { right = v; } }]);
      k.key(e => { if (e.key === ' ' || e.key === 'ArrowUp') { e.preventDefault(); if (!e.repeat) lift(); } if (e.key === 'ArrowLeft') { e.preventDefault(); left = true; } if (e.key === 'ArrowRight') { e.preventDefault(); right = true; } });
      k.keyup(e => { if (e.key === 'ArrowLeft') left = false; if (e.key === 'ArrowRight') right = false; });
      loop(k, dt => {
        if (!k.busy() && !over) { t += dt; if (msg) { msg.t -= dt; if (msg.t <= 0) msg = null; } strain = Math.max(0, strain - dt * 2);
          if (phase === 'lift') { tl -= dt; hp = Math.max(0, hp - fallR() * dt * (hp > 0 ? 1 : 0)); if (tl <= 0) { msg = { s: L('haTime'), t: 1.2 }; hp = 0; result(false); } }
          else if (phase === 'hold') { hold += dt; push = (right ? 1 : 0) - (left ? 1 : 0);
            av += (Math.sin(t * 1.7 + wi) * wobble() + ang * 2.2 + push * 2.6) * dt; av *= Math.exp(-1.5 * dt); ang += av * dt;
            if (Math.abs(ang) > .45) result(false); else if (hold >= 3) result(true); } }
        // salle et plateau
        if (!Fonds.pose(x, 'halteres', 0, 0, W, H)) { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1a1a3a'); g.addColorStop(.7, '#3a3a6a'); g.addColorStop(1, '#2a2040'); x.fillStyle = g; x.fillRect(0, 0, W, H);
        for (let i = 0; i < 60; i++) { x.fillStyle = ['#e84a6a44', '#4ac8ff44', '#ffd84a44'][i % 3]; x.beginPath(); x.arc((i * 47) % W, H * .12 + (i * 31) % (H * .3), 3, 0, TAU); x.fill(); }
        x.fillStyle = '#b8864a'; x.fillRect(W * .15, GY, W * .7, H * .05); x.fillStyle = '#8a5a2a'; x.fillRect(W * .15, GY + H * .05, W * .7, H * .09); }
        // lampes des juges
        for (let i = 0; i < 3; i++) { x.fillStyle = lights == null ? '#333' : lights ? '#fff' : '#e83a3a'; x.beginPath(); x.arc(W * .4 + i * W * .1, H * .16, W * .025, 0, TAU); x.fill(); if (lights != null) { x.fillStyle = lights ? '#fff4' : '#e83a3a44'; x.beginPath(); x.arc(W * .4 + i * W * .1, H * .16, W * .045, 0, TAU); x.fill(); } }
        // athlète (vue de face) : la barre monte des hanches au-dessus de la tête, flexion au milieu
        const dip = phase === 'lift' ? Math.sin(hp * Math.PI) * SZ * .5 : 0, hipY = GY - SZ * 1.6 + dip, shY = hipY - SZ * 1.1, headY = shY - SZ * .45;
        const barY = phase === 'lift' ? hipY - SZ * .1 - hp * (SZ * 2.1 - dip) : shY - SZ * 1.05, a2 = phase === 'hold' || phase === 'res' ? ang : 0;
        const bw = W * .3, ex = Math.cos(a2) * bw, ey = Math.sin(a2) * bw, tilt = a2 * .3;
        const force = Math.max(strain, phase === 'hold' ? Math.min(1, Math.abs(ang) * 3) : 0), vib = force * Math.sin(t * 60) * SZ * .015;
        const leveur = () => { if (!window.Ames) return false; const fini = lights != null; Ames.ancre(x, CX, GY + 2, SZ * .7); return Ames.corps(x, { cou: [CX + tilt * SZ + vib, shY - SZ * .04], bassin: [CX, hipY], tete: [CX + tilt * SZ * 1.4 + vib, headY - SZ * .1], mG: [CX - ex * .45, barY - ey * .45 + SZ * .08], mD: [CX + ex * .45, barY + ey * .45 + SZ * .08], pG: [CX - SZ * .42, GY - SZ * .24], pD: [CX + SZ * .42, GY - SZ * .24], gG: [CX - SZ * .5, hipY + SZ * .72 - dip * .3], gD: [CX + SZ * .5, hipY + SZ * .72 - dip * .3] }, { qui: 'omar', r: SZ * .42, large: 2, face: true, sG: -1, sD: 1, lb: SZ * .72, haut: '#2f6af0', bas: '#1f3f9a', chaussure: '#f4f4f6', humeur: fini ? (lights ? 'joie' : 'triste') : phase === 'hold' || strain > .1 ? 'effort' : hp > .05 ? 'concentre' : 'neutre' }); };
        const vivant = leveur(), red2 = Math.min(1, strain * .6 + (phase === 'hold' ? Math.abs(ang) * 2 : 0));
        if (!vivant) {
        x.strokeStyle = '#3a7ae8'; x.lineWidth = SZ * .28; x.lineCap = 'round'; x.beginPath();
        x.moveTo(CX - SZ * .3, GY); x.lineTo(CX - SZ * .45, hipY + SZ * .8 - dip * .3); x.lineTo(CX - SZ * .2, hipY); x.moveTo(CX + SZ * .3, GY); x.lineTo(CX + SZ * .45, hipY + SZ * .8 - dip * .3); x.lineTo(CX + SZ * .2, hipY); x.stroke();
        x.strokeStyle = '#2a5ac8'; x.lineWidth = SZ * .55; x.beginPath(); x.moveTo(CX, hipY); x.lineTo(CX + tilt * SZ, shY); x.stroke();
        x.fillStyle = `rgb(${240},${Math.round(200 - red2 * 80)},${Math.round(160 - red2 * 80)})`; x.beginPath(); x.arc(CX + tilt * SZ, headY, SZ * .3, 0, TAU); x.fill();
        x.fillStyle = '#2a1a10'; x.beginPath(); x.arc(CX + tilt * SZ, headY - SZ * .08, SZ * .3, Math.PI, TAU); x.fill();
        x.strokeStyle = '#f0c8a0'; x.lineWidth = SZ * .18; x.beginPath(); x.moveTo(CX - SZ * .35 + tilt * SZ, shY); x.lineTo(CX - ex * .45, barY - ey * .45); x.moveTo(CX + SZ * .35 + tilt * SZ, shY); x.lineTo(CX + ex * .45, barY + ey * .45); x.stroke(); }
        x.strokeStyle = '#ccc'; x.lineWidth = SZ * .1; x.beginPath(); x.moveTo(CX - ex, barY - ey); x.lineTo(CX + ex, barY + ey); x.stroke();
        const ps = 1 + wi * .09; [-1, 1].forEach(sd => { for (let p = 0; p < Math.min(5, 1 + Math.floor(wi / 2)); p++) { const f = .78 + p * .045, px = CX + sd * ex * f, py = barY + sd * ey * f; x.save(); x.translate(px, py); x.rotate(a2); x.fillStyle = ['#e84a4a', '#3a7ae8', '#ffd84a', '#3ac85a', '#eee'][p]; x.fillRect(-SZ * .07, -SZ * .5 * ps, SZ * .14, SZ * ps); x.restore(); } });
        txt(x, KG[wi] ? KG[wi] + ' kg' : '', W * .9, H * .28, W * .05, '#ffd84a', 'right');
        // jauges : chrono de levée, niveau à bulle
        if (phase === 'lift') { x.fillStyle = '#0008'; x.fillRect(W * .06, H * .24, W * .05, H * .5); x.fillStyle = '#3ae86a'; x.fillRect(W * .06, H * .24 + H * .5 * (1 - hp), W * .05, H * .5 * hp); txt(x, '⬆', W * .085, H * .21, W * .04);
          x.fillStyle = '#0008'; x.fillRect(W * .3, H * .1, W * .4, H * .025); x.fillStyle = tl > 1.5 ? '#ffd84a' : '#ff6a6a'; x.fillRect(W * .3, H * .1, W * .4 * Math.max(0, tl / 5), H * .025); }
        if (phase === 'hold') { const bx = W * .25, bw2 = W * .5, by = H * .24; x.fillStyle = '#0008'; x.fillRect(bx, by, bw2, H * .05); x.fillStyle = '#3ae86a55'; x.fillRect(bx + bw2 * .35, by, bw2 * .3, H * .05);
          const ok = Math.abs(ang) < .15; x.fillStyle = ok ? '#3ae86a' : '#ff8a4a'; x.beginPath(); x.arc(bx + bw2 / 2 + clamp(ang / .45, -1, 1) * bw2 / 2, by + H * .025, H * .022, 0, TAU); x.fill();
          txt(x, String(Math.max(1, Math.ceil(3 - hold))), W / 2, H * .36, W * .09, '#ffd84a'); }
        tipBar(x, W, H, phase === 'lift' ? L('haLift') : phase === 'hold' ? L('haHold') : '');
        if (msg) txt(x, msg.s, W / 2, GY + H * .075, W * .06, lights ? '#ffffff' : '#ff8a8a');
        k.stat(`${KG[Math.min(wi, KG.length - 1)]} kg · ${L('haTry', { n: 3 - tries })} · 🏆 <b>${best}</b>`);
      });
    } });

  // ================= Cầu lông (badminton) =================
  // Contre l'ordinateur, en 11 points. Ton joueur court tout seul sous le volant ; il suffit de toucher au bon moment,
  // quand le volant traverse le cercle de la raquette : au centre = smash (dur à rattraper), sinon = lob.
  add({ id: 'caulong', grp: 'sport', levels: true, c: ['#7ae8a8', '#2a8a5a'], name: T('Badminton (cầu lông)', 'Badminton (cầu lông)', 'Cầu lông'),
    help: T('Match en 11 points contre l’ordinateur. Ton joueur (à gauche) court tout seul sous le volant. Touche l’écran ou « Frapper » quand le volant passe dans le cercle de ta raquette : en plein centre (cercle doré) c’est un SMASH, très dur à renvoyer ; un peu à côté, c’est un lob haut. Trop tôt ou trop tard, le volant tombe et l’ordinateur marque. Celui qui marque sert le point suivant.',
      'An 11-point match against the computer. Your player (on the left) runs under the shuttle by himself. Tap the screen or “Hit” when the shuttle passes through your racket circle: dead centre (gold circle) is a SMASH, very hard to return; a bit off is a high clear. Too early or too late, the shuttle drops and the computer scores. Whoever scores serves next.',
      'Trận 11 điểm với máy. Người chơi của bạn (bên trái) tự chạy theo quả cầu. Chạm màn hình hoặc « Đánh » khi cầu bay qua vòng tròn của vợt: đúng tâm (vòng vàng) là ĐẬP CẦU, rất khó đỡ; lệch một chút là lốp cầu cao. Quá sớm hay quá muộn, cầu rơi và máy ghi điểm. Ai ghi điểm thì giao cầu tiếp.'),
    icon: '<rect x="6" y="6" width="88" height="88" rx="14" fill="#c8f0d8"/><rect x="48" y="50" width="4" height="40" fill="#fff"/><path d="M48 50h4" stroke="#333"/><path d="M14 90h72" stroke="#2a8a5a" stroke-width="4"/><path d="M60 22l10 6-4 4z" fill="#fff" stroke="#999"/><ellipse cx="28" cy="40" rx="9" ry="12" fill="none" stroke="#e84a4a" stroke-width="3"/><path d="M32 50l8 14" stroke="#555" stroke-width="3"/>',
    init(k) {
      const { cv, x, W, H } = canvas(k, .6, 820), GY = H * .86, NT = GY - H * .2, HY = GY - H * .31, G = H * 1.25, lv = k.level(), RX = H * .068;
      const CR = W * .055, RET = [[.92, .35], [.96, .55], [.99, .72]][lv], CSM = [.15, .3, .45][lv], CPUREACH = W * [.9, 1.1, 1.3][lv];
      let me = { x: W * .25, sw: 0, tx: W * .25 }, cp = { x: W * .75, sw: 0, tx: W * .75 }, sh = null, sc = [0, 0], server = 0, phase = 'serve', t = 0, msg = null, over = false, cool = 0, last = null, trail = [];
      // trajectoire qui part de (x0, y0) et touche le sol en tx au bout de T secondes
      const shoot = (x0, y0, tx, T, from, kind) => {
        // le volant doit toujours passer au-dessus du filet : on allonge la trajectoire si besoin
        for (let i = 0; i < 12; i++) { const vx = (tx - x0) / T, vy = (GY - y0 - .5 * G * T * T) / T, tn = (W / 2 - x0) / vx; if (tn <= 0 || y0 + vy * tn + .5 * G * tn * tn < NT - H * .03) break; T += .06; }
        sh = { x: x0, y: y0, vx: (tx - x0) / T, vy: (GY - y0 - .5 * G * T * T) / T, from, kind, crossed: false }; last = from; };
      // abscisse où le volant redescend à la hauteur de frappe
      const landX = s => { const a = .5 * G, b = s.vy, c = s.y - HY, d = b * b - 4 * a * c; if (d < 0) return s.x; const tt = (-b + Math.sqrt(d)) / (2 * a); return s.x + s.vx * tt; };
      const serve = who => { phase = 'play'; const p = who === 0 ? me : cp; p.sw = .3; shoot(p.x, HY, who === 0 ? W * (.72 + Math.random() * .15) : W * (.12 + Math.random() * .2), 1.5, who, 'clear'); beep(520, .05, 'triangle', .04); };
      const point = (winner, why) => { sc[winner]++; server = winner; sh = null; phase = 'pt'; msg = { s: why || L(winner === 0 ? 'clPt' : 'clPtC'), t: 1.4 }; beep(winner === 0 ? 760 : 200, .2, winner === 0 ? 'triangle' : 'sawtooth', .05);
        k.later(() => { if (sc[0] >= 11 || sc[1] >= 11) { over = true; k.end(sc[0] > sc[1], sc[0] > sc[1] ? L('clWin', { a: sc[0], b: sc[1] }) : L('clLose', { a: sc[0], b: sc[1] })); } else { phase = 'serve'; me.x = me.tx = W * .25; cp.x = cp.tx = W * .75; if (server === 1) k.later(() => { if (phase === 'serve') serve(1); }, 900); } }, 1500); };
      const hit = () => {
        if (over || k.busy()) return;
        if (phase === 'serve' && server === 0) { serve(0); return; }
        if (phase !== 'play' || cool > 0) return; cool = .35; me.sw = .3;
        if (!sh || sh.from === 0 || sh.x > W / 2) { beep(200, .03, 'square', .02); return; }
        const d = Math.hypot(sh.x - (me.x + RX), sh.y - HY);
        if (d > CR * 1.15) { beep(200, .03, 'square', .02); return; }
        if (d < CR * .38) { shoot(sh.x, sh.y, W * (.82 + Math.random() * .12), .42, 0, 'smash'); msg = { s: L('clSmash'), t: .8 }; beep(980, .12, 'square', .05); }
        else { shoot(sh.x, sh.y, W * (.72 + Math.random() * .2), 1.25, 0, 'clear'); msg = { s: L('clClear'), t: .6 }; beep(640, .08, 'triangle', .05); }
      };
      pad(k, [{ label: L('clBtn'), tap: hit, gold: true, big: true }]);
      cv.state = () => ({ sh, me, cp, phase, sc, HY, CR, W }); // lecture seule, pour les tests
      cv.addEventListener('pointerdown', e => { e.preventDefault(); hit(); });
      k.key(e => { if (e.key === ' ' || e.key === 'ArrowUp' || e.key === 'Enter') { e.preventDefault(); if (!e.repeat) hit(); } });
      if (server === 1) k.later(() => serve(1), 900);
      loop(k, dt => {
        if (!k.busy() && !over) { t += dt; cool = Math.max(0, cool - dt); me.sw = Math.max(0, me.sw - dt); cp.sw = Math.max(0, cp.sw - dt); if (msg) { msg.t -= dt; if (msg.t <= 0) msg = null; }
          if (sh && phase === 'play') {
            const px = sh.x; sh.vy += G * dt; sh.x += sh.vx * dt; sh.y += sh.vy * dt; trail.push({ x: sh.x, y: sh.y, t: .25 });
            if ((px - W / 2) * (sh.x - W / 2) <= 0 && !sh.crossed) { sh.crossed = true; if (sh.y > NT) { sh.vx *= -.2; point(1 - sh.from, L('clNet')); } }
            // déplacements : chacun court vers l'endroit où le volant redescend
            if (sh && sh.vy > -H && sh.from === 1 && sh.crossed) me.tx = clamp(landX(sh) - RX, W * .06, W * .46);
            if (sh && sh.from === 0 && sh.crossed) cp.tx = clamp(landX(sh) + RX, W * .54, W * .94);
            // l'ordinateur frappe quand le volant redescend à sa hauteur
            if (sh && sh.from === 0 && sh.crossed && sh.vy > 0 && sh.y >= HY && !sh.cpuDone) { sh.cpuDone = true;
              const reach = Math.abs(cp.x - RX - sh.x) < CR * 1.6, p = sh.kind === 'smash' ? RET[1] : RET[0];
              if (reach && Math.random() < p) { cp.sw = .3; const sm = Math.random() < CSM; shoot(sh.x, sh.y, sm ? W * (.08 + Math.random() * .14) : W * (.06 + Math.random() * .3), sm ? .5 : 1.3, 1, sm ? 'smash' : 'clear'); beep(sm ? 880 : 560, .06, 'triangle', .04); } }
            if (sh && sh.y >= GY) point(sh.x < W / 2 ? 1 : 0);
          }
          [me, cp].forEach(p => { const sp = (p === cp ? CPUREACH : W * 1.25) * dt; p.x += clamp(p.tx - p.x, -sp, sp); });
          trail.forEach(p => { p.t -= dt; }); trail = trail.filter(p => p.t > 0);
        }
        // salle et terrain
        if (!Fonds.pose(x, 'badminton', 0, 0, W, H)) { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1a2a3a'); g.addColorStop(.6, '#2a4a5a'); g.addColorStop(1, '#1a3a2a'); x.fillStyle = g; x.fillRect(0, 0, W, H);
        for (let i = 0; i < 70; i++) { x.fillStyle = ['#e84a6a44', '#4ac8ff44', '#ffd84a44', '#ffffff22'][i % 4]; x.beginPath(); x.arc((i * 61) % W, H * .12 + (i * 23) % (H * .3), 2.5, 0, TAU); x.fill(); }
        x.fillStyle = '#2a8a5a'; x.fillRect(0, GY, W, H - GY); x.fillStyle = '#fff'; x.fillRect(W * .04, GY, W * .92, 2); x.fillRect(W * .04, GY, 3, H * .03); x.fillRect(W * .96 - 3, GY, 3, H * .03); }
        x.fillStyle = '#ddd'; x.fillRect(W / 2 - 2, NT, 4, GY - NT); x.strokeStyle = '#ffffff88'; x.lineWidth = 1; for (let yy = NT; yy < NT + H * .1; yy += 5) { x.beginPath(); x.moveTo(W / 2 - 3, yy); x.lineTo(W / 2 + 3, yy); x.stroke(); } x.fillStyle = '#fff'; x.fillRect(W / 2 - 4, NT - 2, 8, 4);
        // joueurs
        const player = (p, sd, col) => { const bx = p.x, s = H * .1, jump = p.sw > 0 ? Math.sin(p.sw / .3 * Math.PI) * s * .25 : 0, by = GY - jump, run = Math.sin(t * 14 + bx * .05) * (Math.abs(p.tx - p.x) > 4 ? 1 : 0);
          const joueuse = () => { if (!window.Ames) return false; const q = s * 1.2, va = Math.min(1, Math.abs(p.tx - p.x) / 12), av2 = p.tx < p.x - 2 ? -1 : 1, j = Ames.course(bx, by, q, t * 13 * av2 * sd, p.sw > 0 ? 0 : va, sd), sw = p.sw > 0 ? 1 - p.sw / .3 : 0, frappe = p.sw > 0, moi = p === me;
            const m = frappe ? [bx + sd * q * (-.3 + 1.1 * sw), j.cou[1] - q * (.7 - .5 * sw * sw)] : [bx + sd * q * .42, j.cou[1] - q * .12]; j.mD = m; j.mG = frappe ? [bx + sd * q * .5, j.cou[1] + q * .1] : [bx + sd * q * .5, j.cou[1] + q * .45]; if (frappe) j.pG = [bx - sd * q * .4, by - q * .45];
            const pt = phase === 'pt' && msg, gagn = pt && server === (moi ? 0 : 1); if (gagn) { j.mG = [bx - sd * q * .7, j.cou[1] - q * .66]; }
            Ames.ancre(x, bx, GY + 2, q * .5); if (!Ames.pret(moi ? 'linh' : 'tom')) return false; const ra = frappe ? -1.9 + 2.3 * sw : -1.15, dx = Math.cos(ra) * sd, dy = Math.sin(ra);
            x.strokeStyle = '#4a4f60'; x.lineWidth = q * .07; x.lineCap = 'round'; x.beginPath(); x.moveTo(...m); x.lineTo(m[0] + dx * q * .55, m[1] + dy * q * .55); x.stroke(); x.save(); x.translate(m[0] + dx * q * .82, m[1] + dy * q * .82); x.rotate(Math.atan2(dy, dx)); x.fillStyle = '#ffffff55'; x.beginPath(); x.ellipse(0, 0, q * .3, q * .22, 0, 0, TAU); x.fill(); x.strokeStyle = '#ffffff88'; x.lineWidth = .7; x.beginPath(); for (let i = -2; i <= 2; i++) { x.moveTo(-q * .26, i * q * .07); x.lineTo(q * .26, i * q * .07); x.moveTo(i * q * .1, -q * .18); x.lineTo(i * q * .1, q * .18); } x.stroke(); x.strokeStyle = moi ? '#ffd84a' : '#ff7a5a'; x.lineWidth = q * .06; x.beginPath(); x.ellipse(0, 0, q * .3, q * .22, 0, 0, TAU); x.stroke(); x.restore();
            return Ames.corps(x, j, { qui: moi ? 'linh' : 'tom', id: 'bad' + sd, r: q * .45, dir: sd, haut: col, bas: moi ? '#f4f6ff' : '#2a2f4a', chaussure: '#ffffff', humeur: pt ? (gagn ? 'joie' : 'triste') : frappe ? 'effort' : va > .6 ? 'concentre' : 'neutre' }); };
          if (joueuse()) return;
          x.strokeStyle = col; x.lineWidth = s * .2; x.lineCap = 'round'; x.beginPath();
          x.moveTo(bx, by - s); x.lineTo(bx + run * s * .35, by); x.moveTo(bx, by - s); x.lineTo(bx - run * s * .35, by); x.moveTo(bx, by - s); x.lineTo(bx, by - s * 1.9); x.stroke();
          const sw = p.sw > 0 ? (1 - p.sw / .3) : 0, aA = -Math.PI / 2 - sd * (.9 - sw * 2.2), hx = bx + Math.cos(aA) * s * .7 * (sd > 0 ? 1 : -1) * -1, hy = by - s * 1.75 + Math.sin(aA) * s * .7;
          const ax = bx + sd * s * .4 * (1 - sw), ay = by - s * 2.6 + sw * s * .6;
          x.strokeStyle = '#f0c8a0'; x.lineWidth = s * .14; x.beginPath(); x.moveTo(bx, by - s * 1.75); x.lineTo(ax, ay); x.stroke(); void hx; void hy;
          x.strokeStyle = '#555'; x.lineWidth = 2; x.beginPath(); x.moveTo(ax, ay); x.lineTo(ax + sd * s * .2, ay - s * .35); x.stroke(); x.strokeStyle = '#e84a4a'; x.lineWidth = 2.5; x.beginPath(); x.ellipse(ax + sd * s * .28, ay - s * .5, s * .14, s * .2, sd * .3, 0, TAU); x.stroke();
          x.fillStyle = '#f0c8a0'; x.beginPath(); x.arc(bx, by - s * 2.15, s * .24, 0, TAU); x.fill(); x.fillStyle = '#2a1a10'; x.beginPath(); x.arc(bx, by - s * 2.22, s * .24, Math.PI, TAU); x.fill(); };
        player(me, 1, '#3a7ae8'); player(cp, -1, '#e84a4a');
        // cercle de frappe du joueur
        if (phase === 'play' && sh && sh.from === 1) { const cx2 = me.x + RX, inC = Math.hypot(sh.x - cx2, sh.y - HY) < CR * 1.15;
          x.strokeStyle = inC ? '#3ae86a' : '#ffffff88'; x.lineWidth = 3; x.beginPath(); x.arc(cx2, HY, CR, 0, TAU); x.stroke(); x.strokeStyle = '#ffd84a'; x.lineWidth = 2; x.beginPath(); x.arc(cx2, HY, CR * .38, 0, TAU); x.stroke(); }
        // volant
        trail.forEach(p => { x.fillStyle = `rgba(255,255,255,${p.t * 1.5})`; x.fillRect(p.x - 1, p.y - 1, 2, 2); });
        if (sh) { const a = Math.atan2(sh.vy, sh.vx); x.save(); x.translate(sh.x, sh.y); x.rotate(a); if (P3.pose(x, 'volant', -W * .014, 0, W * .05, W * .05, { ang: -Math.PI / 2 })) x.globalAlpha = 0; x.fillStyle = '#fff'; x.beginPath(); x.moveTo(0, 0); x.lineTo(-W * .025, -W * .01); x.lineTo(-W * .025, W * .01); x.fill(); x.fillStyle = '#e8a03a'; x.beginPath(); x.arc(0, 0, W * .006, 0, TAU); x.fill(); x.restore(); }
        txt(x, `${sc[0]}`, W * .25, H * .2, W * .07, '#7ab8ff'); txt(x, `${sc[1]}`, W * .75, H * .2, W * .07, '#ff8a8a');
        tipBar(x, W, H, phase === 'serve' && server === 0 ? L('clServe') : L('clHelp'));
        if (msg) txt(x, msg.s, W / 2, H * .33, W * .055, '#ffd84a');
        k.stat(`${L('you')} <b>${sc[0]}</b> – <b>${sc[1]}</b> 🤖`);
      });
    } });

  // ================= 110 m haies =================
  // Course contre trois adversaires. Taper vite pour accélérer, sauter sur le repère jaune avant chaque haie.
  // Toucher une haie la renverse et fait perdre de la vitesse. Partir avant le signal = faux départ.
  const HURD = Array.from({ length: 10 }, (_, i) => 13.72 + 9.14 * i);
  add({ id: 'haies', grp: 'sport', levels: true, c: ['#ff8a3a', '#3a5ac8'], name: T('110 m haies', '110 m hurdles', 'Chạy 110 m vượt rào'), best: 'low', fmt: v => (v / 100).toFixed(2) + ' s',
    help: T('Course de 110 m avec 10 haies contre trois adversaires. Attends « PARTEZ ! » (sinon faux départ), puis tape très vite sur « Courir » (ou les flèches ← →) pour prendre de la vitesse. Avant chaque haie, un repère jaune est dessiné sur la piste : appuie sur « Sauter » (ou espace) quand tu passes dessus. Toucher une haie te ralentit beaucoup. Le meilleur temps est gardé.',
      'A 110 m race with 10 hurdles against three opponents. Wait for “GO!” (or it’s a false start), then tap “Run” very fast (or the ← → keys) to build up speed. Before each hurdle a yellow mark is drawn on the track: press “Jump” (or space) as you cross it. Hitting a hurdle slows you down a lot. Your best time is kept.',
      'Chạy 110 m qua 10 rào với ba đối thủ. Chờ « CHẠY! » (nếu không là xuất phát sớm), rồi bấm thật nhanh « Chạy » (hoặc phím ← →) để tăng tốc. Trước mỗi rào có một vạch vàng trên đường chạy: bấm « Nhảy » (hoặc phím cách) khi bạn chạy qua vạch. Chạm rào sẽ bị chậm lại nhiều. Thời gian tốt nhất được lưu lại.'),
    icon: '<rect x="6" y="6" width="88" height="88" rx="14" fill="#ffe0c0"/><rect x="6" y="74" width="88" height="20" fill="#d85a3a"/><path d="M60 50h24M62 50v24M82 50v24" stroke="#fff" stroke-width="4"/><path d="M60 50h24" stroke="#222" stroke-width="4" stroke-dasharray="4 4"/><circle cx="34" cy="26" r="6" fill="#3a5ac8"/><path d="M34 32l-2 18M32 50l-12 6M32 50l14 -4M33 38l-12 -6M33 38l12 4" stroke="#3a5ac8" stroke-width="5" stroke-linecap="round"/>',
    init(k) {
      const { cv, x, W, H } = canvas(k, .55, 820), lv = k.level(), PM = W / 14, LN = [H * .5, H * .62, H * .74, H * .88], ME = 3;
      const TT = [[16.5, 17.5, 18.5], [14.5, 15.2, 16], [13, 13.5, 14]][lv];
      let phase = 'set', t = 0, ct = 0, pos = 0, v = 0, air = -1, over = false, msg = null, fin = null, hits = 0, knocked = new Set(), rtime = 0;
      const cpus = TT.map((T0, i) => { const vmax = 110 / (T0 - 1.1); return { T0, vmax, i, x: 0, done: null, air: [] }; });
      const cpuX = (c, tt) => Math.min(110, c.vmax * (tt - 1.1 * (1 - Math.exp(-tt / 1.1))));
      const run = () => { if (over || k.busy()) return; if (phase === 'set') { if (ct > 1.2) { msg = { s: L('hhFalse'), t: 1.4 }; ct = 0; beep(160, .3, 'sawtooth', .05); } return; } if (phase !== 'race') return; v = Math.min(9.8, v + .6); beep(260, .015, 'square', .015); };
      const jump = () => { if (over || k.busy() || phase !== 'race' || air >= 0) return; air = 0; beep(560, .06, 'triangle', .04); };
      pad(k, [{ label: L('hhRun'), tap: run, gold: true, big: true }, { label: L('hhJump'), tap: jump, big: true }]);
      cv.state = () => ({ phase, pos, v, air, hits: knocked.size }); // lecture seule, pour les tests
      k.key(e => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); if (!e.repeat) run(); } if (e.key === ' ' || e.key === 'ArrowUp') { e.preventDefault(); if (!e.repeat) jump(); } });
      cv.addEventListener('pointerdown', e => { e.preventDefault(); const r = cv.getBoundingClientRect(); if (e.clientX - r.left > r.width / 2) jump(); else run(); });
      const hAt = a => a < 0 || a > .5 ? 0 : Math.sin(a / .5 * Math.PI);
      loop(k, dt => {
        if (!k.busy() && !over) { if (msg) { msg.t -= dt; if (msg.t <= 0) msg = null; }
          if (phase === 'set') { ct += dt; if (ct >= 2.6) { phase = 'race'; t = 0; msg = { s: L('hhGo'), t: .8 }; beep(900, .2, 'square', .06); } }
          else if (phase === 'race' || phase === 'done') { t += dt;
            if (phase === 'race') { v *= Math.exp(-.48 * dt); const p0 = pos; pos += v * dt; if (air >= 0) { air += dt; if (air > .5) air = -1; }
              HURD.forEach((hx, i) => { if (p0 < hx && pos >= hx && !knocked.has(i)) { if (hAt(air) < .45) { knocked.add(i); hits++; v *= .55; msg = { s: L('hhHit'), t: .8 }; beep(140, .15, 'sawtooth', .05); } } });
              if (pos >= 110) { phase = 'done'; rtime = t - (pos - 110) / Math.max(1, v); fin = cpus.filter(c => c.T0 < rtime).length + 1; beep(fin === 1 ? 880 : 520, .3, 'triangle', .06);
                k.later(() => { over = true; const cs = Math.round(rtime * 100); k.end(true, L('hhPlace', { n: fin, t: (cs / 100).toFixed(2) + ' s' }), false, cs); }, 1400); } }
            else { v *= Math.exp(-2 * dt); pos += v * dt; }
            cpus.forEach(c => { c.x = cpuX(c, t); }); } }
        // piste vue de côté, en perspective légère, caméra sur le joueur
        const cam = pos - 3.5, sx = (m, ln) => (m - cam) * PM * (.8 + ln * .07);
        if (!(Fonds.pose(x, 'prairie', 0, 0, W, H) && Fonds.bande(x, 'b-gradins', H * .05, H * .39, cam * PM * .4, W) && Fonds.pose(x, 'piste', 0, H * .425, W, H * .575))) { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#7ac0f0'); g.addColorStop(.38, '#cfe8f8'); g.addColorStop(.4, '#4a8a4a'); g.addColorStop(.44, '#c8503a'); g.addColorStop(1, '#a8402a'); x.fillStyle = g; x.fillRect(0, 0, W, H);
        for (let i = 0; i < 40; i++) { x.fillStyle = ['#e84a4a', '#3a7ae8', '#ffd84a', '#ffffff'][i % 4] + '99'; x.fillRect(((i * 37 - cam * PM * .3) % W + W) % W, H * .3 + (i % 3) * 5, 6, 8); } }
        LN.forEach(ly => { x.fillStyle = '#ffffffaa'; x.fillRect(0, ly + H * .015, W, 2); });
        x.fillStyle = '#fff'; for (const ln of [0, 1, 2, 3]) { const fx = sx(110, ln); if (fx > 0 && fx < W) x.fillRect(fx, LN[ln] - H * .08, 3, H * .1); }
        // repères jaunes (zone d'appel conseillée) dans le couloir du joueur
        HURD.forEach(hx => { const a = sx(hx - 3.2, ME), b = sx(hx - 1.3, ME); if (b > 0 && a < W) { x.fillStyle = '#ffd84acc'; x.fillRect(a, LN[ME] + H * .005, b - a, H * .02); } });
        // haies et coureurs, couloir par couloir (du fond vers l'avant)
        const runner = (px, ln, h, col, ph, label) => { const s = H * (.075 + ln * .008), bx = px, by = LN[ln] - h * s * 1.3;
          if (window.Ames) { const qui = ln === ME ? 'linh' : ['tom', 'aya', 'omar', 'minh'][ln], c0 = cpus[ln], bouge = phase === 'race' || phase === 'end' || (phase !== 'set' && ph > 0) ? (ln === ME ? Math.min(1, v / 5) : 1) : 0, q = s * 1.02, j = Ames.course(bx, by, q, ph, h > .1 ? 0 : bouge), fini = ph / 3.2 >= 110;
            if (h > .1) { j.pD = [bx + q * .95, by - q * .78]; j.gD = [bx + q * .5, by - q * 1.0]; j.pG = [bx - q * .75, by - q * .55]; j.aD = -.6; j.aG = .9; j.cou = [bx + q * .32, j.cou[1] + q * .06]; j.mG = [bx + q * .85, j.cou[1] + q * .35]; j.mD = [bx - q * .4, j.cou[1] + q * .45]; }
            else if (phase === 'set') { j.cou[0] += q * .18; } void c0; Ames.ancre(x, bx, LN[ln] + 2, q * .5);
            if (Ames.corps(x, j, { qui, id: 'haie' + ln, r: q * .45, haut: col, bas: '#23284a', chaussure: '#ffffff', humeur: fini ? 'joie' : phase === 'set' ? 'concentre' : ln === ME && msg && phase === 'race' && msg.t > .3 ? 'surprise' : h > .1 || bouge > .7 ? 'effort' : 'neutre' })) { if (label) txt(x, label, bx, by - q * 3.15, s * .5, '#fff'); return; } }
          x.strokeStyle = col; x.lineWidth = s * .2; x.lineCap = 'round'; x.beginPath();
          if (h > .1) { x.moveTo(bx, by - s); x.lineTo(bx + s * .6, by - s * .9); x.moveTo(bx, by - s); x.lineTo(bx - s * .5, by - s * .5); }
          else { x.moveTo(bx, by - s); x.lineTo(bx + Math.sin(ph) * s * .5, by); x.moveTo(bx, by - s); x.lineTo(bx - Math.sin(ph) * s * .5, by); }
          x.moveTo(bx, by - s); x.lineTo(bx + s * .15, by - s * 1.9); x.moveTo(bx + s * .12, by - s * 1.7); x.lineTo(bx + Math.cos(ph) * s * .5, by - s * 1.2); x.moveTo(bx + s * .12, by - s * 1.7); x.lineTo(bx - Math.cos(ph) * s * .5, by - s * 1.2); x.stroke();
          x.fillStyle = '#6a4a2a'; x.beginPath(); x.arc(bx + s * .2, by - s * 2.15, s * .24, 0, TAU); x.fill(); if (label) txt(x, label, bx, by - s * 2.7, s * .45, '#fff'); };
        [0, 1, 2, 3].forEach(ln => {
          HURD.forEach((hx, i) => { const px = sx(hx, ln); if (px < -20 || px > W + 20) return; const fell = ln === ME ? knocked.has(i) : false, s = H * (.075 + ln * .008), hh = s * 1.1;
            x.strokeStyle = '#fff'; x.lineWidth = 3; x.beginPath(); x.moveTo(px, LN[ln]); x.lineTo(px, LN[ln] - (fell ? hh * .3 : hh)); x.stroke();
            x.strokeStyle = '#222'; x.lineWidth = 5; x.beginPath(); if (fell) { x.moveTo(px, LN[ln] - hh * .3); x.lineTo(px + s * .9, LN[ln] - hh * .15); } else { x.moveTo(px - s * .1, LN[ln] - hh); x.lineTo(px + s * .3, LN[ln] - hh); } x.stroke(); });
          if (ln === ME) runner(sx(pos, ln), ln, hAt(air), '#3a5ac8', pos * 3.2, L('you'));
          else { const c = cpus[ln], hn = HURD.reduce((m, hx) => Math.min(m, Math.abs(c.x - hx + .3)), 99); runner(sx(c.x, ln), ln, phase === 'set' ? 0 : clamp(1 - hn / 2.2, 0, 1) * 1, ['#e84a4a', '#3ac85a', '#a85ae8'][ln], c.x * 3.2, ''); } });
        // vitesse, distance, chrono
        x.fillStyle = '#0006'; x.fillRect(W * .3, H * .1, W * .4, H * .04); x.fillStyle = v > 9.5 ? '#3ae86a' : v > 7 ? '#ffd84a' : '#ff8a4a'; x.fillRect(W * .3, H * .1, W * .4 * v / 9.8, H * .04);
        txt(x, `${Math.min(110, pos).toFixed(0)} m`, W * .25, H * .12, W * .03, '#1a2a4a', 'right', 800); txt(x, `${(phase === 'set' ? 0 : phase === 'done' ? rtime : t).toFixed(2)} s`, W * .75, H * .12, W * .03, '#1a2a4a', 'left', 800);
        tipBar(x, W, H, L('hhHelp'));
        if (phase === 'set') txt(x, ct < 1.2 ? L('hhMarks') : L('hhSet'), W / 2, H * .25, W * .06, '#fff');
        if (msg) txt(x, msg.s, W / 2, H * .25, W * .06, msg.s === L('hhGo') ? '#3ae86a' : '#ffd84a');
        if (fin) txt(x, L('hhPlace', { n: fin, t: rtime.toFixed(2) + ' s' }), W / 2, H * .34, W * .05, '#ffd84a');
        k.stat(`${Math.min(110, pos).toFixed(0)} m · ${(phase === 'set' ? 0 : phase === 'done' ? rtime : t).toFixed(2)} s`);
      });
    } });
})();
