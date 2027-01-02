# parts/*.png + json -> sprites in public/img/parts and the animation in src/app/hero-parts.css
import json,os,sys
from PIL import Image, ImageDraw, ImageFilter
R='/root/r3/parts/'; V='/root/v3/'; os.makedirs(V+'public/img/parts',exist_ok=True)
T=7.0; V0=.298; POP=.6; X0,X1=-1.95,-.25; Y0,Y1=.3,1.95
CROP={'D':(0,0,2200,960),'P':(0,140,1000,820)}
ORDER=['btn','machine','new','quote','lid','card','say1','say2','doc1','doc2']
out={}
for w in 'DP':
    i=json.load(open(f'{R}{w}.json')); cx0,cy0,cx1,cy1=CROP[w]; W,H=cx1-cx0,cy1-cy0; k=w.lower()
    pl=Image.open(f'{R}{w}-plate.png').convert('RGB')
    b=i['btn']; c=pl.crop(b).convert('RGBA'); S=4; m=Image.new('L',(c.width*S,c.height*S),0); ImageDraw.Draw(m).rounded_rectangle((3*S,3*S,(c.width-3)*S,(c.height-3)*S),radius=(c.height/2-3)*S,fill=255); c.putalpha(m.resize(c.size,Image.LANCZOS)); i['parts']['btn']=b
    here=[n for n in ORDER if n in i['parts']]
    im={n:(c if n=='btn' else Image.open(f'{R}{w}-{n}.png')) for n in here}
    css=[]
    for n in ORDER:
        if n not in here: css.append((f'.hero-parts .p-{n}','display:none')); continue
        x0,y0,x1,y1=i['parts'][n]; q=im[n]; x1,y1=x0+q.width,y0+q.height
        q.save(f'{V}public/img/parts/{k}-{n}.webp','WEBP',quality=90,method=6)
        ax,ay={'say1':i['at']['-1.72'],'say2':i['at']['-1.72'],'doc1':i['at']['1.72'],'doc2':i['at']['1.72']}.get(n,((x0+x1)/2,y1 if n in('machine','card','lid') else (y0+y1)/2,0))[:2]
        css.append((f'.p-{n}',f'left:{(x0-cx0)/W*100:.3f}%;top:{(y0-cy0)/H*100:.3f}%;width:{q.width/W*100:.3f}%;aspect-ratio:{q.width}/{q.height};transform-origin:{(ax-x0)/q.width*100:.1f}% {(ay-y0)/q.height*100:.1f}%'))
        if n[:3] in('say','doc'):
            base=i['at']['-1.72' if n[0]=='s' else '1.72']; tr=i[n[:3]]
            def at(x,base=base,tr=tr,q=q):
                for a,b2 in zip(tr,tr[1:]):
                    if x<=b2[0] or b2 is tr[-1]:
                        f=(x-a[0])/(b2[0]-a[0]); px,py,d=(a[j]+(b2[j]-a[j])*f for j in(1,2,3)); break
                return (px-base[0])/q.width*100,(py-base[1])/q.height*100,base[2]/d
            i['at_'+n]=at
            x,y,s=at({'say1':-.95,'say2':-1.72,'doc1':1.72,'doc2':.98}[n]); css.append((f'.p-{n}',f'translate:{x:.2f}% {y:.2f}%;scale:{s:.3f}'))
    K=[]
    # a message: pops up at the start of the belt, rides in, is gone
    at=i['at_say1']; x,y,s=at(X0); p=lambda t:f'{t/T*100:.2f}%'
    f=[f'0%{{translate:{x:.2f}% {y:.2f}%;scale:0;opacity:1;animation-timing-function:cubic-bezier(.34,1.56,.64,1)}}',f'{p(POP)}{{translate:{x:.2f}% {y:.2f}%;scale:{s:.3f};animation-timing-function:linear}}']
    n=6 if w=='P' else 1; end=POP+(X1-X0)/V0
    for j in range(1,n+1):
        xx=X0+(X1-X0)*j/n; x,y,s=at(xx); f.append(f'{p(POP+(xx-X0)/V0)}{{translate:{x:.2f}% {y:.2f}%;scale:{s:.3f};opacity:1;animation-timing-function:linear}}')
    f.append(f'{p(end+.01)},100%{{translate:{x:.2f}% {y:.2f}%;scale:{s:.3f};opacity:0}}'); K.append(f'@keyframes say-{k}{{{"".join(f)}}}')
    # the paperwork: comes out, rides to the end, hops onto its card
    for d,card in(('doc1','new'),('doc2','quote')):
        at=i['at_'+d]; q=im[d]; base=i['at']['1.72']; f=[]; end=(Y1-Y0)/V0
        for j in range(n+1):
            xx=Y0+(Y1-Y0)*j/n; x,y,s=at(xx); ease='cubic-bezier(.3,0,.5,1)' if j==n else 'linear'
            f.append(f'{p((xx-Y0)/V0)}{{translate:{x:.2f}% {y:.2f}%;scale:{s:.3f};rotate:0deg;opacity:1;animation-timing-function:{ease}}}')
        r=i['parts'][card]; tx=((r[0]+r[2])/2-base[0])/q.width*100; ty=(r[3]+4-base[1])/q.height*100
        f.append(f'{p(end+.5)}{{opacity:1}}{p(end+.75)}{{translate:{tx:.2f}% {ty:.2f}%;scale:{s*.5:.3f};rotate:6deg;opacity:0}}100%{{translate:{tx:.2f}% {ty:.2f}%;scale:{s*.5:.3f};opacity:0}}')
        K.append(f'@keyframes {d}-{k}{{{"".join(f)}}}')
    css+= [('.lane-in',f'clip-path:inset(0 {100-(i["in"]-cx0)/W*100:.3f}% 0 0)'),('.lane-out',f'clip-path:inset(0 0 0 {(i["out"]-cx0)/W*100:.3f}%)')]
    # Lanes: a message is seen until it reaches the slot, the paper from the other side on
    # the three lights: where they really are in the picture
    import numpy as np
    A=np.asarray(pl).astype(float).mean(2)
    for j,d in enumerate(i['dots']):
        r=max(5,round(i['dotr']*1.9)); u,v=round(d[0]),round(d[1]); c=A[v-r:v+r+1,u-r:u+r+1]; m=c>(c.min()+c.max())/2; ys,xs=np.where(m)
        bx0,bx1,by0,by1=u-r+xs.min()-.6,u-r+xs.max()+1.6,v-r+ys.min()-.6,v-r+ys.max()+1.6; print(w,j,bx0,bx1,by0,by1)
        css.append((f'.lamp-{j}',f'left:{(bx0-cx0)/W*100:.3f}%;top:{(by0-cy0)/H*100:.3f}%;width:{(bx1-bx0)/W*100:.3f}%;height:{(by1-by0)/H*100:.3f}%'))
    css+= [('.p-say1,.p-say2',f'animation-name:say-{k}'),('.p-doc1',f'animation-name:doc1-{k}'),('.p-doc2',f'animation-name:doc2-{k}')]
    d0=i['dots']; g=lambda j:'#%02x%02x%02x'%pl.getpixel((round(d0[j][0]),round(d0[j][1]))); css.append(('.hero-parts',f'--lit:{g(0)};--off:{g(1)}'))
    out[w]=(css,K)
