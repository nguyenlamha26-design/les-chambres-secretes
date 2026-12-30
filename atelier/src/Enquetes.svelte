<script>
  import { pont } from './pont.svelte.js';
  let el = $state();
  const u = k => (pont.lang, window.Dossier.u(k));
  // Les dossiers gèrent eux-mêmes leurs états (en cours, résolu, recommencer)
  $effect(() => { pont.lang; pont.tour; pont.aimes; if (el) window.Dossier.list(el); });
</script>

<section class="bureau">
  <h2>{u('modeEnq')}</h2>
  <p>{u('modeEnqD')}</p>
</section>
<div class="dossiers" id="dosList" bind:this={el}></div>

<style>
  .bureau { padding: 150px var(--marge) 30px; background: linear-gradient(rgba(18, 9, 7, .55), var(--laque)); }
  h2 { font-size: clamp(40px, 6vw, 76px); line-height: 1.05; color: var(--coquille); margin: 0 0 12px; }
  p { margin: 0; font-size: 18px; max-width: 38em; color: var(--coquille); }
  .dossiers { display: flow-root; background: var(--laque); padding: 0 var(--marge); }
  @media (max-width: 600px) { .bureau { padding-top: 190px; } }
</style>
