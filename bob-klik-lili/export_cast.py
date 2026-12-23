"""python export_cast.py bob|klik|lili|pip  ->  out/cast/NAME.json + NAME.bin pro three.js (metry, Y nahoru, predek +Z)"""
import sys,os,json; SRC=open('characters.py').read()
# paze zvlast: zvednuta ruka by jinak natahla srst z podpazi jako kridlo (tvar v klidu je stejny)
a_="d=su(2.2,d,arm); "; b_="    ys=surf(head,0,46);"; assert SRC.count(a_)==1 and SRC.count(b_)==1
SRC=SRC.replace(a_,"").replace(b_,'''    def fa(P):
        X=P.copy(); X[...,0]=np.abs(X[...,0]); return su(3,capsule(X,(17.5,0,37.5),(24.5,-1,30.5),6.3,5.2),capsule(X,(24.5,-1,30.5),(29,-3,26.5),5.2,3.4))+.10*np.sin(P[...,0]*.9+2*np.sin(P[...,2]*.35))*np.sin(P[...,2]*.55+P[...,1]*.6)
    part('Bob_arms',fa,(-36,-9,20),(36,9,46),step,mat('BobFur',None,.62,coat=.08,bump=.25,bs=.9),R,lambda v,N:FUR*(1+.10*np.sin(v[:,0]*.7+v[:,2]*.4)*np.sin(v[:,2]*.9-v[:,1]*.5))[:,None],0)
'''+b_)
a_="d=su(3,d,arm); d=su(1.6,d,*fing); "; b_="    ball('Lili_tongue'"; assert SRC.count(a_)==1 and SRC.count(b_)==1
i_=SRC.index("        arm=su(3,capsule(X,(12.5,1,57)"); g_=SRC[i_:SRC.index("        leg=su(4,capsule(X,(9.5,0,28)")]
SRC=SRC.replace(a_,"").replace(b_,'''    def fa(P):
        X=P.copy(); X[...,0]=np.abs(X[...,0])
'''+g_+'''        return su(1.6,arm,*fing)
    part('Lili_arms',fa,(-37,-14,13),(37,9,65),.4,m,R,lambda v,N:(G*(.88+.2*sst(20,95,v[:,2]))[:,None]))
'''+b_)
exec(SRC); exec(open('face.py').read())
n=sys.argv[1]; bpy.ops.wm.read_factory_settings(use_empty=True)
# ---------------- PIP: jezek ve stejnem stylu (bodliny pridava three.js)
def _piphead(P): return su(4,ell(P,(0,-3.5,43),(15.6,14.2,13.8)),ell(P,(-8.2,-10,38.2),(7.6,7.6,6.6)),ell(P,(8.2,-10,38.2),(7.6,7.6,6.6)),capsule(P,(0,-12,39.5),(0,-23,41),7.2,3.4),ell(P,(0,-14,35),(7.5,6.5,5)))
def _pipbody(P): return su(5,ell(P,(0,1,21.5),(18.6,17.6,16.5)),ell(P,(0,0,30),(14,13,9)))
def _pipfull(P): return su(3,_pipbody(P),_piphead(P))
_pipmv=lambda P:smax(ell(P,(0,-19.5,35.8),(5.6,8,4.6)),P[...,2]-(36.2+.03*P[...,0]**2),.8)
MOUTH['pip']=(_pipfull,_pipmv,29.5,(27,43),8)
def pip(step=.4):
    R=root('Pip'); COAT=srgb(104,70,46); CR=srgb(240,220,186); PK=srgb(230,160,148)
    def f(P):
        X=P.copy(); X[...,0]=np.abs(X[...,0]); leg=su(1.5,ell(X,(8.6,-1,6),(5.6,6,6)),ell(X,(8.9,-6,2),(4.6,7.4,2.6)),*[ell(X,(8.9+a,-12.4+abs(a)*.25,1.6),(1.6,2.4,1.5)) for a in(-2.8,0,2.8)])
        ear=smax(ell(X,(11.4,-1.5,53.6),(4.6,2.6,4.9)),-ell(X,(11.8,-4.4,53.9),(2.9,2.2,3.2)),.7)
        d=su(2.2,_pipfull(P),leg); d=su(1.2,d,ear); d=d+.07*np.sin(P[...,0]*1.1+2*np.sin(P[...,2]*.4))*np.sin(P[...,2]*.7+P[...,1]*.6); return smax(np.maximum(d,-P[...,2]),-_pipmv(P),.6)
    def fa(P):
        X=P.copy(); X[...,0]=np.abs(X[...,0]); arm=su(2,capsule(X,(13.5,-5,28.5),(18.6,-7,20),3.5,2.9),ell(X,(19.2,-7.6,18.2),(3.1,2.8,3.2)))
        hand=su(.8,*[capsule(X,(19.4+a,-7.8+b,17),(20.2+a*1.8,-9+b,13.9),1.15,.95) for a,b in((-1.5,-.4),(.1,-.7),(1.6,.1))])
        return su(.8,arm,hand)
    def col(v,N):
        x,y,z=v.T; ax=np.abs(x); jag=.9*np.sin(z*1.5)+.6*np.sin(z*3.3+1)
        face=(y<-6.0+.9*np.sin(ax*1.2)+.10*(z-43)+3.2*sst(47,56,z)*-1+6*np.exp(-(ax/3.)**2)*sst(48,54,z)*-1)&(z>32)&(z<54.5-.10*ax)
        belly=(y<-2)&(ax<11.5*np.sqrt(np.clip(1-((z-19)/15.5)**2,0,1))+jag*.8)&(z<=33.5); limb=((ax>16.6)&(z<27)&(y<0)); pink=((z<4.6)&(y<-1))|((ax>17.2)&(z<18.2))
        earin=ell(np.c_[ax,y,z],(11.8,-4.4,53.9),(3.1,2.4,3.4))<.15
        c=np.where((face|belly)[:,None],CR,COAT*(1+.12*np.sin(x*.9+z*.5)*np.sin(z*1.1-y*.6))[:,None]); c=np.where(limb[:,None],CR*.93,c); c=np.where((pink|earin)[:,None],PK,c)
        rim=(_pipmv(v)<.3)&(y<-8); return np.where(rim[:,None],srgb(70,16,14),c)
    part('Pip_body',f,(-25,-30,-.5),(25,22,62),step,mat('PipFur',None,.68,coat=.05),R,col,.5,380,fmask=lambda v,N:.2+.8*(_pipmv(v)>2))
    part('Pip_arms',fa,(-25,-16,10),(25,2,34),.35,mat('PipFur',None,.68,coat=.05),R,col,0)
    ball('Pip_nose',(0,-26.6,41.6),(3.3,2.6,2.6),mat('PipNose',srgb(34,22,18),.15,coat=1),R); ball('Pip_tongue',(0,-15.8,32.9),(3.2,4,1.5),TONG(),R); return R
