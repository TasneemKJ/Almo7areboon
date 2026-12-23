"""Cut the painted ledger page and the four signs from their magenta sheets (docs/UI.md, recipe "Paint a surface for words").
python3 scripts/pack-paper.py <page sheet> <signs sheet>; sources go to art-source/storybook/paper/, the game's files to public/art/storybook/interface/."""
import sys,os
import numpy as np
from PIL import Image
def key(im):
    a=np.asarray(im.convert('RGB')).astype(float);r,g,b=a[...,0],a[...,1],a[...,2]
    m=np.clip((np.minimum(r,b)-g-40)/110,0,1);al=1-m
    spill=np.clip(np.minimum(r,b)-g-10,0,None)*(m>0)          # what magenta is left in a half-clear edge pixel
    a[...,0]-=spill;a[...,2]-=spill
    return Image.fromarray(np.dstack([a.clip(0,255),al*255]).round().astype('uint8'),'RGBA')
def box(im):return im.getchannel('A').point(lambda v:255*(v>40)).getbbox()
def save(im,name,w,q):
    os.makedirs('art-source/storybook/paper',exist_ok=True);im.save(f'art-source/storybook/paper/{name}.webp',quality=92,method=6)
    s=im.convert('RGBa').resize((w,round(im.height*w/im.width)),Image.LANCZOS).convert('RGBA');p=f'public/art/storybook/interface/{name}.webp';s.save(p,quality=q,method=6);print(p,s.size,os.path.getsize(p))
p=key(Image.open(sys.argv[1]));p=p.crop(box(p));save(p,'ledger-page',560,80)
s=key(Image.open(sys.argv[2]));al=np.asarray(s.getchannel('A'))>40;rows=np.where(al.mean(1)>.3)[0];cut=np.split(rows,np.where(np.diff(rows)>20)[0]+1);assert len(cut)==4,len(cut)
for n,c in zip(('sign-wood','sign-wood-pressed','sign-teal','sign-linen'),cut):
    q=s.crop((0,max(0,c[0]-24),s.width,c[-1]+24));save(q.crop(box(q)),n,480,82)
