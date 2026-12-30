// Classements des jeux hors ligne, des jeux d'enfance et des enquêtes.
// Les records restent d'abord sur l'appareil (mt-arc, mt-arc-win, mt-dos-best) ; dès qu'un nom est connu,
// ils sont envoyés en ligne (fonction Supabase mt_rank, qui ne garde que le meilleur résultat de chaque joueur).
(() => {
  'use strict';
  const cfg = window.LB_CONFIG || {}, online = !!(cfg.url && cfg.key);
  const $ = s => document.querySelector(s);
  const lang = () => (window.GameKit ? window.GameKit.lang : 'fr');
  const S = {
    fr: { title: 'Classements', arc: 'Jeux hors ligne', kid: 'Jeux d’enfance', sport: 'Sport', care: 'Beauté et maison', cook: 'Cuisine', chefs: 'Meilleurs chefs (tous les restaurants)', chefT: 'Somme de la meilleure journée dans chaque restaurant.', top: 'Classement du restaurant', none: 'Personne encore : à toi la première place !', dos: 'Enquêtes', pick: 'Jeu', rank: 'Rang', player: 'Joueur', res: 'Résultat', date: 'Date',
      wins: '{n} victoires', win1: '1 victoire', winsT: 'Classé au nombre de victoires contre l’ordinateur.', lowT: 'Plus c’est bas, mieux c’est.', highT: 'Plus c’est haut, mieux c’est.', dosT: 'Classé au score, puis au temps.',
      empty: 'Personne n’est encore classé ici. Sois le premier !', you: 'Toi', yours: 'Ton record : {v} · rang {r} sur {t}', noRec: 'Tu n’as pas encore de record dans ce jeu.',
      name: 'Ton nom pour les classements', save: 'Enregistrer', change: 'Changer de nom', as: 'Tu apparais sous le nom {n}.', loading: 'Chargement…',
      local: 'Classement en ligne indisponible pour l’instant : seul ton record sur cet appareil est affiché.', world: 'Classement mondial', lvAll: '',
      placed: 'Tu es classé(e) {r}e sur {t} joueurs !', first: 'Tu es 1er/1re sur {t} joueur(s) ! 🥇', placeAsk: 'Donne ton nom pour apparaître au classement :', seeAll: 'Voir le classement' },
    en: { title: 'Leaderboards', arc: 'Offline games', kid: 'Childhood games', sport: 'Sports', care: 'Beauty and home', cook: 'Cooking', chefs: 'Best chefs (all restaurants)', chefT: 'Sum of the best day in every restaurant.', top: 'Restaurant leaderboard', none: 'Nobody yet: first place is yours!', dos: 'Investigations', pick: 'Game', rank: 'Rank', player: 'Player', res: 'Result', date: 'Date',
      wins: '{n} wins', win1: '1 win', winsT: 'Ranked by number of wins against the computer.', lowT: 'Lower is better.', highT: 'Higher is better.', dosT: 'Ranked by score, then by time.',
      empty: 'Nobody is ranked here yet. Be the first!', you: 'You', yours: 'Your best: {v} · rank {r} of {t}', noRec: 'You don’t have a record in this game yet.',
      name: 'Your name for the leaderboards', save: 'Save', change: 'Change name', as: 'You appear as {n}.', loading: 'Loading…',
      local: 'Online leaderboard unavailable for now: only your record on this device is shown.', world: 'World leaderboard', lvAll: '',
      placed: 'You are ranked #{r} out of {t} players!', first: 'You are #1 out of {t} player(s)! 🥇', placeAsk: 'Enter your name to appear on the leaderboard:', seeAll: 'See the leaderboard' },
    vi: { title: 'Bảng xếp hạng', arc: 'Trò chơi ngoại tuyến', kid: 'Trò chơi tuổi thơ', sport: 'Thể thao', care: 'Làm đẹp và việc nhà', cook: 'Nấu ăn', chefs: 'Đầu bếp giỏi nhất (tất cả quán)', chefT: 'Tổng điểm ngày bán tốt nhất ở mỗi quán.', top: 'Bảng xếp hạng của quán', none: 'Chưa có ai: vị trí số một đang chờ bạn!', dos: 'Phá án', pick: 'Trò chơi', rank: 'Hạng', player: 'Người chơi', res: 'Thành tích', date: 'Ngày',
      wins: '{n} trận thắng', win1: '1 trận thắng', winsT: 'Xếp theo số trận thắng máy.', lowT: 'Càng thấp càng giỏi.', highT: 'Càng cao càng giỏi.', dosT: 'Xếp theo điểm, rồi theo thời gian.',
      empty: 'Chưa có ai trên bảng này. Hãy là người đầu tiên!', you: 'Bạn', yours: 'Kỷ lục của bạn: {v} · hạng {r} trên {t}', noRec: 'Bạn chưa có kỷ lục ở trò này.',
      name: 'Tên của bạn trên bảng xếp hạng', save: 'Lưu', change: 'Đổi tên', as: 'Bạn xuất hiện với tên {n}.', loading: 'Đang tải…',
      local: 'Tạm thời chưa kết nối được bảng xếp hạng trực tuyến: chỉ hiện kỷ lục trên máy này.', world: 'Bảng xếp hạng toàn cầu', lvAll: '',
      placed: 'Bạn đang đứng hạng {r} trên {t} người chơi!', first: 'Bạn đứng hạng nhất trên {t} người chơi! 🥇', placeAsk: 'Nhập tên để có mặt trên bảng xếp hạng:', seeAll: 'Xem bảng xếp hạng' }
  };
  const t = (k, p) => { let s = (S[lang()] || S.fr)[k] ?? S.fr[k]; if (p) for (const n in p) s = s.split('{' + n + '}').join(p[n]); return s; };
  const store = {
    get(k, d) { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* indisponible */ } }
  };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const X = v => v == null ? '' : typeof v === 'object' ? (v[lang()] ?? v.fr) : String(v);
  const clean = s => String(s || '').replace(/[\u0000-\u001f<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 20);
  const nameOf = () => clean(store.get('mt-name', '') || (store.get('mt-acc', null) || {}).u || '');
  const games = () => (window.Arcade ? window.Arcade.games : []);
  const cases = () => window.Dossiers || [];
  const fmtT = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

  // ---------- Clés : a:<jeu>[-niveau] (record), w:<jeu>[-niveau] (victoires), d:<dossier> ----------
  const keyOf = (g, sub) => (g.best ? 'a:' : 'w:') + g.id + (sub || '');
  const parse = key => { const [kind, rest] = [key[0], key.slice(2)], [id, lv] = rest.split('-'); return { kind, id, lv: lv == null ? null : +lv }; };
  const CHEFS = 'c:chefs', cook = () => games().filter(g => g.grp === 'cook');
  const mineOf = key => { const l = local(); if (key !== CHEFS) return l[key]; const v = cook().reduce((a, g) => a + ((l[keyOf(g)] || {}).s || 0), 0); return v ? { s: v, t: null } : undefined; };
  const info = key => {
    if (key === CHEFS) return { kind: 'c', id: 'chefs', lv: null, low: false, fmt: v => v + ' pts' };
    const p = parse(key);
    if (p.kind === 'd') { const c = cases().find(x => x.id === p.id); return c ? { ...p, c, low: false, fmt: (v, s) => `${v} pts${s != null ? ' · ' + fmtT(s) : ''}` } : null; }
    const g = games().find(x => x.id === p.id); if (!g) return null;
    if (p.kind === 'w') return { ...p, g, low: false, fmt: v => v === 1 ? t('win1') : t('wins', { n: v }) };
    return { ...p, g, low: g.best === 'low', fmt: v => (g.fmt ? g.fmt(v) : String(v)) };
  };

  // Tous les records de l'appareil, sous forme { clé: { s, t, l } }.
  function local() {
    const out = {}, rec = store.get('mt-arc', {}), wins = store.get('mt-arc-win', {});
    for (const k in rec) { const g = games().find(x => x.id === k.split('-')[0]); if (g && g.best && Number.isFinite(+rec[k]) && rec[k] >= 0) out['a:' + k] = { s: Math.round(rec[k]), t: null, l: g.best === 'low' }; }
    for (const k in wins) if (games().some(x => x.id === k.split('-')[0]) && wins[k] > 0) out['w:' + k] = { s: wins[k], t: null, l: false };
    const best = store.get('mt-dos-best', {}), bt = store.get('mt-dos-bt', {});
    for (const id in best) if (cases().some(c => c.id === id)) out['d:' + id] = { s: best[id], t: bt[id] && bt[id][0] === best[id] ? bt[id][1] : null, l: false };
    return out;
  }

  // ---------- En ligne ----------
  const headers = () => ({ apikey: cfg.key, Authorization: 'Bearer ' + cfg.key, 'Content-Type': 'application/json' });
  let syncT = 0, syncing = false, offline = false;
  const sync = now => { clearTimeout(syncT); syncT = setTimeout(doSync, now ? 0 : 1500); };
  async function doSync() {
    const name = nameOf(); if (!online || !name || syncing) return;
    let sent = store.get('mt-rk-sent', {}); if (sent._n !== name) sent = { _n: name };
    const L = local(), rows = Object.keys(L).filter(k => !sent[k] || sent[k][0] !== L[k].s || sent[k][1] !== L[k].t).slice(0, 300);
    if (!rows.length) return;
    syncing = true;
    try {
      const r = await fetch(`${cfg.url}/rest/v1/rpc/mt_rank`, { method: 'POST', headers: headers(), body: JSON.stringify({ p_name: name, p_rows: rows.map(k => ({ g: k, s: L[k].s, t: L[k].t, l: L[k].l })) }) });
      const j = r.ok ? await r.json() : null;
      if (j && j.ok) { rows.forEach(k => { sent[k] = [L[k].s, L[k].t]; }); store.set('mt-rk-sent', sent); offline = false; } else offline = true;
    } catch { offline = true; }
    syncing = false;
  }
  const flush = async () => { clearTimeout(syncT); while (syncing) await new Promise(r => setTimeout(r, 120)); await doSync(); };

  // Message de fin de partie : « Tu es classé(e) 3e sur 12 ». Sans nom, on le demande sur place.
  async function place(key, el) {
    if (!el || !online) return;
    const I = info(key), mine = local()[key]; if (!I || !mine) return;
    const name = nameOf();
    if (!name) {
      el.innerHTML = `<p>${esc(t('placeAsk'))}</p><div class="rkask"><input class="ans" maxlength="20" autocomplete="nickname"><button class="abtn gold" type="button">${esc(t('save'))}</button></div>`;
      const inp = el.querySelector('input'), btn = el.querySelector('button'); inp.style.textTransform = 'none';
      const go = () => { const n = clean(inp.value); if (!n) { inp.focus(); return; } store.set('mt-name', n); place(key, el); };
      btn.onclick = e => { e.stopPropagation(); go(); }; inp.onclick = e => e.stopPropagation(); inp.onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter') go(); };
      return;
    }
    el.innerHTML = `<small>${esc(t('loading'))}</small>`;
    await flush();
    const rows = await fetchRows(key, I.low); if (!el.isConnected) return;
    const i = rows ? rows.findIndex(x => x.name === name) : -1;
    if (i < 0) { el.innerHTML = ''; return; }
    el.innerHTML = `<b>🏆 ${esc(i === 0 ? t('first', { t: rows.length }) : t('placed', { r: i + 1, t: rows.length }))}</b> <button class="lnk" type="button">${esc(t('seeAll'))}</button>`;
    el.querySelector('button').onclick = e => { e.stopPropagation(); open(key); };
  }

  async function fetchRows(key, low) {
    if (!online) return null;
    if (key === CHEFS) try {   // total par joueur, tous restaurants confondus
      const r = await fetch(`${cfg.url}/rest/v1/game_ranks?select=name,score,updated_at&game=in.(${encodeURIComponent(cook().map(g => `"${keyOf(g)}"`).join(','))})&order=score.desc&limit=1000`, { headers: headers() });
      if (!r.ok) return null; const m = new Map(); (await r.json()).forEach(x => { const o = m.get(x.name) || { name: x.name, score: 0, secs: null, updated_at: x.updated_at }; o.score += x.score; if (x.updated_at > o.updated_at) o.updated_at = x.updated_at; m.set(x.name, o); });
      return [...m.values()].sort((a, b) => b.score - a.score);
    } catch { return null; }
    try {
      const r = await fetch(`${cfg.url}/rest/v1/game_ranks?select=name,score,secs,updated_at&game=eq.${encodeURIComponent(key)}&order=score.${low ? 'asc' : 'desc'},secs.asc.nullslast,updated_at.asc&limit=300`, { headers: headers() });
      if (r.ok) return await r.json();
    } catch { /* hors ligne */ }
    return null;
  }

  // ---------- Fenêtre ----------
  let cur = null, editName = false, still = false;
  const options = () => {
    const opt = (k, n, ic) => `<option value="${k}"${cur && (cur === k || cur.startsWith(k + '-')) ? ' selected' : ''}>${ic ? ic + ' ' : ''}${esc(n)}</option>`;
    const arc = games().filter(g => !g.grp), kid = games().filter(g => g.grp === 'kid'), spo = games().filter(g => g.grp === 'sport'), car = games().filter(g => g.grp === 'care');
    return `<optgroup label="🔍 ${esc(t('dos'))}">${cases().map(c => opt('d:' + c.id, X(c.title), c.icon)).join('')}</optgroup>`
      + `<optgroup label="🎮 ${esc(t('arc'))}">${arc.map(g => opt(keyOf(g), X(g.name))).join('')}</optgroup>`
      + `<optgroup label="🍳 ${esc(t('cook'))}">${opt(CHEFS, t('chefs'), '👨‍🍳')}${cook().map(g => opt(keyOf(g), X(g.name))).join('')}</optgroup>`
      + `<optgroup label="🏅 ${esc(t('sport'))}">${spo.map(g => opt(keyOf(g), X(g.name))).join('')}</optgroup>`
      + `<optgroup label="💅 ${esc(t('care'))}">${car.map(g => opt(keyOf(g), X(g.name))).join('')}</optgroup>`
      + `<optgroup label="🪁 ${esc(t('kid'))}">${kid.map(g => opt(keyOf(g), X(g.name))).join('')}</optgroup>`;
  };
  const defLevel = g => (store.get('mt-arc-lv', {})[g.id] ?? 1);
  function open(key) {
    if (!key) key = cur || 'd:' + ((cases()[0] || {}).id || '');
    cur = key; editName = false; still = false;
    let box = $('#rkModal');
    if (!box) { box = document.createElement('section'); box.id = 'rkModal'; box.className = 'screen'; box.onclick = e => { if (e.target === box) close(); }; }
    document.body.appendChild(box); box.hidden = false; sync(true); render();
  }
  const close = () => { const b = $('#rkModal'); if (b) b.hidden = true; };
  const isOpen = () => { const b = $('#rkModal'); return !!(b && !b.hidden); };

  async function render() {
    const box = $('#rkModal'); if (!box || box.hidden) return;
    const I = info(cur); if (!I) { cur = 'd:' + cases()[0].id; return render(); }
    const lvBtns = I.g && I.g.levels ? `<div class="tabs">${(I.g.lvs ? I.g.lvs.map(X) : window.Arcade.u('lv')).map((n, i) => `<button class="tab${i === I.lv ? ' on' : ''}" data-lv="${i}">${I.g.lvs ? '' : '★'.repeat(i + 1) + ' '}${esc(n)}</button>`).join('')}</div>` : '';
    const name = nameOf();
    const nameBox = !name || editName
      ? `<div class="lbform"><label for="rkName">🏆 ${esc(t('name'))}</label><div class="row"><input id="rkName" class="ans" maxlength="20" autocomplete="nickname" value="${esc(name)}"><button class="btn gold" id="rkSave">${esc(t('save'))}</button></div></div>`
      : `<p class="cnt">${t('as', { n: '<b>' + esc(name) + '</b>' })} <button class="lnk" id="rkEdit">${esc(t('change'))}</button></p>`;
    box.innerHTML = `<div class="panel rkpanel${still ? ' still' : ''}"><div class="ph"><h2>🏆 ${esc(t('title'))}</h2><button class="btn" id="rkClose">✕</button></div>
      <label class="rkpick">${esc(t('pick'))} <select id="rkSel">${options()}</select></label>${lvBtns}
      <p class="cnt">${esc(I.kind === 'c' ? t('chefT') : I.kind === 'd' ? t('dosT') : I.kind === 'w' ? t('winsT') : I.low ? t('lowT') : t('highT'))}</p>
      ${nameBox}<div id="rkBody"><p class="cnt">${esc(t('loading'))}</p></div></div>`;
    still = true;
    $('#rkClose').onclick = close;
    $('#rkSel').onchange = e => { let k = e.target.value; const J = info(k); if (J && J.g && J.g.levels) k += '-' + defLevel(J.g); cur = k; render(); };
    box.querySelectorAll('[data-lv]').forEach(b => { b.onclick = () => { cur = cur.split('-')[0] + '-' + b.dataset.lv; render(); }; });
    if ($('#rkEdit')) $('#rkEdit').onclick = () => { editName = true; render(); };
    if ($('#rkSave')) {
      const inp = $('#rkName'); inp.style.textTransform = 'none';
      const go = () => { const n = clean(inp.value); if (!n) { inp.focus(); return; } store.set('mt-name', n); editName = false; render(); sync(true); setTimeout(render, 1600); };
      $('#rkSave').onclick = go; inp.onkeydown = e => { if (e.key === 'Enter') go(); };
    }
    const want = cur, mine = mineOf(cur);
    if (name && mine) await new Promise(r => { const w = () => (syncing ? setTimeout(w, 150) : r()); setTimeout(w, 50); });
    const rows = await fetchRows(cur, I.low);
    if (want !== cur || !isOpen()) return;
    const body = $('#rkBody'); if (!body) return;
    if (!rows) { body.innerHTML = `<p class="cnt">💻 ${esc(t('local'))}</p>${mine ? `<p class="nb">${esc(t('you'))} : <b>${esc(I.fmt(mine.s, mine.t))}</b></p>` : `<p class="cnt">${esc(t('noRec'))}</p>`}`; return; }
    const me = rows.findIndex(r => name && r.name === name), medal = i => ['🥇', '🥈', '🥉'][i] || (i + 1);
    const tr = (r, i) => `<tr class="${i === me ? 'me' : ''}"><td>${medal(i)}</td><td>${esc(r.name)}</td><td>${esc(I.fmt(r.score, r.secs))}</td><td>${new Date(r.updated_at).toLocaleDateString(lang())}</td></tr>`;
    body.innerHTML = (rows.length ? `<table class="lb"><tr><th>${esc(t('rank'))}</th><th>${esc(t('player'))}</th><th>${esc(t('res'))}</th><th>${esc(t('date'))}</th></tr>${rows.slice(0, 20).map(tr).join('')}${me >= 20 ? tr(rows[me], me) : ''}</table>` : `<p class="cnt">${esc(t('empty'))}</p>`)
      + (me >= 0 ? `<p class="nb">${esc(t('yours', { v: I.fmt(rows[me].score, rows[me].secs), r: me + 1, t: rows.length }))}</p>` : mine ? `<p class="nb">${esc(t('you'))} : <b>${esc(I.fmt(mine.s, mine.t))}</b></p>` : `<p class="cnt">${esc(t('noRec'))}</p>`)
      + `<p class="cnt">🌍 ${esc(t('world'))}</p>`;
  }

  // Échap ferme la fenêtre (et seulement elle) ; changer de langue la redessine.
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && isOpen()) { e.stopImmediatePropagation(); close(); } }, true);
  document.addEventListener('click', e => { if (e.target.closest('.lg[data-l]') && isOpen()) setTimeout(render, 0); });
  setTimeout(() => sync(true), 4000);

  window.Ranks = { open, close, isOpen, sync, keyOf, t, local, place, top: key => fetchRows(key, false), nameOf, CHEFS };
})();