BUILD['pip']=pip
T=lambda s:s   # ---------------- kam se ktera cast vesi v kostre dilu
def bonemap(b):
    p,_,c=b.partition('.'); s=c
    if n=='klik': return 'body' if p=='body' else 'stalk'+s if p=='eye' else f'claw{s}.up' if p=='arm' else f'claw{s}.fo' if p=='fore' else ('glove' if s=='L' else 'claw') if p=='hand' else f'legs{s}{p[-1]}.'+('up' if p[:3]=='leg' else 'kn')
    return {'hips':'body','chest':'body','head':'head','arm':f'arm{s}.up','fore':f'arm{s}.fo','hand':f'arm{s}.'+('paw' if n in('bob','pip') else 'hand'),'leg':f'leg{s}.th','thigh':f'leg{s}.th','shin':f'leg{s}.sh','foot':f'leg{s}.ft'}[p]
def target(q):
    if 'helmet' in q: return 'hat','hat'
    if q.startswith(('Bob_belt','Bob_loop','p1','p2','p3','Bob_pouch')): return 'belt','gear'
    if q.startswith('Bob_buckle'): return 'body','gear'
    if 'tongue' in q: return ('body' if n=='klik' else 'head'),'tongue'
    if 'tooth' in q or '_tu' in q or '_tl' in q: return ('body' if n=='klik' else 'head'),('teethL' if '_tl' in q else 'teeth')
    if n=='klik': return ('stalkL' if '-1' not in q else 'stalkR') if 'stalk' in q else 'claw' if 'claw' in q else 'glove' if 'glove' in q else 'body',''
    if n=='lili': return ('gog' if any(k in q for k in('rim','temple','hinge','bridge')) else 'backpack' if any(k in q for k in('bag','flap','pocket','btn','tab','side','handle')) else 'head' if 'nostril' in q else 'body'),''
    return 'head',''
