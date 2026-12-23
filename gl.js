// Couche WebGL posée sur un canevas 2D : la scène est toujours dessinée en 2D,
// puis la carte graphique ajoute la lumière (halo, rayons, éclairage local),
// une brume de chaleur, l'aberration des bords, le vignettage et le grain.
// Sans WebGL, ou sur un appareil trop lent, rien ne change : le 2D reste affiché.
(() => {
  'use strict';
  const VS = 'attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
  // passe 1 : ne garder que ce qui brille, en quart de résolution
  const BRIGHT = `precision mediump float;uniform sampler2D s;uniform vec2 px;uniform float th,sk;varying vec2 v;
vec3 b(vec2 o){vec3 c=texture2D(s,v+o*px).rgb;float l=max(c.r,max(c.g,c.b)),m=min(c.r,min(c.g,c.b)),sa=(l-m)/max(l,.001);return c*smoothstep(th,th+.22,l)*mix(1.,smoothstep(.3,.65,sa),sk);}
void main(){gl_FragColor=vec4((b(vec2(-1.,-1.))+b(vec2(1.,-1.))+b(vec2(-1.,1.))+b(vec2(1.,1.)))*.25,1.);}`;
  // passes 2 et 3 : flou gaussien séparé (horizontal puis vertical)
  const BLUR = `precision mediump float;uniform sampler2D s;uniform vec2 d;varying vec2 v;
void main(){vec3 c=texture2D(s,v).rgb*.227027;c+=(texture2D(s,v+d*1.3846).rgb+texture2D(s,v-d*1.3846).rgb)*.3162162;
c+=(texture2D(s,v+d*3.2307).rgb+texture2D(s,v-d*3.2307).rgb)*.0702703;gl_FragColor=vec4(c,1.);}`;
  const COPY = 'precision mediump float;uniform sampler2D s;varying vec2 v;void main(){gl_FragColor=texture2D(s,v);}';
  // passe finale
  const FINAL = `precision mediump float;
uniform sampler2D s,bl;uniform vec2 res,L;uniform vec3 lc;uniform vec4 hz;
uniform float t,bk,rk,lk,vg,gr,sat,ct,hk,ca;varying vec2 v;
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){
  vec2 uv=v;
  if(hk>0.){vec2 q=(uv-hz.xy)/(hz.zw-hz.xy);
    if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.){float m=sin(q.x*3.1416)*smoothstep(0.,.35,q.y)*smoothstep(1.,.55,q.y);
      uv.x+=sin(uv.y*95.-t*7.+sin(uv.x*41.+t*2.3)*2.)*.0024*hk*m;uv.y+=sin(uv.x*70.+t*5.)*.0016*hk*m;}}
  vec2 dd=uv-.5;float e=dot(dd,dd)*min(ca,2.5/res.x);
  vec3 col=vec3(texture2D(s,uv+dd*e).r,texture2D(s,uv).g,texture2D(s,uv-dd*e).b);
  vec3 bloom=texture2D(bl,uv).rgb;
  vec3 ry=vec3(0.);
  if(rk>0.){vec2 st=(uv-L)/20.;vec2 sp=uv;float w=1.;for(int i=0;i<20;i++){sp-=st;ry+=texture2D(bl,sp).rgb*w;w*=.9;}ry/=9.;}
  float ld=length((uv-L)*vec2(res.x/res.y,1.));float lf=exp(-ld*ld*2.4);
  // la lumière s'efface sur les zones déjà claires : papiers, grilles et indices restent lisibles
  vec3 add=col*lc*lk*lf+bloom*bk+ry*rk*lc;float pk=max(col.r,max(col.g,col.b));
  // scène claire dans son ensemble (murs blancs, plein jour) : presque pas de halo, sinon tout se voile
  float br=0.;for(int i=0;i<4;i++){float fx=.125+.25*float(i);br+=dot(texture2D(bl,vec2(fx,.3)).rgb+texture2D(bl,vec2(fx,.7)).rgb,vec3(.333));}br/=8.;
  add*=(1.-smoothstep(.3,.85,pk))*(1.-.92*smoothstep(.1,.32,br));col=1.-(1.-col)*(1.-clamp(add,0.,.85));
  col=clamp(col,0.,1.);
  float l=dot(col,vec3(.299,.587,.114));col=mix(vec3(l),col,sat);col=clamp(col,0.,1.);
  col=mix(col,col*col*(3.-2.*col),ct);
  float vv=smoothstep(.88,.28,length(dd*vec2(1.,.92)));col*=mix(1.,.3+.7*vv,vg);
  col+=(h(uv*res+fract(t*7.)*91.)-.5)*gr;
  gl_FragColor=vec4(col,1.);
}`;

  const hex = c => { c = (c || '#ffffff').replace('#', ''); if (c.length === 3) c = c.split('').map(x => x + x).join(''); const n = parseInt(c.slice(0, 6), 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; };
  const off = () => { try { return localStorage.getItem('mt-gl') === '0' || sessionStorage.getItem('mt-gl-slow') === '1'; } catch (e) { return false; } };

  function attach(src, o = {}) {
    if (off() || !src || !src.parentNode) return null;
    const c = document.createElement('canvas');
    let gl = null;
    try { gl = c.getContext('webgl', { alpha: false, antialias: false, depth: false, stencil: false, premultipliedAlpha: false, preserveDrawingBuffer: false }); } catch (e) { gl = null; }
    if (!gl) return null;
    const sh = (type, code) => { const s = gl.createShader(type); gl.shaderSource(s, code); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.warn('GLFX', gl.getShaderInfoLog(s)); return null; } return s; };
    const prog = fs => { const v = sh(gl.VERTEX_SHADER, VS), f = sh(gl.FRAGMENT_SHADER, fs); if (!v || !f) return null; const p = gl.createProgram(); gl.attachShader(p, v); gl.attachShader(p, f); gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return null; const u = {}; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i); u[a.name] = gl.getUniformLocation(p, a.name); } return { p, u }; };
    const P = { bright: prog(BRIGHT), blur: prog(BLUR), copy: prog(COPY), fin: prog(FINAL) };
    if (!P.bright || !P.blur || !P.copy || !P.fin) return null;
    const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const tex = () => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t; };
    const fbo = (w, h) => { const t = tex(); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); gl.bindFramebuffer(gl.FRAMEBUFFER, null); return { t, f, w, h }; };
    const scene = tex(); let A = null, B = null; const tiny = fbo(16, 9), px = new Uint8Array(16 * 9 * 4);
    c.className = 'glfx'; c.setAttribute('aria-hidden', 'true');
    c.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;display:block;border-radius:inherit';
    src.after(c);
    let alive = true, n = 0, cost = 0, cn = 0, last = 0, lt = [.5, .25], tn = 0, probe = false;
    const kill = () => { if (!alive) return; alive = false; c.remove(); if (o.onOff) o.onOff(); };
    c.addEventListener('webglcontextlost', e => { e.preventDefault(); kill(); });
    const draw = (pr, target, w, h) => { gl.bindFramebuffer(gl.FRAMEBUFFER, target ? target.f : null); gl.viewport(0, 0, w, h); gl.useProgram(pr.p); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); };
    const bind = (pr, name, unit, t) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.useProgram(pr.p); gl.uniform1i(pr.u[name], unit); };

    function render(p = {}) {
      if (!alive) return;
      const t0 = performance.now(), W = src.width, H = src.height; if (!W || !H) return;
      if (c.width !== W || c.height !== H) { c.width = W; c.height = H; }
      const qw = Math.max(16, W >> 2), qh = Math.max(9, H >> 2);
      if (!A || A.w !== qw || A.h !== qh) { A = fbo(qw, qh); B = fbo(qw, qh); }
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, scene); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); } catch (e) { kill(); return; }
      // halo : extraction puis deux flous
      bind(P.bright, 's', 0, scene); gl.uniform2f(P.bright.u.px, 1.6 / W, 1.6 / H); gl.uniform1f(P.bright.u.th, p.threshold ?? .62); gl.uniform1f(P.bright.u.sk, p.colorOnly ?? 0); draw(P.bright, A, qw, qh);
      for (let i = 0; i < 2; i++) { const r = 1 + i * 1.6;
        bind(P.blur, 's', 0, A.t); gl.uniform2f(P.blur.u.d, r / qw, 0); draw(P.blur, B, qw, qh);
        bind(P.blur, 's', 0, B.t); gl.uniform2f(P.blur.u.d, 0, r / qh); draw(P.blur, A, qw, qh); }
      // source de lumière : donnée, sinon le point le plus lumineux de l'image, suivi en douceur
      let L = p.light;
      probe = false; if (!L) { if (n % 40 === 0) { probe = true; bind(P.copy, 's', 0, A.t); draw(P.copy, tiny, 16, 9); gl.readPixels(0, 0, 16, 9, gl.RGBA, gl.UNSIGNED_BYTE, px);
          let best = -1, bi = 0; for (let i = 0; i < 144; i++) { const yy = Math.floor(i / 16), v = px[i * 4] + px[i * 4 + 1] + px[i * 4 + 2] + yy * 6; if (v > best) { best = v; bi = i; } }
          if (best > 40) tn = [(bi % 16 + .5) / 16, 1 - (Math.floor(bi / 16) + .5) / 9]; }
        if (tn) { lt = [lt[0] + (tn[0] - lt[0]) * .06, lt[1] + (tn[1] - lt[1]) * .06]; } L = lt; }
      // image finale
      const F = P.fin, u = F.u; bind(F, 's', 0, scene); bind(F, 'bl', 1, A.t); gl.useProgram(F.p);
      gl.uniform2f(u.res, W, H); gl.uniform2f(u.L, L[0], 1 - L[1]); const lc = Array.isArray(p.lightCol) ? p.lightCol : hex(p.lightCol || '#ffe6c0'); gl.uniform3f(u.lc, lc[0], lc[1], lc[2]);
      const hz = p.haze; gl.uniform4f(u.hz, hz ? hz[0] : 0, hz ? 1 - hz[3] : 0, hz ? hz[2] : 1, hz ? 1 - hz[1] : 1);
      gl.uniform1f(u.t, p.t || 0); gl.uniform1f(u.bk, p.bloom ?? .6); gl.uniform1f(u.rk, p.rays ?? .3); gl.uniform1f(u.lk, p.lightK ?? .15); gl.uniform1f(u.vg, p.vignette ?? .35);
      gl.uniform1f(u.gr, p.grain ?? .03); gl.uniform1f(u.sat, p.sat ?? 1.05); gl.uniform1f(u.ct, p.contrast ?? .12); gl.uniform1f(u.hk, hz ? (p.hazeK ?? 1) : 0); gl.uniform1f(u.ca, p.ca ?? .012);
      draw(F, null, W, H);
      n++;
      // appareil trop lent : on rend la main au 2D pour la session
      if (!probe && n > 30) { cost += performance.now() - t0; cn++; }
      if (cn >= 120) { last = cost / cn; if (last > 16) { try { sessionStorage.setItem('mt-gl-slow', '1'); } catch (e) {} kill(); } cost = 0; cn = 0; }
    }
    return { render, destroy: kill, canvas: c, get on() { return alive; }, get cost() { return cn ? cost / cn : last; } };
  }
  window.GLFX = { attach, hex };
})();
