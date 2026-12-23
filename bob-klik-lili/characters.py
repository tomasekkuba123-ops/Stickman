"""Bob (hamster), Klik (crab), Lili (frog). Units: cm as on the production sheets, front = -Y, up = +Z.
build(name) returns a root empty scaled so that 1 Blender unit = 50 cm."""
import bpy, numpy as np, math
from mathutils import Vector as V
from skimage.measure import marching_cubes
from scipy.spatial import cKDTree
from scipy.sparse import coo_matrix, diags
from scipy.ndimage import map_coordinates
pi=math.pi
A=lambda *a:np.array(a,float)
def srgb(r,g,b): c=A(r,g,b)/255; return np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4)
# ---------- signed distance helpers (P: ...x3)
def ell(P,c,r):
    q=P-A(*c); r=A(*r); k0=np.linalg.norm(q/r,axis=-1); k1=np.linalg.norm(q/r**2,axis=-1)+1e-9; return k0*(k0-1)/k1
def capsule(P,a,b,ra,rb=None):
    a,b=A(*a),A(*b); rb=ra if rb is None else rb; ab=b-a; h=np.clip(((P-a)@ab)/(ab@ab),0,1)
    return np.linalg.norm(P-a-h[...,None]*ab,axis=-1)-(ra+(rb-ra)*h)
def rbox(P,c,s,r): q=np.abs(P-A(*c))-A(*s)/2+r; return np.linalg.norm(np.maximum(q,0),axis=-1)+np.minimum(q.max(-1),0)-r
def su(k,*d):
    o=d[0]
    for e in d[1:]: h=np.maximum(k-np.abs(o-e),0)/k; o=np.minimum(o,e)-h*h*k/4
    return o
def smax(a,b,k): return -su(k,-a,-b)
def sst(a,b,x): x=np.clip((x-a)/(b-a),0,1); return x*x*(3-2*x)
def mix(a,b,k): return a+(b-a)*np.asarray(k)[...,None]
# ---------- materials
def mat(n,c=None,rough=.45,metal=0,coat=0,bump=0,bs=1.,alpha=1):
    if n in bpy.data.materials: return bpy.data.materials[n]
    m=bpy.data.materials.new(n); m.use_nodes=True; t=m.node_tree; p=t.nodes['Principled BSDF']; I=p.inputs
    I['Roughness'].default_value=rough; I['Metallic'].default_value=metal; I['Coat Weight'].default_value=coat; I['Alpha'].default_value=alpha
    if c is None:
        a=t.nodes.new('ShaderNodeVertexColor'); a.layer_name='Col'; t.links.new(a.outputs[0],I['Base Color'])
    else: I['Base Color'].default_value=(*c,1)
    if bump:
        n_=t.nodes.new('ShaderNodeTexNoise'); n_.inputs['Scale'].default_value=bs; b=t.nodes.new('ShaderNodeBump'); b.inputs['Strength'].default_value=bump; b.inputs['Distance'].default_value=.01
        o=t.nodes.new('ShaderNodeTexCoord'); t.links.new(o.outputs['Object'],n_.inputs['Vector']); t.links.new(n_.outputs[0],b.inputs['Height']); t.links.new(b.outputs[0],I['Normal'])
    return m
def put(name,vs,fs,m,par,cols=None,smooth=True):
    me=bpy.data.meshes.new(name); me.from_pydata([tuple(v) for v in vs],[],[tuple(int(i) for i in f) for f in fs]); me.materials.append(m)
    if smooth: me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    if cols is not None:
        at=me.color_attributes.new('Col','FLOAT_COLOR','POINT'); at.data.foreach_set('color',np.c_[cols,np.ones(len(cols))].ravel())
    o=bpy.data.objects.new(name,me); bpy.context.scene.collection.objects.link(o); o.parent=par; return o
def lap(F,n,x,it):   # smooth a per-vertex value over the mesh
    i=np.r_[F[:,0],F[:,1],F[:,2]]; j=np.r_[F[:,1],F[:,2],F[:,0]]; W=coo_matrix((np.ones(2*len(i)),(np.r_[i,j],np.r_[j,i])),(n,n)).tocsr(); W=diags(1/np.maximum(np.asarray(W.sum(1)).ravel(),1))@W
    for _ in range(it): x=.4*x+.6*(W@x)
    return x
def part(name,f,lo,hi,step,m,par,col=None,facet=0,cells=300,seed=1,fmask=None):
    ax=[np.arange(l,h+step,step) for l,h in zip(lo,hi)]; P=np.stack(np.meshgrid(*ax,indexing='ij'),-1)
    D=f(P).astype(np.float32); v,F,_,_=marching_cubes(D,0); G=np.gradient(D,step)
    N=np.stack([map_coordinates(g,v.T,order=1) for g in G],-1); N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-9
    v=v*step+A(*lo); tint=np.ones(len(v))
    if facet:   # planar facets: snap the surface to the lowest nearby tangent plane
        rng=np.random.default_rng(seed); s=[rng.integers(len(v))]; C=v[rng.choice(len(v),min(len(v),12000),False)]; dd=np.linalg.norm(C-v[s[0]],axis=1); pts=[v[s[0]]]
        for _ in range(cells): i=dd.argmax(); pts.append(C[i]); dd=np.minimum(dd,np.linalg.norm(C-C[i],axis=1))
        tr=cKDTree(v); idx=tr.query(np.array(pts))[1]; sp,sn=v[idx],N[idx]; dist,k=cKDTree(sp).query(v,k=7)
        den=(sn[k]*N[:,None]).sum(-1); h=((sp[k]-v[:,None])*sn[k]).sum(-1)/np.maximum(den,.2); h[den<.55]=9e9
        j=h.argmin(1); h=np.take_along_axis(h,j[:,None],1)[:,0]; h=np.where((h>0)&(h<1.6),h,0); h=lap(F,len(v),h,5)
        w=facet if fmask is None else facet*fmask(v,N); ti=rng.uniform(-1,1,len(sp))[np.take_along_axis(k,j[:,None],1)[:,0]]
        v=v+N*(h*w)[:,None]; tint=1+.07*ti*(w/max(facet,1e-6))
    cols=None if col is None else np.clip(lap(F,len(v),np.array(np.broadcast_to(col(v,N),v.shape)),2)*lap(F,len(v),tint,2)[:,None],0,1)
    return put(name,v,F[:,::-1] if np.mean((np.cross(v[F[:,1]]-v[F[:,0]],v[F[:,2]]-v[F[:,0]])*N[F[:,0]]).sum(1))<0 else F,m,par,cols)
