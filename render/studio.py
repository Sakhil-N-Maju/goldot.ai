from kit import *
import sys
T='/root/r3/tex/'
def S(t,a,b):
    k=max(0,min(1,(t-a)/(b-a))); return k*k*k*(k*(6*k-15)+10)
def L(a,b,k): return a+(b-a)*k
class Studio:
    def __init__(s,w=1600,h=900,spp=64,monitor=True):
        s.sc=reset(w,h,spp); world((.86,.93,1.1),.40)
        M=s.M=dict(room=mat('room',(.99,.66,.012),.9,spec=.1),white=mat('white',(.94,.94,.94),.38,coat=.25),black=mat('black',(.008,.008,.008),.28,coat=.6),mblack=mat('mblack',(.014,.014,.014),.62),
          rub=mat('rub',(.02,.02,.02),.85),steel=mat('steel',(.62,.62,.62),.28,1),amb=mat('amb',A,.3,coat=.5),nila=mat('nila',img=T+'nila.png',rough=.42),atlas=mat('atlas',img=T+'atlas.png',rough=.45),
          cream=mat('cream',srgb('#f4f2ed'),.5),glass=mat('glass',(.02,.02,.025),.04,coat=1),panel=mat('panel',(1,.96,.88),.5,emit=1.6))
        r=cyc(M['room'],w=60,y1=5.5,front=-30,h=20,r=3.2)
        s.web(); s.machine(); s.film(monitor); s.lights(); s.cam=camera((0,-13,2.6),(0,0,2.3),35)
    def lights(s):
        s.key=sun((math.radians(50),0,math.radians(-40)),2.0,2.2,(1,.985,.965)); s.fill=area((9,-14,7),(1,0,1),9,230,(.93,.97,1.05))
    def web(s):
        g=s.w=empty((-3.55,.35,0)); g.rotation_euler=(math.radians(-3),0,math.radians(9)); M=s.M; k=.0021; W,H=1600*k,1050*k; z0=.2+H/2
        s.base=plate(W+.06,H+.06,.07,.07,(0,0,z0),M['cream'],M['white'],g)
        for x in (-1.1,1.1): box((.1,.62,.2),(x,.02,.1),M['black'],.015,parent=g)
        rects=[('nav',0,0,1600,96,0),('hero',48,112,1000,640,10),('txt',1080,112,472,640,10),('btn',1116,652,250,68,34)]+[(f'c{i}',x,784,354,234,10) for i,x in enumerate((48,431,814,1198))]
        ex={'nav':(-.25,-1.15,.55,0),'hero':(-.28,-.55,.0,0),'txt':(.5,-.95,.16,0),'btn':(.85,-1.75,-.3,0),'c0':(-.42,-1.0,-.02,0),'c1':(-.12,-1.3,.02,0),'c2':(.2,-1.05,-.03,0),'c3':(.55,-1.4,.0,0)}
        s.blocks=[]
        for n,x,y,w,h,r in rects:
            d=.05 if n!='btn' else .06
            o=plate(w*k,h*k,d,max(r,14)*k,(0,0,0),M['nila'],M['white'] if n!='btn' else M['black'],g,(x/1600,y/1050,(x+w)/1600,(y+h)/1050))
            home=((x+w/2-800)*k,-.06-(.055 if n=='btn' else 0),z0+(525-y-h/2)*k); s.blocks.append((o,home,ex[n]))
    def machine(s):
        g=s.m=empty((.55,.2,0)); M=s.M; z=.74
        # belt
        box((4.3,.52,.1),(0,0,z-.05),M['white'],.05,5,parent=g); box((4.2,.44,.02),(0,0,z+.006),M['rub'],.008,parent=g)
        for x in (-1.95,-.75,.75,1.95):
            for y in (-.2,.2): cyl(.022,z-.08,(x,y,(z-.08)/2),M['steel'],parent=g)
            box((.07,.56,.03),(x,0,.015),M['black'],.01,parent=g)
        for x in (-2.12,2.12): cyl(.062,.5,(x,0,z-.05),M['black'],(math.pi/2,0,0),parent=g)
        box((1.15,.95,1.62),(0,0,.98),M['black'],.07,6,parent=g)
        box((1.17,.7,.62),(0,0,z+.33),M['rub'],.04,parent=g)
        for x in (-.3,.3): 
            for y in (-.3,.3): box((.14,.14,.2),(x,y,.1),M['black'],.02,parent=g)
        mk=markobj(.5,.03,M['white'],M['amb'],g,(0,-.485,1.06))
        for i in range(3): cyl(.028,.03,(-.14+.14*i,-.485,.72+.0),M['amb'] if i==0 else M['white'],(math.pi/2,0,0),parent=g)
        s.items=[]
        for i in range(8):
            c=i%4; b=empty((0,0,0),g); w,h=.56,.364
            plate(w,h,.05,.1,(0,0,h/2+.085),M['atlas'],M['white'],b,(c*.25+.004,.004,c*.25+.246,260/900-.004))
            me=bpy.data.meshes.new('tail'); bm=bmesh.new(); tri=[(-.17,.10),(-.03,.10),(-.17,.0)]; f=[bm.verts.new((x,-.022,z_)) for x,z_ in tri]; k=[bm.verts.new((x,.022,z_)) for x,z_ in tri]
            bm.faces.new(f); bm.faces.new(list(reversed(k))); [bm.faces.new((f[a],k[a],k[(a+1)%3],f[(a+1)%3])) for a in range(3)]; bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(me); bm.free(); link(bpy.data.objects.new('tail',me),M['white'],b)
            d=empty((0,0,0),g); plate(.4,.52,.035,.02,(0,0,.262),M['atlas'],M['white'],d,(c*.25+.002,300/900,c*.25+.248,820/900)); s.items.append((b,d))
        s.mz=z+.02
    def film(s,monitor):
        g=s.f=empty((4.5,.3,0)); M=s.M
        # plinth + can
        px=1.15; cyl(.52,.72,(px,0,.36),M['white'],bev=.02,parent=g,seg=128)
        lab=mat('lab',img=T+'label.png',rough=.38,coat=.25); can=s.can=empty((px,0,.72),g)
        r=.27; hh=.78; lathe([(r,.03),(r,hh-.03)],m=lab,seg=128,parent=can)
        lathe([(0,0),(r-.02,0),(r+.008,.006),(r+.012,.016),(r+.008,.028),(r,.034)],m=M['steel'],seg=128,parent=can); lathe([(r,hh-.034),(r+.008,hh-.028),(r+.012,hh-.016),(r+.006,hh-.004),(r-.012,hh),(r-.022,hh-.02),(0,hh-.02)],m=M['steel'],seg=128,parent=can)
        can.rotation_euler=(0,0,math.radians(-30))
        # camera on tripod, looks along +x
        c=s.rig=empty((-1.0,-.55,1.28),g); v=Vector((px,0,1.12))-Vector((-1.0,-.55,1.28)); c.rotation_euler=(0,0,math.atan2(v.y,v.x))
        box((.56,.26,.34),(-.1,0,0),M['mblack'],.03,4,parent=c); box((.2,.2,.1),(-.34,0,-.02),M['black'],.02,parent=c)
        cyl(.115,.2,(.27,0,.0),M['black'],(0,math.pi/2,0),.01,c); cyl(.135,.12,(.41,0,0),M['mblack'],(0,math.pi/2,0),.008,c); cyl(.12,.01,(.47,0,0),M['glass'],(0,math.pi/2,0),.002,c); cyl(.118,.018,(.34,0,0),M['amb'],(0,math.pi/2,0),.002,c)
        for (sx,sy,sz),(x,y,z,ry) in (((.02,.42,.3),(.5,0,.0,0)),): pass
        box((.16,.36,.012),(.57,0,.2),M['mblack'],.004,parent=c,rot=(0,math.radians(-18),0)); 
        rod((-.3,0,.17),(-.3,0,.27),.018,M['black'],c); rod((.08,0,.17),(.08,0,.27),.018,M['black'],c); rod((-.36,0,.28),(.14,0,.28),.024,M['black'],c)
        cyl(.1,.05,(-.1,0,.33),M['mblack'],(math.pi/2,0,0),.01,c)
        # monitor faces the viewer
        mo=s.mon=empty((-1.3,-.98,1.33),g); mo.rotation_euler=(0,0,math.radians(-4)); mw,mh=.72,.405
        plate(mw+.05,mh+.05,.05,.025,(0,.03,0),M['mblack'],parent=mo)
        sm=mat('mon',(.02,.02,.02),.2) if not monitor else mat('mon',(.0,.0,.0),.25,img=T+'monitor.png',emit=1)
        if monitor:
            b=sm.node_tree.nodes['Principled BSDF']; 
            for l in list(b.inputs['Base Color'].links): sm.node_tree.links.remove(l)
            b.inputs['Base Color'].default_value=(0,0,0,1); b.inputs['Specular IOR Level'].default_value=.1
        s.screen=plate(mw,mh,.006,.012,(0,.001,0),sm,M['black'],mo,edge=.001)
        rod((0,.06,0),(.02,.3,-.02),.018,M['black'],mo)
        cyl(.075,.09,(-1.0,-.55,1.07),M['black'],parent=g)
        for a in (100,215,335):
            a=math.radians(a); rod((-1.0,-.55,1.05),(-1.0+.62*math.cos(a),-.55+.62*math.sin(a),.02),.022,M['black'],g); cyl(.035,.03,(-1.0+.62*math.cos(a),-.55+.62*math.sin(a),.015),M['rub'],parent=g)
        rod((-1.0,-.55,.45),(-1.0,-.55,1.1),.028,M['steel'],g)
        # softbox on a stand
        sb=s.sb=empty((2.15,.95,2.15),g); d=Vector((px,0,1))-Vector((2.15,.95,2.15)); sb.rotation_euler=d.to_track_quat('-Y','Z').to_euler()
        plate(1.0,1.0,.02,.04,(0,0,0),M['panel'],M['mblack'],sb)
        plate(1.06,1.06,.03,.05,(0,.03,0),M['mblack'],parent=sb)
        bpy.context.view_layer.update()
        me=bpy.data.meshes.new('hood'); bm=bmesh.new(); F=[bm.verts.new((x,.04,z)) for x,z in ((-.5,-.5),(.5,-.5),(.5,.5),(-.5,.5))]; B=[bm.verts.new((x*.2,.42,z*.2)) for x,z in ((-.5,-.5),(.5,-.5),(.5,.5),(-.5,.5))]
        for a in range(4): bm.faces.new((F[a],B[a],B[(a+1)%4],F[(a+1)%4]))
        bm.faces.new(B); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(me); bm.free(); link(bpy.data.objects.new('hood',me),M['mblack'],sb)
        cyl(.1,.26,(0,.5,0),M['black'],(math.pi/2,0,0),.01,sb)
        s.stand=[rod((2.3,1.45,0.05),(2.3,1.45,2.3),.024,M['black'],g)]
        for a in (30,150,270): a=math.radians(a); s.stand.append(rod((2.3,1.45,.34),(2.3+.5*math.cos(a),1.45+.5*math.sin(a),.02),.016,M['black'],g))
        s.soft=area((4.5+2.0,.3+.85,2.05),(4.5+px,.3,1.1),1,20,(1,.98,.95))
    def set(s,build,belt,spin=0):
        for i,(o,h,e) in enumerate(s.blocks):
            k=1-S(build,i*.055,i*.055+.6); o.location=(h[0]+e[0]*k,h[1]+e[1]*k,max(h[2]+e[2]*k,.12 if 'x' else 0)); o.rotation_euler=(0,0,0)
        for i,(b,d) in enumerate(s.items):
            sp=.78; n=len(s.items); x=-2.9+((i*sp+belt)%(n*sp)); inn=-1.9<x<-.12; out=.12<x<1.95
            for o,v in ((b,inn),(d,out)):
                o.location=(x,0,s.mz); hide=not v
                for q in o.children_recursive: q.hide_render=hide; q.hide_viewport=hide
        s.can.rotation_euler=(0,0,math.radians(-48)+spin)
    def look(s,loc,tgt,lens,shift=(0,0)):
        s.cam.location=loc; s.cam.rotation_euler=(Vector(tgt)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); s.cam.data.lens=lens; s.cam.data.shift_x,s.cam.data.shift_y=shift

