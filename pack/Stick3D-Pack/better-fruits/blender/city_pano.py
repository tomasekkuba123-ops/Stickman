# Fruit City night panorama (equirectangular) rendered with Cycles on CPU.
# usage: python3 city_pano.py out.png [width] [samples]
import bpy, random, math, sys

out = sys.argv[1] if len(sys.argv) > 1 else "pano.png"
W = int(sys.argv[2]) if len(sys.argv) > 2 else 2048
SAMPLES = int(sys.argv[3]) if len(sys.argv) > 3 else 48
random.seed(5)

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene

def emis_mat(name, col, strength):
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; nt.nodes.clear()
    o = nt.nodes.new("ShaderNodeOutputMaterial"); e = nt.nodes.new("ShaderNodeEmission")
    e.inputs["Color"].default_value = (*col, 1); e.inputs["Strength"].default_value = strength
    nt.links.new(e.outputs[0], o.inputs[0]); return m

def tower_mat(name, base, win_a, win_b, scale):
    """dark facade with a grid of lit / unlit windows (brick texture = window grid)"""
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; nt.nodes.clear(); L = nt.links.new
    o = nt.nodes.new("ShaderNodeOutputMaterial")
    geo = nt.nodes.new("ShaderNodeNewGeometry"); sp = nt.nodes.new("ShaderNodeSeparateXYZ")
    ad = nt.nodes.new("ShaderNodeMath"); ad.operation = "ADD"; cb = nt.nodes.new("ShaderNodeCombineXYZ")
    L(geo.outputs["Position"], sp.inputs[0]); L(sp.outputs["X"], ad.inputs[0]); L(sp.outputs["Y"], ad.inputs[1])
    L(ad.outputs[0], cb.inputs["X"]); L(sp.outputs["Z"], cb.inputs["Y"])
    br = nt.nodes.new("ShaderNodeTexBrick")
    br.offset = 0.0; br.squash = 1.0
    br.inputs["Color1"].default_value = (*win_a, 1)
    br.inputs["Color2"].default_value = (*win_b, 1)
    br.inputs["Mortar"].default_value = (0, 0, 0, 1)
    br.inputs["Scale"].default_value = scale
    br.inputs["Mortar Size"].default_value = 0.035
    br.inputs["Bias"].default_value = 0.1
    br.inputs["Brick Width"].default_value = 0.5
    br.inputs["Row Height"].default_value = 0.4
    L(cb.outputs[0], br.inputs["Vector"])
    em = nt.nodes.new("ShaderNodeEmission"); em.inputs["Strength"].default_value = 1.1
    L(br.outputs["Color"], em.inputs["Color"])
    bs = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bs.inputs["Base Color"].default_value = (*base, 1); bs.inputs["Roughness"].default_value = 0.35
    mix = nt.nodes.new("ShaderNodeMixShader")
    L(br.outputs["Fac"], mix.inputs["Fac"])           # mortar (fac=1) -> facade, windows (fac=0) -> glow
    L(em.outputs[0], mix.inputs[1]); L(bs.outputs[0], mix.inputs[2])
    L(mix.outputs[0], o.inputs[0]); return m

towers = [
    tower_mat("t_warm", (0.02, 0.01, 0.04), (1.0, 0.75, 0.35), (0.03, 0.02, 0.05), 0.3),
    tower_mat("t_cyan", (0.01, 0.02, 0.05), (0.3, 0.9, 1.0), (0.02, 0.02, 0.06), 0.35),
    tower_mat("t_pink", (0.04, 0.01, 0.05), (1.0, 0.35, 0.8), (0.03, 0.01, 0.05), 0.28),
    tower_mat("t_mix", (0.02, 0.01, 0.03), (1.0, 0.9, 0.7), (0.5, 0.2, 0.9), 0.4),
]
neons = [emis_mat("n_pink", (1.0, 0.1, 0.55), 12), emis_mat("n_cyan", (0.1, 0.9, 1.0), 12),
         emis_mat("n_purple", (0.6, 0.2, 1.0), 10), emis_mat("n_orange", (1.0, 0.45, 0.1), 10)]

def box(x, y, z, sx, sy, sz, mat):
    bpy.ops.mesh.primitive_cube_add(size=1, location=(x, y, z))
    o = bpy.context.object; o.scale = (sx, sy, sz); o.data.materials.append(mat); return o

