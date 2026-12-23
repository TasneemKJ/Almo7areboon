"""Pack chapter 1's two gates (docs/OBJECTS.md section 2) with the layout of prepare-storybook-art.cjs and -hd.cjs, no sharp needed:
python3 scripts/pack-gates.py   (sources: art-source/storybook/shelter.webp and rival-gate.webp, cut with scripts/key-magenta.py)"""
from PIL import Image
S,P='art-source/storybook/','public/art/storybook/'
for name in ('shelter','rival-gate'):
    im=Image.open(f'{S}{name}.webp').convert('RGBA');im=im.crop(im.getchannel('A').point(lambda v:255*(v>12)).getbbox())
    for size,suffix in ((256,''),(512,'-hd')):
        k=min(size*234/256/im.width,size*208/256/im.height,1);w,h=round(im.width*k),round(im.height*k)
        cell=Image.new('RGBA',(size,size));cell.alpha_composite(im.resize((w,h),Image.LANCZOS),((size-w)//2,size*224//256-h))
        cell.save(f'{P}{name}{suffix}.webp',quality=94,alpha_quality=100,method=6,exact=False);print(name+suffix,w,h)