def ball(name,c,r,m,par,nu=32,nv=20,rot=None):
    r=(r,)*3 if np.isscalar(r) else r; vs=[(r[0]*math.sin(pi*i/nv)*math.cos(2*pi*j/nu),r[1]*math.sin(pi*i/nv)*math.sin(2*pi*j/nu),r[2]*math.cos(pi*i/nv)) for i in range(nv+1) for j in range(nu)]
    fs=[(i*nu+j,(i+1)*nu+j,(i+1)*nu+(j+1)%nu,i*nu+(j+1)%nu) for i in range(nv) for j in range(nu)]
    o=put(name,vs,fs,m,par); o.location=c
    if rot: o.rotation_euler=rot
    return o
def disc(name,c,R,ang,m,par,d,n=40,N=10):   # cap of a sphere of radius R, looking along d
    vs=[];fs=[]
    for i in range(N+1):
        a=max(ang*i/N,1e-3); vs+=[(R*math.sin(a)*math.cos(2*pi*j/n),R*math.sin(a)*math.sin(2*pi*j/n),R*math.cos(a)) for j in range(n)]
    for i in range(N):
        for j in range(n): fs.append((i*n+j,(i+1)*n+j,(i+1)*n+(j+1)%n,i*n+(j+1)%n))
    o=put(name,vs,fs,m,par); o.location=c; o.rotation_mode='QUATERNION'; o.rotation_quaternion=V(d).to_track_quat('Z','Y'); return o
def pipe(name,pts,r,m,par,closed=False):
    cu=bpy.data.curves.new(name,'CURVE'); cu.dimensions='3D'; cu.bevel_depth=r; cu.bevel_resolution=5; cu.use_fill_caps=True
    s=cu.splines.new('NURBS' if not closed else 'POLY'); s.points.add(len(pts)-1)
    for q,p in zip(s.points,pts): q.co=(*p,1)
    if closed: s.use_cyclic_u=True
    else: s.use_endpoint_u=True; s.order_u=min(4,len(pts))
    s.use_smooth=True; cu.materials.append(m); o=bpy.data.objects.new(name,cu); bpy.context.scene.collection.objects.link(o); o.parent=par; return o
def block(name,c,s,r,m,par,rot=(0,0,0)):
    x,y,z=[q/2 for q in s]; o=put(name,[(a*x,b*y,d*z) for a in(-1,1) for b in(-1,1) for d in(-1,1)],[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)],m,par)
    b=o.modifiers.new('b','BEVEL'); b.width=r; b.segments=4; b.limit_method='NONE'; o.location=c; o.rotation_euler=rot; return o
def surf(f,x,z,y0=-45):    # y of the front surface at (x,z)
    ys=np.arange(y0,20,.1); d=f(np.stack([np.full_like(ys,x),ys,np.full_like(ys,z)],-1)); return ys[np.argmax(d<0)]
def eye(n,c,r,white,par,d=(0,-1,0),iris=None,ia=.75,pa=.5,look=None):
    ball(n+'_ball',c,r,white,par); d=V(d).normalized()
    if iris: disc(n+'_iris',c,r*1.012,ia,iris,par,d)
    disc(n+'_pupil',c,r*1.024,pa,PUP(),par,d); g=(d+V((-.22,0,.3))).normalized(); disc(n+'_glint',c,r*1.04,.13,mat('Glint',(1,1,1),.2),par,g)
PUP=lambda:mat('Pupil',(.006,.005,.005),.06,coat=1); WHITE=lambda:mat('EyeWhite',(.9,.9,.88),.12,coat=1); TOOTH=lambda:mat('Tooth',(.88,.86,.78),.25,coat=.5)
TONG=lambda:mat('Tongue',(.62,.1,.11),.4); METAL=lambda:mat('Buckle',(.4,.41,.43),.32,1); LEA=lambda:mat('Leather',srgb(133,78,44),.5,bump=.35,bs=1.2); LEAD=lambda:mat('LeatherDark',srgb(92,50,28),.55)
def root(name):
    o=bpy.data.objects.new(name,None); bpy.context.scene.collection.objects.link(o); o.scale=(.02,)*3; return o
def buckle(n,c,s,par,rot=(0,0,0),t=.55):
    w,h=s[0]/2,s[1]/2; e=bpy.data.objects.new(n,None); bpy.context.scene.collection.objects.link(e); e.parent=par; e.location=c; e.rotation_euler=rot
    for i,(p,q) in enumerate([((0,0,h),(s[0]+t*2,t*2,t*2)),((0,0,-h),(s[0]+t*2,t*2,t*2)),((w,0,0),(t*2,t*2,s[1])),((-w,0,0),(t*2,t*2,s[1])),((0,-.2,0),(s[0],t*1.2,t*1.2))]): block(f'{n}{i}',p,q,t*.5,METAL(),e)

