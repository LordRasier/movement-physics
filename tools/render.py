"""Render all shots or single frames specified after the output directory."""
import bpy,sys
from pathlib import Path
out,*frames=sys.argv[sys.argv.index('--')+1:]
for s in sorted(bpy.data.scenes,key=lambda x:x.name):
    bpy.context.window.scene=s
    folder=Path(out).resolve()/s.name[:2];folder.mkdir(exist_ok=True,parents=True)
    if frames:
        for f in map(int,frames):
            s.frame_set(f);s.render.filepath=str(folder/('f%04d.png'%f));bpy.ops.render.render(write_still=True,scene=s.name)
    else:
        s.render.filepath=str(folder/'f####')
        bpy.ops.render.render(animation=True,scene=s.name)
    print('Completed',s.name[:2],flush=True)
