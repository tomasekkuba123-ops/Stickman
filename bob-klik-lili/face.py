"""Mrkani a zavirani pusy pro Boba, Klika a Lili. characters.py se nemeni.
Pouziti (po characters.py):  o=rig(n,R); face(n,R,o)
  blink(n,k)  k 0 = oko otevrene (vicko skryte, puvodni vzhled), 1 = zavrene
  mouth(n,k)  k 0 = puvodni otevrena pusa, 1 = zavrena"""
from mathutils import Matrix
EYES=dict(bob=[((s*9.6,None,60.3),4.6) for s in(-1,1)],klik=[((s*9,-8.7,51.6),5.9) for s in(-1,1)],lili=[((s*15,-7.2,93.6),9.0) for s in(-1,1)])
LIDC=dict(bob=(196,128,58),klik=(222,52,36),lili=(116,180,50))
def _bobhead(P): return su(5,ell(P,(0,1,55),(22,20,17)),ell(P,(-13.5,-6,49),(12.5,12,10.5)),ell(P,(13.5,-6,49),(12.5,12,10.5)),ell(P,(0,-14.5,51.5),(9.5,8,6.5)))
def _bobfull(P): return su(3.5,su(9,ell(P,(0,0,20.5),(23,20,17.5)),ell(P,(0,1,35),(18.5,15.5,12))),_bobhead(P))
def _klikcore(P): return su(3,ell(P,(0,0,26),(20.3,16,15)),ell(P,(0,-3,29),(19,13.5,10.5)))
def _lilifull(P):
    X=P.copy(); X[...,0]=np.abs(X[...,0]); t=su(9,ell(P,(0,0,38),(17,14.5,15.5)),ell(P,(0,1,53),(13.5,11.5,13)))
    h=su(4,su(7,ell(P,(0,-1,81),(26.5,17.5,16.5)),ell(P,(0,-10,78),(22,17,8.2)),ell(P,(0,-6,71),(22.5,16.5,11))),ell(X,(14.6,-2.5,93.5),(10.4,11,11))); return su(6,t,h)
# hlava bez pusy, dutina pusy, spodek brady, rozsah z, polovina sirky
MOUTH=dict(
 bob=(_bobfull,lambda P:smax(smax(ell(P,(0,-21,51.5),(9.3,9,9.2)),P[...,2]-(50.6+.035*P[...,0]**2),1.),-(P[...,2]-41.5),1.),36.5,(34,58),12),
 klik=(_klikcore,lambda P:smax(ell(P,(0,-17,33.2),(9.4,9,8.6)),P[...,2]-(33.8+.012*P[...,0]**2),1.),22.,(14,40),12),
 lili=(_lilifull,lambda P:smax(smax((P[...,2]-(77.0+.0045*P[...,0]**2))*.95,((65.8+.0265*P[...,0]**2)-P[...,2])*.8,1.2),smax(P[...,1]+7,np.abs(P[...,0])-23,2),1.5),60.,(58,84),25))
FACE={}
def _table(name):
    f,mv,zc,(z0,z1),w=MOUTH[name]; xs=np.arange(-w,w+.01,.5); zs=np.arange(z0,z1,.25); ys=np.arange(-34,6,.2)
    P=np.stack(np.meshgrid(xs,zs,ys,indexing='ij'),-1)[...,[0,2,1]]; D=f(P); Y=ys[np.argmax(D<0,2)]
    d1=np.take_along_axis(D,np.argmax(D<0,2)[...,None],2)[...,0]; Y=Y+d1*.8          # povrch s presnosti pod krok
    Q=np.stack([*np.meshgrid(xs,zs,indexing='ij'),Y],-1)[...,[0,2,1]]; M=mv(Q)<0; any_=M.any(1)
    bot=np.where(any_,zs[M.argmax(1)],0.); top=np.where(any_,zs[len(zs)-1-M[:,::-1].argmax(1)],0.)
    i=np.nonzero(any_)[0]; mid=(bot[i[[0,-1]]]+top[i[[0,-1]]])/2
    for j in range(len(xs)):
        if not any_[j]: bot[j]=top[j]=mid[0] if j<i[0] else mid[1]
    return xs,zs,Y,bot,top
def _lift(name,v):   # posun bodu do zavrene pusy
    f,mv,zc,_,w=MOUTH[name]; xs,zs,Y,bot,top=FACE[name]['tab']; x,y,z=v.T
    b=np.interp(x,xs,bot); t=np.interp(x,xs,top)+dict(klik=.55,lili=.25).get(name,0); t=np.maximum(t,b)
    dn=np.interp(z,[0,1e3],[0,1e3]); up=np.where(z<b,zc+(z-zc)*(t-zc)/np.maximum(b-zc,1e-3),np.maximum(z,t)); up=np.where(z<zc,z,up)
    sf=lambda zz:map_coordinates(Y,[(x-xs[0])/.5,(zz-zs[0])/.25],order=1,mode='nearest')
    dep=y-sf(z); k=1-sst(1.6,5.5,dep); k=k*(np.abs(x)<w)*(y<0); d=np.zeros_like(v); d[:,2]=(up-z)*k; d[:,1]=(sf(z+d[:,2])-sf(z))*k; return d