def bob(step=.45):
    R=root('Bob'); FUR=srgb(196,128,58); CR=srgb(238,222,190); PK=srgb(232,164,152)
    torso=lambda P:su(9,ell(P,(0,0,20.5),(23,20,17.5)),ell(P,(0,1,35),(18.5,15.5,12)))
    head=lambda P:su(5,ell(P,(0,1,55),(22,20,17)),ell(P,(-13.5,-6,49),(12.5,12,10.5)),ell(P,(13.5,-6,49),(12.5,12,10.5)),ell(P,(0,-14.5,51.5),(9.5,8,6.5)))
    mouthv=lambda P:smax(smax(ell(P,(0,-21,51.5),(9.3,9,9.2)),P[...,2]-(50.6+.035*P[...,0]**2),1.),-(P[...,2]-41.5),1.)
    def f(P):
        X=P.copy(); X[...,0]=np.abs(X[...,0])
        arm=su(3,capsule(X,(17.5,0,37.5),(24.5,-1,30.5),6.3,5.2),capsule(X,(24.5,-1,30.5),(29,-3,26.5),5.2,3.4)); leg=ell(X,(12.5,0,6.5),(8.6,9,7))
        d=su(4,torso(P),leg); d=su(3.5,d,head(P)); d=su(2.2,d,arm); d=su(2,d,ell(P,(0,20.5,14),(4.2,5,4.2)))
        n=.10*np.sin(P[...,0]*.9+2*np.sin(P[...,2]*.35))*np.sin(P[...,2]*.55+P[...,1]*.6)
        return smax(d+n,-mouthv(P),.7)
    def col(v,N):
        x,y,z=v.T; ax=np.abs(x); jag=1.1*np.sin(z*1.35)+.8*np.sin(z*2.9+1)
        belly=(y<-3)&(ax<11.5*np.sqrt(np.clip(1-((z-20)/21.5)**2,0,1))+jag*.9+2.0*(z>28))&(z<44)
        ch=(y<-5+1.0*np.sin(z*1.5))&(z<58.5-.16*ax+.6*np.sin(ax*1.3)-6*np.exp(-((ax-10)/5.5)**2)*0)&(z>39.5)
        st=(y<-6)&(ax<1.7+.16*(z-56))&(z>54)
        c=np.where((belly|ch)[:,None],CR,FUR*(1+.10*np.sin(x*.7+z*.4)*np.sin(z*.9-y*.5))[:,None]); c=np.where((st&~ch)[:,None],mix(FUR*1.0,CR,np.full(len(v),.45)),c)
        rim=(mouthv(v)<.35)&(y<-3); c=np.where(rim[:,None],srgb(70,16,14),c); return c
    part('Bob_body',f,(-36,-27,-1),(36,28,76),step,mat('BobFur',None,.62,coat=.08,bump=.25,bs=.9),R,col,.75,620,fmask=lambda v,N:.25+.75*(mouthv(v)>2.5))
    ys=surf(head,0,46); ball('Bob_tongue',(0,-14.8,44.3),(5.2,6,2.4),TONG(),R)
    for s in(-1,1): block(f'Bob_tooth{s}',(s*1.75,surf(head,0,50)+1.1,48.3),(3.3,1.6,4.8),.75,TOOTH(),R)
    ball('Bob_nose',(0,surf(head,0,55.5)+.3,56),(2.9,2,1.9),mat('PinkNose',srgb(226,140,130),.3,coat=.6),R)
    for s in(-1,1): eye(f'Bob_eye{s}',(s*9.6,surf(head,s*9.6,60)+3.0,60.3),4.6,WHITE(),R,(s*.12,-1,.02),mat('BrownIris',srgb(92,48,22),.15,coat=1),.86,.6)
    def hf(P):
        X=P.copy(); X[...,0]=np.abs(X[...,0]); d=[ell(P,(33,-6,24.5),(.1,.1,.1))*0+99]
        d=[ell(X,(30,-3.4,25),(3.6,3,4))]+[capsule(X,(30.5+a,-4.5+b,24),(31.8+a*1.7,-5.6+b*1.7,20.3),1.35,1.05) for a,b in((-1.8,-.8),(0,-1.2),(1.6,0))]+[capsule(X,(28.5,-5,25),(27.6,-7,22.8),1.2,1)]
        ft=su(1.2,ell(X,(13.2,-4,1.9),(6.6,9,2.6)),*[ell(X,(13.2+a,-12.3+abs(a)*.25,1.6),(2.2,3.2,1.8)) for a in(-4,0,4)]); return np.maximum(np.minimum(su(.8,*d),ft),-P[...,2])
    part('Bob_paws',hf,(-37,-18,-.5),(37,8,31),.4,mat('Paw',srgb(228,158,144),.5),R)
    # helmet (own frame: brim plane z=0, tilted back)
    H=bpy.data.objects.new('Bob_helmet',None); bpy.context.scene.collection.objects.link(H); H.parent=R; H.location=(0,1.5,64.3); H.rotation_euler=(math.radians(-10.5),0,0)
    def hel(P):
        r=(21.6,21.5,24.2); dome=ell(P,(0,0,0),r); q=(P[...,0]/24)**2+((P[...,1]+3.4)/27.5)**2; brim=smax((np.sqrt(q)-1)*24,np.abs(P[...,2]-.4-.004*P[...,0]**2*0)-1.0,1.2)
        rid=np.maximum(dome-1.3,np.minimum(np.abs(P[...,0])-3.1,np.abs(np.abs(P[...,0])-6.2)-1.0)); band=np.maximum(dome-.7,np.abs(P[...,2]-1.8)-1.6)
        an=np.arctan2(P[...,0],-P[...,1]); tb=np.min([np.abs((an-a+pi)%(2*pi)-pi) for a in(.95,-.95,1.75,-1.75,2.55,-2.55)],0)*21; tab=np.maximum(dome-1.7,np.maximum(tb-3,np.abs(P[...,2]-4.3)-2.5))
        d=su(.8,dome,rid,band,tab); d=np.maximum(d,-P[...,2]); d=np.maximum(d,-ell(P,(0,0,-1),(19.6,19.6,21))); return su(1.0,d,smax(brim,-(np.sqrt((P[...,0]/19.8)**2+(P[...,1]/19.6)**2)-1)*19.6,.3))
    part('Bob_helmet_shell',hel,(-26,-33,-2),(26,26,27),.4,mat('Helmet',srgb(250,205,30),.22,coat=.7),H,None)
    zS=lambda x:32.8+.40*x
    belt=lambda P:smax(np.abs(torso(P)-.5)-.75,np.abs(P[...,2]-18.8)-2.7,.6)
    sash=lambda P:np.maximum(smax(np.abs(su(4,torso(P))-.55)-.75,np.abs(P[...,2]-zS(P[...,0]))/1.08-2.0,.6),21-P[...,2])
    part('Bob_belt',belt,(-26,-23,14),(26,23,24),.35,LEA(),R); part('Bob_sash',sash,(-26,-23,19),(26,23,48),.35,LEA(),R)
    by=surf(torso,0,18.8); block('Bob_belt_plate',(0,by-1.7,18.8),(8.6,1.6,6.4),.7,METAL(),R,(math.radians(-1),0,0)); x=5.6; buckle('Bob_buckle',(x,surf(torso,x,zS(x))-1.6,zS(x)),(5.4,5.2),R,(math.radians(-14),-math.atan(.4),.18))
    block('Bob_loop',(10.6,surf(torso,10.6,18.8)-1.2,18.8),(2,1.2,6.4),.5,LEAD(),R,(0,0,.45))
    e=bpy.data.objects.new('Bob_pouch',None); bpy.context.scene.collection.objects.link(e); e.parent=R; e.location=(-21,-9.5,18.5); e.rotation_euler=(0,0,-1.0)
    block('p1',(0,0,0),(8.6,5.4,11.5),1.4,LEA(),e); block('p2',(0,-.5,2.9),(9.3,6,6),1.2,LEAD(),e); ball('p3',(0,-3.6,.9),(.9,.6,.9),METAL(),e); return R

