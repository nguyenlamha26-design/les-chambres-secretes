// Statistiques de visites : compteur anonyme (Supabase, fonction mt_visit) et page privée #stats / #thongke (fonction mt_stats, réservée au compte « lamha_26 »).
// Le navigateur ne garde qu'un identifiant tiré au hasard (clé « mtv », hors sauvegarde de compte) : ni nom, ni cookie.
(() => {
  'use strict';
  const cfg = window.LB_CONFIG || {}; if (!cfg.url || !cfg.key) return;
  const H = { apikey: cfg.key, Authorization: 'Bearer ' + cfg.key, 'Content-Type': 'application/json' };
  const rpc = (fn, body, keep) => fetch(`${cfg.url}/rest/v1/rpc/${fn}`, { method: 'POST', keepalive: !!keep, headers: H, body: JSON.stringify(body) });
  const lang = () => document.documentElement.lang || 'fr';
  let vid = ''; try { vid = localStorage.getItem('mtv') || ''; if (!/^[a-z0-9]{8,40}$/.test(vid)) { vid = Array.from(crypto.getRandomValues(new Uint8Array(10)), b => b.toString(16).padStart(2, '0')).join(''); localStorage.setItem('mtv', vid); } } catch (e) { vid = ''; }
  const device = () => (matchMedia('(pointer: coarse)').matches ? (Math.min(screen.width, screen.height) >= 600 ? 'tablet' : 'phone') : 'desktop');
  const seen = new Set();
  const visit = page => { page = String(page).toLowerCase().replace(/[^a-z0-9:_-]/g, '_').slice(0, 60); if (!vid || !page || seen.has(page)) return; seen.add(page);
    rpc('mt_visit', { p_vid: vid, p_page: page, p_lang: lang(), p_device: device() }, true).catch(() => { /* hors ligne */ }); };
  const isAdminHash = () => /^#(stats|thongke)$/i.test(location.hash);
  if (!isAdminHash()) visit('site');
  // Jeux hors ligne et scénarios ouverts
  const hook = () => { const A = window.Arcade; if (A && A.open && !A.open.__mt) { const o = A.open; A.open = function (id) { visit('g:' + id); return o.apply(this, arguments); }; A.open.__mt = 1; } };
  hook(); window.addEventListener('load', hook);
  document.addEventListener('click', e => { if (e.target.closest('#go')) setTimeout(() => { const g = window.__game && window.__game.G; if (g && g.sc != null) { const c = window.Content && window.Content[g.sc]; visit('s:' + (c && c.id != null ? c.id : g.sc)); } }, 50); }, true);

  // ---------- Page privée des statistiques ----------
  const S = {
    fr: { title: 'Statistiques du site', only: 'Réservé au compte du propriétaire du site : connecte-toi avec ce compte (bouton 👤).', auth: 'Session expirée : reconnecte-toi avec ton compte.', btn: 'Statistiques', setup: 'Lance d’abord stats.sql dans Supabase.', net: 'Connexion impossible.',
      today: 'Visiteurs aujourd’hui', week: '7 derniers jours', month: '30 derniers jours', all: 'Depuis le début', views: 'Pages vues (30 j)', perDay: 'Visiteurs par jour (30 j)', top: 'Jeux et scénarios les plus ouverts (30 j)', langs: 'Langues', dev: 'Appareils', close: 'Fermer', none: 'Pas encore de données.', ppl: 'visiteurs', phone: 'Téléphone', tablet: 'Tablette', desktop: 'Ordinateur', game: 'Jeu', sc: 'Scénario' },
    en: { title: 'Site statistics', only: 'Only for the site owner’s account: sign in with that account (👤 button).', auth: 'Session expired: sign in again.', btn: 'Statistics', setup: 'Run stats.sql in Supabase first.', net: 'Cannot connect.',
      today: 'Visitors today', week: 'Last 7 days', month: 'Last 30 days', all: 'All time', views: 'Page views (30 d)', perDay: 'Visitors per day (30 d)', top: 'Most opened games and scenarios (30 d)', langs: 'Languages', dev: 'Devices', close: 'Close', none: 'No data yet.', ppl: 'visitors', phone: 'Phone', tablet: 'Tablet', desktop: 'Computer', game: 'Game', sc: 'Scenario' },
    vi: { title: 'Thống kê truy cập', only: 'Chỉ dành cho tài khoản chủ trang: hãy đăng nhập bằng tài khoản đó (nút 👤).', auth: 'Phiên đăng nhập đã hết hạn: hãy đăng nhập lại.', btn: 'Thống kê', setup: 'Hãy chạy stats.sql trong Supabase trước.', net: 'Không kết nối được.',
      today: 'Người truy cập hôm nay', week: '7 ngày qua', month: '30 ngày qua', all: 'Từ trước đến nay', views: 'Lượt xem trang (30 ngày)', perDay: 'Người truy cập mỗi ngày (30 ngày)', top: 'Trò chơi và kịch bản được mở nhiều nhất (30 ngày)', langs: 'Ngôn ngữ', dev: 'Thiết bị', close: 'Đóng', none: 'Chưa có dữ liệu.', ppl: 'người', phone: 'Điện thoại', tablet: 'Máy tính bảng', desktop: 'Máy tính', game: 'Trò chơi', sc: 'Kịch bản' }
  };
  const t = k => (S[lang()] || S.fr)[k];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const css = `#mtStats{position:fixed;inset:0;z-index:9999;background:#0b0816e8;overflow:auto;padding:18px;color:#f3ecff;font:15px/1.45 inherit}
#mtStats .box{max-width:760px;margin:0 auto;background:#1c1530;border:1px solid #ffd27a55;border-radius:20px;padding:20px}
#mtStats h2{margin:0 0 14px;color:#ffd27a}#mtStats h3{margin:22px 0 8px;font-size:15px;color:#ffd27a}
#mtStats form{display:flex;gap:8px;flex-wrap:wrap}#mtStats input{flex:1;min-width:160px;padding:10px 12px;border-radius:12px;border:1px solid #ffffff40;background:#0e0a1c;color:#fff;font:inherit}
#mtStats button{padding:10px 16px;border-radius:12px;border:0;background:#ffd27a;color:#2a1a08;font-weight:800;cursor:pointer}#mtStats .x{float:right;background:#ffffff20;color:#fff}
#mtStats .err{color:#ff9a9a;margin-top:8px}#mtStats .kpi{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px}
#mtStats .kpi div{background:#ffffff10;border-radius:14px;padding:12px}#mtStats .kpi b{display:block;font-size:26px;color:#fff}#mtStats .kpi span{font-size:12px;opacity:.8}
#mtStats .bars{display:flex;align-items:flex-end;gap:3px;height:150px;padding-top:18px;border-bottom:1px solid #ffffff30}
#mtStats .bars i{flex:1;min-width:4px;background:linear-gradient(#ffd27a,#e88a3a);border-radius:4px 4px 0 0;position:relative}
#mtStats .bars i:hover::after{content:attr(data-t);position:absolute;bottom:100%;left:50%;transform:translateX(-50%);white-space:nowrap;background:#000;padding:2px 6px;border-radius:6px;font-size:11px;font-style:normal}
#mtStats .axis{display:flex;justify-content:space-between;font-size:11px;opacity:.7}
#mtStats table{width:100%;border-collapse:collapse}#mtStats td{padding:5px 4px;border-bottom:1px solid #ffffff14}#mtStats td.n{text-align:right;white-space:nowrap}
#mtStats .meter{height:8px;border-radius:4px;background:#ffd27a;min-width:2px}`;
  const names = () => { const m = {}; try { (window.Arcade.games || []).forEach(g => { m['g:' + g.id] = typeof g.name === 'object' ? (g.name[lang()] || g.name.fr) : g.name; }); } catch (e) { /* rien */ }
    try { const SC = window.Content; if (SC) for (const k in SC) { const ti = SC[k].name; m['s:' + String(SC[k].id).toLowerCase().replace(/[^a-z0-9:_-]/g, '_')] = typeof ti === 'object' ? (ti[lang()] || ti.fr) : ti; } } catch (e) { /* rien */ } return m; };
  const nameOf = (p, m) => m[p] ? (p[0] === 's' ? '🗝️ ' : '🎮 ') + m[p] : (p.startsWith('s:') ? '🗝️ ' + t('sc') + ' ' + p.slice(2) : '🎮 ' + p.slice(2));
  const render = (box, d) => {
    const days = d.days || [], max = Math.max(1, ...days.map(x => x.v)), m = names(), top = d.top || [], tmax = Math.max(1, ...top.map(x => x.v));
    const kv = (o, lab) => { const e = Object.entries(o || {}).sort((a, b) => b[1] - a[1]), s = e.reduce((a, b) => a + b[1], 0) || 1;
      return e.length ? `<table>${e.map(([k, v]) => `<tr><td>${esc(lab(k))}</td><td style="width:50%"><div class="meter" style="width:${Math.round(v / s * 100)}%"></div></td><td class="n">${v} · ${Math.round(v / s * 100)}%</td></tr>`).join('')}</table>` : `<p>${t('none')}</p>`; };
    const L = { fr: 'Français', en: 'English', vi: 'Tiếng Việt' };
    box.querySelector('.out').innerHTML = `<div class="kpi"><div><b>${d.today}</b><span>${t('today')}</span></div><div><b>${d.week}</b><span>${t('week')}</span></div><div><b>${d.month}</b><span>${t('month')}</span></div><div><b>${d.all}</b><span>${t('all')}</span></div><div><b>${d.views}</b><span>${t('views')}</span></div></div>
      <h3>📈 ${t('perDay')}</h3>${days.length ? `<div class="bars">${days.map(x => `<i style="height:${Math.max(3, x.v / max * 100)}%" data-t="${esc(x.d)} : ${x.v} ${t('ppl')}"></i>`).join('')}</div><div class="axis"><span>${esc(days[0].d)}</span><span>${esc(days[days.length - 1].d)}</span></div>` : `<p>${t('none')}</p>`}
      <h3>🏆 ${t('top')}</h3>${top.length ? `<table>${top.map(x => `<tr><td>${esc(nameOf(x.p, m))}</td><td style="width:35%"><div class="meter" style="width:${Math.round(x.v / tmax * 100)}%"></div></td><td class="n">${x.v} ${t('ppl')}</td></tr>`).join('')}</table>` : `<p>${t('none')}</p>`}
      <h3>🌍 ${t('langs')}</h3>${kv(d.langs, k => L[k] || k || '?')}
      <h3>📱 ${t('dev')}</h3>${kv(d.devices, k => t(k) || k || '?')}`;
  };
  const OWNER = 'lamha_26', owner = () => { try { const a = JSON.parse(localStorage.getItem('mt-acc')); return a && a.u === OWNER && a.tok ? a : null; } catch (e) { return null; } };
  const openAdmin = () => {
    if (document.getElementById('mtStats')) return;
    if (!document.getElementById('mtStatsCss')) { const st = document.createElement('style'); st.id = 'mtStatsCss'; st.textContent = css; document.head.appendChild(st); }
    const el = document.createElement('div'); el.id = 'mtStats';
    el.innerHTML = `<div class="box"><button class="x" type="button">✕ ${t('close')}</button><h2>📊 ${t('title')}</h2><div class="err">…</div><div class="out"></div></div>`;
    document.body.appendChild(el);
    const close = () => { el.remove(); if (isAdminHash()) history.replaceState(null, '', location.pathname + location.search); };
    el.querySelector('.x').onclick = close;
    const er = el.querySelector('.err'), acc = owner();
    if (!acc) { er.textContent = t('only'); return; }
    rpc('mt_stats', { p_user: acc.u, p_tok: acc.tok }).then(async r => { if (r.status === 404) { er.textContent = t('setup'); return; } const d = await r.json();
      if (!d || !d.ok) { er.textContent = t((d && d.err) || 'net') || t('net'); return; } er.textContent = ''; render(el, d); }).catch(() => { er.textContent = t('net'); });
  };
  const check = () => { if (isAdminHash()) openAdmin(); };
  window.addEventListener('hashchange', check);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', check); else check();
  // Bouton 📊 en haut de la page, seulement pour le compte propriétaire
  const paint = () => { const row = document.querySelector('#menu .langs'); if (!row) return; let b = row.querySelector('.statb');
    if (!owner()) { if (b) b.remove(); return; }
    if (!b) { b = document.createElement('button'); b.type = 'button'; b.className = 'lg statb'; b.onclick = openAdmin; const acc = row.querySelector('.accb'); acc ? acc.after(b) : row.appendChild(b); }
    b.textContent = '📊 ' + t('btn'); };
  window.MtStats = { open: openAdmin, isOwner: () => !!owner(), label: () => t('btn'), paint };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', paint); else paint();
  window.addEventListener('load', paint); document.addEventListener('click', e => { if (e.target.closest('.lg[data-l]')) setTimeout(paint, 0); });
})();
