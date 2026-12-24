import sys,glob
from PIL import Image
tag,n,x,y,w,h=sys.argv[1],*map(int,sys.argv[2:7]); cols=int(sys.argv[7]) if len(sys.argv)>7 else 4; t0,t1=(int(sys.argv[8]),int(sys.argv[9])) if len(sys.argv)>9 else (0,9e9)
from PIL import ImageDraw
fs=[f for f in sorted(glob.glob(f'out/bar/film-{tag}-*.jpg')) if t0<=int(f[-9:-4])-1000<=t1]; pick=[fs[round(i*(len(fs)-1)/(n-1))] for i in range(n)]
rows=(n+cols-1)//cols; o=Image.new('RGB',(cols*(w+4),rows*(h+4)),(128,0,128)); d=ImageDraw.Draw(o)
for i,f in enumerate(pick):
    im=Image.open(f); c=im.crop((x,y,x+w,y+h)); p=(i%cols*(w+4),i//cols*(h+4)); o.paste(c,p); d.text((p[0]+4,p[1]+h-12),str(int(f[-9:-4])-1000),fill=(255,255,0))
o.save(f'out/bar/_{tag}.png'); print(len(fs),o.size)