def klik(step=.45):
    R=root('Klik'); RED=srgb(222,52,36); TAN=srgb(212,160,104); m=mat('CrabShell',None,.3,coat=.45)
    n=A(0,.62,.785); n/=np.linalg.norm(n); pl=lambda P:(P-A(0,-1.5,30.5))@n
    core=lambda P:su(3,ell(P,(0,0,26),(20.3,16,15)),ell(P,(0,-3,29),(19,13.5,10.5)))
    mv=lambda P:smax(ell(P,(0,-17,33.2),(9.4,9,8.6)),P[...,2]-(33.8+.012*P[...,0]**2),1.)
    seeds=[A(0,1,43)]+[A(12.5*math.cos(a),4+0*1+9.5*math.sin(a)*.62,33.5-9.5*math.sin(a)*.75+3) for a in np.arange(6)*pi/3]
    seeds=[A(0,10,38)]+[A(11.5*math.cos(a),10-8.5*math.sin(a),37+10*math.sin(a)*.9) for a in np.arange(6)*pi/3+pi/6]
    def f(P):
        c=core(P); shell=np.maximum(c-1.3,-pl(P)); D=np.sort(np.stack([np.linalg.norm(P-s,axis=-1) for s in seeds]),0); gr=(D[1]-D[0]); shell=shell+.8*(1-sst(0,1.5,gr))*(pl(P)>2.5)
        ringd=np.maximum(np.abs(c-1.2)-1.7,np.abs(pl(P)-.6)-1.5); rim2=(pl(P)>2.0)*0
        d=su(1.0,su(.6,c,shell),ringd); bel=np.maximum(ell(P,(0,-1.6,21),(17,15.8,12.5)),np.sqrt((P[...,0]/9.2)**2+((P[...,2]-11.5)/10.5)**2)*9-9); d=su(.4,d,np.maximum(bel-.3,P[...,1]+4)); return smax(d,-mv(P),.7)
    def col(v,N):
        x,y,z=v.T; tan=(np.sqrt((x/9.0)**2+((z-11.5)/10.2)**2)<1)&(y<2); under=(z<14.2)&(np.abs(x)<9+.0*y)
        c=np.where((tan|under)[:,None],TAN,RED*(.82+.3*sst(14,42,z))[:,None]); return np.where(((mv(v)<.3)&(y<-4))[:,None],srgb(66,12,14),c)
    part('Klik_body',f,(-24,-20,9),(24,21,46),step,m,R,col,.8,210,fmask=lambda v,N:1.*(mv(v)>2.2)*np.where((pl(v)>-2)&(pl(v)<3),.15,1))
    ball('Klik_tongue',(0,-10.8,26.6),(6,5,2.2),TONG(),R)
    for s in(-1,1):
        block(f'Klik_tooth{s}',(s*2.55,surf(core,0,32.5)+1.3,31.9),(4.7,1.7,3.4),.8,TOOTH(),R)
        def st(P,s=s): return su(1.5,capsule(P,(s*5.6,-6,38),(s*8.4,-7,48),2.6,1.75),np.linalg.norm(P-A(s*9,-7,51.6),axis=-1)-6.7)
        part(f'Klik_stalk{s}',st,(-17,-15,36),(17,1,60),.35,m,R,lambda v,N:RED[None]); eye(f'Klik_eye{s}',(s*9,-8.7,51.6),5.9,WHITE(),R,(-s*.02,-1,-.01),None,pa=.52)
    fac=lambda nme,g,lo,hi,c,cells,ft=.85,mm=m:part(nme,g,lo,hi,.35,mm,R,(lambda v,N:(c*(.85+.012*(v[:,2]-20)).clip(.7,1.25)[:,None])),ft,cells)
    seg=lambda *q:(lambda P:np.min([capsule(P,*e) for e in q],0))
    fac('Klik_armL',seg(((-18,-1,29.5),(-24.5,-1.5,31),3.4,3.0),((-25.3,-1.5,31.5),(-29,-2,37),3.4,3.0)),(-34,-7,24),(-14,4,42),RED,60)
    fac('Klik_armR',seg(((18,-1,29.5),(23.5,-1.5,31),3.4,3.0),((24.4,-1.5,31.4),(28.2,-2,36.5),3.3,2.9)),(14,-7,24),(33,4,42),RED,60)
    def claw(P):
        b=ell(P,(-31.2,-2,47.5),(7.6,5.6,10)); big=su(2.5,capsule(P,(-34.5,-2,51),(-33,-2,59),5.2,3.4),capsule(P,(-33,-2,59),(-27.2,-2,63.4),3.4,.7)); sm=su(1.5,capsule(P,(-26.3,-2,47),(-22.6,-2,53),3.3,2.6),capsule(P,(-22.6,-2,53),(-23.6,-2,59.3),2.6,.6))
        d=su(3,b,big); d=su(1.2,d,sm); gap=su(1.5,capsule(P,(-28.2,-2,52.5),(-26.8,-2,59.5),.5,2.2)); 
        for i in range(2): gap=np.minimum(gap,np.linalg.norm((P-A(-28.9+i*.4,-2,54.5+i*2.4))*A(1,.35,1),axis=-1)-.9)
        return smax(d,-(gap*1.+np.abs(P[...,1]+2)*.0),.5)
    fac('Klik_claw',claw,(-42,-9,35),(-18,5,66),RED,110)
    Y=srgb(250,196,24); G=mat('Glove',None,.28,coat=.6)
    def glove(P):
        fist=su(4,ell(P,(31.3,-2,50.5),(8.8,7.6,8)),ell(P,(30.5,-3.5,46),(7.6,6.8,6.5))); th=su(2,capsule(P,(25,-4,44.5),(23.3,-5.6,50),2.9,3.1),capsule(P,(23.3,-5.6,50),(26,-7.4,52.2),3.1,2.5)); d=su(.7,fist,th)
        cr=np.abs((P[...,2]-48.6)-.12*(P[...,0]-31))/1.; d=d+.55*np.exp(-(cr/.55)**2)*(P[...,1]<-4)*(P[...,0]>26.5)
        ax=A(.10,0,1); ax/=np.linalg.norm(ax); q=P-A(28.8,-2,37); h=q@ax; rr=np.linalg.norm(q-h[...,None]*ax,axis=-1); cuff=smax(rr-6.0-.06*h,np.abs(h)-3.6,1.2); lip=su(.1,np.sqrt((rr-6.1)**2+(h+2.7)**2)-1.0); return su(.8,d,su(.5,cuff,lip))
    fac('Klik_glove',glove,(18,-14,31),(43,8,61),Y,150,0,G); pipe('Klik_glove_seam',[(28.6+6.35*math.sin(t),-2-6.35*math.cos(t),40.9) for t in np.linspace(0,2*pi,41)[:-1]],.22,mat('Seam',srgb(190,135,10),.5),R,True)
    for s in(-1,1):
        for i,(yb,ye,xk,xt) in enumerate(((-10,-13,21.5,21.3),(0,0,27.5,30.5),(9.5,12.5,25.5,27.5))):
            q=[((s*13,yb*.8,16),(s*(xk-5.3),ye*.9,17.6),3.2,2.9),((s*(xk-3.4),ye*.95,17.7),(s*(xk+.6),ye,14.6),3.0,2.6),((s*(xk+1.2),ye,11.6),(s*xt,ye*1.02,1.0),2.5,.75)]
            fac(f'Klik_leg{s}_{i}',seg(*q),(min(s*10,s*36),min(yb,ye)-5,-.5),(max(s*10,s*36),max(yb,ye)+5,22),RED,70)
    return R

