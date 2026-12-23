import { defineConfig } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

// Le moteur Rust est glissé dans app.js : un seul fichier à charger, qui marche aussi hors connexion.
const wasm = fileURLToPath(new URL('./moteur/target/wasm32-unknown-unknown/release/moteur.wasm', import.meta.url));
const moteur = { name: 'moteur-wasm', resolveId: id => id === 'virtual:moteur' ? '\0moteur' : null, load: id => id === '\0moteur' ? `export default ${JSON.stringify(readFileSync(wasm).toString('base64'))}` : null };

export default defineConfig({
  plugins: [moteur, svelte({ emitCss: false, compilerOptions: { css: 'injected' } })],
  build: { outDir: '..', emptyOutDir: false, copyPublicDir: false, target: 'es2020', lib: { entry: 'src/main.js', name: 'AccueilApp', formats: ['iife'], fileName: () => 'app.js' } }
});
