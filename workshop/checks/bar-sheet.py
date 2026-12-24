import sys,glob
from PIL import Image
m=sys.argv[1]; fs=sorted(glob.glob(f'out/bar/{m}-*.png')); ims=[Image.open(f).convert('RGB') for f in fs]
small=[i for i in ims if i.height<300]; big=[i for i in ims if i.height>=300]
H=((len(small)+1)//2)*205+(665 if big else 0); o=Image.new('RGB',(max(1450,len(big)*725),H),(128,0,128))
for k,i in enumerate(small): o.paste(i,(k%2*725,k//2*205))
for k,i in enumerate(big): o.paste(i,(k*725,H-660))
o.save(f'out/bar/_{m}.png')
