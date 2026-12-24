import sys
from PIL import Image
W=1536;ims=[Image.open(f'out/{n}.png').convert('RGB') for n in sys.argv[1:]]
ims=[i.resize((W,int(i.height*W/i.width))) for i in ims]
o=Image.new('RGB',(W,sum(i.height+8 for i in ims)));y=0
for i in ims:o.paste(i,(0,y));y+=i.height+8
o.save('out/ln.png')
