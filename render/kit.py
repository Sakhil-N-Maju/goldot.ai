import bpy, bmesh, math, random
from mathutils import Vector, Matrix
A=(0.99,0.50,0.0065)           # FEBD14 linear-ish
def srgb(h):
    h=h.lstrip('#'); c=[int(h[i:i+2],16)/255 for i in (0,2,4)]
    return tuple((x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4) for x in c)
def reset(w=1600,h=900,spp=64):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s=bpy.context.scene; s.render.engine='CYCLES'; c=s.cycles
    c.samples=spp; c.use_denoising=True; c.denoiser='OPENIMAGEDENOISE'; c.use_adaptive_sampling=True; c.adaptive_threshold=.03
    c.max_bounces=5; c.diffuse_bounces=3; c.glossy_bounces=2; c.transmission_bounces=2; c.caustics_reflective=False; c.caustics_refractive=False
    c.sample_clamp_indirect=4
    s.render.resolution_x=w; s.render.resolution_y=h; s.render.use_persistent_data=True
    s.view_settings.view_transform='Standard'; s.view_settings.look='None'
    s.render.image_settings.file_format='PNG'
    wd=bpy.data.worlds.new('w'); s.world=wd; wd.use_nodes=True
    return s
def world(col,p):
    b=bpy.context.scene.world.node_tree.nodes['Background']; b.inputs[0].default_value=(*col,1); b.inputs[1].default_value=p
def mat(n,col=(.8,.8,.8),rough=.5,metal=0,coat=0,img=None,emit=0,spec=.5,trans=0,alpha=None,bump=0):
    m=bpy.data.materials.new(n); m.use_nodes=True; t=m.node_tree; b=t.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=(*col,1); b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=metal
    b.inputs['Coat Weight'].default_value=coat; b.inputs['Coat Roughness'].default_value=.08; b.inputs['Specular IOR Level'].default_value=spec
    b.inputs['Transmission Weight'].default_value=trans
    if img:
        i=t.nodes.new('ShaderNodeTexImage'); i.image=bpy.data.images.load(img); i.extension='EXTEND'
        t.links.new(i.outputs[0],b.inputs['Base Color'])
        if emit: t.links.new(i.outputs[0],b.inputs['Emission Color'])
    elif emit: b.inputs['Emission Color'].default_value=(*col,1)
    b.inputs['Emission Strength'].default_value=emit
    if bump:
        n1=t.nodes.new('ShaderNodeTexNoise'); n1.inputs['Scale'].default_value=180; bp=t.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=bump; bp.inputs['Distance'].default_value=.002
        t.links.new(n1.outputs[0],bp.inputs['Height']); t.links.new(bp.outputs[0],b.inputs['Normal'])
    return m
def link(o,m=None,parent=None):
    bpy.context.scene.collection.objects.link(o)
    if m: o.data.materials.append(m)
    if parent: o.parent=parent
    return o
def empty(loc=(0,0,0),parent=None,name='e'):
    o=bpy.data.objects.new(name,None); o.location=loc; bpy.context.scene.collection.objects.link(o)
    if parent: o.parent=parent
    return o
def smooth(o,ang=35):
    for p in o.data.polygons: p.use_smooth=True
    m=o.modifiers.new('wn','WEIGHTED_NORMAL'); m.keep_sharp=True
    return o
def box(size,loc=(0,0,0),m=None,bev=.01,seg=3,parent=None,rot=(0,0,0),name='box'):
    me=bpy.data.meshes.new(name); bm=bmesh.new(); bmesh.ops.create_cube(bm,size=1); bmesh.ops.scale(bm,vec=size,verts=bm.verts)
    bm.to_mesh(me); bm.free(); o=bpy.data.objects.new(name,me); o.location=loc; o.rotation_euler=rot; link(o,m,parent)
    if bev:
        b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=seg; b.limit_method='NONE'; b.harden_normals=True
    for p in me.polygons: p.use_smooth=True
    return o
