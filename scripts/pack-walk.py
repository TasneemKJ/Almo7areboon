"""Put three new walk poses into a troop's strip: python3 -I scripts/pack-walk.py <site-packages> <folder or .> <troop> <magenta sheet>
The sheet holds stride, passing, opposite stride, left to right (docs/ANIMATION.md, "Redraw a walk"). They fill cells 1, 2, 3; standing and attack
cells are not touched. Size comes from the old stride. The body above the hem is matched to the stride, so only the legs move; the lowest foot is on 181;
the leg on the far side is shaded alike in both strides, so the swap can be read at battle size."""
import sys,os
sys.path.append(sys.argv[1])
import numpy as np
from PIL import Image
folder,name,sheet=sys.argv[2:5];strip=os.path.join('public/art/storybook',folder,name+'-strip.webp');keep=os.path.join('art-source/storybook',folder,name+'-walk.webp')
c=np.asarray(Image.open(sheet).convert('RGB')).astype(float);bg=np.median(np.concatenate([c[:12].reshape(-1,3),c[-12:].reshape(-1,3)]),0)
pink=(np.minimum(c[...,0],c[...,2])-c[...,1])/(min(bg[0],bg[2])-bg[1]);a=1-np.clip((pink-.10)/.72,0,1)
rgb=np.clip((c-(1-a[...,None])*bg)/np.maximum(a[...,None],.12),0,255);sp=np.maximum(0,np.minimum(rgb[...,0],rgb[...,2])-rgb[...,1])*(a<1);rgb[...,0]-=sp;rgb[...,2]-=sp;rgb[a==0]=0
im=Image.fromarray(np.dstack([rgb,a*255]).round().astype('uint8'))
on=np.append((a>.5).sum(0)>2,False);runs=[];s=None
for x,v in enumerate(on):
    if v and s is None:s=x
    if not v and s is not None:runs.append([s,x]);s=None
runs=[r for r in runs if r[1]-r[0]>c.shape[1]*.04];assert len(runs)==3,('expected three figures, found',runs)
fig=[]
for l,r in runs:
    f=im.crop((max(0,l-3),0,r+3,im.height));fig.append(f.crop(f.getchannel('A').point(lambda v:255*(v>100)).getbbox()))
im.save(keep,quality=94,method=6)
S=Image.open(strip).convert('RGBA');W=S.width//6;H=S.height
old=S.crop((W,0,2*W,H));box=old.getchannel('A').point(lambda v:255*(v>100)).getbbox();h0=box[3]-box[1];walker=name not in('rider','quay-rider','cannon')
def scaled(f,k):return f.convert('RGBa').resize((max(1,round(f.width*k)),max(1,round(f.height*k))),Image.LANCZOS)
def cell(p,x,y):o=Image.new('RGBa',(W,H));o.paste(p,(x,y));return o
def body(c):v=np.asarray(c).astype(float)[...,:4];return v
K=h0/fig[0].height;first=scaled(fig[0],K);x0=round((box[0]+box[2])/2-first.width/2);y0=181-first.height
base=cell(first,x0,y0);ref=body(base);t=(y0,y0+int(h0*.62));cells=[base];off=[0]   # the body is what must not move: everything above the hem
for f in fig[1:]:
    best=None
    for k in np.linspace(.97,1.03,7)*K:
        p=scaled(f,k)
        for x in range(x0-14,x0+60):
            if x<0 or x+p.width>W:continue
            for rise in range(-1,int(h0*.04)+2):
                y=y0-rise;m=np.zeros((H+20,W,4));q=np.asarray(p).astype(float);e=min(H,y+p.height);
                if y<0:continue
                m[y:e,x:x+p.width]=q[:e-y];d=np.abs(m[t[0]-rise:t[1]-rise]-ref[t[0]:t[1]]).mean() if t[0]>=rise else 9e9
                if best is None or d<best[0]:best=(d,k,x,y,rise)
    d,k,x,y,rise=best;p=scaled(f,k);foot=y+p.height;y+=181-foot   # the body is matched, then the lowest foot goes back on the ground
    cells.append(cell(p,x,max(0,y)));off.append(181-foot);print(name,'body difference',round(d,1),'of 255, scale',round(k/K,3),'rise',y0-y)
def boots(c,far,to):   # shade the leg on the far side: every pixel of that boot and trouser, below the hem
    v=np.asarray(c.convert('RGBA')).astype(float);on=v[...,3]>90;y1=int(181-h0*.27);low=on[int(181-h0*.10):181].any(0);xs=np.where(low)[0];gaps=np.diff(xs);g=int(gaps.argmax())
    if gaps[g]<4:print(name,'no gap between the boots, left as painted');return c
    cut=(xs[g]+xs[g+1])/2;X=np.arange(W)[None,:];Y=np.arange(H)[:,None];side=(X>cut) if far=='front' else (X<cut)
    L=v[...,:3]@[.299,.587,.114];zone=on&(Y>181-h0*.13);hi=np.median(L[zone&~side]);now=np.median(L[zone&side]);f=min(1,to*hi/max(now,1))
    ramp=np.clip((Y-y1)/(h0*.06),0,1);cloth=(L>150)&(Y<181-h0*.17)   # cream hem and bright blades keep their light
    w=(ramp*side)[...,None]*(~cloth)[...,None];v[...,:3]*=1-w*(1-f);print(name,far,'leg shaded to',round(f,2));return Image.fromarray(v.clip(0,255).round().astype('uint8'))
if walker:cells[0]=boots(cells[0],'front',.62);cells[2]=boots(cells[2],'back',.62)
for i,c in enumerate(cells):S.paste(c.convert('RGBA'),((i+1)*W,0))
S.save(strip,quality=94,method=6)
