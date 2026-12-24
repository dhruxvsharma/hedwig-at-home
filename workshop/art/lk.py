import sys
from PIL import Image
n=sys.argv[2:];c=int(sys.argv[1]);ims=[Image.open(f'out/{x}.png').convert('RGBA') for x in n]
w,h=ims[0].size;S=2 if c<4 else 1;o=Image.new('RGB',(w*S*c,h*S*(-(-len(n)//c))),(60,60,60))
for i,m in enumerate(ims):
    m=m.resize((w*S,h*S),Image.LANCZOS);o.paste(m,((i%c)*w*S,i//c*h*S),m)
o.save('out/_look.png')
