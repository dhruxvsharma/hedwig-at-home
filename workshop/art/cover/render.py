import numpy as np,cv2,sys
from PIL import Image
S=4;W,H=348,410;CX=W/2+9;CY=152
M=lambda n:np.array(Image.open(f'cover/{n}.png').convert('L')).astype(np.float32)/255
G=lambda a,s:cv2.GaussianBlur(a.astype(np.float32),(0,0),s*S)
sat=lambda a:np.clip(a,0,1)
y,x=np.mgrid[0:H*S,0:W*S].astype(np.float32);x=(x+.5)/S;y=(y+.5)/S
rng=np.random.default_rng(4)
def noise(sc,seed,ax=1.):
    r=np.random.default_rng(seed);n=r.random((int(H/sc)+4,int(W/sc/ax)+4)).astype(np.float32)
    return cv2.resize(n,(W*S,H*S),interpolation=cv2.INTER_CUBIC)
fb=lambda sc,seed:sum(noise(sc/2**i,seed+i)*.5**i for i in range(4))/1.875
# calf: pebbles that don't quite touch, finer than you'd think
def cells(sc,seed):
    r=np.random.default_rng(seed);gx,gy=int(W/sc)+3,int(H/sc)+3
    px=(np.arange(gx)[None,:]+r.random((gy,gx))*.95-1)*sc;py=(np.arange(gy)[:,None]+r.random((gy,gx))*.95-1)*sc
    f1=np.full(x.shape,1e9,np.float32);f2=f1.copy();ix=np.floor(x/sc).astype(int)+1;iy=np.floor(y/sc).astype(int)+1
    for dx in(-1,0,1):
        for dy in(-1,0,1):
            jx=np.clip(ix+dx,0,gx-1);jy=np.clip(iy+dy,0,gy-1);d=np.hypot(x-px[jy,jx],y-py[jy,jx]);n1=np.minimum(f1,d);f2=np.minimum(np.maximum(f1,np.minimum(d,f2)),np.where(d<f1,f1,np.minimum(f2,d)));f1=n1
    return (f2-f1)/sc
wob=(fb(26,3)-.5)
peb=sat(cells(2.5,5)*2.1);peb2=sat(cells(1.35,9)*2.);worn=fb(60,50)
calf=(1-(1-peb)**2)*.30+(1-(1-peb2)**2)*.12
crease=np.zeros_like(x)
for k in range(9):
    a=rng.random()*3.1;c0=rng.random(2)*[W,H];d=(x-c0[0])*np.cos(a)+(y-c0[1])*np.sin(a)+(fb(40,70+k*7)-.5)*46;crease+=np.exp(-(d/.55)**2)*sat(fb(30,170+k)*3-1.35)
edge=np.minimum(np.minimum(x,W-x),np.minimum(y,H-y))
gilt,plate,cut,pins=M('gilt'),M('plate'),M('cut'),M('pins')
L,R,T,B=35,W-17,17,H-17
inside=np.minimum(np.minimum(x-L,R-x),np.minimum(y-T,B-y))
tool=np.exp(-((inside+2.6)/.7)**2)+.8*np.exp(-((inside-15.4)/.55)**2)
hinge=np.exp(-((x-21)/3.6)**2)*1.7+np.exp(-((x-27.6)/.8)**2)*.5
# the well the lock sits in
ov=lambda a,b:(np.hypot((x-CX)/a,(y-CY)/b)-1)*min(a,b)
well=ov(63,74)
leather=calf*(1-sat(G(gilt,.5)*1.6))-crease*.34-G(gilt,.35)*.62-tool*.62-hinge+(fb(50,30)-.5)*.9
leather-=1.7*sat(-well/3+.5)*1.0
leather+=np.exp(-((well-1.6)/1.5)**2)*.75
leather-=np.exp(-((well-6)/.6)**2)*.45
leather-=2.4*sat(1-edge/3.4)**2
h=leather.copy();metal=np.zeros_like(x);kind=np.zeros_like(x)
# ---- the serpent. Round once, and it's got hold of its own tail.
N=1500;u=np.linspace(0,1,N);A,Bb=48,59
th=-np.pi/2+.30+u*(2*np.pi+.16)
rr=1+.004*np.sin(th*7+.6)*np.sin(np.pi*np.clip(u*1.06,0,1))
# the tail comes in under the jaw
rr=rr-.10*np.clip((u-.93)/.07,0,1)**1.5
px=CX+np.cos(th)*A*rr;py=CY+np.sin(th)*Bb*rr
hw=np.where(u<.07,6.9+u*24.3,8.6)*(1-np.clip((u-.42)/.58,0,1)**1.7*.86)
seg=np.hypot(np.diff(px,prepend=px[0]),np.diff(py,prepend=py[0])).cumsum()
best=np.full(x.shape,1e9,np.float32);who=np.zeros(x.shape,np.int32)
zone=(np.abs(ov(A,Bb))<18);zy,zx=np.where(zone);X=x[zone];Y=y[zone]
bi=np.zeros(X.shape,int);bd=np.full(X.shape,1e9,np.float32)
for k in range(0,N,3):
    d=np.hypot(X-px[k],Y-py[k])/hw[k];m=d<bd;bd[m]=d[m];bi[m]=k
