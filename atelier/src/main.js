import { mount } from 'svelte';
import theme from './theme.css?inline';
import Accueil from './Accueil.svelte';
import { pont, lire } from './pont.svelte.js';

const style = document.createElement('style'); style.textContent = theme; document.head.appendChild(style);

const menu = document.getElementById('menu');
// « accueil » sur <body> : la scène remplit l'écran derrière la page, et les feuilles d'or ne tournent que là
const suivre = () => { pont.visible = !menu.hidden; document.body.classList.toggle('accueil', pont.visible); };
new MutationObserver(suivre).observe(menu, { attributes: true, attributeFilter: ['hidden'] });
window.Accueil = { sync: lire, stats: {} };
lire(); suivre();
mount(Accueil, { target: menu });
