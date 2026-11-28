// Writes the forum's static assets (`npm run assets`, SH-016): Leaflet's files copied from the lockfile's package in
// node_modules, the states' outlines from data/, and the map's own script and style from static/, into public/assets/,
// the folder the Worker serves. Nothing is fetched from another host.
import { cpSync, mkdirSync, rmSync } from 'node:fs';

const out = 'public/assets';
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
for (const name of ['leaflet.js', 'leaflet.css', 'images']) cpSync(`node_modules/leaflet/dist/${name}`, `${out}/${name}`, { recursive: true });
cpSync('data/states.geojson', `${out}/states.geojson`);
for (const name of ['map.js', 'map.css']) cpSync(`static/${name}`, `${out}/${name}`);
console.log(`assets: wrote ${out}`);