tx=np.gradient(px);ty=np.gradient(py);l=np.hypot(tx,ty);tx/=l;ty/=l
nx_,ny_=-ty,tx
side=(X-px[bi])*nx_[bi]+(Y-py[bi])*ny_[bi];along=seg[bi]+(X-px[bi])*tx[bi]+(Y-py[bi])*ty[bi]
q=np.clip(side/hw[bi],-1,1);body=hw[bi]*np.sqrt(np.clip(1-q*q,0,1))*.92
phi=np.arcsin(q)/(np.pi/2)
# scales, in rows of seven, each one tucked under the last
row=phi*3.6;pit=hw[bi]*.52+.5
def scale(off):
    a=along/pit/1.0+off*.5;b=row+off*.5;fa=a-np.floor(a);bb=b-np.round(b);return fa,bb
bump=np.zeros_like(X)
for off in(0,1):
    fa,bb=scale(off);sh=np.sqrt(np.clip(1-(bb/.5)**2,0,1));r=np.clip((fa-.12)/(.12+sh*.86),0,1.2);z=np.where(r<1,.30+.70*r**1.2,0)*sat(sh*2.2);bump=np.maximum(bump,z)
fade=sat((bi/N-.045)*30)
belly=sat((np.abs(phi)-.86)*9)
sn=body+(bump-.55)*.95*fade*(1-belly)*np.minimum(1,hw[bi]/5)*np.sqrt(np.clip(1-q*q,0,1))
on=bd<1
SN=np.full(x.shape,-9,np.float32);SN[zone]=np.where(on,sn,-9)
# the head, over the end of the tail
hx,hy=px[0]-tx[0]*5.5,py[0]-ty[0]*5.5;ang=np.arctan2(-ty[0],-tx[0])
a=(x-hx)*np.cos(ang)+(y-hy)*np.sin(ang);b=-(x-hx)*np.sin(ang)+(y-hy)*np.cos(ang)
def hwid(a):  # neck, jaw, snout
    return np.interp(a,[-13,-8,-1.5,4,9.5,12.6,13.8],[6.6,7.6,9.9,8.8,5.9,3.4,0])
w=hwid(a);qq=np.clip(b/np.maximum(w,.01),-1,1);head=np.where((a>-13)&(a<13.8)&(np.abs(b)<w),np.sqrt(np.clip(1-qq**2,0,1))**.8*np.interp(a,[-13,-2,6,13.8],[4.9,9.0,8.0,3.6]),-9)
head=np.where(head>-9,head+np.exp(-((np.abs(b)-w*.52)/1.1)**2)*np.exp(-((a-3)/7)**2)*1.5-np.exp(-(b/.5)**2)*.5*sat((a+9)/4)*sat((9-a)/3)-np.exp(-((np.abs(b)-w*.93)/.5)**2)*1.2*sat((a+2)/3),-9)
for(ea,eb)in((9.4,1.7),(9.4,-1.7)):head-=np.exp(-((a-ea)**2+(b-eb)**2)/.35)*1.6*(head>-5)
eyes=np.zeros_like(x)
for s in(-1,1):
    d=np.hypot((a-3.6)/1.25,(b-s*5.35));k=d<2.05;head=np.where(d<2.75,np.maximum(head-.4,8.2),head);head=np.where(k,8.0+np.sqrt(np.clip(1-(d/2.05)**2,0,1))*2.1,head);eyes=np.where(k&(head>-5),1,eyes)
