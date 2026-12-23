import sys; exec(open('render_sheet.py').read().split("if __name__")[0]); os.makedirs('out',exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True); S,cam=setup(1080,1080,24)
P=dict(bob=(-1.5,.1,12),klik=(.05,-.75,0),lili=(1.45,.15,-12)); O={}
for n in BUILD: R=BUILD[n](); O[n]=rig(n,R); R.location=(P[n][0],P[n][1],0); R.rotation_euler=(0,0,math.radians(P[n][2]))
o=O['bob']; turn(o,'arm.L','Y',-75); turn(o,'hand.L','Y',-35); turn(o,'head','Y',7); turn(o,'arm.R','Y',-12)
o=O['klik']; turn(o,'body','Y',-5); turn(o,'eye.L','Y',8); turn(o,'fore.L','X',25); turn(o,'arm.R','Y',10)
o=O['lili']; turn(o,'arm.L','Y',-80); turn(o,'fore.L','Y',-40); turn(o,'head','Y',-6); turn(o,'arm.R','X',-35); turn(o,'fore.R','X',-45)
shot(S,cam,(0,-11,1.7),(0,0,1.08),80,'out/group.jpg')
bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath('out/postavy.blend'),compress=True)