t0=4.3; dl=lambda start:f'{((start-t0)%T)-T:.2f}s'
docs=6.6; pop=docs+(Y1-Y0)/V0+.62; gulp=POP+(-.62-X0)/V0
L=['/* Made by render/parts_css.py from the Blender scene. Where each moving piece of the hero picture stands, and how it moves. */']
L+=['.hero-parts,.lane{position:absolute;inset:0;pointer-events:none}','.hero-parts img{position:absolute;display:block;height:auto;max-width:none}',
 '.lamp{position:absolute;border-radius:50%;opacity:0}','.lamp-0{background:var(--off)}','.lamp-1,.lamp-2{background:var(--lit)}']
L+=[f'{a}{{{b}}}' for a,b in out['D'][0]]+['@media (max-width:699px){']+[f'{a}{{{b}}}' for a,b in out['P'][0]]+['}']
L+=out['D'][1]+out['P'][1]
L+=['@keyframes press{0%,16%,100%{scale:1}6%{scale:1.1}}','@keyframes gulp{0%,24%,100%{scale:1}6%{scale:1.012 .985}13%{scale:.998 1.016}}','@keyframes land{0%,20%,100%{scale:1;translate:0 0}5%{scale:1.1;translate:0 -6%}11%{scale:.985}}',
 '@keyframes hop{0%,15%,100%{translate:0 0;rotate:0deg}4%{translate:0 -34%;rotate:-3deg}8%{translate:0 0;rotate:0deg}11%{translate:0 -9%;rotate:1deg}}','@keyframes sway{0%,22%,100%{rotate:0deg}5%{rotate:-6deg}11%{rotate:4deg}16%{rotate:-2deg}}',
 '@keyframes lamp-off{0%,30%{opacity:0}34%,96%{opacity:1}100%{opacity:0}}','@keyframes lamp-on{0%,30%{opacity:1}34%,96%{opacity:0}100%{opacity:1}}']
L+=['.hero-parts img,.hero-parts .lamp{animation-iteration-count:infinite;animation-timing-function:linear;animation-play-state:paused}','.hero-parts[data-on="true"] img,.hero-parts[data-on="true"] .lamp{animation-play-state:running}',
 f'.p-say1{{animation-duration:{T}s;animation-delay:{dl(0)}}}.p-say2{{animation-duration:{T}s;animation-delay:{dl(3.5)}}}',
 f'.p-doc1{{animation-duration:{T}s;animation-delay:{dl(docs)}}}.p-doc2{{animation-duration:{T}s;animation-delay:{dl(docs+3.5)}}}',
 f'.p-btn{{animation-name:press;animation-duration:3.5s;animation-delay:{dl(-.35)}}}',f'.p-machine{{animation-name:gulp;animation-duration:3.5s;animation-delay:{dl(gulp)}}}',
 f'.p-new{{animation-name:land;animation-duration:{T}s;animation-delay:{dl(pop)}}}.p-quote{{animation-name:land;animation-duration:{T}s;animation-delay:{dl(pop+3.5)}}}',
 f'.p-lid{{animation-name:hop;animation-duration:{T}s;animation-delay:{dl(pop+1.2)}}}.p-card{{animation-name:sway;animation-duration:{T}s;animation-delay:{dl(pop+1.5)}}}','.hero-parts .p-lid,.hero-parts .p-card,.hero-parts .p-btn,.hero-parts .p-machine,.hero-parts .p-new,.hero-parts .p-quote{animation-timing-function:ease-in-out}',
 '.lamp{animation-duration:2.1s}.lamp-0{animation-name:lamp-off}.lamp-1{animation-name:lamp-on;animation-delay:-1.4s}.lamp-2{animation-name:lamp-on;animation-delay:-.7s}']
L+=['@media (prefers-reduced-motion:reduce){.hero-parts img,.hero-parts .lamp{animation:none}}']
css='\n'.join(L)
open(V+'src/app/hero-parts.css','w').write(css+'\n')
print(len(css),sum(os.path.getsize(V+'public/img/parts/'+f) for f in os.listdir(V+'public/img/parts')))
