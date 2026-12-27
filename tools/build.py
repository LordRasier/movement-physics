"""Build the paired native Blender motion studies from their reference samples."""
import bpy,math,sys,os,json
from math import pi,cos,sin,sqrt,atan2
from pathlib import Path
from mathutils import Vector
sys.path.insert(0,str(Path(__file__).resolve().parent))
import pilot
if not bpy.app.background or bpy.data.filepath or bpy.data.is_dirty:
    raise RuntimeError('Use background mode with --factory-startup and no input file')
source,destination,*ids=sys.argv[sys.argv.index('--')+1:]
destination=Path(destination).resolve()
if destination.exists() or destination.suffix!='.blend':raise FileExistsError('Supply a new .blend path')
traces=json.loads(Path(source).read_text())
bpy.ops.wm.read_factory_settings(use_empty=True)
fontfiles=[]
for face in ('arialbd.ttf','consolab.ttf'):
    path=Path(os.environ.get('WINDIR',''))/'Fonts'/face
    fontfiles.append(bpy.data.fonts.load(str(path)) if path.is_file() else None)

def group(name,parent=None):
    c=bpy.data.collections.new(name)
    (parent or s.collection).children.link(c)
    return c
def obj(name,d,loc=(0,0,0),par=None,c=None):
    o=bpy.data.objects.new(name,d)
    (c if c is not None else col).objects.link(o)
    o.parent=par;o.location=loc
    return o
def pivot(name,loc=(0,0,0),par=None,c=None):
    o=obj(name,None,loc,par,c)
    o.empty_display_size=.14
    return o
def key(o,k,f,i=-1):o.keyframe_insert(data_path=k,index=i,frame=f)
def data_color(v):
    return ((v+.055)/1.055)**2.4 if v>.04045 else v/12.92
def rgb(h):return tuple(data_color(int(h[i:i+2],16)/255) for i in (0,2,4))
mats={}
def mat(h):
    if h not in mats:
        m=bpy.data.materials.new('#'+h)
        m.diffuse_color=(*rgb(h),1);mats[h]=m
    return mats[h]
class Shapes:
    def __init__(self):self.v=[];self.f=[];self.c=[]
    def poly(self,h,y,points):
        start=len(self.v)
        self.v.extend((x,y,z) for x,z in points)
        self.f.append(tuple(range(start,len(self.v))));self.c.append(h)
    def rect(self,h,y,x,z,w,t):
        self.poly(h,y,[(x,z),(x+w,z),(x+w,z+t),(x,z+t)])
    def disk(self,h,y,x,z,rx,rz=None,n=48):
        self.poly(h,y,[(x+cos(2*pi*i/n)*rx,z+sin(2*pi*i/n)*(rz or rx)) for i in range(n)])
    def stripe(self,h,y,x,z,w,t,slant):
        self.poly(h,y,[(x,z),(x+w,z),(x+w+slant,z+t),(x+slant,z+t)])
    def flat(self,name,par=None,loc=(0,0,0)):
        m=bpy.data.meshes.new(name);m.from_pydata(self.v,[],self.f)
        colors=list(dict.fromkeys(self.c))
        for h in colors:m.materials.append(mat(h))
        mi={h:i for i,h in enumerate(colors)}
        m.polygons.foreach_set('material_index',[mi[h] for h in self.c]);m.update()
        return obj(name,m,loc,par)
def rounded(w,h,rad,n=6):
    return [(x+rad*cos(a+i*pi/2/n),z+rad*sin(a+i*pi/2/n)) for x,z,a in
        [(w/2-rad,h/2-rad,0),(-w/2+rad,h/2-rad,pi/2),(-w/2+rad,-h/2+rad,pi),(w/2-rad,-h/2+rad,1.5*pi)] for i in range(n+1)]
