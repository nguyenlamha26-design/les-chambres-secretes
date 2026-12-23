// Feuilles d'or : la simulation tourne en Rust, ce fichier ne fait que l'envoyer à la carte graphique.
import binaire from 'virtual:moteur';

const VS = `attribute vec4 a;attribute vec2 b;uniform float d;varying float al,an,k;
void main(){al=a.w;an=b.x;k=b.y;gl_Position=vec4(a.x*2.-1.,1.-a.y*2.,0.,1.);gl_PointSize=a.z*d*1.6;}`;
const FS = `precision mediump float;varying float al,an,k;
void main(){vec2 p=gl_PointCoord-.5;float c=cos(an),s=sin(an);p=vec2(c*p.x-s*p.y,s*p.x+c*p.y);
p.x*=1.15+.7*abs(sin(an*.7));float e=abs(p.x)*1.1+abs(p.y)*.8+.07*sin(atan(p.y,p.x)*5.+an);
float m=smoothstep(.46,.36,e);vec3 g=mix(vec3(.55,.34,.1),vec3(1.,.88,.58),clamp(al*1.15+p.y*.5,0.,1.));
vec3 r=k<.5?g:k<1.5?vec3(.78,.2,.13):vec3(.95,.9,.8);float o=m*al;gl_FragColor=vec4(r*o,o);}`;

export async function feuillesDor(toile, stats) {
  const { instance } = await WebAssembly.instantiate(Uint8Array.from(atob(binaire), c => c.charCodeAt(0)));
  const M = instance.exports, gl = toile.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false });
  if (!gl) return null;
  const sh = (t, c) => { const s = gl.createShader(t); gl.shaderSource(s, c); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
  const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(p); gl.useProgram(p);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  const a = gl.getAttribLocation(p, 'a'), b = gl.getAttribLocation(p, 'b'), d = gl.getUniformLocation(p, 'd');
  gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 4, gl.FLOAT, false, 24, 0);
  gl.enableVertexAttribArray(b); gl.vertexAttribPointer(b, 2, gl.FLOAT, false, 24, 16);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let w = 1, h = 1, dpr = 1, mx = -9, my = -9, raf = 0, avant = 0;
  const taille = () => { w = innerWidth; h = innerHeight; dpr = Math.min(2, devicePixelRatio || 1); toile.width = w * dpr; toile.height = h * dpr; gl.viewport(0, 0, toile.width, toile.height); };
  taille(); M.init(Math.round(Math.min(520, 90 + w * h / 4200)), (Math.random() * 4e9) >>> 0);
  const image = t => {
    const dt = avant ? (t - avant) / 1000 : .016; avant = t;
    const t0 = performance.now(), n = M.step(dt, mx, my, w / h);
    stats.rust = (stats.rust ?? 0) * .95 + (performance.now() - t0) * .05; stats.n = n;
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(M.memory.buffer, M.vertices(), n * 6), gl.DYNAMIC_DRAW);
    gl.uniform1f(d, dpr); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.POINTS, 0, n);
  };
  const boucle = t => { raf = requestAnimationFrame(boucle); image(t); };
  const bouge = e => { mx = e.clientX / w; my = e.clientY / h; };
  const redim = () => { taille(); if (calme) image(performance.now()); };
  addEventListener('pointermove', bouge, { passive: true }); addEventListener('resize', redim);
  toile.addEventListener('webglcontextlost', () => { cancelAnimationFrame(raf); raf = 0; });
  return {
    marche(oui) { if (calme) { if (oui) image(performance.now()); return; } if (oui && !raf) { avant = 0; raf = requestAnimationFrame(boucle); } else if (!oui && raf) { cancelAnimationFrame(raf); raf = 0; } },
    envol(x, y, n = 90) { if (!calme) M.burst(x / w, y / h, n, w / h); },
    fin() { cancelAnimationFrame(raf); removeEventListener('pointermove', bouge); removeEventListener('resize', redim); }
  };
}