R=BUILD[n](); bpy.context.view_layer.update(); o=None
if n!='pip': o=rig(n,R)
bpy.context.view_layer.update()
RATIO=dict(bob=.27,klik=.3,lili=.24,pip=.3)[n]; inv=R.matrix_world.inverted(); obs=[c for c in R.children_recursive if c.type in('MESH','CURVE') and '_eye' not in c.name]
for c in obs:
    if c.type=='MESH' and len(c.data.vertices)>2500:
        m=c.modifiers.new('dec','DECIMATE'); m.ratio=RATIO; m.use_collapse_triangulate=True
        while c.modifiers[0]!=m: bpy.context.view_layer.objects.active=c; bpy.ops.object.modifier_move_up(modifier='dec')
bpy.context.view_layer.update(); dg=bpy.context.evaluated_depsgraph_get()
bones=sorted({bonemap(b) for b in BONES[n]}) if n!='pip' else ['armL.up','armR.up','body','head','legL.th','legR.th']
FACE[n]=dict(tab=_table(n)); parts=[]; blob=[]; off=0
def push(a,s):
    global off
    a=np.asarray(a,float); q=np.clip(np.round(a/s*32767),-32767,32767).astype('<i2'); blob.append(q.tobytes()); r=dict(o=off,n=q.size,s=s); off+=q.size; return r
yup=lambda a:np.c_[a[:,0],a[:,2],-a[:,1]]
def pipw(v):
    ax=np.abs(v[:,0]); L=v[:,0]>0; D=np.full((len(v),6),40.); D[:,2]=0; D[v[:,2]>36.5,3]=-20
    h=sst(31,37,v[:,2])*(ax<17); arm=sst(3.6,1.2,seg_d(np.c_[ax,v[:,1],v[:,2]],(16,-6,24.5),(20,-8.5,14))-3.0)*(v[:,2]<29.5); leg=sst(7.5,3.5,v[:,2])*(1-arm)
    W=np.zeros((len(v),6)); W[:,3]=h; W[L,0]=arm[L]; W[~L,1]=arm[~L]; W[L,4]=leg[L]; W[~L,5]=leg[~L]; W[:,3]*=(1-arm)*(1-leg); W[:,2]=np.clip(1-W.sum(1),0,1); return W
