<script>
  import { pont, X, mot, plat, garder, coeur } from './pont.svelte.js';
  const Ar = window.Arcade, u = k => (pont.lang, Ar.u(k)), nt = k => (pont.lang, Ar.nt(k));
  let q = $state(''), code = $state('');
  let recents = $state(garder.lire('mt-recents', []));
  const RAYONS = [[undefined, 'classiques'], ['kid', 'kid'], ['sport', 'sport'], ['cook', 'cook'], ['care', 'care']];
  const trouve = $derived(plat(q.trim()));
  const va = g => !trouve || ['fr', 'en', 'vi'].some(l => plat(g.name?.[l] ?? (typeof g.name === 'string' ? g.name : '')).includes(trouve));
  const rayons = $derived(RAYONS.map(([grp, k]) => ({ id: k, titre: grp ? u(k + 'Title') : mot('classiques'), sous: grp ? u(k + 'Sub') : u('sub'), jeux: Ar.games.filter(g => (g.grp || undefined) === grp && va(g)) })).filter(r => r.jeux.length));
  const derniers = $derived(recents.map(id => Ar.games.find(g => g.id === id)).filter(Boolean));
  const ouvrir = g => { recents = [g.id, ...recents.filter(x => x !== g.id)].slice(0, 6); garder.ecrire('mt-recents', recents); window.GameKit.sfx.click(); Ar.open(g.id); };
  const vers = id => document.getElementById('rayon-' + id)?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  const rejoindre = e => { e.preventDefault(); window.GameKit.sfx.click(); Ar.rejoindre(code); };
  const rangs = () => { window.GameKit.sfx.click(); const f = Ar.games.find(g => g.best); window.Ranks.open(window.Ranks.keyOf(f, f.levels ? '-1' : '')); };
</script>

