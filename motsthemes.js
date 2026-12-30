// Tìm chữ : thèmes supplémentaires. Une ligne « # » ouvre un thème : clé | emoji | nom fr | en | vi ;
// puis un mot par ligne : emoji | français | anglais | vietnamien (3 à 10 lettres de préférence).
(() => {
  'use strict';
  const TEXTE = `
#giap|🐀|Zodiaque vietnamien|Vietnamese zodiac|Mười hai con giáp
🐀|rat|rat|tuổi tý
🐃|buffle|buffalo|tuổi sửu
🐅|tigre|tiger|tuổi dần
🐈|chat|cat|tuổi mão
🐉|dragon|dragon|tuổi thìn
🐍|serpent|snake|tuổi rắn
🐎|cheval|horse|tuổi ngọ
🐐|chèvre|goat|tuổi mùi
🐒|singe|monkey|tuổi thân
🐓|coq|rooster|tuổi dậu
🐕|chien|dog|tuổi tuất
🐖|cochon|pig|tuổi hợi
#savane|🐆|Jungle et savane|Jungle and savanna|Rừng rậm
🐆|léopard|leopard|con báo
🦍|gorille|gorilla|khỉ đột
🐊|crocodile|crocodile|cá sấu
🦏|rhinocéros|rhino|tê giác
🦛|hippo|hippo|hà mã
🐍|serpent|snake|con rắn
🦧|orang-outan|orangutan|đười ươi
🐘|éléphant|elephant|voi rừng
🦜|perroquet|parrot|vẹt xanh
🌴|palmier|palm tree|cây cọ
🦎|lézard|lizard|thằn lằn
🐅|tigre|tiger|hổ vằn
🦌|antilope|antelope|linh dương
🍌|banane|banana|buồng chuối
🐗|sanglier|boar|lợn rừng
🌿|liane|vine|dây leo
#compagnie|🐕|Animaux de compagnie|Pets|Thú cưng
🐕|chien|puppy|chó con
🐈|chaton|kitten|mèo mun
🐹|hamster|hamster|chuột nhỏ
🐇|lapin|rabbit|thỏ trắng
🐟|poisson|goldfish|cá vàng
🐢|tortue|turtle|rùa cạn
🦜|perruche|parakeet|vẹt nhỏ
🦴|os|bone|khúc xương
🎾|balle|ball|quả bóng
🐾|patte|paw|dấu chân
🧶|pelote|yarn|cuộn len
🏠|niche|kennel|chuồng chó
🛁|bain|bath|tắm rửa
🥣|gamelle|bowl|bát cơm
🩺|vétérinaire|vet|thú y
❤️|câlin|cuddle|ôm ấp
#ferme|🚜|À la ferme|On the farm|Nông trại
🚜|tracteur|tractor|máy cày
🐄|vache|cow|bò cái
🐑|mouton|sheep|con cừu
🐐|chèvre|goat|con dê
🐖|cochon|pig|heo mập
🐔|poule|hen|gà mái
🐣|poussin|chick|gà con
🥚|œuf|egg|ổ trứng
🥛|lait|milk|sữa bò
🌾|blé|wheat|lúa mì
🐎|cheval|horse|ngựa ô
🦆|canard|duck|vịt bầu
👨‍🌾|fermier|farmer|nông dân
🌽|maïs|corn|ruộng ngô
🍎|verger|orchard|vườn táo
🐝|ruche|beehive|tổ ong
🦃|dindon|turkey|gà tây
#etang|🐸|Au bord de l’étang|By the pond|Ao hồ
🐸|grenouille|frog|ếch xanh
🦆|canard|duck|vịt trời
🐟|poisson|fish|cá chép
🦢|cygne|swan|thiên nga
🐢|tortue|turtle|con rùa
🐌|escargot|snail|ốc bươu
🎣|pêche|fishing|câu cá
🌾|roseau|reed|cỏ lau
🛶|barque|canoe|thuyền nan
🦟|moustique|mosquito|con muỗi
💧|goutte|droplet|giọt nước
🌧️|averse|shower|mưa rào
🐍|couleuvre|water snake|rắn nước
🦎|triton|newt|kỳ nhông
🌉|pont|bridge|cây cầu
🦫|castor|beaver|hải ly
#fleurs|🌷|Fleurs et plantes|Flowers and plants|Hoa lá
🌹|rose|rose|hoa hồng
🌻|tournesol|sunflower|hướng dương
🌷|tulipe|tulip|tu líp
🌸|cerisier|sakura|anh đào
🌺|hibiscus|hibiscus|dâm bụt
🌼|marguerite|daisy|hoa cúc
🌵|cactus|cactus|xương rồng
🌱|pousse|sprout|mầm non
🍀|trèfle|clover|cỏ bốn lá
🌳|arbre|tree|cây đa
🌴|palmier|palm tree|cây dừa
🍁|érable|maple|lá phong
🍄|champignon|mushroom|cây nấm
💐|bouquet|bouquet|bó hoa
🎍|bambou|bamboo|cây trúc
🐝|abeille|bee|ong mật
🪴|plante|houseplant|chậu cây
#printemps|🌱|Printemps|Spring|Mùa xuân
🌱|graine|seedling|hạt giống
🌸|fleur|blossom|nở hoa
🐣|poussin|chick|gà con
🦋|papillon|butterfly|bươm bướm
🌧️|averse|shower|mưa phùn
🌈|arc-en-ciel|rainbow|cầu vồng
🐝|abeille|bee|con ong
🐦|oiseau|bird|chim én
🌷|tulipe|tulip|vườn hoa
🧺|panier|picnic|dã ngoại
🐇|lapin|bunny|thỏ non
☂️|parapluie|umbrella|cái ô
🌳|arbre|tree|cây xanh
🐞|coccinelle|ladybug|bọ rùa
🚲|vélo|bicycle|đạp xe
🍓|fraise|strawberry|dâu tây
#ete|🏖️|Été à la plage|Summer beach|Mùa hè bãi biển
🏖️|plage|beach|bãi biển
☀️|soleil|sunshine|nắng vàng
🌊|vague|wave|sóng biển
🕶️|lunettes|sunglasses|kính râm
🩱|maillot|swimsuit|đồ bơi
🏄|surf|surfing|lướt sóng
🍦|glace|ice cream|kem lạnh
🐚|coquillage|seashell|vỏ sò
🏰|château|sandcastle|lâu đài cát
⛱️|parasol|parasol|dù che
🦀|crabe|crab|cua biển
🥥|coco|coconut|nước dừa
⛵|voilier|sailboat|thuyền buồm
🤿|plongée|diving|lặn biển
🍉|pastèque|watermelon|dưa hấu
👡|sandale|sandal|dép lê
🌴|palmier|palm tree|hàng dừa
#automne|🍂|Automne|Autumn|Mùa thu
🍂|feuille|leaf|lá vàng
🍁|érable|maple|lá đỏ
🎃|citrouille|pumpkin|bí ngô
🍄|champignon|mushroom|nấm rừng
🌰|châtaigne|chestnut|hạt dẻ
🍎|pomme|apple|táo chín
🍇|raisin|grapes|chùm nho
💨|vent|wind|gió heo may
🌧️|pluie|rain|mưa thu
🧣|écharpe|scarf|khăn quàng
🐿️|écureuil|squirrel|con sóc
🦔|hérisson|hedgehog|con nhím
☕|chocolat|hot drink|đồ nóng
🎒|école|school|tựu trường
🌕|lune|full moon|trăng tròn
🧥|manteau|coat|áo khoác
#hiver|⛄|Hiver|Winter|Mùa đông
⛄|bonhomme|snowman|người tuyết
❄️|flocon|snowflake|hoa tuyết
🧊|glace|ice|băng đá
🧤|gants|gloves|găng tay
🧣|écharpe|scarf|khăn len
🎿|ski|skiing|trượt tuyết
⛸️|patins|skates|giày trượt
🛷|traîneau|sled|xe trượt
🔥|cheminée|fireplace|lò sưởi
☕|chocolat|cocoa|ca cao nóng
🧥|manteau|coat|áo ấm
🥶|froid|cold|giá rét
🌨️|tempête|blizzard|bão tuyết
🧦|chaussette|socks|tất len
🐧|manchot|penguin|cánh cụt
🏔️|montagne|mountain|núi tuyết
#banquise|🐧|Pôles et banquise|Polar regions|Bắc Cực
🐧|manchot|penguin|cánh cụt
🐻‍❄️|ours|polar bear|gấu trắng
🐋|baleine|whale|cá voi
🧊|iceberg|iceberg|băng trôi
🦭|phoque|seal|hải cẩu
🦌|caribou|caribou|tuần lộc
🐺|loup|wolf|sói tuyết
🛷|traîneau|sleigh|xe kéo
🌌|aurore|aurora|cực quang
❄️|neige|snow|bông tuyết
🧭|boussole|compass|la bàn
🐟|poisson|fish|cá tuyết
🥶|froid|cold|lạnh cóng
🚢|navire|icebreaker|tàu thủy
🦊|renard|fox|cáo tuyết
🧥|parka|parka|áo lông
#desert|🐫|Désert|Desert|Sa mạc
🐫|chameau|camel|lạc đà
🌵|cactus|cactus|xương rồng
🦂|scorpion|scorpion|bọ cạp
☀️|soleil|sun|nắng gắt
🏜️|dune|dune|đồi cát
🌴|oasis|oasis|ốc đảo
🐍|serpent|snake|rắn độc
🦎|lézard|lizard|thằn lằn
💧|eau|water|nước mát
🌪️|tempête|sandstorm|bão cát
🦅|vautour|vulture|kền kền
⛺|tente|tent|lều vải
🌙|nuit|night|đêm lạnh
🧕|foulard|headscarf|khăn che
🧭|boussole|compass|la bàn
🦊|fennec|fennec|cáo tai to
#nuit|🌙|La nuit|At night|Ban đêm
🌙|lune|moon|mặt trăng
⭐|étoile|star|ngôi sao
🦉|hibou|owl|cú mèo
🦇|chauve-souris|bat|con dơi
😴|sommeil|sleep|ngủ ngon
🛏️|lit|bed|cái giường
💭|rêve|dream|giấc mơ
🕯️|bougie|candle|cây nến
🔦|lampe|flashlight|đèn pin
📖|histoire|story|kể chuyện
🥱|bâillement|yawn|ngáp dài
👻|fantôme|ghost|bóng ma
🌃|ville|city|thành phố
🥛|lait|milk|ly sữa
🌠|comète|comet|sao băng
⏰|réveil|alarm|báo thức
🐺|loup|wolf|sói hú
#cuisine|🍳|Dans la cuisine|In the kitchen|Nhà bếp
🍳|poêle|pan|chảo rán
🔪|couteau|knife|con dao
🥄|cuillère|spoon|cái muỗng
🍴|fourchette|fork|cái nĩa
🍽️|assiette|plate|cái đĩa
🥢|baguettes|chopsticks|đôi đũa
🍲|marmite|pot|nồi canh
🫖|théière|teapot|ấm trà
☕|tasse|mug|tách trà
🥣|bol|bowl|cái tô
🔥|feu|flame|bếp lửa
🧂|sel|salt|muối ăn
🧈|beurre|butter|bơ lạt
👨‍🍳|cuisinier|chef|đầu bếp
🧊|glaçon|freezer|tủ lạnh
🥚|œuf|egg|trứng gà
🍶|sauce|soy sauce|nước tương
#dejeuner|🥐|Petit déjeuner|Breakfast|Bữa sáng
🥐|croissant|croissant|sừng bò
🥖|baguette|baguette|bánh mì
🥞|crêpe|pancake|bánh kếp
🧇|gaufre|waffle|bánh tổ ong
🍳|omelette|fried egg|trứng ốp
🥓|bacon|bacon|thịt nguội
🍯|miel|honey|mật ong
🧈|beurre|butter|bơ lạt
☕|café|coffee|cà phê
🍵|thé|tea|trà nóng
🥛|lait|milk|sữa tươi
🍊|orange|orange|nước cam
🥣|céréales|cereal|ngũ cốc
🍌|banane|banana|chuối chín
🧀|fromage|cheese|phô mai
🍜|soupe|noodles|phở sáng
🍓|confiture|jam|mứt dâu
#asie|🍱|Saveurs d’Asie|Asian food|Món Á
🍣|sushi|sushi|sushi
🍜|ramen|ramen|mì ramen
🍚|riz|rice|cơm nóng
🍱|bento|bento|cơm hộp
🥟|ravioli|dumpling|sủi cảo
🍛|curry|curry|cà ri
🍙|onigiri|onigiri|cơm nắm
🍡|dango|dango|bánh trôi
🍢|brochette|skewer|thịt xiên
🍤|tempura|tempura|tôm chiên
🥡|nouilles|takeout|mì xào
🍲|fondue|hot pot|lẩu thái
🌶️|kimchi|kimchi|kim chi
🥢|baguettes|chopsticks|đôi đũa
🍵|matcha|matcha|trà xanh
🥮|gâteau|mooncake|bánh nướng
🍶|saké|sake|rượu gạo
#corps|👂|Le corps|The body|Cơ thể
👁️|œil|eye|con mắt
👂|oreille|ear|lỗ tai
👃|nez|nose|cái mũi
👄|bouche|mouth|cái miệng
👅|langue|tongue|cái lưỡi
🦷|dent|tooth|hàm răng
✋|main|hand|bàn tay
🦶|pied|foot|bàn chân
💪|bras|arm|cánh tay
🦵|jambe|leg|cẳng chân
🧠|cerveau|brain|bộ não
❤️|cœur|heart|trái tim
🦴|squelette|bone|bộ xương
💇|cheveux|hair|mái tóc
👆|doigt|finger|ngón tay
🧔|barbe|beard|bộ râu
💅|ongle|nail|móng tay
#emotions|😀|Émotions|Feelings|Cảm xúc
😀|joie|happy|vui vẻ
😢|triste|sad|buồn bã
😡|colère|angry|tức giận
😱|peur|scared|sợ hãi
😲|surprise|surprised|bất ngờ
😍|amour|love|yêu thích
😴|fatigue|sleepy|buồn ngủ
😳|timide|shy|xấu hổ
😎|fier|cool|tự tin
🤔|doute|doubt|nghi ngờ
😂|rire|laugh|cười to
🥺|supplier|please|năn nỉ
😌|calme|calm|bình yên
😰|stress|worried|lo lắng
🤒|malade|sick|bị ốm
🥳|fête|party|ăn mừng
🤗|câlin|hug|ôm nhau
#metiers|👩‍🚒|Métiers|Jobs|Nghề nghiệp
👩‍🚒|pompier|fireman|cứu hỏa
👮|policier|police|cảnh sát
👩‍⚕️|médecin|doctor|bác sĩ
👩‍🏫|professeur|teacher|giáo viên
👨‍🍳|cuisinier|chef|đầu bếp
👨‍🌾|fermier|farmer|nông dân
👩‍🚀|astronaute|astronaut|phi hành gia
👩‍✈️|pilote|pilot|phi công
👩‍🎨|peintre|painter|họa sĩ
👩‍🎤|chanteuse|singer|ca sĩ
👨‍🔧|mécanicien|mechanic|thợ máy
👷|maçon|builder|thợ xây
👩‍🔬|chimiste|scientist|nhà hóa học
👩‍⚖️|juge|judge|thẩm phán
💂|garde|guard|lính gác
🕵️|détective|detective|thám tử
💃|danseuse|dancer|vũ công
👨‍💻|codeur|coder|lập trình
#hopital|🏥|À l’hôpital|Hospital|Bệnh viện
🏥|hôpital|hospital|bệnh viện
👨‍⚕️|docteur|doctor|bác sĩ
🚑|ambulance|ambulance|cứu thương
💉|vaccin|vaccine|mũi tiêm
💊|pilule|pill|viên thuốc
🌡️|fièvre|fever|nhiệt kế
🩹|pansement|bandage|băng gạc
😷|masque|mask|khẩu trang
🦷|dentiste|dentist|nha sĩ
🩺|stéthoscope|checkup|ống nghe
🩸|sang|blood|giọt máu
🦠|virus|virus|vi rút
🤧|rhume|cold|cảm cúm
🤕|blessé|injury|bị thương
🛏️|repos|rest|nghỉ ngơi
👶|naissance|newborn|em bé
🧼|savon|soap|rửa tay
#bebe|👶|Bébé|Baby|Em bé
👶|bébé|baby|em bé
🍼|biberon|bottle|bình sữa
🧸|doudou|teddy|gấu bông
🛏️|berceau|cradle|cái nôi
😭|pleurs|crying|khóc nhè
😴|sieste|nap|ngủ trưa
🛁|bain|bath|tắm bé
🎵|berceuse|lullaby|hát ru
👣|petits pas|steps|tập đi
🦷|dent|tooth|mọc răng
🥣|purée|porridge|cháo loãng
👕|pyjama|pajamas|bộ đồ ngủ
🧷|épingle|pin|cái tã
👵|mamie|grandma|bà ngoại
🤱|maman|mother|mẹ hiền
🎈|ballon|balloon|bóng bay
😄|sourire|smile|nụ cười
#famille|👪|Famille et maison|Family|Gia đình
👩|maman|mother|người mẹ
👨|papa|father|người cha
👵|mamie|grandma|bà nội
👴|papi|grandpa|ông ngoại
👦|frère|brother|anh trai
👧|sœur|sister|em gái
👶|bébé|baby|em út
💒|mariage|wedding|đám cưới
🍚|repas|dinner|bữa cơm
🏡|maison|house|ngôi nhà
🐕|chien|dog|chó nhà
📷|photo|photo|bức ảnh
🎂|gâteau|birthday|sinh nhật
❤️|amour|love|yêu thương
🤝|entraide|help|giúp đỡ
🤗|câlin|hug|vòng tay
👭|cousine|cousins|chị họ
#anniversaire|🎂|Anniversaire|Birthday|Sinh nhật
🎂|gâteau|cake|bánh kem
🎁|cadeau|present|hộp quà
🎈|ballon|balloon|bóng bay
🕯️|bougie|candle|ngọn nến
🎉|confetti|confetti|pháo giấy
🎵|chanson|song|bài hát
👫|amis|friends|bạn bè
💌|invitation|card|tấm thiệp
📷|photo|photo|chụp hình
🍬|bonbon|candy|kẹo ngọt
🧃|jus|juice|nước ép
🍕|pizza|pizza|pizza
👑|couronne|crown|vương miện
💃|danse|dance|nhảy múa
🎩|magie|magic|ảo thuật
🎮|jeux|games|trò chơi
🌟|vœu|wish|điều ước
#amour|❤️|Amour et mariage|Love and wedding|Tình yêu
❤️|cœur|heart|trái tim
💍|bague|ring|nhẫn cưới
👰|mariée|bride|cô dâu
🤵|marié|groom|chú rể
💐|bouquet|bouquet|bó hoa
💋|baiser|kiss|nụ hôn
💌|lettre|letter|thư tình
🌹|rose|rose|hoa hồng
🍫|chocolat|chocolate|sô cô la
🥂|champagne|toast|nâng ly
💃|valse|dance|điệu nhảy
🏹|cupidon|cupid|mũi tên
💒|chapelle|chapel|nhà thờ
🎂|gâteau|cake|bánh cưới
🕊️|colombe|dove|bồ câu
🌙|romance|honeymoon|trăng mật
👫|couple|couple|cặp đôi
#trungthu|🥮|Fête de la mi-automne|Mid-Autumn|Trung thu
🥮|gâteau|mooncake|bánh dẻo
🏮|lanterne|lantern|lồng đèn
🌕|pleine lune|full moon|trăng rằm
🐇|lapin|jade rabbit|thỏ ngọc
👸|déesse|goddess|chị hằng
🌳|banian|banyan|cây đa
🥁|tambour|drum|trống ếch
🦁|lion|lion dance|múa lân
⭐|étoile|star|đèn ông sao
🍵|thé|tea|trà sen
🎭|masque|mask|mặt nạ
🕯️|bougie|candle|cây nến
👧|enfant|children|thiếu nhi
🎶|chanson|song|rước đèn
🍊|pomelo|pomelo|quả bưởi
🐟|carpe|carp|cá chép
🍬|bonbon|candy|phá cỗ
#halloween|🎃|Halloween|Halloween|Halloween
🎃|citrouille|pumpkin|bí ngô
👻|fantôme|ghost|con ma
🧙|sorcière|witch|phù thủy
🧛|vampire|vampire|ma cà rồng
🧟|zombie|zombie|xác sống
🦇|chauve-souris|bat|con dơi
🕷️|araignée|spider|con nhện
🕸️|toile|cobweb|mạng nhện
🐈‍⬛|chat noir|black cat|mèo đen
💀|squelette|skull|đầu lâu
🍬|bonbon|candy|kẹo ngọt
⚰️|cercueil|coffin|quan tài
🌕|lune|moon|trăng tròn
🎭|masque|mask|mặt nạ
🧹|balai|broomstick|chổi bay
🧪|potion|potion|thuốc độc
🏚️|manoir|mansion|nhà hoang
🐺|loup-garou|werewolf|ma sói
#cirque|🎪|Cirque et fête foraine|Circus and funfair|Rạp xiếc
🎪|chapiteau|big top|rạp xiếc
🤡|clown|clown|chú hề
🤹|jongleur|juggler|tung hứng
🎩|magicien|magician|ảo thuật
🦁|lion|lion|sư tử
🐘|éléphant|elephant|chú voi
🎡|grande roue|ferris|đu quay
🎢|manège|coaster|tàu lượn
🎠|carrousel|carousel|ngựa gỗ
🍿|popcorn|popcorn|bắp rang
🍭|sucette|lollipop|kẹo mút
🎟️|billet|ticket|tấm vé
🎈|ballon|balloon|bóng bay
🥁|tambour|drum|cái trống
🎯|fléchette|darts|phi tiêu
🐎|cheval|horse|xiếc ngựa
🔫|pistolet|water gun|súng nước
#musique|🎸|Musique|Music|Âm nhạc
🎸|guitare|guitar|đàn guitar
🎹|piano|piano|dương cầm
🎻|violon|violin|vĩ cầm
🥁|tambour|drums|cái trống
🎺|trompette|trumpet|kèn đồng
🎷|saxophone|saxophone|kèn saxo
🎤|micro|microphone|cái micro
🎵|note|note|nốt nhạc
🎧|casque|headphones|tai nghe
📻|radio|radio|đài radio
💿|disque|disc|đĩa nhạc
💃|danse|dance|nhảy múa
👩‍🎤|chanteuse|singer|ca sĩ
🪕|banjo|banjo|đàn banjo
🔔|cloche|bell|cái chuông
🪗|accordéon|accordion|phong cầm
🎼|partition|score|bản nhạc
#cinema|🎬|Cinéma et théâtre|Movies and theater|Phim ảnh
🎬|film|movie|bộ phim
🍿|popcorn|popcorn|bỏng ngô
🎟️|billet|ticket|vé xem phim
🎥|caméra|camera|máy quay
🎭|théâtre|theater|sân khấu
👩‍🎤|vedette|superstar|ngôi sao
🦸|héros|hero|siêu nhân
👽|martien|alien|người lạ
🧟|zombie|zombie|xác sống
🤠|cowboy|cowboy|cao bồi
📺|écran|screen|màn hình
💺|fauteuil|seat|ghế ngồi
🏆|oscar|award|giải thưởng
😂|comédie|comedy|phim hài
😱|horreur|horror|kinh dị
🎨|dessin|cartoon|hoạt hình
🥤|soda|soda|nước ngọt
#jeux|🎲|Jeux et jouets|Toys and games|Đồ chơi
🧸|peluche|teddy|gấu bông
🎲|dés|dice|xúc xắc
🧩|puzzle|puzzle|xếp hình
🪁|cerf-volant|kite|con diều
🪀|yoyo|yoyo|yo yo
🎮|manette|gamepad|tay cầm
♟️|échecs|chess|cờ vua
🃏|cartes|cards|bộ bài
⚽|ballon|football|trái banh
🚂|train|train|tàu hỏa
🤖|robot|robot|người máy
🎯|cible|darts|phi tiêu
🎳|bowling|bowling|bô linh
🎱|billard|billiards|bi da
🛝|toboggan|slide|cầu trượt
🔵|bille|marble|viên bi
👧|poupée|doll|búp bê
🎈|baudruche|balloon|bóng bay
#art|🎨|Art et bricolage|Arts and crafts|Mỹ thuật
🎨|palette|palette|bảng màu
🖌️|pinceau|paintbrush|cây cọ
🖍️|crayon|crayon|sáp màu
✂️|ciseaux|scissors|cái kéo
📏|règle|ruler|thước kẻ
🖼️|tableau|painting|bức tranh
🧶|laine|yarn|cuộn len
🧵|fil|thread|sợi chỉ
🪡|aiguille|needle|cây kim
📷|photo|photo|máy ảnh
🗿|statue|statue|bức tượng
📄|papier|paper|tờ giấy
🌈|couleur|color|sắc màu
🏺|poterie|pottery|đồ gốm
🎭|masque|mask|mặt nạ
👩‍🎨|artiste|artist|họa sĩ
📐|équerre|triangle|ê ke
#couleurs|🌈|Couleurs et formes|Colors and shapes|Màu và hình
🔴|rouge|red|màu đỏ
🟠|orange|orange|màu cam
🟡|jaune|yellow|màu vàng
🟢|vert|green|màu xanh
🔵|bleu|blue|xanh dương
🟣|violet|purple|màu tím
🟤|brun|brown|màu nâu
⚫|noir|black|màu đen
⚪|blanc|white|màu trắng
🌸|rose|pink|màu hồng
🥇|doré|gold|vàng kim
🥈|argent|silver|màu bạc
🔺|triangle|triangle|tam giác
🟥|carré|square|hình vuông
⭐|étoile|star|hình sao
❤️|cœur|heart|hình tim
🔷|losange|diamond|hình thoi
#camping|🏕️|Camping et aventure|Camping|Cắm trại
⛺|tente|tent|cái lều
🔥|feu|campfire|lửa trại
🎒|sac|backpack|ba lô
🧭|boussole|compass|la bàn
🗺️|carte|map|bản đồ
🔦|lampe|flashlight|đèn pin
🥾|bottes|boots|giày leo
🌲|forêt|forest|khu rừng
⛰️|montagne|mountain|leo núi
🎣|pêche|fishing|câu cá
🛶|canot|canoe|chèo thuyền
🌟|étoile|stars|ngắm sao
🦟|moustique|mosquito|con muỗi
🐻|ours|bear|con gấu
🍢|brochette|barbecue|đồ nướng
🪓|hache|axe|cái rìu
🎸|guitare|guitar|đàn hát
🚐|caravane|camper|xe lưu động
#voyage|🧳|Voyage|Travel|Du lịch
🧳|valise|suitcase|va li
✈️|avion|airplane|máy bay
🛂|passeport|passport|hộ chiếu
🗺️|carte|map|bản đồ
📷|photo|camera|chụp ảnh
🏨|hôtel|hotel|khách sạn
🏖️|plage|beach|bãi biển
🎫|billet|ticket|tấm vé
🚂|train|train|tàu hỏa
🚢|croisière|cruise|du thuyền
🗼|tour|tower|ngọn tháp
🏯|château|castle|lâu đài
💵|monnaie|money|tiền mặt
🧭|boussole|compass|la bàn
🌋|volcan|volcano|núi lửa
🛎️|réception|reception|lễ tân
🎁|souvenir|souvenir|quà tặng
🏛️|musée|museum|bảo tàng
#ville|🏙️|En ville|In the city|Thành phố
🏫|école|school|trường học
🏥|hôpital|hospital|bệnh viện
🏦|banque|bank|ngân hàng
🏨|hôtel|hotel|khách sạn
🏪|magasin|shop|cửa hàng
⛪|église|church|nhà thờ
🌳|parc|park|công viên
🚦|feu rouge|traffic|đèn đỏ
🌉|pont|bridge|cây cầu
🚌|autobus|bus|xe buýt
🏟️|stade|stadium|sân vận động
⛲|fontaine|fountain|vòi phun
🏢|bureau|office|tòa nhà
🏭|usine|factory|nhà máy
📮|poste|mailbox|bưu điện
🍽️|restaurant|restaurant|nhà hàng
🎡|manège|funfair|đu quay
🏛️|musée|museum|bảo tàng
#courses|🛒|Au marché|Shopping|Đi chợ
🛒|chariot|cart|xe đẩy
🧺|panier|basket|cái giỏ
💵|argent|cash|tiền mặt
💳|carte|card|thẻ tín dụng
🧾|facture|receipt|hóa đơn
🥩|viande|meat|thịt bò
🐟|poisson|fish|cá tươi
🥬|légumes|cabbage|rau xanh
🍞|pain|bread|bánh mì
🥚|œufs|eggs|quả trứng
🍚|riz|rice|bao gạo
🍎|pomme|apple|trái cây
💐|fleurs|flowers|bó hoa
⚖️|balance|scale|cái cân
🛍️|sac|bag|túi đồ
👛|monnaie|wallet|cái ví
🧅|oignon|onion|hành tây
🏷️|étiquette|price tag|giá bán
#techno|💻|Technologie|Technology|Công nghệ
💻|ordinateur|laptop|máy tính
📱|téléphone|smartphone|điện thoại
⌨️|clavier|keyboard|bàn phím
🖱️|souris|mouse|con chuột
🖨️|imprimante|printer|máy in
🎧|casque|headset|tai nghe
📷|caméra|camera|máy ảnh
🤖|robot|robot|người máy
🔋|batterie|battery|cục pin
🔌|prise|plug|ổ cắm
📡|antenne|antenna|ăng ten
🛰️|satellite|satellite|vệ tinh
💾|disquette|floppy|đĩa mềm
📧|courriel|email|thư điện tử
🎮|manette|gamepad|tay cầm
🔒|sécurité|password|mật khẩu
⌚|montre|smartwatch|đồng hồ
📺|écran|screen|màn hình
#science|🔬|Sciences|Science|Khoa học
🔬|microscope|microscope|kính hiển vi
🔭|télescope|telescope|ống nhòm
🧪|éprouvette|test tube|ống nghiệm
🧲|aimant|magnet|nam châm
🧬|gène|gene|bộ gen
⚛️|atome|atom|nguyên tử
🦠|microbe|bacteria|vi khuẩn
🌡️|chaleur|thermometer|nhiệt độ
💡|idée|idea|ý tưởng
🌍|planète|planet|hành tinh
⚡|électrique|electric|dòng điện
🧮|calcul|math|phép tính
🦕|dinosaure|dinosaur|khủng long
🌋|volcan|volcano|núi lửa
🚀|fusée|rocket|tên lửa
🔥|flamme|flame|ngọn lửa
💧|eau|water|giọt nước
🧠|cerveau|brain|trí não
#outils|🔧|Outils et chantier|Tools|Dụng cụ
🔨|marteau|hammer|cây búa
🔧|clé|wrench|cờ lê
🪛|tournevis|screwdriver|tua vít
🪚|scie|saw|cái cưa
🪓|hache|axe|cái rìu
🪜|échelle|ladder|cái thang
🧱|brique|brick|viên gạch
👷|ouvrier|worker|công nhân
🏗️|grue|crane|cần cẩu
🔩|boulon|bolt|bu lông
📏|mètre|ruler|thước dây
🧰|coffre|toolbox|hộp đồ nghề
🚧|barrière|barrier|rào chắn
🚜|tracteur|bulldozer|xe ủi
🧤|gants|gloves|bao tay
🔦|torche|flashlight|đèn pin
⛏️|pioche|pickaxe|cái cuốc
🪣|seau|bucket|cái xô
#menage|🧽|Ménage|Housework|Việc nhà
🧹|balai|broom|cây chổi
🧽|éponge|sponge|miếng rửa
🧼|savon|soap|xà phòng
🪣|seau|bucket|cái xô
🧺|linge|laundry|giặt đồ
🗑️|poubelle|trash|thùng rác
🍽️|vaisselle|dishes|rửa chén
🛏️|draps|sheets|trải giường
🧻|papier|paper|cuộn giấy
🪟|fenêtre|window|lau kính
🧴|flacon|bottle|chai xịt
👕|repassage|ironing|ủi áo
🪴|arroser|watering|tưới cây
🧤|gants|gloves|găng tay
🫧|bulles|bubbles|bong bóng
💨|poussière|dust|hút bụi
🚿|douche|shower|vòi nước
#bain|🛁|Beauté et salle de bain|Beauty and bathroom|Làm đẹp
🛁|baignoire|bathtub|bồn tắm
🧼|savon|soap|xà bông
🪥|brosse|toothbrush|bàn chải
🧴|crème|lotion|kem dưỡng
🚿|douche|shower|vòi sen
💄|rouge|lipstick|cây son
💅|vernis|nail polish|sơn móng
🪞|miroir|mirror|tấm gương
💇|coiffure|haircut|cắt tóc
🌸|parfum|perfume|nước hoa
🧻|papier|tissue|giấy mềm
🪒|rasoir|razor|dao cạo
🧖|sauna|sauna|xông hơi
💆|massage|massage|mát xa
👁️|mascara|mascara|kẻ mắt
💎|bijou|jewel|trang sức
🎀|ruban|ribbon|cái nơ
👗|robe|dress|váy đẹp
#pirates|🏴‍☠️|Pirates et trésors|Pirates|Cướp biển
🏴‍☠️|pirate|pirate|cướp biển
🗺️|carte|map|bản đồ
💰|trésor|treasure|kho báu
⚓|ancre|anchor|mỏ neo
⛵|navire|ship|cánh buồm
🦜|perroquet|parrot|con vẹt
🏝️|île|island|đảo hoang
⚔️|sabre|sword|thanh gươm
💎|diamant|diamond|kim cương
🗝️|clé|key|chìa khóa
💣|bombe|bomb|quả bom
🧭|boussole|compass|la bàn
🦈|requin|shark|cá mập
🌊|tempête|storm|sóng dữ
💀|crâne|skull|đầu lâu
🪙|pièce|coin|đồng vàng
🐙|pieuvre|kraken|bạch tuộc
🛢️|tonneau|barrel|thùng rượu
#histoire|🏯|Merveilles du monde|World landmarks|Kỳ quan
🗼|tour eiffel|eiffel|tháp eiffel
🗽|liberté|liberty|tự do
🏯|himeji|himeji|lâu đài nhật
🗿|pâques|moai|tượng đá
🕌|mosquée|mosque|thánh đường
🛕|temple|temple|đền thờ
⛩️|torii|torii|cổng trời
🏛️|parthénon|parthenon|đền cổ
🗻|fuji|fuji|phú sĩ
🌉|pont|bridge|cầu vàng
⛪|cathédrale|cathedral|nhà thờ
🐫|pyramide|pyramid|kim tự tháp
🎡|londres|london|luân đôn
🛶|venise|venice|kênh đào
🐼|chine|china|trường thành
🦘|sydney|sydney|nước úc
🏮|hoi an|hoi an|phố cổ
#police|🚨|Enquête et secours|Police and rescue|Phá án
🕵️|détective|detective|thám tử
🔍|loupe|magnifier|kính lúp
👣|empreinte|footprint|dấu chân
🚓|patrouille|police car|xe tuần tra
👮|policier|officer|cảnh sát
🚨|sirène|siren|còi hụ
🔒|cadenas|lock|ổ khóa
🔑|clé|key|chìa khóa
📷|caméra|camera|máy quay
📝|indice|clue|manh mối
💼|dossier|briefcase|hồ sơ
⚖️|justice|justice|công lý
🚒|pompier|fire truck|xe cứu hỏa
🔥|incendie|fire|đám cháy
🚑|ambulance|ambulance|cứu thương
🦝|voleur|thief|tên trộm
💎|bijou|jewel|viên ngọc
📞|appel|call|gọi điện
#temps|⏰|Temps et calendrier|Time and calendar|Thời gian
⏰|réveil|alarm|báo thức
⌚|montre|watch|đồng hồ
📅|calendrier|calendar|tờ lịch
⏳|sablier|hourglass|đồng hồ cát
🌅|matin|sunrise|buổi sáng
🌇|soir|sunset|hoàng hôn
🌃|nuit|night|ban đêm
☀️|midi|noon|buổi trưa
🌸|printemps|spring|mùa xuân
🏖️|été|summer|mùa hè
🍂|automne|autumn|mùa thu
⛄|hiver|winter|mùa đông
🎆|nouvel an|new year|giao thừa
🎂|âge|birthday|sinh nhật
⏱️|minute|minute|bấm giờ
🌕|mois|month|ngày rằm
🎄|décembre|december|giáng sinh
`;
  // Familles du menu : clé des thèmes (ceux de motsmeles.js compris)
  const FAMILLES = [
    ['🐾', 'Animaux', 'Animals', 'Động vật', 'animaux compagnie ferme savane oiseaux mer etang giap'],
    ['🍜', 'À table', 'Food', 'Ăn uống', 'repas asie dejeuner sucre fruits legumes cuisine courses'],
    ['🌿', 'Nature et saisons', 'Nature and seasons', 'Thiên nhiên', 'nature fleurs printemps ete automne hiver desert banquise nuit espace'],
    ['🎉', 'Fêtes', 'Celebrations', 'Lễ hội', 'tet trungthu noel halloween anniversaire amour cirque'],
    ['🏠', 'Vie quotidienne', 'Daily life', 'Đời sống', 'maison famille bebe habits bain menage corps emotions temps ecole hopital metiers'],
    ['🎨', 'Loisirs', 'Fun and hobbies', 'Giải trí', 'jeux musique cinema art couleurs sport'],
    ['🧭', 'Monde et aventure', 'World and adventure', 'Khám phá', 'vietnam histoire ville voyage transport camping pirates contes police outils techno science']
  ];
  const lire = () => { const out = []; for (const l of TEXTE.trim().split('\n')) { if (l[0] === '#') { const [id, e, fr, en, vi] = l.slice(1).split('|'); out.push([id, e, fr, en, vi, []]); } else out[out.length - 1][5].push(l); }
    return out.map(t => [...t.slice(0, 5), t[5].join('\n')]); };
  const M = { themes: lire(), familles: FAMILLES.map(([e, fr, en, vi, ids]) => ({ e, fr, en, vi, ids: ids.split(' ') })) };
  if (typeof window !== 'undefined') window.MotsThemes = M; else module.exports = M;
})();
