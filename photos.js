// Décors réalistes : une image par pièce, animée par-dessus (neige, lumières, respiration).
// Tant que l'image n'est pas chargée (ou si elle manque), l'ancien décor dessiné reste affiché.
(() => {
  'use strict';
  const W = 1600, H = 900, TAU = Math.PI * 2;
  const R = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const mod = (a, n) => ((a % n) + n) % n;
  const glow = (c, x, y, r, col, a) => {
    c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = a;
    const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.restore();
  };
  // neige derrière une vitre, vue de l'intérieur
  const neige = (c, t, x, y, w, h, n) => {
    c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.fillStyle = '#dfe8f5';
    for (let k = 0; k < n; k++) { const p = .4 + R(k + 3); c.globalAlpha = .25 + .5 * R(k + 1); c.beginPath(); c.arc(x + mod(R(k) * w + Math.sin(t * .7 + k) * 9 + t * 6 * p, w), y + mod(R(k + 9) * h + t * 48 * p, h), .7 + 1.5 * R(k + 4) * p, 0, TAU); c.fill(); }
    c.restore();
  };
  // respiration : le buste s'étire à peine, par bandes, sans bouger les pieds
  const respire = (c, img, t, [x, y, w, h]) => {
    const k = img.naturalWidth / W, a = Math.sin(t * 1.5) * .5 + .5;
    c.drawImage(img, x * k, y * k, w * k, h * k, x, y - 2.2 * a, w, h + 2.2 * a);
  };

  const D = {
    muA: { src: 'decors/musee-a.jpg', vie(c, t, img) {
      neige(c, t, 1370, 196, 63, 380, 46);
      glow(c, 1446, 85, 120, '#2dff86', .1 + .03 * Math.sin(t * 2.1));
      glow(c, 865, 215, 230, '#ff9a3c', .06 + .025 * Math.sin(t * .8));
      respire(c, img, t, [318, 235, 182, 190]);
      glow(c, 52, 24, 8, '#40e060', .9);
    } },
    muB: { src: 'decors/musee-b.jpg', vie(c, t, img) {
      neige(c, t, 47, 270, 128, 275, 40); neige(c, t, 187, 270, 126, 275, 40);
      glow(c, 455, 170, 190, '#7a4cff', .16 + .03 * Math.sin(t * 9) * Math.sin(t * 1.3));
      respire(c, img, t, [1328, 170, 205, 165]);
    } }
  };
  const etat = {};
  for (const [id, d] of Object.entries(D)) {
    const vieux = window.Scenes[id]; let img = null;
    const charge = () => { if (img) return; img = new Image(); img.decoding = 'async';
      img.onload = () => { etat[id] = 1; (window.Photos.pret || (() => {}))(id); }; img.src = d.src; };
    window.Scenes[id] = (c, t, st) => {
      charge();
      if (!etat[id]) return vieux(c, t, st);
      c.imageSmoothingQuality = 'high'; c.drawImage(img, 0, 0, W, H); d.vie(c, t, img, st);
    };
  }
  // vrai quand la pièce affichée est une image : le jeu allège alors ses filtres
  window.Photos = { est: id => !!etat[id], pret: null, outils: { neige, glow, respire } };
})();