def plate(w,h,d,r,loc=(0,0,0),m=None,side=None,parent=None,uv=None,edge=.006,rot=(0,0,0),name='plate'):
    """Rounded rectangle slab in XZ, front face looks at -Y. uv=(x0,y0,x1,y1) in image fractions, top-left origin."""
    r=min(r,w/2-.0001,h/2-.0001); pts=[]
    for cx,cz,a0 in ((w/2-r,h/2-r,0),(-w/2+r,h/2-r,90),(-w/2+r,-h/2+r,180),(w/2-r,-h/2+r,270)):
        for i in range(13):
            a=math.radians(a0+90*i/12); pts.append((cx+r*math.cos(a),cz+r*math.sin(a)))
    me=bpy.data.meshes.new(name); bm=bmesh.new()
    def ring(k,y): 
        kx=(w-2*k)/w; kz=(h-2*k)/h
        return [bm.verts.new((x*kx,y,z*kz)) for x,z in pts]
    rings=[ring(edge,-d/2),ring(edge*.3,-d/2+edge*.3),ring(0,-d/2+edge),ring(0,d/2-edge),ring(edge,d/2)]
    n=len(pts)
    f=bm.faces.new(rings[0]); f.material_index=0
    for a,b in zip(rings,rings[1:]):
        for i in range(n):
            q=bm.faces.new((a[i],b[i],b[(i+1)%n],a[(i+1)%n])); q.material_index=1; q.smooth=True
    q=bm.faces.new(list(reversed(rings[-1]))); q.material_index=1
    u=bm.loops.layers.uv.new('UVMap'); x0,y0,x1,y1=uv or (0,0,1,1)
    for fc in bm.faces:
        for l in fc.loops:
            p=l.vert.co; l[u].uv=(x0+(p.x/w+.5)*(x1-x0), 1-(y0+(.5-p.z/h)*(y1-y0)))
    bm.normal_update(); bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
    bm.to_mesh(me); bm.free(); o=bpy.data.objects.new(name,me); o.location=loc; o.rotation_euler=rot
    bpy.context.scene.collection.objects.link(o); me.materials.append(m); me.materials.append(side or m)
    if parent: o.parent=parent
    return o
def lathe(prof,loc=(0,0,0),m=None,seg=96,parent=None,name='lathe',uvz=None):
    """prof: [(r,z)] bottom→top"""
    me=bpy.data.meshes.new(name); bm=bmesh.new(); u=bm.loops.layers.uv.new('UVMap')
    rings=[[bm.verts.new((r*math.cos(2*math.pi*i/seg),r*math.sin(2*math.pi*i/seg),z)) for i in range(seg)] if r>1e-5 else [bm.verts.new((0,0,z))] for r,z in prof]
    z0,z1=uvz or (prof[0][1],max(z for _,z in prof))
    for a,b in zip(rings,rings[1:]):
        for i in range(seg):
            j=(i+1)%seg
            if len(a)==1 and len(b)==1: continue
            vs=(a[0],b[j],b[i]) if len(a)==1 else ((a[i],a[j],b[0]) if len(b)==1 else (a[i],a[j],b[j],b[i]))
            f=bm.faces.new(vs); f.smooth=True
            for l in f.loops:
                v=l.vert.co; k=i/seg
                ang=math.atan2(v.y,v.x)/(2*math.pi)%1
                if i==seg-1 and ang<.1: ang+=1
                l[u].uv=(ang,(v.z-z0)/(z1-z0))
    bm.normal_update(); bm.to_mesh(me); bm.free(); o=bpy.data.objects.new(name,me); o.location=loc; link(o,m,parent)
    e=o.modifiers.new('e','EDGE_SPLIT'); e.split_angle=math.radians(40)
    return o
def spline(prof,n=10):
    """Catmull-Rom through (r,z)"""
    P=[Vector(p) for p in prof]; out=[]
    for i in range(len(P)-1):
        p0=P[max(i-1,0)];p1=P[i];p2=P[i+1];p3=P[min(i+2,len(P)-1)]
        for k in range(n):
            t=k/n; out.append(.5*((2*p1)+(-p0+p2)*t+(2*p0-5*p1+4*p2-p3)*t*t+(-p0+3*p1-3*p2+p3)*t**3))
    out.append(P[-1]); return [(max(0,v.x),v.y) for v in out]
def cyl(r,d,loc=(0,0,0),m=None,rot=(0,0,0),bev=.004,parent=None,seg=72):
    e=min(bev,d/2.2,r*.9)
    o=lathe([(0,-d/2),(r-e,-d/2),(r-e*.3,-d/2+e*.3),(r,-d/2+e),(r,d/2-e),(r-e*.3,d/2-e*.3),(r-e,d/2),(0,d/2)],loc,m,seg,parent,'cyl'); o.rotation_euler=rot; return o
def rod(a,b,r,m,parent=None):
    a=Vector(a);b=Vector(b);v=b-a; o=cyl(r,v.length,(a+b)/2,m,bev=r*.2,parent=parent,seg=24); o.rotation_euler=v.to_track_quat('Z','Y').to_euler(); return o
