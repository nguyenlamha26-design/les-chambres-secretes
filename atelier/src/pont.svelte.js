// Pont entre le moteur des jeux (scripts classiques) et l'accueil Svelte.
export const kit = window.GameKit;
export const A = kit.accueil;

export const pont = $state({ lang: 'fr', mode: 'esc', sc: 0, lv: 1, cat: 'all', visible: true, tour: 0, aimes: {} });
if (window.Aimes) window.Aimes.quand(t => { pont.aimes = t; });
/** Cœur d'un jeu parmi les plus joués (voir aimes.js), vide pour les autres. */
export const coeur = k => (pont.aimes[k] && window.Aimes ? window.Aimes.html(k, pont.lang) : '');
export function lire() { Object.assign(pont, A.etat); pont.tour++; }

const MOTS = {
  fr: { chambres: 'Choisis une chambre', toutes: 'Toutes', niveau: 'Difficulté', record: 'Meilleur temps', chercher: 'Chercher un jeu', rien: 'Aucun jeu ne porte ce nom.', effacer: 'Effacer la recherche', recents: 'Derniers joués', classiques: 'Classiques', salle: 'Rejoindre une salle', creatrice: 'Créatrice', nav: 'Sections du site' },
  en: { chambres: 'Choose a chamber', toutes: 'All', niveau: 'Difficulty', record: 'Best time', chercher: 'Find a game', rien: 'No game has that name.', effacer: 'Clear search', recents: 'Played recently', classiques: 'Classics', salle: 'Join a room', creatrice: 'Created by', nav: 'Site sections' },
  vi: { chambres: 'Chọn một căn phòng', toutes: 'Tất cả', niveau: 'Độ khó', record: 'Kỷ lục', chercher: 'Tìm trò chơi', rien: 'Không có trò chơi nào tên như vậy.', effacer: 'Xóa tìm kiếm', recents: 'Vừa chơi', classiques: 'Kinh điển', salle: 'Vào phòng chơi', creatrice: 'Tác giả', nav: 'Các mục của trang' }
};
export const mot = k => (MOTS[pont.lang] || MOTS.fr)[k];
/** Texte traduit par les jeux : lire pont.lang rend l'affichage réactif au changement de langue. */
export const X = v => (pont.lang, kit.X(v));
export const L = () => (pont.lang, kit.L());
/** Minuscules sans accents, pour chercher « co tuong » et trouver « Cờ tướng ». */
export const plat = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[đĐ]/g, 'd').toLowerCase();
export const garder = { lire(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, ecrire(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* stockage indisponible */ } } };