def block(name,parent,w,h,d,rad,bevel,x,y,z,colors):
    rings=[(w-bevel*2,h-bevel*2,max(.01,rad-bevel),-d*.5),
           (w,h,rad,-d*.5+bevel),(w,h,rad,d*.5-bevel),
           (w-bevel*2,h-bevel*2,max(.01,rad-bevel),d*.5)]
    vs=[(xx,yy,zz) for ww,hh,rr,yy in rings for xx,zz in rounded(ww,hh,rr)]
    n=len(vs)//4;fs=[tuple(range(n)),tuple(reversed(range(3*n,4*n)))];ci=[0,0]
    for j in range(3):
        for i in range(n):
            a=j*n+i;b=j*n+(i+1)%n
            fs.append((a,a+n,b+n,b))
            light=vs[a][2]/h+vs[b][2]/h-.4*(vs[a][0]+vs[b][0])/w
            ci.append((1 if light>.57 else 2 if light>0 else 3) if j!=1 else (1 if vs[a][2]>.49*h else 3))
    m=bpy.data.meshes.new(name);m.from_pydata(vs,[],fs)
    for c in colors:m.materials.append(mat(c))
    m.polygons.foreach_set('material_index',ci);m.update()
    return obj(name,m,(x,y,z),parent)
def label(text,x,z,h,tint,face=0,align='L',depth=-9,width=16):
    cr=bpy.data.curves.new('Lettering','FONT')
    if fontfiles[face] is not None:
        cr.font=fontfiles[face]
    cr.body=text
    cr.space_character=1.1 if face==0 else 1.02
    cr.resolution_u=6
    tn=obj('Type',cr);dg=bpy.context.evaluated_depsgraph_get()
    mesh=bpy.data.meshes.new_from_object(tn.evaluated_get(dg))
    bpy.data.objects.remove(tn,do_unlink=True);bpy.data.curves.remove(cr)
    xx=[v.co.x for v in mesh.vertices];zz=[v.co.y for v in mesh.vertices]
    k=min(h/(max(zz)-min(zz)),width/(max(xx)-min(xx)))
    off=min(xx) if align=='L' else max(xx) if align=='R' else .5*(min(xx)+max(xx))
    mid=.5*(min(zz)+max(zz))
    for v in mesh.vertices:
        v.co=Vector(((v.co.x-off)*k,0,(v.co.y-mid)*k))
    mesh.materials.append(mat(tint));mesh.update()
    return obj(text,mesh,(x,depth,z),None)

INK='101F2A';NAVY='1E3543';ICE='D8F4F0';WHITE='FFFEEF';YELLOW='FFBD55';LIME='D2FA32'
def line(sh,c,d,x,z,a,b,w):
    k=w*.5/max(.00001,math.hypot(b-z,a-x))
    p=(b-z)*k;q=(a-x)*k
    sh.poly(c,d,[(x+p,z-q),(a+p,b-q),(a-p,b+q),(x-p,z+q)])
def badge(sh,x,z,w,t,color=INK,depth=-7):
    sh.poly(color,depth,[(x,z),(x+w-.155,z),(x+w,z+t),(x+.155,z+t)])
def slash(sh,x,z,h,c,d=-7):
    for i in range(3):sh.stripe(c,d,x+i*h*.45,z,h*.24,h,h*.46)
def setup(sh):
    sh.light='FLAT';sh.color_type='MATERIAL'
    sh.show_shadows=False;sh.show_cavity=False;sh.show_specular_highlight=False;sh.show_object_outline=False