def text(s,size,loc,m,font='/root/r3/inter600.ttf',depth=.01,align='LEFT',rot=(math.pi/2,0,0),parent=None,track=.95,bev=0,line=.95):
    c=bpy.data.curves.new('t','FONT'); c.body=s; c.size=size; c.font=bpy.data.fonts.load(font,check_existing=True); c.extrude=depth; c.align_x=align; c.space_character=track; c.bevel_depth=bev; c.space_line=line; c.resolution_u=6
    o=bpy.data.objects.new('t',c); o.location=loc; o.rotation_euler=rot; link(o,m,parent); return o
def area(loc,target,size,power,col=(1,1,1),sizey=None,cam=False,parent=None,spread=None):
    l=bpy.data.lights.new('a','AREA'); l.energy=power; l.size=size; l.color=col
    if sizey: l.shape='RECTANGLE'; l.size_y=sizey
    if spread: l.spread=math.radians(spread)
    o=bpy.data.objects.new('a',l); o.location=loc; o.rotation_euler=(Vector(target)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); o.visible_camera=cam
    bpy.context.scene.collection.objects.link(o)
    if parent: o.parent=parent
    return o
def sun(rot,power,angle=.5,col=(1,1,1)):
    l=bpy.data.lights.new('s','SUN'); l.energy=power; l.angle=math.radians(angle); l.color=col
    o=bpy.data.objects.new('s',l); o.rotation_euler=rot; bpy.context.scene.collection.objects.link(o); return o
def camera(loc,target,lens=50,f=None,focus=None,shift=(0,0)):
    c=bpy.data.cameras.new('c'); c.lens=lens; c.shift_x,c.shift_y=shift; o=bpy.data.objects.new('c',c); bpy.context.scene.collection.objects.link(o); bpy.context.scene.camera=o
    o.location=loc; o.rotation_euler=(Vector(target)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
    if f: c.dof.use_dof=True; c.dof.aperture_fstop=f; c.dof.focus_distance=focus or (Vector(target)-Vector(loc)).length
    return o
def cyc(m,w=40,y1=6,front=-25,h=16,r=2.5):
    """seamless floor + back wall"""
    pr=[(front,0),(y1-r,0)]+[(y1-r+r*math.sin(a),r-r*math.cos(a)) for a in [math.pi/2*i/24 for i in range(1,25)]]+[(y1,h)]
    me=bpy.data.meshes.new('cyc'); bm=bmesh.new(); L=[bm.verts.new((-w/2,y,z)) for y,z in pr]; R=[bm.verts.new((w/2,y,z)) for y,z in pr]
    for i in range(len(pr)-1):
        f=bm.faces.new((L[i],R[i],R[i+1],L[i+1])); f.smooth=True
    bm.to_mesh(me); bm.free(); o=bpy.data.objects.new('cyc',me); return link(o,m)
def markobj(h,depth,m,dotm,parent=None,loc=(0,0,0)):
    """Extruded GOLDOT mark, height h, bottom centre at loc"""
    import re
    from svgpathtools import parse_path
    d=open('/root/site/src/lib/mark.ts').read().split('"')[1]
    k=h/1218; P=parse_path(d); cu=bpy.data.curves.new('mark','CURVE'); cu.dimensions='2D'; cu.fill_mode='BOTH'; cu.extrude=depth/2; cu.bevel_depth=h*.004; cu.bevel_resolution=3
    for sub in P.continuous_subpaths():
        pts=[]
        for seg in sub:
            n=1 if type(seg).__name__=='Line' else 20
            for i in range(n): p=seg.point(i/n); pts.append(((p.real-966)*k,(1575-p.imag)*k))
        sp=cu.splines.new('POLY'); sp.points.add(len(pts)-1); sp.use_cyclic_u=True
        for q,(x,y) in zip(sp.points,pts): q.co=(x,y,0,1)
    o=bpy.data.objects.new('mark',cu); o.rotation_euler=(math.pi/2,0,0); o.location=loc; link(o,m,parent)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=64,ring_count=32,radius=101.5*k,location=(loc[0]+(1319.7-966)*k,loc[1],loc[2]+(1575-855)*k)); s=bpy.context.object
    for p in s.data.polygons: p.use_smooth=True
    s.data.materials.append(dotm)
    if parent: s.parent=parent
    return o,s
def shoot(path): 
    bpy.context.scene.render.filepath=path; bpy.ops.render.render(write_still=True)
