import { readFileSync, writeFileSync } from 'node:fs';
import { Script } from 'node:vm';
const read=f=>readFileSync(new URL(f,import.meta.url),'utf8');
const source=['game.mjs','experiments.mjs','art.js','ui.js']
 .map(f=>read(f).replace(/^import .*$/gm,'').replace(/^export /gm,'')).join('\n');
const app="(()=>{\n'use strict';\n"+source+"\n})();";
new Script(app);
writeFileSync(process.argv[2]||'Alpine-Relay.html',read('ui.html').replace('/* CODE */',()=>app));
