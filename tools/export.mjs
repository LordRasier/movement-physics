import {writeFileSync} from "node:fs";
import {byId,playlist,study,terrain,axes,group,groups} from "../skills/movement-physics/scripts/physics.mjs";
const fps=30;
const demos=playlist.map(id=>{
 const [title,left,right,detail,axis]=byId.get(id);
 return {id,title,left,right,detail,axis,family:groups[group(id)],units:axes[axis],
   lanes:study(id,fps),maps:Array.from({length:fps*4},(_,j)=>terrain(id,Math.max(0,j/fps-.4)))};
});
writeFileSync(process.argv[2]||"traces.json",JSON.stringify({fps,demos}));
