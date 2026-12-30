// Tìm chữ (mots mêlés) : thèmes en trois langues (suite dans motsthemes.js) et 7 façons de jouer.
// La construction des grilles (MotsMeles.build) ne touche pas à la page : elle se teste avec Node.
(() => {
  'use strict';
  // Une ligne par thème : clé, emoji, nom fr/en/vi ; puis « emoji|français|anglais|vietnamien ».
  const PLUS = typeof window !== 'undefined' ? window.MotsThemes : require('./motsthemes.js');
  const THEMES = [
    ['animaux', '🐾', 'Animaux', 'Animals', 'Động vật', `🐘|éléphant|elephant|con voi
🦁|lion|lion|sư tử
🐯|tigre|tiger|con hổ
🐵|singe|monkey|con khỉ
🐼|panda|panda|gấu trúc
🐰|lapin|rabbit|con thỏ
🦊|renard|fox|con cáo
🐱|chat|cat|con mèo
🐶|chien|dog|con chó
🐴|cheval|horse|con ngựa
🐮|vache|cow|bò sữa
🐷|cochon|pig|con heo
🦒|girafe|giraffe|hươu cao cổ
🦓|zèbre|zebra|ngựa vằn
🐨|koala|koala|gấu túi
🦔|hérisson|hedgehog|con nhím
🐸|grenouille|frog|con ếch
🐿️|écureuil|squirrel|con sóc`],
    ['mer', '🐠', 'Sous la mer', 'Under the sea', 'Dưới biển', `🐳|baleine|whale|cá voi
🐬|dauphin|dolphin|cá heo
🦈|requin|shark|cá mập
🐙|pieuvre|octopus|bạch tuộc
🦀|crabe|crab|con cua
🦐|crevette|shrimp|con tôm
🐢|tortue|turtle|rùa biển
🐠|poisson|fish|cá cảnh
🐚|coquillage|shell|vỏ ốc
🦑|calmar|squid|con mực
⚓|ancre|anchor|mỏ neo
🧜‍♀️|sirène|mermaid|tiên cá
🏝️|île|island|hòn đảo
🌊|vague|wave|con sóng
🐡|fugu|pufferfish|cá nóc
🦞|homard|lobster|tôm hùm`],
    ['oiseaux', '🦜', 'Oiseaux et insectes', 'Birds and bugs', 'Chim và côn trùng', `🦉|hibou|owl|cú mèo
🦅|aigle|eagle|đại bàng
🦜|perroquet|parrot|con vẹt
🐧|manchot|penguin|cánh cụt
🦆|canard|duck|con vịt
🐓|coq|rooster|gà trống
🦢|cygne|swan|thiên nga
🦚|paon|peacock|con công
🐦|oiseau|bird|chim sẻ
🐝|abeille|bee|con ong
🦋|papillon|butterfly|bươm bướm
🐜|fourmi|ant|con kiến
🐞|coccinelle|ladybug|bọ rùa
🕷️|araignée|spider|con nhện
🐌|escargot|snail|ốc sên
🦟|moustique|mosquito|con muỗi
🦇|chauve-souris|bat|con dơi`],
    ['fruits', '🍉', 'Fruits', 'Fruit', 'Trái cây', `🍎|pomme|apple|táo đỏ
🍌|banane|banana|chuối
🍇|raisin|grapes|quả nho
🍓|fraise|strawberry|dâu tây
🍊|orange|orange|quả cam
🍋|citron|lemon|chanh
🍉|pastèque|watermelon|dưa hấu
🍍|ananas|pineapple|quả dứa
🥭|mangue|mango|xoài
🍑|pêche|peach|quả đào
🍒|cerise|cherry|anh đào
🍐|poire|pear|quả lê
🥝|kiwi|kiwi|kiwi
🥥|coco|coconut|trái dừa
🍈|melon|melon|dưa lưới
🥑|avocat|avocado|quả bơ
🫐|myrtille|blueberry|việt quất`],
    ['legumes', '🥕', 'Potager', 'Vegetable garden', 'Rau củ', `🥕|carotte|carrot|cà rốt
🍅|tomate|tomato|cà chua
🥔|patate|potato|khoai tây
🌽|maïs|corn|bắp ngô
🥦|brocoli|broccoli|bông cải
🥒|concombre|cucumber|dưa leo
🍆|aubergine|eggplant|cà tím
🧅|oignon|onion|hành tây
🧄|ail|garlic|củ tỏi
🌶️|piment|chili|quả ớt
🍄|champignon|mushroom|cây nấm
🥬|salade|lettuce|xà lách
🎃|citrouille|pumpkin|bí đỏ
🥜|cacahuète|peanut|đậu phộng
🍠|patate douce|yam|khoai lang
🌻|tournesol|sunflower|hướng dương`],
    ['repas', '🍜', 'À table', 'Yummy food', 'Món ngon', `🍞|pain|bread|bánh mì
🍚|riz|rice|cơm trắng
🍜|soupe|noodles|mì nước
🍕|pizza|pizza|pizza
🍔|burger|burger|hamburger
🍟|frites|fries|khoai chiên
🥚|œuf|egg|trứng gà
🧀|fromage|cheese|phô mai
🍗|poulet|chicken|đùi gà
🍣|sushi|sushi|sushi
🥐|croissant|croissant|bánh sừng bò
🍝|pâtes|pasta|mì ống
🥗|salade|salad|rau trộn
🌮|taco|taco|taco
🥞|crêpe|pancake|bánh kếp
🍲|ragoût|stew|nồi lẩu
🥟|ravioli|dumpling|há cảo`],
    ['sucre', '🍰', 'Douceurs et boissons', 'Sweets and drinks', 'Bánh kẹo, đồ uống', `🍰|gâteau|cake|bánh kem
🍫|chocolat|chocolate|sô cô la
🍬|bonbon|candy|kẹo ngọt
🍪|biscuit|cookie|bánh quy
🍩|beigne|donut|bánh vòng
🍦|glace|ice cream|kem ốc quế
🍯|miel|honey|mật ong
🍭|sucette|lollipop|kẹo mút
🍮|flan|pudding|bánh flan
☕|café|coffee|cà phê
🍵|thé|green tea|trà xanh
🥛|lait|milk|sữa tươi
🧃|jus|juice|nước ép
🧁|muffin|cupcake|bánh nướng
🍿|maïs soufflé|popcorn|bắp rang
🧊|glaçon|ice cube|nước đá
🥧|tarte|pie|bánh táo`],
    ['vietnam', '🏮', 'Vietnam', 'Vietnam', 'Việt Nam', `🍜|phở|pho|phở bò
🥖|bánh mì|banh mi|bánh mì
👒|chapeau|leaf hat|nón lá
🎋|bambou|bamboo|cây tre
👗|ao dai|ao dai|áo dài
🐉|dragon|dragon|con rồng
🐢|tortue|turtle|con rùa
🏮|lanterne|lantern|đèn lồng
🌾|rizière|rice field|lúa chín
🛵|scooter|scooter|xe máy
🥢|baguettes|chopsticks|đôi đũa
🐃|buffle|buffalo|con trâu
🥁|tambour|drum|trống cơm
🌧️|mousson|monsoon|mùa mưa
🚣|barque|rowboat|con đò
🥮|gâteau de lune|mooncake|bánh dẻo
🌴|cocotier|palm tree|cây dừa`],
    ['tet', '🧧', 'Têt', 'Lunar New Year', 'Ngày Tết', `🧧|enveloppe|envelope|lì xì
🌸|fleur|blossom|hoa đào
🎆|artifice|fireworks|pháo hoa
🍊|mandarine|tangerine|quả quýt
🥁|tambour|drum|múa lân
🐲|dragon|dragon|múa rồng
👨‍👩‍👧‍👦|famille|family|gia đình
🍉|pastèque|watermelon|dưa hấu
💰|argent|money|tiền mừng
🕯️|bougie|candle|nến thơm
🎁|cadeau|gift|quà tết
🧹|balai|broom|quét nhà
🏮|lanterne|lantern|lồng đèn
🍵|thé|green tea|chén trà
🌙|lune|moon|giao thừa
💐|bouquet|bouquet|bó hoa
🎲|dés|dice|bầu cua`],
    ['noel', '🎄', 'Noël', 'Christmas', 'Giáng sinh', `🎄|sapin|fir tree|cây thông
🎅|père noël|santa|ông già noel
🎁|cadeau|gift|món quà
⛄|bonhomme|snowman|người tuyết
🦌|renne|reindeer|tuần lộc
🔔|cloche|bell|cái chuông
⭐|étoile|star|ngôi sao
❄️|flocon|snowflake|bông tuyết
🕯️|bougie|candle|cây nến
🧦|chaussette|stocking|đôi tất
🛷|traîneau|sleigh|xe trượt
👼|ange|angel|thiên thần
🧤|gants|gloves|găng tay
🧣|écharpe|scarf|khăn len
🍪|biscuit|cookie|bánh quy
⛸️|patins|skates|trượt băng`],
    ['espace', '🚀', 'Espace', 'Space', 'Vũ trụ', `🚀|fusée|rocket|tên lửa
🌙|lune|moon|mặt trăng
☀️|soleil|sun|mặt trời
⭐|étoile|star|vì sao
🌍|terre|earth|trái đất
🪐|saturne|saturn|sao thổ
👽|martien|alien|sinh vật lạ
🛸|soucoupe|saucer|đĩa bay
👨‍🚀|astronaute|astronaut|phi hành gia
🔭|télescope|telescope|kính thiên văn
🛰️|satellite|satellite|vệ tinh
☄️|comète|comet|sao chổi
🌌|galaxie|galaxy|ngân hà
🌠|météore|meteor|sao băng
🤖|robot|robot|người máy
🌑|éclipse|eclipse|nhật thực`],
    ['ecole', '✏️', 'École', 'School', 'Trường học', `✏️|crayon|pencil|bút chì
📖|livre|book|quyển sách
🎒|sac|backpack|cặp sách
📏|règle|ruler|thước kẻ
✂️|ciseaux|scissors|cái kéo
🖍️|craie|crayon|bút màu
🏫|école|school|trường học
👩‍🏫|maîtresse|teacher|cô giáo
📓|cahier|notebook|quyển vở
🔔|cloche|bell|chuông reo
🎨|peinture|paint|hộp màu
🧮|boulier|abacus|bàn tính
💻|ordinateur|laptop|máy tính
🗺️|carte|map|bản đồ
🧪|chimie|chemistry|hóa học
📎|trombone|paperclip|kẹp giấy
🚌|autobus|bus|xe buýt`],
    ['maison', '🏠', 'Maison', 'Home', 'Trong nhà', `🛏️|lit|bed|cái giường
🪑|chaise|chair|cái ghế
🚪|porte|door|cánh cửa
🔑|clé|key|chìa khóa
🛋️|canapé|sofa|sô pha
📺|télévision|television|ti vi
💡|ampoule|light bulb|bóng đèn
⏰|réveil|alarm|đồng hồ
🛁|baignoire|bathtub|bồn tắm
🧼|savon|soap|xà phòng
🥄|cuillère|spoon|cái thìa
🍽️|assiette|plate|cái đĩa
🧹|balai|broom|cây chổi
📞|téléphone|telephone|điện thoại
🧸|nounours|teddy bear|gấu bông
🚿|douche|shower|vòi sen
🧺|panier|basket|cái giỏ`],
    ['habits', '👕', 'Vêtements', 'Clothes', 'Quần áo', `👕|t-shirt|t-shirt|áo thun
👖|pantalon|jeans|quần dài
👗|robe|dress|váy đầm
🧦|bas|socks|đôi tất
👟|baskets|sneakers|giày thể thao
👢|botte|boot|đôi ủng
🧢|casquette|cap|mũ lưỡi trai
🎩|chapeau|top hat|mũ ảo thuật
🧤|gants|gloves|găng tay
🧣|écharpe|scarf|khăn len
👔|cravate|necktie|cà vạt
🧥|manteau|coat|áo khoác
👓|lunettes|glasses|mắt kính
👜|sac|handbag|túi xách
💍|bague|ring|chiếc nhẫn
👑|couronne|crown|vương miện
🩴|sandale|sandal|đôi dép
⌚|montre|watch|đồng hồ`],
    ['sport', '⚽', 'Sport', 'Sports', 'Thể thao', `⚽|football|soccer|bóng đá
🏀|basket|basketball|bóng rổ
🎾|tennis|tennis|quần vợt
🏐|volley|volleyball|bóng chuyền
🏸|badminton|badminton|cầu lông
🏊|natation|swimming|bơi lội
🚴|vélo|cycling|đua xe đạp
🥊|boxe|boxing|đấm bốc
🎿|ski|skiing|trượt tuyết
🏓|ping-pong|ping pong|bóng bàn
🏒|hockey|hockey|khúc côn cầu
🏹|tir à l’arc|archery|bắn cung
🥋|judo|judo|võ thuật
🏃|course|running|chạy bộ
🏆|trophée|trophy|cúp vàng
🥇|médaille|medal|huy chương
🧘|yoga|yoga|yoga
⛳|golf|golf|đánh gôn`],
    ['transport', '🚲', 'En route', 'On the move', 'Xe cộ', `🚗|voiture|car|ô tô con
🚲|vélo|bicycle|xe đạp
🚌|autobus|bus|xe buýt
🚂|train|train|xe lửa
✈️|avion|airplane|máy bay
🚢|navire|ship|tàu thủy
🚁|hélicoptère|helicopter|trực thăng
🚕|taxi|taxi|tắc xi
🚓|police|police|cảnh sát
🚒|pompier|fire truck|cứu hỏa
🚜|tracteur|tractor|máy cày
🛵|scooter|scooter|xe máy
🚇|métro|subway|tàu điện
🛶|canot|canoe|thuyền
🎈|ballon|balloon|bóng bay
🚚|camion|truck|xe tải
🚦|feu rouge|traffic|đèn đỏ
🛹|planche|skateboard|ván trượt`],
    ['nature', '🌈', 'Nature et météo', 'Nature and weather', 'Thiên nhiên', `☀️|soleil|sunshine|trời nắng
🌧️|pluie|rain|trời mưa
⛈️|orage|storm|cơn bão
🌈|arc-en-ciel|rainbow|cầu vồng
❄️|neige|snow|tuyết
💨|vent|wind|gió to
☁️|nuage|cloud|đám mây
⛰️|montagne|mountain|ngọn núi
🌋|volcan|volcano|núi lửa
🌲|forêt|forest|rừng cây
🏜️|désert|desert|sa mạc
🍁|érable|maple|lá phong
🍂|automne|autumn|mùa thu
🌹|rose|rose|hoa hồng
🌵|cactus|cactus|xương rồng
🔥|feu|fire|ngọn lửa
⚡|éclair|lightning|tia chớp`],
    ['contes', '🐉', 'Contes et magie', 'Fairy tales', 'Cổ tích', `👸|princesse|princess|công chúa
🤴|prince|prince|hoàng tử
🐉|dragon|dragon|con rồng
🏰|château|castle|lâu đài
🧙|magicien|wizard|phù thủy
🧚|fée|fairy|bà tiên
🦄|licorne|unicorn|kỳ lân
👑|couronne|crown|vương miện
⚔️|épée|sword|thanh gươm
🗝️|clé|key|chìa khóa
🧞|génie|genie|thần đèn
👻|fantôme|ghost|con ma
🔮|boule|crystal|quả cầu
📜|parchemin|scroll|mật thư
🧛|vampire|vampire|ma cà rồng
🐺|loup|wolf|chó sói
💎|diamant|diamond|kim cương
🏴‍☠️|pirate|pirate|cướp biển`],
    ...PLUS.themes
  ].map(([id, e, fr, en, vi, t]) => ({ id, e, fr, en, vi, mots: t.split('\n').map(l => { const [em, f, a, v] = l.split('|'); return { e: em, fr: f.toUpperCase(), en: a.toUpperCase(), vi: v.toUpperCase() }; }) }));

  const plat = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[đĐ]/g, 'D').toUpperCase().replace(/Œ/g, 'OE').replace(/[^A-Z]/g, '');
  const rnd = n => Math.floor(Math.random() * n);
  const mel = a => { for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const envers = s => [...s].reverse().join('');
  // Les 7 façons de jouer ; le numéro sert de niveau (records et classements séparés). 1 = la version d'origine.
  const NB = 7, FACILE = 0, CLASSIQUE = 1, FORME = 2, IMAGE = 3, SECRET = 4, SERPENT = 5, CHUTE = 6;
  const D8 = [[0, 1], [1, 0], [1, 1], [-1, 1], [0, -1], [-1, 0], [-1, -1], [1, -1]];
  const FORMES = [
    (x, y) => Math.pow(x * x * 1.35 + y * y * 1.2 - .92, 3) - x * x * 1.35 * Math.pow(-y * 1.1 + .12, 3) <= .02,
    (x, y) => x * x + y * y <= 1.06,
    (x, y) => Math.abs(x) + Math.abs(y) <= 1.24,
    (x, y) => Math.max(Math.abs(x), Math.abs(y)) > .3 || Math.abs(x) + Math.abs(y) > .5,
    (x, y) => Math.abs(y) <= .32 + Math.abs(x) * .75
  ];

  // Mots d'un thème utilisables dans une langue : assez longs, assez courts, aucun contenu dans un autre
  function choisir(theme, lang, min, max) {
    const out = [];
    for (const m of mel(theme.mots.slice())) { const w = m[lang], s = plat(w); if (s.length < min || s.length > max) continue;
      const r = envers(s); if (out.some(o => o.s.includes(s) || s.includes(o.s) || o.s.includes(r) || r.includes(o.s))) continue;
      out.push({ w, s, e: m.e }); }
    return out;
  }
  const remplir = (b, src) => { const sac = src.map(w => w.s).join(''); b.grid = b.grid.map(c => c === '' ? sac[rnd(sac.length)] : c); };

  function droites(src, W, H, nb, dirs, masque) {
    let best = null;
    for (let essai = 0; essai < 30; essai++) {
      const grid = Array(W * H).fill(''), words = []; if (masque) masque.forEach((ok, i) => { if (!ok) grid[i] = null; });
      for (const m of essai ? mel(src.slice()) : src) { if (words.length >= nb) break;
        for (let t = 0; t < 250; t++) { const [dr, dc] = dirs[rnd(words.length < 3 ? Math.min(4, dirs.length) : dirs.length)], r = rnd(H), c = rnd(W);
          const cells = [...m.s].map((_, n) => [r + dr * n, c + dc * n]);
          if (!cells.every(([y, x], n) => y >= 0 && y < H && x >= 0 && x < W && (grid[y * W + x] === '' || grid[y * W + x] === m.s[n]))) continue;
          const ids = cells.map(([y, x]) => y * W + x); if (ids.every(i => grid[i] !== '')) continue;
          ids.forEach((i, n) => { grid[i] = m.s[n]; }); words.push({ ...m, cells: ids }); break; } }
      if (!best || words.length > best.words.length) best = { W, H, grid, words };
      if (best.words.length >= nb) break;
    }
    return best;
  }

  function serpents(src, W, H, nb) {
    let best = null;
    for (let essai = 0; essai < 30; essai++) {
      const grid = Array(W * H).fill(''), words = [];
      for (const m of essai ? mel(src.slice()) : src) { if (words.length >= nb) break;
        for (let t = 0; t < 120; t++) { const p = [rnd(W * H)]; if (grid[p[0]] !== '') continue;
          while (p.length < m.s.length) { const i = p[p.length - 1], v = voisins(i, W, H).filter(j => grid[j] === '' && !p.includes(j)); if (!v.length) break; p.push(v[rnd(v.length)]); }
          if (p.length < m.s.length) continue;
          let coudes = 0; for (let n = 2; n < p.length; n++) if (p[n] - p[n - 1] !== p[n - 1] - p[n - 2]) coudes++;
          if (coudes < Math.min(2, m.s.length - 2)) continue;
          p.forEach((i, n) => { grid[i] = m.s[n]; }); words.push({ ...m, cells: p }); break; } }
      if (!best || words.length > best.words.length) best = { W, H, grid, words };
      if (best.words.length >= nb) break;
    }
    return best;
  }
  const voisins = (i, W, H) => { const r = i / W | 0, c = i % W, v = []; if (r) v.push(i - W); if (r < H - 1) v.push(i + W); if (c) v.push(i - 1); if (c < W - 1) v.push(i + 1); return v; };

  // Lettres qui tombent : les mots sont glissés un à un dans des colonnes ; le dernier posé est toujours lisible en premier.
  function chute(src, W, H) {
    const col = Array.from({ length: W }, () => []), words = []; let total = 0;
    for (const m of src) { if (total >= 34 || words.length >= 8) break;
      for (let t = 0; t < 80; t++) {
        if (rnd(5) < 3 && m.s.length <= W) { const c = rnd(W - m.s.length + 1), hs = [...m.s].map((_, n) => col[c + n].length); if (Math.max(...hs) >= H - 1) continue;
          const y = rnd(Math.min(...hs) + 1); [...m.s].forEach((l, n) => col[c + n].splice(y, 0, l)); }
        else { const c = rnd(W); if (col[c].length + m.s.length > H) continue; col[c].splice(rnd(col[c].length + 1), 0, ...envers(m.s)); }
        words.push({ ...m }); total += m.s.length; break; } }
    const grid = Array(W * H).fill(null); col.forEach((l, c) => l.forEach((x, y) => { grid[(H - 1 - y) * W + c] = x; }));
    return { W, H, grid, words };
  }
  const tomber = (grid, W, H, cells) => { const g = grid.slice(); cells.forEach(i => { g[i] = null; });
    for (let c = 0; c < W; c++) { const l = []; for (let r = H - 1; r >= 0; r--) if (g[r * W + c]) l.push(g[r * W + c]); for (let r = H - 1, n = 0; r >= 0; r--, n++) g[r * W + c] = l[n] || null; } return g; };
  const places = (grid, W, H, s) => { const out = []; for (const mot of [s, envers(s)]) for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) for (const [dr, dc] of [[0, 1], [1, 0]]) {
    if (r + dr * (s.length - 1) >= H || c + dc * (s.length - 1) >= W) continue; const p = []; for (let n = 0; n < s.length; n++) { const i = (r + dr * n) * W + c + dc * n; if (grid[i] !== mot[n]) break; p.push(i); } if (p.length === s.length) out.push(mot === s ? p : p.reverse()); } return out; };
  // Prochain mot à prendre pour pouvoir tout vider ; null si la grille est bloquée, undefined si on n'a pas pu trancher
  function solution(grid, W, H, mots) {
    const vu = new Set(); let n = 0;
    const va = (g, reste) => { if (!reste.length) return []; const cle = g.map(x => x || '.').join('') + reste.length; if (vu.has(cle)) return null; if (++n > 4000) throw 0; vu.add(cle);
      for (const s of reste) for (const p of places(g, W, H, s)) { const suite = va(tomber(g, W, H, p), reste.filter(x => x !== s)); if (suite) return [{ s, cells: p }, ...suite]; } return null; };
    try { return va(grid, mots); } catch (e) { return undefined; }
  }

  function build(theme, lang, mode) {
    const min = 3, L = (a, b) => choisir(theme, lang, a, b); let b;
    if (mode === FACILE) { b = droites(L(min, 8), 8, 8, 6, [[0, 1], [1, 0]]); remplir(b, b.words); }
    else if (mode === FORME) { const W = 12, f = FORMES[rnd(FORMES.length)], masque = Array.from({ length: W * W }, (_, i) => f((i % W - 5.5) / 5.5, ((i / W | 0) - 5.5) / 5.5)); b = droites(L(min, 10), W, W, 11, D8, masque); remplir(b, b.words); }
    else if (mode === IMAGE) { b = droites(L(min, 9), 10, 10, 8, D8); remplir(b, b.words); }
    else if (mode === SECRET) { const src = L(min, 8), cle = src.findIndex(m => m.s.length >= 4 && m.s.length <= 7), sec = src.splice(cle, 1)[0]; let vides;
      for (let nb = 9; nb > 3; nb--) { b = droites(src, 8, 8, nb, D8); vides = b.grid.map((c, i) => c === '' ? i : -1).filter(i => i >= 0); if (vides.length >= sec.s.length) break; }
      const pris = mel(vides.slice()).slice(0, sec.s.length).sort((x, y) => x - y); vides.forEach(i => { b.grid[i] = null; }); pris.forEach((i, n) => { b.grid[i] = sec.s[n]; });
      const autres = mel(src.filter(m => !b.words.some(w => w.s === m.s))).slice(0, 3); for (const m of mel(src.slice())) if (autres.length < 3 && !autres.includes(m)) autres.push(m);
      b.secret = { ...sec, cells: pris }; b.choix = mel([sec, ...autres]); }
    else if (mode === SERPENT) { b = serpents(L(4, 9), 9, 9, 7); remplir(b, b.words); }
    else if (mode === CHUTE) b = chute(L(min, 8), 7, 8);
    else { b = droites(L(min, 10), 10, 10, 8, D8); remplir(b, b.words); }
    b.words.forEach(w => { w.found = 0; }); return b;
  }

  const T = (fr, en, vi) => ({ fr, en, vi });
  const MODES = [
    [T('🌱 Facile', '🌱 Easy', '🌱 Dễ'), T('Petite grille : les mots se lisent vers la droite ou vers le bas.', 'Small grid: words read to the right or downwards.', 'Bảng nhỏ: từ chỉ nằm ngang hoặc dọc xuống.')],
    [T('🔎 Classique', '🔎 Classic', '🔎 Cổ điển'), T('Huit mots cachés dans tous les sens, même à l’envers.', 'Eight words hidden in every direction, even backwards.', 'Tám từ nằm theo mọi hướng, kể cả viết ngược.')],
    [T('💠 Grandes formes', '💠 Big shapes', '💠 Hình lớn'), T('Une grande grille en cœur, en losange, en papillon… avec plus de mots.', 'A big grid shaped like a heart, a diamond, a butterfly… with more words.', 'Bảng lớn hình trái tim, hình thoi, con bướm… nhiều từ hơn.')],
    [T('🖼️ Images', '🖼️ Pictures', '🖼️ Đoán hình'), T('Pas de liste : devine chaque mot grâce à son image et à son nombre de lettres.', 'No list: guess each word from its picture and its number of letters.', 'Không có danh sách: nhìn hình và số chữ cái để đoán từ.')],
    [T('🔐 Mot secret', '🔐 Secret word', '🔐 Từ bí mật'), T('Trouve tous les mots : les lettres restantes, lues dans l’ordre, forment un mot secret.', 'Find every word: the leftover letters, read in order, spell a secret word.', 'Tìm hết các từ: những chữ còn lại, đọc lần lượt, ghép thành từ bí mật.')],
    [T('🐍 Serpents', '🐍 Snakes', '🐍 Rắn chữ'), T('Les mots tournent dans la grille : suis les lettres une à une, sans passer en diagonale.', 'Words twist through the grid: follow the letters one by one, never diagonally.', 'Từ uốn lượn trong bảng: đi theo từng chữ một, không đi chéo.')],
    [T('🧱 Lettres qui tombent', '🧱 Falling letters', '🧱 Chữ rơi'), T('Chaque mot trouvé disparaît et les lettres du dessus tombent. Vide toute la grille !', 'Each word found disappears and the letters above fall. Clear the whole grid!', 'Tìm được từ nào, từ đó biến mất và chữ phía trên rơi xuống. Hãy dọn sạch bảng!')]
  ];
  const TX = { hasard: T('🎲 Thème surprise', '🎲 Surprise theme', '🎲 Chủ đề bất ngờ'), theme: T('Thème', 'Theme', 'Chủ đề'), indice: T('💡 Indice (+10 s)', '💡 Hint (+10 s)', '💡 Gợi ý (+10 giây)'), annuler: T('↶ Annuler', '↶ Undo', '↶ Hoàn tác'),
    bloque: T('Plus aucun mot lisible : annule un coup.', 'No word can be read any more: undo a move.', 'Không còn từ nào ghép được: hãy hoàn tác.'), secret: T('Quel est le mot secret ?', 'What is the secret word?', 'Từ bí mật là gì?'), etait: T('Mot secret : {x}', 'Secret word: {x}', 'Từ bí mật: {x}') };

  function init(k) {
    const { X, u, esc, store, beep, click, fmtT, lang } = window.Arcade.kit, lg = lang(), mode = MODES[k.level()] ? k.level() : CLASSIQUE, defi = k.vs();
    // En défi, tout le monde doit avoir la même partie : le thème vient du tirage commun
    let voulu = defi ? '' : store.get('mt-mots-theme', ''), theme = THEMES.find(t => t.id === voulu);
    if (!theme) { const vus = defi ? [] : [].concat(store.get('mt-mots-vu', [])), l = THEMES.filter(t => !vus.includes(t.id)); theme = l[rnd(l.length)]; if (!defi) store.set('mt-mots-vu', [theme.id, ...vus].slice(0, 25)); }
    const B = build(theme, lg, mode), { W, H, words } = B; let grid = B.grid;
    const HUE = ['#4ad0c0', '#f6c82a', '#ff8ab0', '#8ad860', '#c8a0ff', '#ffb070', '#7ab8ff', '#ff7a7a', '#b8d84a', '#e0a0e8', '#70d8a0'];
    const barre = k.add('div', 'wbar'), info = k.add('p', 'winfo'), box = k.add('div', 'words m' + mode), lst = k.add('div', 'wlist'), bas = k.add('div', 'arcrow wbas');
    barre.innerHTML = defi ? `<b>${theme.e} ${esc(theme[lg] || theme.fr)}</b>` : `<select aria-label="${esc(X(TX.theme))}"><option value="">${esc(X(TX.hasard))}</option>${PLUS.familles.map(f => `<optgroup label="${f.e} ${esc(f[lg] || f.fr)}">${f.ids.map(id => THEMES.find(t => t.id === id)).map(t => `<option value="${t.id}"${t.id === voulu ? ' selected' : ''}>${t.e} ${esc(t[lg] || t.fr)}</option>`).join('')}</optgroup>`).join('')}</select>${voulu ? '' : `<b>${theme.e} ${esc(theme[lg] || theme.fr)}</b>`}`;
    const sel = barre.querySelector('select'); if (sel) sel.onchange = () => { store.set('mt-mots-theme', sel.value); document.getElementById('arcNew').click(); };
    info.textContent = X(MODES[mode][1]);
    box.style.setProperty('--n', W); box.style.aspectRatio = `${W}/${H}`; box.style.touchAction = 'none';
    box.innerHTML = grid.map((_, i) => `<button data-i="${i}"></button>`).join(''); const els = [...box.children];
    let start = -1, from = -1, again = false, path = [], done = false, fini = false, pen = 0, aide = -1, gel = false, hist = []; const col = new Map(), t0 = Date.now();
    const temps = () => Math.round((Date.now() - t0) / 1000) + pen;
    const paint = () => { const ps = new Set(path); els.forEach((el, i) => { const st = ps.has(i) || i === start, ch = grid[i]; if (el.textContent !== (ch || '')) el.textContent = ch || '';
        el.className = (ch ? '' : 'vide') + (st && ch ? ' st' : '') + (i === aide ? ' aide' : '') + (fini && B.secret && B.secret.cells.includes(i) ? ' sec' : ''); el.style.background = st || !ch ? '' : col.get(i) || ''; });
      lst.innerHTML = words.map(w => mode === IMAGE && !w.found ? `<span class="img"><i>${w.e}</i>${'_ '.repeat(w.s.length).trim()}</span>` : `<span class="${w.found ? 'ok' : ''}">${w.found || mode === IMAGE ? w.e + ' ' : ''}${esc(w.w)}</span>`).join('');
      k.stat(`<b>${words.filter(w => w.found).length}/${words.length}</b>`); const a = bas.querySelector('[data-w="annuler"]'); if (a) a.disabled = !hist.length || gel; };
    const gagne = msg => { done = true; const s = temps(); k.end(true, `${msg ? msg + ' · ' : ''}${u('time')} : ${fmtT(s)}`, false, s); };
    const boutons = () => { bas.innerHTML = `<button class="abtn" data-w="indice">${esc(X(TX.indice))}</button>${mode === CHUTE ? `<button class="abtn" data-w="annuler">${esc(X(TX.annuler))}</button>` : ''}`; };
    const devine = () => { fini = true; aide = -1; paint(); beep(880, .2, 'triangle', .05);
      bas.innerHTML = `<p class="wq">${esc(X(TX.secret))}</p>${B.choix.map((m, i) => `<button class="abtn" data-c="${i}">${esc(m.w)}</button>`).join('')}`; };
    bas.onclick = e => { const b = e.target.closest('button'); if (!b || done) return; click();
      if (b.dataset.c != null) { if (B.choix[+b.dataset.c].s === B.secret.s) { b.classList.add('gold'); gagne(X(TX.etait).replace('{x}', B.secret.e + ' ' + B.secret.w)); } else { b.disabled = true; pen += 10; beep(160, .12, 'square', .03); } return; }
      if (gel) return;
      if (b.dataset.w === 'annuler' && hist.length) { const h = hist.pop(); grid = h.grid; h.w.found = 0; aide = -1; start = from = -1; path = []; paint(); return; }
      if (b.dataset.w === 'indice') { const reste = words.filter(w => !w.found); if (!reste.length) return; let c;
        if (mode === CHUTE) { const s = solution(grid, W, H, reste.map(w => w.s)); if (s === null) { k.toast(X(TX.bloque)); return; } c = s ? s[0].cells : reste.flatMap(w => places(grid, W, H, w.s))[0]; if (!c) return; } else c = reste[0].cells;
        if (aide === c[0]) return; aide = c[0]; pen += 10; paint(); } };
    const trouve = (w, cells) => { w.found = 1; aide = -1; const teinte = HUE[words.indexOf(w) % HUE.length]; beep(760, .1, 'triangle', .04);
      if (mode === CHUTE) { hist.push({ grid, w }); cells.forEach(i => col.set(i, teinte)); gel = true; paint();
        k.later(() => { const av = grid; col.clear(); gel = false; grid = tomber(grid, W, H, cells); paint(); els.forEach((el, i) => { if (grid[i] && grid[i] !== av[i]) { el.classList.remove('tombe'); void el.offsetWidth; el.classList.add('tombe'); } });
          const reste = words.filter(x => !x.found); if (!reste.length) return gagne(); if (solution(grid, W, H, reste.map(x => x.s)) === null) k.toast(X(TX.bloque)); }, 260); return; }
      cells.forEach(i => col.set(i, teinte)); paint();
      if (words.every(x => x.found)) { if (B.secret) devine(); else gagne(); } };
    const rate = () => { beep(160, .08, 'square', .02); paint(); };
    const mot = (cells, sens) => { if (!cells || cells.length < 2 || cells.some(i => !grid[i])) return null; const s = cells.map(i => grid[i]).join(''); return words.find(w => !w.found && (w.s === s || (sens && envers(w.s) === s))) || null; };
    // Cases alignées entre a et b (ligne, colonne ou diagonale), sinon null.
    const ligne = (a, b) => { const r0 = a / W | 0, c0 = a % W, dy = (b / W | 0) - r0, dx = b % W - c0; if (dy && dx && (mode === CHUTE || Math.abs(dy) !== Math.abs(dx))) return null;
      const n = Math.max(Math.abs(dy), Math.abs(dx)) + 1; return Array.from({ length: n }, (_, j) => (r0 + Math.sign(dy) * j) * W + c0 + Math.sign(dx) * j); };
    const essai = cells => { const w = mot(cells, true); start = -1; path = []; if (w) trouve(w, cells); else rate(); };
    const caseDe = e => { const el = document.elementFromPoint(e.clientX, e.clientY), b = el && el.closest && el.closest('.words [data-i]'); return b && box.contains(b) && grid[+b.dataset.i] ? +b.dataset.i : -1; };
    const suivre = i => { const n = path.length; if (n > 1 && path[n - 2] === i) { path.pop(); return true; } if (path.includes(i) || !voisins(path[n - 1], W, H).includes(i)) return false; path.push(i); return true; };
    let glisse = false;
    box.addEventListener('pointerdown', e => { const i = caseDe(e); if (i < 0 || done || fini || gel || !e.isPrimary) return; e.preventDefault(); try { box.setPointerCapture(e.pointerId); } catch (x) { /* souris simulée */ }
      if (mode === SERPENT) { glisse = false; from = i; if (path.length && path[path.length - 1] === i) { if (path.length === 1) path = []; } else if (!path.length || !suivre(i)) path = [i]; beep(500, .03, 'sine', .02); paint(); return; }
      if (start >= 0 && start !== i) { from = -1; essai(ligne(start, i)); return; }
      again = start === i; start = i; from = i; path = [i]; beep(500, .03, 'sine', .02); paint(); });
    box.addEventListener('pointermove', e => { if (from < 0) return; const i = caseDe(e); if (i < 0) return;
      if (mode === SERPENT) { if (path.length && i !== path[path.length - 1] && suivre(i)) { glisse = true; paint(); } return; }
      path = ligne(from, i) || [from]; paint(); });
    const lache = e => { if (from < 0) return; const a = from; from = -1;
      if (mode === SERPENT) { const w = mot(path, true); if (w) { const p = path; path = []; trouve(w, p); } else if (glisse) { path = []; rate(); } return; }
      const i = caseDe(e); if (i < 0 || i === a) { path = []; if (again) start = -1; paint(); return; } essai(ligne(a, i)); };
    box.addEventListener('pointerup', lache); box.addEventListener('pointercancel', () => { from = -1; path = []; start = -1; paint(); });
    k.every(() => { if (!done) k.side(`⏱ ${fmtT(temps())}`); }, 1000);
    boutons(); paint(); init.etat = () => ({ mode, theme: theme.id, W, H, grid, words, secret: B.secret, choix: B.choix });
  }

  const M = { THEMES, MODES, NB, build, solution, tomber, places, plat, init, noms: MODES.map(m => m[0]) };
  if (typeof window !== 'undefined') window.MotsMeles = M; else module.exports = M;
})();
