# The mark as a sculpture on a hill. Picture for the second section of the home page.
import sys,numpy as np
from kit import *
pv='preview' in sys.argv
W,H=(440,572) if pv else (1200,1560)
s=reset(W,H,24 if pv else 110)
s.view_settings.view_transform='AgX'; s.view_settings.look='AgX - High Contrast'; s.view_settings.exposure=.32
rng=np.random.default_rng(7)
def hz(x,y):
    return 1.15*np.exp(-((x+.6)**2/60+(y-1.0)**2/46))+.16*np.sin(x*.55+1)*np.cos(y*.4)+.05*np.sin(x*1.9+y*1.3)-.10*np.clip(x,0,99)*.6
# ground
n=260; X,Y=np.meshgrid(np.linspace(-26,26,n),np.linspace(-9,40,n)); Z=hz(X,Y)
me=bpy.data.meshes.new('g'); V=np.stack([X,Y,Z],-1).reshape(-1,3); I=np.arange(n*n).reshape(n,n)
F=np.stack([I[:-1,:-1],I[:-1,1:],I[1:,1:],I[1:,:-1]],-1).reshape(-1,4)
me.from_pydata(V.tolist(),[],F.tolist()); me.polygons.foreach_set('use_smooth',[True]*len(F)); link(bpy.data.objects.new('g',me),mat('soil',srgb('#46501f'),.95))
# grass: one mesh, every blade bent and coloured a little differently
def grass(N,near,far,wid,h0,h1):
    t=rng.random(N)**1.5; y=near+(far-near)*t; x=(rng.random(N)*2-1)*(1.5+(y+9.5)*.36)
    z=hz(x,y); patch=.5+.5*np.sin(x*1.1+2*np.sin(y*.7))*np.cos(y*.9+x*.3)
    h=(h0+(h1-h0)*rng.random(N)**1.6)*(.65+.6*patch); a=rng.random(N)*6.283; b=rng.normal(.5,.5,N); lean=h*(.25+.5*rng.random(N)); w=wid*(.6+.8*rng.random(N))*(1+t*1.2)
    dx,dy=np.cos(b),np.sin(b); px,py=np.cos(a)*w/2,np.sin(a)*w/2
    lv=[]
    for k,(f,ww) in enumerate(((0,1),(.45,.85),(.8,.5))):
        cx=x+dx*lean*f*f; cy=y+dy*lean*f*f; cz=z+h*f
        lv+= [np.stack([cx-px*ww,cy-py*ww,cz],-1),np.stack([cx+px*ww,cy+py*ww,cz],-1)]
    lv.append(np.stack([x+dx*lean,y+dy*lean,z+h*.98],-1))
    V=np.stack(lv,1).reshape(-1,3).astype('f4'); o=(np.arange(N)*7)[:,None]
    T=np.array([[0,1,3],[0,3,2],[2,3,5],[2,5,4],[4,5,6]]); F=(o[:,:,None]+T[None]).reshape(-1)
    me=bpy.data.meshes.new('b'); me.vertices.add(len(V)); me.vertices.foreach_set('co',V.ravel()); nt=N*5
    me.loops.add(nt*3); me.loops.foreach_set('vertex_index',F.astype('i4')); me.polygons.add(nt); me.polygons.foreach_set('loop_start',np.arange(0,nt*3,3,dtype='i4')); me.polygons.foreach_set('loop_total',np.full(nt,3,'i4'))
    c1,c2,c3=(np.array(srgb(c)) for c in ('#4f7a22','#8ea83a','#c9b45a')); r=rng.random(N)[:,None]; dry=(rng.random(N)<.16)[:,None]
    col=np.where(dry,c3,c1+(c2-c1)*(r*.7+patch[:,None]*.3)); col=np.repeat(col,7,0); fade=np.tile([.35,.35,.8,.8,1,1,1.1],N)[:,None]
    at=me.color_attributes.new('c','FLOAT_COLOR','POINT'); at.data.foreach_set('color',np.concatenate([col*fade,np.ones((len(col),1))],1).astype('f4').ravel()); me.update()
    m=bpy.data.materials.new('blade'); m.use_nodes=True; nt_=m.node_tree; bs=nt_.nodes['Principled BSDF']; bs.inputs['Roughness'].default_value=.55; bs.inputs['Specular IOR Level'].default_value=.3
    ca=nt_.nodes.new('ShaderNodeVertexColor'); ca.layer_name='c'; tr=nt_.nodes.new('ShaderNodeBsdfTranslucent'); mx=nt_.nodes.new('ShaderNodeMixShader'); mx.inputs[0].default_value=.38
    nt_.links.new(ca.outputs[0],bs.inputs['Base Color']); nt_.links.new(ca.outputs[0],tr.inputs[0]); nt_.links.new(bs.outputs[0],mx.inputs[1]); nt_.links.new(tr.outputs[0],mx.inputs[2]); nt_.links.new(mx.outputs[0],nt_.nodes['Material Output'].inputs[0])
    link(bpy.data.objects.new('b',me),m)
