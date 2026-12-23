import sys; exec(open('render_sheet.py').read().split("if __name__")[0]); exec(open('face.py').read())
n=sys.argv[1]; fn=os.path.abspath(f'out/rig_{n}.blend')
if os.path.exists(fn): bpy.ops.wm.open_mainfile(filepath=fn); S=bpy.context.scene; cam=S.camera; R=bpy.data.objects[n.title()]; o=bpy.data.objects[n.title()+'_rig']
else: bpy.ops.wm.read_factory_settings(use_empty=True); S,cam=setup(420,420,10); R=BUILD[n](); o=rig(n,R); bpy.ops.wm.save_as_mainfile(filepath=fn)
face(n,R,o); h={'bob':1.12,'klik':.8,'lili':1.65}[n]; L={'bob':200,'klik':200,'lili':200}[n]
for i,(b,m,a) in enumerate(((0,0,0),(.5,.5,0),(1,1,0),(1,1,35))): blink(n,b); mouth(n,m); R.rotation_euler=(0,0,math.radians(a)); shot(S,cam,(0,-11,h+.3),(0,0,h),L,f'out/face_{n}{i}.jpg')