def setup_scene(d,first):
    global col,s
    s=bpy.context.scene if first else bpy.data.scenes.new(d['title'])
    s.name='%02d   %s'%(d['id'],d['title']);bpy.context.window.scene=s
    col=group('01  •  Frame')
    r=s.render;r.engine='BLENDER_WORKBENCH';r.resolution_x=896;r.resolution_y=840;r.resolution_percentage=100
    r.fps=30;s.frame_start=1;s.frame_end=120;r.filepath='//frames/%02d/f####'%d['id']
    r.image_settings.file_format='PNG';r.image_settings.color_mode='RGB';r.image_settings.compression=2
    s.view_settings.view_transform='Standard';s.display.render_aa='5';s.display.viewport_aa='5'
    setup(s.display.shading)
    s.world=bpy.data.worlds.new('Slate');s.world.color=rgb(INK)
    r.dither_intensity=0;r.film_transparent=False;r.use_compositing=False
    cam=bpy.data.cameras.new('Orthographic / H');cam.type='ORTHO';cam.ortho_scale=16;cam.passepartout_alpha=1
    s.camera=obj('Track',cam,(8,-39,7.5));s.camera.rotation_euler=(pi/2,0,0)
    s['Design note']=d['detail'];s['Unit']='H = standing height. Side elevation except 04.'
    s.timeline_markers.new('Start',frame=13);s.timeline_markers.new('Settle',frame=107)
    sh=Shapes();sh.rect(INK,-6,0,13.9,16,1.1);sh.rect(LIME,-6.1,0,13.90,16,.045)
    slash(sh,.37,14.24,.41,LIME);sh.rect('426273',-7,1.90,14.17,.025,.55)
    label('%02d'%d['id'],1.49,14.46,.36,LIME,1,'C')
    label(d['title'].upper(),2.23,14.45,.418,WHITE,width=9.84)
    label('MOVEMENT',15.62,14.635,.225,ICE,0,'R');label('PHYSICS',15.62,14.27,.255,LIME,0,'R')
    sh.rect(INK,-6,0,7.89,16,.06);sh.flat('Title / divider')
def mountains(sh,o):
    sh.rect('AADFD9',8,0,o,16,6)
    for i in range(36):
        f=i/35
        c=''.join('%02x'%round(a+(b-a)*f) for a,b in zip((220,238,216),(135,209,217)))
        sh.rect(c,7.95,0,o+1.5+.125*i,16,.126)
    sh.disk(WHITE,7.84,12.63,o+4.45,.62)
    for x,z,w in [(.9,4.1,1.13),(5.7,4.75,.74),(10,4.56,1.8),(13.65,3.57,.86)]:
        sh.stripe('F6FFF5',7.7,x,o+z,w,.047,.164)
        sh.stripe('E8F9F3',7.7,x+.21,o+z+.092,w*.58,.033,.126)
    for j,(x,z,r) in enumerate([(1.1,3.27,4.3),(8,3.55,5.2),(14.7,3.36,4.4),(4.28,4.18,5.8),(11.4,3.05,5.3)]):
        y=7.5-.22*j
        sh.poly('84B7C3' if j<3 else '75ABBA',y,[(x-r,o+1),(x-.78*r,o+z*.51),(x-.26*r,o+z-.51),(x,o+z),(x+r,o+1)])
        sh.poly('6296A9',y-.03,[(x,o+z),(x+.13*r,o+z-.77),(x+.06*r,o+z-.87),(x+.28*r,o+1),(x+r,o+1)])
        sh.poly('F6FBEB',y-.06,[(x-.26*r,o+z-.51),(x,o+z),(x+.19*r,o+z-(z-1)*.19),(x+.06*r,o+z-.31),(x,o+z-.39),(x-.06*r,o+z-.32),(x-.11*r,o+z-.47)])
    for i,c in enumerate(['507E94','39697C']):
        sh.poly(c,6-i*.2,[(0,o)]+[(k,o+1.88-i*.38+.24*sin(k*1.68+i*2.34)+.14*cos(k*.9)) for k in range(17)]+[(16,o)])
    # The lower silhouette replaces the bright shoreline and lane-like highlights.
    # All foreground geometry is a straight elevation, with no visible top plane.
    far=[(0,1.35),(1.35,1.24),(3.25,1.37),(5,1.06),(6.8,1.25),(8.75,1.02),
         (10.45,1.28),(12.35,1.12),(14.3,1.43),(16,1.25)]
    sh.poly('67A3AA',5.42,[(0,o)]+[(x,o+h) for x,h in far]+[(16,o)])
    near=[(0,1.14),(1.8,1.02),(4.15,.94),(6.6,1.08),(9.3,.87),(11.85,1.01),(13.5,.98),(16,1.19)]
    sh.poly('82BCB4',5.15,[(0,o)]+[(x,o+h) for x,h in near]+[(16,o)])
    # Keep the center quiet. Edge clusters give the track scale.
    for x,h in [(.04,.66),(.33,.4),(.65,.79),(1.02,.52),(1.36,.34),(1.62,.41),
                (13.9,.38),(14.13,.48),(14.64,.69),(14.93,.43),(15.28,.55),(15.72,.84),(16,.58)]:
        for base,top,r in [(0,.69,.36),(.31,1,.27)]:
            sh.poly('559299',4.87,[(x-r*h,o+.69+base*h),(x,o+.69+top*h),(x+r*h,o+.69+base*h)])
    sh.poly('649F9E',4.72,[(0,o),(0,o+.88),(1.27,o+.79),(3.2,o+.68),(8,o+.55),
                           (13.18,o+.68),(15,o+.81),(16,o+.88),(16,o)])
