// Énigmes des aventures « L’autre côté du terrier », « L’Alliance des mondes » et « Noël piégé ».
// taille    : grandir ou rapetisser jusqu'à passer plusieurs portes, avec peu de bouchées
// convives  : placer les invités autour d'une table ronde (solution unique)
// roses     : peindre les bonnes roses d'après les nombres (mosaïque, résoluble sans deviner)
// echiquier : traverser l'échiquier avec un cavalier sans finir sur une case menacée
// equipe    : composer l'équipe de héros qui a tous les pouvoirs sans dépasser l'énergie (solution unique)
// ricochet  : tourner les pare-chocs pour que le bouclier touche toutes les cibles
// pieges    : poser peu de pièges pour couper tous les chemins des cambrioleurs
// furtif    : traverser le jardin sans entrer dans le faisceau des lampes
(() => {
  'use strict';
  const K = window.GameKit, { shuffle } = window.Logic, W = K.W, $ = K.$;
  const tr = (k, v) => K.tr(k, v), X = t => K.X(t), esc = s => K.esc(s);
  const lv = () => Math.min(2, K.G.lvl + (K.G.S.hard ? 1 : 0));
  const box = () => $('#pzb'), rand = n => Math.floor(Math.random() * n), done = p => K.G.f['pz_' + p.id];
  const range = n => [...Array(n).keys()], COL = 'ABCDEFGHI';
  const clic = f => K.beep(f || 520, .05, 'triangle', .06), non = () => K.beep(160, .1, 'square', .04);

  const UI = {
    fr: {
      taNow: 'Ta taille', taDoor: 'Porte {n} : {x} cm', taLeft: 'Bouchées restantes : {n}', taOut: 'Plus de bouchées : tu reprends la taille que tu avais devant cette porte.', taLim: 'Il faut rester entre 1 et 300 cm.', taHalf: '{n} ne se partage pas en deux : la fiole refuse.', taOk: 'Tu passes ! Porte suivante.', taH: 'Prochaine bouchée : {x}.', taH0: 'Impossible d’y arriver avec ces bouchées : recommence cette porte.',
      coPick: 'Touche un invité, puis une chaise. Touche une chaise occupée pour la libérer.', coHost: '{a} ne bouge jamais de sa chaise.', coAdj: '{a} et {b} sont voisins.', coNon: '{a} et {b} ne sont pas voisins.', coOpp: '{a} est juste en face de {b}.', coNext: '{b} vient juste après {a}, dans le sens de l’horloge.', coBad: 'Un indice n’est pas respecté : {x}', coBad2: 'Au moins un indice n’est pas respecté.', coH: '{a} va sur la chaise {n}.',
      roCnt: 'Roses peintes : {n}', roBad: '{n} rose(s) à corriger.', roBad2: 'La Reine a vu une erreur. Elle ne dira pas où.', roH1: 'Cette rose est rouge : {x}.', roH0: 'Cette rose reste blanche : {x}.',
      ecLeft: 'Coups restants : {n}', ecHit: 'Case menacée par : {x}. Tu repars du début.', ecOut: 'Plus de coups : tu repars du début.', ecH: 'Joue en {x}.', ecH0: 'Tu es dans une impasse : recommence la traversée.', ecT: 'tour', ecF: 'fou', ecC: 'cavalier', ecD: 'dame',
      eqEn: 'Énergie', eqTeam: 'Équipe : {n} sur {m}', eqMiss: 'Il manque un pouvoir : {x}', eqOver: 'Trop d’énergie : le portail disjoncte.', eqHate: '{a} et {b} ne font jamais équipe.', eqN: 'Il faut exactement {n} héros.', eqH: 'Dans l’équipe : {x}.', eqHead: 'La mission demande',
      riGo: 'Lancer le bouclier', riHit: 'Cibles touchées : {n} sur {m}', riMiss: 'Le bouclier n’a touché que {n} cible(s) sur {m}.', riH: 'Tourne le pare-chocs {x}.', riTry: 'Touche un pare-chocs pour le tourner.',
      piN: 'Pièges posés : {n} sur {m}', piBad: 'Un cambrioleur passe par : {x}', piBad2: 'Un cambrioleur a trouvé un passage.', piH: 'Pose un piège ici : {x}.', piGo: 'Attendre les cambrioleurs', piMax: 'Tu n’as que {n} pièges.', piIn: 'Entrée', piGoal: 'Le trésor',
      fuT: 'Tour {n}', fuSeen: 'Une lampe t’a éclairée ! Retour au buisson de départ.', fuWait: 'Attendre', fuH: 'Maintenant : {x}.', fuH0: 'Tu seras vue au prochain tour, quoi que tu fasses. Recommence.', fuU: 'monte', fuD: 'descends', fuL: 'va à gauche', fuR: 'va à droite', fuS: 'ne bouge pas', fuKey: 'Prends d’abord la clé.', fuAg: 'Recommencer'
    },
    en: {
      taNow: 'Your height', taDoor: 'Door {n}: {x} cm', taLeft: 'Bites left: {n}', taOut: 'No bites left: you go back to the height you had at this door.', taLim: 'You must stay between 1 and 300 cm.', taHalf: '{n} can’t be split in two: the bottle refuses.', taOk: 'You’re through! Next door.', taH: 'Next bite: {x}.', taH0: 'You can’t make it with these bites: start this door again.',
      coPick: 'Tap a guest, then a chair. Tap a taken chair to free it.', coHost: '{a} never leaves that chair.', coAdj: '{a} and {b} are neighbours.', coNon: '{a} and {b} are not neighbours.', coOpp: '{a} sits right across from {b}.', coNext: '{b} comes right after {a}, clockwise.', coBad: 'A clue is not respected: {x}', coBad2: 'At least one clue is not respected.', coH: '{a} goes on chair {n}.',
      roCnt: 'Painted roses: {n}', roBad: '{n} rose(s) to correct.', roBad2: 'The Queen has seen a mistake. She won’t say where.', roH1: 'This rose is red: {x}.', roH0: 'This rose stays white: {x}.',
      ecLeft: 'Moves left: {n}', ecHit: 'Square attacked by: {x}. You go back to the start.', ecOut: 'No moves left: you go back to the start.', ecH: 'Move to {x}.', ecH0: 'You’re at a dead end: start the crossing again.', ecT: 'rook', ecF: 'bishop', ecC: 'knight', ecD: 'queen',
      eqEn: 'Energy', eqTeam: 'Team: {n} of {m}', eqMiss: 'A power is missing: {x}', eqOver: 'Too much energy: the portal trips.', eqHate: '{a} and {b} never team up.', eqN: 'You need exactly {n} heroes.', eqH: 'In the team: {x}.', eqHead: 'The mission requires',
      riGo: 'Throw the shield', riHit: 'Targets hit: {n} of {m}', riMiss: 'The shield only hit {n} target(s) out of {m}.', riH: 'Turn bumper {x}.', riTry: 'Tap a bumper to turn it.',
      piN: 'Traps set: {n} of {m}', piBad: 'A burglar gets through: {x}', piBad2: 'A burglar has found a way through.', piH: 'Set a trap here: {x}.', piGo: 'Wait for the burglars', piMax: 'You only have {n} traps.', piIn: 'Way in', piGoal: 'The treasure',
      fuT: 'Turn {n}', fuSeen: 'A torch caught you! Back to the first bush.', fuWait: 'Wait', fuH: 'Now: {x}.', fuH0: 'You will be seen next turn whatever you do. Start again.', fuU: 'go up', fuD: 'go down', fuL: 'go left', fuR: 'go right', fuS: 'don’t move', fuKey: 'Get the key first.', fuAg: 'Start again'
    },
    vi: {
      taNow: 'Chiều cao', taDoor: 'Cửa {n}: {x} cm', taLeft: 'Còn {n} miếng', taOut: 'Hết lượt ăn: bạn trở lại chiều cao lúc đứng trước cánh cửa này.', taLim: 'Phải giữ từ 1 đến 300 cm.', taHalf: '{n} không chia đôi được: lọ nước từ chối.', taOk: 'Qua được rồi! Đến cửa tiếp theo.', taH: 'Miếng tiếp theo: {x}.', taH0: 'Không thể đạt được với số lượt còn lại: hãy làm lại cánh cửa này.',
      coPick: 'Chạm vào một vị khách, rồi chạm vào ghế. Chạm vào ghế đã có người để bỏ ra.', coHost: '{a} không bao giờ rời ghế.', coAdj: '{a} và {b} ngồi cạnh nhau.', coNon: '{a} và {b} không ngồi cạnh nhau.', coOpp: '{a} ngồi đối diện {b}.', coNext: '{b} ngồi ngay sau {a}, theo chiều kim đồng hồ.', coBad: 'Có một manh mối chưa đúng: {x}', coBad2: 'Ít nhất một manh mối chưa đúng.', coH: '{a} ngồi ghế số {n}.',
      roCnt: 'Hoa đã sơn: {n}', roBad: 'Còn {n} bông cần sửa.', roBad2: 'Nữ hoàng đã thấy một chỗ sai. Bà không nói ở đâu.', roH1: 'Bông này màu đỏ: {x}.', roH0: 'Bông này để trắng: {x}.',
      ecLeft: 'Còn {n} nước', ecHit: 'Ô bị khống chế bởi: {x}. Bạn trở lại từ đầu.', ecOut: 'Hết nước đi: bạn trở lại từ đầu.', ecH: 'Đi đến {x}.', ecH0: 'Bạn vào ngõ cụt rồi: hãy đi lại từ đầu.', ecT: 'xe', ecF: 'tượng', ecC: 'mã', ecD: 'hậu',
      eqEn: 'Năng lượng', eqTeam: 'Đội: {n} trên {m}', eqMiss: 'Còn thiếu một năng lực: {x}', eqOver: 'Quá nhiều năng lượng: cổng bị ngắt.', eqHate: '{a} và {b} không bao giờ chung đội.', eqN: 'Cần đúng {n} anh hùng.', eqH: 'Có trong đội: {x}.', eqHead: 'Nhiệm vụ cần',
      riGo: 'Ném khiên', riHit: 'Trúng {n} trên {m} mục tiêu', riMiss: 'Chiếc khiên chỉ trúng {n} trên {m} mục tiêu.', riH: 'Xoay tấm chắn {x}.', riTry: 'Chạm vào tấm chắn để xoay.',
      piN: 'Bẫy đã đặt: {n} trên {m}', piBad: 'Một tên trộm lọt qua: {x}', piBad2: 'Một tên trộm đã tìm được lối đi.', piH: 'Đặt bẫy ở đây: {x}.', piGo: 'Chờ bọn trộm', piMax: 'Bạn chỉ có {n} cái bẫy.', piIn: 'Lối vào', piGoal: 'Kho báu',
      fuT: 'Lượt {n}', fuSeen: 'Bị đèn pin rọi trúng! Trở lại bụi cây đầu tiên.', fuWait: 'Đứng yên', fuH: 'Bây giờ: {x}.', fuH0: 'Lượt tới chắc chắn bị thấy. Hãy làm lại.', fuU: 'đi lên', fuD: 'đi xuống', fuL: 'sang trái', fuR: 'sang phải', fuS: 'đứng yên', fuKey: 'Hãy lấy chìa khóa trước.', fuAg: 'Làm lại'
    }
  };
  const PZ = {
    fr: {
      taille: { t: 'Bois-moi, mange-moi', i: 'Chaque bouchée change ta taille. Atteins exactement la taille de chaque porte, dans l’ordre, avant d’être à court de bouchées.', h: 'Pars de la taille de la porte et remonte les opérations à l’envers.' },
      convives: { t: 'La table ronde', i: 'Installe tous les invités autour de la table en respectant chaque indice, puis valide.', h: 'Commence par les invités qui sont face à face, puis colle les voisins.' },
      roses: { t: 'Les rosiers de la Reine', i: 'Un nombre compte les roses rouges parmi lui et ses voisines (diagonales comprises, 9 cases au plus). Touche une fois : rouge. Deux fois : blanche, c’est sûr. Aucune devinette : tout se déduit.', h: 'Cherche les 0, puis les nombres égaux au nombre de cases autour : dans un coin, 4 veut dire « toutes rouges ».' },
      echiquier: { t: 'La traversée de l’échiquier', i: 'Tu joues le cavalier blanc : deux cases tout droit, puis une de côté. Rejoins la couronne sans jamais t’arrêter sur une case menacée par une pièce rouge. Tu peux capturer une pièce non protégée : elle ne menace plus rien.', h: 'Repère d’abord toutes les cases que contrôle chaque pièce rouge, puis cherche le chemin depuis la couronne.' },
      equipe: { t: 'L’équipe idéale', i: 'Choisis le bon nombre de héros : ensemble, ils doivent posséder tous les pouvoirs demandés sans dépasser l’énergie du portail. Attention aux rivalités.', h: 'Cherche le pouvoir le plus rare : un seul ou deux héros le possèdent.' },
      ricochet: { t: 'Le bouclier ricochet', i: 'Le bouclier part de la flèche et rebondit sur les pare-chocs. Tourne-les pour qu’il touche toutes les cibles en un seul lancer.', h: 'Suis la trajectoire du doigt, un rebond à la fois.' },
      pieges: { t: 'Le plan de la maison', i: 'Les cambrioleurs peuvent entrer par plusieurs endroits et passer par toutes les portes ouvertes. Avec tes quelques pièges, coupe tous les chemins jusqu’au trésor.', h: 'Ne piège pas les entrées une par une : cherche les pièces où plusieurs chemins se rejoignent.' },
      furtif: { t: 'Le jardin sous la neige', i: 'Prends la clé, puis rejoins la cabane. À chaque tour, tu bouges d’une case ou tu attends, et les cambrioleurs avancent aussi. Ne finis jamais ton tour dans la lumière d’une lampe.', h: 'Observe leur ronde quelques tours sans bouger : elle se répète toujours.' }
    },
    en: {
      taille: { t: 'Drink me, eat me', i: 'Each bite changes your height. Reach exactly the height of each door, in order, before you run out of bites.', h: 'Start from the height of the door and undo the operations backwards.' },
      convives: { t: 'The round table', i: 'Seat all the guests around the table, respecting every clue, then check.', h: 'Start with the guests who face each other, then join the neighbours.' },
      roses: { t: 'The Queen’s roses', i: 'A number counts the red roses among itself and its neighbours (diagonals included, 9 squares at most). Tap once: red. Twice: white for sure. No guessing: everything can be deduced.', h: 'Look for the 0s, then for numbers equal to the squares around them: in a corner, 4 means “all red”.' },
      echiquier: { t: 'Across the chessboard', i: 'You play the white knight: two squares straight, then one sideways. Reach the crown without ever stopping on a square attacked by a red piece. You may capture an unprotected piece: it stops attacking.', h: 'First mark every square each red piece controls, then look for the path starting from the crown.' },
      equipe: { t: 'The perfect team', i: 'Choose the right number of heroes: together they must have every power required without exceeding the portal’s energy. Watch out for rivalries.', h: 'Look for the rarest power: only one or two heroes have it.' },
      ricochet: { t: 'The ricochet shield', i: 'The shield starts at the arrow and bounces off the bumpers. Turn them so that it hits every target in a single throw.', h: 'Follow the path with your finger, one bounce at a time.' },
      pieges: { t: 'The house plan', i: 'The burglars can come in from several places and use every open door. With your few traps, cut off every path to the treasure.', h: 'Don’t trap the entrances one by one: look for rooms where several paths meet.' },
      furtif: { t: 'The snowy garden', i: 'Get the key, then reach the treehouse. Each turn you move one square or wait, and the burglars move too. Never end your turn in the light of a torch.', h: 'Watch their round for a few turns without moving: it always repeats.' }
    },
    vi: {
      taille: { t: 'Hãy uống tôi, hãy ăn tôi', i: 'Mỗi miếng làm thay đổi chiều cao của bạn. Hãy đạt đúng chiều cao của từng cánh cửa, theo thứ tự, trước khi hết lượt ăn.', h: 'Xuất phát từ chiều cao của cửa rồi tính ngược lại từng phép.' },
      convives: { t: 'Bàn tròn', i: 'Xếp chỗ cho mọi vị khách quanh bàn sao cho đúng tất cả manh mối, rồi kiểm tra.', h: 'Bắt đầu từ những người ngồi đối diện, rồi ghép những người ngồi cạnh nhau.' },
      roses: { t: 'Vườn hồng của Nữ hoàng', i: 'Mỗi số đếm các bông hồng đỏ trong ô đó và các ô xung quanh (kể cả chéo, tối đa 9 ô). Chạm một lần: đỏ. Hai lần: chắc chắn trắng. Không cần đoán: mọi thứ đều suy luận được.', h: 'Tìm các số 0, rồi các số bằng đúng số ô xung quanh: ở góc, số 4 nghĩa là « đỏ hết ».' },
      echiquier: { t: 'Băng qua bàn cờ', i: 'Bạn là quân mã trắng: đi thẳng hai ô rồi rẽ ngang một ô. Hãy đến chỗ chiếc vương miện mà không bao giờ dừng ở ô bị quân đỏ khống chế. Bạn có thể ăn một quân không được bảo vệ: nó sẽ hết đe dọa.', h: 'Trước hết hãy đánh dấu các ô mỗi quân đỏ khống chế, rồi tìm đường ngược từ vương miện.' },
      equipe: { t: 'Đội hình hoàn hảo', i: 'Chọn đúng số anh hùng: cả đội phải có đủ mọi năng lực mà không vượt quá năng lượng của cổng. Coi chừng những người kình địch.', h: 'Tìm năng lực hiếm nhất: chỉ một hoặc hai anh hùng có nó.' },
      ricochet: { t: 'Chiếc khiên bật nảy', i: 'Chiếc khiên bay từ mũi tên và bật vào các tấm chắn. Hãy xoay chúng để khiên trúng mọi mục tiêu chỉ trong một lần ném.', h: 'Dùng ngón tay lần theo đường bay, từng cú bật một.' },
      pieges: { t: 'Sơ đồ ngôi nhà', i: 'Bọn trộm có thể vào từ nhiều nơi và đi qua mọi cánh cửa mở. Với vài cái bẫy, hãy chặn mọi lối đến kho báu.', h: 'Đừng đặt bẫy ở từng lối vào: hãy tìm những phòng mà nhiều lối cùng đi qua.' },
      furtif: { t: 'Khu vườn dưới tuyết', i: 'Lấy chìa khóa rồi đến nhà trên cây. Mỗi lượt bạn đi một ô hoặc đứng yên, và bọn trộm cũng di chuyển. Đừng bao giờ kết thúc lượt trong ánh đèn pin.', h: 'Đứng yên quan sát vài lượt: đường tuần tra luôn lặp lại.' }
    }
  };
  for (const l in UI) { Object.assign(window.T[l], UI[l]); Object.assign(window.T[l].pz, PZ[l]); }

  const css = document.createElement('style');
  css.textContent = `
  .ta-w{display:grid;grid-template-columns:150px 1fr;gap:18px;align-items:center;max-width:560px;margin:0 auto} .ta-r{position:relative;height:250px;border-left:5px solid #c99a3e;background:linear-gradient(90deg,rgba(255,255,255,.1),transparent)} .ta-r i{position:absolute;left:0;right:0;border-top:3px dashed #ff8ab0;font:700 13px Be Vietnam Pro, Segoe UI, system-ui, sans-serif;color:#ffb8cc;padding-left:52px} .ta-r b{position:absolute;bottom:0;left:16px;width:34px;border-radius:14px 14px 5px 5px;background:linear-gradient(#ffe0b0 0 22px,#5aa8e8 22px);transition:height .45s;min-height:8px}
  .ta-d{list-style:none;padding:0;margin:0 0 10px;display:grid;gap:5px} .ta-d li{padding:7px 12px;border-radius:10px;background:rgba(255,255,255,.07);font-size:15px} .ta-d li.on{background:#c8405a;color:#fff;font-weight:700} .ta-d li.ok{opacity:.55;text-decoration:line-through} .ta-n{font:800 34px "Noto Serif",serif;color:var(--gold)}
  .ta-o{display:flex;flex-wrap:wrap;gap:9px;justify-content:center;margin-top:14px} .ta-o button{min-width:92px;padding:9px 10px;border-radius:14px;border:0;border-bottom:5px solid rgba(0,0,0,.35);font:800 19px "Noto Serif",serif;color:#fff;cursor:pointer} .ta-o button span{display:block;font-size:26px;line-height:1.1}
  .co-w{display:grid;grid-template-columns:minmax(250px,1fr) 1fr;gap:16px;align-items:center} .co-t{position:relative;width:100%;max-width:310px;aspect-ratio:1;margin:0 auto} .co-t:before{content:"";position:absolute;inset:27%;border-radius:50%;background:radial-gradient(#fffaf0,#f4d8c0);box-shadow:0 6px 0 #a8683a,0 10px 24px #0008}
  .co-t button{position:absolute;width:25%;aspect-ratio:1;transform:translate(-50%,-50%);border-radius:18px;border:2px dashed rgba(232,196,104,.6);background:rgba(20,14,34,.55);color:#fff;font-size:27px;line-height:1;cursor:pointer;padding:0} .co-t button small{display:block;font:700 11px Be Vietnam Pro, Segoe UI, system-ui, sans-serif;opacity:.8;margin-top:2px} .co-t button.f{border-style:solid;background:#6a3a8a} .co-t button.h{background:#2f6a48;cursor:default} .co-g{display:flex;flex-wrap:wrap;gap:7px;margin-top:10px} .co-g button{display:flex;gap:7px;align-items:center;padding:7px 11px;border-radius:12px;border:1px solid rgba(232,196,104,.35);background:rgba(255,255,255,.07);color:inherit;font:600 14px inherit;cursor:pointer} .co-g button.on{background:#c8405a;color:#fff} .co-g span{font-size:21px} .co-c{margin:0;padding-left:20px;font-size:15px;line-height:1.45}
  #pzb .ro-g{display:grid;gap:4px;max-width:min(400px,46vh);margin:0 auto;padding:10px;border-radius:16px;background:#2f6a3a;box-shadow:inset 0 0 0 4px #d8a83a} .ro-g button{position:relative;aspect-ratio:1;border:0;border-radius:9px;background:#4a8a4c;color:#fff;font:800 clamp(15px,3vh,21px) "Noto Serif",serif;padding:0;cursor:pointer;min-width:0;text-shadow:0 1px 3px #000a} .ro-g button.r{background:radial-gradient(circle,#ff5a70 0 22%,#d8203c 24% 48%,#b0102c 50% 72%,#4a8a4c 74%)} .ro-g button.w{background:radial-gradient(circle,#fff 0 22%,#f0e4e0 24% 48%,#dccfc8 50% 72%,#4a8a4c 74%);color:#3a2030;text-shadow:none} .ro-g button.hl{outline:3px solid #ffe07a}
  #pzb .ec-g{display:grid;max-width:min(410px,47vh);margin:0 auto;border:6px solid #7a2a3a;border-radius:10px;overflow:hidden} .ec-g button{position:relative;aspect-ratio:1;border:0;padding:0;font-size:clamp(21px,4.6vh,33px);line-height:1;cursor:pointer;min-width:0;background:#f6e6cc;color:#c01c38} .ec-g button.n{background:#c88a72} .ec-g button.p{color:#fff;text-shadow:0 0 3px #000,0 0 3px #000,0 2px 5px #000} .ec-g button.m:after{content:"";position:absolute;inset:36%;border-radius:50%;background:rgba(40,110,220,.6)} .ec-g button.a{box-shadow:inset 0 0 0 40px rgba(230,30,60,.26)} .ec-g button.bad{box-shadow:inset 0 0 0 5px #e8203c}
  .eq-t{text-align:center;margin-bottom:10px;font-size:15px} .eq-t span{display:inline-block;font-size:25px;margin:0 3px;opacity:.35;filter:grayscale(1)} .eq-t span.on{opacity:1;filter:none} .eq-g{display:grid;grid-template-columns:repeat(auto-fit,minmax(142px,1fr));gap:8px} .eq-g button{text-align:left;border-radius:14px;border:2px solid rgba(122,224,255,.3);background:linear-gradient(140deg,#28346c,#1a2044);color:#fff;padding:8px 10px;cursor:pointer;font:600 14px inherit;min-width:0} .eq-g button.on{border-color:#ffb03a;background:linear-gradient(140deg,#7a4ad0,#3a2a80)} .eq-g b{display:block;font-size:14px} .eq-g i{font-style:normal;font-size:19px} .eq-g em{float:right;font-style:normal;font-weight:800;color:#ffd24a} .eq-h{margin:10px 0 0;padding-left:20px;font-size:14px}
  .eq-e{height:14px;border-radius:8px;background:rgba(255,255,255,.12);overflow:hidden;max-width:420px;margin:8px auto} .eq-e i{display:block;height:100%;background:linear-gradient(90deg,#5ad0ff,#ffb03a);transition:width .3s} .eq-e.no i{background:#ff4a5a}
  #pzb .ri-c{display:block;margin:0 auto;width:100%;max-width:min(430px,50vh);border-radius:16px;touch-action:manipulation;cursor:pointer}
  #pzb .pi-c{display:block;width:100%;max-width:560px;margin:0 auto;background:#2f5a9a;border-radius:14px;box-shadow:inset 0 0 0 4px #e8f0ff55} .pi-c g{cursor:pointer} .pi-c text{font:700 13px Be Vietnam Pro, Segoe UI, system-ui, sans-serif;fill:#fff;text-anchor:middle;pointer-events:none} @media(max-width:560px){.pi-c text{font-size:17px}}
  #pzb .fu-g{display:grid;gap:3px;max-width:min(400px,44vh);margin:0 auto;padding:8px;border-radius:14px;background:#28345e} .fu-g span{position:relative;display:grid;place-items:center;aspect-ratio:1;border-radius:7px;background:#dfe8fa;font-size:clamp(17px,3.7vh,27px);line-height:1;min-width:0} .fu-g span.w{background:#3f7a52} .fu-g span.l{background:#ffe27a;box-shadow:0 0 10px #ffe27a} .fu-g span.t{cursor:pointer;box-shadow:inset 0 0 0 3px #5a8ae0} .fu-g span small{position:absolute;right:2px;bottom:1px;font-size:12px;color:#7a2030;font-weight:900} .fu-b{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-top:10px} .fu-b .btn{min-width:52px;padding:10px 12px;touch-action:manipulation}
  @media(max-width:620px){.ta-w{grid-template-columns:96px 1fr;gap:12px}.ta-r{height:200px}.ta-r i{padding-left:4px;font-size:11px}.co-w{grid-template-columns:1fr}.co-t{max-width:250px}.eq-g{grid-template-columns:1fr 1fr}.ta-o button{min-width:74px;font-size:17px}}`;
  document.head.appendChild(css);

  // parcours en largeur générique : renvoie la suite des coups, ou null
  const large = (s, next, but, key, max = 60000) => { const vu = new Map([[key(s), null]]), Q = [s]; for (let i = 0; i < Q.length && i < max; i++) { const a = Q[i]; if (but(a)) { const w = []; let k = key(a); while (vu.get(k)) { w.unshift(vu.get(k)[1]); k = vu.get(k)[0]; } return w; } for (const [m, b] of next(a)) { const k = key(b); if (!vu.has(k)) { vu.set(k, [key(a), m]); Q.push(b); } } } return null; };

  // ---- Bois-moi, mange-moi ----
  const OPS = { '÷': (v, n) => v / n, '×': (v, n) => v * n, '+': (v, n) => v + n, '−': (v, n) => v - n }, tOk = v => Number.isInteger(v) && v >= 1 && v <= 300;
  const tWay = (s, t, ops) => large(s, v => ops.map((o, i) => [i, OPS[o[0]](v, o[1])]).filter(m => tOk(m[1])), v => v === t, v => v);
  W.taille = {
    init(p) {
      const l = lv(), nb = [2, 2, 3][l], need = [2, 3, 4][l];
      for (let e = 0; ; e++) {
        const ops = [['÷', 2], ['+', 7 + rand(16)], ['−', 5 + rand(12)], ['×', l ? 3 : 2]], s = 40 + 2 * rand(50), D = []; let v = s;
        if (ops[1][1] === ops[2][1]) continue;
        for (let k = 0; k < nb; k++) { const c = shuffle(range(290).map(i => i + 6)).slice(0, 60).find(t => { const w = tWay(v, t, ops); return w && w.length === need && new Set(w).size > 1 && !D.some(d => Math.abs(d - t) < 12); }); if (!c) break; D.push(c); v = c; }
        if (D.length === nb) { Object.assign(p, { ops, D, s, v: s, k: 0, n: 0, max: need + (l === 2 ? 0 : 1), base: s }); return; }
      }
    },
    render(p, msg) {
      const ic = ['🧪', '🍰', '🍄', '🍪'], co = ['#8a4ad0', '#e0608a', '#e0803a', '#2f9a8a'], h = v => Math.max(8, v / 300 * 238);
      box().innerHTML = `<div class="ta-w"><div class="ta-r"><i style="bottom:${h(p.D[p.k])}px">${p.D[p.k]} cm</i><b style="height:${h(p.v)}px"></b></div><div><ul class="ta-d">${p.D.map((d, i) => `<li class="${i < p.k ? 'ok' : i === p.k ? 'on' : ''}">🚪 ${tr('taDoor', { n: i + 1, x: d })}</li>`).join('')}</ul><div>${tr('taNow')} <span class="ta-n">${p.v} cm</span></div></div></div>
        <div class="ta-o">${p.ops.map((o, i) => `<button data-i="${i}" style="background:${co[i]}"><span>${ic[i]}</span>${o[0]} ${o[1]}</button>`).join('')}</div><p class="cnt">${typeof msg === 'string' ? msg : tr('taLeft', { n: p.max - p.n })}</p><div class="row"><button class="btn" id="rs">↺ ${tr('reset')}</button></div>`;
      const re = () => { p.v = p.base; p.n = 0; };
      box().querySelectorAll('[data-i]').forEach(b => { b.onclick = () => {
        if (done(p) || p.lock) return; const o = p.ops[+b.dataset.i], w = OPS[o[0]](p.v, o[1]);
        if (!Number.isInteger(w)) { non(); W.taille.render(p, tr('taHalf', { n: p.v })); return; } if (!tOk(w)) { non(); W.taille.render(p, tr('taLim')); return; }
        p.v = w; p.n++; K.beep(900 - w * 2, .16, 'triangle', .08);
        if (w === p.D[p.k]) { if (p.k === p.D.length - 1) { W.taille.render(p); p.lock = 1; setTimeout(() => K.solve(p), 600); return; } p.k++; p.base = w; p.n = 0; K.beep(980, .2, 'sine', .08); W.taille.render(p, tr('taOk')); return; }
        if (p.n >= p.max) { re(); W.taille.render(p); K.fail(tr('taOut')); return; } W.taille.render(p);
      }; });
      $('#rs').onclick = () => { if (p.lock) return; re(); W.taille.render(p); };
    },
    hint(p) { const w = tWay(p.v, p.D[p.k], p.ops); return !w || !w.length || w.length > p.max - p.n ? tr('taH0') : tr('taH', { x: p.ops[w[0]].join(' ') }); }
  };

  // ---- La table ronde : guests[0] est l'hôte, toujours sur la chaise 1 ----
  const perms = n => n ? perms(n - 1).flatMap(p => range(n).map(i => [...p.slice(0, i), n - 1, ...p.slice(i)])) : [[]];
  const cT = (k, q) => { const n = q.length, a = q.indexOf(k[1]), b = q.indexOf(k[2]), d = (b - a + n) % n; return k[0] === 'adj' ? d === 1 || d === n - 1 : k[0] === 'non' ? d !== 1 && d !== n - 1 : k[0] === 'opp' ? d * 2 === n : d === 1; };
  const milieu = (c, v) => { const t = tr(c, v); return t[0] + t.slice(1).replace(/(^| )(The|Le|La) /g, (m, a, b) => a + b.toLowerCase() + ' '); };
  W.convives = {
    init(p, d) {
      const l = lv(), n = [5, 6, 8][l], ids = [0, ...shuffle(range(d.guests.length - 1).map(i => i + 1)).slice(0, n - 1)], all = perms(n).filter(q => q[0] === 0);
      const sol = all[rand(all.length)], pool = []; for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) if (a !== b) { if (a < b) pool.push(['adj', a, b], ['non', a, b], ['opp', a, b]); pool.push(['next', a, b]); }
      const poids = { next: [1, .5, .16][l], adj: 1, non: [.3, .6, 1][l], opp: 1 }; let cl = [], left = all;
      for (const k of pool.filter(k => cT(k, sol)).map(k => [Math.random() / poids[k[0]], k]).sort((a, b) => a[0] - b[0]).map(x => x[1])) { const r = left.filter(q => cT(k, q)); if (r.length < left.length) { cl.push(k); left = r; } if (left.length === 1) break; }
      for (const k of cl.slice()) { const c = cl.filter(x => x !== k); if (all.filter(q => c.every(x => cT(x, q))).length === 1) cl = c; }
      Object.assign(p, { n, ids, sol, cl: shuffle(cl), at: range(n).map(i => i ? null : 0), sel: null });
    },
    dit(p, k) { const N = i => X(p.def.guests[p.ids[i]].n); return milieu({ adj: 'coAdj', non: 'coNon', opp: 'coOpp', next: 'coNext' }[k[0]], { a: N(k[1]), b: N(k[2]) }); },
    render(p) {
      const n = p.n, G = i => p.def.guests[p.ids[i]], reste = range(n).filter(i => !p.at.includes(i));
      box().innerHTML = `<div class="co-w"><div class="co-t">${range(n).map(i => { const a = i / n * Math.PI * 2 - Math.PI / 2, g = p.at[i]; return `<button data-s="${i}" class="${g === 0 ? 'f h' : g != null ? 'f' : ''}" style="left:${50 + 38 * Math.cos(a)}%;top:${50 + 38 * Math.sin(a)}%" aria-label="${i + 1}${g != null ? ' ' + esc(X(G(g).n)) : ''}">${g != null ? G(g).i : ''}<small>${i + 1}</small></button>`; }).join('')}</div>
        <div><ul class="co-c"><li>${esc(tr('coHost', { a: X(G(0).n) }))}</li>${p.cl.map(k => `<li>${esc(W.convives.dit(p, k))}</li>`).join('')}</ul></div></div><div class="co-g">${reste.map(i => `<button data-g="${i}" class="${p.sel === i ? 'on' : ''}"><span>${G(i).i}</span>${esc(X(G(i).n))}</button>`).join('')}</div><p class="cnt">${tr('coPick')}</p><div class="row"><button class="btn gold" id="ok" ${reste.length ? 'disabled' : ''}>${tr('check')}</button></div>`;
      box().querySelectorAll('[data-g]').forEach(b => { b.onclick = () => { p.sel = +b.dataset.g; clic(); W.convives.render(p); }; });
      box().querySelectorAll('[data-s]').forEach(b => { b.onclick = () => { if (done(p)) return; const s = +b.dataset.s; if (!s) { non(); return; } if (p.sel == null && p.at[s] == null) { if (reste.length === 1) p.sel = reste[0]; else { non(); return; } } p.at[s] = p.sel; p.sel = null; clic(620); W.convives.render(p); }; });
      $('#ok').onclick = () => { const k = p.cl.find(k => !cT(k, p.at)); if (!k) K.solve(p); else K.fail(lv() === 2 ? tr('coBad2') : tr('coBad', { x: W.convives.dit(p, k) })); };
    },
    hint(p) { let i = p.sol.findIndex((g, k) => p.at[k] !== g); if (i < 0) i = 1; return tr('coH', { a: X(p.def.guests[p.ids[p.sol[i]]].n), n: i + 1 }); }
  };

  // ---- Les rosiers : mosaïque résoluble par déduction (règle simple, puis comparaison de deux nombres) ----
  const vois = (n, i) => { const x = i % n, y = Math.floor(i / n), r = []; for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) if (x + a >= 0 && x + a < n && y + b >= 0 && y + b < n) r.push(i + a + b * n); return r; };
  const resout = (n, c, deux) => {
    const g = Array(n * n).fill(null), V = range(n * n).map(i => vois(n, i)); let bouge = true;
    while (bouge) {
      bouge = false; const E = [];
      for (let i = 0; i < n * n; i++) if (c[i] != null) { const u = V[i].filter(j => g[j] == null), r = c[i] - V[i].filter(j => g[j] === 1).length; if (!u.length) continue; if (r === 0 || r === u.length) { u.forEach(j => { g[j] = r ? 1 : 0; }); bouge = true; } else E.push([u, r]); }
      if (!bouge && deux) for (const [a, ra] of E) { for (const [b, rb] of E) { if (a === b) continue; const A = a.filter(j => !b.includes(j)), B = b.filter(j => !a.includes(j)); if (!A.length) continue; if (ra - rb === A.length) { A.forEach(j => { g[j] = 1; }); B.forEach(j => { g[j] = 0; }); bouge = true; break; } } if (bouge) break; }
    }
    return g.every(v => v != null) ? g : null;
  };
  W.roses = {
    init(p) {
      const l = lv(), n = [5, 6, 7][l];
      for (;;) {
        const s = range(n * n).map(() => Math.random() < .54 ? 1 : 0), c = range(n * n).map(i => vois(n, i).filter(j => s[j]).length); if (!resout(n, c, l > 0)) continue;
        const min = Math.round(n * n * [.62, .5, .42][l]); let k = n * n; for (const i of shuffle(range(n * n))) { if (k <= min) break; const o = c[i]; c[i] = null; if (resout(n, c, l > 0)) k--; else c[i] = o; }
        Object.assign(p, { n, s, c, g: Array(n * n).fill(null) }); return;
      }
    },
    render(p) {
      box().innerHTML = `<div class="ro-g" style="grid-template-columns:repeat(${p.n},1fr)">${p.g.map((v, i) => `<button data-i="${i}" class="${v === 1 ? 'r' : v === 0 ? 'w' : ''} ${p.hh === i ? 'hl' : ''}" aria-label="${COL[i % p.n]}${Math.floor(i / p.n) + 1}">${p.c[i] ?? ''}</button>`).join('')}</div><p class="cnt">${tr('roCnt', { n: p.g.filter(v => v === 1).length })}</p><div class="row"><button class="btn" id="rs">↺ ${tr('reset')}</button><button class="btn gold" id="ok">${tr('check')}</button></div>`;
      box().querySelectorAll('[data-i]').forEach(b => { b.onclick = () => { if (done(p)) return; const i = +b.dataset.i; p.hh = null; p.g[i] = p.g[i] == null ? 1 : p.g[i] ? 0 : null; clic(p.g[i] ? 640 : 420); W.roses.render(p); }; });
      $('#rs').onclick = () => { p.g.fill(null); W.roses.render(p); };
      $('#ok').onclick = () => { const e = p.g.filter((v, i) => (v || 0) !== p.s[i]).length; if (!e) K.solve(p); else K.fail(lv() === 2 ? tr('roBad2') : tr('roBad', { n: e })); };
    },
    hint(p) { let i = p.g.findIndex((v, k) => v != null && v !== p.s[k]); if (i < 0) { const L = range(p.n * p.n).filter(k => p.g[k] == null); i = L.length ? L[rand(L.length)] : 0; } p.g[i] = p.s[i]; p.hh = i; W.roses.render(p); return tr(p.s[i] ? 'roH1' : 'roH0', { x: COL[i % p.n] + (Math.floor(i / p.n) + 1) }); }
  };

  // ---- L'échiquier : cavalier contre pièces immobiles ----
  const SAUT = [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]], DR = [[1, 0], [-1, 0], [0, 1], [0, -1]], DG = [[1, 1], [-1, 1], [1, -1], [-1, -1]], PCE = { T: '♜', F: '♝', C: '♞', D: '♛' };
  const vise = (n, E, viv, j) => E.map((e, k) => { if (!viv[k] || e.i === j) return -1; const x = e.i % n, y = Math.floor(e.i / n), X2 = j % n, Y2 = Math.floor(j / n), dx = X2 - x, dy = Y2 - y; if (e.t === 'C') return Math.abs(dx * dy) === 2 ? k : -1; const dr = dx === 0 || dy === 0, dg = Math.abs(dx) === Math.abs(dy); if (!(e.t === 'T' ? dr : e.t === 'F' ? dg : dr || dg)) return -1; const sx = Math.sign(dx), sy = Math.sign(dy); let a = x + sx, b = y + sy; while (a !== X2 || b !== Y2) { if (E.some((f, q) => viv[q] && f.i === a + b * n)) return -1; a += sx; b += sy; } return k; }).filter(k => k >= 0);
  const sauts = (n, i) => SAUT.map(([a, b]) => [i % n + a, Math.floor(i / n) + b]).filter(([x, y]) => x >= 0 && y >= 0 && x < n && y < n).map(([x, y]) => x + y * n);
  const joue = (p, s, j) => { const viv = p.E.map((e, k) => s.v[k] && e.i !== j); return vise(p.nn, p.E, viv, j).length ? null : { i: j, v: viv }; };
  const eWay = (p, s) => large(s, a => sauts(p.nn, a.i).map(j => [j, joue(p, a, j)]).filter(m => m[1]), a => a.i === p.but, a => a.i + ':' + a.v.map(Number).join(''));
  W.echiquier = {
    init(p) {
      const l = lv(), n = [5, 6, 7][l], T2 = [['T', 'F', 'C'], ['T', 'F', 'C', 'C', 'F'], ['T', 'F', 'C', 'D', 'C', 'F']][l], need = [4, 5, 6][l]; let best = null;
      for (let e = 0; e < 4000; e++) {
        const dep = (n - 1) * n + rand(2), but = n - 1 - rand(2), c = shuffle(range(n * n).filter(i => i !== dep && i !== but)), q = { nn: n, but, E: T2.map((t, k) => ({ t, i: c[k] })) }, s = { i: dep, v: T2.map(() => true) };
        if (vise(n, q.E, s.v, dep).length) continue; const w = eWay(q, s); if (!w || w.length < need || w.length > need + 3) continue; const cap = w.some(j => q.E.some(x => x.i === j)); if (l && !cap && e < 3000) continue;
        best = { ...q, dep, L: w.length }; break;
      }
      if (!best) { W.echiquier.init(p); return; } Object.assign(p, best, { max: best.L + [3, 2, 1][l], s: { i: best.dep, v: best.E.map(() => true) }, k: 0 });
    },
    re(p) { p.s = { i: p.dep, v: p.E.map(() => true) }; p.k = 0; },
    render(p, bad) {
      const n = p.nn, ok = sauts(n, p.s.i), l = lv();
      box().innerHTML = `<div class="ec-g" style="grid-template-columns:repeat(${n},1fr)">${range(n * n).map(i => { const e = p.E.findIndex((x, k) => p.s.v[k] && x.i === i), moi = p.s.i === i; return `<button data-i="${i}" aria-label="${COL[i % n]}${n - Math.floor(i / n)}" class="${(i % n + Math.floor(i / n)) % 2 ? 'n' : ''} ${moi ? 'p' : ''} ${ok.includes(i) ? 'm' : ''} ${!l && !moi && vise(n, p.E, p.s.v, i).length ? 'a' : ''} ${bad === i ? 'bad' : ''}">${moi ? '♞' : e >= 0 ? PCE[p.E[e].t] : i === p.but ? '👑' : ''}</button>`; }).join('')}</div><p class="cnt">${tr('ecLeft', { n: p.max - p.k })}</p><div class="row"><button class="btn" id="rs">↺ ${tr('reset')}</button></div>`;
      box().querySelectorAll('[data-i]').forEach(b => { b.onclick = () => {
        if (done(p) || p.lock) return; const j = +b.dataset.i; if (!ok.includes(j)) { non(); return; } const s = joue(p, p.s, j);
        if (!s) { const viv = p.E.map((e, k) => p.s.v[k] && e.i !== j), q = vise(n, p.E, viv, j)[0]; W.echiquier.re(p); W.echiquier.render(p, j); K.fail(tr('ecHit', { x: tr('ec' + p.E[q].t) })); return; }
        const pris = p.E.some((e, k) => p.s.v[k] && e.i === j); p.s = s; p.k++; K.beep(pris ? 240 : 500, .09, 'triangle', .09);
        if (j === p.but) { p.lock = 1; W.echiquier.render(p); setTimeout(() => K.solve(p), 450); return; } if (p.k >= p.max) { W.echiquier.re(p); W.echiquier.render(p); K.fail(tr('ecOut')); return; } W.echiquier.render(p);
      }; });
      $('#rs').onclick = () => { if (p.lock) return; W.echiquier.re(p); W.echiquier.render(p); };
    },
    hint(p) { const w = eWay(p, p.s); return !w || !w.length || w.length > p.max - p.k ? tr('ecH0') : tr('ecH', { x: COL[w[0] % p.nn] + (p.nn - Math.floor(w[0] / p.nn)) }); }
  };

  // ---- L'équipe : team [{i,n}], pw [{i,n}] ----
  const combi = (n, k, s = 0) => k ? range(n - s).flatMap(i => combi(n, k - 1, s + i + 1).map(c => [s + i, ...c])) : [[]];
  W.equipe = {
    init(p, d) {
      const l = lv(), nb = [6, 8, 9][l], k = [3, 3, 4][l], np = [5, 6, 7][l], nh = [0, 2, 3][l], C = combi(nb, k);
      for (;;) {
        const ids = shuffle(range(d.team.length)).slice(0, nb), pw = shuffle(range(d.pw.length)).slice(0, np), P = ids.map(() => shuffle(range(np)).slice(0, 1 + rand(l === 2 ? 3 : 2) + (l ? 0 : 1))), E = P.map(a => a.length * 2 + 1 + rand(5)), tout = c => new Set(c.flatMap(i => P[i])).size === np, en = c => c.reduce((a, i) => a + E[i], 0);
        const F = C.filter(tout); if (F.length < 2 + l) continue; const H = shuffle(combi(nb, 2)).slice(0, nh), libre = c => !H.some(([a, b]) => c.includes(a) && c.includes(b)), L = F.filter(libre).sort((a, b) => en(a) - en(b)); if (!L.length || (L[1] && en(L[1]) === en(L[0]))) continue; if (l && !F.some(c => !libre(c) && en(c) <= en(L[0]))) continue;
        Object.assign(p, { ids, pw, P, E, H, k, sol: L[0], max: en(L[0]) + (L[1] ? Math.min(en(L[1]) - en(L[0]) - 1, 1) : 1), on: [] }); return;
      }
    },
    render(p) {
      const d = p.def, a = new Set(p.on.flatMap(i => p.P[i])), e = p.on.reduce((s, i) => s + p.E[i], 0), N = i => X(d.team[p.ids[i]].n);
      box().innerHTML = `<div class="eq-t">${tr('eqHead')}<br>${p.pw.map((w, i) => `<span class="${a.has(i) ? 'on' : ''}" title="${esc(X(d.pw[w].n))}">${d.pw[w].i}</span>`).join('')}</div><div class="eq-e ${e > p.max ? 'no' : ''}"><i style="width:${Math.min(100, e / p.max * 100)}%"></i></div><p class="cnt" style="margin-top:0">⚡ ${tr('eqEn')} ${e} / ${p.max} · ${tr('eqTeam', { n: p.on.length, m: p.k })}</p>
        <div class="eq-g">${p.ids.map((h, i) => `<button data-i="${i}" class="${p.on.includes(i) ? 'on' : ''}"><em>⚡${p.E[i]}</em><b>${d.team[h].i} ${esc(N(i))}</b><i>${p.P[i].slice().sort().map(q => d.pw[p.pw[q]].i).join(' ')}</i></button>`).join('')}</div>${p.H.length ? `<ul class="eq-h">${p.H.map(([x, y]) => `<li>${esc(tr('eqHate', { a: N(x), b: N(y) }))}</li>`).join('')}</ul>` : ''}<div class="row"><button class="btn gold" id="ok">${tr('check')}</button></div>`;
      box().querySelectorAll('[data-i]').forEach(b => { b.onclick = () => { if (done(p)) return; const i = +b.dataset.i; if (p.on.includes(i)) p.on = p.on.filter(x => x !== i); else if (p.on.length < p.k) p.on.push(i); else { non(); return; } clic(480 + p.on.length * 80); W.equipe.render(p); }; });
      $('#ok').onclick = () => { if (p.on.length !== p.k) { K.fail(tr('eqN', { n: p.k })); return; } const m = range(p.pw.length).find(i => !a.has(i)); if (m != null) { K.fail(tr('eqMiss', { x: X(d.pw[p.pw[m]].n) })); return; } const h = p.H.find(([x, y]) => p.on.includes(x) && p.on.includes(y)); if (h) { K.fail(tr('eqHate', { a: N(h[0]), b: N(h[1]) })); return; } if (e > p.max) { K.fail(tr('eqOver')); return; } K.solve(p); };
    },
    hint: p => tr('eqH', { x: p.sol.slice(0, Math.max(1, Math.min(p.k - 1, p.hl || 1))).map(i => X(p.def.team[p.ids[i]].n)).join(', ') })
  };

  // ---- Le bouclier ricochet ----
  const vol = p => { const n = p.n, w = [[-1, p.y0]]; let x = 0, y = p.y0, dx = 1, dy = 0, k = 0; while (x >= 0 && y >= 0 && x < n && y < n && k++ < 200) { w.push([x, y]); const m = p.m[x + y * n]; if (m === 1) [dx, dy] = [-dy, -dx]; else if (m === 2) [dx, dy] = [dy, dx]; x += dx; y += dy; } w.push([x, y]); return w; };
  W.ricochet = {
    init(p) {
      const l = lv(), n = [5, 6, 7][l], nb = [6, 9, 13][l], nc = [3, 4, 5][l], reb = [4, 6, 8][l];
      for (;;) {
        const q = { n, y0: rand(n), m: Array(n * n).fill(0) }, c = shuffle(range(n * n)); c.slice(0, nb).forEach(i => { q.m[i] = 1 + rand(2); }); const w = vol(q).slice(1, -1).map(([x, y]) => x + y * n), B = new Set(w.filter(i => q.m[i])); if (B.size < reb) continue;
        const L = [...new Set(w.filter(i => !q.m[i]))]; if (L.length < nc + 1) continue; const cib = [L[L.length - 1], ...shuffle(L.slice(0, -1)).slice(0, nc - 1)], sol = q.m.slice(), T2 = m => { const v = new Set(vol({ ...q, m }).map(([x, y]) => x >= 0 && y >= 0 && x < n && y < n ? x + y * n : -1)); return cib.filter(i => v.has(i)).length; };
        const m = sol.slice(), f = shuffle([...B]).slice(0, [2, 4, 5][l]); f.forEach(i => { m[i] = 3 - m[i]; }); sol.forEach((v, i) => { if (v && !B.has(i) && rand(2)) m[i] = 3 - v; }); if (T2(m) > nc - 2) continue;
        Object.assign(p, { ...q, m, m0: m.slice(), sol, B: [...B], cib, hit: [], w: null }); return;
      }
    },
    draw(p, u) {
      const c = $('#ric'); if (!c) return; const x = c.getContext('2d'), n = p.n, z = 640 / (n + 1.2), o = z * .9, oy = z * .6, P = ([a, b]) => [o + (a + .5) * z, oy + (b + .5) * z]; x.clearRect(0, 0, 640, 640); x.fillStyle = '#141c44'; x.fillRect(0, 0, 640, 640);
      for (let i = 0; i < n * n; i++) { const a = i % n, b = Math.floor(i / n); x.fillStyle = (a + b) % 2 ? '#26326a' : '#2c3a78'; x.fillRect(o + a * z + 2, oy + b * z + 2, z - 4, z - 4); }
      x.fillStyle = '#8fa4e8'; x.font = '700 17px Be Vietnam Pro, Segoe UI, system-ui, sans-serif'; x.textAlign = 'center'; for (let i = 0; i < n; i++) { x.fillText(COL[i], o + (i + .5) * z, oy - 8); }
      const [ax, ay] = P([-1, p.y0]); x.fillStyle = '#ffb03a'; x.beginPath(); x.moveTo(ax + z * .1, ay - z * .24); x.lineTo(ax + z * .46, ay); x.lineTo(ax + z * .1, ay + z * .24); x.fill();
      if (p.w && u > 0) { x.strokeStyle = 'rgba(122,224,255,.85)'; x.lineWidth = 5; x.lineJoin = 'round'; x.shadowColor = '#5ad0ff'; x.shadowBlur = 14; x.beginPath(); p.w.slice(0, Math.floor(u) + 1).forEach((q, i) => { const [a, b] = P(q); i ? x.lineTo(a, b) : x.moveTo(a, b); }); x.stroke(); x.shadowBlur = 0; }
      for (const i of p.cib) { const [a, b] = P([i % n, Math.floor(i / n)]), h = p.hit.includes(i); [[.36, h ? '#5ae08a' : '#e8485a'], [.25, '#fff'], [.14, h ? '#5ae08a' : '#e8485a']].forEach(([r, k]) => { x.fillStyle = k; x.beginPath(); x.arc(a, b, z * r, 0, 7); x.fill(); }); }
      p.m.forEach((m, i) => { if (!m) return; const [a, b] = P([i % n, Math.floor(i / n)]), s = m === 1 ? 1 : -1, r = z * .33; x.lineCap = 'round'; x.strokeStyle = '#7a4a18'; x.lineWidth = z * .2; x.beginPath(); x.moveTo(a - r, b + r * s); x.lineTo(a + r, b - r * s); x.stroke(); x.strokeStyle = p.hb === i ? '#fff27a' : '#ffb84a'; x.lineWidth = z * .12; x.stroke(); });
      if (p.w && u > 0 && u < p.w.length - 1) { const k = Math.floor(u), f = u - k, [a, b] = P(p.w[k]), [c2, d] = P(p.w[k + 1]), sx = a + (c2 - a) * f, sy = b + (d - b) * f; [[.32, '#d8485a'], [.23, '#eef2fa'], [.15, '#3a6ad0'], [.06, '#fff']].forEach(([r, q]) => { x.fillStyle = q; x.beginPath(); x.arc(sx, sy, z * r, 0, 7); x.fill(); }); }
    },
    render(p) {
      box().innerHTML = `<canvas id="ric" class="ri-c" width="640" height="640"></canvas><p class="cnt" id="rin">${tr('riTry')}</p><div class="row"><button class="btn" id="rs">↺ ${tr('reset')}</button><button class="btn gold" id="ok">🛡️ ${tr('riGo')}</button></div>`; W.ricochet.draw(p, 0);
      const c = $('#ric'); c.onclick = e => { if (done(p) || p.fly) return; const r = c.getBoundingClientRect(), z = 640 / (p.n + 1.2), a = Math.floor(((e.clientX - r.left) / r.width * 640 - z * .9) / z), b = Math.floor(((e.clientY - r.top) / r.height * 640 - z * .6) / z), i = a + b * p.n; if (a < 0 || b < 0 || a >= p.n || b >= p.n || !p.m[i]) { non(); return; } p.m[i] = 3 - p.m[i]; p.w = null; p.hit = []; p.hb = null; clic(460); W.ricochet.draw(p, 0); };
      $('#rs').onclick = () => { if (p.fly) return; p.m = p.m0.slice(); p.w = null; p.hit = []; W.ricochet.draw(p, 0); };
      $('#ok').onclick = () => {
        if (p.fly || done(p)) return; p.fly = 1; p.hit = []; p.w = vol(p); let t0 = null, k0 = -1;
        const pas = t => { if (!$('#ric')) { p.fly = 0; return; } t0 = t0 || t; const u = (t - t0) / 60, k = Math.min(p.w.length - 1, Math.floor(u)); while (k0 < k) { k0++; const [a, b] = p.w[k0], i = a + b * p.n; if (a >= 0 && a < p.n && b >= 0 && b < p.n) { if (p.m[i]) K.beep(700, .05, 'square', .03); if (p.cib.includes(i) && !p.hit.includes(i)) { p.hit.push(i); K.beep(1100, .12, 'sine', .08); } } }
          W.ricochet.draw(p, u); if (u < p.w.length) { requestAnimationFrame(pas); return; } p.fly = 0; $('#rin').textContent = tr('riHit', { n: p.hit.length, m: p.cib.length }); if (p.hit.length === p.cib.length) K.solve(p); else K.fail(tr('riMiss', { n: p.hit.length, m: p.cib.length })); };
        requestAnimationFrame(pas);
      };
    },
    hint(p) { const i = p.B.find(i => p.m[i] !== p.sol[i]); if (i == null) return tr('riTry'); p.hb = i; W.ricochet.draw(p, 0); return tr('riH', { x: COL[i % p.n] + (Math.floor(i / p.n) + 1) }); }
  };

  // ---- Les pièges : rooms [{i,n}] dont la première est le trésor, entries [{i,n}] ----
  const chemin = (p, T2) => { for (const e of p.ent) { if (T2.includes(e.r)) continue; const w = large(e.r, a => p.adj[a].filter(b => !T2.includes(b)).map(b => [b, b]), a => a === p.but, a => a); if (w) return [e, [e.r, ...w]]; } return null; };
  W.pieges = {
    init(p, d) {
      const l = lv(), [w, h] = [[4, 3], [4, 3], [5, 3]][l], n = w * h, ne = [2, 3, 4][l], nt = [2, 3, 3][l];
      for (;;) {
        const but = Math.floor(h / 2) * w + 1 + rand(w - 2), adj = range(n).map(() => []), A = []; for (let i = 0; i < n; i++) { if (i % w < w - 1) A.push([i, i + 1]); if (i < n - w) A.push([i, i + w]); }
        const garde = A.filter(() => Math.random() < [.62, .68, .74][l]); garde.forEach(([a, b]) => { adj[a].push(b); adj[b].push(a); });
        const bord = shuffle(range(n).filter(i => i !== but && !adj[but].includes(i) && (i % w === 0 || i % w === w - 1 || i < w || i >= n - w))).slice(0, ne); if (bord.length < ne) continue;
        const ent = bord.map((r, k) => ({ r, k })), q = { adj, but, ent }; if (!ent.every(e => large(e.r, a => adj[a].map(b => [b, b]), a => a === but, a => a))) continue;
        const inter = shuffle(range(n).filter(i => i !== but)).slice(0, [1, 2, 4][l]), pos = range(n).filter(i => i !== but && !inter.includes(i)); let sol = null, moins = false; for (let k = 1; k < nt; k++) if (combi(pos.length, k).some(c => !chemin(q, c.map(i => pos[i])))) { moins = true; break; } if (moins) continue;
        const S = combi(pos.length, nt).map(c => c.map(i => pos[i])).filter(c => !chemin(q, c)); if (!S.length || S.length > [8, 4, 2][l]) continue; sol = S[0]; if (l && sol.every(i => ent.some(e => e.r === i))) continue;
        const nom = shuffle(range(d.rooms.length - 1).map(i => i + 1)); nom.splice(but, 0, 0); Object.assign(p, { w, h, n, adj, A: garde, but, ent, inter, nt, sol, nom: nom.slice(0, n), nent: shuffle(range(d.entries.length)), on: [], w2: null }); return;
      }
    },
    render(p) {
      const d = p.def, cw = 560 / p.w, ch = 112, xy = i => [cw * (i % p.w + .5), 34 + ch * (Math.floor(i / p.w) + .5)], R = i => d.rooms[p.nom[i]], H = 68 + ch * p.h, L = cw * .8, M = ch * .72;
      const pw = p.w2 ? p.w2[1] : [];
      box().innerHTML = `<svg class="pi-c" viewBox="0 0 560 ${H}">${p.A.map(([a, b]) => { const [x, y] = xy(a), [u, v] = xy(b), s = pw.some((c, i) => i && ((c === a && pw[i - 1] === b) || (c === b && pw[i - 1] === a))); return `<line x1="${x}" y1="${y}" x2="${u}" y2="${v}" stroke="${s ? '#ff5a5a' : '#cfe0ff'}" stroke-width="${s ? 12 : 9}" stroke-linecap="round" opacity="${s ? 1 : .75}"/>`; }).join('')}
        ${range(p.n).map(i => { const [x, y] = xy(i), t = p.on.includes(i), e = p.ent.find(e => e.r === i), no = p.inter.includes(i); return `<g data-i="${i}" role="button" aria-label="${esc(X(R(i).n))}"><rect x="${x - L / 2}" y="${y - M / 2}" width="${L}" height="${M}" rx="10" fill="${i === p.but ? '#e0a02a' : t ? '#c8303a' : no ? '#4a5470' : pw.includes(i) ? '#8a3a4a' : '#1c3a72'}" stroke="${e ? '#ff9a4a' : '#e8f0ff'}" stroke-width="${e ? 4 : 2}"/><text x="${x}" y="${y - 6}" style="font-size:25px">${t ? '🪤' : R(i).i}${no ? '🐶' : ''}</text><text x="${x}" y="${y + 18}" ${X(R(i).n).length > (innerWidth < 561 ? 8 : 11) ? `textLength="${L - 10}" lengthAdjust="spacingAndGlyphs"` : ''}>${esc(X(R(i).n))}</text>${e ? `<text x="${x}" y="${y + M / 2 + 13}" fill="#ffd0a0" style="fill:#ffd0a0;font-size:12px">🦹 ${esc(X(d.entries[p.nent[e.k]]))}</text>` : ''}</g>`; }).join('')}</svg>
        <p class="cnt">${tr('piN', { n: p.on.length, m: p.nt })}</p><div class="row"><button class="btn" id="rs">↺ ${tr('reset')}</button><button class="btn gold" id="ok">${tr('piGo')}</button></div>`;
      box().querySelectorAll('g[data-i]').forEach(g => { g.onclick = () => { if (done(p)) return; const i = +g.dataset.i; p.w2 = null; if (i === p.but || p.inter.includes(i)) { non(); return; } if (p.on.includes(i)) p.on = p.on.filter(x => x !== i); else if (p.on.length >= p.nt) { non(); W.pieges.render(p); box().querySelector('.cnt').textContent = tr('piMax', { n: p.nt }); return; } else p.on.push(i); clic(340 + p.on.length * 90); W.pieges.render(p); }; });
      $('#rs').onclick = () => { p.on = []; p.w2 = null; W.pieges.render(p); };
      $('#ok').onclick = () => { const c = chemin(p, p.on); if (!c) { K.solve(p); return; } p.w2 = lv() < 2 ? c : null; W.pieges.render(p); K.fail(lv() < 2 ? tr('piBad', { x: c[1].map(i => X(R(i).n)).join(' → ') }) : tr('piBad2')); };
    },
    hint(p) { const S = combi(p.n, p.nt).filter(c => !c.includes(p.but) && !c.some(i => p.inter.includes(i)) && !chemin(p, c)).sort((a, b) => b.filter(i => p.on.includes(i)).length - a.filter(i => p.on.includes(i)).length)[0] || p.sol, i = S.find(i => !p.on.includes(i)); return i == null ? '' : tr('piH', { x: X(p.def.rooms[p.nom[i]].n) }); }
  };

  // ---- Le jardin : rondes répétées, lampes de poche ----
  const DD = [[0, -1, 'fuU', '▲'], [0, 1, 'fuD', '▼'], [-1, 0, 'fuL', '◀'], [1, 0, 'fuR', '▶'], [0, 0, 'fuS', '⏸']];
  const garde = (g, t) => { const m = 2 * (g.c.length - 1), k = t % m, i = k < g.c.length ? k : m - k, av = k < g.c.length - 1 ? i + 1 : i - 1; return { i: g.c[i], d: [(g.c[av] % 100) - (g.c[i] % 100), Math.floor(g.c[av] / 100) - Math.floor(g.c[i] / 100)] }; };
  const lampe = (p, t) => { const L = new Set(); for (const g of p.gd) { const { i, d } = garde(g, t); L.add(i); let x = i % 100, y = Math.floor(i / 100); for (let k = 0; k < p.vue; k++) { x += d[0]; y += d[1]; if (x < 0 || y < 0 || x >= p.n || y >= p.n || p.mur.has(x + 100 * y)) break; L.add(x + 100 * y); } } return L; };
  const fPas = (p, s, d) => { const x = s.i % 100 + d[0], y = Math.floor(s.i / 100) + d[1], j = x + 100 * y; if (x < 0 || y < 0 || x >= p.n || y >= p.n || p.mur.has(j)) return null; const t = (s.t + 1) % p.per; if (p.LU[t].has(j)) return false; if (p.gd.some(g => garde(g, s.t).i === j && garde(g, t).i === s.i)) return false; return { i: j, t, c: s.c || j === p.cle }; };
  const fWay = (p, s) => large(s, a => DD.map((d, k) => [k, fPas(p, a, d)]).filter(m => m[1]), a => a.c && a.i === p.but, a => a.i + ':' + a.t + ':' + (a.c ? 1 : 0));
  W.furtif = {
    init(p) {
      const l = lv(), n = [6, 7, 8][l], ng = [2, 3, 4][l], need = [11, 15, 19][l];
      for (;;) {
        const mur = new Set(), C = range(n * n).map(i => i % n + 100 * Math.floor(i / n)), dep = 100 * (n - 1), but = n - 1; shuffle(C.filter(c => c !== dep && c !== but)).slice(0, Math.round(n * n * .2)).forEach(c => mur.add(c));
        const gd = []; for (let e = 0; e < 60 && gd.length < ng; e++) { const h = rand(2), len = [3, 4, 5][rand(3)], x = rand(n), y = rand(n), c = range(len).map(k => (h ? x + k : x) + 100 * (h ? y : y + k)); if (c.every(q => q % 100 < n && Math.floor(q / 100) < n && !mur.has(q) && q !== dep && q !== but) && !gd.some(g => g.c.some(q => c.includes(q)))) gd.push({ c: rand(2) ? c : c.reverse() }); } if (gd.length < ng) continue;
        const pgcd = (a, b) => b ? pgcd(b, a % b) : a, per = gd.reduce((a, g) => { const m = 2 * (g.c.length - 1); return a * m / pgcd(a, m); }, 1), q = { n, mur, gd, per, but, vue: 2 }; q.LU = range(per).map(t => lampe(q, t)); if (q.LU.some(L => L.has(dep) || L.has(but))) continue;
        const cle = shuffle(C.filter(c => !mur.has(c) && c !== dep && c !== but && q.LU.some(L => L.has(c)) && !q.LU.every(L => L.has(c)) && (c % 100) < n - 2))[0]; if (cle == null) continue; q.cle = cle; const w = fWay(q, { i: dep, t: 0, c: false }); if (!w || w.length < need || w.length > need + 14) continue; if (l && !w.includes(4)) continue;
        Object.assign(p, q, { dep, s: { i: dep, t: 0, c: false }, k: 0 }); return;
      }
    },
    va(p, k) {
      if (done(p) || p.lock) return; const s = fPas(p, p.s, DD[k]); if (s === null) { non(); return; }
      if (s === false) { K.beep(130, .3, 'sawtooth', .06); p.s = { i: p.dep, t: 0, c: false }; p.k = 0; W.furtif.render(p); K.fail(tr('fuSeen')); return; }
      const cle = s.c && !p.s.c; p.s = s; p.k++; K.beep(cle ? 1040 : 380, cle ? .2 : .05, 'triangle', .07); W.furtif.render(p); if (s.i === p.but) { if (s.c) { p.lock = 1; setTimeout(() => K.solve(p), 400); } else $('#fut').textContent = tr('fuKey'); }
    },
    render(p) {
      const n = p.n, L = p.LU[p.s.t], G = p.gd.map(g => garde(g, p.s.t)), a = p.s.i, l = lv();
      box().innerHTML = `<div class="fu-g" style="grid-template-columns:repeat(${n},1fr)">${range(n * n).map(q => { const i = q % n + 100 * Math.floor(q / n), g = G.find(g => g.i === i), v = Math.abs(i % 100 - a % 100) + Math.abs(Math.floor(i / 100) - Math.floor(a / 100)) === 1 && !p.mur.has(i); return `<span data-i="${i}" class="${p.mur.has(i) ? 'w' : L.has(i) ? 'l' : ''} ${v ? 't' : ''}">${i === a ? '👧' : g ? `🦹<small>${DD.find(d => d[0] === g.d[0] && d[1] === g.d[1])[3]}</small>` : p.mur.has(i) ? '🌲' : i === p.cle && !p.s.c ? '🗝️' : i === p.but ? '🏠' : ''}</span>`; }).join('')}</div>
        <p class="cnt" id="fut">${tr('fuT', { n: p.k + 1 })}${p.s.c ? ' · 🗝️' : ''}</p><div class="fu-b">${[2, 0, 4, 1, 3].map(k => `<button class="btn" data-k="${k}" aria-label="${tr(DD[k][2])}">${DD[k][3]}</button>`).join('')}<button class="btn" id="rs">↺</button></div>`;
      box().querySelectorAll('[data-k]').forEach(b => { b.onclick = () => W.furtif.va(p, +b.dataset.k); }); box().querySelectorAll('.t').forEach(e => { e.onclick = () => { const i = +e.dataset.i, dx = i % 100 - a % 100, dy = Math.floor(i / 100) - Math.floor(a / 100); W.furtif.va(p, DD.findIndex(d => d[0] === dx && d[1] === dy)); }; });
      $('#rs').onclick = () => { if (p.lock) return; p.s = { i: p.dep, t: 0, c: false }; p.k = 0; W.furtif.render(p); };
      if (!p.kb) { p.kb = e => { if (!box() || !box().querySelector('.fu-g') || done(p)) { removeEventListener('keydown', p.kb); p.kb = null; return; } const k = { ArrowUp: 0, ArrowDown: 1, ArrowLeft: 2, ArrowRight: 3, ' ': 4 }[e.key]; if (k != null && !(k === 4 && e.target.closest && e.target.closest('button'))) { e.preventDefault(); W.furtif.va(p, k); } }; addEventListener('keydown', p.kb); }
    },
    hint(p) { const w = fWay(p, p.s); return w && w.length ? tr('fuH', { x: tr(DD[w[0]][2]) }) : tr('fuH0'); }
  };
})();
