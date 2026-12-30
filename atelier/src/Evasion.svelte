<script>
  import { pont, A, L, X, mot, kit, coeur } from './pont.svelte.js';
  const S = $derived(A.scenarios[pont.sc]);
  const visibles = $derived(A.scenarios.map((s, i) => ({ s, i })).filter(({ s }) => pont.cat === 'all' || A.tagsOf(s).includes(pont.cat)));
  const record = $derived((pont.tour, A.record(pont.sc)));
  const nom = id => (pont.lang, A.catName(id));
  const choisir = i => { A.regler('sc', i); document.getElementById('menu').scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); };
  const vignette = (cv, i) => {
    const peindre = () => { const v = A.vignettes[i]; cv.width = v.width; cv.height = v.height; cv.getContext('2d').drawImage(v, 0, 0); };
    peindre(); addEventListener('vignettes', peindre);
    return { destroy() { removeEventListener('vignettes', peindre); } };
  };
</script>

<section class="seuil">
  {#key pont.sc}
    <div class="titre">
      <p class="genres">{A.tagsOf(S).map(nom).join(', ')}</p>
      <h2>{X(S.name)}</h2>
      <p class="pitch">{X(S.desc)}</p>
    </div>
  {/key}
  <div class="commandes">
    <div class="niveaux" role="group" aria-label={mot('niveau')}>
      {#each [0, 1, 2] as i (i)}
        <button aria-pressed={pont.lv === i} onclick={() => A.regler('lv', i)}>{L().lv[i]}</button>
      {/each}
    </div>
    <button class="jouer" id="go" data-envol="260" onclick={A.jouer}>{L().play}</button>
    <button class="lien" id="lbBtn" onclick={A.classement}>{L().lbTitle}</button>
  </div>
  <p class="detail">{L().lvd[pont.lv]}{#if record}<b>{mot('record')} : {kit.fmt(record)}</b>{/if}</p>
</section>

<section class="chambres">
  <div class="tete">
    <h2>{mot('chambres')}</h2>
    <div class="filtres">
      {#each A.cats as [id] (id)}
        <button class="genre" aria-pressed={pont.cat === id} onclick={() => A.regler('cat', id)}>{nom(id)}</button>
      {/each}
    </div>
  </div>
  <div class="facade">
    {#each visibles as { s, i } (s.id)}
      <button class="fenetre" class:on={i === pont.sc} data-sc={i} data-envol="70" aria-pressed={i === pont.sc} onclick={() => choisir(i)}>
        <span class="arche"><canvas use:vignette={i}></canvas>{@html coeur('s:' + s.id)}</span>
        <b>{X(s.name)}</b>
        <small>{X(s.desc)}</small>
      </button>
    {/each}
  </div>
</section>

<style>
  .seuil { min-height: min(86vh, 860px); min-height: min(86dvh, 860px); display: flex; flex-direction: column; justify-content: flex-end; padding: 170px var(--marge) 40px;
    background: linear-gradient(78deg, rgba(18, 9, 7, .9) 0%, rgba(18, 9, 7, .55) 34%, transparent 62%), linear-gradient(transparent 55%, var(--laque)); }
  .titre { max-width: 760px; animation: entre .6s cubic-bezier(.2, .8, .2, 1) both; }
  .genres { margin: 0; color: var(--or-clair); font-weight: 500; }
  h2 { font-size: clamp(40px, 6.6vw, 88px); line-height: 1.02; margin: 6px 0 12px; color: var(--coquille); text-wrap: balance; text-shadow: 0 2px 30px rgba(0, 0, 0, .5); }
  .pitch { margin: 0; font-size: clamp(17px, 1.6vw, 21px); max-width: 34em; color: var(--coquille); }
  .commandes { display: flex; flex-wrap: wrap; align-items: stretch; gap: 14px; margin-top: 30px; }
  .niveaux { display: flex; background: rgba(18, 9, 7, .78); border: 1px solid rgba(217, 169, 74, .4); border-radius: 6px; }
  .niveaux button { background: none; border: 0; padding: 12px 18px; min-height: 52px; color: var(--coquille); font-weight: 500; border-radius: 5px; }
  .niveaux button + button { border-left: 1px solid rgba(217, 169, 74, .25); border-radius: 0; }
  .niveaux button:hover { color: var(--or-clair); }
  .niveaux button[aria-pressed='true'] { background: rgba(217, 169, 74, .2); color: var(--or-clair); font-weight: 700; }
  .lien { background: none; border: 0; padding: 0 8px; min-height: 52px; color: var(--coquille); font-weight: 500; text-decoration: underline; text-decoration-color: var(--or); text-underline-offset: 6px; text-decoration-thickness: 1px; }
  .lien:hover { color: var(--or-clair); }
  .detail { margin: 14px 0 0; color: var(--cendre-claire); font-size: 15px; }
  .detail b { margin-left: 18px; color: var(--or-clair); font-weight: 600; font-variant-numeric: tabular-nums; }

  .chambres { background: var(--laque); padding: 56px var(--marge) 0; }
  .tete { display: flex; flex-wrap: wrap; align-items: end; justify-content: space-between; gap: 16px 40px; margin-bottom: 34px; }
  .tete h2 { font-size: clamp(28px, 3.2vw, 42px); margin: 0; text-shadow: none; }
  .filtres { display: flex; flex-wrap: wrap; gap: 4px 20px; }
  .genre { background: none; border: 0; padding: 8px 0; color: var(--cendre-claire); border-bottom: 1px solid transparent; font-size: 15px; }
  .genre:hover { color: var(--coquille); }
  .genre[aria-pressed='true'] { color: var(--or-clair); border-color: var(--or); }

  .facade { display: grid; grid-template-columns: repeat(auto-fill, minmax(190px, 1fr)); gap: 38px 26px; }
  .fenetre { background: none; border: 0; padding: 0; text-align: left; display: flex; flex-direction: column; color: var(--coquille); }
  /* une fenêtre en arc, éclairée de l'intérieur quand on s'en approche */
  .arche { position: relative; display: block; aspect-ratio: 4 / 5; border-radius: 999px 999px 4px 4px; overflow: hidden; background: #000; box-shadow: 0 0 0 1px rgba(217, 169, 74, .45), 0 0 0 7px #26110d, 0 0 0 8px rgba(217, 169, 74, .3); transition: box-shadow .35s; margin: 8px 8px 20px; }
  .arche canvas { width: 100%; height: 100%; object-fit: cover; display: block; filter: brightness(.8) saturate(.92); transform: scale(1.06); transition: filter .45s, transform .9s cubic-bezier(.2, .8, .2, 1); }
  .fenetre:hover canvas, .fenetre:focus-visible canvas, .on canvas { filter: none; transform: scale(1.14); }
  .fenetre:hover .arche, .on .arche { box-shadow: 0 0 0 1px var(--or-clair), 0 0 0 7px #3a1712, 0 0 0 8px var(--or), 0 14px 60px rgba(233, 168, 74, .32); }
  .fenetre b { font: 400 21px/1.2 var(--titre); }
  .on b { color: var(--or-clair); }
  .fenetre small { color: var(--cendre-claire); font-size: 14.5px; line-height: 1.45; margin-top: 6px; }
  @keyframes entre { from { opacity: 0; transform: translateY(18px); } }
  @media (max-width: 600px) {
    .seuil { min-height: 78dvh; padding-top: 220px; background: linear-gradient(transparent 12%, rgba(18, 9, 7, .72) 46%, var(--laque) 92%); }
    .niveaux { width: 100%; } .niveaux button { flex: 1; padding: 10px 6px; }
    .jouer { flex: 1; }
    .facade { grid-template-columns: 1fr 1fr; gap: 28px 12px; }
    .fenetre b { font-size: 18px; }
  }
  @media (prefers-reduced-motion: reduce) { .titre { animation: none; } .arche canvas { transition: none; } }
</style>
