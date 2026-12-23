"""Measure every painted troop and write art/palette.json: python3 scripts/style-lock.py
tests/style-lock.test.ts holds the shipped strips to it: a strip that was swapped or repainted fails until it is measured again,
and a troop outside the band is another hand. The band is the 18 first paintings the owner chose (2026-12-23); never widen it to let one in."""
import hashlib,json,os,re,tempfile
import numpy as np
from PIL import Image
src=open('scripts/style-measure.py').read();ns={};exec(src[:src.index("G={")],ns);measure=ns['m']
art=open('src/view/storybook-art.ts').read()
BAND={'ink':[52,82],'grain':[10.5,15],'shine':[0,3],'colour':[35,62]}
troops={};pix=[];tmp=os.path.join(tempfile.mkdtemp(),'x.png')
for folder,roles in re.findall(r"folder:'/art/storybook([^']*)',roles:\[([^\]]+)\]",art):
    for role in re.findall(r"'([^']+)'",roles):
        f=f'public/art/storybook{folder}/{role}-strip.webp';s=Image.open(f).convert('RGBA');w=s.width//6;poses=[]
        for i in range(6):
            s.crop((i*w,0,i*w+w,s.height)).save(tmp);poses.append(measure(tmp))
        q=np.median(np.array(poses),0);a=np.asarray(s);pix.append(a[a[...,3]>200][::7,:3])
        troops[f]={'sha256':hashlib.sha256(open(f,'rb').read()).hexdigest(),'ink':round(float(q[1]),1),'grain':round(float(q[2]),1),'shine':round(float(q[3]),1),'colour':round(float(q[4]),1)}
P=Image.fromarray(np.concatenate(pix)[None]);p=P.quantize(12,method=Image.Quantize.MEDIANCUT);n=sorted(p.getcolors(),reverse=True);pal=p.getpalette()
top=[{'hex':'#%02x%02x%02x'%tuple(pal[i*3:i*3+3]),'share':round(c/P.width,3)} for c,i in n]
os.makedirs('art',exist_ok=True);json.dump({'anchor':'public/art/storybook/rider-strip.webp','band':BAND,'colours':top,'troops':troops},open('art/palette.json','w'),indent=1)
for f,t in troops.items():
    out=[k for k,(lo,hi) in BAND.items() if not lo<=t[k]<=hi];print(f[21:-11].ljust(24),t['ink'],t['grain'],t['shine'],t['colour'],'OUT: '+','.join(out) if out else '')
print(' '.join(c['hex'] for c in top))
