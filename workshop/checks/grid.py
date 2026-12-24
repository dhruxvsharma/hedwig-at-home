import sys
from PIL import Image
out,W,*n=sys.argv[1:]; W=int(W)
ims=[Image.open(f'out/{x}.png').convert('RGB') for x in n]; H=int(ims[0].height*W/ims[0].width)
S=Image.new('RGB',(W*2+8,(H+8)*((len(ims)+1)//2)),(90,90,90))
for i,m in enumerate(ims): S.paste(m.resize((W,H)),((i%2)*(W+8),(i//2)*(H+8)))
S.save(f'out/{out}.png')