def lili(step=.45):
    R=root('Lili'); G=srgb(116,180,50); PA=srgb(206,216,130); m=mat('FrogSkin',None,.33,coat=.45,bump=.18,bs=.8)
    torso=lambda P:su(9,ell(P,(0,0,38),(17,14.5,15.5)),ell(P,(0,1,53),(13.5,11.5,13)))
    def head(P):
        X=P.copy(); X[...,0]=np.abs(X[...,0]); d=su(7,ell(P,(0,-1,81),(26.5,17.5,16.5)),ell(P,(0,-10,78),(22,17,8.2)),ell(P,(0,-6,71),(22.5,16.5,11)))
        return su(4,d,ell(X,(14.6,-2.5,93.5),(10.4,11,11)))
    top=lambda x:77.0+.0045*x**2; bot=lambda x:65.8+.0265*x**2
    mv=lambda P:smax(smax((P[...,2]-top(P[...,0]))*.95,(bot(P[...,0])-P[...,2])*.8,1.2),smax(P[...,1]+7,np.abs(P[...,0])-23,2),1.5)
    def f(P):
        X=P.copy(); X[...,0]=np.abs(X[...,0]); d=su(6,torso(P),head(P))
        arm=su(3,capsule(X,(12.5,1,57),(22.5,1,43),4.6,4.1),capsule(X,(22.5,1,43),(29,-2.5,30.5),4.4,2.9),ell(X,(29.6,-3.2,28.6),(3.8,3,4)))
        fing=[su(.8,capsule(X,(29.6+a,-3.5+b,27),(30.2+a*1.9,-5+b*2,20.5+h),1.5,1.15),np.linalg.norm(X-A(30.2+a*2,-5.1+b*2,19.8+h),axis=-1)-1.75) for a,b,h in((-1.8,-.8,.6),(.2,0,-.8),(2,.7,.4))]+[su(.8,capsule(X,(27.6,-4.6,29),(24.4,-7,25.6),1.5,1.1),np.linalg.norm(X-A(24,-7.3,25),axis=-1)-1.7)]
        leg=su(4,capsule(X,(9.5,0,28),(13.6,-3,16.5),7.3,5.2),capsule(X,(13.6,-3,16.5),(15.8,1.5,5),5.2,4)); foot=su(3,capsule(X,(16,1.5,3.4),(18.5,-7,2.4),3.6,2.7),*[su(1,capsule(X,(18,-5,2.2),(18.2+a,-14+b,1.7),2.4,1.5),np.linalg.norm(X-A(18.3+a*1.05,-15+b,2.1),axis=-1)-2.35) for a,b in((-7.5,2.2),(0,-1),(7.8,2.5))])
        d=su(3,d,arm); d=su(1.6,d,*fing); d=su(4,d,leg); d=su(2,d,foot); d=np.maximum(d,-P[...,2]); return smax(d,-mv(P),1.3)
    def col(v,N):
        x,y,z=v.T; ax=np.abs(x); w=np.interp(z,[23,27,38,50,58,64],[0,7,13,9.5,9.5,16]); k=sst(1.0,-1.0,ax-w)*sst(0,-3,y)*(z<64)*(N[:,1]<.25)
        jaw=(z>=59)&(z<bot(x)+1.2)&(y<-1.5-.0*z)&(ax<25); k=np.maximum(k,jaw*sst(-1,-5,y)*sst(59,63,z)); k=np.where((z<27)&(ax>8),0,k)
        c=mix(G*(.88+.2*sst(20,95,z))[:,None],PA,k); rng=np.random.default_rng(4)
        for _ in range(26):
            p=A(rng.uniform(-24,24),rng.uniform(4,18),rng.uniform(72,102)); r=rng.uniform(.8,2.2); c=mix(c,G*.62,.75*sst(r+.5,r-.3,np.linalg.norm(v-p,axis=1)))
        ins=(mv(v)<.12)&(y<-2.5)&(z<top(x)+.6); return np.where(ins[:,None],srgb(96,18,20),c)
    part('Lili_body',f,(-37,-29,-.6),(37,22,107),step,m,R,col)
    ball('Lili_tongue',(0,-9.5,67.6),(10,6.5,2.6),TONG(),R)
    hd=lambda P:su(6,torso(P),head(P))
    for i,x in enumerate((-10.4,-5.2,0,5.2,10.4)):
        a=math.atan(x*.045); block(f'Lili_tu{i}',(x,surf(hd,x,78.5)+2.6,top(x)-.7),(4.9,2.6,4.2),1.2,TOOTH(),R,(0,0,a)); block(f'Lili_tl{i}',(x,surf(hd,x,bot(x)-.5)+2.3,bot(x)+1.7),(4.9,2.6,4.0),1.2,TOOTH(),R,(0,-2*.0265*x*.8,a))
    YE=mat('FrogEye',srgb(246,196,36),.12,coat=1); FR=mat('Glasses',srgb(92,52,34),.25,coat=.6)
    for s in(-1,1):
        eye(f'Lili_eye{s}',(s*15,-7.2,93.6),9.0,YE,R,(-s*.10,-1,-.03),None,pa=.42)
        ball(f'Lili_nostril{s}',(s*3.4,surf(hd,s*3.4,85)+.15,85),(.75,.5,.55),mat('Nostril',srgb(40,70,16),.6),R)
        c=(s*15.6,-20,93.5); pipe(f'Lili_rim{s}',[(c[0]+11*math.cos(t),c[1]-.5+.36*11*math.sin(t),c[2]+1+11*math.sin(t)) for t in np.linspace(0,2*pi,65)[:-1]],1.25,FR,R,True)
        pipe(f'Lili_temple{s}',[(s*27.6,-20.2,94.5),(s*28.6,-12,94),(s*27.6,-2,92.5),(s*26.6,5,90.5),(s*25.6,9,86.5)],1.15,FR,R); block(f'Lili_hinge{s}',(s*27.4,-20.4,94.5),(3,2.4,3),.6,FR,R)
    pipe('Lili_bridge',[(-5,-19.9,96),(-2.4,-19.9,98),(2.4,-19.9,98),(5,-19.9,96)],1.2,FR,R)
    BP=mat('Backpack',srgb(150,88,50),.5,bump=.4,bs=.9)
    bag=lambda P:su(2,rbox(P,(0,20.5,46.5),(24,11,27),4.5),ell(P,(0,20.5,41),(12.5,7.5,10))); part('Lili_bag',bag,(-15,12,30),(15,31,64),.4,BP,R)
    flap=lambda P:np.maximum(np.abs(bag(P)-.7)-.6,np.maximum(np.sqrt((P[...,0]/12.5)**2+((P[...,2]-60)/12.5)**2)*12-12,17-P[...,1])); part('Lili_flap',flap,(-16,13,45),(16,31,64),.35,BP,R)
    block('Lili_pocket',(0,27.6,39),(15.5,4.6,10),1.8,BP,R); block('Lili_pocketflap',(0,28.3,42.6),(16.3,4.6,4),1.2,LEA(),R); ball('Lili_btn',(0,30.8,41.4),(.9,.6,.9),METAL(),R)
    block('Lili_tab',(0,28.0,50),(3.6,1.4,11),.6,LEAD(),R); buckle('Lili_bagbuckle',(0,28.9,48),(3.8,3.6),R)
    for s in(-1,1): block(f'Lili_side{s}',(s*13,21,38),(4.6,8,9.5),1.8,BP,R); block(f'Lili_sidef{s}',(s*13.3,21,41.4),(5,8.6,3.6),1.1,LEA(),R)
    pipe('Lili_handle',[(-3,19,59.5),(-3,18.6,64.5),(3,18.6,64.5),(3,19,59.5)],.9,LEAD(),R)
    full=lambda P:su(6,torso(P),head(P))
    path=[(9.5,9,62),(9.8,4,65.5),(10.4,-3,64.5),(11.2,-7.5,60),(12.2,-9,54),(13.8,-8.5,48),(16,-5,42),(17.2,1,38.5),(15.5,7,37.5),(12,12,37.5)]
    def strap(P):
        X=P.copy(); X[...,0]=np.abs(X[...,0]); return smax(np.abs(torso(P)-.5)-.75,np.min([capsule(X,a,b,2.1) for a,b in zip(path,path[1:])],0),.5)
    part('Lili_straps',strap,(-21,-16,33),(21,16,69),.35,LEA(),R)
    for s in(-1,1): x=s*12.2; buckle(f'Lili_buckle{s}',(x+s*.6,surf(torso,x,54)-1.0,54),(4.0,4.4),R,(math.radians(-12),0,s*.95))
    return R

