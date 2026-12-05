// Cadeaux des jours de jeu : chaque jour où l'on revient compte. Les jours 1, 3, 5 et 7 de chaque semaine,
// on reçoit des éclats de verre (2 + 2 + 2 + 3 = 9 par semaine) qui recomposent une image tirée d'une histoire du jeu.
// Un cadeau oublié reste à ouvrir : on reçoit tout ce qui est dû. État : localStorage « mt-gift » (suit le compte joueur).
(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const lang = () => (window.GameKit ? window.GameKit.lang : 'fr');
  const T = (fr, en, vi) => ({ fr, en, vi });
  const X = v => v == null ? '' : typeof v === 'object' ? (v[lang()] ?? v.fr) : String(v);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const store = {
    get(k, d) { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* indisponible */ } }
  };
  const click = () => { try { window.GameKit.sfx.click(); } catch { /* sans son */ } };
  const beep = (...a) => { try { window.GameKit.beep(...a); } catch { /* sans son */ } };

  const S = {
    fr: { btn: 'Cadeaux', title: 'Cadeaux des jours de jeu', day: 'Jour {n}', played: 'Tu as joué {n} jour(s). Reviens les jours 1, 3, 5 et 7 de chaque semaine : chaque cadeau contient des éclats de verre à replacer.',
      open: 'Ouvrir mon cadeau (+{n} éclats)', got: 'Tu as reçu {n} éclat(s) de « {p} » !', next: 'Prochain cadeau : jour {n} (dans {k} jour(s) de jeu).', nextTomorrow: 'Prochain cadeau : demain, au jour {n}.',
      album: 'Album des vitraux', how: 'Touche un éclat, puis l’endroit où il va dans le cadre.', wrong: 'Ce n’est pas sa place.', done: 'Image recomposée !', locked: 'À découvrir', tray: 'Tes éclats', none: 'Aucun éclat en attente pour cette image.',
      left: '{n} éclat(s) encore à gagner', full: 'Album complet ! Merci d’être revenu(e) si souvent. Chaque cadeau te donne maintenant une étoile.', stars: '⭐ Étoiles : {n}', star: 'Tu as reçu {n} étoile(s) !', close: 'Fermer' },
    en: { btn: 'Gifts', title: 'Daily play gifts', day: 'Day {n}', played: 'You have played {n} day(s). Come back on days 1, 3, 5 and 7 of each week: every gift holds glass shards to put back in place.',
      open: 'Open my gift (+{n} shards)', got: 'You got {n} shard(s) of “{p}”!', next: 'Next gift: day {n} (in {k} play day(s)).', nextTomorrow: 'Next gift: tomorrow, on day {n}.',
      album: 'Stained-glass album', how: 'Tap a shard, then the spot where it belongs in the frame.', wrong: 'That’s not where it goes.', done: 'Picture restored!', locked: 'To discover', tray: 'Your shards', none: 'No shards waiting for this picture.',
      left: '{n} shard(s) still to win', full: 'Album complete! Thanks for coming back so often. Each gift now gives you a star.', stars: '⭐ Stars: {n}', star: 'You got {n} star(s)!', close: 'Close' },
    vi: { btn: 'Quà tặng', title: 'Quà theo ngày chơi', day: 'Ngày {n}', played: 'Bạn đã chơi {n} ngày. Hãy quay lại vào ngày 1, 3, 5 và 7 của mỗi tuần: mỗi món quà là những mảnh kính vỡ để ghép lại.',
      open: 'Mở quà (+{n} mảnh kính)', got: 'Bạn nhận được {n} mảnh kính của « {p} »!', next: 'Quà tiếp theo: ngày {n} (còn {k} ngày chơi).', nextTomorrow: 'Quà tiếp theo: ngày mai, ngày {n}.',
      album: 'Album tranh kính', how: 'Chạm vào một mảnh kính, rồi chạm vào đúng chỗ của nó trong khung.', wrong: 'Không phải chỗ này.', done: 'Bức tranh đã ghép xong!', locked: 'Chưa mở', tray: 'Mảnh kính của bạn', none: 'Không còn mảnh nào chờ ghép cho bức tranh này.',
      left: 'Còn {n} mảnh để nhận', full: 'Album đã đầy đủ! Cảm ơn bạn đã quay lại thường xuyên. Từ giờ mỗi món quà là một ngôi sao.', stars: '⭐ Sao: {n}', star: 'Bạn nhận được {n} ngôi sao!', close: 'Đóng' }
  };
  const t = (k, p) => { let s = (S[lang()] || S.fr)[k] ?? S.fr[k]; if (p) for (const n in p) s = s.split('{' + n + '}').join(p[n]); return s; };

  // ---------- Les images (dessins originaux, 300 × 300) ----------
  const stars = (n, seed, h = 300) => { let o = '', s = seed; for (let i = 0; i < n; i++) { s = (s * 9301 + 49297) % 233280; const x = s / 233280 * 300; s = (s * 9301 + 49297) % 233280; const y = s / 233280 * h; o += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(i % 3) * .5 + .6}" fill="#fff" opacity="${.5 + (i % 4) * .12}"/>`; } return o; };
  const PICS = [
    { id: 'station', icon: '🛰️', name: T('Le hublot de la station Aurore', 'The Aurora Station porthole', 'Ô cửa Trạm Bình Minh'),
      story: T('Par le hublot brisé, la Terre réapparaît, et l’aurore boréale qui a donné son nom à la station danse au bord du monde.', 'Through the shattered porthole, Earth comes back into view, and the northern lights that gave the station its name dance at the edge of the world.', 'Qua ô cửa kính vỡ, Trái Đất hiện ra, và dải cực quang đã đặt tên cho trạm đang nhảy múa nơi rìa thế giới.'),
      svg: p => `<defs><radialGradient id="${p}e" cx=".5" cy=".2" r=".8"><stop offset="0" stop-color="#5ec8ff"/><stop offset=".6" stop-color="#1d5fb8"/><stop offset="1" stop-color="#0b2350"/></radialGradient><linearGradient id="${p}a" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#5dffb0" stop-opacity=".9"/><stop offset=".5" stop-color="#3ad6a0" stop-opacity=".5"/><stop offset="1" stop-color="#b070ff" stop-opacity="0"/></linearGradient></defs>
        <rect width="300" height="300" fill="#050816"/>${stars(70, 7, 200)}<circle cx="150" cy="430" r="260" fill="url(#${p}e)"/>
        <path d="M30 200 Q90 120 150 175 T290 150 L290 215 Q220 190 150 222 T30 245Z" fill="url(#${p}a)"/><path d="M60 215 Q120 150 175 196 T300 175 L300 220 Q230 205 175 236 T60 250Z" fill="url(#${p}a)" opacity=".7"/>
        <path d="M62 246 q14 -22 46 -18 q18 2 30 -8 q20 -12 34 4 q6 10 -10 16 q-26 10 -50 8 q-28 6 -50 -2Z" fill="#3f8f4a" opacity=".9"/><path d="M196 222 q18 -12 42 -4 q12 6 4 16 q-22 8 -46 -12Z" fill="#4a9a50" opacity=".85"/><path d="M0 120 Q80 60 150 110 T300 90" fill="none" stroke="#7affc8" stroke-width="10" opacity=".25"/>
        <circle cx="150" cy="150" r="146" fill="none" stroke="#9aa3b5" stroke-width="16"/><circle cx="150" cy="150" r="137" fill="none" stroke="#5a6273" stroke-width="3"/>${[0, 45, 90, 135, 180, 225, 270, 315].map(a => `<circle cx="${(150 + 146 * Math.cos(a * Math.PI / 180)).toFixed(1)}" cy="${(150 + 146 * Math.sin(a * Math.PI / 180)).toFixed(1)}" r="4" fill="#d8dde8"/>`).join('')}
        <rect width="300" height="300" fill="none" stroke="#2a3040" stroke-width="10"/>` },
    { id: 'lantern', icon: '🏮', name: T('Les lanternes de la rivière', 'River lanterns', 'Đèn lồng bên sông'),
      story: T('Le soir de la fête, toutes les lanternes de la maison s’allument d’un coup et se reflètent dans la rivière.', 'On festival night, every lantern of the house lights up at once and shimmers on the river.', 'Đêm hội, tất cả đèn lồng của ngôi nhà cùng bừng sáng và lung linh trên mặt sông.'),
      svg: p => `<defs><linearGradient id="${p}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0e1640"/><stop offset="1" stop-color="#3a2260"/></linearGradient><radialGradient id="${p}l"><stop offset="0" stop-color="#ffe9a0"/><stop offset=".5" stop-color="#ff7a2a"/><stop offset="1" stop-color="#b81e1e"/></radialGradient></defs>
        <rect width="300" height="300" fill="url(#${p}s)"/>${stars(30, 3, 120)}<circle cx="240" cy="50" r="18" fill="#fff6d0"/>
        <path d="M0 150 L40 120 L80 150 Z M60 150 L110 105 L160 150Z" fill="#1a1230"/><rect x="10" y="150" width="140" height="45" fill="#24183c"/><rect x="25" y="160" width="14" height="16" fill="#ffcf6a"/><rect x="70" y="160" width="14" height="16" fill="#ffcf6a"/><rect x="115" y="160" width="14" height="16" fill="#ffcf6a"/>
        <rect y="195" width="300" height="105" fill="#141a44"/><path d="M0 40 Q150 110 300 40" fill="none" stroke="#3a2a20" stroke-width="2"/>
        ${[[40, 58], [85, 74], [130, 82], [175, 82], [220, 74], [262, 60]].map(([x, y], i) => `<line x1="${x}" y1="${y - 14}" x2="${x}" y2="${y}" stroke="#3a2a20"/><ellipse cx="${x}" cy="${y + 16}" rx="15" ry="19" fill="url(#${p}l)"/><rect x="${x - 7}" y="${y - 2}" width="14" height="5" fill="#5a2a10"/><rect x="${x - 7}" y="${y + 33}" width="14" height="5" fill="#5a2a10"/><line x1="${x}" y1="${y + 38}" x2="${x}" y2="${y + 50}" stroke="#ffcf6a"/>
          <ellipse cx="${x}" cy="${300 - (y + 16) * .55}" rx="5" ry="12" fill="#ffb84a" opacity="${.45 + (i % 2) * .15}"/><ellipse cx="${x}" cy="${300 - (y + 16) * .55}" rx="12" ry="3" fill="#ffd890" opacity=".35"/>`).join('')}
        ${[210, 232, 254, 276].map(y => `<path d="M0 ${y} q40 -5 80 0 t80 0 t80 0 t80 0" fill="none" stroke="#2a3478" stroke-width="2"/>`).join('')}` },
    { id: 'phare', icon: '🌊', name: T('Le phare dans la brume', 'The lighthouse in the fog', 'Ngọn hải đăng trong sương'),
      story: T('La lumière du phare tourne de nouveau : quelque part en mer, un bateau retrouve sa route.', 'The lighthouse beam turns again: somewhere at sea, a boat finds its way.', 'Ánh đèn hải đăng lại quay: đâu đó ngoài khơi, một con thuyền tìm lại được đường về.'),
      svg: p => `<defs><linearGradient id="${p}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a2a6a"/><stop offset=".55" stop-color="#e86a5a"/><stop offset="1" stop-color="#ffc070"/></linearGradient><linearGradient id="${p}b" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff6a0" stop-opacity=".85"/><stop offset="1" stop-color="#fff6a0" stop-opacity="0"/></linearGradient></defs>
        <rect width="300" height="300" fill="url(#${p}s)"/><path d="M118 70 L300 20 L300 120 Z" fill="url(#${p}b)"/><path d="M98 70 L0 30 L0 110 Z" fill="url(#${p}b)" transform="scale(-1 1) translate(-196 0)" opacity=".6"/>
        <path d="M95 230 L104 82 L132 82 L141 230Z" fill="#f4f0e8"/><path d="M99 175 L137 175 L139 200 L97 200Z M102 125 L134 125 L135 148 L101 148Z" fill="#d23a3a"/><rect x="100" y="60" width="36" height="24" fill="#2a2a3a"/><rect x="106" y="64" width="24" height="16" fill="#fff3a0"/><path d="M96 60 L118 42 L140 60Z" fill="#d23a3a"/>
        <path d="M40 232 Q80 205 130 218 Q180 205 220 236 L220 300 L40 300Z" fill="#2a2430"/><rect y="236" width="300" height="64" fill="#1f3a6a"/>
        ${[246, 262, 280].map((y, i) => `<path d="M0 ${y} q25 -8 50 0 t50 0 t50 0 t50 0 t50 0 t50 0" fill="none" stroke="#e8f0ff" stroke-width="2" opacity="${.6 - i * .15}"/>`).join('')}
        <rect width="300" height="300" fill="#fff" opacity=".07"/><ellipse cx="230" cy="215" rx="90" ry="12" fill="#fff" opacity=".18"/>` },
    { id: 'ship', icon: '⛵', name: T('Les barques au lever du jour', 'Fishing boats at dawn', 'Thuyền cá lúc bình minh'),
      story: T('Le soleil se lève sur la mer : toute la flottille de pêche rentre au port, les filets pleins.', 'The sun rises over the sea: the whole fishing fleet sails home with full nets.', 'Mặt trời lên trên biển: cả đoàn thuyền đánh cá trở về bến, lưới đầy cá.'),
      svg: p => `<defs><linearGradient id="${p}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffb3a0"/><stop offset=".6" stop-color="#ffd890"/><stop offset="1" stop-color="#ffefc0"/></linearGradient><linearGradient id="${p}m" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f08a5a"/><stop offset="1" stop-color="#2a5a8a"/></linearGradient></defs>
        <rect width="300" height="300" fill="url(#${p}s)"/><circle cx="150" cy="180" r="52" fill="#ff8a3a"/><rect y="180" width="300" height="120" fill="url(#${p}m)"/>
        ${[192, 206, 222, 240].map((y, i) => `<rect x="${110 - i * 6}" y="${y}" width="${80 + i * 12}" height="3" fill="#ffd0a0" opacity="${.8 - i * .15}"/>`).join('')}
        ${[[60, 200, 1], [205, 212, .8], [250, 190, .55]].map(([x, y, s]) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-34 0 L34 0 L24 14 L-24 14Z" fill="#3a2418"/><line x1="0" y1="0" x2="0" y2="-62" stroke="#3a2418" stroke-width="3"/><path d="M2 -60 L2 -6 L40 -6 Q30 -34 2 -60Z" fill="#c8402a"/><path d="M-2 -52 L-2 -8 L-28 -8 Q-22 -30 -2 -52Z" fill="#e8a040"/></g>`).join('')}
        ${[[60, 60], [90, 48], [220, 70]].map(([x, y]) => `<path d="M${x} ${y} q6 -6 12 0 q6 -6 12 0" fill="none" stroke="#5a3a3a" stroke-width="2"/>`).join('')}` },
    { id: 'musee', icon: '🖼️', name: T('Le tableau retrouvé', 'The recovered painting', 'Bức tranh tìm lại được'),
      story: T('Le tableau disparu a retrouvé son cadre doré, sous le projecteur de la grande salle du musée.', 'The missing painting is back in its gilded frame, under the spotlight of the museum’s great hall.', 'Bức tranh biến mất đã trở về khung vàng, dưới ánh đèn của phòng trưng bày lớn.'),
      svg: p => `<defs><linearGradient id="${p}w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a2030"/><stop offset="1" stop-color="#3a1220"/></linearGradient><linearGradient id="${p}g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe08a"/><stop offset=".5" stop-color="#c8902a"/><stop offset="1" stop-color="#ffd060"/></linearGradient><linearGradient id="${p}k" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8ac8f0"/><stop offset="1" stop-color="#f0e0b0"/></linearGradient></defs>
        <rect width="300" height="300" fill="url(#${p}w)"/><path d="M150 0 L60 250 L240 250Z" fill="#fff2c0" opacity=".12"/><rect y="250" width="300" height="50" fill="#2a1810"/><rect y="250" width="300" height="4" fill="#4a2a18"/>
        <rect x="58" y="60" width="184" height="150" rx="4" fill="url(#${p}g)"/><rect x="72" y="74" width="156" height="122" fill="url(#${p}k)"/>
        <circle cx="190" cy="105" r="16" fill="#ffd060"/><path d="M72 170 Q110 120 150 160 Q185 130 228 165 L228 196 L72 196Z" fill="#4a8a4a"/><path d="M72 184 Q130 160 228 185 L228 196 L72 196Z" fill="#2a6a3a"/>
        <path d="M100 150 l4 -14 l4 14z M120 156 l5 -18 l5 18z" fill="#1a4a2a"/><rect x="120" y="226" width="60" height="12" rx="2" fill="#c8902a"/><rect x="30" y="232" width="6" height="22" fill="#c8a060"/><rect x="264" y="232" width="6" height="22" fill="#c8a060"/><path d="M33 232 Q150 216 267 232" fill="none" stroke="#b02a2a" stroke-width="4"/>` },
    { id: 'wuxia', icon: '🗡️', name: T('Le lac de Jade sous la lune', 'Jade Lake under the moon', 'Hồ Ngọc Bích dưới trăng'),
      story: T('Sur le lac de Jade, la pleine lune éclaire le pavillon où le serment fut prononcé.', 'On Jade Lake, the full moon lights the pavilion where the oath was sworn.', 'Trên hồ Ngọc Bích, trăng rằm soi sáng ngôi đình nơi lời thề được cất lên.'),
      svg: p => `<defs><linearGradient id="${p}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0e2a3a"/><stop offset="1" stop-color="#2a6a6a"/></linearGradient><linearGradient id="${p}l" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a8a7a"/><stop offset="1" stop-color="#0e3a3a"/></linearGradient></defs>
        <rect width="300" height="300" fill="url(#${p}s)"/>${stars(25, 11, 120)}<circle cx="190" cy="70" r="34" fill="#f8f4d8"/><circle cx="190" cy="70" r="44" fill="#f8f4d8" opacity=".12"/>
        <path d="M0 170 L50 100 L90 150 L140 80 L200 160 L250 110 L300 160 L300 190 L0 190Z" fill="#1a4a4a"/><path d="M0 185 L60 140 L120 180 L180 135 L240 175 L300 145 L300 195 L0 195Z" fill="#2a5a50"/>
        <rect y="192" width="300" height="108" fill="url(#${p}l)"/><ellipse cx="190" cy="232" rx="26" ry="5" fill="#f8f4d8" opacity=".5"/><ellipse cx="190" cy="250" rx="16" ry="3" fill="#f8f4d8" opacity=".35"/>
        <g transform="translate(70 182)"><rect x="-26" y="-8" width="52" height="8" fill="#3a1a10"/><rect x="-20" y="-30" width="4" height="22" fill="#8a2a1a"/><rect x="16" y="-30" width="4" height="22" fill="#8a2a1a"/><path d="M-34 -30 Q0 -44 34 -30 L28 -36 Q0 -52 -28 -36Z" fill="#c83a2a"/><path d="M-6 -50 L0 -58 L6 -50Z" fill="#c83a2a"/></g>
        <path d="M70 192 L70 230" stroke="#c83a2a" stroke-width="3" opacity=".35"/>${[262, 274, 286].map(x => `<line x1="${x}" y1="300" x2="${x - 6}" y2="150" stroke="#3a7a3a" stroke-width="4"/><path d="M${x - 4} 190 l-16 -6 M${x - 3} 215 l14 -8 M${x - 5} 170 l-12 -10" stroke="#4a9a4a" stroke-width="3"/>`).join('')}` },
    { id: 'magic', icon: '🪄', name: T('L’académie sous les étoiles', 'The academy under the stars', 'Học viện dưới bầu trời sao'),
      story: T('Toutes les fenêtres de l’académie de Brumeval brillent : la nuit des sortilèges peut commencer.', 'Every window of Brumeval Academy is shining: the night of spells can begin.', 'Mọi ô cửa của Học viện Brumeval đều sáng rực: đêm phép thuật có thể bắt đầu.'),
      svg: p => `<defs><linearGradient id="${p}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#140c3a"/><stop offset="1" stop-color="#4a2a7a"/></linearGradient></defs>
        <rect width="300" height="300" fill="url(#${p}s)"/>${stars(60, 21, 200)}<path d="M240 40 a26 26 0 1 0 22 40 a20 20 0 1 1 -22 -40Z" fill="#fff4c0"/>
        <path d="M0 250 Q80 220 150 240 Q220 220 300 245 L300 300 L0 300Z" fill="#1a1030"/>
        <g fill="#2a1a4a"><rect x="60" y="150" width="180" height="95"/><rect x="40" y="110" width="40" height="135"/><rect x="220" y="100" width="40" height="145"/><rect x="128" y="80" width="44" height="165"/></g>
        <g fill="#5a2a8a"><path d="M36 110 L60 60 L84 110Z"/><path d="M216 100 L240 46 L264 100Z"/><path d="M122 80 L150 20 L178 80Z"/></g>
        <g fill="#ffd86a">${[[52, 130], [52, 170], [232, 120], [232, 165], [143, 100], [143, 140], [90, 180], [110, 180], [190, 180], [210, 180]].map(([x, y]) => `<rect x="${x}" y="${y}" width="16" height="20" rx="8"/>`).join('')}</g>
        <path d="M135 245 L135 210 Q150 192 165 210 L165 245Z" fill="#ffb84a"/>${[[90, 70], [200, 60], [110, 40], [270, 150], [30, 180]].map(([x, y]) => `<path d="M${x} ${y - 6} L${x + 2} ${y - 2} L${x + 6} ${y} L${x + 2} ${y + 2} L${x} ${y + 6} L${x - 2} ${y + 2} L${x - 6} ${y} L${x - 2} ${y - 2}Z" fill="#c8f0ff"/>`).join('')}` },
    { id: 'temple', icon: '🐊', name: T('Le temple du crocodile', 'The crocodile temple', 'Ngôi đền cá sấu'),
      story: T('Au cœur de la jungle, le soleil touche enfin le sommet du temple, et le gardien de pierre ouvre un œil.', 'Deep in the jungle, the sun finally touches the top of the temple, and the stone guardian opens one eye.', 'Giữa rừng sâu, ánh nắng cuối cùng chạm tới đỉnh đền, và vị thần giữ đền bằng đá khẽ mở một mắt.'),
      svg: p => `<defs><linearGradient id="${p}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe9a0"/><stop offset="1" stop-color="#9ad07a"/></linearGradient></defs>
        <rect width="300" height="300" fill="url(#${p}s)"/>${[-40, -20, 0, 20, 40].map(a => `<path d="M150 20 L${150 + a * 4 - 14} 300 L${150 + a * 4 + 14} 300Z" fill="#fff6c0" opacity=".25"/>`).join('')}
        <g fill="#8a7a5a"><rect x="60" y="200" width="180" height="40"/><rect x="80" y="165" width="140" height="35"/><rect x="100" y="130" width="100" height="35"/><rect x="120" y="98" width="60" height="32"/></g>
        <g fill="#6a5a40"><rect x="60" y="236" width="180" height="4"/><rect x="80" y="196" width="140" height="4"/><rect x="100" y="161" width="100" height="4"/><rect x="138" y="200" width="24" height="40"/></g>
        <path d="M118 98 L182 98 L176 84 Q150 66 124 84Z" fill="#7a6a4a"/><ellipse cx="139" cy="88" rx="5" ry="3" fill="#ffd040"/><circle cx="139" cy="88" r="1.6" fill="#1a1a10"/><path d="M128 94 Q150 100 172 94" stroke="#4a3a20" stroke-width="2" fill="none"/>
        <rect y="240" width="300" height="60" fill="#3a7a5a"/><path d="M0 260 q30 -6 60 0 t60 0 t60 0 t60 0 t60 0" stroke="#7ac0a0" stroke-width="2" fill="none"/><g fill="#2a5a2a"><ellipse cx="200" cy="268" rx="34" ry="6"/><circle cx="182" cy="263" r="4"/><circle cx="194" cy="263" r="4"/></g><circle cx="182" cy="262" r="1.5" fill="#ffd040"/><circle cx="194" cy="262" r="1.5" fill="#ffd040"/>
        <g fill="#2a6a2a">${[[0, 0, 1], [300, 0, -1]].map(([x, , d]) => `<path d="M${x} 0 Q${x + d * 70} 40 ${x + d * 40} 120 Q${x + d * 30} 180 ${x + d * 50} 240 L${x} 240Z"/>`).join('')}</g>
        ${[[30, 60], [60, 140], [270, 90], [245, 170]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="16" ry="7" fill="#4a9a3a" transform="rotate(${x > 150 ? 30 : -30} ${x} ${y})"/>`).join('')}` }
  ];
  const N = 9, GIFT = [2, 0, 2, 0, 2, 0, 3]; // éclats offerts aux jours 1 à 7 de chaque semaine
  const owed = d => Math.floor((d - 1) / 7) * N + GIFT.slice(0, ((d - 1) % 7) + 1).reduce((a, b) => a + b, 0);

  // Éclats : la grille 3 × 3 a des sommets décalés (propres à chaque image), donc les morceaux s'emboîtent comme du verre brisé.
  const geo = PICS.map((P, pi) => {
    let s = 1234 + pi * 777; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    const v = []; for (let y = 0; y <= 3; y++) { v.push([]); for (let x = 0; x <= 3; x++) { const edgeX = x === 0 || x === 3, edgeY = y === 0 || y === 3; v[y].push([x * 100 + (edgeX ? 0 : (r() - .5) * 46), y * 100 + (edgeY ? 0 : (r() - .5) * 46)]); } }
    const polys = []; for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) {
      const a = v[y][x], b = v[y][x + 1], c = v[y + 1][x + 1], d = v[y + 1][x];
      // un point intermédiaire sur chaque bord intérieur pour casser les lignes droites
      const mid = (p, q, k) => [(p[0] + q[0]) / 2 + (k ? ((pi * 13 + k * 7) % 9 - 4) * 3 : 0), (p[1] + q[1]) / 2 + (k ? ((pi * 11 + k * 5) % 9 - 4) * 3 : 0)];
      const top = y === 0 ? null : mid(a, b, 1 + x * 2 + y * 17), right = x === 2 ? null : mid(b, c, 2 + (x + 1) * 5 + y * 3), bottom = y === 2 ? null : mid(d, c, 1 + x * 2 + (y + 1) * 17), left = x === 0 ? null : mid(a, d, 2 + x * 5 + y * 3);
      polys.push([a, top, b, right, c, bottom, d, left].filter(Boolean));
    }
    // ordre de distribution des éclats, mélangé mais fixe
    const order = [...Array(N).keys()]; for (let i = N - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
    return { polys, order };
  });
  const pts = poly => poly.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
  const bbox = poly => { const xs = poly.map(p => p[0]), ys = poly.map(p => p[1]); return [Math.min(...xs), Math.min(...ys), Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)]; };

  function defs() {
    if ($('#giftDefs')) return;
    const d = document.createElement('div'); d.id = 'giftDefs'; d.setAttribute('aria-hidden', 'true');
    d.innerHTML = `<svg width="0" height="0" style="position:absolute;width:0;height:0;overflow:hidden"><defs>${PICS.map((P, pi) => `<symbol id="gpic${pi}" viewBox="0 0 300 300">${P.svg('gp' + pi)}</symbol>${geo[pi].polys.map((poly, i) => `<clipPath id="gcl${pi}-${i}"><polygon points="${pts(poly)}"/></clipPath>`).join('')}`).join('')}</defs></svg>`;
    document.body.appendChild(d);
  }

  // ---------- État ----------
  const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const get = () => { const g = store.get('mt-gift', {}); return { d: g.d || 0, last: g.last || '', n: g.n || 0, pl: Array.isArray(g.pl) ? g.pl : [], st: g.st || 0, pop: g.pop || '', cur: g.cur ?? null }; };
  const put = g => store.set('mt-gift', g);
  function tick() { const g = get(), td = today(); if (g.last !== td) { g.d++; g.last = td; put(g); } return g; }
  const due = g => Math.max(0, owed(g.d) - g.n - g.st);
  const pieceOf = k => ({ p: Math.floor(k / N), i: geo[Math.floor(k / N)] ? geo[Math.floor(k / N)].order[k % N] : 0 });
  const total = PICS.length * N;

  // ---------- Fenêtre ----------
  let sel = -1, view = 0, msg = '', msgOk = true, fresh = [], still = false;
  function open() {
    defs(); const g = tick();
    let box = $('#giftModal'); if (!box) { box = document.createElement('section'); box.id = 'giftModal'; box.className = 'screen'; box.onclick = e => { if (e.target === box) close(); }; }
    document.body.appendChild(box); box.hidden = false; sel = -1; msg = ''; fresh = []; still = false;
    view = g.cur != null && g.cur < PICS.length ? g.cur : Math.min(PICS.length - 1, Math.floor(Math.max(0, g.n - 1) / N));
    render();
  }
  const close = () => { const b = $('#giftModal'); if (b) b.hidden = true; paintBtn(); };
  const isOpen = () => { const b = $('#giftModal'); return !!(b && !b.hidden); };

  function claim() {
    const g = tick(), k = due(g); if (!k) return;
    const room = Math.max(0, total - g.n), pieces = Math.min(k, room), starsN = k - pieces;
    fresh = []; for (let j = 0; j < pieces; j++) fresh.push(g.n + j);
    g.n += pieces; g.st += starsN; put(g);
    if (pieces) { view = pieceOf(fresh[0]).p; msg = t('got', { n: pieces, p: X(PICS[view].name) }); } else msg = t('star', { n: starsN });
    msgOk = true; sel = fresh.length ? fresh[0] : -1;
    beep(660, .15, 'triangle', .06); setTimeout(() => beep(990, .25, 'triangle', .05), 140);
    render();
  }

  function board(pi, g) {
    const owned = [...Array(N).keys()].map(j => pi * N + j).filter(k => k < g.n), placed = new Set(g.pl.filter(k => Math.floor(k / N) === pi).map(k => pieceOf(k).i));
    const done = placed.size === N, G = geo[pi];
    const slots = G.polys.map((poly, i) => placed.has(i)
      ? `<g clip-path="url(#gcl${pi}-${i})"><use href="#gpic${pi}" width="300" height="300"/></g>${done ? '' : `<polygon points="${pts(poly)}" class="gseam"/>`}`
      : `<polygon points="${pts(poly)}" class="gslot${sel >= 0 ? ' arm' : ''}" data-slot="${i}"/>`).join('');
    const tray = owned.filter(k => !g.pl.includes(k)).map(k => { const i = pieceOf(k).i, b = bbox(G.polys[i]);
      return `<button class="gpc${k === sel ? ' on' : ''}${fresh.includes(k) ? ' new' : ''}" data-k="${k}" aria-label="${i + 1}"><svg viewBox="${b.map(n => n.toFixed(1)).join(' ')}"><g clip-path="url(#gcl${pi}-${i})"><use href="#gpic${pi}" width="300" height="300"/></g><polygon points="${pts(G.polys[i])}" class="gedge"/></svg></button>`; }).join('');
    const left = N - owned.length;
    return `<div class="gboard${done ? ' done' : ''}"><svg viewBox="0 0 300 300" class="gframe"><rect width="300" height="300" class="gbg"/>${slots}</svg></div>
      <h4>${PICS[pi].icon} ${esc(X(PICS[pi].name))}</h4>
      ${done ? `<p class="gdone">✨ ${esc(t('done'))}</p><p class="gstory">${esc(X(PICS[pi].story))}</p>` : `<p class="cnt">${esc(t('how'))}</p><h5>${esc(t('tray'))}</h5><div class="gtray">${tray || `<p class="cnt">${esc(t('none'))}</p>`}</div>${left ? `<p class="cnt">${esc(t('left', { n: left }))}</p>` : ''}`}`;
  }

  function render() {
    const box = $('#giftModal'); if (!box || box.hidden) return;
    const g = get(), k = due(g), cd = ((g.d - 1) % 7) + 1;
    let nd = cd + 1; while (nd <= 7 && !GIFT[nd - 1]) nd++; const nextDay = nd > 7 ? 1 : nd, inK = (nd > 7 ? 8 : nd) - cd;
    const track = [...Array(7).keys()].map(j => { const n = j + 1, gift = GIFT[j];
      return `<div class="gday${n < cd ? ' past' : n === cd ? ' now' : ''}${gift ? ' gift' : ''}"><small>${esc(t('day', { n }))}</small><b>${gift ? (n < cd || (n === cd && !k) ? '✅' : '🎁') : n < cd || n === cd ? '✔' : '·'}</b>${gift ? `<i>+${gift}</i>` : ''}</div>`; }).join('');
    const unlocked = Math.ceil(g.n / N);
    const tabs = PICS.map((P, pi) => { const pl = g.pl.filter(x => Math.floor(x / N) === pi).length, has = pi < unlocked;
      return `<button class="gtab${pi === view ? ' on' : ''}${pl === N ? ' ok' : ''}" data-v="${pi}"${has ? '' : ' disabled'} title="${esc(has ? X(P.name) : t('locked'))}">${has ? P.icon : '🔒'}<small>${has ? `${pl}/${N}` : '?'}</small></button>`; }).join('');
    box.innerHTML = `<div class="panel giftpanel${still ? ' still' : ''}"><div class="ph"><h2>🎁 ${esc(t('title'))}</h2><button class="btn" id="gClose">✕</button></div>
      <p class="cnt">${esc(t('played', { n: g.d }))}</p><div class="gtrack">${track}</div>
      ${k ? `<div class="row"><button class="btn gold big gopen" id="gOpen">🎁 ${esc(g.n >= total ? t('star', { n: k }) : t('open', { n: Math.min(k, total - g.n) || k }))}</button></div>` : `<p class="cnt">${esc(inK === 1 ? t('nextTomorrow', { n: nextDay }) : t('next', { n: nextDay, k: inK }))}</p>`}
      ${msg ? `<p class="gmsg${msgOk ? ' ok' : ''}">${esc(msg)}</p>` : ''}
      ${g.n >= total ? `<p class="gmsg ok">${esc(t('full'))}</p>` : ''}${g.st ? `<p class="cnt">${esc(t('stars', { n: g.st }))}</p>` : ''}
      <h3>🪟 ${esc(t('album'))}</h3><div class="gtabs">${tabs}</div>${unlocked ? board(Math.min(view, unlocked - 1), g) : ''}</div>`;
    still = true;
    $('#gClose').onclick = () => { click(); close(); };
    if ($('#gOpen')) $('#gOpen').onclick = claim;
    box.querySelectorAll('[data-v]').forEach(b => { b.onclick = () => { click(); view = +b.dataset.v; sel = -1; msg = ''; const s = get(); s.cur = view; put(s); render(); }; });
    box.querySelectorAll('[data-k]').forEach(b => { b.onclick = () => { click(); sel = sel === +b.dataset.k ? -1 : +b.dataset.k; msg = ''; render(); }; });
    box.querySelectorAll('[data-slot]').forEach(s => { s.onclick = () => {
      if (sel < 0) { msg = t('how'); msgOk = false; return render(); }
      const pc = pieceOf(sel);
      if (pc.i === +s.dataset.slot) {
        const st = get(); if (!st.pl.includes(sel)) st.pl.push(sel); put(st); fresh = fresh.filter(x => x !== sel); sel = -1; msg = '';
        const done = st.pl.filter(x => Math.floor(x / N) === pc.p).length === N;
        beep(done ? 880 : 620, .12, 'triangle', .05); if (done) setTimeout(() => beep(1180, .3, 'triangle', .05), 150);
      } else { msg = t('wrong'); msgOk = false; beep(180, .15, 'sawtooth', .04); }
      render();
    }; });
  }

  // ---------- Bouton du menu ----------
  function paintBtn() {
    const row = $('#menu .langs'); if (!row) return;
    let b = row.querySelector('.giftb'); if (!b) { b = document.createElement('button'); b.className = 'lg giftb'; b.type = 'button'; b.onclick = () => { click(); open(); }; row.insertBefore(b, row.querySelector('.accb')); }
    const g = tick(), k = due(g); b.innerHTML = `🎁 ${esc(t('btn'))}${k ? '<span class="gdot"></span>' : ''}`; b.classList.toggle('on', !!k);
    // une seule ouverture automatique par jour, quand un cadeau attend
    if (k && g.pop !== g.last && !$('#menu').hidden && !isOpen()) { g.pop = g.last; put(g); setTimeout(() => { if (!$('#menu').hidden) open(); }, 900); }
  }
  const menu = $('#menu'); if (menu) new MutationObserver(() => { if (!menu.querySelector('.giftb')) paintBtn(); }).observe(menu, { childList: true, subtree: true });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && isOpen()) { e.stopImmediatePropagation(); close(); } }, true);
  document.addEventListener('click', e => { if (e.target.closest('.lg[data-l]')) setTimeout(() => { if (isOpen()) render(); paintBtn(); }, 0); });
  setTimeout(paintBtn, 0);

  window.Gifts = { open, close, isOpen, pics: PICS, state: get };
})();
