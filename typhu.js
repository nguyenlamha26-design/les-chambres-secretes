// Cờ tỷ phú : les plateaux, les cartes Surprise et les charms (pions). Les règles sont dans bancoi.js.
(() => {
  const { T } = window.Arcade.kit;
  // ---------- Squelette commun : 40 cases. Un nombre = la n-ième ville du plateau ; s0…s3 = gares ; u0, u1 = compagnies ----------
  const SK = ['start', 0, 'luck', 1, 'tax', 's0', 2, 'luck', 3, 4, 'rest', 5, 'u0', 6, 7, 's1', 8, 'luck', 9, 10,
    'park', 11, 'luck', 12, 13, 's2', 14, 15, 'u1', 16, 'lost', 17, 18, 'luck', 19, 's3', 'luck', 20, 'tax', 21];
  const GRP = [0, 0, 1, 1, 1, 2, 2, 2, 3, 3, 3, 4, 4, 4, 5, 5, 5, 6, 6, 6, 7, 7];
  const PRICE = [60, 60, 100, 100, 120, 140, 140, 160, 180, 180, 200, 220, 220, 240, 260, 260, 280, 300, 300, 320, 350, 400];
  const POWER = [T('Énergie', 'Power company', 'Điện lực'), '⚡'], WATER = [T('Service des eaux', 'Water works', 'Nhà máy nước'), '💧'];

  // ---------- Cartes communes : [emoji, texte, effet, valeur] ----------
  const COMMON = [
    ['🎨', T('Tu gagnes un concours de dessin : +100', 'You win a drawing contest: +100', 'Đạt giải vẽ tranh: +100'), 'gain', 100],
    ['🎂', T('C’est ton anniversaire : chaque joueur t’offre 20', 'It’s your birthday: every player gives you 20', 'Sinh nhật bạn: mỗi người tặng 20'), 'bday', 20],
    ['📱', T('Ton téléphone plonge dans la soupe. Réparation : −50', 'Your phone dives into the soup. Repair: −50', 'Điện thoại rơi vào tô canh. Tiền sửa: −50'), 'gain', -50],
    ['🎲', T('Les dés t’adorent : gagne 20 fois leur somme !', 'The dice love you: win 20 times their total!', 'Xúc xắc yêu bạn: nhận 20 lần tổng số điểm!'), 'sum', 20],
    ['⏪', T('Tu as oublié tes clés : recule de 3 cases', 'You forgot your keys: go back 3 squares', 'Quên chìa khóa ở nhà: lùi lại 3 ô'), 'back', 3],
    ['🛹', T('Une descente en skate : avance de 3 cases', 'Downhill on a skateboard: move forward 3 squares', 'Trượt ván xuống dốc: tiến lên 3 ô'), 'fwd', 3],
    ['😴', T('Sieste trop longue : passe un tour', 'That nap was too long: miss a turn', 'Ngủ trưa quên dậy: mất một lượt'), 'skip', 1],
    ['🚇', T('Tu prends le transport le plus proche', 'Hop on the nearest transport', 'Đi tới nhà ga gần nhất'), 'st', 0],
    ['🌀', T('Tour de magie : échange ta place avec le plus riche des autres !', 'Magic trick: swap places with the richest other player!', 'Phép thuật: đổi chỗ với người giàu nhất trong số các bạn kia!'), 'swap', 0],
    ['🏹', T('Un justicier masqué passe : le plus riche donne 100 au plus pauvre', 'A masked hero drops by: the richest gives 100 to the poorest', 'Hiệp sĩ giấu mặt xuất hiện: người giàu nhất cho người nghèo nhất 100'), 'robin', 100],
    ['🛡️', T('Bouclier porte-bonheur : ton prochain loyer est gratuit', 'Lucky shield: your next rent is free', 'Khiên may mắn: lần tới không phải trả tiền thuê'), 'shield', 1],
    ['🎟️', T('Bon de réduction : ton prochain achat est à moitié prix', 'Discount voucher: your next purchase is half price', 'Phiếu giảm giá: lần mua tới chỉ trả một nửa'), 'half', 1],
    ['🎉', T('Grand festival dans ta plus belle ville : son loyer double pour toute la partie', 'A big festival in your finest city: its rent doubles for the whole game', 'Lễ hội lớn ở thành phố đẹp nhất của bạn: tiền thuê gấp đôi đến hết ván'), 'fest', 0],
    ['🔨', T('Des amis bâtisseurs t’offrent une maison', 'Your builder friends give you a free house', 'Nhóm bạn thợ xây tặng bạn một căn nhà'), 'freeh', 0],
    ['🎈', T('Vol en montgolfière jusqu’à la prochaine case libre', 'Balloon ride to the next unowned square', 'Bay khinh khí cầu tới ô còn trống gần nhất'), 'free', 0],
    ['🍀', T('Trèfle à quatre feuilles : relance les dés !', 'Four-leaf clover: roll again!', 'Cỏ bốn lá: được gieo thêm lần nữa!'), 'again', 0],
    ['🎁', T('Pluie de cadeaux : tout le monde reçoit 50', 'It’s raining gifts: everyone gets 50', 'Mưa quà: ai cũng được 50'), 'all', 50],
    ['🐒', T('Un singe chipe ton goûter et ton porte-monnaie : −80', 'A monkey steals your snack and your purse: −80', 'Khỉ giật mất bánh và ví tiền: −80'), 'gain', -80]
  ];

  // ---------- Plateaux : 22 villes ou quartiers, 4 transports, cartes locales (« go » = numéro de la ville) ----------
  const MAPS = [
    { id: 'vn', e: '🏮', n: T('Vietnam', 'Vietnam', 'Việt Nam'), col: ['#3a6a3a', '#c8e8b0', '#fff0c8'],
      c: ['Cà Mau', 'Cần Thơ', 'Phú Quốc', 'Vũng Tàu', 'Côn Đảo', 'Đà Lạt', 'Nha Trang', 'Phan Thiết', 'Quy Nhơn', 'Hội An', 'Buôn Ma Thuột',
        'Đà Nẵng', 'Huế', 'Quảng Bình', 'Vinh', 'Thanh Hóa', 'Ninh Bình', 'Hạ Long', 'Sa Pa', 'Hải Phòng', 'TP. Hồ Chí Minh', 'Hà Nội'],
      s: [[T('Gare de Sài Gòn', 'Sài Gòn Station', 'Ga Sài Gòn'), '🚆'], [T('Métro Bến Thành', 'Bến Thành Metro', 'Metro Bến Thành'), '🚇'],
        [T('Gare de Đà Nẵng', 'Đà Nẵng Station', 'Ga Đà Nẵng'), '🚆'], [T('Métro Cát Linh', 'Cát Linh Metro', 'Metro Cát Linh'), '🚇']],
      k: [
        ['🧧', T('Lì xì du Tết : +150', 'Tết lucky money: +150', 'Được lì xì Tết: +150'), 'gain', 150],
        ['🍧', T('Tu offres le chè à tout le monde : donne 20 à chaque joueur', 'You treat everyone to chè: give 20 to each player', 'Bạn khao cả nhóm ăn chè: trả mỗi người 20'), 'give', 20],
        ['🍓', T('Cueillette de fraises à Đà Lạt', 'Strawberry picking in Đà Lạt', 'Đi hái dâu ở Đà Lạt'), 'go', 5],
        ['🏮', T('Nuit des lanternes à Hội An', 'Lantern night in Hội An', 'Đêm thả đèn hoa đăng ở Hội An'), 'go', 9],
        ['🤿', T('Plongée à Phú Quốc', 'Diving in Phú Quốc', 'Lặn biển Phú Quốc'), 'go', 2],
        ['🍜', T('Envie d’un phở au petit matin : file à Hà Nội', 'Craving an early-morning phở: off to Hà Nội', 'Thèm phở sáng: chạy ngay ra Hà Nội'), 'go', 21],
        ['🌪️', T('Le typhon arrive : chaque joueur perd une maison', 'A typhoon hits: every player loses a house', 'Bão về: mỗi người mất một căn nhà'), 'storm', 0]] },

    { id: 'vn2', e: '⛰️', n: T('Vietnam secret', 'Hidden Vietnam', 'Việt Nam kỳ thú'), col: ['#2a5a6a', '#bfe4dc', '#ffeccc'],
      c: ['Bạc Liêu', 'Hà Tiên', 'Bến Tre', 'Mỹ Tho', 'Châu Đốc', 'Tây Ninh', 'Bảo Lộc', 'Biên Hòa', 'Pleiku', 'Kon Tum', 'Măng Đen',
        'Phan Rang', 'Tuy Hòa', 'Lý Sơn', 'Đồng Hới', 'Hà Tĩnh', 'Nam Định', 'Mai Châu', 'Mộc Châu', 'Tam Đảo', 'Cát Bà', 'Hà Giang'],
      s: [[T('Gare de Nha Trang', 'Nha Trang Station', 'Ga Nha Trang'), '🚆'], [T('Cabine du Fansipan', 'Fansipan cable car', 'Cáp treo Fansipan'), '🚠'],
        [T('Gare de Huế', 'Huế Station', 'Ga Huế'), '🚆'], [T('Aéroport Nội Bài', 'Nội Bài Airport', 'Sân bay Nội Bài'), '✈️']],
      k: [
        ['🥥', T('Bonbons à la noix de coco de Bến Tre : +80', 'Bến Tre coconut candy: +80', 'Bán kẹo dừa Bến Tre: +80'), 'gain', 80],
        ['🌾', T('Champs de sarrasin en fleur à Hà Giang', 'Buckwheat fields in bloom in Hà Giang', 'Ngắm hoa tam giác mạch ở Hà Giang'), 'go', 21],
        ['🧄', T('Tu goûtes l’ail de Lý Sơn : tout le monde s’éloigne… et te paie 20', 'You taste Lý Sơn garlic: everyone backs away… and pays you 20', 'Ăn tỏi Lý Sơn: ai cũng chạy xa… và trả bạn 20'), 'bday', 20],
        ['🍵', T('Pause thé sur les collines de Mộc Châu', 'Tea break in the hills of Mộc Châu', 'Uống trà trên đồi chè Mộc Châu'), 'go', 18],
        ['🎶', T('Un air de đờn ca tài tử à Bạc Liêu', 'A đờn ca tài tử tune in Bạc Liêu', 'Nghe đờn ca tài tử ở Bạc Liêu'), 'go', 0],
        ['🐃', T('Un buffle bloque la route : passe un tour', 'A buffalo blocks the road: miss a turn', 'Trâu nằm chắn đường: mất một lượt'), 'skip', 1],
        ['🏍️', T('Panne de moto en plein col : −60', 'Motorbike breakdown on the pass: −60', 'Hỏng xe máy giữa đèo: −60'), 'gain', -60]] },

    { id: 'mtl', e: '🍁', n: T('Montréal', 'Montreal', 'Montréal'), col: ['#8a2a34', '#d4e6f4', '#ffe9dc'],
      c: ['Lachine', 'LaSalle', 'Verdun', 'Anjou', 'Saint-Henri', 'Villeray', 'Ahuntsic', 'Hochelaga', 'Rosemont', 'Petite Italie', 'Parc-Extension',
        'Mile End', 'Le Village', 'Plateau', 'Vieux-Port', 'Quartier latin', 'Île Notre-Dame', 'Griffintown', 'Outremont', 'Vieux-Montréal', 'Westmount', 'Mont-Royal'],
      s: [[T('Métro Lionel-Groulx', 'Lionel-Groulx Metro', 'Metro Lionel-Groulx'), '🚇'], [T('Métro Berri-UQAM', 'Berri-UQAM Metro', 'Metro Berri-UQAM'), '🚇'],
        [T('Métro Jean-Talon', 'Jean-Talon Metro', 'Metro Jean-Talon'), '🚇'], [T('Gare Centrale', 'Central Station', 'Ga Trung tâm'), '🚆']],
      k: [
        ['🍟', T('Tu paies la poutine à tout le monde : donne 20 à chaque joueur', 'Poutine is on you: give 20 to each player', 'Bạn khao cả nhóm món poutine: trả mỗi người 20'), 'give', 20],
        ['🌨️', T('Tempête de neige : ta voiture est ensevelie, passe un tour', 'Snowstorm: your car is buried, miss a turn', 'Bão tuyết vùi kín xe: mất một lượt'), 'skip', 1],
        ['🥞', T('Cabane à sucre : ton sirop d’érable remporte le concours, +120', 'Sugar shack: your maple syrup wins the contest, +120', 'Siro lá phong của bạn đoạt giải: +120'), 'gain', 120],
        ['🌄', T('Lever de soleil au belvédère du Mont-Royal', 'Sunrise at the Mount Royal lookout', 'Ngắm bình minh trên đồi Mont-Royal'), 'go', 21],
        ['🥯', T('Des bagels tout chauds t’attendent au Mile End', 'Hot bagels are waiting for you in Mile End', 'Bánh bagel nóng hổi đang chờ ở Mile End'), 'go', 11],
        ['🎆', T('Feux d’artifice au Vieux-Port', 'Fireworks at the Old Port', 'Xem pháo hoa ở Vieux-Port'), 'go', 14],
        ['🚧', T('Encore un cône orange ! Travaux : 20 par maison', 'Yet another orange cone! Roadworks: 20 per house', 'Lại thêm cọc tiêu cam! Sửa đường: mỗi căn nhà 20'), 'house', 20]] },

    { id: 'la', e: '🌴', n: T('Los Angeles', 'Los Angeles', 'Los Angeles'), col: ['#c8553a', '#ffe0b8', '#fff3d6'],
      c: ['Reseda', 'San Pedro', 'Burbank', 'Van Nuys', 'Encino', 'Inglewood', 'Culver City', 'Long Beach', 'Koreatown', 'Chinatown', 'Little Tokyo',
        'Echo Park', 'Silver Lake', 'Los Feliz', 'Marina del Rey', 'Venice', 'Malibu', 'Pasadena', 'Santa Monica', 'Hollywood', 'Bel Air', 'Beverly Hills'],
      s: [[T('Aéroport LAX', 'LAX Airport', 'Sân bay LAX'), '✈️'], [T('Gare Union', 'Union Station', 'Ga Union'), '🚆'],
        [T('Métro Vermont', 'Vermont Metro', 'Metro Vermont'), '🚇'], [T('Port de Los Angeles', 'Port of Los Angeles', 'Cảng Los Angeles'), '🚢']],
      k: [
        ['🎬', T('Tu décroches un petit rôle de figurant : +120', 'You land a tiny part as an extra: +120', 'Được đóng vai quần chúng trong phim: +120'), 'gain', 120],
        ['🌟', T('Tapis rouge à Hollywood', 'Red carpet in Hollywood', 'Lên thảm đỏ ở Hollywood'), 'go', 19],
        ['🏄', T('Les vagues sont parfaites à Malibu', 'The waves are perfect in Malibu', 'Sóng đẹp quá, đi lướt ván ở Malibu'), 'go', 16],
        ['🎡', T('Un tour de grande roue à Santa Monica', 'A Ferris wheel ride in Santa Monica', 'Đi vòng đu quay ở Santa Monica'), 'go', 18],
        ['🚗', T('Embouteillage monstre sur l’autoroute : passe un tour', 'Monster traffic jam on the freeway: miss a turn', 'Kẹt xe khủng khiếp trên cao tốc: mất một lượt'), 'skip', 1],
        ['🌮', T('Le camion à tacos est pour toi : donne 20 à chaque joueur', 'The taco truck is on you: give 20 to each player', 'Bạn khao cả nhóm bánh taco: trả mỗi người 20'), 'give', 20],
        ['🫨', T('Petit tremblement de terre : chaque joueur perd une maison', 'A little earthquake: every player loses a house', 'Động đất nhẹ: mỗi người mất một căn nhà'), 'storm', 0]] },

    { id: 'par', e: '🥐', n: T('Paris', 'Paris', 'Paris'), col: ['#3a4a7a', '#e4dcf0', '#fbeedd'],
      c: ['Bercy', 'Pantin', 'Nation', 'Pigalle', 'La Villette', 'Buttes-Chaumont', 'Belleville', 'Canal Saint-Martin', 'Montmartre', 'République', 'Bastille',
        'Marais', 'Odéon', 'Jussieu', 'Opéra', 'Passy', 'Étoile', 'Quartier latin', 'Notre-Dame', 'Trocadéro', 'Louvre', 'Tour Eiffel'],
      s: [[T('Gare de l’Est', 'East Station', 'Ga Est'), '🚆'], [T('Métro Châtelet', 'Châtelet Metro', 'Metro Châtelet'), '🚇'],
        [T('Gare de Bercy', 'Bercy Station', 'Ga Bercy'), '🚆'], [T('Bateaux de la Seine', 'Seine river boats', 'Tàu sông Seine'), '⛴️']],
      k: [
        ['🥖', T('Ta baguette est élue meilleure du quartier : +120', 'Your baguette is voted best in the neighbourhood: +120', 'Bánh mì của bạn ngon nhất khu phố: +120'), 'gain', 120],
        ['🖼️', T('Tu copies un tableau au Louvre', 'You sketch a painting at the Louvre', 'Đi chép tranh ở Louvre'), 'go', 20],
        ['🗼', T('Pique-nique au pied de la tour Eiffel', 'Picnic at the foot of the Eiffel Tower', 'Dã ngoại dưới chân tháp Eiffel'), 'go', 21],
        ['🎨', T('Un peintre fait ton portrait à Montmartre', 'An artist paints your portrait in Montmartre', 'Nhờ họa sĩ vẽ chân dung ở Montmartre'), 'go', 8],
        ['🐦', T('Un pigeon mange ton croissant : −40', 'A pigeon eats your croissant: −40', 'Bồ câu ăn mất bánh sừng bò: −40'), 'gain', -40],
        ['🪧', T('Grève des métros : passe un tour', 'Metro strike: miss a turn', 'Metro đình công: mất một lượt'), 'skip', 1],
        ['🧀', T('Plateau de fromages pour tous : donne 20 à chaque joueur', 'Cheese board for everyone: give 20 to each player', 'Mời cả nhóm ăn phô mai: trả mỗi người 20'), 'give', 20]] },

    { id: 'tyo', e: '🌸', n: T('Tokyo', 'Tokyo', 'Tokyo'), col: ['#b0476e', '#fbdde6', '#fff2e0'],
      c: ['Kamata', 'Omori', 'Nerima', 'Ueno', 'Asakusa', 'Nakano', 'Koenji', 'Kichijoji', 'Akihabara', 'Ikebukuro', 'Odaiba',
        'Meguro', 'Ebisu', 'Yanaka', 'Aoyama', 'Akasaka', 'Tsukiji', 'Harajuku', 'Shinjuku', 'Shibuya', 'Roppongi', 'Ginza'],
      s: [[T('Gare d’Osaki', 'Osaki Station', 'Ga Osaki'), '🚆'], [T('Ligne Yamanote', 'Yamanote Line', 'Tuyến Yamanote'), '🚇'],
        [T('Métro Namboku', 'Namboku Metro', 'Metro Namboku'), '🚇'], [T('Gare de Tokyo', 'Tokyo Station', 'Ga Tokyo'), '🚄']],
      k: [
        ['🌸', T('Les cerisiers sont en fleur à Ueno', 'The cherry trees are in bloom in Ueno', 'Hoa anh đào nở rộ ở Ueno'), 'go', 3],
        ['🎮', T('Tournoi de jeux vidéo à Akihabara', 'Video game tournament in Akihabara', 'Thi đấu trò chơi điện tử ở Akihabara'), 'go', 8],
        ['🚦', T('Tu traverses le célèbre carrefour de Shibuya', 'You cross the famous Shibuya crossing', 'Băng qua ngã tư nổi tiếng Shibuya'), 'go', 19],
        ['🍣', T('Sushis pour tout le monde : donne 20 à chaque joueur', 'Sushi for everyone: give 20 to each player', 'Mời cả nhóm ăn sushi: trả mỗi người 20'), 'give', 20],
        ['🧸', T('Tu vides la machine à pinces : +90', 'You empty the claw machine: +90', 'Gắp sạch máy gắp thú: +90'), 'gain', 90],
        ['☔', T('Ton parapluie s’envole : −30', 'Your umbrella flies away: −30', 'Gió cuốn bay cái ô: −30'), 'gain', -30],
        ['♨️', T('Trop bien au bain chaud : passe un tour', 'Too cosy in the hot spring: miss a turn', 'Ngâm suối nóng quên về: mất một lượt'), 'skip', 1]] },

    { id: 'world', e: '🌍', n: T('Tour du monde', 'Around the world', 'Vòng quanh thế giới'), col: ['#2a4a8a', '#c4e2f6', '#fff0cc'],
      c: ['Lima', 'Hà Nội', T('Le Caire', 'Cairo', 'Cairo'), 'Nairobi', 'Delhi', 'Bangkok', 'Istanbul', 'Marrakech', 'Mexico', 'Buenos Aires', 'Rio de Janeiro',
        T('Prague', 'Prague', 'Praha'), T('Lisbonne', 'Lisbon', 'Lisbon'), 'Berlin', 'Rome', T('Vienne', 'Vienna', 'Vienna'), T('Séoul', 'Seoul', 'Seoul'), 'Sydney', T('Montréal', 'Montreal', 'Montréal'), T('Singapour', 'Singapore', 'Singapore'), 'Tokyo', 'New York'],
      s: [[T('Ferry du Nil', 'Nile ferry', 'Phà sông Nile'), '⛴️'], [T('Train de Sibérie', 'Trans-Siberian', 'Tàu xuyên Siberia'), '🚂'],
        [T('Tram à flanc de colline', 'Hill tram', 'Xe điện leo dốc'), '🚋'], [T('Train à grande vitesse', 'Bullet train', 'Tàu cao tốc'), '🚄']],
      k: [
        ['🗽', T('Direction New York !', 'Next stop: New York!', 'Bay tới New York!'), 'go', 21],
        ['🕌', T('Les pyramides t’attendent au Caire', 'The pyramids await you in Cairo', 'Kim tự tháp đang chờ ở Cairo'), 'go', 2],
        ['💃', T('Carnaval à Rio de Janeiro', 'Carnival in Rio de Janeiro', 'Dự lễ hội hóa trang ở Rio de Janeiro'), 'go', 10],
        ['🧳', T('Ta valise part sans toi : −70', 'Your suitcase leaves without you: −70', 'Va li bay mất, người ở lại: −70'), 'gain', -70],
        ['📸', T('Ta photo de voyage fait le tour du monde : +130', 'Your travel photo goes viral: +130', 'Ảnh du lịch của bạn nổi khắp thế giới: +130'), 'gain', 130],
        ['🥱', T('Décalage horaire : passe un tour', 'Jet lag: miss a turn', 'Lệch múi giờ: mất một lượt'), 'skip', 1],
        ['🎐', T('Souvenirs pour tout le monde : donne 20 à chaque joueur', 'Souvenirs for everyone: give 20 to each player', 'Mua quà cho cả nhóm: trả mỗi người 20'), 'give', 20]] }
  ];
  MAPS.forEach(m => {
    const at = n => SK.indexOf(n), ut = [POWER, WATER];
    // Ville : [nom, couleur, prix] ; gare : ['st', nom, prix, emoji] ; compagnie : ['ut', nom, prix, emoji]
    m.sq = SK.map(x => typeof x === 'number' ? [m.c[x], GRP[x], PRICE[x]] : x[0] === 's' && x.length === 2 ? ['st', m.s[+x[1]][0], 200, m.s[+x[1]][1]] : x[0] === 'u' ? ['ut', ut[+x[1]][0], 150, ut[+x[1]][1]] : [x]);
    m.cards = COMMON.concat(m.k.map(c => c[2] === 'go' ? [c[0], c[1], 'go', at(c[3])] : c));
  });
  window.TYPHU = { MAPS, CHARMS: ['🐉', '🦊', '🐼', '🐸', '🦄', '🐯', '🐙', '🐢', '🦋', '🐝', '🛵', '🚲', '🚀', '⛵', '🎈', '🍜', '🧋', '🥐', '🍁', '⭐'] };
})();