# ---------- rig: bones in cm (name: head, tail, parent)
def LR(d): return {k.replace('*',c):tuple((q*x[0],*x[1:]) if isinstance(x,tuple) else (x.replace('*',c) if x else x) for x in v) for k,v in d.items() for c,q in(('L',1),('R',-1))}
BONES=dict(
 bob={'hips':((0,0,8),(0,0,22),None),'chest':((0,0,22),(0,0,40),'hips'),'head':((0,0,42),(0,0,72),'chest'),**LR({'arm.*':((17,0,37.5),(24.5,-1,30.5),'chest'),'hand.*':((24.5,-1,30.5),(30.5,-4,22),'arm.*'),'leg.*':((11,0,12),(13,-1,3),'hips'),'foot.*':((13,-1,3),(13.2,-11,2),'leg.*')})},
 klik={'body':((0,0,14),(0,0,38),None),**LR({'eye.*':((5.6,-6,38),(9,-7,52),'body'),'arm.*':((17,-1,29),(25,-1.5,31.3),'body'),'fore.*':((25,-1.5,31.3),(29,-2,38),'arm.*'),'hand.*':((29,-2,38),(30,-2,60),'fore.*'),**{f'leg{i}.*':((13,y*.8,16),(x-4.3,y*.95,17.7),'body') for i,(y,x) in enumerate(((-12,21.5),(0,27.5),(12,25.5)))},**{f'shin{i}.*':((x-4.3,y*.95,17.7),(x,y,1),f'leg{i}.*') for i,(y,x) in enumerate(((-12,21.5),(0,27.5),(12,25.5)))}})},
 lili={'hips':((0,0,24),(0,0,38),None),'chest':((0,0,38),(0,0,60),'hips'),'head':((0,0,62),(0,-3,98),'chest'),**LR({'arm.*':((12.5,1,57),(22.5,1,43),'chest'),'fore.*':((22.5,1,43),(29,-2.5,30.5),'arm.*'),'hand.*':((29,-2.5,30.5),(30.5,-5,21),'fore.*'),'thigh.*':((9.5,0,28),(13.6,-3,16.5),'hips'),'shin.*':((13.6,-3,16.5),(15.8,1.5,5),'thigh.*'),'foot.*':((15.8,1.5,4),(18.2,-14,2),'shin.*')})})