snake=np.maximum(SN,-9);
base_z=-.6
z_s=np.where(snake>-5,snake+base_z,-99);z_h=np.where(head>-5,head+base_z+1.6,-99)
# ---- the plate, with the hole in it
pl=ov(33.5,43);dome=np.where(pl<0,2.6+(1-sat((pl+33.5)/33.5)**2)*2.2,-99)
dome=np.where(pl<0,dome-sat((pl+1.6)/1.6)**2*1.9,dome)
ring=np.exp(-((pl+4.4)/.55)**2)*.9+np.exp(-((pl+6.1)/.3)**2)*.45
beads=np.zeros_like(x);n=54
t=np.arctan2((y-CY)/43,(x-CX)/33.5);
for i in range(n):
    a_=i/n*2*np.pi;bx,by=CX+np.cos(a_)*(33.5-2.3)*1.0,CY+np.sin(a_)*(43-2.3);d=np.hypot(x-bx,y-by);beads=np.maximum(beads,np.where(d<1.25,np.sqrt(np.clip(1-(d/1.25)**2,0,1))*1.3,0))
# rays cut into it, like a watch
ray=(np.cos(t*48)*.5+.5)*sat((-pl-7.6)/1.5)*sat((np.hypot((x-CX)/1.,(y-CY+3)/1.)-13)/2)*.34
kx,ky=x-CX,y-(CY-6)
hole=np.minimum(np.hypot(kx,ky)-6.1,np.maximum(np.abs(kx)-(2.1+sat((ky-2)/20)*3.1),np.maximum(-ky,ky-21.5)))
lip=np.exp(-((hole-2.1)/1.35)**2)*1.5
z_p=np.where(pl<0,dome-ring+beads-ray+lip,-99)
z_p=np.where((hole<0)&(pl<0),-7,z_p)
# ---- brass corners
dp=cv2.distanceTransform((plate>.5).astype(np.uint8),cv2.DIST_L2,5)/S
z_c=np.where(plate>.5,1.0+1.5*(1-np.exp(-dp/1.1))-G(cut,.18)*.8,-99)
pd=cv2.distanceTransform((pins>.5).astype(np.uint8),cv2.DIST_L2,5)/S
z_c=np.where(pins>.5,z_c+np.sqrt(np.clip(pd*2,0,3))*.9,z_c)
Z=h.copy()
for z in(z_s,z_h,z_p,z_c):
    k=z>-50;m=k&(z>Z);m|=(z is z_p)&k;Z=np.where(m,z,Z);metal=np.where(m,1,metal)
em=(eyes>0)&(z_h>=Z-.01);void=(hole<0)&(pl<0)
# ------------------------------------------------------------------- light
def shade(Z):
    zz=cv2.GaussianBlur(Z.astype(np.float32),(0,0),.6);gx=cv2.Sobel(zz,cv2.CV_32F,1,0,ksize=3)/8*S;gy=cv2.Sobel(zz,cv2.CV_32F,0,1,ksize=3)/8*S
    n=np.dstack([-gx,-gy,np.ones_like(gx)]);return n/np.linalg.norm(n,axis=2,keepdims=True)
Z=Z.astype(np.float32);n=shade(Z)
# how much sky each bit can see
ao=np.ones_like(x)
for s,k in((1.2,.16),(3,.11),(7,.075)):ao*=np.exp(-np.maximum(G(Z,s)-Z,0)*k)
# a lamp up and to the left, and something to keep it off the rest
Ld=np.array([-.52,-.60,.61]);Ld/=np.linalg.norm(Ld);sh=np.ones_like(x);step=Ld[:2]/Ld[2]
for i in range(1,26):
    d=i*.55;Mx=np.float32([[1,0,-Ld[0]/np.hypot(*Ld[:2])*d*S],[0,1,-Ld[1]/np.hypot(*Ld[:2])*d*S]])
    up=cv2.warpAffine(Z,Mx,(W*S,H*S),borderMode=cv2.BORDER_REPLICATE);sh=np.minimum(sh,1-sat((up-Z-d*Ld[2]/np.hypot(*Ld[:2]))/1.1)*.85)
