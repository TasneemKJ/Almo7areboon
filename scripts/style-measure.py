# Run from public/art/storybook: python3 ../../../scripts/style-measure.py
# per piece at one common size (longest side 190 px): ink edge share + darkness, grain (fine texture inside), shine, saturation, enclosed white
import glob,numpy as np
from PIL import Image,ImageFilter
def erode(b,n):
    i=Image.fromarray((b*255).astype('uint8'))
    for _ in range(n):i=i.filter(ImageFilter.MinFilter(3))
    return np.asarray(i)>127
def biggest(b):
    b=b.copy();best=0
    for y,x in zip(*np.nonzero(b)):
        if not b[y,x]:continue
        b[y,x]=False;st=[(y,x)];n=0
        while st:
            u,v=st.pop();n+=1
            for q,r in((u+1,v),(u-1,v),(u,v+1),(u,v-1)):
                if 0<=q<b.shape[0] and 0<=r<b.shape[1] and b[q,r]:b[q,r]=False;st.append((q,r))
        best=max(best,n)
    return best
def m(f):
    im=Image.open(f).convert('RGBA');native=max(im.size);im=im.crop(im.getbbox());src=max(im.size);k=190/max(im.size);im=im.resize((max(1,round(im.width*k)),max(1,round(im.height*k))),Image.LANCZOS)
    a=np.pad(np.asarray(im).astype(float),((4,4),(4,4),(0,0)));al=a[...,3]>200;L=(a[...,:3]@[.299,.587,.114])
    rim=al&~erode(al,3);ink=(L[rim]<70).mean()*100
    core=erode(al,6)
    hp=np.abs(L-np.asarray(Image.fromarray(L.clip(0,255).astype('uint8')).filter(ImageFilter.GaussianBlur(1.6))).astype(float));g=np.median(hp[core]) if core.any() else 0
    shine=(L[core]>235).mean()*100 if core.any() else 0
    mx=a[...,:3].max(-1);mn=a[...,:3].min(-1);sat=np.median(((mx-mn)/np.maximum(mx,1))[core])*100 if core.any() else 0
    w=(mn>222)&((mx-mn)<16)&al;big=biggest(w)/max(1,al.sum())*100
    return src,ink,g,shine,sat,big
G={'fighters (older 17)':[f for f in sorted(glob.glob('*-portrait.webp')+glob.glob('*/*-portrait.webp')) if 'pathkeeper' not in f],'pathkeeper':['pathkeeper-portrait.webp'],'houses 2-6':sorted(glob.glob('*/shelter.webp')),'first gate':['shelter.webp'],'icons':sorted(glob.glob('interface/*.webp')),'cards':sorted(glob.glob('cards/*.webp')),'props':sorted(glob.glob('props/*.webp')),'camp':sorted(glob.glob('camp/*.webp'))}
print(f"{'group':22}{'n':>3}{'src px':>8}{'ink%':>7}{'grain':>7}{'shine%':>8}{'sat%':>6}")
for k,fs in G.items():
    v=np.array([m(f) for f in fs]);q=np.median(v,0);print(f'{k:22}{len(fs):3}{q[0]:8.0f}{q[1]:7.0f}{q[2]:7.1f}{q[3]:8.1f}{q[4]:6.0f}')
    if k=='fighters (older 17)':print('   archer',[round(x,1) for x in m('harbor/archer-portrait.webp')],' spread ink',v[:,1].min().round(),v[:,1].max().round(),' grain',v[:,2].min().round(1),v[:,2].max().round(1))
print('solid white patches over 1.5% of the piece:',[(f,round(m(f)[5],1)) for f in sorted(glob.glob('cards/*.webp')+glob.glob('props/*.webp')) if m(f)[5]>1.5])