# skyline: rings of towers around the camera, taller further out; a bay to the east
for i in range(520):
    a = random.uniform(0, 2 * math.pi); r = random.uniform(45, 320)
    x, y = r * math.cos(a), r * math.sin(a)
    if x > 15 and abs(y) < 1.1 * x: continue          # open water (east) for the reflections
    h = random.uniform(8, 30) + (r / 320) * random.uniform(10, 85)
    w = random.uniform(6, 16); d = random.uniform(6, 16)
    box(x, y, h / 2, w, d, h, random.choice(towers))
    if random.random() < 0.55:                       # neon crown / stripe
        n = random.choice(neons)
        box(x, y, h + 0.3, w * 1.02, d * 1.02, 0.5, n)
        if random.random() < 0.4: box(x, y, h * random.uniform(0.3, 0.8), w * 1.03, d * 1.03, 0.35, n)
    if random.random() < 0.12:                       # antenna light
        box(x, y, h + 4, 0.3, 0.3, 8, emis_mat("ant", (1, 0.1, 0.2), 20))

# far skyline across the bay
for i in range(90):
    a = random.uniform(-0.75, 0.75); r = random.uniform(420, 520)
    h = random.uniform(15, 70); w = random.uniform(10, 24)
    box(r * math.cos(a), r * math.sin(a), h / 2, w, w, h, random.choice(towers))
    if random.random() < 0.5: box(r * math.cos(a), r * math.sin(a), h + 0.5, w * 1.02, w * 1.02, 0.9, random.choice(neons))

# ground + bay water (glossy, reflects the neon)
g = bpy.data.materials.new("water"); g.use_nodes = True
p = g.node_tree.nodes["Principled BSDF"]
p.inputs["Base Color"].default_value = (0.02, 0.01, 0.04, 1); p.inputs["Roughness"].default_value = 0.06
bpy.ops.mesh.primitive_plane_add(size=2000, location=(0, 0, 0)); bpy.context.object.data.materials.append(g)
# distant palm-lined promenade lights along the shore
for k in range(40):
    y = -150 + k * 7.5
    box(18, y, 3, 0.3, 0.3, 6, neons[k % 2])

# sky: deep purple overhead, hot pink / orange glow at the horizon
wd = bpy.data.worlds.new("w"); sc.world = wd; wd.use_nodes = True
nt = wd.node_tree; nt.nodes.clear(); L = nt.links.new
o = nt.nodes.new("ShaderNodeOutputWorld"); bg = nt.nodes.new("ShaderNodeBackground")
tc = nt.nodes.new("ShaderNodeTexCoord"); sep = nt.nodes.new("ShaderNodeSeparateXYZ")
ramp = nt.nodes.new("ShaderNodeValToRGB")
L(tc.outputs["Generated"], sep.inputs[0]); L(sep.outputs["Z"], ramp.inputs["Fac"])
cr = ramp.color_ramp
cr.elements[0].position = 0.5; cr.elements[0].color = (1.0, 0.3, 0.35, 1)
cr.elements[1].position = 0.8; cr.elements[1].color = (0.02, 0.005, 0.06, 1)
e = cr.elements.new(0.515); e.color = (0.85, 0.08, 0.45, 1)
e = cr.elements.new(0.55); e.color = (0.22, 0.03, 0.3, 1)
L(ramp.outputs[0], bg.inputs["Color"]); bg.inputs["Strength"].default_value = 1.0
L(bg.outputs[0], o.inputs[0])

# panoramic camera on a rooftop
cam = bpy.data.cameras.new("cam"); cam.type = "PANO"
try: cam.panorama_type = "EQUIRECTANGULAR"
except AttributeError: cam.cycles.panorama_type = "EQUIRECTANGULAR"
co = bpy.data.objects.new("cam", cam); sc.collection.objects.link(co); sc.camera = co
co.location = (0, 0, 30); co.rotation_euler = (math.pi / 2, 0, -math.pi / 2)   # looks along +x (the bay) at u=0.5

sc.render.engine = "CYCLES"; sc.cycles.device = "CPU"; sc.cycles.samples = SAMPLES
sc.cycles.use_denoising = True
sc.render.resolution_x = W; sc.render.resolution_y = W // 2; sc.render.resolution_percentage = 100
sc.view_settings.view_transform = "Standard"
sc.render.image_settings.file_format = "PNG"; sc.render.filepath = out
bpy.ops.render.render(write_still=True)
print("wrote", out)
