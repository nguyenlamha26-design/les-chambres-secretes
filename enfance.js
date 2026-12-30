// Jeux d'enfance du Vietnam : versions jouables (seul contre l'ordinateur) des jeux de cour et de village.
// Les comptines citées (Chi chi chành chành, Rồng rắn lên mây…) sont des comptines populaires de tradition orale.
(() => {
  'use strict';
  // Pièces 3D (pieces.js) ; sans elles, chaque jeu garde son ancien dessin
  const P3 = window.Pieces || { pose: () => false, dalle: () => false, sol: () => false, bois: () => false, poseEmo: () => false, bille: () => false, url: () => '', emo: e => e, charge() {} }, emo = P3.emo;
  const A = window.Arcade; if (!A || !A.kit) return;
  const { add, T, X, u, esc, store, click, beep, rnd, shuffle, lang } = A.kit;
  const $ = s => document.querySelector(s);
  const S = {
    you: T('Toi', 'You', 'Bạn'), cpu: T('Ordi', 'CPU', 'Máy'),
    reseed: T('{x} n’a plus de pions : 5 pions reposés depuis sa réserve', '{x} has no stones left: 5 stones put back from the reserve', '{x} hết quân: rải lại 5 quân từ phần đã ăn'),
    endQuan: T('Hết quan, tàn dân : on ramasse les pions', 'Both mandarins taken: the rest is collected', 'Hết quan, tàn dân, thu quân, kéo về'),
    endSeed: T('Plus de pions à reposer', 'No stones left to sow', 'Không còn quân để rải'),
    pickDir: T('Semer', 'Sow', 'Rải'),
    ottReady: T('Choisis ta main', 'Choose your hand', 'Chọn tay của bạn'),
    tie: T('Égalité, on rejoue !', 'Tie, again!', 'Hòa, chơi lại!'), youRound: T('Point pour toi !', 'Your point!', 'Bạn thắng ván này!'), cpuRound: T('Point pour l’ordi', 'Point to the computer', 'Máy thắng ván này'),
    firstTo: T('Le premier à 3 points gagne', 'First to 3 points wins', 'Ai được 3 điểm trước sẽ thắng'),
    hold: T('Pose ton doigt sur la paume et garde-le appuyé', 'Put your finger on the palm and keep it pressed', 'Đặt ngón tay vào lòng bàn tay và giữ nguyên'),
    early: T('Trop tôt ! Tu as retiré ton doigt avant « ập »', 'Too early! You pulled out before “ập”', 'Rút tay sớm quá!'),
    caught: T('Attrapé !', 'Caught!', 'Bị bắt rồi!'), escaped: T('Ouf, échappé !', 'Phew, escaped!', 'Thoát rồi!'),
    rounds: T('Manches', 'Rounds', 'Vòng'), lives: T('Vies', 'Lives', 'Mạng'),
    toss: T('Lancer la balle', 'Toss the ball', 'Tung bóng'), notEnough: T('Pas assez de baguettes ramassées !', 'Not enough sticks picked up!', 'Chưa nhặt đủ que!'),
    dropped: T('La balle est tombée !', 'The ball dropped!', 'Rơi bóng rồi!'), notYet: T('Attends le rebond !', 'Wait for the bounce!', 'Chờ bóng nảy đã!'),
    stage: T('Chuyền {n}', 'Chuyền {n}', 'Chuyền {n}'), pick: T('Ramasse {n} baguette(s), puis rattrape la balle après le rebond', 'Pick up {n} stick(s), then catch the ball after the bounce', 'Nhặt {n} que, rồi bắt bóng sau khi nảy'),
    kiteStart: T('Appuie et garde appuyé pour tirer sur la ficelle', 'Press and hold to pull the string', 'Nhấn giữ để kéo dây'),
    snap: T('La ficelle a cassé !', 'The string snapped!', 'Đứt dây rồi!'), fell: T('Le cerf-volant est tombé !', 'The kite fell!', 'Diều rơi rồi!'),
    wind: T('Vent', 'Wind', 'Gió'), tension: T('Tension', 'Tension', 'Độ căng'),
    counting: T('Je compte…', 'Counting…', 'Đếm nào…'), seek: T('Prêt ou pas, j’arrive !', 'Ready or not, here I come!', 'Đi tìm đây!'),
    found: T('Trouvé : {x} !', 'Found {x}!', 'Tìm thấy {x} rồi!'), nobody: T('Personne ici', 'Nobody here', 'Không có ai'),
    home: T('Le temps est fini : les autres sont rentrés au but', 'Time’s up: the others got home', 'Hết giờ: các bạn đã về đích'),
    skip: T('Passer ▶', 'Skip ▶', 'Bỏ qua ▶'), chase: T('Protège la queue du dragon !', 'Protect the dragon’s tail!', 'Che cho khúc đuôi!'),
    tailCaught: T('Le médecin a attrapé la queue !', 'The doctor caught the tail!', 'Thầy thuốc bắt được khúc đuôi!'), roundWon: T('Manche tenue !', 'Round survived!', 'Giữ được đuôi!'),
    pull: T('TIRE !', 'PULL!', 'KÉO!'), perfect: T('Parfait !', 'Perfect!', 'Chuẩn!'), good: T('Bien', 'Good', 'Tốt'), miss: T('Raté', 'Off beat', 'Lệch nhịp'), spam: T('Trop vite !', 'Too fast!', 'Nhanh quá!'),
    ready: T('Un, deux, trois…', 'One, two, three…', 'Một, hai, ba…')
  };
  const L = (key, p) => { let s = X(S[key]); if (p) for (const n in p) s = s.split('{' + n + '}').join(p[n]); return s; };
  const who = p => X(p === 1 ? S.you : S.cpu);
  const canvas = (k, ratio, max = 560) => {
    const cv = k.add('canvas', 'kcv'), W = Math.max(260, Math.min(max, k.width() - 32)), H = Math.round(W * ratio);
    cv.width = W * 2; cv.height = H * 2; cv.style.width = W + 'px'; cv.style.height = H + 'px';
    const x = cv.getContext('2d'); x.setTransform(2, 0, 0, 2, 0, 0);
    const pt = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; };
    return { cv, x, W, H, pt };
  };
  const tally = id => store.get('mt-arc-' + id, { w: 0, l: 0, d: 0 });

  // ================= Ô ăn quan =================
  add({ id: 'oan', grp: 'kid', c: ['#f2c46a', '#a8642a'], wide: true, levels: true, duo: true, net: true, nets: [T('🔵 rangée du bas', '🔵 bottom row', '🔵 hàng dưới'), T('🔴 rangée du haut', '🔴 top row', '🔴 hàng trên')],
    name: T('Ô ăn quan', 'Ô ăn quan', 'Ô ăn quan'), sub: T('le jeu des mandarins', 'mandarin squares', ''),
    help: T('Chacun a 5 cases de 5 petits pions (toi : la rangée du bas). Aux deux bouts, les cases des mandarins (« quan ») contiennent un gros pion qui vaut 10 points. Touche une de tes cases puis un sens (◀ ou ▶ sous le plateau) : tu sèmes ses pions un par un dans ce sens. Après le dernier pion, regarde la case suivante : pleine, tu reprends ses pions et tu continues ; vide, tu manges la case d’après (et tu enchaînes si une case vide suit encore une case pleine) ; une case de mandarin ou deux cases vides : ton tour s’arrête. Si tes 5 cases sont vides, tu dois y reposer 5 pions de ce que tu as mangé. Quand les deux mandarins sont mangés, chacun ramasse les pions de sa rangée : le plus gros total gagne.',
      'Each player has 5 squares with 5 small stones (yours: the bottom row). At both ends, the mandarin squares (“quan”) hold a big stone worth 10 points. Tap one of your squares, then a direction (◀ or ▶ below the board): you sow its stones one by one in that direction. After the last stone, look at the next square: if it is full, pick up its stones and keep sowing; if it is empty, you capture the square after it (and chain again if another empty square is followed by a full one); a mandarin square or two empty squares end your turn. If your 5 squares are empty, you must put back 5 of the stones you captured. When both mandarins have been captured, each player collects the stones in their row: the highest total wins.',
      'Mỗi bên có 5 ô dân, mỗi ô 5 quân (bạn ở hàng dưới). Hai đầu là hai ô quan, mỗi ô có một quân quan tính 10 điểm. Chạm một ô của bạn rồi chọn hướng rải (◀ hoặc ▶ dưới bàn). Rải hết quân thì nhìn ô kế tiếp: có quân thì bốc lên rải tiếp; trống thì ăn ô sau nó (và ăn tiếp nếu lại gặp một ô trống rồi một ô có quân); gặp ô quan hoặc hai ô trống liền thì mất lượt. Nếu 5 ô dân của bạn đều trống, phải lấy 5 quân đã ăn để rải lại. Khi hai quan đều bị ăn hết thì hết quan, tàn dân, thu quân, kéo về: ai nhiều điểm hơn thì thắng.'),
    icon: '<rect x="4" y="30" width="92" height="44" rx="22" fill="#f6e2b0" stroke="#7a4a1a" stroke-width="3"/><path d="M26 30v44M74 30v44M26 52h48M42 30v44M58 30v44" stroke="#7a4a1a" stroke-width="2.5"/><ellipse cx="15" cy="52" rx="7" ry="9" fill="#5a3a2a"/><ellipse cx="85" cy="52" rx="7" ry="9" fill="#5a3a2a"/>' + [[32, 40], [36, 45], [50, 38], [48, 45], [66, 41], [32, 62], [52, 62], [64, 60], [68, 66], [36, 67]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="#3a2a1a"/>`).join(''),
    init(k) {
      const lvl = k.level(), rec = tally('oan'), duo = k.duo(), net = k.net(), myT = t => net ? t === net.me : (duo || t === 1), PN = p => (p === 1 ? '🔵 ' : '🔴 ') + (net && p === net.me ? u('you') : u(p === 1 ? 'p1' : 'p2'));
      let St = { b: [0, 5, 5, 5, 5, 5, 0, 5, 5, 5, 5, 5], q: [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0], bank: [0, 0, 0], qn: [0, 0, 0] };
      let turn = 1, busy = false, pick = -1, over = false, hl = -1, hand = 0, cap = -1;
      const own = p => p === 1 ? [1, 2, 3, 4, 5] : [7, 8, 9, 10, 11];
      const nxt = (i, d) => (i + d + 12) % 12;
      const has = (s, i) => s.b[i] > 0 || s.q[i] > 0;
      const pts = (s, p) => s.bank[p] + 10 * s.qn[p];
      const clone = s => ({ b: s.b.slice(), q: s.q.slice(), bank: s.bank.slice(), qn: s.qn.slice() });
      // Joue un coup complet ; avec rec, garde chaque étape pour l'animation.
      const sim = (s0, p, i, d, recd) => {
        const s = clone(s0), ev = [], snap = (h, hd, c) => { if (recd) ev.push({ s: clone(s), h, hand: hd, cap: c }); };
        let hd = s.b[i], pos = i; s.b[i] = 0; snap(i, hd);
        for (let guard = 0; guard < 400; guard++) {
          while (hd > 0) { pos = nxt(pos, d); s.b[pos]++; hd--; snap(pos, hd); }
          const n1 = nxt(pos, d);
          if (n1 === 0 || n1 === 6) break;
          if (s.b[n1] > 0) { hd = s.b[n1]; s.b[n1] = 0; pos = n1; snap(n1, hd); continue; }
          let gap = n1;
          for (let g2 = 0; g2 < 12; g2++) {
            const tgt = nxt(gap, d); if (!has(s, tgt)) break;
            s.bank[p] += s.b[tgt]; s.b[tgt] = 0; if (s.q[tgt]) { s.qn[p] += s.q[tgt]; s.q[tgt] = 0; }
            snap(tgt, 0, true);
            gap = nxt(tgt, d); if (has(s, gap)) break;
          }
          break;
        }
        return { s, ev };
      };
      const moves = (s, p) => own(p).filter(i => s.b[i] > 0).flatMap(i => [[i, 1], [i, -1]]);
      const gain = (s, p, m) => { const r = sim(s, p, m[0], m[1]); return [r.s, pts(r.s, p) - pts(s, p)]; };
      const cpuPick = () => {
        const ms = moves(St, 2); if (lvl === 0 && Math.random() < .55) return ms[rnd(ms.length)];
        let best = ms[0], bv = -1e9;
        for (const m of ms) { const [s1, g] = gain(St, 2, m); let v = g;
          if (lvl === 2) { let worst = 0; for (const o of moves(s1, 1)) worst = Math.max(worst, gain(s1, 1, o)[1]); v = g - worst * .9; }
          v += Math.random() * .6; if (v > bv) { bv = v; best = m; } }
        return best;
      };
      const box = k.add('div', 'oan'), dirs = k.add('div', 'arcrow oandir');
      dirs.innerHTML = `<button class="abtn gold" data-d="-1">◀ ${esc(L('pickDir'))}</button><button class="abtn gold" data-d="1">${esc(L('pickDir'))} ▶</button>`;
      // Pour la rangée du haut, l'ordre des cases est inversé à l'écran : ◀ et ▶ gardent leur sens visuel
      const go = (i, d) => { if (net) net.send({ i, d }); play(turn, i, d); };
      dirs.onclick = e => { const b = e.target.closest('[data-d]'); if (!b || busy || over || !myT(turn) || pick < 0) return; const i = pick; pick = -1; click(); go(i, turn === 2 ? -b.dataset.d : +b.dataset.d); };
      if (net) net.on(m => { if (busy || over || myT(turn)) return false; play(turn, m.i, m.d); });
      const dots = (n, i) => { let h = ''; const m = Math.min(n, 24); for (let j = 0; j < m; j++) { const a = i * 1.7 + j * 2.39996, r = 6 + 30 * Math.sqrt((j + .5) / Math.max(m, 7)); h += `<i style="left:${50 + r * Math.cos(a)}%;top:${50 + r * .8 * Math.sin(a)}%"></i>`; } return h; };
      const render = () => {
        box.innerHTML = [...Array(12).keys()].map(i => {
          const quan = i === 0 || i === 6, mine = i >= 1 && i <= 5, area = quan ? `grid-row:1/3;grid-column:${i === 0 ? 1 : 7}` : mine ? `grid-row:2;grid-column:${i + 1}` : `grid-row:1;grid-column:${13 - i}`;
          const can = own(turn).includes(i) && myT(turn) && !busy && !over && St.b[i] > 0;
          return `<button data-i="${i}" style="${area}" class="o${quan ? ' quan ' + (i === 0 ? 'ql' : 'qr') : mine ? ' me' : ' op'}${can ? ' can' : ''}${i === pick ? ' pk' : ''}${i === hl ? ' hl' : ''}${i === cap ? ' cap' : ''}">
            ${St.q[i] ? '<b class="big"></b>' : ''}<span class="st">${dots(St.b[i], i)}</span><em>${St.b[i]}</em></button>`; }).join('');
        dirs.hidden = pick < 0;
        k.stat(duo ? `🔵 <b>${pts(St, 1)}</b> · 🔴 <b>${pts(St, 2)}</b>` : `🧑 <b>${pts(St, 1)}</b> · 🤖 <b>${pts(St, 2)}</b>`);
        k.side(over ? '' : busy ? (hand ? `✋ ${hand}` : '…') : duo ? u('turnOf', { x: PN(turn) }) : turn === 1 ? u('yourTurn') : u('thinking'));
      };
      const finish = why => {
        over = true; [1, 2].forEach(p => own(p).forEach(i => { St.bank[p] += St.b[i]; St.b[i] = 0; })); render();
        const a = pts(St, 1), z = pts(St, 2);
        if (duo) return k.end(a === z ? null : true, `${why} · ${a} – ${z} · ${a === z ? u('draw') : u('winsP', { x: PN(a > z ? 1 : 2) })}`);
        if (a > z) rec.w++; else if (a < z) rec.l++; else rec.d++; store.set('mt-arc-oan', rec);
        k.end(a > z ? true : a < z ? false : null, `${why} · ${a} – ${z} · ${u('wins')} ${rec.w}/${rec.w + rec.l + rec.d}`);
      };
      const after = p => {
        if (!has(St, 0) && !has(St, 6)) return finish(L('endQuan'));
        const o = 3 - p; turn = o;
        if (own(o).every(i => !St.b[i])) {
          if (St.bank[o] >= 5) { St.bank[o] -= 5; own(o).forEach(i => { St.b[i] = 1; }); k.toast(L('reseed', { x: duo ? PN(o) : who(o) })); }
          else return finish(L('endSeed'));
        }
        render();
        if (o === 2 && !duo) k.later(() => { const m = cpuPick(); play(2, m[0], m[1]); }, 700);
      };
      const play = (p, i, d) => {
        busy = true; const r = sim(St, p, i, d, true); let n = 0;
        const step = () => {
          if (n >= r.ev.length) { St = r.s; hl = -1; cap = -1; hand = 0; busy = false; return after(p); }
          const e = r.ev[n++]; St = e.s; hl = e.h; hand = e.hand; cap = e.cap ? e.h : -1;
          beep(e.cap ? 880 : 260 + (n % 6) * 35, e.cap ? .14 : .03, e.cap ? 'triangle' : 'sine', .035); render();
          k.later(step, e.cap ? 560 : 210);
        };
        step();
      };
      box.onclick = e => {
        if (busy || over || !myT(turn)) return;
        const c = e.target.closest('[data-i]'); if (!c) return; const i = +c.dataset.i;
        if (!own(turn).includes(i) || !St.b[i]) { pick = -1; return render(); }
        pick = pick === i ? -1 : i; click(); render();
      };
      k.key(e => { if (busy || over || !myT(turn)) return; const sq = turn === 1 ? +e.key : 12 - +e.key; if (/^[1-5]$/.test(e.key) && St.b[sq]) { pick = sq; render(); }
        else if (pick >= 0 && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) { e.preventDefault(); const i = pick, d = e.key === 'ArrowLeft' ? -1 : 1; pick = -1; go(i, turn === 2 ? -d : d); } });
      render();
    } });

  // ================= Oẳn tù tì =================
  const HANDS = [{ e: '✊', n: T('Pierre', 'Rock', 'Búa'), v: 'búa' }, { e: '✋', n: T('Feuille', 'Paper', 'Bao'), v: 'bao' }, { e: '✌️', n: T('Ciseaux', 'Scissors', 'Kéo'), v: 'kéo' }];
  const mainSeul = e => window.Pieces ? `<img class="p3d" src="decors3d/pieces/main${{ '✊': 'bua', '✋': 'bao', '✌️': 'keo' }[e]}.webp" alt="${e}">` : e;
  const beats = (a, b) => (a === 0 && b === 2) || (a === 1 && b === 0) || (a === 2 && b === 1);
  add({ id: 'ott', grp: 'kid', c: ['#ff9a6a', '#d0402a'], levels: true, best: 'high', fmt: v => `${v} 🔥`,
    name: T('Oẳn tù tì', 'Oẳn tù tì', 'Oẳn tù tì'), sub: T('pierre-feuille-ciseaux', 'rock-paper-scissors', 'búa – bao – kéo'),
    help: T('Choisis ta main, puis tout le monde chante « Oẳn tù tì, ra cái gì, ra cái này ! » et montre sa main. La pierre (búa) casse les ciseaux, la feuille (bao) enveloppe la pierre, les ciseaux (kéo) coupent la feuille. Le premier à 3 points gagne. Attention : en moyen et difficile, l’ordinateur repère tes habitudes.', 'Choose your hand, then everyone sings “Oẳn tù tì, ra cái gì, ra cái này!” and shows their hand. Rock (búa) breaks scissors, paper (bao) wraps rock, scissors (kéo) cut paper. First to 3 points wins. Careful: on medium and hard, the computer learns your habits.', 'Chọn tay, rồi cùng hô “Oẳn tù tì, ra cái gì, ra cái này!” và ra tay. Búa đập kéo, bao bọc búa, kéo cắt bao. Ai được 3 điểm trước thì thắng. Cẩn thận: ở mức vừa và khó, máy sẽ đoán thói quen của bạn.'),
    icon: '<circle cx="50" cy="50" r="40" fill="#fff3e0"/><text x="30" y="46" font-size="30" text-anchor="middle">✊</text><text x="70" y="46" font-size="30" text-anchor="middle">✋</text><text x="50" y="84" font-size="30" text-anchor="middle">✌️</text>',
    init(k) {
      const lvl = k.level(); let me = 0, cp = 0, busy = false; const hist = [];
      const stage = k.add('div', 'ott');
      stage.innerHTML = `<div class="ottside cpu"><span class="oface" id="oF2"></span><small>🤖 ${esc(X(S.cpu))}</small><span class="hw"><span class="hand" id="oCpu">${mainSeul('✊')}</span></span></div>
        <div class="ottmid"><p class="chant" id="oChant">${esc(L('ottReady'))}</p><p class="res" id="oRes">${esc(L('firstTo'))}</p></div>
        <div class="ottside you"><span class="hw"><span class="hand" id="oMe">${mainSeul('✊')}</span></span><small>🧑 ${esc(X(S.you))}</small><span class="oface" id="oF1"></span></div>`;
      const mine = (a, b) => { if (!window.Ames || !Ames.pret('linh', 'tom')) return false; $('#oF1').innerHTML = Ames.vignette('linh', a, 92); $('#oF2').innerHTML = Ames.vignette('tom', b, 92); return true; }; if (!mine('neutre', 'neutre')) k.later(() => mine('neutre', 'neutre'), 700);
      const pad = k.add('div', 'ottpad');
      pad.innerHTML = HANDS.map((h, i) => `<button data-h="${i}"><span>${mainSeul(h.e)}</span><b>${esc(X(h.n))}</b>${lang() !== 'vi' ? `<small>${h.v}</small>` : ''}</button>`).join('');
      const stat = () => k.stat(`🧑 <b>${me}</b> – <b>${cp}</b> 🤖`);
      const cpuChoice = () => {
        if (lvl === 0 || hist.length < 2) return rnd(3);
        const last = hist[hist.length - 1], cnt = [0, 0, 0];
        for (let i = 1; i < hist.length; i++) if (hist[i - 1] === last) cnt[hist[i]] += 1;
        hist.forEach(h => { cnt[h] += .3; });
        const pred = cnt.indexOf(Math.max(...cnt));
        return Math.random() < (lvl === 1 ? .5 : .72) ? (pred + 1) % 3 : rnd(3);
      };
      pad.onclick = e => {
        const b = e.target.closest('[data-h]'); if (!b || busy) return; busy = true; pad.classList.add('off');
        const h = +b.dataset.h, c = cpuChoice(); hist.push(h);
        $('#oMe').innerHTML = $('#oCpu').innerHTML = mainSeul('✊'); $('#oRes').textContent = ''; stage.classList.add('shake'); mine('concentre', 'concentre');
        ['Oẳn tù tì!', 'Ra cái gì?', 'Ra cái này!'].forEach((w, n) => k.later(() => { $('#oChant').textContent = w; beep(420 + n * 130, .09, 'square', .04); }, n * 430));
        k.later(() => {
          stage.classList.remove('shake'); $('#oMe').innerHTML = mainSeul(HANDS[h].e); $('#oCpu').innerHTML = mainSeul(HANDS[c].e);
          let msg; if (h === c) msg = L('tie'); else if (beats(h, c)) { me++; msg = L('youRound'); beep(760, .12, 'triangle', .05); } else { cp++; msg = L('cpuRound'); beep(200, .15, 'sawtooth', .04); }
          $('#oRes').innerHTML = `${HANDS[h].e} ${esc(X(HANDS[h].n))} <b>${h === c ? '=' : beats(h, c) ? '›' : '‹'}</b> ${esc(X(HANDS[c].n))} ${HANDS[c].e}<br><strong>${esc(msg)}</strong>`;
          h === c ? mine('surprise', 'surprise') : beats(h, c) ? mine('joie', 'triste') : mine('triste', 'joie');
          stat(); busy = false; pad.classList.remove('off');
          if (me === 3 || cp === 3) {
            busy = true; const st = me === 3 ? store.get('mt-arc-ott-s', 0) + 1 : 0; store.set('mt-arc-ott-s', st); if (st) k.high(st);
            k.end(me === 3, `${me} – ${cp} · ${u('streak')} ${st}`);
          }
        }, 3 * 430 + 120);
      };
      k.key(e => { const i = { 1: 0, 2: 1, 3: 2 }[e.key]; if (i != null) pad.querySelectorAll('button')[i].click(); });
      stat(); k.side(u('streak') + ' <b>' + store.get('mt-arc-ott-s', 0) + '</b>');
    } });

  // ================= Chi chi chành chành =================
  const CHI = [['Chi', 'chi', 'chành', 'chành'], ['Cái', 'đanh', 'thổi', 'lửa'], ['Con', 'ngựa', 'chết', 'trương'], ['Ba', 'vương', 'ngũ', 'đế'], ['Chấp', 'chế', 'đi', 'tìm']];
  add({ id: 'chichi', grp: 'kid', c: ['#ffd07a', '#e0782a'], best: 'high',
    name: T('Chi chi chành chành', 'Chi chi chành chành', 'Chi chi chành chành'), sub: T('attrape-doigt', 'finger catch', ''),
    help: T('Garde ton doigt posé sur la paume (doigt sur l’écran, ou barre d’espace enfoncée) pendant que la comptine se chante. Au mot « ập ! », la main se referme : retire ton doigt juste à temps ! Le retirer avant « ập » compte comme une faute, et le meneur fait parfois durer « ù à ù… » pour te piéger. Chaque manche va un peu plus vite. Trois vies.', 'Keep your finger on the palm (finger on the screen, or hold the space bar) while the rhyme is sung. On the word “ập!”, the hand snaps shut: pull your finger out just in time! Pulling out before “ập” is a fault, and the leader sometimes stretches “ù à ù…” to trick you. Each round is a little faster. Three lives.', 'Giữ ngón tay trong lòng bàn tay (chạm giữ màn hình, hoặc giữ phím cách) trong lúc hát đồng dao. Đến tiếng “ập!” bàn tay sẽ nắm lại: rút tay thật nhanh! Rút trước tiếng “ập” là phạm luật, và người cầm cái đôi khi kéo dài “ù à ù…” để lừa bạn. Mỗi vòng nhanh hơn một chút. Có ba mạng.'),
    icon: '<circle cx="50" cy="50" r="42" fill="#fff0d0"/><g fill="#f0b888" stroke="#b07040" stroke-width="2"><ellipse cx="50" cy="62" rx="22" ry="18"/><rect x="28" y="26" width="9" height="30" rx="4.5"/><rect x="39" y="18" width="9" height="34" rx="4.5"/><rect x="50" y="18" width="9" height="34" rx="4.5"/><rect x="61" y="24" width="9" height="30" rx="4.5"/><rect x="70" y="48" width="9" height="22" rx="4.5" transform="rotate(-40 74 60)"/></g><text x="52" y="72" font-size="22" text-anchor="middle">👇</text>',
    init(k) {
      let lives = 3, round = 0, state = 'wait', held = false, tok = 0, tAp = 0;
      const stage = k.add('div', 'chi');
      stage.innerHTML = `<div class="rhyme" id="cRh"></div>
        <div class="palm r3" id="cPalm"><img class="pa" src="decors3d/fonds/paume.webp" alt="" onerror="this.parentNode.classList.remove('r3')"><img class="pf" src="decors3d/fonds/paume-fermee.webp" alt=""><svg viewBox="0 0 200 200"><g class="fing">${[[44, 40, -16], [72, 22, -6], [102, 18, 4], [130, 28, 13]].map(([x, y, r]) => `<rect x="${x}" y="${y}" width="24" height="82" rx="12" transform="rotate(${r} ${x + 12} 120)"/>`).join('')}</g><rect class="thumb" x="150" y="96" width="24" height="64" rx="12" transform="rotate(-52 160 150)"/><ellipse cx="102" cy="138" rx="60" ry="48"/><path d="M70 130q30 16 64 0M74 150q28 10 54 0" fill="none" stroke="#c07a4a" stroke-width="3" stroke-linecap="round"/></svg><span class="finger">👇</span></div>
        <p class="chimsg" id="cMsg"></p>`;
      const palm = $('#cPalm'), msg = t => { $('#cMsg').textContent = t; };
      let words = [];
      const drawRhyme = cur => { let n = 0; $('#cRh').innerHTML = words.map(line => `<span class="cline">${line.map(w => { const j = n++; return `<i class="${j === cur ? 'on' : j < cur ? 'past' : ''}">${esc(w)}</i>`; }).join(' ')}</span>`).join(''); };
      const stat = () => { k.stat(`${X(S.rounds)} <b>${round}</b>`); k.side('❤️'.repeat(lives) + '🖤'.repeat(3 - lives)); };
      const setHeld = v => { held = v; palm.classList.toggle('held', v); };
      const close = () => palm.classList.add('closed');
      const result = (ok, text) => {
        state = 'res'; tok++; close();
        if (ok) { round++; k.high(round); beep(880, .12, 'triangle', .05); } else { lives--; beep(150, .3, 'sawtooth', .06); }
        msg(text); stat();
        if (!lives) return k.later(() => k.end(false, `${X(S.rounds)} : ${round}`), 700);
        k.later(() => { palm.classList.remove('closed'); state = 'wait'; msg(L('hold')); words = CHI; drawRhyme(-1); if (held) start(); }, 1500);
      };
      const start = () => {
        if (state !== 'wait' || !held) return; state = 'chant'; const my = ++tok; msg('');
        const fakes = round < 2 ? 0 : rnd(Math.min(3, 1 + (round >> 1)));
        let last = ['Ù', 'à', 'ù']; for (let i = 0; i < fakes; i++) last = last.concat(['…', 'ù', 'à', 'ù']);
        words = CHI.concat([last.concat(['ập!'])]);
        const flat = words.flat(), base = Math.max(200, 330 - round * 12);
        let t = 500;
        flat.forEach((w, n) => {
          const isAp = n === flat.length - 1;
          k.later(() => {
            if (tok !== my) return; drawRhyme(n);
            if (isAp) { tAp = performance.now(); state = 'snap'; beep(990, .08, 'square', .06); const win = Math.max(240, 620 - round * 30);
              k.later(() => { if (tok === my && state === 'snap') result(false, L('caught')); }, win); }
            else if (w !== '…') beep(w === 'ù' || w === 'Ù' || w === 'à' ? 330 : 520, .05, 'triangle', .03);
          }, t);
          t += (w === '…' ? base * (1.4 + Math.random()) : base * (.85 + Math.random() * .3)) + (n >= flat.length - 5 && Math.random() < .3 ? base * .8 : 0);
        });
      };
      const press = () => { if (held) return; setHeld(true); if (state === 'wait') k.later(start, 450); };
      const release = () => { if (!held) return; setHeld(false);
        if (state === 'chant') result(false, L('early'));
        else if (state === 'snap') result(true, `${L('escaped')} (${Math.round(performance.now() - tAp)} ms)`); };
      k.on(palm, 'pointerdown', e => { e.preventDefault(); press(); });
      k.on(window, 'pointerup', release); k.on(window, 'pointercancel', release);
      k.key(e => { if (e.key === ' ') { e.preventDefault(); if (!e.repeat) press(); } });
      k.keyup(e => { if (e.key === ' ') release(); });
      words = CHI; drawRhyme(-1); msg(L('hold')); stat();
    } });

  // ================= Chơi chuyền =================
  add({ id: 'chuyen', grp: 'kid', c: ['#9ad870', '#3a8a4a'], best: 'high', fmt: v => `Chuyền ${v}`,
    name: T('Chơi chuyền', 'Chơi chuyền', 'Chơi chuyền'), sub: T('les baguettes et la balle', 'sticks and ball', ''),
    help: T('Lance la balle, ramasse vite le bon nombre de baguettes sur la natte, puis rattrape la balle après son rebond (avant qu’elle ne retombe une seconde fois). « Chuyền 1 » : une baguette par lancer, « Chuyền 2 » : deux… Quand la natte est vide, on passe au chuyền suivant, jusqu’à 5. Trois vies.', 'Toss the ball, quickly pick up the right number of sticks from the mat, then catch the ball after its bounce (before it lands a second time). “Chuyền 1”: one stick per toss, “Chuyền 2”: two… When the mat is empty you move to the next chuyền, up to 5. Three lives.', 'Tung bóng, nhặt nhanh đúng số que trên chiếu, rồi bắt bóng sau khi bóng nảy (trước khi bóng rơi xuống lần nữa). Chuyền một: mỗi lần nhặt một que, chuyền hai: hai que… Nhặt hết que thì sang chuyền tiếp theo, đến chuyền năm. Có ba mạng.'),
    icon: '<rect x="8" y="40" width="84" height="52" rx="6" fill="#f0d898"/><path d="M8 52h84M8 64h84M8 76h84" stroke="#d8b868" stroke-width="2"/><g stroke="#8a5a2a" stroke-width="4" stroke-linecap="round"><path d="M20 82l26-18M30 86l30-8M52 70l30 12M58 84l26-22"/></g><circle cx="62" cy="22" r="12" fill="#e84a3a"/><circle cx="58" cy="18" r="4" fill="#fff8"/>',
    init(k) {
      const NS = 10; let tossNeed = 1, stage = 1, lives = 3, sticks = [], held = 0, picked = [], state = 'idle', t0 = 0;
      const sc = k.add('div', 'chuyen'), bar = k.add('div', 'arcrow');
      sc.innerHTML = '<div class="mat"></div><div class="pile" id="cvPile"></div><div class="shadow" id="cvSh"></div><button class="cball" id="cvBall" aria-label="ball"><i></i></button><p class="cvmsg" id="cvMsg"></p>';
      bar.innerHTML = `<button class="abtn gold" id="cvToss">🎾 ${esc(L('toss'))}</button>`;
      const ball = $('#cvBall'), sh = $('#cvSh'), msg = t => { $('#cvMsg').textContent = t; };
      const need = () => state === 'idle' ? Math.min(stage, sticks.filter(s => !s.taken).length) : tossNeed;
      const scatter = () => {
        sc.querySelectorAll('.que').forEach(e => e.remove()); sticks = [];
        for (let i = 0; i < NS; i++) { const s = { x: 12 + Math.random() * 64, y: 48 + Math.random() * 34, r: rnd(180), taken: false, el: document.createElement('button') };
          s.el.className = 'que'; s.el.innerHTML = '<i></i>'; s.el.style.cssText = `left:${s.x}%;top:${s.y}%;transform:translate(-50%,-50%) rotate(${s.r}deg)`; s.el.onpointerdown = e => { e.preventDefault(); take(s); }; sc.appendChild(s.el); sticks.push(s); }
      };
      const stat = () => { k.stat(`<b>${L('stage', { n: stage })}</b> · ${picked.length}/${need() || stage}`); k.side('❤️'.repeat(lives) + '🖤'.repeat(3 - lives)); $('#cvPile').textContent = held ? '🥢 × ' + held : ''; };
      const take = s => {
        sync(); if (s.taken || (state !== 'up' && state !== 'bounce')) return;
        if (picked.length >= need()) { beep(160, .05, 'square', .02); return; }
        s.taken = true; picked.push(s); s.el.classList.add('gone'); beep(640 + picked.length * 60, .04, 'triangle', .03); stat();
      };
      // Trajectoire : montée puis descente jusqu'à la natte (A), puis rebond (B).
      const geo = () => { const H = sc.clientHeight; return { hand: H * .82, mat: H * .74, topA: H * .74 - Math.min(250, H * .78), topB: H * .74 - H * .34 }; };
      const TA = () => Math.max(.78, 1.2 - stage * .07), TB = () => Math.max(.62, .95 - stage * .05);
      const ballY = t => { const g = geo(), a = TA(), b = TB();
        if (t < a) { const s = t / a, mid = g.topA; return (1 - s) * (1 - s) * g.hand + 2 * (1 - s) * s * (2 * mid - (g.hand + g.mat) / 2) + s * s * g.mat; }
        const s = Math.min(1, (t - a) / b); return g.mat - (g.mat - g.topB) * 4 * s * (1 - s); };
      const place = y => { ball.style.transform = `translate(-50%,${y - 28}px)`; const g = geo(), d = Math.max(0, Math.min(1, (g.mat - y) / (g.mat - g.topA))); sh.style.transform = `translate(-50%,0) scale(${1 - d * .6})`; sh.style.opacity = 1 - d * .7; };
      const fail = why => {
        state = 'idle'; lives--; beep(140, .3, 'sawtooth', .06); msg(why);
        picked.forEach(s => { s.taken = false; s.el.classList.remove('gone'); }); picked = []; place(geo().hand); stat();
        if (!lives) k.later(() => k.end(false, `${L('stage', { n: stage })}`), 500);
      };
      const toss = () => { if (state !== 'idle' || !lives) return; tossNeed = need(); state = 'up'; t0 = performance.now(); picked = []; msg(L('pick', { n: need() })); beep(500, .05, 'sine', .04); stat(); };
      const sync = () => { if (state === 'idle') return; const t = (performance.now() - t0) / 1000; if (state === 'up' && t >= TA()) { state = 'bounce'; beep(180, .06, 'triangle', .06); } if (state === 'bounce' && t >= TA() + TB()) { place(geo().mat); fail(L('dropped')); } };
      const catchBall = () => {
        const was = state; sync(); if (was !== 'idle' && state === 'idle') return;
        if (state === 'idle') return toss();
        if (state === 'up') { msg(L('notYet')); beep(200, .05, 'square', .02); return; }
        if (state !== 'bounce') return;
        if (picked.length < need()) return fail(L('notEnough'));
        state = 'idle'; held += picked.length; picked = []; beep(780, .08, 'triangle', .05); place(geo().hand);
        if (sticks.every(s => s.taken)) {
          if (stage >= 5) { stat(); k.high(5); return k.end(true, L('stage', { n: 5 }) + ' ✔'); }
          k.high(stage); stage++; held = 0; k.toast(L('stage', { n: stage })); scatter();
        }
        msg(''); stat();
      };
      k.frame(now => {
        if (state === 'idle') return; sync(); if (state !== 'idle') place(ballY((now - t0) / 1000));
      });
      ball.onpointerdown = e => { e.preventDefault(); catchBall(); };
      $('#cvToss').onclick = () => { click(); if (state === 'idle') toss(); else catchBall(); };
      k.key(e => { if (e.key === ' ') { e.preventDefault(); catchBall(); } });
      scatter(); place(geo().hand); stat(); msg(L('pick', { n: need() }));
    } });

  // ================= Thả diều =================
  add({ id: 'dieu', grp: 'kid', c: ['#7ac8ff', '#2a6ad0'], best: 'high', fmt: v => `${v} ⭐`,
    name: T('Thả diều', 'Thả diều', 'Thả diều'), sub: T('le cerf-volant', 'kite flying', ''),
    help: T('Garde appuyé (doigt, souris ou barre d’espace) pour tirer sur la ficelle : le cerf-volant monte, surtout quand le vent souffle fort. Relâche pour donner du mou : il redescend doucement. Mais tirer trop longtemps dans un vent fort fait monter la tension : si elle atteint le rouge, la ficelle casse ! Attrape les étoiles et évite les oiseaux (trois vies).', 'Hold (finger, mouse or space bar) to pull the string: the kite climbs, especially when the wind is strong. Let go to give slack: it drifts down gently. But pulling too long in a strong wind raises the tension: if it reaches red, the string snaps! Catch the stars and avoid the birds (three lives).', 'Nhấn giữ (ngón tay, chuột hoặc phím cách) để kéo dây: diều bay lên, nhất là khi gió mạnh. Thả ra để nới dây: diều từ từ hạ xuống. Nhưng kéo lâu trong gió mạnh thì dây càng căng: căng đến vạch đỏ là đứt dây! Hãy hứng các ngôi sao và tránh đàn chim (ba mạng).'),
    icon: '<rect x="4" y="4" width="92" height="92" rx="14" fill="#bfe6ff"/><path d="M60 10L80 34 60 58 40 34z" fill="#e8403a" stroke="#7a1a1a" stroke-width="2"/><path d="M60 10v48M40 34h40" stroke="#7a1a1a" stroke-width="2"/><path d="M60 58q-6 10 2 18t-4 18" stroke="#f6c82a" stroke-width="3" fill="none"/><path d="M58 58Q30 70 12 92" stroke="#fff" stroke-width="1.5" fill="none"/>',
    init(k) {
      const { cv, x, W, H } = canvas(k, .66);
      const G = H * .84, kx = W * .62; let h = .4, vh = 0, Tn = 0, pull = false, started = false, alive = true, lives = 3, stars = 0, items = [], t = 0, last = 0, spawn = 0, inv = 0, snapT = 0, gust = 0;
      const clouds = [...Array(5)].map(() => ({ x: Math.random() * W, y: H * (.08 + Math.random() * .4), s: .6 + Math.random() * .8 }));
      const ky = () => H * .07 + (1 - h) * (G - H * .14);
      const wind = () => Math.max(.2, .78 + .32 * Math.sin(t * .63) + .18 * Math.sin(t * 1.9 + 1) + gust);
      const draw = w => {
        if (!Fonds.pose(x, 'rizieres', 0, 0, W, H)) { const sky = x.createLinearGradient(0, 0, 0, G); sky.addColorStop(0, '#5ab4f0'); sky.addColorStop(1, '#ffeec8'); x.fillStyle = sky; x.fillRect(0, 0, W, H); }
        if (!P3.pose(x, 'soleil', W * .85, H * .15, H * .2)) { x.fillStyle = '#fff6c0'; x.beginPath(); x.arc(W * .85, H * .14, H * .07, 0, 7); x.fill(); }
        x.fillStyle = '#ffffffd8'; clouds.forEach(c => { if (P3.pose(x, 'nuage', c.x, c.y, 82 * c.s)) return; x.fillStyle = '#ffffffd8'; x.beginPath(); x.ellipse(c.x, c.y, 34 * c.s, 12 * c.s, 0, 0, 7); x.ellipse(c.x + 18 * c.s, c.y - 8 * c.s, 20 * c.s, 12 * c.s, 0, 0, 7); x.fill(); });
        if (!Fonds.image('rizieres')) { x.fillStyle = '#7ac050'; x.fillRect(0, G, W, H - G); x.strokeStyle = '#5aa038'; x.lineWidth = 2; for (let i = 0; i < W; i += 14) { x.beginPath(); x.moveTo(i + (t * 8 % 14), G + 4); x.lineTo(i + (t * 8 % 14) - 3, H); x.stroke(); } }
        // l'enfant
        const bx = W * .1, by = G; let mx = bx + 14, my = by - 28;
        const enfant = () => { if (!window.Ames || !Ames.pret('linh')) return false; const q = H * .085, tr = pull && alive ? 1 : 0, tt = performance.now() / 1000, j = Ames.course(bx, by + q * .15, q, tt * 9, 0); j.cou[0] -= q * .22 * tr; j.bassin[0] -= q * .1 * tr; mx = bx + q * (.75 - .25 * tr); my = j.cou[1] - q * (.25 + .15 * Math.sin(tt * 5) * tr); j.mD = [mx, my]; j.mG = [mx - q * .22, my + q * .25]; if (!alive) { j.mG = [bx - q * .2, j.cou[1] - q * .3]; j.mD = [bx + q * .3, j.cou[1] - q * .3]; }
          Ames.ancre(x, bx, by + q * .15, q * .5); return Ames.corps(x, j, { qui: 'linh', r: q * .47, haut: '#ff7a4a', bas: '#2a4aa0', chaussure: '#ffffff', ang: alive ? -.22 * Math.min(1, Math.max(0, h)) : 0, humeur: !alive ? 'triste' : inv > .6 ? 'surprise' : Tn > .7 ? 'effort' : pull ? 'concentre' : started && t < enfant.j ? 'joie' : 'neutre' }); };
        if (stars > (draw.s || 0)) { draw.s = stars; draw.j = t + 1.2; } enfant.j = draw.j || 0;
        if (!enfant()) { x.fillStyle = '#2a4aa0'; x.fillRect(bx - 6, by - 26, 12, 18); x.fillStyle = '#f0c090'; x.beginPath(); x.arc(bx, by - 33, 7, 0, 7); x.fill(); x.fillStyle = '#222'; x.beginPath(); x.arc(bx, by - 35, 7, Math.PI, 0); x.fill();
        x.strokeStyle = '#3a2a1a'; x.lineWidth = 3; x.beginPath(); x.moveTo(bx - 4, by - 8); x.lineTo(bx - 6, by); x.moveTo(bx + 4, by - 8); x.lineTo(bx + 6, by); x.moveTo(bx + 5, by - 22); x.lineTo(bx + 14, by - 28); x.stroke(); }
        // la ficelle
        const yk = ky(); if (!snapT) { x.strokeStyle = '#fffd'; x.lineWidth = 1.2; x.beginPath(); x.moveTo(mx, my); x.quadraticCurveTo((bx + kx) / 2, (by + yk) / 2 + (1 - Tn) * H * .22, kx, yk + 18); x.stroke(); }
        // les objets
        items.forEach(it => { if (it.k === 's' ? P3.pose(x, 'etoile', it.x, it.y, 32, 0, { ang: Math.sin(t * 3 + it.x) * .2 }) : P3.pose(x, 'oiseau', it.x, it.y, 34, 0, { miroir: true, ang: Math.sin(t * 9) * .12 })) return; if (it.k === 's') { x.fillStyle = '#ffd23a'; x.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 6 : 14, a = -Math.PI / 2 + i * Math.PI / 5; x.lineTo(it.x + r * Math.cos(a), it.y + r * Math.sin(a)); } x.fill(); }
          else { x.strokeStyle = '#333'; x.lineWidth = 2.5; const f = Math.sin(t * 12 + it.x) * 5; x.beginPath(); x.moveTo(it.x - 12, it.y - f); x.quadraticCurveTo(it.x - 5, it.y - 6, it.x, it.y); x.quadraticCurveTo(it.x + 5, it.y - 6, it.x + 12, it.y - f); x.stroke(); } });
        // le cerf-volant
        if (!(inv > 0 && Math.floor(t * 10) % 2)) {
          x.save(); x.translate(kx, yk); x.rotate(Math.max(-.4, Math.min(.4, vh * .8)) + Math.sin(t * 3) * .05);
          if (P3.pose(x, 'cerfvolant', -2, 6, 66, 66, { ang: -.3 })) x.globalAlpha = 0; x.fillStyle = '#e8403a'; x.beginPath(); x.moveTo(0, -20); x.lineTo(16, 0); x.lineTo(0, 22); x.lineTo(-16, 0); x.closePath(); x.fill();
          x.fillStyle = '#f6c82a'; x.beginPath(); x.moveTo(0, -20); x.lineTo(16, 0); x.lineTo(0, 0); x.closePath(); x.fill(); x.beginPath(); x.moveTo(0, 22); x.lineTo(-16, 0); x.lineTo(0, 0); x.closePath(); x.fill();
          x.strokeStyle = '#7a1a1a'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(0, -20); x.lineTo(0, 22); x.moveTo(-16, 0); x.lineTo(16, 0); x.stroke();
          x.strokeStyle = '#f6c82a'; x.lineWidth = 2.5; x.beginPath(); x.moveTo(0, 22); for (let i = 1; i < 8; i++) x.lineTo(-i * 4 - 2, 22 + i * 6 + Math.sin(t * 8 + i) * 4); x.stroke(); x.restore();
        }
        // vent et tension
        const bar = (lbl, v, y, col) => { x.fillStyle = '#0007'; x.fillRect(6, y - 1, 205, 18); x.fillStyle = col; x.fillRect(10, y + 2, 116 * Math.min(1, v), 12); x.fillStyle = '#fff'; x.font = '600 11px Be Vietnam Pro, Segoe UI, system-ui, sans-serif'; x.fillText(lbl, 134, y + 12); };
        bar('💨 ' + X(S.wind), w / 1.4, 8, '#9ad8ff'); bar('🧵 ' + X(S.tension), Tn, 28, Tn > .75 ? '#ff4a3a' : Tn > .5 ? '#ffb02a' : '#7ad860');
        if (!started) { x.fillStyle = '#0008'; x.fillRect(0, H / 2 - 22, W, 44); x.fillStyle = '#fff'; x.font = '700 15px Be Vietnam Pro, Segoe UI, system-ui, sans-serif'; x.textAlign = 'center'; x.fillText(L('kiteStart'), W / 2, H / 2 + 5); x.textAlign = 'left'; }
      };
      const stat = () => { k.stat(`⭐ <b>${stars}</b>`); k.side('❤️'.repeat(lives) + '🖤'.repeat(Math.max(0, 3 - lives))); };
      const die = why => { alive = false; beep(120, .5, 'sawtooth', .07); k.later(() => k.end(false, `${why} · ⭐ ${stars}`), 700); };
      k.frame(now => {
        const dt = Math.min(.05, last ? (now - last) / 1000 : 0); last = now; if (!started || !alive) { if (!last || !alive) draw(wind()); else draw(wind()); if (!alive && snapT) { h += .4 * dt; } return; }
        t += dt; if (Math.random() < dt * .25) gust = (Math.random() - .3) * .5; gust *= Math.pow(.6, dt);
        const w = wind();
        vh += (pull ? (w * 1.05 - .3) : (-.42 + w * .22)) * dt * 1.3; vh *= Math.pow(.35, dt); h += vh * dt;
        Tn += pull ? (w - .55) * .85 * dt : -.75 * dt; if (h >= 1) { h = 1; vh = Math.min(0, vh); if (pull) Tn += .25 * dt; } Tn = Math.max(0, Tn);
        if (Tn >= 1) { snapT = 1; return die(L('snap')); }
        if (h <= 0) { h = 0; return die(L('fell')); }
        const sp = W * (.24 + t * .003); spawn -= dt;
        if (spawn <= 0) { spawn = .9 + Math.random() * .7; items.push({ k: Math.random() < .68 ? 's' : 'b', x: W + 20, y: H * (.08 + Math.random() * .7) }); }
        const yk = ky(); inv = Math.max(0, inv - dt);
        items = items.filter(it => { it.x -= sp * dt * (it.k === 'b' ? 1.3 : 1); if (it.k === 'b') it.y += Math.sin(t * 2 + it.x * .02) * 18 * dt;
          if (Math.hypot(it.x - kx, it.y - yk) < 22) { if (it.k === 's') { stars++; k.high(stars); beep(1050, .08, 'triangle', .04); stat(); return false; }
            if (!inv) { lives--; inv = 1.6; vh = -.4; beep(200, .2, 'square', .05); stat(); if (!lives) die('🐦'); return false; } }
          return it.x > -30; });
        clouds.forEach(c => { c.x -= sp * .2 * c.s * dt; if (c.x < -60) c.x = W + 60; });
        draw(w);
      });
      const on = v => { if (!alive) return; pull = v; if (v && !started) started = true; };
      k.on(cv, 'pointerdown', e => { e.preventDefault(); on(true); }); k.on(window, 'pointerup', () => on(false)); k.on(window, 'pointercancel', () => on(false));
      cv.style.touchAction = 'none';
      k.key(e => { if (e.key === ' ' || e.key === 'ArrowUp') { e.preventDefault(); on(true); } });
      k.keyup(e => { if (e.key === ' ' || e.key === 'ArrowUp') on(false); });
      stat();
    } });

  // ================= Trốn tìm =================
  const SPOTS = [['🌳', T('le banian', 'the banyan tree', 'cây đa')], ['🎋', T('les bambous', 'the bamboo', 'bụi tre')], ['🌾', T('la meule de paille', 'the haystack', 'đống rơm')], ['🏺', T('la jarre', 'the water jar', 'chum nước')], ['🐃', T('le buffle', 'the buffalo', 'con trâu')], ['🛖', T('la cuisine', 'the kitchen hut', 'chái bếp')], ['🧺', T('le grand panier', 'the big basket', 'cái nong')], ['🪵', T('le tas de bois', 'the woodpile', 'đống củi')], ['🛶', T('la barque', 'the boat', 'con thuyền')], ['🌺', T('le massif de fleurs', 'the flower bush', 'bụi hoa')], ['🪨', T('le gros rocher', 'the big rock', 'hòn đá')], ['🏠', T('le coin de la maison', 'the house corner', 'góc nhà')], ['🐓', T('le poulailler', 'the henhouse', 'chuồng gà')], ['🌴', T('le cocotier', 'the coconut tree', 'cây dừa')]];
  const KIDS = [['👦', 'Tí'], ['👧', 'Na'], ['🧒', 'Tèo'], ['👦', 'Bin'], ['👧', 'Bống'], ['🧒', 'Mít']];
  const COUNT = ['năm', 'mười', 'mười lăm', 'hai mươi', 'hai lăm', 'ba mươi', 'ba lăm', 'bốn mươi', 'bốn lăm', 'năm mươi', 'năm lăm', 'sáu mươi', 'sáu lăm', 'bảy mươi', 'bảy lăm', 'tám mươi', 'tám lăm', 'chín mươi', 'chín lăm', 'một trăm'];
  add({ id: 'tron', grp: 'kid', c: ['#8ad06a', '#2a7a5a'], levels: true, best: 'low', fmt: v => `${v} s`,
    name: T('Trốn tìm', 'Trốn tìm', 'Trốn tìm'), sub: T('cache-cache', 'hide and seek', ''),
    help: T('C’est toi qui cherches ! Ferme les yeux pendant que tu comptes « năm, mười, mười lăm… một trăm », puis trouve tous les enfants cachés dans le village avant la fin du temps. Regarde bien : une cachette qui bouge ou un petit rire trahissent quelqu’un. Chercher au mauvais endroit coûte 2 secondes.', 'You are the seeker! Close your eyes while you count “năm, mười, mười lăm… một trăm”, then find every child hidden in the village before time runs out. Look carefully: a hiding place that wiggles or a little giggle gives someone away. Searching the wrong place costs 2 seconds.', 'Bạn là người đi tìm! Bịt mắt đếm “năm, mười, mười lăm… một trăm”, rồi tìm hết các bạn trốn trong xóm trước khi hết giờ. Để ý nhé: chỗ nào rung rinh hay có tiếng cười khúc khích là có người trốn. Tìm sai chỗ bị trừ 2 giây.'),
    icon: '<rect x="4" y="4" width="92" height="92" rx="14" fill="#cdeeb0"/><circle cx="50" cy="40" r="28" fill="#3a9a4a"/><circle cx="36" cy="30" r="14" fill="#4ab05a"/><circle cx="64" cy="32" r="14" fill="#4ab05a"/><rect x="44" y="56" width="12" height="32" fill="#7a4a2a"/><circle cx="64" cy="70" r="9" fill="#f0c090"/><path d="M55 68a9 9 0 0 1 18 0" fill="#222"/><circle cx="61" cy="70" r="1.6" fill="#222"/><circle cx="67" cy="70" r="1.6" fill="#222"/>',
    init(k) {
      const lvl = k.level(), [NSp, NK, TT] = [[8, 3, 45], [10, 4, 40], [12, 5, 35]][lvl];
      const spots = shuffle(SPOTS.slice()).slice(0, NSp).map(([e, n]) => ({ e, n, kid: null, done: false }));
      const kids = shuffle(KIDS.slice()).slice(0, NK); shuffle([...spots.keys()]).slice(0, NK).forEach((si, j) => { spots[si].kid = kids[j]; });
      let state = 'count', left = TT, found = 0, t0 = 0, hint = 4;
      const sc = k.add('div', 'tron'); const cols = 4, rows = Math.ceil(NSp / cols);
      sc.innerHTML = spots.map((s, i) => { const c = i % cols, r = i / cols | 0; return `<button class="tspot" data-i="${i}" data-k="${s.kid ? s.kid[0] : ''}" style="left:${(c + .5) / cols * 100 + (r % 2 ? 4 : -4)}%;top:${30 + (r + .5) / rows * 64}%"><span class="em">${emo(s.e)}</span><span class="kid"></span><small>${esc(X(s.n))}</small></button>`; }).join('') + '<div class="cover" id="tCover"><span>🙈</span><b id="tCount"></b></div>';
      const els = [...sc.querySelectorAll('.tspot')];
      const QK = { Tí: 'tom', Na: 'linh', Tèo: 'omar', Bin: 'minh', Bống: 'lea', Mít: 'aya' }, vif = () => window.Ames && Ames.pret(...Object.values(QK)); vif();
      const montre = (i, h) => { const q = spots[i].kid; els[i].querySelector('.kid').innerHTML = vif() ? Ames.vignette(QK[q[1]], h, 74) : q[0]; els[i].querySelector('.kid').classList.toggle('vif', !!vif()); };
      const stat = () => { k.stat(`🔎 <b>${found}/${NK}</b>`); k.side(state === 'count' ? '' : `⏱ <b>${Math.max(0, Math.ceil(left))}</b>`); };
      // Le décompte : năm, mười, mười lăm… một trăm
      COUNT.forEach((w, n) => k.later(() => { $('#tCount').innerHTML = `${(n + 1) * 5} · <i>${w}</i>`; beep(400 + n * 15, .04, 'sine', .03); }, 300 + n * 170));
      k.later(() => { $('#tCount').textContent = L('seek'); beep(780, .15, 'triangle', .05); }, 300 + COUNT.length * 170 + 100);
      k.later(() => { $('#tCover').classList.add('off'); state = 'seek'; t0 = performance.now(); stat(); }, 300 + COUNT.length * 170 + 900);
      const finish = win => { state = 'end';
        spots.forEach((s, i) => { if (s.kid && !s.done) { els[i].classList.add('ran'); montre(i, 'joie'); } });
        if (win) { const s = Math.max(1, Math.round(TT - left)); k.end(true, `${u('time')} : ${s} s`, false, s); } else k.end(false, `${L('home')} · ${found}/${NK}`); };
      k.every(() => {
        if (state !== 'seek') return; left -= .25; stat(); if (left <= 0) return finish(false);
        hint -= .25; if (hint <= 0) { hint = (lvl === 2 ? 5.5 : 4) + Math.random() * 2.5; const hid = spots.map((s, i) => s.kid && !s.done ? i : -1).filter(i => i >= 0);
          if (hid.length) { const i = hid[rnd(hid.length)]; els[i].classList.add('rustle'); if (lvl === 0) { if (vif()) { montre(i, 'concentre'); els[i].classList.add('coucou'); k.later(() => { els[i].classList.remove('coucou'); if (!spots[i].done && state === 'seek') els[i].querySelector('.kid').innerHTML = ''; }, 900); } else els[i].classList.add('peek'); } beep(1200, .04, 'sine', .02); k.later(() => beep(1350, .04, 'sine', .02), 90);
            k.later(() => els[i].classList.remove('rustle', 'peek'), 900); } }
      }, 250);
      sc.onclick = e => { const b = e.target.closest('[data-i]'); if (!b || state !== 'seek') return; const i = +b.dataset.i, s = spots[i]; if (s.done) return; s.done = true;
        if (s.kid) { found++; b.classList.add('got'); montre(i, 'surprise'); k.later(() => montre(i, 'joie'), 700); k.toast(L('found', { x: s.kid[1] })); beep(880, .1, 'triangle', .05); k.later(() => beep(1100, .12, 'triangle', .05), 110); stat(); if (found === NK) finish(true); }
        else { b.classList.add('empty'); left -= 2; k.toast(L('nobody')); beep(180, .1, 'square', .03); stat(); } };
      stat();
    } });

  // ================= Rồng rắn lên mây =================
  const RR = [
    [1, 'Rồng rắn lên mây, có cây lúc lắc, có nhà điểm binh. Thầy thuốc có nhà không?', T('Le dragon-serpent monte aux nuages… Le médecin est-il là ?', 'The dragon-snake climbs to the clouds… Is the doctor home?')],
    [2, 'Thầy thuốc có nhà!', T('Le médecin est là !', 'The doctor is home!')],
    [1, 'Xin khúc đầu!', T('Je veux la tête !', 'I want the head!')], [2, 'Những xương cùng xẩu!', T('Rien que des os !', 'Nothing but bones!')],
    [1, 'Xin khúc giữa!', T('Je veux le milieu !', 'I want the middle!')], [2, 'Những máu cùng me!', T('Rien que du sang !', 'Nothing but blood!')],
    [1, 'Xin khúc đuôi!', T('Je veux la queue !', 'I want the tail!')], [2, 'Tha hồ mà đuổi!', T('Attrape-la si tu peux !', 'Catch it if you can!')]];
  add({ id: 'rongran', grp: 'kid', c: ['#ff8a5a', '#a02a4a'], levels: true, best: 'high', fmt: v => `${v} 🐉`,
    name: T('Rồng rắn lên mây', 'Rồng rắn lên mây', 'Rồng rắn lên mây'), sub: T('le dragon-serpent', 'the dragon-snake', ''),
    help: T('Tu es la tête du dragon (le premier enfant, au foulard rouge) ; les autres te tiennent par les épaules. Le médecin (au chapeau conique) veut attraper le dernier de la file. Déplace la tête (fais glisser le doigt ou la souris, ou les flèches) pour lui barrer le chemin : il ne peut pas passer à travers la file. Tiens 20 secondes pour gagner la manche. S’il attrape la queue, cet enfant quitte la file ; quand il n’y a plus personne derrière toi, c’est fini.', 'You are the dragon’s head (the first child, with the red scarf); the others hold your shoulders. The doctor (with the conical hat) wants to catch the last one in line. Move the head (drag with your finger or mouse, or use the arrows) to block his way: he cannot go through the line. Hold out 20 seconds to win the round. If he catches the tail, that child leaves the line; when nobody is left behind you, the game ends.', 'Bạn là đầu rồng (bạn đầu tiên, quàng khăn đỏ), các bạn khác bám vai nhau phía sau. Thầy thuốc (đội nón lá) muốn bắt khúc đuôi. Di chuyển đầu rồng (kéo ngón tay hoặc chuột, hay dùng phím mũi tên) để chặn thầy thuốc: thầy không được chui qua hàng. Giữ được 20 giây là thắng vòng. Nếu bị bắt, bạn cuối hàng phải ra ngoài; khi sau lưng không còn ai thì thua.'),
    icon: '<rect x="4" y="4" width="92" height="92" rx="14" fill="#f2dca8"/>' + [[22, 28, '#e8403a'], [34, 38, '#3a8ae8'], [44, 50, '#3ac860'], [52, 62, '#f6c82a'], [62, 72, '#a85ae8']].map(([cx, cy, f], i) => `<circle cx="${cx}" cy="${cy}" r="${i ? 8 : 9}" fill="${f}"/><circle cx="${cx}" cy="${cy}" r="${i ? 4.5 : 5}" fill="#2a1a1a"/>`).join('') + '<circle cx="78" cy="40" r="11" fill="#e8d8a8" stroke="#a08040" stroke-width="2"/><circle cx="78" cy="40" r="4" fill="#c8a868"/>',
    init(k) {
      const lvl = k.level(), { cv, x, W, H, pt } = canvas(k, .78, 520), U0 = W / 480, R = 13 * U0, GAPd = 25 * U0;
      const COL = ['#e8403a', '#3a8ae8', '#3ac860', '#f6c82a', '#a85ae8', '#ff8ab0'];
      let chain, doc, round = 0, state = 'talk', tLeft = 20, target = null, keys = {}, pause = 0, flash = '';
      let size = 6;
      const reset = () => { chain = [...Array(size).keys()].map(i => ({ x: W * .5, y: H * .5 - i * GAPd, c: COL[i % COL.length] })); doc = { x: W * .5, y: H * .9 }; target = null; tLeft = 20; };
      const vmax = 175 * U0, dsp = () => vmax * [.5, .6, .7][lvl] * (1 + Math.min(.3, round * .05));
      const stat = () => { k.stat(`🐉 <b>${round}</b>`); k.side(state === 'run' ? `⏱ <b>${Math.ceil(tLeft)}</b> · 👧 ${size - 1}` : `👧 ${size - 1}`); };
      // Le dialogue de la comptine, avant la poursuite
      const talk = k.add('div', 'rrtalk');
      let talkTok = 0;
      const say = (lines, done) => { let n = 0; const my = ++talkTok; state = 'talk'; talk.hidden = false;
        const next = () => { if (n >= lines.length) { talk.hidden = true; done(); return; } const [s, vi, tr] = lines[n++];
          talk.innerHTML = `<p class="${s === 1 ? 'r' : 'd'}"><b>${s === 1 ? '🐉' : '🧑‍⚕️'}</b> ${esc(vi)}${lang() !== 'vi' ? `<i>${esc(X(tr))}</i>` : ''}</p><button class="abtn" id="rrSkip">${esc(L('skip'))}</button>`;
          beep(s === 1 ? 520 : 360, .06, 'triangle', .03); $('#rrSkip').onclick = () => { click(); n = lines.length; next(); };
          k.later(() => { if (my === talkTok && state === 'talk') next(); }, Math.max(1300, vi.length * 55)); };
        next(); };
      const go = () => { state = 'run'; flash = L('chase'); pause = 1.2; stat(); };
      const drawKid = (p, c, head) => { x.fillStyle = '#0002'; x.beginPath(); x.ellipse(p.x + 2, p.y + 3, R, R * .8, 0, 0, 7); x.fill();
        x.fillStyle = c; x.beginPath(); x.arc(p.x, p.y, R, 0, 7); x.fill(); x.fillStyle = '#2a1a1a'; x.beginPath(); x.arc(p.x, p.y, R * .55, 0, 7); x.fill();
        if (head) { x.strokeStyle = '#ff2a2a'; x.lineWidth = 4 * U0; x.beginPath(); x.arc(p.x, p.y, R * .62, 0, 7); x.stroke(); } };
      const draw = () => {
        if (!Fonds.pose(x, 'cour', 0, 0, W, H)) { x.fillStyle = '#e8d3a0'; x.fillRect(0, 0, W, H); x.strokeStyle = '#d8bf88'; x.lineWidth = 1;
        for (let yy = 0; yy < H; yy += 22 * U0) { x.beginPath(); x.moveTo(0, yy); x.lineTo(W, yy); x.stroke(); for (let xx = ((yy / (22 * U0)) % 2) * 22 * U0; xx < W; xx += 44 * U0) { x.beginPath(); x.moveTo(xx, yy); x.lineTo(xx, yy + 22 * U0); x.stroke(); } } }
        for (let i = chain.length - 1; i > 0; i--) { x.strokeStyle = '#0003'; x.lineWidth = 5 * U0; x.beginPath(); x.moveTo(chain[i].x, chain[i].y); x.lineTo(chain[i - 1].x, chain[i - 1].y); x.stroke(); }
        const TR = ['tom', 'linh', 'omar', 'lea', 'minh', 'aya'], vif = window.Ames && Ames.pret(...TR), tps = performance.now() / 1000, bouge = state === 'run' && pause <= 0, fin = chain[chain.length - 1];
        // petit bonhomme vu d'un peu plus haut : grosse tête, corps court ; p.v = vitesse lissée
        const petit = (p, qui, o, i) => { const dx = p.x - (p.ox ?? p.x), dy = p.y - (p.oy ?? p.y); p.ox = p.x; p.oy = p.y; const vit = Math.min(1, Math.hypot(dx, dy) / (R * .06)); p.v = (p.v || 0) + (vit - (p.v || 0)) * .2; if (Math.abs(dx) > R * .01) p.d = dx > 0 ? 1 : -1; const d = p.d || 1, s = R * 1.25, j = Ames.course(p.x, p.y + R, s, tps * 13 + i, p.v, d); if (o.joie) { const sa = Math.abs(Math.sin(tps * 8 + i)) * R * .5; for (const q in j) if (j[q].length) j[q][1] -= sa; j.mD = [j.cou[0] + s * .7, j.cou[1] - s * .6]; j.mG = [j.cou[0] - s * .7, j.cou[1] - s * .6]; } else if (i > 0 && i < 99) { const a = chain[i - 1], u = Math.hypot(a.x - p.x, a.y - p.y) || 1; j.mD = [j.cou[0] + (a.x - p.x) / u * s * .8, j.cou[1] + s * .2 + (a.y - p.y) / u * s * .35]; }
          Ames.ancre(x, p.x, p.y + R, R * .8); Ames.corps(x, j, { qui, id: 'rr' + i, r: R * .8, dir: d, bas: '#2a3050', chaussure: '#ffffff', ...o }); return j; };

        if (vif) [...chain.map((p, i) => ({ p, i })), { p: doc, i: 99 }].sort((a, b) => a.p.y - b.p.y).forEach(({ p, i }) => {
          const pres = Math.hypot(fin.x - doc.x, fin.y - doc.y) < R * 6; if (i === 99) { const j = petit(p, 'minh', { haut: '#f4f1e6', pantalon: '#6a4a34', manches: true, joie: state === 'caught', humeur: state === 'caught' ? 'joie' : state === 'won' ? 'triste' : pres ? 'effort' : 'concentre' }, 99), [hx, hy] = [j.cou[0], j.cou[1] - R * 1.5];
            x.fillStyle = '#f0dfa8'; x.strokeStyle = '#a8864a'; x.lineWidth = 1.2; x.beginPath(); x.moveTo(hx - R * 1.35, hy); x.quadraticCurveTo(hx - R * .3, hy - R * .7, hx, hy - R * 1.05); x.quadraticCurveTo(hx + R * .3, hy - R * .7, hx + R * 1.35, hy); x.quadraticCurveTo(hx, hy + R * .42, hx - R * 1.35, hy); x.fill(); x.stroke(); return; }
          const j = petit(p, TR[i % 6], { haut: p.c, joie: state === 'won', humeur: state === 'won' ? 'joie' : state === 'caught' ? (p === fin ? 'triste' : 'surprise') : p === fin && pres && bouge ? 'surprise' : bouge && p.v > .4 ? (i ? 'joie' : 'effort') : 'neutre' }, i);
          if (!i) { x.fillStyle = '#ff2a2a'; x.beginPath(); x.ellipse(j.cou[0], j.cou[1] + R * .1, R * .5, R * .2, 0, 0, 7); x.fill(); } });
        else chain.forEach((p, i) => drawKid(p, p.c, i === 0));
        const tl = chain[chain.length - 1]; if (chain.length > 1) { x.strokeStyle = '#fff'; x.setLineDash([4, 4]); x.lineWidth = 2; x.beginPath(); vif ? x.ellipse(tl.x, tl.y + R, R + 5, R * .55, 0, 0, 7) : x.arc(tl.x, tl.y, R + 5, 0, 7); x.stroke(); x.setLineDash([]); }
        // le médecin au chapeau conique
        if (!vif) {
        x.fillStyle = '#0002'; x.beginPath(); x.ellipse(doc.x + 3, doc.y + 4, R * 1.5, R * 1.2, 0, 0, 7); x.fill();
        x.fillStyle = '#f0e0b0'; x.beginPath(); x.arc(doc.x, doc.y, R * 1.45, 0, 7); x.fill(); x.strokeStyle = '#b09050'; x.lineWidth = 1.5;
        for (let r = .4; r < 1.45; r += .35) { x.beginPath(); x.arc(doc.x, doc.y, R * r, 0, 7); x.stroke(); } }
        if (flash) { x.fillStyle = '#000a'; x.fillRect(0, H / 2 - 20, W, 40); x.fillStyle = '#fff'; x.font = `700 ${15 * Math.max(.9, U0)}px Be Vietnam Pro, Segoe UI, system-ui, sans-serif`; x.textAlign = 'center'; x.fillText(flash, W / 2, H / 2 + 6); x.textAlign = 'left'; }
      };
      const clamp = p => { p.x = Math.max(R, Math.min(W - R, p.x)); p.y = Math.max(R, Math.min(H - R, p.y)); };
      let last = 0;
      k.frame(now => {
        const dt = Math.min(.05, last ? (now - last) / 1000 : 0); last = now;
        if (state === 'run') {
          if (pause > 0) { pause -= dt; if (pause <= 0) flash = ''; }
          else {
            tLeft -= dt;
            // la tête
            const hd = chain[0]; let vx = 0, vy = 0;
            if (target) { const dx = target[0] - hd.x, dy = target[1] - hd.y, d = Math.hypot(dx, dy); if (d > 2) { const s = Math.min(vmax, d * 8); vx = dx / d * s; vy = dy / d * s; } }
            const kx2 = (keys.ArrowRight ? 1 : 0) - (keys.ArrowLeft ? 1 : 0), ky2 = (keys.ArrowDown ? 1 : 0) - (keys.ArrowUp ? 1 : 0);
            if (kx2 || ky2) { const d = Math.hypot(kx2, ky2); vx = kx2 / d * vmax; vy = ky2 / d * vmax; }
            hd.x += vx * dt; hd.y += vy * dt; clamp(hd);
            for (let i = 1; i < chain.length; i++) { const a = chain[i - 1], b = chain[i], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1; if (d > GAPd) { b.x = a.x + dx / d * GAPd; b.y = a.y + dy / d * GAPd; } clamp(b); }
            // le médecin vise la queue en contournant la file
            const tl = chain[chain.length - 1]; let dx = tl.x - doc.x, dy = tl.y - doc.y; const dd = Math.hypot(dx, dy) || 1; dx /= dd; dy /= dd;
            let sx = dx, sy = dy;
            chain.slice(0, -1).forEach(b => { const ox = doc.x - b.x, oy = doc.y - b.y, od = Math.hypot(ox, oy) || 1, rr = R * 5.5;
              if (od < rr) { const w = (rr - od) / rr; sx += ox / od * w * 1.4; sy += oy / od * w * 1.4;
                const side = Math.sign(ox * (tl.y - b.y) - oy * (tl.x - b.x)) || 1; sx += -oy / od * side * w * 1.6; sy += ox / od * side * w * 1.6; } });
            const sd = Math.hypot(sx, sy) || 1; doc.x += sx / sd * dsp() * dt; doc.y += sy / sd * dsp() * dt; clamp(doc);
            chain.slice(0, -1).forEach(b => { const ox = doc.x - b.x, oy = doc.y - b.y, od = Math.hypot(ox, oy) || 1, m = R * 2.4; if (od < m) { doc.x = b.x + ox / od * m; doc.y = b.y + oy / od * m; } });
            if (chain.length > 1 && Math.hypot(tl.x - doc.x, tl.y - doc.y) < R * 2.5) {
              size--; beep(150, .35, 'sawtooth', .06); state = 'caught'; flash = L('tailCaught'); stat();
              k.later(() => { if (size <= 1) return k.end(false, `🐉 ${round}`); reset(); say(RR.slice(6), go); flash = ''; }, 1400);
            } else if (tLeft <= 0) {
              round++; k.high(round); beep(880, .15, 'triangle', .05); state = 'won'; flash = L('roundWon'); stat();
              k.later(() => { reset(); say(RR.slice(6), go); flash = ''; }, 1300);
            }
            if (Math.floor(tLeft * 4) !== Math.floor((tLeft + dt) * 4)) stat();
          }
        }
        draw();
      });
      cv.style.touchAction = 'none';
      k.on(cv, 'pointerdown', e => { e.preventDefault(); target = pt(e); cv.setPointerCapture && cv.setPointerCapture(e.pointerId); });
      k.on(cv, 'pointermove', e => { if (e.pointerType === 'mouse' || e.buttons || target) target = pt(e); });
      k.on(cv, 'pointerup', e => { if (e.pointerType !== 'mouse') target = null; });
      k.key(e => { if (e.key.startsWith('Arrow')) { e.preventDefault(); keys[e.key] = true; target = null; } });
      k.keyup(e => { keys[e.key] = false; });
      reset(); stat(); say(RR, go);
    } });

  // ================= Kéo co =================
  add({ id: 'keoco', grp: 'kid', c: ['#ffb04a', '#c0502a'], levels: true, duo: true, net: true, nets: [T('🔵 Bleu, à gauche', '🔵 Blue, on the left', '🔵 đội Xanh, bên trái'), T('🔴 Rouge, à droite', '🔴 Red, on the right', '🔴 đội Đỏ, bên phải')],
    name: T('Kéo co', 'Kéo co', 'Kéo co'), sub: T('le tir à la corde', 'tug of war', ''),
    help: T('Ton équipe (en bleu, à gauche) tire au rythme du « Dô ta ! ». Appuie sur TIRE ! (ou la barre d’espace) pile sur le battement, quand le cercle se referme : un tir parfait vaut bien plus qu’un tir à contretemps, et taper plusieurs fois par battement fait perdre l’élan. Amène le foulard rouge au-delà de ta ligne pour gagner la manche ; deux manches gagnées pour remporter la partie.', 'Your team (blue, on the left) pulls to the rhythm of “Dô ta!”. Press PULL! (or the space bar) right on the beat, when the circle closes: a perfect pull is worth far more than an off-beat one, and tapping several times per beat breaks your momentum. Bring the red scarf past your line to win the round; win two rounds to win the match.', 'Đội của bạn (áo xanh, bên trái) kéo theo nhịp hô “Dô ta!”. Bấm KÉO! (hoặc phím cách) đúng nhịp, lúc vòng tròn khép lại: kéo đúng nhịp mạnh hơn nhiều so với kéo lệch nhịp, còn bấm nhiều lần trong một nhịp sẽ mất đà. Kéo khăn đỏ qua vạch bên bạn để thắng một ván; thắng hai ván là thắng trận.'),
    icon: '<rect x="4" y="4" width="92" height="92" rx="14" fill="#ffe8c0"/><path d="M8 54h84" stroke="#a0703a" stroke-width="5"/><path d="M50 54l-6 16h12z" fill="#e8403a"/><path d="M50 30v48" stroke="#fff" stroke-width="2" stroke-dasharray="4 4"/>' + [14, 26, 74, 86].map((cx, i) => `<circle cx="${cx}" cy="${40 + (i % 2) * 2}" r="6" fill="#f0c090"/><rect x="${cx - 5}" y="${46 + (i % 2) * 2}" width="10" height="14" rx="3" fill="${i < 2 ? '#3a6ae8' : '#e8403a'}"/>`).join(''),
    init(k) {
      const lvl = k.level(), rec = tally('keoco'), P = 640, net = k.net(), me2 = net ? net.me : 0, duo = k.duo(), two = duo && !net;
      const { x, W, H } = canvas(k, .46, 560);
      const ui = k.add('div', 'kcui'); ui.innerHTML = net ? `<div class="beat" id="kBeat"><i></i></div><button class="pullbtn${me2 === 2 ? ' red' : ''}" id="kPull">${me2 === 2 ? esc(L('pull')) + ' 🔴' : '🔵 ' + esc(L('pull'))}</button><p class="kfb" id="kFb"></p>` : two ? `<div class="kside"><button class="pullbtn" id="kPull">🔵 ${esc(L('pull'))}</button><p class="kfb" id="kFb"></p><small>A</small></div><div class="beat" id="kBeat"><i></i></div><div class="kside"><button class="pullbtn red" id="kPull2">${esc(L('pull'))} 🔴</button><p class="kfb" id="kFb2"></p><small>L</small></div>`
        : `<div class="beat" id="kBeat"><i></i></div><button class="pullbtn" id="kPull">${esc(L('pull'))}</button><p class="kfb" id="kFb"></p>`; if (two) ui.classList.add('duo');
      let pos = 0, mom = 0, t0 = 0, started = false, resolved = -1, taps = {}, taps2 = {}, combo2 = 0, combo = 0, me = 0, cp = 0, state = 'count', cpuLast = 0, call = '', lastNow = 0;
      const stat = () => { k.stat(`🔵 <b>${me}</b> – <b>${cp}</b> 🔴`); k.side(duo ? '' : `${u('wins')} <b>${rec.w}</b> · ${u('losses')} <b>${rec.l}</b>`); };
      const fb = (t, c, p) => { if (net) { if (p && p !== me2) return; p = 1; } p = p || 1; const e = $(p === 2 ? '#kFb2' : '#kFb'); if (!e) return; e.textContent = t; e.className = 'kfb ' + (c || ''); if (two && p === 1 && (t === L('ready') || t === '')) { const e2 = $('#kFb2'); if (e2) { e2.textContent = t; e2.className = 'kfb'; } } };
      const newRound = () => { if (net && me2 === 1) net.send({ a: 'round' }); pos = 0; mom = 0; taps = {}; taps2 = {}; combo = 0; combo2 = 0; resolved = -1; state = 'count'; fb(L('ready')); t0 = performance.now() + P * 3; started = true; };
      const kid = (px, py, lean, col, flip, i = 0) => {
        if (window.Ames) { const s = H * .125, t = performance.now() / 1000, bleu = flip < 0, avance = bleu ? -mom : mom, fini = state === 'pause', gagne = bleu ? pos < 0 : pos > 0, tire = state === 'run' ? Math.max(0, Math.sin(t * 6 + i * .5)) * .1 : 0, L2 = (lean + tire) * 1.05, h = [px + flip * s * .35, py - s * .88], c = [h[0] + flip * Math.sin(L2) * s * .85, h[1] - Math.cos(L2) * s * .85], qui = (bleu ? ['minh', 'linh', 'tom', 'omar'] : ['aya', 'omar', 'lea', 'minh'])[i];
          const j = { bassin: h, cou: c, pD: [px - flip * s * .42, py - s * .2], pG: [px + flip * s * .3, py - s * .2], mD: [px - flip * s * .55, py - H * .15], mG: [px - flip * s * .85, py - H * .15] }; if (fini && gagne) { const y = Math.abs(Math.sin(t * 7 + i)) * s * .35; for (const k2 in j) j[k2] = [j[k2][0], j[k2][1] - y]; j.mD = [c[0] + s * .7, c[1] - s * .66]; j.mG = [c[0] - s * .7, c[1] - s * .66]; }
          Ames.ancre(x, px, py + 2, s * .55); if (Ames.corps(x, j, { qui, id: 'ko' + flip + i, r: s * .43, dir: -flip, haut: col, bas: '#2a3050', chaussure: '#f4f4f6', ang: fini ? 0 : flip * L2 * .5, humeur: fini ? (gagne ? 'joie' : 'triste') : state === 'count' ? 'concentre' : avance < -.09 ? 'surprise' : 'effort' })) return; }
        x.save(); x.translate(px, py); x.rotate(lean * flip); x.fillStyle = col; x.fillRect(-6, -30, 12, 20); x.fillStyle = '#f0c090'; x.beginPath(); x.arc(0, -37, 7, 0, 7); x.fill(); x.fillStyle = '#222'; x.beginPath(); x.arc(0, -39, 7, Math.PI, 0); x.fill();
        x.strokeStyle = '#3a2a1a'; x.lineWidth = 3; x.beginPath(); x.moveTo(-3, -10); x.lineTo(-8 * flip, 0); x.moveTo(3, -10); x.lineTo(-2 * flip, 0); x.stroke(); x.restore(); };
      const draw = () => {
        if (!Fonds.pose(x, 'village', 0, 0, W, H)) { x.fillStyle = '#9ad0ff'; x.fillRect(0, 0, W, H * .55); x.fillStyle = '#d8b878'; x.fillRect(0, H * .55, W, H * .45); }
        const gy = H * .78, cx = W / 2, sh = pos * W * .22;
        x.strokeStyle = '#fff'; x.lineWidth = 3; x.setLineDash([6, 6]); x.beginPath(); x.moveTo(cx, H * .58); x.lineTo(cx, H); x.stroke(); x.setLineDash([]);
        x.strokeStyle = '#3a6ae8'; x.lineWidth = 4; x.beginPath(); x.moveTo(cx - W * .22, H * .6); x.lineTo(cx - W * .22, H); x.stroke();
        x.strokeStyle = '#e8403a'; x.beginPath(); x.moveTo(cx + W * .22, H * .6); x.lineTo(cx + W * .22, H); x.stroke();
        const yc = window.Ames && Ames.pret('minh', 'linh', 'tom', 'omar', 'aya', 'lea') ? gy - H * .15 : gy - 20; x.strokeStyle = '#a0703a'; x.lineWidth = 5; x.beginPath(); x.moveTo(W * .04 + sh, yc); x.lineTo(W * .96 + sh, yc); x.stroke();
        x.fillStyle = '#e8403a'; x.beginPath(); x.moveTo(cx + sh, gy - 20); x.lineTo(cx + sh - 7, gy); x.lineTo(cx + sh + 7, gy); x.fill();
        const lean = .25 + Math.min(.25, Math.abs(mom) * .4);
        for (let i = 0; i < 4; i++) { kid(W * (.07 + i * .095) + sh, gy, lean, '#3a6ae8', -1, i); kid(W * (.93 - i * .095) + sh, gy, lean, '#e8403a', 1, i); }
        if (call) { x.fillStyle = '#fff'; x.font = `800 ${Math.round(H * .13)}px Be Vietnam Pro, Segoe UI, system-ui, sans-serif`; x.textAlign = 'center'; x.strokeStyle = '#0006'; x.lineWidth = 4; x.strokeText(call, cx, H * .3); x.fillText(call, cx, H * .3); x.textAlign = 'left'; }
      };
      const resolve = n => {
        const pw = taps[n] || 0, cpw = duo ? (taps2[n] || 0) : [0.42, .56, .7][lvl] + (Math.random() - .5) * .3 + (Math.random() < .12 ? .35 : 0);
        mom = mom * .45 + (cpw - pw) * .085; pos += mom; delete taps[n]; delete taps2[n]; if (net) net.send({ a: 'st', pos, mom, r: n });
        if (pos <= -1 || pos >= 1) { const won = pos <= -1; if (won) me++; else cp++; if (net) net.send({ a: 'end', me, cp, w: won }); roundOver(won); }
      };
      const roundOver = won => { stat(); state = 'pause'; if (net) { const iw = (me2 === 1) === won; fb(iw ? u('win') : u('lose'), iw ? 'ok' : 'no'); } else if (duo) { fb(won ? '🏆' : '', 'ok'); fb(won ? '' : '🏆', 'ok', 2); } else fb(won ? u('win') : u('lose'), won ? 'ok' : 'no'); beep(won ? 880 : 160, .3, won ? 'triangle' : 'sawtooth', .06);
          if (me === 2 || cp === 2) { if (duo) return k.later(() => k.end(true, `${u('winsP', { x: me === 2 ? '🔵 ' + u('p1') : '🔴 ' + u('p2') })} · ${me} – ${cp}`), 800); if (me === 2) rec.w++; else rec.l++; store.set('mt-arc-keoco', rec); stat(); return k.later(() => k.end(me === 2, `${me} – ${cp}`), 800); }
          if (!net || me2 === 1) k.later(newRound, 1600);
      };
      // p = 1 (bleu, à gauche) ou 2 (rouge, à droite, seulement à deux)
      const tap = (p = 1) => {
        if (!started) return; const now = performance.now(), ph = (now - t0) / P, n = Math.round(ph), d = Math.abs(ph - n) * P, T2 = p === 2 ? taps2 : taps;
        if (state !== 'run' || n <= resolved) { if (state === 'count') fb('…', '', p); return; }
        let cb = p === 2 ? combo2 : combo;
        if (T2[n] != null) { T2[n] = Math.max(0, T2[n] - .35); if (net && me2 === 2) net.send({ a: 'tap', n, v: T2[n] }); if (p === 2) combo2 = 0; else combo = 0; fb(L('spam'), 'no', p); beep(140, .04, 'square', .02); return; }
        let v; if (d < P * .12) { cb = Math.min(6, cb + 1); v = 1 + cb * .1; fb(L('perfect') + (cb > 1 ? ' ×' + cb : ''), 'ok', p); beep(p === 2 ? 760 : 660, .05, 'triangle', .05); }
        else if (d < P * .25) { cb = 0; v = .6; fb(L('good'), 'mid', p); beep(500, .05, 'triangle', .04); }
        else { cb = 0; v = .15; fb(L('miss'), 'no', p); beep(220, .05, 'square', .03); }
        if (p === 2) combo2 = cb; else combo = cb;
        T2[n] = v; if (net && me2 === 2) net.send({ a: 'tap', n, v }); const btn = $(p === 2 && !net ? '#kPull2' : '#kPull'); btn.classList.add('hit'); k.later(() => btn.classList.remove('hit'), 90);
      };
      k.frame(now => {
        lastNow = now;
        if (started) {
          const ph = (now - t0) / P;
          if (state === 'count' && ph >= 0) { state = 'run'; fb(''); }
          if (state === 'count') { const c = Math.ceil(-ph); call = ['', 'ba!', 'hai…', 'một…'][c] || ''; }
          else if (state === 'run') { const n = Math.floor(ph); if (n !== cpuLast) { cpuLast = n; beep(n % 2 ? 260 : 200, .09, 'sine', .07); } call = Math.floor(ph + .5) % 2 ? 'ta!' : 'Dô…';
            if (!net || me2 === 1) { const due = Math.floor(ph - (net ? 1 : .5)); while (resolved < due && state === 'run') { resolved++; resolve(resolved); } } }
          else call = '';
          const f = ((ph % 1) + 1) % 1, ring = $('#kBeat i'); if (ring) ring.style.transform = `scale(${state === 'run' ? 1 + .9 * (1 - f) : 1})`;
        }
        draw();
      });
      k.on($('#kPull'), 'pointerdown', e => { e.preventDefault(); tap(net ? me2 : 1); });
      if (two) k.on($('#kPull2'), 'pointerdown', e => { e.preventDefault(); tap(2); });
      k.key(e => { if (e.repeat) return; const kk = e.key.toLowerCase();
        if (net) { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); tap(me2); } return; }
        if (duo) { if (kk === 'a' || kk === 'q') tap(1); else if (kk === 'l' || kk === 'm') tap(2); return; }
        if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); tap(); } });
      if (net) net.on(m => { if (m.a === 'tap') { if (me2 === 1 && m.n > resolved) taps2[m.n] = m.v; }
        else if (m.a === 'round') newRound();
        else if (m.a === 'st') { pos = m.pos; mom = m.mom; resolved = Math.max(resolved, m.r); }
        else if (m.a === 'end') { me = m.me; cp = m.cp; pos = m.w ? -1 : 1; roundOver(m.w); } });
      stat(); if (!net || me2 === 1) newRound();
    } });
  // ================= Briques (jeu de construction) =================
  // Briques génériques à tenons : on reconstruit un modèle ou on construit librement. Dessins et modèles originaux.
  const BRC = { R: '#e8403a', O: '#ff8a2a', Y: '#f6c82a', G: '#3ab85a', B: '#3a7ae8', W: '#f4f0e8', K: '#7a4a2a' };
  const BRM = [
    { e: '🌳', n: T('L’arbre', 'The tree', 'Cái cây'), g: ['..........', '....GG....', '...GGGG...', '..GGGGGG..', '..GGGGGG..', '...GGGG...', '....KK....', '....KK....', '....KK....', '...KKKK...'] },
    { e: '🏠', n: T('La maison', 'The house', 'Ngôi nhà'), g: ['..........', '..........', '....RR....', '...RRRR...', '..RRRRRR..', '.RRRRRRRR.', '..WWWWWW..', '..WBWWBW..', '..WWWKKW..', '..WWWKKW..'] },
    { e: '🌸', n: T('La fleur', 'The flower', 'Bông hoa'), g: ['..........', '...RRRR...', '..RRYYRR..', '..RRYYRR..', '...RRRR...', '....GG....', '..GGGG....', '....GGGG..', '...OOOO...', '...OOOO...'] },
    { e: '⛵', n: T('Le bateau', 'The boat', 'Con thuyền'), g: ['.....R....', '.....RR...', '.....RRR..', '.....RRRR.', '.....K....', '.....K....', '.OOOOOOOO.', '..OOOOOO..', 'BBBBBBBBBB', 'BBBBBBBBBB'] },
    { e: '🦆', n: T('Le canard', 'The duck', 'Con vịt'), g: ['..........', '......YY..', '.....YYKY.', '.....YYYYO', '......YY..', '.YYYYYYYY.', 'YYYYYYYYY.', '.YYYYYYY..', 'BBBBBBBBBB', 'BBBBBBBBBB'] },
    { e: '🚀', n: T('La fusée', 'The rocket', 'Tên lửa'), g: ['....RR....', '...WWWW...', '...WBBW...', '...WBBW...', '...WWWW...', '..RWWWWR..', '.RRWWWWRR.', '.R.WWWW.R.', '...OYYO...', '....YY....'] }
  ];
  const BS = {
    free: T('Libre', 'Free build', 'Tự do'), next: T('Modèle suivant ▶', 'Next model ▶', 'Mẫu tiếp theo ▶'), toFree: T('Construire librement ▶', 'Free build ▶', 'Xếp tự do ▶'),
    built: T('Tu as construit {x} avec {n} briques (le moins possible : {m}).', 'You built {x} with {n} bricks (fewest possible: {m}).', 'Bạn đã xếp xong {x} với {n} viên gạch (ít nhất có thể: {m}).'),
    noRoom: T('Pas de place ici pour cette brique', 'No room here for this brick', 'Chỗ này không đủ chỗ cho viên gạch'),
    clear: T('Tout enlever', 'Clear all', 'Dỡ hết'), done: T('Modèles réussis', 'Models built', 'Mẫu đã xếp')
  };
  const BL = (key, p) => { let s = X(BS[key]); if (p) for (const n in p) s = s.split('{' + n + '}').join(p[n]); return s; };
  add({ id: 'brick', grp: 'kid', c: ['#ff7a4a', '#c8302a'],
    name: T('Briques', 'Bricks', 'Lắp ghép'), sub: T('jeu de construction', 'building game', ''),
    help: T('Choisis une longueur de brique (1 à 4 tenons) et une couleur, puis touche la grille pour poser la brique. Toucher une brique déjà posée l’enlève. En haut, choisis un modèle à reconstruire : ses cases sont dessinées en transparence, et une brique de la mauvaise couleur est entourée de rouge. Le modèle est réussi quand il est parfaitement reproduit ; essaie d’utiliser le moins de briques possible. En mode Libre, construis ce que tu veux : ta construction est gardée sur l’appareil.',
      'Pick a brick length (1 to 4 studs) and a colour, then tap the grid to place the brick. Tapping a brick that is already there removes it. At the top, choose a model to rebuild: its squares are drawn faintly, and a brick of the wrong colour gets a red outline. The model is done when it is copied exactly; try to use as few bricks as possible. In Free build mode, build whatever you like: your creation is kept on this device.',
      'Chọn độ dài viên gạch (1 đến 4 núm) và màu, rồi chạm vào lưới để đặt gạch. Chạm vào viên gạch đã đặt để gỡ nó ra. Ở trên cùng, chọn một mẫu để xếp lại: các ô của mẫu hiện mờ, viên gạch sai màu sẽ có viền đỏ. Xếp đúng hệt mẫu là thắng; hãy cố dùng ít gạch nhất. Ở chế độ Tự do, bạn xếp gì cũng được: công trình được lưu trên máy.'),
    icon: '<rect x="4" y="4" width="92" height="92" rx="14" fill="#bfe6ff"/><rect x="4" y="84" width="92" height="12" fill="#3ab85a"/>' +
      [[14, 66, 48, '#e8403a'], [62, 66, 24, '#3a7ae8'], [26, 48, 48, '#f6c82a'], [38, 30, 24, '#3ab85a']].map(([x0, y0, w, c]) => `<rect x="${x0}" y="${y0}" width="${w}" height="18" rx="2" fill="${c}" stroke="#0003" stroke-width="2"/>` + [...Array(w / 12).keys()].map(n => `<rect x="${x0 + 3 + n * 12}" y="${y0 - 5}" width="7" height="5" rx="1.5" fill="${c}" stroke="#0003" stroke-width="1.5"/>`).join('')).join(''),
    init(k) {
      const W = 10, H = 10, st = store.get('mt-arc-brick', { m: 0, best: {} }); if (!st.best) st.best = {};
      let mode = st.m >= -1 && st.m < BRM.length ? st.m : 0, len = 2, col = 'R', bricks = [], hist = [], won = false, nid = 1;
      const cell = Array(W * H).fill(0);
      const bar = k.add('div', 'brkbar'), board = k.add('div', 'brk'), tools = k.add('div', 'brktools');
      board.innerHTML = cell.map((_, i) => `<button data-i="${i}" aria-label="${(i / W | 0) + 1}-${i % W + 1}"></button>`).join(''); const els = [...board.children];
      const tgt = () => mode >= 0 ? BRM[mode].g.join('') : null;
      const minBricks = m => BRM[m].g.reduce((s, row) => s + (row.match(/([A-Z])\1*/g) || []).reduce((a, run) => a + Math.ceil(run.length / 4), 0), 0);
      const byId = id => bricks.find(b => b.id === id);
      const save = () => { st.m = mode; if (mode < 0) st.free = bricks.map(b => [b.r, b.c, b.L, b.col]); store.set('mt-arc-brick', st); };
      const drawBar = () => { bar.innerHTML = BRM.map((m, n) => `<button data-m="${n}" class="${n === mode ? 'on' : ''}" title="${esc(X(m.n))}">${m.e}${st.best[n] ? '<i>✓</i>' : ''}</button>`).join('') + `<button data-m="-1" class="free${mode < 0 ? ' on' : ''}">🎨 ${esc(BL('free'))}</button>`; };
      const drawTools = () => {
        tools.innerHTML = `<div class="brklen">${[1, 2, 3, 4].map(n => `<button data-l="${n}" class="${n === len ? 'on' : ''}" aria-label="${n}"><span style="--b:${BRC[col]}">${'<i></i>'.repeat(n)}</span></button>`).join('')}</div>` +
          `<div class="brkcol">${Object.keys(BRC).map(c => `<button data-c="${c}" class="${c === col ? 'on' : ''}" style="--b:${BRC[c]}" aria-label="${c}"></button>`).join('')}</div>` +
          `<div class="brkact"><button data-a="undo" ${hist.length ? '' : 'disabled'}>↶ ${esc(u('undo'))}</button>${mode < 0 ? `<button data-a="clear" ${bricks.length ? '' : 'disabled'}>🗑 ${esc(BL('clear'))}</button>` : ''}</div>`;
      };
      const render = () => {
        const t = tgt();
        els.forEach((el, i) => {
          const id = cell[i], b = id && byId(id), c = i % W; let cls = '';
          if (b) { cls = 'f'; if (c === b.c) cls += ' l'; if (c === b.c + b.L - 1) cls += ' r'; if (i < W || !cell[i - W]) cls += ' top'; if (t && t[i] !== b.col) cls += ' bad'; if (b.fresh) cls += ' bdrop'; el.style.setProperty('--b', BRC[b.col]); }
          else if (t && t[i] !== '.') { cls = 't'; el.style.setProperty('--b', BRC[t[i]]); }
          else el.style.removeProperty('--b');
          el.className = cls;
        });
        bricks.forEach(b => { b.fresh = false; });
        const done = Object.keys(st.best).length;
        k.stat(mode >= 0 ? `${BRM[mode].e} ${esc(X(BRM[mode].n))} · 🧱 <b>${bricks.length}</b>` : `🎨 ${esc(BL('free'))} · 🧱 <b>${bricks.length}</b>`);
        k.side(`${esc(BL('done'))} <b>${done}/${BRM.length}</b>`);
        drawTools();
      };
      const put = (b, fresh) => { bricks.push(b); b.fresh = fresh; for (let n = 0; n < b.L; n++) cell[b.r * W + b.c + n] = b.id; };
      const take = b => { bricks = bricks.filter(x => x !== b); for (let n = 0; n < b.L; n++) cell[b.r * W + b.c + n] = 0; };
      const check = () => {
        const t = tgt(); if (!t || won) return;
        for (let i = 0; i < W * H; i++) { const b = cell[i] && byId(cell[i]); if (t[i] === '.' ? b : !b || b.col !== t[i]) return; }
        won = true; const n = bricks.length, m = minBricks(mode), name = X(BRM[mode].n);
        if (!st.best[mode] || n < st.best[mode]) st.best[mode] = n;
        const was = mode; mode = mode + 1 < BRM.length ? mode + 1 : -1; save(); drawBar(); render();
        [523, 659, 784, 1046].forEach((f, j) => k.later(() => beep(f, .14, 'triangle', .05), j * 120));
        k.later(() => k.end(true, BL('built', { x: name.toLowerCase(), n, m }), false, null, BL(was + 1 < BRM.length ? 'next' : 'toFree')), 600);
      };
      const flash = (r, c0, L) => { for (let n = 0; n < L; n++) { const c = c0 + n; if (c >= 0 && c < W) { const el = els[r * W + c]; el.classList.add('no'); k.later(() => el.classList.remove('no'), 300); } } };
      const tap = i => {
        if (won) return; const r = i / W | 0, c0 = i % W;
        if (cell[i]) { const b = byId(cell[i]); take(b); hist.push({ t: 'del', b }); beep(300, .05, 'triangle', .03); save(); render(); return; }
        // Positions possibles qui couvrent la case touchée ; en mode modèle, on préfère celle qui suit le modèle.
        const t = tgt(), cand = [];
        for (let s = c0; s > c0 - len; s--) { if (s < 0 || s + len > W) continue; let free = true, match = 0;
          for (let n = 0; n < len; n++) { const j = r * W + s + n; if (cell[j]) { free = false; break; } if (t && t[j] === col) match++; }
          if (free) cand.push({ s, match }); }
        if (!cand.length) { beep(140, .08, 'square', .03); flash(r, c0, len); k.toast(BL('noRoom')); return; }
        cand.sort((a, b) => b.match - a.match || (c0 - a.s) - (c0 - b.s));
        const b = { id: nid++, r, c: cand[0].s, L: len, col }; put(b, true); hist.push({ t: 'add', b });
        beep(420 + len * 60, .05, 'triangle', .04); save(); render(); check();
      };
      const undo = () => { const h = hist.pop(); if (!h || won) return; if (h.t === 'add') take(h.b); else put(h.b, true); click(); save(); render(); };
      const setMode = m => { mode = m; bricks = []; hist = []; cell.fill(0); won = false;
        if (mode < 0 && Array.isArray(st.free)) st.free.forEach(([r, c, L, cl]) => { if (r >= 0 && r < H && c >= 0 && c + L <= W && BRC[cl] && [...Array(L).keys()].every(n => !cell[r * W + c + n])) put({ id: nid++, r, c, L, col: cl }, false); });
        save(); drawBar(); render(); };
      k.on(board, 'click', e => { const b = e.target.closest('[data-i]'); if (b) tap(+b.dataset.i); });
      k.on(bar, 'click', e => { const b = e.target.closest('[data-m]'); if (!b) return; click(); setMode(+b.dataset.m); });
      k.on(tools, 'click', e => { const b = e.target.closest('button'); if (!b || b.disabled) return;
        if (b.dataset.l) { len = +b.dataset.l; click(); render(); }
        else if (b.dataset.c) { col = b.dataset.c; click(); render(); }
        else if (b.dataset.a === 'undo') undo();
        else if (b.dataset.a === 'clear') { bricks.slice().forEach(x => take(x)); hist = []; click(); save(); render(); } });
      k.key(e => { if (/^[1-4]$/.test(e.key)) { len = +e.key; render(); } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); undo(); } });
      setMode(mode);
    } });


  // ================= Tô tượng et Tranh cát : moteur commun de coloriage =================
  const PAINT = ['#e8403a', '#ff8a2a', '#f6c82a', '#d8a830', '#9ad84a', '#3ab85a', '#3ac8c8', '#3a8ae8', '#1a3a8a', '#8a5ae8', '#e86ab8', '#ffb0c0', '#8a5a3a', '#f4f0e8', '#2a2a34'];
  const KB = {
    clear: T('Tout effacer', 'Clear all', 'Xóa hết'), gloss: T('Vernir', 'Varnish', 'Phủ bóng'),
    statueDone: T('Ta statuette est vernie et brille : elle est prête pour l’étagère !', 'Your figure is varnished and shining: it’s ready for the shelf!', 'Tượng đã phủ bóng sáng loáng, đem lên kệ trưng thôi!'),
    sandDone: T('Ton tableau de sable est terminé, on peut l’accrocher !', 'Your sand picture is finished, ready to hang!', 'Bức tranh cát đã xong, treo lên tường thôi!'),
    taller: T('Monter', 'Taller', 'Cao lên'), shorter: T('Baisser', 'Shorter', 'Thấp xuống'), fire: T('Cuire au four', 'Fire in the kiln', 'Nung lò'),
    shape: T('Pose le doigt sur l’argile qui tourne pour la modeler', 'Put your finger on the spinning clay to shape it', 'Đặt ngón tay lên đất đang quay để nặn'),
    baking: T('Le four chauffe…', 'The kiln is heating…', 'Lò đang nung…'), glaze: T('Choisis un émail et touche le vase pour le décorer', 'Pick a glaze and touch the pot to decorate it', 'Chọn men rồi chạm vào bình để trang trí'),
    solid: T('Uni', 'Plain', 'Trơn'), dots: T('Points', 'Dots', 'Chấm'), wave: T('Vagues', 'Waves', 'Sóng'), finish: T('Terminé', 'Done', 'Xong'),
    potDone: T('Ton vase est sorti du four, émaillé et brillant !', 'Your pot is out of the kiln, glazed and shiny!', 'Chiếc bình đã ra lò, tráng men bóng đẹp!'), pots: T('Vases', 'Pots', 'Bình'),
    numDone: T('Bravo, tous les numéros sont peints : ton tableau est terminé !', 'Well done, every number is painted: your picture is finished!', 'Giỏi quá, tô hết các số rồi: bức tranh đã hoàn thành!')
  };
  const colorBook = (k, o) => {
    const st = store.get('mt-arc-' + o.id, { p: 0, f: {} }); if (!st.f || typeof st.f !== 'object') st.f = {};
    let pi = st.p >= 0 && st.p < o.pics.length ? st.p : 0, col = 0, hist = [], glossOn = false, celebrated = false;
    const uid = 'kb' + rnd(1e9), SVGNS = 'http://www.w3.org/2000/svg';
    const bar = k.add('div', 'kkbar'), wrap = k.add('div', 'kbk ' + (o.sand ? 'ksand' : o.num ? 'knumb' : 'kstat')), pal = k.add('div', 'kpal'), act = k.add('div', 'kkact');
    // Sable : chaque couleur est un motif de grains (plus des paillettes).
    const grains = (base, light, dark) => { let d = `<rect width="8" height="8" fill="${base}"/>`; for (let n = 0; n < 10; n++) d += `<circle cx="${(Math.random() * 8).toFixed(1)}" cy="${(Math.random() * 8).toFixed(1)}" r="${(.35 + Math.random() * .5).toFixed(2)}" fill="${n % 2 ? light : dark}"/>`; return d; };
    const defs = o.sand ? `<defs>${PAINT.map((c, i) => `<pattern id="${uid}-${i}" width="8" height="8" patternUnits="userSpaceOnUse">${grains(c, '#ffffff66', '#00000040')}</pattern>`).join('')}<pattern id="${uid}-g" width="8" height="8" patternUnits="userSpaceOnUse">${grains('#e8c050', '#ffffff', '#fff6b0')}</pattern></defs>` : '';
    const fillOf = c => c == null ? o.blank : o.sand ? `url(#${uid}-${c})` : PAINT[c];
    const regions = () => [...wrap.querySelectorAll('[data-r]')];
    const cur = () => st.f[pi] || (st.f[pi] = {});
    // Peinture par numéros : chaque zone attend une couleur, numérotée dans l'ordre d'apparition.
    const used = () => [...new Set(Object.values(o.pics[pi].ans || {}))];
    const save = () => { st.p = pi; store.set('mt-arc-' + o.id, st); };
    const stat = () => { const rs = regions(), f = cur(), n = rs.filter(r => f[r.dataset.r] != null).length; k.stat(`${o.pics[pi].e} ${esc(X(o.pics[pi].n))} · <b>${n}/${rs.length}</b>`); return [n, rs.length]; };
    const drawBar = () => { bar.innerHTML = o.pics.map((p, i) => `<button data-p="${i}" class="${i === pi ? 'on' : ''}" title="${esc(X(p.n))}">${p.e}</button>`).join(''); };
    const drawPal = () => {
      if (o.num) { const us = used(), f = cur(), ans = o.pics[pi].ans; if (!us.includes(col)) col = us[0];
        pal.innerHTML = us.map((c, i) => { const done = Object.keys(ans).every(r => ans[r] !== c || f[r] === c); return `<button data-c="${c}" class="knb${c === col ? ' on' : ''}${done ? ' kdone' : ''}" style="background:${PAINT[c]}">${done ? '✓' : i + 1}</button>`; }).join(''); return; }
      pal.innerHTML = PAINT.map((c, i) => `<button data-c="${i}" class="${i === col ? 'on' : ''}" style="background:${c}" aria-label="${c}"></button>`).join('') + (o.sand ? `<button data-c="g" class="kglit${col === 'g' ? ' on' : ''}" aria-label="✨">✨</button>` : ''); };
    const drawAct = () => { act.innerHTML = `<button data-a="undo" ${hist.length ? '' : 'disabled'}>↶ ${esc(u('undo'))}</button><button data-a="clear">🧽 ${esc(X(KB.clear))}</button>` + (o.sand || o.num ? '' : `<button data-a="gloss" class="${glossOn ? 'on' : ''}">✨ ${esc(X(KB.gloss))}</button>`); };
    const labels = () => { const f = cur(); wrap.querySelectorAll('.knl text').forEach(t => { t.style.display = f[t.dataset.for] != null ? 'none' : ''; }); };
    const numbers = p => { const svg = wrap.querySelector('svg'), g = document.createElementNS(SVGNS, 'g'), us = used(); g.setAttribute('class', 'knl'); g.setAttribute('pointer-events', 'none');
      regions().forEach(r => { const key = r.dataset.r, n = us.indexOf(p.ans[key]) + 1; if (!n) return; const at = p.at && p.at[key];
        const pts = at ? (Array.isArray(at[0]) ? at : [at]) : (r.tagName.toLowerCase() === 'g' ? [...r.children] : [r]).map(e => { const b = e.getBBox(); return [b.x + b.width / 2, b.y + b.height / 2, Math.min(b.width, b.height)]; });
        pts.forEach(([px, py, sz]) => { const t = document.createElementNS(SVGNS, 'text'); t.setAttribute('x', px.toFixed(1)); t.setAttribute('y', py.toFixed(1)); t.setAttribute('font-size', (sz ? Math.max(5, Math.min(12, sz * .45)) : 9).toFixed(1)); t.dataset.for = key; t.textContent = n; g.appendChild(t); }); });
      svg.appendChild(g); labels(); };
    const draw = () => { const p = o.pics[pi], f = cur();
      const [, , vw, vh] = p.vb.split(' '), rel = v => `<image class="krel${v}" href="decors3d/reliefs/${o.id}${pi}${v}.webp" width="${vw}" height="${vh}" preserveAspectRatio="none" pointer-events="none" onerror="this.remove()"/>`;   // volume rendu dans Blender (outils/reliefs3d.py)
      wrap.innerHTML = `<svg viewBox="${p.vb}" xmlns="http://www.w3.org/2000/svg">${defs}${p.svg}${rel('')}${rel('-v')}${p.shine ? `<g class="kshine" pointer-events="none">${p.shine}</g>` : ''}</svg>`;
      wrap.classList.toggle('kgloss', glossOn); regions().forEach(r => { r.style.fill = fillOf(f[r.dataset.r]); }); if (o.num) numbers(p); stat(); drawBar(); drawPal(); drawAct(); };
    k.on(wrap, 'click', e => { const r = e.target.closest('[data-r]'); if (!r) return; const f = cur(), key = r.dataset.r, prev = f[key];
      if (o.num) { const want = o.pics[pi].ans[key]; if (want == null || prev === want) return;
        if (col !== want) { beep(170, .12, 'square', .025); r.classList.remove('kwrong'); void r.getBoundingClientRect(); r.classList.add('kwrong'); return; } }
      if (prev === col) return;
      hist.push([pi, key, prev]); f[key] = col; r.style.fill = fillOf(col); r.classList.remove('kpop'); void r.getBoundingClientRect(); r.classList.add('kpop');
      if (o.sand) [0, 45, 90, 135, 180].forEach(t => k.later(() => beep(1800 + rnd(1800), .02, 'triangle', .01), t)); else beep(480 + rnd(160), .05, 'sine', .03);
      save(); drawAct(); if (o.num) { labels(); drawPal(); } const [n, t] = stat();
      if ((o.sand || o.num) && n === t && !celebrated) { celebrated = true; [523, 659, 784].forEach((fq, j) => k.later(() => beep(fq, .15, 'triangle', .05), 300 + j * 120)); k.later(() => k.end(true, X(o.num ? KB.numDone : KB.sandDone), true), 800); } });
    k.on(bar, 'click', e => { const b = e.target.closest('[data-p]'); if (!b) return; click(); pi = +b.dataset.p; hist = []; glossOn = false; celebrated = false; save(); draw(); });
    k.on(pal, 'click', e => { const b = e.target.closest('[data-c]'); if (!b) return; click(); col = b.dataset.c === 'g' ? 'g' : +b.dataset.c; drawPal(); });
    k.on(act, 'click', e => { const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; click();
      if (b.dataset.a === 'undo') { const h = hist.pop(); if (h) { const [p, key, prev] = h; const f = st.f[p] || {}; if (prev == null) delete f[key]; else f[key] = prev; if (p !== pi) pi = p; celebrated = false; save(); draw(); } }
      else if (b.dataset.a === 'clear') { st.f[pi] = {}; hist = []; glossOn = false; celebrated = false; save(); draw(); }
      else { glossOn = !glossOn; wrap.classList.toggle('kgloss', glossOn); drawAct(); if (glossOn) { beep(1200, .3, 'sine', .04); k.later(() => k.end(true, X(KB.statueDone), true), 700); } } });
    draw();
  };
  const petals = (cx, cy, r, d, n = 5) => [...Array(n).keys()].map(i => { const a = i * 2 * Math.PI / n - Math.PI / 2; return `<circle cx="${(cx + Math.cos(a) * d).toFixed(1)}" cy="${(cy + Math.sin(a) * d).toFixed(1)}" r="${r}"/>`; }).join('');
  const EYE = (cx, cy, r = 5) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#2a1a10"/><circle cx="${cx + r * .35}" cy="${cy - r * .35}" r="${(r * .32).toFixed(1)}" fill="#fff"/>`;
  const SHADOW = '<ellipse cx="100" cy="218" rx="78" ry="9" fill="#0000002a"/>';

  // ================= Tô tượng =================
  const STATUES = [
    { e: '🐷', n: T('Le cochon tirelire', 'The piggy bank', 'Heo đất'), vb: '0 0 200 230',
      svg: SHADOW + '<g data-r="legs"><ellipse cx="56" cy="190" rx="15" ry="22"/><ellipse cx="84" cy="194" rx="15" ry="22"/><ellipse cx="124" cy="194" rx="15" ry="22"/><ellipse cx="150" cy="190" rx="15" ry="22"/></g>' +
        '<circle data-r="tail" cx="176" cy="114" r="9"/><ellipse data-r="body" cx="106" cy="132" rx="74" ry="58"/><ellipse data-r="belly" cx="108" cy="156" rx="46" ry="24"/>' +
        `<g data-r="flower">${petals(130, 112, 8, 10)}</g><circle data-r="fheart" cx="130" cy="112" r="6"/><g data-r="flower2">${petals(160, 140, 5, 7)}</g>` +
        '<g data-r="ears"><path d="M36 76 L40 38 L64 64z"/><path d="M66 64 L82 34 L92 66z"/></g><circle data-r="head" cx="58" cy="104" r="36"/><circle data-r="cheek" cx="68" cy="118" r="8"/>' +
        '<ellipse data-r="snout" cx="26" cy="110" rx="15" ry="13"/><ellipse cx="21" cy="109" rx="2.5" ry="4" fill="#3a2a20"/><ellipse cx="31" cy="109" rx="2.5" ry="4" fill="#3a2a20"/>' + EYE(48, 92) + '<rect x="112" y="76" width="30" height="5" rx="2.5" fill="#3a2a20"/>',
      shine: '<ellipse cx="86" cy="98" rx="30" ry="12" fill="#fff" opacity=".45" transform="rotate(-18 86 98)"/><ellipse cx="46" cy="84" rx="10" ry="5" fill="#fff" opacity=".5"/><circle cx="176" cy="110" r="3" fill="#fff" opacity=".6"/>' },
    { e: '🐱', n: T('Le chat', 'The cat', 'Con mèo'), vb: '0 0 200 230',
      svg: SHADOW + '<path data-r="tail" d="M146 200 C192 196 194 150 180 132 C174 124 164 130 168 138 C178 160 170 182 140 186z"/><ellipse data-r="body" cx="100" cy="168" rx="54" ry="48"/><ellipse data-r="belly" cx="100" cy="180" rx="30" ry="30"/>' +
        '<g data-r="paws"><ellipse cx="78" cy="212" rx="17" ry="10"/><ellipse cx="122" cy="212" rx="17" ry="10"/></g><g data-r="ears"><path d="M54 74 L58 24 L94 52z"/><path d="M146 74 L142 24 L106 52z"/></g>' +
        '<g data-r="inear"><path d="M62 60 L64 36 L82 52z"/><path d="M138 60 L136 36 L118 52z"/></g><ellipse data-r="head" cx="100" cy="88" rx="52" ry="44"/><ellipse data-r="patch" cx="128" cy="72" rx="16" ry="12"/>' +
        '<ellipse data-r="muzzle" cx="100" cy="106" rx="22" ry="14"/><path data-r="nose" d="M93 98 h14 l-7 8z"/>' + EYE(78, 84, 6) + EYE(122, 84, 6) +
        '<path d="M100 106 v6 M92 114 q8 6 16 0 M70 104 h-24 M70 110 l-22 6 M130 104 h24 M130 110 l22 6" stroke="#5a4a3a" stroke-width="2" fill="none" stroke-linecap="round"/>' +
        '<path data-r="collar" d="M60 126 q40 18 80 0 v11 q-40 18 -80 0z"/><circle data-r="bell" cx="100" cy="146" r="9"/>',
      shine: '<ellipse cx="80" cy="62" rx="20" ry="8" fill="#fff" opacity=".45" transform="rotate(-15 80 62)"/><ellipse cx="78" cy="150" rx="16" ry="8" fill="#fff" opacity=".35"/><circle cx="96" cy="142" r="3" fill="#fff" opacity=".7"/>' },
    { e: '🐰', n: T('Le lapin', 'The rabbit', 'Con thỏ'), vb: '0 0 200 230',
      svg: SHADOW + '<g data-r="ears"><ellipse cx="80" cy="46" rx="14" ry="40" transform="rotate(-10 80 46)"/><ellipse cx="120" cy="46" rx="14" ry="40" transform="rotate(10 120 46)"/></g>' +
        '<g data-r="inear"><ellipse cx="80" cy="48" rx="6" ry="28" transform="rotate(-10 80 48)"/><ellipse cx="120" cy="48" rx="6" ry="28" transform="rotate(10 120 48)"/></g>' +
        '<ellipse data-r="body" cx="100" cy="168" rx="50" ry="50"/><ellipse data-r="belly" cx="96" cy="178" rx="28" ry="30"/><g data-r="feet"><ellipse cx="72" cy="212" rx="22" ry="10"/><ellipse cx="128" cy="212" rx="22" ry="10"/></g>' +
        '<circle data-r="head" cx="100" cy="102" r="40"/><g data-r="cheeks"><circle cx="76" cy="114" r="8"/><circle cx="124" cy="114" r="8"/></g>' + EYE(86, 96) + EYE(114, 96) +
        '<path d="M96 108 h8 l-4 5z" fill="#e8708a"/><path d="M100 113 v4 M94 119 q6 4 12 0" stroke="#5a4a3a" stroke-width="2" fill="none" stroke-linecap="round"/>' +
        '<g data-r="leaves"><path d="M128 150 q-8 -22 4 -26 q4 12 2 26z"/><path d="M140 146 q4 -24 18 -20 q-8 10 -12 20z"/></g><path data-r="carrot" d="M122 150 L160 142 L150 200z"/>' +
        '<g data-r="arms"><ellipse cx="128" cy="156" rx="12" ry="9"/><ellipse cx="148" cy="170" rx="12" ry="9"/></g>',
      shine: '<ellipse cx="84" cy="80" rx="16" ry="7" fill="#fff" opacity=".5" transform="rotate(-20 84 80)"/><ellipse cx="80" cy="150" rx="16" ry="8" fill="#fff" opacity=".35"/><ellipse cx="76" cy="22" rx="4" ry="10" fill="#fff" opacity=".5" transform="rotate(-10 76 22)"/>' },
    { e: '🐟', n: T('La carpe', 'The carp', 'Cá chép'), vb: '0 0 200 230',
      svg: SHADOW + '<path data-r="wave" d="M28 206 q18 -16 36 0 t36 0 t36 0 t36 0 v12 h-144z"/><path data-r="tail" d="M150 112 L194 66 Q182 112 194 158z"/><g data-r="fins"><path d="M74 76 Q104 32 140 80z"/><path d="M84 148 Q100 180 128 148z"/></g>' +
        `<ellipse data-r="body" cx="100" cy="114" rx="68" ry="42"/><g data-r="scales">${[96, 112, 128].map(cy => [88, 104, 120, 136].map(cxx => `<circle cx="${cxx + (cy === 112 ? 8 : 0)}" cy="${cy}" r="8"/>`).join('')).join('')}</g>` +
        '<path data-r="head" d="M32 114 Q34 76 66 72 Q54 114 66 156 Q34 152 32 114z"/><path data-r="lip" d="M30 108 q-9 6 0 12 q6 -6 0 -12z"/>' + EYE(52, 104, 6) +
        '<path d="M34 120 q-12 8 -16 22 M38 122 q-6 10 -4 22" stroke="#5a4a3a" stroke-width="2" fill="none" stroke-linecap="round"/>',
      shine: '<ellipse cx="96" cy="90" rx="34" ry="8" fill="#fff" opacity=".45" transform="rotate(-6 96 90)"/><ellipse cx="46" cy="96" rx="8" ry="4" fill="#fff" opacity=".5"/>' },
    { e: '🦉', n: T('La chouette', 'The owl', 'Cú mèo'), vb: '0 0 200 230',
      svg: SHADOW + '<rect data-r="branch" x="26" y="204" width="148" height="12" rx="6"/><g data-r="wings"><path d="M42 118 Q18 170 62 198 Q54 150 42 118z"/><path d="M158 118 Q182 170 138 198 Q146 150 158 118z"/></g>' +
        '<ellipse data-r="body" cx="100" cy="138" rx="62" ry="70"/><ellipse data-r="belly" cx="100" cy="160" rx="40" ry="44"/><g data-r="spots"><circle cx="86" cy="150" r="6"/><circle cx="114" cy="150" r="6"/><circle cx="100" cy="172" r="6"/></g>' +
        '<g data-r="ears"><path d="M50 82 L42 40 L76 68z"/><path d="M150 82 L158 40 L124 68z"/></g><g data-r="face"><circle cx="78" cy="98" r="24"/><circle cx="122" cy="98" r="24"/></g>' +
        '<g data-r="iris"><circle cx="78" cy="98" r="14"/><circle cx="122" cy="98" r="14"/></g>' + EYE(78, 98, 8) + EYE(122, 98, 8) + '<path data-r="beak" d="M92 116 L108 116 L100 132z"/>' +
        '<g data-r="feet"><ellipse cx="84" cy="206" rx="12" ry="7"/><ellipse cx="116" cy="206" rx="12" ry="7"/></g>',
      shine: '<ellipse cx="74" cy="76" rx="18" ry="6" fill="#fff" opacity=".45" transform="rotate(-20 74 76)"/><ellipse cx="82" cy="150" rx="14" ry="6" fill="#fff" opacity=".35"/>' },
    { e: '🦆', n: T('Le canard', 'The duck', 'Con vịt'), vb: '0 0 200 230',
      svg: SHADOW + '<ellipse data-r="base" cx="104" cy="206" rx="82" ry="12"/><path data-r="tail" d="M158 150 L192 124 L178 172z"/><ellipse data-r="body" cx="110" cy="164" rx="66" ry="38"/>' +
        '<ellipse data-r="wing" cx="122" cy="160" rx="36" ry="20" transform="rotate(-12 122 160)"/><path data-r="neck" d="M50 112 Q46 146 72 156 L96 142 Q82 122 84 108z"/>' +
        '<circle data-r="head" cx="66" cy="96" r="30"/><circle data-r="cheek" cx="78" cy="108" r="6"/><path data-r="beak" d="M40 94 Q12 98 16 110 Q30 116 44 108z"/>' +
        '<g data-r="bow"><path d="M68 66 l-16 -10 v22z"/><path d="M68 66 l16 -10 v22z"/></g><circle data-r="knot" cx="68" cy="66" r="5"/>' + EYE(60, 90, 5),
      shine: '<ellipse cx="58" cy="76" rx="12" ry="5" fill="#fff" opacity=".5" transform="rotate(-25 58 76)"/><ellipse cx="96" cy="140" rx="24" ry="7" fill="#fff" opacity=".35"/>' },
    { e: '🐘', n: T('L’éléphant', 'The elephant', 'Con voi'), vb: '0 0 200 230',
      svg: SHADOW + '<path data-r="tail" d="M174 130 q18 10 10 32 l-5 -2 q4 -16 -9 -25z"/><g data-r="legs"><rect x="58" y="160" width="24" height="52" rx="9"/><rect x="88" y="166" width="24" height="48" rx="9"/><rect x="124" y="166" width="24" height="48" rx="9"/><rect x="150" y="160" width="24" height="52" rx="9"/></g>' +
        '<ellipse data-r="body" cx="114" cy="140" rx="66" ry="48"/><path data-r="cloth" d="M92 98 h56 l8 52 h-72z"/><rect data-r="trim" x="82" y="146" width="76" height="9" rx="3"/>' +
        '<circle data-r="head" cx="54" cy="104" r="32"/><ellipse data-r="ear" cx="76" cy="108" rx="22" ry="30"/><path data-r="trunk" d="M32 118 Q14 150 24 182 Q31 190 37 181 Q29 152 46 128z"/>' +
        '<path data-r="tusk" d="M44 130 q-8 14 6 22 q-2 -10 2 -19z"/><circle data-r="gem" cx="48" cy="78" r="7"/>' + EYE(42, 100, 5),
      shine: '<ellipse cx="44" cy="86" rx="12" ry="5" fill="#fff" opacity=".5" transform="rotate(-25 44 86)"/><ellipse cx="128" cy="112" rx="26" ry="7" fill="#fff" opacity=".35"/>' },
    { e: '🐢', n: T('La tortue', 'The turtle', 'Con rùa'), vb: '0 0 200 230',
      svg: SHADOW + '<g data-r="legs"><ellipse cx="58" cy="190" rx="18" ry="13"/><ellipse cx="140" cy="190" rx="18" ry="13"/></g><path data-r="tail" d="M34 176 L12 188 L36 190z"/>' +
        '<ellipse data-r="head" cx="172" cy="156" rx="24" ry="19"/><circle data-r="cheek" cx="182" cy="164" r="4"/><path data-r="shell" d="M34 182 Q38 94 100 90 Q162 94 166 182z"/>' +
        '<polygon data-r="plate" points="100,112 122,124 122,150 100,162 78,150 78,124"/><g data-r="plates"><polygon points="72,120 72,154 52,166 44,148 52,126"/><polygon points="128,120 128,154 148,166 156,148 148,126"/></g>' +
        '<rect data-r="rim" x="28" y="176" width="144" height="13" rx="6"/>' + EYE(178, 150, 4) + '<path d="M180 162 q6 4 10 -2" stroke="#5a4a3a" stroke-width="2" fill="none" stroke-linecap="round"/>',
      shine: '<ellipse cx="80" cy="106" rx="22" ry="7" fill="#fff" opacity=".45" transform="rotate(-18 80 106)"/><ellipse cx="166" cy="146" rx="7" ry="3" fill="#fff" opacity=".5"/>' }
  ];
  add({ id: 'totuong', grp: 'kid', c: ['#ffc0a0', '#d0603a'],
    name: T('Tô tượng', 'Tô tượng', 'Tô tượng'), sub: T('peindre une statuette', 'painting plaster figures', ''),
    help: T('Comme à la fête du village, choisis une statuette en plâtre blanc et peins-la : prends une couleur, puis touche une partie de la statuette pour la colorier. Quand tu as fini, appuie sur Vernir pour la faire briller. Tes couleurs sont gardées sur l’appareil.',
      'Like at the village fair, pick a white plaster figure and paint it: choose a colour, then tap a part of the figure to colour it. When you’re done, press Varnish to make it shine. Your colours are kept on this device.',
      'Như ở hội chợ, chọn một bức tượng thạch cao trắng rồi tô màu: chọn màu, rồi chạm vào từng phần của tượng để tô. Tô xong, bấm Phủ bóng cho tượng sáng loáng. Màu đã tô được lưu trên máy.'),
    icon: '<rect x="4" y="4" width="92" height="92" rx="14" fill="#fff4e8"/><ellipse cx="54" cy="56" rx="30" ry="24" fill="#ff9ab0" stroke="#7a5a4a" stroke-width="2"/><circle cx="30" cy="50" r="15" fill="#ffb0c0" stroke="#7a5a4a" stroke-width="2"/><ellipse cx="18" cy="54" rx="7" ry="6" fill="#ff8aa0" stroke="#7a5a4a" stroke-width="2"/><circle cx="58" cy="48" r="5" fill="#f6c82a"/><rect x="34" y="76" width="8" height="10" fill="#ff9ab0"/><rect x="64" y="76" width="8" height="10" fill="#ff9ab0"/><path d="M76 14l8 22" stroke="#8a5a3a" stroke-width="5" stroke-linecap="round"/><path d="M84 36l3 8" stroke="#3a8ae8" stroke-width="6" stroke-linecap="round"/>',
    init(k) { colorBook(k, { id: 'totuong', pics: STATUES, blank: '#efe8da' }); } });

  // ================= Tranh cát =================
  const SANDPICS = [
    { e: '🪷', n: T('La mare aux lotus', 'The lotus pond', 'Đầm sen'), vb: '0 0 200 200',
      svg: '<rect data-r="sky" width="200" height="122"/><circle data-r="sun" cx="160" cy="36" r="20"/><path data-r="bird" d="M26 44 q10 -12 20 0 q10 -12 20 0 q-10 -4 -20 6 q-10 -10 -20 -6z"/><rect data-r="water" y="122" width="200" height="78"/>' +
        '<path data-r="pad1" d="M8 172 q42 -30 84 0 q-42 20 -84 0z"/><path data-r="pad2" d="M118 182 q38 -26 76 0 q-38 18 -76 0z"/><path data-r="stem" d="M97 168 h7 v-44 h-7z"/>' +
        '<path data-r="pb" d="M100 126 q-36 -10 -40 -46 q30 4 40 46z"/><path data-r="pc" d="M100 126 q36 -10 40 -46 q-30 4 -40 46z"/><path data-r="pm" d="M100 126 q-20 -32 0 -70 q20 38 0 70z"/>' +
        '<path data-r="pl" d="M100 128 q-32 -4 -48 -24 q28 -8 48 24z"/><path data-r="pr" d="M100 128 q32 -4 48 -24 q-28 -8 -48 24z"/>' },
    { e: '🦋', n: T('Le papillon', 'The butterfly', 'Con bướm'), vb: '0 0 200 200',
      svg: '<rect data-r="bg" width="200" height="200"/><path data-r="grass" d="M0 172 q50 -22 100 0 t100 0 v28 h-200z"/>' +
        `<g data-r="flower">${petals(36, 166, 7, 9)}</g><circle data-r="fcenter" cx="36" cy="166" r="6"/>` +
        '<path data-r="w1" d="M98 96 C70 38 18 38 28 80 C34 106 70 108 98 100z"/><path data-r="w2" d="M102 96 C130 38 182 38 172 80 C166 106 130 108 102 100z"/>' +
        '<path data-r="w3" d="M98 104 C70 110 38 130 54 152 C68 168 92 138 98 112z"/><path data-r="w4" d="M102 104 C130 110 162 130 146 152 C132 168 108 138 102 112z"/>' +
        '<g data-r="spots"><circle cx="56" cy="72" r="10"/><circle cx="144" cy="72" r="10"/><circle cx="68" cy="138" r="7"/><circle cx="132" cy="138" r="7"/></g>' +
        '<ellipse data-r="body" cx="100" cy="104" rx="7" ry="32"/><path d="M97 76 q-8 -22 -20 -26 M103 76 q8 -22 20 -26" stroke="#111" stroke-width="3.2" fill="none" stroke-linecap="round"/><circle cx="77" cy="50" r="4" fill="#111"/><circle cx="123" cy="50" r="4" fill="#111"/>' },
    { e: '🏡', n: T('La maison au soleil', 'The house in the sun', 'Ngôi nhà và mặt trời'), vb: '0 0 200 200',
      svg: '<rect data-r="sky" width="200" height="142"/><circle data-r="sun" cx="34" cy="34" r="18"/><path data-r="cloud" d="M116 44 q4 -16 20 -10 q10 -14 24 0 q16 0 12 14z"/>' +
        '<rect data-r="ground" y="142" width="200" height="58"/><path data-r="path" d="M82 162 h16 l22 38 h-50z"/><rect data-r="wall" x="48" y="98" width="84" height="64"/><path data-r="roof" d="M38 102 L90 56 L142 102z"/>' +
        '<rect data-r="door" x="80" y="126" width="22" height="36"/><g data-r="win"><rect x="56" y="110" width="16" height="16"/><rect x="110" y="110" width="16" height="16"/></g>' +
        '<rect data-r="trunk" x="160" y="122" width="12" height="42"/><circle data-r="crown" cx="166" cy="106" r="24"/>' },
    { e: '⛵', n: T('Le voilier', 'The sailing boat', 'Thuyền buồm'), vb: '0 0 200 200',
      svg: '<rect data-r="sky" width="200" height="122"/><circle data-r="sun" cx="40" cy="38" r="16"/><path data-r="cloud" d="M120 40 q4 -14 18 -8 q8 -12 22 0 q14 0 10 12z"/><rect data-r="sea" y="122" width="200" height="78"/>' +
        '<path data-r="foam" d="M0 160 q25 -10 50 0 t50 0 t50 0 t50 0 v12 q-25 10 -50 0 t-50 0 t-50 0 t-50 0z"/><rect data-r="mast" x="97" y="38" width="6" height="92"/>' +
        '<path data-r="sail1" d="M95 122 V46 L56 122z"/><path data-r="sail2" d="M105 122 V58 L142 122z"/><path data-r="flag" d="M103 38 l16 6 l-16 6z"/><path data-r="hull" d="M46 126 H154 L138 150 H62z"/>' },
    { e: '🏔️', n: T('Montagnes au couchant', 'Mountains at sunset', 'Núi lúc hoàng hôn'), vb: '0 0 200 200',
      svg: '<rect data-r="sky" width="200" height="132"/><circle data-r="sun" cx="100" cy="104" r="30"/><path data-r="mt1" d="M-10 132 L52 62 L114 132z"/><path data-r="mt2" d="M86 132 L150 72 L214 132z"/>' +
        '<path data-r="snow" d="M52 62 L40 76 L52 72 L64 76z M150 72 L138 84 L150 80 L162 84z"/><rect data-r="lake" y="132" width="200" height="68"/><path data-r="hill" d="M0 200 V156 Q60 136 120 160 T200 152 V200z"/>' +
        '<rect data-r="trunk" x="156" y="166" width="7" height="16"/><path data-r="pine" d="M159 136 L174 168 L144 168z"/><path d="M24 40 q6 -6 12 0 q6 -6 12 0 M60 26 q5 -5 10 0 q5 -5 10 0" stroke="#111" stroke-width="2.4" fill="none"/>' },
    { e: '🐠', n: T('L’aquarium', 'The aquarium', 'Bể cá'), vb: '0 0 200 200',
      svg: '<rect data-r="water" width="200" height="200"/><path data-r="sand" d="M0 172 q50 -12 100 0 t100 0 v28 h-200z"/><path data-r="weed1" d="M30 176 q-12 -30 4 -64 q8 34 2 64z"/><path data-r="weed2" d="M172 176 q12 -42 -4 -74 q-8 34 0 74z"/>' +
        '<path data-r="tail" d="M138 92 L176 64 L168 92 L176 120z"/><path data-r="fin" d="M88 68 q16 -24 34 0z"/><ellipse data-r="fish" cx="100" cy="94" rx="44" ry="28"/><path data-r="stripe" d="M86 68 q-10 26 0 52 h12 q-10 -26 0 -52z"/>' +
        '<g data-r="bubbles"><circle cx="58" cy="46" r="6"/><circle cx="48" cy="26" r="4"/><circle cx="62" cy="14" r="3"/></g><polygon data-r="star" points="120,164 124,174 135,174 126,180 130,190 120,184 110,190 114,180 105,174 116,174"/>' + EYE(74, 88, 6) },
    { e: '💐', n: T('Le vase de fleurs', 'The flower vase', 'Bình hoa'), vb: '0 0 200 200',
      svg: '<rect data-r="wall" width="200" height="150"/><rect data-r="table" y="150" width="200" height="50"/><g data-r="leaves"><path d="M96 92 q-26 -6 -32 -24 q22 2 32 24z"/><path d="M104 92 q26 -6 32 -24 q-22 2 -32 24z"/></g>' +
        '<g data-r="stems"><path d="M97 94 L76 54 L80 52 L101 92z"/><rect x="98" y="44" width="4" height="50"/><path d="M103 92 L124 56 L128 58 L107 94z"/></g>' +
        `<g data-r="fl1">${petals(76, 48, 9, 11)}</g><g data-r="fl2">${petals(100, 36, 10, 12, 6)}</g><g data-r="fl3">${petals(128, 52, 9, 11)}</g>` +
        '<g data-r="hearts"><circle cx="76" cy="48" r="7"/><circle cx="100" cy="36" r="8"/><circle cx="128" cy="52" r="7"/></g>' +
        '<path data-r="vase" d="M80 150 Q62 124 84 100 L84 90 H116 V100 Q138 124 120 150z"/><path data-r="band" d="M70 120 Q100 128 130 120 L132 130 Q100 138 68 130z"/>' }
  ];
  add({ id: 'tranhcat', grp: 'kid', c: ['#f2c27a', '#3a8ac8'],
    name: T('Tranh cát', 'Tranh cát', 'Tranh cát'), sub: T('la peinture au sable', 'sand painting', ''),
    help: T('Comme les tableaux de sable vendus devant l’école : choisis une couleur de sable (ou les paillettes ✨), puis touche une zone du dessin pour la saupoudrer. Remplis toutes les zones pour finir le tableau.',
      'Like the sand pictures sold outside school: pick a colour of sand (or the glitter ✨), then tap an area of the picture to sprinkle it. Fill every area to finish the picture.',
      'Như tranh cát bán trước cổng trường: chọn một màu cát (hoặc kim tuyến ✨), rồi chạm vào một mảng của bức tranh để rắc cát. Rắc kín mọi mảng là xong bức tranh.'),
    icon: '<rect x="4" y="4" width="92" height="92" rx="14" fill="#5a3a1a"/><rect x="12" y="12" width="60" height="76" rx="4" fill="#fdfaf2"/><rect x="12" y="12" width="60" height="44" fill="#7ac8f0"/><circle cx="56" cy="28" r="9" fill="#f6c82a" stroke="#111" stroke-width="2.5"/><path d="M42 56 q-14 -6 -14 -22 q14 4 14 22z M42 56 q14 -6 14 -22 q-14 4 -14 22z" fill="#ff8ab0" stroke="#111" stroke-width="2.5"/><rect x="12" y="56" width="60" height="32" fill="#3ab85a"/><rect x="78" y="40" width="12" height="40" rx="5" fill="#e8403a"/><path d="M84 80 v10" stroke="#e8403a" stroke-width="3" stroke-dasharray="2 3"/>',
    init(k) { colorBook(k, { id: 'tranhcat', pics: SANDPICS, blank: '#fdfaf2', sand: true }); } });

  // ================= Tranh số hóa (peinture par numéros) =================
  const starPts = (cx, cy, R, r, n = 5) => [...Array(2 * n).keys()].map(i => { const a = i * Math.PI / n - Math.PI / 2, d = i % 2 ? r : R; return `${(cx + Math.cos(a) * d).toFixed(1)},${(cy + Math.sin(a) * d).toFixed(1)}`; }).join(' ');
  const bow = (R, w = 8) => `M${100 - R} 150 A${R} ${R} 0 0 1 ${100 + R} 150 L${100 + R - w} 150 A${R - w} ${R - w} 0 0 0 ${100 - R + w} 150z`;
  const NUMPICS = [
    { e: '🎈', n: T('La montgolfière', 'The hot-air balloon', 'Khinh khí cầu'), vb: '0 0 200 200',
      svg: '<rect data-r="sky" width="200" height="200"/><circle data-r="sun" cx="168" cy="30" r="14"/><path data-r="cloud1" d="M16 64 q4 -14 18 -8 q8 -12 22 0 q14 0 10 12z"/><path data-r="cloud2" d="M132 118 q4 -12 16 -7 q8 -10 20 0 q12 0 9 10z"/>' +
        '<path data-r="bl" d="M100 30 C40 30 40 110 100 130 C70 110 70 40 100 30z"/><path data-r="br" d="M100 30 C160 30 160 110 100 130 C130 110 130 40 100 30z"/><path data-r="bm" d="M100 30 C70 40 70 110 100 130 C130 110 130 40 100 30z"/>' +
        '<path d="M86 124 L91 146 M114 124 L109 146" stroke="#555" stroke-width="1.5"/><rect data-r="basket" x="88" y="146" width="24" height="17" rx="3"/>' +
        '<path data-r="hill1" d="M0 200 V170 Q50 150 100 170 T200 165 V200z"/><path data-r="hill2" d="M0 200 V185 Q70 168 140 188 T200 180 V200z"/>',
      ans: { sky: 6, sun: 2, cloud1: 13, cloud2: 13, bl: 0, bm: 2, br: 0, basket: 12, hill1: 5, hill2: 4 },
      at: { sky: [24, 112], bl: [60, 80], br: [140, 80], bm: [100, 76], hill1: [30, 171], hill2: [150, 192] } },
    { e: '🏮', n: T('La lanterne étoile', 'The star lantern', 'Đèn ông sao'), vb: '0 0 200 200',
      svg: `<rect data-r="night" width="200" height="200"/><circle data-r="moon" cx="162" cy="38" r="20"/><g data-r="stars"><polygon points="${starPts(30, 30, 7, 3)}"/><polygon points="${starPts(72, 18, 6, 2.5)}"/><polygon points="${starPts(36, 84, 6, 2.5)}"/></g>` +
        `<path data-r="stick" d="M146 100 L196 76 L199 82 L149 106z"/><polygon data-r="star" points="${starPts(100, 120, 56, 24)}"/><circle data-r="heart" cx="100" cy="120" r="15"/>` +
        '<g data-r="tassels"><path d="M64 164 l-6 26 h12z"/><path d="M136 164 l-6 26 h12z"/></g><path data-r="grass" d="M0 200 V188 q50 -10 100 0 t100 0 V200z"/>',
      ans: { night: 8, moon: 2, stars: 13, stick: 12, star: 0, heart: 2, tassels: 1, grass: 5 },
      at: { night: [20, 140], star: [100, 84], grass: [30, 195] } },
    { e: '🐱', n: T('Le chaton', 'The kitten', 'Mèo con'), vb: '0 0 200 200',
      svg: '<rect data-r="bg" width="200" height="200"/><g data-r="ears"><path d="M48 80 L56 26 L92 60z"/><path d="M152 80 L144 26 L108 60z"/></g><g data-r="inner"><path d="M60 66 L63 42 L80 58z"/><path d="M140 66 L137 42 L120 58z"/></g>' +
        '<ellipse data-r="face" cx="100" cy="110" rx="64" ry="54"/><g data-r="stripes"><rect x="86" y="58" width="5" height="14" rx="2"/><rect x="97" y="56" width="6" height="16" rx="2"/><rect x="109" y="58" width="5" height="14" rx="2"/></g>' +
        '<g data-r="eyes"><ellipse cx="74" cy="100" rx="11" ry="13"/><ellipse cx="126" cy="100" rx="11" ry="13"/></g><ellipse cx="74" cy="101" rx="3.5" ry="9" fill="#222"/><ellipse cx="126" cy="101" rx="3.5" ry="9" fill="#222"/>' +
        '<g data-r="muzzle"><circle cx="88" cy="130" r="14"/><circle cx="112" cy="130" r="14"/></g><path data-r="nose" d="M92 116 h16 l-8 9z"/>' +
        '<path d="M70 128 h-30 M70 134 l-28 8 M130 128 h30 M130 134 l28 8" stroke="#444" stroke-width="1.6"/><g data-r="bow"><path d="M100 170 l-24 -13 v26z"/><path d="M100 170 l24 -13 v26z"/></g>',
      ans: { bg: 11, ears: 1, inner: 10, face: 1, stripes: 12, eyes: 5, muzzle: 13, nose: 10, bow: 7 },
      at: { bg: [16, 186], ears: [[57, 47, 14], [143, 47, 14]], face: [100, 94], eyes: [[66, 100, 14], [134, 100, 14]] } },
    { e: '🍎', n: T('La corbeille de fruits', 'The fruit bowl', 'Đĩa trái cây'), vb: '0 0 200 200',
      svg: '<rect data-r="bg" width="200" height="130"/><rect data-r="table" y="130" width="200" height="70"/>' +
        '<g data-r="grapes"><circle cx="48" cy="98" r="8"/><circle cx="60" cy="92" r="8"/><circle cx="44" cy="84" r="8"/><circle cx="57" cy="78" r="8"/><circle cx="50" cy="66" r="8"/></g>' +
        '<path data-r="banana" d="M60 70 Q110 40 160 64 L156 72 Q110 52 64 80z"/><path data-r="pear" d="M150 110 q-16 0 -13 -20 q2 -10 8 -18 q5 -10 10 0 q6 8 8 18 q3 20 -13 20z"/>' +
        '<circle data-r="apple" cx="90" cy="94" r="20"/><path data-r="leaf" d="M92 74 q8 -12 18 -8 q-6 10 -18 8z"/><circle data-r="orange" cx="124" cy="98" r="18"/>' +
        '<path data-r="bowl" d="M40 108 H160 Q156 152 100 154 Q44 152 40 108z"/><rect data-r="rim" x="36" y="104" width="128" height="8" rx="4"/>',
      ans: { bg: 6, table: 12, grapes: 9, banana: 2, pear: 4, apple: 0, leaf: 5, orange: 1, bowl: 7, rim: 13 },
      at: { bg: [20, 30], table: [100, 176], banana: [142, 60], bowl: [100, 132] } },
    { e: '🌅', n: T('Coucher de soleil', 'Sunset at sea', 'Hoàng hôn trên biển'), vb: '0 0 200 200',
      svg: '<rect data-r="sky1" width="200" height="70"/><rect data-r="sky2" y="70" width="200" height="50"/><circle data-r="sun" cx="100" cy="120" r="30"/><rect data-r="sea" y="120" width="200" height="80"/>' +
        '<g data-r="glow"><rect x="78" y="128" width="44" height="5" rx="2"/><rect x="85" y="140" width="30" height="5" rx="2"/><rect x="92" y="152" width="16" height="5" rx="2"/></g>' +
        '<path data-r="island" d="M118 200 Q150 158 200 164 V200z"/><path data-r="trunk" d="M168 168 Q164 122 176 96 L181 98 Q170 124 175 168z"/>' +
        '<g data-r="palm"><path d="M178 96 q-26 -8 -40 8 q22 -16 40 -8z"/><path d="M178 96 q26 -8 40 8 q-22 -16 -40 -8z"/><path d="M178 96 q-20 -22 -38 -18 q24 -4 38 18z"/><path d="M178 96 q20 -22 38 -18 q-24 -4 -38 18z"/></g>' +
        '<path data-r="sail" d="M50 148 V108 L28 148z"/><path data-r="hull" d="M24 150 h42 l-7 9 h-28z"/><path d="M56 40 q6 -6 12 0 q6 -6 12 0 M90 28 q5 -5 10 0 q5 -5 10 0" stroke="#333" stroke-width="2" fill="none"/>',
      ans: { sky1: 1, sky2: 10, sun: 2, sea: 8, glow: 3, island: 3, trunk: 12, palm: 5, sail: 13, hull: 12 },
      at: { sky1: [24, 30], sky2: [24, 95], sun: [100, 104], sea: [100, 182], palm: [152, 97], island: [176, 186] } },
    { e: '🌈', n: T('L’arc-en-ciel', 'The rainbow', 'Cầu vồng'), vb: '0 0 200 200',
      svg: `<rect data-r="sky" width="200" height="200"/>${[90, 82, 74, 66, 58, 50].map((R, i) => `<path data-r="a${i}" d="${bow(R)}"/>`).join('')}` +
        '<g data-r="clouds"><path d="M2 152 q2 -16 18 -12 q8 -14 24 -4 q16 -2 14 16z"/><path d="M142 152 q2 -16 18 -12 q8 -14 24 -4 q16 -2 14 16z"/></g><path data-r="grass" d="M0 200 V156 Q100 136 200 156 V200z"/>' +
        `<g data-r="flowers"><g>${petals(40, 178, 5, 6)}</g><g>${petals(100, 172, 5, 6)}</g><g>${petals(160, 180, 5, 6)}</g></g><g data-r="dots"><circle cx="40" cy="178" r="4"/><circle cx="100" cy="172" r="4"/><circle cx="160" cy="180" r="4"/></g>`,
      ans: { sky: 6, a0: 0, a1: 1, a2: 2, a3: 5, a4: 7, a5: 9, clouds: 13, grass: 4, flowers: 10, dots: 2 },
      at: { sky: [100, 30], a0: [100, 64], a1: [100, 72], a2: [100, 80], a3: [100, 88], a4: [100, 96], a5: [100, 104], grass: [70, 190], flowers: [[31, 178, 10], [91, 172, 10], [151, 180, 10]] } }
  ];
  add({ id: 'sohoa', grp: 'kid', c: ['#a8d8ff', '#6a4ac8'],
    name: T('Tranh số hóa', 'Tranh số hóa', 'Tranh số hóa'), sub: T('la peinture par numéros', 'paint by numbers', ''),
    help: T('Chaque zone du tableau porte un numéro : prends la couleur du même numéro dans la palette et touche la zone pour la peindre. Une couleur terminée est cochée ✓. Peins tout le tableau pour le finir.',
      'Each area of the picture has a number: pick the colour with the same number in the palette and tap the area to paint it. A finished colour gets a ✓. Paint the whole picture to finish it.',
      'Mỗi mảng của bức tranh có một con số: chọn màu cùng số trong bảng màu rồi chạm vào mảng đó để tô. Màu nào tô xong sẽ có dấu ✓. Tô kín cả bức tranh là hoàn thành.'),
    icon: '<rect x="4" y="4" width="92" height="92" rx="14" fill="#fff"/><rect x="12" y="12" width="76" height="76" rx="4" fill="#fff" stroke="#8a96a8" stroke-width="2"/><path d="M12 56 Q50 30 88 56 V88 H12z" fill="#3ab85a" stroke="#8a96a8" stroke-width="2"/><circle cx="64" cy="32" r="12" fill="#f6c82a" stroke="#8a96a8" stroke-width="2"/><text x="30" y="34" font-size="14" font-weight="700" fill="#556" text-anchor="middle">1</text><text x="40" y="76" font-size="14" font-weight="700" fill="#fff" text-anchor="middle">2</text><path d="M70 92 L92 70" stroke="#8a5a3a" stroke-width="6" stroke-linecap="round"/><path d="M92 70 l4 -4" stroke="#e8403a" stroke-width="7" stroke-linecap="round"/>',
    init(k) { colorBook(k, { id: 'sohoa', pics: NUMPICS, blank: '#ffffff', num: true }); } });

  // ================= Làm gốm =================
  add({ id: 'gom', grp: 'kid', c: ['#d8905a', '#7a3a1a'],
    name: T('Làm gốm', 'Làm gốm', 'Làm gốm'), sub: T('la poterie', 'pottery', ''),
    help: T('Comme dans les villages de potiers : l’argile tourne sur le tour. Pose le doigt (ou la souris) sur l’argile et glisse vers le centre pour l’affiner, vers l’extérieur pour l’élargir ; Monter et Baisser changent sa hauteur. Quand la forme te plaît, cuis le vase au four, puis décore-le avec des émaux : uni, points ou vagues. Touche Terminé pour le sortir.',
      'Like in the potters’ villages: the clay spins on the wheel. Put your finger (or the mouse) on the clay and slide towards the middle to make it thinner, outwards to make it wider; Taller and Shorter change its height. When you like the shape, fire the pot in the kiln, then decorate it with glazes: plain, dots or waves. Tap Done to take it out.',
      'Như ở làng gốm: đất sét quay trên bàn xoay. Đặt ngón tay (hoặc chuột) lên đất rồi vuốt vào giữa để thon lại, vuốt ra ngoài để phình to; Cao lên và Thấp xuống đổi chiều cao. Ưng dáng rồi thì nung bình trong lò, sau đó tráng men trang trí: trơn, chấm hoặc sóng. Bấm Xong để lấy bình ra.'),
    icon: '<rect x="4" y="4" width="92" height="92" rx="14" fill="#f8e8d4"/><ellipse cx="50" cy="84" rx="38" ry="7" fill="#6a6a74"/><path d="M36 80 C24 70 26 52 38 44 C42 40 40 32 36 28 H64 C60 32 58 40 62 44 C74 52 76 70 64 80z" fill="#c8693a"/><path d="M30 58 H70" stroke="#3a8ae8" stroke-width="6"/><ellipse cx="50" cy="28" rx="14" ry="3.5" fill="#6a3a1a"/>',
    init(k) {
      const { cv, x, W, H, pt } = canvas(k, 1.1, 440), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
      const N = 56, base = H * .82, top0 = H * .1, rowH = (base - top0) / N, cx = W / 2, minR = W * .05, maxR = W * .42;
      const r = Array(N).fill(0).map((_, j) => W * .2 * (j > 30 ? Math.sqrt(Math.max(.2, (34 - j) / 4)) : 1)); let h = 34;
      const gl = Array(N).fill(0).map(() => ({ c: null, d: null, w: null })), rec = store.get('mt-arc-gom', { n: 0 });
      const GL = ['#2a5aa8', '#3a8ae8', '#5ab8a0', '#3a8a4a', '#e8c040', '#d8503a', '#8a3a2a', '#f4f0e8', '#2a2a30', '#a86ad0'];
      let stage = 'shape', tool = 'c', col = 0, phase = 0, touch = null, bake = 0, last = 0, hum = 0;
      const ui = k.add('div', 'kgtools');
      const yOf = j => base - (j + .5) * rowH;
      const tools = () => {
        if (stage === 'shape') ui.innerHTML = `<div class="kgrow"><button data-a="up">⬆ ${esc(X(KB.taller))}</button><button data-a="down">⬇ ${esc(X(KB.shorter))}</button></div><button class="kgmain" data-a="fire">🔥 ${esc(X(KB.fire))}</button>`;
        else if (stage === 'glaze') ui.innerHTML = `<div class="kgrow">${[['c', '▬', 'solid'], ['d', '●', 'dots'], ['w', '〰', 'wave']].map(([t, ic, n]) => `<button data-t="${t}" class="${tool === t ? 'on' : ''}">${ic} ${esc(X(KB[n]))}</button>`).join('')}</div>` +
          `<div class="kgpal">${GL.map((c, i) => `<button data-c="${i}" class="${i === col ? 'on' : ''}" style="background:${c}"></button>`).join('')}</div><button class="kgmain" data-a="done">✔ ${esc(X(KB.finish))}</button>`;
        else ui.innerHTML = '';
        k.stat(stage === 'shape' ? X(KB.shape) : stage === 'bake' ? X(KB.baking) : stage === 'glaze' ? X(KB.glaze) : '');
        k.side(`🏺 ${esc(X(KB.pots))} <b>${rec.n}</b>`); };
      const act = e => { const [px, py] = pt(e), j = Math.floor((base - py) / rowH); if (j < 0 || j >= h) return;
        if (stage === 'shape') { const t = clamp(Math.abs(px - cx), minR, maxR);
          for (let d = -4; d <= 4; d++) { const q = j + d; if (q < 0 || q >= h) continue; const w = (1 - Math.abs(d) / 5) * .32; r[q] += (t - r[q]) * w; }
          for (let q = 1; q < h - 1; q++) r[q] = r[q] * .9 + (r[q - 1] + r[q + 1]) * .05;
          if (Date.now() - hum > 140) { hum = Date.now(); beep(90 + rnd(30), .08, 'sine', .015); } }
        else if (stage === 'glaze' && Math.abs(px - cx) <= r[j] + 12) { for (let d = -1; d <= 1; d++) { const q = j + d; if (q >= 0 && q < h) gl[q][tool] = col; } } };
      k.on(cv, 'pointerdown', e => { e.preventDefault(); touch = true; act(e); });
      k.on(window, 'pointermove', e => { if (touch) act(e); });
      k.on(window, 'pointerup', () => { touch = null; }); k.on(window, 'pointercancel', () => { touch = null; });
      k.on(ui, 'click', e => { const b = e.target.closest('button'); if (!b) return; click();
        if (b.dataset.a === 'up') { for (let n = 0; n < 3 && h < N; n++) { r[h] = r[h - 1]; h++; } }
        else if (b.dataset.a === 'down') h = Math.max(10, h - 3);
        else if (b.dataset.a === 'fire') { stage = 'bake'; bake = 0; beep(120, .6, 'sawtooth', .03); }
        else if (b.dataset.a === 'done') { stage = 'done'; rec.n++; store.set('mt-arc-gom', rec); [523, 659, 784, 1046].forEach((f, i) => k.later(() => beep(f, .15, 'triangle', .05), i * 110)); k.later(() => k.end(true, X(KB.potDone), true), 700); }
        else if (b.dataset.t) tool = b.dataset.t; else if (b.dataset.c) col = +b.dataset.c;
        tools(); });
      const mix = (a, b2, t) => { const p = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)), A = p(a), B = p(b2); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(',')})`; };
      const vasePath = () => { x.beginPath(); x.moveTo(cx - r[0], base); for (let j = 0; j < h; j++) x.lineTo(cx - r[j], yOf(j)); x.lineTo(cx - r[h - 1], yOf(h - 1) - rowH / 2); x.lineTo(cx + r[h - 1], yOf(h - 1) - rowH / 2); for (let j = h - 1; j >= 0; j--) x.lineTo(cx + r[j], yOf(j)); x.lineTo(cx + r[0], base); x.ellipse(cx, base, r[0], r[0] * .16, 0, 0, Math.PI); x.closePath(); };
      // ombres du pot : chaque tranche est peinte pleine dans un calque, puis le calque est posé une seule fois
      const cal = document.createElement('canvas'), cx2 = cal.getContext('2d'); cal.width = W; cal.height = H;
      const calque = (mode, al, f) => { cx2.clearRect(0, 0, W, H); for (let j = h - 1; j >= 0; j--) f(cx2, j, yOf(j) - rowH / 2 - .5, rowH + 1 + (j ? 0 : r[0] * .2)); x.globalCompositeOperation = mode; x.globalAlpha = al; x.drawImage(cal, 0, 0, W, H); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; };
      const draw = () => {
        if (!Fonds.pose(x, 'potier', 0, 0, W, H)) { const bg = x.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#f6e6cc'); bg.addColorStop(1, '#d8b890'); x.fillStyle = bg; x.fillRect(0, 0, W, H);
        x.fillStyle = '#7a7a84'; x.beginPath(); x.moveTo(cx - maxR * .7, base + 10); x.lineTo(cx - maxR * .9, H); x.lineTo(cx + maxR * .9, H); x.lineTo(cx + maxR * .7, base + 10); x.fill();
        x.fillStyle = '#5a5a64'; x.beginPath(); x.ellipse(cx, base + 6, maxR * 1.12, 15, 0, 0, 7); x.fill(); x.fillStyle = '#8a8a94'; x.beginPath(); x.ellipse(cx, base + 2, maxR * 1.12, 13, 0, 0, 7); x.fill(); }
        x.strokeStyle = '#ffffff2a'; x.lineWidth = 2; for (let n = 0; n < 6; n++) { const a = phase * .6 + n * Math.PI / 3, c = Math.cos(a); if (c < 0) continue; x.beginPath(); x.moveTo(cx + Math.sin(a) * maxR, base + 2); x.lineTo(cx + Math.sin(a) * maxR * .6, base + 2); x.stroke(); }
        const clay = stage === 'shape' ? '#c39a72' : mix('#c39a72', '#c8693a', stage === 'bake' ? Math.min(1, bake) : 1);
        x.save(); vasePath(); x.clip(); x.fillStyle = clay; x.fillRect(0, 0, W, H);
        for (let j = 0; j < h; j++) if (gl[j].c != null) { x.fillStyle = GL[gl[j].c]; x.fillRect(0, yOf(j) - rowH / 2 - .5, W, rowH + 1 + (j ? 0 : r[0] * .2)); }
        for (let j = 0; j < h; j++) { if (gl[j].d != null && j % 4 === 2) { x.fillStyle = GL[gl[j].d]; for (let n = 0; n < 10; n++) { const a = phase + n * Math.PI / 5, c = Math.cos(a); if (c <= 0) continue; x.beginPath(); x.ellipse(cx + r[j] * Math.sin(a), yOf(j), rowH * 1.4 * c, rowH * 1.4, 0, 0, 7); x.fill(); } }
          if (gl[j].w != null && j % 3 === 1) { x.strokeStyle = GL[gl[j].w]; x.lineWidth = 2.5; x.beginPath(); let first = true; for (let t = -Math.PI / 2; t <= Math.PI / 2; t += .08) { const xx = cx + r[j] * Math.sin(t), yy = yOf(j) + rowH * 1.3 * Math.sin(6 * (t + phase)); if (first) { x.moveTo(xx, yy); first = false; } else x.lineTo(xx, yy); } x.stroke(); } }
        const mur = Fonds.image(stage === 'glaze' || stage === 'done' ? 'paroi-email' : 'paroi'); if (mur) { const iw = mur.naturalWidth, ih = mur.naturalHeight, dh = ih * .86 / N; for (const [mode, al] of [['multiply', .75], ['soft-light', .7]]) calque(mode, al, (q, j, y, hh) => q.drawImage(mur, iw * .012, ih * .93 - (j + 1) * dh, iw * .976, dh, cx - r[j], y, 2 * r[j], hh)); }
        calque('multiply', 1, (q, j, y, hh) => { const g = q.createLinearGradient(cx - r[j], 0, cx + r[j], 0); g.addColorStop(0, '#94705c'); g.addColorStop(.14, '#d2b8a6'); g.addColorStop(.34, '#ffffff'); g.addColorStop(.52, '#fdf6f0'); g.addColorStop(.82, '#b8937c'); g.addColorStop(.95, '#7c5644'); g.addColorStop(1, '#8c6652'); q.fillStyle = g; q.fillRect(cx - r[j], y, 2 * r[j], hh); });
        calque('screen', stage === 'done' || stage === 'glaze' ? .34 : .14, (q, j, y, hh) => { const g = q.createLinearGradient(cx - r[j], 0, cx + r[j], 0); g.addColorStop(.2, '#ffffff00'); g.addColorStop(.31, '#ffffff'); g.addColorStop(.44, '#ffffff00'); q.clearRect(0, y, W, hh); q.fillStyle = g; q.fillRect(cx - r[j], y, 2 * r[j], hh); });
        if (stage === 'shape') { x.strokeStyle = '#ffffff14'; x.lineWidth = 7; for (let n = 0; n < 5; n++) { const a = phase + n * 1.25; if (Math.cos(a) <= 0) continue; x.beginPath(); for (let j = 0; j < h; j++) { const xx = cx + r[j] * Math.sin(a + j * .02); j ? x.lineTo(xx, yOf(j)) : x.moveTo(xx, yOf(j)); } x.stroke(); } }
        x.restore();
        const yt = yOf(h - 1) - rowH / 2, rt = r[h - 1]; x.fillStyle = stage === 'shape' ? '#7a6250' : '#6a3420'; x.beginPath(); x.ellipse(cx, yt, rt, rt * .2, 0, 0, 7); x.fill();
        x.strokeStyle = gl[h - 1].c != null ? GL[gl[h - 1].c] : clay; x.lineWidth = 3; x.stroke();
        if (stage === 'bake') { x.fillStyle = `rgba(255,120,30,${.35 * Math.sin(Math.min(1, bake) * Math.PI)})`; x.fillRect(0, 0, W, H); }
      };
      k.frame(t => { const dt = Math.min(.05, last ? (t - last) / 1000 : 0); last = t; if (stage !== 'done') phase += dt * (stage === 'bake' ? 1.5 : 7);
        if (stage === 'bake') { bake += dt / 2.2; if (bake >= 1) { stage = 'glaze'; beep(660, .2, 'triangle', .05); tools(); } } draw(); });
      tools(); draw();
    } });


  // ================= Cờ gánh =================
  // Plateau 5×5 : on se déplace le long des traits ; les diagonales ne partent que des points où (ligne + colonne) est pair.
  const GI = (r, c) => r * 5 + c, GON = (r, c) => r >= 0 && r < 5 && c >= 0 && c < 5;
  const GDIR = i => { const r = i / 5 | 0, c = i % 5, d = [[0, 1], [1, 0], [0, -1], [-1, 0]]; if ((r + c) % 2 === 0) d.push([1, 1], [1, -1], [-1, 1], [-1, -1]); return d; };
  const GN = [...Array(25).keys()].map(i => GDIR(i).map(([dr, dc]) => [(i / 5 | 0) + dr, i % 5 + dc]).filter(([r, c]) => GON(r, c)).map(([r, c]) => GI(r, c)));
  const ganhGen = (b, p) => { const out = []; for (let i = 0; i < 25; i++) if (b[i] === p) for (const t of GN[i]) if (!b[t]) out.push([i, t]); return out; };
  // Gánh : en arrivant entre deux pions adverses alignés, on les prend tous les deux. Vây : un groupe adverse qui n'a plus aucune case libre change de camp.
  const ganhApply = (b, [f, t], p) => { const nb = b.slice(), o = 3 - p, r = t / 5 | 0, c = t % 5, got = []; nb[f] = 0; nb[t] = p;
    for (const [dr, dc] of GDIR(t)) { if (dr < 0 || (dr === 0 && dc < 0)) continue; const a = [r + dr, c + dc], z = [r - dr, c - dc];
      if (GON(...a) && GON(...z) && nb[GI(...a)] === o && nb[GI(...z)] === o) { nb[GI(...a)] = nb[GI(...z)] = p; got.push(GI(...a), GI(...z)); } }
    const seen = new Set(); for (let i = 0; i < 25; i++) if (nb[i] === o && !seen.has(i)) { const grp = [i], st = [i]; seen.add(i); let free = false;
      while (st.length) { const q = st.pop(); for (const n of GN[q]) { if (!nb[n]) free = true; else if (nb[n] === o && !seen.has(n)) { seen.add(n); grp.push(n); st.push(n); } } }
      if (!free) grp.forEach(g => { nb[g] = p; got.push(g); }); }
    return [nb, got]; };
  const ganhCount = (b, p) => b.filter(v => v === p).length;
  const ganhEv = b => (ganhCount(b, 2) - ganhCount(b, 1)) * 10 + (ganhGen(b, 2).length - ganhGen(b, 1).length) * .3;
  const ganhSearch = (b, d, p, al, be) => { if (!ganhCount(b, 1)) return 1000 + d; if (!ganhCount(b, 2)) return -1000 - d; if (!d) return ganhEv(b); const ms = ganhGen(b, p); if (!ms.length) return ganhEv(b);
    if (p === 2) { let v = -1e9; for (const m of ms) { v = Math.max(v, ganhSearch(ganhApply(b, m, 2)[0], d - 1, 1, al, be)); al = Math.max(al, v); if (al >= be) break; } return v; }
    let v = 1e9; for (const m of ms) { v = Math.min(v, ganhSearch(ganhApply(b, m, 1)[0], d - 1, 2, al, be)); be = Math.min(be, v); if (al >= be) break; } return v; };
  const GS = {
    took: T('Gánh ! +{n}', 'Gánh! +{n}', 'Gánh! +{n}'),
    red: T('Rouge', 'Red', 'Đỏ'), blue: T('Bleu', 'Blue', 'Xanh')
  };
  add({ id: 'ganh', grp: 'kid', c: ['#ffd08a', '#2a6ad0'], levels: true, duo: true, net: true, nets: ['🔴', '🔵'],
    name: T('Cờ gánh', 'Cờ gánh', 'Cờ gánh'), sub: T('le jeu du porteur', 'the carrying game', ''),
    help: T('Chacun a 8 pions. À ton tour, avance un pion d’un pas le long d’un trait vers un point libre (en diagonale seulement là où les traits se croisent en diagonale). « Gánh » : si ton pion arrive entre deux pions adverses alignés, comme une palanche sur l’épaule, les deux deviennent à toi. « Vây » : un groupe adverse encerclé, qui ne peut plus bouger, devient à toi aussi. Celui qui prend tous les pions gagne.',
      'Each player has 8 pieces. On your turn, move one piece one step along a line to a free point (diagonally only where diagonal lines cross). “Gánh”: if your piece lands between two opposing pieces in a line, like a carrying pole on the shoulder, both become yours. “Vây”: an opposing group that is surrounded and cannot move becomes yours too. Whoever takes every piece wins.',
      'Mỗi bên có 8 quân. Đến lượt, đi một quân một bước theo đường kẻ tới điểm trống (chỉ đi chéo ở những điểm có đường chéo). “Gánh”: quân của bạn đi vào giữa hai quân đối phương thẳng hàng, như đòn gánh trên vai, thì hai quân đó thành của bạn. “Vây”: nhóm quân đối phương bị vây kín, không đi được nữa, cũng thành của bạn. Ai ăn hết quân đối phương sẽ thắng.'),
    icon: '<rect x="4" y="4" width="92" height="92" rx="14" fill="#f8e4b8"/><g stroke="#8a5a2a" stroke-width="2.5" fill="none"><path d="M14 14h72v72H14zM14 32h72M14 50h72M14 68h72M32 14v72M50 14v72M68 14v72M14 14l72 72M86 14L14 86M50 14L86 50L50 86L14 50z"/></g>' + [14, 32, 50, 68, 86].map(cx => `<circle cx="${cx}" cy="14" r="6" fill="#3a7ae8"/><circle cx="${cx}" cy="86" r="6" fill="#e8403a"/>`).join('') + '<circle cx="14" cy="32" r="6" fill="#3a7ae8"/><circle cx="86" cy="32" r="6" fill="#3a7ae8"/><circle cx="14" cy="68" r="6" fill="#e8403a"/><circle cx="86" cy="68" r="6" fill="#e8403a"/>',
    init(k) {
      const lvl = k.level(), duo = k.duo(), rec = tally('ganh'), ICO = ['🔴', '🔵'];
      let b = Array(25).fill(0); for (let c = 0; c < 5; c++) { b[GI(0, c)] = 2; b[GI(4, c)] = 1; } b[GI(1, 0)] = b[GI(1, 4)] = b[GI(2, 4)] = 2; b[GI(3, 0)] = b[GI(3, 4)] = b[GI(2, 0)] = 1;
      let turn = 1, sel = -1, over = false, busy = false, lastM = [], flash = [], plies = 0;
      const who = p => duo ? ICO[p - 1] + ' ' + X(p === 1 ? GS.red : GS.blue) : p === 1 ? u('you') : u('cpu');
      const box = k.add('div', 'kgn');
      const render = () => { const human = !over && !busy && (duo || turn === 1), ms = human ? ganhGen(b, turn) : [], tg = new Set(ms.filter(m => m[0] === sel).map(m => m[1])), mv = new Set(sel < 0 ? ms.map(m => m[0]) : []);
        let h = '<svg viewBox="-0.6 -0.6 5.2 5.2"><path d="M0 0H4V4H0zM0 1H4M0 2H4M0 3H4M1 0V4M2 0V4M3 0V4M0 0L4 4M4 0L0 4M2 0L4 2L2 4L0 2z"/>';
        for (let i = 0; i < 25; i++) { const cx = i % 5, cy = i / 5 | 0, v = b[i], cl = [tg.has(i) ? 'kgt' : '', i === sel ? 'kgs' : '', mv.has(i) ? 'kgm' : '', lastM.includes(i) ? 'kgz' : '', flash.includes(i) ? 'kgf' : ''].join(' ').trim();
          h += `<g data-i="${i}"${cl ? ` class="${cl}"` : ''}><circle class="kgh" cx="${cx}" cy="${cy}" r=".46"/>${v ? `<circle class="kgp${v}" cx="${cx}" cy="${cy}" r=".3"/>${P3.url('jeton', '#fff') ? `<image href="${P3.url('jeton', v === 1 ? '#ff5548' : '#4a92ff')}" x="${cx - .31}" y="${cy - .31}" width=".62" height=".62" pointer-events="none"/>` : ''}` : tg.has(i) ? `<circle class="kgd" cx="${cx}" cy="${cy}" r=".13"/>` : ''}</g>`; }
        box.innerHTML = h + '</svg>';
        k.stat(`${ICO[0]} <b>${ganhCount(b, 1)}</b> – <b>${ganhCount(b, 2)}</b> ${ICO[1]}${over ? '' : ' · ' + (duo ? u('turnOf', { x: who(turn) }) : turn === 1 ? u('yourTurn') : u('thinking'))}`); };
      const finish = w => { over = true; render();
        if (duo) return k.later(() => k.end(w ? true : null, w ? u('winsP', { x: who(w) }) : u('draw')), 700);
        const res = w === 1 ? true : w === 2 ? false : null; rec[res === true ? 'w' : res === false ? 'l' : 'd']++; store.set('mt-arc-ganh', rec); k.side(`${u('wins')} <b>${rec.w}</b> · ${u('losses')} <b>${rec.l}</b>`);
        k.later(() => k.end(res, `${ICO[0]} ${ganhCount(b, 1)} – ${ganhCount(b, 2)} ${ICO[1]}`), 700); };
      const commit = m => { const p = turn, [nb, got] = ganhApply(b, m, p); b = nb; lastM = m; flash = got; sel = -1; plies++;
        if (got.length) { [520, 660, 880].forEach((f, j) => k.later(() => beep(f, .08, 'triangle', .05), j * 70)); k.toast(X(GS.took).replace('{n}', got.length)); } else beep(400, .05, 'triangle', .04);
        const o = 3 - p; if (!ganhCount(b, o)) return finish(p);
        if (plies >= 200) { const a = ganhCount(b, 1), z = ganhCount(b, 2); return finish(a > z ? 1 : a < z ? 2 : 0); }
        if (!ganhGen(b, o).length) return finish(p);
        turn = o; if (!duo && turn === 2) { busy = true; render(); k.later(cpu, 450); } else render(); };
      const cpu = () => { turn = 2; const ms = shuffle(ganhGen(b, 2)); if (!ms.length) { busy = false; turn = 1; render(); return; } let best = ms[0];
        if (lvl === 0 && Math.random() < .35) best = ms[rnd(ms.length)];
        else { const D = [1, 2, 3][lvl]; let bv = -1e9; for (const m of ms) { const v = ganhSearch(ganhApply(b, m, 2)[0], D - 1, 1, -1e9, 1e9); if (v > bv) { bv = v; best = m; } } }
        busy = false; commit(best); };
      k.on(box, 'click', e => { const g = e.target.closest('[data-i]'); if (!g || over || busy || (!duo && turn !== 1)) return; const i = +g.dataset.i;
        if (b[i] === turn && GN[i].some(t => !b[t])) { sel = i; flash = []; click(); render(); return; }
        if (sel >= 0 && !b[i] && GN[sel].includes(i)) commit([sel, i]); });
      render(); if (!duo) k.side(`${u('wins')} <b>${rec.w}</b> · ${u('losses')} <b>${rec.l}</b>`); k.relay(() => turn, () => !busy);
    } });

})();