def seg_d(v,a,b): a,b=A(*a),A(*b); ab=b-a; h=np.clip(((v-a)@ab)/(ab@ab),0,1); return np.linalg.norm(v-a-h[:,None]*ab,axis=1)
# radius of influence of each bone, so thick parts win over thin neighbours
RAD=dict(bob=dict(hips=21,chest=17,head=19,arm=5,hand=4,leg=6,foot=5),klik=dict(body=1,leg=1),lili=dict(hips=16.5,chest=14,head=19,arm=4.5,fore=4,hand=3.5,thigh=6,shin=4.5,foot=4))
def rig(name,R):
    B=BONES[name]; ar=bpy.data.armatures.new(name+'_rig'); o=bpy.data.objects.new(name.title()+'_rig',ar); bpy.context.scene.collection.objects.link(o); o.parent=R
    bpy.context.view_layer.objects.active=o; bpy.ops.object.mode_set(mode='EDIT')
    for n,(h,t,p) in B.items(): b=ar.edit_bones.new(n); b.head=h; b.tail=t; b.roll=0
    for n,(h,t,p) in B.items():
        if p: ar.edit_bones[n].parent=ar.edit_bones[p]
    bpy.ops.object.mode_set(mode='OBJECT')
    for q in o.pose.bones: q.rotation_mode='XYZ'
    strapless=lambda ob:not ob.name.endswith(('straps','sash'))
    def skin(ob):
        v=np.array([x.co for x in ob.data.vertices]); D=np.stack([seg_d(v,h,t)-RAD[name][n.split('.')[0]] for n,(h,t,p) in B.items()],1); 
        for i,n in enumerate(B):
            if n.endswith('.L'): D[v[:,0]<-1,i]=99
            if n.endswith('.R'): D[v[:,0]>1,i]=99
        if name=='bob': L=list(B); D[v[:,2]>45.5]=np.where(np.array(L)=='head',0,99)
        D[np.ix_(v[:,2]<dict(bob=42,lili=60)[name],[list(B).index('head')])]=99
        if name=='lili': L=list(B); D[v[:,2]>66]=np.where(np.array(L)=='head',0,99)
        arms=np.array([n[:3] in('arm','for','han') for n in B]); far=(np.abs(v[:,0])>dict(bob=25,lili=20.5)[name])&(v[:,2]>18)&(v[:,2]<dict(bob=42,lili=60)[name])
        if not strapless(ob): D[:,arms]=99
        else: D[np.ix_(far,~arms)]=99
        W=np.exp(-(D-D.min(1,keepdims=True))/1.3)
        F=np.array([p.vertices[:] for p in ob.data.polygons]); W=lap(F,len(v),W,25); W/=W.sum(1,keepdims=True)
        for i,n in enumerate(B):
            g=ob.vertex_groups.new(name=n); w=np.round(W[:,i],2)
            for q in np.unique(w):
                if q>.01: g.add(np.nonzero(w==q)[0].tolist(),float(q),'REPLACE')
        m=ob.modifiers.new('rig','ARMATURE'); m.object=o; ob.parent=o
    def hang(ob,b):
        ob.parent=o; ob.parent_type='BONE'; ob.parent_bone=b; ob.matrix_parent_inverse=(ar.bones[b].matrix_local@__import__('mathutils').Matrix.Translation((0,ar.bones[b].length,0))).inverted()
    S=lambda n:'L' if ('-1' not in n) else 'R'
    for ob in [c for c in R.children if c is not o]:
        n=ob.name
        if n in('Bob_body','Bob_paws','Lili_body','Lili_straps','Bob_sash'): skin(ob); continue
        if name=='bob': b='hips' if any(k in n for k in('belt','loop','pouch')) else 'chest' if 'buckle' in n else 'head'
        elif name=='lili': b='chest' if any(k in n for k in('bag','flap','pocket','btn','tab','side','handle','buckle')) else 'head'
        else:
            if n.startswith(('Klik_stalk','Klik_eye')): b='eye.'+S(n)
            elif n=='Klik_armL': skinarm(ob,o,'R'); continue
            elif n=='Klik_armR': skinarm(ob,o,'L'); continue
            elif n=='Klik_claw': b='hand.R'
            elif n.startswith('Klik_glove'): b='hand.L'
            elif n.startswith('Klik_leg'): split(ob,o,n[-1],S(n[8:-2])); continue
            else: b='body'
        hang(ob,b)
    return o
