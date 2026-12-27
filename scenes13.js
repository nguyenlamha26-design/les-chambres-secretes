// Repli dessiné des trois aventures rendues dans Blender : un fond calme, le temps que les images arrivent.
(() => {
  'use strict';
  const fond = (a, b, s, n) => (c, t) => {
    const g = c.createLinearGradient(0, 0, 0, 900); g.addColorStop(0, a); g.addColorStop(.78, b); g.addColorStop(.8, s); g.addColorStop(1, s); c.fillStyle = g; c.fillRect(0, 0, 1600, 900);
    for (let i = 0; i < 26; i++) { const x = (i * 397) % 1600, y = (i * 211 + 900 - (t * (8 + i % 5 * 4)) % 900) % 900; c.fillStyle = n; c.globalAlpha = .12 + .1 * Math.sin(t + i); c.beginPath(); c.arc(x, y, 6 + i % 7 * 4, 0, 7); c.fill(); } c.globalAlpha = 1;
  };
  Object.assign(window.Scenes, {
    aliA: fond('#4a2a6a', '#8a4a86', '#3a2450', '#ffe0a8'), aliB: fond('#7a5ab8', '#f0b0b8', '#6a9a4a', '#fff0c0'), aliC: fond('#4a86d8', '#d8ecf4', '#5a9a4a', '#ffd0d8'),
    herA: fond('#dfe8f8', '#b8c8ec', '#2a3a70', '#8ae8ff'), herB: fond('#1a0f4a', '#6a4aa8', '#3a2a6a', '#ffd0ff'), herC: fond('#d0d8ec', '#ffffff', '#c0c8dc', '#ffffff'),
    maiA: fond('#8a3a34', '#c8785a', '#6a4028', '#ffe0a0'), maiB: fond('#3a6a5a', '#7aa888', '#6a4428', '#ffe8c0'), maiC: fond('#101a4a', '#5a6ab0', '#d8e4f8', '#ffffff')
  });
})();
