// Jeux hors ligne, septième série : le sport. Escrime, tirs au but, patinage artistique, slalom à ski, bowling,
// natation, saut en longueur et đá cầu. Code, dessins et règles écrits de zéro.
(() => {
  'use strict';
  const A = window.Arcade; if (!A || !A.kit) return;
  const { add, T, X, u, beep, rnd } = A.kit;
  const S = {
    you: T('Toi', 'You', 'Bạn'), cpu: T('Ordi', 'CPU', 'Máy'), lunge: T('Fente', 'Lunge', 'Đâm'), parry: T('Parade', 'Parry', 'Đỡ'),
    guard: T('En garde !', 'En garde!', 'Thủ thế!'), allez: T('Allez !', 'Fence!', 'Bắt đầu!'), touchY: T('Touché !', 'Hit!', 'Trúng!'), touchC: T('Touché par l’ordi', 'The CPU hits you', 'Máy đâm trúng bạn'),
    parried: T('Paré !', 'Parried!', 'Đỡ được!'), dbl: T('Coup double : on recommence', 'Double hit: start again', 'Hai bên cùng trúng: đấu lại'),
    shoot: T('À toi de tirer : touche le but là où tu vises', 'Your kick: tap the goal where you aim', 'Bạn sút: chạm vào khung thành chỗ muốn sút'),
    keep: T('À toi de garder : touche le but pour plonger', 'You’re in goal: tap the goal to dive', 'Bạn bắt gôn: chạm vào khung thành để bay người'),
    goal: T('BUT !', 'GOAL!', 'VÀO!'), saved: T('Arrêté !', 'Saved!', 'Cản phá!'), wide: T('À côté !', 'Wide!', 'Ra ngoài!'), sudden: T('Mort subite', 'Sudden death', 'Loạt sút luân lưu'),
    perfect: T('Parfait', 'Perfect', 'Hoàn hảo'), good: T('Bien', 'Good', 'Tốt'), miss: T('Raté', 'Miss', 'Trượt'), combo: T('Combo', 'Combo', 'Combo'), acc: T('Précision', 'Accuracy', 'Độ chính xác'),
    tapLanes: T('Touche la colonne quand la flèche arrive sur la ligne', 'Tap the column when the arrow reaches the line', 'Chạm vào cột khi mũi tên chạm vạch'),
    gate: T('Portes', 'Gates', 'Cổng'), missed: T('Porte ratée : +3 s', 'Missed gate: +3 s', 'Trượt cổng: +3 giây'), crash: T('Chute ! +2 s', 'Crash! +2 s', 'Ngã! +2 giây'), finish: T('Arrivée', 'Finish', 'Về đích'),
    steer: T('Touche à gauche ou à droite pour tourner', 'Touch left or right to turn', 'Chạm bên trái hoặc phải để rẽ'),
    frame: T('Jeu', 'Frame', 'Lượt'), setPos: T('Touche pour choisir la position', 'Tap to set the position', 'Chạm để chọn vị trí'), setAim: T('Touche pour choisir la direction', 'Tap to set the direction', 'Chạm để chọn hướng'),
    bowlHelp: T('Fais glisser pour te placer, puis lance d’un geste vers le haut', 'Drag to set your position, then swipe up to throw', 'Kéo để chọn vị trí, rồi vuốt lên để ném'), strike: T('STRIKE !', 'STRIKE!', 'STRIKE!'), spare: T('SPARE !', 'SPARE!', 'SPARE!'), gutter: T('Rigole…', 'Gutter…', 'Lăn ra rãnh…'), pins: T('{n} quilles', '{n} pins', '{n} ki'),
    left: T('Gauche', 'Left', 'Trái'), right: T('Droite', 'Right', 'Phải'), swimHelp: T('Alterne gauche, droite, gauche… le plus vite possible', 'Alternate left, right, left… as fast as you can', 'Bấm xen kẽ trái, phải, trái… thật nhanh'),
    ready: T('À vos marques…', 'On your marks…', 'Vào vị trí…'), go: T('Partez !', 'Go!', 'Xuất phát!'), place: T('{n}ᵉ place', 'Place {n}', 'Hạng {n}'), wrong: T('Même bras deux fois !', 'Same arm twice!', 'Một tay hai lần!'),
    run: T('Courir', 'Run', 'Chạy'), jump: T('Sauter', 'Jump', 'Nhảy'), jumpHelp: T('Tape vite sur Courir, puis garde Sauter appuyé pour l’angle et lâche avant la planche', 'Tap Run fast, then hold Jump to set the angle and let go before the board', 'Bấm Chạy thật nhanh, rồi giữ Nhảy để chỉnh góc và thả ra trước tấm ván'),
    foul: T('Mordu ! Saut nul', 'Foul! No jump', 'Giẫm vạch! Không tính'), attempt: T('Essai', 'Attempt', 'Lượt'), bestJ: T('Meilleur saut', 'Best jump', 'Cú nhảy tốt nhất'),
    kickHelp: T('Touche le cầu quand il descend près du sol pour le renvoyer en l’air', 'Tap the shuttlecock as it comes down near the ground to kick it back up', 'Chạm vào quả cầu khi nó rơi gần mặt đất để tâng lên'),
    wind: T('Vent', 'Wind', 'Gió'), dropped: T('Le cầu est tombé', 'The shuttlecock fell', 'Cầu rơi mất rồi'), kicks: T('Jongles', 'Kicks', 'Lần tâng')
  };
  const L = (key, p) => { let s = X(S[key]); if (p) for (const n in p) s = s.split('{' + n + '}').join(p[n]); return s; };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const TAU = Math.PI * 2;
  const canvas = (k, ratio, max = 520) => {
    const cv = k.add('canvas', 'xcv');
    let W = Math.max(260, Math.min(max, k.width() - 24)); const room = Math.max(300, (window.innerHeight || 800) - 250);
    if (W * ratio > room) W = Math.max(240, Math.round(room / ratio));
    const H = Math.round(W * ratio), dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + 'px'; cv.style.height = H + 'px';
    const x = cv.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0);
    const pt = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; };
    return { cv, x, W, H, pt };
  };
  const loop = (k, fn) => { let last = 0; k.frame(t => { const dt = Math.min(.033, last ? (t - last) / 1000 : 0); last = t; fn(dt); }); };
  // Rangée de gros boutons sous le terrain. hold : appelé avec true/false (appuyé/relâché), tap : à l'appui.
  const pad = (k, btns) => {
    const row = k.add('div', 'spad');
    btns.forEach(b => { const e = document.createElement('button'); e.type = 'button'; e.className = 'abtn' + (b.gold ? ' gold' : ''); e.innerHTML = b.label; row.appendChild(e);
      e.addEventListener('pointerdown', ev => { ev.preventDefault(); if (k.busy()) return; if (b.hold) b.hold(true); if (b.tap) b.tap(); });
      ['pointerup', 'pointerleave', 'pointercancel'].forEach(t => e.addEventListener(t, () => { if (b.hold) b.hold(false); }));
      e.addEventListener('contextmenu', ev => ev.preventDefault()); b.el = e; });
    return row;
  };
  const txt = (x, s, px, py, size, col = '#fff', align = 'center', weight = 800) => { x.font = `${weight} ${Math.round(size)}px sans-serif`; x.textAlign = align; x.textBaseline = 'middle'; x.lineWidth = Math.max(3, size / 6); x.strokeStyle = '#000a'; x.strokeText(s, px, py); x.fillStyle = col; x.fillText(s, px, py); };
  const tenth = v => (v / 10).toFixed(1).replace('.', A.kit.lang() === 'en' ? '.' : ',') + ' s';

  // ================= Escrime =================
  add({ id: 'escrime', grp: 'sport', c: ['#e8e8f0', '#3a4a8a'], name: T('Escrime', 'Fencing', 'Đấu kiếm'), levels: true,
    help: T('Duel à l’épée en 5 touches. Avance et recule avec ◀ ▶ (ou les flèches). « Fente » attaque : ça touche si l’adversaire est assez près. « Parade » bloque une attaque si tu l’utilises juste au moment où sa lame part ; après une parade réussie, attaque vite pour la riposte. Une fente ratée te laisse sans défense un instant.',
      'Épée duel to 5 hits. Move with ◀ ▶ (or the arrow keys). “Lunge” attacks: it hits if your opponent is close enough. “Parry” blocks an attack if you use it right as their blade comes; after a good parry, attack quickly to riposte. A missed lunge leaves you open for a moment.',
      'Đấu kiếm 5 điểm. Tiến lùi bằng ◀ ▶ (hoặc phím mũi tên). « Đâm » để tấn công: trúng nếu đối thủ đủ gần. « Đỡ » chặn được đòn nếu bấm đúng lúc lưỡi kiếm đối thủ lao tới; đỡ xong hãy đâm ngay để phản đòn. Đâm hụt thì bạn bị hở trong giây lát.'),
    icon: '<rect x="6" y="6" width="88" height="88" rx="14" fill="#3a4a8a"/><rect x="6" y="70" width="88" height="10" fill="#c8c8d0"/><circle cx="30" cy="34" r="8" fill="#fff"/><path d="M30 42v18M30 60l-8 10M30 60l8 10M30 48l14 -2" stroke="#fff" stroke-width="5" stroke-linecap="round"/><circle cx="70" cy="34" r="8" fill="#fff"/><path d="M70 42v18M70 60l-8 10M70 60l8 10M70 48l-14 2" stroke="#fff" stroke-width="5" stroke-linecap="round"/><path d="M44 46L66 52M56 50L34 44" stroke="#ffd84a" stroke-width="2.5"/>',
    init(k) {
      const { x, W, H } = canvas(k, .62, 560), lv = k.level(), CW = [.34, .27, .21][lv], CP = [.3, .5, .7][lv], CR = [.13, .09, .06][lv], CA = [.55, .9, 1.3][lv];
      const PX = 11, sc = W / PX, GY = H * .74, REACH = 2.5;
      const mk = (pos, dir) => ({ pos, dir, st: 'idle', t: 0, w: 0, hit: false, move: 0 });
      let p, c, sy = 0, sc2 = 0, phase = 'guard', pt = 1.2, msg = L('guard'), over = false, keys = { l: 0, r: 0 }, ai = 0, riposte = 0, cpuRip = 0, flash = null;
      const reset = () => { p = mk(3.5, 1); c = mk(7.5, -1); phase = 'guard'; pt = 1.3; msg = L('guard'); riposte = 0; cpuRip = 0; };
      reset();
      const lunge = (f, w) => { if (f.st !== 'idle' && f.st !== 'parry') return; f.st = 'lunge'; f.t = 0; f.w = w; f.hit = false; };
      const parry = f => { if (f.st !== 'idle') return; f.st = 'parry'; f.t = 0; };
      const gap = () => c.pos - p.pos;
      const point = (who, m) => { if (who === 'p') sy++; else if (who === 'c') sc2++; msg = m; flash = who; phase = 'point'; pt = 1.4;
        beep(who === 'p' ? 880 : who === 'c' ? 200 : 440, .25, 'triangle', .06);
        if (sy >= 5 || sc2 >= 5) { over = true; k.later(() => k.end(sy > sc2, `${L('you')} ${sy} – ${sc2} ${L('cpu')}`), 1300); } };
      const parryActive = f => f.st === 'parry' && f.t < .32;
      const strike = (a, d, who) => { // l'attaquant a arrive au bout de sa fente
        if (Math.abs(c.pos - p.pos) > REACH) return;
        if (parryActive(d)) { a.st = 'stun'; a.t = 0; msg = L('parried'); beep(1200, .06, 'square', .04); if (who === 'p') cpuRip = .12; else riposte = .7; return; }
        if (d.st === 'lunge' && d.t >= d.w - .08 && !d.hit) { d.hit = true; point('', L('dbl')); return; }
        point(who, who === 'p' ? L('touchY') : L('touchC'));
      };
      const upd = (f, dt, who, o) => {
        f.t += dt;
        if (f.st === 'lunge') { if (f.t >= f.w && f.t - dt < f.w) { f.pos += f.dir * 1; f.hit = true; strike(f, o, who); } if (f.t >= f.w + .12) { f.st = 'recover'; f.t = 0; } }
        else if (f.st === 'recover') { f.pos -= f.dir * dt * 1.4; if (f.t >= .45) { f.st = 'idle'; f.t = 0; } }
        else if (f.st === 'parry') { if (f.t >= .45) { f.st = 'idle'; f.t = 0; } }
        else if (f.st === 'stun') { if (f.t >= .65) { f.st = 'idle'; f.t = 0; } }
        else if (f.move) f.pos += f.move * 2.3 * dt;
      };
      const pl = () => { if (phase !== 'fight' || over || p.st !== 'idle' && p.st !== 'parry') return; lunge(p, .15);
        if (c.st === 'idle' && gap() < REACH + 1.3 && Math.random() < CP) k.later(() => { if (c.st === 'idle' && phase === 'fight') parry(c); }, CR * 1000); }, pp = () => { if (phase === 'fight' && !over) parry(p); };
      pad(k, [{ label: '◀', hold: v => { keys.l = v; } }, { label: '▶', hold: v => { keys.r = v; } }, { label: '🛡️ ' + L('parry'), tap: pp }, { label: '🗡️ ' + L('lunge'), tap: pl, gold: true }]);
      k.key(e => { if (e.key === 'ArrowLeft') keys.l = 1; else if (e.key === 'ArrowRight') keys.r = 1; else if (e.key === ' ' || e.key === 'ArrowUp') { e.preventDefault(); pl(); } else if (e.key === 'ArrowDown' || e.key === 'Shift') { e.preventDefault(); pp(); } });
      k.keyup(e => { if (e.key === 'ArrowLeft') keys.l = 0; if (e.key === 'ArrowRight') keys.r = 0; });
      const fencer = (f, col) => {
        const bx = f.pos * sc, d = f.dir, lun = f.st === 'lunge' && f.t >= f.w ? 1 : f.st === 'lunge' ? -.3 : 0, s = sc * .9;
        x.strokeStyle = col; x.fillStyle = col; x.lineWidth = Math.max(3, s * .16); x.lineCap = 'round';
        const hip = [bx, GY - s * 1.1], sh = [bx + d * s * .1 * (1 + lun), GY - s * 2], head = [sh[0] + d * s * .05, sh[1] - s * .38];
        x.beginPath(); x.moveTo(...hip); x.lineTo(hip[0] + d * s * (.45 + lun * .55), GY); x.moveTo(...hip); x.lineTo(hip[0] - d * s * .45, GY); x.moveTo(...hip); x.lineTo(...sh);
        const hand = f.st === 'parry' ? [sh[0] + d * s * .45, sh[1] - s * .25] : [sh[0] + d * s * (.55 + lun * .45), sh[1] + s * .15];
        x.lineTo(...hand); x.moveTo(...sh); x.lineTo(sh[0] - d * s * .4, sh[1] - s * .35); x.stroke();
        x.beginPath(); x.arc(head[0], head[1], s * .26, 0, TAU); x.fill(); x.fillStyle = '#223'; x.fillRect(head[0] - s * .14 + d * s * .05, head[1] - s * .1, s * .2, s * .2);
        x.strokeStyle = f.st === 'stun' ? '#ff6a6a' : '#e8e8f0'; x.lineWidth = 2; x.beginPath(); x.moveTo(...hand);
        const tipA = f.st === 'parry' ? -.9 : lun > 0 ? -.05 : -.25; x.lineTo(hand[0] + d * Math.cos(tipA) * s * 1.05, hand[1] + Math.sin(tipA) * s * 1.05); x.stroke();
        if (f.st === 'lunge' && f.t < f.w) { x.fillStyle = '#ffd84a'; x.beginPath(); x.arc(hand[0], hand[1], s * .1, 0, TAU); x.fill(); }
      };
      loop(k, dt => {
        if (!k.busy() && !over) {
          if (phase !== 'fight') { pt -= dt; if (pt <= 0) { if (phase === 'point') { reset(); } else { phase = 'fight'; msg = L('allez'); pt = .8; } } }
          else {
            if (pt > 0) pt -= dt; if (riposte > 0) riposte -= dt;
            p.move = p.st === 'idle' ? (keys.r ? 1 : 0) - (keys.l ? 1 : 0) : 0;
            // ordinateur
            ai -= dt; c.move = 0;
            if (cpuRip > 0) { cpuRip -= dt; if (cpuRip <= 0) lunge(c, .12); }
            else if (c.st === 'idle') {
              const g = gap();
              if ((p.st === 'recover' || p.st === 'stun') && g <= REACH + .2) lunge(c, .12);
              else if (ai <= 0) { ai = .25 + Math.random() * .35;
                if (g <= REACH + .8 && Math.random() < .5 * CA) lunge(c, CW);
                else c.aim = g > 3.2 ? -1 : g < 2.4 ? 1 : (Math.random() < .5 * CA ? -1 : 0); }
              if (c.st === 'idle') c.move = c.aim || 0;
            }
            upd(p, dt, 'p', c); if (phase === 'fight') upd(c, dt, 'c', p);
            p.pos = clamp(p.pos, .6, c.pos - .9); c.pos = clamp(c.pos, p.pos + .9, PX - .6);
          }
        }
        x.fillStyle = '#1a1e2e'; x.fillRect(0, 0, W, H);
        x.fillStyle = '#2a3048'; for (let i = 0; i < 8; i++) x.fillRect(i * W / 8 + 4, H * .18, W / 8 - 8, H * .3);
        x.fillStyle = '#9aa0b0'; x.fillRect(0, GY, W, H * .06); x.fillStyle = '#c8ccd8'; x.fillRect(0, GY, W, 3);
        [1.5, 4, 5.5, 7, 9.5].forEach(m => { x.fillStyle = '#fff6'; x.fillRect(m * sc - 1, GY, 2, H * .06); });
        x.fillStyle = flash === 'p' ? '#3ae86a' : '#253'; x.beginPath(); x.arc(W * .4, H * .09, W * .025, 0, TAU); x.fill();
        x.fillStyle = flash === 'c' ? '#ff4a4a' : '#522'; x.beginPath(); x.arc(W * .6, H * .09, W * .025, 0, TAU); x.fill();
        if (phase !== 'point') flash = null;
        fencer(p, '#f4f4fa'); fencer(c, '#ffd0d0');
        txt(x, `${sy}`, W * .3, H * .09, W * .07, '#7affa0'); txt(x, `${sc2}`, W * .7, H * .09, W * .07, '#ff9a9a');
        txt(x, L('you'), W * .3, H * .17, W * .032, '#fff', 'center', 600); txt(x, L('cpu'), W * .7, H * .17, W * .032, '#fff', 'center', 600);
        if (phase !== 'fight' || pt > 0) txt(x, msg, W / 2, H * .3, W * .055);
        if (riposte > 0) txt(x, '⚡', p.pos * sc, GY - sc * 2.8, W * .05);
        k.stat(`${L('you')} <b>${sy}</b> – <b>${sc2}</b> ${L('cpu')}`);
      });
    } });

  // ================= Tirs au but =================
  add({ id: 'penalty', grp: 'sport', c: ['#3ac85a', '#1a5a2a'], name: T('Tirs au but', 'Penalty Shootout', 'Đá luân lưu'), levels: true,
    help: T('Séance de tirs au but contre l’ordinateur : 5 tirs chacun, puis mort subite. Quand tu tires, touche le but là où tu veux envoyer le ballon (les coins sont durs à arrêter, mais le ballon peut sortir). Quand tu gardes, touche le but pour plonger : avant le tir pour deviner, ou après pour réagir.',
      'Penalty shootout against the computer: 5 kicks each, then sudden death. When you shoot, tap the goal where you want the ball to go (corners are hard to save, but the ball may go wide). When you keep goal, tap the goal to dive: before the kick to guess, or after it to react.',
      'Đá luân lưu với máy: mỗi bên 5 quả, sau đó là loạt sút cân não. Khi sút, chạm vào khung thành chỗ bạn muốn sút (góc chết khó cản nhưng dễ ra ngoài). Khi bắt gôn, chạm vào khung thành để bay người: trước cú sút để đoán, hoặc sau đó để phản xạ.'),
    icon: '<rect x="6" y="6" width="88" height="88" rx="14" fill="#3ac85a"/><rect x="16" y="18" width="68" height="36" fill="none" stroke="#fff" stroke-width="4"/><path d="M16 26h68M16 34h68M16 42h68M28 18v36M40 18v36M52 18v36M64 18v36M76 18v36" stroke="#fff6" stroke-width="1"/><circle cx="50" cy="76" r="10" fill="#fff"/><path d="M50 70l5 4-2 6h-6l-2-6z" fill="#222"/>',
    init(k) {
      const { cv, x, W, H, pt } = canvas(k, .95, 480), lv = k.level();
      const G = { l: W * .14, r: W * .86, t: H * .14, b: H * .46 }, SPOT = [W / 2, H * .86], KH = W * .13;
      const READ = [.25, .42, .58][lv], CPU_ACC = [.6, .72, .82][lv], FLY = [.72, .6, .5][lv];
      let me = [], cp = [], turn = 'shoot', phase = 'wait', t = 0, ball = null, keeper = { x: W / 2, y: G.b - KH * .9, tx: W / 2, ty: G.b - KH * .9, v: 0 }, msg = L('shoot'), over = false, target = null, res = '', resT = 0;
      const inGoal = (px, py) => px > G.l + 4 && px < G.r - 4 && py > G.t + 4 && py < G.b;
      const nextTurn = () => {
        const a = me.filter(Boolean).length, b = cp.filter(Boolean).length, rm = Math.max(0, 5 - me.length), rc = Math.max(0, 5 - cp.length);
        // fin : l'un ne peut plus rattraper l'autre pendant les 5 tirs, ou mort subite à égalité de tirs
        if ((me.length <= 5 && cp.length <= 5 && (a + rm < b || b + rc < a)) || (me.length === cp.length && me.length >= 5 && a !== b)) { over = true; k.later(() => k.end(a > b, `${L('you')} ${a} – ${b} ${L('cpu')}`), 900); return; }
        turn = me.length > cp.length ? 'keep' : 'shoot'; phase = 'wait'; t = 0; ball = null; target = null; keeper = { x: W / 2, y: G.b - KH * .9, tx: W / 2, ty: G.b - KH * .9 };
        msg = (me.length >= 5 && turn === 'shoot' ? L('sudden') + ' · ' : '') + L(turn === 'shoot' ? 'shoot' : 'keep');
        if (turn === 'keep') { const corner = Math.random() < CPU_ACC; let gx = corner ? (Math.random() < .5 ? G.l + W * .08 : G.r - W * .08) + (Math.random() - .5) * W * .08 : W / 2 + (Math.random() - .5) * W * .4, gy = G.t + (G.b - G.t) * (.25 + Math.random() * .6);
          if (Math.random() < .08) gx += (gx < W / 2 ? -1 : 1) * W * .12; target = [gx, gy]; t = 0; phase = 'runup'; }
      };
      const kick = (tx, ty) => { ball = { x0: SPOT[0], y0: SPOT[1], x1: tx, y1: ty, t: 0, dur: turn === 'shoot' ? .55 : FLY }; phase = 'fly'; beep(320, .08, 'triangle', .05); };
      k.on(cv, 'pointerdown', e => { e.preventDefault(); if (over || k.busy()) return; const [px, py] = pt(e);
        if (turn === 'shoot' && phase === 'wait') { if (py > G.b + H * .08) return; const n = W * .035, tx = px + (Math.random() - .5) * 2 * n, ty = py + (Math.random() - .5) * 2 * n;
          kick(tx, ty); const guess = Math.random() < READ ? tx : G.l + Math.random() * (G.r - G.l); keeper.tx = clamp(guess, G.l + KH * .4, G.r - KH * .4); keeper.ty = clamp(ty, G.t + KH * .5, G.b - KH * .9); keeper.delay = .12; }
        else if (turn === 'keep' && (phase === 'runup' || phase === 'fly') && keeper.tx === W / 2 && !keeper.go) { keeper.tx = clamp(px, G.l + KH * .4, G.r - KH * .4); keeper.ty = clamp(py, G.t + KH * .5, G.b - KH * .9); keeper.go = true; keeper.delay = 0; } });
      const resolve = () => { const b = ball, inside = inGoal(b.x1, b.y1), d = Math.hypot(b.x1 - keeper.x, b.y1 - (keeper.y + KH * .3)), sv = inside && d < KH * 1.05;
        const scored = inside && !sv; (turn === 'shoot' ? me : cp).push(scored); res = scored ? L('goal') : sv ? L('saved') : L('wide'); resT = 1.3; phase = 'result';
        beep(scored ? (turn === 'shoot' ? 880 : 200) : (turn === 'shoot' ? 200 : 880), .3, 'triangle', .06); k.later(nextTurn, 1300); };
      loop(k, dt => {
        if (!k.busy() && !over) { t += dt; if (resT > 0) resT -= dt;
          if (phase === 'runup' && t > .9) kick(...target);
          if (phase === 'fly') { ball.t += dt / ball.dur; if (keeper.delay > 0) keeper.delay -= dt; if (ball.t >= 1) { ball.t = 1; resolve(); } }
          if (!(keeper.delay > 0)) { const sp = W * 1.6 * dt, dx = keeper.tx - keeper.x, dy = keeper.ty - keeper.y, dd = Math.hypot(dx, dy); if (dd > 1) { const m = Math.min(1, sp / dd); keeper.x += dx * m; keeper.y += dy * m; } } }
        x.fillStyle = '#2a9a4a'; x.fillRect(0, 0, W, H); for (let i = 0; i < 6; i++) { x.fillStyle = i % 2 ? '#2fa652' : '#289446'; x.fillRect(0, H * .48 + i * H * .09, W, H * .09); }
        x.fillStyle = '#1a6a32'; x.fillRect(0, 0, W, G.t - 6); x.fillStyle = '#fff'; x.fillRect(0, G.b, W, 3);
        x.strokeStyle = '#fff5'; x.lineWidth = 1; for (let i = G.l; i <= G.r; i += W * .035) { x.beginPath(); x.moveTo(i, G.t); x.lineTo(i, G.b); x.stroke(); } for (let j = G.t; j <= G.b; j += W * .035) { x.beginPath(); x.moveTo(G.l, j); x.lineTo(G.r, j); x.stroke(); }
        x.strokeStyle = '#fff'; x.lineWidth = W * .018; x.beginPath(); x.moveTo(G.l, G.b); x.lineTo(G.l, G.t); x.lineTo(G.r, G.t); x.lineTo(G.r, G.b); x.stroke();
        // gardien
        const kx = keeper.x, ky = keeper.y, tilt = clamp((keeper.x - W / 2) / (W * .35), -1, 1);
        x.save(); x.translate(kx, ky + KH * .5); x.rotate(tilt * 1.1); x.fillStyle = turn === 'keep' ? '#ffd84a' : '#e8503a';
        x.fillRect(-KH * .22, -KH * .5, KH * .44, KH * .8); x.beginPath(); x.arc(0, -KH * .68, KH * .17, 0, TAU); x.fillStyle = '#f0c8a0'; x.fill();
        x.strokeStyle = turn === 'keep' ? '#ffd84a' : '#e8503a'; x.lineWidth = KH * .14; x.lineCap = 'round'; x.beginPath(); x.moveTo(-KH * .2, -KH * .4); x.lineTo(-KH * .55, -KH * .85); x.moveTo(KH * .2, -KH * .4); x.lineTo(KH * .55, -KH * .85); x.moveTo(-KH * .12, KH * .3); x.lineTo(-KH * .2, KH * .7); x.moveTo(KH * .12, KH * .3); x.lineTo(KH * .2, KH * .7); x.stroke(); x.restore();
        // tireur (quand l'ordi tire)
        if (turn === 'keep' && phase === 'runup') { const r = clamp(t / .9, 0, 1), sx = SPOT[0] - W * .18 * (1 - r), sy = SPOT[1] + H * .1 * (1 - r); x.fillStyle = '#3a6ae8'; x.fillRect(sx - 10, sy - 34, 20, 26); x.fillStyle = '#f0c8a0'; x.beginPath(); x.arc(sx, sy - 42, 8, 0, TAU); x.fill(); }
        // ballon
        let bx = SPOT[0], by = SPOT[1], br = W * .035;
        if (ball) { const p = ball.t, arc = Math.sin(p * Math.PI) * H * .08; bx = ball.x0 + (ball.x1 - ball.x0) * p; by = ball.y0 + (ball.y1 - ball.y0) * p - arc; br = W * (.035 - p * .014); }
        x.fillStyle = '#0003'; x.beginPath(); x.ellipse(bx, ball ? ball.y0 + (ball.y1 - ball.y0) * ball.t : by + br, br, br * .35, 0, 0, TAU); x.fill();
        x.fillStyle = '#fff'; x.beginPath(); x.arc(bx, by, br, 0, TAU); x.fill(); x.fillStyle = '#222'; x.beginPath(); x.arc(bx, by, br * .38, 0, TAU); x.fill();
        // tableau
        const dots = (arr, y, lab) => { txt(x, lab, W * .05, y, W * .032, '#fff', 'left', 700); for (let i = 0; i < Math.max(5, arr.length); i++) { const cx = W * .25 + i * W * .07; x.fillStyle = arr[i] === undefined ? '#fff3' : arr[i] ? '#3ae86a' : '#e84a4a'; x.beginPath(); x.arc(cx, y, W * .018, 0, TAU); x.fill(); } };
        dots(me, H * .04, L('you')); dots(cp, H * .09, L('cpu'));
        if (resT > 0) txt(x, res, W / 2, H * .62, W * .1, res === L('goal') ? '#ffd84a' : '#fff');
        else if (!over && (phase === 'wait' || phase === 'runup')) txt(x, msg, W / 2, H * .62, W * .036, '#fff', 'center', 700);
        k.stat(`${L('you')} <b>${me.filter(Boolean).length}</b> – <b>${cp.filter(Boolean).length}</b> ${L('cpu')}`);
      });
    } });

  // ================= Patinage artistique (sauts) =================
  // Programme libre de 7 sauts. Pour chaque saut : choix du type (T, S, Lo, F, Lz, A) et du nombre de tours.
  // Un seul bouton : maintenu = élan (la jauge de force monte puis redescend), relâché = appel ;
  // en l'air, maintenu = bras serrés (la rotation accélère), relâché = bras ouverts (la rotation freine).
  // Les tours effectués doivent correspondre au saut annoncé ; la carre au moment de l'appel compte aussi.
  const JUMPS = [
    { c: 'T', n: T('Boucle piquée', 'Toe loop', 'Toe loop'), v: [.4, 1.3, 4.2, 9.5], edge: 0, w: 1 },
    { c: 'S', n: T('Salchow', 'Salchow', 'Salchow'), v: [.4, 1.3, 4.3, 9.7], edge: -1, w: .1 },
    { c: 'Lo', n: T('Boucle', 'Loop', 'Loop'), v: [.5, 1.7, 4.9, 10.5], edge: 1, w: .1 },
    { c: 'F', n: T('Flip', 'Flip', 'Flip'), v: [.5, 1.8, 5.3, 11], edge: -1, w: .45 },
    { c: 'Lz', n: T('Lutz', 'Lutz', 'Lutz'), v: [.6, 2.1, 5.9, 11.5], edge: 1, w: .55 },
    { c: 'A', n: T('Axel', 'Axel', 'Axel'), v: [1.1, 3.3, 8, 12.5], edge: 1, w: .1, half: 1 }
  ];
  const SK = {
    skHelp: T('Choisis le saut et le nombre de tours, puis garde le bouton appuyé pour l’élan', 'Pick the jump and the number of turns, then hold the button to build up speed', 'Chọn kiểu nhảy và số vòng, rồi giữ nút để lấy đà'),
    skAir: T('Garde appuyé pour tourner, lâche pour ouvrir les bras avant de retomber', 'Hold to spin, let go to open your arms before landing', 'Giữ để xoay, thả ra để mở tay trước khi tiếp băng'),
    skBtn: T('Élan · Saut', 'Glide · Jump', 'Lấy đà · Nhảy'), skBtnAir: T('Tourner', 'Spin', 'Xoay'),
    force: T('Force', 'Force', 'Lực bật'), edgeOut: T('carre extérieure', 'outside edge', 'cạnh ngoài'), edgeIn: T('carre intérieure', 'inside edge', 'cạnh trong'), edgeAny: T('toutes carres', 'any edge', 'cạnh nào cũng được'),
    clean: T('Propre !', 'Clean!', 'Đẹp!'), under: T('Sous-rotation', 'Under-rotated', 'Thiếu vòng'), down: T('Saut déclassé', 'Downgraded', 'Bị hạ bậc'), fall: T('Chute', 'Fall', 'Ngã'), wrongEdge: T('Mauvaise carre', 'Wrong edge', 'Sai cạnh'),
    still: T('Bras encore serrés : chute', 'Arms still in: fall', 'Chưa mở tay: ngã'), repeat: T('Répétition : saut non compté', 'Repeated jump: not counted', 'Lặp lại: không tính điểm'),
    jumpN: T('Saut {n}/7', 'Jump {n}/7', 'Bước nhảy {n}/7'), tes: T('Note technique', 'Technical score', 'Điểm kỹ thuật'), turns: T('tours', 'turns', 'vòng')
  };
  for (const k2 in SK) S[k2] = SK[k2];
  add({ id: 'skate', grp: 'sport', c: ['#bfe8ff', '#7a5ae8'], name: T('Patinage artistique', 'Figure Skating', 'Trượt băng nghệ thuật'), best: 'high', fmt: v => (v / 100).toFixed(2),
    help: T('Programme libre de 7 sauts, noté comme en compétition. Avant chaque saut, choisis le type (T boucle piquée, S Salchow, Lo boucle, F flip, Lz Lutz, A Axel) et le nombre de tours (1 à 4 ; l’Axel compte un demi-tour de plus). Garde le gros bouton appuyé : la jauge de force monte puis redescend, lâche au sommet pour sauter haut. Au moment de lâcher, la carre doit être la bonne (extérieure pour Lo, Lz et A, intérieure pour S et F ; la boucle piquée accepte tout) : regarde l’indicateur de carre qui bascule. En l’air, garde appuyé pour serrer les bras et tourner vite, puis lâche pour ouvrir les bras et freiner avant de retomber, sinon c’est la chute. Il faut faire le bon nombre de tours : un quart de tour en moins = sous-rotation, un demi-tour en moins = saut déclassé, trop de tours = chute. Un même saut compte au plus deux fois.',
      'Free skate of 7 jumps, scored like a competition. Before each jump, pick the type (T toe loop, S Salchow, Lo loop, F flip, Lz Lutz, A Axel) and the number of turns (1 to 4; the Axel has an extra half turn). Hold the big button: the force gauge rises then falls, let go at the top to jump high. When you let go, the edge must be right (outside for Lo, Lz and A, inside for S and F; the toe loop accepts any): watch the edge indicator rock back and forth. In the air, hold to pull your arms in and spin fast, then let go to open your arms and slow down before landing, otherwise you fall. You must do the right number of turns: a quarter short = under-rotated, half a turn short = downgraded, too many turns = fall. The same jump counts at most twice.',
      'Bài tự do gồm 7 bước nhảy, chấm điểm như thi đấu. Trước mỗi lần nhảy, chọn kiểu (T toe loop, S Salchow, Lo loop, F flip, Lz Lutz, A Axel) và số vòng (1 đến 4; Axel có thêm nửa vòng). Giữ nút lớn: thanh lực bật tăng lên rồi giảm xuống, thả ra ở đỉnh để bật cao. Lúc thả, cạnh lưỡi giày phải đúng (cạnh ngoài cho Lo, Lz và A, cạnh trong cho S và F; toe loop cạnh nào cũng được): hãy nhìn chỉ báo cạnh đang nghiêng qua lại. Trên không, giữ nút để khép tay và xoay nhanh, rồi thả ra để mở tay và giảm tốc trước khi tiếp băng, nếu không sẽ ngã. Phải xoay đúng số vòng: thiếu một phần tư vòng = thiếu vòng, thiếu nửa vòng = bị hạ bậc, xoay quá = ngã. Mỗi bước nhảy chỉ được tính tối đa hai lần.'),
    icon: '<rect x="6" y="6" width="88" height="88" rx="14" fill="#dff2ff"/><ellipse cx="50" cy="84" rx="36" ry="6" fill="#a8d8f0"/><path d="M30 60q20 -50 40 0" stroke="#7a5ae8" stroke-width="2" stroke-dasharray="4 3" fill="none"/><circle cx="50" cy="20" r="6" fill="#7a5ae8"/><path d="M50 26v22M50 32l-7 6M50 32l7 6M50 48l-4 12M50 48l4 12" stroke="#7a5ae8" stroke-width="5" stroke-linecap="round"/><path d="M36 30a16 6 0 1 0 28 0" stroke="#c86ae8" stroke-width="3" fill="none"/><text x="50" y="77" font-size="13" text-anchor="middle" font-weight="800" fill="#7a5ae8">3A</text>',
    init(k) {
      const { x, W, H } = canvas(k, .75, 560), IY = H * .78;
      let ji = 4, rot = 3, phase = 'ready', charge = 0, holding = false, t = 0, sx = W * .2, dir = 1, air = null, done = [], over = false, msg = null, ang = 0, spray = [];
      const edgeAt = tt => Math.sin(tt * TAU / 2.2); // > 0 : carre extérieure, < 0 : intérieure
      const need = () => rot + (JUMPS[ji].half ? .5 : 0);
      const ui = k.add('div', 'skui');
      const paintUI = () => {
        ui.innerHTML = `<div class="skrow">${JUMPS.map((j, i) => `<button class="abtn${i === ji ? ' gold' : ''}" data-j="${i}" title="${X(j.n)}">${j.c}</button>`).join('')}</div>
          <div class="skrow">${[1, 2, 3, 4].map(r => `<button class="abtn${r === rot ? ' gold' : ''}" data-r="${r}">${r}${JUMPS[ji].half ? '½' : ''}</button>`).join('')}<b class="skname">${r2label()}</b></div>`;
        ui.querySelectorAll('[data-j]').forEach(b => { b.onclick = () => { if (phase !== 'ready') return; ji = +b.dataset.j; paintUI(); }; });
        ui.querySelectorAll('[data-r]').forEach(b => { b.onclick = () => { if (phase !== 'ready') return; rot = +b.dataset.r; paintUI(); }; });
      };
      const r2label = () => `${rot}${JUMPS[ji].c} · ${X(JUMPS[ji].n)} · ${JUMPS[ji].v[rot - 1].toFixed(2)}`;
      paintUI();
      const main = pad(k, [{ label: '⛸️ ' + L('skBtn'), hold: v => press(v), gold: true }]);
      const btn = main.querySelector('button'); btn.classList.add('skbig');
      k.key(e => { if (e.key === ' ' || e.key === 'ArrowUp') { e.preventDefault(); if (!e.repeat) press(true); } });
      k.keyup(e => { if (e.key === ' ' || e.key === 'ArrowUp') press(false); });
      function press(v) {
        if (over || k.busy()) return;
        if (v && phase === 'ready') { phase = 'charge'; charge = 0; holding = true; }
        else if (!v && phase === 'charge') { holding = false; takeoff(); }
        else if (v && phase === 'air') holding = true;
        else if (!v && phase === 'air') holding = false;
      }
      function takeoff() {
        const f = 1 - Math.abs(1 - (charge % 2)), J = JUMPS[ji], e = edgeAt(t), okEdge = J.edge === 0 || (J.edge > 0 ? e > J.w : e < -J.w);
        air = { f, dur: .38 + f * .55, t: 0, rev: 0, rate: 1.4, okEdge, openT: 0, c: `${rot}${J.c}` };
        phase = 'air'; btn.innerHTML = '🌀 ' + L('skBtnAir'); beep(400 + f * 300, .08, 'triangle', .05);
      }
      function land() {
        const J = JUMPS[ji], n = need(), r = air.rev, diff = r - n, base0 = J.v[rot - 1];
        let code = air.c, val = base0, note = '', fell = false;
        if (air.openT < .08) { fell = true; note = L('still'); }
        else if (diff > .35) { fell = true; note = L('fall'); }
        if (!fell && diff < -.5) { if (rot > 1) { val = J.v[rot - 2]; code += '<<'; note = L('down'); } else { val = 0; code += '<<'; note = L('down'); } }
        else if (!fell && diff < -.25) { val *= .8; code += '<'; note = L('under'); }
        if (!air.okEdge) { val *= .7; code += ' e'; note = (note ? note + ' · ' : '') + L('wrongEdge'); }
        const same = done.filter(d => d.key === `${rot}${J.c}`).length;
        let goe = 0;
        if (fell) { val *= .5; goe = -1; code += ' F'; }
        else if (code === air.c) { goe = val * (.1 + air.f * .15 + (1 - Math.min(1, Math.abs(diff) * 4)) * .1); note = L('clean'); }
        if (same >= 2) { val = 0; goe = 0; note = L('repeat'); }
        const pts = Math.round((val + goe) * 100) / 100;
        done.push({ key: `${rot}${J.c}`, code, pts }); msg = { s: `${code}  ${pts >= 0 ? '+' : ''}${pts.toFixed(2)}`, sub: note, t: 1.8, bad: fell };
        beep(fell ? 140 : 660 + Math.min(4, rot) * 80, fell ? .4 : .25, fell ? 'sawtooth' : 'triangle', .06); if (!fell) for (let i = 0; i < 14; i++) spray.push({ x: sx, y: IY, vx: (Math.random() - .5) * W * .4, vy: -Math.random() * H * .3, t: .6 });
        phase = 'land'; btn.innerHTML = '⛸️ ' + L('skBtn'); holding = false;
        k.later(() => { if (done.length >= 7) { over = true; const tot = done.reduce((a, d) => a + d.pts, 0), sc = Math.max(0, Math.round(tot * 100)); k.high(sc); k.end(true, `${L('tes')} : ${(sc / 100).toFixed(2)}`); } else { phase = 'ready'; air = null; paintUI(); } }, 1900);
      }
      loop(k, dt => {
        if (!k.busy() && !over) { t += dt; if (msg) { msg.t -= dt; if (msg.t <= 0) msg = null; }
          const speed = W * (phase === 'charge' ? .12 + Math.min(1, charge) * .25 : .14); sx += dir * speed * dt; if (sx > W * .88) dir = -1; if (sx < W * .12) dir = 1;
          if (phase === 'charge') charge += dt * 1.25;
          if (phase === 'air') { air.t += dt; air.rate = holding ? Math.min(5.6, air.rate + 15 * dt) : Math.max(.3, air.rate - 14 * dt); if (!holding) air.openT += dt; air.rev += air.rate * dt; ang += air.rate * TAU * dt; if (air.t >= air.dur) land(); }
          else ang *= Math.exp(-6 * dt);
          spray.forEach(p => { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += H * dt; p.t -= dt; }); spray = spray.filter(p => p.t > 0); }
        const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1a1a4a'); g.addColorStop(.55, '#4a5aa8'); g.addColorStop(.56, '#2a3060'); g.addColorStop(.6, '#dff2ff'); g.addColorStop(1, '#bfe2f8'); x.fillStyle = g; x.fillRect(0, 0, W, H);
        for (let i = 0; i < 9; i++) { x.fillStyle = ['#e84a6a', '#4ac8ff', '#ffd84a'][i % 3] + '88'; x.fillRect(i * W / 9 + 3, H * .5, W / 9 - 6, H * .05); }
        x.fillStyle = '#fff3'; for (let i = 0; i < 40; i++) { x.beginPath(); x.arc((i * 73) % W, H * .1 + (i * 37) % (H * .35), 1.5, 0, TAU); x.fill(); }
        x.strokeStyle = '#a8d0ec'; x.lineWidth = 1; for (let i = 0; i < 4; i++) { x.beginPath(); x.moveTo(0, IY + i * H * .05); x.lineTo(W, IY + i * H * .05 - H * .02); x.stroke(); }
        // patineuse
        const h = air ? Math.sin(Math.min(1, air.t / air.dur) * Math.PI) * H * (.1 + air.f * .17) : 0, cy = IY - h, s = H * .1, tight = phase === 'air' && holding;
        x.fillStyle = '#0002'; x.beginPath(); x.ellipse(sx, IY + 2, s * (1 - h / H), s * .2, 0, 0, TAU); x.fill();
        x.save(); x.translate(sx, cy); const sc2 = Math.cos(ang); x.scale((Math.abs(sc2) < .3 ? .3 * Math.sign(sc2 || 1) : sc2) * dir, 1);
        x.strokeStyle = '#7a3ad8'; x.lineWidth = s * .22; x.lineCap = 'round'; x.beginPath();
        if (phase === 'air') { x.moveTo(0, -s * .2); x.lineTo(s * .08, s * .9); x.moveTo(0, -s * .2); x.lineTo(-s * .08, s * .9); }
        else { x.moveTo(0, -s * .2); x.lineTo(s * .3, s * .9); x.moveTo(0, -s * .2); x.lineTo(-s * .5, s * .7); }
        x.moveTo(0, -s * .2); x.lineTo(0, -s * 1.1);
        if (tight) { x.moveTo(0, -s * .9); x.lineTo(s * .25, -s * .6); x.moveTo(0, -s * .9); x.lineTo(-s * .25, -s * .6); }
        else { x.moveTo(0, -s * .9); x.lineTo(s * .9, -s * 1.2); x.moveTo(0, -s * .9); x.lineTo(-s * .9, -s * .7); }
        x.stroke(); x.fillStyle = '#c86ae8'; x.beginPath(); x.moveTo(-s * .3, -s * .3); x.lineTo(s * .3, -s * .3); x.lineTo(s * .45, s * .15); x.lineTo(-s * .45, s * .15); x.fill();
        x.fillStyle = '#f0c8a0'; x.beginPath(); x.arc(0, -s * 1.4, s * .28, 0, TAU); x.fill(); x.fillStyle = '#3a2a1a'; x.beginPath(); x.arc(-s * .05, -s * 1.5, s * .28, Math.PI * .9, TAU * .98); x.fill(); x.restore();
        spray.forEach(p => { x.fillStyle = `rgba(255,255,255,${p.t / .6})`; x.fillRect(p.x, p.y, 3, 3); });
        // jauge de force et indicateur de carre
        const J = JUMPS[ji], f = phase === 'charge' ? 1 - Math.abs(1 - (charge % 2)) : air ? air.f : 0;
        x.fillStyle = '#0006'; x.fillRect(W * .04, H * .06, W * .3, H * .05); x.fillStyle = f > .85 ? '#3ae86a' : f > .6 ? '#ffd84a' : '#ff8a4a'; x.fillRect(W * .04, H * .06, W * .3 * f, H * .05);
        txt(x, L('force'), W * .19, H * .085, W * .026, '#fff', 'center', 700);
        const e = edgeAt(t), ok = J.edge === 0 || (J.edge > 0 ? e > J.w : e < -J.w), ex = W * .82, ey = H * .085;
        x.fillStyle = '#0006'; x.fillRect(ex - W * .14, ey - H * .025, W * .28, H * .05);
        if (J.edge) { x.fillStyle = '#3ae86a55'; const z0 = J.edge > 0 ? J.w : -1, z1 = J.edge > 0 ? 1 : -J.w; x.fillRect(ex + z0 * W * .14, ey - H * .025, (z1 - z0) * W * .14, H * .05); }
        x.fillStyle = ok ? '#3ae86a' : '#ff6a6a'; x.beginPath(); x.arc(ex + e * W * .13, ey, H * .02, 0, TAU); x.fill();
        txt(x, `${L('edgeIn')}   ${L('edgeOut')}`, ex, ey + H * .05, W * .022, '#fff', 'center', 600);
        txt(x, `${J.c}: ${J.edge === 0 ? L('edgeAny') : J.edge > 0 ? L('edgeOut') : L('edgeIn')}`, ex, ey - H * .05, W * .024, '#ffd84a', 'center', 700);
        if (phase === 'air') txt(x, `${air.rev.toFixed(1)} / ${need()} ${L('turns')}`, W / 2, H * .2, W * .05, air.rev > need() + .35 ? '#ff6a6a' : air.rev >= need() - .25 ? '#3ae86a' : '#fff');
        if (msg) { txt(x, msg.s, W / 2, H * .28, W * .06, msg.bad ? '#ff6a6a' : '#ffd84a'); if (msg.sub) txt(x, msg.sub, W / 2, H * .36, W * .032, '#fff', 'center', 700); }
        else if (phase === 'ready' || phase === 'charge') txt(x, L('skHelp'), W / 2, H * .3, W * .028, '#fff', 'center', 700);
        else if (phase === 'air') txt(x, L('skAir'), W / 2, H * .3, W * .028, '#fff', 'center', 700);
        // feuille de notes
        done.forEach((d, i) => txt(x, `${d.code} ${d.pts.toFixed(2)}`, W * .02, H * .2 + i * H * .045, W * .026, d.pts > 0 ? '#fff' : '#ff9a9a', 'left', 700));
        const tot = done.reduce((a, d) => a + d.pts, 0);
        k.stat(`${L('jumpN', { n: Math.min(7, done.length + (phase === 'land' ? 0 : 1)) })} · <b>${tot.toFixed(2)}</b>`);
      });
    } });

  // ================= Slalom =================
  add({ id: 'ski', grp: 'sport', c: ['#ffffff', '#3a7ae8'], name: T('Slalom à ski', 'Ski Slalom', 'Trượt tuyết vượt cổng'), best: 'low', fmt: tenth,
    help: T('Descends la piste le plus vite possible en passant entre les deux drapeaux de chaque porte. Garde le doigt à gauche ou à droite de l’écran (ou les flèches) pour tourner. Une porte ratée coûte 3 secondes, une chute dans un sapin 2 secondes.',
      'Ski down as fast as you can, passing between the two flags of every gate. Hold your finger on the left or right of the screen (or the arrow keys) to turn. A missed gate costs 3 seconds, crashing into a tree 2 seconds.',
      'Trượt xuống thật nhanh, đi qua giữa hai lá cờ của mỗi cổng. Giữ ngón tay ở bên trái hoặc phải màn hình (hoặc phím mũi tên) để rẽ. Trượt cổng bị cộng 3 giây, đâm vào cây thông bị cộng 2 giây.'),
    icon: '<rect x="6" y="6" width="88" height="88" rx="14" fill="#f4f8ff"/><path d="M20 20v24M80 50v24" stroke="#555" stroke-width="2"/><path d="M20 20l12 5-12 5z" fill="#e84a4a"/><path d="M80 50l12 5-12 5z" fill="#3a7ae8"/><path d="M30 86L46 60l6 4 14-22" stroke="#9ac" stroke-width="2" fill="none"/><circle cx="62" cy="40" r="5" fill="#e84a4a"/><path d="M62 45l-4 12M54 60l12 -4" stroke="#222" stroke-width="3"/>',
    init(k) {
      const { cv, x, W, H, pt } = canvas(k, 1.35, 440), N = 24, GW = W * .3, SY = H * .25;
      const gates = [], trees = []; let y0 = H * .9;
      for (let i = 0; i < N; i++) { const gx = W * .25 + Math.random() * W * .5; gates.push({ x: gx, y: y0, ok: null, red: i % 2 === 0 }); y0 += H * (.42 + Math.random() * .12);
        for (let j = 0; j < 3; j++) { const ty = y0 - H * (.1 + Math.random() * .3), side = Math.random() < .5; trees.push({ x: side ? Math.random() * W * .07 : W - Math.random() * W * .07, y: ty }); }
        if (i % 3 === 2) trees.push({ x: gx + (gx < W / 2 ? 1 : -1) * GW * (1.1 + Math.random() * .3), y: y0 - H * .22 }); }
      const FIN = y0;
      let sx = W / 2, vx = 0, cam = 0, sp = 0, steer = 0, keys = { l: 0, r: 0 }, tt = 0, pen = 0, over = false, crash = 0, msg = null, started = false, trail = [];
      k.on(cv, 'pointerdown', e => { e.preventDefault(); started = true; const [px] = pt(e); steer = px < W / 2 ? -1 : 1; });
      k.on(window, 'pointerup', () => { steer = 0; }); k.on(window, 'pointercancel', () => { steer = 0; });
      k.key(e => { if (e.key === 'ArrowLeft') { keys.l = 1; started = true; } if (e.key === 'ArrowRight') { keys.r = 1; started = true; } if (e.key === 'ArrowDown' || e.key === ' ') { e.preventDefault(); started = true; } });
      k.keyup(e => { if (e.key === 'ArrowLeft') keys.l = 0; if (e.key === 'ArrowRight') keys.r = 0; });
      loop(k, dt => {
        if (!k.busy() && !over && started) {
          tt += dt; const dir = steer || (keys.r - keys.l);
          if (crash > 0) { crash -= dt; sp = Math.max(0, sp - H * 2 * dt); }
          else { vx += dir * W * 3.2 * dt; vx *= Math.exp(-2.4 * dt); sp = Math.min(H * (1.05 + tt * .012), sp + H * .9 * dt) * (1 - Math.min(.5, Math.abs(vx) / W * .35) * dt * 3); }
          sx = clamp(sx + vx * dt, W * .04, W * .96); cam += sp * dt; trail.push([sx, cam + SY]); if (trail.length > 60) trail.shift();
          gates.forEach(g => { if (g.ok === null && g.y < cam + SY) { g.ok = Math.abs(sx - g.x) < GW / 2; if (!g.ok) { pen += 3; msg = { s: L('missed'), t: 1 }; beep(160, .2, 'sawtooth', .05); } else beep(700, .05, 'triangle', .03); } });
          if (crash <= 0) trees.forEach(tr => { if (!tr.hit && Math.abs(tr.y - (cam + SY)) < W * .035 && Math.abs(tr.x - sx) < W * .045) { tr.hit = 1; crash = .6; pen += 2; vx = 0; msg = { s: L('crash'), t: 1 }; beep(120, .3, 'sawtooth', .06); } });
          if (cam + SY > FIN) { over = true; const total = Math.round((tt + pen) * 10), okN = gates.filter(g => g.ok).length; k.end(true, `${tenth(total)} · ${L('gate')} ${okN}/${N}`, false, total); }
        }
        if (msg) { msg.t -= dt; if (msg.t <= 0) msg = null; }
        x.fillStyle = '#f4f8ff'; x.fillRect(0, 0, W, H);
        x.strokeStyle = '#c8d8ee'; x.lineWidth = 2; x.beginPath(); trail.forEach(([a, b], i) => { const yy = b - cam; i ? x.lineTo(a, yy) : x.moveTo(a, yy); }); x.stroke();
        gates.forEach(g => { const yy = g.y - cam; if (yy < -20 || yy > H + 20) return; const col = g.red ? '#e84a4a' : '#3a7ae8';
          [g.x - GW / 2, g.x + GW / 2].forEach(fx => { x.strokeStyle = '#555'; x.lineWidth = 2; x.beginPath(); x.moveTo(fx, yy); x.lineTo(fx, yy - W * .07); x.stroke(); x.fillStyle = g.ok === false ? '#bbb' : col; x.beginPath(); x.moveTo(fx, yy - W * .07); x.lineTo(fx + (fx < g.x ? -1 : 1) * W * .045, yy - W * .055); x.lineTo(fx, yy - W * .04); x.fill(); }); });
        trees.forEach(tr => { const yy = tr.y - cam; if (yy < -30 || yy > H + 30) return; x.fillStyle = '#6a4a2a'; x.fillRect(tr.x - 2, yy - 4, 4, 8); x.fillStyle = tr.hit ? '#5a8a5a' : '#2a7a3a'; x.beginPath(); x.moveTo(tr.x, yy - W * .08); x.lineTo(tr.x - W * .04, yy - 2); x.lineTo(tr.x + W * .04, yy - 2); x.fill(); });
        const fy = FIN - cam; if (fy < H) { for (let i = 0; i < 12; i++) { x.fillStyle = i % 2 ? '#222' : '#fff'; x.fillRect(i * W / 12, fy, W / 12, 8); } txt(x, L('finish'), W / 2, fy - 14, W * .05, '#e84a4a'); }
        // skieur
        const lean = clamp(vx / (W * .8), -1, 1); x.save(); x.translate(sx, SY); x.rotate(crash > 0 ? crash * 8 : lean * .5);
        x.strokeStyle = '#333'; x.lineWidth = 3; x.beginPath(); x.moveTo(-6, -W * .03); x.lineTo(-6, W * .035); x.moveTo(6, -W * .03); x.lineTo(6, W * .035); x.stroke();
        x.fillStyle = '#e84a4a'; x.fillRect(-7, -9, 14, 16); x.fillStyle = '#ffd84a'; x.beginPath(); x.arc(0, -13, 6, 0, TAU); x.fill(); x.restore();
        txt(x, tenth(Math.round((tt + pen) * 10)), W * .5, H * .05, W * .06, '#223');
        txt(x, `${L('gate')} ${gates.filter(g => g.ok !== null).length}/${N}`, W * .96, H * .05, W * .035, '#223', 'right', 700);
        if (msg) txt(x, msg.s, W / 2, H * .5, W * .055, '#e84a4a');
        if (!started) txt(x, L('steer'), W / 2, H * .7, W * .035, '#223', 'center', 700);
        k.stat(`${u('time')} <b>${tenth(Math.round((tt + pen) * 10))}</b>`);
      });
    } });

  // ================= Bowling =================
  // Le joueur fait tout : il place la boule, puis la lance d'un geste. Vitesse du geste = puissance,
  // direction = visée, courbe en fin de geste = effet (la boule « croche » dans le dernier tiers de la piste).
  // Une quille ne tombe que si elle reçoit un vrai choc : un tir mal placé laisse des quilles debout.
  add({ id: 'bowl', grp: 'sport', c: ['#e84a6a', '#2a1a4a'], name: T('Bowling', 'Bowling', 'Bowling'), best: 'high',
    help: T('10 jeux de 2 boules (3 au dernier jeu après un strike ou un spare). Fais glisser la boule à gauche ou à droite pour choisir ta position. Puis pose le doigt sur la boule et lance-la d’un geste vers le haut : la direction du geste donne la direction, sa vitesse donne la puissance, et si ton geste se courbe à la fin, la boule prend de l’effet et tourne en fin de piste. Pour un strike, vise la « poche », entre la quille de tête et sa voisine, plutôt que la quille de face. Au clavier : ← → pour te placer, ↑ ↓ pour viser, Q / D pour l’effet, Espace maintenu puis relâché pour la puissance.',
      '10 frames of 2 balls (3 in the last frame after a strike or spare). Drag the ball left or right to choose your position. Then put your finger on the ball and throw it with an upward swipe: the swipe’s direction is the aim, its speed is the power, and if your swipe curves at the end, the ball gets spin and hooks at the end of the lane. For a strike, aim for the “pocket”, between the head pin and the one beside it, rather than straight at the head pin. Keyboard: ← → to move, ↑ ↓ to aim, Q / D for spin, hold then release Space for power.',
      '10 lượt, mỗi lượt 2 bóng (lượt cuối 3 bóng nếu strike hoặc spare). Kéo bóng sang trái hoặc phải để chọn vị trí. Rồi đặt ngón tay lên bóng và vuốt lên để ném: hướng vuốt là hướng bóng, vuốt càng nhanh bóng càng mạnh, và nếu đường vuốt cong ở cuối thì bóng sẽ xoáy và ôm cua ở cuối đường lăn. Muốn strike, hãy nhắm vào « túi », giữa ki đầu và ki bên cạnh, đừng nhắm thẳng ki đầu. Bàn phím: ← → để di chuyển, ↑ ↓ để ngắm, Q / D để tạo xoáy, giữ rồi thả phím cách để chọn lực.'),
    icon: '<rect x="6" y="6" width="88" height="88" rx="14" fill="#2a1a4a"/><rect x="30" y="6" width="40" height="88" fill="#d8a860"/>' + [[50, 20], [44, 28], [56, 28], [38, 36], [50, 36], [62, 36]].map(([a, b]) => `<ellipse cx="${a}" cy="${b}" rx="4" ry="5" fill="#fff"/><rect x="${a - 3}" y="${b - 2}" width="6" height="1.5" fill="#e84a4a"/>`).join('') + '<path d="M56 84q-2-22 -8-40" stroke="#ffd84a" stroke-width="2" stroke-dasharray="4 3" fill="none"/><circle cx="56" cy="78" r="10" fill="#3a3ad8"/><circle cx="53" cy="75" r="1.6" fill="#111"/><circle cx="58" cy="74" r="1.6" fill="#111"/>',
    init(k) {
      const { cv, x, W, H, pt } = canvas(k, 1.55, 400), LX = W * .2, LWd = W * .6, RB = LWd * .085, RP = LWd * .042, TOP = H * .2, FOUL = H * .86;
      const HOOK_Y = FOUL - (FOUL - TOP) * .45, KNOCK = H * .2;
      const PINS = []; const sp = LWd * .14; [[0], [-.5, .5], [-1, 0, 1], [-1.5, -.5, .5, 1.5]].forEach((row, ri) => row.forEach(c => PINS.push([LX + LWd / 2 + c * sp, TOP + H * .12 - ri * sp * .9])));
      let pins, ball = null, phase = 'pos', bx = LX + LWd / 2, aim = 0, spinK = 0, charge = 0, charging = false, rolls = [], frame = 0, inFrame = 0, standing = PINS.map(() => 1), over = false, msg = null, simT = 0, info = null;
      let drag = null; // { mode: 'move' | 'swipe', pts: [[x, y, t]] }
      const rack = keep => { pins = PINS.map(([a, b], i) => ({ x: a, y: b, vx: 0, vy: 0, up: keep ? keep[i] : 1, down: keep ? !keep[i] : false })); };
      rack();
      const frames = () => {
        const out = []; let i = 0;
        for (let f = 0; f < 10 && i < rolls.length; f++) {
          if (f < 9) { if (rolls[i] === 10) { out.push({ r: [10], s: rolls[i + 2] != null ? 10 + rolls[i + 1] + rolls[i + 2] : null }); i++; }
            else { const a = rolls[i], b = rolls[i + 1]; out.push({ r: b == null ? [a] : [a, b], s: b == null ? null : a + b === 10 ? (rolls[i + 2] != null ? 10 + rolls[i + 2] : null) : a + b }); i += 2; } }
          else { const r = rolls.slice(i, i + 3); const need = (r[0] === 10 || r[0] + r[1] === 10) ? 3 : 2; out.push({ r, s: r.length >= need ? r.reduce((a, b) => a + b, 0) : null }); i += 3; }
        }
        let run = 0; out.forEach(o => { if (o.s != null) { run += o.s; o.tot = run; } }); return out;
      };
      const mark = (o, f) => { const r = o.r, out = [];
        if (f < 9) { if (r[0] === 10) return 'X'; out.push(r[0] || '-'); if (r[1] != null) out.push(r[0] + r[1] === 10 ? '/' : (r[1] || '-')); return out.join(' '); }
        let left = 10; r.forEach(v => { if (v === 10 && left === 10) out.push('X'); else if (v === left) { out.push('/'); left = 10; return; } else { out.push(v || '-'); left -= v; return; } left = 10; }); return out.join(' '); };
      const total = () => { let t = 0; frames().forEach(o => { if (o.tot != null) t = o.tot; }); return t; };
      const minX = LX + RB, maxX = LX + LWd - RB;
      // Lancer : vitesse (px/s), angle (rad, 0 = tout droit), effet (-1..1, négatif = crochet vers la gauche)
      const throwBall = (speed, ang, spin) => {
        const v = clamp(speed, H * .45, H * 1.35); ang = clamp(ang, -.22, .22); spin = clamp(spin, -1, 1);
        ball = { x: bx, y: FOUL, vx: Math.sin(ang) * v, vy: -Math.cos(ang) * v, spin, gut: false }; phase = 'roll'; simT = 0;
        info = `${Math.round(v / H * 26)} km/h${Math.abs(spin) > .15 ? ` · ${spin < 0 ? '↺' : '↻'}` : ''}`; beep(180, .3, 'sine', .05);
      };
      k.on(cv, 'pointerdown', e => { e.preventDefault(); if (over || k.busy() || phase !== 'pos') return; const [px, py] = pt(e);
        if (Math.hypot(px - bx, py - FOUL) < RB * 2.6) drag = { mode: 'swipe', pts: [[px, py, performance.now()]] };
        else if (py > HOOK_Y) { drag = { mode: 'move', pts: [] }; bx = clamp(px, minX, maxX); } });
      k.on(window, 'pointermove', e => { if (!drag) return; const [px, py] = pt(e);
        if (drag.mode === 'move') bx = clamp(px, minX, maxX); else { drag.pts.push([px, py, performance.now()]); if (drag.pts.length > 80) drag.pts.shift(); } });
      k.on(window, 'pointerup', () => { if (!drag) return; const d = drag; drag = null; if (d.mode !== 'swipe' || phase !== 'pos') return;
        const P = d.pts, n = P.length; if (n < 3) return; const [x0, y0] = P[0], [x1, y1, t1] = P[n - 1]; if (y0 - y1 < H * .06) return;
        let j = n - 1; while (j > 0 && t1 - P[j][2] < 120) j--; const dtS = Math.max(16, t1 - P[j][2]) / 1000, vx = (x1 - P[j][0]) / dtS, vy = (y1 - P[j][1]) / dtS;
        const speed = Math.hypot(vx, vy) * .55;
        const a = Math.floor(n * .45), ang0 = Math.atan2(P[a][0] - x0, y0 - P[a][1]), ang1 = Math.atan2(x1 - P[a][0], P[a][1] - y1);
        throwBall(speed, Math.atan2(x1 - x0, y0 - y1) * .6, (ang1 - ang0) * 2.2); });
      k.key(e => { if (phase !== 'pos' || over) return;
        if (e.key === 'ArrowLeft') bx = clamp(bx - LWd * .03, minX, maxX); else if (e.key === 'ArrowRight') bx = clamp(bx + LWd * .03, minX, maxX);
        else if (e.key === 'ArrowUp') aim = clamp(aim + .02, -.22, .22); else if (e.key === 'ArrowDown') aim = clamp(aim - .02, -.22, .22);
        else if (e.key === 'q' || e.key === 'a') spinK = clamp(spinK - .25, -1, 1); else if (e.key === 'd') spinK = clamp(spinK + .25, -1, 1);
        else if (e.key === ' ') { e.preventDefault(); if (!charging) { charging = true; charge = 0; } } });
      k.keyup(e => { if (e.key === ' ' && charging && phase === 'pos') { charging = false; const p = 1 - Math.abs(1 - (charge % 2)); throwBall(H * (.45 + p * .9), aim, spinK); } });
      const endRoll = () => {
        const n = pins.filter(p => p.up && !p.down).length, knocked = standing.filter(Boolean).length - n;
        rolls.push(knocked); standing = pins.map(p => (p.up && !p.down ? 1 : 0));
        const first = inFrame === 0, last = frame === 9, prevStrike = last && inFrame === 1 && rolls[rolls.length - 2] === 10;
        msg = { s: (first || prevStrike) && knocked === 10 ? L('strike') : (!first && n === 0 && !prevStrike ? L('spare') : ball.gut && !knocked ? L('gutter') : L('pins', { n: knocked })), t: 1.3 };
        beep(knocked >= 10 ? 880 : knocked ? 440 : 160, .2, 'triangle', .05);
        let next = false;
        if (!last) { if (first && knocked === 10) next = true; else if (!first) next = true; else inFrame = 1; }
        else { const r = rolls.slice(rolls.length - inFrame - 1); inFrame++;
          if (inFrame === 2 && r[0] + r[1] < 10) over = true; if (inFrame === 3) over = true;
          if (!over && n === 0) standing = PINS.map(() => 1); }
        if (next) { frame++; inFrame = 0; standing = PINS.map(() => 1); }
        if (over) { const s = total(); k.high(s); k.later(() => k.end(true, `${u('score')} ${s}`), 1400); }
        k.later(() => { if (!over) { rack(standing); ball = null; phase = 'pos'; info = null; } }, 1300);
        phase = 'wait';
      };
      // Choc entre un objet en mouvement a et une quille b. Si le choc est trop faible, la quille reste debout (et ne bouge pas).
      const hit = (a, b, ra, ma, eRest) => {
        const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy); if (d >= ra + RP || d === 0) return;
        const nx = dx / d, ny = dy / d, ov = ra + RP - d, rv = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
        if (rv >= 0) { a.x -= nx * ov; a.y -= ny * ov; return; }
        const j = -(1 + eRest) * rv / (1 / ma + 1), dvb = j;
        if (!b.down && dvb < KNOCK) { // quille juste effleurée : elle vacille mais reste debout ; l'objet rebondit
          a.x -= nx * ov; a.y -= ny * ov; const r2 = (a.vx * nx + a.vy * ny); a.vx -= (1 + .3) * r2 * nx; a.vy -= (1 + .3) * r2 * ny; b.wob = .35; return; }
        a.x -= nx * ov * .5; a.y -= ny * ov * .5; b.x += nx * ov * .5; b.y += ny * ov * .5;
        a.vx -= j * nx / ma; a.vy -= j * ny / ma; b.vx += j * nx; b.vy += j * ny; b.down = true;
      };
      loop(k, dt => {
        if (!k.busy()) { if (msg) { msg.t -= dt; if (msg.t <= 0) msg = null; } if (charging) charge += dt * 1.4;
          pins.forEach(p => { if (p.wob) p.wob = Math.max(0, p.wob - dt); });
          if (phase === 'roll') { simT += dt; const n = 5;
            for (let s = 0; s < n; s++) { const h = dt / n;
              if (ball) { if (!ball.gut && ball.y < HOOK_Y) ball.vx += ball.spin * LWd * 1.3 * h * (1 + (HOOK_Y - ball.y) / H);
                ball.x += ball.vx * h; ball.y += ball.vy * h;
                if (!ball.gut && (ball.x < LX + RB * .2 || ball.x > LX + LWd - RB * .2)) { ball.gut = true; ball.vx = 0; ball.x = ball.x < LX + LWd / 2 ? LX - RB * .3 : LX + LWd + RB * .3; } }
              pins.forEach(p => { if (!p.up || !p.down) return; p.x += p.vx * h; p.y += p.vy * h; const f = Math.exp(-2.6 * h); p.vx *= f; p.vy *= f; if (p.x < LX - RP || p.x > LX + LWd + RP || p.y < TOP - H * .12) p.up = 0; });
              if (ball && !ball.gut) pins.forEach(p => { if (p.up) hit(ball, p, RB, 3.2, .5); });
              pins.forEach(a => { if (!a.up || !a.down || Math.hypot(a.vx, a.vy) < H * .05) return; pins.forEach(b => { if (b !== a && b.up) hit(a, b, RP, 1, .7); }); });
            }
            if (ball && ball.y < TOP - H * .15) ball.vy = 0;
            const still = pins.every(p => !p.up || !p.down || Math.hypot(p.vx, p.vy) < H * .02);
            if ((ball && ball.y < TOP - H * .1 && still) || simT > 5) endRoll(); } }
        x.fillStyle = '#2a1a4a'; x.fillRect(0, 0, W, H); x.fillStyle = '#1a1030'; x.fillRect(LX - RB * .9, 0, LWd + RB * 1.8, H);
        const lg = x.createLinearGradient(LX, 0, LX + LWd, 0); lg.addColorStop(0, '#c89850'); lg.addColorStop(.5, '#e8c080'); lg.addColorStop(1, '#c89850'); x.fillStyle = lg; x.fillRect(LX, 0, LWd, H);
        x.strokeStyle = '#a0783a55'; for (let i = 1; i < 12; i++) { x.beginPath(); x.moveTo(LX + i * LWd / 12, 0); x.lineTo(LX + i * LWd / 12, H); x.stroke(); }
        x.fillStyle = '#e84a4a'; x.fillRect(LX, FOUL + RB * 1.2, LWd, 3);
        for (let i = 0; i < 5; i++) { const ax = LX + LWd * (.2 + i * .15); x.fillStyle = '#7a4a2a'; x.beginPath(); x.moveTo(ax, H * .62); x.lineTo(ax - 5, H * .62 + 12); x.lineTo(ax + 5, H * .62 + 12); x.fill(); }
        pins.forEach(p => { if (!p.up) return; if (p.down) { x.fillStyle = '#fffa'; x.beginPath(); x.ellipse(p.x, p.y, RP * 1.6, RP * .7, Math.atan2(p.vy, p.vx), 0, TAU); x.fill(); return; }
          const wx = p.wob ? Math.sin(p.wob * 60) * 2 : 0;
          x.fillStyle = '#0003'; x.beginPath(); x.arc(p.x + 2, p.y + 2, RP, 0, TAU); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.arc(p.x + wx, p.y, RP, 0, TAU); x.fill(); x.strokeStyle = '#e84a4a'; x.lineWidth = 2; x.beginPath(); x.arc(p.x + wx, p.y, RP * .6, 0, TAU); x.stroke(); });
        const qx = ball ? ball.x : bx, qy = ball ? ball.y : FOUL;
        if (phase === 'pos' && charging) { const p = 1 - Math.abs(1 - (charge % 2)); x.fillStyle = '#0008'; x.fillRect(LX + LWd + RB, FOUL - H * .25, 10, H * .25); x.fillStyle = p > .8 ? '#ff6a4a' : '#ffd84a'; x.fillRect(LX + LWd + RB, FOUL - H * .25 * p, 10, H * .25 * p); }
        if (phase === 'pos' && !drag) { x.strokeStyle = '#ffd84a55'; x.lineWidth = 2; x.setLineDash([5, 6]); x.beginPath(); x.moveTo(qx, qy); x.lineTo(qx + Math.sin(aim) * H * .22, qy - Math.cos(aim) * H * .22); x.stroke(); x.setLineDash([]); }
        if (drag && drag.mode === 'swipe' && drag.pts.length > 1) { x.strokeStyle = '#ffd84acc'; x.lineWidth = 4; x.lineCap = 'round'; x.beginPath(); drag.pts.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.stroke(); }
        x.fillStyle = '#3a3ad8'; x.beginPath(); x.arc(qx, qy, RB, 0, TAU); x.fill(); x.fillStyle = '#111'; [[-.3, -.3], [.2, -.4], [-.05, .1]].forEach(([a, b]) => { x.beginPath(); x.arc(qx + a * RB, qy + b * RB, RB * .13, 0, TAU); x.fill(); });
        const fr = frames(), cw = W / 10; x.fillStyle = '#000a'; x.fillRect(0, 0, W, H * .1);
        for (let f = 0; f < 10; f++) { const o = fr[f], cx0 = f * cw; x.strokeStyle = f === frame && !over ? '#ffd84a' : '#fff4'; x.lineWidth = 1; x.strokeRect(cx0 + 1, 1, cw - 2, H * .1 - 2);
          if (o) { txt(x, mark(o, f), cx0 + cw / 2, H * .03, cw * .26, '#fff', 'center', 700); if (o.tot != null) txt(x, String(o.tot), cx0 + cw / 2, H * .072, cw * .3, '#ffd84a', 'center', 800); } }
        if (msg) txt(x, msg.s, W / 2, H * .45, W * .09, '#ffd84a');
        else if (phase === 'pos') txt(x, L('bowlHelp'), W / 2, H * .955, W * .03, '#fff', 'center', 700);
        if (info) txt(x, info, W / 2, H * .13, W * .035, '#fff', 'center', 700);
        k.stat(`${L('frame')} <b>${Math.min(10, frame + 1)}</b> · ${u('score')} <b>${total()}</b>`);
      });
    } });

  // ================= Natation =================
  add({ id: 'natation', grp: 'sport', c: ['#4ac8ff', '#1a5aa0'], name: T('Natation', 'Swimming', 'Bơi lội'), best: 'low', fmt: tenth,
    help: T('Course de 50 m nage libre contre trois nageurs. Appuie en alternance sur Gauche et Droite (ou les flèches ← →) pour faire les mouvements de bras : plus le rythme est rapide et régulier, plus tu vas vite. Deux fois le même bras te ralentit. Ne pars pas avant « Partez ! ».',
      '50 m freestyle race against three swimmers. Press Left and Right alternately (or the ← → keys) to make the arm strokes: the faster and steadier the rhythm, the faster you go. The same arm twice slows you down. Don’t start before “Go!”.',
      'Cuộc đua 50 m tự do với ba vận động viên. Bấm xen kẽ Trái và Phải (hoặc phím ← →) để quạt tay: nhịp càng nhanh và đều thì bơi càng nhanh. Một tay hai lần sẽ bị chậm lại. Đừng xuất phát trước khi có lệnh « Xuất phát! ».'),
    icon: '<rect x="6" y="6" width="88" height="88" rx="14" fill="#4ac8ff"/><path d="M6 34h88M6 62h88" stroke="#fff" stroke-width="2" stroke-dasharray="6 4"/><circle cx="46" cy="48" r="6" fill="#ffd84a"/><path d="M52 48h18M40 48c-6-10 4-14 8-8" stroke="#f0c8a0" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M20 52q6-4 12 0t12 0" stroke="#fff" stroke-width="2" fill="none"/>',
    init(k) {
      const { x, W, H } = canvas(k, .75, 560), LEN = 50, PX0 = W * .08, PX1 = W * .92, LH = H / 4.4, LY = H * .12, ME = 1;
      const cpus = [24.5, 27.5, 31].map(tg => ({ tg: tg + (Math.random() - .5) * 2, d: 0, v: 0, ph: Math.random() * TAU }));
      let wmsg = '', d = 0, v = 0, last = -1, t = -2.2, started = false, done = false, over = false, place = 0, fin = [], strokes = 0, warn = 0, arm = 0;
      const stroke = side => { if (over || done || k.busy()) return; if (t < 0) { warn = .8; wmsg = L('ready'); return; } started = true;
        if (side === last) { v *= .6; warn = .8; wmsg = L('wrong'); beep(160, .08, 'sawtooth', .04); } else { v = Math.min(2.45, v + .42); strokes++; arm = side; beep(side ? 520 : 460, .03, 'sine', .03); } last = side; };
      pad(k, [{ label: '◀ ' + L('left'), tap: () => stroke(0), gold: true }, { label: L('right') + ' ▶', tap: () => stroke(1), gold: true }]);
      k.key(e => { if (e.key === 'ArrowLeft') { e.preventDefault(); stroke(0); } if (e.key === 'ArrowRight') { e.preventDefault(); stroke(1); } });
      loop(k, dt => {
        if (!k.busy() && !over) { t += dt; if (warn > 0) warn -= dt;
          if (t >= 0) { cpus.forEach(c => { if (c.d >= LEN) return; const tv = LEN / c.tg; c.v += (tv * (1 + Math.sin(t * 6 + c.ph) * .15) - c.v) * dt * 2; c.d += c.v * dt; if (c.d >= LEN && !c.t) { c.t = t; fin.push('c'); } });
            if (!done) { v *= Math.exp(-.9 * dt); d += v * dt; if (d >= LEN) { done = true; fin.push('me'); place = fin.length; const tm = Math.round(t * 10); over = true; beep(880, .3, 'triangle', .06);
              k.later(() => k.end(true, `${tenth(tm)} · ${L('place', { n: place })}`, false, tm), 900); } } } }
        x.fillStyle = '#2a9ad8'; x.fillRect(0, 0, W, H); x.fillStyle = '#d8eef8'; x.fillRect(0, 0, W, LY * .8); x.fillRect(0, H - LY * .4, W, LY * .4);
        for (let i = 0; i <= 4; i++) { const y = LY + i * LH; for (let j = 0; j < 30; j++) { x.fillStyle = j % 2 ? '#e84a4a' : '#fff'; x.fillRect(j * W / 30, y - 2, W / 30, 4); } }
        x.fillStyle = '#1a4a8a'; x.fillRect(PX1, LY, 3, LH * 4); x.fillRect(PX0, LY, 3, LH * 4);
        for (let i = 0; i < 4; i++) { x.fillStyle = '#1a5aa055'; x.fillRect(PX0, LY + i * LH + LH / 2 - 2, PX1 - PX0, 4); }
        const swimmer = (dist, lane, col, me2, sp) => { const sx = PX0 + (PX1 - PX0) * clamp(dist / LEN, 0, 1), sy = LY + lane * LH + LH / 2, s = LH * .28, ph = t * (2 + sp * 3);
          x.fillStyle = '#fff5'; for (let i = 1; i < 4; i++) { x.beginPath(); x.arc(sx - s * i * 1.2, sy + Math.sin(ph + i) * 3, s * (.5 - i * .1) * Math.min(1, sp), 0, TAU); x.fill(); }
          x.strokeStyle = '#f0c8a0'; x.lineWidth = s * .35; x.lineCap = 'round'; const a1 = me2 ? (arm ? 1 : -1) : Math.sin(ph); x.beginPath(); x.moveTo(sx - s * .2, sy); x.lineTo(sx + s * 1.1, sy + a1 * s * .7); x.moveTo(sx - s * .2, sy); x.lineTo(sx - s * 1.3, sy - a1 * s * .5); x.stroke();
          x.fillStyle = '#f0c8a0'; x.beginPath(); x.ellipse(sx - s * .3, sy, s * 1.1, s * .35, 0, 0, TAU); x.fill(); x.fillStyle = col; x.beginPath(); x.arc(sx + s * .55, sy, s * .42, 0, TAU); x.fill(); };
        cpus.forEach((c, i) => swimmer(c.d, i < ME ? i : i + 1, ['#e84a4a', '#7ae86a', '#c86ae8'][i], false, c.v / 2));
        swimmer(d, ME, '#ffd84a', true, v / 2);
        txt(x, L('you'), PX0 - 4, LY + ME * LH + LH / 2, W * .028, '#ffd84a', 'right', 700);
        txt(x, t < 0 ? (t < -.6 ? L('ready') : '…') : t < .8 ? L('go') : tenth(Math.round(t * 10)), W / 2, LY * .42, W * .045, '#1a3a6a');
        txt(x, `${Math.max(0, LEN - d).toFixed(0)} m`, W * .95, LY * .42, W * .035, '#1a3a6a', 'right', 700);
        if (warn > 0) txt(x, wmsg, W / 2, H * .55, W * .05, '#ffd84a');
        if (!started && t >= 0 && t < 2) txt(x, L('swimHelp'), W / 2, H * .97, W * .028, '#fff', 'center', 700);
        k.stat(`${L('left')} / ${L('right')} · <b>${(v * 3.6).toFixed(1)}</b> km/h`);
      });
    } });

  // ================= Saut en longueur =================
  add({ id: 'longueur', grp: 'sport', c: ['#ff9a3a', '#c8402a'], name: T('Saut en longueur', 'Long Jump', 'Nhảy xa'), best: 'high', fmt: v => (v / 100).toFixed(2) + ' m',
    help: T('Trois essais, le meilleur compte. Tape très vite sur « Courir » pour prendre de la vitesse. Avant la planche blanche, garde « Sauter » appuyé : l’angle monte ; lâche pour sauter (vers 30° c’est idéal). Si ton pied dépasse la planche, le saut est nul.',
      'Three attempts, the best one counts. Tap “Run” very fast to build up speed. Before the white board, hold “Jump”: the angle rises; let go to jump (around 30° is ideal). If your foot goes past the board, the jump is a foul.',
      'Ba lượt nhảy, tính lượt xa nhất. Bấm « Chạy » thật nhanh để lấy đà. Trước tấm ván trắng, giữ « Nhảy »: góc nhảy tăng dần; thả ra để bật nhảy (khoảng 30° là đẹp nhất). Nếu chân vượt qua tấm ván thì lượt đó không được tính.'),
    icon: '<rect x="6" y="6" width="88" height="88" rx="14" fill="#8ad0ff"/><rect x="6" y="70" width="50" height="24" fill="#c8402a"/><rect x="56" y="70" width="38" height="24" fill="#f0d890"/><rect x="50" y="70" width="6" height="4" fill="#fff"/><path d="M30 64q24-46 52-6" stroke="#fff" stroke-width="2" stroke-dasharray="4 3" fill="none"/><circle cx="56" cy="30" r="5" fill="#c8402a"/><path d="M56 35l-2 12-10 6M54 47l12 4M55 39l12-4M55 39l-12 -2" stroke="#c8402a" stroke-width="4" stroke-linecap="round" fill="none"/>',
    init(k) {
      const { x, W, H } = canvas(k, .6, 560), RUN = 38, PM = W / 16, GY = H * .78;
      let tries = [], pos = 0, v = 0, ang = 10, hold = false, phase = 'run', air = null, tt = 0, msg = null, over = false, foot = 0, tapsT = [];
      const reset = () => { pos = 0; v = 0; ang = 10; hold = false; phase = 'run'; air = null; tt = 0; foot = 0; };
      const run = () => { if (over || k.busy() || phase !== 'run') return; v = Math.min(11, v + .7); foot = 1 - foot; tapsT.push(tt); beep(300 + foot * 60, .02, 'square', .02); };
      const jumpDown = v2 => { if (over || k.busy()) return; if (v2) { if (phase === 'run') { hold = true; } } else if (hold) { hold = false; if (phase !== 'run') return;
        const over2 = pos - RUN; if (over2 > 0) { tries.push(0); msg = { s: L('foul'), t: 1.6 }; phase = 'land'; beep(160, .3, 'sawtooth', .05); return next(); }
        const th = ang * Math.PI / 180, d = Math.max(0, v * v / 9.81 * Math.sin(3 * Math.min(th, Math.PI / 3)) * .78 - (RUN - pos));
        air = { x0: pos, d, t: 0, dur: .45 + d * .07, h: Math.max(.6, d * Math.tan(th) * .28) }; phase = 'air'; beep(600, .1, 'triangle', .05); } };
      const next = () => { k.later(() => { if (tries.length >= 3) { over = true; const best = Math.max(...tries); k.high(best); k.end(true, `${L('bestJ')} : ${(best / 100).toFixed(2)} m`); } else reset(); }, 1700); };
      pad(k, [{ label: '🏃 ' + L('run'), tap: run, gold: true }, { label: '🦘 ' + L('jump'), hold: jumpDown }]);
      k.key(e => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight' || e.key === 'r') { e.preventDefault(); if (!e.repeat) run(); } if (e.key === ' ' || e.key === 'ArrowUp') { e.preventDefault(); if (!e.repeat) jumpDown(true); } });
      k.keyup(e => { if (e.key === ' ' || e.key === 'ArrowUp') jumpDown(false); });
      loop(k, dt => {
        if (!k.busy() && !over) { tt += dt; if (msg) { msg.t -= dt; if (msg.t <= 0) msg = null; }
          if (phase === 'run') { v *= Math.exp(-.55 * dt); pos += v * dt; if (hold) ang = Math.min(60, ang + 55 * dt);
            if (pos > RUN + 2.5) { tries.push(0); msg = { s: L('foul'), t: 1.6 }; phase = 'land'; hold = false; next(); } }
          if (phase === 'air') { air.t += dt / air.dur; if (air.t >= 1) { air.t = 1; phase = 'land'; const cm = Math.round(air.d * 100); tries.push(cm); msg = { s: (cm / 100).toFixed(2) + ' m', t: 1.6 }; beep(cm > 700 ? 880 : 520, .25, 'triangle', .05); next(); } } }
        const camX = (phase === 'air' || phase === 'land') && air ? air.x0 + air.d * air.t - 4 : pos - 4;
        const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#6ab8f0'); g.addColorStop(1, '#cfeaff'); x.fillStyle = g; x.fillRect(0, 0, W, H);
        x.fillStyle = '#5a9a5a'; x.fillRect(0, GY - H * .1, W, H * .1); for (let i = 0; i < 20; i++) { x.fillStyle = ['#e84a4a', '#3a7ae8', '#ffd84a', '#7ae86a'][i % 4]; x.fillRect(((i * 3.1 - camX * .5) % 20 + 20) % 20 * PM - PM, GY - H * .17, PM * .5, H * .05); }
        const sx = m => (m - camX) * PM;
        x.fillStyle = '#c8402a'; x.fillRect(0, GY, W, H - GY); x.fillStyle = '#f0d890'; x.fillRect(sx(RUN + .2), GY, PM * 12, H - GY);
        x.fillStyle = '#fff'; x.fillRect(sx(RUN - .2), GY, PM * .2, H * .04);
        for (let m = Math.ceil(camX); m < camX + 17; m++) if (m > RUN) { x.fillStyle = '#a08a50'; x.fillRect(sx(m), GY + H * .05, 1, H * .04); if (m % 1 === 0) txt(x, `${m - RUN}`, sx(m), GY + H * .14, W * .022, '#5a4a20', 'center', 600); }
        tries.forEach((c, i) => { if (c) { x.fillStyle = '#5a4a20'; x.beginPath(); x.arc(sx(RUN + c / 100), GY + 3, 3, 0, TAU); x.fill(); } });
        // athlète
        let ax = pos, ay = 0; if (air) { const p = air.t; ax = air.x0 + air.d * p; ay = Math.sin(p * Math.PI) * air.h; }
        const bx = sx(ax), by = GY - ay * PM, s = PM * .9, ph = pos * 3.2;
        x.strokeStyle = '#2a2a4a'; x.lineWidth = s * .18; x.lineCap = 'round'; x.beginPath();
        if (phase === 'air' || phase === 'land') { x.moveTo(bx, by - s * 1.1); x.lineTo(bx + s * .7, by - s * .4); x.moveTo(bx, by - s * 1.1); x.lineTo(bx + s * .6, by - s * .1); }
        else { x.moveTo(bx, by - s * 1.1); x.lineTo(bx + Math.sin(ph) * s * .5, by); x.moveTo(bx, by - s * 1.1); x.lineTo(bx - Math.sin(ph) * s * .5, by); }
        x.moveTo(bx, by - s * 1.1); x.lineTo(bx + s * .1, by - s * 2); x.moveTo(bx + s * .1, by - s * 1.8); x.lineTo(bx + Math.cos(ph) * s * .5, by - s * 1.3); x.moveTo(bx + s * .1, by - s * 1.8); x.lineTo(bx - Math.cos(ph) * s * .5, by - s * 1.3); x.stroke();
        x.fillStyle = '#e84a4a'; x.fillRect(bx - s * .12, by - s * 1.95, s * .3, s * .6); x.fillStyle = '#7a4a2a'; x.beginPath(); x.arc(bx + s * .15, by - s * 2.25, s * .25, 0, TAU); x.fill();
        if (hold && phase === 'run') { x.strokeStyle = '#ffd84a'; x.lineWidth = 3; x.beginPath(); x.moveTo(bx, by); x.lineTo(bx + Math.cos(ang * Math.PI / 180) * PM * 2.5, by - Math.sin(ang * Math.PI / 180) * PM * 2.5); x.stroke(); txt(x, `${Math.round(ang)}°`, bx + PM * 2.8, by - PM * 1.4, W * .035, '#ffd84a'); }
        // compteurs
        txt(x, `${L('attempt')} ${Math.min(3, tries.length + 1)}/3`, W * .03, H * .07, W * .032, '#1a3a6a', 'left', 700);
        txt(x, tries.map(c => c ? (c / 100).toFixed(2) : '✖').join('  ·  '), W * .97, H * .07, W * .032, '#1a3a6a', 'right', 700);
        x.fillStyle = '#0004'; x.fillRect(W * .3, H * .13, W * .4, H * .035); x.fillStyle = v > 9.5 ? '#3ae86a' : v > 7 ? '#ffd84a' : '#ff8a4a'; x.fillRect(W * .3, H * .13, W * .4 * v / 11, H * .035);
        txt(x, `${(v * 3.6).toFixed(0)} km/h`, W / 2, H * .147, W * .026, '#fff', 'center', 700);
        if (msg) txt(x, msg.s, W / 2, H * .38, W * .07, msg.s === L('foul') ? '#ff6a6a' : '#ffd84a');
        else if (phase === 'run' && v < .5 && !tries.length) txt(x, L('jumpHelp'), W / 2, H * .38, W * .026, '#1a3a6a', 'center', 700);
        k.stat(`${L('attempt')} <b>${Math.min(3, tries.length + 1)}</b>/3`);
      });
    } });

  // ================= Đá cầu =================
  add({ id: 'dacau', grp: 'sport', c: ['#ff6a4a', '#ffd84a'], name: T('Đá cầu (volant au pied)', 'Đá cầu (shuttlecock kick)', 'Đá cầu'), best: 'high',
    help: T('Le đá cầu est un jeu de volant qu’on se renvoie avec le pied, très populaire au Vietnam. Touche le cầu quand il descend dans la zone claire près du sol : le joueur le frappe et le renvoie en l’air. Touche-le plutôt sur un côté pour l’envoyer de l’autre côté. Le vent se lève peu à peu. S’il touche le sol, c’est fini.',
      'Đá cầu is a shuttlecock game played with the feet, hugely popular in Vietnam. Tap the shuttlecock as it comes down into the light zone near the ground: the player kicks it back up. Tap it off-centre to send it the other way. The wind picks up little by little. If it touches the ground, the game is over.',
      'Đá cầu là trò chơi dùng chân tâng quả cầu, rất phổ biến ở Việt Nam. Chạm vào quả cầu khi nó rơi xuống vùng sáng gần mặt đất: người chơi sẽ tâng cầu lên. Chạm lệch về một bên để đẩy cầu sang phía bên kia. Gió mạnh dần lên. Cầu chạm đất là thua.'),
    icon: '<rect x="6" y="6" width="88" height="88" rx="14" fill="#ffe8b0"/><path d="M50 18l-10 22h20z" fill="#ff6a4a"/><path d="M46 18l-14 18M54 18l14 18M50 16v22" stroke="#e8403a" stroke-width="2"/><rect x="42" y="40" width="16" height="6" rx="3" fill="#555"/><path d="M40 92l6-26 8 0 4 12 14 -6" stroke="#2a4a8a" stroke-width="6" stroke-linecap="round" fill="none"/>',
    init(k) {
      const { cv, x, W, H, pt } = canvas(k, 1.35, 440), GY = H * .9, ZONE = H * .58, G = H * 1.1;
      let c = { x: W / 2, y: H * .3, vx: 0, vy: 0, rot: 0 }, kicks = 0, wind = 0, over = false, started = false, px = W / 2, kickT = 0, pop = null, t = 0;
      k.on(cv, 'pointerdown', e => { e.preventDefault(); if (over || k.busy()) return; const [tx, ty] = pt(e); started = true;
        if (c.y < ZONE - H * .03 || Math.abs(tx - c.x) > W * .17 || Math.abs(ty - c.y) > H * .2) return;
        const off = clamp((c.x - tx) / (W * .12), -1, 1); c.vy = -H * (1.05 + Math.random() * .12); c.vx = off * W * .55 + (W / 2 - c.x) * .25 + (Math.random() - .5) * W * .1; kicks++; kickT = .25; px = c.x;
        beep(380 + Math.min(kicks, 30) * 12, .06, 'triangle', .05); if (kicks % 10 === 0) pop = { s: `${kicks} !`, t: 1 }; });
      loop(k, dt => {
        if (!k.busy() && !over) { t += dt; if (kickT > 0) kickT -= dt; if (pop) { pop.t -= dt; if (pop.t <= 0) pop = null; }
          if (started) { wind = Math.sin(t * .4) * Math.min(1, kicks / 25) * W * .35;
            c.vy += G * dt; c.vy *= Math.exp(-.9 * dt); c.vx += (wind - c.vx) * .5 * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.rot += c.vx * dt * .02;
            if (c.x < W * .05) { c.x = W * .05; c.vx = Math.abs(c.vx) * .5; } if (c.x > W * .95) { c.x = W * .95; c.vx = -Math.abs(c.vx) * .5; }
            if (c.y > GY - H * .02) { over = true; beep(150, .35, 'sawtooth', .06); k.high(kicks); k.later(() => k.end(false, `${L('dropped')} · ${L('kicks')} ${kicks}`), 700); } }
          px += (clamp(c.x, W * .1, W * .9) - px) * Math.min(1, dt * 4); }
        const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#ffd8a0'); g.addColorStop(1, '#fff2d8'); x.fillStyle = g; x.fillRect(0, 0, W, H);
        x.fillStyle = '#e8b86a'; x.beginPath(); x.arc(W * .8, H * .15, W * .08, 0, TAU); x.fill();
        x.fillStyle = '#5a8a4a'; for (let i = 0; i < 5; i++) { x.beginPath(); x.ellipse(i * W / 4, GY - H * .02, W * .14, H * .05, 0, Math.PI, TAU); x.fill(); }
        x.fillStyle = '#c8a878'; x.fillRect(0, GY, W, H - GY);
        x.fillStyle = '#ffffff30'; x.fillRect(0, ZONE, W, GY - ZONE); x.strokeStyle = '#fff8'; x.setLineDash([6, 6]); x.beginPath(); x.moveTo(0, ZONE); x.lineTo(W, ZONE); x.stroke(); x.setLineDash([]);
        // joueur
        const s = H * .085, hip = [px, GY - s * 1.1], kk = kickT > 0 ? kickT / .25 : 0;
        x.strokeStyle = '#2a4a8a'; x.lineWidth = s * .2; x.lineCap = 'round'; x.beginPath(); x.moveTo(...hip); x.lineTo(px - s * .3, GY); x.moveTo(...hip); x.lineTo(px + s * (.2 + kk * .6), GY - s * (.1 + kk * .9)); x.stroke();
        x.strokeStyle = '#fff'; x.beginPath(); x.moveTo(...hip); x.lineTo(px, hip[1] - s * .9); x.moveTo(px, hip[1] - s * .75); x.lineTo(px - s * .5, hip[1] - s * .4); x.moveTo(px, hip[1] - s * .75); x.lineTo(px + s * .5, hip[1] - s * .45); x.stroke();
        x.fillStyle = '#f0c8a0'; x.beginPath(); x.arc(px, hip[1] - s * 1.15, s * .25, 0, TAU); x.fill(); x.fillStyle = '#222'; x.beginPath(); x.arc(px, hip[1] - s * 1.22, s * .25, Math.PI, TAU); x.fill();
        // cầu
        x.save(); x.translate(c.x, c.y); x.rotate(clamp(c.vx / (W * 2), -.6, .6) + (c.vy > 0 ? 0 : Math.PI)); const r = W * .03;
        x.fillStyle = '#ff6a4a'; x.beginPath(); x.moveTo(-r * .4, 0); x.lineTo(-r * 1.4, -r * 2.6); x.lineTo(r * 1.4, -r * 2.6); x.lineTo(r * .4, 0); x.fill();
        x.strokeStyle = '#e8403a'; x.lineWidth = 1.5; for (let i = -2; i <= 2; i++) { x.beginPath(); x.moveTo(0, 0); x.lineTo(i * r * .6, -r * 2.6); x.stroke(); }
        x.fillStyle = '#ffd84a'; x.fillRect(-r * .9, -r * 2.8, r * 1.8, r * .4); x.fillStyle = '#555'; x.beginPath(); x.ellipse(0, r * .2, r * .7, r * .35, 0, 0, TAU); x.fill(); x.restore();
        txt(x, String(kicks), W / 2, H * .08, W * .1, '#c8402a');
        if (Math.abs(wind) > W * .05) txt(x, `${wind < 0 ? '←' : '→'} ${L('wind') || ''}`, W * .9, H * .08, W * .035, '#7a5a3a', 'right', 700);
        if (pop) txt(x, pop.s, W / 2, H * .3, W * .09, '#ffd84a');
        if (!started) txt(x, L('kickHelp'), W / 2, H * .5, W * .03, '#5a3a1a', 'center', 700);
        k.stat(`${L('kicks')} <b>${kicks}</b>`);
      });
    } });

  // Anciennes versions du bowling et du patinage (records non comparables) : on efface leurs records locaux.
  try { const r = JSON.parse(localStorage.getItem('mt-arc') || '{}'); let ch = false; for (const key in r) if (key === 'bowling' || /^patinage(-d)?$/.test(key)) { delete r[key]; ch = true; } if (ch) localStorage.setItem('mt-arc', JSON.stringify(r)); } catch { /* stockage indisponible */ }

  // Les jeux de sport déjà présents rejoignent la section Sport.
  ['paddle', 'hockey', 'golf', 'pool', 'basket', 'archery'].forEach(id => { const g = A.games.find(o => o.id === id); if (g && !g.grp) g.grp = 'sport'; });
})();
