import numpy as np, cv2
rng=np.random.default_rng(11)
K=2; BW,BH=620,392; L,T,B=44,46,92
W,H=(BW+2*L)*K,(BH+T+B)*K
y,x=np.mgrid[0:H,0:W].astype(np.float32); x=x/K-L; y=y/K-T
def noise(s,seed,oct=4):
    r=np.random.default_rng(seed); out=np.zeros((H,W),np.float32); a=1;tot=0
    for o in range(oct):
        gw,gh=int(W/K/s*2**o)+3,int(H/K/s*2**o)+3
        out+=a*cv2.resize(r.random((gh,gw),np.float32),(W,H),interpolation=cv2.INTER_CUBIC);tot+=a;a*=.5
    return out/tot
sat=lambda v:np.clip(v,0,1)
S=lambda a,b,v:(lambda t:t*t*(3-2*t))(sat((v-a)/(b-a)))
dl,dr,dt,db=x,BW-x,y,BH-y
d=np.minimum(np.minimum(dl,dr),np.minimum(dt,db))
ox=np.maximum(np.maximum(-dl,-dr),0);oy=np.maximum(np.maximum(-dt,-db),0)
out=np.hypot(ox,oy);sd=np.where(out>0,-out,d)
n1,n2,n3=noise(60,1),noise(22,2),noise(7,3)
topw=np.exp(-np.maximum(0,y+6)/70.)               # more of it settles on top
corner=np.exp(-np.hypot(np.minimum(dl,dr)-8,y-4)/62.)
corner2=np.exp(-np.hypot(np.minimum(dl,dr)-4,db-4)/40.)
# the bank round the edge
e=5+n2*8+topw*np.maximum(0,8+(n1-.42)*34)*S(120,0,y)+corner*7
wi=(5+n2*20)*(.35+1.3*n1)+4+(n3-.5)*10+topw*np.maximum(4,(n1-.36)*130)+corner*64*(.6+.8*n2)+corner2*22
q=(sd+e)/(e+wi)
q=q+(n3-.5)*.10
bank=np.where((q>0)&(q<1),np.power(sat(q),.42)*np.power(sat(1-q),.62)*1.75,0)
bank*=(.55+.35*topw+.35*corner)*(.72+.5*n2)
# hoar: thousands of little needles, growing in from the edges
gx=cv2.Sobel(cv2.GaussianBlur(sd,(0,0),14*K),cv2.CV_32F,1,0);gy=cv2.Sobel(cv2.GaussianBlur(sd,(0,0),14*K),cv2.CV_32F,0,1)
flow=noise(80,8)
base=sat(sd/190.)*.62+(n1-.5)*.30+(n2-.5)*.16
arr=base.copy()+.03;hoar=np.zeros((H,W),np.float32)
def needle(px,py,a,ln,wd,h,t0,t1):
    ex,ey=px+np.cos(a)*ln,py+np.sin(a)*ln
    m=wd+1.5
    i0,i1=int(max(0,(min(px,ex)-m+L)*K)),int(min(W,(max(px,ex)+m+L)*K)); j0,j1=int(max(0,(min(py,ey)-m+T)*K)),int(min(H,(max(py,ey)+m+T)*K))
    if i1<=i0 or j1<=j0:return
    X,Y=x[j0:j1,i0:i1]-px,y[j0:j1,i0:i1]-py
    s=(X*np.cos(a)+Y*np.sin(a))/ln; n=np.abs(-X*np.sin(a)+Y*np.cos(a))
    w=wd*np.clip(1-s,0,1)**.7
    v=np.clip(1-n/np.maximum(w,.05),0,1)*(s>-.03)*(s<1)
    r=hoar[j0:j1,i0:i1];np.maximum(r,v*h,out=r)
    A=arr[j0:j1,i0:i1];np.minimum(A,np.where(v>0,t0+(t1-t0)*np.clip(s,0,1),9),out=A)
def at(px,py,f):
    i,j=int(np.clip((px+L)*K,0,W-1)),int(np.clip((py+T)*K,0,H-1));return f[j,i]
