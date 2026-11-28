// Runs the built cli (`npm run page`): `node scripts/page.mjs page|map <values.json> <page.html>`, after `tsc` has built
// src/ to build/js; gives the command the file system and the terminal.
import { readFileSync, writeFileSync } from 'node:fs';

const { main } = await import(new URL('../build/js/src/cli/main.js', import.meta.url).href);
process.exitCode = await main(process.argv.slice(2), {
  read: (path) => readFileSync(path, 'utf8'),
  write: (path, text) => writeFileSync(path, text),
  say: (line) => console.log(line),
});
