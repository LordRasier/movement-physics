import {readFileSync,writeFileSync,readdirSync,mkdirSync} from 'node:fs';
import {join,dirname} from 'node:path';
import {studyIds} from '../skills/movement-physics/scripts/physics.mjs';
const [clips,out]=process.argv.slice(2);
const names=readdirSync(clips).filter(n=>n.endsWith('.mp4')).sort();
if(names.length!==studyIds.length||!names.every((n,i)=>+n.slice(0,2)===studyIds[i]))
 throw Error("Expected one MP4 per active study ID");
const template=readFileSync(new URL('./studio.html',import.meta.url),'utf8');
const model=readFileSync(new URL('../skills/movement-physics/scripts/physics.mjs',import.meta.url),'utf8').replace(/^export /gm,'');
const films=Object.fromEntries(names.map((n,i)=>[studyIds[i],readFileSync(join(clips,n)).toString('base64')]));
mkdirSync(dirname(out),{recursive:true});
writeFileSync(out,template.replace('/* PHYSICS */',()=>model).replace('/* FILMS */',()=>JSON.stringify(films)));
