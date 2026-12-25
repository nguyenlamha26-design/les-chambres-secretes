// Énigmes des trois aventures « abysses », « cirque » et « marché flottant ».
// sonar   : retrouver une balise sur une grille d'après sa distance à trois bouées
// pumps   : atteindre exactement la bonne pression avec un nombre limité de pompes
// fil     : tenir l'équilibre sur la corde raide, contre le vent
// ordre   : remettre les numéros dans l'ordre grâce à des indices (solution unique)
// beo     : lire les perches du marché flottant (cây bẹo) et trouver la bonne barque
// monnaie : calculer un total et rendre la monnaie avec les billets de la caisse
(() => {
  'use strict';
  const K = window.GameKit, { shuffle } = window.Logic, W = K.W, $ = K.$;
  const tr = (k, v) => K.tr(k, v), X = t => K.X(t), esc = s => K.esc(s);
  const lv = () => Math.min(2, K.G.lvl + (K.G.S.hard ? 1 : 0));
  const box = () => $('#pzb');
  const rand = n => Math.floor(Math.random() * n);
  const dp = () => K.lang === 'fr' ? ' : ' : ': ';
  const done = p => K.G.f['pz_' + p.id];

  const UI = {
    fr: {
      soDist: 'Bouée {b} : la balise est à {n} cases', soPick: 'Case choisie : {x}', soNone: 'Touche une case de la grille.', soBad: 'Le sonar reste muet : la balise n’est pas là.', soWhy: 'Depuis la bouée {b}, cette case est à {n} cases, pas à {m}.', soH: 'La balise est dans la colonne {x}.', soH2: 'La balise est sur la ligne {x}.',
      puNow: 'Pression', puGoal: 'À atteindre', puLeft: 'Coups restants : {n}', puOut: 'Plus de coups : les vannes reviennent au départ.', puLim: 'La pression doit rester entre 0 et 99.', puOdd: 'Impossible : {n} ne se partage pas en deux.', puH: 'Prochaine pompe : {x}.', puH0: 'Tu es dans une impasse : remets les vannes au départ.',
      fiGo: 'En piste !', fiStep: 'Repère {n} sur 3', fiFall: 'Oups, le filet ! Tu repars du dernier repère.', fiWin: 'Tu es de l’autre côté !', fiL: 'Pencher à gauche', fiR: 'Pencher à droite', fiH: 'Donne de petits appuis brefs, du côté opposé à la chute. Le vent vient de faiblir pour toi.',
      orClues: 'Indices', orLine: 'Le programme', orPick: 'Numéros à placer', orBad: 'Un indice n’est pas respecté : {x}', orUndo: 'Touche un numéro placé pour le retirer.', orBefore: '« {a} » passe avant « {b} ».', orJust: '« {b} » suit immédiatement « {a} ».', orNth: '« {a} » passe en position {n}.', orNotEnd: '« {a} » n’ouvre pas et ne ferme pas la soirée.', orApart: '« {a} » et « {b} » ne se suivent pas, ni dans un sens ni dans l’autre.', orH: 'En position {n} : {a}.',
      beNeed: 'Ta liste', beBoat: 'Barque {n}', bePick: 'Touche une ligne de la liste, puis la barque où l’acheter.', beBad: '{n} achat(s) à la mauvaise barque.', beAll: 'Il reste des lignes sans barque.', beSoup: 'Une soupe hủ tiếu bien chaude', beSell: 'Une barque d’occasion', beKg: '1 kg de : {x}', beH: '{x} → barque {n}.', beSmoke: 'de la vapeur, une bonne odeur', beBare: 'perche vide', beKids: 'des enfants jouent sur le pont',
      moOrder: 'La cliente prend', moGives: 'Elle te donne', moTill: 'La caisse', moTray: 'Monnaie à rendre', moEmpty: 'Touche les billets de la caisse.', moGive: 'Rendre la monnaie', moMore: 'Il manque de l’argent : la cliente recompte.', moLess: 'C’est trop : la cliente te rend un billet en souriant.', moTot: 'Total', moH: 'Total : {t}. Il faut rendre {r}.', moH2: 'Commence par ce billet : {x}.', moRound: 'Cliente {n} sur {m}'
    },
    en: {
      soDist: 'Buoy {b}: the beacon is {n} squares away', soPick: 'Chosen square: {x}', soNone: 'Tap a square on the grid.', soBad: 'The sonar stays silent: the beacon isn’t there.', soWhy: 'From buoy {b}, that square is {n} squares away, not {m}.', soH: 'The beacon is in column {x}.', soH2: 'The beacon is on row {x}.',
      puNow: 'Pressure', puGoal: 'Target', puLeft: 'Moves left: {n}', puOut: 'Out of moves: the valves go back to the start.', puLim: 'The pressure must stay between 0 and 99.', puOdd: 'Impossible: {n} can’t be split in two.', puH: 'Next pump: {x}.', puH0: 'You are at a dead end: reset the valves.',
      fiGo: 'Showtime!', fiStep: 'Marker {n} of 3', fiFall: 'Oops, into the net! You start again from the last marker.', fiWin: 'You made it across!', fiL: 'Lean left', fiR: 'Lean right', fiH: 'Give short, light taps on the side opposite the fall. The wind has just eased for you.',
      orClues: 'Clues', orLine: 'The programme', orPick: 'Acts to place', orBad: 'A clue is not respected: {x}', orUndo: 'Tap a placed act to remove it.', orBefore: '“{a}” is on before “{b}”.', orJust: '“{b}” is on right after “{a}”.', orNth: '“{a}” is on in position {n}.', orNotEnd: '“{a}” neither opens nor closes the show.', orApart: '“{a}” and “{b}” are never back to back.', orH: 'Number {n}: {a}.',
      beNeed: 'Your list', beBoat: 'Boat {n}', bePick: 'Tap a line of the list, then the boat to buy it from.', beBad: '{n} purchase(s) at the wrong boat.', beAll: 'Some lines still have no boat.', beSoup: 'A steaming bowl of hủ tiếu', beSell: 'A second-hand boat', beKg: '1 kg of: {x}', beH: '{x} → boat {n}.', beSmoke: 'steam, and a good smell', beBare: 'bare pole', beKids: 'children playing on deck',
      moOrder: 'The customer takes', moGives: 'She gives you', moTill: 'The till', moTray: 'Change to give', moEmpty: 'Tap the notes in the till.', moGive: 'Give the change', moMore: 'Some money is missing: the customer counts again.', moLess: 'That’s too much: the customer hands a note back, smiling.', moTot: 'Total', moH: 'Total: {t}. You must give back {r}.', moH2: 'Start with this note: {x}.', moRound: 'Customer {n} of {m}'
    },
    vi: {
      soDist: 'Phao {b}: đèn hiệu cách {n} ô', soPick: 'Ô đã chọn: {x}', soNone: 'Chạm vào một ô trên lưới.', soBad: 'Sonar im lặng: đèn hiệu không ở đó.', soWhy: 'Từ phao {b}, ô này cách {n} ô, không phải {m}.', soH: 'Đèn hiệu nằm ở cột {x}.', soH2: 'Đèn hiệu nằm ở hàng {x}.',
      puNow: 'Áp suất', puGoal: 'Cần đạt', puLeft: 'Còn {n} lượt', puOut: 'Hết lượt: các van trở về lúc đầu.', puLim: 'Áp suất phải nằm trong khoảng 0 đến 99.', puOdd: 'Không được: {n} không chia đôi được.', puH: 'Bơm tiếp theo: {x}.', puH0: 'Bạn đi vào ngõ cụt rồi: hãy đặt lại các van.',
      fiGo: 'Lên sân khấu!', fiStep: 'Mốc {n} trên 3', fiFall: 'Úi, rơi xuống lưới! Bạn đi lại từ mốc gần nhất.', fiWin: 'Bạn đã sang đến bên kia!', fiL: 'Nghiêng trái', fiR: 'Nghiêng phải', fiH: 'Hãy nhấn nhẹ, từng chút một, về phía ngược với hướng ngã. Gió vừa dịu bớt cho bạn đấy.',
      orClues: 'Manh mối', orLine: 'Chương trình', orPick: 'Tiết mục cần xếp', orBad: 'Có một manh mối chưa đúng: {x}', orUndo: 'Chạm vào tiết mục đã xếp để gỡ ra.', orBefore: '« {a} » diễn trước « {b} ».', orJust: '« {b} » diễn ngay sau « {a} ».', orNth: '« {a} » diễn thứ {n}.', orNotEnd: '« {a} » không mở màn cũng không kết thúc.', orApart: '« {a} » và « {b} » không diễn liền nhau.', orH: 'Vị trí thứ {n}: {a}.',
      beNeed: 'Danh sách đi chợ', beBoat: 'Ghe số {n}', bePick: 'Chạm vào một dòng trong danh sách, rồi chạm vào chiếc ghe bán món đó.', beBad: '{n} món mua nhầm ghe.', beAll: 'Vẫn còn dòng chưa chọn ghe.', beSoup: 'Một tô hủ tiếu nóng hổi', beSell: 'Một chiếc ghe cũ', beKg: '1 ký: {x}', beH: '{x} → ghe số {n}.', beSmoke: 'khói bốc lên, mùi thơm phức', beBare: 'cây bẹo để trống', beKids: 'trẻ con chơi trên mũi ghe',
      moOrder: 'Khách mua', moGives: 'Khách đưa', moTill: 'Hộp tiền', moTray: 'Tiền thối lại', moEmpty: 'Chạm vào các tờ tiền trong hộp.', moGive: 'Thối tiền', moMore: 'Còn thiếu tiền: khách đếm lại.', moLess: 'Dư rồi: khách cười, đưa lại một tờ.', moTot: 'Tổng cộng', moH: 'Tổng cộng: {t}. Phải thối lại {r}.', moH2: 'Bắt đầu bằng tờ này: {x}.', moRound: 'Khách {n} trên {m}'
    }
  };
  const PZ = {
    fr: {
      sonar: { t: 'Le sonar', i: 'Chaque bouée donne sa distance à la balise, en comptant les cases horizontalement et verticalement (jamais en diagonale). Touche la seule case qui convient aux trois bouées, puis valide.', h: 'Compte les cases autour de la bouée la plus proche, puis élimine celles qui ne collent pas aux deux autres.' },
      pumps: { t: 'Les pompes du sas', i: 'Chaque levier change la pression. Atteins exactement la pression demandée avant d’épuiser tes coups.', h: 'Pars du nombre à atteindre et remonte les opérations à l’envers.' },
      fil: { t: 'La corde raide', i: 'Garde l’équilibre jusqu’à l’autre plateforme : appuie sur ◀ et ▶ (à l’écran ou au clavier) pour te pencher contre le vent.', h: 'Regarde le balancier : corrige tôt, par petits appuis.' },
      ordre: { t: 'Le programme', i: 'Remets les numéros dans l’ordre en respectant tous les indices, puis valide.', h: 'Commence par les numéros dont la position est donnée, puis colle ceux qui se suivent.' },
      beo: { t: 'Les perches du marché', i: 'Regarde ce qui pend à chaque perche, trouve la bonne barque pour chaque ligne de ta liste, puis valide.', h: 'Relis les règles des perches dans ton carnet : on ne vend pas toujours ce que l’on accroche.' },
      monnaie: { t: 'La caisse du marché', i: 'Calcule le total de la commande, puis rends exactement la monnaie avec les billets de la caisse. Les prix sont en milliers de đồng (k).', h: 'Monnaie = ce que la cliente donne, moins le total.' }
    },
    en: {
      sonar: { t: 'The sonar', i: 'Each buoy gives its distance to the beacon, counting squares across and up or down (never diagonally). Tap the only square that suits all three buoys, then check.', h: 'Count the squares around the nearest buoy, then rule out those that don’t fit the other two.' },
      pumps: { t: 'The airlock pumps', i: 'Each lever changes the pressure. Reach exactly the pressure required before you run out of moves.', h: 'Start from the target and undo the operations backwards.' },
      fil: { t: 'The tightrope', i: 'Keep your balance all the way to the other platform: press ◀ and ▶ (on screen or keyboard) to lean against the wind.', h: 'Watch the pole: correct early, with small taps.' },
      ordre: { t: 'The programme', i: 'Put the acts in the right order, respecting every clue, then check.', h: 'Start with the acts whose position is given, then join those that follow each other.' },
      beo: { t: 'The market poles', i: 'Look at what hangs from each pole, find the right boat for every line of your list, then check.', h: 'Read the rules of the poles again in your journal: people don’t always sell what they hang.' },
      monnaie: { t: 'The market till', i: 'Work out the total of the order, then give the exact change with the notes in the till. Prices are in thousands of đồng (k).', h: 'Change = what the customer gives, minus the total.' }
    },
    vi: {
      sonar: { t: 'Máy sonar', i: 'Mỗi phao cho biết khoảng cách đến đèn hiệu, đếm ô theo chiều ngang và chiều dọc (không đếm chéo). Chạm vào ô duy nhất đúng với cả ba phao, rồi kiểm tra.', h: 'Đếm các ô quanh chiếc phao gần nhất, rồi loại những ô không khớp với hai phao kia.' },
      pumps: { t: 'Máy bơm khoang áp', i: 'Mỗi cần gạt làm thay đổi áp suất. Hãy đạt đúng áp suất yêu cầu trước khi hết lượt.', h: 'Xuất phát từ số cần đạt rồi tính ngược lại từng phép.' },
      fil: { t: 'Đi trên dây', i: 'Giữ thăng bằng đến bục bên kia: nhấn ◀ và ▶ (trên màn hình hoặc bàn phím) để nghiêng ngược chiều gió.', h: 'Nhìn cây sào: chỉnh sớm, từng chút một.' },
      ordre: { t: 'Chương trình biểu diễn', i: 'Xếp các tiết mục theo đúng thứ tự, thỏa mọi manh mối, rồi kiểm tra.', h: 'Bắt đầu từ tiết mục đã biết vị trí, rồi ghép những tiết mục diễn liền nhau.' },
      beo: { t: 'Cây bẹo chợ nổi', i: 'Xem mỗi cây bẹo treo gì, tìm đúng ghe cho từng dòng trong danh sách, rồi kiểm tra.', h: 'Đọc lại luật cây bẹo trong sổ tay: không phải lúc nào treo gì cũng bán nấy.' },
      monnaie: { t: 'Hộp tiền chợ nổi', i: 'Tính tổng tiền hàng, rồi thối lại đúng số tiền bằng những tờ có trong hộp. Giá tính bằng nghìn đồng (k).', h: 'Tiền thối = tiền khách đưa trừ đi tổng cộng.' }
    }
  };
  for (const l in UI) { Object.assign(window.T[l], UI[l]); Object.assign(window.T[l].pz, PZ[l]); }

  const css = document.createElement('style');
  css.textContent = `
  .so-g{display:grid;gap:3px;max-width:min(430px,48vh);margin:0 auto;background:#062a2a;border:3px solid #c99a3e;border-radius:18px;padding:12px;box-shadow:inset 0 0 50px #0a6a5a}
  .so-g span{display:grid;place-items:center;color:#8fe0c8;font-size:13px;font-weight:700}
  .so-g button{aspect-ratio:1;border:1px solid rgba(120,240,200,.28);background:rgba(40,160,130,.12);border-radius:6px;color:#eafff6;font:800 15px "Noto Serif",serif;padding:0;cursor:pointer;min-width:0}
  .so-g button:hover{background:rgba(90,240,190,.25)} .so-g button.b{background:#e8a33a;color:#3a2200;border-color:#ffd88a;cursor:default} .so-g button.on{background:#ff6a5a;border-color:#fff;box-shadow:0 0 16px #ff6a5a} .so-g button.x{opacity:.35}
  .so-l{list-style:none;padding:0;margin:10px auto 0;width:max-content;max-width:100%;display:grid;gap:4px;font-size:15px} .so-l b{display:inline-grid;place-items:center;width:24px;height:24px;border-radius:50%;background:#e8a33a;color:#3a2200;margin-right:8px}
  .pu-m{display:flex;justify-content:center;gap:22px;align-items:center;margin:6px 0 14px} .pu-m div{text-align:center;color:var(--dim);font-size:14px} .pu-m b{display:grid;place-items:center;width:112px;height:112px;margin-top:6px;border-radius:50%;border:7px solid #c99a3e;background:radial-gradient(circle at 40% 30%,#fffdf2,#e8dcc0);color:#24404a;font:800 38px "Noto Serif",serif} .pu-m .go b{border-color:#e8604a}
  .pu-o{display:flex;flex-wrap:wrap;gap:10px;justify-content:center} .pu-o button{min-width:84px;padding:14px 12px;border-radius:14px;border:0;border-bottom:5px solid rgba(0,0,0,.35);font:800 22px "Noto Serif",serif;color:#fff;cursor:pointer} .pu-o button:active{transform:translateY(3px);border-bottom-width:2px}
  .fi-c{display:block;width:100%;max-width:680px;margin:0 auto;border-radius:16px;touch-action:none} .fi-b{display:flex;gap:14px;justify-content:center;margin-top:12px} .fi-b .btn{font-size:24px;flex:0 1 130px;min-width:0;padding:12px 6px;white-space:nowrap;touch-action:none;user-select:none;-webkit-user-select:none}
  .fi-b #fig{font-size:17px}
  .or-w{display:grid;grid-template-columns:1fr 1fr;gap:16px} .or-w h4,.be-l h4,.mo-w h4{margin:0 0 8px;color:var(--gold)} .or-c{margin:0;padding-left:20px;font-size:15px;line-height:1.5} .or-s,.or-p{display:grid;gap:6px} .or-s button,.or-p button{display:flex;align-items:center;gap:10px;text-align:left;padding:9px 12px;border-radius:12px;border:1px solid rgba(232,196,104,.35);background:rgba(255,255,255,.06);color:inherit;font:600 15px inherit;cursor:pointer;min-height:44px} .or-s i{font-style:normal;color:var(--gold);font-weight:800;min-width:18px} .or-s .vide{border-style:dashed;opacity:.55;cursor:default} .or-p{margin-top:12px;grid-template-columns:repeat(auto-fill,minmax(180px,1fr))} .or-s span:first-of-type,.or-p span:first-of-type{font-size:22px}
  .be-f{display:grid;grid-template-columns:repeat(auto-fit,minmax(96px,1fr));gap:10px}@media(max-width:480px){.be-f{grid-template-columns:1fr 1fr}} .be-f button{position:relative;border:2px solid transparent;border-radius:14px;padding:0 4px 8px;background:linear-gradient(#ffd9b0,#ffeccc 52%,#4fb0a4 53%,#2f8f88);color:#23343a;cursor:pointer;font:700 13px inherit} .be-f button.on{border-color:#ff6a4a;box-shadow:0 0 0 3px rgba(255,106,74,.35)} .be-f svg{display:block;width:100%;height:auto} .be-f small{display:block;font-weight:600;color:#fff;min-height:30px;line-height:1.2} .be-f b{color:#fff}
  .be-l{margin-top:12px} .be-l button{display:flex;width:100%;justify-content:space-between;gap:10px;margin:5px 0;padding:10px 12px;border-radius:12px;border:1px solid rgba(232,196,104,.35);background:rgba(255,255,255,.06);color:inherit;font:600 15px inherit;cursor:pointer;text-align:left} .be-l button.on{border-color:var(--gold);background:rgba(232,196,104,.18)} .be-l em{font-style:normal;color:var(--gold);white-space:nowrap}
  .mo-w{display:grid;grid-template-columns:1fr 1fr;gap:16px} .mo-t{width:100%;border-collapse:collapse;font-size:15px} .mo-t td{padding:5px 4px;border-bottom:1px dashed rgba(255,255,255,.18)} .mo-t td:last-child{text-align:right;white-space:nowrap} .mo-n{display:flex;flex-wrap:wrap;gap:7px;min-height:50px}
  .bil{position:relative;min-width:74px;height:44px;border-radius:6px;border:2px solid rgba(255,255,255,.75);color:#fff;font:800 16px "Noto Serif",serif;text-shadow:0 1px 2px #0008;cursor:pointer;box-shadow:0 2px 6px #0006} .bil small{position:absolute;right:4px;bottom:0;font-size:12px} .bil:disabled{opacity:.3;cursor:default} .mo-p{background:rgba(120,70,30,.35);border:2px solid #a8703e;border-radius:12px;padding:8px}
  @media(max-width:620px){.or-w,.mo-w{grid-template-columns:1fr}.so-l{font-size:14px}.pu-m b{width:92px;height:92px;font-size:31px}}`;
  document.head.appendChild(css);

  // ---- Sonar : trois bouées, distances « en cases », une seule position possible ----
  const COL = 'ABCDEFGHI', man = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]);
  W.sonar = {
    init(p) {
      const n = p.n = [6, 7, 8][lv()], cells = [...Array(n * n).keys()].map(i => [i % n, Math.floor(i / n)]);
      for (;;) {
        const s = shuffle(cells).slice(0, 4), [b, ...B] = s, d = B.map(q => man(q, b));
        if (Math.min(...d) < 2) continue;
        const ok = cells.filter(c => B.every((q, i) => man(q, c) === d[i]));
        if (ok.length === 1) { Object.assign(p, { b, B, d, pick: null, no: [] }); return; }
      }
    },
    render(p) {
      const n = p.n; let h = '<span></span>' + [...Array(n).keys()].map(i => `<span>${COL[i]}</span>`).join('');
      for (let y = 0; y < n; y++) {
        h += `<span>${y + 1}</span>`;
        for (let x = 0; x < n; x++) { const k = p.B.findIndex(b => b[0] === x && b[1] === y); h += k >= 0 ? `<button class="b" disabled>${k + 1}</button>` : `<button data-x="${x}" data-y="${y}" aria-label="${COL[x]}${y + 1}" class="${p.pick && p.pick[0] === x && p.pick[1] === y ? 'on' : p.no.includes(x + y * n) ? 'x' : ''}"></button>`; }
      }
      box().innerHTML = `<div class="so-g" style="grid-template-columns:22px repeat(${n},1fr)">${h}</div><ul class="so-l">${p.d.map((d, i) => `<li><b>${i + 1}</b>${tr('soDist', { b: i + 1, n: d })}</li>`).join('')}</ul>
        <p class="cnt">${p.pick ? tr('soPick', { x: COL[p.pick[0]] + (p.pick[1] + 1) }) : tr('soNone')}</p><div class="row"><button class="btn gold" id="ok">${tr('check')}</button></div>`;
      box().querySelectorAll('[data-x]').forEach(e => { e.onclick = () => { if (done(p)) return; p.pick = [+e.dataset.x, +e.dataset.y]; K.beep(900, .08, 'sine', .06); W.sonar.render(p); }; });
      $('#ok').onclick = () => {
        if (!p.pick) { K.beep(200, .06, 'square', .04); return; }
        const k = p.B.findIndex((b, i) => man(b, p.pick) !== p.d[i]);
        if (k < 0) { K.beep(1200, .3, 'sine', .1); K.solve(p); return; }
        const q = p.pick; p.no.push(q[0] + q[1] * p.n); p.pick = null; W.sonar.render(p);
        K.fail(lv() === 2 ? tr('soBad') : tr('soWhy', { b: k + 1, n: man(p.B[k], q), m: p.d[k] }));
      };
    },
    hint: p => p.hl >= 2 ? tr('soH', { x: COL[p.b[0]] }) + ' ' + (lv() < 2 ? tr('soH2', { x: p.b[1] + 1 }) : '') : tr('soH', { x: COL[p.b[0]] })
  };

  // ---- Pompes : nombre de départ, leviers, coups comptés ----
  const PF = { '+': (a, b) => a + b, '−': (a, b) => a - b, '×': (a, b) => a * b, '÷': (a, b) => a / b };
  const pOk = v => Number.isInteger(v) && v >= 0 && v <= 99;
  const pWay = (s, t, ops) => {                          // plus court chemin de s à t
    const from = new Map([[s, null]]), q = [s];
    while (q.length) { const v = q.shift(); if (v === t) break; ops.forEach((o, i) => { const w = PF[o[0]](v, o[1]); if (pOk(w) && !from.has(w)) { from.set(w, [v, i]); q.push(w); } }); }
    if (!from.has(t)) return null; const r = []; for (let v = t; from.get(v); v = from.get(v)[0]) r.unshift(from.get(v)[1]); return r;
  };
  W.pumps = {
    init(p) {
      const l = lv(), need = [3, 4, 5][l];
      for (;;) {
        const ops = [['+', 3 + rand(9)], ['−', 2 + rand(7)], ['×', 2]].concat(l ? [['÷', 2]] : []), s = 4 + rand(20);
        if (ops[0][1] === ops[1][1]) continue;
        const c = []; for (let t = 10; t < 96; t++) { const w = pWay(s, t, ops); if (w && w.length === need && new Set(w).size > 1) c.push(t); }
        if (c.length) { Object.assign(p, { ops, s, t: c[rand(c.length)], v: s, max: need + [2, 1, 1][l], k: 0 }); return; }
      }
    },
    render(p, msg) {
      const co = ['#e8604a', '#e0a030', '#3fa878', '#3f8fd0'];
      box().innerHTML = `<div class="pu-m"><div>${tr('puNow')}<b>${p.v}</b></div><div class="go">${tr('puGoal')}<b>${p.t}</b></div></div>
        <div class="pu-o">${p.ops.map((o, i) => `<button data-i="${i}" style="background:${co[i]}">${o[0]} ${o[1]}</button>`).join('')}</div>
        <p class="cnt">${typeof msg === 'string' ? msg : tr('puLeft', { n: p.max - p.k })}</p><div class="row"><button class="btn" id="rs">↺ ${tr('reset')}</button></div>`;
      box().querySelectorAll('.pu-o button').forEach(b => { b.onclick = () => {
        if (done(p)) return; const o = p.ops[+b.dataset.i], w = PF[o[0]](p.v, o[1]);
        if (!Number.isInteger(w)) { K.beep(150, .1, 'square', .04); W.pumps.render(p, tr('puOdd', { n: p.v })); return; }
        if (!pOk(w)) { K.beep(150, .1, 'square', .04); W.pumps.render(p, tr('puLim')); return; }
        p.v = w; p.k++; K.beep(200 + w * 6, .16, 'triangle', .08);
        if (w === p.t) { W.pumps.render(p); setTimeout(() => K.solve(p), 600); return; }
        if (p.k >= p.max) { p.v = p.s; p.k = 0; W.pumps.render(p); K.fail(tr('puOut')); return; }
        W.pumps.render(p);
      }; });
      $('#rs').onclick = () => { p.v = p.s; p.k = 0; W.pumps.render(p); };
    },
    hint(p) { const w = pWay(p.v, p.t, p.ops); return !w || w.length > p.max - p.k ? tr('puH0') : w.length ? tr('puH', { x: p.ops[w[0]].join(' ') }) : ''; }
  };

  // ---- Corde raide : pendule inversé, rafales de vent, trois repères ----
  const fImg = new Image();
  W.fil = {
    init(p) { Object.assign(p, { x: 0, a: 0, v: 0, on: false, mou: 1, msg: '', t: 0, cp: 0 }); },
    onHint2(p) { p.mou = .55; },
    render(p) {
      if (!fImg.src) fImg.src = 'decors3d/evasion/nvS-pipo.webp';
      box().innerHTML = `<canvas class="fi-c" id="fic" width="1000" height="440"></canvas><p class="cnt" id="fim"></p>
        <div class="fi-b"><button class="btn" id="fil1" aria-label="${tr('fiL')}">◀</button><button class="btn gold" id="fig">${tr('fiGo')}</button><button class="btn" id="fil2" aria-label="${tr('fiR')}">▶</button></div>`;
      const cv = $('#fic'), c = cv.getContext('2d'), jet = p.jet = {}, tenu = { l: 0, r: 0 };
      const msg = () => { const e = $('#fim'); if (e) e.textContent = p.msg || tr('fiStep', { n: Math.min(3, p.cp) }); };
      const pose = (id, k) => { const b = $(id); b.onpointerdown = e => { e.preventDefault(); tenu[k] = 1; }; b.onpointerup = b.onpointerleave = b.onpointercancel = () => { tenu[k] = 0; }; b.oncontextmenu = e => e.preventDefault(); };
      pose('#fil1', 'l'); pose('#fil2', 'r');
      const go = () => { if (p.on || done(p)) return; p.on = true; p.x = p.cp / 3; p.a = (Math.random() < .5 ? -1 : 1) * .04; p.v = 0; p.msg = ''; $('#fig').disabled = true; msg(); };
      $('#fig').onclick = go;
      const clav = e => { if (p.jet !== jet || !cv.isConnected) { removeEventListener('keydown', clav); removeEventListener('keyup', clav); return; } const k = e.key === 'ArrowLeft' ? 'l' : e.key === 'ArrowRight' ? 'r' : ''; if (k) { e.preventDefault(); tenu[k] = e.type === 'keydown' ? 1 : 0; } };
      addEventListener('keydown', clav); addEventListener('keyup', clav);
      let av = performance.now();
      const pas = dt => {
        const l = lv(); p.t += dt; p.vent = (Math.sin(p.t * .9 + 1) + .6 * Math.sin(p.t * 2.1)) * [.35, .6, .85][l] * p.mou;
        p.v += (p.a * [2.1, 2.8, 3.5][l] * p.mou + p.vent + (tenu.r - tenu.l) * 3.4) * dt; p.v *= 1 - .9 * dt; p.a += p.v * dt; p.x += dt / [15, 18, 21][l];
        const cp = Math.floor(p.x * 3); if (cp > p.cp && cp < 3) { p.cp = cp; K.beep(760, .1, 'triangle', .08); msg(); }
        if (Math.abs(p.a) > .85) { p.on = false; p.x = p.cp / 3; p.a = p.v = 0; p.msg = tr('fiFall'); K.beep(150, .3, 'sawtooth', .05); const b = $('#fig'); if (b) b.disabled = false; msg(); }
        else if (p.x >= 1) { p.on = false; p.x = 1; p.a = 0; p.cp = 3; p.msg = tr('fiWin'); msg(); setTimeout(() => K.solve(p), 700); }
      };
      const dessin = () => {
        const g = c.createLinearGradient(0, 0, 0, 440); g.addColorStop(0, '#2b2f66'); g.addColorStop(1, '#8a4a7a'); c.fillStyle = g; c.fillRect(0, 0, 1000, 440);
        for (let i = 0; i < 12; i++) { c.fillStyle = i % 2 ? 'rgba(216,52,62,.5)' : 'rgba(255,240,212,.16)'; c.beginPath(); c.moveTo(500, -260); c.lineTo(i * 100 - 100, 440); c.lineTo(i * 100, 440); c.fill(); }
        c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 2; for (let i = 0; i < 26; i++) { c.beginPath(); c.moveTo(i * 40, 440); c.lineTo(i * 40 + 40, 400); c.moveTo(i * 40, 400); c.lineTo(i * 40 + 40, 440); c.stroke(); }
        for (const x of [90, 910]) { c.fillStyle = '#fff0d4'; c.fillRect(x - 9, 330, 18, 110); c.fillStyle = '#d8343e'; for (let y = 340; y < 440; y += 34) c.fillRect(x - 9, y, 18, 14); c.fillStyle = '#c88a50'; c.beginPath(); c.roundRect(x - 60, 318, 120, 16, 6); c.fill(); }
        const X0 = 120 + p.x * 760, Y = x => 326 + 12 * Math.sin(Math.PI * (x - 90) / 820) + (Math.abs(x - X0) < 200 ? (1 - Math.abs(x - X0) / 200) * 6 : 0);
        c.strokeStyle = '#f8f0dc'; c.lineWidth = 5; c.beginPath(); for (let x = 90; x <= 910; x += 10) c.lineTo(x, Y(x)); c.stroke();
        [1, 2].forEach(i => { const x = 120 + i * 760 / 3; c.fillStyle = p.cp >= i ? '#ffd24a' : 'rgba(255,255,255,.5)'; c.beginPath(); c.moveTo(x, Y(x)); c.lineTo(x, Y(x) + 44); c.lineTo(x + 28, Y(x) + 32); c.lineTo(x, Y(x) + 20); c.fill(); });
        if (p.on) { const f = p.vent || 0; c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = 3; for (let i = 0; i < 5; i++) { const y = 60 + i * 44, x = ((p.t * 160 * Math.sign(f) + i * 210) % 1000 + 1000) % 1000, L = f * 130; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + L / 2, y - 9, x + L, y); c.stroke(); } }
        c.save(); c.translate(X0, Y(X0) + 2); c.rotate(p.a); c.strokeStyle = '#ffd24a'; c.lineWidth = 7; c.lineCap = 'round';
        if (fImg.complete && fImg.naturalWidth) c.drawImage(fImg, -126, -235 + Math.abs(Math.sin(p.t * 7)) * -3 * (p.on ? 1 : 0), 252, 240); else { c.fillStyle = '#ffd24a'; c.beginPath(); c.arc(0, -90, 40, 0, 7); c.fill(); }
        c.beginPath(); c.moveTo(-150, -62); c.quadraticCurveTo(0, -78, 150, -62); c.stroke(); for (const s of [-1, 1]) { c.fillStyle = '#d8343e'; c.beginPath(); c.arc(s * 150, -62, 11, 0, 7); c.fill(); } c.restore();
        const q = p.a / .85; c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.roundRect(350, 18, 300, 16, 8); c.fill(); c.fillStyle = 'rgba(90,216,138,.7)'; c.fillRect(455, 18, 90, 16); c.fillStyle = Math.abs(q) > .6 ? '#ff5a4a' : '#fff'; c.beginPath(); c.arc(500 + q * 145, 26, 12, 0, 7); c.fill();
      };
      const tour = t => { if (p.jet !== jet || !cv.isConnected) return; let dt = Math.min(.1, (t - av) / 1000); av = t; while (dt > 0 && p.on) { pas(Math.min(dt, .02)); dt -= .02; } dessin(); requestAnimationFrame(tour); };
      p.on = false; msg(); if (p.cp < 3) p.x = p.cp / 3; dessin(); requestAnimationFrame(tour);
    },
    hint: () => tr('fiH')
  };

  // ---- Programme : numéros à ordonner, indices tirés au sort, solution unique ----
  const perms = n => { const r = []; const f = (a, b) => { if (!b.length) r.push(a); b.forEach((x, i) => f(a.concat(x), b.filter((_, j) => j !== i))); }; f([], [...Array(n).keys()]); return r; };
  const oTest = (k, s) => { const at = x => s.indexOf(x); return k[0] === 'before' ? at(k[1]) < at(k[2]) : k[0] === 'just' ? at(k[1]) + 1 === at(k[2]) : k[0] === 'nth' ? at(k[1]) === k[2] : k[0] === 'notEnd' ? at(k[1]) > 0 && at(k[1]) < s.length - 1 : Math.abs(at(k[1]) - at(k[2])) > 1; };
  W.ordre = {
    init(p, d) {
      const n = [4, 5, 6][lv()], ids = shuffle([...d.acts.keys()]).slice(0, n), all = perms(n);
      const s = shuffle([...Array(n).keys()]), pool = [];
      for (let a = 0; a < n; a++) { pool.push(['notEnd', a]); if (!lv()) pool.push(['nth', a, s.indexOf(a)]); for (let b = 0; b < n; b++) if (a !== b) { pool.push(['before', a, b], ['just', a, b]); if (a < b) pool.push(['apart', a, b]); } }
      if (lv()) pool.push(['nth', s[1 + rand(n - 2)], 0]); pool.forEach(k => { if (k[0] === 'nth') k[2] = s.indexOf(k[1]); });
      let cl = [], left = all;
      for (const k of shuffle(pool.filter(k => oTest(k, s)))) { const l2 = left.filter(q => oTest(k, q)); if (l2.length < left.length) { cl.push(k); left = l2; } if (left.length === 1) break; }
      for (const k of cl.slice()) { const c2 = cl.filter(x => x !== k); if (all.filter(q => c2.every(x => oTest(x, q))).length === 1) cl = c2; }
      Object.assign(p, { ids, s, cl, pl: [] });
    },
    say(p, k) { const N = i => X(p.def.acts[p.ids[i]].n); const key = { before: 'orBefore', just: 'orJust', nth: 'orNth', notEnd: 'orNotEnd', apart: 'orApart' }[k[0]]; return tr(key, { a: N(k[1]), b: k[0] === 'nth' || k[2] == null ? '' : N(k[2]), n: k[2] + 1 }); },
    render(p) {
      const A = i => p.def.acts[p.ids[i]], n = p.ids.length;
      box().innerHTML = `<div class="or-w"><div><h4>${tr('orClues')}</h4><ul class="or-c">${p.cl.map(k => `<li>${esc(W.ordre.say(p, k))}</li>`).join('')}</ul></div>
        <div><h4>${tr('orLine')}</h4><div class="or-s">${[...Array(n).keys()].map(i => p.pl[i] != null ? `<button data-r="${i}"><i>${i + 1}</i><span>${A(p.pl[i]).i}</span><span>${esc(X(A(p.pl[i]).n))}</span></button>` : `<button class="vide" disabled><i>${i + 1}</i></button>`).join('')}</div></div></div>
        ${p.pl.length < n ? `<div class="or-p">${[...Array(n).keys()].filter(i => !p.pl.includes(i)).map(i => `<button data-a="${i}"><span>${A(i).i}</span><span>${esc(X(A(i).n))}</span></button>`).join('')}</div>` : ''}
        <p class="cnt">${p.pl.length ? tr('orUndo') : tr('orPick')}</p><div class="row"><button class="btn gold" id="ok" ${p.pl.length < n ? 'disabled' : ''}>${tr('check')}</button></div>`;
      box().querySelectorAll('[data-a]').forEach(b => { b.onclick = () => { p.pl.push(+b.dataset.a); K.beep(420 + p.pl.length * 50, .06, 'triangle', .06); W.ordre.render(p); }; });
      box().querySelectorAll('[data-r]').forEach(b => { b.onclick = () => { if (done(p)) return; p.pl.splice(+b.dataset.r, 1); K.beep(300, .05, 'triangle', .05); W.ordre.render(p); }; });
      $('#ok').onclick = () => { const k = p.cl.find(k => !oTest(k, p.pl)); if (!k) K.solve(p); else K.fail(tr('orBad', { x: W.ordre.say(p, k) })); };
    },
    hint(p) { let i = p.s.findIndex((v, k) => p.pl[k] !== v); if (i < 0) i = 0; return tr('orH', { n: i + 1, a: X(p.def.acts[p.ids[p.s[i]]].n) }); }
  };

  // ---- Perches du marché flottant ----
  W.beo = {
    init(p, d) {
      const l = lv(), nf = [2, 2, 3][l], g = shuffle([...d.goods.keys()]), B = [];
      for (let i = 0; i < nf; i++) B.push({ k: 'fruit', g: l === 2 && i === 0 ? [g[i], g[nf]] : [g[i]], linge: l > 0 && i === nf - 1 });
      B.push({ k: 'soupe', g: [] }, { k: 'vente', g: l ? [g[nf + 1]] : [] }); if (l) B.push({ k: 'linge', g: [], linge: true });
      p.B = shuffle(B); const need = [...B.filter(b => b.k === 'fruit').map(b => ({ g: b.g[rand(b.g.length)] })), { k: 'soupe' }, { k: 'vente' }];
      p.need = shuffle(need); p.ans = p.need.map(q => p.B.findIndex(b => q.k ? b.k === q.k : b.k === 'fruit' && b.g.includes(q.g))); p.pick = p.need.map(() => null); p.cur = 0;
    },
    dit(p, q) { return q.k === 'soupe' ? tr('beSoup') : q.k === 'vente' ? tr('beSell') : tr('beKg', { x: X(p.def.goods[q.g].n) }); },
    barque(p, b, i) {
      const co = ['#c8553a', '#3a7a98', '#4a8a4a', '#8a5a98', '#d8983a', '#48a8a0'][i % 6], H = [];
      b.g.forEach((g, k) => { for (let j = 0; j < 2; j++) H.push(p.def.goods[g].i); }); if (b.linge) H.push('👕', '👖'); if (b.k === 'vente') H.unshift('🌿');
      return `<svg viewBox="0 0 160 170" aria-hidden="true"><path d="M70 128V8" stroke="#a88a3a" stroke-width="5" stroke-linecap="round"/>${H.slice(0, 6).map((e, k) => { const s = k % 2 ? 1 : -1, y = 24 + Math.floor(k / 2) * 34 + (k % 2) * 6; return `<path d="M70 ${y - 12}L${70 + s * 25} ${y - 8}" stroke="#7a5a2a" stroke-width="2"/><text x="${70 + s * 27}" y="${y + 14}" font-size="27" text-anchor="middle">${e}</text>`; }).join('')}
        ${b.k === 'soupe' ? '<text x="112" y="118" font-size="30" text-anchor="middle">🍜</text><path d="M104 86q-7-9 0-17t0-17M120 86q-7-9 0-17t0-17" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".9"/>' : ''}
        <path d="M6 108Q80 146 154 108Q146 154 112 158H48Q14 154 6 108Z" fill="${co}"/><path d="M6 108Q80 146 154 108" stroke="#f4ecd8" stroke-width="5" fill="none"/><circle cx="136" cy="131" r="7" fill="#fff"/><circle cx="137" cy="131" r="3.4" fill="#222"/></svg>`;
    },
    render(p) {
      const info = b => b.k === 'soupe' ? tr('beBare') + ', ' + tr('beSmoke') : b.k === 'linge' ? tr('beKids') : '';
      box().innerHTML = `<div class="be-f">${p.B.map((b, i) => `<button data-b="${i}" class="${p.pick[p.cur] === i ? 'on' : ''}">${W.beo.barque(p, b, i)}<b>${tr('beBoat', { n: i + 1 })}</b><small>${info(b)}</small></button>`).join('')}</div>
        <div class="be-l"><h4>${tr('beNeed')}</h4>${p.need.map((q, i) => `<button data-n="${i}" class="${p.cur === i ? 'on' : ''}"><span>${esc(W.beo.dit(p, q))}</span><em>${p.pick[i] == null ? '—' : tr('beBoat', { n: p.pick[i] + 1 })}</em></button>`).join('')}</div>
        <p class="cnt">${tr('bePick')}</p><div class="row"><button class="btn gold" id="ok">${tr('check')}</button></div>`;
      box().querySelectorAll('[data-n]').forEach(b => { b.onclick = () => { p.cur = +b.dataset.n; W.beo.render(p); }; });
      box().querySelectorAll('[data-b]').forEach(b => { b.onclick = () => { if (done(p)) return; p.pick[p.cur] = +b.dataset.b; K.beep(500, .05, 'triangle', .06); const v = p.pick.findIndex(x => x == null); if (v >= 0) p.cur = v; W.beo.render(p); }; });
      $('#ok').onclick = () => { if (p.pick.some(x => x == null)) { K.beep(200, .06, 'square', .04); box().querySelector('.cnt').textContent = tr('beAll'); return; } const n = p.pick.filter((x, i) => x !== p.ans[i]).length; if (!n) K.solve(p); else K.fail(tr('beBad', { n })); };
    },
    hint(p) { let i = p.pick.findIndex((x, k) => x !== p.ans[k]); if (i < 0) i = 0; return tr('beH', { x: W.beo.dit(p, p.need[i]), n: p.ans[i] + 1 }); }
  };

  // ---- Monnaie : billets en milliers de đồng, caisse limitée ----
  const BIL = [1, 2, 5, 10, 20, 50, 100], BCO = ['#8a8f7a', '#9a7a4a', '#4a7aa8', '#b08a2a', '#3a7ac0', '#c8607a', '#3a9a6a'], kd = v => v + ' 000 ₫';
  const rendre = (r, c) => {                             // une façon de rendre r avec la caisse c, ou null
    const f = (r, i) => { if (!r) return []; if (i < 0) return null; for (let n = Math.min(c[i], Math.floor(r / BIL[i])); n >= 0; n--) { const q = f(r - n * BIL[i], i - 1); if (q) return Array(n).fill(i).concat(q); } return null; };
    return f(r, BIL.length - 1);
  };
  W.monnaie = {
    init(p) { p.rounds = [1, 2, 2][lv()]; p.r = 0; W.monnaie.neuf(p); },
    neuf(p) {
      const l = lv(), G = p.def.goods;
      for (;;) {
        const it = shuffle([...G.keys()]).slice(0, [2, 2, 3][l]).map(g => [g, 1 + rand([3, 4, 5][l])]), t = it.reduce((a, [g, n]) => a + n * G[g].p, 0), don = [50, 100, 200, 500].find(x => x > t), r = don - t;
        const c = BIL.map((b, i) => i === 6 ? rand(3) : rand([4, 3, 3][l]) + (l ? 0 : 1)); const way = rendre(r, c);
        if (r < 6 || !way || way.length < 3 || way.length > 9) continue;
        Object.assign(p, { it, t, don, rd: r, c, tray: [] }); return;
      }
    },
    render(p) {
      const G = p.def.goods, B = (i, n, a) => `<button class="bil" style="background:${BCO[i]}" ${a}="${i}" ${n === 0 ? 'disabled' : ''}>${BIL[i]}k${n != null ? `<small>×${n}</small>` : ''}</button>`;
      const c = p.c.map((n, i) => n - p.tray.filter(x => x === i).length), s = p.tray.reduce((a, i) => a + BIL[i], 0);
      box().innerHTML = `<div class="mo-w"><div>${p.rounds > 1 ? `<p class="cnt">${tr('moRound', { n: p.r + 1, m: p.rounds })}</p>` : ''}<h4>${tr('moOrder')}</h4><table class="mo-t">${p.it.map(([g, n]) => `<tr><td>${G[g].i} ${esc(X(G[g].n))}</td><td>${n} × ${G[g].p}k</td></tr>`).join('')}${!lv() ? `<tr><td><b>${tr('moTot')}</b></td><td><b>${p.t}k</b></td></tr>` : ''}</table>
        <h4 style="margin-top:12px">${tr('moGives')}${dp()}${kd(p.don)}</h4></div>
        <div><h4>${tr('moTill')}</h4><div class="mo-n">${p.c.map((_, i) => B(i, c[i], 'data-c')).join('')}</div><h4 style="margin-top:12px">${tr('moTray')}${lv() < 2 ? `${dp()}${s}k` : ''}</h4><div class="mo-n mo-p">${p.tray.map((i, k) => `<button class="bil" style="background:${BCO[i]}" data-t="${k}">${BIL[i]}k</button>`).join('') || `<span class="cnt" style="margin:0">${tr('moEmpty')}</span>`}</div></div></div>
        <div class="row"><button class="btn gold" id="ok">${tr('moGive')}</button></div>`;
      box().querySelectorAll('[data-c]').forEach(b => { b.onclick = () => { if (done(p)) return; p.tray.push(+b.dataset.c); K.beep(620, .04, 'triangle', .06); W.monnaie.render(p); }; });
      box().querySelectorAll('[data-t]').forEach(b => { b.onclick = () => { if (done(p)) return; p.tray.splice(+b.dataset.t, 1); K.beep(380, .04, 'triangle', .05); W.monnaie.render(p); }; });
      $('#ok').onclick = () => {
        if (!p.tray.length) { K.beep(200, .06, 'square', .04); return; }
        if (s !== p.rd) { K.fail(tr(s < p.rd ? 'moMore' : 'moLess')); return; }
        if (++p.r >= p.rounds) { p.r = p.rounds - 1; K.solve(p); return; }
        K.beep(880, .12, 'triangle', .08); W.monnaie.neuf(p); W.monnaie.render(p);
      };
    },
    hint(p) { const w = rendre(p.rd, p.c); return tr('moH', { t: kd(p.t), r: kd(p.rd) }) + (p.hl >= 2 ? ' ' + tr('moH2', { x: BIL[w[0]] + 'k' }) : ''); }
  };
})();
