// Jeux hors ligne, quinzième série : les couleurs (mélanger, ranger un dégradé, trouver la teinte différente).
// Code, dessins et règles écrits de zéro. Tout le hasard du jeu passe par Math.random, dans init : en Défi, les deux joueurs reçoivent la même partie.
(() => {
  'use strict';
  const A = window.Arcade; if (!A || !A.kit || !A.outils || !A.outils.manches) return;
  const { add, T, X, u, click, beep, rnd, shuffle, fmtT } = A.kit, { circ, table, rr, barre, mot, consigne, verdict, manches, lisse } = A.outils, TAU = Math.PI * 2;
  const S = {
    adv: T('Donne au caméléon la couleur du mur', 'Give the chameleon the colour of the wall', 'Pha cho tắc kè giống màu bức tường'), drops: T('{n} gouttes dans la recette', '{n} drops in the recipe', 'Công thức gồm {n} giọt'), mine: T('Ton mélange : {n}/{m}', 'Your mix: {n}/{m}', 'Bạn đã pha: {n}/{m}'), rec: T('La recette', 'The recipe', 'Công thức đúng'),
    undo: T('Enlever une goutte', 'Remove a drop', 'Bớt một giọt'), empty: T('Vider', 'Empty', 'Đổ đi'), ok: T('Valider', 'Check', 'Chốt'), full: T('Le bol est plein', 'The bowl is full', 'Bát đầy rồi'), none: T('Ajoute d’abord de la peinture', 'Add some paint first', 'Hãy cho màu vào trước'),
    swap: T('Échange les cases pour refaire le dégradé', 'Swap tiles to rebuild the gradient', 'Đổi chỗ các ô để màu chuyển dần'), left: T('mal placées', 'out of place', 'ô sai chỗ'), done: T('Dégradé parfait !', 'Perfect gradient!', 'Dải màu hoàn hảo!'), moves: T('échanges', 'swaps', 'lần đổi'),
    odd: T('Touche celui qui n’a pas la même couleur', 'Tap the one with a different colour', 'Chạm vào bạn có màu khác'), found: T('Trouvés', 'Found', 'Tìm được'),
  };
  const L = (s, p) => { let t = X(S[s]); if (p) for (const n in p) t = t.split('{' + n + '}').join(p[n]); return t; };

  // ================= Outils de couleur (sRGB et OKLab : une distance proche de ce que voit l'œil) =================
  const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), css = c => `rgb(${c.map(v => Math.round(Math.max(0, Math.min(255, v)))).join(',')})`, mel = (a, b, f) => a.map((v, i) => v + (b[i] - v) * f);
  const lin = v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4, gam = v => 255 * (v <= .0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - .055);
  const lab = c => { const [r, g, b] = c.map(lin), l = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b), m = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b), s = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b);
    return [.2104542553 * l + .793617785 * m - .0040720468 * s, 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, .0259040371 * l + .7827717662 * m - .808675766 * s]; };
  const brut = ([a, b, c]) => { const l = (a + .3963377774 * b + .2158037573 * c) ** 3, m = (a - .1055613458 * b - .0638541728 * c) ** 3, s = (a - .0894841775 * b - 1.291485548 * c) ** 3; return [4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s, -.0041960863 * l - .7034186147 * m + 1.707614701 * s]; };
  const rgb = q => brut(q).map(v => gam(Math.max(0, Math.min(1, v)))), dans = q => brut(q).every(v => v > -.002 && v < 1.002), ecart = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]), LCH = (l, c, h) => [l, c * Math.cos(h), c * Math.sin(h)];

  // ================= Mélange de peintures : jaune + bleu donne du vert, les trois ensemble du brun =================
  const POTS = ['#e6322e', '#ffd21f', '#1f6fe0', '#ffffff', '#1d1a22'].map(hex);   // rouge, jaune, bleu, blanc, noir
  const CUBE = { '100': POTS[0], '010': POTS[1], '001': POTS[2], '110': hex('#f7861c'), '101': hex('#7c3aa8'), '011': hex('#2f9e44'), '111': hex('#6b4226'), '000': POTS[3] };
  const peint = n => { const s = n.reduce((a, b) => a + b, 0); if (!s) return hex('#ddd6c8'); const m = Math.max(n[0], n[1], n[2]); let c = [0, 0, 0];
    if (m) { const f = [n[0] / m, n[1] / m, n[2] / m]; for (const k in CUBE) { const w = [0, 1, 2].reduce((p, i) => p * (k[i] === '1' ? f[i] : 1 - f[i]), 1); c = c.map((v, i) => v + CUBE[k][i] * w); } const w = n[3] / (s - n[4]); c = mel(c, POTS[3], w); } else c = n[3] ? POTS[3] : POTS[4];
    return mel(c, POTS[4], n[4] / s); };
  const pgcd = (a, b) => b ? pgcd(b, a % b) : a;
  const recettes = lv => { const TAILLE = [[2, 2, 2, 3, 3, 3, 3, 4], [2, 3, 3, 4, 4, 5, 5, 6], [3, 4, 5, 5, 6, 6, 7, 8]][lv], R = [];
    for (const t of TAILLE) for (let e = 0; e < 600; e++) { const n = [0, 0, 0, 0, 0]; for (let i = 0; i < t; i++) n[rnd(lv ? 5 : 4)]++; if (n.reduce(pgcd) > 1 || !(n[0] + n[1] + n[2]) || n.filter(v => v).length < 2 || n[4] * 3 > t) continue; const q = lab(peint(n)); if (e < 500 && R.some(r => ecart(r.q, q) < .075)) continue; R.push({ n, t, q }); break; }
    return R; };
  const note = (a, b) => 100 - Math.max(0, ecart(lab(a), lab(b)) - .004) * 420;

  // Le caméléon : corps à la couleur du mélange, donc presque invisible quand le mélange est juste
  const cameleon = (x, z, c, t, content) => { const f = css(c), o = css(mel(c, [0, 0, 0], .2)), cl = css(mel(c, [255, 255, 255], .28)); x.save(); x.scale(z, z); x.lineCap = x.lineJoin = 'round';
    x.strokeStyle = '#6a4326'; x.lineWidth = .34; x.beginPath(); x.moveTo(-4.6, 1.42); x.quadraticCurveTo(0, 1.05, 4.6, 1.5); x.stroke(); x.strokeStyle = '#8f6038'; x.lineWidth = .1; x.beginPath(); x.moveTo(-4.5, 1.33); x.quadraticCurveTo(0, .96, 4.5, 1.4); x.stroke();
    const forme = (w, s) => { x.strokeStyle = s; x.lineWidth = .42 + w; x.beginPath(); for (let i = 0; i <= 46; i++) { const a = i / 46 * 9.6, r = .95 - i / 46 * .78, p = 2.75 + Math.cos(a - 2.2) * r, q = .35 + Math.sin(a - 2.2) * r; x[i ? 'lineTo' : 'moveTo'](p, q); } x.moveTo(1.3, .1); x.quadraticCurveTo(1.9, .1, 2.2, -.4); x.stroke();
      x.lineWidth = .4 + w; for (const p of [-1.25, .95]) { x.beginPath(); x.moveTo(p, .4); x.lineTo(p - .28, .9); x.lineTo(p - .05, 1.2); x.stroke(); }
      x.fillStyle = s; x.beginPath(); x.ellipse(-.1, -.12, 1.9 + w / 2, .92 + w / 2, -.04, 0, TAU); x.fill(); x.beginPath(); x.ellipse(-2.2, -.42, .98 + w / 2, .74 + w / 2, .12, 0, TAU); x.fill(); x.beginPath(); x.moveTo(-2.6, -.95 - w / 2); x.quadraticCurveTo(-1.5, -2.1 - w / 2, -1.05, -.7); x.closePath(); x.fill(); };
    forme(.13, o); forme(0, f); x.fillStyle = cl; for (const [p, q, r] of [[-.9, -.5, .13], [-.2, -.66, .17], [.55, -.52, .14], [-.5, -.05, .11], [.2, -.12, .12], [1.05, -.15, .1]]) { x.beginPath(); x.arc(p, q, r, 0, TAU); x.fill(); }
    x.strokeStyle = '#3a2020'; x.lineWidth = .075; x.beginPath(); if (content) x.arc(-2.62, -.4, .5, .45, 1.75); else { x.moveTo(-3.02, -.02); x.quadraticCurveTo(-2.6, .12, -2.25, -.04); } x.stroke(); x.fillStyle = '#ff7a9a66'; x.beginPath(); x.ellipse(-1.85, -.14, .19, .12, 0, 0, TAU); x.fill();
    x.fillStyle = cl; x.beginPath(); x.arc(-2.4, -.62, .42, 0, TAU); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.arc(-2.4, -.62, .31, 0, TAU); x.fill(); const p = Math.sin(t * .9) * .09, ferme = t % 4.2 < .13; if (ferme) { x.fillStyle = cl; x.beginPath(); x.arc(-2.4, -.62, .32, 0, TAU); x.fill(); } else { x.fillStyle = '#221418'; x.beginPath(); x.arc(-2.4 + p, -.6, .18, 0, TAU); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.arc(-2.46 + p, -.67, .065, 0, TAU); x.fill(); } x.restore(); };
  const goutte = (x, a, b, r, c) => { x.beginPath(); x.moveTo(a, b - r * 1.6); x.quadraticCurveTo(a + r * 1.05, b - r * .3, a + r, b + r * .1); x.arc(a, b + r * .1, r, 0, Math.PI); x.quadraticCurveTo(a - r * 1.05, b - r * .3, a, b - r * 1.6); x.fillStyle = css(c); x.fill(); x.strokeStyle = '#ffffffb0'; x.lineWidth = r * .16; x.stroke(); };

  add({ id: 'phamau', c: ['#ffb03a', '#3a5ac0'], name: T('Le caméléon peintre', 'Paint the Chameleon', 'Pha màu tắc kè'), best: 'high', levels: true, fmt: v => v + ' pts',
    help: T('Touche les pots pour verser des gouttes dans le bol. Le caméléon prend la couleur du mélange : trouve celle du mur pour le cacher, puis valide. Rouge et jaune donnent de l’orange, jaune et bleu du vert, rouge et bleu du violet ; le blanc éclaircit, le noir assombrit. Huit manches, 100 points chacune. En moyen et en difficile, on ne peut pas enlever une goutte, et vider le bol coûte 10 points.',
      'Tap the pots to drip paint into the bowl. The chameleon takes the colour of your mix: match the wall to hide it, then check. Red and yellow make orange, yellow and blue make green, red and blue make purple; white lightens, black darkens. Eight rounds, 100 points each. On medium and hard, you can’t remove a drop, and emptying the bowl costs 10 points.',
      'Chạm vào các hũ để nhỏ màu vào bát. Tắc kè sẽ mang màu bạn pha: hãy pha giống màu bức tường để tắc kè ẩn mình, rồi bấm Chốt. Đỏ và vàng ra cam, vàng và xanh dương ra xanh lá, đỏ và xanh dương ra tím; trắng làm màu nhạt đi, đen làm màu tối lại. Có tám lượt, mỗi lượt 100 điểm. Ở mức vừa và khó, không bớt được giọt nào, và đổ bát đi bị trừ 10 điểm.'),
    icon: '',
    init(k) { const lv = k.level(), R = recettes(lv), np = lv ? 5 : 4, MAX = 12; let ordre = [], couleur = peint([0, 0, 0, 0, 0]), vole = [], temps = 0, malus = 0, sec = 0, avis = 'none';
      const compte = () => { const n = [0, 0, 0, 0, 0]; ordre.forEach(i => n[i]++); return n; };
      const neuve = () => { ordre = []; vole = []; malus = 0; }, M = manches(k, R.length, neuve);
      const potX = (o, i) => o.W * (i + .5) / np;
      const tb = table(k, 1.16, 520, (x, o) => { const z = o.W / 10, r = R[M.i], mur = peint(r.n), n = compte();
        rr(x, 0, 0, o.W, o.H, z * .3, '#f3e6cf'); rr(x, z * .25, z * 1.3, z * 9.5, z * 4.75, z * .4, css(mur));
        x.save(); x.beginPath(); x.roundRect(z * .25, z * 1.3, z * 9.5, z * 4.75, z * .4); x.clip(); x.translate(z * 4.95, z * 3.75); cameleon(x, z * 1.03, couleur, temps, M.note != null && M.note >= 85); x.restore();
        // bol, gouttes déjà versées et recette dévoilée
        const by = z * 7.35; x.fillStyle = '#0002'; x.beginPath(); x.ellipse(o.W / 2, by + z * .98, z * 1.5, z * .2, 0, 0, TAU); x.fill(); x.fillStyle = '#fffdf8'; x.beginPath(); x.moveTo(z * 3.2, by - z * .35); x.bezierCurveTo(z * 3.3, by + z * 1.35, z * 6.7, by + z * 1.35, z * 6.8, by - z * .35); x.fill(); x.fillStyle = '#e4d6bf'; x.beginPath(); x.ellipse(o.W / 2, by - z * .35, z * 1.8, z * .52, 0, 0, TAU); x.fill(); x.fillStyle = ordre.length ? css(couleur) : '#f7efe0'; x.beginPath(); x.ellipse(o.W / 2, by - z * .32, z * 1.6, z * .42, 0, 0, TAU); x.fill(); x.fillStyle = '#ffffff40'; x.beginPath(); x.ellipse(o.W / 2 - z * .6, by - z * .42, z * .5, z * .1, -.15, 0, TAU); x.fill();
        const rangee = (l, g, d, yy) => l.forEach((i, j) => goutte(x, g + (j % 4 + .5) * (d - g) / 4, yy + (j / 4 | 0) * z * .62, z * .19, POTS[i])), petit = (s, a, yy) => { let t = z * .37; x.font = `800 ${t}px system-ui`; const w = x.measureText(s).width; if (w > z * 2.85) t *= z * 2.85 / w; mot(x, s, a, yy, t, '#4a3020'); };
        petit(L('mine', { n: ordre.length, m: MAX }), z * 1.65, z * 6.42); rangee(ordre, z * .4, z * 2.9, z * 7.15);
        if (M.note != null) { petit(L('rec'), z * 8.35, z * 6.42); rangee(r.n.flatMap((v, i) => Array(v).fill(i)), z * 7.1, z * 9.6, z * 7.15); } else { petit(L('drops', { n: r.t }), z * 8.35, z * 6.42); for (let j = 0; j < r.t; j++) { const a = z * 7.1 + (j % 4 + .5) * z * .625, b = z * 7.15 + (j / 4 | 0) * z * .62; x.setLineDash([z * .08, z * .06]); x.strokeStyle = '#4a302088'; x.lineWidth = z * .05; x.beginPath(); x.arc(a, b, z * .19, 0, TAU); x.stroke(); x.setLineDash([]); } }
        // pots
        for (let i = 0; i < np; i++) { const a = potX(o, i), h = z * 9.15, w = z * .72; rr(x, a - w, h, w * 2, z * 1.75, z * .22, '#c9ced8'); rr(x, a - w, h + z * .45, w * 2, z * .8, 0, css(POTS[i])); rr(x, a - w, h, w * .3, z * 1.75, z * .12, '#ffffff66'); x.fillStyle = '#9aa2b0'; x.beginPath(); x.ellipse(a, h, w * 1.05, z * .26, 0, 0, TAU); x.fill(); x.fillStyle = css(POTS[i]); x.beginPath(); x.ellipse(a, h, w * .92, z * .2, 0, 0, TAU); x.fill(); if (n[i]) { circ(x, a + w * .95, h + z * .1, z * .33, '#2a1408'); mot(x, String(n[i]), a + w * .95, h + z * .12, z * .42, '#ffe9a8'); } }
        vole.forEach(v => { const f = lisse(v.t), a = potX(o, v.i) + (o.W / 2 - potX(o, v.i)) * f, b = z * 9.1 + (by - z * .3 - z * 9.1) * f - Math.sin(f * Math.PI) * z * 1.1; goutte(x, a, b, z * .27, POTS[v.i]); });
        if (M.note != null) verdict(x, o, M.note, M.t); else consigne(x, o, sec > 0 ? L(avis) : L('adv'), z * 1.25); });
      const dit = s => { avis = s; sec = 1.6; beep(170, .1, 'square', .03); };
      tb.boucle = dt => { temps += dt; M.t += dt; sec -= dt; vole.forEach(v => { v.t += dt * 3.2; }); vole = vole.filter(v => v.t < 1); const c = peint(compte()); couleur = mel(couleur, c, Math.min(1, dt * 7)); };
      const libre = () => M.note == null && !M.fin && !k.busy();
      const verse = i => { if (!libre() || i < 0 || i >= np) return; if (ordre.length >= MAX) return dit('full'); ordre.push(i); vole.push({ i, t: 0 }); beep(300 + i * 70, .09, 'sine', .05); };
      const enleve = () => { if (!libre() || lv || !ordre.length) return; click(); ordre.pop(); }, vide = () => { if (!libre() || !ordre.length) return; click(); ordre = []; vole = []; if (lv) malus += 10; };
      const valide = () => { if (!libre()) return; if (!ordre.length) return dit('none'); couleur = peint(compte()); vole = []; M.donne(note(couleur, peint(R[M.i].n)) - malus, 2600); };
      k.on(tb.cv, 'pointerdown', e => { const [a, b] = tb.pt(e), z = tb.W / 10; if (b < z * 8.6) return; e.preventDefault(); verse(Math.floor(a / tb.W * np)); });
      const bas = barre(k, [...(lv ? [] : [['u', '↶ ' + L('undo')]]), ['e', '↺ ' + L('empty') + (lv ? ' (−10)' : '')], ['o', '✓ ' + L('ok'), 1]]); bas.onclick = e => { const b = e.target.closest('[data-b]'); if (b) ({ u: enleve, e: vide, o: valide })[b.dataset.b](); };
      k.key(e => { if (e.key >= '1' && e.key <= '5') verse(+e.key - 1); else if (e.key === 'Backspace') { e.preventDefault(); lv ? vide() : enleve(); } else if (e.key === 'Enter' && e.target.tagName !== 'BUTTON') valide(); });
      window.__t15 = { M, R, verse, enleve, vide, valide, ordre: () => ordre, peint, note, sig: () => R.map(r => r.n) }; M.aff(); } });

  // ================= Le dégradé =================
  const nappe = (nc, nl, serre) => { for (let e = 0; e < 4000; e++) { const h = Math.random() * TAU, d = (Math.random() < .5 ? 1 : -1) * (.65 + Math.random() * .5), l = .5 + Math.random() * .12, c = .1 + Math.random() * .06, s = Math.random() < .5;
      const K = [LCH(l + .28, c * .85, h), LCH(l + .2, c, h + d), LCH(l - .04, c, h - d * .5), LCH(l - .1, c * .9, h + d * 1.5)], Q = []; if (s) K.reverse();
      for (let i = 0; i < nl; i++) for (let j = 0; j < nc; j++) { const a = j / (nc - 1), b = i / (nl - 1); Q.push([0, 1, 2].map(n => (K[0][n] * (1 - a) + K[1][n] * a) * (1 - b) + (K[2][n] * (1 - a) + K[3][n] * a) * b)); }
      if (!Q.every(q => dans(q) && Math.hypot(q[1], q[2]) > .055)) continue;   // jamais de case grise
       let ok = true; for (let i = 0; i < Q.length && ok; i++) for (let j = i + 1; j < Q.length; j++) if (ecart(Q[i], Q[j]) < serre) { ok = false; break; } if (ok || e > 3500) return Q; }
    return null; };
  add({ id: 'xepmau', c: ['#ff9ac0', '#5a4ac0'], name: T('Le dégradé', 'Gradient', 'Xếp dải màu'), best: 'low', levels: true, fmt: fmtT,
    help: T('Les cases sont mélangées : remets-les pour que les couleurs changent doucement d’un coin à l’autre. Touche deux cases pour les échanger, ou fais glisser l’une sur l’autre. Les cases marquées d’un point sont déjà à leur place et ne bougent pas.',
      'The tiles are shuffled: put them back so the colours change smoothly from corner to corner. Tap two tiles to swap them, or drag one onto the other. Tiles with a dot are already in place and don’t move.',
      'Các ô bị xáo trộn: hãy xếp lại để màu chuyển dần từ góc này sang góc kia. Chạm vào hai ô để đổi chỗ, hoặc kéo ô này thả lên ô kia. Những ô có dấu chấm đã đúng chỗ và không di chuyển được.'),
    icon: '',
    init(k) { const lv = k.level(), [nc, nl] = [[4, 5], [5, 7], [7, 9]][lv], N = nc * nl, Q = nappe(nc, nl, [.05, .034, .022][lv]) || nappe(nc, nl, 0), C = Q.map(q => css(rgb(q)));
      const coin = i => { const c = i % nc, l = i / nc | 0, bx = !c || c === nc - 1, by = !l || l === nl - 1; return bx && by || (lv === 1 && by && c % 2 === 0) || (lv === 2 && (bx || by) && (c + l) % 2 === 0); };
      const libres = [...Array(N).keys()].filter(i => !coin(i)), P = [...Array(N).keys()]; for (let e = 0; e < 60; e++) { const m = shuffle(libres.slice()); libres.forEach((c, i) => { P[c] = m[i]; }); if (libres.filter(c => P[c] === c).length <= 1) break; }
      let sel = -1, tire = null, coups = 0, s = 0, fin = false, ft = 0, anim = [];
      const faux = () => P.filter((v, i) => v !== i).length, aff = () => { k.stat(`${u('time')} <b>${fmtT(s)}</b>`); k.side(`<b>${faux()}</b> ${L('left')}`); };
      const geo = o => { const z = o.W / 10, h = z * 1.3, c = Math.min((o.W - z * .4) / nc, (o.H - h - z * .2) / nl); return { z, c, X0: (o.W - c * nc) / 2, Y0: h + (o.H - h - z * .2 - c * nl) / 2 }; };
      const tb = table(k, (nl / nc) * .96 + .15, lv === 2 ? 500 : 460, (x, o) => { const { z, c, X0, Y0 } = geo(o); rr(x, 0, 0, o.W, o.H, z * .3, '#211a2c'); const pose = (i, a, b, e) => { rr(x, a + c * (1 - e) / 2, b + c * (1 - e) / 2, c * e + .6, c * e + .6, fin ? 0 : c * .1, C[P[i]]); };
        for (let i = 0; i < N; i++) { const a = X0 + i % nc * c, b = Y0 + (i / nc | 0) * c; if (tire && tire.b && tire.i === i) continue; const an = anim.find(q => q.i === i), e = fin ? 1 + Math.sin(Math.max(0, Math.min(1, ft * 2.2 - (i % nc + (i / nc | 0)) * .12)) * Math.PI) * .08 : an ? .7 + .28 * lisse(an.t) : i === sel ? .84 : .98; pose(i, a, b, e); if (i === sel && !fin) { x.strokeStyle = '#fff'; x.lineWidth = Math.max(2, c * .06); x.strokeRect(a + c * .07, b + c * .07, c * .86, c * .86); } if (coin(i) && !fin) circ(x, a + c / 2, b + c / 2, Math.max(2, c * .06), Q[P[i]][0] > .62 ? '#0008' : '#fffb'); }
        if (tire && tire.b) { x.save(); x.shadowColor = '#000a'; x.shadowBlur = c * .3; pose(tire.i, tire.x - c / 2, tire.y - c / 2, 1.12); x.restore(); } consigne(x, o, L(fin ? 'done' : 'swap'), z * 1.2); });
      tb.boucle = dt => { if (fin) ft += dt; anim.forEach(a => { a.t += dt * 5; }); anim = anim.filter(a => a.t < 1); };
      k.every(() => { if (!fin && !k.busy()) { s++; aff(); } }, 1000);
      const ici = (a, b) => { const g = geo(tb), c = Math.floor((a - g.X0) / g.c), l = Math.floor((b - g.Y0) / g.c); return c < 0 || l < 0 || c >= nc || l >= nl ? -1 : l * nc + c; };
      const echange = (a, b) => { if (fin || a === b || a < 0 || b < 0 || coin(a) || coin(b)) return false; [P[a], P[b]] = [P[b], P[a]]; coups++; anim.push({ i: a, t: 0 }, { i: b, t: 0 }); beep(480, .07, 'triangle', .04); aff(); if (!faux()) { fin = true; sel = -1; [523, 659, 784, 1047].forEach((f, i) => k.later(() => beep(f, .2, 'triangle', .05), i * 110)); k.later(() => k.end(true, `${coups} ${L('moves')} · ${fmtT(s)}`, false, s), 1700); } return true; };
      tb.cv.style.touchAction = 'none';
      k.on(tb.cv, 'pointerdown', e => { if (fin || k.busy() || !e.isPrimary) return; e.preventDefault(); const [a, b] = tb.pt(e), i = ici(a, b); if (i < 0) return; if (coin(i)) { beep(170, .08, 'square', .025); sel = -1; return; } tire = { i, x0: a, y0: b, x: a, y: b, b: false }; });
      k.on(window, 'pointermove', e => { if (!tire || !e.isPrimary) return; const [a, b] = tb.pt(e); tire.x = a; tire.y = b; if (Math.hypot(a - tire.x0, b - tire.y0) > 9) { tire.b = true; sel = -1; } });
      k.on(window, 'pointerup', e => { if (!tire || !e.isPrimary) return; const t = tire; tire = null; if (t.b) echange(t.i, ici(t.x, t.y)); else if (sel < 0) { sel = t.i; beep(620, .04, 'sine', .03); } else { const q = sel; sel = -1; echange(q, t.i); } }); k.on(window, 'pointercancel', () => { tire = null; });
      window.__t15 = { P: () => P, Q, N, coin, echange, faux, fin: () => fin, pos: i => { const g = geo(tb); return [(g.X0 + (i % nc + .5) * g.c) / tb.W, (g.Y0 + ((i / nc | 0) + .5) * g.c) / tb.H]; }, sig: () => [P.slice(), C] }; aff(); } });

  // ================= L'intrus : une teinte à peine différente, de plus en plus proche =================
  add({ id: 'lechmau', c: ['#7ad8c0', '#c04a7a'], name: T('La teinte intruse', 'Odd Shade Out', 'Tìm màu khác'), best: 'high', levels: true, fmt: v => v + ' pts',
    help: T('Parmi les petites boules, une seule n’a pas tout à fait la même couleur : touche-la. Il y en a de plus en plus, et la différence devient de plus en plus fine. Tu as 60 secondes ; une erreur enlève 3 secondes.',
      'Among the little blobs, just one isn’t quite the same colour: tap it. There are more and more of them, and the difference gets smaller and smaller. You have 60 seconds; a mistake costs 3 seconds.',
      'Trong đám bóng nhỏ, chỉ có một bạn hơi khác màu: hãy chạm vào bạn ấy. Càng chơi càng đông bóng và màu càng giống nhau. Bạn có 60 giây; chạm sai bị trừ 3 giây.'),
    icon: '',
    init(k) { const lv = k.level(), TOURS = Array.from({ length: 160 }, (_, i) => { const n = Math.min([6, 7, 8][lv], 2 + Math.floor((i + 1) / 2)), d = Math.max([.032, .024, .018][lv], [.15, .12, .1][lv] * [.93, .92, .91][lv] ** i); let a, b; for (let e = 0; e < 400; e++) { const h = Math.random() * TAU, l = .56 + Math.random() * .22, c = .07 + Math.random() * .08, q = rnd(3), s = Math.random() < .5 ? -1 : 1; a = LCH(l, c, h); b = q === 0 ? LCH(l + d * s, c, h) : LCH(l + d * .55 * s, c, h + s * 2 * Math.asin(Math.min(.95, d * .835 / 2 / c))); if (dans(a) && dans(b)) break; } return { n, d, a: rgb(a), b: rgb(b), i: rnd(n * n) }; });
      let no = 0, pts = 0, t = 60, parti = false, fin = false, vie = 0, ap = 0, rate = -1, rt = 0, bon = 0, h0 = 0;
      const aff = () => { k.stat(`⏱ <b>${Math.max(0, Math.ceil(t))}</b>`); k.side(`${L('found')} <b>${pts}</b>`); };
      const geo = o => { const z = o.W / 10, n = TOURS[no].n, c = z * 9.4 / n; return { z, n, c, X0: z * .3, Y0: z * 1.75 }; };
      const boule = (x, r, c, humeur, i) => { x.fillStyle = css(c); x.beginPath(); x.roundRect(-r, -r * .92, r * 2, r * 1.84, r * .82); x.fill(); const cl = ((vie + i * .37) % 3.4) < .1; x.fillStyle = x.strokeStyle = '#2a1a24'; x.lineCap = 'round'; x.lineWidth = Math.max(1, r * .08); for (const s of [-1, 1]) { x.beginPath(); if (humeur > 0) x.arc(s * r * .34, -r * .02, r * .13, Math.PI, TAU); else if (cl) { x.moveTo(s * r * .34 - r * .1, -r * .08); x.lineTo(s * r * .34 + r * .1, -r * .08); } else { x.arc(s * r * .34, -r * .08, r * .1, 0, TAU); x.fill(); continue; } x.stroke(); } x.beginPath(); if (humeur < 0) x.arc(0, r * .48, r * .17, Math.PI * 1.15, Math.PI * 1.85); else x.arc(0, r * .13, r * .19, Math.PI * .15, Math.PI * .85); x.stroke(); };
      const tb = table(k, 1.15, 500, (x, o) => { const { z, n, c, X0, Y0 } = geo(o), T_ = TOURS[no]; rr(x, 0, 0, o.W, o.H, z * .3, '#f5efe6'); rr(x, z * .3, z * 1.3, z * 9.4, z * .26, z * .13, '#0002'); const w = z * 9.4 * Math.max(0, t) / 60; if (w > z * .26) rr(x, z * .3, z * 1.3, w, z * .26, z * .13, t < 10 ? '#f0443c' : '#38b45c');
        for (let i = 0; i < n * n; i++) { const e = lisse(Math.min(1, ap * 5)), a = X0 + (i % n + .5) * c, b = Y0 + ((i / n | 0) + .5) * c, moi = i === T_.i, h = bon > 0 && moi ? 1 : fin && moi ? 1 : rate === i && rt > 0 ? -1 : 0; x.save(); x.translate(a + (h < 0 ? Math.sin(rt * 60) * c * .05 : 0), b - (h > 0 ? Math.abs(Math.sin(vie * 9)) * c * .06 : 0)); if ((fin || bon > 0) && moi) { x.strokeStyle = '#2a1a24'; x.lineWidth = Math.max(2, c * .04); x.beginPath(); x.roundRect(-c * .48, -c * .47, c * .96, c * .94, c * .3); x.stroke(); } boule(x, c * .42 * e, moi ? T_.b : T_.a, h, i); x.restore(); } consigne(x, o, L('odd'), z * 1.2); });
      const suite = () => { no = Math.min(TOURS.length - 1, no + 1); ap = 0; rate = -1; aff(); };
      const arret = () => { if (fin) return; fin = true; t = 0; aff(); k.high(pts); beep(330, .3, 'triangle', .05); k.later(() => k.end(pts >= 10, `${L('found')} : ${pts}`, false, pts), 1600); };
      tb.boucle = dt => { const h = performance.now(), dr = h0 ? Math.min(.5, (h - h0) / 1000) : 0; h0 = h; vie += dt; ap += dt; rt -= dt; if (bon > 0) { bon -= dt; if (bon <= 0) suite(); } else if (parti && !fin && !k.busy()) { const a = Math.ceil(t); t -= dr; if (Math.ceil(t) !== a) aff(); if (t <= 0) arret(); } };
      const touche = i => { if (fin || bon > 0 || k.busy() || i < 0) return; parti = true; if (i === TOURS[no].i) { pts++; bon = .34; beep(560 + Math.min(20, pts) * 22, .12, 'triangle', .05); aff(); } else { rate = i; rt = .4; t -= 3; beep(170, .14, 'square', .03); aff(); if (t <= 0) arret(); } };
      k.on(tb.cv, 'pointerdown', e => { const [a, b] = tb.pt(e), g = geo(tb), c = Math.floor((a - g.X0) / g.c), l = Math.floor((b - g.Y0) / g.c); if (c < 0 || l < 0 || c >= g.n || l >= g.n) return; e.preventDefault(); touche(l * g.n + c); });
      window.__t15 = { TOURS, touche, no: () => no, pts: () => pts, t: () => t, arret, bon: () => bon, ecart, lab, sig: () => TOURS.slice(0, 12) }; aff(); } });
})();
