// Compte joueur : un pseudo + un code secret. La progression (scénarios, dossiers, records, jeux) est gardée en ligne
// dans Supabase et se retrouve sur n'importe quel appareil. Sans compte, rien ne change : tout reste dans le navigateur.
(() => {
  'use strict';
  const cfg = window.LB_CONFIG || {}; if (!(cfg.url && cfg.key)) return;
  const S = {
    fr: { btn: 'Se connecter', title: 'Mon compte', intro: 'Choisis un pseudo et un code secret : ta progression (scénarios réussis, dossiers, records, jeux) est gardée en ligne et tu la retrouves sur n’importe quel appareil, avec le même pseudo et le même code.',
      login: 'Se connecter', create: 'Créer un compte', user: 'Pseudo', code: 'Code secret', code2: 'Retape le code', go: 'Valider', rules: '3 à 20 caractères : lettres sans accent, chiffres, _ . -', codeRules: 'Au moins 4 caractères. Note-le bien : il n’est pas possible de le récupérer.',
      as: 'Connecté en tant que', last: 'Dernière sauvegarde', never: 'pas encore', saveNow: 'Sauvegarder maintenant', logout: 'Se déconnecter', saved: 'Progression sauvegardée ✔', welcome: 'Bienvenue, {u} ! Ta progression est maintenant gardée en ligne.', back: 'Bon retour, {u} ! Progression récupérée.',
      errName: 'Pseudo invalide : 3 à 20 caractères (lettres sans accent, chiffres, _ . -).', errCode: 'Le code doit faire entre 4 et 32 caractères.', errSame: 'Les deux codes ne sont pas pareils.', errTaken: 'Ce pseudo est déjà pris : choisis-en un autre.',
      errNouser: 'Aucun compte avec ce pseudo. Tu peux le créer avec l’onglet « Créer un compte ».', errBad: 'Code incorrect.', errLocked: 'Trop d’essais : réessaie dans 10 minutes.', errNet: 'Impossible de joindre le serveur. Vérifie ta connexion.', errSetup: 'Les comptes ne sont pas encore activés sur le serveur.', errAuth: 'Ta session a expiré : reconnecte-toi.', errBig: 'Progression trop volumineuse pour être sauvegardée.',
      note: 'Sur un appareil partagé, pense à te déconnecter à la fin.' },
    en: { btn: 'Sign in', title: 'My account', intro: 'Pick a username and a secret code: your progress (solved scenarios, case files, records, games) is kept online and you get it back on any device with the same username and code.',
      login: 'Sign in', create: 'Create an account', user: 'Username', code: 'Secret code', code2: 'Type the code again', go: 'Confirm', rules: '3 to 20 characters: letters without accents, digits, _ . -', codeRules: 'At least 4 characters. Keep it safe: it cannot be recovered.',
      as: 'Signed in as', last: 'Last saved', never: 'not yet', saveNow: 'Save now', logout: 'Sign out', saved: 'Progress saved ✔', welcome: 'Welcome, {u}! Your progress is now kept online.', back: 'Welcome back, {u}! Progress restored.',
      errName: 'Invalid username: 3 to 20 characters (letters without accents, digits, _ . -).', errCode: 'The code must be 4 to 32 characters long.', errSame: 'The two codes do not match.', errTaken: 'That username is taken: pick another one.',
      errNouser: 'No account with that username. You can create it in the “Create an account” tab.', errBad: 'Wrong code.', errLocked: 'Too many tries: try again in 10 minutes.', errNet: 'Cannot reach the server. Check your connection.', errSetup: 'Accounts are not switched on on the server yet.', errAuth: 'Your session expired: please sign in again.', errBig: 'Progress too large to save.',
      note: 'On a shared device, remember to sign out when you finish.' },
    vi: { btn: 'Đăng nhập', title: 'Tài khoản của tôi', intro: 'Chọn một tên đăng nhập và một mã bí mật: tiến độ của bạn (kịch bản đã giải, hồ sơ, kỷ lục, trò chơi) được lưu trên mạng, mở trên máy nào cũng lấy lại được với cùng tên và mã.',
      login: 'Đăng nhập', create: 'Tạo tài khoản', user: 'Tên đăng nhập', code: 'Mã bí mật', code2: 'Nhập lại mã', go: 'Xác nhận', rules: '3 đến 20 ký tự: chữ không dấu, số, _ . -', codeRules: 'Ít nhất 4 ký tự. Hãy ghi nhớ: mã này không lấy lại được.',
      as: 'Đã đăng nhập:', last: 'Lần lưu gần nhất', never: 'chưa có', saveNow: 'Lưu ngay', logout: 'Đăng xuất', saved: 'Đã lưu tiến độ ✔', welcome: 'Chào mừng {u}! Tiến độ của bạn giờ đã được lưu trên mạng.', back: 'Chào mừng {u} quay lại! Đã khôi phục tiến độ.',
      errName: 'Tên không hợp lệ: 3 đến 20 ký tự (chữ không dấu, số, _ . -).', errCode: 'Mã phải dài từ 4 đến 32 ký tự.', errSame: 'Hai mã không giống nhau.', errTaken: 'Tên này đã có người dùng: hãy chọn tên khác.',
      errNouser: 'Không có tài khoản nào với tên này. Bạn có thể tạo ở thẻ « Tạo tài khoản ».', errBad: 'Sai mã.', errLocked: 'Nhập sai quá nhiều lần: thử lại sau 10 phút.', errNet: 'Không kết nối được máy chủ. Hãy kiểm tra mạng.', errSetup: 'Máy chủ chưa bật chức năng tài khoản.', errAuth: 'Phiên đăng nhập đã hết hạn: hãy đăng nhập lại.', errBig: 'Tiến độ quá lớn, không lưu được.',
      note: 'Nếu dùng máy chung, nhớ đăng xuất khi chơi xong.' }
  };
  const t = (k, p) => { const l = document.documentElement.lang; let s = (S[l] || S.fr)[k] || S.fr[k]; if (p) for (const n in p) s = s.split('{' + n + '}').join(p[n]); return s; };
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const $ = s => document.querySelector(s);
  const ACC = 'mt-acc', EXCL = new Set([ACC, 'mt-lang', 'mt-mute', 'mt-scores', 'mt-cm-last']);
  const ls = window.localStorage, rawSet = Storage.prototype.setItem, rawDel = Storage.prototype.removeItem;
  const getAcc = () => { try { return JSON.parse(ls.getItem(ACC)) || null; } catch { return null; } };
  const setAcc = a => { try { if (a) rawSet.call(ls, ACC, JSON.stringify(a)); else rawDel.call(ls, ACC); } catch { /* stockage bloqué */ } };
  const collect = () => { const o = {}; try { for (let i = 0; i < ls.length; i++) { const k = ls.key(i); if (k && k.startsWith('mt-') && !EXCL.has(k)) o[k] = ls.getItem(k); } } catch { /* rien */ } return o; };
  const apply = d => { if (!d || typeof d !== 'object') return 0; let n = 0; for (const k in d) if (k.startsWith('mt-') && !EXCL.has(k) && typeof d[k] === 'string') { try { rawSet.call(ls, k, d[k]); n++; } catch { /* plein */ } } return n; };
  const rpc = async (fn, body, keep) => { let r;
    try { r = await fetch(`${cfg.url}/rest/v1/rpc/${fn}`, { method: 'POST', keepalive: !!keep, headers: { apikey: cfg.key, Authorization: 'Bearer ' + cfg.key, 'Content-Type': 'application/json' }, body: JSON.stringify(body) }); }
    catch { return { ok: false, err: 'net' }; }
    if (r.status === 404) return { ok: false, err: 'setup' }; if (!r.ok) return { ok: false, err: 'net' };
    try { return await r.json(); } catch { return { ok: false, err: 'net' }; } };
  const ERR = { name: 'errName', code: 'errCode', taken: 'errTaken', nouser: 'errNouser', bad: 'errBad', locked: 'errLocked', net: 'errNet', setup: 'errSetup', auth: 'errAuth', big: 'errBig' };

  // ---------- Sauvegarde automatique ----------
  let timer = 0, saving = false, dirty = false, status = '';
  const save = async keep => { const a = getAcc(); if (!a || saving) { dirty = true; return; } saving = true; dirty = false; clearTimeout(timer);
    const res = await rpc('mt_save', { p_user: a.u, p_tok: a.tok, p_data: collect() }, keep); saving = false;
    if (res.ok) { setAcc({ ...a, at: res.at }); status = ''; } else if (res.err === 'auth') { setAcc(null); status = t('errAuth'); paintBtn(); } else status = t(ERR[res.err] || 'errNet');
    if (dirty) schedule(); paintModal(); return res; };
  const schedule = () => { if (!getAcc()) return; clearTimeout(timer); timer = setTimeout(() => save(), 4000); };
  Storage.prototype.setItem = function (k, v) { rawSet.call(this, k, v); if (this === ls && typeof k === 'string' && k.startsWith('mt-') && !EXCL.has(k)) schedule(); };
  Storage.prototype.removeItem = function (k) { rawDel.call(this, k); if (this === ls && typeof k === 'string' && k.startsWith('mt-') && !EXCL.has(k)) schedule(); };
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && timer && getAcc()) save(true); });

  // Au démarrage : si le serveur a une sauvegarde plus récente (faite sur un autre appareil), on la récupère.
  (async () => { const a = getAcc(); if (!a) return; const res = await rpc('mt_load', { p_user: a.u, p_tok: a.tok });
    if (!res.ok) { if (res.err === 'auth') { setAcc(null); paintBtn(); } return; }
    if (res.at && (!a.at || res.at > a.at + 1)) { const n = apply(res.data); setAcc({ ...a, at: res.at }); if (n && !sessionStorage.getItem('mt-acc-reload')) { sessionStorage.setItem('mt-acc-reload', '1'); location.reload(); } }
    else sessionStorage.removeItem('mt-acc-reload'); })();

  // ---------- Interface ----------
  let mode = 'login', msg = '', msgOk = false, busy = false;
  const paintBtn = () => { const row = $('#menu .langs'); if (!row) return; if (window.MtStats) setTimeout(window.MtStats.paint, 0); let b = row.querySelector('.accb'); if (!b) { b = document.createElement('button'); b.className = 'lg accb'; b.type = 'button'; b.onclick = open; row.appendChild(b); }
    const a = getAcc(); b.innerHTML = a ? `👤 ${esc(a.u)} <small>☁️</small>` : `👤 ${esc(t('btn'))}`; b.classList.toggle('on', !!a); };
  const open = () => { let box = $('#accModal'); if (!box) { box = document.createElement('section'); box.id = 'accModal'; box.className = 'screen'; document.body.appendChild(box); box.onclick = e => { if (e.target === box) box.hidden = true; }; }
    box.hidden = false; msg = ''; paintModal(); };
  const fmtAt = at => at ? new Date(at * 1000).toLocaleString(document.documentElement.lang || 'fr', { dateStyle: 'short', timeStyle: 'short' }) : t('never');
  function paintModal() { const box = $('#accModal'); if (!box || box.hidden) return; const a = getAcc();
    let body;
    if (a) body = `<p class="accme">${esc(t('as'))} <b>${esc(a.u)}</b></p><p class="cnt">${esc(t('last'))} : ${esc(fmtAt(a.at))}</p>${status ? `<p class="accmsg">${esc(status)}</p>` : ''}
      <div class="accrow"><button class="btn gold" id="accSave"${busy ? ' disabled' : ''}>☁️ ${esc(t('saveNow'))}</button><button class="btn" id="accOut">${esc(t('logout'))}</button>${window.MtStats && window.MtStats.isOwner() ? `<button class="btn" id="accStats">📊 ${esc(window.MtStats.label())}</button>` : ''}</div>${msg ? `<p class="accmsg${msgOk ? ' ok' : ''}">${esc(msg)}</p>` : ''}<p class="cnt">${esc(t('note'))}</p>`;
    else body = `<p class="accintro">${esc(t('intro'))}</p><div class="tabs">${[['login', 'login'], ['new', 'create']].map(([m, k]) => `<button class="tab${mode === m ? ' on' : ''}" data-m="${m}">${esc(t(k))}</button>`).join('')}</div>
      <form id="accForm" class="accform" autocomplete="on"><label>${esc(t('user'))}<input id="accU" name="username" autocomplete="username" maxlength="20" autocapitalize="none" spellcheck="false" required></label>
      ${mode === 'new' ? `<small>${esc(t('rules'))}</small>` : ''}<label>${esc(t('code'))}<input id="accC" name="password" type="password" autocomplete="${mode === 'new' ? 'new-password' : 'current-password'}" maxlength="32" required></label>
      ${mode === 'new' ? `<label>${esc(t('code2'))}<input id="accC2" type="password" autocomplete="new-password" maxlength="32" required></label><small>${esc(t('codeRules'))}</small>` : ''}
      <button class="btn gold" type="submit"${busy ? ' disabled' : ''}>${esc(t(mode === 'new' ? 'create' : 'login'))}</button></form>${msg ? `<p class="accmsg${msgOk ? ' ok' : ''}">${esc(msg)}</p>` : ''}`;
    const keepU = $('#accU') ? $('#accU').value : '';
    box.innerHTML = `<div class="panel accpanel"><div class="ph"><h2>👤 ${esc(t('title'))}</h2><button class="btn" id="accClose">✕</button></div>${body}</div>`;
    if ($('#accU')) $('#accU').value = keepU;
    $('#accClose').onclick = () => { box.hidden = true; };
    box.querySelectorAll('[data-m]').forEach(b => { b.onclick = () => { mode = b.dataset.m; msg = ''; paintModal(); }; });
    if ($('#accForm')) $('#accForm').onsubmit = e => { e.preventDefault(); submit(); };
    if ($('#accSave')) $('#accSave').onclick = async () => { busy = true; paintModal(); const r = await save(); busy = false; msg = r && r.ok ? t('saved') : ''; msgOk = !!(r && r.ok); paintModal(); };
    if ($('#accOut')) $('#accOut').onclick = async () => { const a2 = getAcc(); if (a2) { if (timer) await save(); rpc('mt_logout', { p_user: a2.u, p_tok: a2.tok }); } setAcc(null); clearTimeout(timer); timer = 0; status = ''; msg = ''; mode = 'login'; paintBtn(); paintModal(); };
    if ($('#accStats')) $('#accStats').onclick = () => window.MtStats.open();
  }
  async function submit() { const u = ($('#accU').value || '').trim().toLowerCase(), c = $('#accC').value || '';
    const fail = k => { msg = t(k); msgOk = false; paintModal(); };
    if (!/^[a-z0-9_.-]{3,20}$/.test(u)) return fail('errName'); if (c.length < 4 || c.length > 32) return fail('errCode');
    if (mode === 'new' && c !== ($('#accC2').value || '')) return fail('errSame');
    busy = true; msg = ''; paintModal();
    if (mode === 'new') { const res = await rpc('mt_register', { p_user: u, p_code: c }); busy = false;
      if (!res.ok) return fail(ERR[res.err] || 'errNet');
      setAcc({ u: res.user || u, tok: res.tok, at: 0 }); await save(); if (!ls.getItem('mt-name')) ls.setItem('mt-name', JSON.stringify(res.user || u)); msg = t('welcome', { u: res.user || u }); msgOk = true; paintBtn(); paintModal(); return; }
    const res = await rpc('mt_login', { p_user: u, p_code: c }); busy = false;
    if (!res.ok) return fail(ERR[res.err] || 'errNet');
    setAcc({ u: res.user || u, tok: res.tok, at: res.at || 0 }); const n = apply(res.data); await save();
    if (!ls.getItem('mt-name')) ls.setItem('mt-name', JSON.stringify(res.user || u)); msg = t('back', { u: res.user || u }); msgOk = true; paintBtn(); paintModal();
    if (n) setTimeout(() => location.reload(), 900); }

  const menu = $('#menu'); if (menu) new MutationObserver(() => { if (!menu.querySelector('.accb')) paintBtn(); }).observe(menu, { childList: true, subtree: true });
  document.addEventListener('click', e => { if (e.target.closest('.lg[data-l]')) setTimeout(() => { paintBtn(); paintModal(); }, 0); });
  document.addEventListener('keydown', e => { const b = $('#accModal'); if (e.key === 'Escape' && b && !b.hidden) b.hidden = true; });
  paintBtn();
})();