grass(60000 if pv else 420000,-8.6,13,.011,.07,.3)
# the mark, built from its own outline
import re
d=re.search(r'"(M[^"]+)"',open('/root/v3/src/lib/mark.ts').read()).group(1)
from svgpathtools import parse_path
SC=4.3/1218; gz=float(hz(0.,0.))
cu=bpy.data.curves.new('mk','CURVE'); cu.dimensions='2D'; cu.fill_mode='BOTH'; cu.extrude=.34; cu.bevel_depth=.022; cu.bevel_resolution=4
for sub in parse_path(d).continuous_subpaths():
    pts=[]
    for seg in sub:
        k=1 if type(seg).__name__=='Line' else 18
        pts+=[seg.point(i/k) for i in range(k)]
    sp=cu.splines.new('POLY'); sp.points.add(len(pts)-1)
    for p,q in zip(sp.points,pts): p.co=((q.real-966)*SC,-(q.imag-1575)*SC,0,1)
    sp.use_cyclic_u=True
g=empty((0.05,0,gz-.07)); g.rotation_euler=(0,0,math.radians(-17))
mk=link(bpy.data.objects.new('mk',cu),mat('blk',(.0025,.0025,.0025),.42,0,.12,spec=.28),g); mk.rotation_euler=(math.radians(90),0,0)
bpy.ops.mesh.primitive_uv_sphere_add(segments=128,ring_count=64,radius=101.5*SC*1.02); b=bpy.context.object; b.parent=g; b.location=((1319.7-966)*SC,0,(1575-855)*SC); b.data.materials.append(mat('gold',(1,.47,.0),.34,0,.3,emit=.28,spec=.35))
for p in b.data.polygons: p.use_smooth=True
bpy.ops.mesh.primitive_cylinder_add(vertices=32,radius=.03,depth=.34,location=(0,0,0)); st=bpy.context.object; st.parent=g; st.location=((1319.7-966)*SC,0,(1575-985)*SC); st.data.materials.append(mat('steel',(.02,.02,.02),.3,.8))
# sky and sun
w=s.world.node_tree; bg=w.nodes['Background']; tc=w.nodes.new('ShaderNodeTexCoord'); sx=w.nodes.new('ShaderNodeSeparateXYZ'); rp=w.nodes.new('ShaderNodeValToRGB'); e=rp.color_ramp.elements
e[0].position=0; e[0].color=(*srgb('#d5eaf0'),1); e[1].position=.62; e[1].color=(*srgb('#0778ad'),1); k=e.new(.2); k.color=(*srgb('#62b6d6'),1)
nz=w.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value=2.1; nz.inputs['Detail'].default_value=9; nz.inputs['Roughness'].default_value=.6
mp=w.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(1,1,3.4); mp.inputs['Location'].default_value=(.35,.2,.55)
cr=w.nodes.new('ShaderNodeValToRGB'); cr.color_ramp.elements[0].position=.55; cr.color_ramp.elements[1].position=.78; mx=w.nodes.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.inputs[7].default_value=(1,1,1,1)
L=w.links.new; L(tc.outputs['Generated'],sx.inputs[0]); L(sx.outputs[2],rp.inputs[0]); L(tc.outputs['Generated'],mp.inputs[0]); L(mp.outputs[0],nz.inputs[0]); L(nz.outputs[0],cr.inputs[0]); L(cr.outputs[0],mx.inputs[0]); L(rp.outputs[0],mx.inputs[6]); L(mx.outputs[2],bg.inputs[0]); bg.inputs[1].default_value=.95
su=bpy.data.lights.new('sun','SUN'); su.energy=4.6; su.angle=math.radians(.9); su.color=(1,.93,.8); so=link(bpy.data.objects.new('sun',su)); so.rotation_euler=(math.radians(52),0,math.radians(-48))
cam=bpy.data.cameras.new('c'); co=link(bpy.data.objects.new('c',cam)); s.camera=co; cam.lens=52; cam.sensor_fit='VERTICAL'; cam.sensor_height=36
co.location=(0,-10.2,float(hz(0.,-8.6))+1.0); t=Vector((.0,0,gz+1.95)); co.rotation_euler=(t-co.location).to_track_quat('-Z','Y').to_euler()
cam.dof.use_dof=True; cam.dof.focus_distance=10.2; cam.dof.aperture_fstop=2.8
s.render.filepath='/root/r3/out/sign-pv.png' if pv else '/root/r3/out/sign.png'
import time; a=time.time(); bpy.ops.render.render(write_still=True); print('took',round(time.time()-a))
