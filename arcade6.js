// Jeux hors ligne, sixième série : Tiến lên (jeu de cartes vietnamien), vingt-et-un, dominos, binaire,
// tuiles musicales, défense de la ville, saut des couleurs et tir à l'arc. Code, dessins et règles écrits de zéro.
(() => {
  'use strict';
  // Pièces 3D (pieces.js) ; sans elles, chaque jeu garde son ancien dessin
  const P3 = window.Pieces || { pose: () => false, dalle: () => false, sol: () => false, bois: () => false, poseEmo: () => false, bille: () => false, url: () => '', emo: e => e, charge() {} }, emo = P3.emo;
  const A = window.Arcade; if (!A || !A.kit) return;
  const { add, T, X, u, esc, store, click, beep, rnd, shuffle, fmtT } = A.kit;
  const S = {
    hint: T('Conseil', 'Hint', 'Gợi ý'), pass: T('Passer', 'Pass', 'Bỏ lượt'), play: T('Jouer', 'Play', 'Đánh'), passed: T('passe', 'passes', 'bỏ lượt'),
    lead: T('Table vide : pose la combinaison que tu veux', 'Empty table: play any combination', 'Bàn trống: đánh bộ bài nào cũng được'), empty: T('Table vide', 'Empty table', 'Bàn trống'),
    bad: T('Ce n’est pas une combinaison valable', 'That is not a valid combination', 'Bộ bài không hợp lệ'), low: T('Ça ne bat pas les cartes sur la table', 'That does not beat the cards on the table', 'Không chặn được bài trên bàn'),
    noBeat: T('Rien ne bat cette combinaison : passe', 'Nothing beats this: pass', 'Không có gì chặn được: bỏ lượt'), chop: T('{x} coupe !', '{x} chops!', '{x} chặt!'),
    place: T('Tu finis {n}ᵉ sur 4', 'You finish #{n} of 4', 'Bạn về thứ {n} trên 4'), friend: T('Ton ami', 'Your friend', 'Bạn kia'),
    placeOf: T('{x} finit 1ᵉʳ', '{x} finishes first', '{x} về nhất'), waitF: T('{x} réfléchit…', '{x} is thinking…', '{x} đang nghĩ…'),
    dealer: T('Croupier', 'Dealer', 'Nhà cái'), hit: T('Carte', 'Hit', 'Rút'), stand: T('Rester', 'Stand', 'Dừng'), dbl: T('Doubler', 'Double', 'Gấp đôi'), deal: T('Distribuer', 'Deal', 'Chia bài'), bet: T('Mise', 'Bet', 'Cược'),
    bust: T('Plus de 21 : perdu', 'Over 21: bust', 'Quá 21: thua'), bj: T('Vingt-et-un d’entrée !', 'Twenty-one off the deal!', 'Hai mốt ngay từ đầu!'), dbj: T('Le croupier fait vingt-et-un d’entrée', 'The dealer has twenty-one off the deal', 'Nhà cái có hai mốt ngay'),
    dbust: T('Le croupier dépasse 21 : gagné', 'The dealer busts: you win', 'Nhà cái quá 21: bạn thắng'), more: T('Gagné', 'You win', 'Bạn thắng'), push: T('Égalité', 'Push', 'Hòa'), less: T('Le croupier gagne', 'The dealer wins', 'Nhà cái thắng'),
    broke: T('Plus de jetons : on repart avec 100', 'Out of chips: back to 100', 'Hết chip: bắt đầu lại với 100'),
    pile: T('pioche', 'stock', 'nọc'), draw: T('Piocher', 'Draw', 'Bốc'), left: T('◀ Gauche', '◀ Left', '◀ Trái'), right: T('Droite ▶', 'Right ▶', 'Phải ▶'),
    noFit: T('Ce domino ne va à aucun bout', 'That tile fits neither end', 'Quân này không ghép được đầu nào'), botDraws: T('L’ordinateur pioche', 'The computer draws', 'Máy bốc quân'),
    botPass: T('L’ordinateur passe', 'The computer passes', 'Máy bỏ lượt'), blocked: T('Partie bloquée : {a} points contre {b}', 'Blocked game: {a} points against {b}', 'Bí cờ: {a} điểm so với {b}'),
    dmWin: T('Tu as posé tous tes dominos', 'You played all your tiles', 'Bạn đã đánh hết quân'), dmLose: T('L’ordinateur a posé tous ses dominos', 'The computer played all its tiles', 'Máy đã đánh hết quân'),
    tooSlow: T('Raté !', 'Missed!', 'Trượt rồi!'), wave: T('Vague', 'Wave', 'Đợt'), ammo: T('Tirs', 'Shots', 'Đạn'), ruined: T('Toutes les maisons sont détruites', 'Every house is destroyed', 'Tất cả nhà đã bị phá'),
    tapJump: T('Touche pour sauter', 'Tap to jump', 'Chạm để nhảy'), wrongCol: T('Mauvaise couleur !', 'Wrong colour!', 'Sai màu rồi!'), fell: T('Tombé !', 'Fell down!', 'Rơi mất rồi!'),
    wind: T('Vent', 'Wind', 'Gió'), aimHelp: T('Pose le doigt, vise, puis lâche', 'Touch, aim, then let go', 'Đặt ngón tay, ngắm, rồi thả'), miss: T('À côté', 'Missed', 'Trượt'), arrows: T('Flèches', 'Arrows', 'Mũi tên')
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
  const TAU = Math.PI * 2, SU = ['♠', '♣', '♦', '♥'];

  // ================= Tiến lên =================
  // Cartes 0..51 : rang = c >> 2 (3, 4, … A, 2), couleur = c & 3 (pique < trèfle < carreau < cœur). Plus le numéro est grand, plus la carte est forte.
  const TR = ['3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A', '2'], rk = c => c >> 2;
  const cardH = c => `<span class="xcd${(c & 3) > 1 ? ' red' : ''}">${TR[rk(c)]}<i>${SU[c & 3]}</i></span>`;
  const kind = cs => { const n = cs.length; if (!n) return null; const r = cs.map(rk), top = cs[n - 1];
    if (n === 1) return { t: 'one', n, top };
    if (n <= 4 && r.every(v => v === r[0])) return { t: ['', '', 'pair', 'tri', 'quad'][n], n, top };
    if (n >= 3 && r[n - 1] < 12 && r.every((v, i) => !i || v === r[i - 1] + 1)) return { t: 'seq', n, top };
    if (n >= 6 && n % 2 === 0 && r[n - 1] < 12) { for (let i = 0; i < n; i += 2) if (r[i] !== r[i + 1] || (i && r[i] !== r[i - 2] + 1)) return null; return { t: 'pseq', n, top }; }
    return null; };
  // a bat-il b ? Même forme plus haute ; sinon les « coupes » : tứ quý et đôi thông contre les 2.
  const beats = (a, b) => { if (!b) return true; if (a.t === b.t && a.n === b.n) return a.top > b.top;
    const two = rk(b.top) === 12;
    if (b.t === 'one' && two) return a.t === 'quad' || a.t === 'pseq';
    if (b.t === 'pair' && two) return a.t === 'quad' || (a.t === 'pseq' && a.n >= 8);
    if (b.t === 'pseq' && b.n === 6) return a.t === 'quad' || (a.t === 'pseq' && a.n >= 8);
    if (b.t === 'quad') return a.t === 'pseq' && a.n >= 8;
    return false; };
  const combos = h => { const by = Array.from({ length: 13 }, () => []); h.forEach(c => by[rk(c)].push(c)); const out = h.map(c => [c]);
    by.forEach(g => { for (let n = 2; n <= g.length; n++) { out.push(g.slice(0, n)); if (g.length > n) out.push([...g.slice(0, n - 1), g[g.length - 1]]); } });
    for (let s = 0; s < 12; s++) for (let e = s; e < 12 && by[e].length; e++) if (e - s >= 2) { const base = []; for (let r = s; r < e; r++) base.push(by[r][0]); by[e].forEach(t => out.push([...base, t])); }
    for (let s = 0; s < 12; s++) for (let e = s; e < 12 && by[e].length >= 2; e++) if (e - s >= 2) { const base = []; for (let r = s; r < e; r++) base.push(by[r][0], by[r][1]); const g = by[e]; out.push([...base, g[0], g[1]]); if (g.length > 2) out.push([...base, g[0], g[g.length - 1]]); }
    return out.map(cs => ({ cs, k: kind(cs) })).filter(o => o.k); };
  const pick = (h, table, careful, rr = Math.random) => { const all = combos(h);
    if (!table) { const cand = all.filter(o => o.cs.includes(h[0])).sort((a, b) => b.cs.length - a.cs.length || a.k.top - b.k.top);
      return (cand.find(o => o.k.t !== 'quad' || o.cs.length === h.length) || cand[0]).cs; }
    const cost = o => (o.k.t === 'quad' || o.k.t === 'pseq' ? 100 : 0) + o.cs.filter(c => rk(c) === 12).length * 30 + o.k.top / 4;
    const ok = all.filter(o => beats(o.k, table)).sort((a, b) => cost(a) - cost(b)); if (!ok.length) return null;
    if (careful && cost(ok[0]) >= 30 && h.length > 6 && rk(table.top) < 9 && rr() < .6) return null;
    return ok[0].cs; };
  add({ id: 'tienlen', grp: 'kid', net: true, nets: [T('🃏 Joueur 1', '🃏 Player 1', '🃏 Người 1'), T('🃏 Joueur 2', '🃏 Player 2', '🃏 Người 2')], c: ['#e84a5a', '#7a1a3a'], name: T('Tiến lên', 'Tiến lên', 'Tiến lên'),
    help: T('Le jeu de cartes préféré du Vietnam, contre trois joueurs de l’ordinateur, ou en ligne avec un ami sur un autre appareil (🌐 En ligne : l’un crée une salle, l’autre entre le code ; les deux autres places sont tenues par l’ordinateur). Le but : te débarrasser de toutes tes cartes le premier. Du plus faible au plus fort : 3, 4… K, A, 2 ; à rang égal, pique < trèfle < carreau < cœur. Celui qui a le 3♠ commence. Sur la table, on pose une carte seule, une paire, un brelan, un carré, une suite d’au moins 3 cartes (sans 2) ou une suite de paires (đôi thông). Les suivants doivent poser la même forme, plus forte, ou passer (et ils sont hors du tour). Quand tout le monde passe, le dernier à avoir joué repart avec ce qu’il veut. Pour « couper » un 2 : un carré ou 3 paires qui se suivent ; une paire de 2 : un carré ou 4 paires qui se suivent. Touche tes cartes pour les choisir, puis « Jouer ».',
      'Vietnam’s favourite card game, against three computer players, or online with a friend on another device (🌐 Online: one creates a room, the other enters the code; the two other seats are played by the computer). Goal: be the first to get rid of all your cards. From weakest to strongest: 3, 4… K, A, 2; at equal rank, spades < clubs < diamonds < hearts. Whoever holds the 3♠ starts. You can play a single card, a pair, three of a kind, four of a kind, a run of at least 3 cards (no 2s) or a run of pairs (đôi thông). The next players must play the same shape, higher, or pass (and sit out the round). When everyone passes, the last player to play starts again with anything. To “chop” a 2: four of a kind or 3 pairs in a row; a pair of 2s: four of a kind or 4 pairs in a row. Tap your cards to pick them, then “Play”.',
      'Trò bài quen thuộc của người Việt, chơi với ba người máy, hoặc chơi trực tuyến với bạn trên máy khác (🌐 Trực tuyến: một người tạo phòng, người kia nhập mã; hai chỗ còn lại do máy chơi). Mục tiêu: đánh hết bài trước tiên. Từ nhỏ đến lớn: 3, 4… K, A, 2; cùng số thì bích < chuồn < rô < cơ. Ai có 3♠ đánh trước. Được đánh: rác (một lá), đôi, sám (ba lá), tứ quý, sảnh (từ 3 lá liên tiếp, không có 2) hoặc đôi thông. Người sau phải đánh cùng kiểu và lớn hơn, hoặc bỏ lượt (và đứng ngoài vòng đó). Khi mọi người đều bỏ, người đánh cuối cùng được đi tiếp bài gì cũng được. Chặt heo: tứ quý hoặc 3 đôi thông chặt một con 2; tứ quý hoặc 4 đôi thông chặt đôi 2. Chạm vào lá bài để chọn rồi bấm « Đánh ».'),
    icon: '<rect x="6" y="6" width="88" height="88" rx="14" fill="#1a6a3a"/><g transform="rotate(-14 50 60)"><rect x="18" y="26" width="30" height="44" rx="5" fill="#fff"/><text x="33" y="52" font-size="16" font-weight="800" text-anchor="middle" fill="#d42a3a">2♥</text></g><rect x="36" y="22" width="30" height="44" rx="5" fill="#fff"/><text x="51" y="48" font-size="16" font-weight="800" text-anchor="middle" fill="#1a1a24">A♠</text><g transform="rotate(14 50 60)"><rect x="54" y="26" width="30" height="44" rx="5" fill="#fff"/><text x="69" y="52" font-size="16" font-weight="800" text-anchor="middle" fill="#d42a3a">3♦</text></g>',
    init(k) {
      // Hors ligne : tu es la place 0 contre 3 ordinateurs. En ligne : l'hôte est la place 0, l'invité la place 2 (en face), l'ordinateur tient 1 et 3.
      // Les deux appareils mélangent avec le même tirage (net.rand) et font jouer les ordinateurs à l'identique ; chacun envoie seulement ses propres coups.
      const net = k.net(), rr = net ? net.rand : Math.random, ME = net && net.me === 2 ? 2 : 0, FR = net ? 2 - ME : -1;
      const hum = p => p === ME || p === FR, deck = [...Array(52).keys()];
      for (let i = deck.length - 1; i > 0; i--) { const j = Math.floor(rr() * (i + 1)); [deck[i], deck[j]] = [deck[j], deck[i]]; }
      const NM = [0, 1, 2, 3].map(p => p === ME ? u('you') : p === FR ? X(S.friend) : ['Lan', 'Minh', 'Tú', 'Hoa'][p]);
      const hands = [0, 1, 2, 3].map(p => deck.slice(p * 13, p * 13 + 13).sort((a, b) => a - b));
      let turn = hands.findIndex(h => h.includes(0)), table = null, tableCs = [], tableBy = -1, sel = new Set(), over = false, note = '';
      const passed = new Set(), done = [], rec = store.get('mt-tl-rec', { w: 0, l: 0 }), box = k.add('div', 'xtl');
      const others = [1, 2, 3].map(d => (ME + d) % 4);
      const render = () => { const mine = turn === ME && !over;
        const bots = others.map(p => `<div class="xtlb${turn === p && !over ? ' on' : ''}${passed.has(p) ? ' pass' : ''}"><b>${p === FR ? '👤' : '🤖'} ${esc(NM[p])}</b><span>${done.includes(p) ? '🏅 ' + (done.indexOf(p) + 1) : '🂠 ' + hands[p].length}</span><small>${passed.has(p) ? esc(X(S.passed)) : '&nbsp;'}</small></div>`).join('');
        const tb = tableCs.length ? `<div class="xtlc">${tableCs.map(cardH).join('')}</div><small>${esc(NM[tableBy])}</small>` : `<small>${esc(X(mine ? S.lead : S.empty))}</small>`;
        box.innerHTML = `<div class="xtlbots">${bots}</div><div class="xtlt">${tb}</div><p class="xtln">${esc(note) || '&nbsp;'}</p><div class="xtlh">${hands[ME].map(c => `<button data-c="${c}" class="${sel.has(c) ? 'on' : ''}">${cardH(c)}</button>`).join('')}</div>
          <div class="xtlr"><button class="abtn" data-a="hint"${mine ? '' : ' disabled'}>💡 ${esc(X(S.hint))}</button><button class="abtn" data-a="pass"${mine && table ? '' : ' disabled'}>${esc(X(S.pass))}</button><button class="abtn gold" data-a="play"${mine && sel.size ? '' : ' disabled'}>${esc(X(S.play))}</button></div>`;
        k.stat(over ? '' : mine ? u('yourTurn') : turn === FR ? L('waitF', { x: NM[FR] }) : `🤖 ${NM[turn]}…`); if (!net) k.side(`${u('wins')} <b>${rec.w}</b> · ${u('losses')} <b>${rec.l}</b>`); };
      const finish = () => { over = true; const place = done.includes(ME) ? done.indexOf(ME) + 1 : 4, win = place === 1;
        if (!net) { if (win) rec.w++; else rec.l++; store.set('mt-tl-rec', rec); } render();
        k.later(() => k.end(win, net && !win && done.length ? L('placeOf', { x: NM[done[0]] }) : L('place', { n: place })), 700); };
      const newRound = p => { table = null; tableCs = []; tableBy = -1; passed.clear(); turn = p; go(); };
      const advance = () => { let p = turn;
        for (let i = 0; i < 4; i++) { p = (p + 1) % 4; if (p === tableBy && !done.includes(p)) return newRound(p); if (done.includes(p) || passed.has(p)) continue; turn = p; return go(); }
        let q = tableBy; do q = (q + 1) % 4; while (done.includes(q)); newRound(q); };
      // La partie s'arrête quand une personne a fini (hors ligne : toi ; en ligne : l'un des deux amis) ou qu'il ne reste qu'un joueur
      const play = (p, cs) => { const kd = kind(cs), chop = table && kd.t !== table.t; hands[p] = hands[p].filter(c => !cs.includes(c)); table = kd; tableCs = cs; tableBy = p;
        note = chop ? L('chop', { x: NM[p] }) : ''; if (chop) beep(220, .25, 'sawtooth', .06); else beep(520 + kd.n * 30, .06, 'triangle', .04);
        if (!hands[p].length) { done.push(p); if (hum(p) || done.length === 3) return finish(); } advance(); };
      const doPass = p => { passed.add(p); if (p === ME) { note = ''; sel.clear(); } click(); advance(); };
      const bot = () => { if (over || hum(turn)) return; if (k.busy()) return k.later(bot, 400); const cs = pick(hands[turn], table, true, rr);
        if (cs) play(turn, cs); else doPass(turn); };
      function go() { render(); if (!over && !hum(turn)) k.later(bot, 850); }
      if (net) net.on(m => { if (over) return; if (turn !== FR) return false;
        if (m.a === 'p') { const cs = m.cs.filter(c => hands[FR].includes(c)); const kd = kind(cs); if (!kd || !beats(kd, table)) return; play(FR, cs); }
        else if (m.a === 's') doPass(FR); });
      k.on(box, 'click', e => { const b = e.target.closest('button'); if (!b || b.disabled || over) return;
        if (b.dataset.c) { const c = +b.dataset.c; if (sel.has(c)) sel.delete(c); else sel.add(c); click(); render(); return; }
        if (turn !== ME) return; const a = b.dataset.a;
        if (a === 'pass') { if (net) net.send({ a: 's' }); doPass(ME); }
        else if (a === 'hint') { const cs = pick(hands[ME], table, false); sel = new Set(cs || []); note = cs ? '' : X(S.noBeat); render(); }
        else if (a === 'play') { const cs = [...sel].sort((x, y) => x - y), kd = kind(cs);
          if (!kd || !beats(kd, table)) { note = X(kd ? S.low : S.bad); beep(160, .1, 'square', .03); return render(); }
          sel.clear(); if (net) net.send({ a: 'p', cs }); play(ME, cs); } });
      go();
    } });

  // ================= Bài đổi màu (jeu de défausse par couleurs) =================
  // Règles de défausse classiques (même couleur ou même symbole), nom, cartes et dessins originaux.
  // 108 cartes : 4 couleurs × (un 0, deux de 1 à 9, deux ⊘ passe, deux ⇄ sens, deux +2) et 8 cartes arc-en-ciel (4 🌈 et 4 🌈+4).
  const UC = ['#e8403a', '#f6c22a', '#3ab060', '#3a7ae8'], UCN = [T('rouge', 'red', 'đỏ'), T('jaune', 'yellow', 'vàng'), T('vert', 'green', 'xanh lá'), T('bleu', 'blue', 'xanh dương')];
  const UDECK = (() => { const d = []; for (let c = 0; c < 4; c++) { d.push({ c, v: 0 }); for (let v = 1; v <= 12; v++) d.push({ c, v }, { c, v }); } for (let i = 0; i < 4; i++) d.push({ c: 4, v: 13 }, { c: 4, v: 14 }); return d; })();
  const US = {
    draw: T('Piocher', 'Draw', 'Bốc bài'), keep: T('Garder', 'Keep', 'Giữ lại'), pick: T('Choisis la couleur', 'Pick the colour', 'Chọn màu'),
    one: T('Une carte !', 'One card!', 'Một lá!'), drew: T('{x} pioche {n}', '{x} draws {n}', '{x} bốc {n} lá'), skip: T('{x} passe son tour', '{x} misses a turn', '{x} mất lượt'),
    rev: T('Changement de sens', 'Direction reversed', 'Đổi chiều'), col: T('Couleur : {x}', 'Colour: {x}', 'Màu: {x}'), cant: T('Cette carte ne va pas', 'That card does not fit', 'Lá này không đánh được'),
    win: T('{x} a posé toutes ses cartes', '{x} played all their cards', '{x} đã đánh hết bài'), you: T('Tu as posé toutes tes cartes !', 'You played all your cards!', 'Bạn đã đánh hết bài!'),
    friend: T('Ton ami', 'Your friend', 'Bạn kia'), waitF: T('{x} réfléchit…', '{x} is thinking…', '{x} đang nghĩ…'), left: T('Pioche', 'Stock', 'Nọc')
  };
  const UL = (key, p) => { let t = X(US[key]); if (p) for (const n in p) t = t.split('{' + n + '}').join(p[n]); return t; };
  const uSym = v => v <= 9 ? String(v) : ['⊘', '⇄', '+2', '🌈', '+4'][v - 10];
  const uCard = (id, cls = '') => { const o = UDECK[id], w = o.c === 4; return `<span class="ucd${w ? ' w' : ''} ${cls}" style="--u:${w ? '#2a2030' : UC[o.c]}"><i>${uSym(o.v)}</i><b>${o.v === 13 ? '🌈' : uSym(o.v)}</b><i>${uSym(o.v)}</i></span>`; };
  add({ id: 'uno', grp: 'kid', net: true, nets: [T('🎴 Joueur 1', '🎴 Player 1', '🎴 Người 1'), T('🎴 Joueur 2', '🎴 Player 2', '🎴 Người 2')], c: ['#e8403a', '#3a7ae8'],
    name: T('Couleurs folles', 'Colour Clash', 'Bài đổi màu'), sub: T('pose toutes tes cartes', 'empty your hand', 'đánh hết bài trước'),
    help: T('Chacun reçoit 7 cartes ; le premier à toutes les poser gagne. À ton tour, pose une carte de la même couleur ou du même chiffre/symbole que la carte du dessus. ⊘ : le suivant passe son tour ; ⇄ : le sens change ; +2 : le suivant pioche 2 cartes et passe. 🌈 se pose sur tout et te laisse choisir la couleur ; 🌈+4 aussi, et le suivant pioche 4 et passe. Si tu ne peux rien poser, pioche une carte : si elle va, tu peux la jouer, sinon garde-la. Contre trois joueurs de l’ordinateur, ou 🌐 en ligne avec un ami sur un autre appareil (l’ordinateur tient les deux autres places).',
      'Everyone gets 7 cards; the first to play them all wins. On your turn, play a card with the same colour or the same number/symbol as the top card. ⊘: the next player misses a turn; ⇄: the direction reverses; +2: the next player draws 2 and misses a turn. 🌈 goes on anything and lets you pick the colour; 🌈+4 too, and the next player draws 4 and misses a turn. If you cannot play, draw a card: if it fits you may play it, otherwise keep it. Against three computer players, or 🌐 online with a friend on another device (the computer plays the two other seats).',
      'Mỗi người 7 lá; ai đánh hết bài trước thì thắng. Đến lượt, đánh một lá cùng màu hoặc cùng số/ký hiệu với lá trên cùng. ⊘: người sau mất lượt; ⇄: đổi chiều; +2: người sau bốc 2 lá và mất lượt. 🌈 đánh lên lá nào cũng được và cho bạn chọn màu; 🌈+4 cũng vậy, và người sau bốc 4 lá rồi mất lượt. Không có lá đánh được thì bốc một lá: hợp thì đánh luôn, không thì giữ lại. Chơi với ba người máy, hoặc 🌐 trực tuyến với bạn ở máy khác (máy chơi hai chỗ còn lại).'),
    icon: '<rect x="6" y="6" width="88" height="88" rx="14" fill="#2a2040"/><g transform="rotate(-16 50 56)"><rect x="16" y="22" width="32" height="48" rx="6" fill="#e8403a" stroke="#fff" stroke-width="3"/><text x="32" y="53" font-size="20" font-weight="900" text-anchor="middle" fill="#fff">7</text></g><g transform="rotate(4 50 56)"><rect x="36" y="20" width="32" height="48" rx="6" fill="#3a7ae8" stroke="#fff" stroke-width="3"/><text x="52" y="51" font-size="16" font-weight="900" text-anchor="middle" fill="#fff">+2</text></g><g transform="rotate(20 50 56)"><rect x="54" y="26" width="32" height="48" rx="6" fill="#1a1426" stroke="#fff" stroke-width="3"/><circle cx="64" cy="44" r="6" fill="#e8403a"/><circle cx="76" cy="44" r="6" fill="#f6c22a"/><circle cx="64" cy="56" r="6" fill="#3ab060"/><circle cx="76" cy="56" r="6" fill="#3a7ae8"/></g>',
    init(k) {
      const net = k.net(), rr = net ? net.rand : Math.random, ME = net && net.me === 2 ? 2 : 0, FR = net ? 2 - ME : -1, hum = p => p === ME || p === FR;
      const shuf = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rr() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
      const NM = [0, 1, 2, 3].map(p => p === ME ? u('you') : p === FR ? UL('friend') : ['Lan', 'Minh', 'Tú', 'Hoa'][p]);
      let pile = shuf([...UDECK.keys()]); const hands = [0, 1, 2, 3].map(() => pile.splice(0, 7)), disc = [];
      // La première carte retournée est un chiffre
      let f = pile.findIndex(id => UDECK[id].v <= 9); disc.push(pile.splice(f, 1)[0]);
      let turn = 0, dir = 1, color = UDECK[disc[0]].c, drew = -1, choosing = -1, over = false, note = '';
      const rec = store.get('mt-uno-rec', { w: 0, l: 0 }), box = k.add('div', 'xun');
      const top = () => UDECK[disc[disc.length - 1]], fits = id => { const o = UDECK[id], t = top(); return o.c === 4 || o.c === color || o.v === t.v; };
      const nextOf = (p, n = 1) => (p + dir * n + 400) % 4;
      const take = (p, n) => { const got = []; for (let i = 0; i < n; i++) { if (!pile.length) { const keepTop = disc.pop(); pile = shuf(disc.splice(0)); disc.push(keepTop); } if (!pile.length) break; const c = pile.pop(); hands[p].push(c); got.push(c); } return got; };
      const sortH = h => h.sort((a, b) => UDECK[a].c - UDECK[b].c || UDECK[a].v - UDECK[b].v);
      const others = [1, 2, 3].map(d => (ME + d) % 4);
      const render = () => { const mine = turn === ME && !over && choosing < 0; sortH(hands[ME]);
        const opp = others.map(p => `<div class="xtlb${turn === p && !over ? ' on' : ''}"><b>${p === FR ? '👤' : '🤖'} ${esc(NM[p])}</b><span>🂠 ${hands[p].length}${hands[p].length === 1 ? ' · ' + esc(UL('one')) : ''}</span></div>`).join('');
        const dirA = dir === 1 ? '↻' : '↺';
        box.innerHTML = `<div class="xtlbots">${opp}</div>
          <div class="xunt"><button class="ucd back${mine && drew < 0 ? ' can' : ''}" data-a="draw" title="${esc(UL('draw'))}"><b>🎴</b><small>${pile.length}</small></button>${uCard(disc[disc.length - 1], 'top')}<span class="xuncol" style="--u:${UC[color]}">${dirA}<small>${esc(X(UCN[color]))}</small></span></div>
          <p class="xtln">${esc(note) || '&nbsp;'}</p>
          ${choosing === ME ? `<div class="xunpick"><span>${esc(UL('pick'))}</span>${UC.map((c, i) => `<button data-col="${i}" style="--u:${c}" aria-label="${esc(X(UCN[i]))}"></button>`).join('')}</div>` : ''}
          <div class="xunh">${hands[ME].map(id => `<button data-id="${id}" class="${mine && fits(id) && (drew < 0 || drew === id) ? 'ok' : ''}">${uCard(id)}</button>`).join('')}</div>
          <div class="xtlr">${mine && drew >= 0 ? `<button class="abtn" data-a="keep">${esc(UL('keep'))}</button>` : mine ? `<button class="abtn gold" data-a="draw">🎴 ${esc(UL('draw'))}</button>` : ''}</div>`;
        k.stat(over ? '' : turn === ME ? u('yourTurn') : turn === FR ? UL('waitF', { x: NM[FR] }) : `🤖 ${NM[turn]}…`); if (!net) k.side(`${u('wins')} <b>${rec.w}</b> · ${u('losses')} <b>${rec.l}</b>`); };
      const finish = p => { over = true; const win = p === ME; if (!net) { if (win) rec.w++; else rec.l++; store.set('mt-uno-rec', rec); } render();
        [660, 880, 1100].forEach((fq, j) => k.later(() => beep(fq, .1, 'triangle', .05), j * 110)); k.later(() => k.end(win, win ? UL('you') : UL('win', { x: NM[p] })), 700); };
      const pass = () => { drew = -1; turn = nextOf(turn); go(); };
      // Pose la carte id ; col = couleur choisie pour une carte arc-en-ciel
      const play = (p, id, col) => { hands[p] = hands[p].filter(c => c !== id); disc.push(id); const o = UDECK[id]; drew = -1; note = '';
        color = o.c === 4 ? col : o.c; beep(o.c === 4 ? 880 : 520 + o.v * 15, .06, 'triangle', .04);
        if (o.c === 4) note = UL('col', { x: X(UCN[color]) });
        if (!hands[p].length) return finish(p);
        if (hands[p].length === 1) k.toast(NM[p] + ' : ' + UL('one'));
        let n = 1;
        if (o.v === 10) { note = UL('skip', { x: NM[nextOf(p)] }); n = 2; }
        else if (o.v === 11) { dir = -dir; note = UL('rev'); }
        else if (o.v === 12 || o.v === 14) { const q = nextOf(p), c = o.v === 12 ? 2 : 4; take(q, c); note = (o.c === 4 ? note + ' · ' : '') + UL('drew', { x: NM[q], n: c }); n = 2; beep(220, .15, 'sawtooth', .04); }
        turn = nextOf(p, n); go(); };
      const want = (p, id) => { if (UDECK[id].c === 4) { if (p === ME) { choosing = ME; render(); return 'wait'; } return null; } return 'ok'; };
      const bestCol = p => { const n = [0, 0, 0, 0]; hands[p].forEach(c => { if (UDECK[c].c < 4) n[UDECK[c].c]++; }); return n.indexOf(Math.max(...n)); };
      const bot = () => { if (over || hum(turn)) return; if (k.busy()) return k.later(bot, 400); const p = turn, h = hands[p];
        const nx = hands[nextOf(p)].length, ok = h.filter(fits);
        const score = id => { const o = UDECK[id]; return (o.c === 4 ? -20 : 0) + (o.v >= 10 && o.v <= 12 ? (nx <= 2 ? 30 : 5) : 0) + (o.c === color ? 3 : 0) + o.v * .2 + rr(); };
        if (ok.length) { const id = ok.sort((a, b) => score(b) - score(a))[0]; return play(p, id, UDECK[id].c === 4 ? bestCol(p) : 0); }
        const got = take(p, 1)[0]; note = UL('drew', { x: NM[p], n: 1 }); render();
        k.later(() => { if (over) return; if (got != null && fits(got)) play(p, got, UDECK[got].c === 4 ? bestCol(p) : 0); else pass(); }, 600); };
      function go() { render(); if (!over && !hum(turn)) k.later(bot, 800); }
      const meDraw = () => { const got = take(ME, 1)[0]; click(); note = ''; if (got != null && fits(got)) { drew = got; render(); } else pass(); };
      if (net) net.on(m => { if (over) return; if (turn !== FR) return false;
        if (m.a === 'p') { if (!hands[FR].includes(m.id) || !fits(m.id) || (drew >= 0 && m.id !== drew)) return; play(FR, m.id, m.col | 0); }
        else if (m.a === 'd') { if (drew >= 0) return; const got = take(FR, 1)[0]; note = UL('drew', { x: NM[FR], n: 1 }); if (got != null && fits(got)) { drew = got; render(); } else pass(); }
        else if (m.a === 'k') { if (drew < 0) return; pass(); } });
      k.on(box, 'click', e => { const b = e.target.closest('button'); if (!b || over || turn !== ME) return;
        if (b.dataset.col != null && choosing === ME) { const col = +b.dataset.col, id = disc.pending; choosing = -1; delete disc.pending; click(); if (net) net.send({ a: 'p', id, col }); return play(ME, id, col); }
        if (choosing === ME) return;
        if (b.dataset.id != null) { const id = +b.dataset.id; if (!fits(id) || (drew >= 0 && id !== drew)) { note = UL('cant'); beep(160, .08, 'square', .03); return render(); }
          click(); if (want(ME, id) === 'wait') { disc.pending = id; return; } if (net) net.send({ a: 'p', id }); return play(ME, id); }
        if (b.dataset.a === 'draw' && drew < 0) { if (net) net.send({ a: 'd' }); return meDraw(); }
        if (b.dataset.a === 'keep' && drew >= 0) { click(); if (net) net.send({ a: 'k' }); return pass(); } });
      go();
    } });

  // ================= Vingt-et-un =================
  const RK = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
  add({ id: 'bj', c: ['#2ab06a', '#0a4a2a'], name: T('Vingt-et-un', 'Twenty-One', 'Hai mươi mốt'), best: 'high',
    help: T('Approche-toi de 21 sans dépasser, et fais mieux que le croupier. Les figures valent 10, l’as 1 ou 11. Choisis ta mise, puis « Carte » pour en prendre une autre, « Rester » pour t’arrêter, ou « Doubler » (une seule carte de plus, mise doublée). Le croupier tire jusqu’à 17. Vingt-et-un dès les deux premières cartes paie 3 pour 2. Ce sont des jetons pour jouer, sans aucune valeur : le record, c’est le plus gros tas de jetons atteint.',
      'Get close to 21 without going over, and beat the dealer. Face cards count 10, an ace 1 or 11. Pick your bet, then “Hit” for another card, “Stand” to stop, or “Double” (one more card, bet doubled). The dealer draws to 17. Twenty-one with your first two cards pays 3 to 2. These are play chips with no value at all: the record is the biggest pile of chips you reach.',
      'Rút bài sao cho gần 21 nhất mà không vượt quá, và hơn nhà cái. J, Q, K tính 10, A tính 1 hoặc 11. Chọn mức cược, rồi « Rút » để lấy thêm lá, « Dừng » để thôi, hoặc « Gấp đôi » (rút đúng một lá nữa, cược gấp đôi). Nhà cái rút đến 17. Được 21 ngay hai lá đầu thì ăn 3 đền 2. Đây chỉ là chip để chơi, không có giá trị gì: kỷ lục là số chip nhiều nhất bạn đạt được.'),
    icon: '<rect x="6" y="6" width="88" height="88" rx="14" fill="#0a5a34"/><g transform="rotate(-10 50 50)"><rect x="18" y="20" width="34" height="50" rx="5" fill="#fff"/><text x="35" y="50" font-size="18" font-weight="800" text-anchor="middle" fill="#1a1a24">A♠</text></g><g transform="rotate(10 50 50)"><rect x="46" y="22" width="34" height="50" rx="5" fill="#fff"/><text x="63" y="52" font-size="18" font-weight="800" text-anchor="middle" fill="#d42a3a">K♥</text></g><circle cx="50" cy="80" r="10" fill="#f6c82a" stroke="#c89a1a" stroke-width="3" stroke-dasharray="4 3"/>',
    init(k) {
      const cH = (c, hid) => hid ? '<span class="xcd back"></span>' : `<span class="xcd${(c / 13 | 0) > 1 ? ' red' : ''}">${RK[c % 13]}<i>${SU[c / 13 | 0]}</i></span>`;
      let chips = store.get('mt-bj-chips', 100); if (chips < 5) chips = 100;
      let bet = Math.min(10, chips), stake = 0, deck = [], ph = [], dh = [], st = 'bet', msg = '';
      const box = k.add('div', 'xbj');
      const draw = () => { if (deck.length < 12) deck = shuffle([...Array(104).keys()].map(i => i % 52)); return deck.pop(); };
      const val = h => { let s = 0, a = 0; h.forEach(c => { const r = c % 13; s += r === 0 ? 11 : Math.min(10, r + 1); if (!r) a++; }); while (s > 21 && a) { s -= 10; a--; } return s; };
      const render = () => { const hide = st === 'play';
        box.innerHTML = `<div class="xbjrow"><small>${esc(X(S.dealer))}${dh.length && !hide ? ' · <b>' + val(dh) + '</b>' : ''}</small><div>${dh.map((c, i) => cH(c, hide && i === 1)).join('')}</div></div>
          <p class="xbjm">${esc(msg) || '&nbsp;'}</p>
          <div class="xbjrow"><small>${esc(u('you'))}${ph.length ? ' · <b>' + val(ph) + '</b>' : ''}</small><div>${ph.map(c => cH(c)).join('')}</div></div>
          <div class="xbjc">${st === 'play' ? `<button class="abtn" data-a="hit">${esc(X(S.hit))}</button><button class="abtn" data-a="stand">${esc(X(S.stand))}</button>${ph.length === 2 && chips >= stake ? `<button class="abtn" data-a="dbl">${esc(X(S.dbl))}</button>` : ''}`
            : st === 'dealer' ? '' : `${[5, 10, 25, 50].filter(v => v <= chips).map(v => `<button class="abtn${v === bet ? ' on' : ''}" data-b="${v}">🪙 ${v}</button>`).join('')}<button class="abtn gold" data-a="deal">${esc(X(S.deal))}</button>`}</div>`;
        k.stat(`🪙 <b>${chips}</b>${stake ? ` · ${esc(X(S.bet))} <b>${stake}</b>` : ''}`); };
      const settle = () => { const p = val(ph), d = val(dh), pbj = p === 21 && ph.length === 2, dbj = d === 21 && dh.length === 2; let win = 0, key;
        if (p > 21) key = 'bust'; else if (pbj && !dbj) { win = stake + Math.floor(stake * 1.5); key = 'bj'; } else if (dbj && !pbj) key = 'dbj';
        else if (d > 21) { win = stake * 2; key = 'dbust'; } else if (p > d) { win = stake * 2; key = 'more'; } else if (p === d) { win = stake; key = 'push'; } else key = 'less';
        chips += win; const net = win - stake; msg = `${X(S[key])} · ${net > 0 ? '+' + net : net < 0 ? net : '±0'}`; stake = 0; st = 'bet'; if (bet > chips) bet = Math.max(5, [5, 10, 25, 50].filter(v => v <= chips).pop() || 5);
        store.set('mt-bj-chips', chips); k.high(chips); render(); beep(net > 0 ? 700 : net < 0 ? 200 : 400, .15, 'triangle', .05);
        if (chips < 5) k.later(() => { store.set('mt-bj-chips', 100); k.end(false, X(S.broke)); }, 800); };
      const dealer = () => { st = 'dealer'; render(); const pbj = val(ph) === 21 && ph.length === 2;
        const stepD = () => { if (!pbj && val(dh) < 17) { dh.push(draw()); beep(500, .04, 'triangle', .03); render(); k.later(stepD, 550); } else settle(); }; k.later(stepD, 500); };
      const bust = () => { st = 'dealer'; render(); k.later(settle, 500); };
      const after = () => { const v = val(ph); if (v > 21) bust(); else if (v === 21) dealer(); else render(); };
      k.on(box, 'click', e => { const b = e.target.closest('button'); if (!b || k.busy()) return; click();
        if (b.dataset.b) { bet = +b.dataset.b; return render(); }
        const a = b.dataset.a;
        if (a === 'deal' && st === 'bet') { if (bet > chips) bet = chips; stake = bet; chips -= stake; ph = [draw(), draw()]; dh = [draw(), draw()]; msg = ''; st = 'play'; render(); if (val(ph) === 21) dealer(); }
        else if (a === 'hit' && st === 'play') { ph.push(draw()); after(); }
        else if (a === 'stand' && st === 'play') dealer();
        else if (a === 'dbl' && st === 'play' && chips >= stake) { chips -= stake; stake *= 2; ph.push(draw()); if (val(ph) > 21) bust(); else dealer(); } });
      render();
    } });

  // ================= Dominos =================
  const PIP = [[], [4], [2, 6], [2, 4, 6], [0, 2, 6, 8], [0, 2, 4, 6, 8], [0, 2, 3, 5, 6, 8]];
  const half = v => `<span class="xdmf">${[...Array(9)].map((_, j) => PIP[v].includes(j) ? '<i class="p"></i>' : '<i></i>').join('')}</span>`;
  const tile = t => `<span class="xdmt">${half(t[0])}${half(t[1])}</span>`;
  add({ id: 'domino', c: ['#fbf3dc', '#3a6aa0'], name: T('Dominos', 'Dominoes', 'Đô-mi-nô'),
    help: T('Chacun reçoit 7 dominos. Le plus gros double commence. À ton tour, pose un domino dont un côté a le même nombre de points qu’un bout de la chaîne (les dominos possibles sont en surbrillance) ; s’il peut aller aux deux bouts, choisis le côté. Si tu ne peux rien poser, pioche ; quand la pioche est vide, passe. Le premier à poser tous ses dominos gagne. Si plus personne ne peut jouer, c’est celui qui a le moins de points en main qui gagne.',
      'Each player gets 7 tiles. The highest double starts. On your turn, play a tile with one side matching the number of dots at an end of the line (playable tiles are highlighted); if it fits both ends, pick the side. If you can’t play, draw; when the stock is empty, pass. The first to play all their tiles wins. If nobody can play, the lowest number of dots in hand wins.',
      'Mỗi người 7 quân. Ai có quân đôi lớn nhất đi trước. Đến lượt, đặt một quân có một nửa trùng số chấm với một đầu của dãy (các quân đặt được sẽ sáng lên); nếu ghép được cả hai đầu thì chọn bên. Không đặt được thì bốc thêm; hết nọc thì bỏ lượt. Ai đặt hết quân trước thì thắng. Nếu không ai đi được nữa, người còn ít chấm nhất thắng.'),
    icon: '<rect x="6" y="6" width="88" height="88" rx="14" fill="#2a5a8a"/><g transform="rotate(-20 50 50)"><rect x="22" y="34" width="56" height="28" rx="5" fill="#fbf8ee"/><path d="M50 37v22" stroke="#0005" stroke-width="2"/><g fill="#1a1a24"><circle cx="30" cy="41" r="3"/><circle cx="42" cy="55" r="3"/><circle cx="36" cy="48" r="3"/><circle cx="58" cy="41" r="3"/><circle cx="70" cy="41" r="3"/><circle cx="58" cy="55" r="3"/><circle cx="70" cy="55" r="3"/></g></g>',
    init(k) {
      const all = []; for (let a = 0; a <= 6; a++) for (let b = a; b <= 6; b++) all.push([a, b]);
      const d = shuffle(all), hands = [d.slice(0, 7), d.slice(7, 14)], pile = d.slice(14), chain = [], rec = store.get('mt-dm-rec', { w: 0, l: 0 });
      let turn = 0, sel = -1, over = false, passes = 0, note = '';
      const box = k.add('div', 'xdm'), lE = () => chain[0][0], rE = () => chain[chain.length - 1][1];
      const fits = t => !chain.length ? ['L'] : [...(t.includes(lE()) ? ['L'] : []), ...(t.includes(rE()) && !(lE() === rE() && t.includes(lE())) ? ['R'] : [])];
      const pips = h => h.reduce((s, t) => s + t[0] + t[1], 0);
      const render = () => { const mine = turn === 0 && !over, can = hands[0].some(t => fits(t).length);
        box.innerHTML = `<div class="xdmo">🤖 <b>${hands[1].length}</b> · ${esc(X(S.pile))} <b>${pile.length}</b></div><div class="xdmc">${chain.map(tile).join('')}</div><p class="xdmn">${esc(note) || '&nbsp;'}</p>
          <div class="xdmh">${hands[0].map((t, i) => `<button data-i="${i}" class="${mine && fits(t).length ? 'ok' : ''}${sel === i ? ' on' : ''}">${tile(t)}</button>`).join('')}</div>
          <div class="xdmr">${!mine ? '' : sel >= 0 ? `<button class="abtn" data-s="L">${esc(X(S.left))}</button><button class="abtn" data-s="R">${esc(X(S.right))}</button>` : can ? '' : pile.length ? `<button class="abtn gold" data-a="draw">${esc(X(S.draw))}</button>` : `<button class="abtn gold" data-a="pass">${esc(X(S.pass))}</button>`}</div>`;
        k.stat(over ? '' : mine ? u('yourTurn') : u('thinking')); k.side(`${u('wins')} <b>${rec.w}</b> · ${u('losses')} <b>${rec.l}</b>`); };
      const finish = (win, msg) => { over = true; if (win) rec.w++; else if (win === false) rec.l++; store.set('mt-dm-rec', rec); render(); k.later(() => k.end(win, msg), 600); };
      const blocked = () => { const a = pips(hands[0]), b = pips(hands[1]); finish(a < b ? true : a > b ? false : null, L('blocked', { a, b })); };
      const put = (p, i, side) => { const t = hands[p].splice(i, 1)[0];
        if (!chain.length) chain.push(t); else if (side === 'L') chain.unshift(t[1] === lE() ? [t[0], t[1]] : [t[1], t[0]]); else chain.push(t[0] === rE() ? [t[0], t[1]] : [t[1], t[0]]);
        passes = 0; sel = -1; beep(p ? 420 : 560, .06, 'triangle', .04);
        if (!hands[p].length) return finish(p === 0, X(p === 0 ? S.dmWin : S.dmLose)); turn = 1 - turn; go(); };
      const pass = p => { passes++; note = p ? X(S.botPass) : ''; if (passes >= 2) return blocked(); turn = 1 - turn; go(); };
      const bot = () => { if (over) return; if (k.busy()) return k.later(bot, 400); const h = hands[1];
        const opts = h.map((t, i) => ({ i, f: fits(t), s: t[0] + t[1] + (t[0] === t[1] ? .5 : 0) })).filter(o => o.f.length).sort((a, b) => b.s - a.s);
        if (opts.length) { note = ''; return put(1, opts[0].i, opts[0].f[opts[0].f.length - 1]); }
        if (pile.length) { h.push(pile.pop()); note = X(S.botDraws); render(); return k.later(bot, 450); }
        pass(1); };
      function go() { render(); if (!over && turn === 1) k.later(bot, 750); }
      k.on(box, 'click', e => { const b = e.target.closest('button'); if (!b || over || turn !== 0 || !chain.length || k.busy()) return;
        if (b.dataset.i != null) { const i = +b.dataset.i, f = fits(hands[0][i]); click();
          if (!f.length) { note = X(S.noFit); sel = -1; return render(); }
          note = ''; if (f.length === 1) return put(0, i, f[0]); sel = sel === i ? -1 : i; return render(); }
        if (b.dataset.s && sel >= 0) return put(0, sel, b.dataset.s);
        if (b.dataset.a === 'draw' && pile.length) { hands[0].push(pile.pop()); click(); note = ''; return render(); }
        if (b.dataset.a === 'pass') pass(0); });
      // Le plus gros double commence (sinon le domino le plus lourd).
      let who = 0, idx = 0, best = -1;
      [0, 1].forEach(p => hands[p].forEach((t, i) => { const v = (t[0] === t[1] ? 100 : 0) + t[0] + t[1]; if (v > best) { best = v; who = p; idx = i; } }));
      turn = who; render(); k.later(() => put(who, idx, 'L'), 700);
    } });

  // ================= Binaire (takuzu) =================
  const tkLines = n => { const ls = []; for (let i = 0; i < n; i++) { ls.push([...Array(n)].map((_, j) => i * n + j)); ls.push([...Array(n)].map((_, j) => j * n + i)); } return ls; };
  const tkLogic = (g0, n, ls) => { const g = g0.slice(); let ch = true;
    while (ch) { ch = false;
      for (const l of ls) {
        for (let j = 0; j < n - 2; j++) { const a = g[l[j]], b = g[l[j + 1]], c = g[l[j + 2]];
          if (a >= 0 && a === b && c < 0) { g[l[j + 2]] = 1 - a; ch = true; } else if (b >= 0 && b === c && a < 0) { g[l[j]] = 1 - b; ch = true; } else if (a >= 0 && a === c && b < 0) { g[l[j + 1]] = 1 - a; ch = true; } }
        let c0 = 0, c1 = 0; l.forEach(i => { if (g[i] === 0) c0++; else if (g[i] === 1) c1++; });
        if (c0 + c1 < n && (c0 === n / 2 || c1 === n / 2)) { const v = c0 === n / 2 ? 1 : 0; l.forEach(i => { if (g[i] < 0) g[i] = v; }); ch = true; } } }
    return g.every(v => v >= 0); };
  const tkGen = n => { for (;;) { const g = Array(n * n).fill(-1); let steps = 0;
    const ok = i => { const r = i / n | 0, c = i % n, v = g[i];
      if (c >= 2 && g[i - 1] === v && g[i - 2] === v) return false; if (r >= 2 && g[i - n] === v && g[i - 2 * n] === v) return false;
      let rc = 0; for (let j = 0; j <= c; j++) if (g[r * n + j] === v) rc++; if (rc > n / 2) return false;
      let cc = 0; for (let j = 0; j <= r; j++) if (g[j * n + c] === v) cc++; if (cc > n / 2) return false;
      if (c === n - 1) for (let r2 = 0; r2 < r; r2++) { let same = true; for (let j = 0; j < n; j++) if (g[r2 * n + j] !== g[r * n + j]) { same = false; break; } if (same) return false; }
      if (r === n - 1) for (let c2 = 0; c2 < c; c2++) { let same = true; for (let j = 0; j < n; j++) if (g[j * n + c2] !== g[j * n + c]) { same = false; break; } if (same) return false; }
      return true; };
    const bt = i => { if (i === n * n) return true; if (++steps > 300000) return false; for (const v of Math.random() < .5 ? [0, 1] : [1, 0]) { g[i] = v; if (ok(i) && bt(i + 1)) return true; } g[i] = -1; return false; };
    if (bt(0)) return g; } };
  add({ id: 'takuzu', c: ['#ffb03a', '#3a7ae8'], name: T('Binaire', 'Binary Puzzle', 'Ô nhị phân'), best: 'low', fmt: fmtT, levels: true,
    help: T('Remplis la grille de soleils ☀ et de lunes ☾ (touche une case pour changer). Règles : jamais trois pareils côte à côte, en ligne ou en colonne ; autant de soleils que de lunes dans chaque ligne et chaque colonne ; deux lignes (ou deux colonnes) ne sont jamais identiques. Les erreurs s’entourent de rouge. Tout se déduit, sans deviner.',
      'Fill the grid with suns ☀ and moons ☾ (tap a square to change it). Rules: never three of the same side by side, across or down; as many suns as moons in every row and column; no two rows (or two columns) are identical. Mistakes get a red outline. Everything can be worked out without guessing.',
      'Điền mặt trời ☀ và mặt trăng ☾ vào bảng (chạm ô để đổi). Luật: không bao giờ có ba ô giống nhau liền nhau theo hàng ngang hay dọc; mỗi hàng và mỗi cột có số mặt trời bằng số mặt trăng; không có hai hàng (hay hai cột) giống hệt nhau. Ô sai sẽ có viền đỏ. Mọi ô đều suy ra được, không cần đoán.'),
    icon: '<rect x="8" y="8" width="84" height="84" rx="10" fill="#2a2a40"/>' + [0, 1, 1, 0, 1, 0, 0, 1, 0, 0, 1, 1, 1, 1, 0, 0].map((v, i) => `<circle cx="${22 + (i % 4) * 19}" cy="${22 + (i / 4 | 0) * 19}" r="7" fill="${v ? '#3a8ae8' : '#f6a82a'}"/>`).join(''),
    init(k) {
      const n = [6, 8, 10][k.level()], ls = tkLines(n), sol = tkGen(n), g = sol.slice();
      for (const i of shuffle([...Array(n * n).keys()])) { const v = g[i]; g[i] = -1; if (!tkLogic(g, n, ls)) g[i] = v; }
      const fixed = g.map(v => v >= 0), t0 = Date.now(); let done = false;
      const box = k.add('div', 'xtk'); box.style.setProperty('--n', n);
      const errs = () => { const e = new Set();
        for (const l of ls) { for (let j = 0; j < n - 2; j++) { const a = g[l[j]]; if (a >= 0 && a === g[l[j + 1]] && a === g[l[j + 2]]) [0, 1, 2].forEach(q => e.add(l[j + q])); }
          for (const v of [0, 1]) { const w = l.filter(i => g[i] === v); if (w.length > n / 2) w.forEach(i => e.add(i)); } }
        for (let a = 0; a < ls.length; a++) for (let b = a + 2; b < ls.length; b += 2) { const la = ls[a], lb = ls[b]; if (la.every((i, j) => g[i] >= 0 && g[i] === g[lb[j]])) { la.forEach(i => e.add(i)); lb.forEach(i => e.add(i)); } }
        return e; };
      const render = () => { const e = errs(); box.innerHTML = g.map((v, i) => `<button data-i="${i}" class="${v < 0 ? '' : 'z' + v}${fixed[i] ? ' fx' : ''}${e.has(i) ? ' bad' : ''}" aria-label="${v < 0 ? '' : v ? '☾' : '☀'}"></button>`).join('');
        k.stat(`${g.filter(v => v < 0).length} ⬜`); };
      k.on(box, 'click', e => { const b = e.target.closest('[data-i]'); if (!b || done) return; const i = +b.dataset.i; if (fixed[i]) return;
        g[i] = g[i] === -1 ? 0 : g[i] === 0 ? 1 : -1; click(); render();
        if (g.every((v, j) => v === sol[j])) { done = true; const s = Math.round((Date.now() - t0) / 1000); k.end(true, `${u('time')} ${fmtT(s)}`, false, s); } });
      k.every(() => { if (!done) k.side(`⏱ ${fmtT(Math.round((Date.now() - t0) / 1000))}`); }, 1000);
      render();
    } });

  // ================= Tuiles musicales =================
  // Mélodies du domaine public, notées « note + octave : durée » (1 = une noire). bps = noires par seconde au premier tour.
  const AIRS = [
    { n: T('🎲 Improvisation', '🎲 Free play', '🎲 Ngẫu hứng') },
    { n: T('★ Ah ! vous dirai-je maman', '★ Twinkle, Twinkle', '★ Ngôi sao nhỏ lấp lánh'), bps: 2.1, s: 'c4 c4 g4 g4 a4 a4 g4:2 f4 f4 e4 e4 d4 d4 c4:2 g4 g4 f4 f4 e4 e4 d4:2 g4 g4 f4 f4 e4 e4 d4:2 c4 c4 g4 g4 a4 a4 g4:2 f4 f4 e4 e4 d4 d4 c4:2' },
    { n: T('★ Frère Jacques', '★ Brother John', '★ Kìa con bướm vàng'), bps: 2.1, s: 'c4 d4 e4 c4 c4 d4 e4 c4 e4 f4 g4:2 e4 f4 g4:2 g4:.5 a4:.5 g4:.5 f4:.5 e4 c4 g4:.5 a4:.5 g4:.5 f4:.5 e4 c4 c4 g3 c4:2 c4 g3 c4:2' },
    { n: T('★ Au clair de la lune', '★ By the Light of the Moon', '★ Dưới ánh trăng (Pháp)'), bps: 2.1, s: 'c4 c4 c4 d4 e4:2 d4:2 c4 e4 d4 d4 c4:2 c4 c4 c4 d4 e4:2 d4:2 c4 e4 d4 d4 c4:2 d4 d4 d4 d4 a3:2 a3:2 d4 c4 b3 a3 g3:2 c4 c4 c4 d4 e4:2 d4:2 c4 e4 d4 d4 c4:2' },
    { n: T('★ Joyeux anniversaire', '★ Happy Birthday', '★ Chúc mừng sinh nhật'), bps: 1.9, s: 'g3:.5 g3:.5 a3 g3 c4 b3:2 g3:.5 g3:.5 a3 g3 d4 c4:2 g3:.5 g3:.5 g4 e4 c4 b3 a3:2 f4:.5 f4:.5 e4 c4 d4 c4:2' },
    { n: T('★★ Hymne à la joie (Beethoven)', '★★ Ode to Joy (Beethoven)', '★★ Hoan ca (Beethoven)'), bps: 2.3, s: 'e4 e4 f4 g4 g4 f4 e4 d4 c4 c4 d4 e4 e4:1.5 d4:.5 d4:2 e4 e4 f4 g4 g4 f4 e4 d4 c4 c4 d4 e4 d4:1.5 c4:.5 c4:2 d4 d4 e4 c4 d4 e4:.5 f4:.5 e4 c4 d4 e4:.5 f4:.5 e4 d4 c4 d4 g3:2 e4 e4 f4 g4 g4 f4 e4 d4 c4 c4 d4 e4 d4:1.5 c4:.5 c4:2' },
    { n: T('★★ Vive le vent', '★★ Jingle Bells', '★★ Chuông ngân vang'), bps: 2.5, s: 'e4 e4 e4:2 e4 e4 e4:2 e4 g4 c4:1.5 d4:.5 e4:2 f4 f4 f4:1.5 f4:.5 f4 e4 e4 e4:.5 e4:.5 e4 d4 d4 e4 d4:2 g4:2 e4 e4 e4:2 e4 e4 e4:2 e4 g4 c4:1.5 d4:.5 e4:2 f4 f4 f4:1.5 f4:.5 f4 e4 e4 e4:.5 e4:.5 g4 g4 f4 d4 c4:2' },
    { n: T('★★ Douce nuit', '★★ Silent Night', '★★ Đêm thánh vô cùng'), bps: 2.2, s: 'g4:1.5 a4:.5 g4 e4:2 g4:1.5 a4:.5 g4 e4:2 d5:2 d5 b4:2 c5:2 c5 g4:2 a4:2 a4 c5:1.5 b4:.5 a4 g4:1.5 a4:.5 g4 e4:2 a4:2 a4 c5:1.5 b4:.5 a4 g4:1.5 a4:.5 g4 e4:2 d5:2 d5 f5:1.5 d5:.5 b4 c5:2 e5:2 c5 g4 e4 g4:1.5 f4:.5 d4 c4:2' },
    { n: T('★★ Ce n’est qu’un au revoir', '★★ Auld Lang Syne', '★★ Auld Lang Syne (mừng năm mới)'), bps: 2.1, s: 'c4 f4:1.5 f4:.5 f4 a4 g4:1.5 f4:.5 g4 a4 f4:1.5 f4:.5 a4 c5 d5:2 d5 c5:1.5 a4:.5 a4 f4 g4:1.5 f4:.5 g4 a4 f4:1.5 d4:.5 d4 c4 f4:2 d5 c5:1.5 a4:.5 a4 f4 g4:1.5 f4:.5 g4 d5 c5:1.5 a4:.5 a4 c5 d5:2 d5 c5:1.5 a4:.5 a4 f4 g4:1.5 f4:.5 g4 a4 f4:1.5 d4:.5 d4 c4 f4:2' },
    { n: T('★★ Greensleeves', '★★ Greensleeves', '★★ Greensleeves (dân ca Anh)'), bps: 2.6, s: 'a4 c5:2 d5 e5:1.5 f5:.5 e5 d5:2 b4 g4:1.5 a4:.5 b4 c5:2 a4 a4:1.5 g#4:.5 a4 b4:2 g#4 e4:2 a4 c5:2 d5 e5:1.5 f5:.5 e5 d5:2 b4 g4:1.5 a4:.5 b4 c5:1.5 b4:.5 a4 g#4:1.5 f#4:.5 g#4 a4:2 g5:2 g5:1.5 f#5:.5 e5 d5:2 b4 g4:1.5 a4:.5 b4 c5:2 a4 a4:1.5 g#4:.5 a4 b4:2 g#4 e4:2' },
    { n: T('★★ Menuet en sol (Petzold)', '★★ Minuet in G (Petzold)', '★★ Minuet cung Sol (Petzold)'), bps: 2.2, s: 'd5 g4:.5 a4:.5 b4:.5 c5:.5 d5 g4 g4 e5 c5:.5 d5:.5 e5:.5 f#5:.5 g5 g4 g4 c5 d5:.5 c5:.5 b4:.5 a4:.5 b4 c5:.5 b4:.5 a4:.5 g4:.5 f#4 g4:.5 a4:.5 b4:.5 g4:.5 a4:2 d5 g4:.5 a4:.5 b4:.5 c5:.5 d5 g4 g4 e5 c5:.5 d5:.5 e5:.5 f#5:.5 g5 g4 g4 c5 d5:.5 c5:.5 b4:.5 a4:.5 b4 c5:.5 b4:.5 a4:.5 g4:.5 a4 b4:.5 a4:.5 g4:.5 f#4:.5 g4:2' },
    { n: T('★★ Canon en ré (Pachelbel)', '★★ Canon in D (Pachelbel)', '★★ Canon cung Rê (Pachelbel)'), bps: 2, s: 'f#5 e5 d5 c#5 b4 a4 b4 c#5 d5 c#5 b4 a4 g4 f#4 g4 e4 d4:.5 f#4:.5 a4:.5 g4:.5 f#4:.5 d4:.5 f#4:.5 e4:.5 d4:.5 b3:.5 d4:.5 a4:.5 g4:.5 b4:.5 a4:.5 g4:.5 f#4:.5 d4:.5 e4:.5 c#5:.5 d5:.5 f#5:.5 a5:.5 a4:.5 b4:.5 g4:.5 a4:.5 f#4:.5 d4:.5 d5:.5 c#5 d5:2' },
    { n: T('★★★ Lettre à Élise (Beethoven)', '★★★ Für Elise (Beethoven)', '★★★ Thư gửi Elise (Beethoven)'), bps: 1.75, s: 'e5:.5 d#5:.5 e5:.5 d#5:.5 e5:.5 b4:.5 d5:.5 c5:.5 a4 c4:.5 e4:.5 a4:.5 b4 e4:.5 g#4:.5 b4:.5 c5 e4:.5 e5:.5 d#5:.5 e5:.5 d#5:.5 e5:.5 b4:.5 d5:.5 c5:.5 a4 c4:.5 e4:.5 a4:.5 b4 e4:.5 c5:.5 b4:.5 a4 b4:.5 c5:.5 d5:.5 e5:1.5 g4:.5 f5:.5 e5:.5 d5:1.5 f4:.5 e5:.5 d5:.5 c5:1.5 e4:.5 d5:.5 c5:.5 b4 e4:.5 e5:.5 d#5:.5 e5:.5 d#5:.5 e5:.5 b4:.5 d5:.5 c5:.5 a4 c4:.5 e4:.5 a4:.5 b4 e4:.5 c5:.5 b4:.5 a4:2' },
    { n: T('★★★ Petite musique de nuit (Mozart)', '★★★ A Little Night Music (Mozart)', '★★★ Tiểu dạ khúc (Mozart)'), bps: 2.1, s: 'g4:1.5 d4:.5 g4:1.5 d4:.5 g4:.5 d4:.5 g4:.5 b4:.5 d5:2 c5:1.5 a4:.5 c5:1.5 a4:.5 c5:.5 a4:.5 f#4:.5 a4:.5 d4:2 g4 g4:1.5 b4:.5 a4:.5 g4:.5 g4:.5 f#4:.5 f#4:1.5 a4:.5 c5:.5 f#4:.5 a4:.5 g4:.5 g4:1.5 b4:.5 a4:.5 g4:.5 g4:.5 f#4:.5 f#4:1.5 a4:.5 c5:.5 f#4:.5 g4:2' },
    { n: T('★★★ Marche turque (Mozart)', '★★★ Turkish March (Mozart)', '★★★ Hành khúc Thổ Nhĩ Kỳ (Mozart)'), bps: 1.9, s: 'b4:.5 a4:.5 g#4:.5 a4:.5 c5:1.5 d5:.5 c5:.5 b4:.5 c5:.5 e5:1.5 f5:.5 e5:.5 d#5:.5 e5:.5 b5:.5 a5:.5 g#5:.5 a5:.5 b5:.5 a5:.5 g#5:.5 a5:.5 c6:2 a5 c6 b5 a5 g5 a5 b5 a5 g5 a5 b5 a5 g5 f#5 e5:2' },
    { n: T('★★★ Cancan (Offenbach)', '★★★ Can-Can (Offenbach)', '★★★ Cancan (Offenbach)'), bps: 1.9, s: 'c5:2 d5:.5 f5:.5 e5:.5 d5:.5 g5 g5 g5:.5 a5:.5 e5:.5 f5:.5 d5 d5 d5:.5 f5:.5 e5:.5 d5:.5 c5:.5 c6:.5 b5:.5 a5:.5 g5:.5 f5:.5 e5:.5 d5:.5 c5:2 d5:.5 f5:.5 e5:.5 d5:.5 g5 g5 g5:.5 a5:.5 e5:.5 f5:.5 d5 d5 d5:.5 f5:.5 e5:.5 d5:.5 c5:.5 g5:.5 d5:.5 e5:.5 c5:2' },
    { n: T('📂 Ma musique (fichier)', '📂 My music (file)', '📂 Nhạc của tôi (tệp)'), perso: 1 }];
  const DEMI = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };
  const lisAir = s => s.split(' ').map(n => { const [, l, d, o, v] = /^([a-g])(#?)(\d)(?::([\d.]+))?$/.exec(n), m = DEMI[l] + (d ? 1 : 0) + 12 * (+o + 1); return { m, f: 440 * Math.pow(2, (m - 69) / 12), d: v ? +v : 1 }; });
  const TM = { lap: T('Morceau terminé ! Tour {n}, plus rapide', 'Tune complete! Lap {n}, faster', 'Trọn bài rồi! Vòng {n}, nhanh hơn'), pick: T('📂 Choisir un fichier audio', '📂 Choose an audio file', '📂 Chọn tệp nhạc'), other: T('📂 Changer de musique', '📂 Change music', '📂 Đổi bài khác'),
    why: T('Choisis un morceau sur ton appareil (mp3, m4a, wav…). Les tuiles suivent ses temps forts. Le fichier reste chez toi : rien n’est envoyé.', 'Pick a song from your device (mp3, m4a, wav…). The tiles follow its beats. The file stays with you: nothing is uploaded.', 'Chọn một bài trên máy của bạn (mp3, m4a, wav…). Phím sẽ rơi theo nhịp của bài. Tệp vẫn nằm trên máy, không gửi đi đâu cả.'),
    wait: T('J’écoute le morceau…', 'Listening to the song…', 'Đang nghe bài nhạc…'), bad: T('Ce fichier ne peut pas être lu. Essaie un mp3, m4a ou wav.', 'This file can’t be read. Try an mp3, m4a or wav.', 'Không đọc được tệp này. Hãy thử mp3, m4a hoặc wav.'), few: T('Pas assez de temps forts dans ce morceau.', 'Not enough beats in this song.', 'Bài này có quá ít nhịp rõ.'), big: T('Morceau trop long : 12 minutes au plus.', 'Song too long: 12 minutes at most.', 'Bài quá dài: tối đa 12 phút.') };
  // Repère les attaques d'un morceau : hausse soudaine d'énergie dans trois bandes (grave, médium, aigu)
  const attaques = async buf => { const sr = buf.sampleRate, A0 = buf.getChannelData(0), B0 = buf.numberOfChannels > 1 ? buf.getChannelData(1) : A0, pas = Math.round(sr * .0116), nf = Math.floor(A0.length / pas), fl = new Float32Array(nf), k1 = 1 - Math.exp(-TAU * 180 / sr), k2 = 1 - Math.exp(-TAU * 2200 / sr); let g = 0, m = 0, p = [0, 0, 0];
    for (let i = 0; i < nf; i++) { const e = [1e-7, 1e-7, 1e-7]; for (let j = i * pas, fin = j + pas; j < fin; j++) { const v = (A0[j] + B0[j]) / 2; g += k1 * (v - g); m += k2 * (v - m); const b = m - g, h = v - m; e[0] += g * g; e[1] += b * b; e[2] += h * h; } for (let q = 0; q < 3; q++) { const l = Math.log(1e-3 + e[q] / pas * 60); fl[i] += Math.max(0, l - p[q]); p[q] += (l - p[q]) * .6; } if (i % 4000 === 3999) await new Promise(r => setTimeout(r, 0)); }
    const out = [], L0 = 43; let s = 0; for (let i = 0; i < Math.min(nf, L0); i++) s += fl[i]; let der = -1;
    for (let i = 1; i < nf - 1; i++) { if (i + L0 < nf) s += fl[i + L0]; if (i - L0 - 1 >= 0) s -= fl[i - L0 - 1]; const moy = s / (Math.min(nf, i + L0 + 1) - Math.max(0, i - L0)), t = i * pas / sr; if (fl[i] > moy * 1.7 + .12 && fl[i] >= fl[i - 1] && fl[i] > fl[i + 1]) { if (t - der >= .27) { out.push({ t, e: fl[i] }); der = t; } else if (fl[i] > out[out.length - 1].e * 1.5 && (out.length < 2 || t - out[out.length - 2].t >= .27)) { out[out.length - 1] = { t, e: fl[i] }; der = t; } } }
    return out.filter(o => o.t < buf.duration - .3).map(o => o.t); };
  let perso = null, actx = null; // le morceau choisi reste en mémoire le temps de la visite
  try { const r = JSON.parse(localStorage.getItem('mt-arc') || '{}'); if (r.tiles != null && r['tiles-0'] == null) { r['tiles-0'] = r.tiles; localStorage.setItem('mt-arc', JSON.stringify(r)); } } catch (e) { /* stockage bloqué */ } // ancien record → Improvisation
  add({ id: 'tiles', c: ['#2a2a3a', '#e8e4da'], name: T('Tuiles musicales', 'Music Tiles', 'Phím nhạc'), best: 'high', levels: true, sel: '🎵', lvs: AIRS.map(a => a.n),
    help: T('Choisis ton morceau dans le menu 🎵 : quinze airs célèbres, l’improvisation, ou « Ma musique » pour jouer avec un fichier audio de ton appareil (il n’est envoyé nulle part). Touche les tuiles noires qui descendent, toujours celle du bas en premier : chaque tuile joue une note. Si tu touches une case blanche ou si une tuile noire s’échappe en bas, c’est fini. Quand le morceau est terminé, il recommence plus vite. Au clavier : D, F, J, K.',
      'Choose your tune in the 🎵 menu: fifteen famous melodies, free play, or “My music” to play along with an audio file from your device (it is not sent anywhere). Tap the black tiles as they come down, always the lowest one first: each tile plays a note. Tap a white square or let a black tile slip away at the bottom and it’s over. When the tune is finished it starts again, faster. Keyboard: D, F, J, K.',
      'Chọn bài trong danh sách 🎵: mười lăm giai điệu nổi tiếng, chế độ ngẫu hứng, hoặc “Nhạc của tôi” để chơi theo tệp nhạc trên máy (không gửi đi đâu cả). Chạm vào các phím đen đang trôi xuống, luôn chạm phím thấp nhất trước: mỗi phím là một nốt nhạc. Chạm nhầm ô trắng hoặc để phím đen trôi mất ở dưới là thua. Hết bài thì bài lặp lại nhanh hơn. Bàn phím: D, F, J, K.'),
    icon: '<rect x="8" y="6" width="84" height="88" rx="10" fill="#fdfaf2"/><path d="M29 6v88M50 6v88M71 6v88" stroke="#0002" stroke-width="2"/><rect x="10" y="12" width="18" height="24" rx="3" fill="#1a1a24"/><rect x="51" y="38" width="19" height="24" rx="3" fill="#1a1a24"/><rect x="30" y="64" width="19" height="24" rx="3" fill="#d8d4cc"/><text x="80" y="30" font-size="16" fill="#e8403a">♪</text>',
    init(k) {
      let air = AIRS[k.level()] || AIRS[1]; if (air.perso && k.vs()) air = AIRS[1]; // en défi, l'autre joueur n'a pas le fichier
      if (air.perso) { const d = k.add('div', 'arcrow'), b = document.createElement('button'), f = document.createElement('input'), p = k.add('p', 'dsubt'); b.className = 'abtn' + (perso ? '' : ' gold big'); b.textContent = X(perso ? TM.other : TM.pick); f.type = 'file'; f.accept = 'audio/*,.mp3,.m4a,.wav,.ogg,.flac'; f.hidden = true; d.append(b, f); p.style.cssText = 'text-align:center;margin:6px 12px'; p.textContent = perso ? '🎵 ' + perso.nom : X(TM.why); let vivant = true; k._L.offs.push(() => { vivant = false; });
        b.onclick = () => { click(); try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); actx.resume(); } catch (e) { /* pas de son */ } f.click(); };
        f.onchange = async () => { const q = f.files[0]; if (!q) return; b.disabled = true; p.textContent = X(TM.wait); try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); const buf = await actx.decodeAudioData(await q.arrayBuffer()); if (buf.duration > 720) throw { t: TM.big }; const ts = await attaques(buf); if (ts.length < 15) throw { t: TM.few }; perso = { nom: q.name.replace(/\.[^.]+$/, '').slice(0, 60), buf, ts }; if (vivant) document.querySelector('#arcNew').click(); } catch (e) { b.disabled = false; f.value = ''; if (vivant) p.textContent = X(e && e.t || TM.bad); } };
        if (!perso) return; }
      const { cv, x, W, H, pt } = canvas(k, air.perso && window.innerWidth <= 700 ? 1.2 : 1.55, air.perso ? Math.max(260, Math.min(420, (window.innerHeight - (window.innerWidth <= 700 ? 320 : 255)) / (window.innerWidth <= 700 ? 1.2 : 1.55))) : window.innerWidth <= 700 ? Math.max(250, Math.min(420, (window.innerHeight - 216) / 1.55)) : 420), C = 4, RH = H / 4, CW = W / C, SC = [0, 2, 4, 7, 9], MIEN = !!air.perso;
      const notes = air.s ? lisAir(air.s) : null, rangs = notes ? [...new Set(notes.map(n => n.m))].sort((a, b) => a - b) : null;
      let ni = 5, rows = [], started = false, over = false, score = 0, bad = null, prev = -1, iN = 0, bas = H - RH * .5, tour = 1, gain = null, src = null, t0 = 0, fini = false, eclat = [];
      const libre = () => { ni = clamp(ni + [-2, -1, 1, 2, 1, -1, 0][rnd(7)], 0, 12); return 262 * Math.pow(2, ((ni / 5 | 0) * 12 + SC[ni % 5]) / 12); };
      const joue = (f, d) => { beep(f, d, 'triangle', .075); beep(f * 2, d * .6, 'sine', .022); beep(f * 3, d * .25, 'sine', .01); };
      // bas = ligne où commence la prochaine tuile ; la hauteur et l'espace suivent la durée de la note
      const push = () => { let c, h = 1, d = 1, n = null; if (notes) { n = notes[iN % notes.length]; d = n.d; h = Math.min(1, d); c = Math.min(3, rangs.indexOf(n.m) * 4 / rangs.length | 0); if (c === prev) c = c === 0 ? 1 : c === 3 ? 2 : c + (iN % 2 ? 1 : -1); } else do c = rnd(C); while (c === prev); prev = c; rows.push({ c, y: bas - h * RH, h: h * RH, hit: false, n, i: iN++ }); bas -= d * RH; };
      const VM = RH * 1.75, LIGNE = H * .8;
      if (MIEN) { let d = 0; perso.ts.forEach((t, i) => { let c; do c = rnd(C); while (c === prev); prev = c; const s = perso.ts[i + 1]; rows.push({ c, t, h: Math.max(RH * .46, Math.min(RH * .9, ((s || t + .5) - t) * VM)), hit: false, i, y: -9e9 }); }); } else while (bas > -RH) push();
      const temps = () => started && actx ? actx.currentTime - t0 : -1.6;
      const coupe = () => { if (src) { try { src.stop(); } catch (e) { /* déjà arrêté */ } src = null; } };
      const muet = () => { try { return JSON.parse(localStorage.getItem('mt-mute')) === true; } catch (e) { return false; } };
      if (MIEN) { k._L.offs.push(coupe, () => { if (actx && actx.state === 'suspended') actx.resume(); }); k.on(document, 'visibilitychange', () => { if (started && !over) document.hidden ? actx.suspend() : actx.resume(); }); k.on(window, 'pointerup', () => { if (started && !over && actx.state === 'suspended') actx.resume(); }); }
      const lance = () => { if (MIEN && !started) { started = true; actx.resume(); gain = actx.createGain(); gain.gain.value = muet() ? 0 : .8; src = actx.createBufferSource(); src.buffer = perso.buf; src.connect(gain).connect(actx.destination); t0 = actx.currentTime + 1.6; src.start(t0); } };
      const lowest = () => rows.find(r => !r.hit), fin = gagne => k.later(() => { coupe(); k.end(gagne, MIEN ? `${score} / ${perso.ts.length} ♪` : `${u('score')} ${score}`, false, score); }, 800);
      const fail = (r, col) => { if (over) return; over = true; bad = { r, col }; beep(120, .4, 'sawtooth', .06); if (MIEN && gain) gain.gain.linearRampToValueAtTime(0, actx.currentTime + .5); else k.high(score); fin(false); };
      const tap = (col, py) => { if (over || k.busy()) return; if (MIEN && !started) { lance(); return; } const r = lowest(); if (!r) return;
        if (py != null && (py < r.y - RH * .25 || py > r.y + r.h + RH * .25)) return; if (py == null && r.y + r.h < 0) return;
        if (col === r.c) { r.hit = true; score++; started = true; eclat.push({ c: r.c, y: r.y + r.h / 2, t: 1 }); if (MIEN) return; joue(r.n ? r.n.f : libre(), r.n ? clamp(r.n.d / air.bps * .95, .24, .9) : .24); if (notes && (r.i + 1) % notes.length === 0) { tour++; k.toast(L2(TM.lap, tour)); } } else fail(r, col); };
      const L2 = (s, n) => X(s).replace('{n}', n);
      k.on(cv, 'pointerdown', e => { e.preventDefault(); const [px, py] = pt(e); tap(clamp(px / CW | 0, 0, 3), py); });
      k.key(e => { const c = { d: 0, f: 1, j: 2, k: 3 }[e.key.toLowerCase()]; if (c == null || e.repeat) return; e.preventDefault(); tap(c); });
      loop(k, dt => {
        if (MIEN) { if (gain && !over) gain.gain.value = muet() ? 0 : .8; const t = temps(); rows.forEach(r => { if (!over) r.y = LIGNE + (t - r.t) * VM - r.h; }); if (started && !over) { const lo = lowest(); if (lo && lo.y > H - RH * .15) fail(lo, -1); else if (!lo && !fini && t > Math.min(perso.buf.duration, rows[rows.length - 1].t + 2.5)) { fini = over = true; if (gain) gain.gain.linearRampToValueAtTime(0, actx.currentTime + .7); fin(true); } } }
        else if (started && !over && !k.busy()) { const v = RH * (notes ? Math.min(6.5, air.bps * (1 + (tour - 1) * .14)) : 2.3 + score * .035); rows.forEach(r => { r.y += v * dt; }); bas += v * dt; while (bas > -RH) push();
          const lo = lowest(); if (lo && lo.y > H - RH * .15) fail(lo, -1); rows = rows.filter(r => r.y < H + RH); }
        if (!Fonds.pose(x, 'clavier', 0, 0, W, H)) { x.fillStyle = '#fdfaf2'; x.fillRect(0, 0, W, H); x.strokeStyle = '#0001'; x.lineWidth = 1.5;
          for (let i = 1; i < C; i++) { x.beginPath(); x.moveTo(i * CW, 0); x.lineTo(i * CW, H); x.stroke(); } }
        rows.forEach(r => { if (r.y > H || r.y + r.h < 0) return; const faute = bad && bad.r === r && bad.col < 0; if (P3.dalle(x, 'tuile', r.c * CW + 2, r.y + 2, CW - 4, r.h - 4, { col: r.hit ? '#d8d2c6' : faute ? '#ff5a4a' : '#3a3a52', b: CW * .13, alpha: r.hit ? .55 : 1 })) return; x.fillStyle = r.hit ? '#dcd8d0' : faute ? '#e8403a' : '#1a1a24'; rr(x, r.c * CW + 3, r.y + 3, CW - 6, r.h - 6, 8); x.fill(); });
        for (let i = eclat.length - 1; i >= 0; i--) { const e = eclat[i]; if ((e.t -= dt * 3) <= 0) { eclat.splice(i, 1); continue; } x.globalAlpha = e.t * .7; x.strokeStyle = '#ffb02a'; x.lineWidth = CW * .06; x.beginPath(); x.arc((e.c + .5) * CW, e.y, CW * (.55 - e.t * .3), 0, TAU); x.stroke(); x.globalAlpha = 1; }
        if (bad && bad.col >= 0) { x.fillStyle = '#e8403a99'; x.fillRect(bad.col * CW, bad.r.y, CW, bad.r.h); }
        const police = (g, t) => { x.font = `${g} ${Math.round(W * t)}px Be Vietnam Pro, Segoe UI, system-ui, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; };
        if (!started) { if (MIEN) { x.fillStyle = '#1a1030d0'; rr(x, W * .14, H * .4, W * .72, H * .16, W * .05); x.fill(); x.fillStyle = '#ffe27a'; police(900, .075); x.fillText('▶ ' + u('start'), W / 2, H * .48); } else { const r = rows[0]; x.fillStyle = '#fff'; police(700, .045); x.fillText('▶ ' + u('start'), r.c * CW + CW / 2, r.y + r.h / 2); } }
        x.fillStyle = '#e8403a'; police(800, .1); x.fillText(score, W / 2, H * .07);
        // avancée dans le morceau
        if (notes || MIEN) { const f = MIEN ? score / perso.ts.length : (score % notes.length) / notes.length; x.fillStyle = '#0002'; x.fillRect(0, 0, W, H * .012); x.fillStyle = '#ffb02a'; x.fillRect(0, 0, W * f, H * .012); }
        k.stat(`${u('score')} <b>${score}</b>${notes ? ` · 🔁 <b>${tour}</b>` : MIEN ? ` / ${perso.ts.length}` : ''}`); });
      window.__t17 = { rows: () => rows, etat: () => ({ score, over, started, tour, n: notes && notes.length }), W, H, CW, perso: () => perso && { nom: perso.nom, n: perso.ts.length, ts: perso.ts }, AIRS, lisAir, lowest, cv };
    } });

  // ================= Défense de la ville =================
  add({ id: 'citydef', c: ['#ff7a3a', '#1a1a4a'], name: T('Défense de la ville', 'City Defence', 'Bảo vệ thành phố'), best: 'high',
    help: T('Des fusées tombent du ciel sur les six maisons. Touche le ciel : ton canon tire et le tir explose à cet endroit, détruisant les fusées prises dans le souffle (et leurs voisines par réaction en chaîne). Vise un peu devant les fusées ! Les tirs sont comptés à chaque vague ; les maisons sauvées et les tirs restants rapportent un bonus. La partie s’arrête quand toutes les maisons sont détruites.',
      'Rockets are falling on the six houses. Tap the sky: your cannon fires and the shot explodes there, destroying any rocket caught in the blast (and its neighbours in a chain reaction). Aim a little ahead of the rockets! Shots are limited each wave; saved houses and spare shots earn a bonus. The game ends when every house is destroyed.',
      'Tên lửa đang rơi xuống sáu ngôi nhà. Chạm lên trời: khẩu pháo bắn và phát nổ đúng chỗ đó, phá hủy tên lửa trong vùng nổ (và cả tên lửa bên cạnh theo phản ứng dây chuyền). Hãy ngắm trước đường bay một chút! Số đạn mỗi đợt có hạn; nhà còn nguyên và đạn còn thừa được cộng thưởng. Hết nhà là thua.'),
    icon: '<rect x="6" y="6" width="88" height="88" rx="14" fill="#1a1a4a"/><path d="M20 10L44 54M74 12L60 46" stroke="#ff5a4a" stroke-width="2.5"/><circle cx="58" cy="44" r="12" fill="#ffd04a" opacity=".85"/><circle cx="58" cy="44" r="6" fill="#fff"/><rect x="6" y="80" width="88" height="14" fill="#3a2a5a"/><g fill="#6ad0ff"><rect x="12" y="70" width="12" height="10"/><rect x="28" y="66" width="10" height="14"/><rect x="64" y="68" width="10" height="12"/><rect x="78" y="72" width="10" height="8"/></g><path d="M44 80l6-12 6 12z" fill="#f6c82a"/>',
    init(k) {
      const { cv, x, W, H, pt } = canvas(k, 1.25, 480), GY = H * .9, BX = W / 2, BR = W * .075;
      const cities = [.1, .22, .34, .66, .78, .9].map(f => ({ x: W * f, alive: true })), stars = [...Array(40)].map(() => [Math.random() * W, Math.random() * GY * .8, Math.random()]);
      let ms = [], shots = [], boom = [], parts = [], wave = 0, toSpawn = 0, spawnT = 0, ammo = 0, score = 0, over = false, pause = 1.2;
      const startWave = () => { wave++; toSpawn = 6 + wave * 2; ammo = toSpawn + 6; spawnT = .4; k.toast(`${X(S.wave)} ${wave}`); };
      const spawn = () => { const al = cities.filter(c => c.alive), tx = al.length && Math.random() < .85 ? al[rnd(al.length)].x : W * (.05 + Math.random() * .9), sx = W * Math.random();
        ms.push({ sx, sy: 0, x: sx, y: 0, tx, sp: H * (.065 + wave * .011) * (.8 + Math.random() * .4) }); };
      const burst = (px, py, c, n) => { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = W * (.1 + Math.random() * .3); parts.push({ x: px, y: py, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: .6, c }); } };
      k.on(cv, 'pointerdown', e => { e.preventDefault(); if (over || k.busy() || ammo <= 0 || pause > 0) return; const [px, py] = pt(e); if (py > GY - H * .05) return;
        ammo--; shots.push({ x: BX, y: GY - H * .03, tx: px, ty: py }); beep(880, .05, 'square', .02); });
      const step = dt => {
        if (pause > 0) { pause -= dt; if (pause <= 0) startWave(); return; }
        if (toSpawn > 0 && (spawnT -= dt) <= 0) { spawn(); toSpawn--; spawnT = Math.max(.35, 1.6 - wave * .1) * (.5 + Math.random()); }
        ms.forEach(m => { const dx = m.tx - m.sx, dy = GY - m.sy, d = Math.hypot(dx, dy); m.x += dx / d * m.sp * dt; m.y += dy / d * m.sp * dt;
          if (m.y >= GY) { m.dead = true; boom.push({ x: m.x, y: GY, t: 0, s: .7, foe: true }); const c = cities.find(q => q.alive && Math.abs(q.x - m.x) < W * .05);
            if (c) { c.alive = false; burst(c.x, GY - 6, '#6ad0ff', 16); beep(90, .4, 'sawtooth', .07); } } });
        shots.forEach(s => { const dx = s.tx - s.x, dy = s.ty - s.y, d = Math.hypot(dx, dy), v = H * 1.7 * dt; if (d <= v) { s.dead = true; boom.push({ x: s.tx, y: s.ty, t: 0, s: 1 }); beep(200, .15, 'triangle', .04); } else { s.x += dx / d * v; s.y += dy / d * v; } });
        boom.forEach(b => { b.t += dt; b.r = BR * b.s * Math.sin(Math.min(1, b.t / .9) * Math.PI); if (b.t > .9) b.dead = true;
          if (!b.foe) ms.forEach(m => { if (!m.dead && Math.hypot(m.x - b.x, m.y - b.y) < b.r) { m.dead = true; score += 25; burst(m.x, m.y, '#ffb04a', 8); boom.push({ x: m.x, y: m.y, t: 0, s: .55 }); } }); });
        parts.forEach(p => { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += H * .4 * dt; p.t -= dt; });
        ms = ms.filter(m => !m.dead); shots = shots.filter(s => !s.dead); boom = boom.filter(b => !b.dead); parts = parts.filter(p => p.t > 0);
        if (!cities.some(c => c.alive)) { over = true; k.high(score); k.later(() => k.end(false, `${X(S.ruined)} · ${u('score')} ${score}`), 900); return; }
        if (!toSpawn && !ms.length && !shots.length && !boom.length) { const bonus = cities.filter(c => c.alive).length * 50 + ammo * 5; score += bonus; k.toast(`${X(S.wave)} ${wave} ✔ +${bonus}`); pause = 2; } };
      loop(k, dt => { if (!over && !k.busy()) step(dt);
        const bg = x.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#0a0a26'); bg.addColorStop(1, '#2a1a4a'); x.fillStyle = bg; x.fillRect(0, 0, W, H); Fonds.pose(x, 'espace', 0, 0, W, H);
        stars.forEach(([sx, sy, a]) => { x.fillStyle = `rgba(255,255,255,${.3 + a * .5})`; x.fillRect(sx, sy, 1.5, 1.5); });
        if (!Fonds.bande(x, 'b-lune', GY - (H - GY) * .22, (H - GY) * 1.3, 0, W)) { x.fillStyle = '#3a2a5a'; x.fillRect(0, GY, W, H - GY); }
        cities.forEach(c => { if (c.alive ? [[-.031, .06, .034], [.031, .05, .032], [0, .085, .036]].map(([o, h, w]) => P3.pose(x, 'immeuble', c.x + o * W, GY - h * W / 2 + 1, w * W, h * W))[0] : P3.pose(x, 'ruine', c.x, GY - W * .018, W * .07, W * .05)) return; if (c.alive) { x.fillStyle = '#6ad0ff'; [[-.04, .05, .022], [-.012, .075, .024], [.016, .04, .02]].forEach(([o, h, w]) => x.fillRect(c.x + o * W, GY - h * W, w * W, h * W)); x.fillStyle = '#ffe48a'; x.fillRect(c.x - .006 * W, GY - .06 * W, .006 * W, .006 * W); }
          else { x.fillStyle = '#5a4a6a'; x.beginPath(); x.moveTo(c.x - .04 * W, GY); x.lineTo(c.x - .01 * W, GY - .02 * W); x.lineTo(c.x + .03 * W, GY); x.fill(); } });
        if (!P3.pose(x, 'canon', BX, GY - W * .04, W * .11)) { x.fillStyle = '#f6c82a'; x.beginPath(); x.moveTo(BX - W * .035, GY); x.lineTo(BX, GY - H * .045); x.lineTo(BX + W * .035, GY); x.fill(); }
        ms.forEach(m => { x.strokeStyle = '#ff5a4a88'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(m.sx, m.sy); x.lineTo(m.x, m.y); x.stroke(); if (P3.pose(x, 'meteore', m.x, m.y, W * .045, W * .045, { ang: m.y * .03 })) return; x.fillStyle = '#fff'; x.beginPath(); x.arc(m.x, m.y, 2.5, 0, TAU); x.fill(); });
        shots.forEach(s => { x.strokeStyle = '#6aff9a'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(BX, GY - H * .03); x.lineTo(s.x, s.y); x.stroke(); x.strokeStyle = '#6aff9a88'; x.beginPath(); x.moveTo(s.tx - 5, s.ty - 5); x.lineTo(s.tx + 5, s.ty + 5); x.moveTo(s.tx + 5, s.ty - 5); x.lineTo(s.tx - 5, s.ty + 5); x.stroke(); });
        boom.forEach(b => { if (!(b.r > 0)) return; const g = x.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.r); g.addColorStop(0, '#fff'); g.addColorStop(.4, b.foe ? '#ff7a3a' : '#ffd04a'); g.addColorStop(1, b.foe ? '#ff3a3a00' : '#ff7a3a00'); x.fillStyle = g; x.beginPath(); x.arc(b.x, b.y, b.r, 0, TAU); x.fill(); });
        parts.forEach(p => { x.globalAlpha = Math.max(0, p.t / .6); x.fillStyle = p.c; x.fillRect(p.x, p.y, 3, 3); }); x.globalAlpha = 1;
        k.stat(`${u('score')} <b>${score}</b> · ${X(S.wave)} <b>${wave}</b> · ${X(S.ammo)} <b>${ammo}</b>`); });
    } });

  // ================= Saut des couleurs =================
  const CO = ['#32e0c4', '#ff4f8b', '#ffd23f', '#8c5cff'];
  add({ id: 'colorjump', c: ['#ff4f8b', '#32e0c4'], name: T('Saut des couleurs', 'Colour Jump', 'Nhảy màu'), best: 'high',
    help: T('Touche l’écran pour faire sauter la balle. Elle ne peut traverser les anneaux qui tournent que par la partie de sa couleur. En passant sur une pastille multicolore, la balle change de couleur. Si elle tombe en bas de l’écran ou touche une autre couleur, c’est fini.',
      'Tap the screen to make the ball jump. It can only pass through the spinning rings where they match its colour. Crossing a multicoloured disc changes the ball’s colour. If it falls off the bottom or touches another colour, the game ends.',
      'Chạm màn hình để quả bóng nhảy lên. Bóng chỉ đi xuyên qua vòng xoay ở đoạn cùng màu với nó. Đi qua viên tròn nhiều màu thì bóng đổi màu. Rơi xuống đáy màn hình hoặc chạm màu khác là thua.'),
    icon: '<rect x="6" y="6" width="88" height="88" rx="14" fill="#1a1626"/>' + CO.map((c, i) => { const a0 = i * Math.PI / 2 - .05, a1 = a0 + Math.PI / 2 - .1, r = 28; return `<path d="M${50 + r * Math.cos(a0)} ${42 + r * Math.sin(a0)}A${r} ${r} 0 0 1 ${50 + r * Math.cos(a1)} ${42 + r * Math.sin(a1)}" stroke="${c}" stroke-width="8" fill="none"/>`; }).join('') + '<circle cx="50" cy="82" r="7" fill="#ff4f8b"/>',
    init(k) {
      const { cv, x, W, H } = canvas(k, 1.6, 420), R = W * .27, TH = W * .045, BR = W * .03, GAP = H * .62, G = H * 2.3, JV = -H * .85;
      let by = H * .8, vy = 0, col = rnd(4), cam = 0, started = false, over = false, score = 0, nextY = H * .8 - GAP * .75, ob = [], sw = [], parts = [];
      const spawn = () => { const n = ob.length; ob.push({ y: nextY, rot: Math.random() * TAU, sp: (1 + Math.min(1.6, n * .07)) * (Math.random() < .5 ? -1 : 1), done: false }); sw.push({ y: nextY - GAP / 2, used: false }); nextY -= GAP; };
      for (let i = 0; i < 4; i++) spawn();
      const die = m => { if (over) return; over = true; for (let i = 0; i < 24; i++) { const a = Math.random() * TAU, v = W * (.2 + Math.random() * .5); parts.push({ x: W / 2, y: by, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: .8, c: CO[i % 4] }); }
        beep(150, .35, 'sawtooth', .06); k.high(score); k.later(() => k.end(false, `${m} · ${u('score')} ${score}`), 900); };
      const jump = () => { if (over || k.busy()) return; started = true; vy = JV; beep(620, .04, 'triangle', .03); };
      k.on(cv, 'pointerdown', e => { e.preventDefault(); jump(); });
      k.key(e => { if (e.key === ' ' || e.key === 'ArrowUp') { e.preventDefault(); jump(); } });
      const segAt = (o, a) => Math.floor((((a - o.rot) % TAU) + TAU) % TAU / (TAU / 4)) % 4;
      const step = dt => { ob.forEach(o => { o.rot += o.sp * dt; }); if (!started) return;
        vy += G * dt; by += vy * dt; cam = Math.min(cam, by - H * .45); while (nextY > cam - H) spawn();
        sw.forEach(s => { if (!s.used && Math.abs(by - s.y) < BR + W * .03) { s.used = true; let c; do c = rnd(4); while (c === col); col = c; beep(900, .08, 'triangle', .04); } });
        for (const o of ob) { const dy = by - o.y;
          for (const [edge, ang] of [[-R, -Math.PI / 2], [R, Math.PI / 2]]) if (Math.abs(dy - edge) < TH / 2 + BR * .8 && segAt(o, ang) !== col) return die(X(S.wrongCol));
          if (!o.done && by < o.y - R - TH) { o.done = true; score++; beep(760, .05, 'triangle', .03); } }
        if (by - cam > H + BR) return die(X(S.fell));
        ob = ob.filter(o => o.y - cam < H * 2); sw = sw.filter(s => s.y - cam < H * 2); };
      loop(k, dt => { if (!over && !k.busy()) step(dt);
        parts.forEach(p => { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += G * .3 * dt; p.t -= dt; }); parts = parts.filter(p => p.t > 0);
        x.fillStyle = '#1a1626'; x.fillRect(0, 0, W, H); { const o = ((cam % (W * .25)) + W * .25) % (W * .25); Fonds.pose(x, 'encre', 0, -o + W * 1.5, W, H); Fonds.pose(x, 'encre', 0, -o, W, H); }
        ob.forEach(o => { const y = o.y - cam; if (y < -R * 2 || y > H + R * 2) return; x.lineWidth = TH; x.lineCap = 'butt';
          for (let i = 0; i < 4; i++) { x.strokeStyle = CO[i]; x.beginPath(); x.arc(W / 2, y, R, o.rot + i * TAU / 4, o.rot + (i + 1) * TAU / 4); x.stroke(); } const lw = x.lineWidth; x.lineWidth = lw * .22; x.strokeStyle = '#ffffff8c'; x.beginPath(); x.arc(W / 2, y, R + lw * .2, Math.PI * 1.05, Math.PI * 1.75); x.stroke(); x.strokeStyle = '#0004'; x.beginPath(); x.arc(W / 2, y, R + lw * .36, .1, Math.PI * .9); x.stroke(); x.lineWidth = lw; });
        sw.forEach(s => { if (s.used) return; const y = s.y - cam; for (let i = 0; i < 4; i++) { x.fillStyle = CO[i]; x.beginPath(); x.moveTo(W / 2, y); x.arc(W / 2, y, W * .035, i * TAU / 4, (i + 1) * TAU / 4); x.fill(); } });
        if (!over && !P3.bille(x, W / 2, by - cam, BR * 1.05, CO[col])) { x.fillStyle = CO[col]; x.beginPath(); x.arc(W / 2, by - cam, BR, 0, TAU); x.fill(); }
        parts.forEach(p => { x.globalAlpha = Math.max(0, p.t / .8); x.fillStyle = p.c; x.beginPath(); x.arc(p.x, p.y - cam, 3, 0, TAU); x.fill(); }); x.globalAlpha = 1;
        x.fillStyle = '#fff'; x.font = `800 ${Math.round(W * .09)}px Be Vietnam Pro, Segoe UI, system-ui, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'top'; x.fillText(score, W / 2, H * .03);
        if (!started) { x.font = `600 ${Math.round(W * .045)}px Be Vietnam Pro, Segoe UI, system-ui, sans-serif`; x.fillStyle = '#fffc'; x.fillText(X(S.tapJump), W / 2, H * .9); }
        k.stat(`${u('score')} <b>${score}</b>`); });
    } });

  // ================= Tir à l'arc =================
  const RC = ['#fff', '#fff', '#2a2a2a', '#2a2a2a', '#3a8ae8', '#3a8ae8', '#e8403a', '#e8403a', '#f6c82a', '#f6c82a'];
  add({ id: 'archery', c: ['#f6c82a', '#e8403a'], name: T('Tir à l’arc', 'Archery', 'Bắn cung'), best: 'high',
    help: T('Pose le doigt sur l’écran : le viseur apparaît juste au-dessus. Déplace-le, puis lâche pour tirer. Le viseur tremble : il se calme si tu tiens un instant, mais tremble de plus en plus si tu attends trop. Le vent pousse la flèche : vise un peu de l’autre côté. 10 flèches, 10 points au centre.',
      'Put your finger on the screen: the sight appears just above it. Move it, then let go to shoot. The sight wobbles: it steadies if you hold for a moment, but shakes more and more if you wait too long. The wind pushes the arrow: aim a little to the other side. 10 arrows, 10 points in the middle.',
      'Đặt ngón tay lên màn hình: tâm ngắm hiện ngay phía trên. Di chuyển rồi thả tay để bắn. Tâm ngắm rung: giữ một lúc thì đỡ rung, nhưng chờ lâu quá lại rung mạnh hơn. Gió đẩy mũi tên lệch: hãy ngắm lệch về phía ngược lại một chút. 10 mũi tên, trúng hồng tâm được 10 điểm.'),
    icon: '<rect x="6" y="6" width="88" height="88" rx="14" fill="#8ad0ff"/><rect x="6" y="70" width="88" height="24" fill="#5ab05a"/>' + [40, 32, 24, 16, 8].map((r, i) => `<circle cx="50" cy="46" r="${r}" fill="${['#fff', '#2a2a2a', '#3a8ae8', '#e8403a', '#f6c82a'][i]}"/>`).join('') + '<path d="M50 46L84 80" stroke="#6a4a2a" stroke-width="3"/><path d="M80 76l8 2-2 8z" fill="#e8403a"/>',
    init(k) {
      const { cv, x, W, H, pt } = canvas(k, 1.25, 460), CX = W / 2, CY = H * .42, TRr = W * .36;
      let arrows = 10, score = 0, hits = [], hold = false, ht = 0, ax = CX, ay = CY, wind = 0, fly = null, over = false, t = 0, pop = null;
      const newWind = () => { wind = (Math.random() * 2 - 1) * (.3 + (10 - arrows) * .07); };
      const sway = () => { const amp = W * clamp(ht < 1.4 ? .05 - ht * .027 : .012 + (ht - 1.4) * .05, .012, .1); return [Math.sin(t * 2.1) * amp + Math.sin(t * 3.7 + 1) * amp * .5, Math.cos(t * 1.7) * amp + Math.sin(t * 2.9) * amp * .4]; };
      const aimAt = e => { const [px, py] = pt(e); ax = px; ay = py - H * .13; };
      k.on(cv, 'pointerdown', e => { e.preventDefault(); if (over || fly || k.busy()) return; hold = true; ht = 0; aimAt(e); });
      k.on(window, 'pointermove', e => { if (hold) aimAt(e); });
      k.on(window, 'pointerup', () => { if (!hold) return; hold = false; const [sx, sy] = sway(), lx = ax + sx + wind * W * .09, ly = ay + sy + W * .01;
        fly = { x1: lx, y1: ly, t: 0 }; beep(300, .12, 'triangle', .04); });
      newWind();
      loop(k, dt => { t += dt; if (hold) ht += dt;
        if (fly && !k.busy()) { fly.t += dt / .35; if (fly.t >= 1) { const d = Math.hypot(fly.x1 - CX, fly.y1 - CY), p = d < TRr ? 10 - Math.floor(d / (TRr / 10)) : 0;
          hits.push([fly.x1, fly.y1]); score += p; arrows--; pop = { s: p ? `+${p}` : X(S.miss), t: 1, x: fly.x1, y: fly.y1 }; beep(p >= 9 ? 880 : p ? 520 : 160, .12, 'triangle', .05); fly = null; newWind();
          if (!arrows) { over = true; k.high(score); k.later(() => k.end(true, `${u('score')} ${score} / 100`), 900); } } }
        if (pop) { pop.t -= dt; if (pop.t <= 0) pop = null; }
        if (!Fonds.pose(x, 'arc', 0, 0, W, H)) { const bg = x.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#8ad0ff'); bg.addColorStop(.75, '#cdeeff'); x.fillStyle = bg; x.fillRect(0, 0, W, H); x.fillStyle = '#5ab05a'; x.fillRect(0, H * .78, W, H * .22);
        x.fillStyle = '#8a6a3a'; x.fillRect(CX - W * .02, CY + TRr * .8, W * .04, H * .78 - CY - TRr * .8); }
        if (!P3.pose(x, 'tir', CX, CY, TRr * 2, TRr * 2)) for (let i = 0; i < 10; i++) { x.fillStyle = RC[i]; x.beginPath(); x.arc(CX, CY, TRr * (10 - i) / 10, 0, TAU); x.fill(); x.strokeStyle = i === 2 || i === 3 ? '#fff6' : '#0003'; x.lineWidth = 1; x.stroke(); }
        hits.forEach(([hx, hy]) => { x.fillStyle = '#4a2a1a'; x.beginPath(); x.arc(hx, hy, 3.5, 0, TAU); x.fill(); x.strokeStyle = '#e8403a'; x.lineWidth = 2; x.beginPath(); x.moveTo(hx, hy); x.lineTo(hx + 7, hy + 7); x.stroke(); });
        if (fly) { const p = fly.t, sx = CX + (fly.x1 - CX) * p, sy = H * 1.02 + (fly.y1 - H * 1.02) * p, len = W * .12 * (1 - p * .7); x.strokeStyle = '#6a4a2a'; x.lineWidth = 3; x.beginPath(); x.moveTo(sx, sy); x.lineTo(sx + (CX - fly.x1) * .05, sy + len); x.stroke(); }
        if (hold) { const [sx, sy] = sway(), cx = ax + sx, cy = ay + sy, r = W * .045; x.strokeStyle = '#1a1a24'; x.lineWidth = 2; x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.moveTo(cx - r * 1.5, cy); x.lineTo(cx + r * 1.5, cy); x.moveTo(cx, cy - r * 1.5); x.lineTo(cx, cy + r * 1.5); x.stroke(); }
        x.fillStyle = '#1a1a24'; x.font = `700 ${Math.round(W * .045)}px Be Vietnam Pro, Segoe UI, system-ui, sans-serif`; x.textAlign = 'left'; x.textBaseline = 'top';
        x.fillText(`${X(S.wind)} ${wind < 0 ? '←' : '→'} ${Math.abs(wind * 10).toFixed(1)}`, W * .04, H * .03);
        x.textAlign = 'right'; x.fillText(`🏹 ${arrows}`, W * .96, H * .03);
        if (!hold && !fly && !over) { x.textAlign = 'center'; x.fillStyle = '#1a1a24cc'; x.font = `600 ${Math.round(W * .04)}px Be Vietnam Pro, Segoe UI, system-ui, sans-serif`; x.fillText(X(S.aimHelp), W / 2, H * .9); }
        if (pop) { x.globalAlpha = Math.min(1, pop.t * 2); x.fillStyle = '#fff'; x.strokeStyle = '#1a1a24'; x.lineWidth = 4; x.textAlign = 'center'; x.font = `800 ${Math.round(W * .08)}px Be Vietnam Pro, Segoe UI, system-ui, sans-serif`; x.strokeText(pop.s, pop.x, pop.y - W * .1); x.fillText(pop.s, pop.x, pop.y - W * .1); x.globalAlpha = 1; }
        k.stat(`${u('score')} <b>${score}</b> · ${X(S.arrows)} <b>${arrows}</b>`); });
    } });
})();