D=[ # t, loc, target, lens
 (0,(.55,-11.9,2.75),(.55,0,2.28),35),(.03,(.55,-11.9,2.75),(.55,0,2.28),35),
 (.21,(-4.72,-6.3,1.62),(-4.72,0,1.42),32),(.34,(-4.45,-6.0,1.58),(-4.6,0,1.40),32),
 (.51,(1.8,-7.1,2.0),(1.84,0,1.86),33),(.66,(1.98,-6.9,1.95),(1.92,0,1.83),33),
 (.81,(4.3,-6.1,1.9),(4.34,0,1.68),33),(.87,(4.3,-5.8,1.85),(4.34,0,1.64),33),
 (1,(3.135,-1.605,1.33),(3.2,-.68,1.33),50)]
P=[(0,(-7.2,-9.2,3.7),(-.35,0,2.35),31),(.03,(-7.2,-9.2,3.7),(-.35,0,2.35),31),
 (.21,(-4.0,-8.1,1.9),(-3.52,0,2.2),38),(.34,(-3.75,-7.9,1.85),(-3.5,0,2.18),38),
 (.51,(.5,-8.2,2.1),(.55,0,2.05),38),(.66,(.75,-8.0,2.05),(.6,0,2.03),38),
 (.81,(4.2,-8.5,2.1),(4.4,0,2.12),38),(.87,(4.15,-8.0,2.0),(4.3,0,2.05),38),
 (1,(3.162,-1.235,1.33),(3.2,-.68,1.33),50)]
