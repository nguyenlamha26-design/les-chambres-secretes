// Jeux hors ligne, dixième série : la cuisine. Quán phở, bánh xèo, découpe des légumes et gâteau à étages.
// Dessins, règles et code écrits de zéro. Chaque jeu affiche en haut la consigne de l'étape en cours.
(() => {
  'use strict';
  const A = window.Arcade; if (!A || !A.kit) return;
  const { add, T, X, esc, beep } = A.kit;
  const S = {
    // Quán phở
    phTip: T('Touche les ingrédients du ticket, puis touche le client', 'Tap the ingredients on the ticket, then tap the customer', 'Chạm các nguyên liệu trên phiếu, rồi chạm vào khách'),
    phBowl: T('Ton bol', 'Your bowl', 'Tô của bạn'), phTrash: T('🗑️ Vider', '🗑️ Empty', '🗑️ Đổ bỏ'),
    phGood: T('Merci ! +{n} đ', 'Thanks! +{n} đ', 'Cảm ơn! +{n} đ'), phWrong: T('Ce n’est pas ma commande !', 'That’s not my order!', 'Không đúng món tôi gọi!'),
    phLeft: T('Un client est parti fâché', 'A customer left angry', 'Một khách bỏ về'), phEmpty: T('Ton bol est vide', 'Your bowl is empty', 'Tô còn trống'),
    phEnd: T('{n} bols servis · {m} đ gagnés', '{n} bowls served · {m} đ earned', 'Bán được {n} tô · thu {m} đ'),
    i0: T('Nouilles', 'Noodles', 'Bánh phở'), i1: T('Bœuf', 'Beef', 'Thịt bò'), i2: T('Poulet', 'Chicken', 'Thịt gà'), i3: T('Oignon', 'Onion', 'Hành'),
    i4: T('Herbes', 'Herbs', 'Rau thơm'), i5: T('Citron vert', 'Lime', 'Chanh'), i6: T('Piment', 'Chilli', 'Ớt'), i7: T('Soja', 'Bean sprouts', 'Giá'),
    // Bánh xèo
    bxTip0: T('Touche une poêle vide pour verser la pâte', 'Tap an empty pan to pour the batter', 'Chạm vào chảo trống để đổ bột'),
    bxTip1: T('Touche la poêle quand l’aiguille est dans le VERT : retourner, puis servir', 'Tap the pan when the needle is in the GREEN: flip, then serve', 'Chạm vào chảo khi kim ở vùng XANH: lật bánh, rồi lấy ra'),
    bxRaw: T('Pas encore cuit !', 'Not cooked yet!', 'Bánh chưa chín!'), bxBurnt: T('Brûlé !', 'Burnt!', 'Cháy rồi!'), bxFlip: T('Retourné !', 'Flipped!', 'Lật!'),
    bxPerfect: T('Parfait ! +3', 'Perfect! +3', 'Vàng giòn! +3'), bxOk: T('Bien +1', 'Good +1', 'Được +1'), bxEnd: T('{n} bánh xèo servis · {s} points', '{n} bánh xèo served · {s} points', 'Đổ được {n} bánh · {s} điểm'),
    // Découpe
    ctTip: T('Touche quand le couteau est sur un trait pointillé', 'Tap when the knife is over a dotted line', 'Chạm khi dao ở ngay vạch chấm'),
    ctPerfect: T('Parfait !', 'Perfect!', 'Chuẩn!'), ctGood: T('Bien', 'Good', 'Tốt'), ctMiss: T('Raté', 'Miss', 'Lệch'), ctFinger: T('Aïe, pas sur la planche vide !', 'Ouch, not on the empty board!', 'Ối, đừng thái vào thớt trống!'),
    ctEnd: T('{n} légumes découpés · {s} points', '{n} vegetables cut · {s} points', 'Thái xong {n} loại rau củ · {s} điểm'), ctVeg: T('Légume {n}/8', 'Vegetable {n}/8', 'Rau củ {n}/8'),
    // Gâteau
    gtLook: T('Regarde bien ce gâteau, il va disparaître…', 'Look closely at this cake, it will disappear…', 'Nhìn kỹ chiếc bánh này, nó sắp biến mất…'),
    gtBuild: T('Refais-le : choisis les étages de bas en haut, puis la décoration', 'Rebuild it: choose the layers from bottom to top, then the topping', 'Làm lại: chọn các tầng từ dưới lên, rồi đồ trang trí'),
    gtCheck: T('✓ Servir le gâteau', '✓ Serve the cake', '✓ Mang bánh ra'), gtUndo: T('↩ Enlever', '↩ Remove', '↩ Bỏ bớt'),
    gtOk: T('Exactement pareil !', 'Exactly the same!', 'Giống y hệt!'), gtNo: T('Ce n’est pas le même…', 'It’s not the same…', 'Không giống rồi…'),
    gtCake: T('Gâteau {n}/8', 'Cake {n}/8', 'Bánh {n}/8'), gtEnd: T('{n} gâteaux réussis sur 8', '{n} cakes right out of 8', 'Làm đúng {n} trên 8 chiếc bánh'), gtModel: T('Modèle', 'Model', 'Mẫu'),
    f0: T('Chocolat', 'Chocolate', 'Sô-cô-la'), f1: T('Fraise', 'Strawberry', 'Dâu'), f2: T('Vanille', 'Vanilla', 'Vani'), f3: T('Thé vert', 'Matcha', 'Trà xanh'), f4: T('Myrtille', 'Blueberry', 'Việt quất'), f5: T('Mangue', 'Mango', 'Xoài'),
    t0: T('Cerise', 'Cherry', 'Anh đào'), t1: T('Bougie', 'Candle', 'Nến'), t2: T('Fraises', 'Strawberries', 'Dâu tây'), t3: T('Étoile', 'Star', 'Ngôi sao'),
    time: T('Temps', 'Time', 'Thời gian')
  };
  const L = (key, p) => { let s = X(S[key]); if (p) for (const n in p) s = s.split('{' + n + '}').join(p[n]); return s; };
  const TAU = Math.PI * 2;
  const canvas = (k, ratio, max = 560) => {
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
  const txt = (x, s, px, py, size, col = '#fff', align = 'center', weight = 800) => { x.font = `${weight} ${Math.round(size)}px sans-serif`; x.textAlign = align; x.textBaseline = 'middle'; x.lineWidth = Math.max(3, size / 6); x.strokeStyle = '#000a'; x.strokeText(s, px, py); x.fillStyle = col; x.fillText(s, px, py); };
  const tipBar = (x, W, H, s) => { if (!s) return; let sz = Math.min(W * .034, H * .045); x.font = `800 ${Math.round(sz)}px sans-serif`; const w = x.measureText(s).width; if (w > W * .94) sz *= W * .94 / w; x.fillStyle = '#000a'; x.fillRect(0, 0, W, sz * 2.2); txt(x, s, W / 2, sz * 1.1, sz, '#fff', 'center', 800); };
  const tip = (k, s) => { const e = k.add('div', 'cktip'); e.textContent = s; return e; };

  // ================= Quán phở =================
  // 90 secondes de service. Quatre places : chaque client montre son ticket (nouilles + viande + garnitures).
  // On remplit le bol en touchant les ingrédients, puis on touche le client. La patience de chaque client baisse.
  const ING = ['🍜', '🥩', '🍗', '🧅', '🌿', '🍋', '🌶️', '🌱'];
  add({ id: 'quanpho', grp: 'cook', best: 'high', fmt: v => v + ' đ', c: ['#ffe0a8', '#c8502a'], name: T('Quán phở', 'Phở shop', 'Quán phở'), sub: T('servir les bols commandés', 'serve the ordered bowls', 'bán phở đúng món'),
    help: T('Tu tiens un petit restaurant de phở pendant 90 secondes. Chaque client affiche son ticket : touche les mêmes ingrédients en bas pour remplir ton bol (l’ordre ne compte pas), puis touche le client pour le servir. Plus tu sers vite, plus le pourboire est gros. Si sa barre de patience se vide, il part fâché ; au troisième client fâché, le service s’arrête. « Vider » jette le bol en cours.',
      'You run a little phở shop for 90 seconds. Each customer shows a ticket: tap the same ingredients below to fill your bowl (order doesn’t matter), then tap the customer to serve. The faster you serve, the bigger the tip. If their patience bar runs out they leave angry; after the third angry customer, service ends. “Empty” throws away the current bowl.',
      'Bạn bán phở trong 90 giây. Mỗi khách đưa ra một phiếu gọi món: chạm vào đúng các nguyên liệu bên dưới để làm tô phở (thứ tự không quan trọng), rồi chạm vào khách để mang ra. Mang ra càng nhanh, tiền boa càng nhiều. Nếu thanh kiên nhẫn hết, khách sẽ bỏ về; đến khách bỏ về thứ ba thì hết giờ bán. « Đổ bỏ » để làm lại tô.'),
    icon: '<rect x="6" y="6" width="88" height="88" rx="14" fill="#ffe8c0"/><path d="M16 46h68q-4 34-34 34t-34-34z" fill="#fff" stroke="#c8502a" stroke-width="4"/><path d="M22 46q28-8 56 0" stroke="#e8b04a" stroke-width="6" fill="none"/><path d="M30 44q6-10 12 0M48 44q6-10 12 0" stroke="#f0d890" stroke-width="3" fill="none"/><circle cx="62" cy="40" r="5" fill="#8a3a2a"/><path d="M38 18q4 8 0 14M50 14q4 8 0 14M62 18q4 8 0 14" stroke="#ccc" stroke-width="3" fill="none"/><path d="M70 20l14 34" stroke="#8a5a2a" stroke-width="3"/><path d="M76 18l12 34" stroke="#8a5a2a" stroke-width="3"/>',
    init(k) {
      const FACES = ['👩', '👨', '👵', '👴', '👧', '🧑', '👱‍♀️', '👲', '🧕', '👨‍🦳'];
      let seats = [null, null, null, null], bowl = [], left = 90, angry = 0, money = 0, served = 0, over = false, msg = null, next = .5;
      const tipE = tip(k, L('phTip'));
      const shop = k.add('div', 'phshop'), mid = k.add('div', 'phmid'), bar = k.add('div', 'phbar');
      const newOrder = () => { const meat = Math.random() < .6 ? 1 : 2, extras = [3, 4, 5, 6, 7].sort(() => Math.random() - .5).slice(0, 1 + Math.floor(Math.random() * Math.min(4, 1 + served / 3))); return [0, meat, ...extras].sort((a, b) => a - b); };
      const pat = () => Math.max(14, 30 - served * .8);
      const paint = () => {
        shop.innerHTML = seats.map((c, i) => c ? `<button class="phseat${c.mood ? ' ' + c.mood : ''}" data-s="${i}"><span class="phface">${c.mood === 'happy' ? '😋' : c.mood === 'mad' ? '😠' : c.p / c.max < .35 ? '😤' : c.f}</span><span class="phticket">${c.o.map(i2 => ING[i2]).join('')}</span><span class="phpat"><i style="width:${Math.max(0, c.p / c.max * 100)}%;background:${c.p / c.max > .5 ? '#3ac85a' : c.p / c.max > .25 ? '#ffc83a' : '#e84a4a'}"></i></span></button>` : `<div class="phseat empty">🪑</div>`).join('');
        mid.innerHTML = `<div class="phbowl"><small>${esc(L('phBowl'))}</small><b>${bowl.length ? bowl.map(i2 => ING[i2]).join('') : '🥣'}</b></div><button class="abtn" data-t="1">${esc(L('phTrash'))}</button>${msg ? `<p class="phmsg${msg.bad ? ' bad' : ''}">${esc(msg.s)}</p>` : ''}`;
        bar.innerHTML = ING.map((e, i) => `<button class="phing${bowl.includes(i) ? ' on' : ''}" data-i="${i}"><b>${e}</b><small>${esc(L('i' + i))}</small></button>`).join('');
        k.stat(`⏱ ${Math.ceil(left)} s · 💰 <b>${money}</b> đ · ${'❤️'.repeat(3 - angry)}${'🖤'.repeat(angry)}`);
      };
      const say = (s, bad) => { msg = { s, bad, t: 1.6 }; };
      shop.onclick = e => { const b = e.target.closest('[data-s]'); if (!b || over || k.busy()) return; const c = seats[+b.dataset.s]; if (!c || c.mood) return;
        if (!bowl.length) { say(L('phEmpty'), true); beep(200, .08, 'square', .03); paint(); return; }
        const ok = bowl.length === c.o.length && c.o.every(i => bowl.includes(i));
        if (ok) { const n = 20 + c.o.length * 5 + Math.round(15 * c.p / c.max); money += n; served++; c.mood = 'happy'; say(L('phGood', { n }), false); beep(880, .12, 'triangle', .05); k.later(() => beep(1180, .15, 'triangle', .04), 110); }
        else { c.mood = 'mad'; angry++; say(L('phWrong'), true); beep(160, .3, 'sawtooth', .05); }
        bowl = []; const i = +b.dataset.s; k.later(() => { seats[i] = null; paint(); }, 700); paint(); };
      mid.onclick = e => { if (e.target.closest('[data-t]') && !over) { bowl = []; beep(300, .05, 'square', .03); paint(); } };
      bar.onclick = e => { const b = e.target.closest('[data-i]'); if (!b || over || k.busy()) return; const i = +b.dataset.i; if (bowl.includes(i)) bowl = bowl.filter(v => v !== i); else bowl.push(i); beep(500 + i * 40, .04, 'triangle', .03); paint(); };
      const finish = () => { over = true; k.high(money); k.end(true, L('phEnd', { n: served, m: money })); };
      k.every(() => {
        if (over || k.busy()) return; const dt = .25; left -= dt; next -= dt; if (msg && (msg.t -= dt) <= 0) msg = null;
        seats.forEach((c, i) => { if (!c || c.mood) return; c.p -= dt; if (c.p <= 0) { c.mood = 'mad'; angry++; say(L('phLeft'), true); beep(160, .3, 'sawtooth', .05); k.later(() => { seats[i] = null; paint(); }, 700); } });
        if (next <= 0) { const free = seats.map((c, i) => c ? -1 : i).filter(i => i >= 0); if (free.length) { const i = free[Math.floor(Math.random() * free.length)], m = pat(); seats[i] = { f: FACES[Math.floor(Math.random() * FACES.length)], o: newOrder(), p: m, max: m }; beep(660, .05, 'sine', .03); } next = Math.max(2.2, 4.5 - served * .15); }
        if (left <= 0 || angry >= 3) finish(); paint();
      }, 250);
      paint(); void tipE;
    } });

  // ================= Bánh xèo =================
  // Trois poêles. Toucher une poêle vide verse la pâte ; une aiguille fait le tour du cadran : la toucher dans le vert
  // retourne la crêpe, puis la toucher à nouveau dans le vert la sert. Trop tôt = pas cuit, trop tard = brûlé.
  add({ id: 'banhxeo', grp: 'cook', best: 'high', c: ['#ffd84a', '#d8802a'], name: T('Bánh xèo', 'Bánh xèo', 'Bánh xèo'), sub: T('crêpes croustillantes', 'crispy pancakes', 'đổ bánh giòn vàng'),
    help: T('Le bánh xèo est une crêpe vietnamienne croustillante. Tu as trois poêles et 75 secondes. ① Touche une poêle vide pour verser la pâte. ② Une aiguille tourne autour de la poêle : touche la poêle quand elle est dans la zone verte pour retourner la crêpe. ③ Touche encore dans la zone verte pour la servir. Au centre doré du vert : parfait (+3) ; ailleurs dans le vert : +1. Trop tard, c’est brûlé (−1).',
      'Bánh xèo is a crispy Vietnamese pancake. You have three pans and 75 seconds. ① Tap an empty pan to pour the batter. ② A needle goes round the pan: tap the pan when it is in the green zone to flip the pancake. ③ Tap again in the green zone to serve it. In the gold centre of the green: perfect (+3); elsewhere in the green: +1. Too late and it burns (−1).',
      'Bánh xèo là bánh xèo giòn của Việt Nam. Bạn có ba chảo và 75 giây. ① Chạm vào chảo trống để đổ bột. ② Một cây kim chạy quanh chảo: chạm vào chảo khi kim ở vùng xanh để lật bánh. ③ Chạm lần nữa ở vùng xanh để lấy bánh ra. Đúng giữa vùng vàng: hoàn hảo (+3); chỗ khác trong vùng xanh: +1. Quá muộn là bánh cháy (−1).'),
    icon: '<rect x="6" y="6" width="88" height="88" rx="14" fill="#3a2a2a"/><circle cx="46" cy="52" r="32" fill="#222"/><rect x="74" y="48" width="20" height="8" rx="3" fill="#555"/><path d="M20 56a26 22 0 0 1 52 0z" fill="#f0b83a"/><path d="M20 56a26 10 0 0 0 52 0z" fill="#e8a02a"/><circle cx="36" cy="46" r="3" fill="#e86a6a"/><circle cx="52" cy="44" r="3" fill="#e86a6a"/><path d="M40 52l10-4M30 52l6-6" stroke="#7ac84a" stroke-width="3"/>',
    init(k) {
      const { cv, x, W, H, pt } = canvas(k, .62, 760), PR = Math.min(W * .115, H * .26), PY = H * .58, PX = [W * .2, W * .5, W * .8];
      const ZONE = [.62, .82], GOLD = [.69, .75], DUR = [2.7, 2.2];
      let pans = PX.map(() => ({ st: 'empty', c: 0, side: 0, fx: 0 })), left = 75, score = 0, served = 0, over = false, pops = [], steam = [], t = 0;
      const hit = i => { const p = pans[i]; if (over || k.busy()) return;
        if (p.st === 'empty') { p.st = 'cook'; p.side = 0; p.c = 0; beep(240, .15, 'sawtooth', .02); for (let j = 0; j < 8; j++) steam.push({ x: PX[i] + (Math.random() - .5) * PR, y: PY, t: 1 }); return; }
        if (p.st === 'burnt') { p.st = 'empty'; beep(300, .05, 'square', .02); return; }
        if (p.st !== 'cook') return;
        const c = p.c;
        if (c < ZONE[0]) { pops.push({ s: L('bxRaw'), x: PX[i], y: PY - PR * 1.3, t: .9, col: '#fff' }); beep(200, .06, 'square', .03); return; }
        const gold = c >= GOLD[0] && c <= GOLD[1];
        if (p.side === 0) { p.side = 1; p.c = 0; p.fx = .35; p.g0 = gold; pops.push({ s: L('bxFlip'), x: PX[i], y: PY - PR * 1.3, t: .7, col: '#ffd84a' }); beep(620, .08, 'triangle', .04); }
        else { const pts = gold && p.g0 ? 3 : 1; score += pts; served++; p.st = 'empty'; pops.push({ s: L(pts === 3 ? 'bxPerfect' : 'bxOk'), x: PX[i], y: PY - PR * 1.3, t: 1, col: pts === 3 ? '#ffd84a' : '#bfe8ff' }); beep(pts === 3 ? 980 : 760, .15, 'triangle', .05); }
      };
      cv.addEventListener('pointerdown', e => { e.preventDefault(); const [px, py] = pt(e); let best = -1, bd = 1e9; PX.forEach((x0, i) => { const d = Math.hypot(px - x0, py - PY); if (d < bd) { bd = d; best = i; } }); if (bd < PR * 1.6) hit(best); });
      k.key(e => { const i = ['1', '2', '3'].indexOf(e.key); if (i >= 0) hit(i); });
      loop(k, dt => {
        if (!k.busy() && !over) { t += dt; left -= dt;
          pans.forEach((p, i) => { p.fx = Math.max(0, p.fx - dt); if (p.st !== 'cook') return; p.c += dt / DUR[p.side]; if (Math.random() < dt * 6) steam.push({ x: PX[i] + (Math.random() - .5) * PR, y: PY - PR * .2, t: 1 });
            if (p.c > 1) { p.st = 'burnt'; k.later(() => { if (p.st === 'burnt') p.st = 'empty'; }, 1300); score = Math.max(0, score - 1); pops.push({ s: L('bxBurnt'), x: PX[i], y: PY - PR * 1.3, t: 1, col: '#ff6a6a' }); beep(150, .3, 'sawtooth', .05); } });
          if (left <= 0) { over = true; k.high(score); k.end(true, L('bxEnd', { n: served, s: score })); } }
        steam.forEach(s => { s.y -= H * .15 * dt; s.x += Math.sin(t * 3 + s.y) * .3; s.t -= dt * .8; }); steam = steam.filter(s => s.t > 0);
        pops.forEach(p => { p.t -= dt; p.y -= H * .06 * dt; }); pops = pops.filter(p => p.t > 0);
        // cuisine de rue : carrelage, comptoir
        const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#4a2a1a'); g.addColorStop(.35, '#6a3a22'); g.addColorStop(.36, '#8a8a8a'); g.addColorStop(1, '#5a5a5a'); x.fillStyle = g; x.fillRect(0, 0, W, H);
        for (let i = 0; i < 12; i++) for (let j = 0; j < 3; j++) { x.fillStyle = (i + j) % 2 ? '#7a4a2a' : '#6a3a22'; x.fillRect(i * W / 12, H * .08 + j * H * .09, W / 12 - 2, H * .09 - 2); }
        x.fillStyle = '#c8a070'; x.fillRect(0, H * .34, W, H * .04);
        pans.forEach((p, i) => { const cx = PX[i], fl = Math.sin(t * 40 + i) * 2;
          // flammes et poêle
          if (p.st !== 'empty') for (let j = 0; j < 7; j++) { x.fillStyle = j % 2 ? '#ff8a2a' : '#3a8aff'; x.beginPath(); x.ellipse(cx + (j - 3) * PR * .25, PY + PR * 1.05 + fl, PR * .07, PR * .16, 0, 0, TAU); x.fill(); }
          x.fillStyle = '#555'; x.fillRect(cx + PR * .9, PY - PR * .08, PR * .7, PR * .16);
          x.fillStyle = '#1a1a1a'; x.beginPath(); x.ellipse(cx, PY, PR, PR * .78, 0, 0, TAU); x.fill(); x.fillStyle = '#2e2e2e'; x.beginPath(); x.ellipse(cx, PY, PR * .86, PR * .66, 0, 0, TAU); x.fill();
          // crêpe : la couleur passe du blanc au doré puis au noir
          if (p.st === 'cook' || p.st === 'burnt') { const c = p.st === 'burnt' ? 1.2 : p.c, col = c < .5 ? [250, 236, 180] : c < .78 ? [244, 190, 70] : c < 1 ? [200, 120, 40] : [60, 40, 30], sq = p.fx > 0 ? Math.abs(Math.cos(p.fx / .35 * Math.PI)) : 1;
            x.fillStyle = `rgb(${col})`; x.beginPath(); x.ellipse(cx, PY - (p.fx > 0 ? Math.sin(p.fx / .35 * Math.PI) * PR * .6 : 0), PR * .78, PR * .58 * sq, 0, 0, TAU); x.fill();
            if (p.side === 1 && p.st !== 'burnt') { [[-.3, -.1], [.1, -.2], [.25, .15], [-.1, .2]].forEach(([a, b], j) => { x.fillStyle = j % 2 ? '#e8706a' : '#7ac84a'; x.beginPath(); x.arc(cx + a * PR, PY + b * PR, PR * .07, 0, TAU); x.fill(); }); }
            if (p.st === 'burnt') txt(x, '🔥', cx, PY, PR * .5); }
          // cadran : zone verte, centre doré, aiguille
          if (p.st === 'cook') { const R2 = PR * 1.12, a0 = -Math.PI / 2;
            x.lineWidth = PR * .12; x.strokeStyle = '#ffffff22'; x.beginPath(); x.arc(cx, PY, R2, 0, TAU); x.stroke();
            x.strokeStyle = '#3ae86a'; x.beginPath(); x.arc(cx, PY, R2, a0 + ZONE[0] * TAU, a0 + ZONE[1] * TAU); x.stroke();
            x.strokeStyle = '#ffd84a'; x.beginPath(); x.arc(cx, PY, R2, a0 + GOLD[0] * TAU, a0 + GOLD[1] * TAU); x.stroke();
            x.strokeStyle = '#e84a4a'; x.beginPath(); x.arc(cx, PY, R2, a0 + ZONE[1] * TAU, a0 + TAU); x.stroke();
            const a = a0 + Math.min(1, p.c) * TAU; x.strokeStyle = '#fff'; x.lineWidth = 4; x.beginPath(); x.moveTo(cx + Math.cos(a) * R2 * .8, PY + Math.sin(a) * R2 * .8); x.lineTo(cx + Math.cos(a) * R2 * 1.18, PY + Math.sin(a) * R2 * 1.18); x.stroke();
            txt(x, p.side ? '2' : '1', cx, PY - PR * 1.38, PR * .25, '#fff'); }
          if (p.st === 'empty') txt(x, '👆', cx, PY, PR * .45);
          txt(x, String(i + 1), cx, H * .97, PR * .2, '#ddd', 'center', 700); });
        steam.forEach(s => { x.fillStyle = `rgba(255,255,255,${s.t * .3})`; x.beginPath(); x.arc(s.x, s.y, 6 + (1 - s.t) * 10, 0, TAU); x.fill(); });
        pops.forEach(p => txt(x, p.s, p.x, p.y, PR * .28, p.col));
        txt(x, `⏱ ${Math.max(0, Math.ceil(left))}`, W * .04, H * .17, H * .06, '#fff', 'left'); txt(x, `⭐ ${score}`, W * .96, H * .17, H * .06, '#ffd84a', 'right');
        tipBar(x, W, H, pans.some(p => p.st === 'cook') ? L('bxTip1') : L('bxTip0'));
        k.stat(`⏱ ${Math.max(0, Math.ceil(left))} s · ⭐ <b>${score}</b>`);
      });
    } });

  // ================= Découpe des légumes =================
  // Le légume avance sous le couteau. Des traits pointillés indiquent où couper : toucher quand un trait passe sous la lame.
  const VEG = [{ e: 'carotte', c: '#ff8a2a', c2: '#3ac85a', w: .55, h: .09, n: 4 }, { e: 'concombre', c: '#3a9a4a', c2: '#bfe8a0', w: .6, h: .11, n: 5 }, { e: 'poireau', c: '#eef8e0', c2: '#5ac85a', w: .7, h: .08, n: 5 },
    { e: 'aubergine', c: '#6a2a8a', c2: '#3a8a3a', w: .55, h: .13, n: 5 }, { e: 'banane', c: '#ffe04a', c2: '#8a6a2a', w: .55, h: .1, n: 6 }, { e: 'courgette', c: '#2a7a3a', c2: '#e8e070', w: .65, h: .11, n: 6 },
    { e: 'radis', c: '#f0f0f0', c2: '#5ac85a', w: .6, h: .12, n: 7 }, { e: 'baguette', c: '#d8a050', c2: '#c08040', w: .8, h: .1, n: 8 }];
  add({ id: 'catrau', grp: 'cook', best: 'high', c: ['#e8f8d8', '#3a9a4a'], name: T('Découpe des légumes', 'Chop chop', 'Thái rau củ'), sub: T('couper pile sur les traits', 'cut right on the lines', 'thái đúng vạch'),
    help: T('Huit légumes passent sous le couteau, de plus en plus vite. Des traits pointillés montrent où couper : touche l’écran (ou espace) quand un trait arrive sous la lame. Pile dessus : parfait (3 points) ; un peu à côté : bien (1 point). Couper dans le vide fait perdre un point.',
      'Eight vegetables slide under the knife, faster and faster. Dotted lines show where to cut: tap the screen (or space) when a line reaches the blade. Right on it: perfect (3 points); a little off: good (1 point). Cutting thin air costs a point.',
      'Tám loại rau củ lần lượt trượt dưới dao, ngày càng nhanh. Các vạch chấm cho biết chỗ cần thái: chạm màn hình (hoặc phím cách) khi vạch tới ngay lưỡi dao. Đúng vạch: chuẩn (3 điểm); lệch một chút: tốt (1 điểm). Thái vào chỗ trống bị trừ một điểm.'),
    icon: '<rect x="6" y="6" width="88" height="88" rx="14" fill="#f0d8a8"/><rect x="10" y="56" width="80" height="30" rx="6" fill="#c89a5a"/><rect x="14" y="58" width="54" height="16" rx="8" fill="#ff8a2a"/><path d="M68 66l14-6v12z" fill="#3ac85a"/><path d="M30 58v16M44 58v16" stroke="#fff" stroke-width="2" stroke-dasharray="3 3"/><path d="M52 10l10 0 0 44-10 0z" fill="#ddd"/><rect x="51" y="4" width="12" height="12" rx="3" fill="#3a2a2a"/>',
    init(k) {
      const { cv, x, W, H } = canvas(k, .62, 760), KX = W * .5, BY = H * .66;
      let vi = 0, v = null, score = 0, over = false, chop = 0, pops = [], pieces = [], t = 0, wait = .8;
      const spawn = () => { const d = VEG[vi], len = W * d.w, gap = len / (d.n + 1); v = { d, x: W + len * .1, len, cuts: Array.from({ length: d.n }, (_, i) => ({ at: gap * (i + 1) + (Math.random() - .5) * gap * .3, done: false })), sp: W * (.16 + vi * .03) }; };
      const cut = () => {
        if (over || k.busy()) return; chop = .15; beep(900, .03, 'square', .02);
        if (!v) return; let best = null, bd = 1e9;
        v.cuts.forEach(c => { if (c.done) return; const d = Math.abs(v.x + c.at - KX); if (d < bd) { bd = d; best = c; } });
        const tol = W * .012;
        if (best && bd < tol * 4.5) { best.done = true; const pts = bd < tol ? 3 : 1; score += pts; pops.push({ s: L(pts === 3 ? 'ctPerfect' : 'ctGood'), x: KX, y: BY - H * .2, t: .7, col: pts === 3 ? '#ffd84a' : '#fff' }); beep(pts === 3 ? 1100 : 800, .06, 'triangle', .04);
          for (let i = 0; i < 4; i++) pieces.push({ x: KX, y: BY, vx: (Math.random() - .5) * W * .2, vy: -H * (.2 + Math.random() * .3), t: .6, c: v.d.c }); }
        else { const onVeg = v.x < KX && v.x + v.len > KX; if (!onVeg) { score = Math.max(0, score - 1); pops.push({ s: L('ctFinger'), x: KX, y: BY - H * .2, t: .9, col: '#ff8a8a' }); } else pops.push({ s: L('ctMiss'), x: KX, y: BY - H * .2, t: .7, col: '#ff8a8a' }); }
      };
      cv.addEventListener('pointerdown', e => { e.preventDefault(); cut(); });
      k.key(e => { if (e.key === ' ' || e.key === 'ArrowDown' || e.key === 'Enter') { e.preventDefault(); if (!e.repeat) cut(); } });
      loop(k, dt => {
        if (!k.busy() && !over) { t += dt; chop = Math.max(0, chop - dt);
          if (!v) { wait -= dt; if (wait <= 0) spawn(); }
          else { v.x -= v.sp * dt; v.cuts.forEach(c => { if (!c.done && v.x + c.at < KX - W * .06 && !c.missed) { c.missed = true; pops.push({ s: L('ctMiss'), x: KX - W * .1, y: BY - H * .2, t: .6, col: '#ff8a8a' }); } });
            if (v.x + v.len < -W * .05) { v = null; vi++; wait = .7; if (vi >= VEG.length) { over = true; k.high(score); k.end(true, L('ctEnd', { n: VEG.length, s: score })); } } } }
        pieces.forEach(p => { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += H * 1.5 * dt; p.t -= dt; }); pieces = pieces.filter(p => p.t > 0);
        pops.forEach(p => { p.t -= dt; p.y -= H * .06 * dt; }); pops = pops.filter(p => p.t > 0);
        // plan de travail et planche
        x.fillStyle = '#e8e0d0'; x.fillRect(0, 0, W, H); for (let i = 0; i < 10; i++) { x.fillStyle = i % 2 ? '#d8d0c0' : '#e8e0d0'; x.fillRect(i * W / 10, 0, W / 10, H * .4); }
        x.fillStyle = '#a87a4a'; x.fillRect(0, H * .45, W, H * .55); x.fillStyle = '#c89a5a'; x.beginPath(); x.roundRect(W * .03, BY - H * .14, W * .94, H * .3, 14); x.fill();
        x.strokeStyle = '#b08048'; x.lineWidth = 1; for (let i = 0; i < 6; i++) { x.beginPath(); x.moveTo(W * .05, BY - H * .1 + i * H * .045); x.lineTo(W * .95, BY - H * .1 + i * H * .045); x.stroke(); }
        // légume avec tranches déjà coupées (petits espaces)
        if (v) { const d = v.d, hh = H * d.h * 1.6, y0 = BY - hh / 2; let px = v.x; const cutsSorted = v.cuts.filter(c => c.done).map(c => c.at).sort((a, b) => a - b), edges = [0, ...cutsSorted, v.len];
          for (let i = 0; i < edges.length - 1; i++) { const a = edges[i] + (i ? 2 : 0), b = edges[i + 1] - (i < edges.length - 2 ? 2 : 0); x.fillStyle = d.c; x.beginPath(); x.roundRect(px + a, y0, Math.max(2, b - a), hh, i === 0 || i === edges.length - 2 ? hh / 2.4 : 3); x.fill(); x.fillStyle = '#ffffff22'; x.fillRect(px + a, y0 + hh * .15, Math.max(2, b - a), hh * .15); }
          x.fillStyle = d.c2; x.beginPath(); x.moveTo(px + v.len, y0 + hh * .3); x.lineTo(px + v.len + W * .06, y0 - hh * .1); x.lineTo(px + v.len + W * .06, y0 + hh * 1.1); x.lineTo(px + v.len, y0 + hh * .7); x.fill();
          v.cuts.forEach(c => { if (c.done) return; const cx = px + c.at, near = Math.abs(cx - KX) < W * .012; x.strokeStyle = near ? '#3ae86a' : '#ffffff'; x.lineWidth = near ? 4 : 2.5; x.setLineDash([6, 5]); x.beginPath(); x.moveTo(cx, y0 - 8); x.lineTo(cx, y0 + hh + 8); x.stroke(); x.setLineDash([]); }); }
        pieces.forEach(p => { x.fillStyle = p.c; x.fillRect(p.x, p.y, 5, 5); });
        // couteau
        const ky = BY - H * .3 + (chop > 0 ? Math.sin(chop / .15 * Math.PI) * H * .18 : 0);
        x.fillStyle = '#dfe6ee'; x.beginPath(); x.moveTo(KX - W * .012, ky - H * .12); x.lineTo(KX + W * .05, ky - H * .12); x.lineTo(KX + W * .05, ky + H * .05); x.lineTo(KX, ky + H * .12); x.lineTo(KX - W * .012, ky + H * .12); x.fill();
        x.fillStyle = '#2a2a2a'; x.fillRect(KX - W * .02, ky - H * .26, W * .04, H * .14);
        x.strokeStyle = '#ffd84a66'; x.lineWidth = 2; x.setLineDash([3, 4]); x.beginPath(); x.moveTo(KX, ky + H * .12); x.lineTo(KX, H); x.stroke(); x.setLineDash([]);
        pops.forEach(p => txt(x, p.s, p.x, p.y, H * .06, p.col));
        txt(x, `⭐ ${score}`, W * .96, H * .16, H * .06, '#5a3a1a', 'right');
        tipBar(x, W, H, L('ctTip'));
        k.stat(`${L('ctVeg', { n: Math.min(8, vi + 1) })} · ⭐ <b>${score}</b>`);
      });
    } });

  // ================= Gâteau à étages =================
  // Un gâteau modèle s'affiche quelques secondes, puis disparaît. On le reconstruit de mémoire : étages de bas en haut, puis la décoration.
  const FL = ['#6a3a22', '#ff8aa8', '#fff0c8', '#8ac86a', '#6a6ae8', '#ffb83a'], TOPS = ['🍒', '🕯️', '🍓', '⭐'];
  add({ id: 'gateau', grp: 'cook', best: 'high', fmt: v => v + '/8', c: ['#ffe0f0', '#e84a8a'], name: T('Gâteau à étages', 'Layer cake', 'Bánh kem nhiều tầng'), sub: T('refaire le gâteau de mémoire', 'rebuild the cake from memory', 'nhớ và làm lại bánh'),
    help: T('Huit commandes de gâteaux, de plus en plus hauts. Le gâteau modèle s’affiche quelques secondes : retiens l’ordre des étages (couleur et parfum) et la décoration du dessus. Puis refais-le : touche les parfums de bas en haut, puis une décoration, et « Servir ». « Enlever » retire le dernier étage posé.',
      'Eight cake orders, taller and taller. The model cake shows for a few seconds: remember the order of the layers (colour and flavour) and the topping. Then rebuild it: tap the flavours from bottom to top, then a topping, then “Serve”. “Remove” takes off the last layer.',
      'Tám đơn đặt bánh, bánh ngày càng cao. Chiếc bánh mẫu hiện ra vài giây: hãy nhớ thứ tự các tầng (màu và vị) và đồ trang trí trên cùng. Rồi làm lại: chạm các vị từ dưới lên, rồi chọn đồ trang trí, rồi « Mang bánh ra ». « Bỏ bớt » để gỡ tầng vừa đặt.'),
    icon: '<rect x="6" y="6" width="88" height="88" rx="14" fill="#ffe8f0"/><rect x="18" y="66" width="64" height="16" rx="4" fill="#6a3a22"/><rect x="24" y="50" width="52" height="16" rx="4" fill="#ff8aa8"/><rect x="30" y="34" width="40" height="16" rx="4" fill="#fff0c8"/><path d="M50 14v18" stroke="#6a6ae8" stroke-width="4"/><path d="M50 6q5 6 0 9q-5-3 0-9z" fill="#ffb83a"/><rect x="12" y="82" width="76" height="4" rx="2" fill="#ccc"/>',
    init(k) {
      let n = 0, ok = 0, phase = 'look', model = null, mine = [], top = -1, over = false, msg = null;
      const tipE = tip(k, ''), stage = k.add('div', 'gtstage'), ctl = k.add('div', 'gtctl');
      const cake = (layers, tp, cls) => { const wd = i => 92 - i * (60 / Math.max(5, layers.length)); return `<div class="gtcake ${cls || ''}">${tp >= 0 ? `<span class="gttop">${TOPS[tp]}</span>` : ''}${layers.map((f, i) => `<i style="background:${FL[f]};width:${wd(i)}%"></i>`).reverse().join('')}<b class="gtplate"></b></div>`; };
      const newModel = () => { const len = Math.min(6, 2 + Math.floor(n / 2) + (n > 5 ? 1 : 0)); return { l: Array.from({ length: len }, () => Math.floor(Math.random() * FL.length)), t: Math.floor(Math.random() * TOPS.length) }; };
      const paint = () => {
        tipE.textContent = phase === 'look' ? L('gtLook') : phase === 'build' ? L('gtBuild') : '';
        if (phase === 'look') stage.innerHTML = `<div class="gtcol"><small>${esc(L('gtModel'))}</small>${cake(model.l, model.t, 'model')}<div class="gtbar"><i></i></div></div>`;
        else if (phase === 'build') stage.innerHTML = `<div class="gtcol">${cake(mine, top)}</div>`;
        else stage.innerHTML = `<div class="gtcol"><small>${esc(L('gtModel'))}</small>${cake(model.l, model.t, 'model')}</div><div class="gtcol"><small>${msg.ok ? '✅' : '❌'}</small>${cake(mine, top)}</div><p class="gtmsg${msg.ok ? '' : ' bad'}">${esc(msg.s)}</p>`;
        ctl.innerHTML = phase === 'build' ? `<div class="gtrow">${FL.map((c, i) => `<button class="gtfl" data-f="${i}"${mine.length >= 8 ? ' disabled' : ''}><i style="background:${c}"></i>${esc(L('f' + i))}</button>`).join('')}</div>
          <div class="gtrow">${TOPS.map((e, i) => `<button class="gttp${i === top ? ' on' : ''}" data-t="${i}">${e}<small>${esc(L('t' + i))}</small></button>`).join('')}</div>
          <div class="gtrow"><button class="abtn" data-u="1"${mine.length ? '' : ' disabled'}>${esc(L('gtUndo'))}</button><button class="abtn gold" data-c="1"${mine.length && top >= 0 ? '' : ' disabled'}>${esc(L('gtCheck'))}</button></div>` : '';
        k.stat(`${L('gtCake', { n: Math.min(8, n + 1) })} · ✅ <b>${ok}</b>`);
      };
      const round = () => { model = newModel(); mine = []; top = -1; phase = 'look'; paint(); const ms = 2200 + model.l.length * 550, bar = stage.querySelector('.gtbar i'); if (bar) { bar.style.transitionDuration = ms + 'ms'; requestAnimationFrame(() => requestAnimationFrame(() => { bar.style.width = '0%'; })); } k.later(() => { if (over) return; phase = 'build'; paint(); }, ms); };
      ctl.onclick = e => { if (over || k.busy() || phase !== 'build') return; const b = e.target.closest('button'); if (!b || b.disabled) return;
        if (b.dataset.f != null) { mine.push(+b.dataset.f); beep(400 + mine.length * 60, .05, 'triangle', .04); }
        else if (b.dataset.t != null) { top = +b.dataset.t; beep(900, .05, 'triangle', .04); }
        else if (b.dataset.u) { mine.pop(); beep(250, .05, 'square', .03); }
        else if (b.dataset.c) { const good = mine.length === model.l.length && mine.every((f, i) => f === model.l[i]) && top === model.t; if (good) ok++; msg = { ok: good, s: L(good ? 'gtOk' : 'gtNo') }; phase = 'res'; n++;
          beep(good ? 880 : 180, .25, good ? 'triangle' : 'sawtooth', .05); if (good) k.later(() => beep(1180, .2, 'triangle', .04), 120);
          k.later(() => { if (n >= 8) { over = true; k.high(ok); k.end(ok >= 4, L('gtEnd', { n: ok })); } else round(); }, 2200); }
        paint(); };
      round();
    } });
})();