def course_edge(sh,a,h,b,k,z):
    # Use the exact collision endpoints. Matching band depths meet at each joint.
    sh.poly('203846',3,[(a,z-.62),(a,z+h),(b,z+k),(b,z-.62)])
    for color,top,bottom in [('FFFBE4',0,.09),('83AAA9',.09,.14),('112634',.14,.26)]:
        sh.poly(color,2.8,[(a,z+h-top),(b,z+k-top),(b,z+k-bottom),(a,z+h-bottom)])
def ground(d,z,sh,tag):
    if d['id']==4:
        sh.rect('6FADA8',5,0,z-.62,16,6)
        sh.rect('426271',4,0,z+.07,16,4.44)
        for h in [.07,4.44]:
            sh.rect(WHITE,3.8,0,z+h,16,.09)
            for j in range(16):sh.rect(YELLOW,3.76,j,z+h,.54,.09)
        for j in range(16):sh.rect('A2BBB9',3.8,j,z+1.52,.64,.052)
        return
    mountains(sh,z-.62)
    for seg in d['maps'][0]:
        a,h,b,k,*m=seg
        kind=m[0] if m else None
        if kind in ('roof','wall'):
            sh.rect(INK,2,a,z+h,b-a,k-h);sh.rect(YELLOW,1.89,a,z+h,.07,k-h)
            sh.rect(YELLOW,1.88,a,z+h,b-a,.063)
            for i in range(int((b-a)/.31)):sh.stripe('4C5E5E',1.8,a+.04+i*.31,z+h+.09,.12,.22,.08)
        elif kind:
            tile=Shapes()
            tile.rect(INK,2,0,z+h-.29,b-a,.29)
            tile.rect(YELLOW,1.94,0,z+h-.064,b-a,.064)
            tile.rect('375968',1.91,.11,z+h-.229,b-a-.22,.076)
            for xend in (.11,b-a-.35):
                tile.rect('FFC268',1.90,xend,z+h-.229,.24,.076)
            lift=tile.flat(tag+' • '+kind);lift.location.x=a
            if kind=='lift':
                for i,row in enumerate(d['maps']):
                    lift.location.x=row[1][0];key(lift,'location',i+1,0)
        else:
            course_edge(sh,a,h,b,k,z)
            if a>0 and d['id'] in (25,29,30):
                sh.rect(YELLOW,2.59,a,z+h-.26,.055,.17)
            if h!=k:
                angle=math.degrees(atan2(k-h,b-a))
                label('%+.0f°'%angle,(a+b)/2,z+(h+k)/2-.61,.23,LIME,1,'C',2.42)
    flags={2:7.6,3:7.6,5:4.6,21:7,26:5,32:5,41:6.56,42:5,43:8.6}
    if d['id'] in flags:
        x=flags[d['id']]
        head=max([h+(k-h)*(x-a)/(b-a) for a,h,b,k,*_ in d['maps'][0] if a<=x<=b])
        sh.rect(INK,3.32,x-.026,z+head,.052,1.17)
        sh.poly('FF973B',3.29,[(x,z+head+1.2),(x+.68,z+head+1.04),(x,z+head+.865)])
        sh.rect(WHITE,3.27,x+.08,z+head+.956,.057,.16)
