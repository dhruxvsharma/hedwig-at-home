import numpy as np, cv2, sys
from PIL import Image
KIND=sys.argv[1]; K=float(sys.argv[2]) if len(sys.argv)>2 else 1.0
W0,H0=1100,840; W,H=int(W0*K),int(H0*K)
y,x=np.mgrid[0:H,0:W].astype(np.float32); x/=K; y/=K
sat=lambda v:np.clip(v,0,1)
S=lambda a,b,v:(lambda t:t*t*(3-2*t))(sat((v-a)/(b-a)))
def vn(u,v,seed):
    r=np.random.default_rng(seed).random((256,256)).astype(np.float32)
    i,j=np.floor(u).astype(int),np.floor(v).astype(int);f,g=u-i,v-j;f=f*f*(3-2*f);g=g*g*(3-2*g)
    a=lambda p,q:r[(j+q)&255,(i+p)&255]
    return (a(0,0)*(1-f)+a(1,0)*f)*(1-g)+(a(0,1)*(1-f)+a(1,1)*f)*g
def fbm(u,v,seed,o=5):
    s=0;a=.5;t=0
    for k in range(o):s=s+a*vn(u,v,seed+k);t+=a;u,v,a=u*2.03+7.1,v*2.03+3.3,a*.5
    return s/t
def wood(X,Y,seed,dark):
    """A board, cut out of a tree. X along the grain. Returns albedo, height, roughness."""
    r=np.random.default_rng(seed)
    cy=r.uniform(-60,60);d0=r.uniform(20,70);sl=r.uniform(-.09,.09)
    bend=(fbm(X/420,Y/260,seed+1,3)-.5)*70
    dep=d0+(X-W0/2)*sl+(fbm(X/300,Y/500,seed+3,3)-.5)*90
    kx,ky=r.uniform(.12,.88)*W0,r.uniform(-28,28)
    kd=np.hypot((X-kx)/1.9,Y-ky);knot=np.exp(-(kd/15)**2) if seed%3==0 else 0*X
    R=np.hypot(Y-cy+bend+ (np.sign(Y-ky)*np.exp(-(kd/34)**2)*13 if seed%3==0 else 0),dep)
    R=R+(fbm(X/90,Y/16,seed+5,3)-.5)*3.2
    p=R/6.4+ (fbm(R/40,R*0+3,seed+7,2)-.5)*2;fr=p-np.floor(p)
    late=S(.35,.92,fr)*S(1.,.94,fr)
    # pores: short dark scratches, all the same way, most of them where the tree woke up in spring
    P=np.zeros_like(X)
    for sc,(lx,ly) in enumerate([(26,1.05),(15,.8),(40,1.5)]):
        c=vn(X/lx+vn(Y/ly,Y*0,seed+31+sc)*9,Y/ly,seed+20+sc);P=np.maximum(P,S(.70,.86,c)*(.45+.55*S(.55,.05,fr)))
    ray=S(.70,.80,vn(X/34+5,Y/2.6,seed+40))*S(.45,.7,fbm(X/120,Y/40,seed+41,2))
    tone=fbm(X/210,Y/34,seed+50,4)
    fib=fbm(X/60,Y/1.1,seed+60,3)-.5
    l=.62-.30*late-.36*P+.12*ray+(tone-.5)*.42+fib*.24-.45*knot
    a=np.stack([np.interp(l,[0,.35,.7,1],[q[0],q[1],q[2],q[3]]) for q in dark],-1)
    h=-.55*P-.10*late+fib*.12+knot*.25
    ro=.40+.22*P+(tone-.5)*.16
    return a.astype(np.float32),h.astype(np.float32),ro.astype(np.float32)
OAK=[(.020,.085,.225,.38),(.009,.040,.112,.20),(.004,.016,.050,.095)]
WAL=[(.014,.052,.135,.235),(.007,.024,.066,.12),(.004,.012,.034,.062)]
A=np.zeros((H,W,3),np.float32);h=np.zeros((H,W),np.float32);ro=np.zeros((H,W),np.float32)
if KIND=='oak':
    cuts=[-60,96,262,404,566,716,880]
    for n in range(6):
        a,b=cuts[n],cuts[n+1];m=(y>=a)&(y<b)
        r=np.random.default_rng(90+n)
        aa,hh,rr=wood(x+r.uniform(-300,300),y-(a+b)/2,101+n*7,OAK)
        aa*=r.uniform(.82,1.12);cup=-((y-(a+b)/2)/((b-a)/2))**2*1.1
        e=np.minimum(y-a,b-y)+(fbm(x/26,y*0+n,300+n,3)-.5)*2.0
        gap=S(1.6,.5,e);ar=-np.exp(-(np.maximum(0,e-1)/2.6))*2.4
        hh=hh+cup+ar-gap*9;aa=aa*(1-.93*gap)[...,None]*(1-.35*np.exp(-np.maximum(0,e-1)/3.2))[...,None]
        A[m]=aa[m];h[m]=hh[m];ro[m]=rr[m]
