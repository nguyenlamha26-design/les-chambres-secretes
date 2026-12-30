// Cœurs des jeux les plus aimés : ceux que le plus grand nombre de joueurs différents ont au classement en ligne.
// Clés : « s:<scénario> » (évasion), « d:<dossier> » (enquête), « a:<jeu> » (hors ligne, tous niveaux confondus).
// Le résultat est gardé 6 heures sur l'appareil, ce qui le rend aussi disponible sans connexion.
(() => {
  'use strict';
  const PLACES = { s: 3, d: 3, a: 10 }, MIN = 5, CLE = 'mt-aimes', DUREE = 6 * 3600e3, PAGE = 1000;
  const TXT = { fr: 'Parmi les préférés des joueurs : {n} joueurs au classement', en: 'Among players’ favourites: {n} ranked players', vi: 'Được yêu thích nhất: {n} người chơi trên bảng xếp hạng' };
  // lignes : [[clé, nom du joueur], …] ; existe(clé) écarte les jeux retirés du site
  const compter = (lignes, existe) => {
    const m = new Map(); for (const [k, n] of lignes) { if (!m.has(k)) m.set(k, new Set()); m.get(k).add(n); }
    const out = {}; for (const t in PLACES) [...m].filter(([k, v]) => k[0] === t && v.size >= MIN && existe(k)).sort((a, b) => b[1].size - a[1].size || (a[0] < b[0] ? -1 : 1)).slice(0, PLACES[t]).forEach(([k, v]) => { out[k] = v.size; });
    return out;
  };
  if (typeof window === 'undefined') { module.exports = { compter }; return; }

  const cfg = window.LB_CONFIG || {}, suite = []; let top = {};
  const existe = k => { const id = k.slice(2); return k[0] === 's' ? (window.Content || []).some(s => s.id === id) : k[0] === 'd' ? (window.Dossiers || []).some(c => c.id === id) : !!(window.Arcade && window.Arcade.games.some(g => g.id === id)); };
  const lire = async (table, col) => { const out = []; for (let p = 0; p < 10; p++) {
    const r = await fetch(`${cfg.url}/rest/v1/${table}?select=${col},name&order=${col}.asc,name.asc&limit=${PAGE}&offset=${p * PAGE}`, { headers: { apikey: cfg.key, Authorization: 'Bearer ' + cfg.key } });
    if (!r.ok) throw new Error(r.status); const l = await r.json(); out.push(...l); if (l.length < PAGE) break; } return out; };
  const poser = t => { top = t; suite.forEach(f => f(top)); };
  async function charger() {
    let av = null; try { av = JSON.parse(localStorage.getItem(CLE)); } catch { /* illisible */ }
    if (av && av.top) { poser(av.top); if (Date.now() - av.le < DUREE) return; }
    if (!cfg.url || !cfg.key) return;
    try {
      const [s, g] = await Promise.all([lire('scores', 'scenario'), lire('game_ranks', 'game')]);
      const t = compter([...s.map(x => ['s:' + x.scenario, x.name]), ...g.map(x => [(x.game[0] === 'd' ? 'd:' : 'a:') + x.game.slice(2).split('-')[0], x.name])], existe);
      try { localStorage.setItem(CLE, JSON.stringify({ le: Date.now(), top: t })); } catch { /* stockage indisponible */ }
      poser(t);
    } catch { /* hors connexion : on garde les derniers cœurs connus */ }
  }
  const titre = (n, l) => (TXT[l] || TXT.fr).replace('{n}', n);
  const DESSIN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21C5.5 16.2 2 12.6 2 8.4 2 5.3 4.4 3 7.3 3 9.2 3 11 4 12 5.7 13 4 14.8 3 16.7 3 19.6 3 22 5.3 22 8.4c0 4.2-3.5 7.8-10 12.6z"/><path class="ec" d="M6 8.6C6 7.2 7 6.2 8.3 6.2"/></svg>';
  window.Aimes = { charger, quand(f) { suite.push(f); f(top); }, get top() { return top; }, titre,
    html: (k, l) => (top[k] ? `<span class="aime" role="img" aria-label="${titre(top[k], l)}" title="${titre(top[k], l)}">${DESSIN}</span>` : '') };
  charger();
})();