def toggles(seq,x,z,color,w):
    for name in dict.fromkeys(seq):
        ob=label(name,x,z,.209,color,1,'C',width=w)
        was=None
        for i,state in enumerate(seq):
            v=1 if name==state else 0
            if v!=was:
                if i:key(ob,'scale',i)
                ob.scale=(v,v,v);key(ob,'scale',i+1);was=v
def lane(d,j):
    global col
    tag='%02d %s'%(d['id'],'AB'[j]);col=group(tag+'  •  '+d[['left','right'][j]])
    frames=d['lanes'][j];c=LIME if j else YELLOW
    z=2.52+6*(1-j)
    sh=Shapes();ground(d,z,sh,tag);sh.flat(tag+' • Terrain')
    ui=Shapes()
    t=d[['left','right'][j]].upper()
    w=max(3.34,min(6.58,1.35+.223*len(t)))
    badge(ui,.21,z+4.659,w,.57);badge(ui,.21,z+4.659,.805,.57,c,-7.1)
    label('AB'[j],.616,z+4.943,.282,INK,0,'C')
    label(t,1.143,z+4.943,.242,WHITE,width=w-1.25)
    badge(ui,11.31,z+4.659,4.46,.57);ui.rect('56707D',-7.3,13.555,z+4.78,.026,.325)
    toggles([f['action'] or 'NONE' for f in frames],12.48,z+4.95,WHITE,1.65)
    toggles(['PLAN' if d['id']==4 else 'GROUND' if f['on'] else 'AIR' for f in frames],14.59,z+4.95,c,1.65)
    ui.flat(tag+' • Cards')
    dots=Shapes();last=(-20,-20)
    for i,f in enumerate(frames):
        if i%3 or (f['on'] and d['id']!=4):continue
        x=f['x'];y=z+f['y']+.41
        if math.hypot(x-last[0],y-last[1])<.16:continue
        last=(x,y);dots.disk('315267',1.11,x,y,.069,n=12);dots.disk(c,1.04,x,y,.041,n=12)
    if dots.v:dots.flat(tag+' • Flight samples')
    soft=Shapes();soft.disk('46666D',1.42,0,-.041,.495,.036,n=24)
    shadow=soft.flat(tag+' • Contact')
    body=pivot(tag+' • Feet');body['datum']=z
    def facekey(ob,field,f):key(ob,field,round((f-1)*.5)+1)
    pilot.create(tag,body,block,Shapes,rounded,pivot,facekey,LIME)
    a=Shapes()
    for color,dep,w in [(INK,-1.46,.102),(c,-1.51,.05)]:
        a.rect(color,dep,.59,-w/2,.63,w)
        k=w*.6
        a.poly(color,dep-.01,[(1.115-k,-.086-k),(1.115-k,.086+k),(1.36+k,0)])
    arrow=a.flat(tag+' • Velocity')
    impact=-50
    for i,f in enumerate(frames):
        x=f['x'];y=z+f['y'];vx=f['vx'];vy=f['vy'];speed=f['speed'];theta=f['angle']
        if f['on'] and i and not frames[i-1]['on']:impact=i
        scale=1
        if d['id']!=28:
            scale+=.073*min(1,abs(vy)/6) if not f['on'] else -.107*max(0,1-(i-impact)/5)
            if f['action']=='CHARGE':scale-=.14
            if f['action']=='CROUCH':scale-=.21
        body.location=(x,0,y);body.rotation_euler.y=-theta
        body.scale=(1/2.24/sqrt(scale),1/2.24,scale/2.24)
        shadow.location=(x,0,z+f['floor']);shadow.scale.x=max(.36,1-f['gap']*.21)
        supportAngle=theta
        if not f['on']:
            for a,h,b,k,*kind in d['maps'][i]:
                if not kind and a<=x<=b:
                    supportAngle=atan2(k-h,b-a)
                    break
        shadow.rotation_euler.y=-supportAngle
        angle=atan2(vy,vx)
        arrow.location=(x,0,y+.48);arrow.rotation_euler.y=-angle
        arrow.scale=(min(1.18,.53+speed*.086),1,1) if .23<speed<18 else (0,0,0)
        for ob,attrs in [(body,['location','rotation_euler','scale']),(shadow,['location','rotation_euler','scale']),(arrow,['location','rotation_euler','scale'])]:
            for attr in attrs:key(ob,attr,i+1)
