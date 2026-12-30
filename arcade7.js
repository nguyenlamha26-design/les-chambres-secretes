// Jeux hors ligne, septième série : le sport. Escrime, tirs au but, patinage artistique, slalom à ski, bowling,
// natation, saut en longueur et đá cầu. Code, dessins et règles écrits de zéro.
(() => {
  'use strict';
  // Pièces 3D (pieces.js) ; sans elles, chaque jeu garde son ancien dessin
  const P3 = window.Pieces || { pose: () => false, dalle: () => false, sol: () => false, bois: () => false, poseEmo: () => false, bille: () => false, url: () => '', emo: e => e, charge() {} };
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
  const txt = (x, s, px, py, size, col = '#fff', align = 'center', weight = 800) => { x.font = `${weight} ${Math.round(size)}px Be Vietnam Pro, Segoe UI, system-ui, sans-serif`; x.textAlign = align; x.textBaseline = 'middle'; const lw = x.canvas.width / Math.abs(x.getTransform().a || 1) * .95, mw = align === 'center' ? x.measureText(s).width : 0; if (mw > lw) { size *= lw / mw; x.font = `${weight} ${size.toFixed(1)}px Be Vietnam Pro, Segoe UI, system-ui, sans-serif`; } x.lineJoin = 'round'; x.lineWidth = Math.max(2.4, size / 6); const cl = /^#([0-9a-f]{6}|[0-9a-f]{3})/i.exec(col), v = cl ? (cl[1].length === 3 ? [...cl[1]].map(c => c + c) : cl[1].match(/../g)).map(c => parseInt(c, 16)) : [255, 255, 255]; x.strokeStyle = v[0] * .3 + v[1] * .59 + v[2] * .11 < 128 ? '#fffc' : '#000a'; x.strokeText(s, px, py); x.fillStyle = col; x.fillText(s, px, py); };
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
        if (window.Ames) {
          const S2 = s * 1.18, moi = f === p, tt = performance.now() / 1000, l = f.lis = (f.lis || 0) + (lun - (f.lis || 0)) * .35, bob = f.move ? Math.abs(Math.sin(tt * 9)) * .08 : Math.sin(tt * 4 + (moi ? 0 : 1)) * .03, h = [bx + d * S2 * .18 * l, GY - S2 * (1.12 - .28 * Math.max(0, l) + bob)], c = [h[0] + d * S2 * (.12 + .2 * l), h[1] - S2 * .8];
          const m = f.st === 'parry' ? [c[0] + d * S2 * .62, c[1] - S2 * .02] : [c[0] + d * S2 * (.62 + .32 * Math.max(0, l) - (l < 0 ? .2 : 0)), c[1] + S2 * .3], pas = f.move ? Math.sin(tt * 9) * .14 : 0;
          const hum = phase === 'point' && flash ? ((flash === 'p') === moi ? 'joie' : 'triste') : f.st === 'stun' ? 'surprise' : f.st === 'lunge' ? 'effort' : phase === 'guard' ? 'neutre' : 'concentre';
          Ames.ancre(x, bx, GY + 2, S2 * .5);
          if (Ames.corps(x, { cou: c, bassin: h, pD: [h[0] + d * S2 * (.42 + .5 * Math.max(0, l) + pas), GY - S2 * .24], pG: [bx - d * S2 * (.5 - pas), GY - S2 * .24], mD: m, mG: [c[0] - d * S2 * .5, c[1] - S2 * (.1 - .5 * Math.max(0, l))] }, { qui: moi ? 'tom' : 'aya', id: 'esc' + (moi ? 1 : 2), r: S2 * .45, dir: d, humeur: hum, haut: moi ? '#f7f8ff' : '#ffd9d9', pantalon: moi ? '#eef0fa' : '#ffcccc', manches: true, gant: moi ? '#4a8af0' : '#e8504a', chaussure: moi ? '#4a8af0' : '#e8504a', masque: phase === 'fight' })) {
            const a = f.st === 'parry' ? -.95 : l > .3 ? -.05 : -.28, tip = [m[0] + d * Math.cos(a) * s * 1.25, m[1] + Math.sin(a) * s * 1.25]; x.lineCap = 'round'; x.strokeStyle = '#0005'; x.lineWidth = 4; x.beginPath(); x.moveTo(...m); x.lineTo(...tip); x.stroke(); x.strokeStyle = f.st === 'stun' ? '#ff8a8a' : '#f2f5ff'; x.lineWidth = 2.2; x.beginPath(); x.moveTo(...m); x.lineTo(...tip); x.stroke(); x.fillStyle = '#ffd05a'; x.beginPath(); x.ellipse(m[0] + d * s * .1, m[1], s * .06, s * .15, a * d, 0, TAU); x.fill();
            if (f.st === 'lunge' && f.t < f.w) { x.fillStyle = '#ffd84a'; x.beginPath(); x.arc(tip[0], tip[1], s * .1, 0, TAU); x.fill(); } return; }
        }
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
        if (!Fonds.pose(x, 'escrime', 0, 0, W, H)) { x.fillStyle = '#1a1e2e'; x.fillRect(0, 0, W, H);
        x.fillStyle = '#2a3048'; for (let i = 0; i < 8; i++) x.fillRect(i * W / 8 + 4, H * .18, W / 8 - 8, H * .3);
        x.fillStyle = '#9aa0b0'; x.fillRect(0, GY, W, H * .06); x.fillStyle = '#c8ccd8'; x.fillRect(0, GY, W, 3);
        [1.5, 4, 5.5, 7, 9.5].forEach(m => { x.fillStyle = '#fff6'; x.fillRect(m * sc - 1, GY, 2, H * .06); }); }
        x.fillStyle = flash === 'p' ? '#3ae86a' : '#253'; x.beginPath(); x.arc(W * .4, H * .09, W * .025, 0, TAU); x.fill();
        x.fillStyle = flash === 'c' ? '#ff4a4a' : '#522'; x.beginPath(); x.arc(W * .6, H * .09, W * .025, 0, TAU); x.fill();
        if (phase !== 'point') flash = null;
        fencer(p, '#f4f4fa'); fencer(c, '#ffd0d0');
        txt(x, `${sy}`, W * .3, H * .09, W * .07, '#7affa0'); txt(x, `${sc2}`, W * .7, H * .09, W * .07, '#ff9a9a');
        txt(x, L('you'), W * .3, H * .17, W * .032, '#fff', 'center', 600); txt(x, L('cpu'), W * .7, H * .17, W * .032, '#fff', 'center', 600);
        if (phase !== 'fight' || pt > 0) txt(x, msg, W / 2, H * .9, W * .055);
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
        if (!Fonds.pose(x, 'penalty', 0, 0, W, H)) { x.fillStyle = '#2a9a4a'; x.fillRect(0, 0, W, H); for (let i = 0; i < 6; i++) { x.fillStyle = i % 2 ? '#2fa652' : '#289446'; x.fillRect(0, H * .48 + i * H * .09, W, H * .09); }
        x.fillStyle = '#1a6a32'; x.fillRect(0, 0, W, G.t - 6); x.fillStyle = '#fff'; x.fillRect(0, G.b, W, 3);
        x.strokeStyle = '#fff5'; x.lineWidth = 1; for (let i = G.l; i <= G.r; i += W * .035) { x.beginPath(); x.moveTo(i, G.t); x.lineTo(i, G.b); x.stroke(); } for (let j = G.t; j <= G.b; j += W * .035) { x.beginPath(); x.moveTo(G.l, j); x.lineTo(G.r, j); x.stroke(); }
        x.strokeStyle = '#fff'; x.lineWidth = W * .018; x.beginPath(); x.moveTo(G.l, G.b); x.lineTo(G.l, G.t); x.lineTo(G.r, G.t); x.lineTo(G.r, G.b); x.stroke(); }
        // gardien
        const kx = keeper.x, ky = keeper.y, tilt = clamp((keeper.x - W / 2) / (W * .35), -1, 1);
        const gagne = phase === 'result' && (res !== L('goal')), tps = performance.now() / 1000, plonge = Math.abs(tilt) > .06 || ky < G.b - KH * 1.02, moiG = turn === 'keep';
        const gardien = () => { if (!window.Ames) return false; const perdu = phase === 'result' && !gagne && !plonge, v = Math.sin(tps * 5) * .03, R0 = KH * .27; x.save(); x.translate(kx, ky + KH * .5); if (!plonge) Ames.ancre(x, 0, KH * .42, R0 * 1.3); x.rotate(tilt * 1.1); const ecart = plonge ? .3 : .24;
          const ok = Ames.corps(x, { cou: [0, -KH * (.52 - v)], bassin: [0, KH * (-.06 + v)], tete: [0, -KH * (.8 - v)], mG: perdu ? [-KH * .1, -KH * .72] : plonge || gagne ? [-KH * .42, -KH * 1.12] : [-KH * .55, -KH * (.2 - v * 2)], mD: perdu ? [KH * .26, -KH * .72] : plonge || gagne ? [KH * .42, -KH * 1.12] : [KH * .55, -KH * (.2 + v * 2)], pG: [-KH * ecart, KH * .32], pD: [KH * ecart, KH * .32], aG: 0 }, { qui: moiG ? 'tom' : 'omar', id: 'gar' + moiG, r: R0, face: true, dir: tilt < -.03 ? -1 : 1, sG: 1, sD: -1, tG: 1, tD: -1, lj: KH * .24, lb: KH * .3, haut: moiG ? '#ffd84a' : '#f05a3e', bas: '#23305a', chaussure: '#2a2f45', manches: true, ouverte: true, humeur: phase === 'result' ? (gagne ? 'joie' : 'triste') : phase === 'fly' ? 'effort' : 'concentre' }); x.restore(); return ok; };
        if (!gardien()) {
        x.save(); x.translate(kx, ky + KH * .5); x.rotate(tilt * 1.1); x.fillStyle = turn === 'keep' ? '#ffd84a' : '#e8503a';
        x.fillRect(-KH * .22, -KH * .5, KH * .44, KH * .8); x.beginPath(); x.arc(0, -KH * .68, KH * .17, 0, TAU); x.fillStyle = '#f0c8a0'; x.fill();
        x.strokeStyle = turn === 'keep' ? '#ffd84a' : '#e8503a'; x.lineWidth = KH * .14; x.lineCap = 'round'; x.beginPath(); x.moveTo(-KH * .2, -KH * .4); x.lineTo(-KH * .55, -KH * .85); x.moveTo(KH * .2, -KH * .4); x.lineTo(KH * .55, -KH * .85); x.moveTo(-KH * .12, KH * .3); x.lineTo(-KH * .2, KH * .7); x.moveTo(KH * .12, KH * .3); x.lineTo(KH * .2, KH * .7); x.stroke(); x.restore(); }
        // tireur : il attend près du ballon, prend son élan, frappe, puis réagit
        const tireur = () => { if (!window.Ames) return false; const s = W * .1, moi = turn === 'shoot', att = phase === 'wait', elan = phase === 'runup' ? clamp(t / .9, 0, 1) : att ? 0 : 1, fr = phase === 'fly' ? clamp(ball.t * 3, 0, 1) : phase === 'result' ? 1 : 0, bx0 = SPOT[0] - W * .22 + W * .13 * elan, by0 = SPOT[1] + H * .055, but = phase === 'result' && res === L('goal'), saut = but ? Math.abs(Math.sin(tps * 7)) * s * .35 : 0;
          const j = Ames.course(bx0, by0 - saut, s, tps * 13, phase === 'runup' ? 1 : 0); if (phase === 'fly') { j.pD = [bx0 + s * .85 * Math.sin(fr * Math.PI * .5), by0 - s * (.3 + .35 * fr)]; j.aD = -.5; j.mG = [bx0 + s * .5, j.cou[1] + s * .1]; j.mD = [bx0 - s * .55, j.cou[1] + s * .3]; } if (but) { j.mG = [bx0 - s * .68, j.cou[1] - s * .68]; j.mD = [bx0 + s * .72, j.cou[1] - s * .68]; } else if (phase === 'result') { j.mG = [bx0 - s * .1, j.cou[1] - s * .3]; j.mD = [bx0 + s * .3, j.cou[1] - s * .32]; }
          Ames.ancre(x, bx0, by0, s * .5); return Ames.corps(x, j, { qui: moi ? 'tom' : 'omar', id: 'tir' + moi, r: s * .46, haut: moi ? '#ffd84a' : '#f05a3e', bas: '#23305a', chaussure: '#f4f4f6', humeur: phase === 'result' ? (but ? 'joie' : 'triste') : phase === 'fly' ? 'effort' : 'concentre' }); };
        if (!tireur() && turn === 'keep' && phase === 'runup') { const r = clamp(t / .9, 0, 1), sx = SPOT[0] - W * .18 * (1 - r), sy = SPOT[1] + H * .1 * (1 - r); x.fillStyle = '#3a6ae8'; x.fillRect(sx - 10, sy - 34, 20, 26); x.fillStyle = '#f0c8a0'; x.beginPath(); x.arc(sx, sy - 42, 8, 0, TAU); x.fill(); }
        // ballon
        let bx = SPOT[0], by = SPOT[1], br = W * .035;
        if (ball) { const p = ball.t, arc = Math.sin(p * Math.PI) * H * .08; bx = ball.x0 + (ball.x1 - ball.x0) * p; by = ball.y0 + (ball.y1 - ball.y0) * p - arc; br = W * (.035 - p * .014); }
        x.fillStyle = '#0003'; x.beginPath(); x.ellipse(bx, ball ? ball.y0 + (ball.y1 - ball.y0) * ball.t : by + br, br, br * .35, 0, 0, TAU); x.fill();
        if (!P3.pose(x, 'foot', bx, by, br * 2.15, 0, { ang: ball ? ball.t * 9 : 0 })) { x.fillStyle = '#fff'; x.beginPath(); x.arc(bx, by, br, 0, TAU); x.fill(); x.fillStyle = '#222'; x.beginPath(); x.arc(bx, by, br * .38, 0, TAU); x.fill(); }
        // tableau
        const dots = (arr, y, lab) => { txt(x, lab, W * .05, y, W * .032, '#fff', 'left', 700); for (let i = 0; i < Math.max(5, arr.length); i++) { const cx = W * .25 + i * W * .07; x.fillStyle = arr[i] === undefined ? '#fff3' : arr[i] ? '#3ae86a' : '#e84a4a'; x.beginPath(); x.arc(cx, y, W * .018, 0, TAU); x.fill(); } };
        dots(me, H * .04, L('you')); dots(cp, H * .09, L('cpu'));
        if (resT > 0) txt(x, res, W / 2, H * .53, W * .085, res === L('goal') ? '#ffd84a' : '#fff');
        else if (!over && (phase === 'wait' || phase === 'runup')) txt(x, msg, W / 2, H * .53, W * .036, '#fff', 'center', 700);
        k.stat(`${L('you')} <b>${me.filter(Boolean).length}</b> – <b>${cp.filter(Boolean).length}</b> ${L('cpu')}`);
      });
    } });

  // ================= Patinage artistique =================
  // Programme de 6 figures au choix : saut (1 à 4 tours) ou pirouette.
  // Saut : ① appuyer quand le curseur passe dans la zone verte (appel), ② la patineuse tourne seule en l'air,
  // appuyer quand le cercle se referme sur ses patins (réception). Pirouette : taper vite pour tourner vite.
  // La patineuse est un petit modèle 3D (articulations en x, y, z) qui pivote réellement autour de son axe.
  const SK = {
    skPick: T('Choisis ta figure n° {n} sur 6', 'Choose element {n} of 6', 'Chọn động tác thứ {n}/6'),
    skJ1: T('Saut simple', 'Single jump', 'Nhảy 1 vòng'), skJ2: T('Saut double', 'Double jump', 'Nhảy 2 vòng'), skJ3: T('Saut triple', 'Triple jump', 'Nhảy 3 vòng'), skJ4: T('Saut quadruple', 'Quad jump', 'Nhảy 4 vòng'), skSp: T('Pirouette', 'Spin', 'Xoay tại chỗ'),
    skTurn: T('{n} tour', '{n} turn', '{n} vòng'), skTurns: T('{n} tours', '{n} turns', '{n} vòng'), skPts: T('{n} pts', '{n} pts', '{n} điểm'),
    skBtnPick: T('⬆️ Choisis une figure', '⬆️ Choose an element', '⬆️ Chọn một động tác'), skBtnJump: T('🦘 SAUTE !', '🦘 JUMP!', '🦘 NHẢY!'), skBtnLand: T('⛸️ ATTERRIS !', '⛸️ LAND!', '⛸️ TIẾP ĐẤT!'), skBtnSpin: T('🌀 TOURNE !', '🌀 SPIN!', '🌀 XOAY!'),
    skStep1: T('① Appuie quand le curseur est dans le VERT', '① Press when the marker is in the GREEN', '① Bấm khi con trỏ ở vùng XANH'),
    skStep2: T('② Appuie quand le cercle touche ses patins', '② Press when the ring reaches her skates', '② Bấm khi vòng tròn chạm giày trượt'),
    skStepSpin: T('Tape très vite pour tourner vite !', 'Tap very fast to spin fast!', 'Bấm thật nhanh để xoay thật nhanh!'),
    skPerfect: T('PARFAIT !', 'PERFECT!', 'HOÀN HẢO!'), skGood: T('Bien !', 'Good!', 'Tốt!'), skFall: T('Chute…', 'Fall…', 'Ngã rồi…'),
    skShort: T('Pas assez d’élan : il manquait des tours', 'Not enough lift: turns missing', 'Bật chưa đủ: thiếu vòng'), skLate: T('Réception manquée', 'Missed landing', 'Tiếp đất hỏng'),
    skPos: T('Debout|Arabesque|Assise', 'Upright|Camel|Sit', 'Đứng|Chim én|Ngồi'), skSpeed: T('Vitesse', 'Speed', 'Tốc độ'),
    skFast: T('Tourbillon !', 'Whirlwind!', 'Xoay như lốc!'), skSlow: T('Un peu lente', 'A bit slow', 'Hơi chậm'),
    skEl: T('Figure {n}/6', 'Element {n}/6', 'Động tác {n}/6'), skTes: T('Note du programme', 'Program score', 'Điểm bài thi')
  };
  for (const k2 in SK) S[k2] = SK[k2];
  // Figures : tours, valeur de base, largeur de la zone verte (plus c'est dur, plus elle est étroite)
  const SKEL = [{ n: 1, v: 1, z: .36, k: 'skJ1' }, { n: 2, v: 2.5, z: .26, k: 'skJ2' }, { n: 3, v: 5, z: .17, k: 'skJ3' }, { n: 4, v: 9, z: .1, k: 'skJ4' }, { spin: 1, v: 4, k: 'skSp' }];
  // Poses : r = abaissement du bassin, puis articulations [avant, bas, côté] (pied d'appui au sol à y + r = 1)
  const SKP = {
    glide: { r: 0, nk: [.15, -.72, 0], hd: [.22, -.98, 0], eL: [.1, -.62, .45], hL: [.2, -.58, .82], eR: [-.1, -.62, -.45], hR: [-.25, -.6, -.8], kL: [.05, .5, .1], fL: [0, 1, .1], kR: [-.38, .42, -.08], fR: [-.82, .5, -.08] },
    crouch: { r: .22, nk: [.25, -.66, 0], hd: [.34, -.9, 0], eL: [-.2, -.45, .3], hL: [-.45, -.25, .35], eR: [-.2, -.45, -.3], hR: [-.45, -.25, -.35], kL: [.38, .36, .1], fL: [0, .78, .1], kR: [.3, .38, -.1], fR: [-.05, .78, -.1] },
    tuck: { r: 0, nk: [0, -.75, 0], hd: [0, -1, 0], eL: [.16, -.5, .2], hL: [.18, -.62, -.12], eR: [.16, -.5, -.2], hR: [.18, -.62, .12], kL: [0, .5, .04], fL: [0, 1, -.03], kR: [0, .5, -.04], fR: [0, 1, .03] },
    open: { r: 0, nk: [0, -.75, 0], hd: [0, -1, 0], eL: [0, -.65, .45], hL: [0, -.6, .85], eR: [0, -.65, -.45], hR: [0, -.6, -.85], kL: [0, .5, .06], fL: [0, 1, .04], kR: [0, .5, -.06], fR: [0, 1, -.04] },
    land: { r: .08, nk: [.12, -.68, 0], hd: [.18, -.93, 0], eL: [.05, -.7, .5], hL: [.1, -.78, .9], eR: [-.05, -.7, -.5], hR: [-.1, -.78, -.9], kL: [.12, .48, .1], fL: [0, .92, .1], kR: [-.42, .32, -.08], fR: [-.95, .28, -.08] },
    up: { r: 0, nk: [0, -.75, 0], hd: [0, -1, 0], eL: [0, -1.02, .2], hL: [0, -1.32, .04], eR: [0, -1.02, -.2], hR: [0, -1.32, -.04], kL: [0, .5, .08], fL: [0, 1, .05], kR: [.25, .45, -.02], fR: [.02, .72, .04] },
    camel: { r: .05, nk: [.75, -.02, 0], hd: [1, -.06, 0], eL: [.62, .02, .48], hL: [.6, .05, .88], eR: [.62, .02, -.48], hR: [.6, .05, -.88], kL: [0, .47, .08], fL: [0, .95, .06], kR: [-.5, -.08, -.04], fR: [-1, -.14, -.04] },
    sit: { r: .42, nk: [.25, -.68, 0], hd: [.32, -.93, 0], eL: [.5, -.42, .22], hL: [.9, -.32, .14], eR: [.5, -.42, -.22], hR: [.9, -.32, -.14], kL: [.42, .22, .1], fL: [0, .58, .1], kR: [.5, .12, -.12], fR: [1, .14, -.12] }
  };
  const skCopy = p => { const o = { r: p.r }; for (const j in p) if (j !== 'r') o[j] = p[j].slice(); return o; };

  add({ id: 'skate', grp: 'sport', big: true, c: ['#bfe8ff', '#7a5ae8'], name: T('Patinage artistique', 'Figure Skating', 'Trượt băng nghệ thuật'), best: 'high', fmt: v => (v / 100).toFixed(2),
    help: T('Enchaîne 6 figures. Avant chacune, choisis un saut (1 à 4 tours : plus il y a de tours, plus ça rapporte, mais plus la zone verte est petite) ou une pirouette. SAUT : ① appuie quand le curseur passe dans la zone verte pour sauter ; ② la patineuse tourne toute seule en l’air : appuie quand le cercle se referme sur ses patins pour bien atterrir. PIROUETTE : tape très vite pour la faire tourner vite pendant qu’elle change de position. Joue avec le gros bouton, la barre d’espace ou en touchant la piste.',
      'Perform 6 elements. Before each one, choose a jump (1 to 4 turns: more turns score more, but the green zone gets smaller) or a spin. JUMP: ① press when the marker passes through the green zone to take off; ② the skater spins by herself in the air: press when the ring closes on her skates to land cleanly. SPIN: tap very fast to make her spin fast while she changes position. Play with the big button, the space bar or by touching the rink.',
      'Thực hiện 6 động tác. Trước mỗi động tác, chọn một cú nhảy (1 đến 4 vòng: càng nhiều vòng càng nhiều điểm, nhưng vùng xanh càng hẹp) hoặc xoay tại chỗ. NHẢY: ① bấm khi con trỏ đi qua vùng xanh để bật nhảy; ② vận động viên tự xoay trên không: bấm khi vòng tròn khép lại đúng giày trượt để tiếp đất đẹp. XOAY: bấm thật nhanh để cô ấy xoay nhanh trong khi đổi tư thế. Chơi bằng nút lớn, phím cách hoặc chạm vào sân băng.'),
    icon: '<rect x="6" y="6" width="88" height="88" rx="14" fill="#dff2ff"/><ellipse cx="50" cy="84" rx="36" ry="6" fill="#a8d8f0"/><path d="M30 60q20 -50 40 0" stroke="#7a5ae8" stroke-width="2" stroke-dasharray="4 3" fill="none"/><circle cx="50" cy="20" r="6" fill="#7a5ae8"/><path d="M50 26v22M50 32l-7 6M50 32l7 6M50 48l-4 12M50 48l4 12" stroke="#7a5ae8" stroke-width="5" stroke-linecap="round"/><path d="M36 30a16 6 0 1 0 28 0" stroke="#c86ae8" stroke-width="3" fill="none"/><text x="50" y="77" font-size="13" text-anchor="middle" font-weight="800" fill="#7a5ae8">3A</text>',
    init(k) {
      const { cv, x: c, W, H } = canvas(k, (window.innerWidth || 800) < 600 ? .95 : .62, 940), GY = H * .82, SZ = H * .14;
      let phase = 'pick', el = null, t = 0, sx = W * .3, dir = 1, spd = W * .16, ang = 0, tilt = 0, h = 0, over = false;
      let cur = skCopy(SKP.glide), tgt = SKP.glide, rate = 10, msg = null, done = [], spray = [], trail = [], flashes = [], pops = [];
      let J = null, S2 = null; // état du saut / de la pirouette en cours
      const tot = () => done.reduce((a, d) => a + d.pts, 0);
      // --- choix de la figure ---
      const ui = k.add('div', 'skpick');
      const stars = n => '★'.repeat(n) + '☆'.repeat(4 - n);
      const paintUI = () => {
        ui.innerHTML = SKEL.map((e, i) => `<button class="abtn skel${e.spin ? ' spin' : ''}" data-e="${i}"${phase === 'pick' && !over ? '' : ' disabled'}><b>${e.spin ? '🌀' : '🦘'} ${esc(L(e.k))}</b><small>${e.spin ? esc(L('skPos').split('|').join(' → ')) : esc(L(e.n > 1 ? 'skTurns' : 'skTurn', { n: e.n }))} · ${esc(L('skPts', { n: e.v }))}</small><small class="st">${e.spin ? '⚡⚡' : stars(e.n)}</small></button>`).join('');
        ui.querySelectorAll('[data-e]').forEach(b => { b.onclick = () => { if (phase !== 'pick' || over || k.busy()) return; start(SKEL[+b.dataset.e]); }; });
      };
      const esc = s => String(s).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[ch]);
      const main = pad(k, [{ label: L('skBtnPick'), tap: () => act(), gold: true }]);
      const btn = main.querySelector('button'); btn.classList.add('skbig');
      const setBtn = () => { btn.textContent = L(phase === 'run' ? 'skBtnJump' : phase === 'air' ? 'skBtnLand' : phase === 'spin' ? 'skBtnSpin' : 'skBtnPick'); btn.disabled = !(phase === 'run' || phase === 'air' || phase === 'spin'); };
      k.key(e => { if (e.key === ' ' || e.key === 'ArrowUp' || e.key === 'Enter') { e.preventDefault(); if (!e.repeat) act(); } });
      cv.addEventListener('pointerdown', e => { e.preventDefault(); act(); });
      paintUI(); setBtn();
      cv.skState = () => ({ phase, el, J, S2, t }); // lecture seule, pour les tests

      function start(e) {
        el = e; t = 0; msg = null; beep(520, .06, 'triangle', .04);
        if (e.spin) { phase = 'spin'; S2 = { t: 0, v: 1.6, sum: 0, pos: -1 }; tgt = SKP.up; }
        else { phase = 'run'; J = { p: 0, q: null, ct: 0, at: 0, dur: .8 + .24 * e.n, land: null, turns: 0, shown: 0 }; tgt = SKP.glide; }
        paintUI(); setBtn();
      }
      function act() {
        if (over || k.busy()) return;
        if (phase === 'run' && J.q == null) { // appel
          const m = (1 - Math.cos(J.p)) / 2, d = Math.abs(m - .5) / (el.z / 2); J.q = 1 - d; J.ct = .2; J.m = m; tgt = SKP.crouch; rate = 16; beep(J.q >= 0 ? 600 : 260, .08, 'triangle', .05);
          if (J.q < 0) pops.push({ s: '✗', x: W / 2, y: H * .3, t: .8, col: '#ff6a6a' });
        } else if (phase === 'air' && J.land == null) { J.land = J.at; }
        else if (phase === 'spin') { S2.v = Math.min(6.5, S2.v + 1); beep(300 + S2.v * 60, .03, 'sine', .025); for (let i = 0; i < 3; i++) spray.push({ x: sx + (Math.random() - .5) * SZ, y: GY, vx: (Math.random() - .5) * W * .5, vy: -Math.random() * H * .12, t: .5 }); }
      }
      function takeoff() { phase = 'air'; J.at = 0; J.turns = J.q >= 0 ? el.n : Math.max(.3, el.n - .5 - Math.min(.45, -J.q * .3)); J.hm = SZ * (1 + .28 * el.n) * (J.q >= 0 ? .82 + .18 * J.q : .6); tgt = SKP.tuck; rate = 18; setBtn(); beep(700, .07, 'triangle', .04); }
      function finish(kind, pts, note) {
        phase = 'out'; const ok = kind !== 'fall';
        done.push({ e: el, ok, pts: Math.round(pts * 100) / 100 });
        msg = { s: ok ? L(kind === 'perfect' ? 'skPerfect' : 'skGood') : L('skFall'), sub: note || '', pts: done[done.length - 1].pts, t: 1.8, bad: !ok };
        if (ok) { tgt = SKP.land; rate = 14; for (let i = 0; i < 26; i++) spray.push({ x: sx, y: GY, vx: (Math.random() - .5) * W * .6, vy: -Math.random() * H * .25, t: .7 }); for (let i = 0; i < (kind === 'perfect' ? 14 : 6); i++) flashes.push({ x: Math.random() * W, y: H * (.08 + Math.random() * .3), t: Math.random() * .8 }); beep(kind === 'perfect' ? 880 : 700, .25, 'triangle', .06); k.later(() => beep(1100, .3, 'triangle', .05), 150); }
        else { tgt = SKP.open; rate = 9; tilt = 0; beep(140, .45, 'sawtooth', .06); }
        setBtn();
        k.later(() => { if (done.length >= 6) { over = true; const sc = Math.max(0, Math.round(tot() * 100)); k.high(sc); k.end(true, `${L('skTes')} : ${(sc / 100).toFixed(2)}`); } else { phase = 'pick'; el = null; J = S2 = null; tilt = 0; tgt = SKP.glide; rate = 8; paintUI(); setBtn(); } }, 2000);
      }

      // --- dessin de la patineuse (modèle 3D projeté) ---
      const proj = (p, gx, gy, mirror) => {
        let px = p[0], py = p[1] + cur.r, pz = p[2];
        if (tilt) { const cs = Math.cos(tilt), sn = Math.sin(tilt), yy = py - 1; const nx = px * cs - yy * sn; py = 1 + px * sn + yy * cs; px = nx; }
        const ca = Math.cos(ang), sa = Math.sin(ang), X2 = px * ca - pz * sa, D = px * sa + pz * ca;
        const yy = (py - 1) * SZ - h; return [gx + X2 * SZ * dir, mirror ? gy - yy * .55 : gy + yy, D];
      };
      const add3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
      function drawSkater(mirror) {
        if (window.Ames && Ames.pret('lea')) {
          c.save(); if (mirror) { c.translate(0, GY * 1.55); c.scale(1, -.55); }
          const P = q => proj(q, sx, GY - SZ * .12, false), nk = cur.nk, N0 = P(nk), H0 = P([0, 0, 0]), av = Math.cos(ang) * dir >= 0 ? 1 : -1, a = P(add3(nk, [0, .1, .17])), b = P(add3(nk, [0, .1, -.17])), g = P([0, .05, .09]), d2 = P([0, .05, -.09]), L1 = [a, P(cur.eL), P(cur.hL), g, P(cur.kL), P(cur.fL)], R1 = [b, P(cur.eR), P(cur.hR), d2, P(cur.kR), P(cur.fR)], [F1, N1] = a[2] >= b[2] ? [R1, L1] : [L1, R1];
          const vx2 = N0[0] - H0[0], vy2 = N0[1] - H0[1], lon = Math.hypot(vx2, vy2) || 1, tl = P(cur.hd), T1 = [tl[0] + vx2 / lon * SZ * .1, tl[1] + vy2 / lon * SZ * .1], mal = phase === 'out' && msg && msg.bad;
          const hum = phase === 'out' && msg ? (msg.bad ? (msg.t > 1.2 ? 'surprise' : 'triste') : 'joie') : phase === 'run' ? (J.q != null ? 'effort' : 'concentre') : phase === 'air' ? 'concentre' : phase === 'spin' ? (S2.v > 3 ? 'joie' : 'concentre') : done.length && done[done.length - 1].ok ? 'joie' : 'neutre', pa = f => (Math.abs(tilt) > .2 ? tilt * av : 0) + (f[1] < GY - h - SZ * .4 ? .5 * av : 0);
          Ames.corps(c, { cou: N0, bassin: H0, tete: T1, cG: F1[1], mG: F1[2], gG: F1[4], pG: F1[5], cD: N1[1], mD: N1[2], gD: N1[4], pD: N1[5], aG: pa(F1[5]), aD: pa(N1[5]) }, { qui: 'lea', id: 'lea' + !!mirror, r: SZ * .27, large: 1.55, dir: av, eG: F1[0], eD: N1[0], hG: F1[3], hD: N1[3], haut: '#9a4af0', jupe: '#e85ab8', evase: Math.min(1, spinRate / 4), patin: true, chaussure: '#ffffff', manches: true, ang: Math.atan2(vx2, -vy2) * .55, humeur: hum });
          c.restore(); return;
        }
        const P = q => proj(q, sx, GY, mirror), hip = [0, 0, 0], nk = cur.nk;
        const shL = add3(nk, [0, .05, .18]), shR = add3(nk, [0, .05, -.18]), hpL = [0, 0, .1], hpR = [0, 0, -.1];
        const segs = [[hpL, cur.kL, 'leg', .13], [cur.kL, cur.fL, 'leg', .11], [hpR, cur.kR, 'leg', .13], [cur.kR, cur.fR, 'leg', .11],
          [shL, cur.eL, 'arm', .09], [cur.eL, cur.hL, 'arm', .08], [shR, cur.eR, 'arm', .09], [cur.eR, cur.hR, 'arm', .08]]
          .map(([a, b, kind, w]) => { const A2 = P(a), B2 = P(b); return { A2, B2, kind, w, d: (A2[2] + B2[2]) / 2 }; });
        const boots = [cur.fL, cur.fR].map(f => { const a = P(f), b = P(add3(f, [.3, .02, 0])); return { a, b, d: a[2] }; });
        const skin = '#f2c9a6', tights = '#f6d6c4';
        const seg = (s, back) => { c.strokeStyle = s.kind === 'arm' ? (back ? '#d9a888' : skin) : (back ? '#e0b8a6' : tights); c.lineWidth = s.w * SZ; c.lineCap = 'round'; c.beginPath(); c.moveTo(s.A2[0], s.A2[1]); c.lineTo(s.B2[0], s.B2[1]); c.stroke(); };
        const boot = (b) => { c.strokeStyle = '#d8e2f0'; c.lineWidth = SZ * .035; c.beginPath(); c.moveTo(b.a[0], b.a[1] + SZ * .07); c.lineTo(b.b[0], b.b[1] + SZ * .07); c.stroke(); c.fillStyle = '#fff'; c.beginPath(); c.arc(b.a[0], b.a[1] + SZ * .01, SZ * .075, 0, TAU); c.fill(); };
        segs.filter(s => s.d < 0).forEach(s => seg(s, true)); boots.filter(b => b.d < 0).forEach(boot);
        // corps et robe (la jupe s'évase avec la vitesse de rotation)
        const H0 = P(hip), N0 = P(nk), flare = Math.min(1, spinRate / 4);
        const grad = c.createLinearGradient(N0[0], N0[1], H0[0], H0[1] + SZ * .3); grad.addColorStop(0, '#9a3ae8'); grad.addColorStop(1, '#e84aa8');
        c.strokeStyle = grad; c.lineWidth = SZ * .3; c.lineCap = 'round'; c.beginPath(); c.moveTo(N0[0], N0[1]); c.lineTo(H0[0], H0[1]); c.stroke();
        let mn = 1e9, mx = -1e9, by = 0; for (let i = 0; i < 10; i++) { const a = i / 10 * TAU, rr = .26 + flare * .3, q = P([Math.cos(a) * rr, .3 - flare * .16, Math.sin(a) * rr]); mn = Math.min(mn, q[0]); mx = Math.max(mx, q[0]); by += q[1] / 10; }
        const wst = P([nk[0] * .3, nk[1] * .3, 0]); c.fillStyle = grad; c.beginPath(); c.moveTo(wst[0] - SZ * .12, wst[1]); c.lineTo(mn, by); c.quadraticCurveTo((mn + mx) / 2, by + SZ * .08, mx, by); c.lineTo(wst[0] + SZ * .12, wst[1]); c.closePath(); c.fill();
        if (!mirror) { c.fillStyle = '#fff8'; for (let i = 0; i < 5; i++) { const q = P([Math.cos(ang * 3 + i) * .15, -.2 - i * .08, Math.sin(i * 2) * .1]); c.fillRect(q[0], q[1], 2, 2); } }
        // tête et chignon
        const hd = P(cur.hd), bun = P(add3(cur.hd, [-.16, -.06, 0]));
        const head = () => { c.fillStyle = skin; c.beginPath(); c.arc(hd[0], hd[1], SZ * .17, 0, TAU); c.fill(); c.fillStyle = '#3a2414'; c.beginPath(); c.arc(hd[0], hd[1] - SZ * .03, SZ * .17, Math.PI * 1.05, TAU * .99); c.fill(); };
        const bn = () => { c.fillStyle = '#3a2414'; c.beginPath(); c.arc(bun[0], bun[1], SZ * .1, 0, TAU); c.fill(); };
        if (bun[2] < hd[2]) { bn(); head(); } else { head(); bn(); }
        segs.filter(s => s.d >= 0).forEach(s => seg(s, false)); boots.filter(b => b.d >= 0).forEach(boot);
      }
      let spinRate = 0;

      loop(k, rdt => {
        let dt = rdt;
        if (!k.busy() && !over) {
          // ralenti pendant la réception pour qu'on la voie bien
          if (phase === 'air' && J.at > J.dur * .5) dt *= .6;
          t += dt;
          // pose : interpolation douce vers la pose voulue
          const f = 1 - Math.exp(-rate * dt); for (const j in tgt) { if (j === 'r') cur.r += (tgt.r - cur.r) * f; else for (let i = 0; i < 3; i++) cur[j][i] += (tgt[j][i] - cur[j][i]) * f; }
          // déplacement sur la piste
          let v = spd; if (phase === 'run') v = W * (.2 + Math.min(1, t * .5) * .14); if (phase === 'spin') v = W * .015; if (phase === 'out' && msg && msg.bad) v = W * .05;
          sx += dir * v * dt; if (sx > W * .86) { sx = W * .86; dir = -1; } if (sx < W * .14) { sx = W * .14; dir = 1; }
          if (phase === 'run') { if (J.q == null) J.p += dt * TAU / 1.7; else if ((J.ct -= dt) <= 0) takeoff(); spinRate = 0; }
          else if (phase === 'air') {
            J.at += dt; const u2 = Math.min(1, J.at / J.dur); h = Math.sin(u2 * Math.PI) * J.hm;
            const rotU = Math.min(1, J.at / (J.dur * .86)), e2 = rotU < .5 ? 2 * rotU * rotU : 1 - 2 * (1 - rotU) * (1 - rotU);
            const prev = ang; ang = e2 * J.turns * TAU; spinRate = (ang - prev) / Math.max(dt, .001) / TAU;
            const whole = Math.floor(ang / TAU + .02); if (whole > J.shown) { J.shown = whole; pops.push({ s: String(whole), x: sx + dir * SZ * 1.1, y: GY - h - SZ * 1.6, t: .7, col: '#ffd84a' }); beep(500 + whole * 120, .05, 'sine', .03); }
            if (rotU >= 1 && tgt !== SKP.open) { tgt = SKP.open; rate = 20; }
            if (J.land != null || J.at >= J.dur + .17) {
              const err = J.land == null ? 1 : Math.abs(J.land - J.dur); h = 0; ang = Math.round(ang / TAU) * TAU;
              if (J.q < 0) finish('fall', el.v * .25, L('skShort'));
              else if (err < .075) finish('perfect', el.v * (1.25 + .1 * J.q));
              else if (err < .17) finish('good', el.v * (1.05 + .1 * J.q));
              else finish('fall', el.v * .35, L('skLate'));
              if (!done[done.length - 1].ok) { ang = J.turns * TAU; }
            }
          } else if (phase === 'spin') {
            S2.t += dt; S2.v = Math.max(.4, S2.v - dt * (S2.v * .55 + .35)); S2.sum += S2.v * dt; ang += S2.v * TAU * dt; spinRate = S2.v;
            const pi = Math.min(2, Math.floor(S2.t / 1.6)); if (pi !== S2.pos) { S2.pos = pi; tgt = [SKP.up, SKP.camel, SKP.sit][pi]; rate = 6; pops.push({ s: L('skPos').split('|')[pi], x: W / 2, y: H * .34, t: 1.1, col: '#bfe8ff' }); }
            if (Math.random() < S2.v * dt * 2) spray.push({ x: sx + (Math.random() - .5) * SZ * .6, y: GY, vx: (Math.random() - .5) * W * .3, vy: -Math.random() * H * .06, t: .4 });
            if (S2.t >= 4.8) { const avg = S2.sum / S2.t, r = Math.min(1.3, avg / 3.6); ang = Math.round(ang / TAU) * TAU; finish(r > .45 ? (r >= 1 ? 'perfect' : 'good') : 'fall', el.v * Math.max(.3, r), r >= 1 ? L('skFast') : r < .7 ? L('skSlow') : ''); if (r <= .45) { tgt = SKP.land; } }
          } else { spinRate *= Math.exp(-4 * dt); if (phase === 'pick') { ang *= Math.exp(-5 * dt); } }
          // chute : la patineuse bascule sur la glace puis se relève
          if (phase === 'out' && msg && msg.bad) { const lt = 1.8 - msg.t; tilt = lt < .9 ? -1.45 * Math.min(1, lt * 4) : -1.45 * Math.max(0, 1 - (lt - .9) * 2); }
          if (msg) { msg.t -= rdt; if (msg.t <= 0) msg = null; }
          if (h < 2 && phase !== 'spin' && Math.random() < .5) trail.push({ x: sx, t: 1.6 });
          trail.forEach(p => { p.t -= dt; }); trail = trail.filter(p => p.t > 0);
          spray.forEach(p => { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += H * 1.2 * dt; p.t -= dt; }); spray = spray.filter(p => p.t > 0 && p.y <= GY + 4);
          flashes.forEach(p => { p.t -= dt; }); flashes = flashes.filter(p => p.t > -.15); if (Math.random() < dt * .6) flashes.push({ x: Math.random() * W, y: H * (.08 + Math.random() * .3), t: 0 });
          pops.forEach(p => { p.t -= rdt; p.y -= H * .05 * rdt; }); pops = pops.filter(p => p.t > 0);
        }
        // --- décor : patinoire, public, projecteur ---
        const dec = Fonds.pose(c, H > W * .8 ? 'patinoire-haute' : 'patinoire', 0, 0, W, H); if (!dec) { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#120c34'); g.addColorStop(.5, '#2a2a6a'); g.addColorStop(.56, '#1a1a40'); g.addColorStop(.6, '#e6f5ff'); g.addColorStop(1, '#b8dcf4'); c.fillStyle = g; c.fillRect(0, 0, W, H);
        for (let i = 0; i < 90; i++) { const px = (i * 53.3) % W, py = H * .1 + ((i * 29) % 38) / 38 * H * .38; c.fillStyle = ['#e84a6a55', '#4ac8ff55', '#ffd84a55', '#ffffff33'][i % 4]; c.beginPath(); c.arc(px, py + Math.sin(t * 3 + i) * (phase === 'out' && msg && !msg.bad ? 3 : .6), 3, 0, TAU); c.fill(); } }
        flashes.forEach(p => { if (p.t <= 0) { c.fillStyle = `rgba(255,255,255,${.9 + p.t * 6})`; c.beginPath(); c.arc(p.x, p.y, 3.5, 0, TAU); c.fill(); } });
        if (!dec) { c.fillStyle = '#ffffffcc'; c.fillRect(0, H * .555, W, H * .03); for (let i = 0; i < 8; i++) { c.fillStyle = ['#e84a6a', '#4ac8ff', '#7a5ae8'][i % 3]; c.fillRect(i * W / 8 + 6, H * .56, W / 8 - 12, H * .02); } }
        const sp = c.createRadialGradient(sx, GY, 4, sx, GY, W * .32); sp.addColorStop(0, '#ffffffaa'); sp.addColorStop(1, '#ffffff00'); c.fillStyle = sp; c.beginPath(); c.ellipse(sx, GY, W * .32, H * .09, 0, 0, TAU); c.fill();
        c.fillStyle = '#ffffff10'; c.beginPath(); c.moveTo(sx - W * .05, 0); c.lineTo(sx + W * .05, 0); c.lineTo(sx + W * .3, GY); c.lineTo(sx - W * .3, GY); c.fill();
        trail.forEach(p => { c.fillStyle = `rgba(120,170,210,${p.t * .25})`; c.fillRect(p.x - 2, GY + 2, 4, 1.5); });
        // reflet sur la glace puis ombre et patineuse
        c.save(); c.globalAlpha = .16; drawSkater(true); c.restore();
        c.fillStyle = '#0003'; c.beginPath(); c.ellipse(sx, GY + 2, SZ * .6 * (1 - Math.min(.7, h / H * 3)), SZ * .1, 0, 0, TAU); c.fill();
        drawSkater(false);
        spray.forEach(p => { c.fillStyle = `rgba(255,255,255,${Math.min(1, p.t * 2)})`; c.fillRect(p.x, p.y, 3, 3); });
        // cercle de réception : il se referme sur les patins au moment où elle touche la glace
        if (phase === 'air' && J.at > J.dur * .45) {
          const rem = Math.max(0, J.dur - J.at), rr = SZ * .35 + rem / (J.dur * .55) * SZ * 2.4, okZone = Math.abs(rem) < .075;
          c.lineWidth = 3; c.strokeStyle = '#ffffff99'; c.beginPath(); c.ellipse(sx, GY, SZ * .35, SZ * .12, 0, 0, TAU); c.stroke();
          c.strokeStyle = okZone ? '#3ae86a' : '#ffd84a'; c.lineWidth = 4; c.beginPath(); c.ellipse(sx, GY, rr, rr * .34, 0, 0, TAU); c.stroke();
        }
        // barre d'appel avec zone verte
        if (phase === 'run') {
          const bx = W * .1, bw = W * .8, by = H * .14, bh = H * .045, m = J.q == null ? (1 - Math.cos(J.p)) / 2 : J.m;
          c.fillStyle = '#0008'; c.fillRect(bx - 4, by - 4, bw + 8, bh + 8); c.fillStyle = '#ff6a6a66'; c.fillRect(bx, by, bw, bh);
          c.fillStyle = '#3ae86a'; c.fillRect(bx + bw * (.5 - el.z / 2), by, bw * el.z, bh); c.fillStyle = '#ffd84a'; c.fillRect(bx + bw * (.5 - el.z / 8), by, bw * el.z / 4, bh);
          c.fillStyle = '#fff'; c.fillRect(bx + bw * m - 3, by - 8, 6, bh + 16);
        }
        if (phase === 'spin') {
          const bx = W * .2, bw = W * .6, by = H * .14, bh = H * .04, r = Math.min(1, S2.v / 6);
          c.fillStyle = '#0008'; c.fillRect(bx - 4, by - 4, bw + 8, bh + 8); c.fillStyle = r > .6 ? '#3ae86a' : r > .35 ? '#ffd84a' : '#ff8a4a'; c.fillRect(bx, by, bw * r, bh);
          txt(c, L('skSpeed'), W / 2, by + bh / 2, W * .03, '#fff', 'center', 700);
          for (let i = 0; i < 3; i++) { c.fillStyle = i <= S2.pos ? '#ffd84a' : '#ffffff44'; c.beginPath(); c.arc(W / 2 + (i - 1) * W * .05, by + bh + H * .03, 5, 0, TAU); c.fill(); }
        }
        // consignes
        const tip = phase === 'pick' && !over ? L('skPick', { n: done.length + 1 }) : phase === 'run' ? L('skStep1') : phase === 'air' ? L('skStep2') : phase === 'spin' ? L('skStepSpin') : '';
        if (tip && !msg) { c.fillStyle = '#0007'; c.fillRect(0, H * .03, W, H * .07); txt(c, tip, W / 2, H * .065, W * .036, '#fff', 'center', 800); }
        if (phase === 'pick' && !over) txt(c, '⬇️', W / 2, H * .93, W * .05);
        pops.forEach(p => txt(c, p.s, p.x, p.y, W * .07, p.col));
        if (msg) { c.fillStyle = '#0008'; c.fillRect(0, H * .03, W, H * .2); txt(c, msg.s, W / 2, H * .09, W * .075, msg.bad ? '#ff8a8a' : '#ffd84a'); txt(c, `${msg.pts >= 0 ? '+' : ''}${msg.pts.toFixed(2)}`, W / 2, H * .16, W * .05, '#fff'); if (msg.sub) txt(c, msg.sub, W / 2, H * .21, W * .03, '#fff', 'center', 700); }
        // feuille de notes
        done.forEach((d, i) => txt(c, `${d.ok ? '✓' : '✗'} ${d.e.spin ? L('skSp') : L(d.e.n > 1 ? 'skTurns' : 'skTurn', { n: d.e.n })} ${d.pts.toFixed(2)}`, W * .02, H * .62 + i * H * .045, W * .03, d.ok ? '#1a2a5a' : '#c03a3a', 'left', 800));
        k.stat(`${L('skEl', { n: Math.min(6, done.length + (phase === 'pick' ? 1 : phase === 'out' ? 0 : 1)) })} · <b>${tot().toFixed(2)}</b>`);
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
        x.fillStyle = '#f4f8ff'; x.fillRect(0, 0, W, H); Fonds.tex(x, 'poudreuse', 0, 0, W, H, W, 0, cam);
        x.strokeStyle = '#c8d8ee'; x.lineWidth = 2; x.beginPath(); trail.forEach(([a, b], i) => { const yy = b - cam; i ? x.lineTo(a, yy) : x.moveTo(a, yy); }); x.stroke();
        gates.forEach(g => { const yy = g.y - cam; if (yy < -20 || yy > H + 20) return; const col = g.red ? '#e84a4a' : '#3a7ae8';
          const fn = g.ok === false ? null : Fonds.image(g.red ? 'fanion-r' : 'fanion-b'); [g.x - GW / 2, g.x + GW / 2].forEach(fx => { if (fn) { const w = W * .11, hh = w * 2 / 2.2; x.fillStyle = '#5a78a83a'; x.beginPath(); x.ellipse(fx + 3, yy + 1, W * .016, W * .006, 0, 0, 7); x.fill(); x.save(); x.translate(fx, yy); if (fx < g.x) x.scale(-1, 1); x.drawImage(fn, -w / 2, -hh * .9, w, hh); x.restore(); return; } x.strokeStyle = '#555'; x.lineWidth = 2; x.beginPath(); x.moveTo(fx, yy); x.lineTo(fx, yy - W * .07); x.stroke(); x.fillStyle = g.ok === false ? '#bbb' : col; x.beginPath(); x.moveTo(fx, yy - W * .07); x.lineTo(fx + (fx < g.x ? -1 : 1) * W * .045, yy - W * .055); x.lineTo(fx, yy - W * .04); x.fill(); }); });
        trees.forEach(tr => { const yy = tr.y - cam; if (yy < -30 || yy > H + 90) return; const sp3 = Fonds.image('sapin'); if (sp3) { const w = W * .125, hh = w * 2.7 / 2.2; x.fillStyle = '#4a68983a'; x.beginPath(); x.ellipse(tr.x + W * .012, yy + 1, w * .42, w * .12, 0, 0, 7); x.fill(); x.save(); x.translate(tr.x, yy); if (tr.hit) x.rotate(.12 * Math.sin(yy * .3)); x.drawImage(sp3, -w / 2, -hh * .94, w, hh); x.restore(); return; } x.fillStyle = '#6a4a2a'; x.fillRect(tr.x - 2, yy - 4, 4, 8); x.fillStyle = tr.hit ? '#5a8a5a' : '#2a7a3a'; x.beginPath(); x.moveTo(tr.x, yy - W * .08); x.lineTo(tr.x - W * .04, yy - 2); x.lineTo(tr.x + W * .04, yy - 2); x.fill(); });
        const fy = FIN - cam; if (fy < H) { for (let i = 0; i < 12; i++) { x.fillStyle = i % 2 ? '#222' : '#fff'; x.fillRect(i * W / 12, fy, W / 12, 8); } txt(x, L('finish'), W / 2, fy - 14, W * .05, '#e84a4a'); }
        // skieur
        const dir0 = () => steer || keys.r - keys.l;
        const lean = clamp(vx / (W * .8), -1, 1); x.save(); x.translate(sx, SY); x.rotate(crash > 0 ? crash * 8 : lean * .5);
        const sk = W * .046, tps = performance.now() / 1000;
        if (window.Ames && Ames.pret('minh-ski')) {
          const v = Math.sin(tps * 11) * .06 * Math.min(1, sp / H); [-1, 1].forEach(q => { x.save(); x.translate(q * sk * .62, sk * 1.1); x.rotate(-lean * .25); x.fillStyle = '#e8483a'; x.beginPath(); x.roundRect(-sk * .16, -sk * .9, sk * .32, sk * 2.9, sk * .16); x.fill(); x.fillStyle = '#ffd84a'; x.fillRect(-sk * .16, sk * .9, sk * .32, sk * .3); x.restore(); });
          const mg = [-sk * (1.7 - lean * .4), -sk * (.75 + v)], md = [sk * (1.7 + lean * .4), -sk * (.75 - v)]; x.strokeStyle = '#4a5068'; x.lineWidth = Math.max(1.6, sk * .12); x.lineCap = 'round'; x.beginPath(); x.moveTo(...mg); x.lineTo(mg[0] - sk * .5, sk * 1.7); x.moveTo(...md); x.lineTo(md[0] + sk * .5, sk * 1.7); x.stroke();
          Ames.corps(x, { cou: [0, -sk * (1.75 + v)], bassin: [0, -sk * (.35 + v)], tete: [0, -sk * (2.55 + v)], mG: mg, mD: md, pG: [-sk * .62, sk * .85], pD: [sk * .62, sk * .85] }, { qui: 'minh-ski', r: sk, face: true, dir: lean < -.05 ? -1 : 1, sG: 1, sD: -1, tG: 1, tD: -1, lj: sk * .78, lb: sk * .95, haut: '#3a8af0', pantalon: '#26304e', chaussure: '#e8483a', manches: true, gant: '#ffd84a', humeur: crash > 0 ? 'surprise' : over ? 'joie' : msg ? 'triste' : dir0() ? 'effort' : sp > H * .6 ? 'joie' : 'concentre' }); x.restore();
        } else {
        x.strokeStyle = '#333'; x.lineWidth = 3; x.beginPath(); x.moveTo(-6, -W * .03); x.lineTo(-6, W * .035); x.moveTo(6, -W * .03); x.lineTo(6, W * .035); x.stroke();
        x.fillStyle = '#e84a4a'; x.fillRect(-7, -9, 14, 16); x.fillStyle = '#ffd84a'; x.beginPath(); x.arc(0, -13, 6, 0, TAU); x.fill(); x.restore(); }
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
        if (!Fonds.pose(x, 'bowling', 0, 0, W, H)) { x.fillStyle = '#2a1a4a'; x.fillRect(0, 0, W, H); x.fillStyle = '#1a1030'; x.fillRect(LX - RB * .9, 0, LWd + RB * 1.8, H);
        const lg = x.createLinearGradient(LX, 0, LX + LWd, 0); lg.addColorStop(0, '#c89850'); lg.addColorStop(.5, '#e8c080'); lg.addColorStop(1, '#c89850'); x.fillStyle = lg; x.fillRect(LX, 0, LWd, H);
        x.strokeStyle = '#a0783a55'; for (let i = 1; i < 12; i++) { x.beginPath(); x.moveTo(LX + i * LWd / 12, 0); x.lineTo(LX + i * LWd / 12, H); x.stroke(); }
        x.fillStyle = '#e84a4a'; x.fillRect(LX, FOUL + RB * 1.2, LWd, 3);
        for (let i = 0; i < 5; i++) { const ax = LX + LWd * (.2 + i * .15); x.fillStyle = '#7a4a2a'; x.beginPath(); x.moveTo(ax, H * .62); x.lineTo(ax - 5, H * .62 + 12); x.lineTo(ax + 5, H * .62 + 12); x.fill(); } }
        pins.forEach(p => { if (!p.up) return; if (p.down) { if (P3.pose(x, 'quille', p.x, p.y, RP * 4.2, RP * 4.2, { ang: Math.atan2(p.vy, p.vx) + Math.PI / 2, alpha: .9 })) return; x.fillStyle = '#fffa'; x.beginPath(); x.ellipse(p.x, p.y, RP * 1.6, RP * .7, Math.atan2(p.vy, p.vx), 0, TAU); x.fill(); return; }
          const wx = p.wob ? Math.sin(p.wob * 60) * 2 : 0;
          x.fillStyle = '#0003'; x.beginPath(); x.arc(p.x + 2, p.y + 2, RP, 0, TAU); x.fill(); if (P3.pose(x, 'quille', p.x + wx, p.y - RP * 1.35, RP * 4.4, RP * 4.4)) return; x.fillStyle = '#fff'; x.beginPath(); x.arc(p.x + wx, p.y, RP, 0, TAU); x.fill(); x.strokeStyle = '#e84a4a'; x.lineWidth = 2; x.beginPath(); x.arc(p.x + wx, p.y, RP * .6, 0, TAU); x.stroke(); });
        const qx = ball ? ball.x : bx, qy = ball ? ball.y : FOUL;
        if (phase === 'pos' && charging) { const p = 1 - Math.abs(1 - (charge % 2)); x.fillStyle = '#0008'; x.fillRect(LX + LWd + RB, FOUL - H * .25, 10, H * .25); x.fillStyle = p > .8 ? '#ff6a4a' : '#ffd84a'; x.fillRect(LX + LWd + RB, FOUL - H * .25 * p, 10, H * .25 * p); }
        if (phase === 'pos' && !drag) { x.strokeStyle = '#ffd84a55'; x.lineWidth = 2; x.setLineDash([5, 6]); x.beginPath(); x.moveTo(qx, qy); x.lineTo(qx + Math.sin(aim) * H * .22, qy - Math.cos(aim) * H * .22); x.stroke(); x.setLineDash([]); }
        if (drag && drag.mode === 'swipe' && drag.pts.length > 1) { x.strokeStyle = '#ffd84acc'; x.lineWidth = 4; x.lineCap = 'round'; x.beginPath(); drag.pts.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.stroke(); }
        if (P3.pose(x, 'boule', qx, qy, RB * 2.1, 0, { ang: qy * .03 })) { /* boule 3D */ } else { x.fillStyle = '#3a3ad8'; x.beginPath(); x.arc(qx, qy, RB, 0, TAU); x.fill(); x.fillStyle = '#111'; [[-.3, -.3], [.2, -.4], [-.05, .1]].forEach(([a, b]) => { x.beginPath(); x.arc(qx + a * RB, qy + b * RB, RB * .13, 0, TAU); x.fill(); }); }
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
        if (!Fonds.pose(x, 'piscine', 0, 0, W, H)) { x.fillStyle = '#2a9ad8'; x.fillRect(0, 0, W, H); x.fillStyle = '#d8eef8'; x.fillRect(0, 0, W, LY * .8); x.fillRect(0, H - LY * .4, W, LY * .4);
        for (let i = 0; i <= 4; i++) { const y = LY + i * LH; for (let j = 0; j < 30; j++) { x.fillStyle = j % 2 ? '#e84a4a' : '#fff'; x.fillRect(j * W / 30, y - 2, W / 30, 4); } }
        x.fillStyle = '#1a4a8a'; x.fillRect(PX1, LY, 3, LH * 4); x.fillRect(PX0, LY, 3, LH * 4);
        for (let i = 0; i < 4; i++) { x.fillStyle = '#1a5aa055'; x.fillRect(PX0, LY + i * LH + LH / 2 - 2, PX1 - PX0, 4); } }
        const swimmer = (dist, lane, col, me2, sp) => { const sx = PX0 + (PX1 - PX0) * clamp(dist / LEN, 0, 1), sy = LY + lane * LH + LH / 2, s = LH * .28, ph = t * (2 + sp * 3);
          const qui = me2 ? 'linh-bain' : lane === (ME > 0 ? 0 : 1) ? 'tom-bain' : col === '#7ae86a' ? 'aya-bain' : 'omar-bain';
          if (window.Ames && Ames.pret(qui)) {
            const q = s * 1.05, a = dist * 2.1 + lane, arrive = dist >= LEN, prem = arrive && fin[0] === (me2 ? 'me' : fin[0] !== 'me' ? fin[0] : ''), bob = Math.sin(performance.now() / 300 + lane) * q * .1, tx = Math.max(sx - q * .6, PX0 + q * 1.2), ty = sy + bob, c0 = [tx - q * .7, ty + q * .5], bs = [c0[0] - q * 1.6, ty + q * .75], bat = Math.sin(a * 3) * q * .4 * Math.min(1, sp + .2);
            const m = (u, k2) => arrive ? [c0[0] + q * (k2 ? .9 : -.2), c0[1] - q * 1.5] : t < 0 ? [c0[0] + q * (k2 ? 1.5 : 1.2), ty + q * .5] : [c0[0] + Math.cos(u) * q * 1.6, c0[1] - Math.sin(u) * q * 1.35];
            x.save(); Ames.corps(x, { cou: c0, bassin: bs, tete: [tx, ty], mD: m(-a, 1), mG: m(-a + Math.PI, 0), pG: [bs[0] - q * 1.7, bs[1] + bat], pD: [bs[0] - q * 1.7, bs[1] - bat] }, { qui, r: q, bain: true, pieds: true, haut: col, bas: col, lb: q * .85, lj: q * .9, ang: arrive ? 0 : -.12, humeur: arrive ? (prem || (me2 && place === 1) ? 'joie' : 'neutre') : t < 0 ? 'concentre' : 'effort' });
            x.fillStyle = 'rgba(42,154,216,.62)'; x.beginPath(); x.moveTo(sx - q * 5, ty + q * .62); for (let i = 0; i <= 14; i++) x.lineTo(sx - q * 5 + i * q * .5, ty + q * (.62 + Math.sin(i * 1.1 + t * 5) * .1)); x.lineTo(sx + q * 2, ty + q * 1.5); x.lineTo(sx - q * 5, ty + q * 1.5); x.fill();
            x.fillStyle = '#ffffffcc'; if (sp > .15 && !arrive) for (let i = 0; i < 7; i++) { const f = (t * 1.7 + i / 7) % 1; x.beginPath(); x.arc(sx - q * (1 + f * 3.6), ty + q * (.55 - Math.sin(f * 3.1) * .35) + (i % 3) * 2, q * .16 * (1 - f) + 1, 0, TAU); x.fill(); } x.restore(); return; }
          x.fillStyle = '#fff5'; for (let i = 1; i < 4; i++) { x.beginPath(); x.arc(sx - s * i * 1.2, sy + Math.sin(ph + i) * 3, s * (.5 - i * .1) * Math.min(1, sp), 0, TAU); x.fill(); }
          x.strokeStyle = '#f0c8a0'; x.lineWidth = s * .35; x.lineCap = 'round'; const a1 = me2 ? (arm ? 1 : -1) : Math.sin(ph); x.beginPath(); x.moveTo(sx - s * .2, sy); x.lineTo(sx + s * 1.1, sy + a1 * s * .7); x.moveTo(sx - s * .2, sy); x.lineTo(sx - s * 1.3, sy - a1 * s * .5); x.stroke();
          x.fillStyle = '#f0c8a0'; x.beginPath(); x.ellipse(sx - s * .3, sy, s * 1.1, s * .35, 0, 0, TAU); x.fill(); x.fillStyle = col; x.beginPath(); x.arc(sx + s * .55, sy, s * .42, 0, TAU); x.fill(); };
        cpus.forEach((c, i) => swimmer(c.d, i < ME ? i : i + 1, ['#e84a4a', '#7ae86a', '#c86ae8'][i], false, c.v / 2));
        swimmer(d, ME, '#ffd84a', true, v / 2);
        txt(x, L('you'), PX1 + 6, LY + ME * LH + LH / 2, W * .028, '#ffd84a', 'left', 700);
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
        if (!(Fonds.pose(x, 'prairie', 0, 0, W, H) && Fonds.bande(x, 'b-gradins', GY - H * .36, H * .37, camX * PM * .5, W))) { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#6ab8f0'); g.addColorStop(1, '#cfeaff'); x.fillStyle = g; x.fillRect(0, 0, W, H);
        x.fillStyle = '#5a9a5a'; x.fillRect(0, GY - H * .1, W, H * .1); for (let i = 0; i < 20; i++) { x.fillStyle = ['#e84a4a', '#3a7ae8', '#ffd84a', '#7ae86a'][i % 4]; x.fillRect(((i * 3.1 - camX * .5) % 20 + 20) % 20 * PM - PM, GY - H * .17, PM * .5, H * .05); } }
        const sx = m => (m - camX) * PM;
        if (!(Fonds.pose(x, 'piste', 0, GY, W, H - GY) && Fonds.tex(x, 'sable', Math.max(0, sx(RUN + .2)), GY, Math.max(0, Math.min(W, sx(RUN + .2) + PM * 12) - Math.max(0, sx(RUN + .2))), H - GY, W * .4, camX * PM))) { x.fillStyle = '#c8402a'; x.fillRect(0, GY, W, H - GY); x.fillStyle = '#f0d890'; x.fillRect(sx(RUN + .2), GY, PM * 12, H - GY); }
        x.fillStyle = '#fff'; x.fillRect(sx(RUN - .2), GY, PM * .2, H * .04);
        for (let m = Math.ceil(camX); m < camX + 17; m++) if (m > RUN) { x.fillStyle = '#a08a50'; x.fillRect(sx(m), GY + H * .05, 1, H * .04); if (m % 1 === 0) txt(x, `${m - RUN}`, sx(m), GY + H * .14, W * .022, '#5a4a20', 'center', 600); }
        tries.forEach((c, i) => { if (c) { x.fillStyle = '#5a4a20'; x.beginPath(); x.arc(sx(RUN + c / 100), GY + 3, 3, 0, TAU); x.fill(); } });
        // athlète
        let ax = pos, ay = 0; if (air) { const p = air.t; ax = air.x0 + air.d * p; ay = Math.sin(p * Math.PI) * air.h; }
        const bx = sx(ax), by = GY - ay * PM, s = PM * .9, ph = pos * 3.2;
        const sauteur = () => { if (!window.Ames) return false; const q = s * 1.35, vol = phase === 'air', a = Math.min(1, v / 5), nul = phase === 'land' && !tries[tries.length - 1]; let j = Ames.course(bx, by, q, ph, vol || phase === 'land' ? 0 : a);
          if (vol) { const u = air.t; j.bassin = [bx, by - q * 1.0]; j.cou = [bx + q * (.05 + u * .25), by - q * 1.78]; j.pD = [bx + q * (.35 + u * .55), by - q * (.45 - .1 * u)]; j.pG = [bx + q * (-.55 + u * 1.3), by - q * (.4 - .05 * u)]; j.mD = [bx + q * (.35 + .4 * u), by - q * (2.5 - u * .9)]; j.mG = [bx + q * (-.35 + u), by - q * (2.45 - u * .8)]; j.aD = j.aG = -.35; }
          else if (phase === 'land' && !nul) { j.mD = [bx + q * .72, j.cou[1] - q * .68]; j.mG = [bx - q * .68, j.cou[1] - q * .68]; }
          Ames.ancre(x, bx, GY + 2, q * .5 * (vol ? .6 : 1)); return Ames.corps(x, j, { qui: 'aya', r: q * .45, haut: '#f0483e', bas: '#26305a', chaussure: '#ffd84a', humeur: phase === 'land' ? (nul ? 'triste' : 'joie') : vol ? (air.t < .45 ? 'effort' : 'surprise') : hold || v > 6 ? 'effort' : v > .5 ? 'concentre' : 'neutre' }); };
        if (!sauteur()) {
        x.strokeStyle = '#2a2a4a'; x.lineWidth = s * .18; x.lineCap = 'round'; x.beginPath();
        if (phase === 'air' || phase === 'land') { x.moveTo(bx, by - s * 1.1); x.lineTo(bx + s * .7, by - s * .4); x.moveTo(bx, by - s * 1.1); x.lineTo(bx + s * .6, by - s * .1); }
        else { x.moveTo(bx, by - s * 1.1); x.lineTo(bx + Math.sin(ph) * s * .5, by); x.moveTo(bx, by - s * 1.1); x.lineTo(bx - Math.sin(ph) * s * .5, by); }
        x.moveTo(bx, by - s * 1.1); x.lineTo(bx + s * .1, by - s * 2); x.moveTo(bx + s * .1, by - s * 1.8); x.lineTo(bx + Math.cos(ph) * s * .5, by - s * 1.3); x.moveTo(bx + s * .1, by - s * 1.8); x.lineTo(bx - Math.cos(ph) * s * .5, by - s * 1.3); x.stroke();
        x.fillStyle = '#e84a4a'; x.fillRect(bx - s * .12, by - s * 1.95, s * .3, s * .6); x.fillStyle = '#7a4a2a'; x.beginPath(); x.arc(bx + s * .15, by - s * 2.25, s * .25, 0, TAU); x.fill(); }
        if (hold && phase === 'run') { x.strokeStyle = '#ffd84a'; x.lineWidth = 3; x.beginPath(); x.moveTo(bx, by); x.lineTo(bx + Math.cos(ang * Math.PI / 180) * PM * 2.5, by - Math.sin(ang * Math.PI / 180) * PM * 2.5); x.stroke(); txt(x, `${Math.round(ang)}°`, bx + PM * 2.8, by - PM * 1.4, W * .035, '#ffd84a'); }
        // compteurs
        txt(x, `${L('attempt')} ${Math.min(3, tries.length + 1)}/3`, W * .03, H * .07, W * .032, '#1a3a6a', 'left', 700);
        txt(x, tries.map(c => c ? (c / 100).toFixed(2) : '✖').join('  ·  '), W * .97, H * .07, W * .032, '#1a3a6a', 'right', 700);
        x.fillStyle = '#0004'; x.fillRect(W * .3, H * .13, W * .4, H * .035); x.fillStyle = v > 9.5 ? '#3ae86a' : v > 7 ? '#ffd84a' : '#ff8a4a'; x.fillRect(W * .3, H * .13, W * .4 * v / 11, H * .035);
        txt(x, `${(v * 3.6).toFixed(0)} km/h`, W / 2, H * .147, W * .026, '#fff', 'center', 700);
        if (msg) txt(x, msg.s, W / 2, H * .27, W * .07, msg.s === L('foul') ? '#ff6a6a' : '#ffd84a');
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
        if (!Fonds.pose(x, 'dacau', 0, 0, W, H)) { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#ffd8a0'); g.addColorStop(1, '#fff2d8'); x.fillStyle = g; x.fillRect(0, 0, W, H);
        x.fillStyle = '#e8b86a'; x.beginPath(); x.arc(W * .8, H * .15, W * .08, 0, TAU); x.fill();
        x.fillStyle = '#5a8a4a'; for (let i = 0; i < 5; i++) { x.beginPath(); x.ellipse(i * W / 4, GY - H * .02, W * .14, H * .05, 0, Math.PI, TAU); x.fill(); }
        x.fillStyle = '#c8a878'; x.fillRect(0, GY, W, H - GY); }
        x.fillStyle = '#ffffff30'; x.fillRect(0, ZONE, W, GY - ZONE); x.strokeStyle = '#fff8'; x.setLineDash([6, 6]); x.beginPath(); x.moveTo(0, ZONE); x.lineTo(W, ZONE); x.stroke(); x.setLineDash([]);
        // joueur
        const s = H * .085, hip = [px, GY - s * 1.1], kk = kickT > 0 ? kickT / .25 : 0;
        const jongleur = () => { if (!window.Ames) return false; const q = s * 1.15, d = c.x < px - 2 ? -1 : 1, bouge = Math.min(1, Math.abs(clamp(c.x, W * .1, W * .9) - px) / (W * .06)) * (over ? 0 : 1), j = Ames.course(px, GY, q, t * 13, kk > 0 ? 0 : bouge, d), bal = Math.sin(t * 3) * .06;
          if (kk > 0) { const u = Math.sin(Math.min(1, kk) * Math.PI * .5); j.pD = [px + d * q * (.2 + .45 * u), GY - q * (.24 + .62 * u)]; j.aD = -d * .5 * u; } if (bouge < .5 || kk > 0) { j.mG = [px - d * q * .8, j.cou[1] + q * (.35 + bal)]; j.mD = [px + d * q * .8, j.cou[1] + q * (.35 - bal)]; } if (over) { j.mG = [px - q * .2, j.cou[1] - q * .35]; j.mD = [px + q * .28, j.cou[1] - q * .35]; }
          Ames.ancre(x, px, GY + 2, q * .55); return Ames.corps(x, j, { qui: 'minh', r: q * .46, dir: d, haut: '#ffffff', bas: '#e8483a', chaussure: '#3a8af0', ang: over ? 0 : -clamp((GY - c.y) / H, 0, 1) * .3 * d, humeur: over ? 'triste' : pop ? 'joie' : kk > 0 ? (kicks % 3 ? 'effort' : 'joie') : started && c.vy > 0 && c.y > H * .45 ? 'concentre' : started && Math.abs(c.x - px) > W * .2 ? 'surprise' : 'neutre' }); };
        if (!jongleur()) {
        x.strokeStyle = '#2a4a8a'; x.lineWidth = s * .2; x.lineCap = 'round'; x.beginPath(); x.moveTo(...hip); x.lineTo(px - s * .3, GY); x.moveTo(...hip); x.lineTo(px + s * (.2 + kk * .6), GY - s * (.1 + kk * .9)); x.stroke();
        x.strokeStyle = '#fff'; x.beginPath(); x.moveTo(...hip); x.lineTo(px, hip[1] - s * .9); x.moveTo(px, hip[1] - s * .75); x.lineTo(px - s * .5, hip[1] - s * .4); x.moveTo(px, hip[1] - s * .75); x.lineTo(px + s * .5, hip[1] - s * .45); x.stroke();
        x.fillStyle = '#f0c8a0'; x.beginPath(); x.arc(px, hip[1] - s * 1.15, s * .25, 0, TAU); x.fill(); x.fillStyle = '#222'; x.beginPath(); x.arc(px, hip[1] - s * 1.22, s * .25, Math.PI, TAU); x.fill(); }
        // cầu
        x.save(); x.translate(c.x, c.y); x.rotate(clamp(c.vx / (W * 2), -.6, .6) + (c.vy > 0 ? 0 : Math.PI)); const r = W * .03; if (P3.pose(x, 'cau', 0, -r * 1.1, r * 4.6, r * 4.6)) x.globalAlpha = 0;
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
  try { const r = JSON.parse(localStorage.getItem('mt-arc') || '{}'); let ch = false; for (const key in r) if (key === 'bowling' || /^patinage(-d)?$/.test(key) || (key === 'skate' && !localStorage.getItem('mt-skate-v2'))) { delete r[key]; ch = true; } if (ch) localStorage.setItem('mt-arc', JSON.stringify(r)); localStorage.setItem('mt-skate-v2', '1'); } catch { /* stockage indisponible */ }

  // Les jeux de sport déjà présents rejoignent la section Sport.
  ['paddle', 'hockey', 'golf', 'pool', 'basket', 'archery'].forEach(id => { const g = A.games.find(o => o.id === id); if (g && !g.grp) g.grp = 'sport'; });
})();
