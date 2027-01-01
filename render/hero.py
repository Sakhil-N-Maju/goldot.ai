from studio import *
O='/root/r3/out/'; prev='prev' in sys.argv
B=lambda x0,y0,x1,y1:(x0/1600,y0/1000,x1/1600,y1/1000)
class Set(Studio):
    def __init__(s,w,h,spp):
        s.sc=reset(w,h,spp); world((.86,.93,1.1),.40); M=s.M=base()
        cyc(M['room'],w=60,y1=5.5,front=-30,h=20,r=3.2)
        s.web(); s.machine(); s.crm(); s.brand(); s.lights(); s.cam=camera((0,-13,2.6),(0,0,2.3),35)
        s.m.location=(.15,-.55,0); s.w.location=(-3.5,.5,0)
        for (o,h,e),k in zip(s.blocks,(1,1,1,1,1,1,1,1)): o.location=h
        for i,(b,d) in enumerate(s.items):
            x=(-1.72,-.95,.98,1.72)[i%4]
            show=i<4
            for o,v in ((b,show and i<2),(d,show and i>=2)):
                o.location=(x,0,s.mz)
                for q in o.children_recursive: q.hide_render=not v
    def crm(s):
        g=s.crm_root=empty((3.85,.5,0)); g.rotation_euler=(math.radians(-3),0,math.radians(-9)); M=s.M; k=.0021; W,H=1600*k,1050*k; z0=.2+H/2; T_=mat('crm',img=T+'crm.png',rough=.42)
        plate(W+.06,H+.06,.07,.07,(0,0,z0),mat('b2',srgb('#f6f6f4'),.5),M['white'],g)
        for x in (-1.1,1.1): box((.1,.62,.2),(x,.02,.1),M['black'],.015,parent=g)
        cw=485.33
        R=[(0,0,1600,110,0,.03)]+[(48+i*(cw+24),120,cw,882,16,.03) for i in range(3)]
        cards=json_rects
        for x,y,w,h,r,d in R+[(c[0],c[1],c[2],c[3],12,.05) for c in cards]:
            plate(w*k,h*k,d,max(r,14)*k,((x+w/2-800)*k,-.045-d/2-(.02 if d>.04 else 0),z0+(525-y-h/2)*k),T_,M['white'],g,(x/1600,y/1050,(x+w)/1600,(y+h)/1050))
    def brand(s):
        M=s.M; t=mat('br',img=T+'brand.png',rough=.5); ink=mat('brk',srgb('#10140f'),.5); cream=M['cream']
        g=empty((6.55,-.1,0)); g.rotation_euler=(0,0,math.radians(-14))
        plate(1.26,1.8,.03,.01,(.35,.55,1.02),t,M['white'],g,B(0,0,700,1000),rot=(math.radians(-9),0,0))
        cyl(.62,.5,(-.05,-.35,.25),M['white'],bev=.02,parent=g,seg=128)
        b=empty((-.12,-.3,.5),g); b.rotation_euler=(0,0,math.radians(24))
        box((.56,.56,.62),(0,0,.31),cream,.006,2,b); plate(.55,.61,.004,.004,(0,-.283,.31),t,cream,b,B(700,0,1150,500),edge=.001); plate(.55,.61,.004,.004,(.283,0,.31),t,cream,b,B(1150,0,1600,500),edge=.001,rot=(0,0,math.pi/2)); box((.575,.575,.16),(0,0,.66),ink,.006,2,b)
        c=empty((.34,-.62,.5),g); c.rotation_euler=(0,0,math.radians(-18))
        plate(.34,.2,.012,.008,(0,0,.1),t,M['white'],c,B(700,500,1150,760),edge=.001,rot=(math.radians(-12),0,0))
def base():
    return dict(room=mat('room',(.99,.66,.012),.9,spec=.1),white=mat('white',(.94,.94,.94),.38,coat=.25),black=mat('black',(.008,.008,.008),.28,coat=.6),mblack=mat('mblack',(.014,.014,.014),.62),
      rub=mat('rub',(.02,.02,.02),.85),steel=mat('steel',(.62,.62,.62),.28,1),amb=mat('amb',A,.3,coat=.5),nila=mat('nila',img=T+'nila.png',rough=.42),atlas=mat('atlas',img=T+'atlas.png',rough=.45),cream=mat('cream',srgb('#f4f2ed'),.5))
import json
json_rects=json.load(open('/root/r3/tex/crm.json'))
if __name__=='__main__':
    w=sys.argv[1]
    if w=='D':
        s=Set(2200,960,14 if prev else 90); s.sc.render.resolution_percentage=45 if prev else 100
        s.look((1.22,-13.6,2.5),(1.22,0,1.28),38.5); shoot(O+'hero.png')
    if w=='P':
        s=Set(1000,1000,14 if prev else 80); s.sc.render.resolution_percentage=50 if prev else 100
        s.look((-5.6,-9.6,3.2),(.62,0,.98),49); shoot(O+'hero-p.png')

    if w=='B':
        s=Set(1200,1200,14 if prev else 80); s.sc.render.resolution_percentage=45 if prev else 100
        [setattr(q,'hide_render',True) for q in s.crm_root.children_recursive]; s.look((5.55,-5.6,1.75),(6.72,0,1.02),58); shoot(O+'brand.png')
