"""python anim.py stills SIRKA t,t,..   |  python anim.py range SIRKA OD DO   (hotove snimky preskakuje)"""
import sys,os; exec(open('characters.py').read()); exec(open('face.py').read()); import addon_utils; addon_utils.enable('cycles')
bpy.ops.wm.open_mainfile(filepath=os.path.abspath('out/scena.blend')); S=bpy.context.scene; cam=S.camera; D=bpy.data.objects
FPS=24; O={n:D[n.title()+'_rig'] for n in BUILD}; R={n:D[n.title()] for n in BUILD}
for n in BUILD: face(n,R[n],O[n])
HIT=2.5; LAND=4.75; PLONK=8.75
def E(t,a,b): return float(sst(a,b,np.float64(t)))
def pulse(t,a,b,c,d): return E(t,a,b)*(1-E(t,c,d))
def bl(t,*ts): return max([0]+[max(0,1-abs(t-x)/.11) for x in ts])**.6
sn=math.sin; rad=math.radians
from mathutils import Quaternion
EYE0={}
for n,names in(('bob',('iris','pupil','glint')),('klik',('pupil','glint')),('lili',('pupil','glint'))):
    for s in(-1,1):
        for k in names: q=D[f'{n.title()}_eye{s}_{k}']; EYE0[q.name]=q.rotation_quaternion.copy()
def gaze(n,yaw,pit,cross=0):  # +yaw = postava se diva na +X, +pit = nahoru
    for s in(-1,1):
        for k in('iris','pupil','glint'):
            nm=f'{n.title()}_eye{s}_{k}'
            if nm in EYE0:
                f=.35 if k=='glint' else 1
                D[nm].rotation_quaternion=Quaternion((0,0,1),rad((yaw-s*cross)*f))@Quaternion((1,0,0),rad(-pit*f))@EYE0[nm]
HEL=D['Bob_helmet']; HEL.rotation_mode='QUATERNION'; TILT=Quaternion((1,0,0),rad(-10.5))
FLASH=[]
star=mat('Hvezda',srgb(255,214,50),.35,coat=.4); star.node_tree.nodes['Principled BSDF'].inputs['Emission Color'].default_value=(*srgb(255,200,40),1); star.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=.6
def mkstar(i):
    v=[(0,-.02,0),(0,.02,0)]+[((.075 if k%2==0 else .033)*sn(k*pi/5),0,(.075 if k%2==0 else .033)*math.cos(k*pi/5)) for k in range(10)]
    return put(f'hv{i}',v,[(0,2+k,2+(k+1)%10) for k in range(10)]+[(1,2+(k+1)%10,2+k) for k in range(10)],star,None,smooth=False)