def path(K,t):
    for a,b in zip(K,K[1:]):
        if t<=b[0] or b is K[-1]:
            k=(t-a[0])/(b[0]-a[0]); big=b[0]-a[0]>.11 and K.index(a)%2==1
            k=max(0,min(1,k)); k=k*k*k*(k*(6*k-15)+10) if big or b is K[-1] else k
            return [Vector(a[i]).lerp(Vector(b[i]),k) for i in (1,2)]+[L(a[3],b[3],k)]
def pose(st,K,t):
    st.set(S(t,.03,.25),.35+t*8.5,0); st.look(*path(K,t))
if __name__=='__main__':
    a=sys.argv[1]
    if a=='mon':
        st=Studio(1600,900,96,False); st.set(0,0); 
        for q in st.rig.children_recursive+st.mon.children_recursive+st.sb.children_recursive+st.stand: q.hide_render=True
        st.look((4.5-.75,-2.9,1.25),(4.5+1.15,.3,1.08),58); shoot(T+'monitor.png')
    if a=='prev':
        import time
        m=sys.argv[2]; st=Studio(*((960,540) if m=='D' else (450,900)),16)
        for i,t in enumerate(map(float,sys.argv[3].split(','))):
            pose(st,D if m=='D' else P,t); t0=time.time(); shoot(f'/root/r3/out/{m}{i}.png'); print('secs',time.time()-t0)

    if a=='seq':   # seq D|P n
        import os
        m,n=sys.argv[2],int(sys.argv[3]); d=f'/root/r3/seq{m}'; os.makedirs(d,exist_ok=True)
        st=Studio(*((1600,900) if m=='D' else (640,1280)),12)
        for i in range(n):
            f=f'{d}/{i:03d}.png'
            if os.path.exists(f): continue
            pose(st,D if m=='D' else P,i/(n-1)); shoot(f)
    if a=='dark':
        for m in 'DP':
            st=Studio(*((1600,900) if m=='D' else (640,1280)),96)
            st.key.hide_render=True; st.fill.hide_render=True; world((.55,.7,1),.03); pose(st,D if m=='D' else P,0); st.soft.data.energy=120
            shoot(f'/root/r3/out/dark{m}.png')
