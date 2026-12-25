/* Logos 3D des jeux (Blender, outils/logos3d.py) : une image par jeu, à la place des anciens dessins plats. */
(() => { 'use strict'; const A = window.Arcade; if (!A || !A.games) return;
  A.games.forEach(g => { g.icon = `<image href="decors3d/logos/${g.id}.webp" width="100" height="100"/>`; }); })();
