<script>
  import { onMount } from 'svelte';
  import { pont, A, L, X, mot, kit } from './pont.svelte.js';
  import { feuillesDor } from './or.js';
  import Evasion from './Evasion.svelte';
  import Jeux from './Jeux.svelte';
  import Enquetes from './Enquetes.svelte';

  let toile, or = $state.raw(null), avis = $state();
  const sections = $derived([['esc', window.Dossier.u('modeEsc')], ['enq', window.Dossier.u('modeEnq')], ['arc', window.Arcade.u('mode')]].map(([id, n]) => ({ id, n: (pont.lang, n) })));

  onMount(() => {
    feuillesDor(toile, window.Accueil.stats).then(o => { or = o; }).catch(e => console.warn('Feuilles d’or indisponibles', e));
    return () => or?.fin();
  });
  $effect(() => { or?.marche(pont.visible); });
  $effect(() => { pont.lang; pont.mode; if (avis && window.Comments) window.Comments.mount(avis); });
  $effect(() => { document.body.dataset.section = pont.mode; });

  // Les feuilles s'envolent de ce qu'on touche
  const envol = e => { const b = e.target.closest?.('[data-envol]'); if (b) or?.envol(e.clientX, e.clientY, +b.dataset.envol); };
  const aller = id => { if (id !== pont.mode) { A.regler('mode', id); document.getElementById('menu').scrollTo(0, 0); } };
</script>

<canvas class="or" bind:this={toile} aria-hidden="true"></canvas>

<!-- svelte-ignore a11y_no_static_element_interactions -->
<div class="feuillet" onpointerdowncapture={envol}>
  <header>
    <h1>{L().title}</h1>
    <nav aria-label={mot('nav')}>
      {#each sections as s (s.id)}
        <button data-m={s.id} aria-current={pont.mode === s.id ? 'page' : undefined} onclick={() => aller(s.id)}>{s.n}</button>
      {/each}
    </nav>
    <!-- les boutons Cadeaux et Compte s'ajoutent eux-mêmes à cette rangée -->
    <div class="langs">
      {#each A.langues as [c, long, court] (c)}<button class="lg" class:on={pont.lang === c} data-l={c} aria-label={long}>{court}</button>{/each}
    </div>
  </header>

  <main>
    {#if pont.mode === 'esc'}<Evasion />{:else if pont.mode === 'enq'}<Enquetes />{:else}<Jeux />{/if}
  </main>

  <footer>
    <section id="cmts" class="cmts" bind:this={avis}></section>
    <p>{mot('creatrice')} <b>Lam Ha Nguyen</b></p>
  </footer>
</div>

<style>
  .or { position: fixed; inset: 0; width: 100%; height: 100%; pointer-events: none; z-index: 1; }
  .feuillet { width: 100%; min-height: 100%; display: flex; flex-direction: column; }
  header { display: flex; align-items: center; gap: 12px 32px; padding: 18px var(--marge); inset: 0 0 auto; background: linear-gradient(rgba(18, 9, 7, .82), transparent); }
  h1 { line-height: 1; color: var(--or-clair); white-space: nowrap; }
  nav { display: flex; gap: 26px; margin-right: auto; }
  nav button { background: none; border: 0; padding: 10px 0 8px; font-weight: 600; font-size: 16px; color: var(--coquille); border-bottom: 2px solid transparent; white-space: nowrap; transition: border-color .2s, color .2s; }
  nav button:hover { border-color: rgba(217, 169, 74, .5); }
  nav button[aria-current] { border-color: var(--or); color: var(--or-clair); }
  main { flex: 1; }
  footer { position: relative; padding: 72px var(--marge) 40px; background: var(--laque); }
  footer p { text-align: center; margin: 32px 0 0; color: var(--cendre); font-size: 15px; }
  footer b { color: var(--or-clair); font-weight: 600; }
  @media (max-width: 1080px) {
    header { flex-wrap: wrap; justify-content: space-between; padding-top: 14px; }
    nav { order: 3; flex-basis: 100%; margin: 0; }
  }
  @media (max-width: 600px) {
    h1 { flex-basis: 100%; }
    nav { gap: 0; justify-content: space-between; }
    nav button { font-size: 14.5px; }
    :global(#menu header .langs) { width: 100%; }
  }
</style>
