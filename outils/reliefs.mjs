// Transforme les dessins à colorier (statuettes, sable, numéros) en cartes de relief pour Blender (reliefs3d.py).
// node reliefs.mjs <dossier contenant cdp.mjs> <navigateur> <sortie> <port> <jeu>
import fs from 'fs'; import { pathToFileURL } from 'url';
const [, , S, E, OUT, port, jeu] = process.argv, { ouvre, sl } = await import(pathToFileURL(S + '/cdp.mjs')); fs.mkdirSync(OUT, { recursive: true });
const b = await ouvre(S, E, +port, 1000, 900); for (let q = 0; q < 60 && !(await b.ev("return !!(window.Arcade&&Arcade.games&&Arcade.games.length>100)")); q++) await sl(300);
const n = await b.ev(`document.querySelectorAll('button').forEach(b=>{if(b.textContent.trim()==='✕'&&b.offsetParent)b.click()});localStorage.removeItem('mt-arc-${jeu}');Arcade.open('${jeu}');await sl(800);return document.querySelectorAll('.kkbar [data-p]').length`);
for (let i = 0; i < n; i++) {
  const r = await b.ev(`document.querySelectorAll('.kkbar [data-p]')[${i}].click(); await sl(150);
  const jeu='${jeu}', src=document.querySelector('.kbk svg'), vb=src.getAttribute('viewBox').split(' ').map(Number), K=3, W=vb[2]*K, H=vb[3]*K, N=W*H, h=new Float32Array(N), sil=new Uint8Array(N), st=jeu==='totuong';
  const el=[]; const visite=(e,reg)=>{ for(const c of e.children){ const t=c.tagName.toLowerCase(); if(t==='defs'||c.classList.contains('kshine')||c.classList.contains('knl'))continue; const q=c.dataset.r!=null||reg; if(t==='g')visite(c,q); else if(q||(c.getAttribute('fill')&&c.getAttribute('fill')!=='none'&&!/^#0000/.test(c.getAttribute('fill'))))el.push([c,q]); } }; visite(src,false);
  const cv=document.createElement('canvas'); cv.width=W; cv.height=H; const g=cv.getContext('2d',{willReadFrequently:true});
  for(const [e,reg] of el){ const c=e.cloneNode(true); c.removeAttribute('style'); c.removeAttribute('class'); c.setAttribute('fill','#fff'); c.setAttribute('stroke','none'); let p=e.parentNode,tr=''; while(p&&p!==src){ if(p.getAttribute('transform'))tr=p.getAttribute('transform')+' '+tr; p=p.parentNode; }
    const im=new Image(); im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="'+W+'" height="'+H+'" viewBox="'+vb.join(' ')+'"><g transform="'+tr+'">'+new XMLSerializer().serializeToString(c)+'</g></svg>'); await im.decode(); g.clearRect(0,0,W,H); g.drawImage(im,0,0); const a=g.getImageData(0,0,W,H).data;
    const d=new Float32Array(N); for(let k=0;k<N;k++)d[k]=a[k*4+3]>127?1e6:0; const D1=1,D2=Math.SQRT2;   // distance au bord
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){ const k=y*W+x; if(!d[k])continue; let v=d[k]; if(x)v=Math.min(v,d[k-1]+D1); if(y){ v=Math.min(v,d[k-W]+D1); if(x)v=Math.min(v,d[k-W-1]+D2); if(x<W-1)v=Math.min(v,d[k-W+1]+D2);} d[k]=v; }
    for(let y=H-1;y>=0;y--)for(let x=W-1;x>=0;x--){ const k=y*W+x; if(!d[k])continue; let v=d[k]; if(x<W-1)v=Math.min(v,d[k+1]+D1); if(y<H-1){ v=Math.min(v,d[k+W]+D1); if(x)v=Math.min(v,d[k+W-1]+D2); if(x<W-1)v=Math.min(v,d[k+W+1]+D2);} d[k]=v; }
    let R=0; for(let k=0;k<N;k++)if(d[k]<1e5&&d[k]>R)R=d[k]; if(R<1.5)continue; const cap=(st?64:jeu==='tranhcat'?7:3.2)*K, Q=Math.min(R*1.02,cap), kk=reg?(st?.82:.6):.3;
    for(let k=0;k<N;k++)if(d[k]){ const u=1-Math.min(1,(d[k]>1e5?Q:d[k])/Q), v=Q*Math.sqrt(Math.max(0,1-u*u))*kk; h[k]=st?Math.max(h[k]+v*.42,v+h[k]*.4):Math.max(h[k]*.75+v,v); sil[k]=1; } }
  const lisse=(n)=>{ const t=new Float32Array(N); for(let z=0;z<n;z++){ for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){ const k=y*W+x; if(!sil[k]){t[k]=h[k];continue;} let s=h[k]*4,m=4; for(const o of [-1,1,-W,W])if(sil[k+o]){s+=h[k+o]*1.5;m+=1.5;} t[k]=s/m; } h.set(t); } }; lisse(st?6:2);
  let s=''; const u8=new Uint8Array(h.buffer); for(let k=0;k<u8.length;k+=32768)s+=String.fromCharCode.apply(null,u8.subarray(k,k+32768)); let m=''; for(let k=0;k<N;k+=32768)m+=String.fromCharCode.apply(null,sil.subarray(k,k+32768)); return JSON.stringify([W,H,btoa(s),btoa(m)])`);
  if (String(r).startsWith('ERR')) { console.log(jeu, i, r.slice(0, 300)); continue; }
  const [W, H, h, m] = JSON.parse(r); fs.writeFileSync(`${OUT}/${jeu}${i}.json`, JSON.stringify([W, H])); fs.writeFileSync(`${OUT}/${jeu}${i}.h`, Buffer.from(h, 'base64')); fs.writeFileSync(`${OUT}/${jeu}${i}.m`, Buffer.from(m, 'base64'));
}
console.log(jeu, n); await b.fin(); process.exit(0);
