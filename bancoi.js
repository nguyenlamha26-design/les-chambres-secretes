// Jeux d'enfance du Vietnam, jeux de plateau : Cờ tỷ phú, Cá ngựa, Cờ rắn leo thang, Bầu cua cá cọp et Lô tô.
// De 2 à 4 joueurs sur le même écran, chaque place tenue par un enfant ou par l'ordinateur. Plateaux, cartes et règles écrits de zéro.
(() => {
  'use strict';
  // Pièces 3D (pieces.js) ; sans elles, chaque jeu garde son ancien dessin
  const P3 = window.Pieces || { pose: () => false, dalle: () => false, sol: () => false, bois: () => false, poseEmo: () => false, bille: () => false, url: () => '', emo: e => e, charge() {} }, emo = P3.emo;
  const A = window.Arcade; if (!A || !A.kit) return;
  const { add, T, X, u, esc, store, click, beep, rnd, shuffle } = A.kit;
  const S = {
    players: T('Joueurs', 'Players', 'Người chơi'), two: T('👥 À deux', '👥 2 players', '👥 2 người'), vsCpu: T('🤖 Contre l’ordi', '🤖 Vs computer', '🤖 Chơi với máy'), seatHelp: T('Touche une couleur : 👤 enfant, 🤖 ordinateur, – absent', 'Tap a colour: 👤 child, 🤖 computer, – empty', 'Chạm vào màu: 👤 người chơi, 🤖 máy, – bỏ trống'),
    roll: T('Lancer', 'Roll', 'Gieo'), pickH: T('Touche un cheval qui clignote', 'Tap a blinking horse', 'Chạm vào ngựa đang nhấp nháy'),
    noMove: T('Aucun coup possible', 'No move possible', 'Không đi được'), six: T('Un 6 : rejoue !', 'A 6: roll again!', 'Được 6: gieo tiếp!'),
    kick: T('{x} renvoie un cheval à l’écurie !', '{x} sends a horse back to its stable!', '{x} đá một ngựa về chuồng!'),
    ladder: T('Une échelle : on monte !', 'A ladder: up you go!', 'Gặp thang: leo lên!'), snake: T('Un serpent : on redescend…', 'A snake: slide down…', 'Gặp rắn: tụt xuống…'),
    bounce: T('Trop loin : on recule', 'Too far: bounce back', 'Quá 100: lùi lại'),
    buyQ: T('Acheter {x} pour {n} ?', 'Buy {x} for {n}?', 'Mua {x} giá {n}?'), buildQ: T('Construire une maison à {x} pour {n} ?', 'Build a house in {x} for {n}?', 'Xây nhà ở {x} giá {n}?'),
    buy: T('Acheter', 'Buy', 'Mua'), build: T('Construire', 'Build', 'Xây'), pass: T('Passer', 'Skip', 'Bỏ qua'),
    bought: T('{x} achète {y}', '{x} buys {y}', '{x} mua {y}'), built: T('{x} construit à {y}', '{x} builds in {y}', '{x} xây nhà ở {y}'),
    board: T('Plateau', 'Board', 'Bàn chơi'), charm: T('Charm', 'Charm', 'Charm'), charmQ: T('Choisis le charm de {x}', 'Pick a charm for {x}', 'Chọn charm cho {x}'), hostMap: T('L’hôte choisit le plateau', 'The host picks the board', 'Chủ phòng chọn bàn chơi'), waitHost: T('On attend l’hôte…', 'Waiting for the host…', 'Đang chờ chủ phòng…'),
    potWin: T('{x} ramasse la cagnotte : +{n}', '{x} collects the pot: +{n}', '{x} nhận hũ tiền: +{n}'), shielded: T('🛡️ {x} ne paie pas le loyer', '🛡️ {x} pays no rent', '🛡️ {x} được miễn tiền thuê'), again: T('🍀 Relance !', '🍀 Roll again!', '🍀 Gieo tiếp!'),
    paid: T('{x} paie {n} à {y}', '{x} pays {n} to {y}', '{x} trả {y} {n}'), passStart: T('Départ : +200', 'Start: +200', 'Qua Xuất phát: +200'),
    tax: T('Taxe : −100', 'Tax: −100', 'Đóng thuế: −100'), lost: T('Perdu en route ! Direction la halte, et un tour de repos', 'Lost on the way! Off to the rest stop, and miss a turn', 'Lạc đường! Về ô Nghỉ chân và mất một lượt'),
    skipT: T('{x} passe son tour', '{x} misses a turn', '{x} mất một lượt'), broke: T('{x} fait faillite', '{x} is bankrupt', '{x} phá sản'),
    dbl: T('Double : rejoue !', 'Doubles: roll again!', 'Đổ đôi: gieo tiếp!'), round: T('Tour', 'Round', 'Vòng'),
    richest: T('Fin des {n} tours : le plus riche gagne', 'After {n} rounds the richest wins', 'Hết {n} vòng: ai giàu nhất sẽ thắng'), worth: T('fortune', 'worth', 'tài sản'),
    start: T('Départ', 'Start', 'Xuất phát'), luck: T('Surprise', 'Surprise', 'Bất ngờ'), taxN: T('Taxe', 'Tax', 'Thuế'),
    rest: T('Halte', 'Rest stop', 'Nghỉ chân'), speed: T('Vitesse', 'Speed', 'Tốc độ'), sp0: T('Lente', 'Slow', 'Chậm'), sp1: T('Normale', 'Normal', 'Vừa'), sp2: T('Rapide', 'Fast', 'Nhanh'),
    drawQ: T('Surprise ! Tire une carte', 'Surprise! Draw a card', 'Bất ngờ! Rút một thẻ'), drawBot: T('{x} tire une carte…', '{x} draws a card…', '{x} đang rút thẻ…'), cardOk: T('OK', 'OK', 'Tiếp tục'), park: T('Parc', 'Park', 'Công viên'), lostN: T('Égaré', 'Lost', 'Lạc đường')
  };
  const L = (key, p) => { let s = X(S[key]); if (p) for (const n in p) s = s.split('{' + n + '}').join(p[n]); return s; };
  const SEAT = [['#e8403a', '🔴', T('Rouge', 'Red', 'Đỏ')], ['#2a9a4a', '🟢', T('Vert', 'Green', 'Xanh lá')], ['#f0b020', '🟡', T('Jaune', 'Yellow', 'Vàng')], ['#2a6ad0', '🔵', T('Bleu', 'Blue', 'Xanh dương')]];
  // Barre des places : chaque couleur est tenue par un enfant (👤), l'ordinateur (🤖) ou personne (–). Il faut au moins deux joueurs.
  const seatBar = (k, id, def) => {
    const nt0 = k.net(); if (nt0) { const bar = k.add('div', 'kbseat'); bar.innerHTML = `<span>🌐 ${esc(X(nt0.me === 1 ? SEAT[0][2] : SEAT[1][2]))} : ${esc(u('you'))}</span>`; return ['h', 'h', '', '']; }
    let s = store.get('mt-kid-seats', {})[id]; if (!Array.isArray(s) || s.length !== 4 || s.filter(Boolean).length < 2) s = def;
    const bar = k.add('div', 'kbseat'); bar.title = X(S.seatHelp);
    bar.innerHTML = `<span>${esc(L('players'))}</span>` + s.map((v, i) => `<button data-s="${i}" class="${v ? '' : 'off'}" style="--k:${SEAT[i][0]}" aria-label="${esc(X(SEAT[i][2]))}">${v === 'h' ? '👤' : v === 'c' ? '🤖' : '–'}</button>`).join('')
      + `<button class="kbpre${s.join() === 'h,h,,' ? ' on' : ''}" data-pre="2">${esc(L('two'))}</button><button class="kbpre${s.join() === def.join() ? ' on' : ''}" data-pre="c">${esc(L('vsCpu'))}</button>`;
    k.on(bar, 'click', e => { const pre = e.target.closest('[data-pre]'); const b = pre || e.target.closest('[data-s]'); if (!b) return; let nx = s.slice();
      if (pre) nx = pre.dataset.pre === '2' ? ['h', 'h', '', ''] : def.slice(); else { const i = +b.dataset.s; nx[i] = { h: 'c', c: '', '': 'h' }[nx[i]]; if (nx.filter(Boolean).length < 2) nx[i] = 'h'; }
      if (nx.join() === s.join()) return;
      click(); const m = store.get('mt-kid-seats', {}); m[id] = nx; store.set('mt-kid-seats', m);
      const nb = document.getElementById('arcNew'); if (nb) nb.click(); });
    return s;
  };
  const pname = (i, s) => SEAT[i][1] + ' ' + X(SEAT[i][2]) + (s[i] === 'c' ? ' 🤖' : '');
  const finishM = (k, s, w, msg) => { const nt0 = k.net(); if (nt0) return k.end(w === nt0.me - 1, msg); const hum = s.filter(v => v === 'h').length; k.end(!hum || s[w] === 'h', msg); };
  const PIPS = { 1: [[50, 50]], 2: [[28, 28], [72, 72]], 3: [[28, 28], [50, 50], [72, 72]], 4: [[28, 28], [72, 28], [28, 72], [72, 72]], 5: [[28, 28], [72, 28], [50, 50], [28, 72], [72, 72]], 6: [[28, 26], [72, 26], [28, 50], [72, 50], [28, 74], [72, 74]] };
  const die = v => `<svg viewBox="0 0 100 100"><rect x="5" y="5" width="90" height="90" rx="18" fill="#fffaf0" stroke="#0004" stroke-width="3"/>${(PIPS[v] || []).map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9" fill="${v === 1 ? '#e8403a' : '#2a2030'}"/>`).join('')}</svg>`;
  const rollAnim = (k, el, n, done, forced) => { let i = 0; const tick = () => { const v = i === 6 && forced ? forced : [...Array(n)].map(() => 1 + rnd(6)); el.innerHTML = v.map(die).join(''); beep(300 + rnd(300), .02, 'square', .015); if (++i < 7) k.later(tick, 60); else done(v); }; tick(); };

  // ================= Cá ngựa =================
  // Parcours de 52 cases sur une croix de 15×15 ; chaque couleur part de sa case de sortie, 13 cases plus loin que la précédente.
  const LUDO = (() => { const p = [], seg = (r, c, dr, dc, n) => { for (let i = 0; i < n; i++) p.push([r + dr * i, c + dc * i]); };
    seg(6, 1, 0, 1, 5); seg(5, 6, -1, 0, 6); seg(0, 7, 0, 0, 1); seg(0, 8, 1, 0, 6); seg(6, 9, 0, 1, 6); seg(7, 14, 0, 0, 1); seg(8, 14, 0, -1, 6);
    seg(9, 8, 1, 0, 6); seg(14, 7, 0, 0, 1); seg(14, 6, -1, 0, 6); seg(8, 5, 0, -1, 6); seg(7, 0, 0, 0, 1); seg(6, 0, 0, 0, 1); return p; })();
  const rc = (r, c, n) => { for (let i = 0; i < n; i++) [r, c] = [c, 14 - r]; return [r, c]; };
  const rp = (x, y, n) => { for (let i = 0; i < n; i++) [x, y] = [15 - y, x]; return [x, y]; };
  const rbox = (x0, y0, x1, y1, n) => { const [a, b] = rp(x0, y0, n), [c, d] = rp(x1, y1, n); return `x="${Math.min(a, c)}" y="${Math.min(b, d)}" width="${Math.abs(a - c)}" height="${Math.abs(b - d)}"`; };
  const SPOT = [[2, 2], [4, 2], [2, 4], [4, 4]];
  const ludoBoard = (() => { let h = '<rect width="15" height="15" rx=".3" fill="#fffaf0"/>';
    for (let p = 0; p < 4; p++) { const col = SEAT[p][0];
      h += `<rect ${rbox(0, 0, 6, 6, p)} fill="${col}"/><rect ${rbox(.6, .6, 5.4, 5.4, p)} rx=".4" fill="#fffaf0"/>`;
      SPOT.forEach(([x, y]) => { const [a, b] = rp(x, y, p); h += `<circle cx="${a}" cy="${b}" r=".72" fill="${col}" opacity=".25"/>`; });
      const [t1x, t1y] = rp(6, 6, p), [t2x, t2y] = rp(6, 9, p), [t3x, t3y] = rp(7.5, 7.5, p); h += `<path d="M${t1x} ${t1y}L${t2x} ${t2y}L${t3x} ${t3y}z" fill="${col}"/>`; }
    LUDO.forEach(([r, c], i) => { const st = i % 13 === 0 ? SEAT[i / 13][0] : '#fff'; h += `<rect x="${c}" y="${r}" width="1" height="1" fill="${st}" stroke="#8a7a6a" stroke-width=".04"/>`; });
    for (let p = 0; p < 4; p++) for (let s = 1; s <= 6; s++) { const [r, c] = rc(7, s, p);
      if (s < 6) h += `<rect x="${c}" y="${r}" width="1" height="1" fill="${SEAT[p][0]}" opacity=".55" stroke="#8a7a6a" stroke-width=".04"/>`;
      h += `<text x="${c + .5}" y="${r + .68}" font-size=".5" text-anchor="middle" fill="#fff" font-weight="700">${s}</text>`; }
    return h; })();
  add({ id: 'cangua', grp: 'kid', net: true, nets: [T('🔴 Rouge', '🔴 Red', '🔴 Đỏ'), T('🟢 Vert', '🟢 Green', '🟢 Xanh lá')], c: ['#ffd06a', '#e8403a'], name: T('Cá ngựa', 'Cá ngựa', 'Cờ cá ngựa'), sub: T('les petits chevaux', 'the horse race', ''),
    help: T('De 2 à 4 joueurs, chacun avec 4 chevaux. Lance le dé : il faut un 6 pour sortir un cheval de l’écurie, et un 6 permet de rejouer. Les chevaux tournent autour du plateau ; on ne peut pas sauter par-dessus un autre cheval, mais si l’on tombe pile sur un cheval adverse, on le renvoie à son écurie (« đá »). Il faut s’arrêter pile devant sa colonne, puis y monter : depuis l’entrée, le dé indique la marche atteinte, ensuite on monte d’une marche en faisant exactement le numéro suivant. Le premier qui place ses 4 chevaux sur les marches 3, 4, 5 et 6 gagne. Touche les couleurs en haut pour choisir qui joue.',
      'From 2 to 4 players, each with 4 horses. Roll the die: you need a 6 to bring a horse out of the stable, and a 6 lets you roll again. Horses go round the board; you cannot jump over another horse, but landing exactly on an opponent sends it back to its stable (“đá”). You must stop exactly at the foot of your own column, then climb it: from the entrance the die gives the step you reach, then you climb one step by rolling exactly the next number. The first to put all 4 horses on steps 3, 4, 5 and 6 wins. Tap the colours at the top to choose who plays.',
      'Từ 2 đến 4 người, mỗi người 4 con ngựa. Gieo xúc xắc: phải được 6 mới ra quân, và được 6 thì gieo tiếp. Ngựa chạy vòng quanh bàn; không được nhảy qua ngựa khác, nhưng đi đúng vào ô có ngựa đối phương thì đá ngựa đó về chuồng. Phải dừng đúng ở ô trước chuồng của mình rồi mới lên chuồng: từ cửa chuồng, gieo được mấy thì lên bậc đó, sau đó muốn lên thêm một bậc phải gieo đúng số của bậc tiếp theo. Ai đưa đủ 4 ngựa lên các bậc 3, 4, 5, 6 trước sẽ thắng. Chạm vào các màu ở trên để chọn người chơi.'),
    icon: '<rect x="4" y="4" width="92" height="92" rx="10" fill="#fffaf0"/><rect x="4" y="4" width="36" height="36" fill="#e8403a"/><rect x="60" y="4" width="36" height="36" fill="#2a9a4a"/><rect x="60" y="60" width="36" height="36" fill="#f0b020"/><rect x="4" y="60" width="36" height="36" fill="#2a6ad0"/><path d="M40 40h20v20H40z" fill="#fff"/><path d="M40 40l10 10-10 10zM40 40l10 10 10-10z" fill="#e8403a"/><path d="M60 40l-10 10 10 10z" fill="#f0b020"/><path d="M40 60l10-10 10 10z" fill="#2a6ad0"/><path d="M40 40l10 10 10-10z" fill="#2a9a4a"/><text x="22" y="30" font-size="22" text-anchor="middle" fill="#fff">♞</text><text x="78" y="86" font-size="22" text-anchor="middle" fill="#fff">♞</text>',
    init(k) {
      const s = seatBar(k, 'cangua', ['h', 'c', 'c', 'c']), act = [0, 1, 2, 3].filter(i => s[i]);
      const net = k.net(), hum = i => s[i] === 'h' && (!net || i === net.me - 1), roll = n => [...Array(n)].map(() => 1 + rnd(6));
      const H = [0, 1, 2, 3].map(() => [-1, -1, -1, -1]);
      let turn = act[0], dval = 0, phase = 'roll', over = false;
      const box = k.add('div', 'kcn'), bar = k.add('div', 'kcnbar'); bar.innerHTML = '<span class="kcnwho"></span><button class="kcndie" aria-label="dé"></button>';
      const who = bar.querySelector('.kcnwho'), dieEl = bar.querySelector('.kcndie'); dieEl.innerHTML = die(6);
      const abs = (p, r) => (r + 13 * p) % 52;
      const at = a => { for (const p of act) for (let h = 0; h < 4; h++) { const v = H[p][h]; if (v >= 0 && v <= 50 && abs(p, v) === a) return [p, h]; } return null; };
      const homeAt = (p, st) => H[p].includes(50 + st);
      const moveOf = (p, h, d) => { const v = H[p][h];
        if (v < 0) { if (d !== 6) return null; const o = at(abs(p, 0)); if (o && o[0] === p) return null; return { to: 0, kick: o }; }
        if (v < 50) { const t = v + d; if (t > 50) return null; for (let r = v + 1; r < t; r++) if (at(abs(p, r))) return null; const o = at(abs(p, t)); if (o && o[0] === p) return null; return { to: t, kick: o }; }
        if (v === 50) { for (let st = 1; st <= d; st++) if (homeAt(p, st)) return null; return { to: 50 + d }; }
        const st = v - 50; return st < 6 && d === st + 1 && !homeAt(p, st + 1) ? { to: v + 1 } : null; };
      const won = p => [3, 4, 5, 6].every(st => homeAt(p, st));
      const xy = (p, h) => { const v = H[p][h]; if (v < 0) return rp(...SPOT[h], p); if (v <= 50) { const [r, c] = LUDO[abs(p, v)]; return [c + .5, r + .5]; } const [r, c] = rc(7, v - 50, p); return [c + .5, r + .5]; };
      const movable = () => phase === 'move' && hum(turn) ? [0, 1, 2, 3].filter(h => moveOf(turn, h, dval)) : [];
      const render = () => { const mv = movable(); let h = `<svg viewBox="-.1 -.1 15.2 15.2">${ludoBoard}`;
        const [gx, gy] = rp(3, 3, turn); h += `<circle class="kcnglow" cx="${gx}" cy="${gy}" r="2.9" fill="none" stroke="${SEAT[turn][0]}" stroke-width=".18"/>`;
        for (const p of act) for (let i = 0; i < 4; i++) { const [x, y] = xy(p, i), on = p === turn && mv.includes(i);
          h += `<g transform="translate(${x} ${y})"${on ? ` class="kcnon" data-h="${i}"` : ''}><circle r=".62" fill="transparent"/>${P3.url('cheval', SEAT[p][0]) ? `<ellipse cy=".34" rx=".36" ry=".13" fill="#0004"/><image href="${P3.url('cheval', SEAT[p][0])}" x="-.6" y="-.82" width="1.2" height="1.2"/>` : `<circle r=".4" fill="${SEAT[p][0]}" stroke="#fff" stroke-width=".08"/><text y=".19" font-size=".52" text-anchor="middle" fill="#fff">♞</text>`}</g>`; }
        box.innerHTML = h + '</svg>';
        who.innerHTML = `<b style="color:${SEAT[turn][0]}">${esc(pname(turn, s))}</b><small>${esc(phase === 'move' && hum(turn) ? L('pickH') : hum(turn) && phase === 'roll' ? L('roll') + ' 🎲' : '')}</small>`;
        dieEl.disabled = !(phase === 'roll' && hum(turn) && !over); dieEl.classList.toggle('kcnpulse', !dieEl.disabled);
        k.stat(u('turnOf', { x: pname(turn, s) })); };
      const next = again => { if (over) return; if (!again) turn = act[(act.indexOf(turn) + 1) % act.length]; phase = 'roll'; render(); if (s[turn] === 'c') k.later(doRoll, 650); };
      const cpuPick = (ms, d) => { let best = ms[0], bv = -1e9;
        for (const h of ms) { const m = moveOf(turn, h, d), v0 = H[turn][h]; let v = d + Math.random();
          if (v0 < 0) v += 30; if (m.kick) v += 60; if (m.to > 50) v += 40 + m.to; else if (m.to === 50) v += 25;
          const risk = a => { let n = 0; for (const p of act) if (p !== turn) for (const hv of H[p]) if (hv >= 0 && hv < 50) { const dd = (a - abs(p, hv) + 52) % 52; if (dd >= 1 && dd <= 6) n++; } return n; };
          if (m.to < 50) v -= risk(abs(turn, m.to)) * 12; if (v0 >= 0 && v0 < 50) v += risk(abs(turn, v0)) * 8;
          if (v > bv) { bv = v; best = h; } } return best; };
      const doRoll = forced => { if (phase !== 'roll' || over) return; phase = 'anim'; render();
        rollAnim(k, dieEl, 1, ([v]) => { dval = v; const ms = [0, 1, 2, 3].filter(h => moveOf(turn, h, v));
          if (!ms.length) { phase = 'wait'; render(); k.toast(v === 6 ? L('six') : L('noMove')); k.later(() => next(v === 6), 900); return; }
          phase = 'move'; render(); if (s[turn] === 'c') k.later(() => doMove(cpuPick(ms, v)), 600); }, forced); };
      const doMove = h => { const m = moveOf(turn, h, dval); if (!m || phase !== 'move') return; phase = 'anim'; const p = turn, v0 = H[p][h];
        const fin = () => { if (m.kick) { const [q, qh] = m.kick; H[q][qh] = -1; [700, 500, 300].forEach((f, j) => k.later(() => beep(f, .08, 'sawtooth', .04), j * 70)); k.toast(L('kick', { x: pname(p, s) })); }
          render(); if (won(p)) { over = true; return k.later(() => finishM(k, s, p, u('winsP', { x: pname(p, s) })), 500); }
          if (dval === 6) k.toast(L('six')); k.later(() => next(dval === 6), 350); };
        if (v0 >= 0 && v0 < 50) { let r = v0; const stp = () => { r++; H[p][h] = r; beep(420 + r * 6, .03, 'triangle', .03); render(); if (r < m.to) k.later(stp, 130); else fin(); }; stp(); }
        else { H[p][h] = m.to; beep(v0 < 0 ? 660 : 880, .08, 'triangle', .05); render(); fin(); } };
      k.on(dieEl, 'click', () => { if (!hum(turn) || phase !== 'roll' || over) return; if (!net) return doRoll(); const v = roll(1); net.send({ a: 'r', v }); doRoll(v); });
      k.on(box, 'click', e => { const g = e.target.closest('[data-h]'); if (g && hum(turn)) { click(); const h = +g.dataset.h; if (net && phase === 'move' && moveOf(turn, h, dval)) net.send({ a: 'm', h }); doMove(h); } });
      if (net) net.on(m => { if (over) return; if (m.a === 'r') { if (phase !== 'roll') return false; doRoll(m.v); } else if (m.a === 'm') { if (phase !== 'move') return false; doMove(m.h); } });
      render(); if (s[turn] === 'c') k.later(doRoll, 800);
    } });

  // ================= Cờ rắn leo thang =================
  const LADDERS = [[3, 22], [8, 30], [17, 45], [28, 55], [36, 57], [50, 72], [63, 81], [71, 92]];
  const SNAKES = [[99, 41], [95, 75], [88, 52], [79, 59], [62, 19], [56, 37], [48, 26], [33, 6]];
  const SCOL = ['#3ab060', '#e8603a', '#8a4ac8', '#e8b02a', '#2a8ad0', '#d04a8a', '#5aa02a', '#c8602a'];
  const cxy = n => { const r = (n - 1) / 10 | 0, c = r % 2 ? 9 - (n - 1) % 10 : (n - 1) % 10; return [c + .5, 9 - r + .5]; };
  const snakeBoard = (() => { let h = '';
    for (let n = 1; n <= 100; n++) { const [x, y] = cxy(n), r = (n - 1) / 10 | 0, c = Math.floor(x); h += `<rect x="${c}" y="${9 - r}" width="1" height="1" fill="${(r + c) % 2 ? '#fff4d8' : '#ffd890'}"/><text x="${c + .08}" y="${9 - r + .26}" font-size=".24" fill="#8a6a3a">${n}</text>`; }
    for (const [a, b] of LADDERS) { const [x1, y1] = cxy(a), [x2, y2] = cxy(b), dx = x2 - x1, dy = y2 - y1, l = Math.hypot(dx, dy), nx = -dy / l * .17, ny = dx / l * .17;
      h += `<g stroke="#8a5a2a" stroke-linecap="round"><path d="M${x1 + nx} ${y1 + ny}L${x2 + nx} ${y2 + ny}M${x1 - nx} ${y1 - ny}L${x2 - nx} ${y2 - ny}" stroke-width=".09"/>`;
      for (let t = .35 / l; t < 1; t += .4 / l) h += `<path d="M${x1 + dx * t + nx} ${y1 + dy * t + ny}L${x1 + dx * t - nx} ${y1 + dy * t - ny}" stroke-width=".06"/>`; h += '</g>'; }
    SNAKES.forEach(([a, b], i) => { const [x1, y1] = cxy(a), [x2, y2] = cxy(b), dx = x2 - x1, dy = y2 - y1, l = Math.hypot(dx, dy), nx = -dy / l, ny = dx / l, w = Math.min(1.2, l * .25), col = SCOL[i];
      const d = `M${x1} ${y1}C${x1 + dx * .3 + nx * w} ${y1 + dy * .3 + ny * w} ${x1 + dx * .7 - nx * w} ${y1 + dy * .7 - ny * w} ${x2} ${y2}`;
      h += `<path d="${d}" stroke="#0003" stroke-width=".34" fill="none" stroke-linecap="round" transform="translate(.04 .05)"/><path d="${d}" stroke="${col}" stroke-width=".28" fill="none" stroke-linecap="round"/><path d="${d}" stroke="#fff6" stroke-width=".06" fill="none" stroke-dasharray=".12 .18"/>`;
      h += `<ellipse cx="${x1}" cy="${y1}" rx=".26" ry=".22" fill="${col}"/><circle cx="${x1 - .09}" cy="${y1 - .06}" r=".06" fill="#fff"/><circle cx="${x1 + .09}" cy="${y1 - .06}" r=".06" fill="#fff"/><circle cx="${x1 - .09}" cy="${y1 - .06}" r=".03" fill="#000"/><circle cx="${x1 + .09}" cy="${y1 - .06}" r=".03" fill="#000"/>`; });
    return h; })();
  add({ id: 'ranthang', grp: 'kid', net: true, nets: [T('🔴 Rouge', '🔴 Red', '🔴 Đỏ'), T('🟢 Vert', '🟢 Green', '🟢 Xanh lá')], c: ['#ffd890', '#3ab060'], name: T('Serpents et échelles', 'Snakes and Ladders', 'Cờ rắn leo thang'), sub: T('cờ rắn', 'cờ rắn', ''),
    help: T('De 2 à 4 joueurs. Chacun lance le dé à son tour et avance son pion de case en case, de 1 jusqu’à 100. Au pied d’une échelle, on grimpe tout en haut ; sur la tête d’un serpent, on glisse jusqu’à sa queue. Un 6 permet de rejouer. Il faut tomber pile sur 100 : si le dé donne trop, on recule du surplus. Touche les couleurs en haut pour choisir qui joue.',
      'From 2 to 4 players. Each rolls the die in turn and moves their token square by square, from 1 up to 100. At the foot of a ladder you climb to the top; on a snake’s head you slide down to its tail. A 6 lets you roll again. You must land exactly on 100: if the roll is too big, you bounce back by the extra. Tap the colours at the top to choose who plays.',
      'Từ 2 đến 4 người. Lần lượt gieo xúc xắc và đi quân từng ô, từ 1 đến 100. Đến chân thang thì leo lên đỉnh; gặp đầu rắn thì tụt xuống đuôi. Được 6 thì gieo tiếp. Phải đi đúng vào ô 100: nếu gieo thừa thì lùi lại số bước thừa. Chạm vào các màu ở trên để chọn người chơi.'),
    icon: '<rect x="4" y="4" width="92" height="92" rx="10" fill="#ffd890"/><path d="M4 27h92M4 50h92M4 73h92M27 4v92M50 4v92M73 4v92" stroke="#fff4d8" stroke-width="3"/><g stroke="#8a5a2a" stroke-width="4" stroke-linecap="round"><path d="M22 86L50 24M36 90L64 28"/><path d="M27 75l13 6M32 64l13 6M37 53l13 6M42 42l13 6"/></g><path d="M82 18C60 30 92 52 70 64S60 84 76 90" stroke="#3ab060" stroke-width="8" fill="none" stroke-linecap="round"/><circle cx="82" cy="18" r="7" fill="#3ab060"/><circle cx="80" cy="16" r="1.8" fill="#fff"/><circle cx="85" cy="16" r="1.8" fill="#fff"/>',
    init(k) {
      const s = seatBar(k, 'ranthang', ['h', 'c', '', '']), act = [0, 1, 2, 3].filter(i => s[i]);
      const net = k.net(), hum = i => s[i] === 'h' && (!net || i === net.me - 1), roll = n => [...Array(n)].map(() => 1 + rnd(6));
      const pos = [0, 0, 0, 0], disp = [null, null, null, null], OFF = [[-.22, -.2], [.22, -.2], [-.22, .2], [.22, .2]];
      let turn = act[0], phase = 'roll', over = false;
      const box = k.add('div', 'krl'), bar = k.add('div', 'kcnbar'); bar.innerHTML = '<span class="kcnwho"></span><button class="kcndie" aria-label="dé"></button>';
      const who = bar.querySelector('.kcnwho'), dieEl = bar.querySelector('.kcndie'); dieEl.innerHTML = die(6);
      const where = p => disp[p] || (pos[p] ? cxy(pos[p]) : [-.55, 9]);
      const render = () => { let h = `<svg viewBox="-1.1 -.05 11.15 10.1">${snakeBoard}`;
        for (const p of act) { const [x, y] = where(p), [ox, oy] = OFF[p]; h += `<g transform="translate(${x + (pos[p] || disp[p] ? ox : 0)} ${y + (pos[p] || disp[p] ? oy : (p - 1.5) * -.5)})">${P3.url('pion', SEAT[p][0]) ? `<ellipse cy=".2" rx=".2" ry=".08" fill="#0004"/><image href="${P3.url('pion', SEAT[p][0])}" x="-.38" y="-.52" width=".76" height=".76"/>` : `<circle r=".24" fill="${SEAT[p][0]}" stroke="#fff" stroke-width=".07"/>`}${p === turn && !over ? '<circle r=".34" fill="none" stroke="#fff" stroke-width=".05" class="krlon"/>' : ''}</g>`; }
        box.innerHTML = h + '</svg>';
        who.innerHTML = `<b style="color:${SEAT[turn][0]}">${esc(pname(turn, s))}</b><small>${act.map(p => `${SEAT[p][1]} ${pos[p]}`).join(' · ')}</small>`;
        dieEl.disabled = !(phase === 'roll' && hum(turn) && !over); dieEl.classList.toggle('kcnpulse', !dieEl.disabled);
        k.stat(u('turnOf', { x: pname(turn, s) })); };
      const next = again => { if (over) return; if (!again) turn = act[(act.indexOf(turn) + 1) % act.length]; phase = 'roll'; render(); if (s[turn] === 'c') k.later(doRoll, 650); };
      const slide = (p, to, done) => { const [x1, y1] = cxy(pos[p]), [x2, y2] = cxy(to); let f = 0;
        const go = () => { f++; const t = f / 14, e = t * t * (3 - 2 * t); disp[p] = [x1 + (x2 - x1) * e, y1 + (y2 - y1) * e]; render(); if (f < 14) k.later(go, 40); else { disp[p] = null; pos[p] = to; render(); done(); } }; go(); };
      const doRoll = forced => { if (phase !== 'roll' || over) return; phase = 'anim'; render();
        rollAnim(k, dieEl, 1, ([v]) => { const p = turn; let left = v, dir = 1;
          const stp = () => { if (!left) return land(); if (pos[p] === 100) { dir = -1; k.toast(L('bounce')); } pos[p] += dir; left--; beep(400 + pos[p] * 4, .03, 'triangle', .03); render(); k.later(stp, 150); };
          const land = () => { const p2 = turn, lad = LADDERS.find(z => z[0] === pos[p2]), sn = SNAKES.find(z => z[0] === pos[p2]);
            const after = () => { if (pos[p2] === 100) { over = true; render(); return k.later(() => finishM(k, s, p2, u('winsP', { x: pname(p2, s) })), 500); } k.later(() => next(v === 6), v === 6 ? 500 : 300); if (v === 6) k.toast(L('six')); };
            if (lad) { k.toast(L('ladder')); [520, 660, 780, 990].forEach((f, j) => k.later(() => beep(f, .06, 'triangle', .04), j * 80)); return slide(p2, lad[1], after); }
            if (sn) { k.toast(L('snake')); [600, 480, 360, 240].forEach((f, j) => k.later(() => beep(f, .08, 'sine', .04), j * 90)); return slide(p2, sn[1], after); }
            after(); };
          stp(); }, forced); };
      k.on(dieEl, 'click', () => { if (!hum(turn) || phase !== 'roll' || over) return; if (!net) return doRoll(); const v = roll(1); net.send({ a: 'r', v }); doRoll(v); });
      if (net) net.on(m => { if (over) return; if (m.a === 'r') { if (phase !== 'roll') return false; doRoll(m.v); } });
      render(); if (s[turn] === 'c') k.later(doRoll, 800);
    } });

  // ================= Cờ tỷ phú =================
  // Plateaux, cartes Surprise et charms : typhu.js. Un plateau a 40 cases (10 par côté) : 22 villes en 8 couleurs, 4 transports,
  // 2 compagnies, 6 cases Surprise, 2 taxes et 4 coins. Gare : ['st', nom, prix, emoji] ; compagnie : ['ut', nom, prix, emoji].
  const { MAPS, CHARMS } = window.TYPHU;
  const NSQ = 40, isBuy = sq => sq.length === 3 || sq[0] === 'st' || sq[0] === 'ut', isCity = sq => sq.length === 3;
  const sqName = sq => X(isCity(sq) ? sq[0] : sq[1]);
  const GC = ['#9a6a4a', '#5ac0ea', '#e060a0', '#f09030', '#e8403a', '#e8c82a', '#3ab060', '#3a5ad0'];
  const SPEC = { start: ['🏁', 'start'], luck: ['🎁', 'luck'], tax: ['💸', 'taxN'], rest: ['🪑', 'rest'], park: ['🌳', 'park'], lost: ['🧭', 'lostN'] };
  const tpRC = i => i <= 10 ? [10, 10 - i] : i <= 20 ? [20 - i, 0] : i <= 30 ? [0, i - 20] : [i - 30, 10];
  const RENT = [.2, .8, 1.8, 3.2], ROUNDS = 30;
  add({ id: 'typhu', grp: 'kid', net: true, nets: [T('🔴 Rouge', '🔴 Red', '🔴 Đỏ'), T('🟢 Vert', '🟢 Green', '🟢 Xanh lá')], big: true, c: ['#7ad08a', '#e8b02a'], name: T('Cờ tỷ phú', 'Cờ tỷ phú', 'Cờ tỷ phú'), sub: T('7 plateaux de villes', '7 city boards', '7 bàn chơi thành phố'),
    help: T('De 2 à 4 joueurs, chacun commence avec 1500. Choisis un plateau (Vietnam, Montréal, Los Angeles, Paris, Tokyo…) et le charm de chaque joueur. Lance les deux dés et avance sur les 40 cases. Sur une ville, une gare ou une compagnie libre, tu peux l’acheter ; chez un autre joueur, tu lui paies un loyer. Une ville rapporte deux fois plus quand son propriétaire a toutes les villes de la même couleur. Les gares et lignes de métro rapportent 25, 50, 100 ou 200 selon le nombre possédé ; les compagnies (électricité, eau) font payer 4 fois la somme des dés, 10 fois si on a les deux. En retombant sur ta propre ville, tu peux y construire une maison (jusqu’à 3) : le loyer grimpe. Chaque passage au Départ rapporte 200. Un double permet de rejouer. Surprise : tire une carte (🛡️ loyer gratuit, 🎟️ achat à moitié prix, 🎉 loyer doublé…) ; Parc : tu ramasses la cagnotte des taxes ; Égaré : direction la halte et un tour de repos. Qui ne peut plus payer fait faillite. Après 30 tours, le plus riche gagne.',
      'From 2 to 4 players, each starting with 1500. Pick a board (Vietnam, Montreal, Los Angeles, Paris, Tokyo…) and a charm for each player. Roll both dice and move around the 40 squares. On a free city, station or company you may buy it; on another player’s, you pay them rent. A city’s rent doubles when its owner has every city of that colour. Stations and metro lines earn 25, 50, 100 or 200 depending on how many you own; companies (power, water) charge 4 times the dice total, 10 times if you own both. Landing on your own city again lets you build a house there (up to 3): the rent goes up. Every pass through Start pays 200. Doubles let you roll again. Surprise: draw a card (🛡️ free rent, 🎟️ half-price purchase, 🎉 double rent…); Park: collect the pot filled by taxes; Lost: off to the rest stop and miss a turn. Whoever cannot pay goes bankrupt. After 30 rounds the richest wins.',
      'Từ 2 đến 4 người, mỗi người có 1500. Chọn bàn chơi (Việt Nam, Montréal, Los Angeles, Paris, Tokyo…) và charm cho từng người. Gieo hai xúc xắc rồi đi quanh 40 ô. Gặp thành phố, nhà ga hay công ty còn trống thì có thể mua; gặp của người khác thì trả tiền thuê. Tiền thuê thành phố gấp đôi khi chủ có đủ mọi thành phố cùng màu. Nhà ga và tuyến metro thu 25, 50, 100 hoặc 200 tùy số ga đang có; công ty (điện, nước) thu 4 lần tổng xúc xắc, 10 lần nếu có cả hai. Quay lại thành phố của mình thì được xây nhà (tối đa 3): tiền thuê tăng lên. Mỗi lần qua ô Xuất phát được 200. Đổ đôi thì gieo tiếp. Bất ngờ: rút một thẻ (🛡️ miễn tiền thuê, 🎟️ mua nửa giá, 🎉 tiền thuê gấp đôi…); Công viên: nhận hũ tiền thuế; Lạc đường: về ô Nghỉ chân và mất một lượt. Ai không trả nổi thì phá sản. Sau 30 vòng, ai giàu nhất sẽ thắng.'),
    icon: '<rect x="4" y="4" width="92" height="92" rx="10" fill="#e8f4d8"/><rect x="24" y="24" width="52" height="52" fill="#c8e8b0"/><g fill="#fffaf0" stroke="#3a6a3a" stroke-width="1.5"><path d="M4 4h20v20H4zM76 4h20v20H76zM4 76h20v20H4zM76 76h20v20H76z"/></g><rect x="24" y="4" width="13" height="5" fill="#e8403a"/><rect x="37" y="4" width="13" height="5" fill="#e8403a"/><rect x="63" y="4" width="13" height="5" fill="#3a5ad0"/><rect x="91" y="24" width="5" height="13" fill="#3ab060"/><rect x="91" y="50" width="5" height="13" fill="#f09030"/><rect x="4" y="37" width="5" height="13" fill="#5ac0ea"/><rect x="50" y="91" width="13" height="5" fill="#e060a0"/><path d="M38 62V44l12-9 12 9v18z" fill="#e8b02a"/><rect x="46" y="51" width="8" height="11" fill="#8a5a2a"/><text x="14" y="18" font-size="11" text-anchor="middle">🏁</text>',
    init(k) {
      const s = seatBar(k, 'typhu', ['h', 'c', 'c', '']), act = [0, 1, 2, 3].filter(i => s[i]);
      const net = k.net(), hum = i => s[i] === 'h' && (!net || i === net.me - 1), roll = n => [...Array(n)].map(() => 1 + rnd(6));
      // Vitesse de jeu (déplacements, ordinateur, cartes) : réglable à tout moment, gardée pour la prochaine partie
      const SPD = [1.8, 1, .45]; let sp = store.get('mt-typhu-speed', 1); if (!SPD[sp]) sp = 1;
      const W = ms => Math.round(ms * SPD[sp]), sbar = k.add('div', 'kbseat ktpspd');
      const rsb = () => { sbar.innerHTML = `<span>${esc(L('speed'))}</span>` + ['🐢', '🚶', '🐇'].map((e, j) => `<button data-v="${j}" class="${j === sp ? 'on' : ''}">${e} ${esc(L('sp' + j))}</button>`).join(''); };
      rsb(); k.on(sbar, 'click', e => { const b = e.target.closest('[data-v]'); if (!b) return; click(); sp = +b.dataset.v; store.set('mt-typhu-speed', sp); rsb(); });
      const P = {}; act.forEach(i => { P[i] = { i, money: 1500, pos: 0, out: false, skip: 0, shield: 0, half: 0 }; });
      const own = {}, houses = {}, fest = {}; let pot = 100, extra = false, turn = act[0], phase = net && net.me === 2 ? 'wait' : 'roll', over = false, deck = [], draw = null, dice = [6, 6], dbl = 0, round = 1, note = '', offer = null;
      // Plateau : gardé pour la prochaine partie ; en ligne, celui de l'hôte. En changer relance une partie
      let M = MAPS.find(m => m.id === store.get('mt-typhu-map', 'vn')) || MAPS[0], TP = M.sq;
      const mbar = k.add('div', 'kbseat ktpspd ktpmaps');
      const rmb = () => { mbar.innerHTML = `<span>${esc(L('board'))}</span><div>` + MAPS.map(m => `<button data-m="${m.id}" class="${m === M ? 'on' : ''}"${net && net.me === 2 ? ' disabled' : ''}>${m.e} ${esc(X(m.n))}</button>`).join('') + '</div>'; mbar.title = net && net.me === 2 ? L('hostMap') : ''; const on = mbar.querySelector('.on'), sc = mbar.querySelector('div'); if (on) sc.scrollLeft = on.offsetLeft - sc.offsetLeft - 20; };
      rmb(); k.on(mbar, 'click', e => { const b = e.target.closest('[data-m]'); if (!b || b.disabled || b.dataset.m === M.id) return; click(); store.set('mt-typhu-map', b.dataset.m); const nb = document.getElementById('arcNew'); if (nb) nb.click(); });
      // Charms : un pion par joueur, changeable à tout moment ; prendre celui d'un autre fait l'échange
      let ch = store.get('mt-typhu-charm', null); if (!Array.isArray(ch) || ch.length !== 4 || !ch.every(c => CHARMS.includes(c))) ch = CHARMS.slice(0, 4); ch = ch.slice();
      const cbar = k.add('div', 'kbseat ktpch'), pal = k.add('div', 'ktppal'); pal.hidden = true; let pick = -1;
      const mine = i => !net || i === net.me - 1, badge = i => `<s class="chm" style="--k:${SEAT[i][0]}">${ch[i]}</s>`;
      const rch = () => { cbar.innerHTML = `<span>${esc(L('charm'))}</span>` + act.map(i => `<button data-c="${i}" class="${i === pick ? 'on' : ''}" style="--k:${SEAT[i][0]}" aria-label="${esc(L('charmQ', { x: X(SEAT[i][2]) }))}"${mine(i) ? '' : ' disabled'}>${emo(ch[i])}</button>`).join('');
        pal.hidden = pick < 0; if (pick >= 0) pal.innerHTML = `<p>${esc(L('charmQ', { x: X(SEAT[pick][2]) }))}</p>` + CHARMS.map(c => `<button data-e="${c}" class="${c === ch[pick] ? 'on' : ''}" style="--k:${SEAT[pick][0]}"${net && ch[2 - net.me] === c ? ' disabled' : ''}>${emo(c)}</button>`).join(''); };
      rch(); k.on(cbar, 'click', e => { const b = e.target.closest('[data-c]'); if (!b || b.disabled) return; click(); pick = pick === +b.dataset.c ? -1 : +b.dataset.c; rch(); });
      k.on(pal, 'click', e => { const b = e.target.closest('[data-e]'); if (!b || b.disabled || pick < 0) return; click(); const c = b.dataset.e, o = ch.indexOf(c); if (o >= 0) ch[o] = ch[pick]; ch[pick] = c; store.set('mt-typhu-charm', ch); if (net) net.send({ a: 'ch', c }); pick = -1; rch(); render(); });
      const board = k.add('div', 'ktp'), paint = () => { ['--bd', '--mid', '--crn'].forEach((v, j) => board.style.setProperty(v, M.col[j])); }; paint();
      const pn = i => ch[i] + ' ' + X(SEAT[i][2]) + (s[i] === 'c' ? ' 🤖' : ''), alive = () => act.filter(i => !P[i].out);
      const price = q => TP[q][2], hcost = q => price(q) / 2;
      // Gares : 25 × 2^(n−1) ; compagnies : somme des dés × 4 (× 10 avec les deux) ; villes : prix × barème, doublé si toute la couleur
      const rent = q => { const sq = TP[q], o = own[q], cnt = kind => TP.filter((z, j) => z[0] === kind && own[j] === o).length;
        if (sq[0] === 'st') return 25 * 2 ** (cnt('st') - 1);
        if (sq[0] === 'ut') return (dice[0] + dice[1]) * (cnt('ut') === 2 ? 10 : 4);
        const h = houses[q] || 0, g = sq[1], both = TP.every((z, j) => !isCity(z) || z[1] !== g || own[j] === o); return Math.round(price(q) * RENT[h] * (!h && both ? 2 : 1) * (fest[q] ? 2 : 1) / 10) * 10; };
      const worth = i => P[i].money + Object.keys(own).filter(q => own[q] === i).reduce((a, q) => a + price(q) + (houses[q] || 0) * hcost(q), 0);
      const say = t => { note = t; };
      // Taille du nom selon son mot le plus long et la largeur de la case : aucun mot n'est coupé
      const fit = (t, vt, ic) => `<b style="font-size:min(1em,${((vt ? ic ? 9 : 10.4 : 6.9) / (Math.max(...t.split(/[\s-]+/).map(w => w.length + (w.match(/[mw]/gi) || []).length * .55)) * .63)).toFixed(2)}cqi)">${esc(t)}</b>`;
      const render = () => { let h = '';
        TP.forEach((sq, q) => { const [r, c] = tpRC(q), o = own[q], here = act.filter(i => !P[i].out && P[i].pos === q), vt = r > 0 && r < 10;
          // Les pions prennent la place du prix : rien ne se chevauche
          const foot = t => here.length ? `<span class="n${here.length}">${here.map(i => `<s class="chm${i === turn ? ' on' : ''}" style="--k:${SEAT[i][0]}">${ch[i]}</s>`).join('')}</span>` : t === '' ? '' : `<em>${t}</em>`;
          const body = isCity(sq) ? `<i style="background:${GC[sq[1]]}"></i>${fit(X(sq[0]), vt)}${foot(o != null ? (fest[q] ? '🎉' : '') + '🏠'.repeat(houses[q] || 0) || '●' : sq[2])}`
            : isBuy(sq) ? `<u class="sm">${sq[3]}</u>${fit(X(sq[1]), vt, true)}${foot(o != null ? '●' : sq[2])}` : `<u>${SPEC[sq[0]][0]}</u>${fit(L(SPEC[sq[0]][1]), vt || q % 10 === 0)}${foot(sq[0] === 'park' ? '💰' + pot : '')}`;
          h += `<div class="ktpc${q % 10 ? '' : ' ktpk'}${vt ? ' vt' : ' hz'}" style="grid-area:${r + 1}/${c + 1};${o != null ? `--o:${SEAT[o][0]}` : ''}"${o != null ? ' data-own' : ''}>${body}</div>`; });
        const human = hum(turn) && !over;
        let act2 = '';
        if (phase === 'offer' && human && offer) act2 = `<p>${esc(offer.q)}</p><div class="arcrow"><button class="abtn gold" data-o="1">${esc(offer.yes)}</button><button class="abtn" data-o="0">${esc(L('pass'))}</button></div>`;
        else if (phase === 'card' && draw) act2 = draw.open
          ? `<div class="ktpcard face"><u>${draw.c[0]}</u><small>${esc(L('luck'))}</small><b>${esc(X(draw.c[1]))}</b></div>${human ? `<button class="abtn gold" data-cok>${esc(L('cardOk'))}</button>` : ''}`
          : `<div class="ktpdeck${human ? ' can' : ''}">${[0, 1, 2, 3, 4].map(j => `<button class="ktpcard" data-card="${j}" style="--t:${(j - 2) * 7}deg"${human ? '' : ' disabled'}>🎁</button>`).join('')}</div>`;
        else if (phase === 'roll' && human) act2 = `<button class="abtn gold" data-roll>🎲 ${esc(L('roll'))}</button>`;
        h += `<div class="ktpm ph-${phase}"><div class="ktpt">${M.e} ${esc(X(M.n))}</div><div class="ktpp">${act.map(i => `<div class="${i === turn ? 'on' : ''}${P[i].out ? ' out' : ''}" style="--k:${SEAT[i][0]}">${badge(i)}${s[i] === 'c' ? '🤖' : ''} <b>${P[i].money}</b>${P[i].shield ? '🛡️' : ''}${P[i].half ? '🎟️' : ''}</div>`).join('')}</div>
          <div class="ktpd">${dice.map(die).join('')}</div><p class="ktpn">${esc(phase === 'wait' ? L('waitHost') : note)}</p>${act2}</div>`;
        board.innerHTML = h; k.stat(`${L('round')} <b>${Math.min(round, ROUNDS)}</b>/${ROUNDS} · ${esc(pn(turn))}`); };
      const sellOff = p => { if (p.money >= 0) return; const mine = Object.keys(own).filter(q => own[q] === p.i).map(Number).sort((a, b) => price(a) - price(b));
        for (const q of mine) while ((houses[q] || 0) && p.money < 0) { houses[q]--; p.money += hcost(q) / 2; }
        for (const q of mine) if (p.money < 0) { delete own[q]; delete fest[q]; houses[q] = 0; p.money += price(q) / 2; }
        if (p.money < 0) { p.out = true; p.money = 0; k.toast(L('broke', { x: pn(p.i) })); beep(140, .4, 'sawtooth', .05); } };
      const pay = (p, n) => { p.money -= n; sellOff(p); };
      const transfer = (a, b, n) => { a.money -= n; b.money += n; sellOff(a); };
      const walk = (p, n, done) => { if (!n) return done(); p.pos = (p.pos + 1) % NSQ; if (!p.pos) { p.money += 200; k.toast(L('passStart')); beep(880, .08, 'triangle', .04); } else beep(480, .02, 'square', .015); render(); k.later(() => walk(p, n - 1, done), W(140)); };
      const endTurn = () => { if (over) return; const al = alive();
        if (al.length < 2) return finish(al[0]);
        const p = P[turn], bonus = extra; extra = false; if ((bonus || (dbl && dbl < 3)) && !p.out && !p.skip) { say(L(bonus ? 'again' : 'dbl')); phase = 'roll'; render(); if (s[turn] === 'c') k.later(doRoll, W(900)); return; }
        dbl = 0; let idx = act.indexOf(turn);
        for (let g = 0; g < 8; g++) { const ni = (idx + 1) % act.length; if (ni <= idx) round++; idx = ni; const q = P[act[idx]]; if (q.out) continue; if (q.skip) { q.skip--; say(L('skipT', { x: pn(q.i) })); continue; } break; }
        if (round > ROUNDS) return finish(alive().sort((a, b) => worth(b) - worth(a))[0], true);
        turn = act[idx]; phase = 'roll'; render(); if (s[turn] === 'c') k.later(doRoll, W(900)); };
      const finish = (w, rich) => { over = true; phase = 'over'; render(); k.later(() => finishM(k, s, w, `${u('winsP', { x: pn(w) })}${rich ? ' · ' + L('worth') + ' ' + worth(w) : ''}`), W(600)); };
      const cost = (p, q) => Math.round(price(q) / (p.half ? 2 : 1));
      const ask = (kind, p, q) => { const n = kind === 'buy' ? cost(p, q) : hcost(q), city = sqName(TP[q]);
        const doIt = () => { if (kind === 'buy') { own[q] = p.i; p.half = 0; say(L('bought', { x: pn(p.i), y: city })); } else { houses[q] = (houses[q] || 0) + 1; say(L('built', { x: pn(p.i), y: city })); } p.money -= n; [660, 880].forEach((f, j) => k.later(() => beep(f, .07, 'triangle', .04), j * 80)); };
        if (s[p.i] === 'c') { const keep = kind === 'buy' ? 120 + rnd(120) : 300; if (p.money - n >= keep) doIt(); render(); return k.later(endTurn, W(800)); }
        offer = { q: L(kind === 'buy' ? 'buyQ' : 'buildQ', { x: city, n }), yes: L(kind) + ' ' + n, go: yes => { offer = null; if (yes) doIt(); render(); endTurn(); } }; phase = 'offer'; render(); };
      const land = p => { const q = p.pos, sq = TP[q];
        if (isBuy(sq)) { const o = own[q];
          if (o == null) return p.money >= cost(p, q) ? ask('buy', p, q) : endTurn();
          if (o === p.i) return isCity(sq) && (houses[q] || 0) < 3 && p.money >= hcost(q) ? ask('build', p, q) : endTurn();
          if (p.shield) { p.shield = 0; say(L('shielded', { x: pn(p.i) })); beep(990, .12, 'triangle', .05); render(); return k.later(endTurn, W(900)); }
          const r = rent(q); transfer(p, P[o], r); say(L('paid', { x: pn(p.i), n: r, y: pn(o) })); beep(300, .1, 'triangle', .04); render(); return k.later(endTurn, W(700)); }
        if (sq[0] === 'park') { const n = pot; p.money += n; pot = 100; say(L('potWin', { x: pn(p.i), n })); [660, 880, 1175].forEach((f, j) => k.later(() => beep(f, .08, 'triangle', .05), j * 80)); render(); return k.later(endTurn, W(900)); }
        if (sq[0] === 'tax') { pay(p, 100); pot += 100; say(L('tax')); render(); return k.later(endTurn, W(700)); }
        if (sq[0] === 'lost') { say(L('lost')); dbl = 0; p.skip = 1; k.later(() => { p.pos = 10; render(); k.later(endTurn, W(500)); }, W(500)); return; }
        if (sq[0] === 'luck') { if (!deck.length) { deck = M.cards.map((_, j) => j); const r = net ? net.rand : Math.random; for (let a = deck.length - 1; a > 0; a--) { const b = Math.floor(r() * (a + 1)); [deck[a], deck[b]] = [deck[b], deck[a]]; } }
          draw = { c: M.cards[deck.pop()], open: false, pick: -1 }; phase = 'card'; say(s[p.i] === 'c' ? L('drawBot', { x: pn(p.i) }) : L('drawQ')); render(); beep(990, .1, 'triangle', .05);
          if (s[p.i] === 'c') k.later(() => reveal(rnd(5)), W(900)); return; }
        render(); k.later(endTurn, W(400)); };
      // Retourne la carte choisie ; l'enfant lit la carte puis appuie sur OK, l'ordinateur continue seul
      const reveal = j => { if (!draw || draw.open) return; draw.open = true; draw.pick = j; say(''); render(); [880, 1175].forEach((f, n) => k.later(() => beep(f, .08, 'triangle', .05), n * 90));
        if (s[turn] === 'c') k.later(useCard, W(1800)); };
      const useCard = () => { if (!draw || !draw.open) return; const p = P[turn], [em, txt, kind, n] = draw.c; draw = null; phase = 'anim'; say(em + ' ' + X(txt)); render();
        const rest = ms => { render(); return k.later(endTurn, W(ms || 700)); }, al = alive(), mineQ = Object.keys(own).filter(z => own[z] === p.i && isCity(TP[z])).map(Number).sort((a, b) => price(b) - price(a));
        if (kind === 'sum') { p.money += n * (dice[0] + dice[1]); return rest(); }
        if (kind === 'all') { al.forEach(i => { P[i].money += n; }); return rest(); }
        if (kind === 'shield' || kind === 'half') { p[kind] = 1; return rest(); }
        if (kind === 'again') { extra = true; return rest(); }
        if (kind === 'fest') { const z = mineQ.find(q => !fest[q]); if (z == null) p.money += 50; else fest[z] = true; return rest(); }
        if (kind === 'freeh') { const z = mineQ.find(q => (houses[q] || 0) < 3); if (z == null) p.money += 100; else houses[z] = (houses[z] || 0) + 1; return rest(); }
        if (kind === 'storm') { al.forEach(i => { const z = Object.keys(own).filter(q => own[q] === i && houses[q]).map(Number).sort((a, b) => price(a) - price(b))[0]; if (z != null) houses[z]--; }); return rest(); }
        if (kind === 'swap') { const o = al.filter(i => i !== p.i).sort((a, b) => worth(b) - worth(a))[0]; [p.pos, P[o].pos] = [P[o].pos, p.pos]; return rest(); }
        if (kind === 'robin') { const by = al.slice().sort((a, b) => P[b].money - P[a].money), hi = P[by[0]], lo = P[by[by.length - 1]]; if (hi !== lo) transfer(hi, lo, n); return rest(); }
        if (kind === 'free') { let d = 1; while (d < NSQ && !(isBuy(TP[(p.pos + d) % NSQ]) && own[(p.pos + d) % NSQ] == null)) d++; if (d === NSQ) { p.money += 100; return rest(); } return walk(p, d, () => land(p)); }
        if (kind === 'gain') { if (n > 0) p.money += n; else pay(p, -n); render(); return k.later(endTurn, W(600)); }
        if (kind === 'bday') { act.forEach(i => { if (i !== p.i && !P[i].out) transfer(P[i], p, n); }); render(); return k.later(endTurn, W(600)); }
        if (kind === 'give') { act.forEach(i => { if (i !== p.i && !P[i].out && !p.out) transfer(p, P[i], n); }); render(); return k.later(endTurn, W(600)); }
        if (kind === 'house') { pay(p, n * Object.keys(own).filter(z => own[z] === p.i).reduce((a, z) => a + (houses[z] || 0), 0)); render(); return k.later(endTurn, W(600)); }
        if (kind === 'skip') { p.skip = 1; dbl = 0; render(); return k.later(endTurn, W(600)); }
        if (kind === 'back') { p.pos = (p.pos + NSQ - n) % NSQ; render(); return k.later(() => land(p), W(400)); }
        if (kind === 'fwd') return walk(p, n, () => land(p));
        if (kind === 'st') { let d = 1; while (TP[(p.pos + d) % NSQ][0] !== 'st') d++; return walk(p, d, () => land(p)); }
        walk(p, (n - p.pos + NSQ) % NSQ, () => land(p)); };
      const doRoll = forced => { if (phase !== 'roll' || over) return; phase = 'anim'; note = ''; render(); const p = P[turn];
        rollAnim(k, board.querySelector('.ktpd'), 2, v => { dice = v; dbl = v[0] === v[1] ? dbl + 1 : 0; walk(p, v[0] + v[1], () => land(p)); }, forced); };
      const tell = m => { if (net) net.send(m); };
      k.on(board, 'click', e => { if (!hum(turn) || over) return; if (e.target.closest('[data-roll]')) { if (phase !== 'roll') return; click(); const v = roll(2); tell({ a: 'r', v }); doRoll(net ? v : undefined); return; } const cd = e.target.closest('[data-card]'); if (cd && phase === 'card' && draw && !draw.open) { click(); tell({ a: 'c', j: +cd.dataset.card }); reveal(+cd.dataset.card); return; } if (e.target.closest('[data-cok]') && draw && draw.open) { click(); tell({ a: 'k' }); useCard(); return; } const o = e.target.closest('[data-o]'); if (o && phase === 'offer' && offer) { click(); tell({ a: 'o', y: o.dataset.o === '1' }); offer.go(o.dataset.o === '1'); } });
      if (net) net.send(net.me === 1 ? { a: 'cfg', m: M.id, c: ch[0] } : { a: 'ch', c: ch[1] });
      if (net) net.on(m => { const seat = 2 - net.me;
        if (m.a === 'cfg') { M = MAPS.find(z => z.id === m.m) || MAPS[0]; TP = M.sq; if (CHARMS.includes(m.c)) ch[0] = m.c; phase = 'roll'; paint(); rmb(); rch(); return render(); }
        if (m.a === 'ch') { if (CHARMS.includes(m.c)) { ch[seat] = m.c; rch(); render(); } return; }
        if (over) return;
        if (m.a === 'r') { if (phase !== 'roll') return false; doRoll(m.v); }
        else if (m.a === 'c') { if (phase !== 'card' || !draw || draw.open) return false; reveal(m.j); }
        else if (m.a === 'k') { if (!draw || !draw.open) return false; useCard(); }
        else if (m.a === 'o') { if (phase !== 'offer' || !offer) return false; offer.go(m.y); } });
      render(); if (s[turn] === 'c') k.later(doRoll, W(900));
    } });
  // ================= Bầu cua cá cọp =================
  // Pour les enfants : on mise des bonbons, pas d'argent. La banque (nhà cái) est l'ordinateur et ne s'épuise jamais.
  const B2 = {
    betting: T('{x} mise : touche les cases', '{x} bets: tap the squares', '{x} đặt: chạm vào các ô'), done: T('C’est misé', 'Done', 'Xong'), clear: T('Reprendre', 'Take back', 'Lấy lại'),
    open: T('Ouvrir le bol', 'Lift the bowl', 'Mở bát'), nextR: T('Manche suivante', 'Next round', 'Ván tiếp'), shaking: T('On secoue le bol…', 'Shaking the bowl…', 'Lắc bát…'),
    noBet: T('Personne n’a misé', 'Nobody placed a bet', 'Không ai đặt'), candies: T('bonbons', 'sweets', 'kẹo'), roundN: T('Manche', 'Round', 'Ván'),
    callN: T('Le {n} !', 'Number {n}!', 'Số {n}!'), quine: T('Quine !', 'Bingo!', 'Kinh!'), falseQ: T('Pas encore : il manque des numéros sur cette ligne', 'Not yet: that row is missing numbers', 'Chưa kinh: hàng này còn thiếu số'),
    notCalled: T('Ce numéro n’a pas encore été tiré', 'That number has not been called yet', 'Số này chưa được gọi'), last: T('Derniers numéros', 'Last numbers', 'Các số vừa gọi'),
    noVoice: T('Pas de voix française sur cet appareil : suis les numéros à l’écran. (Windows : Paramètres › Heure et langue › Voix, ou le navigateur Edge.)', 'No English voice on this device: follow the numbers on screen. (Windows: Settings › Time & language › Speech, or the Edge browser.)', 'Máy này chưa có giọng đọc tiếng Việt: hãy theo dõi số trên màn hình. (Windows: Cài đặt › Thời gian và ngôn ngữ › Giọng nói, hoặc dùng trình duyệt Edge.)'),
    wait: T('Le tirage commence…', 'The draw is starting…', 'Bắt đầu gọi số…'), row: T('ligne', 'row', 'hàng'), empty: T('Le sac est vide', 'The bag is empty', 'Hết số trong túi')
  };
  const L2 = (key, p) => { let t = X(B2[key]); if (p) for (const n in p) t = t.split('{' + n + '}').join(p[n]); return t; };
  const BC = [['🦌', T('Cerf', 'Deer', 'Nai'), '#f6d6a0'], ['', T('Gourde', 'Gourd', 'Bầu'), '#d6f0a8'], ['🐓', T('Coq', 'Rooster', 'Gà'), '#ffd8b0'], ['🐟', T('Poisson', 'Fish', 'Cá'), '#b0dcff'], ['🦀', T('Crabe', 'Crab', 'Cua'), '#ffbcae'], ['🦐', T('Crevette', 'Shrimp', 'Tôm'), '#ffd0e6']];
  const GOURD = '<svg viewBox="0 0 40 40"><path d="M20 8V3" stroke="#6a4a2a" stroke-width="2.4" stroke-linecap="round"/><path d="M21 5q6-3 9 1" stroke="#3a8a2a" stroke-width="2" fill="none"/><circle cx="20" cy="14" r="6.5" fill="#7ab83a"/><circle cx="20" cy="27" r="10.5" fill="#8ac840"/><ellipse cx="16" cy="24" rx="3" ry="4.5" fill="#fff5"/></svg>';
  const bcIco = i => window.Pieces ? `<span class="bc3"><img class="p3d" src="decors3d/pieces/${['cerf', 'gourde', 'coq', 'poisson', 'crabe', 'crevette'][i]}.webp" alt=""></span>` : i === 1 ? GOURD : `<span>${BC[i][0]}</span>`;
  add({ id: 'baucua', grp: 'kid', c: ['#ffd06a', '#d0302a'], name: T('Bầu cua cá cọp', 'Bầu cua cá cọp', 'Bầu cua cá cọp'), sub: T('le jeu du Tết', 'the Tết dice game', 'trò chơi ngày Tết'), best: 'high', fmt: v => `${v} 🍬`,
    help: T('Le jeu des fêtes du Tết, joué ici avec des bonbons. Chaque joueur commence avec 30 bonbons et les pose sur les six images : cerf, gourde, coq, poisson, crabe et crevette. Puis on secoue le bol avec trois dés et on l’ouvre. Pour chaque image qui sort, la mise revient avec autant de bonbons en plus que de dés montrant cette image ; une mise sur une image absente est perdue. Après 10 manches, celui qui a le plus de bonbons gagne. Touche les couleurs en haut pour choisir qui joue.',
      'The Tết festival game, played here with sweets. Each player starts with 30 sweets and places them on the six pictures: deer, gourd, rooster, fish, crab and shrimp. Then the bowl with three dice is shaken and lifted. For each picture that shows, the bet comes back plus as many sweets as dice showing that picture; a bet on a missing picture is lost. After 10 rounds, whoever has the most sweets wins. Tap the colours at the top to choose who plays.',
      'Trò chơi ngày Tết, ở đây chơi bằng kẹo. Mỗi người có 30 viên kẹo, đặt lên sáu hình: nai, bầu, gà, cá, cua, tôm. Rồi lắc bát ba con xúc xắc và mở ra. Hình nào xuất hiện thì được trả lại kẹo đặt, cộng thêm số kẹo bằng số con xúc xắc ra hình đó; đặt vào hình không ra thì mất. Sau 10 ván, ai nhiều kẹo nhất sẽ thắng. Chạm vào các màu ở trên để chọn người chơi.'),
    icon: '<rect x="4" y="4" width="92" height="92" rx="12" fill="#d0302a"/><g font-size="20" text-anchor="middle"><rect x="10" y="12" width="25" height="34" rx="5" fill="#f6d6a0"/><text x="22.5" y="36">🦌</text><rect x="37.5" y="12" width="25" height="34" rx="5" fill="#d6f0a8"/><circle cx="50" cy="35" r="7" fill="#8ac840"/><circle cx="50" cy="25" r="4.5" fill="#7ab83a"/><rect x="65" y="12" width="25" height="34" rx="5" fill="#ffd8b0"/><text x="77.5" y="36">🐓</text><rect x="10" y="54" width="25" height="34" rx="5" fill="#b0dcff"/><text x="22.5" y="78">🐟</text><rect x="37.5" y="54" width="25" height="34" rx="5" fill="#ffbcae"/><text x="50" y="78">🦀</text><rect x="65" y="54" width="25" height="34" rx="5" fill="#ffd0e6"/><text x="77.5" y="78">🦐</text></g>',
    init(k) {
      const s = seatBar(k, 'baucua', ['h', 'c', '', '']), act = [0, 1, 2, 3].filter(i => s[i]), ROUNDS = 10;
      const cand = {}, bets = {}; act.forEach(i => { cand[i] = 30; bets[i] = [0, 0, 0, 0, 0, 0]; });
      let round = 1, phase = 'bet', order = [], bi = 0, res = [0, 0, 0], over = false, gains = {};
      const plate = k.add('div', 'kbcp'), grid = k.add('div', 'kbcg'), ctl = k.add('div', 'kbcc');
      const humanIn = () => act.some(i => s[i] === 'h' && (cand[i] > 0 || bets[i].some(Boolean)));
      const cur = () => order[bi];
      const render = () => {
        plate.innerHTML = phase === 'bet' || phase === 'shake' || phase === 'open' ? `<div class="kbcbowl${phase === 'shake' ? ' kbcsh' : ''}"></div>` : res.map(r => `<i style="background:${BC[r][2]}">${bcIco(r)}</i>`).join('');
        grid.innerHTML = BC.map((b, t) => `<button data-t="${t}" style="background:${b[2]}" class="${phase === 'show' && res.includes(t) ? 'kbcw' : ''}">${bcIco(t)}<b>${esc(X(b[1]))}</b><span>${act.filter(i => bets[i][t]).map(i => `<s style="background:${SEAT[i][0]}">${bets[i][t]}</s>`).join('')}</span></button>`).join('');
        const p = cur(), hb = phase === 'bet' && p != null && s[p] === 'h';
        let h = `<div class="kbcl">${act.map(i => `<span class="${i === p && phase === 'bet' ? 'on' : ''}" style="--k:${SEAT[i][0]}">${SEAT[i][1]}${s[i] === 'c' ? '🤖' : ''} 🍬${cand[i]}${phase === 'show' && gains[i] ? ` <em>${gains[i] > 0 ? '+' : ''}${gains[i]}</em>` : ''}</span>`).join('')}</div>`;
        if (hb) h += `<p>${esc(L2('betting', { x: pname(p, s) }))}</p><div class="arcrow"><button class="abtn" data-a="clear">↶ ${esc(L2('clear'))}</button><button class="abtn gold" data-a="done">✔ ${esc(L2('done'))}</button></div>`;
        else if (phase === 'shake') h += `<p>${esc(L2('shaking'))}</p>`;
        else if (phase === 'open' && humanIn()) h += `<div class="arcrow"><button class="abtn gold" data-a="open">🥣 ${esc(L2('open'))}</button></div>`;
        else if (phase === 'show' && !over && act.some(i => s[i] === 'h')) h += `<div class="arcrow"><button class="abtn gold" data-a="next">▶ ${esc(L2('nextR'))}</button></div>`;
        ctl.innerHTML = h; k.stat(`${L2('roundN')} <b>${Math.min(round, ROUNDS)}</b>/${ROUNDS}`); };
      const startBet = () => { order = act.filter(i => cand[i] > 0); if (!order.length) return finish(); act.forEach(i => { bets[i] = [0, 0, 0, 0, 0, 0]; }); gains = {}; bi = 0; phase = 'bet'; turnBet(); };
      const turnBet = () => { if (bi >= order.length) return shake(); const p = cur(); render();
        if (s[p] === 'c') { const n = 1 + rnd(3); for (let j = 0; j < n && cand[p] > 0; j++) { const t = rnd(6), a = Math.min(cand[p], 1 + rnd(3)); bets[p][t] += a; cand[p] -= a; }
          k.later(() => { beep(600, .04, 'triangle', .03); render(); k.later(() => { bi++; turnBet(); }, 600); }, 500); } };
      const shake = () => { if (!act.some(i => bets[i].some(Boolean))) { k.toast(L2('noBet')); } phase = 'shake'; render();
        for (let j = 0; j < 8; j++) k.later(() => beep(200 + rnd(200), .04, 'square', .025), j * 110);
        k.later(() => { res = [rnd(6), rnd(6), rnd(6)]; phase = 'open'; render(); if (!humanIn()) k.later(open, 700); }, 1200); };
      const open = () => { if (phase !== 'open') return; phase = 'show';
        act.forEach(i => { let g = 0; bets[i].forEach((b, t) => { if (!b) return; const n = res.filter(r => r === t).length; if (n) { cand[i] += b * (n + 1); g += b * n; } else g -= b; }); gains[i] = g; });
        const solo = act.filter(i => s[i] === 'h'); if (solo.length === 1) k.high(cand[solo[0]]);
        [523, 659, 784].forEach((f, j) => k.later(() => beep(f, .08, 'triangle', .04), j * 90));
        round++; if (round > ROUNDS || !act.some(i => cand[i] > 0)) { render(); return finish(); }
        render(); if (!act.some(i => s[i] === 'h')) k.later(startBet, 1500); };
      const finish = () => { over = true; render(); const w = act.slice().sort((a, b) => cand[b] - cand[a])[0];
        k.later(() => finishM(k, s, w, `${u('winsP', { x: pname(w, s) })} · 🍬 ${cand[w]}`), 900); };
      k.on(grid, 'click', e => { const b = e.target.closest('[data-t]'), p = cur(); if (!b || phase !== 'bet' || p == null || s[p] !== 'h' || cand[p] <= 0) return; bets[p][+b.dataset.t]++; cand[p]--; beep(700, .03, 'triangle', .03); render(); });
      k.on(ctl, 'click', e => { const a = e.target.closest('[data-a]'); if (!a) return; const p = cur(); click();
        if (a.dataset.a === 'clear' && phase === 'bet') { bets[p].forEach((v, t) => { cand[p] += v; bets[p][t] = 0; }); render(); }
        else if (a.dataset.a === 'done' && phase === 'bet') { bi++; turnBet(); }
        else if (a.dataset.a === 'open') open();
        else if (a.dataset.a === 'next' && phase === 'show' && !over) startBet(); });
      startBet();
    } });

  // ================= Lô tô =================
  // Carton : 9 lignes de 5 numéros ; la colonne c contient les numéros de la dizaine c (1–9, 10–19, … 80–90).
  const lotoCard = () => { const pools = [...Array(9)].map((_, c) => shuffle([...Array(c === 0 ? 9 : c === 8 ? 11 : 10).keys()].map(j => c === 0 ? j + 1 : c * 10 + j)));
    return [...Array(9)].map(() => { const row = Array(9).fill(0); shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8]).slice(0, 5).forEach(c => { row[c] = pools[c].pop(); }); return row; }); };
  const LOTOC = ['#ff9a9a', '#9ad0ff', '#a8e8a0', '#ffd27a'];
  add({ id: 'loto', grp: 'kid', c: ['#fff0c0', '#e8403a'], levels: true, name: T('Lô tô', 'Lô tô', 'Lô tô'), sub: T('le loto des fêtes', 'festival bingo', 'hội chợ ngày Tết'),
    help: T('Chacun reçoit un carton de 9 lignes de 5 numéros. Le crieur tire les numéros de 1 à 90 un par un et les annonce. Dès qu’un numéro tiré est sur ton carton, touche-le pour poser un pion. Le premier qui complète une ligne entière crie « Quine ! » (Kinh !) avec le bouton et gagne, mais attention : l’ordinateur aussi surveille ses cartons. Le niveau règle la vitesse du crieur. Touche les couleurs en haut pour choisir qui joue.',
      'Each player gets a card of 9 rows of 5 numbers. The caller draws the numbers from 1 to 90 one by one and announces them. As soon as a called number is on your card, tap it to put a marker on it. The first to complete a whole row shouts “Bingo!” (Kinh!) with the button and wins, but beware: the computer is watching its cards too. The level sets the caller’s speed. Tap the colours at the top to choose who plays.',
      'Mỗi người có một tờ lô tô 9 hàng, mỗi hàng 5 số. Người hô rút lần lượt các số từ 1 đến 90 và hô lên. Số vừa hô có trên tờ của bạn thì chạm vào để đánh dấu. Ai đủ một hàng trước thì bấm nút « Kinh! » và thắng, nhưng coi chừng: máy cũng dò tờ của nó đấy. Cấp độ chọn tốc độ hô. Chạm vào các màu ở trên để chọn người chơi.'),
    icon: '<rect x="4" y="4" width="92" height="92" rx="12" fill="#fff0c0"/><g stroke="#c8a060" stroke-width="1.2" fill="none"><path d="M10 14h80v52H10zM10 27h80M10 40h80M10 53h80M26 14v52M42 14v52M58 14v52M74 14v52"/></g><rect x="26" y="14" width="16" height="13" fill="#ff9a9a"/><rect x="58" y="27" width="16" height="13" fill="#ff9a9a"/><rect x="10" y="40" width="16" height="13" fill="#ff9a9a"/><rect x="74" y="53" width="16" height="13" fill="#ff9a9a"/><g font-size="9" font-weight="700" text-anchor="middle" fill="#3a2a1a"><text x="18" y="24">7</text><text x="50" y="24">35</text><text x="82" y="24">81</text><text x="34" y="37">16</text><text x="66" y="50">52</text></g><circle cx="50" cy="21" r="6" fill="#e8403a" opacity=".8"/><circle cx="72" cy="82" r="12" fill="#e8403a"/><text x="72" y="87" font-size="13" font-weight="700" text-anchor="middle" fill="#fff">35</text>',
    init(k) {
      const s = seatBar(k, 'loto', ['h', 'c', 'c', '']), act = [0, 1, 2, 3].filter(i => s[i]), SPEED = [5200, 3800, 2600][k.level()];
      const cards = {}, mark = {}; act.forEach(i => { cards[i] = lotoCard(); mark[i] = new Set(); });
      const bag = shuffle([...Array(90).keys()].map(i => i + 1)), called = new Set(), hist = [];
      let over = false, paused = false, voice = store.get('mt-loto-voice', true);
      const head = k.add('div', 'klth'), box = k.add('div', 'kltc');
      const rowDone = (i, r) => cards[i][r].every(v => !v || mark[i].has(v));
      const best = i => Math.max(...cards[i].map(row => row.filter(v => v && mark[i].has(v)).length));
      const hum = act.filter(i => s[i] === 'h'), bots = act.filter(i => s[i] === 'c');
      const sy = window.speechSynthesis, VL = { vi: 'vi-VN', en: 'en-GB', fr: 'fr-FR' };
      // Choisit une voix de la langue du jeu (les voix « Natural / Online » d'Edge sont les plus naturelles)
      const pickVoice = () => { if (!sy) return null; const l = A.kit.lang(), lc = v => (v.lang || '').replace('_', '-').toLowerCase(), mine = sy.getVoices().filter(v => lc(v).split('-')[0] === l);
        return mine.find(v => /natural|online/i.test(v.name) && lc(v) === VL[l].toLowerCase()) || mine.find(v => /natural|online/i.test(v.name)) || mine.find(v => lc(v) === VL[l].toLowerCase()) || mine[0] || null; };
      // Liste des voix vide : le navigateur ne l'a pas encore chargée, on se contente d'indiquer la langue
      const noVoice = () => !!sy && sy.getVoices().length > 0 && !pickVoice();
      const speak = n => { if (!voice || !sy || (window.GameKit && window.GameKit.muet)) return; try { const v = pickVoice(); if (!v && sy.getVoices().length) return; sy.cancel(); const ut = new SpeechSynthesisUtterance(String(n)); ut.lang = v ? v.lang : VL[A.kit.lang()] || 'vi-VN'; if (v) ut.voice = v; sy.speak(ut); } catch (e) { /* pas de voix */ } };
      const renderHead = () => { const n = hist[hist.length - 1];
        head.innerHTML = `<div class="klball">${n || '?'}</div><div class="kltinfo"><small>${esc(L2('last'))}</small><div>${hist.slice(-7, -1).reverse().map(v => `<i>${v}</i>`).join('') || '…'}</div>
          <div class="kltbots">${bots.map(i => `<span style="--k:${SEAT[i][0]}">${SEAT[i][1]}🤖 ${best(i)}/5</span>`).join('')}</div>${voice && noVoice() ? `<p class="kltnv">🔇 ${esc(L2('noVoice'))}</p>` : ''}</div>
          <div class="kltbtn"><button class="abtn" data-a="voice">${voice ? '🔊' : '🔇'}</button><button class="abtn" data-a="pause">${paused ? '▶' : '⏸'}</button></div>`;
        k.stat(`🎱 <b>${called.size}</b>/90`); };
      const renderCards = () => { box.innerHTML = hum.map(i => `<div class="kltk" style="--k:${SEAT[i][0]};--e:${LOTOC[i]}"><div class="klthd"><b>${SEAT[i][1]} ${esc(X(SEAT[i][2]))}</b><button class="abtn gold" data-k="${i}">📣 ${esc(L2('quine'))}</button></div><div class="kltg">${cards[i].map((row, r) => row.map(v => v ? `<button data-p="${i}" data-n="${v}" class="${mark[i].has(v) ? 'on' : ''}${rowDone(i, r) ? ' kltr' : ''}">${v}</button>` : '<i></i>').join('')).join('')}</div></div>`).join(''); };
      const win = i => { over = true; try { window.speechSynthesis && window.speechSynthesis.cancel(); } catch (e) { /* rien */ } renderHead(); renderCards();
        [523, 659, 784, 1046].forEach((f, j) => k.later(() => beep(f, .1, 'triangle', .05), j * 100)); k.later(() => finishM(k, s, i, `📣 ${L2('quine')} ${u('winsP', { x: pname(i, s) })}`), 700); };
      const call = () => { if (over || paused || k.busy()) return; if (!bag.length) { over = true; k.toast(L2('empty')); return k.later(() => k.end(null, L2('empty')), 600); }
        const n = bag.pop(); called.add(n); hist.push(n); speak(n); beep(880, .06, 'sine', .04); k.toast(L2('callN', { n }));
        bots.forEach(i => { if (cards[i].some(row => row.includes(n))) { mark[i].add(n); if (cards[i].some((_, r) => rowDone(i, r))) k.later(() => { if (!over) win(i); }, 1300 + rnd(900)); } });
        renderHead(); };
      k.on(head, 'click', e => { const a = e.target.closest('[data-a]'); if (!a) return; click();
        if (a.dataset.a === 'voice') { voice = !voice; store.set('mt-loto-voice', voice); } else paused = !paused; renderHead(); });
      k.on(box, 'click', e => { if (over) return; const kb = e.target.closest('[data-k]');
        if (kb) { const i = +kb.dataset.k; if (cards[i].some((_, r) => rowDone(i, r))) win(i); else { beep(150, .15, 'sawtooth', .04); k.toast(L2('falseQ')); } return; }
        const b = e.target.closest('[data-n]'); if (!b) return; const i = +b.dataset.p, n = +b.dataset.n;
        if (mark[i].has(n)) { mark[i].delete(n); click(); } else if (called.has(n)) { mark[i].add(n); beep(660, .04, 'triangle', .04); } else { beep(160, .06, 'square', .02); k.toast(L2('notCalled')); }
        renderCards(); });
      if (sy) k.on(sy, 'voiceschanged', () => { if (!over) renderHead(); });
      renderHead(); renderCards(); k.toast(L2('wait'));
      k.later(() => { call(); k.every(call, SPEED); }, 1500);
    } });
})();
