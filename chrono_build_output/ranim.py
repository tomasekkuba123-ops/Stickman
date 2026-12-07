import bpy, sys, time
argv = sys.argv[sys.argv.index('--')+1:]
pct, fs, fe = int(argv[0]), int(argv[1]), int(argv[2])
outdir = argv[3]
bpy.ops.wm.open_mainfile(filepath='/tmp/claude-0/s/562343099167/scratchpad/temple.blend')
sc = bpy.context.scene
sc.render.resolution_percentage = pct
sc.frame_start = fs; sc.frame_end = fe
sc.render.filepath = outdir + '/f'
sc.render.use_overwrite = False; sc.render.use_placeholder = True
t = time.time()
bpy.ops.render.render(animation=True)
print('ANIMTIME', time.time() - t)
