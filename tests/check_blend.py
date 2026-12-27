"""Inspect the evaluated Blender scene against the canonical motion samples."""
import sys,json,bpy,math
from pathlib import Path
source=Path(sys.argv[sys.argv.index('--')+1])
data=json.loads(source.read_text())
assert len(bpy.data.scenes)==(int(sys.argv[-1]) if sys.argv[-1].isdigit() else 44)
demos={d['id']:d for d in data['demos']}
assert list(demos)[:4]==[6,12,21,35] and 34 not in demos
if len(bpy.data.scenes)==44:assert bpy.context.scene.name.startswith('06 ')
total=0
for scene in bpy.data.scenes:
    bpy.context.window.scene=scene
    demo=demos[int(scene.name[:2])]
    assert scene.frame_end==120 and scene.render.fps==30 and scene.camera
    # In elevation the visible cap must touch the actual support at both ends.
    for lane in 'AB':
        tag='%02d %s • '%(demo['id'],lane)
        terrain=scene.objects[tag+'Terrain'].data
        palette=[mat.name.split('.')[0] for mat in terrain.materials]
        if demo['id']==4:
            assert '#426271' in palette and '#6FADA8' in palette
            continue
        assert not set(palette).intersection({'#D6E9DF','#295362','#EEF3D9'}),scene.name
        datum=scene.objects[tag+'Feet']['datum']
        caps=[]
        for face in terrain.polygons:
            if palette[face.material_index]!='#FFFBE4':continue
            points=[terrain.vertices[i].co for i in face.vertices]
            assert len(points)==4
            x0,z0=points[0].x,points[0].z
            x1,z1=points[1].x,points[1].z
            assert min(z1-points[2].z,z0-points[3].z)>.06
            caps.append([x0,z0-datum,x1,z1-datum])
        edges=[row for row in demo['maps'][0] if len(row)==4]
        assert len(edges)==len(caps),(scene.name,caps)
        for cap,edge in zip(caps,edges):
            assert max(abs(a-b) for a,b in zip(cap,edge))<1e-4,(scene.name,cap,edge)
    clock=next(o for o in scene.objects if o.name.split('.')[0]=='Clock')
    for i in range(120):
        scene.frame_set(i+1)
        assert abs(clock.location.x-(4.63+10.82*i/119))<1e-4,(scene.name,i,clock.location.x)
        for lane in (0,1):
            p=scene.objects['%02d %s • Feet'%(demo['id'],'AB'[lane])]
            f=demo['lanes'][lane][i]
            assert abs(p.location.x-f['x'])<.0001 and abs(p.location.z-p['datum']-f['y'])<.0001,(demo['id'],lane,i)
            assert abs(p.rotation_euler.y+f['angle'])<.0001
            if f['on']:assert abs(p.location.z-p['datum']-f['floor'])<.0001
            total+=1
print('Validated poses',total,flush=True)
