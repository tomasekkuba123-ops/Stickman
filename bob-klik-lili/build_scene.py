# postavi scenu jednou a ulozi out/scena.blend
exec(open('render_sheet.py').read().split("if __name__")[0]); import os
os.makedirs('out',exist_ok=True); bpy.ops.wm.read_factory_settings(use_empty=True); S,cam=setup(1080,1920,16); O={}
for n in BUILD: R=BUILD[n](); O[n]=rig(n,R)
rng=np.random.default_rng(3); bpy.data.worlds['w'].node_tree.nodes['Background'].inputs[0].default_value=(*srgb(150,208,246),1)
bpy.data.objects['fl'].data.materials[0]=mat('Trava',srgb(126,192,84),.8,bump=.3,bs=6)
E=root('Kulisy'); E.scale=(1,1,1)
hill=[mat('Kopec1',srgb(112,182,78),.85),mat('Kopec2',srgb(140,202,96),.85),mat('Kopec3',srgb(98,168,84),.85)]
for i,(x,y,r,h) in enumerate(((-7,16,9,3.6),(6,18,10,4.4),(0,24,14,5.2))): ball(f'kopec{i}',(x,y,-.2),(r,5,h),hill[i],E,48,24)
tr=mat('Kmen',srgb(128,82,50),.7,bump=.4,bs=4); lf=[mat('Koruna1',srgb(74,156,62),.7,bump=.5,bs=5),mat('Koruna2',srgb(238,152,176),.7,bump=.5,bs=5)]
for i,(x,y,s,c) in enumerate(((-3.1,6,1.25,0),(3.3,7.5,1.5,1),(-1.7,11,1.5,1),(1.5,12,1.3,0),(5.4,11,1.7,0),(-5.4,10,1.6,0))):
    pipe(f'kmen{i}',[(x,y,0),(x+.05,y,s),(x-.05,y,2*s)],.16*s,tr,E)
    for j,(a,b,cc,q) in enumerate(((0,0,2.5,.85),(-.6,.1,2.15,.62),(.6,-.1,2.2,.66),(.05,-.45,2.1,.6))): ball(f'kor{i}{j}',(x+a*s,y+b*s,cc*s),q*s,lf[c],E)
cl=mat('Mrak',(1,1,1),.9)
for i,(x,z,s) in enumerate(((-5.5,10.5,1.3),(4.5,12.5,1.6),(-1,14.5,1.2))):
    for a,b,q in((0,0,1),(-1.1,-.2,.7),(1.1,-.15,.75),(.4,.4,.7)): ball('mrak',(x+a*s,27,z+b*s),(q*s,.6*s,.75*q*s),cl,E)
pet=[mat('Kvet1',(1,1,1),.6),mat('Kvet2',srgb(255,150,180),.6),mat('Kvet3',srgb(255,215,70),.6)]; st=mat('Stonek',srgb(80,150,60),.7); mid=mat('KvetStred',srgb(255,190,40),.6)
for i in range(34):
    x=rng.uniform(-3.4,3.4); y=rng.uniform(-2.2,5)
    if abs(x)<1.75 and -1.5<y<1.9: continue
    h=rng.uniform(.14,.26); pipe(f'st{i}',[(x,y,0),(x,y,h)],.012,st,E); ball(f'ks{i}',(x,y-.02,h),.035,mid,E,12,8)
    for k in range(5): a=k*2*pi/5; ball(f'kp{i}{k}',(x+.055*math.cos(a),y,h+.055*math.sin(a)),(.036,.016,.036),pet[i%3],E,10,6)
gr=mat('Trs',srgb(96,170,66),.8); vs=[];fs=[]
for i in range(2600):
    x=rng.uniform(-3.6,3.6); y=rng.uniform(-2.8,7); h=rng.uniform(.05,.13); a=rng.uniform(0,pi); w=.012; k=len(vs); vs+=[(x-w*math.cos(a),y-w*math.sin(a),0),(x+w*math.cos(a),y+w*math.sin(a),0),(x+rng.uniform(-.04,.04),y+rng.uniform(-.04,.04),h)]; fs.append((k,k+1,k+2))
put('trava',vs,fs,gr,E,smooth=False)
bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath('out/scena.blend'))
