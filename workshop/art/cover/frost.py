# Window frost, in the right order. Top half: when each bit of it gets there. Bottom half: how thick it is.
import numpy as np,cv2
from PIL import Image
W,H=1200,800;S=2;r=np.random.default_rng(11);seg=[]
occ=np.zeros((H//3+2,W//3+2),np.int32);me=0
def free(x,y):
    i,j=int(y/3),int(x/3)
    return 0<=i<occ.shape[0] and 0<=j<occ.shape[1] and occ[i,j] in(0,me)
def frond(x,y,a,L,w,t,deep,curl):
    n=max(3,int(L/(7.5 if deep==0 else 5.5)));st=L/n;side=1;todo=[]
    for i in range(n):
        u=i/n;a+=curl*st/100*(1+u*1.6)+(r.random()-.5)*.07
        nx,ny=x+np.cos(a)*st,y+np.sin(a)*st;nt=t+st*(1 if deep==0 else 1.25)
        if not free(nx,ny) and not(deep==0 and i<2):break
        seg.append((nt,deep,x,y,nx,ny,w*(1-u*.8)));x,y,t=nx,ny,nt;took.append((x,y))
        if deep<3 and i>0:
            for m in((-1,1) if deep<2 else (side,)):
                l=L*[.42,.33,.36][deep]*(1-u)**.8*(.62+r.random()*.62)
                if deep==0:l=min(l,118)*min(1,.3+u*4)
                if l>3.6 and r.random()>.05:todo.append((x,y,a+m*(.98+r.random()*.2),l,w*(.5 if deep else .36),t+2,deep+1,-m*(.75 if deep==0 else .25)))
            side=-side
    for q in todo:frond(*q)
E=[]
for i in range(15):
    q=(i+.1+r.random()*.8)/15;E+=[(q*W,-3,np.pi/2),(q*W,H+3,-np.pi/2)]
for i in range(9):
    q=(i+.1+r.random()*.8)/9;E+=[(-3,q*H,0),(W+3,q*H,np.pi)]
for x,y,a in((0,0,.65),(W,0,2.45),(0,H,-.65),(W,H,-2.45)):E+=[(x,y,a)]
r.shuffle(E);E=[(*e,0) for e in E]
for i in range(420):
    x,y=r.random()*W,r.random()*H;e=min(x,W-x,y,H-y);E.append((x,y,r.random()*6.3,1+e/130)) if e<250 or r.random()<.12 else 0
for x,y,a,late in E:
    if late and not all(0<=int((y+j)/3)<occ.shape[0] and 0<=int((x+i)/3)<occ.shape[1] and occ[int((y+j)/3),int((x+i)/3)]==0 for i in(-15,0,15) for j in(-15,0,15)):continue
    me+=1;took=[];c=min(np.hypot(x-cx,y-cy) for cx in(0,W) for cy in(0,H))
    frond(x,y,a+(r.random()-.5)*1.1,(170+r.random()*260+max(0,170-c)*.8) if not late else 45+r.random()*120,4.6 if not late else 2.8,c*.25+r.random()*90 if not late else 150+late*110+r.random()*80,0,(r.random()-.5)*.9)
    for q in took:
        i,j=int(q[1]/3),int(q[0]/3)
        for k in range(max(0,i-1),min(occ.shape[0],i+2)):
            for l in range(max(0,j-1),min(occ.shape[1],j+2)):
                if occ[k,l]==0:occ[k,l]=me
print(len(seg))
P=lambda x,y:(int(x*S*16),int(y*S*16))
T=np.full((H*S,W*S),0,np.float32);on=np.zeros((H*S,W*S),np.uint8)
for s in sorted(seg,key=lambda s:-s[0]):
    th=max(1,int(round(s[6]*S*.8)));cv2.line(T,P(s[2],s[3]),P(s[4],s[5]),float(s[0]),th,cv2.LINE_8,4);cv2.line(on,P(s[2],s[3]),P(s[4],s[5]),255,th,cv2.LINE_8,4)
A=np.zeros((H*S,W*S),np.float32)
for d in(3,2,1,0):
    L=np.zeros_like(on)
    for s in seg:
        if s[1]==d:cv2.line(L,P(s[2],s[3]),P(s[4],s[5]),255,max(1,int(round(s[6]*S*.8))),cv2.LINE_AA,4)
    dt=cv2.distanceTransform((L>90).astype(np.uint8),cv2.DIST_L2,5);k=[4.2,2.6,1.7,1.2][d]
    A=np.maximum(A,np.sqrt(np.clip(dt/k,0,1))*[1,.80,.62,.46][d])
d,lab=cv2.distanceTransformWithLabels((on==0).astype(np.uint8),cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL)
ys,xs=np.where(on>0);m=np.zeros(lab.max()+1,np.float32);m[lab[ys,xs]]=T[ys,xs];arr=m[lab]+d/S*3.2
arr=cv2.GaussianBlur(arr,(0,0),1.2)
film=np.exp(-d/S/7)*.75+.25
z=lambda a:cv2.resize(a.astype(np.float32),(W,H),interpolation=cv2.INTER_AREA)
arr,A,film=z(arr),z(A),z(film);print(arr.min(),np.percentile(arr,[50,90,99]),arr.max())
arr=np.clip(arr/520,0,1)
o=np.vstack([arr,A])*255;Image.fromarray(o.clip(0,255).astype(np.uint8)).save('../eve/src/eve/orn/frost.webp',quality=80,method=6)
Image.fromarray((A*255).astype(np.uint8)).save('out/_frost.png');import os;print(os.path.getsize('../eve/src/eve/orn/frost.webp')//1024)