def face(name,R,o):
    F=FACE[name]=dict(lids=[],mv=[],R=R,o=o); F['tab']=_table(name); ch={c.name:c for c in o.children_recursive}
    lm=mat(name.title()+'Lid',srgb(*LIDC[name]),{'bob':.62,'klik':.3,'lili':.33}[name],coat={'bob':.08,'klik':.45,'lili':.45}[name],bump={'bob':.25,'klik':0,'lili':.18}[name],bs=.9)
    lash=mat(name.title()+'Lash',srgb(*LIDC[name])*.22,.5)
    def cap(n,c,r,b):
        q=disc(n,c,r,pi/2,lm,R,(0,0,1),40,14); q.rotation_mode='XYZ'
        sm=q.modifiers.new('s','SOLIDIFY'); sm.thickness=.18; q.parent=o; q.parent_type='BONE'; q.parent_bone=b; B=o.data.bones[b]
        q.matrix_parent_inverse=(B.matrix_local@Matrix.Translation((0,B.length,0))).inverted(); return q
    for s,(c,r) in zip((-1,1),EYES[name]):
        c=tuple(ch[f'{name.title()}_eye{s}_ball'].location); b=('eye.'+('L' if s>0 else 'R')) if name=='klik' else 'head'
        u=cap(f'{name}_lidU{s}',c,r*1.075,b); l=cap(f'{name}_lidL{s}',c,r*1.055,b)
        rr=r*1.08; e=pipe(f'{name}_lash{s}',[(rr*math.cos(a),rr*math.sin(a),0) for a in np.linspace(-pi*.98,-pi*.02,25)],r*.032,lash,u); F['lids'].append((u,l,e))
    body=ch[{'bob':'Bob_body','klik':'Klik_body','lili':'Lili_body'}[name]]; v=np.array([p.co for p in body.data.vertices]); d=_lift(name,v)
    es=np.array([p.vertices[:] for p in body.data.polygons]); d=np.stack([lap(es,len(v),d[:,i],dict(bob=9,klik=6,lili=4)[name]) for i in range(3)],1)
    body.shape_key_add(name='Basis'); k=body.shape_key_add(name='close'); k.data.foreach_set('co',(v+d).ravel()); F['key']=k
    if name!='klik':   # brada se otaci cela s hlavou, jinak by se ret pri otoceni hlavy rozesel
        m=np.linalg.norm(d,axis=1); w=sst(.12,.4,m/m.max()); gh=body.vertex_groups['head']; other=[g for g in body.vertex_groups if g.name!='head']
        for i in np.nonzero(w>.01)[0]:
            i=int(i); W={g.group:g.weight for g in body.data.vertices[i].groups}; h=W.get(gh.index,0)
            for g in other:
                if g.index in W: g.add([i],W[g.index]*(1-w[i]),'REPLACE')
            gh.add([i],h+(1-h)*float(w[i]),'REPLACE')
    if name=='lili':
        xs,_,_,bot,top=F['tab']
        for i in range(5): q=ch[f'Lili_tl{i}']; g=float(np.interp(q.location.x,xs,top-bot)); F['mv'].append((q,q.location.copy(),V((0,2.5,g-2))))
        q=ch['Lili_tongue']; F['mv'].append((q,q.location.copy(),V((0,2,2))))
        for i in range(5): q=ch[f'Lili_tu{i}']; F['mv'].append((q,q.location.copy(),V((0,2.4,.5))))
    if name=='klik':
        for s in(-1,1): q=ch[f'Klik_tooth{s}']; F['mv'].append((q,q.location.copy(),V((0,2.4,.4))))
        q=ch['Klik_tongue']; F['mv'].append((q,q.location.copy(),V((0,3,1))))
    if name=='bob':
        q=ch['Bob_tongue']; F['mv'].append((q,q.location.copy(),V((0,7,2))))
    if name=='bob':    # dva krececi zuby zustanou videt i pri zavrene puse
        for s in(-1,1): q=ch[f'Bob_tooth{s}']; F['mv'].append((q,q.location.copy(),V((0,-1.1,.4))))
def blink(n,k,low=-25):
    K=k if isinstance(k,(tuple,list)) else (k,k)      # (prave oko, leve oko) nebo jedno cislo
    for (u,l,e),k in zip(FACE[n]['lids'],K):
        for q in(u,l,e): q.hide_render=q.hide_viewport=k<.02
        el=90+(low-90)*k; u.rotation_euler=(math.radians(-el),0,0); el=-90+(low+90)*k; l.rotation_euler=(math.radians(180-el),0,0)
def mouth(n,k):
    F=FACE[n]; F['key'].value=k
    for q,c,d in F['mv']: q.location=c+d*(min(1,2.5*k) if 'tongue' in q.name else k)
