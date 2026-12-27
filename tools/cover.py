"""Use the native motion-study artwork to render a wide cover in Blender."""
from pathlib import Path
import sys
source=Path(__file__).with_name('build.py').read_text(encoding='utf8')
out=Path(sys.argv[-1]).resolve()
if out.exists() or out.suffix!='.png':raise FileExistsError('Choose a new PNG path')
source=source[:source.index('bpy.context.preferences.edit.keyframe')].replace(source[source.index('source,destination,*ids='):source.index('bpy.ops.wm.read_factory_settings')],'')
exec(compile(source,'build.py','exec'))
setup_scene(dict(id=6,title='Movement',detail='Cover'),True)
for o in list(s.objects):
    if o.type!='CAMERA':bpy.data.objects.remove(o,do_unlink=True)
s.camera.location.z=8/3
s.render.resolution_x=1536;s.render.resolution_y=512;s.display.render_aa='16'
sh=Shapes();mountains(sh,-.34)
sh.poly(NAVY,3,[(0,-1),(0,.8),(8.7,.80),(11.1,-.45)])
sh.poly(INK,3,[(12.67,-1),(12.67,.06),(16,1.36),(16,-1)])
for k,c in [(0,LIME),(-.15,'47616C')]:
    line(sh,c,2.86,12.67,.06+k,16,1.36+k,.07)
    line(sh,c,2.85,8.7,.8+k,11.1,-.45+k,.07)
for j in range(14):
    x=7.9+j*.53;z=3.26-.138*(x-11.26)**2
    sh.disk(INK,2,x,z,.1,n=28);sh.disk(LIME,1.97,x,z,.069,n=28)
sh.poly('0B202C',-2,[(0,0),(7.38,0),(9.11,5.4),(0,5.4)])
for j in range(13):
    line(sh,NAVY,-2.6,j*.82-2,0,3.7+j*.27,.85,.012)
for j in range(5):sh.rect(NAVY,-2.62,0,.23*j,7.28,.015)
sh.stripe(LIME,-2.67,7.38,0,.05,5.35,1.72)
slash(sh,.68,4.35,.31,LIME)
label('L O R D R A S I E R',1.47,4.5,.196,WHITE)
boldpath=Path(os.environ.get('WINDIR',''))/'Fonts'/'impact.ttf'
if boldpath.is_file():fontfiles[0]=bpy.data.fonts.load(str(boldpath))
for word,z,c,w in [('MOVEMENT',3.28,WHITE,6.62),('PHYSICS',1.78,LIME,5.56)]:
    title=label(word,.68,z,1.29,c,width=w)
    size=max(v.co.x for v in title.data.vertices)
    height=max(v.co.z for v in title.data.vertices)
    for v in title.data.vertices:
        v.co.z*=.642/height;v.co.x=v.co.x*w/size+.24*v.co.z
    title.data.update()
label('DESIGN HOW MOVEMENT FEELS',.59,.65,.175,ICE,1)
sh.flat('Terrain and title')
hero=pivot('Cover pilot',(11.89,1,1.06))
pilot.create('Cover',hero,block,Shapes,rounded,pivot,key,LIME)
hero.scale=(1.26,1.26,1.38);hero.rotation_euler.y=-.164
s.frame_set(126)
s.render.filepath=str(out)
bpy.ops.render.render(write_still=True)