def chart(d):
    global col
    col=group('04  •  Measurement')
    sh=Shapes();sh.rect(INK,-5,0,0,16,1.9)
    axis=d['axis']
    values=[[f[axis] for f in row] for row in d['lanes']]
    lo=min(0,min(map(min,values)));hi=max(0,max(map(max,values)))
    x=lambda i:4.63+i/119*10.82
    z=lambda f:.45+1.15*(f-lo)/max(.01,hi-lo)
    label(d['units'].split('   /')[0],.39,1.34,.29,WHITE,width=3.05)
    label(d['units'].split('/   ')[-1]+'   /   TIME (S)',.41,.86,.182,'97B7C0',1,width=3.12)
    for j,c in enumerate([YELLOW,LIME]):
        sh.rect(c,-6,.41+1.32*j,.344,.41,.075)
        label('AB'[j],.981+1.32*j,.39,.205,c,1)
    for v in [lo,hi]:
        sh.rect('38515C',-5.34,x(0),z(v)-.012,10.82,.024)
        label('%g'%round(v,1),4.36,z(v),.163,ICE,1,'R',width=.74)
    if lo<0<hi:sh.rect('61858B',-5.44,x(0),z(0)-.016,10.82,.032)
    for i in range(5):
        sh.rect('304A57',-5.32,x(i*119/4),.42,.02,1.2)
        label(str(i),x(i*119/4),.199,.171,'9BBBC0',1,'C')
    for j,arr in enumerate(values):
        for i in range(119):
            line(sh,[YELLOW,LIME][j],-5.65-j*.12,x(i),z(arr[i]),x(i+1),z(arr[i+1]),[.071,.042][j])
    sh.flat('A / B  •  '+axis)
    cursor=Shapes();cursor.rect(WHITE,-5.94,-.012,.377,.024,1.314);pin=cursor.flat('Clock')
    # Match the plotted samples exactly, regardless of user interpolation settings.
    for i in range(120):
        pin.location.x=x(i)
        key(pin,'location',i+1,0)
    for j,row in enumerate(values):
        point=Shapes();point.disk(INK,-6.05-j*.2,0,0,.129 if not j else .09,n=20)
        point.disk([YELLOW,LIME][j],-6.1-j*.2,0,0,.105 if not j else .068,n=20)
        ob=point.flat('Sample '+'AB'[j],pin)
        for i,val in enumerate(row):
            ob.location.z=z(val);key(ob,'location',i+1,2)
bpy.context.preferences.edit.keyframe_new_interpolation_type='LINEAR'
selected=[d for d in traces['demos'] if not ids or str(d['id']) in ids]
for i,d in enumerate(selected):
    setup_scene(d,i==0)
    lane(d,0);lane(d,1);chart(d)
    s.frame_set(52)
    if i==0:hero=s
    print('Created',s.name,flush=True)
for f in fontfiles:
    if f:bpy.data.fonts.remove(f)
bpy.context.window.scene=hero
for screen in bpy.data.screens:
    for area in screen.areas:
        if area.type=='VIEW_3D':
            sp=area.spaces.active;sp.overlay.show_overlays=False
            sp.region_3d.view_perspective='CAMERA';sp.region_3d.view_camera_zoom=8
            sp.shading.type='SOLID';setup(sp.shading)
bpy.data.texts.new('Start here').write('Start with 06 Parabolic Jump, 12 Asymmetric Gravity, 21 Ramp Launch and 35 Bounce & Restitution. Choose scenes by their stable IDs. A = amber, B = lime. One H is the standing cube. Arrow direction shows velocity. Arrow length is compressed for legibility. The bottom chart uses the sampled data. Use the Feet controller for root motion. All type is geometry.')
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(destination),compress=True)
