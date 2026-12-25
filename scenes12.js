// Repli dessiné des trois aventures rendues dans Blender : un fond calme, le temps que les images arrivent.
(() => {
  'use strict';
  const fond = (a, b, s, n) => (c, t) => {
    const g = c.createLinearGradient(0, 0, 0, 900); g.addColorStop(0, a); g.addColorStop(.78, b); g.addColorStop(.8, s); g.addColorStop(1, s); c.fillStyle = g; c.fillRect(0, 0, 1600, 900);
    for (let i = 0; i < 26; i++) { const x = (i * 397) % 1600, y = (i * 211 + 900 - (t * (8 + i % 5 * 4)) % 900) % 900; c.fillStyle = n; c.globalAlpha = .12 + .1 * Math.sin(t + i); c.beginPath(); c.arc(x, y, 6 + i % 7 * 4, 0, 7); c.fill(); } c.globalAlpha = 1;
  };
  Object.assign(window.Scenes, {
    abyA: fond('#174a58', '#3d8796', '#243c48', '#aef4ff'), abyB: fond('#174a58', '#3d8796', '#243c48', '#9affc8'), abyC: fond('#174a58', '#3d8796', '#243c48', '#ffd8a0'),
    cirA: fond('#d8343e', '#f4d8c0', '#b88050', '#fff0c0'), cirB: fond('#2f7a78', '#4f9a98', '#8a5a38', '#ffe0b0'), cirC: fond('#161a44', '#4a3a7a', '#6a5a50', '#ffe0a0'),
    marA: fond('#ffb890', '#ffe0b8', '#3f9a8c', '#fff4d0'), marB: fond('#6a4024', '#b8804a', '#8a5a34', '#ffe0b0'), marC: fond('#ffcf9a', '#8ac8a0', '#4aa088', '#fff4d0')
  });
})();
