// Jeux hors ligne, dixième série : la cuisine. Quatre petits restaurants qui partagent le même moteur « à stations » :
// comptoir (prise de commande et ticket), cuisson en parallèle avec jauge et cible, dosage (verser jusqu'au trait),
// montage (lâcher les ingrédients au centre, dans l'ordre du ticket), puis le client note chaque étape et laisse un pourboire.
// Journées successives, rangs qui débloquent de nouveaux ingrédients, boutique d'améliorations, fêtes et critique gastronomique.
// Dessins, personnages, noms et code écrits de zéro.
(() => {
  'use strict';
  const A = window.Arcade; if (!A || !A.kit) return;
  const { add, T, X, esc, beep, store } = A.kit;
  // Les anciens records (autre barème) sont effacés une fois
  try { if (!localStorage.getItem('mt-cook-v2')) { const r = JSON.parse(localStorage.getItem('mt-arc') || '{}'); ['quanpho', 'banhxeo', 'catrau', 'gateau'].forEach(id => delete r[id]); localStorage.setItem('mt-arc', JSON.stringify(r)); localStorage.setItem('mt-cook-v2', '1'); } } catch (e) { /* stockage indisponible */ }

  const S = {
    take: T('📝 Prendre la commande', '📝 Take the order', '📝 Nhận gọi món'), serve: T('🛎️ Servir', '🛎️ Serve', '🛎️ Mang ra'),
    trash: T('🗑️ Recommencer', '🗑️ Start over', '🗑️ Làm lại'), toss: T('🗑️ Jeter et refaire', '🗑️ Throw away and redo', '🗑️ Bỏ đi, làm lại'),
    pourBtn: T('Maintenir pour verser', 'Hold to pour', 'Giữ để rót'), empty: T('↺ Vider', '↺ Empty', '↺ Đổ bỏ'),
    tOrder: T('Touche « Prendre la commande » : le client dicte son ticket', 'Tap “Take the order”: the customer reads out their ticket', 'Chạm « Nhận gọi món »: khách đọc món cho bạn'),
    tTaking: T('Le client commande… le ticket s’écrit', 'The customer is ordering… the ticket is being written', 'Khách đang gọi món… phiếu đang được ghi'),
    tNoCust: T('Personne au comptoir : occupe-toi des tickets en cours (en haut)', 'Nobody at the counter: work on the open tickets (top)', 'Quầy trống: làm tiếp các phiếu đang chờ (ở trên)'),
    tNoTicket: T('Aucun ticket : prends d’abord une commande au comptoir', 'No ticket: take an order at the counter first', 'Chưa có phiếu: hãy nhận gọi món ở quầy trước'),
    tNeed: T('Le ticket #{n} doit d’abord passer par : {s}', 'Ticket #{n} must first go through: {s}', 'Phiếu #{n} phải qua bước: {s}'),
    tCook0: T('Touche un feu libre pour lancer la cuisson du ticket #{n}', 'Tap a free burner to start cooking ticket #{n}', 'Chạm bếp trống để nấu cho phiếu #{n}'),
    tCookF: T('Touche l’aliment quand l’aiguille est sur ⭐ : retourner, puis retirer', 'Tap the food when the needle is on ⭐: flip, then take it off', 'Chạm vào món khi kim chỉ ⭐: lật mặt, rồi lấy ra'),
    tCookS: T('Touche l’aliment quand l’aiguille est sur ⭐ pour le retirer', 'Tap the food when the needle is on ⭐ to take it off', 'Chạm vào món khi kim chỉ ⭐ để lấy ra'),
    tCooking: T('Ça cuit ! Pendant ce temps, prends d’autres commandes ou avance un autre ticket', 'It’s cooking! Meanwhile take other orders or work on another ticket', 'Đang nấu! Trong lúc chờ, hãy nhận khách khác hoặc làm phiếu khác'),
    tDone: T('Étape faite pour le ticket #{n} : passe à l’onglet suivant', 'Step done for ticket #{n}: go to the next tab', 'Phiếu #{n} xong bước này: sang thẻ tiếp theo'),
    tPour: T('Maintiens le bouton et relâche quand le niveau touche la ligne ⭐', 'Hold the button and let go when the level reaches the ⭐ line', 'Giữ nút và thả ra khi mực chạm vạch ⭐'),
    tBuild: T('Choisis en bas l’ingrédient suivant du ticket', 'Pick the next ingredient on the ticket below', 'Chọn nguyên liệu tiếp theo của phiếu ở bên dưới'),
    tDrop: T('Touche l’écran (ou espace) quand il est au-dessus du trait du centre', 'Tap the screen (or space) when it is over the centre line', 'Chạm màn hình (hoặc phím cách) khi nó ở ngay vạch giữa'),
    tReady: T('Le ticket #{n} est prêt : touche 🛎️ Servir', 'Ticket #{n} is ready: tap 🛎️ Serve', 'Phiếu #{n} đã xong: chạm 🛎️ Mang ra'),
    wait: T('Attente', 'Waiting', 'Thời gian chờ'), total: T('Note', 'Score', 'Điểm'),
    day: T('Jour {n}', 'Day {n}', 'Ngày {n}'), rank: T('Rang {n}', 'Rank {n}', 'Hạng {n}'), coins: T('pièces', 'coins', 'xu'),
    open: T('▶ Ouvrir le restaurant', '▶ Open the restaurant', '▶ Mở cửa hàng'), shop: T('Boutique : dépense tes pourboires', 'Shop: spend your tips', 'Cửa hàng: tiêu tiền boa'),
    bought: T('✓ Acheté', '✓ Bought', '✓ Đã mua'), today: T('Aujourd’hui : {n} clients', 'Today: {n} customers', 'Hôm nay: {n} khách'),
    fest: T('Fête : {f} ! Ingrédient spécial {i} et pourboires +50 %', 'Festival: {f}! Special ingredient {i} and tips +50%', 'Lễ {f}! Có món đặc biệt {i} và tiền boa +50%'),
    critic: T('🕵️ Un critique gastronomique viendra aujourd’hui : soigne chaque étape !', '🕵️ A food critic is coming today: take care with every step!', '🕵️ Hôm nay có nhà phê bình ẩm thực: làm thật chuẩn từng bước!'),
    critOk: T('🕵️ Le critique est conquis ! Pourboire triple 🏅', '🕵️ The critic loved it! Triple tip 🏅', '🕵️ Nhà phê bình rất hài lòng! Tiền boa gấp ba 🏅'),
    critNo: T('🕵️ Le critique n’est pas convaincu…', '🕵️ The critic is not convinced…', '🕵️ Nhà phê bình chưa hài lòng…'),
    tet: T('Tết', 'Lunar New Year', 'Tết'), moon: T('Mi-automne', 'Mid-Autumn', 'Trung thu'),
    end: T('{n} clients servis · note moyenne {p} % · +{c} pièces', '{n} customers served · average {p}% · +{c} coins', 'Phục vụ {n} khách · điểm trung bình {p}% · +{c} xu'),
    rankUp: T('Rang {r} atteint !', 'Rank {r} reached!', 'Lên hạng {r}!'), newIng: T('Nouveau : {i}', 'New: {i}', 'Món mới: {i}'),
    tip: T('Pourboire', 'Tip', 'Tiền boa'), left: T('reste {n}', '{n} left', 'còn {n}'),
    u0: T('Feu en plus', 'Extra burner', 'Thêm bếp'), u0d: T('cuire plus de tickets à la fois', 'cook more tickets at once', 'nấu nhiều phiếu cùng lúc'),
    u1: T('Minuteur', 'Timer', 'Đồng hồ hẹn giờ'), u1d: T('sonne quand un aliment arrive sur ⭐', 'rings when food reaches ⭐', 'kêu khi món tới ⭐'),
    u2: T('Chaises confortables', 'Comfy chairs', 'Ghế êm'), u2d: T('les clients patientent plus longtemps', 'customers wait longer', 'khách chờ lâu hơn'),
    u3: T('Musique', 'Music', 'Âm nhạc'), u3d: T('pourboires +15 %', 'tips +15%', 'tiền boa +15%')
  };
  const L = (key, p) => { let s = X(S[key]); if (p) for (const n in p) s = s.split('{' + n + '}').join(p[n]); return s; };
  const TAU = Math.PI * 2, LV = [.35, .6, .85], PL = [.4, .62, .84], RANKS = [0, 250, 700, 1400, 2400, 3800];
  const rankOf = xp => { let r = 0; RANKS.forEach((v, i) => { if (xp >= v) r = i; }); return r; };
  const NAMES = ['Lan', 'Minh', 'Hoa', 'Tuấn', 'Mai', 'Khoa', 'Linh', 'Bảo', 'Chloé', 'Hugo', 'Léa', 'Sam', 'Nina', 'Tom', 'Vy', 'Phúc', 'Yên', 'Jade', 'Quân', 'Thảo'];
  const FACES = ['👩', '👨', '👵', '👴', '👧', '🧑', '👱‍♀️', '👦', '🧕', '👨‍🦳', '👩‍🦱', '🧔'], SHIRTS = ['#e8604a', '#4a8ae8', '#3ab87a', '#e8b83a', '#a05ae8', '#e85a9a', '#5ac8d8', '#8a6a4a'];
  const mix = (a, b, f) => a.map((v, i) => Math.round(v + (b[i] - v) * Math.max(0, Math.min(1, f))));
  const doneCol = (it, p) => `rgb(${p < LV[2] ? mix(it.raw, it.mid, p / LV[2]) : mix(it.mid, it.burnt, (p - LV[2]) / .35)})`;
  const txt = (x, s, px, py, size, col = '#fff', align = 'center', weight = 800, stroke = true) => { x.font = `${weight} ${Math.round(size)}px sans-serif`; x.textAlign = align; x.textBaseline = 'middle'; if (stroke) { x.lineWidth = Math.max(3, size / 6); x.strokeStyle = '#000a'; x.strokeText(s, px, py); } x.fillStyle = col; x.fillText(s, px, py); };
  const emo = (x, e, px, py, size) => { x.font = `${Math.round(size)}px sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(e, px, py); };
  const fit = (x, s, px, py, size, maxW, col, align = 'left', weight = 700) => { x.font = `${weight} ${Math.round(size)}px sans-serif`; const w = x.measureText(s).width; txt(x, s, px, py, w > maxW ? size * maxW / w : size, col, align, weight, false); };
  const rr = (x, a, b, w, h, r) => { x.beginPath(); x.roundRect(a, b, w, h, r); };

  // ================= Recettes des quatre restaurants =================
  const ing = (id, e, n, r, c, band) => ({ id, e, n, r: r || 0, c, band: !!band });
  const cookIt = (id, e, n, r, raw, mid, burnt) => ({ id, e, n, r, raw, mid, burnt });
  const pick = (a, n) => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b.slice(0, n); };
  const R = {
    quanpho: { emoji: '🍜', wall: ['#8a2a1a', '#c8502a'], sign: 'QUÁN PHỞ',
      seq: ['order', 'cook', 'build', 'pour'],
      st: { order: ['🧾', T('Comptoir', 'Counter', 'Quầy')], cook: ['🍲', T('Marmite', 'Pot', 'Nồi trụng')], build: ['🌿', T('Garniture', 'Toppings', 'Bày tô')], pour: ['🥣', T('Bouillon', 'Broth', 'Chan nước')] },
      cook: { kind: 'pot', flip: false, time: 15, levels: [T('Saignant', 'Rare', 'Tái'), T('À point', 'Medium', 'Tái chín'), T('Bien cuit', 'Well done', 'Chín')],
        items: [cookIt('bo', '🥩', T('Bœuf', 'Beef', 'Bò'), 0, [220, 80, 90], [170, 110, 90], [70, 50, 40]), cookIt('ga', '🍗', T('Poulet', 'Chicken', 'Gà'), 1, [250, 215, 200], [235, 190, 130], [90, 60, 40])] },
      pour: { kind: 'bowl', col: '#d8923a', tool: '🥄', levels: [T('Peu de bouillon', 'A little broth', 'Ít nước'), T('Bouillon normal', 'Normal broth', 'Nước vừa'), T('Beaucoup de bouillon', 'Lots of broth', 'Nhiều nước')] },
      build: { kind: 'bowl', ordered: false, cookAs: 'item',
        ing: [ing('rau', '🌿', T('Herbes', 'Herbs', 'Rau thơm')), ing('gia', '🌱', T('Soja', 'Bean sprouts', 'Giá')), ing('chanh', '🍋', T('Citron vert', 'Lime', 'Chanh')), ing('hanh', '🧅', T('Oignon', 'Onion', 'Hành tây')),
          ing('ot', '🌶️', T('Piment', 'Chilli', 'Ớt'), 1), ing('vien', '🧆', T('Boulettes', 'Meatballs', 'Bò viên'), 2), ing('quay', '🥖', T('Beignet', 'Fried dough', 'Quẩy'), 3)],
        fest: [ing('carot', '🥕', T('Fleur de carotte', 'Carrot flower', 'Cà rốt tỉa hoa')), ing('trung', '🥚', T('Œuf', 'Egg', 'Trứng'))],
        gen(n, pool, fest) { const a = pick(pool, Math.min(pool.length, n - 1)).map(i => i.id); if (fest && Math.random() < .6) a[0] = fest.id; a.push('CK'); return pick(a, a.length); } } },
    banhxeo: { emoji: '🥞', wall: ['#7a4a1a', '#d8902a'], sign: 'BÁNH XÈO',
      seq: ['order', 'cook', 'build', 'pour'],
      st: { order: ['🧾', T('Comptoir', 'Counter', 'Quầy')], cook: ['🍳', T('Poêles', 'Pans', 'Chảo')], build: ['🦐', T('Garniture', 'Filling', 'Nhân bánh')], pour: ['🥣', T('Sauce', 'Dip', 'Nước chấm')] },
      cook: { kind: 'pan', flip: true, time: 14, levels: [T('Moelleux', 'Soft', 'Mềm'), T('Croustillant', 'Crispy', 'Giòn'), T('Très croustillant', 'Extra crispy', 'Thật giòn')],
        items: [cookIt('vang', '🟡', T('Pâte au curcuma', 'Turmeric batter', 'Bột nghệ'), 0, [252, 240, 190], [240, 180, 50], [70, 45, 25]), cookIt('dua', '🥥', T('Pâte au coco', 'Coconut batter', 'Bột nước cốt dừa'), 2, [255, 250, 235], [235, 200, 120], [80, 60, 40])] },
      pour: { kind: 'cup', col: '#f0a860', tool: '🫖', levels: [T('Un fond', 'A little', 'Một chút'), T('Normal', 'Normal', 'Vừa'), T('Plein', 'Full', 'Đầy chén')] },
      build: { kind: 'plate', ordered: false, cookAs: 'base',
        ing: [ing('tom', '🦐', T('Crevettes', 'Shrimp', 'Tôm')), ing('thit', '🥓', T('Porc', 'Pork belly', 'Thịt ba chỉ')), ing('gia', '🌱', T('Soja', 'Bean sprouts', 'Giá')), ing('hanh', '🧅', T('Oignon', 'Onion', 'Hành'), 1),
          ing('nam', '🍄', T('Champignons', 'Mushrooms', 'Nấm'), 2), ing('muc', '🦑', T('Calamar', 'Squid', 'Mực'), 3), ing('rau', '🌿', T('Herbes', 'Herbs', 'Rau sống'), 4)],
        fest: [ing('dau', '🥜', T('Cacahuètes', 'Peanuts', 'Đậu phộng')), ing('bap', '🌽', T('Maïs', 'Corn', 'Bắp'))],
        gen(n, pool, fest) { const a = pick(pool, Math.min(pool.length, n)).map(i => i.id); if (fest && Math.random() < .6) a[0] = fest.id; return pick(a, a.length); } } },
    banhmi: { emoji: '🥖', wall: ['#1a4a6a', '#2a8ab8'], sign: 'BÁNH MÌ',
      seq: ['order', 'cook', 'build', 'pour'],
      st: { order: ['🧾', T('Comptoir', 'Counter', 'Quầy')], cook: ['🔥', T('Grill', 'Grill', 'Bếp nướng')], build: ['🥖', T('Montage', 'Assembly', 'Kẹp bánh')], pour: ['🧴', T('Sauce', 'Sauce', 'Nước sốt')] },
      cook: { kind: 'grill', flip: true, time: 16, levels: [T('Juste saisi', 'Lightly grilled', 'Vừa tới'), T('Grillé', 'Grilled', 'Nướng vàng'), T('Bien grillé', 'Well grilled', 'Nướng kỹ')],
        items: [cookIt('thit', '🥩', T('Porc grillé', 'Grilled pork', 'Thịt nướng'), 0, [230, 120, 120], [190, 110, 60], [60, 40, 30]), cookIt('ga', '🍗', T('Poulet grillé', 'Grilled chicken', 'Gà nướng'), 1, [250, 220, 200], [220, 160, 80], [70, 50, 30]), cookIt('trung', '🍳', T('Œuf au plat', 'Fried egg', 'Trứng ốp la'), 2, [250, 250, 240], [250, 220, 140], [110, 80, 40])] },
      pour: { kind: 'cup', col: '#6a2a12', tool: '🧴', levels: [T('Un peu', 'A little', 'Một chút'), T('Normal', 'Normal', 'Vừa'), T('Beaucoup', 'Lots', 'Nhiều')] },
      build: { kind: 'bread', ordered: true, cookAs: 'item',
        ing: [ing('bo', '🧈', T('Beurre', 'Butter', 'Bơ'), 0, '#fff0a0', true), ing('pate', '🥫', T('Pâté', 'Pâté', 'Pa-tê'), 0, '#a8683a', true), ing('dua', '🥒', T('Concombre', 'Cucumber', 'Dưa leo'), 0, '#6ac86a', true),
          ing('chua', '🥕', T('Pickles', 'Pickles', 'Đồ chua'), 0, '#ff9a3a', true), ing('ngo', '🌿', T('Coriandre', 'Coriander', 'Ngò'), 0, '#3a9a3a', true), ing('ot', '🌶️', T('Piment', 'Chilli', 'Ớt'), 1, '#e83a2a', true),
          ing('cha', '🍖', T('Jambon vietnamien', 'Pork roll', 'Chả lụa'), 1, '#f0d4c4', true), ing('pho', '🧀', T('Fromage', 'Cheese', 'Phô mai'), 3, '#ffd84a', true)],
        fest: [ing('lap', '🥓', T('Saucisse chinoise', 'Chinese sausage', 'Lạp xưởng'), 0, '#c8303a', true), ing('nam', '🍄', T('Champignons', 'Mushrooms', 'Nấm'), 0, '#c8a88a', true)],
        gen(n, pool, fest) { const a = pick(pool, Math.min(pool.length, n - 1)).map(i => i.id); if (fest && Math.random() < .6) a[a.length - 1] = fest.id; a.splice(1 + Math.floor(Math.random() * a.length), 0, 'CK'); return a; } } },
    gateau: { emoji: '🎂', wall: ['#8a2a5a', '#e86aa8'], sign: 'TIỆM BÁNH KEM',
      seq: ['order', 'pour', 'cook', 'build'],
      st: { order: ['🧾', T('Comptoir', 'Counter', 'Quầy')], pour: ['🥣', T('Moule', 'Tin', 'Khuôn bánh')], cook: ['♨️', T('Four', 'Oven', 'Lò nướng')], build: ['🎂', T('Décoration', 'Decorating', 'Trang trí')] },
      cook: { kind: 'oven', flip: false, time: 20, levels: [T('Moelleux', 'Soft', 'Mềm'), T('Doré', 'Golden', 'Vàng'), T('Bien doré', 'Deep golden', 'Vàng đậm')],
        items: [cookIt('vani', '🍰', T('Génoise vanille', 'Vanilla sponge', 'Bông lan vani'), 0, [252, 242, 200], [235, 175, 80], [70, 45, 25]), cookIt('choco', '🍫', T('Génoise chocolat', 'Chocolate sponge', 'Bông lan sô-cô-la'), 1, [170, 120, 90], [110, 65, 40], [35, 20, 15]), cookIt('tra', '🍵', T('Génoise thé vert', 'Matcha sponge', 'Bông lan trà xanh'), 2, [200, 225, 160], [150, 175, 80], [60, 60, 30])] },
      pour: { kind: 'mold', col: '#f8e0a0', tool: '🥣', levels: [T('Petit gâteau', 'Small cake', 'Bánh nhỏ'), T('Gâteau moyen', 'Medium cake', 'Bánh vừa'), T('Grand gâteau', 'Tall cake', 'Bánh cao')] },
      build: { kind: 'cake', ordered: true, cookAs: 'base',
        ing: [ing('kvani', '', T('Crème vanille', 'Vanilla cream', 'Kem vani'), 0, '#fff8e4', true), ing('kdau', '', T('Crème fraise', 'Strawberry cream', 'Kem dâu'), 0, '#ffb0c8', true), ing('kcho', '', T('Ganache', 'Ganache', 'Kem sô-cô-la'), 1, '#6a3a22', true), ing('kxoai', '', T('Crème mangue', 'Mango cream', 'Kem xoài'), 2, '#ffc84a', true),
          ing('dau', '🍓', T('Fraise', 'Strawberry', 'Dâu tây')), ing('cherry', '🍒', T('Cerises', 'Cherries', 'Anh đào')), ing('kiwi', '🥝', T('Kiwi', 'Kiwi', 'Kiwi'), 1), ing('sao', '⭐', T('Étoile en sucre', 'Sugar star', 'Sao đường'), 2), ing('nen', '🕯️', T('Bougie', 'Candle', 'Nến'), 3)],
        fest: [ing('quyt', '🍊', T('Mandarine', 'Mandarin', 'Quýt')), ing('banhnuong', '🥮', T('Gâteau de lune', 'Mooncake', 'Bánh nướng'))],
        gen(n, pool, fest) { const bands = pool.filter(i => i.band), tops = pool.filter(i => !i.band), nb = Math.max(1, Math.min(3, Math.round(n / 2))), a = [];
          for (let i = 0; i < nb; i++) a.push(bands[Math.floor(Math.random() * bands.length)].id);
          const t = pick(tops, Math.max(1, n - nb)).map(i => i.id); if (fest && Math.random() < .6) t[0] = fest.id; return a.concat(t); } } }
  };

  // ================= Moteur commun =================
  function shopGame(k, id) {
    const C = R[id], vs = k.vs ? k.vs() : false, KEY = 'mt-cook-' + id;
    const car = vs ? { day: 3, xp: RANKS[2], coins: 0, up: [0, 0, 0, 0] } : Object.assign({ day: 1, xp: 0, coins: 0, up: [0, 0, 0, 0] }, store.get(KEY, {}));
    const rank = rankOf(car.xp), day = car.day;
    const festI = day % 5 === 0 ? (day % 10 === 0 ? 0 : 1) : -1, fest = festI >= 0 ? C.build.fest[festI] : null;
    const pool = C.build.ing.filter(i => i.r <= rank), cookPool = C.cook.items.filter(i => i.r <= rank);
    const allIng = C.build.ing.concat(C.build.fest), ingOf = id2 => allIng.find(i => i.id === id2);
    const nCust = vs ? 5 : Math.min(9, 3 + Math.floor((day + 1) / 2)), critIdx = !vs && day >= 3 && day % 4 === 3 ? 1 + Math.floor(Math.random() * (nCust - 1)) : -1;
    const slotsN = 2 + car.up[0], STN = C.seq.filter(s => s !== 'order');
    // --- éléments de la page
    const tipE = k.add('div', 'cktip'), railE = k.add('div', 'qrail'), wrap = k.add('div', 'qwrap'), ctlE = k.add('div', 'qctl'), tabsE = k.add('div', 'qtabs');
    const cv = document.createElement('canvas'); cv.className = 'xcv qcv'; wrap.appendChild(cv);
    const kw = k.width(); let W = Math.max(280, Math.min(860, kw - 16)); const ratio = W < 560 ? .92 : .58, room = Math.max(280, (window.innerHeight || 800) - 400);
    if (W * ratio > room) W = Math.max(280, Math.round(room / ratio)); const H = Math.round(W * ratio), dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + 'px'; cv.style.height = H + 'px'; const x = cv.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0);
    const pt = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; };
    const TW = Math.max(112, Math.min(200, W * .27)), SW = W - TW; // colonne du ticket à droite
    // --- état de la journée
    let phase = vs ? 'play' : 'intro', t = 0, spawned = 0, nextIn = 1.5, queue = [], taking = null, tickets = [], sel = null, cur = 'order', num = 0;
    let slots = Array(slotsN).fill(null), hold = false, hov = null, falls = [], pops = [], rating = null, served = 0, sumPct = 0, coinsDay = 0, crit = null, steam = [];
    const gap = Math.max(13, 30 - day * 1.6);
    // --- règles
    const done = (tk, s) => s === 'cook' ? !!tk.ck : s === 'pour' ? tk.pl > .06 : s === 'build' ? tk.placed.length >= tk.build.length : true;
    const before = s => STN.slice(0, STN.indexOf(s));
    const missing = (tk, s) => before(s).filter(z => !done(tk, z));
    const cooking = tk => slots.some(z => z && z.tk === tk);
    const started = (tk, s) => { const i = STN.indexOf(s); return STN.slice(i + 1).some(z => z === 'cook' ? (tk.ck || cooking(tk)) : z === 'pour' ? tk.pl > 0 : z === 'build' ? tk.placed.length > 0 : false); };
    const ready = tk => STN.every(s => done(tk, s));
    const stName = s => X(C.st[s][1]);
    const grace = c => (c.crit ? 30 : 42) + car.up[2] * 15;
    const waitPct = c => Math.max(0, Math.min(100, 100 - Math.max(0, t - c.arrive - grace(c)) * (c.crit ? 1.6 : 1)));
    const mood = c => { const p = waitPct(c); return p > 75 ? '😊' : p > 45 ? '😐' : '😠'; };
    const newCust = i => ({ f: FACES[Math.floor(Math.random() * FACES.length)], nm: NAMES[Math.floor(Math.random() * NAMES.length)], sh: SHIRTS[Math.floor(Math.random() * SHIRTS.length)], arrive: 0, crit: i === critIdx });
    const newTicket = c => { const n = Math.min(7, 3 + Math.floor(day / 3) + (Math.random() < .4 ? 1 : 0) + (c.crit ? 1 : 0));
      const ci = cookPool[Math.floor(Math.random() * cookPool.length)];
      return { n: 0, c, cook: { it: ci, lvl: Math.floor(Math.random() * 3) }, pour: Math.floor(Math.random() * 3), build: C.build.gen(n, pool, fest), ck: null, pl: 0, placed: [] }; };
    const plan = Array.from({ length: nCust }, (_, i) => { const c = newCust(i); return { c, tk: newTicket(c), gap: gap * (.75 + Math.random() * .5) }; });
    // --- notes
    const cookPct = tk => tk.ck ? Math.round(tk.ck.reduce((s, p) => s + Math.max(0, 100 - Math.abs(p - LV[tk.cook.lvl]) * 350), 0) / tk.ck.length) : 0;
    const pourPct = tk => Math.round(Math.max(0, 100 - Math.abs(tk.pl - PL[tk.pour]) * 400));
    const acc = off => Math.max(35, 100 - Math.abs(off) * 130);
    const buildPct = tk => { const exp = tk.build, pl = tk.placed, n = Math.max(exp.length, pl.length); if (!n) return 0; let s = 0;
      if (C.build.ordered) pl.forEach((p, i) => { if (exp[i] === p.id) s += acc(p.off); });
      else { const left = exp.slice(); pl.forEach(p => { const j = left.indexOf(p.id); if (j >= 0) { left.splice(j, 1); s += acc(p.off); } }); }
      return Math.round(s / n); };
    const scoreOf = tk => { const parts = [['⏱️', X(S.wait), Math.round(waitPct(tk.c))]]; STN.forEach(s => parts.push([C.st[s][0], stName(s), s === 'cook' ? cookPct(tk) : s === 'pour' ? pourPct(tk) : buildPct(tk)])); return parts; };
    const say = (s, col = '#fff') => pops.push({ s, x: SW / 2, y: H * .3, t: 1.4, col });
    const bad = s => { say(s, '#ffb0a0'); beep(200, .08, 'square', .03); };
    // --- actions
    const takeOrder = () => { if (phase !== 'play' || rating || taking || !queue.length) return; const c = queue.shift(); taking = { c, tk: c.tk, p: 0 }; c.tk.n = ++num; beep(660, .06, 'triangle', .04); paint(); };
    const serve = () => { const tk = sel && ready(sel) ? sel : cur === 'order' ? tickets.find(ready) : null; if (!tk || !ready(tk) || rating) return;
      const parts = scoreOf(tk), pct = Math.round(parts.reduce((s, p) => s + p[2], 0) / parts.length);
      let mult = (1 + .15 * car.up[3]) * (fest ? 1.5 : 1); if (tk.c.crit) { crit = pct >= 85; if (crit) mult *= 3; }
      const coins = Math.round(Math.pow(pct / 100, 1.5) * (5 + tk.build.length) * mult);
      served++; sumPct += pct; coinsDay += coins; tickets = tickets.filter(z => z !== tk); sel = tickets[0] || null;
      rating = { tk, parts, pct, coins, t: 0, crit: tk.c.crit ? crit : null }; hov = null; cur = 'order';
      beep(pct >= 70 ? 880 : 400, .15, 'triangle', .05); if (pct >= 70) k.later(() => beep(1180, .2, 'triangle', .05), 140); paint(); };
    const tapSlot = i => { const s = slots[i];
      if (!s) { const tk = sel; if (!tk) return bad(L('tNoTicket')); const m = missing(tk, 'cook'); if (m.length) return bad(L('tNeed', { n: tk.n, s: m.map(stName).join(', ') }));
        if (tk.ck || cooking(tk)) return bad(L('tDone', { n: tk.n })); slots[i] = { tk, p: 0, side: 0, fx: 0, ps: [], rang: false }; beep(240, .15, 'sawtooth', .02); paint(); return; }
      if (C.cook.flip && s.side === 0) { s.ps.push(s.p); s.side = 1; s.p = 0; s.fx = .4; s.rang = false; beep(620, .08, 'triangle', .04); return; }
      s.ps.push(s.p); s.tk.ck = s.ps; slots[i] = null; const pc = cookPct(s.tk); say(`#${s.tk.n} ${pc}%`, pc >= 80 ? '#9fffb0' : pc >= 50 ? '#ffe08a' : '#ffb0a0'); beep(760, .1, 'triangle', .05); paint(); };
    const pickIng = id2 => { const tk = sel; if (!tk || cur !== 'build') return; const m = missing(tk, 'build'); if (m.length) return bad(L('tNeed', { n: tk.n, s: m.map(stName).join(', ') }));
      if (tk.placed.length >= tk.build.length || started(tk, 'build')) return; hov = { id: id2, ph: -Math.PI / 2 }; beep(500, .04, 'triangle', .03); paint(); };
    const drop = () => { if (!hov || !sel) return; const off = Math.sin(hov.ph); falls.push({ id: hov.id, off, f: 0, tk: sel, idx: sel.placed.length }); sel.placed.push({ id: hov.id, off }); hov = null; beep(700, .05, 'triangle', .04); paint(); };
    // --- tickets et barre d'onglets
    const setH = (el, h) => { if (el._h !== h) { el._h = h; el.innerHTML = h; } };
    const chip = tk => `<button class="qtk${tk === sel ? ' on' : ''}${ready(tk) ? ' ok' : ''}" data-tk="${tk.n}"><b>#${tk.n}</b><span>${tk.c.crit ? '🕵️' : tk.c.f}${mood(tk.c)}</span><i>${STN.map(s => done(tk, s) ? '✅' : s === 'cook' && cooking(tk) ? '🔥' : '▫️').join('')}</i></button>`;
    const paintRail = () => { setH(railE, tickets.length ? tickets.map(chip).join('') : `<span class="qnone">${esc(L('tNoTicket'))}</span>`);
      const alarm = slots.some(z => z && (z.p > 1 || (car.up[1] && Math.abs(z.p - LV[z.tk.cook.lvl]) < .05)));
      setH(tabsE, C.seq.map((s, i) => `<button class="qtab${s === cur ? ' on' : ''}" data-st="${s}"><b>${C.st[s][0]}</b><small>${i + 1}. ${esc(stName(s))}</small>${s === 'order' && queue.length ? `<em>${queue.length}</em>` : s === 'cook' && slots.some(z => z) ? `<em class="${alarm ? 'hot' : ''}">${slots.filter(z => z).length}</em>` : ''}</button>`).join('')); };
    const paintCtl = () => { const tk = sel, r2 = tk && ready(tk), sv = `<button class="abtn gold qserve" data-sv="1"${r2 ? '' : ' disabled'}>${esc(L('serve'))}</button>`;
      let H2 = ''; if (phase !== 'play') { setH(ctlE, ''); return; }
      if (cur === 'order') H2 = `<button class="abtn gold" data-take="1"${queue.length && !taking && !rating ? '' : ' disabled'}>${esc(L('take'))}${queue.length ? ` (${queue.length})` : ''}</button>${tickets.some(ready) ? sv.replace(' disabled', '') : ''}`;
      else if (cur === 'cook') H2 = `${tk && tk.ck && !started(tk, 'cook') ? `<button class="abtn" data-toss="1">${esc(L('toss'))}</button>` : ''}${sv}`;
      else if (cur === 'pour') H2 = `<button class="abtn qpour" data-pour="1"${tk && !missing(tk, 'pour').length && !started(tk, 'pour') ? '' : ' disabled'}>${C.pour.tool} ${esc(L('pourBtn'))}</button><button class="abtn" data-empty="1"${tk && tk.pl > 0 && !started(tk, 'pour') ? '' : ' disabled'}>${esc(L('empty'))}</button>${sv}`;
      else { const can = tk && !missing(tk, 'build').length && tk.placed.length < tk.build.length;
        const bins = (C.build.cookAs === 'item' ? [{ id: 'CK', e: tk ? tk.cook.it.e : '🍖', n: tk ? tk.cook.it.n : '' }] : []).concat(pool, fest ? [fest] : []);
        H2 = `<div class="qbins">${bins.map(b => `<button class="qbin${hov && hov.id === b.id ? ' on' : ''}" data-ing="${b.id}"${can && !(b.id === 'CK' && !tk.ck) ? '' : ' disabled'}>${b.band && !b.e ? `<i style="background:${b.c}"></i>` : `<b>${b.e}</b>`}<small>${esc(X(b.n))}</small></button>`).join('')}</div><div class="qrow"><button class="abtn" data-trash="1"${tk && tk.placed.length && !started(tk, 'build') ? '' : ' disabled'}>${esc(L('trash'))}</button>${sv}</div>`; } setH(ctlE, H2); };
    const paintTip = () => { const tk = sel; let s = '';
      if (phase !== 'play') s = ''; else if (cur === 'order') s = taking ? L('tTaking') : queue.length ? L('tOrder') : L('tNoCust');
      else if (!tk) s = L('tNoTicket'); else if (ready(tk) && !(cur === 'pour' && hold)) s = L('tReady', { n: tk.n });
      else if (missing(tk, cur).length) s = L('tNeed', { n: tk.n, s: missing(tk, cur).map(stName).join(', ') });
      else if (cur === 'cook') s = cooking(tk) ? (C.cook.flip ? L('tCookF') : L('tCookS')) + ' · ' + L('tCooking') : tk.ck ? L('tDone', { n: tk.n }) : L('tCook0', { n: tk.n });
      else if (cur === 'pour' && hold) s = L('tPour'); else if (cur === 'pour') s = tk.pl > .06 && started(tk, 'pour') ? L('tDone', { n: tk.n }) : L('tPour');
      else s = hov ? L('tDrop') : tk.placed.length >= tk.build.length ? L('tDone', { n: tk.n }) : L('tBuild');
      if (tipE.textContent !== s) tipE.textContent = s; };
    const paint = () => { paintRail(); paintCtl(); paintTip(); k.stat(`${esc(L('day', { n: day }))} · 👥 ${served}/${nCust} · 🪙 <b>${car.coins + coinsDay}</b>`); };
    railE.onclick = e => { const b = e.target.closest('[data-tk]'); if (!b) return; sel = tickets.find(z => z.n === +b.dataset.tk) || sel; hov = null; beep(520, .03, 'triangle', .02); paint(); };
    tabsE.onclick = e => { const b = e.target.closest('[data-st]'); if (!b || rating || b.dataset.st === cur) return; cur = b.dataset.st; hov = null; hold = false; beep(440, .03, 'triangle', .02); paint(); };
    ctlE.onclick = e => { const b = e.target.closest('button'); if (!b || b.disabled || phase !== 'play') return; const tk = sel;
      if (b.dataset.take) takeOrder(); else if (b.dataset.sv) serve();
      else if (b.dataset.toss && tk) { tk.ck = null; beep(250, .06, 'square', .03); paint(); }
      else if (b.dataset.empty && tk) { tk.pl = 0; beep(250, .06, 'square', .03); paint(); }
      else if (b.dataset.trash && tk) { tk.placed = []; falls = falls.filter(f => f.tk !== tk); hov = null; beep(250, .06, 'square', .03); paint(); }
      else if (b.dataset.ing) { if (hov && hov.id === b.dataset.ing) drop(); else pickIng(b.dataset.ing); } };
    const pourOK = () => phase === 'play' && cur === 'pour' && sel && !missing(sel, 'pour').length && !started(sel, 'pour') && !rating;
    ctlE.addEventListener('pointerdown', e => { if (e.target.closest('[data-pour]') && pourOK()) { e.preventDefault(); hold = true; } });
    k.on(window, 'pointerup', () => { if (hold) { hold = false; paint(); } }); k.on(window, 'pointercancel', () => { hold = false; });
    k.key(e => { if (phase !== 'play') return;
      if (e.key === ' ') { e.preventDefault(); if (cur === 'pour' && pourOK()) hold = true; else if (cur === 'build' && hov && !e.repeat) drop(); else if (cur === 'order' && !e.repeat) takeOrder(); }
      const n = +e.key; if (n >= 1 && n <= C.seq.length && !rating) { cur = C.seq[n - 1]; hov = null; paint(); } });
    k.keyup(e => { if (e.key === ' ' && hold) { hold = false; paint(); } });
    cv.addEventListener('pointerdown', e => { if (phase !== 'play' || k.busy()) return; e.preventDefault(); const [px, py] = pt(e);
      if (rating) { if (rating.t > .6) { rating = null; paint(); } return; }
      if (cur === 'order') { takeOrder(); return; }
      if (cur === 'build' && hov) { drop(); return; }
      if (cur === 'cook') { const i = slotAt(px, py); if (i >= 0) tapSlot(i); } });
    // --- géométrie des feux
    const slotBox = i => { const n = slotsN, cols = n <= 2 || SW > 460 ? n : 2, rows = Math.ceil(n / cols), cw = (SW - 20) / cols, ch = (H * .8) / rows, c = i % cols, r = Math.floor(i / cols);
      return { x: 10 + c * cw, y: H * .14 + r * ch, w: cw, h: ch }; };
    const slotAt = (px, py) => { for (let i = 0; i < slotsN; i++) { const b = slotBox(i); if (px >= b.x && px <= b.x + b.w && py >= b.y && py <= b.y + b.h) return i; } return -1; };

    // --- dessins
    const drawPerson = (c, cx, by, s, md) => { x.fillStyle = c.crit ? '#2a2a3a' : c.sh; rr(x, cx - s * .55, by - s * 1.05, s * 1.1, s * 1.05, s * .4); x.fill();
      emo(x, c.crit ? '🕵️' : c.f, cx, by - s * 1.35, s * 1.05); if (md) emo(x, md, cx + s * .55, by - s * 1.95, s * .5); };
    const drawLobby = () => {
      const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, C.wall[0]); g.addColorStop(.62, C.wall[1]); g.addColorStop(.62, '#d8c4a0'); g.addColorStop(1, '#b89a70'); x.fillStyle = g; x.fillRect(0, 0, W, H);
      for (let i = 0; i < 14; i++) { x.fillStyle = i % 2 ? '#ffffff10' : '#00000010'; x.fillRect(i * W / 14, 0, W / 14, H * .62); }
      // enseigne
      x.fillStyle = '#2a1a10'; rr(x, W * .3, H * .12, W * .4, H * .1, 10); x.fill(); x.strokeStyle = '#ffd27a'; x.lineWidth = 3; x.stroke(); txt(x, C.emoji + ' ' + C.sign, W * .5, H * .17, Math.min(H * .055, W * .04), '#ffd27a');
      if (fest) for (let i = 0; i < 9; i++) { const lx = W * (.05 + i * .113), ly = H * .1 + Math.sin(i * 1.3) * 6; x.strokeStyle = '#3a2a10'; x.lineWidth = 1; x.beginPath(); x.moveTo(lx, 0); x.lineTo(lx, ly); x.stroke(); emo(x, festI === 0 ? '🧧' : '🏮', lx, ly + H * .03, H * .06); }
      // clients qui attendent leur plat (à droite)
      const wx0 = W * .58; tickets.forEach((tk, i) => { const cx = wx0 + (i % 5) * W * .085, by = H * .58 - Math.floor(i / 5) * H * .2, s = H * .07; drawPerson(tk.c, cx, by, s, mood(tk.c)); x.fillStyle = '#fff'; rr(x, cx - s * .5, by - s * .7, s, s * .45, 4); x.fill(); txt(x, '#' + tk.n, cx, by - s * .48, s * .35, '#3a2a1a', 'center', 800, false); });
      // file d'attente au comptoir (à gauche)
      queue.forEach((c, i) => { if (i === 0 && !taking) return; drawPerson(c, W * .3 - (i + (taking ? 1 : 0)) * W * .075, H * .6, H * .065, mood(c)); });
      const front = taking ? taking.c : queue[0]; if (front) drawPerson(front, W * .3, H * .7, H * .1, taking ? null : mood(front));
      // comptoir
      x.fillStyle = '#6a3a1a'; x.fillRect(0, H * .72, W, H * .28); x.fillStyle = '#8a5a2a'; x.fillRect(0, H * .72, W, H * .04);
      x.fillStyle = '#e8d8b8'; x.fillRect(W * .44, H * .66, W * .07, H * .06); emo(x, '🛎️', W * .475, H * .69, H * .06);
      // bulle de commande
      if (taking) { const tk = taking.tk, items = orderItems(tk), shown = Math.floor(taking.p), bx = W * .36, by = H * .26, bw = Math.min(W * .58, 60 + items.length * H * .085), bh = H * .2;
        x.fillStyle = '#fff'; rr(x, bx, by, bw, bh, 14); x.fill(); x.beginPath(); x.moveTo(bx + 10, by + bh - 4); x.lineTo(bx - 8, by + bh + 18); x.lineTo(bx + 34, by + bh - 4); x.fill();
        items.slice(0, shown).forEach((it, i) => drawItemIcon(it, bx + 26 + i * H * .085, by + bh / 2, H * .07)); }
      if (!front && !tickets.length && spawned >= nCust) txt(x, '✨', W * .3, H * .5, H * .1);
    };
    // icônes du ticket : aliment cuit, dosage, ingrédients
    const orderItems = tk => [{ t: 'cook', tk }, { t: 'pour', tk }, ...tk.build.map(id2 => ({ t: 'ing', id: id2, tk }))];
    const drawItemIcon = (it, cx, cy, s) => {
      if (it.t === 'cook') { emo(x, it.tk.cook.it.e, cx, cy, s * .8); return; }
      if (it.t === 'pour') { x.fillStyle = C.pour.col; rr(x, cx - s * .3, cy + s * .35 - s * .7 * PL[it.tk.pour], s * .6, s * .7 * PL[it.tk.pour], 3); x.fill(); x.strokeStyle = '#555'; x.lineWidth = 1.5; rr(x, cx - s * .3, cy - s * .35, s * .6, s * .7, 3); x.stroke(); return; }
      if (it.id === 'CK') { emo(x, it.tk.cook.it.e, cx, cy, s * .8); return; }
      const d = ingOf(it.id); if (!d) return; if (d.band) { x.fillStyle = d.c; rr(x, cx - s * .42, cy - s * .16, s * .84, s * .32, 5); x.fill(); x.strokeStyle = '#0004'; x.lineWidth = 1; x.stroke(); if (d.e) emo(x, d.e, cx, cy, s * .42); } else emo(x, d.e, cx, cy, s * .75); };
    const drawTicket = tk => { const x0 = SW + 4, w = TW - 8, y0 = 6, h = H - 12;
      x.fillStyle = '#fffdf2'; rr(x, x0, y0, w, h, 8); x.fill(); x.fillStyle = '#e8402a'; x.fillRect(x0, y0 + 4, w, 4);
      if (!tk) { txt(x, '🧾', x0 + w / 2, H / 2, w * .3); return; }
      const fs = Math.min(w * .12, H * .05); txt(x, `#${tk.n}  ${tk.c.crit ? '🕵️' : tk.c.f}`, x0 + w / 2, y0 + fs * 1.6, fs * 1.1, '#3a2a1a', 'center', 900, false);
      let y = y0 + fs * 3.1; const row = (label, done2, draw) => { x.fillStyle = done2 ? '#d8f8d8' : '#f4ecd8'; rr(x, x0 + 4, y, w - 8, fs * 2.4, 6); x.fill(); draw(x0 + 4 + fs * 1.1, y + fs * 1.2); fit(x, label, x0 + fs * 2.6, y + fs * 1.2, fs * .62, w - fs * 4, '#3a2a1a'); if (done2) txt(x, '✓', x0 + w - fs * .9, y + fs * 1.2, fs * .8, '#2a8a3a', 'center', 900, false); y += fs * 2.6; };
      STN.forEach(s => { if (s === 'cook') row(X(C.cook.levels[tk.cook.lvl]), done(tk, 'cook'), (cx, cy) => emo(x, tk.cook.it.e, cx, cy, fs * 1.3));
        if (s === 'pour') row(X(C.pour.levels[tk.pour]), done(tk, 'pour'), (cx, cy) => drawItemIcon({ t: 'pour', tk }, cx, cy, fs * 1.8)); });
      // ingrédients : du bas vers le haut si l'ordre compte
      const list = tk.build.map(id2 => ({ t: 'ing', id: id2, tk })), avail = y0 + h - y - 6, step = Math.min(fs * 2.1, avail / Math.max(1, list.length)), ord = C.build.ordered;
      list.forEach((it, i) => { const j = ord ? list.length - 1 - i : i, cy = y + step * (j + .5), okP = tk.placed[i] && (ord ? tk.placed[i].id === it.id : true);
        drawItemIcon(it, x0 + w * .3, cy, Math.min(step * 1.1, fs * 2)); const d = it.id === 'CK' ? tk.cook.it : ingOf(it.id); if (d && w > 130) fit(x, X(d.n), x0 + w * .52, cy, Math.min(fs * .55, step * .4), w * .33, '#3a2a1a');
        if (ord && tk.placed[i]) txt(x, okP ? '✓' : '✗', x0 + w - fs * .8, cy, fs * .7, okP ? '#2a8a3a' : '#c83a2a', 'center', 900, false); });
      if (ord) txt(x, '⬆', x0 + 10, y + 8, fs * .6, '#a08a6a', 'center', 900, false);
    };
    const drawCook = () => { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#4a4a52'); g.addColorStop(1, '#2a2a30'); x.fillStyle = g; x.fillRect(0, 0, SW, H);
      for (let i = 0; i < slotsN; i++) { const b = slotBox(i), s = slots[i], cx = b.x + b.w * .42, cy = b.y + b.h * .55, R2 = Math.min(b.w * .3, b.h * .34), kind = C.cook.kind;
        // le feu
        if (kind === 'oven') { x.fillStyle = '#c8c8cc'; rr(x, cx - R2 * 1.25, cy - R2 * 1.05, R2 * 2.5, R2 * 2.1, 10); x.fill(); x.fillStyle = s ? '#5a2a10' : '#1a1a1a'; rr(x, cx - R2 * 1, cy - R2 * .7, R2 * 2, R2 * 1.4, 8); x.fill(); if (s) { x.fillStyle = '#ff8a2a66'; rr(x, cx - R2, cy + R2 * .4, R2 * 2, R2 * .3, 4); x.fill(); } }
        else { if (s) for (let j = 0; j < 7; j++) { x.fillStyle = j % 2 ? '#ff8a2a' : '#3a8aff'; x.beginPath(); x.ellipse(cx + (j - 3) * R2 * .25, cy + R2 * .95 + Math.sin(t * 40 + j) * 2, R2 * .07, R2 * .16, 0, 0, TAU); x.fill(); }
          if (kind === 'grill') { x.fillStyle = '#1a1a1a'; rr(x, cx - R2 * 1.1, cy - R2 * .75, R2 * 2.2, R2 * 1.5, 8); x.fill(); x.strokeStyle = '#555'; x.lineWidth = 3; for (let j = -3; j <= 3; j++) { x.beginPath(); x.moveTo(cx + j * R2 * .3, cy - R2 * .7); x.lineTo(cx + j * R2 * .3, cy + R2 * .7); x.stroke(); } }
          else if (kind === 'pot') { x.fillStyle = '#9a9aa2'; rr(x, cx - R2 * 1.05, cy - R2 * .7, R2 * 2.1, R2 * 1.5, [4, 4, 16, 16]); x.fill(); x.fillStyle = '#c8a060'; x.beginPath(); x.ellipse(cx, cy - R2 * .7, R2 * 1.05, R2 * .28, 0, 0, TAU); x.fill(); }
          else { x.fillStyle = '#555'; x.fillRect(cx + R2 * .9, cy - R2 * .08, R2 * .7, R2 * .16); x.fillStyle = '#1a1a1a'; x.beginPath(); x.ellipse(cx, cy, R2, R2 * .78, 0, 0, TAU); x.fill(); x.fillStyle = '#2e2e2e'; x.beginPath(); x.ellipse(cx, cy, R2 * .86, R2 * .66, 0, 0, TAU); x.fill(); } }
        if (!s) { txt(x, sel && !sel.ck && !cooking(sel) && !missing(sel, 'cook').length ? '👆' : '', cx, cy, R2 * .5); continue; }
        // l'aliment : couleur selon la cuisson, saut quand on le retourne
        const it = s.tk.cook.it, col = doneCol(it, s.p), jump = s.fx > 0 ? Math.sin(s.fx / .4 * Math.PI) * R2 * .7 : 0, sq = s.fx > 0 ? Math.abs(Math.cos(s.fx / .4 * Math.PI)) : 1;
        x.fillStyle = col;
        if (kind === 'pan') { x.beginPath(); x.ellipse(cx, cy - jump, R2 * .78, R2 * .58 * sq, 0, 0, TAU); x.fill(); }
        else if (kind === 'grill') { x.beginPath(); x.ellipse(cx, cy - jump, R2 * .75, R2 * .45 * sq, 0, 0, TAU); x.fill(); x.strokeStyle = '#0005'; x.lineWidth = 3; for (let j = -1; j <= 1; j++) { x.beginPath(); x.moveTo(cx + j * R2 * .3 - R2 * .15, cy - jump - R2 * .3 * sq); x.lineTo(cx + j * R2 * .3 + R2 * .15, cy - jump + R2 * .3 * sq); x.stroke(); } }
        else if (kind === 'pot') { for (let j = 0; j < 4; j++) { x.beginPath(); x.ellipse(cx + (j - 1.5) * R2 * .42, cy - R2 * .72 + Math.sin(t * 3 + j) * 2, R2 * .22, R2 * .1, .3, 0, TAU); x.fill(); } }
        else { const rise = Math.min(1, s.p * 1.4); x.beginPath(); x.ellipse(cx, cy + R2 * .3 - rise * R2 * .25, R2 * .8, R2 * (.2 + rise * .25), 0, Math.PI, 0); x.fill(); x.fillRect(cx - R2 * .8, cy + R2 * .3 - rise * R2 * .25, R2 * 1.6, R2 * .35); }
        if (s.p > 1) emo(x, '🔥', cx, cy - R2 * .2, R2 * .5); if ((t * 60 + i) % 3 < 1) steam.push({ x: cx + Math.sin(t * 77 + i) * R2 * .5, y: cy - R2 * .5, t: 1 });
        // jauge verticale avec les trois cuissons et la cible ⭐
        const gx = b.x + b.w * .84, gy0 = b.y + b.h * .1, gh = b.h * .8, gw = Math.max(10, b.w * .07), yOf = p => gy0 + gh - gh * Math.min(1.3, p) / 1.3;
        const gg = x.createLinearGradient(0, gy0 + gh, 0, gy0); gg.addColorStop(0, '#f4ecd8'); gg.addColorStop(.45, '#f0c04a'); gg.addColorStop(.7, '#c87a2a'); gg.addColorStop(.77, '#e83a2a'); gg.addColorStop(1, '#2a1a1a');
        x.fillStyle = gg; rr(x, gx - gw / 2, gy0, gw, gh, 4); x.fill();
        LV.forEach((v, j) => { x.fillStyle = '#0008'; x.fillRect(gx - gw * .7, yOf(v) - 1, gw * 1.4, 2); if (j === s.tk.cook.lvl) emo(x, '⭐', gx - gw * 1.3, yOf(v), Math.max(14, gw * 1.3)); });
        x.fillStyle = '#fff'; x.beginPath(); x.moveTo(gx + gw * .6, yOf(s.p)); x.lineTo(gx + gw * 1.6, yOf(s.p) - gw * .5); x.lineTo(gx + gw * 1.6, yOf(s.p) + gw * .5); x.fill(); x.fillRect(gx - gw * .6, yOf(s.p) - 1.5, gw * 1.2, 3);
        txt(x, `#${s.tk.n}${C.cook.flip ? (s.side ? ' · 2/2' : ' · 1/2') : ''}`, cx, b.y + b.h * .08, Math.min(R2 * .3, 18), '#fff'); }
    };
    const pourGeo = () => { const cw = Math.min(SW * .5, H * .62), ch = C.pour.kind === 'cup' ? cw * .5 : C.pour.kind === 'mold' ? cw * .5 : cw * .62; return { cx: SW / 2, by: H * .9, cw, ch }; };
    const drawPour = () => { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#f0e4cc'); g.addColorStop(1, '#c8b08a'); x.fillStyle = g; x.fillRect(0, 0, SW, H);
      const tk = sel, { cx, by, cw, ch } = pourGeo(), kind = C.pour.kind, top = by - ch;
      const shape = () => { x.beginPath(); if (kind === 'mold') x.rect(cx - cw / 2, top, cw, ch); else { x.moveTo(cx - cw / 2, top); x.quadraticCurveTo(cx - cw / 2, by, cx - cw * .2, by); x.lineTo(cx + cw * .2, by); x.quadraticCurveTo(cx + cw / 2, by, cx + cw / 2, top); x.closePath(); } };
      x.fillStyle = kind === 'mold' ? '#b8bcc4' : '#fff'; shape(); x.fill();
      if (tk) { x.save(); shape(); x.clip(); x.fillStyle = C.pour.col; const lv = Math.min(1.08, tk.pl); x.fillRect(cx - cw / 2, by - ch * lv, cw, ch * lv + 2); x.fillStyle = '#ffffff33'; x.fillRect(cx - cw / 2, by - ch * lv, cw, 4); x.restore();
        if (kind === 'bowl' && tk.placed.length) tk.placed.forEach((p, i) => { const d = p.id === 'CK' ? tk.cook.it : ingOf(p.id); if (d) emo(x, d.e, cx + p.off * cw * .35, top + ch * .2 - (i % 2) * 6, cw * .1); });
        PL.forEach((v, j) => { const y = by - ch * v, on = j === tk.pour; x.strokeStyle = on ? '#e8402a' : '#0004'; x.lineWidth = on ? 3 : 1.5; x.setLineDash([6, 5]); x.beginPath(); x.moveTo(cx - cw * .62, y); x.lineTo(cx + cw * .62, y); x.stroke(); x.setLineDash([]);
          fit(x, X(C.pour.levels[j]), cx + cw * .64, y, Math.max(10, cw * .045), SW - cx - cw * .64 - 4, on ? '#c8402a' : '#5a4a3a', 'left', on ? 900 : 700); if (on) emo(x, '⭐', cx - cw * .7, y, Math.max(16, cw * .08)); });
        if (tk.pl > 1) txt(x, '💦', cx - cw * .55, top, cw * .1); }
      x.strokeStyle = kind === 'mold' ? '#6a6e76' : '#c8402a'; x.lineWidth = 4; shape(); x.stroke();
      // l'outil qui verse
      const tx = cx - cw * .1, ty = top - H * .16; emo(x, C.pour.tool, tx, ty + (hold ? 6 : 0), H * .12);
      if (hold && tk) { x.strokeStyle = C.pour.col; x.lineWidth = 7; x.beginPath(); x.moveTo(tx + H * .04, ty + H * .05); x.lineTo(tx + H * .04, by - ch * Math.min(1, tk.pl)); x.stroke(); }
    };
    const bGeo = () => { const hw = Math.min(SW * .36, H * .42); return { cx: SW / 2, by: H * .9, hw }; };
    const drawBuild = () => { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#fff4e0'); g.addColorStop(1, '#e0c8a0'); x.fillStyle = g; x.fillRect(0, 0, SW, H);
      x.fillStyle = '#c8a070'; x.fillRect(0, H * .9, SW, H * .1);
      const tk = sel, { cx, by, hw } = bGeo(), kind = C.build.kind, eS = hw * .3;
      let surf = by; // hauteur où tombe l'ingrédient suivant
      if (kind === 'bowl') { x.fillStyle = '#fff'; x.beginPath(); x.moveTo(cx - hw, by - hw * .7); x.quadraticCurveTo(cx - hw, by, cx - hw * .4, by); x.lineTo(cx + hw * .4, by); x.quadraticCurveTo(cx + hw, by, cx + hw, by - hw * .7); x.fill(); x.strokeStyle = '#c8402a'; x.lineWidth = 5; x.stroke();
        x.fillStyle = '#f4ecd0'; x.beginPath(); x.ellipse(cx, by - hw * .7, hw * .95, hw * .16, 0, 0, TAU); x.fill(); x.strokeStyle = '#e8dcb0'; x.lineWidth = 2; for (let j = 0; j < 6; j++) { x.beginPath(); x.moveTo(cx - hw * .8, by - hw * .74 + j * 3); x.quadraticCurveTo(cx, by - hw * .64 - j * 2, cx + hw * .8, by - hw * .72 + j * 2); x.stroke(); }
        surf = by - hw * .72; }
      else if (kind === 'plate') { x.fillStyle = '#f4f4f8'; x.beginPath(); x.ellipse(cx, by - hw * .1, hw * 1.1, hw * .3, 0, 0, TAU); x.fill(); x.strokeStyle = '#8aa8d8'; x.lineWidth = 3; x.stroke();
        if (tk && tk.ck) { x.fillStyle = doneCol(tk.cook.it, tk.ck.reduce((a, b) => a + b, 0) / tk.ck.length); x.beginPath(); x.ellipse(cx, by - hw * .14, hw * .9, hw * .22, 0, 0, TAU); x.fill(); }
        surf = by - hw * .18; }
      else if (kind === 'bread') { x.fillStyle = '#d8a050'; rr(x, cx - hw * 1.05, by - hw * .22, hw * 2.1, hw * .22, [4, 4, hw * .12, hw * .12]); x.fill(); x.fillStyle = '#f4dca0'; x.fillRect(cx - hw * .98, by - hw * .22, hw * 1.96, hw * .05); surf = by - hw * .22; }
      else { x.fillStyle = '#ddd'; x.fillRect(cx - hw * 1.1, by - 6, hw * 2.2, 6); x.fillRect(cx - hw * .1, by, hw * .2, H * .1);
        if (tk && tk.ck) { const sz = .25 + Math.min(1, tk.pl) * .35; x.fillStyle = doneCol(tk.cook.it, tk.ck[0]); rr(x, cx - hw * .85, by - 6 - hw * sz, hw * 1.7, hw * sz, 8); x.fill(); surf = by - 6 - hw * sz; } else surf = by - 6; }
      // ingrédients posés (sauf ceux en train de tomber)
      if (tk) tk.placed.forEach((p, i) => { const f = falls.find(z => z.tk === tk && z.idx === i); const d = p.id === 'CK' ? { e: tk.cook.it.e, band: kind === 'bread', c: doneCol(tk.cook.it, tk.ck ? tk.ck[0] : .6) } : ingOf(p.id); if (!d) return;
        const stack = kind === 'bread' || kind === 'cake', hh = d.band && stack ? hw * .12 : eS * .7, px = cx + p.off * hw * (stack ? .7 : .75);
        let py = stack ? surf - hh / 2 : surf - (i % 3) * hw * .05 - eS * .15;
        if (f && f.f < 1) py = H * .2 + (py - H * .2) * f.f * f.f;
        if (d.band && stack) { x.fillStyle = d.c; rr(x, px - hw * .82, py - hh / 2, hw * 1.64, hh, hh / 2.2); x.fill(); x.strokeStyle = '#0003'; x.lineWidth = 1; x.stroke(); if (d.e) emo(x, d.e, px, py, hh * .9); }
        else emo(x, d.e, px, py, eS);
        if (stack && !(f && f.f < 1)) surf -= d.band ? hh * .9 : eS * .55; });
      if (tk && kind === 'bread' && tk.placed.length >= tk.build.length && tk.build.length) { x.fillStyle = '#d8a050'; rr(x, cx - hw * 1.05, surf - hw * .3, hw * 2.1, hw * .3, [hw * .15, hw * .15, 4, 4]); x.fill(); x.strokeStyle = '#b07830'; x.lineWidth = 3; for (let j = -2; j <= 2; j++) { x.beginPath(); x.moveTo(cx + j * hw * .35 - 8, surf - hw * .25); x.lineTo(cx + j * hw * .35 + 8, surf - hw * .12); x.stroke(); } }
      // ligne du centre et ingrédient qui se balance
      x.strokeStyle = '#3ae86a'; x.lineWidth = 2; x.setLineDash([5, 6]); x.beginPath(); x.moveTo(cx, H * .14); x.lineTo(cx, surf); x.stroke(); x.setLineDash([]);
      if (hov) { const d = hov.id === 'CK' ? { e: sel.cook.it.e, c: doneCol(sel.cook.it, sel.ck ? sel.ck[0] : .6), band: kind === 'bread' } : ingOf(hov.id), hx = cx + Math.sin(hov.ph) * hw * (kind === 'bread' || kind === 'cake' ? .7 : .75), near = Math.abs(Math.sin(hov.ph)) < .12;
        x.strokeStyle = near ? '#3ae86a' : '#ffffff99'; x.lineWidth = 2; x.beginPath(); x.moveTo(hx, H * .12); x.lineTo(hx, H * .17); x.stroke();
        if (d.band && (kind === 'bread' || kind === 'cake')) { x.fillStyle = d.c; rr(x, hx - hw * .82, H * .2 - hw * .06, hw * 1.64, hw * .12, hw * .05); x.fill(); x.strokeStyle = near ? '#3ae86a' : '#0004'; x.lineWidth = near ? 3 : 1; x.stroke(); if (d.e) emo(x, d.e, hx, H * .2, hw * .11); }
        else emo(x, d.e, hx, H * .2, eS);
        x.fillStyle = '#0002'; x.beginPath(); x.ellipse(hx, surf, hw * .2, hw * .04, 0, 0, TAU); x.fill(); }
    };
    const drawRating = () => { const r = rating, w = Math.min(W * .8, 420), h = Math.min(H * .9, 60 + r.parts.length * 34 + 70), x0 = (W - w) / 2, y0 = (H - h) / 2;
      x.fillStyle = '#0008'; x.fillRect(0, 0, W, H); x.fillStyle = '#fffaf0'; rr(x, x0, y0, w, h, 16); x.fill(); x.strokeStyle = '#ffd27a'; x.lineWidth = 4; x.stroke();
      txt(x, `${r.tk.c.crit ? '🕵️' : r.tk.c.f} ${r.tk.c.nm} · #${r.tk.n}`, W / 2, y0 + 26, 20, '#3a2a1a', 'center', 900, false);
      r.parts.forEach((p, i) => { const y = y0 + 58 + i * 34, f = Math.min(1, Math.max(0, (r.t - i * .25) / .5)), v = Math.round(p[2] * f);
        txt(x, `${p[0]} ${p[1]}`, x0 + 16, y, 14, '#3a2a1a', 'left', 700, false); const bx = x0 + w * .45, bw = w * .4; x.fillStyle = '#0001'; rr(x, bx, y - 8, bw, 16, 8); x.fill();
        x.fillStyle = v >= 80 ? '#3ac85a' : v >= 50 ? '#f0b83a' : '#e8604a'; rr(x, bx, y - 8, Math.max(4, bw * v / 100), 16, 8); x.fill(); txt(x, v + '%', x0 + w - 14, y, 14, '#3a2a1a', 'right', 800, false); });
      const y = y0 + 58 + r.parts.length * 34 + 6; if (r.t > r.parts.length * .25 + .4) { txt(x, `${X(S.total)} ${r.pct}% · ${X(S.tip)} +${r.coins} 🪙`, W / 2, y, 18, r.pct >= 70 ? '#2a8a3a' : '#a85a2a', 'center', 900, false);
        if (r.crit != null) txt(x, L(r.crit ? 'critOk' : 'critNo'), W / 2, y + 26, 14, r.crit ? '#2a8a3a' : '#a83a2a', 'center', 800, false); } };

    // --- boucle de jeu
    let last = 0, endIn = -1;
    k.frame(now => { const dt = Math.min(.05, last ? (now - last) / 1000 : 0); last = now;
      if (phase === 'play' && !k.busy()) {
        if (rating) { rating.t += dt; if (rating.t > 5) { rating = null; paint(); } }
        else { t += dt;
          if (spawned < nCust) { nextIn -= dt; if (nextIn <= 0) { const pl = plan[spawned]; pl.c.arrive = t; pl.c.tk = pl.tk; queue.push(pl.c); spawned++; nextIn = pl.gap; beep(990, .06, 'sine', .03); paint(); } }
          if (taking) { taking.p += dt / .45; if (taking.p >= orderItems(taking.tk).length + 1.2) { tickets.push(taking.tk); if (!sel) sel = taking.tk; taking = null; beep(880, .06, 'triangle', .04); paint(); } }
          slots.forEach(s => { if (!s) return; s.fx = Math.max(0, s.fx - dt); s.p = Math.min(1.3, s.p + dt / C.cook.time);
            if (car.up[1] && !s.rang && Math.abs(s.p - LV[s.tk.cook.lvl]) < .03) { s.rang = true; beep(1320, .08, 'square', .04); k.later(() => beep(1320, .08, 'square', .04), 140); } });
          if (hold && pourOK()) { sel.pl = Math.min(1.12, sel.pl + dt * .3); if ((t * 20 | 0) % 2) beep(180 + sel.pl * 300, .02, 'sine', .01); }
          if (hov) hov.ph += dt * (2.2 + Math.min(1.2, day * .06));
          if (spawned >= nCust && !queue.length && !taking && !tickets.length) { if (endIn < 0) endIn = 1; endIn -= dt; if (endIn <= 0) finish(); } }
        if (Math.floor(t * 4) !== Math.floor((t - dt) * 4)) paint(); }
      falls.forEach(f => { f.f += dt / .3; }); falls = falls.filter(f => f.f < 1);
      steam.forEach(s => { s.y -= H * .12 * dt; s.t -= dt; }); steam = steam.filter(s => s.t > 0).slice(-40);
      pops.forEach(p => { p.t -= dt; p.y -= H * .05 * dt; }); pops = pops.filter(p => p.t > 0);
      // dessin
      if (phase !== 'play') { drawLobby(); return; }
      if (cur === 'order' || rating) drawLobby(); else { if (cur === 'cook') drawCook(); else if (cur === 'pour') drawPour(); else drawBuild(); drawTicket(sel); }
      steam.forEach(s => { if (cur !== 'cook') return; x.fillStyle = `rgba(255,255,255,${s.t * .25})`; x.beginPath(); x.arc(s.x, s.y, 5 + (1 - s.t) * 9, 0, TAU); x.fill(); });
      pops.forEach(p => txt(x, p.s, p.x, p.y, Math.min(20, H * .045), p.col));
      if (rating) drawRating();
    });
    const finish = () => { if (phase !== 'play') return; phase = 'over';
      const pts = Math.round(sumPct), avg = served ? Math.round(sumPct / served) : 0, r0 = rankOf(car.xp);
      let extra = '';
      if (!vs) { car.coins += coinsDay; car.xp += pts; car.day++; store.set(KEY, car); const r1 = rankOf(car.xp);
        if (r1 > r0) { const nw = C.build.ing.filter(i => i.r > r0 && i.r <= r1).concat(C.cook.items.filter(i => i.r > r0 && i.r <= r1)); extra = ' · ' + L('rankUp', { r: r1 }) + (nw.length ? ' ' + L('newIng', { i: nw.map(i => (i.e || '🎨') + ' ' + X(i.n)).join(', ') }) : ''); } }
      k.high(pts); paint(); k.end(true, L('end', { n: served, p: avg, c: coinsDay }) + extra, false, pts); };
    // --- écran du début de journée : rang, événements, boutique
    const PRICES = [[50, 140], [40], [70], [90]];
    const intro = () => { const r = rankOf(car.xp), nx = RANKS[r + 1], o = document.createElement('div'); o.className = 'qday';
      const ups = [0, 1, 2, 3].map(i => { const lv = car.up[i], pr = PRICES[i][lv]; return `<button class="qup" data-up="${i}"${pr == null || car.coins < pr ? ' disabled' : ''}><b>${['🔥', '⏰', '🪑', '🎵'][i]} ${esc(L('u' + i))}${i === 0 ? ` (${slotsN})` : ''}</b><small>${esc(L('u' + i + 'd'))}</small><em>${pr == null ? esc(L('bought')) : pr + ' 🪙'}</em></button>`; }).join('');
      o.innerHTML = `<div><h3>${C.emoji} ${esc(L('day', { n: day }))}</h3><p class="qrank">⭐ ${esc(L('rank', { n: r }))}${nx ? `<span><i style="width:${Math.round((car.xp - RANKS[r]) / (nx - RANKS[r]) * 100)}%"></i></span>` : ''} · 🪙 ${car.coins} ${esc(L('coins'))}</p>
        <p>👥 ${esc(L('today', { n: nCust }))}</p>${fest ? `<p class="qev">${festI === 0 ? '🧧' : '🏮'} ${esc(L('fest', { f: L(festI === 0 ? 'tet' : 'moon'), i: (fest.e || '') + ' ' + X(fest.n) }))}</p>` : ''}${critIdx >= 0 ? `<p class="qev">${esc(L('critic'))}</p>` : ''}
        <h4>🛒 ${esc(L('shop'))}</h4><div class="qups">${ups}</div><button class="abtn gold" data-go="1">${esc(L('open'))}</button></div>`;
      const hide = v => [cv, railE, tabsE].forEach(e => { e.style.display = v ? 'none' : ''; }); hide(true); wrap.appendChild(o);
      o.onclick = e => { const b = e.target.closest('button'); if (!b || b.disabled) return;
        if (b.dataset.up) { const i = +b.dataset.up, pr = PRICES[i][car.up[i]]; if (pr == null || car.coins < pr) return; car.coins -= pr; car.up[i]++; store.set(KEY, car); beep(990, .12, 'triangle', .05); k.later(() => A.open && A.open(id), 120); return; }
        if (b.dataset.go) { o.remove(); hide(false); phase = 'play'; beep(660, .1, 'triangle', .05); paint(); } }; };
    // lecture seule, pour les tests
    cv.qState = () => ({ phase, t, cur, spawned, queue: queue.length, taking: !!taking, tickets: tickets.map(z => ({ n: z.n, cook: z.cook.it.id, lvl: z.cook.lvl, pour: z.pour, build: z.build.slice(), ck: z.ck, pl: z.pl, placed: z.placed.length })), sel: sel && sel.n, slots: slots.map(z => z && { n: z.tk.n, p: z.p, side: z.side }), hov: hov && Math.sin(hov.ph), rating: rating && { pct: rating.pct, parts: rating.parts.map(p => p[2]) }, served, coinsDay });
    if (phase === 'intro') intro();
    paint();
  }

  const reg = (id, c, name, sub, help, icon) => add({ id, grp: 'cook', big: true, best: 'high', fmt: v => v + ' pts', c, name, sub, help, icon, init: k => shopGame(k, id) });
  const HELP = (fr, en, vi) => T(fr + ' Chaque client passe par toutes les étapes, et tu peux avancer plusieurs tickets en même temps : pendant que ça cuit, prends d’autres commandes. Le client note ensuite l’attente et chaque étape, et laisse un pourboire. Les points font monter de rang (nouveaux ingrédients) ; les pourboires achètent des améliorations entre deux journées. Certains jours : fête avec ingrédient spécial, ou critique gastronomique.',
    en + ' Every customer goes through all the steps, and you can work on several tickets at once: while something cooks, take other orders. The customer then rates the wait and every step, and leaves a tip. Points raise your rank (new ingredients); tips buy upgrades between days. Some days bring a festival with a special ingredient, or a food critic.',
    vi + ' Mỗi khách đi qua tất cả các bước, và bạn có thể làm nhiều phiếu cùng lúc: trong lúc đang nấu, hãy nhận thêm khách. Sau đó khách chấm điểm thời gian chờ và từng bước, rồi để lại tiền boa. Điểm giúp lên hạng (mở khóa nguyên liệu mới); tiền boa dùng để mua đồ nâng cấp giữa các ngày. Có ngày là ngày lễ với món đặc biệt, hoặc có nhà phê bình ẩm thực ghé quán.');
  reg('quanpho', ['#ffe0a8', '#c8502a'], T('Quán phở', 'Phở shop', 'Quán phở'), T('comptoir, marmite, garniture, bouillon', 'counter, pot, toppings, broth', 'nhận món, trụng thịt, bày tô, chan nước'),
    HELP('① Comptoir : prends la commande, le ticket s’affiche en haut. ② Marmite : touche un feu libre pour plonger la viande, et retire-la quand l’aiguille est sur ⭐ (saignant, à point ou bien cuit). ③ Garniture : choisis chaque ingrédient du ticket et lâche-le au centre du bol. ④ Bouillon : maintiens le bouton et relâche sur la ligne ⭐. Puis 🛎️ Servir.',
      '① Counter: take the order, the ticket appears at the top. ② Pot: tap a free burner to drop in the meat and take it out when the needle is on ⭐ (rare, medium or well done). ③ Toppings: pick each ingredient on the ticket and drop it in the middle of the bowl. ④ Broth: hold the button and let go on the ⭐ line. Then 🛎️ Serve.',
      '① Quầy: nhận gọi món, phiếu hiện ở phía trên. ② Nồi trụng: chạm bếp trống để thả thịt, lấy ra khi kim chỉ ⭐ (tái, tái chín hoặc chín). ③ Bày tô: chọn từng nguyên liệu trên phiếu và thả vào giữa tô. ④ Chan nước: giữ nút và thả ra ở vạch ⭐. Rồi 🛎️ Mang ra.'),
    '<rect x="6" y="6" width="88" height="88" rx="14" fill="#ffe8c0"/><path d="M16 46h68q-4 34-34 34t-34-34z" fill="#fff" stroke="#c8502a" stroke-width="4"/><path d="M22 46q28-8 56 0" stroke="#e8b04a" stroke-width="6" fill="none"/><circle cx="62" cy="40" r="5" fill="#8a3a2a"/><path d="M38 18q4 8 0 14M50 14q4 8 0 14M62 18q4 8 0 14" stroke="#ccc" stroke-width="3" fill="none"/><rect x="64" y="10" width="26" height="30" rx="3" fill="#fffdf2" stroke="#e8402a" stroke-width="2"/><path d="M69 18h16M69 25h12M69 32h14" stroke="#aaa" stroke-width="2"/>');
  reg('banhxeo', ['#ffd84a', '#d8802a'], T('Bánh xèo', 'Bánh xèo', 'Bánh xèo'), T('poêles, garniture, sauce', 'pans, filling, dip', 'đổ bánh, nhân, nước chấm'),
    HELP('① Comptoir : prends la commande. ② Poêles : touche une poêle libre pour verser la pâte ; touche-la quand l’aiguille est sur ⭐ pour la retourner, puis encore sur ⭐ pour la retirer. ③ Garniture : lâche chaque ingrédient du ticket au centre de la crêpe. ④ Sauce : remplis le bol jusqu’à la ligne ⭐. Puis 🛎️ Servir.',
      '① Counter: take the order. ② Pans: tap a free pan to pour the batter; tap it when the needle is on ⭐ to flip, then again on ⭐ to take it off. ③ Filling: drop each ingredient on the ticket in the middle of the pancake. ④ Dip: fill the bowl up to the ⭐ line. Then 🛎️ Serve.',
      '① Quầy: nhận gọi món. ② Chảo: chạm chảo trống để đổ bột; chạm khi kim chỉ ⭐ để lật, rồi chạm lần nữa ở ⭐ để lấy ra. ③ Nhân bánh: thả từng nguyên liệu trên phiếu vào giữa bánh. ④ Nước chấm: rót đến vạch ⭐. Rồi 🛎️ Mang ra.'),
    '<rect x="6" y="6" width="88" height="88" rx="14" fill="#3a2a2a"/><circle cx="46" cy="52" r="32" fill="#222"/><rect x="74" y="48" width="20" height="8" rx="3" fill="#555"/><path d="M20 56a26 22 0 0 1 52 0z" fill="#f0b83a"/><path d="M20 56a26 10 0 0 0 52 0z" fill="#e8a02a"/><circle cx="36" cy="46" r="3" fill="#e86a6a"/><circle cx="52" cy="44" r="3" fill="#e86a6a"/><path d="M40 52l10-4M30 52l6-6" stroke="#7ac84a" stroke-width="3"/>');
  reg('banhmi', ['#bfe8ff', '#2a8ab8'], T('Bánh mì', 'Bánh mì', 'Xe bánh mì'), T('grill, montage dans l’ordre, sauce', 'grill, stack in order, sauce', 'nướng thịt, kẹp đúng thứ tự, rưới sốt'),
    HELP('① Comptoir : prends la commande. ② Grill : touche un grill libre, retourne la viande quand l’aiguille est sur ⭐, puis retire-la sur ⭐. ③ Montage : ici l’ordre compte ! Empile les ingrédients du ticket de bas en haut (la viande grillée comprise), chacun lâché bien au centre. ④ Sauce : remplis jusqu’à la ligne ⭐. Puis 🛎️ Servir.',
      '① Counter: take the order. ② Grill: tap a free grill, flip the meat when the needle is on ⭐, then take it off on ⭐. ③ Assembly: here the order matters! Stack the ticket’s ingredients from bottom to top (grilled meat included), each dropped right in the middle. ④ Sauce: fill up to the ⭐ line. Then 🛎️ Serve.',
      '① Quầy: nhận gọi món. ② Bếp nướng: chạm vỉ trống, lật thịt khi kim chỉ ⭐, rồi lấy ra ở ⭐. ③ Kẹp bánh: ở đây thứ tự rất quan trọng! Xếp nguyên liệu trên phiếu từ dưới lên (cả thịt nướng), mỗi thứ thả ngay giữa. ④ Nước sốt: rót đến vạch ⭐. Rồi 🛎️ Mang ra.'),
    '<rect x="6" y="6" width="88" height="88" rx="14" fill="#d8f0ff"/><rect x="12" y="52" width="76" height="16" rx="8" fill="#d8a050"/><rect x="14" y="46" width="72" height="7" rx="3" fill="#6ac86a"/><rect x="14" y="40" width="72" height="7" rx="3" fill="#ff9a3a"/><rect x="14" y="34" width="72" height="7" rx="3" fill="#a8683a"/><path d="M12 34q38-22 76 0z" fill="#d8a050"/><path d="M30 28l6-6M48 26l6-6M66 28l6-6" stroke="#b07830" stroke-width="3"/>');
  reg('gateau', ['#ffe0f0', '#e84a8a'], T('Pâtisserie', 'Cake shop', 'Tiệm bánh kem'), T('moule, four, décoration', 'tin, oven, decorating', 'đổ khuôn, nướng, trang trí'),
    HELP('① Comptoir : prends la commande. ② Moule : verse la pâte jusqu’à la ligne ⭐ (petit, moyen ou grand gâteau). ③ Four : touche un four libre et sors le gâteau quand l’aiguille est sur ⭐. ④ Décoration : l’ordre compte ! Empile les crèmes puis les fruits et décorations du ticket, de bas en haut, chacun au centre. Puis 🛎️ Servir.',
      '① Counter: take the order. ② Tin: pour the batter up to the ⭐ line (small, medium or tall cake). ③ Oven: tap a free oven and take the cake out when the needle is on ⭐. ④ Decorating: the order matters! Stack the creams, then the fruit and decorations on the ticket, bottom to top, each in the middle. Then 🛎️ Serve.',
      '① Quầy: nhận gọi món. ② Khuôn bánh: đổ bột đến vạch ⭐ (bánh nhỏ, vừa hoặc cao). ③ Lò nướng: chạm lò trống và lấy bánh ra khi kim chỉ ⭐. ④ Trang trí: thứ tự rất quan trọng! Xếp các lớp kem rồi trái cây và đồ trang trí trên phiếu, từ dưới lên, mỗi thứ ngay giữa. Rồi 🛎️ Mang ra.'),
    '<rect x="6" y="6" width="88" height="88" rx="14" fill="#ffe8f0"/><rect x="18" y="66" width="64" height="16" rx="4" fill="#e8b860"/><rect x="18" y="56" width="64" height="10" rx="4" fill="#ffb0c8"/><rect x="18" y="46" width="64" height="10" rx="4" fill="#fff8e4"/><circle cx="36" cy="40" r="6" fill="#e83a4a"/><circle cx="62" cy="40" r="6" fill="#e83a4a"/><path d="M50 18v22" stroke="#6a6ae8" stroke-width="4"/><path d="M50 8q5 6 0 9q-5-3 0-9z" fill="#ffb83a"/><rect x="12" y="82" width="76" height="4" rx="2" fill="#ccc"/>');
})();
