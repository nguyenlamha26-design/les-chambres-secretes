// Jeux hors ligne, dixième série : la cuisine. Huit petits restaurants qui partagent le même moteur « à stations » :
// comptoir (prise de commande et ticket), cuisson en parallèle avec jauge et cible, dosage (verser jusqu'au trait),
// montage avec de vrais gestes (voir cuisine.js), toujours sur deux plans de travail pour préparer deux commandes à la fois.
// Journées successives, rangs, recettes signature, objectifs, heures de pointe, meubles, fêtes et critique gastronomique.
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
    tBuild: T('Prends un ingrédient : il sert aux deux plats', 'Pick an ingredient: use it on both dishes', 'Cầm nguyên liệu: dùng cho cả hai món'),
    tAlready: T('Cet ingrédient est déjà mis pour le ticket #{n}', 'That ingredient is already on ticket #{n}', 'Phiếu #{n} đã có nguyên liệu này rồi'),
    tOpt: T('Choisis d’abord pour le ticket #{n} : {o}', 'First choose for ticket #{n}: {o}', 'Hãy chọn trước cho phiếu #{n}: {o}'),
    tFree: T('Place libre : prends une 2e commande', 'Free spot: take a 2nd order', 'Còn chỗ: nhận thêm phiếu thứ hai'), undo: T('↶ Enlever', '↶ Remove', '↶ Bỏ ra'),
    vip: T('👑 Client pressé : pourboire double !', '👑 Customer in a hurry: double tip!', '👑 Khách vội: tiền boa gấp đôi!'), rush: T('Heure de pointe ! Pourboires +20 %', 'Rush hour! Tips +20%', 'Giờ cao điểm! Tiền boa +20%'),
    rushDay: T('⚡ Aujourd’hui : heure de pointe, quelques clients arrivent par deux (et attendent un peu plus)', '⚡ Today: rush hour, some customers come in pairs (and wait a little longer)', '⚡ Hôm nay có giờ cao điểm, vài khách đến theo cặp (và chịu chờ lâu hơn)'),
    combo: T('Série ×{n} : pourboire +{p} %', 'Streak ×{n}: tip +{p}%', 'Chuỗi ×{n}: tiền boa +{p}%'), goals: T('Objectifs du jour', 'Today’s goals', 'Mục tiêu hôm nay'), goalOk: T('🎯 Objectif réussi ! +{c} 🪙', '🎯 Goal reached! +{c} 🪙', '🎯 Đạt mục tiêu! +{c} 🪙'),
    gA: T('{n} plats à 85 % ou plus', '{n} dishes at 85% or more', '{n} món đạt từ 85%'), gB: T('Gagner {n} pièces', 'Earn {n} coins', 'Kiếm {n} xu'), gC: T('Série de {n} plats réussis', 'Streak of {n} great dishes', 'Chuỗi {n} món liên tiếp thật ngon'), gD: T('{n} clients servis sans attendre', '{n} customers served without waiting', '{n} khách không phải chờ lâu'),
    deco: T('Meubles et décoration', 'Furniture and decoration', 'Nội thất và trang trí'), walls: T('Couleur des murs', 'Wall colour', 'Màu tường'), sig: T('Recette signature', 'Signature dish', 'Món đặc trưng'),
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
  const TAU = Math.PI * 2, LV = [.35, .6, .85], PL = [.4, .62, .84], RANKS = [0, 250, 700, 1400, 2400, 3800, 5600, 8000];
  const rankOf = xp => { let r = 0; RANKS.forEach((v, i) => { if (xp >= v) r = i; }); return r; };
  const FACES = ['👩', '👨', '👵', '👴', '👧', '🧑', '👱‍♀️', '👦', '🧕', '👨‍🦳', '👩‍🦱', '🧔'], SHIRTS = ['#e8604a', '#4a8ae8', '#3ab87a', '#e8b83a', '#a05ae8', '#e85a9a', '#5ac8d8', '#8a6a4a'];
  const mix = (a, b, f) => a.map((v, i) => Math.round(v + (b[i] - v) * Math.max(0, Math.min(1, f))));
  const cookArr = (it, p) => p < LV[2] ? mix(it.raw, it.mid, p / LV[2]) : mix(it.mid, it.burnt, (p - LV[2]) / .35);
  const cookHex = (it, p) => '#' + cookArr(it, p).map(v => v.toString(16).padStart(2, '0')).join('');
  const sauceR = v => Math.min(1.1, .3 + v * .8);
  const doneCol = (it, p) => `rgb(${p < LV[2] ? mix(it.raw, it.mid, p / LV[2]) : mix(it.mid, it.burnt, (p - LV[2]) / .35)})`;
  const txt = (x, s, px, py, size, col = '#fff', align = 'center', weight = 800, stroke = true) => { x.font = `${weight} ${Math.round(size)}px system-ui, 'Segoe UI', sans-serif`; x.textAlign = align; x.textBaseline = 'middle'; if (stroke) { x.lineWidth = Math.max(3, size / 6); x.strokeStyle = '#000a'; x.strokeText(s, px, py); } x.fillStyle = col; x.fillText(s, px, py); };
  const emo = (x, e, px, py, size) => { x.font = `${Math.round(size)}px Be Vietnam Pro, Segoe UI, system-ui, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(e, px, py); };
  const fit = (x, s, px, py, size, maxW, col, align = 'left', weight = 700) => { x.font = `${weight} ${Math.round(size)}px system-ui, 'Segoe UI', sans-serif`; const w = x.measureText(s).width; txt(x, s, px, py, w > maxW ? size * maxW / w : size, col, align, weight, false); };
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
        ing: [ing('tom', '🦐', T('Crevettes', 'Shrimp', 'Tôm')), ing('thit', '🥓', T('Porc', 'Pork belly', 'Thịt ba chỉ')), ing('gia', '🌱', T('Soja', 'Bean sprouts', 'Giá')), ing('hanhla', '', T('Ciboule', 'Spring onion', 'Hành lá'), 1),
          ing('nam', '🍄', T('Champignons', 'Mushrooms', 'Nấm'), 2), ing('muc', '🦑', T('Calamar', 'Squid', 'Mực'), 3), ing('rau', '🌿', T('Herbes', 'Herbs', 'Rau sống'), 4)],
        fest: [ing('phong', '🥜', T('Cacahuètes', 'Peanuts', 'Đậu phộng')), ing('bap', '🌽', T('Maïs', 'Corn', 'Bắp'))],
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
          ing('dautay', '🍓', T('Fraise', 'Strawberry', 'Dâu tây')), ing('cherry', '🍒', T('Cerises', 'Cherries', 'Anh đào')), ing('kiwi', '🥝', T('Kiwi', 'Kiwi', 'Kiwi'), 1), ing('sao', '⭐', T('Étoile en sucre', 'Sugar star', 'Sao đường'), 2), ing('nen', '🕯️', T('Bougie', 'Candle', 'Nến'), 3)],
        fest: [ing('quyt', '🍊', T('Mandarine', 'Mandarin', 'Quýt')), ing('banhnuong', '🥮', T('Gâteau de lune', 'Mooncake', 'Bánh nướng'))],
        gen(n, pool, fest) { const bands = pool.filter(i => i.band), tops = pool.filter(i => !i.band), nb = Math.max(1, Math.min(3, Math.round(n / 2))), a = [];
          for (let i = 0; i < nb; i++) a.push(bands[Math.floor(Math.random() * bands.length)].id);
          const t = pick(tops, Math.max(1, n - nb)).map(i => i.id); if (fest && Math.random() < .6) t[0] = fest.id; return a.concat(t); } } }
,
    sinhto: { emoji: '🥤', wall: ['#1a7a5a', '#4ac8a0'], sign: 'SINH TỐ',
      seq: ['order', 'cook', 'pour', 'build'],
      st: { order: ['🧾', T('Comptoir', 'Counter', 'Quầy')], cook: ['🌀', T('Mixeurs', 'Blenders', 'Máy xay')], pour: ['🥤', T('Verre', 'Glass', 'Rót ly')], build: ['🍓', T('Garniture', 'Toppings', 'Trang trí')] },
      cook: { kind: 'blender', flip: false, time: 13, levels: [T('Avec morceaux', 'Chunky', 'Còn miếng'), T('Onctueux', 'Smooth', 'Mịn'), T('Très lisse', 'Silky', 'Thật mịn')],
        items: [cookIt('xoai', '🥭', T('Mangue', 'Mango', 'Xoài'), 0, [255, 176, 20], [255, 196, 70], [250, 232, 176]), cookIt('dau', '🍓', T('Fraise-banane', 'Strawberry-banana', 'Dâu chuối'), 0, [214, 40, 60], [240, 120, 140], [252, 208, 214]),
          cookIt('bo', '🥑', T('Avocat', 'Avocado', 'Bơ'), 1, [110, 160, 50], [170, 200, 100], [222, 232, 190]), cookIt('mang', '🫐', T('Fruits rouges', 'Berries', 'Việt quất'), 3, [70, 40, 120], [140, 90, 170], [214, 196, 232])] },
      pour: { kind: 'glass', col: '#ffc84a', tool: 'jar', colOf: tk => cookHex(tk.cook.it, tk.ck[0]), levels: [T('Demi-verre', 'Half a glass', 'Nửa ly'), T('Trois quarts', 'Three quarters', 'Ba phần tư'), T('Verre plein', 'Full glass', 'Đầy ly')] },
      build: { kind: 'glass', ordered: false, cookAs: 'none',
        ing: [ing('kvani', '', T('Chantilly', 'Whipped cream', 'Kem tươi')), ing('dautay', '', T('Fraise', 'Strawberry', 'Dâu tây')), ing('chuoi', '', T('Banane', 'Banana', 'Chuối')), ing('bacha', '', T('Menthe', 'Mint', 'Bạc hà')),
          ing('xoaid', '', T('Dés de mangue', 'Mango cubes', 'Xoài hạt lựu'), 1), ing('viet', '', T('Myrtilles', 'Blueberries', 'Việt quất'), 2), ing('kiwi', '', T('Kiwi', 'Kiwi', 'Kiwi'), 2), ing('straw', '', T('Paille', 'Straw', 'Ống hút'), 3)],
        fest: [ing('quyt', '', T('Mandarine', 'Mandarin', 'Quýt')), ing('buoi', '', T('Pomelo', 'Pomelo', 'Bưởi'))],
        gen(n, pool, fest) { const a = pick(pool, Math.min(pool.length, n)).map(i => i.id); if (fest && Math.random() < .6) a[0] = fest.id; return pick(a, a.length); } } },
    pizza: { emoji: '🍕', wall: ['#6a2a1a', '#d8603a'], sign: 'PIZZERIA',
      seq: ['order', 'pour', 'build', 'cook'],
      st: { order: ['🧾', T('Comptoir', 'Counter', 'Quầy')], pour: ['🥫', T('Sauce', 'Sauce', 'Phết sốt')], build: ['🧀', T('Garniture', 'Toppings', 'Rắc nhân')], cook: ['🔥', T('Four', 'Oven', 'Lò nướng')] },
      cook: { kind: 'oven', flip: false, flat: true, dressed: true, time: 18, levels: [T('Moelleuse', 'Soft', 'Mềm'), T('Dorée', 'Golden', 'Vàng giòn'), T('Bien cuite', 'Well baked', 'Nướng kỹ')],
        items: [cookIt('fine', '🍕', T('Pâte fine', 'Thin crust', 'Đế mỏng'), 0, [246, 232, 200], [232, 170, 80], [70, 45, 25]), cookIt('epaisse', '🍕', T('Pâte épaisse', 'Thick crust', 'Đế dày'), 1, [250, 238, 210], [222, 160, 70], [60, 40, 20])] },
      pour: { kind: 'dough', col: '#d83a26', tool: 'ladle', levels: [T('Peu de sauce', 'A little sauce', 'Ít sốt'), T('Sauce normale', 'Normal sauce', 'Sốt vừa'), T('Beaucoup de sauce', 'Lots of sauce', 'Nhiều sốt')] },
      build: { kind: 'pizza', ordered: false, cookAs: 'base',
        ing: [ing('mozza', '', T('Mozzarella', 'Mozzarella', 'Phô mai mozzarella')), ing('tomate', '', T('Tomate', 'Tomato', 'Cà chua')), ing('basilic', '', T('Basilic', 'Basil', 'Húng quế')), ing('peperoni', '', T('Pepperoni', 'Pepperoni', 'Xúc xích cay')),
          ing('nam', '', T('Champignons', 'Mushrooms', 'Nấm'), 1), ing('olive', '', T('Olives', 'Olives', 'Ô liu'), 1), ing('poivron', '', T('Poivron', 'Pepper', 'Ớt chuông'), 2), ing('ananas', '', T('Ananas', 'Pineapple', 'Thơm'), 3), ing('bap', '', T('Maïs', 'Corn', 'Bắp'), 3)],
        fest: [ing('lap', '', T('Saucisse chinoise', 'Chinese sausage', 'Lạp xưởng')), ing('trung', '', T('Œuf', 'Egg', 'Trứng'))],
        gen(n, pool, fest) { const a = pick(pool, Math.min(pool.length, n)).map(i => i.id); if (fest && Math.random() < .6) a[0] = fest.id; return pick(a, a.length); } } },
    tanghulu: { emoji: '🍡', wall: ['#8a1a2a', '#e8505a'], sign: 'KẸO HỒ LÔ',
      seq: ['order', 'cook', 'build', 'pour'],
      st: { order: ['🧾', T('Comptoir', 'Counter', 'Quầy')], cook: ['🍯', T('Sirop', 'Syrup', 'Nấu đường')], build: ['🍡', T('Brochette', 'Skewer', 'Xiên trái cây')], pour: ['🍵', T('Thé', 'Tea', 'Trà')] },
      cook: { kind: 'pot', flip: false, time: 14, liquid: s2 => s2 ? cookHex(s2.tk.cook.it, s2.p) : '#f4ecd4', levels: [T('Brillant', 'Glossy', 'Bóng'), T('Croquant', 'Crunchy', 'Giòn'), T('Ambré', 'Amber', 'Vàng sậm')],
        items: [cookIt('duong', '🍬', T('Sirop de sucre', 'Sugar syrup', 'Nước đường'), 0, [250, 246, 232], [246, 196, 84], [110, 50, 18]), cookIt('mat', '🍯', T('Sirop au miel', 'Honey syrup', 'Đường mật ong'), 2, [255, 238, 186], [232, 156, 44], [92, 40, 14])] },
      pour: { kind: 'cup', col: '#c89a50', tool: 'pot', levels: [T('Un fond', 'A little', 'Một chút'), T('Normal', 'Normal', 'Vừa'), T('Plein', 'Full', 'Đầy chén')] },
      build: { kind: 'stick', ordered: true, cookAs: 'none',
        ing: [ing('sontra', '', T('Baie d’aubépine', 'Hawthorn berry', 'Sơn tra')), ing('dautay', '', T('Fraise', 'Strawberry', 'Dâu tây')), ing('nho', '', T('Raisin', 'Grape', 'Nho')), ing('cachua', '', T('Tomate cerise', 'Cherry tomato', 'Cà chua bi')),
          ing('kiwi', '', T('Kiwi', 'Kiwi', 'Kiwi'), 1), ing('viet', '', T('Myrtilles', 'Blueberries', 'Việt quất'), 2), ing('chuoi', '', T('Banane', 'Banana', 'Chuối'), 3)],
        fest: [ing('quyt', '', T('Mandarine', 'Mandarin', 'Quýt')), ing('buoi', '', T('Pomelo', 'Pomelo', 'Bưởi'))],
        gen(n, pool, fest) { const a = Array.from({ length: Math.min(6, n) }, () => pool[Math.floor(Math.random() * pool.length)].id); if (fest && Math.random() < .6) a[a.length - 1] = fest.id; return a; } } },
    che: { emoji: '🍧', wall: ['#4a2a6a', '#a86ad8'], sign: 'QUÁN CHÈ',
      seq: ['order', 'cook', 'build', 'pour'],
      st: { order: ['🧾', T('Comptoir', 'Counter', 'Quầy')], cook: ['🫘', T('Marmites', 'Pots', 'Nồi chè')], build: ['🍧', T('Verre', 'Glass', 'Xếp ly')], pour: ['🥥', T('Lait de coco', 'Coconut milk', 'Nước cốt dừa')] },
      cook: { kind: 'pot', flip: false, time: 18, liquid: s2 => s2 ? '#d8b8a0' : '#efe2d2', levels: [T('Fermes', 'Firm', 'Còn cứng'), T('Tendres', 'Tender', 'Mềm'), T('Fondants', 'Melting', 'Nhừ')],
        items: [cookIt('dodo', '🫘', T('Haricots rouges', 'Red beans', 'Đậu đỏ'), 0, [200, 120, 110], [150, 46, 44], [60, 20, 18]), cookIt('khoai', '🍠', T('Taro', 'Taro', 'Khoai môn'), 1, [232, 214, 232], [180, 140, 205], [84, 54, 76]),
          cookIt('sen', '🪷', T('Graines de lotus', 'Lotus seeds', 'Hạt sen'), 2, [250, 246, 226], [238, 216, 166], [120, 90, 50])] },
      pour: { kind: 'cup', col: '#fbf4e2', tool: 'pot', levels: [T('Un filet', 'A drizzle', 'Một chút'), T('Normal', 'Normal', 'Vừa'), T('Généreux', 'Generous', 'Nhiều')] },
      build: { kind: 'glass', ordered: true, cookAs: 'item',
        ing: [ing('dauxanh', '', T('Purée de haricots mungo', 'Mung bean paste', 'Đậu xanh'), 0, '#f2d060', true), ing('thach', '', T('Gelée au pandan', 'Pandan jelly', 'Thạch lá dứa'), 0, '#5ac86a', true), ing('da', '', T('Glace pilée', 'Crushed ice', 'Đá bào'), 0, '#eaf6ff', true),
          ing('tranchau', '', T('Perles de tapioca', 'Tapioca pearls', 'Trân châu'), 1, '#3a2a20', true), ing('cuidua', '', T('Noix de coco râpée', 'Coconut strips', 'Cơm dừa'), 2, '#fffaf0', true), ing('mit', '', T('Jacquier', 'Jackfruit', 'Mít'), 3, '#ffc83a', true)],
        fest: [ing('phong', '', T('Cacahuètes', 'Peanuts', 'Đậu phộng'), 0, '#d8a86a', true), ing('buoi', '', T('Pomelo', 'Pomelo', 'Bưởi'), 0, '#ffb0a0', true)],
        gen(n, pool, fest) { const a = pick(pool, Math.min(pool.length, n - 1)).map(i => i.id); if (fest && Math.random() < .6) a[a.length - 1] = fest.id; a.splice(Math.floor(Math.random() * 2), 0, 'CK'); return a; } } },
    bingsu: { emoji: '🍧', wall: ['#2a6a9a', '#8ad0ea'], sign: 'BINGSU',
      seq: ['order', 'cook', 'build', 'pour'],
      st: { order: ['🧾', T('Comptoir', 'Counter', 'Quầy')], cook: ['🫘', T('Casseroles', 'Saucepans', 'Nồi mứt')], build: ['🍧', T('Montagne de glace', 'Ice mountain', 'Trang trí đá bào')], pour: ['🥛', T('Lait concentré', 'Condensed milk', 'Sữa đặc')] },
      cook: { kind: 'pot', flip: false, time: 16, liquid: s2 => s2 ? cookHex(s2.tk.cook.it, s2.p) : '#f2e6da', levels: [T('Léger', 'Light', 'Loãng'), T('Sirupeux', 'Syrupy', 'Sánh'), T('Confit', 'Candied', 'Đặc dẻo')],
        items: [cookIt('dodo', '🫘', T('Haricots rouges sucrés', 'Sweet red beans', 'Đậu đỏ ngào đường'), 0, [206, 128, 118], [140, 44, 44], [58, 20, 18]), cookIt('mxoai', '🥭', T('Compote de mangue', 'Mango compote', 'Mứt xoài'), 0, [255, 214, 110], [255, 166, 30], [130, 70, 16]), cookIt('mdau', '🍓', T('Compote de fraises', 'Strawberry compote', 'Mứt dâu'), 1, [255, 150, 160], [220, 40, 66], [96, 14, 28])] },
      pour: { kind: 'cup', col: '#fff3d6', tool: 'pot', levels: [T('Un filet', 'A drizzle', 'Một chút'), T('Normal', 'Normal', 'Vừa'), T('Coulant partout', 'Dripping all over', 'Chảy tràn')] },
      build: { kind: 'bowl', ordered: false, cookAs: 'item',
        ing: [ing('dautay', '', T('Fraises', 'Strawberries', 'Dâu tây')), ing('xoaid', '', T('Dés de mangue', 'Mango cubes', 'Xoài hạt lựu')), ing('mochi', '', T('Mochis au soja grillé', 'Toasted-soy mochi', 'Bánh dẻo mochi')), ing('hanhnhan', '', T('Amandes effilées', 'Flaked almonds', 'Hạnh nhân lát')),
          ing('kem', '', T('Boule de glace', 'Ice-cream scoop', 'Viên kem')), ing('banhquy', '', T('Biscuits au cacao', 'Cocoa cookies', 'Bánh quy ca cao'), 1), ing('bacha', '', T('Menthe', 'Mint', 'Bạc hà'), 1), ing('viet', '', T('Myrtilles', 'Blueberries', 'Việt quất'), 2), ing('kiwi', '', T('Kiwi', 'Kiwi', 'Kiwi'), 2), ing('tranchau', '', T('Perles de tapioca', 'Tapioca pearls', 'Trân châu'), 3)],
        fest: [ing('quyt', '', T('Mandarine', 'Mandarin', 'Quýt')), ing('phong', '', T('Cacahuètes', 'Peanuts', 'Đậu phộng'))],
        gen(n, pool, fest) { const a = pick(pool, Math.min(pool.length, n - 1)).map(i => i.id); if (fest && Math.random() < .6) a[0] = fest.id; a.push('CK'); return pick(a, a.length); } } },
    tokbokki: { emoji: '🍢', wall: ['#8a1a1a', '#e86a3a'], sign: 'TOKBOKKI',
      seq: ['order', 'cook', 'build', 'pour'],
      st: { order: ['🧾', T('Comptoir', 'Counter', 'Quầy')], cook: ['🍲', T('Marmites', 'Pots', 'Nồi bánh gạo')], build: ['🍢', T('Garniture', 'Toppings', 'Thêm topping')], pour: ['🥄', T('Sauce', 'Sauce', 'Chan sốt')] },
      cook: { kind: 'pot', flip: false, time: 17, liquid: s2 => s2 ? ['#ec7a3a', '#d02a14', '#f2a084'][s2.tk.optv || 0] : '#e8c8a8', levels: [T('Fermes', 'Firm', 'Dai'), T('Moelleux', 'Chewy', 'Dẻo'), T('Fondants', 'Very soft', 'Mềm nhừ')],
        items: [cookIt('gao', '🍡', T('Gâteaux de riz', 'Rice cakes', 'Bánh gạo'), 0, [252, 248, 238], [246, 206, 164], [150, 82, 40]), cookIt('pmg', '🧀', T('Gâteaux de riz au fromage', 'Cheese-filled rice cakes', 'Bánh gạo phô mai'), 1, [255, 246, 214], [250, 206, 120], [156, 92, 34]), cookIt('khoai', '🍠', T('Gâteaux à la patate douce', 'Sweet-potato rice cakes', 'Bánh gạo khoai lang'), 3, [238, 214, 238], [206, 150, 186], [104, 52, 74])] },
      pour: { kind: 'bowl', col: '#d02a14', colOf: tk => ['#ec7a3a', '#d02a14', '#f2a084'][tk.optv == null ? tk.opt : tk.optv], tool: '🥄', levels: [T('Peu de sauce', 'A little sauce', 'Ít sốt'), T('Sauce normale', 'Normal sauce', 'Sốt vừa'), T('Bien nappé', 'Extra saucy', 'Ngập sốt')] },
      build: { kind: 'bowl', ordered: false, cookAs: 'base',
        ing: [ing('chaca', '', T('Galette de poisson', 'Fish cake', 'Chả cá')), ing('trungq', '', T('Œuf', 'Egg', 'Trứng')), ing('hanhla', '', T('Ciboule', 'Spring onion', 'Hành lá')), ing('me', '', T('Sésame', 'Sesame', 'Mè rang')), ing('mozza', '', T('Fromage râpé', 'Grated cheese', 'Phô mai bào')),
          ing('xucxich', '', T('Saucisses', 'Sausages', 'Xúc xích'), 1), ing('hacao', '', T('Raviolis frits', 'Fried dumplings', 'Há cảo chiên'), 1), ing('rong', '', T('Rouleaux d’algue', 'Seaweed rolls', 'Rong biển cuộn'), 2), ing('mi', '', T('Nouilles instantanées', 'Instant noodles', 'Mì gói'), 3), ing('ot', '', T('Piment', 'Chilli', 'Ớt'), 4)],
        fest: [ing('nam', '', T('Champignons', 'Mushrooms', 'Nấm')), ing('bap', '', T('Maïs', 'Corn', 'Bắp'))],
        gen(n, pool, fest) { const a = pick(pool, Math.min(pool.length, n)).map(i => i.id); if (fest && Math.random() < .6) a[0] = fest.id; return pick(a, a.length); } } },
    canhga: { emoji: '🍗', wall: ['#7a3a12', '#f0a03a'], sign: 'CÁNH GÀ',
      seq: ['order', 'cook', 'build', 'pour'],
      st: { order: ['🧾', T('Comptoir', 'Counter', 'Quầy')], cook: ['🍗', T('Friteuses', 'Fryers', 'Chảo chiên')], build: ['🧂', T('Garniture', 'Toppings', 'Rắc topping')], pour: ['🥣', T('Sauce à tremper', 'Dip', 'Sốt chấm')] },
      cook: { kind: 'fry', flip: true, time: 13, levels: [T('Doré', 'Golden', 'Vàng'), T('Croustillant', 'Crispy', 'Giòn'), T('Extra croustillant', 'Extra crispy', 'Giòn rụm')],
        items: [cookIt('canh', '🍗', T('Ailes', 'Wings', 'Cánh gà'), 0, [250, 226, 196], [214, 132, 46], [74, 40, 20]), cookIt('dui', '🍗', T('Pilons', 'Drumsticks', 'Đùi tỏi gà'), 0, [250, 222, 190], [206, 122, 42], [70, 38, 20]), cookIt('vien', '🍗', T('Bouchées sans os', 'Boneless bites', 'Gà viên không xương'), 2, [252, 232, 200], [226, 152, 56], [82, 46, 22])] },
      pour: { kind: 'cup', col: '#fdf3da', tool: 'pot', levels: [T('Un fond', 'A little', 'Một chút'), T('Normal', 'Normal', 'Vừa'), T('Plein', 'Full', 'Đầy chén')] },
      build: { kind: 'plate', ordered: false, cookAs: 'base',
        ing: [ing('me', '', T('Sésame', 'Sesame', 'Mè rang')), ing('hanhla', '', T('Ciboule', 'Spring onion', 'Hành lá')), ing('cucai', '', T('Radis mariné', 'Pickled radish', 'Củ cải muối')), ing('khoait', '', T('Frites', 'Chips', 'Khoai tây chiên')), ing('phong', '', T('Cacahuètes', 'Peanuts', 'Đậu phộng')),
          ing('toi', '', T('Ail frit', 'Fried garlic', 'Tỏi phi'), 1), ing('ot', '', T('Piment', 'Chilli', 'Ớt'), 1), ing('carotq', '', T('Bâtonnets de carotte', 'Carrot sticks', 'Cà rốt que'), 2), ing('botpm', '', T('Poudre de fromage', 'Cheese powder', 'Bột phô mai'), 3), ing('chanh', '', T('Citron vert', 'Lime', 'Chanh'), 4)],
        fest: [ing('bap', '', T('Maïs', 'Corn', 'Bắp')), ing('nam', '', T('Champignons', 'Mushrooms', 'Nấm'))],
        gen(n, pool, fest) { const a = pick(pool, Math.min(pool.length, n)).map(i => i.id); if (fest && Math.random() < .6) a[0] = fest.id; return pick(a, a.length); } } },
    comtam: { emoji: '🍛', wall: ['#2f6a4c', '#a8cfa0'], sign: 'CƠM TẤM',
      seq: ['order', 'cook', 'build', 'pour'],
      st: { order: ['🧾', T('Comptoir', 'Counter', 'Quầy')], cook: ['🔥', T('Gril', 'Grill', 'Bếp nướng')], build: ['🍳', T('Assiette', 'Plate', 'Bày đĩa')], pour: ['🥣', T('Sauce de poisson', 'Fish sauce', 'Nước mắm')] },
      cook: { kind: 'grill', flip: true, time: 14, levels: [T('Juteux', 'Juicy', 'Mọng nước'), T('Bien grillé', 'Well grilled', 'Vàng đều'), T('Caramélisé', 'Caramelised', 'Cháy cạnh')],
        items: [cookIt('suon', '🥩', T('Côtelettes de porc', 'Pork chops', 'Sườn nướng'), 0, [244, 178, 164], [178, 96, 44], [64, 32, 20]), cookIt('ga', '🍗', T('Poulet à la citronnelle', 'Lemongrass chicken', 'Gà nướng sả'), 0, [250, 218, 184], [214, 142, 62], [78, 44, 22]), cookIt('nem', '🍢', T('Saucisses grillées', 'Grilled pork rolls', 'Nem nướng'), 2, [248, 170, 156], [196, 90, 54], [72, 30, 20])] },
      pour: { kind: 'cup', col: '#c9782c', tool: 'pot', levels: [T('Un fond', 'A little', 'Một chút'), T('Normal', 'Normal', 'Vừa'), T('Plein', 'Full', 'Đầy chén')] },
      build: { kind: 'plate', ordered: false, cookAs: 'item',
        ing: [ing('trung', '', T('Œuf au plat', 'Fried egg', 'Trứng ốp la')), ing('bi', '', T('Couenne effilochée', 'Shredded pork skin', 'Bì')), ing('dua', '', T('Concombre', 'Cucumber', 'Dưa leo')), ing('chua', '', T('Légumes marinés', 'Pickled vegetables', 'Đồ chua')), ing('hanhla', '', T('Ciboule à l’huile', 'Spring onion oil', 'Mỡ hành')),
          ing('chatr', '', T('Pain de porc aux œufs', 'Steamed egg meatloaf', 'Chả trứng'), 1), ing('tomate', '', T('Tomates', 'Tomatoes', 'Cà chua'), 1), ing('hanhphi', '', T('Échalotes frites', 'Fried shallots', 'Hành phi'), 2), ing('lap', '', T('Saucisse sucrée', 'Sweet sausage', 'Lạp xưởng'), 3), ing('ot', '', T('Piment', 'Chilli', 'Ớt'), 4)],
        fest: [ing('tom', '', T('Crevettes', 'Prawns', 'Tôm')), ing('nam', '', T('Champignons', 'Mushrooms', 'Nấm'))],
        gen(n, pool, fest) { const a = pick(pool, Math.min(pool.length, n - 1)).map(i => i.id); if (fest && Math.random() < .6) a[0] = fest.id; return ['CK'].concat(pick(a, a.length)); } } },
    donut: { emoji: '🍩', wall: ['#d86a9a', '#ffd0e0'], sign: 'DONUT',
      seq: ['order', 'cook', 'build', 'pour'],
      st: { order: ['🧾', T('Comptoir', 'Counter', 'Quầy')], cook: ['🍩', T('Friteuses', 'Fryers', 'Chảo chiên')], build: ['🎀', T('Décoration', 'Decorating', 'Trang trí')], pour: ['🍫', T('Filet de chocolat', 'Chocolate drizzle', 'Rưới sô-cô-la')] },
      cook: { kind: 'fry', flip: true, time: 13, levels: [T('Moelleux', 'Soft', 'Mềm xốp'), T('Doré', 'Golden', 'Vàng ươm'), T('Croustillant', 'Crispy', 'Giòn')],
        items: [cookIt('vani', '🍩', T('Pâte à la vanille', 'Vanilla dough', 'Bột vani'), 0, [255, 238, 206], [232, 166, 82], [94, 50, 22]), cookIt('choco', '🍩', T('Pâte au chocolat', 'Chocolate dough', 'Bột sô-cô-la'), 1, [176, 130, 104], [124, 74, 48], [44, 24, 18]), cookIt('khoai', '🍩', T('Pâte à l’igname violette', 'Purple yam dough', 'Bột khoai tím'), 2, [226, 200, 240], [170, 120, 200], [74, 44, 80])] },
      pour: { kind: 'drizzle', col: '#4e2414', colOf: tk => tk.build.includes('gcho') ? '#fff1d6' : '#4e2414', tool: '🍫', levels: [T('Quelques traits', 'A few lines', 'Vài đường'), T('Normal', 'Normal', 'Vừa'), T('Partout', 'All over', 'Phủ khắp')] },
      build: { kind: 'plate', ordered: false, cookAs: 'base',
        ing: [ing('gdau', '', T('Glaçage fraise', 'Strawberry glaze', 'Lớp phủ dâu')), ing('gcho', '', T('Glaçage chocolat', 'Chocolate glaze', 'Lớp phủ sô-cô-la')), ing('vermi', '', T('Vermicelles de couleur', 'Rainbow sprinkles', 'Cốm màu')), ing('mats', '', T('Yeux en sucre', 'Sugar eyes', 'Mắt kẹo')), ing('oreil', '', T('Oreilles en biscuit', 'Biscuit ears', 'Tai bánh quy')), ing('hanhnhan', '', T('Amandes effilées', 'Flaked almonds', 'Hạnh nhân lát')),
          ing('gxoai', '', T('Glaçage mangue', 'Mango glaze', 'Lớp phủ xoài'), 1), ing('guimau', '', T('Guimauves', 'Marshmallows', 'Kẹo dẻo')), ing('dautay', '', T('Fraises', 'Strawberries', 'Dâu tây'), 1), ing('gtra', '', T('Glaçage matcha', 'Matcha glaze', 'Lớp phủ trà xanh'), 2), ing('sao', '', T('Étoiles en sucre', 'Sugar stars', 'Sao đường'), 2), ing('gviet', '', T('Glaçage myrtille', 'Blueberry glaze', 'Lớp phủ việt quất'), 3), ing('banhquy', '', T('Biscuits au cacao', 'Cocoa cookies', 'Bánh quy ca cao'), 3)],
        fest: [ing('cherry', '', T('Cerises', 'Cherries', 'Anh đào')), ing('cuidua', '', T('Noix de coco râpée', 'Coconut strips', 'Cơm dừa'))],
        gen(n, pool, fest) { const g = pick(pool.filter(i => i.id[0] === 'g' && i.id !== 'guimau'), 1)[0].id, a = pick(pool.filter(i => i.id[0] !== 'g' || i.id === 'guimau'), Math.max(1, Math.min(4, n - 1))).map(i => i.id); if (fest && Math.random() < .6) a[0] = fest.id; return [g].concat(a); } } }
  };

  // Dessin de chaque aliment cuit selon le restaurant
  const CD = { quanpho: ['pbo', 'pga'], banhxeo: ['crepe', 'crepe'], banhmi: ['skewer', 'skewer', 'egg'], gateau: ['sponge', 'sponge', 'sponge'], sinhto: ['smoo', 'smoo', 'smoo', 'smoo'], pizza: ['pizza', 'pizza'], tanghulu: ['syrup', 'syrup'], che: ['beans', 'beans', 'beans'], bingsu: ['beans', 'compote', 'compote'], tokbokki: ['tteok', 'tteok', 'tteok'], canhga: ['aile', 'pilon', 'bouchee'], comtam: ['cote', 'pga', 'nem'], donut: ['beignet', 'beignet', 'beignet'] };
  for (const k2 in CD) R[k2].cook.items.forEach((it, i) => { it.d = CD[k2][i]; });

  // ================= Dessins (tout est tracé à la main sur le canevas) =================
  const W = 1280, H = 720, TW = 232, TX = W - 70 - TW, SC = 470;
  const ell = (g, cx, cy, rx, ry, col, rot = 0) => { g.fillStyle = col; g.beginPath(); g.ellipse(cx, cy, Math.max(.1, rx), Math.max(.1, ry), rot, 0, TAU); g.fill(); };
  const circ = (g, cx, cy, r, col) => ell(g, cx, cy, r, r, col);
  const box = (g, a, b, w, h, r, col) => { g.fillStyle = col; g.beginPath(); g.roundRect(a, b, w, h, r); g.fill(); };
  const line = (g, pts, col, lw) => { g.strokeStyle = col; g.lineWidth = lw; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); pts.forEach(([a, b], i) => i ? g.lineTo(a, b) : g.moveTo(a, b)); g.stroke(); };
  const shade = (hex, f) => { const n = parseInt(hex.slice(1, 7), 16), c = [n >> 16, n >> 8 & 255, n & 255], t = f < 0 ? 0 : 255, p = Math.abs(f); return `rgb(${c.map(v => Math.round(v + (t - v) * p)).join(',')})`; };
  const leaf = (g, px, py, len, wid, ang, col) => { g.save(); g.translate(px, py); g.rotate(ang); g.fillStyle = col; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(len * .5, -wid, len, 0); g.quadraticCurveTo(len * .5, wid, 0, 0); g.fill(); g.strokeStyle = '#ffffff50'; g.lineWidth = Math.max(1, wid * .14); g.beginPath(); g.moveTo(len * .1, 0); g.lineTo(len * .85, 0); g.stroke(); g.restore(); };
  const gloss = (g, cx, cy, rx, ry) => ell(g, cx, cy, rx, ry, '#ffffff55', -.5);
  const FOOD = {
    rau: (g, s) => { line(g, [[0, s * .45], [-s * .04, 0], [s * .04, -s * .4]], '#2f6a22', s * .05); [[.25, -2.5], [.18, -.6], [0, -2.7], [-.08, -.45], [-.28, -1.9], [-.3, -1.2]].forEach(([b, r], i) => leaf(g, 0, b * s, s * (.38 - i * .03), s * .15, r, i % 2 ? '#3fa040' : '#2f8a34')); },
    ngo: (g, s) => { line(g, [[0, s * .45], [0, -s * .1]], '#3a7a2a', s * .04); [[-.18, -.05], [.18, -.1], [0, -.3], [-.22, -.32], [.2, -.34], [0, .12]].forEach(([a, b], i) => { for (let j = 0; j < 3; j++) circ(g, (a + Math.cos(j * 2.1) * .07) * s, (b + Math.sin(j * 2.1) * .07) * s, s * .08, i % 2 ? '#4ab04a' : '#3a983a'); }); },
    gia: (g, s) => { for (let i = 0; i < 6; i++) { const a = (i - 2.5) * .22, x0 = (i - 2.5) * s * .1; g.strokeStyle = '#f6f2de'; g.lineWidth = s * .06; g.lineCap = 'round'; g.beginPath(); g.moveTo(x0, s * .4); g.quadraticCurveTo(x0 + s * .15 * Math.sin(a * 3), 0, x0 + Math.sin(a) * s * .3, -s * .3); g.stroke(); ell(g, x0 + Math.sin(a) * s * .3, -s * .34, s * .055, s * .075, '#d0dc78', a); } },
    chanh: (g, s) => { g.beginPath(); g.arc(0, -s * .12, s * .44, 0, Math.PI); g.closePath(); g.fillStyle = '#3a8a2a'; g.fill(); g.beginPath(); g.arc(0, -s * .12, s * .37, 0, Math.PI); g.closePath(); g.fillStyle = '#c8f08a'; g.fill(); for (let i = 1; i < 5; i++) { const a = i * Math.PI / 5; line(g, [[0, -s * .12], [Math.cos(a) * s * .34, -s * .12 + Math.sin(a) * s * .34]], '#f4ffe0', s * .03); } circ(g, 0, -s * .12, s * .04, '#f4ffe0'); },
    hanh: (g, s) => { [[-.15, .05], [.16, -.06], [0, .14]].forEach(([a, b]) => { g.strokeStyle = '#a86ab8'; g.lineWidth = s * .07; g.beginPath(); g.ellipse(a * s, b * s, s * .2, s * .16, 0, 0, TAU); g.stroke(); g.strokeStyle = '#f2e6f6'; g.lineWidth = s * .035; g.beginPath(); g.ellipse(a * s, b * s, s * .12, s * .09, 0, 0, TAU); g.stroke(); }); },
    hanhla: (g, s) => { [[-.2, -.1, 1], [.05, -.2, 0], [.22, .05, 1], [-.05, .16, 1], [.2, -.3, 0], [-.25, .2, 0]].forEach(([a, b, gr]) => { g.strokeStyle = gr ? '#4ab83a' : '#e8f4d8'; g.lineWidth = s * .05; g.beginPath(); g.arc(a * s, b * s, s * .09, 0, TAU); g.stroke(); }); },
    ot: (g, s) => { g.fillStyle = '#d8281a'; g.beginPath(); g.moveTo(-s * .38, -s * .16); g.quadraticCurveTo(s * .1, -s * .28, s * .4, s * .28); g.quadraticCurveTo(s * .02, s * .02, -s * .38, s * .04); g.closePath(); g.fill(); line(g, [[-s * .25, -s * .12], [s * .1, -s * .14]], '#ff8a7a', s * .04); box(g, -s * .46, -s * .12, s * .1, s * .14, s * .03, '#3a8a2a'); line(g, [[-s * .44, -s * .08], [-s * .5, -s * .25]], '#3a8a2a', s * .04); },
    vien: (g, s) => { [[-.18, .08], [.18, .1], [0, -.14]].forEach(([a, b]) => { circ(g, a * s, b * s, s * .2, '#7a4a2a'); circ(g, a * s - s * .02, b * s + s * .02, s * .17, '#8a5a36'); gloss(g, a * s - s * .07, b * s - s * .07, s * .06, s * .035); }); },
    quay: (g, s) => { g.save(); g.rotate(-.5); [-1, 1].forEach(d => { box(g, -s * .45, d * s * .1 - s * .1, s * .9, s * .2, s * .1, '#e0a040'); for (let i = 0; i < 4; i++) ell(g, -s * .3 + i * s * .2, d * s * .1, s * .08, s * .05, '#f0c060'); }); g.restore(); },
    carot: (g, s) => { for (let i = 0; i < 5; i++) { const a = i * TAU / 5 - Math.PI / 2; ell(g, Math.cos(a) * s * .2, Math.sin(a) * s * .2, s * .17, s * .12, '#ff8a2a', a); } circ(g, 0, 0, s * .13, '#ffb060'); circ(g, 0, 0, s * .06, '#ff8a2a'); },
    trung: (g, s) => { ell(g, 0, 0, s * .36, s * .28, '#fbfaf2'); circ(g, 0, s * .02, s * .16, '#ffc030'); gloss(g, -s * .15, -s * .1, s * .08, s * .04); },
    tom: (g, s) => { for (let i = 0; i < 6; i++) { const a = Math.PI * .15 + i * .36; ell(g, Math.cos(a) * s * .24, Math.sin(a) * s * .24 - s * .05, s * .13 - i * s * .01, s * .1, i % 2 ? '#ff8a6a' : '#ff9e82', a + Math.PI / 2); } const ta = Math.PI * .15 + 6 * .36; for (let j = -1; j <= 1; j++) ell(g, Math.cos(ta) * s * .24 + j * s * .05, Math.sin(ta) * s * .24 - s * .02, s * .05, s * .12, '#ff7050', j * .5); circ(g, s * .22, -s * .02, s * .03, '#2a1a10'); line(g, [[s * .26, -s * .02], [s * .45, -s * .3]], '#ff7050', s * .015); },
    thit: (g, s) => { g.save(); g.rotate(-.2); const lay = [['#8a4a2a', .05], ['#fff4ea', .07], ['#e8908a', .1], ['#fff4ea', .05], ['#e8908a', .08]]; let y = -s * .18; lay.forEach(([c, h]) => { box(g, -s * .42, y, s * .84, h * s + 1, s * .03, c); y += h * s; }); g.restore(); },
    nam: (g, s) => { box(g, -s * .1, -s * .02, s * .2, s * .34, s * .08, '#f0e4cc'); g.fillStyle = '#8a5a3a'; g.beginPath(); g.ellipse(0, -s * .02, s * .4, s * .3, 0, Math.PI, 0); g.fill(); [[-.18, -.14], [.1, -.2], [.22, -.08]].forEach(([a, b]) => ell(g, a * s, b * s, s * .05, s * .035, '#b88a6a')); },
    muc: (g, s) => { [[-.16, -.08], [.16, -.05], [0, .16]].forEach(([a, b]) => { g.strokeStyle = '#f6ece6'; g.lineWidth = s * .09; g.beginPath(); g.ellipse(a * s, b * s, s * .16, s * .13, 0, 0, TAU); g.stroke(); for (let j = 0; j < 4; j++) circ(g, a * s + Math.cos(j * 1.6) * s * .16, b * s + Math.sin(j * 1.6) * s * .13, s * .015, '#a85a8a'); }); },
    phong: (g, s) => { [[-.2, -.1, .3], [.15, -.15, -.4], [0, .12, .1], [.25, .12, .7], [-.22, .2, -.2]].forEach(([a, b, r]) => { ell(g, a * s, b * s, s * .13, s * .08, '#d8a86a', r); ell(g, a * s, b * s, s * .03, s * .07, '#c08850', r); }); },
    bap: (g, s) => { ell(g, 0, 0, s * .4, s * .28, '#f0c020'); for (let i = -3; i <= 3; i++) for (let j = -2; j <= 2; j++) if (i * i / 12 + j * j / 5 < 1) box(g, i * s * .1 - s * .04, j * s * .1 - s * .04, s * .08, s * .08, s * .02, '#ffe060'); },
    bo: (g, s) => { g.fillStyle = '#f0d860'; g.beginPath(); g.moveTo(-s * .38, -s * .05); g.lineTo(s * .2, -s * .05); g.lineTo(s * .38, s * .2); g.lineTo(-s * .2, s * .2); g.fill(); g.fillStyle = '#fff2a0'; g.beginPath(); g.moveTo(-s * .38, -s * .05); g.lineTo(-s * .2, -s * .22); g.lineTo(s * .38, -s * .22); g.lineTo(s * .2, -s * .05); g.fill(); },
    pate: (g, s) => { box(g, -s * .34, -s * .1, s * .68, s * .34, s * .06, '#b8bcc4'); ell(g, 0, -s * .1, s * .34, s * .12, '#9aa0aa'); ell(g, 0, -s * .1, s * .28, s * .09, '#a8683a'); line(g, [[-s * .3, s * .08], [s * .3, s * .08]], '#d8dce4', s * .03); },
    dua: (g, s) => { [[-.18, .05], [.18, -.05], [0, -.18]].forEach(([a, b]) => { circ(g, a * s, b * s, s * .2, '#2a7a2a'); circ(g, a * s, b * s, s * .17, '#d8f0a0'); for (let j = 0; j < 5; j++) ell(g, a * s + Math.cos(j * 1.25) * s * .07, b * s + Math.sin(j * 1.25) * s * .07, s * .02, s * .012, '#f8ffe8', j * 1.25); }); },
    chua: (g, s) => { for (let i = 0; i < 8; i++) { const a = -.8 + i * .2; g.save(); g.rotate(a); box(g, -s * .4, -s * .025 + (i - 4) * s * .02, s * .8, s * .05, s * .02, i % 2 ? '#ff9a3a' : '#f8f2e4'); g.restore(); } },
    cha: (g, s) => { circ(g, 0, 0, s * .38, '#4a8a3a'); circ(g, 0, 0, s * .34, '#e8c8b8'); circ(g, 0, 0, s * .3, '#f4dcd0'); for (let j = 0; j < 6; j++) circ(g, Math.cos(j) * s * .15, Math.sin(j * 1.7) * s * .15, s * .02, '#e0b8a8'); },
    pho: (g, s) => { g.fillStyle = '#ffd84a'; g.beginPath(); g.moveTo(-s * .38, s * .22); g.lineTo(s * .38, s * .22); g.lineTo(s * .3, -s * .22); g.closePath(); g.fill(); g.fillStyle = '#ffe88a'; g.beginPath(); g.moveTo(-s * .38, s * .22); g.lineTo(s * .3, -s * .22); g.lineTo(s * .36, -s * .14); g.lineTo(-s * .3, s * .22); g.fill(); [[0, .1, .06], [.18, .02, .04], [-.15, .16, .035], [.25, .15, .04]].forEach(([a, b, r]) => circ(g, a * s, b * s, r * s, '#e8b830')); },
    lap: (g, s) => { [[-.18, .05, .2], [.18, -.02, -.3], [0, -.18, .5]].forEach(([a, b, r]) => { ell(g, a * s, b * s, s * .19, s * .14, '#a82030', r); ell(g, a * s, b * s, s * .16, s * .11, '#c8303a', r); for (let j = 0; j < 4; j++) circ(g, a * s + Math.cos(j * 1.7) * s * .08, b * s + Math.sin(j * 1.7) * s * .06, s * .02, '#f8e0e0'); }); },
    dautay: (g, s) => { g.fillStyle = '#e0283a'; g.beginPath(); g.moveTo(0, s * .4); g.bezierCurveTo(-s * .5, s * .05, -s * .32, -s * .3, 0, -s * .22); g.bezierCurveTo(s * .32, -s * .3, s * .5, s * .05, 0, s * .4); g.fill(); for (let j = 0; j < 9; j++) ell(g, (j % 3 - 1) * s * .14, -s * .08 + Math.floor(j / 3) * s * .14, s * .018, s * .03, '#ffe080'); for (let j = 0; j < 5; j++) leaf(g, 0, -s * .24, s * .2, s * .07, -Math.PI / 2 + (j - 2) * .6, '#3a9a3a'); gloss(g, -s * .14, -s * .05, s * .06, s * .03); },
    cherry: (g, s) => { g.strokeStyle = '#4a7a2a'; g.lineWidth = s * .035; g.beginPath(); g.moveTo(-s * .18, s * .05); g.quadraticCurveTo(-s * .05, -s * .3, s * .05, -s * .38); g.moveTo(s * .2, s * .08); g.quadraticCurveTo(s * .1, -s * .25, s * .05, -s * .38); g.stroke(); leaf(g, s * .05, -s * .38, s * .22, s * .08, -.3, '#3a9a3a'); [[-.18, .15], [.2, .18]].forEach(([a, b]) => { circ(g, a * s, b * s, s * .17, '#c8102e'); gloss(g, a * s - s * .06, b * s - s * .06, s * .05, s * .03); }); },
    kiwi: (g, s) => { circ(g, 0, 0, s * .4, '#8a6a3a'); circ(g, 0, 0, s * .36, '#7ac83a'); circ(g, 0, 0, s * .14, '#e8f8c8'); for (let j = 0; j < 14; j++) { const a = j * TAU / 14; ell(g, Math.cos(a) * s * .2, Math.sin(a) * s * .2, s * .03, s * .015, '#1a1a10', a); } },
    sao: (g, s) => { g.fillStyle = '#ffd030'; g.beginPath(); for (let j = 0; j < 10; j++) { const a = -Math.PI / 2 + j * Math.PI / 5, r = j % 2 ? s * .18 : s * .42; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); g.strokeStyle = '#e89a10'; g.lineWidth = s * .03; g.stroke(); gloss(g, -s * .08, -s * .1, s * .06, s * .03); },
    nen: (g, s, t = 0) => { box(g, -s * .08, -s * .2, s * .16, s * .58, s * .04, '#ff8ab0'); for (let j = 0; j < 4; j++) { g.save(); g.beginPath(); g.rect(-s * .08, -s * .2, s * .16, s * .58); g.clip(); line(g, [[-s * .1, -s * .1 + j * s * .14], [s * .1, -s * .2 + j * s * .14]], '#fff', s * .04); g.restore(); } line(g, [[0, -s * .2], [0, -s * .27]], '#3a3a3a', s * .02); const f = 1 + Math.sin(t * 20) * .12; ell(g, 0, -s * .36, s * .07 * f, s * .12 * f, '#ffa020'); ell(g, 0, -s * .33, s * .035, s * .06, '#fff4a0'); },
    quyt: (g, s) => { circ(g, 0, s * .05, s * .36, '#ff9218'); for (let j = 0; j < 10; j++) circ(g, Math.cos(j * 2.3) * s * .22, s * .05 + Math.sin(j * 1.9) * s * .22, s * .015, '#e87a10'); gloss(g, -s * .12, -s * .07, s * .08, s * .05); leaf(g, 0, -s * .28, s * .26, s * .09, -.4, '#3a9a3a'); },
    banhnuong: (g, s) => { g.fillStyle = '#b87830'; g.beginPath(); for (let j = 0; j < 16; j++) { const a = j * TAU / 16; g.arc(Math.cos(a) * s * .34, Math.sin(a) * s * .34, s * .08, 0, TAU); } g.fill(); circ(g, 0, 0, s * .36, '#d89a40'); g.strokeStyle = '#b87830'; g.lineWidth = s * .03; g.beginPath(); g.arc(0, 0, s * .22, 0, TAU); g.stroke(); for (let j = 0; j < 4; j++) { const a = j * Math.PI / 2; line(g, [[Math.cos(a) * s * .08, Math.sin(a) * s * .08], [Math.cos(a) * s * .2, Math.sin(a) * s * .2]], '#b87830', s * .03); } }
  };
  Object.assign(FOOD, {
    tomate: (g, s) => { circ(g, 0, 0, s * .4, '#d8301e'); circ(g, 0, 0, s * .34, '#f0503a'); for (let j = 0; j < 6; j++) { const a = j * TAU / 6; ell(g, Math.cos(a) * s * .18, Math.sin(a) * s * .18, s * .07, s * .04, '#ffd0a0', a); } circ(g, 0, 0, s * .06, '#ff8a6a'); gloss(g, -s * .16, -s * .18, s * .08, s * .04); },
    mozza: (g, s) => { [[-.16, -.06, .2], [.16, -.1, .17], [0, .15, .19]].forEach(([a, b, r]) => { ell(g, a * s, b * s + s * .03, r * s, r * s * .82, '#cfc2a2'); ell(g, a * s, b * s, r * s * .95, r * s * .75, '#fffaf0'); }); },
    basilic: (g, s) => { leaf(g, -s * .05, s * .25, s * .46, s * .2, -1.9, '#2a8a3a'); leaf(g, s * .05, s * .25, s * .42, s * .18, -1.2, '#3aa84a'); },
    peperoni: (g, s) => { circ(g, 0, 0, s * .38, '#9a1e1e'); circ(g, 0, 0, s * .33, '#c8322a'); [[-.12, -.1], [.14, -.04], [-.02, .16], [.12, .14], [-.16, .08]].forEach(([a, b]) => circ(g, a * s, b * s, s * .035, '#f0b0a0')); gloss(g, -s * .14, -s * .16, s * .08, s * .035); },
    olive: (g, s) => { [[-.16, -.08], [.16, -.04], [0, .16]].forEach(([a, b]) => { g.strokeStyle = '#2a2a26'; g.lineWidth = s * .09; g.beginPath(); g.arc(a * s, b * s, s * .12, 0, TAU); g.stroke(); circ(g, a * s - s * .04, b * s - s * .05, s * .02, '#ffffff66'); }); },
    poivron: (g, s) => { [[-.1, 0, -.4], [.1, -.05, .3], [0, .12, 1.4]].forEach(([a, b, r]) => { g.save(); g.translate(a * s, b * s); g.rotate(r); g.strokeStyle = '#2f9a34'; g.lineWidth = s * .08; g.lineCap = 'round'; g.beginPath(); g.arc(0, s * .2, s * .26, -Math.PI * .8, -Math.PI * .2); g.stroke(); g.restore(); }); },
    ananas: (g, s) => { [[-.15, -.02, -.3], [.15, -.06, .3], [0, .16, 0]].forEach(([a, b, r]) => { g.save(); g.translate(a * s, b * s); g.rotate(r); g.fillStyle = '#ffd84a'; g.beginPath(); g.moveTo(-s * .14, -s * .12); g.lineTo(s * .14, -s * .12); g.lineTo(s * .09, s * .14); g.lineTo(-s * .09, s * .14); g.closePath(); g.fill(); box(g, -s * .14, -s * .15, s * .28, s * .05, s * .02, '#f0a820'); g.restore(); }); },
    xoaid: (g, s) => { [[-.16, -.1], [.14, -.12], [-.02, .12], [.2, .12]].forEach(([a, b], i) => { box(g, a * s - s * .12, b * s - s * .12, s * .24, s * .24, s * .06, i % 2 ? '#ffb31a' : '#ffc23a'); box(g, a * s - s * .08, b * s - s * .09, s * .08, s * .05, s * .02, '#ffe08a'); }); },
    chuoi: (g, s) => { [[-.16, -.06], [.16, -.1], [0, .16]].forEach(([a, b]) => { circ(g, a * s, b * s, s * .18, '#f4e08a'); circ(g, a * s, b * s, s * .15, '#fff6cc'); for (let j = 0; j < 3; j++) circ(g, a * s + Math.cos(j * 2.1) * s * .05, b * s + Math.sin(j * 2.1) * s * .05, s * .015, '#8a7a4a'); }); },
    viet: (g, s) => { [[-.15, -.06], [.15, -.1], [0, .14], [.2, .14], [-.2, .16]].forEach(([a, b]) => { circ(g, a * s, b * s, s * .13, '#3a4a9a'); circ(g, a * s, b * s, s * .11, '#4a5ab0'); circ(g, a * s, b * s - s * .07, s * .03, '#22305a'); gloss(g, a * s - s * .05, b * s - s * .03, s * .03, s * .02); }); },
    bacha: (g, s) => { line(g, [[0, s * .4], [0, -s * .05]], '#2a7a3a', s * .04); [[-.15, -2.4], [.1, -.7], [-.05, -1.9], [0, -1.2]].forEach(([b, r], i) => leaf(g, 0, b * s + s * .1, s * .3, s * .14, r, i % 2 ? '#4ac86a' : '#3ab85a')); },
    straw: (g, s) => { g.save(); g.rotate(.35); box(g, -s * .06, -s * .48, s * .12, s * .96, s * .05, '#fff'); for (let j = 0; j < 6; j++) box(g, -s * .06, -s * .44 + j * s * .16, s * .12, s * .07, 0, '#ff5a7a'); box(g, -s * .06, -s * .48, s * .12, s * .96, s * .05, '#ffffff22'); g.restore(); },
    nho: (g, s) => { circ(g, 0, 0, s * .36, '#6a2a8a'); circ(g, -s * .03, -s * .03, s * .32, '#8a3aa8'); gloss(g, -s * .13, -s * .14, s * .1, s * .05); line(g, [[0, -s * .34], [s * .06, -s * .44]], '#5a4a2a', s * .04); },
    sontra: (g, s) => { circ(g, 0, 0, s * .36, '#b81a22'); circ(g, -s * .02, -s * .02, s * .32, '#d8262c'); for (let j = 0; j < 7; j++) circ(g, Math.cos(j * 2.3) * s * .2, Math.sin(j * 1.7) * s * .2, s * .015, '#ffd0a0'); circ(g, 0, -s * .3, s * .06, '#4a1a10'); gloss(g, -s * .12, -s * .13, s * .09, s * .045); },
    cachua: (g, s) => { circ(g, 0, s * .03, s * .35, '#e8281e'); gloss(g, -s * .12, -s * .08, s * .09, s * .045); for (let j = 0; j < 5; j++) leaf(g, 0, -s * .28, s * .17, s * .06, -Math.PI / 2 + (j - 2) * .7, '#3a9a3a'); },
    buoi: (g, s) => { g.fillStyle = '#ffb0a0'; g.beginPath(); g.arc(0, s * .25, s * .45, Math.PI * 1.15, Math.PI * 1.85); g.arc(0, s * .25, s * .18, Math.PI * 1.85, Math.PI * 1.15, true); g.closePath(); g.fill(); for (let j = 0; j < 6; j++) { const a = Math.PI * (1.2 + j * .12); line(g, [[Math.cos(a) * s * .22, s * .25 + Math.sin(a) * s * .22], [Math.cos(a) * s * .42, s * .25 + Math.sin(a) * s * .42]], '#ff8a80', s * .025); } },
    dauxanh: (g, s) => { ell(g, 0, s * .12, s * .4, s * .2, '#d8b040'); ell(g, 0, s * .04, s * .34, s * .2, '#f2d060'); ell(g, 0, -s * .06, s * .2, s * .12, '#f8e08a'); for (let j = 0; j < 6; j++) circ(g, Math.cos(j * 2.2) * s * .22, s * .06 + Math.sin(j * 2.2) * s * .08, s * .02, '#e0b84a'); },
    thach: (g, s) => { [[-.16, -.08], [.14, -.12], [-.02, .12], [.2, .12]].forEach(([a, b], i) => { box(g, a * s - s * .12, b * s - s * .12, s * .24, s * .24, s * .05, i % 2 ? '#4ab85acc' : '#6ad87acc'); box(g, a * s - s * .08, b * s - s * .09, s * .07, s * .04, s * .02, '#ffffff88'); }); },
    tranchau: (g, s) => { [[-.18, -.06], [0, -.12], [.18, -.06], [-.1, .1], [.1, .1], [0, .24], [-.24, .14], [.24, .14]].forEach(([a, b]) => { circ(g, a * s, b * s, s * .1, '#2a1c14'); circ(g, a * s - s * .03, b * s - s * .03, s * .025, '#ffffff88'); }); },
    cuidua: (g, s) => { [[-.2, -.1, .4], [.05, -.16, -.3], [.18, .06, .8], [-.08, .14, -.6]].forEach(([a, b, r]) => { g.save(); g.translate(a * s, b * s); g.rotate(r); box(g, -s * .2, -s * .035, s * .4, s * .07, s * .03, '#fffaf0'); box(g, -s * .2, s * .015, s * .4, s * .02, s * .01, '#e8dcc0'); g.restore(); }); },
    da: (g, s) => { [[-.14, -.04, .3], [.14, -.08, -.4], [0, .14, .1]].forEach(([a, b, r]) => { g.save(); g.translate(a * s, b * s); g.rotate(r); box(g, -s * .14, -s * .14, s * .28, s * .28, s * .05, '#e4f4ffdd'); g.strokeStyle = '#bfe0f4'; g.lineWidth = s * .02; g.beginPath(); g.roundRect(-s * .14, -s * .14, s * .28, s * .28, s * .05); g.stroke(); box(g, -s * .09, -s * .1, s * .06, s * .1, s * .02, '#ffffffcc'); g.restore(); }); },
    mit: (g, s) => { [[-.16, 0, -.4], [.12, -.08, .3], [.02, .16, 1.2]].forEach(([a, b, r]) => { ell(g, a * s, b * s, s * .2, s * .11, '#f0b020', r); ell(g, a * s, b * s, s * .16, s * .08, '#ffcc40', r); }); }
  });
  // les crèmes du gâteau : une noisette de crème
  [['kvani', '#fff6dc'], ['kdau', '#ffb0c8'], ['kcho', '#6a3a22'], ['kxoai', '#ffc84a'], ['ktra', '#b5cf7c']].forEach(([id, c]) => { FOOD[id] = (g, s) => { ell(g, 0, s * .25, s * .4, s * .13, shade(c, -.12)); ell(g, 0, s * .16, s * .36, s * .12, c); ell(g, 0, s * .02, s * .26, s * .11, c); ell(g, 0, -s * .1, s * .16, s * .09, shade(c, .2)); g.fillStyle = c; g.beginPath(); g.moveTo(-s * .08, -s * .14); g.quadraticCurveTo(0, -s * .42, s * .08, -s * .14); g.fill(); gloss(g, -s * .12, s * .0, s * .07, s * .03); }; });

  // aliment cuit : sa couleur change avec la cuisson
  // couleur quelconque → hexadécimal ; panure : grains plus clairs et plus foncés
  const enHex = c => c[0] === '#' ? c : '#' + c.match(/\d+/g).slice(0, 3).map(v => (+v).toString(16).padStart(2, '0')).join('');
  const croute = (g, s, c, l) => l.forEach(([a, b, r], i) => ell(g, a * s, b * s, r * s, r * s * .7, i % 3 ? shade(c, .22) : shade(c, -.2), i));
  const COOK = {
    cote: (g, s, col) => { ell(g, 0, 0, s * .42, s * .34, col, -.15); line(g, [[-s * .36, -s * .1], [-s * .1, -s * .2], [s * .16, -s * .16]], '#fbf0d8', s * .06); for (const a of [-.16, .02, .2]) line(g, [[(a - .08) * s, s * .18], [(a + .08) * s, -s * .14]], '#3a180a88', s * .035); },
    nem: (g, s, col) => { for (const a of [-.2, 0, .2]) { ell(g, 0, a * s, s * .4, s * .1, col, -.1); gloss(g, -s * .1, a * s - s * .03, s * .14, s * .025); } },
    beignet: (g, s, col) => { g.strokeStyle = col; g.lineWidth = s * .26; g.beginPath(); g.ellipse(0, 0, s * .31, s * .27, 0, 0, TAU); g.stroke(); gloss(g, -s * .16, -s * .22, s * .1, s * .04); },
    compote: (g, s, col) => { const c = enHex(col); ell(g, 0, s * .06, s * .44, s * .32, shade(c, -.28)); ell(g, 0, 0, s * .43, s * .31, c); for (let j = 0; j < 8; j++) { const a = j * 2.4, r = s * (.07 + (j % 4) * .07); g.save(); g.translate(Math.cos(a) * r, Math.sin(a) * r * .7); g.rotate(a); box(g, -s * .08, -s * .07, s * .16, s * .14, s * .045, shade(c, j % 2 ? .22 : -.1)); box(g, -s * .055, -s * .055, s * .07, s * .035, s * .015, '#ffffff66'); g.restore(); } ell(g, -s * .16, -s * .15, s * .11, s * .04, '#ffffff80', -.4); },
    tteok: (g, s, col) => { const c = enHex(col); [[-.12, -.2, -.35], [.16, -.12, .4], [-.2, .06, .25], [.14, .12, -.3], [-.02, .24, .05]].forEach(([a, b, r]) => { g.save(); g.translate(a * s, b * s); g.rotate(r); box(g, -s * .24, -s * .06, s * .48, s * .16, s * .08, shade(c, -.28)); box(g, -s * .24, -s * .085, s * .48, s * .16, s * .08, c); box(g, -s * .18, -s * .06, s * .32, s * .035, s * .017, '#ffffff88'); ell(g, s * .2, -s * .005, s * .035, s * .06, shade(c, .35)); g.restore(); }); },
    aile: (g, s, col) => { if (window.Plats && window.Plats.poulet(g, 'canh', col, s)) return; const c = enHex(col); g.save(); g.rotate(-.35); const f = d => { g.beginPath(); g.moveTo(-s * .44, d); g.bezierCurveTo(-s * .46, -s * .26 + d, -s * .12, -s * .32 + d, 0, -s * .1 + d); g.bezierCurveTo(s * .12, -s * .24 + d, s * .4, -s * .22 + d, s * .47, -s * .03 + d); g.bezierCurveTo(s * .44, s * .1 + d, s * .2, s * .14 + d, s * .04, s * .13 + d); g.bezierCurveTo(-s * .12, s * .28 + d, -s * .42, s * .25 + d, -s * .44, d); g.closePath(); }; g.fillStyle = shade(c, -.42); f(s * .055); g.fill(); const q = g.createLinearGradient(0, -s * .26, 0, s * .24); q.addColorStop(0, shade(c, .28)); q.addColorStop(.5, c); q.addColorStop(1, shade(c, -.26)); g.fillStyle = q; f(0); g.fill(); g.save(); f(0); g.clip(); croute(g, s, c, [[-.3, -.08, .05], [-.2, .08, .06], [-.1, -.14, .045], [-.32, .1, .04], [.12, -.04, .05], [.24, .04, .045], [.34, -.06, .04], [.02, .06, .05], [-.18, -.02, .035]]); g.restore(); ell(g, -s * .24, -s * .13, s * .11, s * .035, '#ffffff77', -.3); ell(g, s * .22, -s * .12, s * .08, s * .025, '#ffffff66', .2); g.restore(); },
    pilon: (g, s, col) => { if (window.Plats && window.Plats.poulet(g, 'dui', col, s)) return; const c = enHex(col); g.save(); g.rotate(-.5); box(g, s * .16, -s * .05, s * .28, s * .1, s * .05, '#f4ead6'); circ(g, s * .44, -s * .045, s * .06, '#fffaf0'); circ(g, s * .44, s * .045, s * .06, '#efe2c8'); const f = d => { g.beginPath(); g.moveTo(s * .26, -s * .06 + d); g.bezierCurveTo(s * .08, -s * .14 + d, 0, -s * .3 + d, -s * .22, -s * .27 + d); g.bezierCurveTo(-s * .52, -s * .22 + d, -s * .52, s * .24 + d, -s * .2, s * .27 + d); g.bezierCurveTo(0, s * .28 + d, s * .08, s * .14 + d, s * .26, s * .07 + d); g.closePath(); }; g.fillStyle = shade(c, -.42); f(s * .05); g.fill(); const q = g.createLinearGradient(0, -s * .28, 0, s * .28); q.addColorStop(0, shade(c, .3)); q.addColorStop(.5, c); q.addColorStop(1, shade(c, -.28)); g.fillStyle = q; f(0); g.fill(); g.save(); f(0); g.clip(); croute(g, s, c, [[-.32, -.06, .06], [-.2, .1, .055], [-.1, -.12, .05], [-.36, .1, .045], [.02, .02, .045], [.12, .02, .035], [-.24, -.17, .04], [-.12, .18, .05]]); g.restore(); ell(g, -s * .24, -s * .16, s * .12, s * .04, '#ffffff80', -.25); g.restore(); },
    bouchee: (g, s, col) => { if (window.Plats && window.Plats.poulet(g, 'vien', col, s)) return; const c = enHex(col); [[-.2, -.12, .2], [.2, -.1, .19], [-.02, .16, .22]].forEach(([a, b, r], k) => { const f = d => { g.beginPath(); for (let j = 0; j <= 14; j++) { const z = j * TAU / 14, q = r * s * (1 + .09 * Math.sin(j * 2.7 + k)); g.lineTo(a * s + Math.cos(z) * q, b * s + Math.sin(z) * q * .85 + d); } g.closePath(); }; g.fillStyle = shade(c, -.42); f(s * .045); g.fill(); g.fillStyle = c; f(0); g.fill(); g.save(); g.translate(a * s, b * s); croute(g, s, c, [[-.08, -.03, .045], [.06, .04, .04], [.02, -.08, .035], [-.04, .08, .04]]); ell(g, -s * .06, -s * .09, s * .06, s * .025, '#ffffff80', -.3); g.restore(); }); },
    pbo: (g, s, col) => { [[-.2, .05, -.3], [.15, -.05, .25], [0, .15, .05]].forEach(([a, b, r]) => { ell(g, a * s, b * s, s * .26, s * .12, col, r); g.save(); g.translate(a * s, b * s); g.rotate(r); line(g, [[-s * .15, -s * .02], [s * .05, s * .03], [s * .16, -s * .03]], '#ffffff66', s * .025); g.restore(); }); },
    pga: (g, s, col) => { [[-.18, .06], [.18, 0], [0, -.15]].forEach(([a, b], i) => { ell(g, a * s, b * s, s * .19, s * .14, col, i); gloss(g, a * s - s * .05, b * s - s * .05, s * .06, s * .03); }); },
    crepe: (g, s, col) => { circ(g, 0, 0, s * .46, shade('#c88a30', -.1)); circ(g, 0, 0, s * .44, col); g.strokeStyle = '#a8601a66'; g.lineWidth = s * .03; g.setLineDash([s * .05, s * .04]); g.beginPath(); g.arc(0, 0, s * .4, 0, TAU); g.stroke(); g.setLineDash([]); for (let j = 0; j < 7; j++) circ(g, Math.cos(j * 2.4) * s * .22, Math.sin(j * 2.4) * s * .22, s * .025, '#ffffff44'); },
    skewer: (g, s, col) => { line(g, [[-s * .48, 0], [s * .48, 0]], '#c8a070', s * .04); [-.28, 0, .28].forEach(a => { box(g, a * s - s * .13, -s * .14, s * .26, s * .28, s * .08, col); line(g, [[a * s - s * .08, -s * .1], [a * s + s * .02, s * .1]], '#0004', s * .03); line(g, [[a * s + s * .03, -s * .1], [a * s + s * .11, s * .08]], '#0004', s * .03); }); },
    egg: (g, s, col) => { g.fillStyle = '#fbfaf2'; g.beginPath(); for (let j = 0; j < 12; j++) { const a = j * TAU / 12, r = s * (.36 + Math.sin(j * 2.7) * .05); g.lineTo(Math.cos(a) * r, Math.sin(a) * r * .8); } g.closePath(); g.fill(); g.strokeStyle = col; g.lineWidth = s * .04; g.stroke(); circ(g, 0, 0, s * .14, '#ffb820'); gloss(g, -s * .05, -s * .05, s * .05, s * .03); },
    pizza: (g, s, col) => { circ(g, 0, 0, s * .47, col); circ(g, 0, 0, s * .41, '#ffffff30'); circ(g, 0, 0, s * .41, col); circ(g, 0, 0, s * .41, '#ffffff38'); for (let j = 0; j < 8; j++) circ(g, Math.cos(j * .8) * s * .44, Math.sin(j * .8) * s * .44, s * .02, '#00000020'); },
    smoo: (g, s, col, p) => { g.save(); g.beginPath(); g.moveTo(-s * .3, -s * .36); g.lineTo(-s * .22, s * .42); g.lineTo(s * .22, s * .42); g.lineTo(s * .3, -s * .36); g.closePath(); g.fillStyle = '#ffffff60'; g.fill(); g.clip(); g.fillStyle = col; g.fillRect(-s * .4, -s * .2, s * .8, s * .7); if (p < LV[1]) for (let j = 0; j < 4; j++) box(g, -s * .15 + j * s * .09, -s * .05 + (j % 2) * s * .16, s * .08, s * .08, s * .02, '#00000022'); g.restore(); line(g, [[s * .05, s * .1], [s * .2, -s * .5]], '#ff5a7a', s * .06); g.strokeStyle = '#ffffffaa'; g.lineWidth = s * .03; g.beginPath(); g.moveTo(-s * .3, -s * .36); g.lineTo(-s * .22, s * .42); g.lineTo(s * .22, s * .42); g.lineTo(s * .3, -s * .36); g.stroke(); },
    syrup: (g, s, col) => { ell(g, 0, s * .04, s * .44, s * .3, '#00000018'); ell(g, 0, 0, s * .42, s * .28, col); ell(g, -s * .14, -s * .1, s * .12, s * .05, '#ffffff80', -.3); [[.12, .05, .05], [-.05, .12, .035], [.24, -.06, .03]].forEach(([a, b, r]) => { g.strokeStyle = '#ffffff70'; g.lineWidth = s * .015; g.beginPath(); g.arc(a * s, b * s, r * s, 0, TAU); g.stroke(); }); },
    beans: (g, s, col) => { for (let j = 0; j < 11; j++) { const a = j * 2.4, r = s * (.06 + (j % 4) * .09); ell(g, Math.cos(a) * r, Math.sin(a) * r * .8, s * .1, s * .07, col, a); circ(g, Math.cos(a) * r - s * .03, Math.sin(a) * r * .8 - s * .02, s * .015, '#ffffff66'); } },
    sponge: (g, s, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(-s * .44, s * .25); g.lineTo(-s * .44, -s * .05); g.quadraticCurveTo(0, -s * .3, s * .44, -s * .05); g.lineTo(s * .44, s * .25); g.closePath(); g.fill(); line(g, [[-s * .3, -s * .1], [-s * .1, -s * .16], [s * .1, -s * .16], [s * .3, -s * .1]], '#ffffff44', s * .03); }
  };
  const cookCol = (it, p) => `rgb(${p < LV[2] ? mix(it.raw, it.mid, p / LV[2]) : mix(it.mid, it.burnt, (p - LV[2]) / .35)})`;
  const drawFood = (g, id, cx, cy, s, t) => { const f = FOOD[id]; if (!f) return; g.save(); g.translate(cx, cy); f(g, s, t); g.restore(); };
  const drawCooked = (g, it, cx, cy, s, p) => { g.save(); g.translate(cx, cy); if (!(window.Mets && window.Mets.cuisson(g, it, s, cookCol(it, p), p))) COOK[it.d](g, s, cookCol(it, p), p); g.restore(); };
  const mixHex = (l, f) => { const z = Math.max(0, Math.min(.999, f)) * (l.length - 1), i = Math.floor(z), h = c => [0, 2, 4].map(j => parseInt(c.slice(j, j + 2), 16)); return '#' + mix(h(l[i]), h(l[i + 1]), z - i).map(v => v.toString(16).padStart(2, '0')).join(''); };
  const K = window.Cuisine({ T, ell, circ, box, line, shade, leaf, gloss, drawFood, drawCooked, cookHex, FOOD, R, LV, COOK, mix: mixHex, verse: tk => tk.ck && R.sinhto.pour.colOf ? cookHex(tk.cook.it, tk.ck[0]) : '#ffc84a' });
  const optURL = (game, i) => toURL('o' + game + i, 96, (g, z) => { g.translate(z / 2, z / 2); K.optIcon(g, game, i, z * .9); });

  const easeOut = a => 1 - Math.pow(1 - a, 3), easeBack = a => 1 + 2.4 * Math.pow(a - 1, 3) + 1.4 * Math.pow(a - 1, 2), easeIO = a => a < .5 ? 4 * a * a * a : 1 - Math.pow(-2 * a + 2, 3) / 2;
  // ---- personnages : visage expressif, cheveux, vêtements
  const SKINS = ['#fadcc0', '#f2c8a2', '#e2b08a', '#c8906a', '#a8704a', '#7c5236'], HAIRS = ['#2a1a10', '#4a2a18', '#7a4a20', '#c89040', '#141414', '#8a3a2a'];
  const PANTS = ['#2a3a5a', '#3a3a3a', '#5a4a3a', '#2a4a3a', '#4a3a6a', '#6a6a7a'], CAPS = ['#e84a3a', '#3a6ae8', '#2a9a5a', '#f0b020'];
  const PS = window.Persos; let ordre = [];
  const newLook = (i, crit) => { const r = () => Math.random(), pk = a => a[Math.floor(r() * a.length)], elder = r() < .18;
    if (i % PS.QUI.length === 0 || !ordre.length) ordre = PS.QUI.map(q => [Math.random(), q]).sort((a, b) => a[0] - b[0]).map(z => z[1]); const qui = crit ? 'critique' : ordre[i % ordre.length];
    return { id: 'c' + i + '-' + Math.floor(r() * 1e6), skin: pk(SKINS), hc: elder ? '#d8d8d8' : pk(HAIRS), hs: elder ? (r() < .5 ? 5 : 1) : Math.floor(r() * 7), sh: pk(SHIRTS), pa: pk(PANTS), cap: pk(CAPS), glasses: elder || r() < .2, seed: r() * 10, nm: pk(PS.noms(qui)), qui, crit, elder }; };
  const drawHead = (g, c, hx, hy, mood, o = {}) => {
    const tt = o.t || 0, hc = c.hc, st = c.crit ? 0 : c.hs; g.save(); g.translate(hx, hy);
    if (st === 1) { box(g, -50, -40, 100, 50, 30, hc); box(g, -50, -10, 24, 46, 10, hc); box(g, 26, -10, 24, 46, 10, hc); } if (st === 2) { box(g, -52, -38, 104, 56, 32, hc); box(g, -54, -10, 26, 96, 12, hc); box(g, 28, -10, 26, 96, 12, hc); } if (st === 4) ell(g, 50, 14, 15, 36, hc, .4);
    circ(g, -43, 6, 9, c.skin); circ(g, 43, 6, 9, c.skin); ell(g, 0, 0, 42, 47, c.skin);
    if (mood === 'angry') { const gr = g.createRadialGradient(0, 12, 4, 0, 4, 48); gr.addColorStop(0, '#ff2a1a60'); gr.addColorStop(1, '#ff2a1a00'); g.fillStyle = gr; g.beginPath(); g.ellipse(0, 0, 42, 47, 0, 0, TAU); g.fill(); }
    if (st === 5) { ell(g, -38, -10, 9, 20, hc); ell(g, 38, -10, 9, 20, hc); }
    else if (st === 6) { g.fillStyle = c.cap; g.beginPath(); g.arc(0, -10, 45, Math.PI, 0); g.fill(); box(g, -6, -16, 72, 11, 5, shade(c.cap, -.2)); circ(g, 0, -55, 5, shade(c.cap, -.2)); }
    else { g.fillStyle = hc; g.beginPath(); g.moveTo(-46, 4); g.bezierCurveTo(-52, -66, 52, -66, 46, 4);
      if (st === 3) { g.quadraticCurveTo(34, -30, 0, -26); g.quadraticCurveTo(-34, -30, -46, 4); } else { g.quadraticCurveTo(30, -26, 8, -22); for (let j = 0; j < 4; j++) g.lineTo(-4 - j * 10, -30 + (j % 2) * 9); g.quadraticCurveTo(-38, -20, -46, 4); }
      g.fill(); if (st === 3) circ(g, 0, -52, 17, hc); }
    const blink = ((tt + c.seed) % 3.4) < .13, ey = 4, ex = 15, happyish = mood === 'joy' || mood === 'happy';
    const ba = { joy: -.18, happy: -.1, neutral: 0, annoyed: .28, angry: .5 }[mood] || 0;
    [-1, 1].forEach(sd => { g.save(); g.translate(sd * ex, ey - 17 - (happyish ? 3 : 0)); g.rotate(-sd * ba); line(g, [[-9, 0], [9, 0]], c.crit ? '#2a2020' : shade(hc, -.3), 4.5); g.restore(); });
    [-1, 1].forEach(sd => { const x0 = sd * ex;
      if (mood === 'joy') line(g, [[x0 - 7, ey + 3], [x0, ey - 5], [x0 + 7, ey + 3]], '#2a1a10', 3.5);
      else if (blink) line(g, [[x0 - 6, ey], [x0 + 6, ey]], '#2a1a10', 3);
      else { ell(g, x0, ey, 7.5, mood === 'angry' ? 5.5 : 8.5, '#fff'); circ(g, x0 + (o.look || 0) * 2.5, ey + 1, 4.4, '#2a1a10'); circ(g, x0 + 1.6, ey - 1.6, 1.6, '#fff'); } });
    if (c.glasses && !c.crit) { g.strokeStyle = '#2a2a2a'; g.lineWidth = 2.5; [-1, 1].forEach(sd => { g.beginPath(); g.arc(sd * ex, ey, 12, 0, TAU); g.stroke(); }); line(g, [[-4, ey], [4, ey]], '#2a2a2a', 2.5); }
    line(g, [[1, 9], [-3, 18], [2, 19]], '#0003', 2.5);
    if (happyish) { ell(g, -25, 20, 8, 5, '#ff6a7a55'); ell(g, 25, 20, 8, 5, '#ff6a7a55'); }
    const my = 30;
    if (c.crit) { ell(g, -9, my - 7, 10, 4, '#3a2a20', .2); ell(g, 9, my - 7, 10, 4, '#3a2a20', -.2); }
    if (o.talk && Math.sin(tt * 14) > -.3) ell(g, 0, my, 8, 3 + Math.abs(Math.sin(tt * 14)) * 6, '#6a1a1a');
    else if (mood === 'joy') { g.fillStyle = '#6a1a1a'; g.beginPath(); g.moveTo(-15, my - 4); g.quadraticCurveTo(0, my + 20, 15, my - 4); g.closePath(); g.fill(); ell(g, 0, my + 6, 6, 3.5, '#ff7a8a'); }
    else if (mood === 'happy') { g.strokeStyle = '#6a1a1a'; g.lineWidth = 3.5; g.lineCap = 'round'; g.beginPath(); g.moveTo(-11, my - 2); g.quadraticCurveTo(0, my + 9, 11, my - 2); g.stroke(); }
    else if (mood === 'neutral') line(g, [[-8, my + 1], [8, my + 1]], '#6a1a1a', 3.5);
    else if (mood === 'annoyed') line(g, [[-10, my + 3], [-4, my], [3, my + 3], [10, my]], '#6a1a1a', 3.5);
    else { g.strokeStyle = '#6a1a1a'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(-13, my + 7); g.quadraticCurveTo(0, my - 7, 13, my + 7); g.stroke(); }
    if (mood === 'annoyed') { g.fillStyle = '#7ac8ff'; g.beginPath(); g.moveTo(38, -22); g.quadraticCurveTo(46, -6, 38, -4); g.quadraticCurveTo(30, -6, 38, -22); g.fill(); }
    if (mood === 'angry') for (let j = 0; j < 3; j++) { const f = (tt * 1.6 + j / 3) % 1; circ(g, (j - 1) * 28 + Math.sin(tt * 5 + j) * 4, -58 - f * 30, 7 + f * 7, `rgba(255,255,255,${.7 - f * .6})`); }
    if (c.crit) { box(g, -54, -46, 108, 11, 5, '#1a1a22'); box(g, -33, -88, 66, 46, 8, '#1a1a22'); box(g, -33, -54, 66, 8, 0, '#8a2a2a'); }
    g.restore(); };
  const drawPerson = (g, c, px, py, s, mood, o = {}) => {
    const tt = o.t || 0; g.save(); g.translate(px, py); g.scale(s, s);
    const wk = typeof o.walk === 'number' ? o.walk : o.walk ? 1 : 0, ph = o.ph != null ? o.ph : tt * 9 + c.seed, bob = Math.abs(Math.sin(ph)) * 7 * wk + (Math.sin(tt * 2.2 + c.seed) * 1.6 + 1.6) * (1 - wk), sw = Math.sin(ph) * .38 * wk, shirt = c.crit ? '#2a2a3a' : c.sh;
    if (window.Salle) window.Salle.ombre(g, 0, 0, 56 - bob); else { ell(g, 0, 0, 52 - bob, 11, '#00000026'); ell(g, 0, 0, 34, 7, '#00000020'); }
    if (PS.debout(g, c, mood, o, 335)) { g.restore(); return; }
    if (o.lean) g.rotate(o.lean);
    [[-1, sw], [1, -sw]].forEach(([sd, a]) => { g.save(); g.translate(sd * 17, -86); g.rotate(a); box(g, -12, 0, 24, 82, 10, c.crit ? '#1a1a22' : c.pa); ell(g, sd * 5, 82, 17, 8, '#2a2020'); g.restore(); });
    g.translate(0, -bob);
    const arm = (sd, a) => { g.save(); g.translate(sd * 44, -166); g.rotate(a); box(g, -11, 0, 22, 76, 11, shade(shirt, -.08)); circ(g, 0, 80, 11, c.skin); g.restore(); };
    const wave = o.talk ? -.9 + Math.sin(tt * 7) * .35 : 0;
    arm(-1, .12 - sw);
    g.fillStyle = shirt; g.beginPath(); g.moveTo(-40, -80); g.lineTo(40, -80); g.quadraticCurveTo(54, -150, 46, -170); g.quadraticCurveTo(0, -186, -46, -170); g.quadraticCurveTo(-54, -150, -40, -80); g.fill();
    box(g, -40, -92, 80, 12, 4, shade(shirt, -.2));
    if (c.crit) { g.fillStyle = '#f4f4f4'; g.beginPath(); g.moveTo(-14, -180); g.lineTo(14, -180); g.lineTo(0, -130); g.fill(); g.fillStyle = '#b81a2a'; g.beginPath(); g.moveTo(-5, -172); g.lineTo(5, -172); g.lineTo(3, -140); g.lineTo(0, -134); g.lineTo(-3, -140); g.fill(); }
    else { g.fillStyle = c.skin; g.beginPath(); g.moveTo(-13, -180); g.lineTo(13, -180); g.lineTo(0, -162); g.fill(); }
    arm(1, -.12 + sw + wave);
    box(g, -10, -200, 20, 24, 7, c.skin);
    drawHead(g, c, 0, -226, mood, o);
    g.restore(); };
  const moodOf = p => p >= 88 ? 'joy' : p >= 70 ? 'happy' : p >= 50 ? 'neutral' : p >= 30 ? 'annoyed' : 'angry';
  // petites images (boutons et tickets) tirées des mêmes dessins
  const urls = new Map();
  const toURL = (key, size, fn) => { if (urls.has(key)) return urls.get(key); const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d'); fn(g, size); const u = c.toDataURL(); urls.set(key, u); return u; };
  const foodURL = id => toURL('f' + id, 96, (g, z) => drawFood(g, id, z / 2, z / 2, z * .9, 0));
  const cookURL = (it, p) => toURL('k' + it.d + it.id + Math.round(p * 10), 96, (g, z) => drawCooked(g, it, z / 2, z / 2, z * .9, p));
  const faceURL = (c, mood) => toURL('h' + c.id + mood + (PS.sprite(c, mood) ? 'i' : ''), 144, (g, z) => { if (PS.tete(g, c, mood, z)) return; g.translate(z / 2, z * .56); g.scale(z / 120, z / 120); drawHead(g, c, 0, 0, mood, { t: 1 }); });

  // ================= Moteur commun =================
  function shopGame(k, id) {
    PS.charge();
    const C = R[id], vs = k.vs ? k.vs() : false, KEY = 'mt-cook-' + id;
    const car = vs ? { day: 3, xp: RANKS[2], coins: 0, up: [0, 0, 0, 0] } : Object.assign({ day: 1, xp: 0, coins: 0, up: [0, 0, 0, 0] }, store.get(KEY, {}));
    car.deco = car.deco || {}; car.murs = car.murs || [0]; car.mur = car.mur || 0; let bon = K.bonus(car.deco);
    const wall = () => K.MURS[car.mur] || C.wall, OP = K.OPT[id];
    const rank = rankOf(car.xp), day = car.day;
    const festI = day % 5 === 0 ? (day % 10 === 0 ? 0 : 1) : -1, fest = festI >= 0 ? C.build.fest[festI] : null;
    const pool = C.build.ing.filter(i => i.r <= rank), cookPool = C.cook.items.filter(i => i.r <= rank);
    const allIng = C.build.ing.concat(C.build.fest), ingOf = id2 => allIng.find(i => i.id === id2);
    const nCust = vs ? 5 : Math.min(9, 3 + Math.floor((day + 1) / 2)) + bon.cu, critIdx = !vs && day >= 3 && day % 4 === 3 ? 1 + Math.floor(Math.random() * (nCust - 1)) : -1;
    const slotsN = 2 + car.up[0], STN = C.seq.filter(s => s !== 'order'), rushDay = !vs && day >= 3 && day % 4 === 3;
    // --- la scène en 16:9, comme les jeux d'évasion : canevas + commandes posées dessus
    k.el.classList.add('full');
    const stage = k.add('div', 'qstage'), cv = document.createElement('canvas'); stage.appendChild(cv);
    const mk = (tag, cls, html) => { const e = document.createElement(tag); e.className = cls; if (html) e.innerHTML = html; stage.appendChild(e); return e; };
    const top = mk('div', 'qtop'), railE = document.createElement('div'), tabsE = document.createElement('div'); railE.className = 'qrail'; tabsE.className = 'qtabs'; top.append(railE, tabsE);
    const tipE = mk('div', 'qtip'), navL = mk('button', 'qnav l'), navR = mk('button', 'qnav r'), ctlE = mk('div', 'qctl');
    const x = cv.getContext('2d'); let dpr = 1, narrow = false;
    const fitStage = () => { const hd = document.querySelector('.arctop'), avH = (window.innerHeight || 800) - (hd ? hd.offsetHeight : 60) - 20, avW = Math.max(280, (k.el.clientWidth || 360) - 30);
      const w = Math.max(280, Math.min(avW, avH * 16 / 9)); stage.style.width = w + 'px'; stage.style.height = (w * 9 / 16) + 'px'; stage.style.setProperty('--u', (w / W).toFixed(4)); ctlE.style.setProperty('--u', (w / W).toFixed(4));
      // petit écran : consigne et boutons passent sous la scène pour ne pas cacher la cuisine
      narrow = w < 640 && (window.innerHeight || 0) > (window.innerWidth || 0) * .9; [tipE, ctlE].forEach(e => { e.classList.toggle('out', narrow); if (narrow && e.parentNode === stage) k.el.appendChild(e); if (!narrow && e.parentNode !== stage) stage.appendChild(e); });
      dpr = Math.min(2, window.devicePixelRatio || 1); cv.width = Math.round(w * dpr); cv.height = Math.round(w * 9 / 16 * dpr); x.setTransform(cv.width / W, 0, 0, cv.height / H, 0, 0); };
    fitStage(); k.on(window, 'resize', fitStage);
    // couche WebGL : lumière chaude, halo doux, chaleur qui ondule au-dessus des feux
    let glfx = window.GLFX ? window.GLFX.attach(cv, { onOff: () => { glfx = null; } }) : null;
    const pt = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; };
    // --- état de la journée
    let phase = vs ? 'play' : 'intro', t = 0, spawned = 0, nextIn = 1.5, queue = [], taking = null, tickets = [], sel = null, cur = 'order', num = 0, pan = null, leaving = [], doorO = 0;
    let slots = Array(slotsN).fill(null), hold = false, held = null, bench = [null, null], ptrs = new Map(), mouse = null, streak = 0, rush = 0, vu = {}, pops = [], rating = null, served = 0, sumPct = 0, coinsDay = 0, crit = null, steam = [];
    const gap = Math.max(38, 54 - day);   // secondes entre deux clients
    let pr = 7, parts = [], tkSl = { tk: null, f: 1 };
    const rnd = () => (pr = pr * 16807 % 2147483647) / 2147483647;
    const burst = (px, py, n, cols, sp = 260, up = 1, r = 7, kind = 'dot') => { for (let i = 0; i < n; i++) { const a = up ? -Math.PI / 2 + (rnd() - .5) * 2.4 : rnd() * TAU, v = sp * (.35 + rnd() * .65);
      parts.push({ x: px, y: py, vx: Math.cos(a) * v, vy: Math.sin(a) * v, l: 1, d: kind === 'conf' ? 1.6 + rnd() : .5 + rnd() * .5, c: cols[i % cols.length], r: r * (.6 + rnd() * .7), k: kind, a: rnd() * TAU, va: (rnd() - .5) * 14 }); } };
    const drawParts = g => parts.forEach(p => { g.save(); g.globalAlpha = Math.min(1, p.l * 2); g.translate(p.x, p.y);
      if (p.k === 'conf') { g.rotate(p.a); g.scale(1, Math.cos(p.a * 2)); box(g, -p.r, -p.r * .4, p.r * 2, p.r * .8, 2, p.c); }
      else if (p.k === 'star') { const q = p.r * (.6 + p.l * .6); g.rotate(p.a); g.fillStyle = p.c; g.beginPath(); for (let j = 0; j < 8; j++) { const rr2 = j % 2 ? q * .3 : q; g.lineTo(Math.cos(j * Math.PI / 4) * rr2, Math.sin(j * Math.PI / 4) * rr2); } g.fill(); }
      else if (p.k === 'coin') { g.scale(Math.cos(p.a), 1); circ(g, 0, 0, p.r, '#e8a818'); circ(g, 0, 0, p.r * .72, p.c); }
      else circ(g, 0, 0, p.r * (.4 + p.l * .6), p.c); g.restore(); });
    const pourCol = tk => C.pour.colOf && tk && (tk.ck || id === 'tokbokki') ? C.pour.colOf(tk) : C.pour.col;
    const done = (tk, s) => (s !== STN[0] || tk.optv != null) && doneIn(tk, s), doneIn = (tk, s) => s === 'cook' ? !!tk.ck : s === 'pour' ? tk.pl > .06 : s === 'build' ? K.fait(tk) : true;
    const before = s => STN.slice(0, STN.indexOf(s));
    const missing = (tk, s) => before(s).filter(z => !done(tk, z));
    const cooking = tk => slots.some(z => z && z.tk === tk);
    const started = (tk, s) => { const i = STN.indexOf(s); return STN.slice(i + 1).some(z => z === 'cook' ? (tk.ck || cooking(tk)) : z === 'pour' ? tk.pl > 0 : z === 'build' ? tk.placed.length > 0 : false); };
    const ready = tk => STN.every(s => done(tk, s));
    const stName = s => X(C.st[s][1]);
    const grace = c => (c.crit ? 105 : c.vip ? 100 : 135) + (c.rush ? 45 : 0) + car.up[2] * 15 + bon.gr;
    const waitPct = c => Math.max(0, Math.min(100, 100 - Math.max(0, t - c.arrive - grace(c)) * (c.crit ? .6 : .4)));
    const mood = c => { const p = waitPct(c); return p > 85 ? 'happy' : p > 60 ? 'neutral' : p > 30 ? 'annoyed' : 'angry'; };
    const newTicket = c => { const n = Math.min(7, 3 + Math.floor(day / 3) + (Math.random() < .4 ? 1 : 0) + (c.crit ? 1 : 0)), ci = cookPool[Math.floor(Math.random() * cookPool.length)];
      const co = K.commande(id, n, rank, pool, fest); return { n: 0, c, cook: { it: ci, lvl: Math.floor(Math.random() * 3) }, pour: Math.floor(Math.random() * 3), opt: co.opt, sig: co.sig, optv: null, build: co.build, ck: null, pl: 0, placed: [], pli: 0 }; };
    const DOOR = [115, 478, .62];
    const plan = Array.from({ length: nCust }, (_, i) => { const c = Object.assign(newLook(i, i === critIdx), { arrive: 0, x: DOOR[0], y: DOOR[1], s: DOOR[2] }), hp = rushDay && i >= 2 && i < 2 + Math.min(4, Math.ceil(nCust / 2)); c.vip = !vs && !c.crit && day >= 2 && Math.random() < .16; c.rush = hp;
      return { c, tk: newTicket(c), gap: i === 0 ? 2.2 : hp ? (i % 2 ? 16 + Math.random() * 4 : gap * 1.15) : Math.random() < .12 ? 22 : gap * (.8 + Math.random() * .45) }; });
    // objectifs du jour : deux au hasard, avec une prime
    const goals = vs ? [] : pick([['gA', Math.max(2, Math.round(nCust * .55))], ['gB', Math.round(nCust * (5 + day * .3))], ['gC', Math.min(5, 2 + Math.floor(day / 4))], ['gD', Math.max(2, Math.round(nCust * .6))]], 2).map(([g, n]) => ({ g, n, v: 0, ok: false, c: 12 + day * 2 }));
    const goalUp = (g, v, max) => { const o = goals.find(z => z.g === g); if (!o || o.ok) return; o.v = max ? Math.max(o.v, v) : o.v + v; if (o.v >= o.n) { o.ok = true; coinsDay += o.c; k.later(() => { say(L('goalOk', { c: o.c }), '#ffe08a'); beep(1320, .2, 'triangle', .05); }, 600); } };
    // --- notes
    const cookPct = tk => tk.ck ? Math.round(tk.ck.reduce((s, p) => s + Math.max(0, 100 - Math.max(0, Math.abs(p - LV[tk.cook.lvl]) - .03) * 300), 0) / tk.ck.length) : 0;
    const pourPct = tk => Math.round(Math.max(0, 100 - Math.max(0, Math.abs(tk.pl - PL[tk.pour]) - .02) * 350));
    const buildPct = tk => { const exp = tk.build, pl = tk.placed, n = Math.max(exp.length, pl.length); if (!n) return 0; let s = 0;
      if (C.build.ordered) pl.forEach((p, i) => { if (exp[i] === p.id) s += p.q; });
      else { const left = exp.slice(); pl.forEach(p => { const j = left.indexOf(p.id); if (j >= 0) { left.splice(j, 1); s += p.q; } }); }
      return Math.round(s / n); };
    // où en est chaque ligne du ticket : ok, faux, en cours ou à faire
    const lignes = tk => { if (C.build.ordered) return tk.build.map((id2, i) => { const p = tk.placed[i]; return { id: id2, ok: p ? p.id === id2 : null, am: p && !p.fin ? p.am : null }; }); const left = tk.placed.slice(); return tk.build.map(id2 => { const j = left.findIndex(p => p.id === id2), p = j >= 0 ? left.splice(j, 1)[0] : null; return { id: id2, ok: p ? true : null, am: p && !p.fin ? p.am : null }; }); };
    const scoreOf = tk => { const parts = [['⏱️', X(S.wait), Math.round(waitPct(tk.c))], ['📌', X(OP.n), tk.optv === tk.opt ? 100 : 30]]; STN.forEach(s => parts.push([C.st[s][0], stName(s), s === 'cook' ? cookPct(tk) : s === 'pour' ? pourPct(tk) : buildPct(tk)])); return parts; };
    // deux plans de travail : chacun garde un ticket, on passe de l'un à l'autre en touchant le plat
    const setSel = tk => { if (tk && !bench.includes(tk)) { let i = bench.indexOf(null); if (i < 0) i = bench[0] === sel ? 1 : 0; bench[i] = tk; } sel = tk; };
    const garnir = () => { bench = bench.map(z => z && tickets.includes(z) ? z : null); bench.forEach((z, i) => { if (!z) bench[i] = tickets.find(q => !bench.includes(q)) || null; }); if (!sel || !tickets.includes(sel)) sel = bench[0] || bench[1] || null; };
    const say = (s, col = '#fff') => pops.push({ s, x: cur === 'order' ? W / 2 : SC, y: 250, t: 1.5, col });
    const bad = s => { say(s, '#ffb0a0'); beep(200, .08, 'square', .03); };
    // --- actions
    const go = s => { if (s === cur || rating || phase !== 'play') return; const i0 = C.seq.indexOf(cur), i1 = C.seq.indexOf(s); pan = { from: cur, dir: i1 > i0 ? 1 : -1, f: 0 }; cur = s; hold = false; ptrs.clear(); beep(440, .03, 'triangle', .02); paint(); };
    const step = d => { const i = C.seq.indexOf(cur); go(C.seq[(i + d + C.seq.length) % C.seq.length]); };
    const takeOrder = () => { if (phase !== 'play' || rating || taking || !queue.length) return; const c = queue.shift(); taking = { c, tk: c.tk, p: 0 }; c.tk.n = ++num; if (c.vip) say(L('vip'), '#ffe08a'); beep(660, .06, 'triangle', .04); paint(); };
    const serve = () => { const tk = sel && ready(sel) ? sel : tickets.find(z => ready(z) && (cur === 'order' || bench.includes(z))); if (!tk || rating) return;
      const parts = scoreOf(tk), pct = Math.round(parts.reduce((s, p) => s + p[2], 0) / parts.length);
      let mult = (1 + .15 * car.up[3]) * (fest ? 1.5 : 1) * (1 + bon.tp) * (tk.c.vip ? 2 : 1) * (tk.c.rush ? 1.2 : 1) * (tk.sig ? 1.25 : 1); streak = pct >= 85 ? streak + 1 : 0; const cb = Math.min(50, Math.max(0, streak - 1) * 10); mult *= 1 + cb / 100; if (tk.c.crit) { crit = pct >= 85; if (crit) mult *= 3; }
      const coins = Math.round(Math.pow(pct / 100, 1.5) * (5 + tk.build.length) * mult);
      served++; sumPct += pct; coinsDay += coins; tickets = tickets.filter(z => z !== tk); tk.c.out = true; tk.c.outMood = moodOf(pct); leaving.push(tk.c); garnir(); if (pct >= 85) goalUp('gA', 1); goalUp('gB', coins); goalUp('gC', streak, true); if (waitPct(tk.c) >= 95) goalUp('gD', 1);
      rating = { tk, parts, pct, coins, t: 0, cb: cb ? [streak, cb] : null, crit: tk.c.crit ? crit : null }; held = null; ptrs.clear(); if (cur !== 'order') { pan = { from: cur, dir: -1, f: 0 }; cur = 'order'; }
      beep(pct >= 70 ? 880 : 400, .15, 'triangle', .05); if (pct >= 70) k.later(() => beep(1180, .2, 'triangle', .05), 140); paint(); };
    const tapSlot = i => { const s = slots[i];
      if (!s) { const libre = z => z && !z.ck && !cooking(z) && !missing(z, 'cook').length, tk = libre(sel) ? sel : bench.find(libre) || sel; if (!tk) return bad(L('tNoTicket')); const m = missing(tk, 'cook'); if (m.length) return bad(L('tNeed', { n: tk.n, s: m.map(stName).join(', ') }));
        if (tk.ck || cooking(tk)) return bad(L('tDone', { n: tk.n })); if (STN[0] === 'cook' && tk.optv == null) { setSel(tk); paint(); return bad(L('tOpt', { n: tk.n, o: X(OP.n) })); } slots[i] = { tk, p: 0, side: 0, fx: 0, ps: [], rang: false }; beep(240, .15, 'sawtooth', .02); { const nx = bench.find(z => z !== tk && libre(z)); if (nx) sel = nx; } paint(); return; }
      if (C.cook.flip && s.side === 0) { const gq = slotGeo(i); burst(gq.cx, gq.cy - 20, 8, ['#ffe6a0', '#fff'], 220, 1, 5); s.ps.push(s.p); s.side = 1; s.p = 0; s.fx = .45; s.rang = false; beep(620, .08, 'triangle', .04); return; }
      s.ps.push(s.p); s.tk.ck = s.ps; slots[i] = null; const pc = cookPct(s.tk); { const gq = slotGeo(i); if (pc >= 90) burst(gq.cx, gq.cy - 40, 16, ['#ffd84a', '#fff', '#9fffb0'], 320, 1, 12, 'star'); } say(`#${s.tk.n} · ${pc}%`, pc >= 80 ? '#9fffb0' : pc >= 50 ? '#ffe08a' : '#ffb0a0'); beep(760, .1, 'triangle', .05); paint(); };
    // --- gestes : l'ingrédient pris reste en main, on l'applique sur l'un ou l'autre des deux plats
    const pickIng = id2 => { if (cur !== 'build') return; held = held === id2 ? null : id2; ptrs.clear(); beep(500, .04, 'triangle', .03); paint(); };
    const nb = (l, id2) => l.filter(z => (z.id || z) === id2).length;
    const peut = (tk, id2, dire) => { if (!tk) { if (dire) go('order'); return false; } const m = missing(tk, 'build'), l = tk.placed[tk.placed.length - 1], suite = l && !l.fin && l.id === id2; if (m.length) { if (dire) bad(L('tNeed', { n: tk.n, s: m.map(stName).join(', ') })); return false; }
      if (id2 === 'CK' && !tk.ck || started(tk, 'build')) return false; if (suite) return true; if (tk.placed.length >= tk.build.length) { if (dire) bad(L('tDone', { n: tk.n })); return false; }
      if (nb(tk.build, id2) && nb(tk.placed, id2) >= nb(tk.build, id2)) { if (dire) bad(L('tAlready', { n: tk.n })); return false; } return true; };
    let son = 0;
    const agir = (b, lx, ly, ph, dt) => { const tk = bench[b]; if (!held || !peut(tk, held, ph === 'down')) return 'stop'; const n0 = tk.placed.length, r = K.geste(id, tk, held, lx, ly, ph, dt); if (tk.placed.length !== n0) paint(); if (!r) return null;
      if (r === 'oui' && t - son > .07) { son = t; const e = tk.placed[tk.placed.length - 1]; beep({ s: 900 + Math.random() * 500, e: 260, r: 520, d: 340, l: 300 + e.am * 300, p: 640 }[e.m] || 600, .035, e.m === 's' ? 'triangle' : 'sine', .022); }
      if (r === 'fin') { const e = tk.placed[tk.placed.length - 1], G = benchGeo(b, 'build'), q = Math.round(e.q); burst(G.cx + lx * G.s, G.y + ly * G.s, q >= 85 ? 16 : 7, q >= 85 ? ['#ffd84a', '#fff', '#9fffb0'] : ['#ffffffcc'], q >= 85 ? 320 : 180, 1, q >= 85 ? 11 : 5, q >= 85 ? 'star' : 'dot'); pops.push({ s: q + '%', x: G.cx, y: 300, t: 1.1, col: q >= 85 ? '#9fffb0' : q >= 60 ? '#ffe08a' : '#ffb0a0' }); beep(q >= 85 ? 980 : 520, .1, 'triangle', .05); if (!bench.some(z => z && peut(z, held))) held = null; paint(); return 'stop'; } return r; };
    const pose = () => { const b = bench.indexOf(sel); if (b < 0 || !held) return; for (let i = 0; i < 4; i++) { const p = K.auto(id, sel, held); if (K.mode(id, held)[0] === 'l') { if (!i) agir(b, p[0], p[1], 'down', 0); if (agir(b, p[0], p[1], 'hold', .1) === 'stop') return; } else if (agir(b, p[0], p[1], 'down', .1) === 'stop') return; if (K.mode(id, held)[0] === 'p' || K.mode(id, held)[0] === 't') return; } };
    // --- DOM : tickets, onglets, flèches, consigne, commandes
    const setH = (el, h) => { if (el._h !== h) { el._h = h; el.innerHTML = h; } };
    const chip = tk => `<button class="qtk${tk === sel ? ' on' : ''}${ready(tk) ? ' ok' : ''}${bench.includes(tk) ? ' bn' : ''}" data-tk="${tk.n}"><b>${tk.c.vip ? '👑' : tk.sig ? '★' : '#'}${tk.n}</b><img src="${faceURL(tk.c, mood(tk.c))}" alt=""><i>${STN.map(s => `<s class="${done(tk, s) ? 'd' : s === 'cook' && cooking(tk) ? 'h' : ''}"></s>`).join('')}</i></button>`;
    const paintTop = () => { setH(railE, tickets.map(chip).join(''));
      const alarm = slots.some(z => z && (z.p > 1 || (car.up[1] && Math.abs(z.p - LV[z.tk.cook.lvl]) < .05)));
      setH(tabsE, C.seq.map(s => `<button class="qtab${s === cur ? ' on' : ''}" data-st="${s}" title="${esc(stName(s))}">${C.st[s][0]}${s === 'order' && queue.length ? `<em>${queue.length}</em>` : s === 'cook' && slots.some(z => z) ? `<em class="${alarm ? 'hot' : ''}">${slots.filter(z => z).length}</em>` : ''}</button>`).join(''));
      const i = C.seq.indexOf(cur), pv = C.seq[(i - 1 + C.seq.length) % C.seq.length], nx = C.seq[(i + 1) % C.seq.length];
      setH(navL, `<b>‹</b><span>${C.st[pv][0]} ${esc(stName(pv))}</span>`); setH(navR, `<span>${C.st[nx][0]} ${esc(stName(nx))}</span><b>›</b>`);
      navL.hidden = navR.hidden = phase !== 'play'; };
    const paintCtl = () => { const tk = sel, r2 = tickets.some(z => ready(z) && bench.includes(z)), choix = cur === STN[0] && tk && !started(tk, cur) && !cooking(tk) ? `<div class="qopts"><span>#${tk.n} · ${esc(X(OP.n))}</span>${OP.l.map((o, i) => o.r <= rank ? `<button class="qopt${tk.optv === i ? ' on' : ''}" data-opt="${i}"><img src="${optURL(id, i)}" alt="">${esc(X(o.n))}</button>` : '').join('')}</div>` : '', sv = `<button class="abtn gold qserve" data-sv="1"${r2 ? '' : ' disabled'}>${esc(L('serve'))}</button>`;
      let h = ''; if (phase !== 'play') { setH(ctlE, ''); return; }
      if (cur === 'order') h = `<button class="abtn gold" data-take="1"${queue.length && !taking && !rating ? '' : ' disabled'}>${esc(L('take'))}${queue.length ? ` (${queue.length})` : ''}</button>${tickets.some(ready) ? sv.replace(' disabled', '') : ''}`;
      else if (cur === 'cook') h = `${choix}${tk && tk.ck && !started(tk, 'cook') ? `<button class="abtn" data-toss="1">${esc(L('toss'))}</button>` : ''}${sv}`;
      else if (cur === 'pour') h = `${choix}<button class="abtn qpour" data-pour="1"${pourOK(tk) ? '' : ' disabled'}>💧 ${esc(L('pourBtn'))}</button><button class="abtn" data-empty="1"${tk && tk.pl > 0 && !started(tk, 'pour') ? '' : ' disabled'}>${esc(L('empty'))}</button>${sv}`;
      else { const vide = bench.some(z => z && K.fait(z) === false && !missing(z, 'build').length && !started(z, 'build')), nx = day <= 2 && tk && !missing(tk, 'build').length ? (lignes(tk).find(z => z.ok == null || z.am != null) || {}).id : null;
        const bins = (C.build.cookAs === 'item' ? [{ id: 'CK', n: tk ? tk.cook.it.n : '' }] : []).concat(pool, fest ? [fest] : []);
        h = `<div class="qbins">${bins.map(b => `<button class="qbin${window.Plats ? ' bac' : ''}${held === b.id ? ' on' : ''}${nx === b.id ? ' nx' : ''}" data-ing="${b.id}"${vide ? '' : ' disabled'}><img src="${['bingsu', 'canhga'].includes(id) && window.Plats ? window.Plats.url(b.id, tk ? tk.cook.it.id : 'dodo') : window.Mets && window.Mets.a(id) && window.Mets.lien(id, b.id, tk) ? window.Mets.lien(id, b.id, tk) : b.id === 'CK' ? (tk ? cookURL(tk.cook.it, LV[tk.cook.lvl]) : '') : foodURL(b.id)}" alt=""><small>${esc(X(b.n))}</small></button>`).join('')}</div><div class="qrow"><button class="abtn" data-undo="1"${tk && tk.placed.length && !started(tk, 'build') ? '' : ' disabled'}>${esc(L('undo'))}</button><button class="abtn" data-trash="1"${tk && tk.placed.length && !started(tk, 'build') ? '' : ' disabled'}>${esc(L('trash'))}</button>${sv}</div>`; }
      ctlE.classList.toggle('bld', cur === 'build');
      setH(ctlE, h); };
    const paintTip = () => { const tk = sel; let s = '';
      if (phase !== 'play' || rating) s = ''; else if (cur === 'order') s = rush > 0 ? L('rush') : taking ? L('tTaking') : queue.length ? L('tOrder') : L('tNoCust');
      else if (!tk) s = L('tNoTicket'); else if (cur === STN[0] && tk.optv == null && !started(tk, cur)) s = L('tOpt', { n: tk.n, o: X(OP.n) }); else if (ready(tk)) s = L('tReady', { n: tk.n });
      else if (missing(tk, cur).length) s = L('tNeed', { n: tk.n, s: missing(tk, cur).map(stName).join(', ') });
      else if (cur === 'cook') s = cooking(tk) ? (C.cook.flip ? L('tCookF') : L('tCookS')) : tk.ck ? L('tDone', { n: tk.n }) : L('tCook0', { n: tk.n });
      else if (cur === 'pour') s = L('tPour');
      else s = done(tk, 'build') ? L('tDone', { n: tk.n }) : held ? X(K.VERBE[K.mode(id, held)[0]]) : L('tBuild');
      const h = s ? `<b>${C.st[cur][0]} ${esc(stName(cur))}</b> ${esc(s)}` : `<b>${C.st[cur][0]} ${esc(stName(cur))}</b>`; setH(tipE, h); tipE.style.opacity = top.style.opacity = rating ? 0 : 1; };
    const paint = () => { paintTop(); paintCtl(); paintTip(); k.stat(`${esc(L('day', { n: day }))} · 👥 ${served}/${nCust} · 🪙 <b>${car.coins + coinsDay}</b>${goals.length ? ` · 🎯 ${goals.filter(z => z.ok).length}/${goals.length}` : ''}`); };
    railE.onclick = e => { const b = e.target.closest('[data-tk]'); if (!b) return; { const q = tickets.find(z => z.n === +b.dataset.tk); if (q) setSel(q); } beep(520, .03, 'triangle', .02); paint(); };
    tabsE.onclick = e => { const b = e.target.closest('[data-st]'); if (b) go(b.dataset.st); };
    navL.onclick = () => step(-1); navR.onclick = () => step(1);
    ctlE.onclick = e => { const b = e.target.closest('button'); if (!b || b.disabled || phase !== 'play') return; const tk = sel;
      if (b.dataset.take) takeOrder(); else if (b.dataset.sv) serve();
      else if (b.dataset.toss && tk) { tk.ck = null; tk.optv = STN[0] === 'cook' ? null : tk.optv; beep(250, .06, 'square', .03); paint(); }
      else if (b.dataset.empty && tk) { tk.pl = 0;  beep(250, .06, 'square', .03); paint(); }
      else if (b.dataset.opt && tk) { tk.optv = +b.dataset.opt; beep(620, .06, 'triangle', .04); paint(); }
      else if (b.dataset.undo && tk) { tk.placed.pop(); ptrs.clear(); beep(250, .06, 'square', .03); paint(); }
      else if (b.dataset.trash && tk) { tk.placed = []; ptrs.clear(); beep(250, .06, 'square', .03); paint(); }
      else if (b.dataset.ing) pickIng(b.dataset.ing); };
    const pourOK = tk => !!tk && phase === 'play' && cur === 'pour' && !pan && !missing(tk, 'pour').length && !started(tk, 'pour') && !rating && !(STN[0] === 'pour' && tk.optv == null);
    const verseB = b => bench[b] && pourOK(bench[b]) && ((hold && sel === bench[b]) || [...ptrs.values()].some(p => p.pour && p.b === b));
    ctlE.addEventListener('pointerdown', e => { if (e.target.closest('[data-pour]') && pourOK(sel)) { e.preventDefault(); hold = true; } });
    const lache = e => { if (hold) { hold = false; paint(); } if (ptrs.delete(e.pointerId)) paint(); }; k.on(window, 'pointerup', lache); k.on(window, 'pointercancel', lache);
    k.key(e => { if (phase !== 'play') return;
      if (e.key === ' ') { e.preventDefault(); if (cur === 'pour' && pourOK(sel)) hold = true; else if (cur === 'build') pose(); else if (cur === 'order' && !e.repeat) takeOrder(); }
      if (e.key === 'ArrowLeft' && !e.repeat) step(-1); if (e.key === 'ArrowRight' && !e.repeat) step(1);
      const n = +e.key; if (n >= 1 && n <= C.seq.length) go(C.seq[n - 1]); if (e.key.toLowerCase() === 'x' && !e.repeat) { const o = bench.find(z => z && z !== sel); if (o) { sel = o; paint(); } } });
    k.keyup(e => { if (e.key === ' ' && hold) { hold = false; paint(); } });
    cv.addEventListener('pointerdown', e => { if (phase !== 'play' || k.busy()) return; e.preventDefault(); const [px, py] = pt(e);
      if (rating) { if (rating.t > .6 && rating.out == null) rating.out = 0; return; }
      if (pan) return;
      if (cur === 'order') { takeOrder(); return; }
      const b = benchAt(px, py); if (cur === 'build' || cur === 'pour') { if (b < 0) return; const tk = bench[b]; if (!tk) { go('order'); return; } const autre = tk !== sel; if (autre) { sel = tk; paint(); if (narrow) { beep(520, .03, 'triangle', .02); return; } }
        try { cv.setPointerCapture(e.pointerId); } catch (e2) { /* pointeur simulé */ }
        if (cur === 'pour') { if (pourOK(tk)) ptrs.set(e.pointerId, { b, pour: true }); else { const m = missing(tk, 'pour'); if (m.length) bad(L('tNeed', { n: tk.n, s: m.map(stName).join(', ') })); else if (STN[0] === 'pour' && tk.optv == null) bad(L('tOpt', { n: tk.n, o: X(OP.n) })); } return; }
        if (!held) { if (!autre && !done(tk, 'build')) bad(L('tBuild')); return; } const p = { b, x: px, y: py }; ptrs.set(e.pointerId, p); const q = loc(p); p.stop = agir(b, q[0], q[1], 'down', 0) === 'stop'; return; }
      if (cur === 'cook') { const i = slotAt(px, py); if (i >= 0) tapSlot(i); } });
    cv.addEventListener('pointermove', e => { const [px, py] = pt(e); mouse = e.pointerType === 'mouse' ? [px, py] : null; const p = ptrs.get(e.pointerId); if (!p || p.pour) return; p.x = px; p.y = py; if (p.stop || cur !== 'build' || pan || rating) return; const q = loc(p); if (agir(p.b, q[0], q[1], 'move', 0) === 'stop') p.stop = true; });
    cv.addEventListener('pointerleave', () => { mouse = null; });

    // --- géométrie
    const EXT = { quanpho: [192, -100, 128], banhxeo: [216, -118, 146], banhmi: [216, -138, 76], gateau: [198, -250, 56], sinhto: [112, -385, 8], pizza: [224, -128, 156], tanghulu: [70, -350, 24], che: [84, -312, 8], bingsu: [196, -196, 158], tokbokki: [192, -110, 128], canhga: [216, -118, 146], comtam: [216, -118, 146], donut: [200, -116, 148], cup: [190, -160, 14], mold: [200, -210, 14] };
    const vueP = () => C.pour.kind === 'mold' ? 'mold' : ['banhxeo', 'tanghulu', 'canhga', 'comtam'].includes(id) ? 'cup' : id;
    const benchGeo = (b, s) => { const E = EXT[s === 'pour' ? vueP() : id], act = !narrow || bench[b] === sel || (!sel && b === 0), y0 = s === 'pour' ? (narrow ? 400 : 330) : narrow ? 275 : 208, y1 = narrow ? 700 : s === 'pour' ? 610 : 530;
      const cx = narrow ? (act ? 400 : 850) : s === 'pour' ? [262, 706][b] : [282, 734][b], hw = narrow ? (act ? 300 : 96) : s === 'pour' ? 160 : 212, sc = Math.min(narrow && act ? 1.5 : 1.12, hw / E[0], (y1 - y0) / (E[2] - E[1])); return { cx, s: sc, y: (y0 + y1) / 2 - (E[1] + E[2]) / 2 * sc, hw, y0, y1, act }; };
    const benchAt = (px, py) => { if (px > TX - 8 || py < 140) return -1; if (narrow) { const a = bench.indexOf(sel) < 0 ? 0 : bench.indexOf(sel); return px < 730 ? a : 1 - a; } return px < 508 ? 0 : 1; };
    const loc = p => { const G = benchGeo(p.b, 'build'); return [(p.x - G.cx) / G.s, (p.y - G.y) / G.s]; };
    const SX0 = 90, SX1 = TX - 20;
    const slotGeo = i => { const cw = (SX1 - SX0) / slotsN, cx = SX0 + cw * (i + .42), R2 = Math.min(cw * .3, 120); return { cx, cy: 455, R2, gx: SX0 + cw * (i + .87), x0: SX0 + cw * i, w: cw }; };
    const slotAt = (px, py) => { for (let i = 0; i < slotsN; i++) { const b = slotGeo(i); if (px >= b.x0 && px <= b.x0 + b.w && py > 180 && py < 660) return i; } return -1; };
    const QPOS = [[590, 650, 1], [420, 559, .8], [315, 545, .77], [215, 532, .74], [135, 523, .72], [70, 514, .7], [20, 514, .7], [-30, 514, .7], [-80, 514, .7]];
    const S3 = window.Salle; S3.charge(id); if (window.Mets) window.Mets.prep(C.cook.kind, C.pour.kind); if (['bingsu', 'canhga'].includes(id) && window.Plats) window.Plats.charge(id); else if (window.Mets) window.Mets.charge(id, C.build.ing.concat(C.build.fest || []).map(i => i.id));
    const SEATS = S3.SIEGES;

    // --- décors
    const tiles = (g, x0, y0, w, h, sz, a, b) => { g.fillStyle = b; g.fillRect(x0, y0, w, h); g.fillStyle = a; for (let i = 0; i * sz < w; i++) for (let j = 0; j * sz < h; j++) g.fillRect(x0 + i * sz + 2, y0 + j * sz + 2, sz - 4, sz - 4); };
    const CAISSE = [808, 514];
    const kitchen = (g, wood) => { if (S3.cuisine(g, wood, wall())) return true; const gw0 = g.createLinearGradient(0, 0, 0, 470); gw0.addColorStop(0, '#f6f3ec'); gw0.addColorStop(1, '#e6e0d4'); g.fillStyle = gw0; g.fillRect(0, 0, W, 470);
      g.strokeStyle = '#0000000c'; g.lineWidth = 2; g.beginPath(); for (let i = 1; i * 96 < W; i++) { g.moveTo(i * 96, 0); g.lineTo(i * 96, 296); } for (let j = 1; j * 96 < 296; j++) { g.moveTo(0, j * 96); g.lineTo(W, j * 96); } g.stroke();
      g.fillStyle = wall()[1]; g.fillRect(0, 296, W, 10); g.fillStyle = '#ddd6c8'; g.fillRect(0, 306, W, 164);
      if (wood) { const gw = g.createLinearGradient(0, 470, 0, H); gw.addColorStop(0, '#d9b384'); gw.addColorStop(1, '#b48654'); g.fillStyle = gw; g.fillRect(0, 470, W, 250); g.fillStyle = '#efd5ad'; g.fillRect(0, 466, W, 10); g.fillStyle = '#00000012'; g.fillRect(0, 476, W, 6); }
      else { const gs = g.createLinearGradient(0, 470, 0, H); gs.addColorStop(0, '#a4abb4'); gs.addColorStop(1, '#737a84'); g.fillStyle = gs; g.fillRect(0, 470, W, 250); g.fillStyle = '#d6dae0'; g.fillRect(0, 466, W, 10); g.fillStyle = '#00000014'; g.fillRect(0, 476, W, 6); } };
    // ---- comptoir et salle
    const drawLobby = g => { const v3 = S3.pret(id) && S3.salle(g, id, wall()); if (v3) S3.porte(g, doorO); else {
      const gw = g.createLinearGradient(0, 0, 0, 470); gw.addColorStop(0, wall()[0]); gw.addColorStop(1, wall()[1]); g.fillStyle = gw; g.fillRect(0, 0, W, 470);
      const lt = g.createRadialGradient(640, 80, 20, 640, 80, 700); lt.addColorStop(0, '#ffffff22'); lt.addColorStop(1, '#ffffff00'); g.fillStyle = lt; g.fillRect(0, 0, W, 470);
      g.fillStyle = '#5a3820'; g.fillRect(0, 378, W, 92); g.fillStyle = '#7a5434'; g.fillRect(0, 374, W, 8); g.fillStyle = '#00000018'; g.fillRect(0, 382, W, 4);
      { const fl = g.createLinearGradient(0, 470, 0, H); fl.addColorStop(0, '#e4d8c2'); fl.addColorStop(1, '#cdbd9f'); g.fillStyle = fl; g.fillRect(0, 470, W, 250); g.strokeStyle = '#00000010'; g.lineWidth = 2; g.beginPath(); for (let r = 1; r < 6; r++) { const yy = 470 + r * r * 9 + r * 18; g.moveTo(0, yy); g.lineTo(W, yy); } g.stroke(); g.fillStyle = '#00000018'; g.fillRect(0, 470, W, 6); }
      // porte (s'ouvre quand quelqu'un passe)
      box(g, 30, 196, 170, 282, 8, '#3a2010'); g.fillStyle = '#1a1410'; g.fillRect(44, 210, 142, 268);
      g.save(); g.translate(44, 210); g.scale(1 - doorO * .7, 1); box(g, 0, 0, 142, 268, 4, '#8a5a30'); box(g, 14, 16, 114, 92, 6, '#bfe0f8'); line(g, [[71, 16], [71, 108]], '#8a5a30', 6); box(g, 14, 124, 114, 128, 6, '#7a4a24'); circ(g, 124, 150, 7, '#e8c060'); g.restore();
      // fenêtre et plantes
      box(g, 958, 70, 280, 236, 10, '#4a2a14'); const sky = g.createLinearGradient(0, 84, 0, 292); sky.addColorStop(0, '#8ac8f0'); sky.addColorStop(1, '#d8f0ff'); g.fillStyle = sky; g.fillRect(972, 84, 252, 208);
      [[990, 60], [1040, 110], [1100, 80], [1160, 130]].forEach(([a, h]) => box(g, a, 292 - h, 44, h, 4, '#a8b8c8')); line(g, [[1098, 84], [1098, 292]], '#4a2a14', 8); line(g, [[972, 188], [1224, 188]], '#4a2a14', 8);
      for (let j = 0; j < 7; j++) leaf(g, 238, 470, 70 - j * 4, 14, -Math.PI / 2 + (j - 3) * .35, j % 2 ? '#3a9a3a' : '#2a7a2a'); box(g, 212, 448, 52, 36, 6, '#c8602a');
      // tableau du menu avec l'enseigne et trois plats dessinés
      box(g, 250, 198, 330, 108, 14, '#3a2a1e'); g.strokeStyle = '#ffd27a'; g.lineWidth = 4; g.beginPath(); g.roundRect(258, 206, 314, 92, 10); g.stroke();
      fit(g, C.sign, 415, 232, 28, 290, '#ffd27a', 'center', 900); pool.slice(0, 4).forEach((d, i) => drawFood(g, d.id, 310 + i * 70, 274, 36, t));
      }
      if (fest) for (let i = 0; i < 8; i++) { const lx = 60 + i * 165, ly = 30 + Math.sin(i * 1.3) * 8; line(g, [[lx, 0], [lx, ly]], '#3a2a10', 2);
        if (festI === 1) { ell(g, lx, ly + 34, 26, 32, '#e8302a'); box(g, lx - 14, ly + 2, 28, 8, 2, '#e8b030'); box(g, lx - 14, ly + 62, 28, 8, 2, '#e8b030'); line(g, [[lx, ly + 70], [lx, ly + 96]], '#e8b030', 3); for (let j = -1; j <= 1; j++) line(g, [[lx + j * 12, ly + 8], [lx + j * 16, ly + 60]], '#b81a1a', 2); }
        else { g.save(); g.translate(lx, ly + 34); g.rotate(Math.PI / 4); box(g, -22, -22, 44, 44, 4, '#d81a1a'); g.restore(); circ(g, lx, ly + 34, 12, '#f0c030'); } }
      (v3 ? S3 : K).meubles(g, car.deco, t, 'mur');
      // clients assis en salle (par rangées) puis leurs tables
      const seated = tickets.map((tk, i) => ({ c: tk.c, tk, i }));
      [0, 1].forEach(row => { seated.filter(z => (z.i % 8 < 4 ? 0 : 1) === row).forEach(z => { const c = z.c; drawPerson(g, c, c.x, c.y, c.s, mood(c), { t, walk: c.wk || 0, ph: c.ph, lean: c.lean });
          if (!c.walk) { const sz = 30 * c.s / .6; box(g, c.x - sz * .7, c.y - 336 * c.s - sz * .4, sz * 1.4, sz * .8, 4, '#fffdf2'); txt(g, (c.vip ? '👑' : '#') + z.tk.n, c.x, c.y - 336 * c.s, sz * .5, '#3a2a1a', 'center', 900, false); } });
        if (v3) { S3.calque(g, 'table' + (row + 1)); return; } const rs = SEATS[row * 4][2], ry = SEATS[row * 4][1] + 40; box(g, 918, ry - 100 * rs, 340, 100 * rs + 14, 6, '#6a4022'); box(g, 912, ry - 108 * rs, 352, 16, 6, '#c89a62'); for (let j = 0; j < 4; j++) box(g, 930 + j * 82, ry - 82 * rs, 70, 80 * rs, 5, '#7a4a26'); });
      // file d'attente et personnes qui marchent
      const walkers = queue.concat(leaving, taking ? [taking.c] : []).sort((a, b) => a.y - b.y);
      walkers.forEach(c => drawPerson(g, c, c.x, c.y, c.s, c.out ? c.outMood : c === (taking && taking.c) ? 'happy' : mood(c), { t, walk: c.wk || 0, ph: c.ph, lean: c.lean, talk: taking && c === taking.c && taking.p < orderItems(taking.tk).length }));
      // comptoir
      if (v3) { S3.calque(g, 'comptoir-' + id); txt(g, `${car.coins + coinsDay}`, CAISSE[0], CAISSE[1], 15, '#1a4a2a', 'center', 900, false); S3.meubles(g, car.deco, t, 'comptoir'); S3.lumiere(g); } else {
      ell(g, 580, 712, 360, 18, '#00000022'); const gc = g.createLinearGradient(0, 560, 0, H); gc.addColorStop(0, '#7a5232'); gc.addColorStop(1, '#5a3a20'); g.fillStyle = gc; g.fillRect(250, 572, 660, 148);
      g.fillStyle = '#ffffff10'; g.fillRect(250, 640, 660, 3); box(g, 236, 556, 690, 22, 8, '#d4ac78'); g.fillStyle = '#00000020'; g.fillRect(250, 578, 660, 8);
      box(g, 760, 512, 96, 48, 8, '#4a4e5a'); box(g, 768, 520, 80, 20, 4, '#9ae0a8'); txt(g, `${car.coins + coinsDay}`, 808, 530, 15, '#1a4a2a', 'center', 900, false);
      ell(g, 470, 556, 30, 8, '#c8a040'); g.fillStyle = '#e8c050'; g.beginPath(); g.arc(470, 554, 24, Math.PI, 0); g.fill(); circ(g, 470, 526, 6, '#e8c050'); K.meubles(g, car.deco, t, 'comptoir'); }
      // bulle de commande avec les éléments dessinés
      if (taking) { const tk = taking.tk, items = orderItems(tk), shown = Math.min(items.length, Math.floor(taking.p)), cols = Math.min(4, items.length), rows = Math.ceil(items.length / 4), bw = 30 + cols * 62, bh = 24 + rows * 62, bx = 638, by = 400 - bh;
        box(g, bx, by, bw, bh, 22, '#fff'); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(bx + 6, by + bh - 40); g.lineTo(bx - 36, by + bh + 6); g.lineTo(bx + 30, by + bh - 6); g.fill();
        items.slice(0, shown).forEach((it, i) => drawItem(g, it, bx + 46 + (i % 4) * 62, by + 43 + Math.floor(i / 4) * 62, 56));
        if (shown < items.length) for (let j = 0; j < 3; j++) circ(g, bx + 32 + (shown % 4) * 62 + j * 14, by + 43 + Math.floor(shown / 4) * 62, 4 + (Math.floor(t * 4) % 3 === j ? 2 : 0), '#bbb'); }
      if (!queue.length && !taking && !tickets.length && spawned >= nCust) txt(g, '✨', W / 2, 330, 60);
    };
    const orderItems = tk => [{ t: 'cook', tk }, { t: 'opt', tk }, { t: 'pour', tk }, ...tk.build.map(id2 => ({ t: 'ing', id: id2, tk }))];
    const drawItem = (g, it, cx, cy, s) => {
      if (it.t === 'opt') { g.save(); g.translate(cx, cy); K.optIcon(g, id, it.tk.opt, s * .85); g.restore(); return; }
      if (['bingsu', 'canhga'].includes(id) && window.Plats && (it.t === 'ing' || it.t === 'cook' && id === 'bingsu') && window.Plats.icone(g, it.t === 'cook' ? 'CK' : it.id, it.tk.cook.it.id, cx, cy, s * .95)) return; if (it.t === 'ing' && window.Mets && window.Mets.a(id) && window.Mets.icone(g, id, it.id, cx, cy, s * .98)) return;
      if (it.t === 'cook' || it.id === 'CK') { drawCooked(g, it.tk.cook.it, cx, cy, s * .9, LV[it.tk.cook.lvl]); return; }
      if (it.t === 'pour') { const v = PL[it.tk.pour]; g.save(); g.beginPath(); g.moveTo(cx - s * .34, cy - s * .3); g.quadraticCurveTo(cx - s * .34, cy + s * .34, cx, cy + s * .34); g.quadraticCurveTo(cx + s * .34, cy + s * .34, cx + s * .34, cy - s * .3); g.closePath(); g.fillStyle = '#fff'; g.fill(); g.clip(); g.fillStyle = pourCol(it.tk); g.fillRect(cx - s * .4, cy + s * .34 - s * .64 * v, s * .8, s); g.restore(); g.strokeStyle = '#c8402a'; g.lineWidth = s * .05; g.beginPath(); g.moveTo(cx - s * .34, cy - s * .3); g.quadraticCurveTo(cx - s * .34, cy + s * .34, cx, cy + s * .34); g.quadraticCurveTo(cx + s * .34, cy + s * .34, cx + s * .34, cy - s * .3); g.stroke(); return; }
      drawFood(g, it.id, cx, cy, s * .85, t); };
    // ---- ticket accroché à droite
    const drawTicket = (g, tk) => { const x0 = TX, y0 = 96, w = TW, h = 520;
      g.save(); g.shadowColor = '#0006'; g.shadowBlur = 14; g.shadowOffsetY = 6; box(g, x0, y0, w, h, 6, '#fffdf2'); g.restore();
      g.fillStyle = '#fffdf2'; g.beginPath(); g.moveTo(x0, y0 + h); for (let i = 0; i <= 12; i++) g.lineTo(x0 + i * w / 12, y0 + h + (i % 2 ? 8 : 0)); g.lineTo(x0 + w, y0 + h - 2); g.fill();
      box(g, x0 + w / 2 - 34, y0 - 12, 68, 22, 4, '#a8acb4'); box(g, x0, y0 + 10, w, 5, 0, '#e8402a');
      if (!tk) { txt(g, '🧾', x0 + w / 2, y0 + h / 2, 50, '#000', 'center', 400, false); return; }
      g.drawImage(faceImg(tk.c), x0 + 14, y0 + 22, 54, 54); txt(g, `#${tk.n}`, x0 + 80, y0 + 50, 30, '#3a2a1a', 'left', 900, false); fit(g, tk.c.nm, x0 + 140, y0 + 50, 18, w - 150, '#8a7a6a'); if (tk.sig) fit(g, '★ ' + X(tk.sig), x0 + w / 2, y0 + 88, 16, w - 20, '#a8602a', 'center', 900);
      let y = y0 + (tk.sig ? 102 : 86); const row = (label, ok, draw) => { box(g, x0 + 8, y, w - 16, 46, 8, ok ? '#d8f6d8' : '#f4ecd8'); draw(x0 + 36, y + 23); fit(g, label, x0 + 68, y + 23, 17, w - 110, '#3a2a1a', 'left', 800); if (ok) txt(g, '✓', x0 + w - 24, y + 23, 22, '#2a8a3a', 'center', 900, false); y += 50; };
      row(X(OP.l[tk.opt].n), tk.optv === tk.opt, (cx, cy) => drawItem(g, { t: 'opt', tk }, cx, cy, 46)); STN.forEach(s => { if (s === 'cook') row(X(C.cook.levels[tk.cook.lvl]), done(tk, 'cook'), (cx, cy) => drawItem(g, { t: 'cook', tk }, cx, cy, 44)); if (s === 'pour') row(X(C.pour.levels[tk.pour]), done(tk, 'pour'), (cx, cy) => drawItem(g, { t: 'pour', tk }, cx, cy, 42)); });
      const lg = lignes(tk), list = tk.build.map(id2 => ({ t: 'ing', id: id2, tk })), avail = y0 + h - y - 8, stp = Math.min(54, avail / Math.max(1, list.length)), ord = C.build.ordered;
      if (ord) txt(g, '⬆', x0 + 16, y + avail / 2, 18, '#b0a080', 'center', 900, false);
      list.forEach((it, i) => { const j = ord ? list.length - 1 - i : i, cy = y + stp * (j + .5), ok = lg[i].ok;
        drawItem(g, it, x0 + 58, cy, Math.min(stp * 1.05, 52)); const d = it.id === 'CK' ? tk.cook.it : ingOf(it.id); if (d) fit(g, X(d.n), x0 + 92, cy, 16, w - 130, '#3a2a1a');
        if (ok != null && lg[i].am == null) txt(g, ok ? '✓' : '✗', x0 + w - 22, cy, 22, ok ? '#2a8a3a' : '#c83a2a', 'center', 900, false); }); };
    const faceImgs = new Map(); const faceImg = c => { const m = mood(c), key = c.id + m + (PS.sprite(c, m) ? 'i' : ''); let im = faceImgs.get(key); if (!im) { im = new Image(); im.src = faceURL(c, m); faceImgs.set(key, im); } return im; };
    // au four : la vraie pizza garnie, ou le moule dont la pâte gonfle
    const auFour = (g, tk, p, R2) => { if (id === 'pizza') { const q = R2 * 1.75 / 384; g.scale(q, q); K.plat(g, id, tk, t, { cuit: p, four: true }); return; } const h = R2 * (.3 + .3 * Math.min(1, tk.pl)), w = R2 * .72, c = cookHex(tk.cook.it, p), up = R2 * .34 * Math.min(1, p / .7); g.translate(0, R2 * .27);
      g.fillStyle = shade(c, -.15); g.beginPath(); g.moveTo(-w * .98, -h + 4); g.bezierCurveTo(-w, -h - up * 1.2, w, -h - up * 1.2, w * .98, -h + 4); g.fill(); g.fillStyle = c; g.beginPath(); g.moveTo(-w * .93, -h + 2); g.bezierCurveTo(-w * .95, -h - up * 1.08, w * .95, -h - up * 1.08, w * .93, -h + 2); g.fill(); ell(g, -w * .3, -h - up * .5, w * .24, up * .14, '#ffffff44', -.15); if (p > .5) line(g, [[-w * .3, -h - up * .62], [0, -h - up * .5], [w * .25, -h - up * .64]], shade(c, -.25), 3);
      if (window.Mets && window.Mets.moule(g, w, h)) return; const m = g.createLinearGradient(-w, 0, w, 0); m.addColorStop(0, '#7d838d'); m.addColorStop(.35, '#dfe4ea'); m.addColorStop(1, '#6d737d'); g.fillStyle = m; g.beginPath(); g.moveTo(-w * 1.04, -h); g.lineTo(-w * .94, 0); g.lineTo(w * .94, 0); g.lineTo(w * 1.04, -h); g.fill(); box(g, -w * 1.1, -h - 4, w * 2.2, 8, 4, '#c3c9d1'); };
    // ---- cuisson
    const drawCook = g => { const v3 = kitchen(g, false);
      // hotte
      if (!v3) { g.fillStyle = '#b8bec6'; g.beginPath(); g.moveTo(SX0 - 30, 150); g.lineTo(SX1 + 10, 150); g.lineTo(SX1 - 40, 40); g.lineTo(SX0 + 20, 40); g.fill(); box(g, SX0 - 34, 146, SX1 - SX0 + 48, 16, 4, '#9aa0aa'); }
      for (let i = 0; i < slotsN; i++) { const { cx, cy, R2, gx } = slotGeo(i), s = slots[i], kind = C.cook.kind, on = !!s;
        if (kind === 'oven') ell(g, cx, cy + R2 * 1.06, R2 * 1.22, R2 * .1, '#00000038'); else if (kind === 'fry' || kind === 'grill') ell(g, cx, cy + R2 * (kind === 'fry' ? .8 : .76), R2 * 1.24, R2 * .14, '#00000040'); else ell(g, cx, cy + R2 * .86, R2 * 1.2, R2 * .16, '#00000030');
        if (kind === 'pan') { ell(g, cx, cy + R2 * .8, R2 * .9, R2 * .15, '#17171c'); ell(g, cx, cy + R2 * .775, R2 * .8, R2 * .11, '#33333b'); }
        if ((kind === 'pot' || kind === 'pan') && on) { g.save(); g.globalCompositeOperation = 'lighter'; for (let j = 0; j < 11; j++) { const a = (j - 5) / 5, x = cx + a * R2 * .72, y = cy + R2 * (.8 + .07 * Math.sqrt(1 - a * a)), h = R2 * (.2 + .035 * Math.sin(t * 17 + j * 2.3)), l = R2 * .055, q = g.createLinearGradient(0, y, 0, y - h); q.addColorStop(0, '#1a5cff00'); q.addColorStop(.25, '#2a78ffcc'); q.addColorStop(.7, '#6ab8ffaa'); q.addColorStop(1, '#ffc06a00'); g.fillStyle = q; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x - l * 1.6, y - h * .3, x - l * .3, y - h * .6, x + Math.sin(t * 13 + j) * 2, y - h); g.bezierCurveTo(x + l * .3, y - h * .6, x + l * 1.6, y - h * .3, x, y); g.fill(); } g.restore(); }
        if (!window.Mets && kind !== 'oven' && kind !== 'blender' && on) for (let j = 0; j < 9; j++) { const fl = Math.sin(t * 30 + j * 2) * 4; ell(g, cx + (j - 4) * R2 * .2, cy + R2 * .78 + fl * .3, R2 * .06, R2 * (.14 + Math.abs(fl) * .01), j % 3 ? '#4a8aff' : '#ffa030'); }
        const a3 = window.Mets && kind !== 'blender' && window.Mets.appareil(g, kind, cx, cy, R2, on);
        if (a3 && kind === 'pot') { ell(g, cx, cy - R2 * .53, R2 * .925, R2 * .232, C.cook.liquid ? C.cook.liquid(s) : '#c89a52'); g.save(); g.beginPath(); g.ellipse(cx, cy - R2 * .53, R2 * .925, R2 * .232, 0, 0, TAU); g.clip(); ell(g, cx, cy - R2 * .72, R2 * .95, R2 * .16, '#00000026'); ell(g, cx - R2 * .4, cy - R2 * .42, R2 * .3, R2 * .035, '#ffffff4c', -.05); if (on) for (let j = 0; j < 9; j++) { const f = (t * 1.2 + j * .37) % 1; g.strokeStyle = `rgba(255,255,255,${.7 * (1 - f)})`; g.lineWidth = 2; g.beginPath(); g.arc(cx + Math.sin(j * 2.4) * R2 * .72, cy - R2 * .52 + Math.cos(j * 1.9) * R2 * .13, R2 * (.02 + .05 * f), 0, TAU); g.stroke(); } g.restore(); }
        else if (a3 && kind === 'fry') { if (on) for (let j = 0; j < 26; j++) { const f = (t * (1.1 + (j % 4) * .3) + j * .37) % 1; circ(g, cx + (((j * 61) % 100) / 50 - 1) * R2 * .88, cy - R2 * .06 + (((j * 37) % 100) / 50 - 1) * R2 * .44, R2 * (.02 + .045 * f), `rgba(255,250,214,${.85 - f * .8})`); } }
        else if (a3) { /* image rendue */ }
        else if (kind === 'pot') { ell(g, cx, cy + R2 * .82, R2 * 1.1, R2 * .2, '#1a1a1e'); const gp = g.createLinearGradient(cx - R2, 0, cx + R2, 0); gp.addColorStop(0, '#7a7e88'); gp.addColorStop(.4, '#d8dce4'); gp.addColorStop(1, '#6a6e78'); g.fillStyle = gp; g.beginPath(); g.roundRect(cx - R2, cy - R2 * .55, R2 * 2, R2 * 1.35, [4, 4, 18, 18]); g.fill(); box(g, cx - R2 * 1.25, cy - R2 * .4, R2 * .3, R2 * .14, 5, '#3a3a40'); box(g, cx + R2 * .95, cy - R2 * .4, R2 * .3, R2 * .14, 5, '#3a3a40'); ell(g, cx, cy - R2 * .55, R2, R2 * .26, '#9aa0aa'); ell(g, cx, cy - R2 * .53, R2 * .9, R2 * .22, C.cook.liquid ? C.cook.liquid(s) : '#c89a52');
          if (on) for (let j = 0; j < 5; j++) circ(g, cx + Math.sin(t * 3 + j * 2) * R2 * .6, cy - R2 * .52 + Math.cos(t * 4 + j) * R2 * .05, R2 * .04, '#ffffff66'); }
        else if (kind === 'pan') { box(g, cx + R2 * .9, cy - R2 * .07, R2 * .9, R2 * .16, R2 * .08, '#6a4022'); ell(g, cx, cy + R2 * .06, R2 * 1.02, R2 * .74, '#141416'); ell(g, cx, cy, R2, R2 * .72, '#2a2a2e'); ell(g, cx, cy, R2 * .86, R2 * .6, '#38383e'); gloss(g, cx - R2 * .5, cy - R2 * .3, R2 * .25, R2 * .06); }
        else if (kind === 'grill') { box(g, cx - R2 * 1.15, cy - R2 * .6, R2 * 2.3, R2 * 1.4, 10, '#2a2a2e'); const gg = g.createRadialGradient(cx, cy, 2, cx, cy, R2 * 1.2); gg.addColorStop(0, on ? '#ff8a2a' : '#5a3a2a'); gg.addColorStop(1, on ? '#8a1a0a' : '#2a1a14'); g.fillStyle = gg; g.fillRect(cx - R2 * 1.05, cy - R2 * .5, R2 * 2.1, R2 * 1.2); for (let j = 0; j < 12; j++) circ(g, cx + ((j * 37) % 20 - 10) * R2 * .09, cy + ((j * 53) % 10 - 5) * R2 * .08, R2 * .09, on ? (j % 3 ? '#3a1a10' : '#ffb04a') : '#2a2020'); for (let j = -4; j <= 4; j++) line(g, [[cx + j * R2 * .24, cy - R2 * .5], [cx + j * R2 * .24, cy + R2 * .7]], '#8a8e96', 4); }
        else if (kind === 'fry') { const x0 = cx - R2 * 1.15, y0 = cy - R2 * .72, w = R2 * 2.3, h = R2 * 1.5; box(g, x0, y0 + 8, w, h, 14, '#5a606a'); const gm = g.createLinearGradient(x0, 0, x0 + w, 0); gm.addColorStop(0, '#9aa0aa'); gm.addColorStop(.4, '#eef1f5'); gm.addColorStop(1, '#8a909a'); box(g, x0, y0, w, h, 14, gm); box(g, x0 + 12, y0 + 12, w - 24, h - 30, 12, '#6a4a16'); const gh2 = g.createRadialGradient(cx, cy, 6, cx, cy, R2 * 1.2); gh2.addColorStop(0, on ? '#ffd45a' : '#f0c04a'); gh2.addColorStop(1, on ? '#e09a1e' : '#c88a1e'); box(g, x0 + 16, y0 + 18, w - 32, h - 40, 10, gh2);
          if (on) for (let j = 0; j < 22; j++) { const f = (t * (1.1 + (j % 4) * .3) + j * .37) % 1; circ(g, x0 + 30 + ((j * 61) % 100) / 100 * (w - 60), y0 + 32 + ((j * 37) % 100) / 100 * (h - 66), R2 * (.02 + .045 * f), `rgba(255,250,214,${.85 - f * .8})`); }
          g.strokeStyle = '#7a808a66'; g.lineWidth = 2; for (let j = 1; j < 9; j++) { g.beginPath(); g.moveTo(x0 + 16 + j * (w - 32) / 9, y0 + 18); g.lineTo(x0 + 16 + j * (w - 32) / 9, y0 + h - 22); g.stroke(); } for (let j = 1; j < 5; j++) { g.beginPath(); g.moveTo(x0 + 16, y0 + 18 + j * (h - 40) / 5); g.lineTo(x0 + w - 16, y0 + 18 + j * (h - 40) / 5); g.stroke(); } g.strokeStyle = '#c6ccd4'; g.lineWidth = 5; g.beginPath(); g.roundRect(x0 + 16, y0 + 18, w - 32, h - 40, 10); g.stroke(); box(g, cx - 13, y0 + h - 26, 26, R2 * .5, 10, '#2e3238'); }
        else if (kind === 'blender') { const top2 = cy - R2 * 1.45, bot = cy + R2 * .3, hT = R2 * .62, hB = R2 * .44, sh2 = on ? Math.sin(t * 70) * 1.6 : 0;
          const mx = window.Mets && window.Mets.appareil(g, 'blender', cx, cy, R2, on); if (!mx) { ell(g, cx, cy + R2 * .9, R2 * .85, R2 * .14, '#00000026'); box(g, cx - R2 * .72, bot, R2 * 1.44, R2 * .58, 16, '#3a3e48'); box(g, cx - R2 * .72, bot, R2 * 1.44, R2 * .12, [16, 16, 0, 0], '#4a4f5a'); circ(g, cx, bot + R2 * .32, R2 * .11, on ? '#5ae07a' : '#8a8e96'); }
          g.save(); g.translate(sh2, 0); const jar = () => { g.beginPath(); g.moveTo(cx - hT, top2); g.lineTo(cx - hB, bot); g.lineTo(cx + hB, bot); g.lineTo(cx + hT, top2); g.closePath(); };
          g.fillStyle = '#ffffff30'; jar(); g.fill();
          if (s) { const it2 = s.tk.cook.it, col = cookHex(it2, s.p), lv = top2 + (bot - top2) * .32; g.save(); jar(); g.clip(); g.fillStyle = col; g.beginPath(); g.moveTo(cx - hT, bot);
            for (let j = 0; j <= 16; j++) { const xx = cx - hT + j * hT * 2 / 16; g.lineTo(xx, lv + Math.sin(xx * .06 + t * 14) * 5 - Math.cos((xx - cx) / hT * 1.6) * 14); } g.lineTo(cx + hT, bot); g.closePath(); g.fill();
            ell(g, cx, lv + 6, hT * .35, 9, shade(col, -.12)); const nch = Math.round(9 * Math.max(0, 1 - s.p / LV[2]));
            for (let j = 0; j < nch; j++) { const a = t * 9 + j * .7, rr2 = hB * (.25 + (j % 3) * .2), yy = lv + 24 + ((j * 41) % Math.max(10, bot - lv - 40)); g.save(); g.translate(cx + Math.cos(a) * rr2, yy); g.rotate(a); box(g, -9, -9, 18, 18, 4, `rgb(${it2.raw.join(',')})`); g.restore(); }
            if (s.p > 1) for (let j = 0; j < 6; j++) circ(g, cx + Math.sin(j * 2.1 + t * 3) * hT * .6, lv - 4 + Math.cos(j * 1.7) * 4, 6, '#ffffffaa');
            g.restore(); }
          if (mx) { if (s) window.Mets.appareil(g, 'blender', cx, cy, R2, on); line(g, [[cx - hT * .82, top2 + 20], [cx - hB * .85, bot - 16]], '#ffffff5a', 6); g.restore(); } else {
          g.strokeStyle = '#d0dce8'; g.lineWidth = 5; jar(); g.stroke(); line(g, [[cx - hT * .82, top2 + 20], [cx - hB * .85, bot - 16]], '#ffffff70', 7);
          g.strokeStyle = '#d0dce8'; g.lineWidth = 12; g.beginPath(); g.moveTo(cx + hT * .92, top2 + 30); g.quadraticCurveTo(cx + hT * 1.55, (top2 + bot) / 2, cx + hB * .98, bot - 24); g.stroke();
          box(g, cx - hT - 8, top2 - 20, hT * 2 + 16, 22, 8, '#3a3e48'); box(g, cx - 14, top2 - 34, 28, 16, 5, '#4a4f5a');
          if (on) for (let j = 0; j < 3; j++) line(g, [[cx + Math.cos(t * 40 + j * 2.1) * hB * .5, bot - 8], [cx - Math.cos(t * 40 + j * 2.1) * hB * .5, bot - 8]], '#c8ccd4', 3);
          g.restore(); } }
        else { box(g, cx - R2 * 1.2, cy - R2 * 1.05, R2 * 2.4, R2 * 2.1, 12, '#d0d4dc'); box(g, cx - R2 * 1.2, cy - R2 * 1.05, R2 * 2.4, R2 * .3, [12, 12, 0, 0], '#a8aeb8'); for (let j = 0; j < 3; j++) circ(g, cx - R2 * .6 + j * R2 * .6, cy - R2 * .9, R2 * .07, '#3a3a40');
          const gw = g.createLinearGradient(0, cy - R2 * .6, 0, cy + R2 * .8); gw.addColorStop(0, on ? '#ff9a3a' : '#2a2a2e'); gw.addColorStop(1, on ? '#a83a10' : '#141416'); box(g, cx - R2, cy - R2 * .6, R2 * 2, R2 * 1.4, 10, gw); line(g, [[cx - R2 * .9, cy + R2 * .3], [cx + R2 * .9, cy + R2 * .3]], '#8a8e96', 3); box(g, cx - R2 * .7, cy - R2 * .85, R2 * 1.4, R2 * .12, 6, '#6a6e78'); }
        if (!s) { if (sel && !sel.ck && !cooking(sel) && !missing(sel, 'cook').length) { const pu = (t * 2) % 1; g.strokeStyle = `rgba(255,210,122,${1 - pu})`; g.lineWidth = 6; g.beginPath(); g.arc(cx, cy, R2 * (.5 + pu * .5), 0, TAU); g.stroke(); txt(g, '+', cx, cy, R2 * .6, '#ffd27a'); } continue; }
        const it = s.tk.cook.it, jump = s.fx > 0 ? Math.sin(s.fx / .45 * Math.PI) * R2 * .9 : 0, sq = s.fx > 0 ? Math.max(.08, Math.abs(Math.cos(s.fx / .45 * Math.PI))) : 1;
        if (kind !== 'blender') { g.save(); const fy = kind === 'pot' ? cy - R2 * .6 : kind === 'oven' ? cy + R2 * .05 : cy; g.translate(cx, fy - jump); g.scale(1, sq * (kind === 'pot' ? .5 : kind === 'pan' || kind === 'fry' ? .78 : kind === 'grill' ? .8 : 1)); if (kind === 'oven') auFour(g, s.tk, s.p, R2); else if (id === 'donut') { const ok = window.Mets && window.Mets.beignet(g, s.tk, s.p, R2 * 1.02); if (!ok) drawCooked(g, it, 0, 0, R2 * 1.6, s.p); } else if (kind === 'fry') [[-.42, -.24], [.44, -.16], [0, .3]].forEach(([a, b], j) => drawCooked(g, it, a * R2 + Math.sin(t * 5 + j * 2) * 2, b * R2 + Math.cos(t * 4 + j) * 2, R2 * .98, s.p)); else drawCooked(g, it, 0, 0, R2 * 1.6, s.p); g.restore();
        if (s.p > 1) { for (let j = 0; j < 3; j++) { const f = (t * 1.5 + j / 3) % 1; circ(g, cx + (j - 1) * R2 * .4, cy - R2 * .6 - f * R2, R2 * (.12 + f * .15), `rgba(60,50,50,${.6 - f * .5})`); } }
        if ((t * 60 + i) % 3 < 1) steam.push({ x: cx + Math.sin(t * 77 + i) * R2 * .5, y: cy - R2 * .7, t: 1 }); }
        // jauge : trois cuissons et la cible ⭐ du ticket
        const gy0 = 200, gh = 380, gw2 = 20, yOf = p => gy0 + gh - gh * Math.min(1.3, p) / 1.3;
        const gg = g.createLinearGradient(0, gy0 + gh, 0, gy0); gg.addColorStop(0, '#f4ecd8'); gg.addColorStop(.45, '#f0c04a'); gg.addColorStop(.7, '#c87a2a'); gg.addColorStop(.77, '#e83a2a'); gg.addColorStop(1, '#2a1a1a');
        box(g, gx - gw2 / 2 - 4, gy0 - 4, gw2 + 8, gh + 8, 8, '#1a1a1e'); box(g, gx - gw2 / 2, gy0, gw2, gh, 5, gg);
        LV.forEach((v, j) => { box(g, gx - gw2 * .8, yOf(v) - 1.5, gw2 * 1.6, 3, 1, '#000a'); if (j === s.tk.cook.lvl) txt(g, '⭐', gx - gw2 * 1.5, yOf(v), 26, '#000', 'center', 400, false); });
        const ny = yOf(s.p); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(gx + gw2 * .6, ny); g.lineTo(gx + gw2 * 1.8, ny - 10); g.lineTo(gx + gw2 * 1.8, ny + 10); g.fill(); box(g, gx - gw2 * .7, ny - 2, gw2 * 1.4, 4, 2, '#fff');
        box(g, cx - 46, 168, 92, 34, 6, '#fffdf2'); txt(g, `#${s.tk.n}${C.cook.flip ? (s.side ? ' 2/2' : ' 1/2') : ''}`, cx, 185, 20, '#3a2a1a', 'center', 900, false); }
      steam.forEach(s2 => circ(g, s2.x, s2.y, 8 + (1 - s2.t) * 16, `rgba(255,255,255,${s2.t * .3})`)); };
    // ---- plans de travail
    const cadre = (g, b, s) => { const G = benchGeo(b, s), tk = bench[b], on = tk && tk === sel, w = narrow ? (G.act ? 660 : 226) : s === 'pour' ? 430 : 442, x0 = G.act && narrow ? 62 : G.cx - w / 2, y0 = narrow ? 206 : 142, y1 = narrow ? 712 : s === 'pour' ? 634 : 546;
      box(g, x0, y0, w, y1 - y0, 24, on ? '#fff8e666' : '#ffffff2b'); g.strokeStyle = on ? '#ffc94a' : '#ffffff66'; g.lineWidth = on ? 5 : 2.5; if (!tk) g.setLineDash([14, 10]); g.beginPath(); g.roundRect(x0, y0, w, y1 - y0, 24); g.stroke(); g.setLineDash([]);
      if (!tk) { const cy = (y0 + y1) / 2, r = narrow && !G.act ? 34 : 46; circ(g, G.cx, cy - 20, r, '#ffffffcc'); txt(g, '+', G.cx, cy - 18, r * 1.3, '#b07a2a', 'center', 900, false); fit(g, L('tFree'), G.cx, cy + 54, narrow ? 24 : 20, w - 24, '#4a3520', 'center', 800); return; }
      if (narrow && !G.act) { box(g, x0 + 10, y0 + 10, 82, 40, 10, '#fffdf2'); txt(g, '#' + tk.n, x0 + 51, y0 + 31, 28, '#3a2a1a', 'center', 900, false); if (done(tk, s)) txt(g, '✓', x0 + w - 32, y0 + 31, 36, '#2a8a3a', 'center', 900, false); return; }
      // bande de commande au-dessus du plat : ce qu'il reste à faire
      const lg = s === 'build' ? lignes(tk) : [], z = narrow ? 58 : 42, sw = s === 'build' ? Math.min(w - 16, 62 + lg.length * z) : Math.min(w - 16, 330), h = narrow ? 58 : 44, sx = x0 + (w - sw) / 2, sy = y0 + 8, st = (sw - 66) / Math.max(1, lg.length);
      box(g, sx, sy, sw, h, 14, '#fffdf2'); txt(g, (tk.c.vip ? '👑' : '#') + tk.n, sx + 30, sy + h / 2 + 1, narrow ? 28 : 21, '#3a2a1a', 'center', 900, false);
      if (s === 'build') lg.forEach((l, i) => { const cx = sx + 60 + st * (i + .5), cy = sy + h / 2; if (l.am != null) box(g, cx - st / 2 + 2, sy + 3, st - 4, h - 6, 9, '#ffe7a8'); g.save(); if (l.ok != null && l.am == null) g.globalAlpha = .38; drawItem(g, { t: 'ing', id: l.id, tk }, cx, cy, Math.min(st, h) * 1.02); g.restore();
        if (l.am != null) { box(g, cx - st / 2 + 5, sy + h - 8, st - 10, 5, 2, '#00000022'); box(g, cx - st / 2 + 5, sy + h - 8, Math.max(3, (st - 10) * Math.min(1, l.am)), 5, 2, '#2fae52'); } else if (l.ok != null) txt(g, l.ok ? '✓' : '✗', cx, cy, h * .62, l.ok ? '#1f8a3a' : '#d03a2a', 'center', 900, false); });
      else { drawItem(g, { t: 'pour', tk }, sx + 78, sy + h / 2, h * .82); fit(g, X(C.pour.levels[tk.pour]), sx + 104, sy + h / 2 + 1, narrow ? 26 : 19, sw - 140, '#3a2a1a', 'left', 800); if (done(tk, 'pour')) txt(g, '✓', sx + sw - 20, sy + h / 2, 24, '#2a8a3a', 'center', 900, false); } };
    // ---- dosage
    const tilts = [.12, .12];
    const moule = (g, tk) => { const h = 200, w = 178, col = tk.cook.it.id === 'choco' ? '#8a5a3e' : tk.cook.it.id === 'tra' ? '#c2d68c' : '#f8e0a0', v = Math.min(1.08, tk.pl), forme = () => { g.beginPath(); g.moveTo(-w, -h); g.lineTo(-w * .92, -10); g.quadraticCurveTo(-w * .92, 0, -w * .86, 0); g.lineTo(w * .86, 0); g.quadraticCurveTo(w * .92, 0, w * .92, -10); g.lineTo(w, -h); g.closePath(); };
      const m3 = window.Mets && window.Mets.piece(g, 'moulev'); if (m3) { ell(g, 0, 4, w * .96, 14, '#0003'); if (v > 0) { const y = -h * v, R = q => w * (.86 + .14 * q), q = g.createLinearGradient(-w, 0, w, 0); q.addColorStop(0, shade(col, -.12)); q.addColorStop(.35, shade(col, .12)); q.addColorStop(1, shade(col, -.2)); g.fillStyle = q; g.beginPath(); g.moveTo(-R(v), y); g.lineTo(-R(0), -3); g.ellipse(0, -3, R(0), 9, 0, Math.PI, 0, true); g.lineTo(R(v), y); g.fill(); ell(g, 0, y, R(v), 12, shade(col, .22)); for (let j = 0; j < 8; j++) circ(g, -w * .7 + j * w * .2, y * (.2 + (j * 37 % 50) / 100), 3 + j % 3, '#ffffff44'); } window.Mets.piece(g, 'moulev'); return; }
      ell(g, 0, 4, w * .96, 14, '#0003'); const m = g.createLinearGradient(-w, 0, w, 0); m.addColorStop(0, '#8a909a'); m.addColorStop(.3, '#e6eaef'); m.addColorStop(1, '#7c828c'); g.fillStyle = m; forme(); g.fill(); g.save(); g.translate(0, -8); g.scale(.92, .9); g.fillStyle = '#59606a55'; forme(); g.fill(); g.clip();
      if (v > 0) { const y = -h * v, q = g.createLinearGradient(0, y, 0, 0); q.addColorStop(0, shade(col, .2)); q.addColorStop(1, shade(col, -.15)); g.fillStyle = q; g.beginPath(); g.moveTo(-w, 0); for (let j = 0; j <= 20; j++) g.lineTo(-w + j * w / 10, y + Math.sin(j * .9 + t * 5) * 2.5); g.lineTo(w, 0); g.fill(); for (let j = 0; j < 8; j++) circ(g, -w * .7 + j * w * .2, y * (.25 + (j * 37 % 50) / 100), 3 + j % 3, '#ffffff44'); } g.restore(); box(g, -w - 8, -h - 6, w * 2 + 16, 12, 6, '#c6ccd4'); if (tk.optv != null) { g.save(); g.translate(w * .55, 0); g.restore(); } };
    const tasse = (g, tk) => { const w = 178, h = 150, forme = () => { g.beginPath(); g.moveTo(-w, -h); g.bezierCurveTo(-w * .98, -h * .2, -w * .5, 0, -w * .32, 0); g.lineTo(w * .32, 0); g.bezierCurveTo(w * .5, 0, w * .98, -h * .2, w, -h); g.closePath(); }; ell(g, 0, 6, w * .6, 13, '#0003'); const m3 = window.Mets && window.Mets.piece(g, 'tasse'); if (!m3) { const m = g.createLinearGradient(-w, 0, w, 0); m.addColorStop(0, '#cfd8e6'); m.addColorStop(.35, '#ffffff'); m.addColorStop(1, '#b9c5d6'); g.fillStyle = m; forme(); g.fill(); g.save(); forme(); g.clip(); g.strokeStyle = '#2f62b8'; g.lineWidth = 6; g.beginPath(); g.moveTo(-w, -h + 26); g.lineTo(w, -h + 26); g.stroke(); for (let j = 0; j < 7; j++) leaf(g, -w * .74 + j * w * .22, -h * .42, 24, 8, j % 2 ? -.6 : .6, '#3a70c8'); g.restore();
      ell(g, 0, -h, w, 26, '#eef2f8'); } g.save(); g.beginPath(); g.ellipse(0, -h, w - 7, 22, 0, 0, TAU); g.clip(); if (!m3) ell(g, 0, -h, w, 26, '#c9d3e0'); const v = Math.min(1.05, tk.pl); if (v > 0) { const r = (.5 + .5 * v) * (w - 7); ell(g, 0, -h + (1 - v) * 16, r, 22 * (.55 + .45 * v), C.pour.col); ell(g, -r * .3, -h + (1 - v) * 14 - 4, r * .26, 3, '#ffffff66'); if (id === 'banhxeo' || id === 'comtam') for (let j = 0; j < 7; j++) ell(g, Math.cos(j * 2.4) * r * .55, -h + (1 - v) * 16 + Math.sin(j * 2.4) * 9 * v, 6, 2.6, j % 2 ? '#e03a22' : '#fff2c8', j); } g.restore(); if (m3) return; g.strokeStyle = '#2f62b8'; g.lineWidth = 3; g.beginPath(); g.ellipse(0, -h, w - 2, 25, 0, 0, TAU); g.stroke(); };
    const ustensile = (g, tx, ty, a, pc) => { g.save(); g.translate(tx, ty); g.rotate(a); const kd = C.pour.kind, M = window.Mets, p3 = n => !!M && M.piece(g, n);
      if ((kd === 'bowl' || kd === 'dough') && p3('louchep')) { ell(g, 14, 0, 37, 7.5, pc); ell(g, 6, -2, 12, 2, '#ffffff66'); g.restore(); return; }
      if (kd === 'drizzle' && M) { g.save(); g.rotate(Math.PI - .25); const ok = p3('saucep'); g.restore(); if (ok) { g.restore(); return; } }
      if (kd === 'mold' && p3('saladier')) { ell(g, 0, -10, 58, 10.5, pc); ell(g, -16, -13, 18, 2.4, '#ffffff66'); g.restore(); return; }
      if (kd === 'glass' && p3('pichet')) { g.fillStyle = pc; g.beginPath(); g.moveTo(-41, -46); g.lineTo(-35, 20); g.ellipse(0, 20, 35, 5, 0, Math.PI, 0, true); g.lineTo(41, -46); g.fill(); ell(g, 0, -46, 41, 6, shade(pc, .18)); p3('pichet'); g.restore(); return; }
      if (kd === 'cup' && p3('theiere')) { g.restore(); return; }
      if (kd === 'bowl' || kd === 'dough') { line(g, [[-120, -52], [-20, -6]], '#8a8e96', 11); g.fillStyle = '#c4c9d1'; g.beginPath(); g.arc(14, 0, 40, 0, Math.PI); g.fill(); ell(g, 14, 0, 40, 9, pc); }
      else if (kd === 'drizzle') { g.rotate(Math.PI - .25); box(g, -24, -6, 48, 96, 16, '#d8402a'); box(g, -24, 26, 48, 34, 0, '#fff4e0'); g.fillStyle = '#f4f0ea'; g.beginPath(); g.moveTo(-15, -4); g.lineTo(-4, -34); g.lineTo(4, -34); g.lineTo(15, -4); g.fill(); }
      else if (kd === 'glass') { g.fillStyle = '#ffffff50'; g.beginPath(); g.moveTo(-46, -100); g.lineTo(-34, 24); g.lineTo(34, 24); g.lineTo(46, -100); g.closePath(); g.fill(); g.save(); g.clip(); g.fillStyle = pc; g.fillRect(-60, -46, 120, 90); g.restore(); g.strokeStyle = '#d0dce8'; g.lineWidth = 5; g.stroke(); g.fillStyle = '#d0dce8'; g.beginPath(); g.moveTo(46, -100); g.lineTo(72, -92); g.lineTo(44, -80); g.fill(); box(g, -40, 24, 80, 22, 8, '#3a3e48'); }
      else if (kd === 'mold') { g.fillStyle = '#eceef4'; g.beginPath(); g.arc(0, -10, 62, 0, Math.PI); g.fill(); ell(g, 0, -10, 62, 13, '#cfd5de'); ell(g, 4, -9, 54, 10, pc); }
      else { box(g, -42, -52, 84, 76, 26, '#f7efe0'); g.fillStyle = '#f7efe0'; g.beginPath(); g.moveTo(32, -30); g.quadraticCurveTo(58, -26, 74, -46); g.lineTo(80, -36); g.quadraticCurveTo(62, -2, 34, 2); g.fill(); g.strokeStyle = '#c8a070'; g.lineWidth = 8; g.beginPath(); g.arc(-46, -14, 23, Math.PI * .5, Math.PI * 1.5); g.stroke(); box(g, -24, -62, 48, 12, 6, '#c8a070'); circ(g, 0, -66, 7, '#a87a48'); leaf(g, -18, -12, 34, 9, -.3, '#4a9a6a'); }
      g.restore(); };
    const drawPour = g => { kitchen(g, true); [0, 1].forEach(b => { cadre(g, b, 'pour'); const tk = bench[b]; if (!tk) return; const G = benchGeo(b, 'pour'), v = vueP(), pc = C.pour.kind === 'mold' ? (tk.cook.it.id === 'choco' ? '#8a5a3e' : tk.cook.it.id === 'tra' ? '#c2d68c' : '#f8e0a0') : pourCol(tk), coule = verseB(b), blo = missing(tk, 'pour').length > 0;
        g.save(); if (blo) g.globalAlpha = .45; g.translate(G.cx, G.y); g.scale(G.s, G.s); if (v === 'mold') moule(g, tk); else if (v === 'cup') tasse(g, tk); else K.plat(g, id, tk, t);
        if (id === 'pizza') { g.strokeStyle = '#ffffffcc'; g.lineWidth = 4; g.setLineDash([12, 9]); const r = 152 * Math.min(1.06, .3 + PL[tk.pour] * .8); g.beginPath(); g.ellipse(0, 0, r, r * .585, 0, 0, TAU); g.stroke(); g.setLineDash([]); } g.restore();
        if (narrow && !G.act) return;
        // jauge de dosage à côté du plat
        const gx = G.cx + (narrow ? 288 : 182), y1 = G.y1 - 8, gh = narrow ? 300 : 250, gw = narrow ? 34 : 22, yv = q => y1 - gh * Math.min(1.12, q) / 1.12; box(g, gx - gw / 2 - 4, y1 - gh - 4, gw + 8, gh + 8, 12, '#2a2622dd'); box(g, gx - gw / 2, y1 - gh, gw, gh, 9, '#ffffff22'); const hh = y1 - yv(tk.pl); if (hh > 2) box(g, gx - gw / 2, y1 - hh, gw, hh, Math.min(9, hh / 2), pc);
        PL.forEach((q, j) => { const on = j === tk.pour; line(g, [[gx - gw / 2 - (on ? 8 : 0), yv(q)], [gx + gw / 2 + (on ? 8 : 0), yv(q)]], on ? '#ffcf3a' : '#ffffff88', on ? 5 : 2); if (on) txt(g, '⭐', gx - gw / 2 - (narrow ? 26 : 20), yv(q), narrow ? 34 : 24, '#000', 'center', 400, false); });
        // l'ustensile verse au-dessus du plat
        tilts[b] += ((coule ? .62 : .1) - tilts[b]) * .2; const E = EXT[v], zz = C.pour.kind === 'drizzle', zx = zz ? -166 + 325 * Math.min(1.05, tk.pl) : 0, zy = zz ? Math.sin(tk.pl * 68) * (id === 'donut' ? 62 : 25) : id === 'pizza' || id === 'quanpho' || id === 'tokbokki' ? 0 : id === 'bingsu' ? -128 : id === 'sinhto' ? -(14 + 266 * Math.min(1, tk.pl)) : id === 'che' ? -tk.placed.reduce((q, e) => q + (e.h || 0), 10) : v === 'mold' ? -200 * Math.min(1, tk.pl) : -150 + (1 - Math.min(1, tk.pl)) * 16;
        const ex = G.cx + zx * G.s, ey = G.y + zy * G.s, us = narrow ? 1.3 : 1, tx = zz ? ex : ex - 62 * us, ty = zz ? ey - 46 * us : Math.min(ey, G.y + E[1] * G.s) - (id === 'sinhto' ? 26 : 34) * us - Math.sin(t * 2 + b) * 3;
        if (blo) return; if (coule && !zz) { const sx = tx + (C.pour.kind === 'bowl' || C.pour.kind === 'dough' ? 48 : 68) * us, sy = ty + (C.pour.kind === 'bowl' || C.pour.kind === 'dough' ? 28 : 6) * us; g.strokeStyle = pc; g.lineWidth = 12 * us * (.9 + Math.sin(t * 30) * .1); g.lineCap = 'round'; g.beginPath(); g.moveTo(sx, sy); g.quadraticCurveTo(ex + 10, (sy + ey) / 2, ex + 4, ey); g.stroke(); if (rnd() < .3) burst(ex + 4, ey, 1, [pc], 130, 1, 5); }
        g.save(); g.translate(tx, ty); g.scale(us, us); ustensile(g, 0, 0, zz ? 0 : tilts[b], pc); g.restore(); }); };
    // ---- montage : deux plats, l'ingrédient en main suit le doigt
    const drawBuild = g => { kitchen(g, true); [0, 1].forEach(b => { cadre(g, b, 'build'); const tk = bench[b]; if (!tk) return; const G = benchGeo(b, 'build'), blo = missing(tk, 'build').length > 0; g.save(); if (blo) g.globalAlpha = .5; g.translate(G.cx, G.y); g.scale(G.s, G.s); K.plat(g, id, tk, t); if (held && !rating && G.act && !blo && peut(tk, held)) K.guide(g, id, tk, held, t); g.restore();
        if (blo && G.act) { const s = '⏳ ' + missing(tk, 'build').map(stName).join(', '); box(g, G.cx - 130, 348, 260, 44, 22, '#14110ed0'); fit(g, s, G.cx, 371, 20, 236, '#ffe08a', 'center', 800); } });
      if (held && !pan) { const l = [...ptrs.values()].filter(p => !p.pour).map(p => [p.x, p.y, p.b, !p.stop]); if (!l.length && mouse && mouse[0] < TX - 10 && mouse[1] > 140 && mouse[1] < 560) l.push([mouse[0], mouse[1], benchAt(mouse[0], mouse[1]), false]); l.forEach(([px, py, b, bas]) => { const tk = bench[b]; if (!tk) return; const G = benchGeo(b, 'build'); g.save(); g.translate(px, py); g.scale(G.s, G.s); K.outil(g, id, held, 0, 0, tk, t, bas); g.restore(); }); } };
    // ---- note du client
    const drawRating = g => { const r = rating, m = moodOf(r.pct), w = 1070, h = 490, x0 = (W - w) / 2, y0 = (H - h) / 2, a0 = Math.min(1, r.t / .4), out = r.out != null ? Math.max(0, 1 - r.out / .25) : 1, sc = (.6 + .4 * easeBack(a0)) * (.9 + .1 * out);
      g.fillStyle = `rgba(10,8,6,${.62 * Math.min(1, r.t / .3) * out})`; g.fillRect(0, 0, W, H); g.save(); g.globalAlpha = Math.min(1, r.t / .2) * out; g.translate(W / 2, H / 2); g.scale(sc, sc); g.translate(-W / 2, -H / 2); g.save(); g.shadowColor = '#0008'; g.shadowBlur = 40; g.shadowOffsetY = 14; box(g, x0, y0, w, h, 26, '#fffaf0'); g.restore();
      g.save(); g.beginPath(); g.roundRect(x0 + 20, y0 + 20, 250, h - 40, 20); g.clip(); const bg = g.createLinearGradient(0, y0, 0, y0 + h); bg.addColorStop(0, wall()[1]); bg.addColorStop(1, wall()[0]); g.fillStyle = bg; g.fillRect(x0 + 20, y0 + 20, 250, h - 40);
      const show = r.t > r.parts.length * .3 + .55 ? m : 'neutral'; drawPerson(g, r.tk.c, x0 + 145, y0 + h + 10, 1.45, show, { t: t + r.t, talk: false }); g.restore();
      if (show === 'joy') for (let j = 0; j < 5; j++) { const f = (r.t * .6 + j / 5) % 1, hx = x0 + 60 + j * 45, hy = y0 + 200 - f * 160; g.save(); g.translate(hx, hy); g.scale(1 - f * .4, 1 - f * .4); g.fillStyle = `rgba(255,70,110,${1 - f})`; g.beginPath(); g.moveTo(0, 10); g.bezierCurveTo(-22, -6, -10, -22, 0, -10); g.bezierCurveTo(10, -22, 22, -6, 0, 10); g.fill(); g.restore(); }
      txt(g, `${r.tk.c.nm} · #${r.tk.n}`, x0 + 300, y0 + 52, 30, '#3a2a1a', 'left', 900, false); if (r.tk.sig) fit(g, '★ ' + X(r.tk.sig), x0 + 300, y0 + 84, 18, 440, '#a8602a', 'left', 900);
      { const E = EXT[id], px = x0 + 770, pw = 280, sc2 = Math.min(1.15, 125 / E[0], 330 / (E[2] - E[1])); box(g, px, y0 + 20, pw, h - 40, 20, '#f3e8d4'); g.save(); g.beginPath(); g.roundRect(px, y0 + 20, pw, h - 40, 20); g.clip(); const ha = g.createRadialGradient(px + pw / 2, y0 + h / 2, 20, px + pw / 2, y0 + h / 2, 230); ha.addColorStop(0, '#ffffff'); ha.addColorStop(1, '#ffffff00'); g.fillStyle = ha; g.fillRect(px, y0, pw, h); g.translate(px + pw / 2, y0 + h / 2 - (E[1] + E[2]) / 2 * sc2); g.scale(sc2, sc2); K.plat(g, id, r.tk, t + r.t, { ferme: true }); g.restore(); }
      r.parts.forEach((p, i) => { const y = y0 + 120 + i * 50, f = easeOut(Math.min(1, Math.max(0, (r.t - .25 - i * .3) / .55))), v = Math.round(p[2] * f);
        fit(g, `${p[0]} ${p[1]}`, x0 + 300, y, 22, 196, '#3a2a1a', 'left', 800); const bx = x0 + 505, bw = 170; box(g, bx, y - 11, bw, 22, 11, '#00000010'); if (f > 0) box(g, bx, y - 11, Math.max(22, bw * p[2] * f / 100), 22, 11, p[2] >= 80 ? '#3ac85a' : p[2] >= 50 ? '#f0b83a' : '#e8604a'); txt(g, v + '%', x0 + 750, y, 22, '#3a2a1a', 'right', 900, false); });
      const th = r.parts.length * .3 + .55; if (r.t > th) { const y = y0 + 120 + r.parts.length * 50 + 14, ft = Math.min(1, (r.t - th) / .7), ps = 1 + .25 * Math.max(0, 1 - (r.t - th) / .25); g.save(); g.translate(x0 + 300, y); g.scale(ps, ps); txt(g, `${X(S.total)} ${Math.round(r.pct * easeOut(ft))}%`, 0, 0, 32, r.pct >= 70 ? '#2a8a3a' : '#a85a2a', 'left', 900, false); g.restore(); txt(g, `+${Math.round(r.coins * easeOut(ft))} 🪙`, x0 + 750, y, 30, '#b8801a', 'right', 900, false);
        if (!r.fx) { r.fx = 1; if (r.pct >= 88) burst(W / 2, y0 + 40, 46, ['#ffd84a', '#ff6a8a', '#5ac8ff', '#7ae07a', '#fff'], 620, 1, 9, 'conf'); if (r.coins) burst(x0 + 720, y, 10, ['#ffd84a', '#f0b020'], 320, 1, 9, 'coin'); }
        if (r.cb) fit(g, '🔥 ' + L('combo', { n: r.cb[0], p: r.cb[1] }), x0 + 300, y + 40, 18, 450, '#c8602a', 'left', 800); if (r.crit != null) fit(g, L(r.crit ? 'critOk' : 'critNo'), x0 + 300, y + 68, 19, 450, r.crit ? '#2a8a3a' : '#a83a2a', 'left', 800); }
      g.restore(); };
    const drawScene = (g, s) => { if (s === 'order') { drawLobby(g); return; } if (s === 'cook') drawCook(g); else if (s === 'pour') drawPour(g); else drawBuild(g);
      const e = easeOut(tkSl.f), dx = (1 - e) * (TW + 90); g.save(); g.translate(dx, 0); if (e < 1) { g.translate(TX + TW / 2, 96); g.rotate((1 - e) * .12); g.translate(-TX - TW / 2, -96); } drawTicket(g, sel); g.restore(); };

    // --- déplacements des clients
    const walkTo = (c, tx, ty, ts, dt) => { const dx = tx - c.x, dy = ty - c.y, d = Math.hypot(dx, dy), want = d > 1.5 ? Math.min(320, 60 + d * 3) : 0; c.v = (c.v || 0) + (want - (c.v || 0)) * Math.min(1, dt * 7);
      if (d > 1.5) { const st = Math.min(d, Math.max(20 * dt, c.v * dt)); c.x += dx / d * st; c.y += dy / d * st; c.s += (ts - c.s) * Math.min(1, st / d); c.ph = (c.ph || 0) + st * .05 / Math.max(.5, c.s); c.lean = (c.lean || 0) + (Math.sign(dx) * Math.min(1, Math.abs(dx) / Math.max(1, d)) * .05 - (c.lean || 0)) * Math.min(1, dt * 8); c.walk = true; }
      else { c.x = tx; c.y = ty; c.s = ts; c.v = 0; c.walk = false; c.lean = (c.lean || 0) * Math.max(0, 1 - dt * 8); }
      c.wk = (c.wk || 0) + ((c.walk ? 1 : 0) - (c.wk || 0)) * Math.min(1, dt * 9); };
    const moveAll = dt => { const line0 = taking ? [taking.c].concat(queue) : queue; line0.forEach((c, i) => { const q = QPOS[Math.min(i, QPOS.length - 1)]; walkTo(c, q[0], q[1], q[2], dt); });
      tickets.forEach((tk, i) => { const q = SEATS[i % SEATS.length]; walkTo(tk.c, q[0], q[1], q[2], dt); });
      leaving.forEach(c => walkTo(c, DOOR[0], DOOR[1], DOOR[2], dt)); leaving = leaving.filter(c => c.walk || Math.hypot(c.x - DOOR[0], c.y - DOOR[1]) > 4);
      const near = queue.concat(leaving).some(c => Math.hypot(c.x - DOOR[0], c.y - DOOR[1]) < 140); doorO += ((near ? 1 : 0) - doorO) * Math.min(1, dt * 6); };

    // --- boucle de jeu
    let last = 0, endIn = -1;
    k.frame(now => { const dt = Math.min(.05, last ? (now - last) / 1000 : 0); last = now;
      if (phase === 'play' && !k.busy()) {
        if (rating) { rating.t += dt; if (rating.t > 5.5 && rating.out == null) rating.out = 0; }
        else { t += dt;
          if (spawned < nCust) { nextIn -= dt; if (spawned && !queue.length && !taking && !tickets.length) nextIn = Math.min(nextIn, 3); /* salle vide : pas de temps mort */ if (nextIn <= 0) { const p2 = plan[spawned]; p2.c.arrive = t; p2.c.tk = p2.tk; queue.push(p2.c); spawned++; nextIn = plan[spawned] ? plan[spawned].gap : 1; if (p2.c.rush && !vu.rush) { vu.rush = 1; rush = 6; say(L('rush'), '#ffe08a'); beep(1180, .2, 'square', .04); } beep(990, .06, 'sine', .03); paint(); } }
          if (taking) { taking.p += dt / .45; if (taking.p >= orderItems(taking.tk).length + 1.2) { tickets.push(taking.tk); garnir(); taking = null; beep(880, .06, 'triangle', .04); paint(); } }
          slots.forEach(s => { if (!s) return; s.fx = Math.max(0, s.fx - dt); s.p = Math.min(1.3, s.p + dt / C.cook.time * (s.p > LV[s.tk.cook.lvl] ? .4 : 1)); /* passé le bon point, la cuisson ralentit */
            if (car.up[1] && !s.rang && Math.abs(s.p - LV[s.tk.cook.lvl]) < .03) { s.rang = true; beep(1320, .08, 'square', .04); k.later(() => beep(1320, .08, 'square', .04), 140); } });
          rush = Math.max(0, rush - dt); [0, 1].forEach(b => { if (verseB(b)) { const tk = bench[b]; tk.pl = Math.min(1.12, tk.pl + dt * .22); if ((t * 20 | 0) % 2) beep(180 + tk.pl * 300, .02, 'sine', .01); } });
          if (cur === 'build' && held && !pan) ptrs.forEach(p => { if (p.pour || p.stop) return; const q = loc(p); if (agir(p.b, q[0], q[1], 'hold', dt) === 'stop') p.stop = true; });
          if (spawned >= nCust && !queue.length && !taking && !tickets.length && !leaving.length) { if (endIn < 0) endIn = 1; endIn -= dt; if (endIn <= 0) finish(); } }
        if (Math.floor(t * 4) !== Math.floor((t - dt) * 4)) paint(); }
      if (phase === 'play') moveAll(dt); tickets.forEach(tk => { K.avance(tk, dt); tk.pli = K.fait(tk) ? Math.min(1, (tk.pli || 0) + dt / .9) : 0; });
      if (pan) { pan.f += dt / .5; if (pan.f >= 1) pan = null; }

      steam.forEach(s => { s.y -= 90 * dt; s.t -= dt; }); steam = steam.filter(s => s.t > 0).slice(-50);
      pops.forEach(p => { p.t -= dt; p.y -= 26 * dt * Math.min(1, p.t); }); pops = pops.filter(p => p.t > 0);
      parts.forEach(p => { p.vy += (p.k === 'conf' ? 380 : p.k === 'star' ? 260 : 900) * dt; if (p.k === 'conf') { p.vx *= 1 - dt * 1.5; p.vy = Math.min(p.vy, 160); } p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.va * dt; p.l -= dt / p.d; }); parts = parts.filter(p => p.l > 0).slice(-220);
      if (sel !== tkSl.tk) tkSl = { tk: sel, f: 0 }; tkSl.f = Math.min(1, tkSl.f + dt / .35);
      if (rating && rating.out != null) { rating.out += dt; if (rating.out > .25) { rating = null; paint(); } }
      // dessin, avec glissement d'une station à l'autre
      x.clearRect(0, 0, W, H);
      if (pan) { const e = easeIO(Math.min(1, pan.f)), off = e * W * pan.dir;
        x.save(); x.translate(-off, 0); drawScene(x, pan.from); x.restore(); x.save(); x.translate(W * pan.dir - off, 0); drawScene(x, cur); x.restore(); }
      else drawScene(x, phase === 'play' ? cur : 'order');
      if (!rating) drawParts(x); pops.forEach(p => { const age = 1.5 - p.t, sc = .5 + .5 * easeBack(Math.min(1, age / .3)); x.save(); x.globalAlpha = Math.min(1, p.t / .35); x.translate(p.x, p.y); x.scale(sc, sc); x.font = `900 30px system-ui, 'Segoe UI', sans-serif`; const pw = x.measureText(p.s).width + 40; box(x, -pw / 2, -25, pw, 50, 25, '#14110ecc'); txt(x, p.s, 0, 1, 30, p.col, 'center', 900, false); x.restore(); });
      if (rating) { drawRating(x); drawParts(x); }
      { const vg = x.createRadialGradient(W / 2, H / 2, H * .45, W / 2, H / 2, W * .75); vg.addColorStop(0, '#0000'); vg.addColorStop(1, '#00000038'); x.fillStyle = vg; x.fillRect(0, 0, W, H); }
      if (glfx) { const hot = phase === 'play' && cur === 'cook' && !pan && C.cook.kind !== 'blender' ? slots.filter(Boolean).length : 0;
        glfx.render({ t, bloom: .38, threshold: .66, colorOnly: 1, rays: 0, light: [.42, .05], lightK: .06, lightCol: '#ffd8a0', vignette: .2, grain: .015, sat: 1.08, contrast: .08, ca: .003,
          haze: hot ? [SX0 / W, 140 / H, SX1 / W, 360 / H] : null, hazeK: Math.min(.4, .2 + hot * .07) }); }
    });
    const finish = () => { if (phase !== 'play') return; phase = 'over';
      const pts = Math.round(sumPct), avg = served ? Math.round(sumPct / served) : 0, r0 = rankOf(car.xp);
      let extra = goals.some(z => z.ok) ? ` · 🎯 ${goals.filter(z => z.ok).length}/${goals.length}` : ''; extra += ' · ' + '★'.repeat(avg >= 90 ? 3 : avg >= 75 ? 2 : avg >= 55 ? 1 : 0) + '☆'.repeat(avg >= 90 ? 0 : avg >= 75 ? 1 : avg >= 55 ? 2 : 3);
      if (!vs) { car.coins += coinsDay; car.xp += pts; car.day++; store.set(KEY, car); const r1 = rankOf(car.xp);
        if (r1 > r0) { const nw = C.build.ing.filter(i => i.r > r0 && i.r <= r1).concat(C.cook.items.filter(i => i.r > r0 && i.r <= r1)); extra += ' · ' + L('rankUp', { r: r1 }) + (nw.length ? ' ' + L('newIng', { i: nw.map(i => X(i.n)).concat(OP.l.filter(o => o.r > r0 && o.r <= r1).map(o => X(o.n))).join(', ') }) : '') + K.SIG[id].filter(z => z[0] > r0 && z[0] <= r1).map(z => ` ★ ${X(z[1])}`).join(''); } }
      k.high(pts); paint(); k.end(true, L('end', { n: served, p: avg, c: coinsDay }) + extra, false, pts); };
    // --- écran du début de journée : rang, événements, boutique
    const PRICES = [[50, 140], [40], [70], [90]];
    let podium = null; const intro = haut => { const r = rankOf(car.xp), nx = RANKS[r + 1], o = document.createElement('div'); o.className = 'qday';
      const ups = [0, 1, 2, 3].map(i => { const lv = car.up[i], pr = PRICES[i][lv]; return `<button class="qup" data-up="${i}"${pr == null || car.coins < pr ? ' disabled' : ''}><b>${['🔥', '⏰', '🪑', '🎵'][i]} ${esc(L('u' + i))}${i === 0 ? ` (${slotsN})` : ''}</b><small>${esc(L('u' + i + 'd'))}</small><em>${pr == null ? esc(L('bought')) : pr + ' 🪙'}</em></button>`; }).join('');
      o.innerHTML = `<div><h3>${esc(L('day', { n: day }))}</h3><p class="qrank">⭐ ${esc(L('rank', { n: r }))}${nx ? `<span><i style="width:${Math.round((car.xp - RANKS[r]) / (nx - RANKS[r]) * 100)}%"></i></span>` : ''} · 🪙 ${car.coins} ${esc(L('coins'))}</p>
        <p>👥 ${esc(L('today', { n: nCust }))}</p><p class="qgoal"><b>🎯 ${esc(L('goals'))}</b>${goals.map(z => `<span>${esc(L(z.g, { n: z.n }))} · +${z.c} 🪙</span>`).join('')}</p>${rushDay ? `<p class="qev">${esc(L('rushDay'))}</p>` : ''}${fest ? `<p class="qev">${festI === 0 ? '🧧' : '🏮'} ${esc(L('fest', { f: L(festI === 0 ? 'tet' : 'moon'), i: X(fest.n) }))}</p>` : ''}${critIdx >= 0 ? `<p class="qev">${esc(L('critic'))}</p>` : ''}
        ${window.Ranks && !vs ? `<div class="qrk"><b>🏆 ${esc(window.Ranks.t('top'))}</b><ol></ol><button class="abtn" data-rk="${id}">🏆 ${esc(window.Ranks.t('seeAll'))}</button><button class="abtn" data-rk="*">👨‍🍳 ${esc(window.Ranks.t('chefs'))}</button></div>` : ''}<h4>🛒 ${esc(L('shop'))}</h4><div class="qups">${ups}</div><h4>🛋️ ${esc(L('deco'))}</h4><div class="qdecs">${K.DECO.map(d => `<button class="qdec${car.deco[d.id] ? ' has' : ''}" data-deco="${d.id}"${car.deco[d.id] || car.coins < d.p ? ' disabled' : ''}><img src="${S3.url(d.id)}" onerror="this.onerror=null;this.src=this.dataset.s" data-s="${K.decoURL(d.id)}" alt=""><b>${esc(X(d.n))}</b><small>${esc(X(d.d))}</small><em>${car.deco[d.id] ? esc(L('bought')) : d.p + ' 🪙'}</em></button>`).join('')}</div><h4>🎨 ${esc(L('walls'))} · 40 🪙</h4><div class="qwalls">${K.MURS.map((m, i) => `<button class="${car.mur === i ? 'on' : ''}${car.murs.includes(i) ? ' has' : ''}" data-mur="${i}" aria-label="${esc(L('walls'))} ${i + 1}" style="background:linear-gradient(${(m || C.wall).join(',')})"${car.murs.includes(i) || car.coins >= 40 ? '' : ' disabled'}></button>`).join('')}</div><button class="abtn gold qgo" data-go="1">${esc(L('open'))}</button></div>`;
      stage.appendChild(o); const RK = window.Ranks, ol = o.querySelector('.qrk ol'), cle = 'a:' + id; if (ol) { ol.innerHTML = `<li>${esc(RK.t('loading'))}</li>`; (podium ? Promise.resolve(podium) : RK.top(cle)).then(l => { podium = l; if (!ol.isConnected) return; const me = RK.local()[cle], nm = RK.nameOf(); ol.innerHTML = l && l.length ? l.slice(0, 3).map((z, i) => `<li class="${nm && z.name === nm ? 'moi' : ''}">${['🥇', '🥈', '🥉'][i]} <span>${esc(z.name)}</span> <b>${z.score} pts</b></li>`).join('') : `<li>${me ? `${esc(RK.t('you'))} : <b>${me.s} pts</b>` : esc(RK.t(l ? 'none' : 'noRec'))}</li>`; }); } if (haut) o.firstChild.scrollTop = haut; top.hidden = true; tipE.hidden = true;
      o.onclick = e => { const b = e.target.closest('button'); if (!b || b.disabled) return; if (b.dataset.rk) { RK.open(b.dataset.rk === '*' ? RK.CHEFS : cle); return; } const refaire = () => { const h = o.firstChild.scrollTop; o.remove(); intro(h); paint(); };
        if (b.dataset.deco) { const d = K.DECO.find(z => z.id === b.dataset.deco); if (!d || car.deco[d.id] || car.coins < d.p) return; car.coins -= d.p; car.deco[d.id] = 1; bon = K.bonus(car.deco); store.set(KEY, car); beep(990, .12, 'triangle', .05); refaire(); return; }
        if (b.dataset.mur) { const i = +b.dataset.mur; if (!car.murs.includes(i)) { if (car.coins < 40) return; car.coins -= 40; car.murs.push(i); } car.mur = i; store.set(KEY, car); beep(760, .08, 'triangle', .04); refaire(); return; }
        if (b.dataset.up) { const i = +b.dataset.up, pr = PRICES[i][car.up[i]]; if (pr == null || car.coins < pr) return; car.coins -= pr; car.up[i]++; store.set(KEY, car); beep(990, .12, 'triangle', .05); k.later(() => A.open && A.open(id), 120); return; }
        if (b.dataset.go) { o.remove(); top.hidden = false; tipE.hidden = false; phase = 'play'; beep(660, .1, 'triangle', .05); paint(); } }; };
    // lecture seule, pour les tests
    cv.qState = () => ({ phase, t, cur, pan: !!pan, spawned, queue: queue.length, taking: !!taking, tickets: tickets.map(z => ({ n: z.n, cook: z.cook.it.id, lvl: z.cook.lvl, pour: z.pour, build: z.build.slice(), ck: z.ck, pl: z.pl, opt: z.opt, optv: z.optv, sig: !!z.sig, score: scoreOf(z).map(p => p[2]), placed: z.placed.map(p => ({ id: p.id, q: p.q, am: p.am, fin: p.fin })), next: held && peut(z, held) ? K.auto(id, z, held) : null })), sel: sel && sel.n, slots: slots.map(z => z && { n: z.tk.n, p: z.p, side: z.side }), held, bench: bench.map(z => z && z.n), geo: [0, 1].map(b => benchGeo(b, cur === 'pour' ? 'pour' : 'build')), goals, streak, nCust, rating: rating && { pct: rating.pct, parts: rating.parts.map(p => p[2]) }, served, coinsDay, leaving: leaving.length, slotGeo: [...Array(slotsN)].map((_, i) => { const b = slotGeo(i); return [b.cx, b.cy]; }) });
    if (phase === 'intro') intro();
    paint();
  }

  const reg = (id, c, name, sub, help, icon) => add({ id, grp: 'cook', full: true, best: 'high', fmt: v => v + ' pts', c, name, sub, help, icon, init: k => shopGame(k, id) });
  const HELP = a => T(a.fr + ' Deux plans de travail : touche un plat pour passer à l’autre, l’ingrédient reste en main, donc tu peux préparer deux commandes à la fois. Pendant que ça cuit, avance la suite. Le client note l’attente, ton choix de recette et chaque étape. Plusieurs plats réussis d’affilée augmentent le pourboire. Les points font monter de rang (ingrédients, recettes signature ★) ; les pièces achètent améliorations, meubles et couleurs de murs. Chaque jour : deux objectifs, et parfois une heure de pointe, un client pressé 👑, une fête ou un critique.',
    a.en + ' There are two work spots: tap a dish to switch, the ingredient stays in your hand, so you can prepare two orders at once. While something cooks, get on with the rest. The customer rates the wait, your recipe choice and every step. Several great dishes in a row raise the tip. Points raise your rank (ingredients, signature dishes ★); coins buy upgrades, furniture and wall colours. Every day has two goals, and sometimes a rush hour, a customer in a hurry 👑, a festival or a critic.',
    a.vi + ' Có hai chỗ làm món: chạm vào món để đổi qua lại, nguyên liệu vẫn giữ trên tay, nên bạn làm được hai phiếu cùng lúc. Trong lúc đang nấu, hãy làm tiếp việc khác. Khách chấm điểm thời gian chờ, lựa chọn công thức và từng bước. Làm ngon nhiều món liên tiếp thì tiền boa tăng. Điểm giúp lên hạng (nguyên liệu mới, món đặc trưng ★); xu dùng để mua đồ nâng cấp, nội thất và màu tường. Mỗi ngày có hai mục tiêu, đôi khi có giờ cao điểm, khách vội 👑, ngày lễ hoặc nhà phê bình.');
  reg('quanpho', ['#ffe0a8', '#c8502a'], T('Quán phở', 'Phở shop', 'Quán phở'), T('comptoir, marmite, garniture, bouillon', 'counter, pot, toppings, broth', 'nhận món, trụng thịt, bày tô, chan nước'),
    HELP(K.AIDE.quanpho),
    '<rect x="6" y="6" width="88" height="88" rx="14" fill="#ffe8c0"/><path d="M16 46h68q-4 34-34 34t-34-34z" fill="#fff" stroke="#c8502a" stroke-width="4"/><path d="M22 46q28-8 56 0" stroke="#e8b04a" stroke-width="6" fill="none"/><circle cx="62" cy="40" r="5" fill="#8a3a2a"/><path d="M38 18q4 8 0 14M50 14q4 8 0 14M62 18q4 8 0 14" stroke="#ccc" stroke-width="3" fill="none"/><rect x="64" y="10" width="26" height="30" rx="3" fill="#fffdf2" stroke="#e8402a" stroke-width="2"/><path d="M69 18h16M69 25h12M69 32h14" stroke="#aaa" stroke-width="2"/>');
  reg('banhxeo', ['#ffd84a', '#d8802a'], T('Bánh xèo', 'Bánh xèo', 'Bánh xèo'), T('poêles, garniture, sauce', 'pans, filling, dip', 'đổ bánh, nhân, nước chấm'),
    HELP(K.AIDE.banhxeo),
    '<rect x="6" y="6" width="88" height="88" rx="14" fill="#3a2a2a"/><circle cx="46" cy="52" r="32" fill="#222"/><rect x="74" y="48" width="20" height="8" rx="3" fill="#555"/><path d="M20 56a26 22 0 0 1 52 0z" fill="#f0b83a"/><path d="M20 56a26 10 0 0 0 52 0z" fill="#e8a02a"/><circle cx="36" cy="46" r="3" fill="#e86a6a"/><circle cx="52" cy="44" r="3" fill="#e86a6a"/><path d="M40 52l10-4M30 52l6-6" stroke="#7ac84a" stroke-width="3"/>');
  reg('banhmi', ['#bfe8ff', '#2a8ab8'], T('Bánh mì', 'Bánh mì', 'Xe bánh mì'), T('grill, montage dans l’ordre, sauce', 'grill, stack in order, sauce', 'nướng thịt, kẹp đúng thứ tự, rưới sốt'),
    HELP(K.AIDE.banhmi),
    '<rect x="6" y="6" width="88" height="88" rx="14" fill="#d8f0ff"/><rect x="12" y="52" width="76" height="16" rx="8" fill="#d8a050"/><rect x="14" y="46" width="72" height="7" rx="3" fill="#6ac86a"/><rect x="14" y="40" width="72" height="7" rx="3" fill="#ff9a3a"/><rect x="14" y="34" width="72" height="7" rx="3" fill="#a8683a"/><path d="M12 34q38-22 76 0z" fill="#d8a050"/><path d="M30 28l6-6M48 26l6-6M66 28l6-6" stroke="#b07830" stroke-width="3"/>');
  reg('gateau', ['#ffe0f0', '#e84a8a'], T('Pâtisserie', 'Cake shop', 'Tiệm bánh kem'), T('moule, four, décoration', 'tin, oven, decorating', 'đổ khuôn, nướng, trang trí'),
    HELP(K.AIDE.gateau),
    '<rect x="6" y="6" width="88" height="88" rx="14" fill="#ffe8f0"/><rect x="18" y="66" width="64" height="16" rx="4" fill="#e8b860"/><rect x="18" y="56" width="64" height="10" rx="4" fill="#ffb0c8"/><rect x="18" y="46" width="64" height="10" rx="4" fill="#fff8e4"/><circle cx="36" cy="40" r="6" fill="#e83a4a"/><circle cx="62" cy="40" r="6" fill="#e83a4a"/><path d="M50 18v22" stroke="#6a6ae8" stroke-width="4"/><path d="M50 8q5 6 0 9q-5-3 0-9z" fill="#ffb83a"/><rect x="12" y="82" width="76" height="4" rx="2" fill="#ccc"/>');
  reg('sinhto', ['#c8ffe8', '#2aa880'], T('Bar à smoothies', 'Smoothie bar', 'Quán sinh tố'), T('mixeur, verre, garniture', 'blender, glass, toppings', 'xay, rót ly, trang trí'),
    HELP(K.AIDE.sinhto),
    '<rect x="6" y="6" width="88" height="88" rx="14" fill="#d8fff0"/><path d="M28 26h44l-6 62H34z" fill="#ffffff" stroke="#9ac8d8" stroke-width="3"/><path d="M30 44h40l-4 44H34z" fill="#ffb82a"/><path d="M56 30l14-24" stroke="#ff5a7a" stroke-width="6" stroke-linecap="round"/><ellipse cx="44" cy="40" rx="14" ry="8" fill="#fff8e8"/><circle cx="60" cy="38" r="7" fill="#e8283a"/><path d="M60 31l-3-4M60 31l3-4" stroke="#3a9a3a" stroke-width="2"/>');
  reg('pizza', ['#ffe0c8', '#d8503a'], T('Pizzeria', 'Pizzeria', 'Tiệm pizza'), T('sauce, garniture, four', 'sauce, toppings, oven', 'phết sốt, rắc nhân, nướng'),
    HELP(K.AIDE.pizza),
    '<rect x="6" y="6" width="88" height="88" rx="14" fill="#ffe8d8"/><circle cx="50" cy="52" r="36" fill="#e8a850"/><circle cx="50" cy="52" r="30" fill="#d83a26"/><circle cx="38" cy="44" r="7" fill="#fff6e0"/><circle cx="60" cy="62" r="8" fill="#fff6e0"/><circle cx="62" cy="40" r="6" fill="#9a1e1e"/><circle cx="40" cy="64" r="6" fill="#9a1e1e"/><path d="M50 50l6-8" stroke="#2a8a3a" stroke-width="5" stroke-linecap="round"/>');
  reg('tanghulu', ['#ffd8dc', '#d8303a'], T('Tanghulu', 'Tanghulu', 'Kẹo hồ lô'), T('sirop, brochette dans l’ordre, thé', 'syrup, skewer in order, tea', 'nấu đường, xiên đúng thứ tự, trà'),
    HELP(K.AIDE.tanghulu),
    '<rect x="6" y="6" width="88" height="88" rx="14" fill="#ffe4e6"/><path d="M50 10v84" stroke="#d8b480" stroke-width="5"/><circle cx="50" cy="26" r="11" fill="#e8283a"/><circle cx="50" cy="48" r="11" fill="#8a3aa8"/><circle cx="50" cy="70" r="11" fill="#d8262c"/><ellipse cx="46" cy="22" rx="4" ry="2" fill="#fff"/><ellipse cx="46" cy="44" rx="4" ry="2" fill="#fff"/><ellipse cx="46" cy="66" rx="4" ry="2" fill="#fff"/>');
  reg('che', ['#eadcff', '#8a4ac8'], T('Chè', 'Chè dessert bar', 'Quán chè'), T('marmites, couches dans l’ordre, lait de coco', 'pots, layers in order, coconut milk', 'nấu chè, xếp lớp, nước cốt dừa'),
    HELP(K.AIDE.che),
    '<rect x="6" y="6" width="88" height="88" rx="14" fill="#f0e6ff"/><path d="M26 20h48l-8 70H34z" fill="#ffffff" stroke="#b8a8d8" stroke-width="3"/><path d="M33 72h34l-2 18H35z" fill="#962e2c"/><path d="M31 56h38l-2 16H33z" fill="#5ac86a"/><path d="M29 40h42l-2 16H31z" fill="#f2d060"/><path d="M28 28h44l-1 12H29z" fill="#eaf6ff"/><path d="M28 24q22-8 44 0" stroke="#fbf4e2" stroke-width="5" fill="none"/>');
  reg('bingsu', ['#d8f2ff', '#3a9ad0'], T('Bingsu', 'Bingsu', 'Bingsu'), T('compote, montagne de glace, lait concentré', 'compote, ice mountain, condensed milk', 'nấu mứt, trang trí đá bào, sữa đặc'), HELP(K.AIDE.bingsu), '<circle cx="50" cy="50" r="40" fill="#d8f2ff"/>');
  reg('tokbokki', ['#ffd8c8', '#d8381a'], T('Tteokbokki', 'Tteokbokki', 'Tokbokki'), T('marmite, garniture, sauce', 'pot, toppings, sauce', 'nấu bánh gạo, topping, chan sốt'), HELP(K.AIDE.tokbokki), '<circle cx="50" cy="50" r="40" fill="#d8381a"/>');
  reg('canhga', ['#ffe6b8', '#d87a1a'], T('Ailes de poulet', 'Chicken wings', 'Cánh gà chiên'), T('friteuse, garniture, sauce à tremper', 'fryer, toppings, dip', 'chiên gà, rắc topping, sốt chấm'), HELP(K.AIDE.canhga), '<circle cx="50" cy="50" r="40" fill="#d87a1a"/>');
  reg('comtam', ['#dff0c8', '#3f7d5c'], T('Cơm tấm', 'Cơm tấm', 'Cơm tấm'), T('gril, assiette de riz brisé, sauce', 'grill, broken rice plate, sauce', 'nướng thịt, bày đĩa cơm, nước mắm'), HELP(K.AIDE.comtam), '<circle cx="50" cy="50" r="40" fill="#3f7d5c"/>');
  reg('donut', ['#ffe0ec', '#e0609a'], T('Donuts', 'Doughnuts', 'Bánh donut'), T('friteuse, glaçage, décoration', 'fryer, glaze, decorating', 'chiên bánh, phủ kem, trang trí'), HELP(K.AIDE.donut), '<circle cx="50" cy="50" r="40" fill="#e0609a"/>');
})();
