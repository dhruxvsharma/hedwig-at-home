
from PIL import Image
S=Image.new('RGB',(2210,800),(19,16,15))
for i,k in enumerate(('oak','desk')):
    im=Image.open(f'{k}.png');im=im.resize((1100,800));S.paste(im,(i*1110,0),im)
S.save('cmp.png')