for n in range(5200):
    u=rng.random()
    px,py=rng.random()*BW,rng.random()*BH
    D=at(px,py,sd)
    if rng.random()>.30+.9*np.exp(-D/60):continue
    a=np.arctan2(at(px,py,gy),at(px,py,gx))+(at(px,py,flow)-.5)*4.5+rng.normal()*.34
    ln=(9+rng.random()**2*40)*(.7+.5*np.exp(-D/90));h=.24+rng.random()*.5
    t0=at(px,py,base);t1=t0+.05+ln*.0009
    needle(px,py,a,ln,.75+rng.random()*1.1,h,t0,t1)
    # side shoots, at sixty degrees, because it's water
    for k in range(int(ln/4.2)):
        s=(k+1)*4.2/ln
        if s>.92:break
        for sg in(-1,1):
            if rng.random()<.25:continue
            l2=ln*.36*(1-s)*(.6+rng.random()*.7)+1.5
            needle(px+np.cos(a)*ln*s,py+np.sin(a)*ln*s,a+sg*1.047,l2,.55+rng.random()*.4,h*.78,t0+(t1-t0)*s,t0+(t1-t0)*s+.03)
hoar=np.where(sd>-1,hoar,0)
# long soft creases, where two bits met
r=noise(120,21,3);crease=np.exp(-(np.abs(r-.5)/.0075)**2)*S(.42,.62,noise(70,22));r2=noise(90,23,3);crease=np.maximum(crease,np.exp(-(np.abs(r2-.47)/.006)**2)*S(.48,.62,noise(60,24)))
inside=S(-1,3,sd)
film=(.075+.13*S(.4,.75,noise(46,31))+.07*(n3-.5))*inside
grain=noise(2.2,41,2)-.5
# icicles
ice=np.zeros((H,W),np.float32);iarr=np.full((H,W),9,np.float32)
xs=[];p=6
while p<BW-6:
    xs.append(p);p+=5+rng.random()**1.8*62
for px in xs:
    ln=9+rng.random()**2.4*70;wd=2.5+ln*.052+rng.random()*1.2;top=BH+3
    s=(y-top)/ln;cx=px+np.sin(s*2+px)*.7
    w=wd*np.power(np.clip(1-s,0,1),.72)*(1+.09*np.sin(s*ln*.62+px))+wd*1.0*np.exp(-np.maximum(0,s*ln)/4.5)
    n=(x-cx)/np.maximum(w,.05);m=(s>-.12)&(s<1)&(np.abs(n)<1)
    v=np.where(m,np.sqrt(np.clip(1-n*n,0,1))*np.minimum(1,w/4.2)*.8,0)
    ice=np.maximum(ice,v);iarr=np.where(v>0,np.minimum(iarr,.42+.5*np.clip(s,0,1)*(.6+ln/140)),iarr)
bankm=S(0,.12,bank)
h=np.maximum(film+hoar*.34*(1-.7*bankm)+crease*.26*inside,bank*(1+.16*grain*2))+hoar*.10*bankm*inside
snow=sat(bankm*(.35+.65*S(.45,.95,bank+topw*.35+corner*.25))+.32*hoar)
isi=(ice>bank*.8)&(ice>0)&(y>BH+1)
h=np.where(isi,np.maximum(ice,h*.8),h);snow=np.where(isi,.06,snow)
arr=np.where(sd<0,np.where(bank>0,.10+(1-q/np.maximum(.01,e/(e+wi)))*.22+(n2-.5)*.12,9),arr)
arr=np.where(isi,iarr,arr)
arr=np.where(h<=0.004,1.6,arr)
h=sat(h*.8)
g=lambda a:(sat(a)*255+.5).astype(np.uint8)
im=np.vstack([g(arr/1.0*.8+.08),g(np.sqrt(h)),g(snow)])
from PIL import Image
Image.fromarray(im).save('ice.png');
s=.75;Image.fromarray(im).resize((int(W*s),int(H*3*s)),Image.LANCZOS).save('../../eve/src/eve/orn/frost.webp',quality=82,method=6)
import os;print(W,H,arr.min(),os.path.getsize('../../eve/src/eve/orn/frost.webp'))
Image.fromarray(im).resize((W//2,H*3//2)).save('look.png')
