# The hero picture in pieces, so the site can animate it: a background without the moving things, and each moving
# thing on its own with a clean edge. Usage: parts.py D|P [prev]
from hero import *
from bpy_extras.object_utils import world_to_camera_view as w2c
import json,numpy as np
from PIL import Image
w=sys.argv[1]; W,H=(2200,960) if w=='D' else (1000,1000)
s=Set(W,H,14 if prev else (90 if w=='D' else 110)); sc=s.sc
s.look(*(((1.22,-13.6,2.5),(1.22,0,1.28),38.5) if w=='D' else ((-5.6,-9.6,3.2),(.62,0,.98),49)))
up=bpy.context.view_layer.update; up()
kids=lambda o:[o]+list(o.children_recursive)
def show(os,v):
    for o in os: o.hide_render=not v
def near(os,loc): return min(os,key=lambda o:(o.location-Vector(loc)).length)
k=.0021; cz=.2+1050*k/2
def card(c): x,y,cw,ch=c; return near([o for o in s.crm_root.children if o.type=='MESH'],((x+cw/2-800)*k,-.09,cz+(525-y-ch/2)*k))
allm=[o for o in sc.objects if o.type in('MESH','CURVE')]
br=[o for o in allm if o.type=='MESH' and abs(o.dimensions.x-.575)<.01 and abs(o.dimensions.z-.16)<.01]; assert len(br)==1,br
biz=[o for o in sc.objects if o.type=='EMPTY' and (o.location-Vector((.34,-.62,.5))).length<.001]; assert len(biz)==1
inm=[o for o in s.m.children if o.type in('MESH','CURVE') and abs(o.location.x)<.36 and o.dimensions.x<1.3 and o.location.z>.05]
G={'machine':inm,'new':[card(json_rects[0])],'quote':[card(json_rects[4])],'lid':br,'card':kids(biz[0])}
for i in range(4):
    b,d=s.items[i]; o=b if i<2 else d; o.location=(-1.72 if i<2 else 1.72,0,s.mz); G[['say1','say2','doc1','doc2'][i]]=kids(o)
up()
movers=[n for n in G if n not in('machine','new','quote')]
for n in movers: show(G[n],False)
for b,d in s.items[4:]: show(kids(b)+kids(d),False)
def px(p): v=w2c(sc,s.cam,Vector(p)); return v.x*W,(1-v.y)*H,v.z
def bbox(os,pad):
    P=[px(o.matrix_world@Vector(c)) for o in os if o.type in('MESH','CURVE') for c in o.bound_box]
    x0,x1=min(p[0] for p in P)-pad,max(p[0] for p in P)+pad; y0,y1=min(p[1] for p in P)-pad,max(p[1] for p in P)+pad
    return [max(0,int(x0)),max(0,int(y0)),min(W,int(x1)+1),min(H,int(y1)+1)]
def border(b):
    r=sc.render; r.use_border=b is not None; r.use_crop_to_border=True
    if b: r.border_min_x,r.border_max_x=b[0]/W,b[2]/W; r.border_min_y,r.border_max_y=1-b[3]/H,1-b[1]/H
def run(f): sc.render.filepath=f; bpy.ops.render.render(write_still=True); return np.asarray(Image.open(f).convert('RGBA')).astype(float)
spp=sc.cycles.samples; border(None); plate_=run(f'/root/r3/parts/{w}-plate.png')
info={'W':W,'H':H,'parts':{}}
for n,os in G.items():
    if n in movers: show(os,True)
    b=bbox(os,6)
    if b[2]-b[0]<20:   # out of the frame: part of the background, nothing to animate
        show(os,False); continue
    border(b); bw,bh=b[2]-b[0],b[3]-b[1]
    full=run(f'/root/r3/parts/{w}-{n}-full.png') if n in movers else plate_[b[1]:b[3],b[0]:b[2]]
    # cut-out shape
    sc.render.film_transparent=True; sc.cycles.samples=48; sc.cycles.use_denoising=False; S=set(os)
    for o in allm: o.is_holdout=o not in S
    m=run(f'/root/r3/parts/{w}-{n}-mask.png')
    for o in allm: o.is_holdout=False
    sc.render.film_transparent=False; sc.cycles.samples=spp; sc.cycles.use_denoising=True
    if n in movers: show(os,False)
    hh,ww=min(full.shape[0],m.shape[0]),min(full.shape[1],m.shape[1]); full=full[:hh,:ww]; a=m[:hh,:ww,3]/255.
    B=plate_[b[1]:b[1]+hh,b[0]:b[0]+ww,:3]; C=full[...,:3]
    # take the background back out of the soft edge, in linear light
    lin=lambda v:(v/255.)**2.2; F=(lin(C)-(1-a[...,None])*lin(B))/np.maximum(a[...,None],.05) if n in movers else lin(C)
    F=np.clip(F,0,1)**(1/2.2)*255; F=np.where(a[...,None]>.15,F,C)
    Image.fromarray(np.dstack([F,a*255]).clip(0,255).astype('uint8'),'RGBA').save(f'/root/r3/parts/{w}-{n}.png')
    info['parts'][n]=[b[0],b[1],b[0]+ww,b[1]+hh]
g=s.m.matrix_world
trk=lambda xs:[(x,*px(g@Vector((x,0,s.mz)))) for x in xs]
info['say']=trk(np.linspace(-2.05,-.3,15)); info['doc']=trk(np.linspace(.3,2.05,15)); info['at']={str(x):px(g@Vector((x,0,s.mz))) for x in(-1.72,-.95,.98,1.72)}
L=[px(g@Vector(p))[0] for p in((-.575,-.475,.95),(-.585,0,.95))]; R=[px(g@Vector(p))[0] for p in((.575,-.475,.95),(.585,0,.95))]
info['in']=min(L); info['out']=max(R)
info['dots']=[px(g@Vector((-.14+.14*i,-.5,.72))) for i in range(3)]; info['dotr']=abs(px(g@Vector((.028,-.5,.72)))[0]-px(g@Vector((0,-.5,.72)))[0])
b=s.blocks[3][0]; info['btn']=bbox([b],0)
json.dump(info,open(f'/root/r3/parts/{w}.json','w'),default=float); print('done',info)
