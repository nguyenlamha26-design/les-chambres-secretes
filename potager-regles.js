// Défense du potager : règles seules, sans affichage (potager.js les dessine). Le même code sert aux simulations d'équilibre.
(() => {
  'use strict';
  const NC = 9, NR = 11, ORDRE = ['ruche', 'arrosoir', 'fronde', 'grenouille', 'lanterne', 'champignon', 'epouvantail', 'tournesol'];
  // por : portée en cases ; cad : secondes entre deux actions ; deg : dégâts ; sp : prix de la spécialité
  const TOURS = {
    ruche: { prix: 50, por: 2.3, cad: .42, deg: 5 }, arrosoir: { prix: 60, por: 2.1, cad: .8, deg: 3 },
    fronde: { prix: 90, por: 2.9, cad: 1.5, deg: 17, sol: 1 }, grenouille: { prix: 80, por: 2.5, cad: .95, deg: 15, eau: 1 },
    lanterne: { prix: 120, por: 3.9, cad: 1.7, deg: 38 }, champignon: { prix: 75, por: 1.9, cad: 1.1, deg: 5 },
    epouvantail: { prix: 100, por: 2.2, cad: 4.6, deg: 6 }, tournesol: { prix: 70, por: 0, cad: 5, deg: 0, max: 4 } };
  // arm : carapace ; vol : volant ; sous : creuse ; saut : bondit ; vole : graines volées en passant
  const BETES = {
    fourmi: { pv: 20, v: 1.55, or: 5, t: .82 }, escargot: { pv: 72, v: .72, or: 9, t: .98 }, papillon: { pv: 34, v: 1.2, or: 8, t: .8, vol: 1 },
    scarabee: { pv: 58, v: 1.05, or: 11, t: 1, arm: 3 }, taupe: { pv: 105, v: .85, or: 14, t: 1.05, sous: 1 }, souris: { pv: 46, v: 2, or: 11, t: .92, voleuse: 25 }, criquet: { pv: 44, v: 1, or: 10, t: .95, saut: 1 },
    chenille: { pv: 620, v: .62, or: 90, t: 1.55, arm: 1, coeurs: 4, chef: 1 }, corbeau: { pv: 700, v: .78, or: 110, t: 1.6, coeurs: 4, vol: 1, chef: 1 } };
  // b : gourmands [type, première vague, quantité par vague] ; chefs : { vague: [type, nombre] } ; regle : particularité du jardin
  const JARDINS = [
    { id: 'fraises', sol: 'herbe', fruit: 'fraise', deco: ['fleur', 'rocher'], n: 10, or: 170, dur: .95, t: 3, ch: [[[-1, 1], [7, 1], [7, 4], [1, 4], [1, 7], [7, 7], [7, 9], [9, 9]]], b: [['escargot', 3, .75]], chefs: { 10: ['chenille', 1] } },
    { id: 'etang', sol: 'herbe', fruit: 'peche', deco: ['fleur', 'rocher'], n: 12, or: 170, dur: .95, t: 4, regle: 'eau', eau: [[5, 4], [6, 4], [5, 5], [6, 5], [5, 6], [6, 6], [2, 8], [0, 8], [1, 8], [0, 9], [1, 9]], ch: [[[1, -1], [1, 6], [4, 6], [4, 2], [7, 2], [7, 9], [3, 9], [3, 11]]], b: [['escargot', 4, .6], ['papillon', 2, .8]], chefs: { 6: ['chenille', 1], 12: ['chenille', 2] } },
    { id: 'nuit', sol: 'herbe', fruit: 'raisin', deco: ['champignon', 'rocher'], n: 12, or: 190, dur: .94, t: 5, regle: 'nuit', ch: [[[-1, 9], [2, 9], [2, 1], [6, 1], [6, 6], [4, 6], [4, 9], [9, 9]]], b: [['escargot', 3, .5], ['papillon', 5, .6], ['scarabee', 4, .7]], chefs: { 6: ['chenille', 1], 12: ['chenille', 2] } },
    { id: 'pluie', sol: 'herbe', fruit: 'melon', deco: ['fleur', 'champignon'], n: 13, or: 190, dur: .95, t: 6, regle: 'pluie', ch: [[[4, -1], [4, 2], [1, 2], [1, 5], [7, 5], [7, 8], [4, 8], [4, 11]]], b: [['escargot', 2, .8], ['scarabee', 6, .5], ['taupe', 4, .5]], chefs: { 7: ['chenille', 1], 13: ['chenille', 2] } },
    { id: 'deux', sol: 'herbe', fruit: 'cerise', deco: ['fleur', 'rocher'], n: 14, or: 230, dur: .9, t: 7, regle: 'deux', ch: [[[-1, 1], [3, 1], [3, 4], [1, 4], [1, 7], [4, 7], [4, 11]], [[9, 1], [5, 1], [5, 4], [7, 4], [7, 7], [4, 7], [4, 11]]], b: [['escargot', 3, .5], ['souris', 4, .6], ['scarabee', 7, .5], ['papillon', 6, .4]], chefs: { 7: ['chenille', 1], 14: ['chenille', 2] } },
    { id: 'vent', sol: 'sable', fruit: 'ananas', deco: ['fleur', 'rocher'], n: 14, or: 150, dur: 1.15, t: 8, regle: 'vent', ch: [[[-1, 9], [1, 9], [1, 2], [3, 2], [3, 9], [5, 9], [5, 2], [7, 2], [7, 9], [9, 9]]], b: [['papillon', 2, .9], ['criquet', 4, .7], ['scarabee', 6, .5], ['souris', 8, .4]], chefs: { 7: ['corbeau', 1], 14: ['corbeau', 2] } },
    { id: 'neige', sol: 'poudreuse', fruit: 'mandarine', deco: ['bonhomme', 'rocher'], n: 15, or: 210, dur: 1.05, t: 8, regle: 'neige', ch: [[[9, 1], [1, 1], [1, 4], [5, 4], [5, 7], [1, 7], [1, 9], [9, 9]]], b: [['escargot', 2, .7], ['scarabee', 5, .6], ['taupe', 6, .5], ['souris', 8, .4]], chefs: { 5: ['chenille', 1], 10: ['corbeau', 1], 15: ['chenille', 2] } },
    { id: 'corbeaux', sol: 'herbe', fruit: 'pasteque', deco: ['tournesol', 'rocher'], n: 16, or: 250, dur: .93, t: 8, regle: 'corbeaux', ch: [[[-1, 1], [7, 1], [7, 5], [4, 5], [4, 11]], [[9, 7], [7, 7], [7, 9], [1, 9], [1, 3], [4, 3], [4, 11]]], b: [['papillon', 2, .5], ['scarabee', 4, .45], ['criquet', 6, .4], ['taupe', 8, .4], ['souris', 9, .35]], chefs: { 4: ['corbeau', 1], 8: ['chenille', 1], 12: ['corbeau', 2], 16: ['corbeau', 3] } },
    { id: 'infini', sol: 'herbe', fruit: 'fraise', deco: ['fleur', 'champignon'], n: Infinity, or: 200, dur: 1.15, t: 8, regle: 'infini', ch: [[[1, -1], [1, 9], [3, 9], [3, 1], [5, 1], [5, 9], [7, 9], [7, 2], [9, 2]]], b: [['escargot', 3, .5], ['papillon', 4, .4], ['scarabee', 6, .4], ['criquet', 8, .3], ['taupe', 9, .3], ['souris', 11, .3]], chefs: {} }
  ];
  const vague = (J, n) => {   // composition d'une vague : [type, nombre, écart, départ]
    const l = [['fourmi', 5 + Math.min(n, 14), .62, 0]]; J.b.forEach(([t, d, q], i) => { const m = n >= d ? Math.max(1, Math.floor((n - d + 1.4) * q)) : 0; if (m) l.push([t, m, { escargot: 1.3, papillon: .85, scarabee: 1.05, taupe: 1.6, souris: .9, criquet: 1 }[t], 1.5 + i * 1.2]); });
    const c = J.chefs[n] || (J.n === Infinity && n % 5 === 0 ? [n % 10 ? 'chenille' : 'corbeau', Math.ceil(n / 10)] : null); if (c) l.push([c[0], c[1], 4, 5]); return l; };
  // Jardin couché (11 × 9) pour les écrans larges : mêmes distances, donc même difficulté
  const tourne = J => ({ ...J, large: 1, ch: J.ch.map(P => P.map(([a, b]) => [b, a])), eau: J.eau && J.eau.map(([a, b]) => [b, a]) });
  const DUR = [.72, 1, 1.38], POUV = { pluie: 40, engrais: 50, geante: 38 };
  // o : { g: jardin, lv: difficulté 0-2, am: améliorations achetées, tous: tous les défenseurs, ev(nom, données) }
  const cree = o => {
    const J = o.large ? tourne(JARDINS[o.g]) : JARDINS[o.g], [nc, nr] = o.large ? [NR, NC] : [NC, NR], am = o.am || {}, ev = o.ev || (() => {}), lv = o.lv, nMax = J.n, dispo = o.tous ? ORDRE : ORDRE.slice(0, J.t), eau = new Set((J.eau || []).map(String)), route = new Set();
    const M = { J, or: J.or + [30, 0, 0][lv] + (am.graines || 0) * 20, coeurs: 10 + (am.coeurs || 0), vague: 0, score: 0, B: [], D: [], T: [], file: [], tps: 0, entre: 0, fin: 0, dispo, route, eau, pv: { pluie: 0, engrais: 0, geante: 0 }, boost: 0, chasses: 0, pluie: false }; M.coeursMax = M.coeurs;
    const CH = J.ch.map(P => { const seg = P.slice(1).map((b, i) => { const a = P[i], n = Math.abs(b[0] - a[0]) + Math.abs(b[1] - a[1]); return { a, dx: Math.sign(b[0] - a[0]), dy: Math.sign(b[1] - a[1]), n }; }); seg.forEach(q => { for (let i = 0; i <= q.n; i++) route.add((q.a[0] + q.dx * i) + ',' + (q.a[1] + q.dy * i)); }); return { seg, long: seg.reduce((s, q) => s + q.n, 0) }; });
    const ou = (d, c = 0) => { const s = CH[c].seg; d = Math.max(0, d); for (const q of s) { if (d <= q.n) return [q.a[0] + q.dx * d + .5, q.a[1] + q.dy * d + .5, q.dx]; d -= q.n; } const q = s[s.length - 1]; return [q.a[0] + q.dx * q.n + .5, q.a[1] + q.dy * q.n + .5, q.dx]; };
    const nuit = J.regle === 'nuit', neige = J.regle === 'neige'; let id = 0, alea = 7 + o.g * 31; const hasard = () => (alea = alea * 16807 % 2147483647) / 2147483647;
    const eclaire = d => !nuit || d.t === 'lanterne' || M.D.some(q => q.t === 'lanterne' && Math.hypot(q.c - d.c, q.r - d.r) <= 2.6);
    const force = d => TOURS[d.t].deg * [1, 1.75, 3][Math.min(3, d.n) - 1] * (d.sp ? { ruche: [1, 1.5], arrosoir: [1.5, 7], lanterne: [1.6, 1.1], champignon: [2.2, 1.3], fronde: [1.3, 1] }[d.t]?.[d.sp - 1] || 1.25 : 1) * (1 + (am.force || 0) * .06) * (M.D.some(q => q.t === 'epouvantail' && q.sp === 2 && q !== d && Math.hypot(q.c - d.c, q.r - d.r) < 1.6) ? 1.3 : 1);
    const portee = d => (TOURS[d.t].por ? TOURS[d.t].por + (Math.min(3, d.n) - 1) * .25 + (d.sp === 1 && d.t === 'lanterne' ? 1.4 : d.sp === 1 && d.t === 'grenouille' ? 1.2 : 0) + (M.pluie && d.t === 'arrosoir' ? .6 : 0) : 0) * (eclaire(d) ? 1 : .75);
    const cadence = d => TOURS[d.t].cad * (d.sp === 1 && d.t === 'ruche' ? .55 : 1) * (M.pluie && d.t === 'ruche' ? 1.35 : 1) / (M.boost > 0 ? 1.7 : 1);
    const prixUp = d => Math.round(TOURS[d.t].prix * [.8, 1.4, 2][d.n - 1]), vente = d => Math.floor(d.mise * (.7 + (am.vente || 0) * .1));
    const blesse = (b, d, perce) => { if (b.pv <= 0) return; if (b.spore > 0) { perce = true; d *= 1.3; } b.pv -= Math.max(1, d - (perce ? 0 : BETES[b.t].arm || 0)); b.coup = .12; if (b.pv <= 0) { const q = BETES[b.t]; M.or += q.or; M.score += q.or * 2; M.chasses++; ev('chasse', b); if (b.t === 'chenille' && o.g > 0) for (let i = 0; i < 3; i++) nait('papillon', b.c, b.d - i * .5); } };
    const nait = (t, c, d = 0) => { const q = BETES[t], n = M.vague, pv = q.pv * J.dur * DUR[lv] * (1 + (n - 1) * .17 + Math.max(0, n - 7) * .1) * (n > 12 && nMax === Infinity ? 1.12 ** (n - 12) : 1); M.B.push({ t, c, d, pv, pm: pv, x: -9, y: -9, dx: 0, gel: 0, len: 1, coup: 0, peur: 0, calme: 0, poison: 0, dps: 0, spore: 0, cyc: hasard() * 1.5, id: id++ }); };
    M.lance = () => { if (M.fin || M.vague >= nMax) return false; if (M.vague) { if (M.file.length || M.B.length) M.score += 40; else if (M.entre > 0) { M.or += Math.ceil(M.entre); M.score += Math.ceil(M.entre) * 5; } } M.vague++; M.entre = 0; M.actif = true; M.pluie = J.regle === 'pluie' && M.vague % 3 === 0; const l = [];
      vague(J, M.vague).forEach(([t, q, pas, d]) => { for (let i = 0; i < q; i++) l.push({ t, c: (i + (BETES[t].chef ? M.vague : 0)) % CH.length, a: M.tps + d + i * pas / (CH.length > 1 ? 1.25 : 1) }); if (BETES[t].chef) ev('chef', t); });
      M.file = M.file.concat(l).sort((a, b) => a.a - b.a); if (neige && M.vague > 2) { const c = M.D.filter(d => !d.neige && d.t !== 'tournesol'); for (let i = 0; i < Math.min(2 + (M.vague > 9), c.length); i++) c.splice(Math.floor(hasard() * c.length), 1)[0].neige = 1; if (c.length) ev('neige'); } ev('vague', M.vague); return true; };
    M.libre = (t, c, r) => c >= 0 && r >= 0 && c < nc && r < nr && !route.has(c + ',' + r) && (!eau.has(c + ',' + r) || !!TOURS[t].eau) && !M.D.some(d => d.c === c && d.r === r);
    M.plante = (t, c, r) => { if (!M.libre(t, c, r)) return eau.has(c + ',' + r) ? 'eau' : 'pris'; const q = TOURS[t]; if (q.max && M.D.filter(d => d.t === t).length >= q.max) return 'max'; if (M.or < q.prix) return 'cher'; M.or -= q.prix; const d = { t, c, r, n: 1, w: 0, nais: 0, mise: q.prix, vise: 0, tue: 0 }; M.D.push(d); return d; };
    M.monte = (d, sp) => { if (d.n > 3 || M.or < prixUp(d) || (d.n === 3 && !sp)) return false; const c = prixUp(d); M.or -= c; d.mise += c; d.n++; if (d.n === 4) d.sp = sp; d.nais = 0; return true; };
    M.vend = d => { M.or += vente(d); M.D.splice(M.D.indexOf(d), 1); };
    M.pouvoir = (p, x, y) => { if (M.pv[p] > 0 || M.fin) return false; M.pv[p] = POUV[p] * (1 - (am.pouvoirs || 0) * .12); if (p === 'pluie') M.B.forEach(b => { b.gel = 4.5; b.len = BETES[b.t].chef ? .6 : .4; blesse(b, 8 + M.vague * 2, true); }); else if (p === 'engrais') M.boost = 7; else M.T.push({ k: 'geante', x, y: y - 5, u: x, v: y, a: x, b: y - 5, f: 0, p: 60 + M.vague * 16 }); ev('pouvoir', p); return true; };
    const boum = (x, y, r, p, sol) => { M.B.forEach(b => { if (Math.hypot(b.x - x, b.y - y) < r && !b.terre && !(sol && BETES[b.t].vol)) blesse(b, p); }); ev('boum', { x, y, r }); };
    M.pas = dt => { if (M.fin) return; M.tps += dt; for (const p in M.pv) M.pv[p] = Math.max(0, M.pv[p] - dt); M.boost -= dt; const calme = !M.file.length && !M.B.length;
      if (calme && M.vague && M.vague < nMax) { M.entre -= dt; if (M.entre <= 0) M.lance(); }
      while (M.file.length && M.file[0].a <= M.tps) { const q = M.file.shift(); nait(q.t, q.c); }
      for (const b of M.B) { const q = BETES[b.t]; b.gel -= dt; b.coup -= dt; b.spore -= dt; b.calme -= dt; b.cyc += dt; if (b.poison > 0) { b.poison -= dt; b.pv -= b.dps * dt * (b.spore > 0 ? 1.3 : 1); if (b.pv <= 0) { b.pv = .001; blesse(b, 1, true); } } else b.dps = 0;
        if (q.sous) { const t = b.terre; b.terre = b.cyc % 5 > 3.2 && b.d > 1; if (t !== b.terre) ev('terre', b); }
        let v = q.v; if (b.gel > 0 && !q.saut) v *= b.len; if (M.pluie && b.t === 'escargot') v *= 1.3; if (J.regle === 'vent' && q.vol && !q.chef) v *= 1.25; if (q.saut) v *= b.cyc % 2 > 1.45 ? 2.9 : .55; if (b.peur > 0) { b.peur -= dt; v = -v * .8; }
        b.d = Math.max(0, b.d + v * dt); [b.x, b.y, b.dx] = ou(b.d, b.c); if (b.peur > 0) b.dx = -b.dx;
        if (b.d >= CH[b.c].long - .9 && b.pv > 0) { b.pv = 0; M.coeurs -= q.coeurs || 1; if (q.voleuse) M.or = Math.max(0, M.or - q.voleuse); ev('mange', b); } }
      M.B = M.B.filter(b => b.pv > 0);
      if (M.coeurs <= 0) { M.coeurs = 0; M.fin = -1; ev('perdu'); return; }
      if (M.actif && !M.B.length && !M.file.length) { M.actif = false; M.score += 50 + M.vague * 10; M.or += 14 + M.vague * 2; M.entre = 12; if (M.D.some(d => d.t === 'tournesol' && d.sp === 2) && M.coeurs < M.coeursMax) { M.coeurs++; ev('soin'); } if (M.vague >= nMax) { M.fin = 1; M.score += M.coeurs * 60 + Math.floor(M.or / 2); ev('gagne'); return; } ev('finvague'); }
      for (const d of M.D) { d.nais += dt; d.rec = (d.rec || 0) - dt; if (d.neige) continue; d.w -= dt; if (d.w > 0) continue;
        if (d.t === 'tournesol') { if (M.actif) { d.w = TOURS.tournesol.cad; d.rec = .2; const g = [4, 7, 11, 11][d.n - 1] * (d.sp === 1 ? 2 : 1); M.or += g; ev('graines', { d, g }); } continue; }
        const R = portee(d), cx = d.c + .5, cy = d.r + .5, l = M.B.filter(b => b.pv > 0 && !b.terre && !(TOURS[d.t].sol && BETES[b.t].vol) && Math.hypot(b.x - cx, b.y - cy) <= R); if (!l.length) continue;
        l.sort((a, b) => d.vise === 1 ? b.pv - a.pv : d.vise === 2 ? Math.hypot(a.x - cx, a.y - cy) - Math.hypot(b.x - cx, b.y - cy) : b.d - CH[b.c].long - a.d + CH[a.c].long); if (d.t === 'grenouille' && !d.vise) l.sort((a, b) => (BETES[b.t].vol || 0) - (BETES[a.t].vol || 0)); const c = l[0], f = force(d); d.w = cadence(d); d.rec = .1; d.g = c.x < cx;
        if (d.t === 'ruche') M.T.push({ k: 'ruche', x: cx, y: cy - .2, c, f, vx: c.x - cx, miel: d.sp === 2 });
        else if (d.t === 'fronde') l.slice(0, d.sp === 2 ? 3 : 1).forEach(c => { const [u, v] = ou(c.d + BETES[c.t].v * (c.gel > 0 ? c.len : 1) * .5 * (c.peur > 0 ? -1 : 1), c.c); M.T.push({ k: 'fronde', x: cx, y: cy, a: cx, b: cy, u, v, f: 0, p: f, r: d.sp === 1 ? 1.7 : 1.05 }); });
        else if (d.t === 'arrosoir') { l.forEach(b => { const q = BETES[b.t].chef ? .15 : 0; b.len = Math.min(b.gel > 0 ? b.len : 1, (d.sp === 1 ? .24 : [.58, .48, .38, .38][d.n - 1]) + q); b.gel = 1.3; blesse(b, f, true); }); ev('eau', { x: cx, y: cy, r: R }); }
        else if (d.t === 'champignon') { l.forEach(b => { b.poison = 3; b.dps = Math.max(b.dps, f * 1.15); if (d.sp === 2) b.spore = 3; }); ev('spores', { x: cx, y: cy, r: R }); }
        else if (d.t === 'epouvantail') { let n = 0; l.forEach(b => { if (b.calme > 0) return; n++; b.peur = BETES[b.t].chef ? .5 : [1, 1.25, 1.5, 1.5][d.n - 1] * (d.sp === 1 ? 1.7 : 1); b.calme = b.peur + 4; blesse(b, f, true); }); if (n) ev('bouh', { x: cx, y: cy, r: R }); else d.w = .3; }
        else if (d.t === 'grenouille') { const chef = BETES[c.t].chef; ev('langue', { x: cx, y: cy, u: c.x, v: c.y }); if (d.sp === 2 && !chef && c.pv < c.pm * .4) blesse(c, c.pv + 99, true); else blesse(c, f * (BETES[c.t].vol ? 2 : 1)); }
        else { const n = d.sp === 2 ? 3 : 1; l.slice(0, n).forEach((c, i) => { blesse(c, f * (i ? .7 : 1), true); ev('rayon', { x: cx, y: cy - .15, u: c.x, v: c.y }); }); } }
      for (const t of M.T) { if (t.k === 'ruche') { const dx = t.c.x - t.x, dy = t.c.y - t.y, d = Math.hypot(dx, dy), v = 9 * dt; t.vx = dx; if (d <= v || t.c.pv <= 0) { t.mort = 1; if (t.c.pv > 0 && !t.c.terre) { blesse(t.c, t.f); if (t.miel) { t.c.len = Math.min(t.c.gel > 0 ? t.c.len : 1, .7); t.c.gel = Math.max(t.c.gel, 1); } } } else { t.x += dx / d * v; t.y += dy / d * v; } }
        else { t.f += dt * (t.k === 'geante' ? 1.6 : 2); t.x = t.a + (t.u - t.a) * t.f; t.y = t.b + (t.v - t.b) * t.f; if (t.f >= 1) { t.mort = 1; boum(t.u, t.v, t.k === 'geante' ? 1.9 : t.r, t.p, t.k === 'fronde'); } } }
      M.T = M.T.filter(t => !t.mort); M.B = M.B.filter(b => b.pv > 0); };
    M.etoiles = () => M.fin !== 1 ? 0 : M.coeurs >= M.coeursMax - 1 ? 3 : M.coeurs >= M.coeursMax / 2 ? 2 : 1;
    M.ou = ou; M.CH = CH; M.portee = portee; M.force = force; M.prixUp = prixUp; M.vente = vente; M.eclaire = eclaire; M.prochaine = n => n > nMax ? [] : vague(J, n); return M; };
  const R = { NC, NR, ORDRE, TOURS, BETES, JARDINS, POUV, tourne, cree }; if (typeof window !== 'undefined') window.PotagerRegles = R; if (typeof module !== 'undefined') module.exports = R;
})();
