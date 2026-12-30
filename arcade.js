// Jeux hors ligne : des classiques courts qui fonctionnent sans connexion.
// Chaque jeu est autonome : init(k) reçoit un petit kit (zone de jeu, score, record, fin de partie).
(() => {
  'use strict';
  // Pièces 3D (pieces.js) ; sans elles, chaque jeu garde son ancien dessin
  const P3 = window.Pieces || { pose: () => false, dalle: () => false, sol: () => false, bois: () => false, poseEmo: () => false, bille: () => false, url: () => '', emo: e => e, charge() {} }, emo = P3.emo;
  const $ = s => document.querySelector(s);
  const lang = () => (window.GameKit ? window.GameKit.lang : 'fr');
  const T = (fr, en, vi) => ({ fr, en, vi });
  const X = v => v == null ? '' : (typeof v === 'object' && 'fr' in v) ? (v[lang()] ?? v.fr) : String(v);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* stockage indisponible */ } }
  };
  const click = () => { try { window.GameKit.sfx.click(); } catch (e) { /* sans son */ } };
  const beep = (...a) => { try { window.GameKit.beep(...a); } catch (e) { /* sans son */ } };
  const rnd = n => Math.floor(Math.random() * n);
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const fmtT = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  const norm = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toUpperCase();

  const U = {
    fr: { cookTitle: 'Cuisine', cookSub: 'Tiens ton restaurant : prends les commandes, gère plusieurs cuissons à la fois, monte les plats et gagne des pourboires, jour après jour.', careTitle: 'Beauté et maison', careSub: 'Ranger la chambre, soigner sa peau, coiffer, maquiller et vernir les ongles.', sportTitle: 'Sport', sportSub: 'Escrime, football, patinage, ski, natation… à jouer contre l’ordinateur ou contre la montre.', mode: 'Jeux hors ligne', modeD: 'Des classiques et les jeux d’enfance du Vietnam, même sans internet', kidTitle: 'Jeux d’enfance du Vietnam', kidSub: 'Les jeux de cour d’école et de village, avec leurs comptines : à jouer contre l’ordinateur, même sans connexion.', title: 'Jeux hors ligne', sub: 'Ouvre le site une fois avec internet : ensuite, tous ces jeux fonctionnent sans connexion.',
      back: 'Jeux', newG: 'Nouvelle partie', again: 'Rejouer', best: 'Record', win: 'Bravo !', lose: 'Perdu !', draw: 'Match nul !', newRec: 'Nouveau record !', undo: 'Annuler', moves: 'Coups', time: 'Temps', level: 'Niveau', score: 'Score', errors: 'Erreurs',
      next: 'Niveau suivant', start: 'Commencer', you: 'Toi', cpu: 'Ordinateur', yourTurn: 'À toi de jouer', thinking: 'L’ordinateur réfléchit…', lv: ['Facile', 'Moyen', 'Difficile'], flag: 'Drapeau', dig: 'Creuser', pass: '{x} passe son tour', wins: 'Victoires', losses: 'Défaites', streak: 'Série', how: 'Comment jouer', solo: '1 joueur', duo: '2 joueurs', p1: 'Joueur 1', p2: 'Joueur 2', turnOf: 'Au tour de {x}', winsP: '{x} gagne !' },
    en: { cookTitle: 'Cooking', cookSub: 'Run your own restaurant: take orders, juggle several things cooking at once, put the dishes together and earn tips, day after day.', careTitle: 'Beauty and home', careSub: 'Tidy the room, care for the skin, style hair, do make-up and paint nails.', sportTitle: 'Sports', sportSub: 'Fencing, football, skating, skiing, swimming… against the computer or the clock.', mode: 'Offline games', modeD: 'Classics and Vietnamese childhood games, even without internet', kidTitle: 'Vietnamese childhood games', kidSub: 'Schoolyard and village games, with their rhymes: play against the computer, even offline.', title: 'Offline games', sub: 'Open the site once with internet: after that, all these games work without a connection.',
      back: 'Games', newG: 'New game', again: 'Play again', best: 'Best', win: 'Well done!', lose: 'Game over!', draw: 'Draw!', newRec: 'New record!', undo: 'Undo', moves: 'Moves', time: 'Time', level: 'Level', score: 'Score', errors: 'Mistakes',
      next: 'Next level', start: 'Start', you: 'You', cpu: 'Computer', yourTurn: 'Your turn', thinking: 'The computer is thinking…', lv: ['Easy', 'Medium', 'Hard'], flag: 'Flag', dig: 'Dig', pass: '{x} passes', wins: 'Wins', losses: 'Losses', streak: 'Streak', how: 'How to play', solo: '1 player', duo: '2 players', p1: 'Player 1', p2: 'Player 2', turnOf: '{x}’s turn', winsP: '{x} wins!' },
    vi: { cookTitle: 'Nấu ăn', cookSub: 'Tự mở quán: nhận gọi món, nấu nhiều món cùng lúc, bày món và nhận tiền boa, ngày qua ngày.', careTitle: 'Làm đẹp và việc nhà', careSub: 'Dọn phòng, chăm sóc da, làm tóc, trang điểm và sơn móng.', sportTitle: 'Thể thao', sportSub: 'Đấu kiếm, bóng đá, trượt băng, trượt tuyết, bơi lội… đấu với máy hoặc chạy đua với thời gian.', mode: 'Trò chơi ngoại tuyến', modeD: 'Trò chơi kinh điển và trò chơi tuổi thơ, chơi được cả khi không có mạng', kidTitle: 'Trò chơi tuổi thơ', kidSub: 'Những trò chơi ở sân trường, đầu làng, cùng các bài đồng dao: chơi với máy, cả khi không có mạng.', title: 'Trò chơi ngoại tuyến', sub: 'Mở trang một lần khi có mạng: sau đó, mọi trò chơi ở đây đều chơi được khi không có kết nối.',
      back: 'Trò chơi', newG: 'Ván mới', again: 'Chơi lại', best: 'Kỷ lục', win: 'Giỏi quá!', lose: 'Thua rồi!', draw: 'Hòa!', newRec: 'Kỷ lục mới!', undo: 'Hoàn tác', moves: 'Nước đi', time: 'Thời gian', level: 'Màn', score: 'Điểm', errors: 'Lỗi',
      next: 'Màn tiếp', start: 'Bắt đầu', you: 'Bạn', cpu: 'Máy', yourTurn: 'Đến lượt bạn', thinking: 'Máy đang nghĩ…', lv: ['Dễ', 'Vừa', 'Khó'], flag: 'Cắm cờ', dig: 'Mở ô', pass: '{x} mất lượt', wins: 'Thắng', losses: 'Thua', streak: 'Chuỗi thắng', how: 'Cách chơi', solo: '1 người', duo: '2 người', p1: 'Người 1', p2: 'Người 2', turnOf: 'Lượt của {x}', winsP: '{x} thắng!' }
  };
  const u = (k, p) => { let s = (U[lang()] || U.fr)[k] ?? U.fr[k]; if (p && typeof s === 'string') for (const n in p) s = s.split('{' + n + '}').join(p[n]); return s; };

  const GAMES = [];
  const add = g => GAMES.push(g);

  // ================= 2048 =================
  add({ id: '2048', c: ['#f6c453', '#e8862a'], name: T('2048', '2048', '2048'), best: 'high',
    help: T('Fais glisser les tuiles avec les flèches ou le doigt. Deux tuiles identiques qui se touchent fusionnent. Atteins la tuile 2048 !', 'Slide the tiles with the arrow keys or your finger. Two identical tiles that touch merge. Reach the 2048 tile!', 'Vuốt hoặc dùng phím mũi tên để trượt các ô. Hai ô giống nhau chạm nhau sẽ gộp lại. Hãy đạt ô 2048!'),
    icon: '<rect x="8" y="8" width="38" height="38" rx="6" fill="#f2e0c0"/><rect x="54" y="8" width="38" height="38" rx="6" fill="#f2b179"/><rect x="8" y="54" width="38" height="38" rx="6" fill="#f67c5f"/><rect x="54" y="54" width="38" height="38" rx="6" fill="#edcf72"/><text x="73" y="80" font-size="15" font-weight="800" text-anchor="middle" fill="#fff">2048</text><text x="27" y="34" font-size="20" font-weight="800" text-anchor="middle" fill="#776e65">2</text>',
    init(k) {
      const N = 4; let g = Array(16).fill(0), score = 0, won = false, fresh = -1;
      const box = k.add('div', 'g2048');
      const spawn = () => { const e = g.map((v, i) => v ? -1 : i).filter(i => i >= 0); if (!e.length) return; fresh = e[rnd(e.length)]; g[fresh] = Math.random() < .9 ? 2 : 4; };
      const render = merged => { box.innerHTML = g.map((v, i) => `<div class="t v${Math.min(v, 4096)}${i === fresh ? ' new' : ''}${merged && merged.has(i) ? ' pop' : ''}">${v || ''}</div>`).join(''); k.stat(`${u('score')} <b>${score}</b>`); k.high(score); };
      const line = (d, i) => [0, 1, 2, 3].map(j => d === 0 ? i * N + j : d === 2 ? i * N + 3 - j : d === 1 ? j * N + i : (3 - j) * N + i);
      const canMove = () => g.some((v, i) => !v || (i % N < 3 && g[i + 1] === v) || (i < 12 && g[i + N] === v));
      const move = d => {
        let moved = false; const merged = new Set();
        for (let i = 0; i < N; i++) {
          const idx = line(d, i), vals = idx.map(j => g[j]).filter(Boolean), out = [];
          for (let j = 0; j < vals.length; j++) { if (vals[j] === vals[j + 1]) { out.push(vals[j] * 2); score += vals[j] * 2; merged.add(idx[out.length - 1]); if (vals[j] * 2 === 2048 && !won) { won = true; setTimeout(() => k.end(true, '2048 !', true), 250); } j++; } else out.push(vals[j]); }
          while (out.length < N) out.push(0);
          idx.forEach((j, n) => { if (g[j] !== out[n]) moved = true; g[j] = out[n]; });
        }
        if (!moved) return;
        beep(merged.size ? 520 : 330, .05, 'triangle', .03); spawn(); render(merged);
        if (!canMove()) k.end(false, `${u('score')} : ${score}`);
      };
      k.key(e => { const d = { ArrowLeft: 0, ArrowUp: 1, ArrowRight: 2, ArrowDown: 3 }[e.key]; if (d != null) { e.preventDefault(); move(d); } });
      k.swipe(box, move);
      spawn(); spawn(); render();
    } });

  // ================= Sudoku =================
  const sdkOk = (g, i, d) => { const r = i / 9 | 0, c = i % 9, br = r - r % 3, bc = c - c % 3; for (let x = 0; x < 9; x++) { if (g[r * 9 + x] === d || g[x * 9 + c] === d || g[(br + (x / 3 | 0)) * 9 + bc + x % 3] === d) return false; } return true; };
  const sdkFill = g => { const i = g.indexOf(0); if (i < 0) return true; for (const d of shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9])) { if (sdkOk(g, i, d)) { g[i] = d; if (sdkFill(g)) return true; g[i] = 0; } } return false; };
  const sdkCount = (g, lim) => {
    let best = -1, bc = null;
    for (let i = 0; i < 81; i++) if (!g[i]) { const c = []; for (let d = 1; d <= 9; d++) if (sdkOk(g, i, d)) c.push(d); if (!c.length) return 0; if (!bc || c.length < bc.length) { best = i; bc = c; if (c.length === 1) break; } }
    if (best < 0) return 1; let n = 0;
    for (const d of bc) { g[best] = d; n += sdkCount(g, lim - n); g[best] = 0; if (n >= lim) break; } return n;
  };
  add({ id: 'sudoku', c: ['#5ab0f0', '#2a6ad0'], name: T('Sudoku', 'Sudoku', 'Sudoku'), best: 'low', fmt: fmtT, levels: true,
    help: T('Remplis la grille : chaque ligne, chaque colonne et chaque carré de 3×3 contient une seule fois les chiffres de 1 à 9. Trois erreurs et c’est perdu.', 'Fill the grid: each row, column and 3×3 box contains the digits 1 to 9 exactly once. Three mistakes and you lose.', 'Điền kín bảng: mỗi hàng, mỗi cột và mỗi ô vuông 3×3 chứa các số từ 1 đến 9, mỗi số một lần. Sai ba lần là thua.'),
    icon: '<rect x="8" y="8" width="84" height="84" rx="6" fill="#fff"/><path d="M36 8v84M64 8v84M8 36h84M8 64h84" stroke="#2a4a8a" stroke-width="3"/><g font-size="20" font-weight="800" text-anchor="middle" fill="#2a4a8a"><text x="22" y="29">5</text><text x="78" y="57">9</text><text x="50" y="85">3</text></g><text x="50" y="29" font-size="20" font-weight="800" text-anchor="middle" fill="#4a9ae8">7</text>',
    init(k) {
      const lvl = k.level(), sol = Array(81).fill(0); sdkFill(sol);
      const puz = sol.slice(), target = [36, 46, 53][lvl];
      let removed = 0; for (const i of shuffle([...Array(81).keys()])) { if (removed >= target) break; const b = puz[i]; puz[i] = 0; if (sdkCount(puz.slice(), 2) !== 1) puz[i] = b; else removed++; }
      const cur = puz.slice(); let sel = -1, err = 0, done = false; const t0 = Date.now();
      const grid = k.add('div', 'asdk'), pad = k.add('div', 'sdkpad');
      pad.innerHTML = [1, 2, 3, 4, 5, 6, 7, 8, 9].map(d => `<button data-d="${d}">${d}</button>`).join('') + '<button data-d="0">⌫</button>';
      const render = () => {
        const sv = sel >= 0 ? cur[sel] : 0, sr = sel / 9 | 0, sc = sel % 9;
        grid.innerHTML = cur.map((v, i) => { const r = i / 9 | 0, c = i % 9, rel = sel >= 0 && (r === sr || c === sc || ((r / 3 | 0) === (sr / 3 | 0) && (c / 3 | 0) === (sc / 3 | 0)));
          return `<button data-i="${i}" class="${puz[i] ? 'giv' : ''}${v && v !== sol[i] ? ' bad' : ''}${i === sel ? ' sel' : rel ? ' rel' : ''}${sv && v === sv ? ' same' : ''}${c % 3 === 2 && c < 8 ? ' br' : ''}${r % 3 === 2 && r < 8 ? ' bb' : ''}">${v || ''}</button>`; }).join('');
        k.stat(`${u('errors')} <b>${err}/3</b>`);
        pad.querySelectorAll('button').forEach(b => { const d = +b.dataset.d; b.disabled = d > 0 && cur.filter((v, i) => v === d && v === sol[i]).length >= 9; });
      };
      const put = d => {
        if (done || sel < 0 || puz[sel]) return; cur[sel] = d;
        if (d && d !== sol[sel]) { err++; beep(150, .2, 'sawtooth', .04); if (err >= 3) { done = true; render(); return k.end(false, `${u('errors')} : 3/3`); } } else if (d) beep(660, .05, 'triangle', .03);
        render();
        if (cur.every((v, i) => v === sol[i])) { done = true; const s = Math.round((Date.now() - t0) / 1000); k.end(true, `${u('time')} : ${fmtT(s)}`, false, s); }
      };
      grid.onclick = e => { const b = e.target.closest('[data-i]'); if (!b) return; sel = +b.dataset.i; render(); };
      pad.onclick = e => { const b = e.target.closest('[data-d]'); if (b) put(+b.dataset.d); };
      k.key(e => { if (/^[1-9]$/.test(e.key)) put(+e.key); else if (e.key === 'Backspace' || e.key === 'Delete' || e.key === '0') put(0);
        else if (sel >= 0 && e.key.startsWith('Arrow')) { e.preventDefault(); const d = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -9, ArrowDown: 9 }[e.key]; sel = (sel + d + 81) % 81; render(); } });
      k.every(() => { if (!done) k.side(`⏱ ${fmtT(Math.round((Date.now() - t0) / 1000))}`); }, 1000);
      render();
    } });

  // ================= Démineur =================
  add({ id: 'mines', c: ['#9a9aa8', '#4a4a5a'], name: T('Démineur', 'Minesweeper', 'Dò mìn'), best: 'low', fmt: fmtT, levels: true,
    help: T('Ouvre toutes les cases sans mine. Chaque chiffre indique le nombre de mines autour. Pose un drapeau avec un clic droit, un appui long, ou le bouton 🚩.', 'Open every square without a mine. Each number shows how many mines are around it. Place a flag with a right-click, a long press, or the 🚩 button.', 'Mở hết các ô không có mìn. Mỗi con số cho biết số mìn xung quanh. Cắm cờ bằng chuột phải, nhấn giữ, hoặc nút 🚩.'),
    icon: '<rect x="8" y="8" width="84" height="84" rx="6" fill="#c8c8d0"/><g fill="#e8e8f0"><rect x="10" y="10" width="26" height="26"/><rect x="64" y="10" width="26" height="26"/><rect x="37" y="64" width="26" height="26"/></g><circle cx="50" cy="50" r="13" fill="#1a1a1a"/><path d="M50 32v36M32 50h36M38 38l24 24M62 38L38 62" stroke="#1a1a1a" stroke-width="4"/><circle cx="46" cy="46" r="3" fill="#fff"/><path d="M74 66v20M74 66l12 5-12 5" stroke="#d02020" stroke-width="3" fill="#d02020"/>',
    init(k) {
      const [R, C, M] = [[9, 9, 10], [12, 12, 24], [14, 14, 38]][k.level()];
      let mine = [], rev = Array(R * C).fill(0), flag = Array(R * C).fill(0), first = true, over = false, t0 = 0, flagMode = false;
      const box = k.add('div', 'mines'); box.style.setProperty('--n', C);
      const tools = k.add('div', 'arcrow'); tools.innerHTML = `<button class="abtn" id="mMode"></button>`;
      const nb = i => { const r = i / C | 0, c = i % C, o = []; for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) { const rr = r + dr, cc = c + dc; if ((dr || dc) && rr >= 0 && rr < R && cc >= 0 && cc < C) o.push(rr * C + cc); } return o; };
      const cnt = i => nb(i).filter(j => mine[j]).length;
      const place = safe => { mine = Array(R * C).fill(0); const no = new Set([safe, ...nb(safe)]); let n = 0; while (n < M) { const i = rnd(R * C); if (!mine[i] && !no.has(i)) { mine[i] = 1; n++; } } };
      const render = () => {
        box.innerHTML = rev.map((v, i) => { const n = v && !mine[i] ? cnt(i) : 0;
          return `<button data-i="${i}" class="${v ? 'o' : ''}${v && mine[i] ? ' boom' : ''} n${n}">${v ? (mine[i] ? emo('💣') : n || '') : flag[i] ? emo('🚩') : over && mine[i] ? emo('💣') : ''}</button>`; }).join('');
        k.stat(`🚩 <b>${M - flag.filter(Boolean).length}</b>`);
        $('#mMode').textContent = flagMode ? `🚩 ${u('flag')}` : `⛏ ${u('dig')}`; $('#mMode').classList.toggle('on', flagMode);
      };
      const open = i => {
        if (over || flag[i]) return;
        if (first) { first = false; place(i); t0 = Date.now(); }
        if (rev[i]) { const n = cnt(i); if (n && nb(i).filter(j => flag[j]).length === n) nb(i).forEach(j => { if (!rev[j] && !flag[j]) open1(j); }); }
        else open1(i);
        render(); check();
      };
      const open1 = i => {
        if (rev[i] || flag[i]) return; rev[i] = 1;
        if (mine[i]) { over = true; beep(90, .5, 'sawtooth', .08); return; }
        if (!cnt(i)) { const st = [i]; while (st.length) { const x = st.pop(); for (const j of nb(x)) if (!rev[j] && !flag[j] && !mine[j]) { rev[j] = 1; if (!cnt(j)) st.push(j); } } }
      };
      const check = () => {
        if (over) { render(); return k.end(false, '💥'); }
        if (rev.filter(Boolean).length === R * C - M) { over = true; const s = Math.round((Date.now() - t0) / 1000); k.end(true, `${u('time')} : ${fmtT(s)}`, false, s); }
      };
      const toggle = i => { if (over || rev[i]) return; flag[i] ^= 1; beep(440, .04, 'square', .02); render(); };
      let lp = null, lpDone = false;
      box.addEventListener('contextmenu', e => e.preventDefault());
      box.addEventListener('pointerdown', e => { const b = e.target.closest('[data-i]'); if (!b) return; const i = +b.dataset.i;
        if (e.button === 2) { toggle(i); lpDone = true; return; } lpDone = false; clearTimeout(lp); lp = setTimeout(() => { lpDone = true; toggle(i); }, 450); });
      box.addEventListener('pointerup', e => { clearTimeout(lp); const b = e.target.closest('[data-i]'); if (!b || lpDone || e.button === 2) return; const i = +b.dataset.i; if (flagMode) toggle(i); else open(i); });
      box.addEventListener('pointerleave', () => clearTimeout(lp)); box.addEventListener('pointercancel', () => { clearTimeout(lp); lpDone = true; });
      $('#mMode').onclick = () => { click(); flagMode = !flagMode; render(); };
      k.every(() => { if (!first && !over) k.side(`⏱ ${fmtT(Math.round((Date.now() - t0) / 1000))}`); }, 1000);
      render();
    } });

  // ================= Serpent =================
  add({ id: 'snake', c: ['#8ad860', '#2a8a3a'], name: T('Serpent', 'Snake', 'Rắn săn mồi'), best: 'high',
    help: T('Dirige le serpent avec les flèches, en glissant le doigt ou avec les boutons. Mange les fruits pour grandir, sans toucher les murs ni ta queue.', 'Steer the snake with the arrow keys, by swiping or with the buttons. Eat fruit to grow, without hitting the walls or your tail.', 'Điều khiển rắn bằng phím mũi tên, vuốt màn hình hoặc các nút. Ăn quả để dài ra, đừng đâm vào tường hay đuôi mình.'),
    icon: '<rect x="8" y="8" width="84" height="84" rx="10" fill="#bfe8a0"/><path d="M22 74h20V50h28V28" stroke="#2a8a3a" stroke-width="13" stroke-linecap="round" stroke-linejoin="round" fill="none"/><circle cx="70" cy="26" r="3" fill="#fff"/><circle cx="74" cy="72" r="8" fill="#e83a2a"/><path d="M74 64q2-6 7-6" stroke="#2a6a1a" stroke-width="3" fill="none"/>',
    init(k) {
      const N = 18, cv = k.add('canvas', 'snake'), W = Math.min(420, k.width() - 32); cv.width = cv.height = W * 2; cv.style.width = cv.style.height = W + 'px';
      const x = cv.getContext('2d'), s = W * 2 / N;
      let sn = [[8, 9], [7, 9], [6, 9]], dir = [1, 0], q = [], food, score = 0, alive = true, started = false, acc = 0, last = 0;
      const pads = k.add('div', 'dpad'); pads.innerHTML = '<button data-d="0,-1">▲</button><button data-d="-1,0">◀</button><button data-d="1,0">▶</button><button data-d="0,1">▼</button>';
      const newFood = () => { do { food = [rnd(N), rnd(N)]; } while (sn.some(p => p[0] === food[0] && p[1] === food[1])); };
      const turn = d => { const lastD = q.length ? q[q.length - 1] : dir; if (d[0] === -lastD[0] && d[1] === -lastD[1]) return; if (q.length < 3) q.push(d); started = true; };
      const draw = () => {
        if (!Fonds.tex(x, 'herbe', 0, 0, cv.width, cv.height, cv.width * .6)) { x.fillStyle = '#1e2a18'; x.fillRect(0, 0, cv.width, cv.height);
        for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) if ((i + j) % 2) { x.fillStyle = '#22301c'; x.fillRect(i * s, j * s, s, s); } }
        const vif = window.Ames && Ames.image('serpent'), f2 = performance.now() / 1000;
        if (vif) { Ames.ancre(x, food[0] * s + s / 2, food[1] * s + s * .88, s * .28, .35); Ames.bete(x, 'serpent', 5, food[0] * s + s / 2, food[1] * s + s * (.46 + Math.sin(f2 * 4) * .04), s * .46); } else {
        x.fillStyle = '#e8402a'; x.beginPath(); x.arc(food[0] * s + s / 2, food[1] * s + s / 2, s * .38, 0, 7); x.fill();
        x.strokeStyle = '#3a8a1a'; x.lineWidth = s * .12; x.beginPath(); x.moveTo(food[0] * s + s / 2, food[1] * s + s * .15); x.lineTo(food[0] * s + s * .7, food[1] * s); x.stroke(); }
        if (vif) { // corps en anneaux bombés, de la queue vers la tête, puis la tête expressive
          for (let i = sn.length - 1; i > 0; i--) { const p = sn[i], q = sn[i - 1], fin = Math.min(1, .55 + (sn.length - 1 - i) * .16); for (const u of [0, .5]) { const cx = (p[0] + (q[0] - p[0]) * u + .5) * s, cy = (p[1] + (q[1] - p[1]) * u + .5) * s, r = s * .43 * fin, g = x.createRadialGradient(cx - r * .3, cy - r * .4, r * .1, cx, cy, r); g.addColorStop(0, i % 2 ? '#b4f07a' : '#96e05e'); g.addColorStop(.6, i % 2 ? '#62c43a' : '#4cae2e'); g.addColorStop(1, '#2c7a1e'); x.fillStyle = g; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); } }
          const h0 = sn[0]; Ames.bete(x, 'serpent', !alive ? 4 : dir[0] < 0 ? 0 : dir[1] < 0 ? 1 : dir[0] > 0 ? 2 : 3, (h0[0] + .5) * s, (h0[1] + .42) * s, s * .66); }
        else sn.forEach((p, i) => { x.fillStyle = i ? (i % 2 ? '#6ac84a' : '#5ab83a') : '#8ae860'; const m = i ? s * .08 : s * .02; x.beginPath(); x.roundRect(p[0] * s + m, p[1] * s + m, s - 2 * m, s - 2 * m, s * .3); x.fill(); });
        const h = sn[0]; x.fillStyle = '#fff'; if (!vif) x.beginPath(); if (!vif) x.arc(h[0] * s + s * (.5 + dir[0] * .2 - dir[1] * .2), h[1] * s + s * (.5 + dir[1] * .2 - dir[0] * .2), s * .1, 0, 7); if (!vif) { x.arc(h[0] * s + s * (.5 + dir[0] * .2 + dir[1] * .2), h[1] * s + s * (.5 + dir[1] * .2 + dir[0] * .2), s * .1, 0, 7); x.fill(); }
        if (!started) { x.fillStyle = '#000a'; x.fillRect(0, cv.height / 2 - s * 1.5, cv.width, s * 3); x.fillStyle = '#fff'; x.font = `700 ${s * .9}px Be Vietnam Pro, Segoe UI, system-ui, sans-serif`; x.textAlign = 'center'; x.fillText('▲ ▼ ◀ ▶', cv.width / 2, cv.height / 2 + s * .3); }
      };
      const step = () => {
        if (q.length) dir = q.shift();
        const h = [sn[0][0] + dir[0], sn[0][1] + dir[1]];
        if (h[0] < 0 || h[1] < 0 || h[0] >= N || h[1] >= N || sn.some(p => p[0] === h[0] && p[1] === h[1])) { alive = false; beep(110, .4, 'sawtooth', .07); draw(); return k.end(false, `${u('score')} : ${score}`); }
        sn.unshift(h);
        if (h[0] === food[0] && h[1] === food[1]) { score++; beep(700, .06, 'triangle', .04); newFood(); k.stat(`🍎 <b>${score}</b>`); k.high(score); } else sn.pop();
        draw();
      };
      k.key(e => { const d = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0], w: [0, -1], s: [0, 1], a: [-1, 0], d: [1, 0] }[e.key]; if (d) { e.preventDefault(); turn(d); } });
      k.swipe(cv, d => turn([[-1, 0], [0, -1], [1, 0], [0, 1]][d]));
      pads.onclick = e => { const b = e.target.closest('[data-d]'); if (b) turn(b.dataset.d.split(',').map(Number)); };
      k.frame(t => { if (!alive) return; if (!last) last = t; acc += t - last; last = t; const sp = Math.max(70, 150 - score * 3); if (started && acc >= sp) { acc = 0; step(); } else draw(); });
      newFood(); draw(); k.stat(`🍎 <b>0</b>`);
    } });

  // ================= Puissance 4 =================
  const c4Win = (b, p) => { for (let r = 0; r < 6; r++) for (let c = 0; c < 7; c++) for (const [dr, dc] of [[0, 1], [1, 0], [1, 1], [1, -1]]) { const cells = [0, 1, 2, 3].map(n => [r + dr * n, c + dc * n]); if (cells.every(([rr, cc]) => rr >= 0 && rr < 6 && cc >= 0 && cc < 7 && b[rr][cc] === p)) return cells; } return null; };
  const c4Drop = (b, c) => { for (let r = 5; r >= 0; r--) if (!b[r][c]) return r; return -1; };
  const c4Eval = (b, p) => { const o = 3 - p; let sc = 0;
    for (let r = 0; r < 6; r++) if (b[r][3] === p) sc += 3;
    for (let r = 0; r < 6; r++) for (let c = 0; c < 7; c++) for (const [dr, dc] of [[0, 1], [1, 0], [1, 1], [1, -1]]) {
      const w = []; for (let n = 0; n < 4; n++) { const rr = r + dr * n, cc = c + dc * n; if (rr < 0 || rr > 5 || cc < 0 || cc > 6) break; w.push(b[rr][cc]); } if (w.length < 4) continue;
      const m = w.filter(v => v === p).length, e = w.filter(v => !v).length, t = w.filter(v => v === o).length;
      if (m === 3 && e === 1) sc += 5; else if (m === 2 && e === 2) sc += 2; if (t === 3 && e === 1) sc -= 4; }
    return sc; };
  const c4Mini = (b, d, a, z, max) => {
    if (c4Win(b, 2)) return [null, 100000 + d]; if (c4Win(b, 1)) return [null, -100000 - d];
    const cols = [3, 2, 4, 1, 5, 0, 6].filter(c => c4Drop(b, c) >= 0); if (!cols.length) return [null, 0]; if (!d) return [null, c4Eval(b, 2)];
    let best = cols[0], v = max ? -Infinity : Infinity;
    for (const c of cols) { const r = c4Drop(b, c); b[r][c] = max ? 2 : 1; const s = c4Mini(b, d - 1, a, z, !max)[1]; b[r][c] = 0;
      if (max ? s > v : s < v) { v = s; best = c; } if (max) a = Math.max(a, v); else z = Math.min(z, v); if (a >= z) break; }
    return [best, v]; };
  add({ id: 'c4', c: ['#4a7ae8', '#1a3aa0'], name: T('Puissance 4', 'Four in a Row', 'Bốn nước'), levels: true, duo: true, net: true, nets: ['🔴', '🟡'],
    help: T('Toi : rouge. L’ordinateur : jaune. Touche une colonne pour y lâcher un jeton. Le premier qui aligne 4 jetons (ligne, colonne ou diagonale) gagne.', 'You: red. The computer: yellow. Tap a column to drop a disc. The first to line up 4 discs (row, column or diagonal) wins.', 'Bạn: đỏ. Máy: vàng. Chạm vào một cột để thả quân. Ai xếp được 4 quân thẳng hàng (ngang, dọc hoặc chéo) trước sẽ thắng.'),
    icon: '<rect x="6" y="14" width="88" height="76" rx="8" fill="#2a5ad8"/>' + [0, 1, 2, 3].map(r => [0, 1, 2, 3, 4].map(c => `<circle cx="${20 + c * 15}" cy="${28 + r * 16}" r="6" fill="${['#1a2a6a', '#e83a3a', '#f6d02a'][(r * 5 + c * 3 + (r > 1 ? 1 : 0)) % 3 * (r > 0 ? 1 : 0)]}"/>`).join('')).join(''),
    init(k) {
      const b = Array.from({ length: 6 }, () => Array(7).fill(0)); let turn = 1, over = false, lastCell = null; const duo = k.duo(), net = k.net(), PN = p => (p === 1 ? '🔴 ' : '🟡 ') + (net && p === net.me ? u('you') : u(p === 1 ? 'p1' : 'p2'));
      const depth = [2, 4, 6][k.level()];
      const box = k.add('div', 'c4'); const rec = store.get('mt-arc-c4', { w: 0, l: 0, d: 0 });
      const render = win => {
        box.innerHTML = [...Array(7).keys()].map(c => `<button class="col" data-c="${c}">${[...Array(6).keys()].map(r => `<i class="p${b[r][c]}${win && win.some(([rr, cc]) => rr === r && cc === c) ? ' c4w' : ''}${lastCell && lastCell[0] === r && lastCell[1] === c ? ' c4drop' : ''}"></i>`).join('')}</button>`).join('');
        k.stat(over ? '' : duo ? u('turnOf', { x: PN(turn) }) : turn === 1 ? `🔴 ${u('yourTurn')}` : `🟡 ${u('thinking')}`);
        k.side(duo ? '' : `${u('wins')} <b>${rec.w}</b> · ${u('losses')} <b>${rec.l}</b>`);
      };
      const play = (c, p) => { const r = c4Drop(b, c); if (r < 0) return false; b[r][c] = p; lastCell = [r, c]; beep(p === 1 ? 300 : 240, .06, 'triangle', .04); return true; };
      const after = p => { const w = c4Win(b, p); if (w && duo) { over = true; render(w); k.end(true, u('winsP', { x: PN(p) })); return true; } if (b[0].every(Boolean) && duo) { over = true; render(); k.end(null, u('draw')); return true; } if (w) { over = true; if (p === 1) rec.w++; else rec.l++; store.set('mt-arc-c4', rec); render(w); return k.end(p === 1, `${u('wins')} ${rec.w} · ${u('losses')} ${rec.l}`), true; }
        if (b[0].every(Boolean)) { over = true; rec.d++; store.set('mt-arc-c4', rec); render(); k.end(null, u('draw')); return true; } return false; };
      if (net) net.on(m => { if (over) return; if (turn === net.me) return false; if (!play(m.c, turn)) return; render(); if (after(turn)) return; turn = 3 - turn; render(); });
      box.onclick = e => { const col = e.target.closest('[data-c]'); if (duo) { if (!col || over || (net && turn !== net.me) || !play(+col.dataset.c, turn)) return; if (net) net.send({ c: +col.dataset.c }); render(); if (after(turn)) return; turn = 3 - turn; render(); return; } if (!col || over || turn !== 1) return; if (!play(+col.dataset.c, 1)) return; render(); if (after(1)) return;
        turn = 2; render(); k.later(() => { const [c] = c4Mini(b.map(r => r.slice()), depth, -Infinity, Infinity, true); play(c, 2); turn = 1; render(); after(2); }, 380); };
      render();
    } });

  // ================= Solitaire =================
  const SU = ['♠', '♥', '♦', '♣'], RK = ['', 'A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
  const red = c => c.s === 1 || c.s === 2;
  add({ id: 'soli', c: ['#3aa860', '#1a6a3a'], name: T('Solitaire', 'Solitaire', 'Xếp bài'), best: 'low', wide: true,
    help: T('Range toutes les cartes sur les 4 piles en haut à droite, de l’As au Roi, par couleur. Dans les colonnes, empile en alternant rouge et noir, en descendant. Touche une carte, puis l’endroit où la poser. Touche deux fois une carte pour l’envoyer en haut.', 'Move every card to the 4 piles at the top right, Ace to King, by suit. In the columns, stack in descending order, alternating red and black. Tap a card, then where to put it. Tap a card twice to send it up.', 'Đưa hết các lá bài lên 4 chồng ở góc trên bên phải, từ Át đến K, theo chất. Ở các cột, xếp giảm dần, xen kẽ đỏ đen. Chạm một lá bài rồi chạm nơi muốn đặt. Chạm hai lần để đưa lá bài lên trên.'),
    icon: '<rect x="14" y="20" width="44" height="62" rx="6" fill="#fff" stroke="#ccc" transform="rotate(-12 36 51)"/><rect x="40" y="16" width="44" height="62" rx="6" fill="#fff" stroke="#ccc" transform="rotate(10 62 47)"/><text x="64" y="58" font-size="30" text-anchor="middle" fill="#d02020" transform="rotate(10 62 47)">♥</text><text x="30" y="56" font-size="26" text-anchor="middle" fill="#1a1a1a" transform="rotate(-12 36 51)">♠</text>',
    init(k) {
      let S; const hist = []; let moves = 0, sel = null, done = false, lastTap = null;
      const deck = shuffle([...Array(52).keys()].map(i => ({ s: i % 4, r: (i >> 2) + 1, up: false })));
      S = { stock: [], waste: [], found: [[], [], [], []], tab: [[], [], [], [], [], [], []] };
      for (let c = 0; c < 7; c++) for (let j = 0; j <= c; j++) { const cd = deck.pop(); cd.up = j === c; S.tab[c].push(cd); }
      S.stock = deck;
      const box = k.add('div', 'soli'), tools = k.add('div', 'arcrow'); tools.innerHTML = `<button class="abtn" id="sUndo">↶ ${u('undo')}</button>`;
      const snap = () => { hist.push(JSON.stringify(S)); if (hist.length > 300) hist.shift(); };
      const canTab = (cd, col) => { const t = S.tab[col][S.tab[col].length - 1]; return t ? t.up && red(t) !== red(cd) && t.r === cd.r + 1 : cd.r === 13; };
      const canFound = cd => { const f = S.found[cd.s]; return f.length ? f[f.length - 1].r === cd.r - 1 : cd.r === 1; };
      const cardsOf = sl => sl.p === 'w' ? [S.waste[S.waste.length - 1]] : sl.p === 'f' ? [S.found[sl.i][S.found[sl.i].length - 1]] : S.tab[sl.i].slice(sl.j);
      const take = sl => { if (sl.p === 'w') S.waste.pop(); else if (sl.p === 'f') S.found[sl.i].pop(); else { S.tab[sl.i].splice(sl.j); const t = S.tab[sl.i][S.tab[sl.i].length - 1]; if (t && !t.up) t.up = true; } };
      const tryMove = (sl, dest) => {
        const cs = cardsOf(sl); if (!cs.length || !cs[0]) return false;
        if (dest.p === 'f') { if (cs.length !== 1 || !canFound(cs[0]) || sl.p === 'f') return false; snap(); take(sl); S.found[cs[0].s].push(cs[0]); }
        else { if (sl.p === 't' && sl.i === dest.i) return false; if (!canTab(cs[0], dest.i)) return false; snap(); take(sl); S.tab[dest.i].push(...cs); }
        moves++; beep(520, .04, 'triangle', .03); return true;
      };
      const autoUp = sl => { const cs = cardsOf(sl); return cs.length === 1 && cs[0] && canFound(cs[0]) && tryMove(sl, { p: 'f' }); };
      const won = () => S.found.every(f => f.length === 13);
      const finishAuto = () => {
        if (done || S.stock.length || S.waste.length || !S.tab.every(c => c.every(cd => cd.up))) return;
        const step = () => { for (let i = 0; i < 7; i++) { const c = S.tab[i]; if (c.length && canFound(c[c.length - 1])) { S.found[c[c.length - 1].s].push(c.pop()); moves++; render(); beep(600, .03, 'triangle', .02); return k.later(step, 70); } } check(); };
        step();
      };
      const check = () => { if (!done && won()) { done = true; render(); k.end(true, `${u('moves')} : ${moves}`, false, moves); } };
      const cw = () => Math.min(76, Math.floor((box.clientWidth - 12 - 6 * 6) / 7));
      const cardHTML = (cd, attrs, extra = '') => cd.up ? `<div class="cd${red(cd) ? ' r' : ''}${extra}" ${attrs}><span>${RK[cd.r]}${SU[cd.s]}</span><b>${SU[cd.s]}</b></div>` : `<div class="cd dn${extra}" ${attrs}></div>`;
      const render = () => {
        const w = cw(), h = Math.round(w * 1.42); box.style.setProperty('--cw', w + 'px'); box.style.setProperty('--ch', h + 'px');
        const isSel = (p, i, j) => sel && sel.p === p && sel.i === i && (p !== 't' || j >= sel.j);
        const top = `<div class="srow"><div class="slot" data-a="stock">${S.stock.length ? '<div class="cd dn"></div>' : '<i>↻</i>'}</div>
          <div class="slot">${S.waste.length ? cardHTML(S.waste[S.waste.length - 1], 'data-a="w"', isSel('w') ? ' sel' : '') : ''}</div><div class="slot sgap"></div>
          ${S.found.map((f, i) => `<div class="slot fd" data-a="f" data-i="${i}">${f.length ? cardHTML(f[f.length - 1], `data-a="f" data-i="${i}"`, isSel('f', i) ? ' sel' : '') : `<i>${SU[i]}</i>`}</div>`).join('')}</div>`;
        const tab = `<div class="srow stab">${S.tab.map((col, i) => { let y = 0; return `<div class="slot col" data-a="t" data-i="${i}" style="height:${h + col.reduce((a, cd, j) => a + (j < col.length - 1 ? (cd.up ? h * .28 : h * .14) : 0), 0)}px">${col.map((cd, j) => { const s = `<div class="pos" style="top:${y}px">${cardHTML(cd, `data-a="t" data-i="${i}" data-j="${j}"`, isSel('t', i, j) ? ' sel' : '')}</div>`; y += cd.up ? h * .28 : h * .14; return s; }).join('')}</div>`; }).join('')}</div>`;
        box.innerHTML = top + tab; k.stat(`${u('moves')} <b>${moves}</b>`); $('#sUndo').disabled = !hist.length;
      };
      box.onclick = e => {
        if (done) return;
        const el = e.target.closest('[data-a]'); if (!el) { sel = null; return render(); }
        const a = el.dataset.a, i = +el.dataset.i, j = el.dataset.j != null ? +el.dataset.j : null;
        if (a === 'stock') { snap(); if (S.stock.length) { const cd = S.stock.pop(); cd.up = true; S.waste.push(cd); } else { S.stock = S.waste.reverse().map(cd => ({ ...cd, up: false })); S.waste = []; } moves++; sel = null; beep(380, .03, 'square', .02); return render(); }
        const here = a === 'w' ? { p: 'w' } : a === 'f' ? { p: 'f', i } : { p: 't', i, j: j == null ? S.tab[i].length : j };
        const now = Date.now(), again = lastTap && lastTap.a === a && lastTap.i === i && lastTap.j === j && now - lastTap.t < 450; lastTap = { a, i, j, t: now };
        if (sel) {
          if (sel.p === here.p && sel.i === here.i && (here.p !== 't' || sel.j === here.j)) { const s = sel; sel = null; if (again || true) autoUp(s); render(); check(); finishAuto(); return; }
          const dest = here.p === 'f' ? { p: 'f' } : here.p === 't' ? { p: 't', i } : null;
          if (dest && tryMove(sel, dest)) { sel = null; render(); check(); finishAuto(); return; }
        }
        sel = null;
        if (here.p === 'w' && S.waste.length) sel = here;
        else if (here.p === 'f' && S.found[i].length) sel = here;
        else if (here.p === 't' && j != null && S.tab[i][j] && S.tab[i][j].up) sel = here;
        if (sel && again) { if (autoUp(sel)) sel = null; }
        render(); check(); finishAuto();
      };
      $('#sUndo').onclick = () => { if (!hist.length || done) return; click(); S = JSON.parse(hist.pop()); moves++; sel = null; render(); };
      k.onResize(render);
      render();
    } });

  // ================= Tri des couleurs =================
  const WCOL = ['#e8403a', '#3a8ae8', '#f6c82a', '#3ac860', '#a85ae8', '#f68a2a', '#e86ab8', '#3ad0d0', '#8a5a3a', '#c8e83a', '#ffffff', '#5a5a6a'];
  add({ id: 'water', c: ['#c86ae8', '#6a2ab0'], name: T('Tri des couleurs', 'Colour Sort', 'Phân loại màu'), best: 'high', fmt: v => `${u('level')} ${v} ✔`,
    help: T('Touche un tube, puis un autre pour y verser la couleur du dessus. On ne verse que sur la même couleur ou dans un tube vide. Chaque tube doit finir d’une seule couleur.', 'Tap a tube, then another to pour the top colour into it. You can only pour onto the same colour or into an empty tube. Each tube must end up a single colour.', 'Chạm một ống, rồi chạm ống khác để rót màu trên cùng sang. Chỉ rót được lên cùng màu hoặc vào ống rỗng. Mỗi ống phải chỉ còn một màu.'),
    icon: '<g stroke="#fff" stroke-width="3" fill="none"><path d="M20 14v62a10 10 0 0 0 20 0V14"/><path d="M60 14v62a10 10 0 0 0 20 0V14"/></g><path d="M22 52h16v24a8 8 0 0 1-16 0z" fill="#f6c82a"/><path d="M22 34h16v18H22z" fill="#e8403a"/><path d="M62 58h16v18a8 8 0 0 1-16 0z" fill="#3a8ae8"/><path d="M62 40h16v18H62z" fill="#f6c82a"/><circle cx="74" cy="10" r="4" fill="#3a8ae8"/>',
    init(k) {
      const lvl = store.get('mt-arc-water-lv', 1), nC = Math.min(3 + Math.floor((lvl - 1) / 2), 11), CAP = 4;
      // Vérifie (recherche en profondeur bornée) qu'une solution existe, pour ne jamais donner un niveau impossible.
      const solvable = start => { const key = s => s.map(t => t.join('')).sort().join('/'), seen = new Set(), stack = [start]; let n = 0;
        while (stack.length) { const s = stack.pop(); if (s.every(t => !t.length || (t.length === CAP && t.every(v => v === t[0])))) return true; if (++n > 40000) return true;
          for (let a = 0; a < s.length; a++) for (let b = 0; b < s.length; b++) { const A = s[a], B = s[b]; if (a === b || !A.length || B.length >= CAP) continue; const c = A[A.length - 1];
            if (B.length ? B[B.length - 1] !== c : A.every(v => v === c)) continue;
            const x = s.map(t => t.slice()); while (x[a].length && x[a][x[a].length - 1] === c && x[b].length < CAP) x[b].push(x[a].pop()); const kx = key(x); if (!seen.has(kx)) { seen.add(kx); stack.push(x); } } }
        return false; };
      let tubes; for (let tries = 0; tries < 30; tries++) { do { const balls = shuffle([].concat(...[...Array(nC).keys()].map(c => Array(CAP).fill(c)))); tubes = [...Array(nC)].map((_, i) => balls.slice(i * CAP, i * CAP + CAP)); } while (tubes.some(t => t.every(v => v === t[0])));
        tubes.push([], []); if (solvable(tubes)) break; }
      let sel = -1, moves = 0; const hist = [];
      const box = k.add('div', 'csort'), tools = k.add('div', 'arcrow'); tools.innerHTML = `<button class="abtn" id="wUndo">↶ ${u('undo')}</button>`;
      const solved = () => tubes.every(t => !t.length || (t.length === CAP && t.every(v => v === t[0])));
      const render = () => { box.innerHTML = tubes.map((t, i) => `<button class="ctube${i === sel ? ' up' : ''}" data-i="${i}">${t.map(c => `<i style="background:${WCOL[c]}"></i>`).join('')}</button>`).join('');
        k.stat(`${u('level')} <b>${lvl}</b> · ${u('moves')} <b>${moves}</b>`); $('#wUndo').disabled = !hist.length; };
      box.onclick = e => { const b = e.target.closest('[data-i]'); if (!b) return; const i = +b.dataset.i;
        if (sel < 0) { if (tubes[i].length) { sel = i; beep(500, .03, 'sine', .03); } return render(); }
        if (sel === i) { sel = -1; return render(); }
        const a = tubes[sel], d = tubes[i], col = a[a.length - 1];
        if (d.length < CAP && (!d.length || d[d.length - 1] === col)) {
          hist.push(JSON.stringify(tubes)); while (a.length && a[a.length - 1] === col && d.length < CAP) d.push(a.pop()); moves++; beep(360, .08, 'sine', .04);
          sel = -1; render();
          if (solved()) { store.set('mt-arc-water-lv', lvl + 1); k.high(lvl); k.end(true, `${u('level')} ${lvl} ✔`, false, null, u('next')); }
        } else { sel = i < tubes.length && tubes[i].length ? i : -1; beep(150, .06, 'square', .02); render(); } };
      $('#wUndo').onclick = () => { if (!hist.length) return; click(); tubes = JSON.parse(hist.pop()); sel = -1; render(); };
      render();
    } });

  // ================= Pendu =================
  const HW = {
    fr: [['ÉRABLE', 'Arbre'], ['BOULEAU', 'Arbre'], ['CARIBOU', 'Animal'], ['CASTOR', 'Animal'], ['PINGOUIN', 'Animal'], ['TORTUE', 'Animal'], ['GIRAFE', 'Animal'], ['POUTINE', 'Plat'], ['TOURTIÈRE', 'Plat'], ['CROISSANT', 'Plat'], ['ANANAS', 'Fruit'], ['FRAMBOISE', 'Fruit'], ['MANGOUSTAN', 'Fruit'], ['MONTRÉAL', 'Ville'], ['RIMOUSKI', 'Ville'], ['GASPÉSIE', 'Région'], ['TOBOGGAN', 'Hiver'], ['RAQUETTES', 'Hiver'], ['BIBLIOTHÈQUE', 'Lieu'], ['PHARE', 'Lieu'], ['GUITARE', 'Musique'], ['VIOLONCELLE', 'Musique'], ['ASTRONAUTE', 'Métier'], ['BOULANGÈRE', 'Métier'], ['ARC-EN-CIEL', 'Ciel'], ['ÉTOILE FILANTE', 'Ciel']],
    en: [['MAPLE', 'Tree'], ['BIRCH', 'Tree'], ['CARIBOU', 'Animal'], ['BEAVER', 'Animal'], ['PENGUIN', 'Animal'], ['TURTLE', 'Animal'], ['GIRAFFE', 'Animal'], ['PANCAKE', 'Food'], ['SANDWICH', 'Food'], ['PINEAPPLE', 'Fruit'], ['RASPBERRY', 'Fruit'], ['WATERMELON', 'Fruit'], ['TORONTO', 'City'], ['VANCOUVER', 'City'], ['SNOWSHOE', 'Winter'], ['TOBOGGAN', 'Winter'], ['LIBRARY', 'Place'], ['LIGHTHOUSE', 'Place'], ['GUITAR', 'Music'], ['TRUMPET', 'Music'], ['ASTRONAUT', 'Job'], ['FIREFIGHTER', 'Job'], ['RAINBOW', 'Sky'], ['SHOOTING STAR', 'Sky'], ['VOLCANO', 'Nature'], ['WATERFALL', 'Nature']],
    vi: [['PHỞ BÒ', 'Món ăn'], ['BÁNH CHƯNG', 'Món ăn'], ['BÁNH MÌ', 'Món ăn'], ['GỎI CUỐN', 'Món ăn'], ['ÁO DÀI', 'Trang phục'], ['NÓN LÁ', 'Trang phục'], ['HOA SEN', 'Loài hoa'], ['HOA MAI', 'Loài hoa'], ['CON TRÂU', 'Con vật'], ['CHIM CÔNG', 'Con vật'], ['CON VOI', 'Con vật'], ['SẦU RIÊNG', 'Trái cây'], ['CHÔM CHÔM', 'Trái cây'], ['MĂNG CỤT', 'Trái cây'], ['HÀ NỘI', 'Thành phố'], ['ĐÀ LẠT', 'Thành phố'], ['HỘI AN', 'Thành phố'], ['HẠ LONG', 'Danh thắng'], ['ĐÀN BẦU', 'Nhạc cụ'], ['ĐÀN TRANH', 'Nhạc cụ'], ['MÚA RỐI NƯỚC', 'Nghệ thuật'], ['TẾT TRUNG THU', 'Lễ hội'], ['ĐÈN LỒNG', 'Lễ hội'], ['CẦU VỒNG', 'Bầu trời'], ['SAO BĂNG', 'Bầu trời']]
  };
  add({ id: 'hang', c: ['#f6a05a', '#d0562a'], name: T('Le Pendu', 'Hangman', 'Đoán chữ'), best: 'high', fmt: v => `${v} 🔥`,
    help: T('Devine le mot lettre par lettre. Chaque erreur fait s’envoler un des sept ballons : quand il n’en reste plus, c’est perdu. Les accents ne comptent pas : E trouve aussi É et È.', 'Guess the word letter by letter. Each mistake sends one of the seven balloons away: when none is left, you lose. Accents don’t count.', 'Đoán từng chữ cái của từ. Mỗi lần sai, một trong bảy quả bóng bay mất; hết bóng là thua. Không cần gõ dấu: A cũng tìm ra Á, Â, Ă…'),
    icon: '<path d="M18 88h40M30 88V14h36v12" stroke="#5a3a1a" stroke-width="6" stroke-linecap="round" fill="none"/><circle cx="66" cy="36" r="9" stroke="#1a1a1a" stroke-width="4" fill="#fff"/><path d="M66 45v20M66 52l-10 8M66 52l10 8M66 65l-8 14M66 65l8 14" stroke="#1a1a1a" stroke-width="4" stroke-linecap="round"/>',
    init(k) {
      const list = HW[lang()] || HW.fr, [word, cat] = list[rnd(list.length)], base = norm(word);
      const got = new Set(), bad = new Set(); let over = false; const streak = store.get('mt-arc-hang-s', 0);
      const box = k.add('div', 'hang'), kb = k.add('div', 'kb');
      const parts = ['<circle cx="120" cy="58" r="14"/>', '<path d="M120 72v38"/>', '<path d="M120 82l-18 16"/>', '<path d="M120 82l18 16"/>', '<path d="M120 110l-16 26"/>', '<path d="M120 110l16 26"/>', '<path d="M112 54l4 4m0-4l-4 4M124 54l4 4m0-4l-4 4"/>'];
      // Sept ballons soulèvent le petit bonhomme : à chaque erreur, un ballon s’envole et il redescend.
      const CB = ['#ff5a4a', '#ffc62e', '#3f93ff', '#4fc868', '#ff7ac0', '#a765f0', '#ff9a3a'], BX = [27, 34, 41, 48, 55, 62, 69], BY = [16, 6, 13, 2, 13, 6, 16];
      const ciel = () => { const n = bad.size, h = 34 - n * 4.6, av = window.Ames && Ames.vignette ? Ames.vignette('minh', over ? (n >= 7 ? 'surprise' : 'joie') : n > 4 ? 'surprise' : n ? 'neutre' : 'joie', 78) : '';
        return `<div class="h3"><img src="decors3d/pieces/nuage.webp" style="left:4%;top:8%;width:22%" alt=""><img src="decors3d/pieces/nuage.webp" style="right:3%;top:24%;width:18%" alt=""><img src="decors3d/pieces/arbre.webp" style="left:3%;bottom:12%;width:18%" alt=""><img src="decors3d/pieces/arbre.webp" style="right:5%;bottom:16%;width:13%" alt=""><svg viewBox="0 0 300 200" style="position:absolute;inset:0;width:100%;height:100%">${CB.map((c, i) => i < n ? '' : `<path d="M${(BX[i] - 24 + 25.5) * 3} ${(BY[i] + 27 + n * 4) * 2}Q${150} ${(BY[i] + 40 + n * 4) * 2} 150 ${200 - (h + 20) * 2}" stroke="#fff" stroke-width="1.6" fill="none"/>`).join('')}</svg>${CB.map((c, i) => `<span class="blon${i < n ? ' parti' : ''}" style="position:absolute;left:${BX[i] - 7}%;top:${BY[i] + (i < n ? 0 : n * 4)}%;animation-delay:-${i * .4}s;--k:${c}"></span>`).join('')}<div class="her" style="left:50%;bottom:${h}%;transform:translateX(-50%)">${av}</div></div>`; };
      const render = () => {
        const shown = [...word].map((ch, i) => /[A-ZÀ-ỹĐ]/i.test(norm(ch)) && /[A-Z]/.test(base[i]) ? (got.has(base[i]) || over ? `<i class="${got.has(base[i]) ? '' : 'miss'}">${ch}</i>` : '<i>&nbsp;</i>') : ch === ' ' ? '<b></b>' : `<u>${ch}</u>`).join('');
        box.innerHTML = `${ciel()}
          <p class="hcat">${esc(cat)}</p><div class="hword">${shown}</div>`;
        kb.innerHTML = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].map(L => `<button data-l="${L}" ${got.has(L) || bad.has(L) || over ? 'disabled' : ''} class="${got.has(L) ? 'ok' : bad.has(L) ? 'no' : ''}">${L}</button>`).join('');
        k.stat(`${u('errors')} <b>${bad.size}/7</b>`); k.side(`${u('streak')} <b>${store.get('mt-arc-hang-s', 0)}</b>`);
      };
      const guess = L => {
        if (over || got.has(L) || bad.has(L)) return;
        if (base.includes(L)) { got.add(L); beep(620, .05, 'triangle', .03); } else { bad.add(L); beep(160, .15, 'sawtooth', .04); }
        const win = [...base].every(c => !/[A-Z]/.test(c) || got.has(c));
        if (win || bad.size >= 7) { over = true; const s = win ? streak + 1 : 0; store.set('mt-arc-hang-s', s); if (win) k.high(s); render(); k.end(win, win ? `${word} · ${u('streak')} ${s}` : word); } else render();
      };
      kb.onclick = e => { const b = e.target.closest('[data-l]'); if (b) guess(b.dataset.l); };
      k.key(e => { const L = norm(e.key); if (/^[A-Z]$/.test(L)) guess(L); });
      render();
    } });

  // ================= Simon =================
  add({ id: 'simon', c: ['#f6d02a', '#3ac860'], name: T('Mémoire des couleurs', 'Colour Memory', 'Nhớ màu'), best: 'high',
    help: T('Regarde et écoute la suite de couleurs, puis reproduis-la. Elle s’allonge d’une couleur à chaque tour.', 'Watch and listen to the colour sequence, then repeat it. It grows by one colour every round.', 'Xem và nghe chuỗi màu, rồi bấm lại đúng thứ tự. Mỗi lượt chuỗi dài thêm một màu.'),
    icon: '<circle cx="50" cy="50" r="42" fill="#1a1a2a"/><path d="M50 12a38 38 0 0 1 38 38H58a8 8 0 0 0-8-8z" fill="#e8403a"/><path d="M88 50a38 38 0 0 1-38 38V58a8 8 0 0 0 8-8z" fill="#3a8ae8"/><path d="M50 88a38 38 0 0 1-38-38h30a8 8 0 0 0 8 8z" fill="#f6d02a"/><path d="M12 50a38 38 0 0 1 38-38v30a8 8 0 0 0-8 8z" fill="#3ac860"/>',
    init(k) {
      const F = [392, 330, 262, 196]; let seq = [], pos = 0, busy = true, over = false;
      const box = k.add('div', 'asimon'); box.innerHTML = [0, 1, 2, 3].map(i => `<button data-i="${i}" class="s${i}"></button>`).join('') + `<button class="mid" id="smid">${u('start')}</button>`;
      const pads = [...box.querySelectorAll('[data-i]')];
      const flash = (i, d = 380) => { pads[i].classList.add('on'); beep(F[i], d / 1000, 'triangle', .07); k.later(() => pads[i].classList.remove('on'), d - 60); };
      const show = () => { busy = true; pos = 0; seq.push(rnd(4)); $('#smid').textContent = seq.length; k.stat(`${u('score')} <b>${seq.length - 1}</b>`);
        const sp = Math.max(260, 560 - seq.length * 18); seq.forEach((c, n) => k.later(() => flash(c, sp - 60), 500 + n * sp)); k.later(() => { busy = false; }, 500 + seq.length * sp); };
      box.onclick = e => { const b = e.target.closest('button'); if (!b) return;
        if (b.id === 'smid') { if (!seq.length && !over) show(); return; }
        if (busy || over || !seq.length) return; const i = +b.dataset.i; flash(i, 220);
        if (i !== seq[pos]) { over = true; beep(100, .6, 'sawtooth', .08); return k.end(false, `${u('score')} : ${seq.length - 1}`); }
        if (++pos === seq.length) { k.high(seq.length); busy = true; k.later(show, 700); } };
      k.stat(`${u('score')} <b>0</b>`);
    } });

  // ================= Taquin =================
  add({ id: 'taquin', c: ['#e8a06a', '#a05a2a'], name: T('Taquin', 'Sliding Puzzle', 'Xếp số'), best: 'low', levels: true,
    help: T('Remets les nombres dans l’ordre en faisant glisser les tuiles vers la case vide. Touche une tuile de la même ligne ou colonne que la case vide.', 'Put the numbers back in order by sliding tiles into the empty space. Tap a tile in the same row or column as the gap.', 'Sắp lại các số theo thứ tự bằng cách trượt ô vào chỗ trống. Chạm một ô cùng hàng hoặc cùng cột với ô trống.'),
    icon: '<rect x="8" y="8" width="84" height="84" rx="8" fill="#6a3a1a"/><g fill="#f2d2a2">' + [0, 1, 2].map(r => [0, 1, 2].map(c => r === 2 && c === 2 ? '' : `<rect x="${12 + c * 27}" y="${12 + r * 27}" width="24" height="24" rx="4"/>`).join('')).join('') + '</g><g font-size="15" font-weight="800" text-anchor="middle" fill="#6a3a1a">' + [1, 2, 3, 4, 5, 6, 7, 8].map((n, i) => `<text x="${24 + (i % 3) * 27}" y="${30 + Math.floor(i / 3) * 27}">${n}</text>`).join('') + '</g>',
    init(k) {
      const N = [3, 4, 5][k.level()]; let g = [...Array(N * N).keys()].map(i => (i + 1) % (N * N)), moves = 0, done = false; const t0 = Date.now();
      let e = N * N - 1, prev = -1; for (let n = 0; n < N * N * 40; n++) { const opts = [e - N, e + N, e % N ? e - 1 : -1, e % N < N - 1 ? e + 1 : -1].filter(i => i >= 0 && i < N * N && i !== prev); const i = opts[rnd(opts.length)]; [g[e], g[i]] = [g[i], g[e]]; prev = e; e = i; }
      const box = k.add('div', 'taquin'); box.style.setProperty('--n', N);
      const render = () => { box.innerHTML = g.map((v, i) => `<button data-i="${i}" class="${v ? (v === i + 1 ? 'ok' : '') : 'tgap'}">${v || ''}</button>`).join(''); k.stat(`${u('moves')} <b>${moves}</b>`); };
      const tap = i => {
        if (done) return; const z = g.indexOf(0), zr = z / N | 0, zc = z % N, r = i / N | 0, c = i % N; if (i === z || (r !== zr && c !== zc)) return;
        const st = r === zr ? (c > zc ? 1 : -1) : (r > zr ? N : -N); for (let p = z; p !== i; p += st) { [g[p], g[p + st]] = [g[p + st], g[p]]; moves++; }
        beep(420, .03, 'triangle', .03); render();
        if (g.every((v, n) => v === (n + 1) % (N * N))) { done = true; k.end(true, `${u('moves')} : ${moves} · ${fmtT(Math.round((Date.now() - t0) / 1000))}`, false, moves); }
      };
      box.onclick = ev => { const b = ev.target.closest('[data-i]'); if (b) tap(+b.dataset.i); };
      k.key(ev => { const z = g.indexOf(0), d = { ArrowLeft: 1, ArrowRight: -1, ArrowUp: N, ArrowDown: -N }[ev.key]; if (d == null) return; ev.preventDefault(); const t = z + d; if (t < 0 || t >= N * N || (Math.abs(d) === 1 && (t / N | 0) !== (z / N | 0))) return; tap(t); });
      render();
    } });

  // ================= Memory =================
  const EMO = ['🍉', '🍓', '🥭', '🍍', '🥥', '🍒', '🐼', '🦊', '🐢', '🐙', '🦋', '🌸', '🏮', '🎐', '🪁', '⛵', '🌙', '⭐'];
  add({ id: 'memory', c: ['#ff8ab0', '#d03a7a'], name: T('Paires', 'Pairs', 'Lật hình'), best: 'low', levels: true, duo: true, net: true, nets: ['🔵', '🔴'],
    help: T('Retourne deux cartes à la fois et retrouve toutes les paires avec le moins de coups possible.', 'Turn over two cards at a time and find all the pairs in as few moves as possible.', 'Lật hai lá mỗi lượt và tìm hết các cặp giống nhau với ít lượt nhất.'),
    icon: '<rect x="10" y="12" width="36" height="48" rx="6" fill="#fff"/><text x="28" y="44" font-size="22" text-anchor="middle">🍓</text><rect x="54" y="12" width="36" height="48" rx="6" fill="#fff"/><text x="72" y="44" font-size="22" text-anchor="middle">🍓</text><rect x="32" y="50" width="36" height="44" rx="6" fill="#7a2a5a" stroke="#fff" stroke-width="2"/><text x="50" y="79" font-size="18" text-anchor="middle" fill="#fff">?</text>',
    init(k) {
      const P = [6, 8, 12][k.level()], cards = k.shuffle(k.shuffle(EMO.slice()).slice(0, P).flatMap(e => [e, e])); const st = cards.map(() => 0);
      let open = [], moves = 0, lock = false, turn = 1; const duo = k.duo(), sc = [0, 0, 0], PN = p => (p === 1 ? '🔵 ' : '🔴 ') + u(p === 1 ? 'p1' : 'p2');
      const box = k.add('div', 'memory'); box.style.setProperty('--n', P > 8 ? 6 : 4);
      const render = () => { box.innerHTML = cards.map((e, i) => `<button data-i="${i}" class="${st[i] ? 'up' : ''}${st[i] === 2 ? ' got' : ''}"><span>${emo(e)}</span></button>`).join(''); k.stat(duo ? `🔵 <b>${sc[1]}</b> – <b>${sc[2]}</b> 🔴 · ${u('turnOf', { x: PN(turn) })}` : `${u('moves')} <b>${moves}</b>`); };
      box.onclick = ev => { const b = ev.target.closest('[data-i]'); if (!b || lock) return; const i = +b.dataset.i; if (st[i]) return;
        st[i] = 1; open.push(i); beep(500, .03, 'sine', .03); render();
        if (open.length === 2) { moves++; const [a, c] = open; open = []; if (!duo) k.stat(`${u('moves')} <b>${moves}</b>`);
          if (cards[a] === cards[c]) { st[a] = st[c] = 2; if (duo) sc[turn]++; beep(780, .08, 'triangle', .04); render();
            if (st.every(v => v === 2)) { if (duo) k.end(sc[1] !== sc[2] ? true : null, sc[1] !== sc[2] ? `${u('winsP', { x: PN(sc[1] > sc[2] ? 1 : 2) })} (${sc[1]}–${sc[2]})` : u('draw')); else k.end(true, `${u('moves')} : ${moves}`, false, moves); } }
          else { lock = true; k.later(() => { st[a] = st[c] = 0; lock = false; if (duo) turn = 3 - turn; render(); }, duo ? 1000 : 750); } } };
      render(); k.relay(() => turn, () => !lock);
    } });

  // ================= Reversi =================
  const RW = [[100, -20, 10, 5, 5, 10, -20, 100], [-20, -50, -2, -2, -2, -2, -50, -20], [10, -2, 1, 1, 1, 1, -2, 10], [5, -2, 1, 0, 0, 1, -2, 5], [5, -2, 1, 0, 0, 1, -2, 5], [10, -2, 1, 1, 1, 1, -2, 10], [-20, -50, -2, -2, -2, -2, -50, -20], [100, -20, 10, 5, 5, 10, -20, 100]];
  const rvFlips = (b, r, c, p) => { if (b[r][c]) return []; const o = 3 - p, out = [];
    for (const [dr, dc] of [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]]) { const line = []; let rr = r + dr, cc = c + dc; while (rr >= 0 && rr < 8 && cc >= 0 && cc < 8 && b[rr][cc] === o) { line.push([rr, cc]); rr += dr; cc += dc; } if (line.length && rr >= 0 && rr < 8 && cc >= 0 && cc < 8 && b[rr][cc] === p) out.push(...line); }
    return out; };
  const rvMoves = (b, p) => { const m = []; for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) { const f = rvFlips(b, r, c, p); if (f.length) m.push([r, c, f]); } return m; };
  const rvScore = (b, p) => { let s = 0; for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) if (b[r][c]) s += (b[r][c] === p ? 1 : -1) * RW[r][c]; return s + 3 * (rvMoves(b, p).length - rvMoves(b, 3 - p).length); };
  add({ id: 'reversi', c: ['#3ab87a', '#0e5a3a'], name: T('Othello', 'Reversi', 'Cờ lật'), levels: true, duo: true, net: true, nets: ['⚫', '⚪'],
    help: T('Toi : noirs. Pose un pion pour encadrer des pions blancs en ligne : ils deviennent noirs. Les points montrent où tu peux jouer. Celui qui a le plus de pions à la fin gagne.', 'You: black. Place a disc so that white discs are trapped in a line: they turn black. Dots show where you can play. Most discs at the end wins.', 'Bạn: quân đen. Đặt quân sao cho kẹp được quân trắng thành hàng: chúng sẽ lật thành đen. Dấu chấm cho biết nơi có thể đi. Cuối ván ai nhiều quân hơn sẽ thắng.'),
    icon: '<rect x="8" y="8" width="84" height="84" rx="8" fill="#1a8a5a"/><path d="M36 8v84M64 8v84M8 36h84M8 64h84" stroke="#0e5a3a" stroke-width="2"/><circle cx="36" cy="36" r="11" fill="#fff"/><circle cx="64" cy="36" r="11" fill="#111"/><circle cx="36" cy="64" r="11" fill="#111"/><circle cx="64" cy="64" r="11" fill="#fff"/>',
    init(k) {
      const b = Array.from({ length: 8 }, () => Array(8).fill(0)); b[3][3] = b[4][4] = 2; b[3][4] = b[4][3] = 1;
      let turn = 1, over = false, last = null; const lvl = k.level(), duo = k.duo(), PN = p => (p === 1 ? '⚫ ' : '⚪ ') + u(p === 1 ? 'p1' : 'p2'); const box = k.add('div', 'reversi');
      const count = p => b.flat().filter(v => v === p).length;
      const render = () => { const mv = (duo || turn === 1) && !over ? rvMoves(b, turn) : [];
        box.innerHTML = b.map((row, r) => row.map((v, c) => `<button data-r="${r}" data-c="${c}">${v ? `<i class="p${v}${last && last[0] === r && last[1] === c ? ' last' : ''}"></i>` : mv.some(m => m[0] === r && m[1] === c) ? '<em></em>' : ''}</button>`).join('')).join('');
        k.stat(`⚫ <b>${count(1)}</b> · ⚪ <b>${count(2)}</b>`); k.side(over ? '' : duo ? u('turnOf', { x: PN(turn) }) : turn === 1 ? u('yourTurn') : u('thinking')); };
      const apply = (r, c, f, p) => { b[r][c] = p; f.forEach(([rr, cc]) => { b[rr][cc] = p; }); last = [r, c]; beep(p === 1 ? 340 : 280, .05, 'triangle', .04); };
      const endCheck = () => { if (!rvMoves(b, 1).length && !rvMoves(b, 2).length) { over = true; render(); const a = count(1), z = count(2); if (duo && a !== z) { k.end(true, `${u('winsP', { x: PN(a > z ? 1 : 2) })} (${a}–${z})`); return true; } k.end(a > z ? true : a < z ? false : null, `⚫ ${a} · ⚪ ${z}`); return true; } return false; };
      const cpu = () => {
        const mv = rvMoves(b, 2); if (!mv.length) { turn = 1; k.toast(u('pass', { x: u('cpu') })); render(); return endCheck(); }
        let best = mv[0], bv = -Infinity;
        for (const m of mv) { const cp = b.map(r => r.slice()); cp[m[0]][m[1]] = 2; m[2].forEach(([rr, cc]) => { cp[rr][cc] = 2; });
          let v = lvl === 0 ? m[2].length + Math.random() * 3 : rvScore(cp, 2);
          if (lvl === 2) { const opp = rvMoves(cp, 1); let worst = Infinity; for (const o of opp) { const c2 = cp.map(r => r.slice()); c2[o[0]][o[1]] = 1; o[2].forEach(([rr, cc]) => { c2[rr][cc] = 1; }); worst = Math.min(worst, rvScore(c2, 2)); } if (opp.length) v = worst; }
          if (v > bv) { bv = v; best = m; } }
        apply(best[0], best[1], best[2], 2); turn = 1; render();
        if (endCheck()) return; if (!rvMoves(b, 1).length) { k.toast(u('pass', { x: u('you') })); turn = 2; render(); k.later(cpu, 600); }
      };
      box.onclick = e => { const bt = e.target.closest('[data-r]');
        if (duo) { if (!bt || over) return; const r = +bt.dataset.r, c = +bt.dataset.c, f = rvFlips(b, r, c, turn); if (!f.length) return; apply(r, c, f, turn); if (endCheck()) return;
          if (rvMoves(b, 3 - turn).length) turn = 3 - turn; else k.toast(u('pass', { x: PN(3 - turn) })); render(); return; }
        if (!bt || over || turn !== 1) return; const r = +bt.dataset.r, c = +bt.dataset.c, f = rvFlips(b, r, c, 1); if (!f.length) return;
        apply(r, c, f, 1); turn = 2; render(); if (endCheck()) return; k.later(cpu, 450); };
      render(); k.relay(() => turn);
    } });

  // ================= Blocs =================
  const SH = [[[0, 0]], [[0, 0], [0, 1]], [[0, 0], [1, 0]], [[0, 0], [0, 1], [0, 2]], [[0, 0], [1, 0], [2, 0]], [[0, 0], [0, 1], [0, 2], [0, 3]], [[0, 0], [1, 0], [2, 0], [3, 0]], [[0, 0], [0, 1], [0, 2], [0, 3], [0, 4]], [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0]],
    [[0, 0], [0, 1], [1, 0], [1, 1]], [[0, 0], [0, 1], [0, 2], [1, 0], [1, 1], [1, 2], [2, 0], [2, 1], [2, 2]], [[0, 0], [1, 0], [1, 1]], [[0, 1], [1, 0], [1, 1]], [[0, 0], [0, 1], [1, 0]], [[0, 0], [0, 1], [1, 1]],
    [[0, 0], [1, 0], [2, 0], [2, 1], [2, 2]], [[0, 2], [1, 2], [2, 0], [2, 1], [2, 2]], [[0, 0], [0, 1], [0, 2], [1, 0], [2, 0]], [[0, 0], [0, 1], [0, 2], [1, 2], [2, 2]], [[0, 0], [0, 1], [0, 2], [1, 1]], [[0, 1], [1, 0], [1, 1], [1, 2]]];
  const BCOL = ['#f6c82a', '#3ac8e8', '#e8603a', '#7ae84a', '#c86ae8', '#f68ab0', '#4a7ae8'];
  add({ id: 'blocks', c: ['#ffb02a', '#e8503a'], name: T('Blocs', 'Blocks', 'Xếp khối'), best: 'high',
    help: T('Fais glisser une pièce du bas jusqu’à la grille (l’aperçu montre où elle se pose). Tu peux aussi toucher une pièce, puis la case où la poser. Complète des lignes ou des colonnes pour les effacer ; la partie s’arrête quand plus aucune pièce ne rentre.', 'Drag a piece from below onto the grid (the preview shows where it lands). You can also tap a piece, then the square where it should go. Complete rows or columns to clear them; the game ends when no piece fits any more.', 'Kéo một khối từ bên dưới lên bảng (hình mờ cho biết chỗ khối sẽ nằm). Bạn cũng có thể chạm vào khối, rồi chạm ô muốn đặt. Lấp đầy hàng hoặc cột để xóa; ván kết thúc khi không còn khối nào vừa.'),
    icon: '<rect x="8" y="8" width="84" height="84" rx="8" fill="#3a2a6a"/><g stroke="#2a1a4a" stroke-width="2"><rect x="14" y="14" width="22" height="22" fill="#f6c82a"/><rect x="36" y="14" width="22" height="22" fill="#f6c82a"/><rect x="14" y="36" width="22" height="22" fill="#f6c82a"/><rect x="58" y="58" width="22" height="22" fill="#e8603a"/><rect x="36" y="58" width="22" height="22" fill="#e8603a"/><rect x="58" y="36" width="22" height="22" fill="#3ac8e8"/></g>',
    init(k) {
      const N = 8, GAP = 3, PAD = 6, g = Array(N * N).fill(0); let tray = [], sel = -1, score = 0, over = false, ghost = null, drag = null;
      const box = k.add('div', 'blocks'), tr = k.add('div', 'btray');
      box.innerHTML = g.map((_, i) => `<button data-i="${i}"></button>`).join(''); const cellEls = [...box.children];
      const deal = () => { for (let t = 0; t < 40; t++) { tray = [0, 1, 2].map(() => ({ s: SH[rnd(SH.length)], c: 1 + rnd(BCOL.length) })); if (anyFit()) break; } sel = 0; };
      const dims = s => [Math.max(...s.map(p => p[0])) + 1, Math.max(...s.map(p => p[1])) + 1];
      const at = (s, r0, c0) => s.map(([pr, pc]) => [r0 + pr, c0 + pc]);
      const ok = cs => cs.every(([r, c]) => r >= 0 && r < N && c >= 0 && c < N && !g[r * N + c]);
      const canFit = s => { for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (ok(at(s, r, c))) return true; return false; };
      const anyFit = () => tray.some(t => t && canFit(t.s));
      const fullLines = cells => { const tmp = g.slice(), out = new Set(); out.n = 0; cells.forEach(([r, c]) => { tmp[r * N + c] = 1; });
        for (let r = 0; r < N; r++) if ([...Array(N).keys()].every(c => tmp[r * N + c])) { out.n++; for (let c = 0; c < N; c++) out.add(r * N + c); }
        for (let c = 0; c < N; c++) if ([...Array(N).keys()].every(r => tmp[r * N + c])) { out.n++; for (let r = 0; r < N; r++) out.add(r * N + c); }
        return out; };
      // Dessine la grille, l'aperçu de la pièce (vert si elle rentre, rouge sinon) et les lignes qui vont disparaître.
      const paint = () => { const gs = ghost ? new Set(ghost.cells.map(([r, c]) => r * N + c)) : null;
        cellEls.forEach((el, i) => { const v = g[i], gh = gs && gs.has(i);
          el.className = (v ? 'f' : '') + (gh ? (ghost.ok ? ' bgh' : ' bgx') : '') + (ghost && ghost.ok && ghost.lines.has(i) ? ' bln' : '');
          el.style.setProperty('--b', v ? BCOL[v - 1] : gh && ghost.ok ? BCOL[ghost.c - 1] : 'transparent'); }); };
      const setGhost = (t, r0, c0) => { if (!t) ghost = null; else { const cells = at(t.s, r0, c0).filter(([r, c]) => r >= 0 && r < N && c >= 0 && c < N), good = ok(at(t.s, r0, c0)); ghost = { cells, ok: good, c: t.c, lines: good ? fullLines(cells) : new Set() }; } paint(); };
      const renderTray = () => {
        tr.innerHTML = tray.map((t, n) => { if (!t) return '<div class="bp empty"></div>'; const [R, C] = dims(t.s);
          return `<div class="bp${n === sel ? ' on' : ''}${canFit(t.s) ? '' : ' no'}" data-n="${n}" style="grid-template-columns:repeat(${C},var(--pc));grid-template-rows:repeat(${R},var(--pc))">${t.s.map(([r, c]) => `<i style="grid-row:${r + 1};grid-column:${c + 1};background:${BCOL[t.c - 1]}"></i>`).join('')}</div>`; }).join('');
        k.stat(`${u('score')} <b>${score}</b>`); k.high(score);
      };
      const place = (n, r0, c0) => {
        const t = tray[n]; if (over || !t) return false; const cells = at(t.s, r0, c0);
        if (!ok(cells)) { beep(140, .08, 'square', .03); ghost = null; paint(); return false; }
        const lines = fullLines(cells); cells.forEach(([r, c]) => { g[r * N + c] = t.c; }); score += t.s.length; tray[n] = null;
        lines.forEach(i => { g[i] = 0; });
        const nl = lines.n; if (nl) { score += nl * 10 * nl; beep(880, .12, 'triangle', .05); } else beep(440, .04, 'triangle', .03);
        if (tray.every(x => !x)) deal(); else sel = tray.findIndex(Boolean);
        ghost = null; paint(); if (nl) lines.forEach(i => cellEls[i].classList.add('clr')); renderTray();
        if (!anyFit()) { over = true; k.later(() => k.end(false, `${u('score')} : ${score}`), 400); }
        return true;
      };
      // Toucher une case : la pièce choisie se pose de façon à couvrir cette case (centrée si possible).
      const originFor = (t, r, c) => { const [R, C] = dims(t.s), cy = (R - 1) / 2, cx = (C - 1) / 2;
        const cand = t.s.slice().sort((a, b) => Math.hypot(a[0] - cy, a[1] - cx) - Math.hypot(b[0] - cy, b[1] - cx)).map(([pr, pc]) => [r - pr, c - pc]);
        return cand.find(([r0, c0]) => ok(at(t.s, r0, c0))) || cand[0]; };
      let quietUntil = 0;
      box.addEventListener('click', e => { if (drag || Date.now() < quietUntil) return; const b = e.target.closest('[data-i]'); if (!b || sel < 0 || !tray[sel]) return; const i = +b.dataset.i; place(sel, ...originFor(tray[sel], i / N | 0, i % N)); });
      box.addEventListener('pointermove', e => { if (drag || e.pointerType !== 'mouse' || sel < 0 || !tray[sel]) return; const b = e.target.closest('[data-i]'); if (!b) return; const i = +b.dataset.i; setGhost(tray[sel], ...originFor(tray[sel], i / N | 0, i % N)); });
      box.addEventListener('pointerleave', () => { if (!drag) { ghost = null; paint(); } });
      // Glisser-déposer depuis le plateau du bas.
      const pitch = () => (box.getBoundingClientRect().width - 2 * PAD + GAP) / N;
      const moveDrag = e => {
        if (!drag || e.pointerId !== drag.id) return; const dx = e.clientX - drag.x0, dy = e.clientY - drag.y0; if (!drag.moved && Math.hypot(dx, dy) < 6) return;
        if (!drag.moved) { drag.moved = true; const p = pitch(), [R, C] = dims(drag.t.s); drag.w = C * p - GAP; drag.h = R * p - GAP;
          drag.el = document.createElement('div'); drag.el.className = 'bfloat'; drag.el.style.cssText = `grid-template-columns:repeat(${C},${p - GAP}px);grid-template-rows:repeat(${R},${p - GAP}px);gap:${GAP}px`;
          drag.el.innerHTML = drag.t.s.map(([r, c]) => `<i style="grid-row:${r + 1};grid-column:${c + 1};background:${BCOL[drag.t.c - 1]}"></i>`).join(''); k.el.appendChild(drag.el);
          const src = tr.querySelector(`[data-n="${drag.n}"]`); if (src) src.classList.add('lift'); }
        const left = e.clientX - drag.w / 2, top = e.clientY - drag.h / 2 - (drag.touch ? drag.h / 2 + 46 : 0);
        drag.el.style.transform = `translate(${left}px,${top}px)`;
        const rb = box.getBoundingClientRect(), p = pitch(), c0 = Math.round((left - rb.left - PAD) / p), r0 = Math.round((top - rb.top - PAD) / p);
        drag.r0 = r0; drag.c0 = c0; const [R, C] = dims(drag.t.s);
        if (r0 + R <= 0 || c0 + C <= 0 || r0 >= N || c0 >= N) { ghost = null; paint(); } else setGhost(drag.t, r0, c0);
        // Aimant : quand la pièce rentre, elle se cale exactement sur les cases où elle sera posée.
        if (ghost && ghost.ok) drag.el.style.transform = `translate(${rb.left + PAD + c0 * p}px,${rb.top + PAD + r0 * p}px)`;
      };
      const unbind = () => { window.removeEventListener('pointermove', moveDrag); window.removeEventListener('pointerup', endDrag); window.removeEventListener('pointercancel', endDrag); window.removeEventListener('blur', endDrag); };
      const endDrag = e => {
        if (drag && e.pointerId !== undefined && e.pointerId !== drag.id) return;
        window.removeEventListener('pointermove', moveDrag); window.removeEventListener('pointerup', endDrag); window.removeEventListener('pointercancel', endDrag); window.removeEventListener('blur', endDrag);
        const d = drag; if (!d) return; if (d.el) d.el.remove();
        if (!d.moved) { sel = d.n; click(); drag = null; renderTray(); return; }
        quietUntil = Date.now() + 350; const placed = e.type === 'pointerup' && ghost && ghost.ok && place(d.n, d.r0, d.c0);
        if (!placed) { ghost = null; paint(); renderTray(); }
        drag = null;
      };
      tr.addEventListener('pointerdown', e => { const b = e.target.closest('[data-n]'); if (!b || over) return; if (drag) { if (drag.el) drag.el.remove(); unbind(); drag = null; ghost = null; paint(); renderTray(); } const n = +b.dataset.n; if (!tray[n]) return; e.preventDefault();
        drag = { n, id: e.pointerId, t: tray[n], x0: e.clientX, y0: e.clientY, moved: false, touch: e.pointerType !== 'mouse' };
        window.addEventListener('pointermove', moveDrag); window.addEventListener('pointerup', endDrag); window.addEventListener('pointercancel', endDrag); window.addEventListener('blur', endDrag); });
      k.on(tr, 'contextmenu', e => e.preventDefault()); k.on(box, 'contextmenu', e => e.preventDefault());
      k.on(window, 'pagehide', () => { if (drag) { if (drag.el) drag.el.remove(); unbind(); drag = null; } });
      deal(); paint(); renderTray();
    } });

  // ================= Mots mêlés =================
  const WS = {
    fr: ['ÉRABLE', 'CASTOR', 'NEIGE', 'FLEUVE', 'CARIBOU', 'HIBOU', 'LOTUS', 'BAMBOU', 'MOUSSON', 'RIZIÈRE', 'LANTERNE', 'DRAGON', 'TORTUE', 'PHÉNIX', 'ORAGE', 'FORÊT', 'BALEINE', 'AURORE'],
    en: ['MAPLE', 'BEAVER', 'SNOW', 'RIVER', 'MOOSE', 'OWL', 'LOTUS', 'BAMBOO', 'MONSOON', 'LANTERN', 'DRAGON', 'TURTLE', 'PHOENIX', 'STORM', 'ISLAND', 'FOREST', 'WHALE', 'AURORA'],
    vi: ['PHỞ', 'ÁO DÀI', 'NÓN LÁ', 'HOA SEN', 'TRE', 'RỒNG', 'RÙA', 'PHƯỢNG', 'ĐÈN LỒNG', 'MƯA', 'BIỂN', 'SÔNG', 'NÚI', 'LÚA', 'TRĂNG', 'CÁ VOI', 'CON ĐÒ', 'BÁNH CHƯNG']
  };
  add({ id: 'words', c: ['#4ad0c0', '#1a7a9a'], name: T('Mots mêlés', 'Word Search', 'Tìm chữ'), best: 'low', fmt: fmtT,
    help: T('Retrouve les mots de la liste dans la grille, dans tous les sens. Glisse le doigt de la première lettre à la dernière, ou touche la première lettre puis la dernière.', 'Find the words from the list in the grid, in any direction. Slide your finger from the first letter to the last, or tap the first letter, then the last.', 'Tìm các từ trong danh sách trên bảng chữ, theo mọi hướng (không dấu, không cách). Vuốt từ chữ đầu đến chữ cuối, hoặc chạm chữ đầu rồi chữ cuối.'),
    icon: '<rect x="8" y="8" width="84" height="84" rx="8" fill="#fff"/><g font-size="16" font-weight="800" text-anchor="middle" fill="#1a5a7a">' + ['MAPL', 'ORXE', 'TWIN', 'SOLD'].map((w, r) => [...w].map((ch, c) => `<text x="${22 + c * 19}" y="${28 + r * 19}">${ch}</text>`).join('')).join('') + '</g><rect x="11" y="13" width="78" height="20" rx="10" fill="#4ad0c0" opacity=".45"/><rect x="12" y="13" width="20" height="76" rx="10" fill="#f6c82a" opacity=".45"/>',
    init(k) {
      const N = 10, src = shuffle((WS[lang()] || WS.fr).slice()), words = [], grid = Array(N * N).fill('');
      const D8 = [[0, 1], [1, 0], [1, 1], [-1, 1], [0, -1], [-1, 0], [-1, -1], [1, -1]];
      for (const w of src) { if (words.length >= 8) break; const s = norm(w).replace(/[^A-Z]/g, ''); if (s.length > N) continue; let ok = false;
        for (let t = 0; t < 200 && !ok; t++) { const [dr, dc] = D8[rnd(words.length < 3 ? 4 : 8)], r = rnd(N), c = rnd(N), cells = [...s].map((_, n) => [r + dr * n, c + dc * n]);
          if (cells.every(([rr, cc], n) => rr >= 0 && rr < N && cc >= 0 && cc < N && (!grid[rr * N + cc] || grid[rr * N + cc] === s[n]))) { cells.forEach(([rr, cc], n) => { grid[rr * N + cc] = s[n]; }); words.push({ w, s, cells: cells.map(([rr, cc]) => rr * N + cc), found: 0 }); ok = true; } } }
      const AL = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'; for (let i = 0; i < N * N; i++) if (!grid[i]) grid[i] = AL[rnd(26)];
      let start = -1, found = new Map(), done = false; const t0 = Date.now(), HUE = ['#4ad0c0', '#f6c82a', '#ff8ab0', '#8ad860', '#c8a0ff', '#ffb070', '#7ab8ff', '#ff7a7a'];
      const box = k.add('div', 'words'), lst = k.add('div', 'wlist'); let path = [];
      box.innerHTML = grid.map((ch, i) => `<button data-i="${i}">${ch}</button>`).join(''); const cellEls = [...box.children]; box.style.touchAction = 'none';
      const render = () => { const ps = new Set(path); cellEls.forEach((el, i) => { el.className = ps.has(i) || i === start ? 'st' : ''; el.style.background = ps.has(i) || i === start ? '' : found.get(i) || ''; });
        lst.innerHTML = words.map(w => `<span class="${w.found ? 'ok' : ''}">${esc(w.w)}</span>`).join(''); k.stat(`<b>${words.filter(w => w.found).length}/${words.length}</b>`); };
      // Cases alignées entre a et b (ligne, colonne ou diagonale), sinon null.
      const lineOf = (a, b) => { const r0 = a / N | 0, c0 = a % N, r1 = b / N | 0, c1 = b % N;
        if ((r1 - r0) && (c1 - c0) && Math.abs(r1 - r0) !== Math.abs(c1 - c0)) return null;
        const dr = Math.sign(r1 - r0), dc = Math.sign(c1 - c0), len = Math.max(Math.abs(r1 - r0), Math.abs(c1 - c0)) + 1;
        return [...Array(len).keys()].map(n => (r0 + dr * n) * N + c0 + dc * n); };
      const tryWord = (a, b) => {
        const cells = lineOf(a, b); start = -1; path = [];
        const str = cells ? cells.map(x => grid[x]).join('') : '', w = cells && words.find(x => !x.found && (x.s === str || x.s === [...str].reverse().join('')));
        if (w) { w.found = 1; const col = HUE[words.indexOf(w) % HUE.length]; cells.forEach(x => found.set(x, col)); beep(760, .1, 'triangle', .04); render();
          if (words.every(x => x.found)) { done = true; const s = Math.round((Date.now() - t0) / 1000); k.end(true, `${u('time')} : ${fmtT(s)}`, false, s); } }
        else { beep(160, .08, 'square', .02); render(); } };
      // Glisser le doigt de la première à la dernière lettre, ou toucher la première puis la dernière.
      const cellAt = e => { const el = document.elementFromPoint(e.clientX, e.clientY), b = el && el.closest && el.closest('.words [data-i]'); return b ? +b.dataset.i : -1; };
      let from = -1, again = false;
      box.addEventListener('pointerdown', e => { const i = cellAt(e); if (i < 0 || done) return; e.preventDefault();
        if (start >= 0 && start !== i) { tryWord(start, i); return; }
        again = start === i; start = i; from = i; path = [i]; beep(500, .03, 'sine', .02); render(); });
      box.addEventListener('pointermove', e => { if (from < 0) return; const i = cellAt(e); if (i < 0) return; path = lineOf(from, i) || [from]; render(); });
      const up = e => { if (from < 0) return; const a = from, i = cellAt(e); from = -1;
        if (i < 0 || i === a) { path = []; if (again) start = -1; render(); return; }
        tryWord(a, i); };
      box.addEventListener('pointerup', up); box.addEventListener('pointercancel', () => { from = -1; path = []; render(); });
      k.every(() => { if (!done) k.side(`⏱ ${fmtT(Math.round((Date.now() - t0) / 1000))}`); }, 1000);
      render();
    } });

  // ================= Écran =================
  let cur = null, kit = null, overlayOn = false;
  const recs = () => store.get('mt-arc', {});
  const ensureEl = () => { let el = $('#arcade'); if (!el) { el = document.createElement('section'); el.id = 'arcade'; el.className = 'screen'; el.hidden = true; document.body.appendChild(el); } return el; };
  const icon = g => `<svg viewBox="0 0 100 100" aria-hidden="true">${g.icon}</svg>`;



  // ================= Jeu en ligne : deux appareils reliés par un code de salle =================
  // Canal « broadcast » de Supabase Realtime : rien n'est enregistré, les messages passent d'un appareil à l'autre.
  // Chaque appareil envoie ses propres coups (dés et tirages compris) et rejoue ceux de l'autre.
  const NT = {
    online: T('🌐 En ligne', '🌐 Online', '🌐 Trực tuyến'), local: T('📱 Même appareil', '📱 Same device', '📱 Cùng máy'),
    mk: T('🏠 Créer une salle', '🏠 Create a room', '🏠 Tạo phòng'), join: T('Rejoindre', 'Join', 'Vào phòng'), ph: T('Code', 'Code', 'Mã phòng'),
    lobby: T('Jouer à deux sur deux appareils, chacun chez soi : l’un crée une salle, l’autre entre son code.', 'Play together on two devices, each at home: one creates a room, the other enters its code.', 'Hai người chơi trên hai thiết bị, ở xa nhau: một người tạo phòng, người kia nhập mã phòng.'),
    orJoin: T('ou rejoindre une salle :', 'or join a room:', 'hoặc vào phòng của bạn:'),
    code: T('Code de la salle', 'Room code', 'Mã phòng'), wait: T('En attente de l’autre joueur…', 'Waiting for the other player…', 'Đang chờ người chơi thứ hai…'),
    share: T('Donne ce code à ton ami, ou envoie-lui le lien.', 'Give this code to your friend, or send them the link.', 'Gửi mã này cho bạn mình, hoặc gửi đường link.'),
    copy: T('🔗 Copier le lien', '🔗 Copy link', '🔗 Sao chép link'), copied: T('Lien copié', 'Link copied', 'Đã sao chép link'),
    joining: T('Connexion à la salle {c}…', 'Joining room {c}…', 'Đang vào phòng {c}…'), noRoom: T('Aucune salle ouverte avec ce code', 'No open room with this code', 'Không tìm thấy phòng với mã này'),
    full: T('Cette salle est déjà complète', 'This room is already full', 'Phòng này đã đủ người'), left: T('L’autre joueur a quitté la salle', 'The other player left the room', 'Người chơi kia đã rời phòng'),
    you: T('Toi : {x}', 'You: {x}', 'Bạn: {x}'), lag: T('connexion faible…', 'weak connection…', 'mạng yếu…'), offline: T('Connexion impossible : vérifie internet', 'Cannot connect: check the internet', 'Không kết nối được: kiểm tra mạng'),
    waitHost: T('On attend que l’hôte relance la partie…', 'Waiting for the host to restart…', 'Đang chờ chủ phòng bắt đầu ván mới…'), cancel: T('Quitter la salle', 'Leave the room', 'Rời phòng'),
    enter: T('🌐 Jouer en ligne avec un code', '🌐 Play online with a code', '🌐 Chơi trực tuyến bằng mã phòng'), bad: T('Le code a 5 caractères', 'The code has 5 characters', 'Mã phòng gồm 5 ký tự')
  };
  const nt = (key, p) => { let t = X(NT[key]); if (p) for (const n in p) t = t.split('{' + n + '}').join(p[n]); return t; };
  const NET = { ws: null, code: '', role: 0, id: Math.random().toString(36).slice(2, 10), peer: null, live: false, gid: '', seed: 1, rng: Math.random, q: [], fn: null, seen: 0, timers: [], ref: 1, err: '', pumpT: 0 };
  const modeOf = g => store.get('mt-arc-duo', {})[g.id] ?? 0;
  const setMode = (id, v) => { const m = store.get('mt-arc-duo', {}); m[id] = v; store.set('mt-arc-duo', m); };
  const onlineHere = () => cur && cur.net && modeOf(cur) === 2;
  const mulberry = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const topic = () => 'realtime:mt-room-' + NET.code;
  const netSend = (t, o) => { const ws = NET.ws; if (!ws || ws.readyState !== 1) return; ws.send(JSON.stringify({ topic: topic(), event: 'broadcast', payload: { type: 'broadcast', event: 'm', payload: Object.assign({}, o, { t, f: NET.id }) }, ref: String(++NET.ref), join_ref: '1' })); };
  const netClose = bye => { if (bye && NET.peer) netSend('bye'); NET.timers.forEach(t => { clearInterval(t); clearTimeout(t); }); NET.timers = []; clearTimeout(NET.pumpT);
    if (NET.ws) { NET.ws.onclose = null; try { NET.ws.close(); } catch (e) { /* déjà fermé */ } }
    Object.assign(NET, { ws: null, code: '', role: 0, peer: null, live: false, gid: '', q: [], fn: null }); joinBox(); };
  const netRefresh = () => { if (onlineHere() && !NET.live) restart({ net: true }); };
  const netFail = msg => { netClose(false); NET.err = msg; netRefresh(); joinBox(msg); };
  const netChip = () => { const c = $('#arcNet'); if (!c) return; if (!NET.code) { c.innerHTML = ''; return; }
    const g = cur, lag = NET.live && Date.now() - NET.seen > 11000; c.innerHTML = '🌐 <b>' + NET.code + '</b>' + (NET.live && g && g.nets ? ' · ' + esc(nt('you', { x: X(g.nets[NET.role - 1]) })) : '') + (lag ? ' · ⚠️ ' + esc(nt('lag')) : ''); };
  const netPump = () => { clearTimeout(NET.pumpT); while (NET.q.length && NET.fn) { let r; try { r = NET.fn(NET.q[0]); } catch (e) { r = undefined; } if (r === false) { NET.pumpT = setTimeout(netPump, 120); return; } NET.q.shift(); } };
  const netIn = m => {
    if (!m || !m.f || m.f === NET.id || (m.to && m.to !== NET.id)) return;
    if (NET.peer && m.f !== NET.peer) { if (m.t === 'hi' && NET.role === 1) netSend('full', { to: m.f }); return; }
    NET.seen = Date.now();
    if (m.t === 'hi' && NET.role === 1 && !NET.peer) { NET.peer = m.f; NET.live = true; NET.gid = cur ? cur.id : ''; beep(880, .1, 'triangle', .05); restart({ net: true }); }
    else if (m.t === 'full' && NET.role === 2 && !NET.peer) netFail(nt('full'));
    else if (m.t === 'go' && NET.role === 2) { NET.peer = m.f; NET.live = true; NET.gid = m.g; NET.seed = m.seed; NET.timers.forEach(t => { clearInterval(t); clearTimeout(t); }); NET.timers = [netBeat()]; joinBox();
      if (!GAMES.some(g => g.id === m.g)) return; setMode(m.g, 2); if (m.lv != null) { const l = store.get('mt-arc-lv', {}); l[m.g] = m.lv; store.set('mt-arc-lv', l); }
      if (!cur || cur.id !== m.g) open(m.g, { net: true }); else restart({ net: true }); }
    else if (m.t === 'again' && NET.role === 1 && NET.live) restart({ net: true });
    else if (m.t === 'mv' && NET.live) { NET.q.push(m.d); netPump(); }
    else if (m.t === 'bye') { const host = NET.role === 1; Object.assign(NET, { peer: null, live: false, q: [], fn: null }); if (kit) kit.toast(nt('left'));
      if (host) netRefresh(); else { netClose(false); NET.err = nt('left'); netRefresh(); } }
  };
  const netBeat = () => setInterval(() => { const ws = NET.ws; if (ws && ws.readyState === 1) ws.send(JSON.stringify({ topic: 'phoenix', event: 'heartbeat', payload: {}, ref: String(++NET.ref) })); if (NET.peer) netSend('p'); netChip(); }, 4000);
  const netOpen = (code, role, ready) => {
    const c = window.LB_CONFIG; netClose(true); if (!c || !c.url || !window.WebSocket) return netFail(nt('offline'));
    NET.code = code; NET.role = role; NET.err = ''; NET.seen = Date.now();
    let ws; try { ws = new WebSocket(c.url.replace(/^http/, 'ws') + '/realtime/v1/websocket?apikey=' + encodeURIComponent(c.key) + '&vsn=1.0.0'); } catch (e) { return netFail(nt('offline')); }
    NET.ws = ws;
    ws.onopen = () => ws.send(JSON.stringify({ topic: topic(), event: 'phx_join', payload: { config: { broadcast: { self: false }, presence: { key: '' }, private: false }, access_token: c.key }, ref: '1', join_ref: '1' }));
    ws.onmessage = e => { let m; try { m = JSON.parse(e.data); } catch (er) { return; }
      if (m.event === 'phx_reply' && m.ref === '1') { if (m.payload && m.payload.status === 'ok') ready(); else netFail(nt('offline')); return; }
      if (m.event === 'broadcast' && m.payload) netIn(m.payload.payload); };
    ws.onclose = () => { if (NET.ws === ws) netFail(nt('offline')); };
    NET.timers.push(netBeat());
  };
  const ALPH = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const netHost = () => { const code = [...Array(5)].map(() => ALPH[rnd(ALPH.length)]).join(''); netOpen(code, 1, () => netRefresh()); netRefresh(); };
  const netJoin = raw => { const code = String(raw || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); if (code.length !== 5) { joinBox(nt('bad')); return; }
    netOpen(code, 2, () => { netSend('hi'); NET.timers.push(setInterval(() => { if (!NET.peer) netSend('hi'); }, 1500)); NET.timers.push(setTimeout(() => { if (!NET.peer) netFail(nt('noRoom')); }, 9000)); });
    joinBox(nt('joining', { c: code }), true); netRefresh(); };
  // Petit bandeau en bas de l'écran pendant qu'on rejoint une salle (depuis la liste des jeux ou un lien)
  const joinBox = (msg, busy) => { let b = $('#netJoin'); if (!msg) { if (b) b.remove(); return; }
    if (!b) { b = document.createElement('div'); b.id = 'netJoin'; b.className = 'netjoin'; document.body.appendChild(b); }
    b.innerHTML = '<span>' + (busy ? '⏳ ' : '⚠️ ') + esc(msg) + '</span><button class="abtn">✕</button>'; b.querySelector('button').onclick = () => { click(); if (NET.role === 2 && !NET.live) netClose(true); b.remove(); };
    if (!busy) setTimeout(() => { if (b.isConnected && !b.querySelector('span').textContent.startsWith('⏳')) b.remove(); }, 4000); };
  // Salle d'attente affichée à la place du jeu en mode « En ligne »
  const lobby = body => {
    if (NET.role === 1 && NET.code) {
      const link = location.origin + location.pathname + '#phong=' + NET.code;
      body.innerHTML = '<div class="netlobby"><p>' + esc(nt('code')) + '</p><b class="netcode">' + NET.code + '</b><p class="dsubt">' + esc(NET.ws && NET.ws.readyState === 1 ? nt('share') : '…') + '</p><div class="arcrow"><button class="abtn gold" data-n="copy">' + esc(nt('copy')) + '</button><button class="abtn" data-n="quit">' + esc(nt('cancel')) + '</button></div><p class="netwait">⏳ ' + esc(nt('wait')) + '</p></div>';
      body.querySelector('[data-n="copy"]').onclick = () => { click(); const done = () => kit && kit.toast(nt('copied')); try { if (navigator.share && /Mobi|Android/i.test(navigator.userAgent)) navigator.share({ url: link, title: X(cur.name) }).catch(() => {}); else navigator.clipboard.writeText(link).then(done, () => prompt('', link)); } catch (e) { prompt('', link); } };
    } else if (NET.role === 2 && NET.code) {
      body.innerHTML = '<div class="netlobby"><p class="netwait">⏳ ' + esc(nt('joining', { c: NET.code })) + '</p><div class="arcrow"><button class="abtn" data-n="quit">' + esc(nt('cancel')) + '</button></div></div>';
    } else {
      body.innerHTML = '<div class="netlobby"><p>' + esc(nt('lobby')) + '</p>' + (NET.err ? '<p class="neterr">⚠️ ' + esc(NET.err) + '</p>' : '') + '<button class="abtn gold big" data-n="mk">' + esc(nt('mk')) + '</button><p class="dsubt">' + esc(nt('orJoin')) + '</p><form class="netform"><input maxlength="5" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="' + esc(nt('ph')) + '"><button class="abtn gold">' + esc(nt('join')) + '</button></form></div>';
      body.querySelector('[data-n="mk"]').onclick = () => { click(); NET.err = ''; netHost(); };
      body.querySelector('form').onsubmit = e => { e.preventDefault(); click(); NET.err = ''; netJoin(e.target.querySelector('input').value); };
    }
    const q = body.querySelector('[data-n="quit"]'); if (q) q.onclick = () => { click(); netClose(true); netRefresh(); };
  };
  // Lien partagé : …/#phong=ABCDE ouvre directement la salle
  const hashJoin = () => { const m = /^#(?:phong|room|salle)=([A-Za-z0-9]{5})$/.exec(location.hash); if (!m) return; history.replaceState(null, '', location.pathname + location.search); netJoin(m[1]); };
  window.addEventListener('hashchange', hashJoin); setTimeout(hashJoin, 300);
  window.addEventListener('pagehide', () => { if (NET.peer) netSend('bye'); });

  // ================= Thi đấu : tous les jeux à un joueur deviennent un défi à plusieurs =================
  // Même appareil : 2 à 4 joueurs jouent tour à tour exactement la même partie (même tirage), puis classement.
  // En ligne : les deux appareils jouent la même partie en même temps, puis comparent leurs résultats.
  const VT = {
    name: T('Défi', 'Challenge', 'Thi đấu'),
    intro: T('Chacun joue à son tour exactement la même partie. Le meilleur résultat gagne.', 'Each player in turn plays exactly the same game. The best result wins.', 'Mỗi người lần lượt chơi cùng một ván giống hệt nhau. Ai có kết quả tốt nhất sẽ thắng.'),
    players: T('Joueurs', 'Players', 'Số người'), pn: T('Joueur {n}', 'Player {n}', 'Người {n}'),
    go: T('▶ {x} commence', '▶ {x} starts', '▶ {x} bắt đầu'), pass: T('Passe l’appareil à {x}', 'Hand the device to {x}', 'Đưa máy cho {x}'),
    got: T('{x} : {r}', '{x}: {r}', '{x}: {r}'), rank: T('Classement', 'Ranking', 'Bảng xếp hạng'), wins: T('{x} gagne !', '{x} wins!', '{x} thắng!'), tie: T('Égalité !', 'It’s a tie!', 'Hòa!'),
    again: T('↺ Nouveau défi', '↺ New challenge', '↺ Ván thi đấu mới'), turn: T('Au tour de {x}', '{x}’s turn', 'Lượt của {x}'),
    wait: T('Bravo ! On attend le résultat de ton ami…', 'Well done! Waiting for your friend’s result…', 'Xong rồi! Đang chờ kết quả của bạn kia…'),
    friendDone: T('Ton ami a fini : {r}', 'Your friend finished: {r}', 'Bạn kia đã xong: {r}'), friend: T('Ton ami', 'Your friend', 'Bạn kia'),
    done: T('réussi', 'done', 'xong'), fail: T('raté', 'failed', 'chưa xong')
  };
  const vt = (key, p) => { let t = X(VT[key]); if (p) for (const n in p) t = t.split('{' + n + '}').join(p[n]); return t; };
  // Jeux exclus : créations libres sans gagnant, et jeux qui ont déjà leurs propres places de joueurs
  const NOVS = new Set(['brick', 'totuong', 'tranhcat', 'sohoa', 'gom', 'baucua', 'loto', 'cangua', 'ranthang']);
  const vsOK = g => !g.duo && !g.net && !NOVS.has(g.id) || g.vs;
  const VS = { gid: '', n: 2, i: 0, res: [], seed: 1, t0: 0, hi: 0, mine: null, peer: null };
  const RND = Math.random; let seeded = false;
  const seedOn = sd => { Math.random = mulberry(sd); seeded = true; };
  const seedOff = () => { if (seeded) { Math.random = RND; seeded = false; } };
  const vsMode = g => g && g.vs && modeOf(g) === 3;
  const vsOnline = g => g && g.vs && modeOf(g) === 2;
  // Résultat d'un joueur : score (jeux à record), sinon réussite puis temps
  const vsRes = (g, win, val) => { const t = Math.round((Date.now() - VS.t0) / 1000);
    const v = g.best === 'high' ? Math.max(VS.hi || 0, val || 0) : g.best === 'low' ? (win && val != null ? val : null) : null; return { w: win === true ? 1 : win === null ? .5 : 0, v, t }; };
  const vsCmp = g => (a, b) => { if (g.best === 'high') return (b.v - a.v) || (b.w - a.w) || (a.t - b.t);
    if (g.best === 'low') { if (a.v == null || b.v == null) return (a.v == null) - (b.v == null) || (b.w - a.w) || (a.t - b.t); return (a.v - b.v) || (a.t - b.t); }
    return (b.w - a.w) || (a.t - b.t); };
  const vsTxt = (g, r) => { const tm = Math.floor(r.t / 60) + ':' + String(r.t % 60).padStart(2, '0');
    if (g.best === 'high') return '⭐ ' + (g.fmt ? g.fmt(r.v) : r.v) + ' · ⏱ ' + tm;
    if (g.best === 'low') return r.v == null ? '❌ ' + vt('fail') + ' · ⏱ ' + tm : '✅ ' + (g.fmt ? g.fmt(r.v) : r.v);
    return (r.w === 1 ? '✅ ' + vt('done') : r.w ? '🤝' : '❌ ' + vt('fail')) + ' · ⏱ ' + tm; };
  const vsName = i => vt('pn', { n: i + 1 });
  // Panneau affiché à la place du jeu : départ, passage de l'appareil, classement
  const vsPanel = (body, kind) => { const g = cur; let h = '<div class="netlobby vsbox"><p><b>⚔️ ' + esc(vt('name')) + '</b></p>';
    if (VS.res.length) h += '<ol class="vsres">' + VS.res.map((r, i) => '<li><b>' + esc(vsName(i)) + '</b> ' + esc(vsTxt(g, r)) + '</li>').join('') + '</ol>';
    if (kind === 'start') h += '<p class="dsubt">' + esc(vt('intro')) + '</p><div class="arcrow vsn"><span>' + esc(vt('players')) + '</span>' + [2, 3, 4].map(n => '<button class="abtn' + (n === VS.n ? ' gold' : '') + '" data-vn="' + n + '">' + n + '</button>').join('') + '</div><button class="abtn gold big" data-vgo>' + esc(vt('go', { x: vsName(0) })) + '</button>';
    else if (kind === 'next') h += '<p>📱 ' + esc(vt('pass', { x: vsName(VS.i) })) + '</p><button class="abtn gold big" data-vgo>' + esc(vt('go', { x: vsName(VS.i) })) + '</button>';
    else { const order = VS.res.map((r, i) => ({ r, i })).sort((a, b) => vsCmp(g)(a.r, b.r)), tie = order.length > 1 && !vsCmp(g)(order[0].r, order[1].r);
      h = '<div class="netlobby vsbox"><h3>' + (tie ? '🤝 ' + esc(vt('tie')) : '🏆 ' + esc(vt('wins', { x: vsName(order[0].i) }))) + '</h3><p class="dsubt">' + esc(vt('rank')) + '</p><ol class="vsres">' + order.map(o => '<li><b>' + esc(vsName(o.i)) + '</b> ' + esc(vsTxt(g, o.r)) + '</li>').join('') + '</ol><button class="abtn gold big" data-vnew>' + esc(vt('again')) + '</button>';
      beep(660, .2, 'triangle', .05); }
    body.innerHTML = h + '</div>';
    body.querySelectorAll('[data-vn]').forEach(b => { b.onclick = () => { click(); VS.n = +b.dataset.vn; store.set('mt-vs-n', VS.n); vsPanel(body, 'start'); }; });
    const go = body.querySelector('[data-vgo]'); if (go) go.onclick = () => { click(); restart({ vsGo: true }); };
    const nw = body.querySelector('[data-vnew]'); if (nw) nw.onclick = () => { click(); restart(); }; };
  // Fin de partie d'un joueur en mode défi (appelée à la place de l'écran de fin habituel)
  const vsEnd = (g, body, win, val) => { const r = vsRes(g, win, val); overlayOn = true; seedOff();
    if (vsOnline(g)) { VS.mine = r; netSend('mv', { d: { vsr: r } }); vsOnlineShow(g, body); return; }
    VS.res.push(r); VS.i++; const o = document.createElement('div'); o.className = 'arcover';
    o.innerHTML = '<div><h3>' + esc(vt('got', { x: vsName(VS.i - 1), r: vsTxt(g, r) })) + '</h3><div class="arcrow"><button class="abtn gold" data-x="vs">▶</button></div></div>';
    o.onclick = e => { if (!e.target.closest('[data-x]')) return; click(); o.remove(); overlayOn = false; if (kit) kit.dispose(); vsPanel(body, VS.i < VS.n ? 'next' : 'rank'); };
    body.appendChild(o); };
  const vsOnlineShow = (g, body) => { if (!VS.mine) return; let o = body.querySelector('.arcover.vsw'); if (!o) { o = document.createElement('div'); o.className = 'arcover vsw'; body.appendChild(o); }
    if (!VS.peer) { o.innerHTML = '<div><h3>' + esc(vsTxt(g, VS.mine)) + '</h3><p>⏳ ' + esc(vt('wait')) + '</p></div>'; return; }
    const c = vsCmp(g)(VS.mine, VS.peer), title = c < 0 ? '🎉 ' + u('win') : c > 0 ? '😵 ' + u('lose') : '🤝 ' + u('draw');
    o.innerHTML = '<div><h3>' + title + '</h3><ol class="vsres"><li><b>' + esc(u('you')) + '</b> ' + esc(vsTxt(g, VS.mine)) + '</li><li><b>' + esc(vt('friend')) + '</b> ' + esc(vsTxt(g, VS.peer)) + '</li></ol><div class="arcrow"><button class="abtn gold" data-x="again">' + u('again') + '</button></div></div>';
    o.querySelector('[data-x]').onclick = () => { click(); o.remove(); overlayOn = false; restart(); }; beep(c < 0 ? 880 : 200, .25, 'triangle', .05); };

  function makeKit(g, body) {
    const L = { keys: [], ups: [], timers: [], raf: 0, res: null, offs: [] };
    const sub = () => g.levels ? '-' + k.level() : '';
    const k = {
      el: body,
      add(tag, cls) { const e = document.createElement(tag); if (cls) e.className = cls; body.appendChild(e); return e; },
      width: () => body.clientWidth || 360,
      level: () => store.get('mt-arc-lv', {})[g.id] ?? 1,
      duo: () => !!g.duo && (modeOf(g) === 1 || (modeOf(g) === 2 && NET.live)),
      net: () => g.net && modeOf(g) === 2 && NET.live && NET.gid === g.id && cur === g ? { me: NET.role, rand: () => NET.rng(), send: d => netSend('mv', { d }), on: fn => { NET.fn = fn; setTimeout(netPump, 0); } } : null,
      // Hasard commun aux deux appareils en ligne (cartes, dés) ; Math.random sinon
      rand() { const n = this.net(); return n ? n.rand() : Math.random(); },
      shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(this.rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; },
      // Relais en ligne pour les jeux au tour par tour : pendant mon tour, chaque clic sur un élément marqué data-* (ou sur le canevas)
      // est envoyé à l'autre appareil qui le rejoue tel quel ; hors de mon tour, les clics sont ignorés.
      // who() = numéro du joueur dont c'est le tour (1 = hôte, 2 = invité) ; ready() facultatif : le jeu peut-il recevoir un clic maintenant ?
      // Jeux d'action en ligne : l'hôte fait tourner la partie et envoie l'état (snap) plusieurs fois par seconde ;
      // l'invité envoie ses commandes (input) et affiche l'état reçu (load). send(ev) transmet un événement ponctuel, reçu par event(ev).
      live(o) { const n = this.net(); if (!n) return null; const host = n.me === 1; let lastIn = '', cnt = 0;
        this.every(() => { if (this.busy()) return; if (host) { if (o.snap) n.send({ sy: o.snap() }); } else if (o.input) { const i = o.input(), js = JSON.stringify(i); if (i != null && (js !== lastIn || ++cnt % 8 === 0)) { lastIn = js; n.send({ in: i }); } } }, 1000 / (o.hz || 12));
        n.on(m => { if (!m) return; if (m.sy) { if (!host && o.load) o.load(m.sy); } else if (m.in) { if (host && o.apply) o.apply(m.in); } else if (m.ev && o.event) o.event(m.ev); });
        return { host, guest: !host, send: ev => n.send({ ev }) }; },
      relay(who, ready) { const n = this.net(); if (!n) return; let replay = false; const root = body;
        const tagged = t => { for (let e = t; e && e !== root; e = e.parentElement) if (e.dataset && Object.keys(e.dataset).length) return e; return null; };
        const same = (a, b) => { const ka = Object.keys(a), kb = Object.keys(b); return ka.length === kb.length && ka.every(x => a[x] === b[x]); };
        root.addEventListener('click', e => { if (replay) return; if (who() !== n.me) { e.stopImmediatePropagation(); e.preventDefault(); return; }
          const t = tagged(e.target); if (t) return n.send({ rl: { ...t.dataset } });
          if (e.target.tagName === 'CANVAS') { const r = e.target.getBoundingClientRect(); n.send({ cv: [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height] }); } }, true);
        n.on(m => { if (!m || (!m.rl && !m.cv)) return; if (who() === n.me || (ready && !ready())) return false;
          if (m.rl) { const t = [...root.querySelectorAll('*')].find(x => x.dataset && same(x.dataset, m.rl)); if (!t || t.disabled) return false; replay = true; try { t.click(); } finally { replay = false; } return; }
          const cv = root.querySelector('canvas'); if (!cv) return false; const r = cv.getBoundingClientRect(); replay = true;
          try { cv.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: r.left + m.cv[0] * r.width, clientY: r.top + m.cv[1] * r.height })); } finally { replay = false; } }); },
      stat(h) { const s = $('#arcStat'); if (s) s.innerHTML = h; },
      side(h) { const s = $('#arcSide'); if (s) s.innerHTML = h; },
      key(fn) { L.keys.push(fn); },
      keyup(fn) { L.ups.push(fn); },
      on(t, type, fn, o) { t.addEventListener(type, fn, o); L.offs.push(() => t.removeEventListener(type, fn, o)); },
      busy: () => overlayOn,
      vs: () => !!(vsMode(g) || (vsOnline(g) && NET.live)),
      swipe(el, fn) { let x0, y0; el.style.touchAction = 'none';
        // Doigt ou souris : on retient le point de départ, la direction se décide au lâcher.
        el.addEventListener('pointerdown', e => { if (!e.isPrimary) return; x0 = e.clientX; y0 = e.clientY; });
        const up = e => { if (x0 == null || !e.isPrimary) return; const dx = e.clientX - x0, dy = e.clientY - y0; x0 = null; if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return; fn(Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 0 : 2) : (dy < 0 ? 1 : 3)); };
        k.on(window, 'pointerup', up); k.on(window, 'pointercancel', () => { x0 = null; }); },
      later(fn, ms) { const t = setTimeout(fn, ms); L.timers.push(t); return t; },
      every(fn, ms) { const t = setInterval(fn, ms); L.timers.push(t); return t; },
      frame(fn) { const loop = t => { fn(t); L.raf = requestAnimationFrame(loop); }; L.raf = requestAnimationFrame(loop); },
      onResize(fn) { L.res = fn; },
      toast(msg) { const t = $('#arcToast'); if (!t) return; t.textContent = msg; t.hidden = false; k.later(() => { t.hidden = true; }, 1800); },
      high(v) { if (v > (VS.hi || 0)) VS.hi = v; if (g.best !== 'high' || !v) return; const r = recs(), key = g.id + sub(); if (v > (r[key] || 0)) { r[key] = v; store.set('mt-arc', r); } showBest(); },
      end(win, msg, soft, val, nextLabel) {
        if (vsMode(g) || (vsOnline(g) && NET.live)) { if (overlayOn) return; return vsEnd(g, body, win, val); }
        let rec = false;
        if (win && g.best === 'low' && val != null) { const r = recs(), key = g.id + sub(); if (r[key] == null || val < r[key]) { r[key] = val; store.set('mt-arc', r); rec = true; } showBest(); }
        if (win === true && !g.best && !k.duo()) { const w = store.get('mt-arc-win', {}), key = g.id + sub(); w[key] = (w[key] || 0) + 1; store.set('mt-arc-win', w); }
        if (window.Ranks) window.Ranks.sync();
        beep(win ? 660 : 160, .25, win ? 'triangle' : 'sawtooth', .06); if (win) k.later(() => beep(990, .3, 'triangle', .05), 160);
        const o = document.createElement('div'); o.className = 'arcover'; overlayOn = true;
        const duoT = k.duo() && win !== null;
        o.innerHTML = `<div><h3>${duoT ? '🏆 ' + esc(msg || '') : win ? '🎉 ' + u('win') : win === null ? '🤝 ' + u('draw') : '😵 ' + u('lose')}</h3>${duoT ? '' : `<p>${esc(msg || '')}</p>`}${rec ? `<p class="rec">🏆 ${u('newRec')}</p>` : ''}<div class="arcrow">${soft ? `<button class="abtn" data-x="keep">▶</button>` : ''}${window.Ranks && !k.duo() ? `<button class="abtn" data-x="rank">🏆</button>` : ''}<button class="abtn gold" data-x="again">${nextLabel || u('again')}</button></div></div>`;
        o.onclick = e => { const b = e.target.closest('[data-x]'); if (!b) return; click(); if (b.dataset.x === 'rank') { window.Ranks.open(window.Ranks.keyOf(g, sub())); return; } o.remove(); overlayOn = false; if (b.dataset.x === 'again') restart(); };
        body.appendChild(o);
        if (window.Ranks && !k.duo()) { const p = document.createElement('p'); p.className = 'rkmsg'; const row = o.querySelector('.arcrow'); row.parentNode.insertBefore(p, row); window.Ranks.place(window.Ranks.keyOf(g, sub()), p); }
      },
      dispose() { L.timers.forEach(t => { clearTimeout(t); clearInterval(t); }); cancelAnimationFrame(L.raf); L.offs.forEach(f => f()); L.offs = []; L.keys = []; L.ups = []; L.res = null; },
      _L: L
    };
    const showBest = () => { const r = recs(), v = r[g.id + sub()], s = $('#arcBest'); if (s) s.innerHTML = v != null ? `🏆 ${esc(g.fmt ? g.fmt(v) : v)}` : ''; };
    k.showBest = showBest;
    return k;
  }

  function header() {
    const g = cur, lv = store.get('mt-arc-lv', {})[g.id] ?? 1, md = g.net || g.duo ? modeOf(g) : 0, duo = !!g.duo && md >= 1, modes = g.vs ? [['0', '🙂 ' + u('solo')], ['3', '⚔️ ' + vt('name')], ['2', nt('online')]] : [...(g.duo ? [['0', '🤖 ' + u('solo')], ['1', '👥 ' + u('duo')]] : g.net ? [['0', nt('local')]] : []), ...(g.net ? [['2', nt('online')]] : [])];
    return `<header class="arctop"><button class="abtn" id="arcBack">← ${u('back')}</button><b class="arcname"><span class="ai sm" style="--a:${g.c[0]};--b:${g.c[1]}">${icon(g)}</span>${esc(X(g.name))}</b>
      <span class="arcstat" id="arcStat"></span><span class="arcstat dim" id="arcSide"></span><span class="arcstat gold" id="arcBest"></span>
      <span class="arcsp"></span>${modes.length ? `<span class="arclv arcduo">${modes.map(([v, n]) => `<button class="${+v === md || (!g.net && +v === +duo) ? 'on' : ''}" data-duo="${v}">${esc(n)}</button>`).join('')}</span>` : ''}<span class="arcstat netchip" id="arcNet"></span>${g.levels && !duo ? `<span class="arclv">${u('lv').map((n, i) => `<button class="${i === lv ? 'on' : ''}" data-lv="${i}">${n}</button>`).join('')}</span>` : ''}
      ${window.Ranks ? `<button class="abtn" id="arcRank" title="${esc(window.Ranks.t('title'))}">🏆</button>` : ''}<button class="abtn" id="arcNew">↺ ${u('newG')}</button><div class="dlangs">${window.GameKit ? window.GameKit.btnSon() : ''}${[['fr', 'FR'], ['en', 'EN'], ['vi', 'VI']].map(([c, n]) => `<button class="lg${c === lang() ? ' on' : ''}" data-l="${c}">${n}</button>`).join('')}</div></header>`;
  }

  function restart(opt) {
    if (cur && cur.net && modeOf(cur) === 2 && NET.live && !(opt && opt.net)) { if (NET.role === 2) { netSend('again'); if (kit) kit.toast(nt('waitHost')); return; } }
    if (kit) kit.dispose(); NET.fn = null; seedOff();
    const onl = cur && cur.net && modeOf(cur) === 2, live = onl && NET.live && NET.gid === cur.id;
    if (onl && NET.live && NET.gid !== cur.id && NET.role === 1) NET.gid = cur.id;
    if (live || (onl && NET.live)) { if (NET.role === 1) { NET.seed = 1 + rnd(2e9); NET.q = []; netSend('go', { g: cur.id, seed: NET.seed, lv: store.get('mt-arc-lv', {})[cur.id] ?? 1 }); } else NET.q = []; NET.rng = mulberry(NET.seed); }
    const el = ensureEl(), g = cur;
    el.innerHTML = `<div class="arcscr g-${g.grp || 'jeu'}" style="--a:${g.c[0]};--b:${g.c[1]}">${header()}<div class="arcbody${g.wide ? ' wide' : ''}${g.big ? ' big' : ''}${g.full ? ' full' : ''}" id="arcBody"></div><p class="archelp"><b>${u('how')} :</b> ${esc(X(g.help))}</p><div class="arctoast" id="arcToast" hidden></div></div>`;
    const body = $('#arcBody'); kit = makeKit(g, body); overlayOn = false;
    $('#arcBack').onclick = () => { click(); close(); };
    $('#arcNew').onclick = () => { click(); restart(); };
    if ($('#arcRank')) $('#arcRank').onclick = () => { click(); window.Ranks.open(window.Ranks.keyOf(g, g.levels ? '-' + (store.get('mt-arc-lv', {})[g.id] ?? 1) : '')); };
    el.querySelectorAll('[data-lv]').forEach(b => { b.onclick = () => { click(); const m = store.get('mt-arc-lv', {}); m[g.id] = +b.dataset.lv; store.set('mt-arc-lv', m); restart(); }; });
    el.querySelectorAll('[data-duo]').forEach(b => { b.onclick = () => { click(); const m = store.get('mt-arc-duo', {}); m[g.id] = +b.dataset.duo; store.set('mt-arc-duo', m); if (+b.dataset.duo !== 2 && NET.code) netClose(true); restart({ net: true }); }; });
    const vsl = vsMode(g), vso = g.vs && onl && NET.live;
    if (vsl && !(opt && opt.vsGo)) { Object.assign(VS, { gid: g.id, n: store.get('mt-vs-n', 2), i: 0, res: [], seed: 1 + rnd(2e9) }); vsPanel(body, 'start'); kit.showBest(); netChip(); return; }
    if (vsl || vso) { VS.t0 = Date.now(); VS.hi = 0; if (vso) { VS.mine = null; VS.peer = null; } seedOn(vso ? NET.seed : VS.seed); if (vsl) kit.stat(esc(vt('turn', { x: vsName(VS.i) }))); }
    if (onl && !NET.live) lobby(body); else { try { g.init(kit); } catch (e) { body.innerHTML = `<p class="dwarn">${esc(e.message)}</p>`; } }
    if (vsl) { const sb = document.createElement('div'); sb.className = 'vsturn'; sb.textContent = '⚔️ ' + vt('turn', { x: vsName(VS.i) }); body.prepend(sb); }
    if (vso) { if (!NET.fn) NET.fn = m => { if (m && m.vsr) { VS.peer = m.vsr; if (VS.mine) vsOnlineShow(g, body); else kit.toast(vt('friendDone', { r: vsTxt(g, m.vsr) })); } }; setTimeout(netPump, 0); }
    kit.showBest(); netChip();
  }
  function open(id, opt) {
    const g0 = GAMES.find(g => g.id === id); if (!g0) return; if (vsOK(g0)) { g0.vs = true; g0.net = true; } if (NET.code && !(opt && opt.net) && (!NET.live || NET.gid !== id)) { if (NET.live || NET.role === 1) netClose(true); } cur = g0;
    $('#menu').hidden = true; ensureEl().hidden = false; document.body.classList.add('arcmode'); window.scrollTo(0, 0); restart(opt);
  }
  function close() {
    seedOff(); if (NET.code) netClose(true);
    if (window.Ranks) window.Ranks.sync();
    if (kit) kit.dispose(); kit = null; cur = null; const el = ensureEl(); el.hidden = true; el.innerHTML = ''; document.body.classList.remove('arcmode');
    $('#menu').hidden = false; if (window.GameKit) window.GameKit.menu();
  }

  document.addEventListener('keydown', e => {
    if (!cur || !kit) return;
    if (window.Ranks && window.Ranks.isOpen()) return;
    if (e.key === 'Escape') { if (overlayOn) return; close(); return; }
    if (overlayOn || /INPUT|TEXTAREA/.test((e.target.tagName || ''))) return;
    kit._L.keys.forEach(fn => fn(e));
  });
  document.addEventListener('keyup', e => { if (cur && kit && !overlayOn) kit._L.ups.forEach(fn => fn(e)); });
  // Changement de langue : on relance la partie (les mots du pendu et des mots mêlés dépendent de la langue).
  document.addEventListener('click', e => { if (cur && e.target.closest('#arcade .lg[data-l]')) setTimeout(() => { if (!NET.live) restart({ net: true }); }, 0); });
  let rz; window.addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { if (kit && kit._L.res) kit._L.res(); }, 120); });

  window.Arcade = { open, u, nt, record: g => { const r = recs(), ks = Object.keys(r).filter(x => x === g.id || x.startsWith(g.id + '-')); if (!ks.length) return ''; const v = r[ks.sort((a, z) => (g.best === 'low' ? r[a] - r[z] : r[z] - r[a]))[0]]; return String(g.fmt ? g.fmt(v) : v); }, rejoindre: c => netJoin(c), games: GAMES, kit: { add, T, X, u, esc, store, click, beep, rnd, shuffle, fmtT, norm, lang } };
})();
