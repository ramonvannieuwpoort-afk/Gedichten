import sys;from PIL import Image
for n in '01':
    b=None
    for k in ['lucht','berg','heuvel','dorp']+sys.argv[1:]:
        i=Image.open(f'w/{k}{n}.png').convert('RGBA');b=i if b is None else Image.alpha_composite(b,i)
    b.convert('RGB').save(f'w/plein{n}.png')