for c in obs:
    e=c.evaluated_get(dg); me=e.to_mesh(); me.calc_loop_triangles(); N=len(me.vertices); v=np.empty(N*3); me.vertices.foreach_get('co',v); v=v.reshape(-1,3); nn=np.empty(N*3); me.vertex_normals.foreach_get('vector',nn); nn=nn.reshape(-1,3)
    F=np.empty(len(me.loop_triangles)*3,int); me.loop_triangles.foreach_get('vertices',F); F=F.reshape(-1,3)
    M=np.array(inv@c.matrix_world); v=v@M[:3,:3].T+M[:3,3]; nn=nn@np.linalg.inv(M[:3,:3]); nn/=np.linalg.norm(nn,axis=1,keepdims=True)+1e-9
    ma=c.data.materials[0]; I=ma.node_tree.nodes['Principled BSDF'].inputs; pr=dict(name=c.name,mat=ma.name,rough=I['Roughness'].default_value,metal=I['Metallic'].default_value,coat=I['Coat Weight'].default_value,color=[float(x) for x in I['Base Color'].default_value[:3]])
    sk=c.name in('Bob_body','Bob_paws','Lili_body','Lili_straps','Bob_sash','Pip_body','Klik_armL','Klik_armR','Bob_arms','Pip_arms','Lili_arms') or c.name.startswith('Klik_leg')
    tg,tag=target(c.name); pr['tag']='gear' if c.name=='Bob_sash' else tag; pr['target']=None if sk else tg
    pr['pos']=push(yup(v)*.01,2.); pr['nor']=push(yup(nn),1.); pr['count']=N
    at=me.color_attributes.get('Col')
    if at: a=np.empty(N*4); at.data.foreach_get('color',a); pr['col']=push(a.reshape(-1,4)[:,:3],1.)
    if sk:
        if n=='pip': W=pipw(v); W=np.stack([lap(F,N,W[:,i],4) for i in range(6)],1)
        else:
            W=np.zeros((N,len(bones))); gn=[bones.index(bonemap(g.name)) if g.name in BONES[n] else 0 for g in c.vertex_groups]
            for i,q in enumerate(me.vertices):
                for g in q.groups: W[i,gn[g.group]]+=g.weight
        if n in('bob','pip'):
            iL,iR,iB=[bones.index(k) for k in('armL.up','armR.up','body')]
            if c.name.endswith('_arms'): W=np.zeros((N,len(bones))); W[v[:,0]>0,iL]=1; W[v[:,0]<=0,iR]=1
            elif c.name.endswith('_body'): W[:,iB]+=W[:,iL]+W[:,iR]; W[:,[iL,iR]]=0
        if c.name=='Lili_arms':
            z=v[:,2]; fo=sst(45.5,40.5,z); ha=sst(31.8,28.8,z); W=np.zeros((N,len(bones)))
            for q,sd in(('L',v[:,0]>0),('R',v[:,0]<=0)):
                for k,w in(('up',1-fo),('fo',fo*(1-ha)),('hand',ha)): W[:,bones.index(f'arm{q}.{k}')]=w*sd
        elif c.name=='Lili_body':
            for i,b in enumerate(bones):
                if b.startswith('arm'): W[:,bones.index('body')]+=W[:,i]; W[:,i]=0
        body=c.name.endswith('_body')
        if body and n!='klik':   # brada patri k hlave
            d=_lift(n,v); m=np.linalg.norm(d,axis=1); w=sst(.12,.4,m/m.max()); W*=(1-w)[:,None]; W[:,bones.index('head')]+=w
        ix=np.argsort(-W,1)[:,:4]; w=np.take_along_axis(W,ix,1); w=np.pad(w,((0,0),(0,4-w.shape[1]))); ix=np.pad(ix,((0,0),(0,4-ix.shape[1]))); w/=w.sum(1,keepdims=True)+1e-9
        pr['si']=push(ix,32767.); pr['sw']=push(w,1.)
    if c.name.endswith('_body'):
        d=_lift(n,v); d=np.stack([lap(F,N,d[:,i],dict(bob=5,klik=3,lili=2,pip=3)[n]) for i in range(3)],1)
        xs,zs,Y,bot,top=FACE[n]['tab']; op=top-bot>.5; w0=float(np.abs(xs[op]).max()); zt=float(np.interp(0,xs,top)); zb=float(np.interp(0,xs,bot)); hh=zt-zb
        sf=lambda x,z:map_coordinates(Y,[(x-xs[0])/.5,(z-zs[0])/.25],order=1,mode='nearest')
        x,y,z=v.T; dep=y-sf(np.clip(x,xs[0],xs[-1]),z); x0,x1,fk,ok=dict(lili=(.62,1.02,.55,.6),klik=(.95,1.4,.7,.9)).get(n,(1.0,1.55,.9,1.)); g=(1-sst(x0,x1,np.abs(x)/w0))*(1-sst(.15,1.0,np.maximum(z-zt-.02*x*x,0)/(w0*.45)))*(1-sst(.2,1.1,np.maximum(zt-hh-z,0)/(w0*.5)))*(1-sst(2.5,8,dep))*(y<0)
        fr=np.zeros_like(v); fr[:,2]=fk*g*w0*(.10-.42*(x/w0)**2); fr[:,1]=(sf(np.clip(x,xs[0],xs[-1]),z+fr[:,2])-sf(np.clip(x,xs[0],xs[-1]),z))*g
        oo=np.zeros_like(v); oo[:,0]=-x*.42*ok*g; oo[:,1]=-g*.05*w0*ok
        pr['morph']=[push(yup(q)*.01,.4) for q in(d,fr,oo)]; pr['mouth']=dict(w=w0,top=zt,bot=zb)
        # vysky povrchu pro tvare a oboci
    pr['idx']=dict(o=off,n=int(F.size)); a=F.astype('<u4').ravel(); blob.append(a.tobytes()); off+=a.size*2
    if off%2: blob.append(b'\0\0'); off+=1
    parts.append(pr); e.to_mesh_clear()
eyes=[]
for s in(-1,1):
    b=bpy.data.objects.get(f'{n.title()}_eye{s}_ball')
    if b: eyes.append(dict(s=s,c=[b.location.x*.01,b.location.z*.01,-b.location.y*.01]))
json.dump(dict(bones=bones,parts=parts,eyes=eyes),open(f'out/cast/{n}.json','w')); open(f'out/cast/{n}.bin','wb').write(b''.join(blob)); print(n,'verts',sum(p['count'] for p in parts),'MB',round(off*2/1e6,1))
