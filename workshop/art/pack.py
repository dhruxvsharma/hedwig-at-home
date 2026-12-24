# still things: every frame that agrees gets a say. moving things: only itself, tidied up a little.
import cv2,sys,os,numpy as np
from PIL import Image
n,cols=sys.argv[1],int(sys.argv[2]);q=int(sys.argv[3]) if len(sys.argv)>3 else 80
fs=[];i=0
while os.path.exists(f'out/p_{n}_{i}.png'):fs.append(np.array(Image.open(f'out/p_{n}_{i}.png').convert('RGB')).astype(np.float32));i+=1
if i==0:sys.exit('none')
F=np.stack(fs);B=np.stack([cv2.GaussianBlur(f,(0,0),1.6) for f in fs]);out=[]
for k in range(i):
    d=((B-B[k])**2).max(-1);w=np.exp(-np.maximum(d-5,0)/7);w=np.stack([cv2.GaussianBlur(cv2.erode(x,np.ones((3,3))),(0,0),0.8) for x in w]);w[k]=1
    m=(F*w[...,None]).sum(0)/w.sum(0)[...,None];num=w.sum(0)
    raw=np.clip(m,0,255).astype(np.uint8)
    nl=cv2.cvtColor(cv2.fastNlMeansDenoisingColored(cv2.cvtColor(raw,cv2.COLOR_RGB2BGR),None,3.2,3.2,3,13),cv2.COLOR_BGR2RGB).astype(np.float32)
    a=np.clip(1.15-num/8,0,0.8)[...,None]
    out.append(np.clip(m*(1-a)+nl*a,0,255).astype(np.uint8))
H,W=out[0].shape[:2];rows=-(-len(out)//cols);s=Image.new('RGB',(W*cols,H*rows))
for k,f in enumerate(out):s.paste(Image.fromarray(f),((k%cols)*W,k//cols*H))
p=f'../eve/src/eve/orn/photo-{n}.webp';s.save(p,quality=q,method=6);print(n,len(out),s.size,os.path.getsize(p)//1024,'KB')