{#snippet tuile(g)}
  {const rec = $derived((pont.tour, Ar.record(g)))}
  <button class="jeu" data-g={g.id} data-envol="60" style="--a:{g.c[0]};--b:{g.c[1]}" onclick={() => ouvrir(g)}>
    <span class="icone"><svg viewBox="0 0 100 100" aria-hidden="true">{@html g.icon}</svg></span>{@html coeur('a:' + g.id)}
    <b>{X(g.name)}</b>
    {#if X(g.sub)}<small>{X(g.sub)}</small>{/if}
    {#if rec}<em>{rec}</em>{/if}
  </button>
{/snippet}

<section class="entree">
  <h2>{u('title')}</h2>
  <div class="outils">
    <input type="search" bind:value={q} placeholder={mot('chercher')} aria-label={mot('chercher')} />
    <nav>{#each rayons as r (r.id)}<button onclick={() => vers(r.id)}>{r.titre}</button>{/each}</nav>
  </div>
</section>

<div class="rayons">
  {#if derniers.length && !trouve}
    <section class="rayon"><div class="dit"><h3>{mot('recents')}</h3></div><div class="grille">{#each derniers as g (g.id)}{@render tuile(g)}{/each}</div></section>
  {/if}
  {#each rayons as r (r.id)}
    <section class="rayon" id="rayon-{r.id}">
      <div class="dit"><h3>{r.titre}</h3><p>{r.sous}</p></div>
      <div class="grille">{#each r.jeux as g (g.id)}{@render tuile(g)}{/each}</div>
    </section>
  {:else}
    <p class="vide">{mot('rien')} <button onclick={() => (q = '')}>{mot('effacer')}</button></p>
  {/each}
  <section class="rayon salle">
    <div class="dit"><h3>{mot('salle')}</h3><p>{nt('enter')}</p></div>
    <form onsubmit={rejoindre}>
      <input bind:value={code} maxlength="5" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder={nt('ph')} aria-label={nt('enter')} />
      <button class="jouer">{nt('join')}</button>
      {#if window.Ranks}<button type="button" class="second" id="arcRanks" onclick={rangs}>{(pont.lang, window.Ranks.t('title'))}</button>{/if}
    </form>
  </section>
</div>

<style>
  .entree { padding: 150px var(--marge) 36px; background: linear-gradient(rgba(18, 9, 7, .55), var(--laque)); }
  .entree h2 { font-size: clamp(40px, 6vw, 76px); line-height: 1.05; color: var(--coquille); margin: 0 0 26px; }
  .outils { display: flex; flex-wrap: wrap; align-items: center; gap: 14px 30px; }
  input { background: rgba(18, 9, 7, .7); border: 1px solid rgba(217, 169, 74, .45); border-radius: 6px; color: var(--coquille); font: inherit; padding: 12px 16px; min-height: 50px; width: min(320px, 100%); }
  input::placeholder { color: var(--cendre-claire); }
  nav { display: flex; flex-wrap: wrap; gap: 2px 22px; }
  nav button, .vide button { background: none; border: 0; padding: 8px 0; color: var(--cendre-claire); font-size: 15px; border-bottom: 1px solid transparent; }
  nav button:hover, .vide button { color: var(--or-clair); border-color: var(--or); }
  .rayons { background: var(--laque); padding: 0 var(--marge); }
  .rayon { display: grid; grid-template-columns: 240px 1fr; gap: 20px 44px; padding: 44px 0; border-top: 1px solid rgba(217, 169, 74, .2); scroll-margin-top: 0; }
  .dit h3 { font-size: 27px; line-height: 1.15; color: var(--or-clair); position: sticky; top: 24px; }
  .dit p { color: var(--cendre-claire); font-size: 15px; line-height: 1.55; margin: 10px 0 0; }
  .grille { display: grid; grid-template-columns: repeat(auto-fill, minmax(138px, 1fr)); gap: 14px; }
  /* chaque jeu est une petite plaque laquée, teintée de sa couleur */
  .jeu { position: relative; display: flex; flex-direction: column; align-items: center; text-align: center; padding: 18px 10px 16px; border: 0; border-radius: 8px; color: var(--coquille); overflow: hidden;
    background: radial-gradient(120% 90% at 50% 0, color-mix(in srgb, var(--b) 62%, #1d0e0b), color-mix(in srgb, var(--b) 20%, #1d0e0b) 78%); box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--a) 34%, transparent); transition: transform .3s cubic-bezier(.2, .8, .2, 1), box-shadow .25s; }
  .jeu:hover { transform: translateY(-4px); box-shadow: inset 0 0 0 1px var(--or-clair), 0 14px 30px rgba(0, 0, 0, .5); }
  .icone { width: 84px; height: 84px; margin-bottom: 12px; transition: transform .35s cubic-bezier(.2, .8, .2, 1); }
  .jeu:hover .icone { transform: scale(1.09) rotate(-3deg); }
  .icone svg { width: 100%; height: 100%; display: block; filter: drop-shadow(0 6px 8px rgba(0, 0, 0, .35)); border-radius: 14px; }
  .jeu b { font-weight: 600; font-size: 15.5px; line-height: 1.25; }
  .jeu small { font-size: 12.5px; line-height: 1.35; color: #e0d2bb; margin-top: 4px; }
  .jeu em { font-style: normal; font-size: 13px; font-weight: 600; color: var(--or-clair); margin-top: auto; padding-top: 8px; font-variant-numeric: tabular-nums; }
  .vide { padding: 40px 0; border-top: 1px solid rgba(217, 169, 74, .2); }
  .vide button { margin-left: 10px; }
  form { display: flex; flex-wrap: wrap; gap: 12px; align-items: center; }
  form input { width: 190px; text-transform: uppercase; }
  .second { background: none; border: 1px solid rgba(217, 169, 74, .5); border-radius: 6px; padding: 0 20px; min-height: 52px; font-weight: 600; }
  .second:hover { border-color: var(--or-clair); color: var(--or-clair); }
  @media (max-width: 860px) { .rayon { grid-template-columns: 1fr; padding: 34px 0; } .dit h3 { position: static; } }
  @media (max-width: 600px) { .entree { padding-top: 190px; } .grille { grid-template-columns: repeat(3, 1fr); gap: 8px; } .jeu { padding: 12px 6px; } .icone { width: 62px; height: 62px; margin-bottom: 8px; } .jeu b { font-size: 13.5px; } .jeu small { display: none; } input { width: 100%; } nav button { padding: 10px 0; } }
  @media (prefers-reduced-motion: reduce) { .jeu, .icone { transition: none; } .jeu:hover, .jeu:hover .icone { transform: none; } }
</style>
