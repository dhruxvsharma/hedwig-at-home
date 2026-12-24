import sys
from PIL import Image
out,cols,*n=sys.argv[1:];cols=int(cols)
ims=[Image.open(f'out/{x}.png').convert('RGBA') for x in n]
W=max(i.width for i in ims);H=max(i.height for i in ims);r=-(-len(ims)//cols)
S=Image.new('RGBA',(W*cols,H*r),(30,20,15,255))
for i,m in enumerate(ims):S.alpha_composite(m,((i%cols)*W+(W-m.width)//2,(i//cols)*H+(H-m.height)//2))
S.convert('RGB').save(f'out/{out}.png')