else:
    # a walnut frame with a leather to write on let into it
    X0,Y0,X1,Y1,rad=198,96,W0-198,H0-122,16
    qx=np.abs(x-(X0+X1)/2)-(X1-X0)/2+rad;qy=np.abs(y-(Y0+Y1)/2)-(Y1-Y0)/2+rad
    sd=np.hypot(np.maximum(qx,0),np.maximum(qy,0))+np.minimum(np.maximum(qx,qy),0)-rad
    a1,h1,r1=wood(x,y-50,201,WAL);a2,h2,r2=wood(x,y-H0+70,208,WAL)
    a3,h3,r3=wood(y,x-140,211,WAL);a4,h4,r4=wood(y,x-W0+140,214,WAL)
    top=y<H0/2;left=x<W0/2
    dx=np.minimum(x-X0,X1-x);dy=np.minimum(y-Y0,Y1-y);mit=dx-dy   # mitred at the corners
    side=(mit<0)
    A=np.where(side[...,None],np.where(left[...,None],a3,a4),np.where(top[...,None],a1,a2));h=np.where(side,np.where(left,h3,h4),np.where(top,h1,h2));ro=np.where(side,np.where(left,r3,r4),np.where(top,r1,r2))
    j=S(1.1,.3,np.abs(mit)*.71)*(sd>0);A=A*(1-.8*j)[...,None];h=h-j*2
    # the leather
    cell=np.full_like(x,9);c2=np.full_like(x,9);u,v=x/3.1+fbm(x/30,y/30,5,2)*2,y/3.1+fbm(x/30,y/30,8,2)*2
    i,jj=np.floor(u).astype(int),np.floor(v).astype(int);rg=np.random.default_rng(3).random((256,256,2)).astype(np.float32)
    for dj in(-1,0,1):
        for di in(-1,0,1):
            q=rg[(jj+dj)&255,(i+di)&255];d=np.hypot(i+di+q[...,0]-u,jj+dj+q[...,1]-v);c2=np.where(d<cell,cell,np.minimum(c2,d));cell=np.minimum(cell,d)
    grain=S(0,.42,c2-cell);t=fbm(x/160,y/160,71,4);wear=np.exp(-(((x-560)/300)**2+((y-430)/210)**2))
    l=.62+.3*(t-.5)+.22*(grain-.6)+.24*wear*(fbm(x/24,y/24,75,4)-.35)
    G=np.stack([l*.020+.004*wear,l*.064+.006*wear,l*.044],-1)
    lh=grain*.85*(1-.45*wear)+(t-.5)*5
    inn=-sd
    line=lambda c,w:S(w+.5,w-.5,np.abs(inn-c))
    P=17.;s=np.where(side,y,x)
    cc=((s/P)%1-.5)*P;rr=inn-32
    curl=np.minimum(np.abs(np.hypot(cc,rr+1.5)-5.4),np.abs(np.hypot(np.abs(cc)-P/2,rr-2.5)-3.2));curl=np.where((np.abs(rr)<8.4),curl,9)
    dot=np.hypot(cc,rr+1.5)
    gold=np.maximum.reduce([line(19,1.1),line(45,1.1),line(48.5,.45),line(15.6,.45),S(1.3,.4,curl),S(2.0,1.1,dot)])
    gold*=(inn>10)*(.35+.65*S(.36,.55,fbm(x/7,y/7,81,4)+.18*(1-wear)))
    lea=S(-.4,.6,inn)[...,None]
    A=A*(1-lea)+(G*(1-gold[...,None])+gold[...,None]*np.array([.42,.27,.085]))*lea
    h=np.where(inn>0,lh-1.6-gold*1.0,h);h=h-2.6*np.exp(-(sd/1.5)**2);A=A*(1-.8*np.exp(-(sd/1.4)**2))[...,None]
    # a bead of walnut round it
    b=np.sqrt(np.clip(1-((sd-6)/4.5)**2,0,1));h=h+b*3.2
    ro=np.where(inn>0,.50-.10*wear-gold*.16+.1*(1-grain),ro)
    METAL=gold*(inn>0)
