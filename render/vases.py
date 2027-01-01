from kit import *
import sys
fast='fast' in sys.argv
def vases(parent=None,loc=(0,0,0),k=1):
    g=empty(loc,parent); g.scale=(k,)*3
    cela=mat('cela',srgb('#7f9a86'),.22,coat=.5,bump=.15); sand=mat('sand',srgb('#d9cdb8'),.75,bump=.9); inkm=mat('inkm',(.012,.012,.012),.3,coat=.3,bump=.1); amb=mat('ambg',A,.3,coat=.4)
    def pot(p,l,m,t=.06):
        o=spline(p); inner=[(max(0.0,r-t),z+(t if i==0 else 0)) for i,(r,z) in enumerate(o)]
        prof=[(0,o[0][1])]+o+[(o[-1][0]-t*.5,o[-1][1]+t*.35)]+list(reversed(inner))+[(0,o[0][1]+t)]
        return lathe(prof,l,m,128,g)
    pot([(.34,0),(.62,.35),(.74,.9),(.55,1.5),(.2,1.95),(.17,2.3),(.27,2.55)],(-.95,.25,0),cela)
    pot([(.3,0),(.72,.28),(.92,.72),(.8,1.15),(.5,1.38),(.46,1.5)],(.55,.55,0),sand)
    pot([(.22,0),(.3,.15),(.42,.5),(.44,.72)],(-.15,-.75,0),amb,.045)
    pot([(.2,0),(.34,.3),(.3,.72),(.12,1.05),(.1,1.45),(.16,1.58)],(1.5,-.35,0),inkm,.04)
    return g
if __name__=='__main__':
    s=reset(1600,1000,32 if fast else 128); 
    if fast: s.render.resolution_percentage=50
    world((.75,.85,1),.55); cyc(mat('wall',srgb('#e6e2da'),.9,bump=.3),y1=3.2,r=.02).location.z=-.5
    box((9,4,.5),(0,1.1,-.25),mat('st',srgb('#efece5'),.9,bump=.3),.03)
    vases()
    sun((math.radians(52),0,math.radians(-48)),3.1,.6,(1,.93,.82))
    # leaf gobo
    gm=mat('g',(0,0,0)); random.seed(4)
    for i in range(26):
        a=random.uniform(-.9,.9); l=plate(.16,random.uniform(1.1,1.9),.004,.08,(-5.2+random.uniform(-.9,1.0),-4.4+random.uniform(-.4,.4),5.4+random.uniform(-1.2,1.3)),gm,rot=(0,a,0)); l.visible_camera=False
    camera((0,-9.5,1.9),(.25,0,1.05),62)
    shoot('/root/r3/out/vases.png')