def two(ob,o,a,b,mask):
    for n,k in((a,~mask),(b,mask)): ob.vertex_groups.new(name=n).add(np.nonzero(k)[0].tolist(),1.,'REPLACE')
    m=ob.modifiers.new('rig','ARMATURE'); m.object=o; ob.parent=o
def skinarm(ob,o,c): v=np.array([x.co for x in ob.data.vertices]); two(ob,o,'arm.'+c,'fore.'+c,seg_d(v,(25.3*(1 if c=='L' else -1),-1.5,31.5),(29*(1 if c=='L' else -1),-2,37))<seg_d(v,(18*(1 if c=='L' else -1),-1,29.5),(24*(1 if c=='L' else -1),-1.5,31)))
def split(ob,o,i,c):
    q=1 if c=='L' else -1; h,t,_=BONES['klik'][f'leg{i}.{c}']; h2,t2,_=BONES['klik'][f'shin{i}.{c}']; v=np.array([x.co for x in ob.data.vertices]); a=A(*h2); two(ob,o,f'leg{i}.{c}',f'shin{i}.{c}',np.abs(v[:,0])>abs(h2[0])+.2)
def turn(o,bone,axis,deg):
    """Rotate a bone about a WORLD-aligned axis of the character ('X' side, 'Y' depth, 'Z' up), from its rest pose."""
    from mathutils import Matrix
    b=o.pose.bones[bone]; r=b.bone.matrix_local.to_3x3(); q=r.inverted()@Matrix.Rotation(math.radians(deg),3,axis)@r; b.rotation_mode='QUATERNION'; b.rotation_quaternion=q.to_quaternion()@b.rotation_quaternion
def rest(o):
    for b in o.pose.bones: b.rotation_mode='QUATERNION'; b.rotation_quaternion=(1,0,0,0); b.location=(0,0,0); b.scale=(1,1,1)
BUILD=dict(bob=bob,klik=klik,lili=lili)
