import sys; exec(open('characters.py').read()); import addon_utils,time
def setup(rx,ry,spp):
    S=bpy.context.scene; addon_utils.enable('cycles'); S.render.engine='CYCLES'; c=S.cycles; c.samples=spp; c.use_denoising=True; c.max_bounces=3; c.diffuse_bounces=2
    r=S.render; r.resolution_x=rx; r.resolution_y=ry; r.image_settings.file_format='JPEG'; r.image_settings.quality=94; r.use_persistent_data=False  # True keeps stale poses of skinned meshes
    S.view_settings.view_transform='Standard'; S.view_settings.exposure=-.1
    w=bpy.data.worlds.new('w'); S.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.8,.86,.91,1); w.node_tree.nodes['Background'].inputs[1].default_value=.8
    def L(p,e,s,col,t=(0,0,1)):
        l=bpy.data.lights.new('l','AREA'); l.energy=e; l.size=s; l.color=col; o=bpy.data.objects.new('l',l); S.collection.objects.link(o); o.location=p; o.rotation_euler=(V(t)-V(p)).to_track_quat('-Z','Y').to_euler(); return o
    L((-3.5,-6,6.5),250,3,(1,.95,.88)); L((5,-5,2.5),90,4,(.85,.92,1)); L((2.5,5,5),260,2.5,(1,.97,.92))
    me=bpy.data.meshes.new('fl'); me.from_pydata([(-40,-40,0),(40,-40,0),(40,40,0),(-40,40,0)],[],[(0,1,2,3)]); me.materials.append(mat('Floor',(.72,.79,.85),.7)); S.collection.objects.link(bpy.data.objects.new('fl',me))
    cam=bpy.data.objects.new('cam',bpy.data.cameras.new('c')); S.collection.objects.link(cam); S.camera=cam; return S,cam
def shot(S,cam,p,t,lens,out):
    cam.location=p; cam.rotation_euler=(V(t)-V(p)).to_track_quat('-Z','Y').to_euler(); cam.data.lens=lens; S.render.filepath=os.path.abspath(out); bpy.ops.render.render(write_still=True)
import os
if __name__=='__main__':
    os.makedirs('out',exist_ok=True); bpy.ops.wm.read_factory_settings(use_empty=True); S,cam=setup(440,440,12)
    for n in (sys.argv[1:] or BUILD):
        t=time.time(); R=BUILD[n](); print(n,'built',round(time.time()-t,1),flush=True); h={'bob':.92,'klik':.66,'lili':1.06}[n]
        for i,a in enumerate((0,90,-90,180)):
            R.rotation_euler=(0,0,math.radians(a)*(-1)); shot(S,cam,(0,-11,h+.5),(0,0,h),{'bob':165,'klik':190,'lili':150}[n],f'out/{n}_{i}.jpg')
        for o in [R]+list(R.children_recursive): o.hide_render=True
