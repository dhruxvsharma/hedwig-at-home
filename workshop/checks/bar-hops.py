import sys,glob
from PIL import Image
m,k=sys.argv[1:3]; o=Image.new('RGB',(4*544,3*139*len(k)),(128,0,128))
for r,c in enumerate(k):
    for i,f in enumerate(sorted(glob.glob(f'out/bar/hop-{m}-{c}-*.png'))): o.paste(Image.open(f),(i%4*544,(r*3+i//4)*139))
o.save('out/bar/_hop.png')
