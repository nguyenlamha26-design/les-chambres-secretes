// Reporte dans salle3d.js la place de chaque calque rendu par Blender (decors3d/places-*.json).
import fs from 'fs';
const D = 'decors3d/', P = {};
for (const f of fs.readdirSync(D).filter(f => /^places-.*\.json$/.test(f)).sort((a, b) => fs.statSync(D + a).mtimeMs - fs.statSync(D + b).mtimeMs)) Object.assign(P, JSON.parse(fs.readFileSync(D + f, 'utf8')));
for (const k of Object.keys(P)) if (!fs.existsSync(D + k + '.webp')) delete P[k];
const tri = Object.fromEntries(Object.entries(P).sort()), s = fs.readFileSync('salle3d.js', 'utf8');
fs.writeFileSync('salle3d.js', s.replace(/\/\*PLACES\*\/.*?\/\*FIN\*\//, () => '/*PLACES*/' + JSON.stringify(tri).replace(/"([a-z]\w*)":/g, '$1:') + '/*FIN*/'));
console.log(Object.keys(tri).length, 'calques');