tc=bpy.data.curves.new('otaznik','FONT'); tc.body='?'; tc.align_x='CENTER'; tc.size=.62; tc.extrude=.05; tc.bevel_depth=.022; tc.bevel_resolution=4; tc.offset=.012; tc.materials.append(star); OT=D.new('otaznik',tc); S.collection.objects.link(OT)
STARS=[mkstar(i) for i in range(5)]; BURST=[mkstar(10+i) for i in range(8)]
sl=bpy.data.lights.new('slunce','SUN'); sl.energy=2.6; sl.angle=.12; sl.color=(1,.95,.86); so=D.new('slunce',sl); S.collection.objects.link(so); so.rotation_euler=(rad(48),0,rad(-32))
for c,q in(('Koruna1',(122,200,92)),('Koruna2',(255,176,200)),('Kopec1',(140,206,100)),('Kopec2',(166,220,118)),('Kopec3',(128,196,104))): bpy.data.materials[c].node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(*srgb(*q),1)
mc=bpy.data.materials['Mrak'].node_tree.nodes['Principled BSDF'].inputs; mc['Emission Color'].default_value=(1,1,1,1); mc['Emission Strength'].default_value=.35
KX=(-.70,-.55); BX=(.70,-.05); LX=(-.22,1.15)
def pose(t):
    for n in BUILD: rest(O[n])
    # ---- LILI: nadsene mava od prvniho snimku, po rane ztuhne
    o=O['lili']; ex=1-E(t,HIT+.02,HIT+.2); w=t*2*pi*2.3; hop=abs(sn(w/2))*.13*ex
    sq=1-.05*math.cos(w)*ex; R['lili'].location=(LX[0],LX[1],hop); R['lili'].scale=(.02*(2-sq)**.5,.02*(2-sq)**.5,.02*sq)
    peek=E(t,5.4,6.3); R['lili'].rotation_euler=(0,0,rad(8*(1-ex)))
    turn(o,'arm.R','Y',74-10*(1-ex)-34*peek); turn(o,'fore.R','Y',28+(34+30*sn(w))*ex); turn(o,'hand.R','Y',22*sn(w-.7)*ex)
    turn(o,'arm.L','Y',-(58-20*(1-ex)-22*peek)); turn(o,'fore.L','Y',-(40+22*sn(w+1.1)*ex)); turn(o,'hand.L','Y',-18*sn(w+.4)*ex)
    turn(o,'chest','Y',4*sn(w/2)*ex); turn(o,'head','Y',7*sn(w/2+.4)*ex-9*peek); turn(o,'head','X',-5*ex+9*peek); turn(o,'head','Z',10*(1-ex))
    mouth('lili',max(.55*(.5+.5*sn(t*17))*ex*(t<2.2),.92*pulse(t,HIT+.45,HIT+.75,20,21))); blink('lili',bl(t,1.3,4.0,6.9,9.2)); gaze('lili',22*(1-ex),-14*(1-ex)+4*(1-ex)*sn(t*9)*(t<LAND))
    # ---- KLIK: naprah v prvni vterine, skok a rana
    o=O['klik']; wind=pulse(t,.25,.95,2.18,HIT); shake=wind*E(t,1.0,1.4); swing=E(t,2.2,HIT); back=E(t,HIT+.25,HIT+.95); wig=sn(t*30)*shake
    a=-9*wind+swing*(1-back)*34+4*sn(w*.5)*(1-E(t,.1,.4)); spin=0
    turn(o,'arm.L','Y',a*.6); turn(o,'fore.L','Y',a*.75+3*wig); turn(o,'hand.L','Y',a*.45+wig*4-10*swing*(1-back))
    oops=E(t,HIT+.35,HIT+.8); turn(o,'arm.R','Y',14*wind-30*oops*(1-peek)); turn(o,'fore.R','Y',-25*wind+20*oops*(1-peek)); turn(o,'hand.R','X',12*sn(t*7)*(1-oops))
    turn(o,'body','Y',-6*wind+16*swing*(1-back)); 
    for s,c in((1,'L'),(-1,'R')): turn(o,'eye.'+c,'Y',s*(6*wind+9*oops-4*peek)+5*sn(t*5+s)*(1-oops)); turn(o,'eye.'+c,'X',-10*pulse(t,HIT,HIT+.15,HIT+.9,HIT+1.6))
    crouch=pulse(t,1.5,2.05,2.14,2.26); u=np.clip((t-2.2)/.75,0,1); air=4*u*(1-u); land=pulse(t,2.95,3.0,3.02,3.3)
    sc=E(t,5.1,6.1); k=1-.16*crouch-.14*land+.06*air; R['klik'].scale=(.02*(1.5-.5*k),.02*(1.5-.5*k),.02*k)
    x=KX[0]+HOPX*E(t,2.2,HIT)*(1-E(t,HIT,2.95))+.26*sc; R['klik'].location=(x,KX[1]-.42*sc+HOPY*E(t,2.2,HIT)*(1-E(t,HIT,2.95)),HOPZ*air+.05*abs(sn((t-5.1)*18))*(5.1<t<6.147))
    R['klik'].rotation_euler=(0,0,rad(6*(1-oops)+48*wind-16*swing*(1-back)+26*oops*(1-peek*.5)))
    for i in range(3):
        for s,c in((1,'L'),(-1,'R')): turn(o,f'shin{i}.{c}','Y',s*(-22*air)); turn(o,f'leg{i}.{c}','Y',s*(12*air-5*land))
    mouth('klik',max(.75*wind*(t<2.2),.95*pulse(t,HIT+1.0,HIT+1.25,20,21))); blink('klik',max(.35*wind,bl(t,3.9,4.1,6.0,8.0)*1)); gaze('klik',4*wind+26*oops-8*peek,8*oops)
    # ---- BOB
    o=O['bob']; ht=t-HIT; j=(math.exp(-ht*3.2)*sn(ht*13) if ht>0 else 0); diz=pulse(t,HIT+.25,HIT+.6,LAND+.1,LAND+.7); look=E(t,LAND+.55,LAND+1.25); pl=t-PLONK; pj=(math.exp(-pl*6)*sn(pl*22) if pl>0 else 0)
    bob=sn(t*2*pi*1.15)*(1-E(t,HIT,HIT+.1)); R['bob'].location=(BX[0]+.09*E(t,HIT,HIT+.12)*(1-E(t,3.2,4)),BX[1],0)
    k=1+.012*bob+.05*j-.05*pj; R['bob'].scale=(.02*(1.5-.5*k),.02*(1.5-.5*k),.02*k); R['bob'].rotation_euler=(0,0,rad(-24*(1-look)+0*look))
    sway=sn((t-HIT)*4.2)*diz; turn(o,'chest','Y',9*j+5*sway); turn(o,'head','Y',12*j+8*sn((t-HIT)*4.2-.5)*diz+11*E(t,6.6,7.1)*(1-E(t,PLONK-.15,PLONK))); turn(o,'head','X',4*bob-6*pj-4*look*(1-E(t,PLONK,PLONK+.1)))
    turn(o,'head','Z',9*sn((t-HIT)*4.2+1)*diz)
    q=E(t,6.6,7.2); turn(o,'arm.L','Y',-22*diz-10*max(j,0)-13*q+6*bob); turn(o,'arm.R','Y',22*diz+10*max(j,0)+13*q-6*bob); turn(o,'hand.L','Y',-20*diz-42*q); turn(o,'hand.R','Y',20*diz+42*q)
    mouth('bob',1*pulse(t,LAND+.5,LAND+.8,PLONK,PLONK+.08)); blink('bob',max(pulse(t,HIT,HIT+.03,HIT+.22,HIT+.4),bl(t,.9,LAND+.35,6.25,7.55,7.85),.28*diz)); bb=max(bl(t,6.25,7.55,7.85),0); hf=.42*pulse(t,6.55,6.85,PLONK-.2,PLONK)
    if hf>0: blink('bob',(max(hf,bb),bb))
    ph=(t-HIT)*11
    gaze('bob',-16*(1-E(t,HIT,HIT+.2))+22*math.cos(ph)*diz,10*(1-E(t,HIT,HIT+.2))+18*sn(ph)*diz,13*pulse(t,LAND+.3,LAND+.7,6.2,6.5))
    # helma: roztoci se, nadskoci, dosedne; nakonec spadne pres oci
    T=LAND-HIT; u=np.clip(ht/T,0,1); turns=360*5*(1-(1-u)**1.9)+18*u; lift=17*(np.clip(ht/.18,0,1)**.5)*(1-E(t,HIT+1.2,LAND)) if ht>0 else 0
    lj=t-LAND; wob=(math.exp(-lj*5)*sn(lj*26)*5 if lj>0 else 0); wb=9*sn(ht*9)*min(1,lift/8) if ht>0 else 0
    f=E(t,PLONK-.12,PLONK); HEL.location=(0,1.5-3.2*f,64.3+lift+.5*abs(wob)-6.4*f+1.2*pj); HEL.rotation_quaternion=Quaternion((0,1,0),rad(wb+wob+4*u))@Quaternion((1,0,0),rad(9.5*f))@TILT@Quaternion((0,0,1),rad(turns*(1-0*f)))
    # hvezdicky kolem hlavy a zablesk pri ranej
    hx,hy=R['bob'].location.x,R['bob'].location.y
    for i,q in enumerate(STARS):
        k=pulse(t,HIT+.3,HIT+.55,LAND+.4,LAND+.8); a=t*4.4+i*2*pi/5; q.location=(hx+.66*math.cos(a),hy+.66*sn(a),1.62+.05*sn(a*2)); q.rotation_euler=(0,t*3+i,-a*0); q.scale=(k*1.1,)*3; q.hide_render=k<.01
    b=np.clip(ht/.42,0,1)
    for i,q in enumerate(BURST): a=i*pi/4+.2; r=.12+.62*b**.6; q.location=(CP[0]+r*math.cos(a),CP[1]-.6,CP[2]+r*sn(a)); q.rotation_euler=(0,i+t*6,0); q.scale=((1.5*(1-b)) if 0<=ht else 0,)*3; q.hide_render=not(0<=ht<.42)
    k=pulse(t,6.45,6.7,PLONK-.25,PLONK-.1); k*=1+.25*math.exp(-max(t-6.6,0)*5)*sn(max(t-6.6,0)*22); OT.scale=(k,)*3; OT.hide_render=k<.01; OT.location=(hx+.2,hy-.1,2.02+.03*sn(t*4)); OT.rotation_euler=(rad(90),rad(10+7*sn(t*3.2)),0)
    # kamera: cela parta -> prijezd na Boba
    z=E(t,LAND+.2,LAND+1.5); sh=(math.exp(-ht*7)*sn(ht*60)*.05 if ht>0 else 0); sh2=(math.exp(-pl*8)*sn(pl*60)*.03 if pl>0 else 0)
    p0=V((0,-10.5,1.75-.0*t)); g0=V((-.06,0,1.32+.1*pulse(t,2.2,HIT,3.2,4))); p1=V((.03,-9.9,1.6)); g1=V((.02,0,1.26))
    p=p0.lerp(p1,z); g=g0.lerp(g1,z)+V((sh,0,sh*.7+sh2)); p=p+V((-.0,.25*E(t,0,HIT)*(1-z)-.5*0,0)); p=p+(g-p)*.03*E(t,6.4,PLONK)
    cam.location=p; cam.rotation_euler=(g-p).to_track_quat('-Z','Y').to_euler(); cam.data.lens=68+3.5*z
