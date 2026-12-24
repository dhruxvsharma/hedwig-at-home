import sys
from PIL import Image
o,cols,w=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]);ims=[Image.open(f'out/{n}.png').convert('RGB') for n in sys.argv[4:]]
ims=[i.resize((w,round(i.height*w/i.width)),Image.LANCZOS) for i in ims];h=max(i.height for i in ims);S=Image.new('RGB',(cols*(w+6),-(-len(ims)//cols)*(h+6)),(80,80,80))
for k,i in enumerate(ims):S.paste(i,((k%cols)*(w+6),(k//cols)*(h+6)))
S.save(f'out/{o}.png')
