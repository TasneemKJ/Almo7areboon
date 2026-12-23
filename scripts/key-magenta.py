"""Cut a painted sheet out of its flat magenta background: python3 -I scripts/key-magenta.py <site-packages> <sheet> <out-dir> <name> [name ...]
The figures are split at the empty columns between them, left to right, one name each. Edges are un-mixed from the magenta, so no pink rim is left."""
import sys
sys.path.append(sys.argv[1])
import numpy as np
from PIL import Image
sheet,out,names=sys.argv[2],sys.argv[3],sys.argv[4:]
c=np.asarray(Image.open(sheet).convert('RGB')).astype(float)
bg=np.median(np.concatenate([c[:12].reshape(-1,3),c[-12:].reshape(-1,3)]),0)
pink=(np.minimum(c[...,0],c[...,2])-c[...,1])/(min(bg[0],bg[2])-bg[1])
alpha=1-np.clip((pink-.10)/.72,0,1)
rgb=np.clip((c-(1-alpha[...,None])*bg)/np.maximum(alpha[...,None],.12),0,255)
spill=np.maximum(0,np.minimum(rgb[...,0],rgb[...,2])-rgb[...,1])*(alpha<1);rgb[...,0]-=spill;rgb[...,2]-=spill
rgba=np.dstack([rgb,alpha*255]).round().astype('uint8')
cols=(alpha>.5).sum(0)>0;gaps=[];start=None
for x,v in enumerate(np.append(cols,False)):
    if v and start is None:start=x
    if not v and start is not None:gaps.append([start,x]);start=None
while len(gaps)>len(names):   # join the closest neighbours until one run is left for each name
    i=min(range(len(gaps)-1),key=lambda k:gaps[k+1][0]-gaps[k][1]);gaps[i][1]=gaps[i+1][1];del gaps[i+1]
assert len(gaps)==len(names),f'{len(gaps)} figures for {len(names)} names'
for n,(a,b) in zip(names,gaps):
    im=Image.fromarray(rgba[:,max(0,a-3):b+3]);im=im.crop(im.getchannel('A').point(lambda v:255*(v>12)).getbbox());im.save(f'{out}/{n}.png')
    q=np.asarray(im).astype(int);e=(q[...,3]>40)&(np.minimum(q[...,0],q[...,2])-q[...,1]>40);print(n,im.size,'pink pixels left',int(e.sum()))