sh=G(sh,.35)
def env(r,rough):
    ex=lambda c,w:np.exp(-((r[...,0]-c[0])**2+(r[...,1]-c[1])**2)/(w+rough)**2)
    key=ex((-.50,-.58),.26);fill=ex((.62,-.35),.30);low=ex((.15,.78),.34)
    up=sat(.5-r[...,1]*.5)
    return key[...,None]*np.array([1.,.90,.74])*3.7+fill[...,None]*np.array([.62,.74,1.])*.62+low[...,None]*np.array([1.,.62,.34])*.62+(up[...,None]*np.array([.17,.15,.14])+.02)
r=2*n[...,2:3]*n-np.array([0,0,1.])
fres=lambda f0:f0+(1-f0)*((1-sat(n[...,2:3]))**5)
diff=sat((n*Ld).sum(2))
fall=np.exp(-(np.hypot((x-W*.3)/W,(y-H*.24)/H)/1.02)**2)*.72+.42
# leather
wear=sat((fb(26,40)-.5)*2.4)*sat(1-(edge-.5)/9)*.7+sat(1-edge/2.2)*.8*sat(fb(12,47)*1.9-.35);wear=np.maximum(wear,sat(1-np.abs(x-15.5)/3)*.35*sat(fb(18,44)*2-.5))
wear*=1-sat(G(plate,2)*1.4)
base=np.array([.0125,.0108,.0102])*(1-wear[...,None])+np.array([.085,.038,.017])*wear[...,None]
base=base*(.82+.36*peb[...,None])
col=base*(diff*sh*2.9+.28)[...,None]*ao[...,None]*np.array([1.05,1,.93])
pol=.115+.13*worn
col+=env(r,.42)*fres(.045)*(sh*.75+.25)[...,None]*ao[...,None]*pol[...,None]
# gold leaf: thin, so the calf's underneath it, and it's gone where thumbs go
g=sat(gilt*1.05);rub=sat(1.42-sat((fb(9,60)-.52)*6)*.85-sat((fb(70,64)-.52)*4)*.4-(1-peb)*.42);g=g*rub
gn=n.copy();gn[...,:2]=gn[...,:2]*.8+(np.dstack([noise(1.1,81),noise(1.1,82)])-.5)*.13;gn/=np.linalg.norm(gn,axis=2,keepdims=True)
gr=2*gn[...,2:3]*gn-np.array([0,0,1.])
wash=.52+.62*np.exp(-(((x*.62+y*.78)-150)/86)**2)+.34*np.exp(-(((x*.62+y*.78)-400)/60)**2)
leaf=np.array([1.,.70,.31])*(env(gr,.30)*.42+.17*wash[...,None])*wash[...,None]*1.35*(sh*.5+.5)[...,None]
col=col*(1-g[...,None])+leaf*g[...,None]
# brass, and what's been in the corners of it since before the war
grime=sat(1-ao*1.12);tar=fb(20,90)
br=np.array([.95,.60,.235])*(1-.26*tar[...,None])
mr=env(r,.10)*.80
met=br*mr*fres(.82)*(sh*.62+.38)[...,None]*(ao**1.5)[...,None]
met=met*(1-grime[...,None]*.7)+np.array([.035,.022,.012])*grime[...,None]*.6
col=np.where(metal[...,None]>0,met,col)
# two emeralds
gl=np.exp(-((n[...,0]+.42)**2+(n[...,1]+.46)**2)/.028);inner=sat((n[...,0]*.6+n[...,1]*.7)+.35)
col=np.where(em[...,None],np.array([.004,.075,.030])+inner[...,None]*np.array([.03,.62,.24])+gl[...,None]*np.array([1.,1.,.95])*1.3,col)
# and nothing at all, in there
deep=sat(-hole/3.2);col=np.where(void[...,None],np.array([.004,.004,.004])+np.array([.30,.19,.08])*(sat(1-deep*2.6)*sat(.5+.5*(ky/14)))[...,None]*.5,col)
col*=fall[...,None]
c=col*1.0;c=sat(c*(2.51*c+.03)/(c*(2.43*c+.59)+.14))**(1/2.2)
im=Image.fromarray((c*255+rng.random(c.shape)*.8).clip(0,255).astype(np.uint8))
im.save('cover/full.png');im.resize((W*2,H*2),Image.LANCZOS).save('cover/cover.png')