if KIND=='oak':
    METAL=0*x;wear=np.exp(-(((x-560)/330)**2+((y-430)/220)**2))
# things that have happened to it
rg=np.random.default_rng(9)
sc=np.zeros((H,W),np.float32)
for n in range(150):
    p=rg.random(2)*[W0,H0];a=rg.normal(0,.5)+(rg.random()<.3)*1.2;l=rg.exponential(46);q=p+l*np.array([np.cos(a),np.sin(a)]);c=(p+q)/2+rg.normal(0,l*.05,2)
    pts=np.array([(1-t)**2*p+2*t*(1-t)*c+t*t*q for t in np.linspace(0,1,14)])*K
    cv2.polylines(sc,[np.round(pts*16).astype(np.int32)],False,float(rg.uniform(.2,1)),1,cv2.LINE_AA,4)
h-=sc*(.5 if KIND=='oak' else .3);A*=(1-.12*sc)[...,None]
if KIND=='oak':
    for (cx,cy,r0,am) in [(206,250,37,.5),(222,262,37,.3)]:       # somebody never used a saucer
        an=np.arctan2(y-cy,x-cx);d=np.abs(np.hypot(x-cx,y-cy)-r0);rn=np.exp(-(d/1.7)**2)*S(.3,.6,fbm(np.cos(an)*2+9,np.sin(an)*2+r0,77,3));A*=(1-am*rn)[...,None]
    for (cx,cy,r0) in [(884,560,16),(912,586,5),(866,592,3)]:       # and somebody's knocked the ink over
        d=np.hypot(x-cx,(y-cy)*1.15)+(fbm(x/9,y/9,61,4)-.5)*15;m=S(r0+1.5,r0-1.5,d);A=A*(1-.86*m)[...,None]+np.array([.004,.004,.010])*(m*.86)[...,None];ro-=.08*m
# light it
h=cv2.GaussianBlur(h.astype(np.float32),(0,0),.55*K)
gx=cv2.Sobel(h,cv2.CV_32F,1,0,scale=1/8)*K;gy=cv2.Sobel(h,cv2.CV_32F,0,1,scale=1/8)*K
n=np.stack([-gx*.95,-gy*.95,np.ones_like(h)],-1);n/=np.linalg.norm(n,axis=-1,keepdims=True)
V=np.stack([(W0/2-x)*.12,(H0*1.9-y)*.75,np.full_like(x,1250)],-1);V/=np.linalg.norm(V,axis=-1,keepdims=True)
out=np.zeros((H,W,3),np.float32)
ao=np.exp(-np.maximum(0,cv2.GaussianBlur(h,(0,0),5*K)-h)*.10)
def light(P,col,size):
    global out
    L=np.stack([P[0]-x,P[1]-y,np.full_like(x,P[2])],-1);D=np.linalg.norm(L,axis=-1);L/=D[...,None]
    nl=sat((n*L).sum(-1));Hh=L+V;Hh/=np.linalg.norm(Hh,axis=-1,keepdims=True);nh=sat((n*Hh).sum(-1));vh=sat((V*Hh).sum(-1));nv=sat((n*V).sum(-1))+.05
    a=np.clip(ro**2+size,.02,1);a2=a*a;Dg=a2/(np.pi*((nh*nh*(a2-1)+1)**2));F0=.04*(1-METAL)[...,None]+A*METAL[...,None]*1.6;F=F0+(1-F0)*((1-vh)**5)[...,None]
    k=a/2;Gg=1/((nl*(1-k)+k)*(nv*(1-k)+k)*4)
    e=((P[2]/D)**2)[...,None]*np.array(col)
    out+=e*nl[...,None]*(A*(1-METAL*.9)[...,None]/np.pi*3.14+F*(Dg*Gg)[...,None]*ao[...,None])
light((430,40,400),(4.4,3.15,1.95),.05)       # the lamp
light((880,-260,380),(.28,.40,.66),.10)       # what's coming in at the window
out+=A*np.array([.10,.09,.10])*ao[...,None]
out*=ao[...,None]
c=out*(.20 if KIND=='oak' else .40);c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);c=np.power(sat(c),1/2.2)
# only as much of it as the lamp gets to
d=np.hypot((x-W0*.5)/(W0*.455),(y-H0*.455)/(H0*.475))
al=S(1.,.42,d+(fbm(x/170,y/170,99,2)-.5)*.10)
im=np.dstack([c,al]);im+=(np.random.default_rng(1).random((H,W,1))-.5)/255
Image.fromarray((sat(im)*255+.5).astype(np.uint8),'RGBA').save(f'{KIND}.png')