# doskok: rukavice se v case HIT presne dotkne leve strany helmy
HOPX=HOPY=HOPZ=0; CP=(0,0,0); pose(HIT-1e-4); bpy.context.view_layer.update()
dg=bpy.context.evaluated_depsgraph_get(); g=D['Klik_glove'].evaluated_get(dg); gv=np.array([g.matrix_world@v.co for v in list(g.data.vertices)[::20]]); gr=gv[gv[:,0].argmax()]
h=D['Bob_helmet_shell'].evaluated_get(dg); hv=np.array([h.matrix_world@v.co for v in list(h.data.vertices)[::20]]); hc=hv.mean(0); sel=hv[(np.abs(hv[:,1]-hc[1])<.12)&(hv[:,2]>hv[:,2].min()+.08)&(hv[:,2]<hv[:,2].min()+.25)]; hl=sel[sel[:,0].argmin()]
u=(HIT-2.2)/.75; dl=hl-gr; HOPX=float(dl[0])+.05; HOPY=float(dl[1])-.05; HOPZ=float(dl[2])/(4*u*(1-u)); CP=tuple(float(c) for c in hl); print('hop',HOPX,HOPY,HOPZ,'bod',CP,flush=True)
S.cycles.samples=int(os.environ.get('SPP',3)); S.cycles.max_bounces=2; S.cycles.diffuse_bounces=S.cycles.glossy_bounces=1; S.cycles.denoising_prefilter='FAST'; S.cycles.denoising_quality='BALANCED'; S.render.use_persistent_data=False
if os.environ.get('TH'): S.render.threads_mode='FIXED'; S.render.threads=int(os.environ['TH'])
def shoot(t,out):
    pose(t); S.render.filepath=os.path.abspath(out); bpy.ops.render.render(write_still=True)
if __name__=='__main__' and len(sys.argv)>1:
    import time; W=int(sys.argv[2]); S.render.resolution_x=W; S.render.resolution_y=W*16//9
    if sys.argv[1]=='stills':
        for t in sys.argv[3].split(','): c=time.time(); shoot(float(t),f'out/s_{float(t):05.2f}.jpg'); print(t,round(time.time()-c,1),flush=True)
    else:
        d=f'out/f{W}'; os.makedirs(d,exist_ok=True); st=int(os.environ.get('STEP',1)); S.render.image_settings.quality=96
        for i in range(int(sys.argv[3]),int(sys.argv[4]),st):
            fn=f'{d}/{i:04d}.jpg'
            if not os.path.exists(fn): c=time.time(); shoot(i/FPS,fn[:-4]+'_tmp.jpg'); os.rename(fn[:-4]+'_tmp.jpg',fn); print(i,round(time.time()-c,1),flush=True)
