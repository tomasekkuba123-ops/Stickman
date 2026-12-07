"""
1 CUT vs 10,000 CUTS  -  Christmas Candy Cane  (Unreal Texture Lab)
Vertical 1080x1920, 30 fps, 15 s. Blender 3.6 - 5.x, Cycles.

Run headless:
  blender -b -P candy_cane_cuts.py -- --preview            # fast low-quality test (540x960, few samples)
  blender -b -P candy_cane_cuts.py                         # final render
  blender -b -P candy_cane_cuts.py -- --frames 1-80        # only a frame range (resumable)
  blender -b -P candy_cane_cuts.py -- --no-render          # only build + save .blend
  (also works with the bpy module:  python candy_cane_cuts.py -- --preview)
Options: --out DIR (default ./renders), --exposure 0.5, --samples 64, --no-labels

Frames go to DIR/frames/0001.png ...; existing frames are skipped (resume after timeout).
DIR/events.json holds every cut (frame, stage) for the HUD overlay and the sound (short_post.py).
If ffmpeg exists, candy_cane.mp4 is assembled automatically when all frames are done:
  ffmpeg -y -framerate 30 -i renders/frames/%04d.png -c:v libx264 -pix_fmt yuv420p -crf 18 renders/candy_cane.mp4
"""
import bpy, bmesh, math, random, sys, os, shutil, subprocess, json
from mathutils import Vector

# ---------------------------------------------------------------- args
argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []


def arg_value(name, default=None):
    if name in argv:
        i = argv.index(name)
        if i + 1 < len(argv):
            return argv[i + 1]
    return default


PREVIEW = "--preview" in argv
NO_RENDER = "--no-render" in argv
NO_LABELS = "--no-labels" in argv
OUT_DIR = os.path.abspath(arg_value("--out", "renders"))
FRAMES = arg_value("--frames")
EXPOSURE = float(arg_value("--exposure", "0"))
SAMPLES = int(arg_value("--samples", "12" if PREVIEW else "64"))

FPS = 30
FRAME_END = 450
CANE_LEN = 0.20     # straight part, metres
CANE_R = 0.012      # radius
HOOK_R = 0.03       # hook bend radius
Z = Vector((0, 0, 1))
random.seed(12)

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
prefs_edit = bpy.context.preferences.edit


def interp(kind):
    prefs_edit.keyframe_new_interpolation_type = kind


def link(ob, coll=None):
    (coll or scene.collection).objects.link(ob)
    return ob


# ---------------------------------------------------------------- materials
def set_input(node, names, value):
    for n in names:
        if n in node.inputs:
            node.inputs[n].default_value = value
            return True
    return False


def principled(name, color, rough=0.4, metal=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes.get("Principled BSDF")
    set_input(b, ["Base Color"], (*color, 1))
    set_input(b, ["Roughness"], rough)
    set_input(b, ["Metallic"], metal)
    return m, b


def emission_mat(name, color, strength):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    for n in list(nt.nodes):
        nt.nodes.remove(n)
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    em = nt.nodes.new("ShaderNodeEmission")
    em.inputs["Color"].default_value = (*color, 1)
    em.inputs["Strength"].default_value = strength
    nt.links.new(em.outputs[0], out.inputs["Surface"])
    return m


def candy_material():
    """White candy with helical red stripes. Stripes only in the outer skin,
    so every cut face shows a white core with red dashes around the rim."""
    m, b = principled("Candy", (1, 1, 1), rough=0.2)
    nt, N, Lk = m.node_tree, m.node_tree.nodes, m.node_tree.links

    def uv_split(name):
        n = N.new("ShaderNodeUVMap")
        n.uv_map = name
        s = N.new("ShaderNodeSeparateXYZ")
        Lk.new(n.outputs["UV"], s.inputs[0])
        return s

    uv, rd = uv_split("UVMap"), uv_split("Rad")

    def M(op, a, b_=None):
        n = N.new("ShaderNodeMath")
        n.operation = op
        for i, v in enumerate((a, b_)):
            if v is None:
                continue
            if isinstance(v, (int, float)):
                n.inputs[i].default_value = v
            else:
                Lk.new(v, n.inputs[i])
        return n.outputs[0]

    t = M('FRACT', M('ADD', M('MULTIPLY', uv.outputs['X'], 3.0),
                     M('MULTIPLY', uv.outputs['Y'], 1 / 0.07)))
    thick = M('LESS_THAN', t, 0.17)
    thin = M('MULTIPLY', M('GREATER_THAN', t, 0.25), M('LESS_THAN', t, 0.29))
    stripe = M('MINIMUM', M('ADD', thick, thin), 1.0)
    mask = M('MULTIPLY', stripe, M('GREATER_THAN', rd.outputs['X'], 0.9))
    ramp = N.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].color = (0.93, 0.91, 0.87, 1)
    ramp.color_ramp.elements[1].color = (0.78, 0.01, 0.02, 1)
    Lk.new(mask, ramp.inputs[0])
    Lk.new(ramp.outputs[0], b.inputs["Base Color"])
    if "Subsurface Color" in b.inputs:
        Lk.new(ramp.outputs[0], b.inputs["Subsurface Color"])
    if "Subsurface Weight" in b.inputs:          # Blender 4+
        b.inputs["Subsurface Weight"].default_value = 0.5
        set_input(b, ["Subsurface Scale"], 0.004)
    else:                                         # Blender 3.x
        set_input(b, ["Subsurface"], 0.004)
    set_input(b, ["Coat Weight", "Clearcoat"], 0.4)
    return m


def wood_material():
    m, b = principled("BoardWood", (0.4, 0.25, 0.13), rough=0.55)
    N, Lk = m.node_tree.nodes, m.node_tree.links
    tc = N.new("ShaderNodeTexCoord")
    wave = N.new("ShaderNodeTexWave")
    wave.wave_type = 'BANDS'
    try:
        wave.bands_direction = 'X'
    except Exception:
        pass
    wave.inputs["Scale"].default_value = 25
    wave.inputs["Distortion"].default_value = 7
    wave.inputs["Detail"].default_value = 4
    set_input(wave, ["Detail Scale"], 1.5)
    Lk.new(tc.outputs["Object"], wave.inputs["Vector"])
    ramp = N.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].color = (0.30, 0.16, 0.07, 1)
    ramp.color_ramp.elements[1].color = (0.55, 0.35, 0.18, 1)
    Lk.new(wave.outputs["Fac"], ramp.inputs[0])
    Lk.new(ramp.outputs[0], b.inputs["Base Color"])
    bump = N.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = 0.08
    set_input(bump, ["Distance"], 0.0005)
    Lk.new(wave.outputs["Fac"], bump.inputs["Height"])
    Lk.new(bump.outputs["Normal"], b.inputs["Normal"])
    return m


CANDY = candy_material()
WOOD = wood_material()
CLOTH, _ = principled("RedCloth", (0.22, 0.012, 0.015), rough=0.95)
STEEL, _ = principled("Steel", (0.86, 0.87, 0.89), rough=0.12, metal=1.0)
HANDLE, _ = principled("HandleWood", (0.05, 0.025, 0.015), rough=0.35)
ETCH, _ = principled("Etch", (0.22, 0.22, 0.23), rough=0.6, metal=1.0)
BURN, _ = principled("BurnedWood", (0.06, 0.03, 0.015), rough=0.85)
GOLD, _ = principled("Gold", (1.0, 0.72, 0.3), rough=0.2, metal=1.0)
REDGLASS, _ = principled("RedOrnament", (0.6, 0.02, 0.03), rough=0.08)
GRAIN_W, gw = principled("GrainWhite", (0.92, 0.9, 0.86), rough=0.3)
GRAIN_R, gr = principled("GrainRed", (0.75, 0.01, 0.02), rough=0.3)


# ---------------------------------------------------------------- mesh helpers
def mesh_obj(name, bm, mat, smooth=False):
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    if smooth:
        me.polygons.foreach_set("use_smooth", [True] * len(me.polygons))
    me.materials.append(mat)
    return link(bpy.data.objects.new(name, me))


def box(name, dims, center, mat):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    bmesh.ops.scale(bm, vec=dims, verts=bm.verts)
    bmesh.ops.translate(bm, vec=center, verts=bm.verts)
    return mesh_obj(name, bm, mat)


def sphere(name, radius, loc, mat):
    bm = bmesh.new()
    try:
        bmesh.ops.create_uvsphere(bm, u_segments=32, v_segments=16, radius=radius)
    except TypeError:
        bmesh.ops.create_uvsphere(bm, u_segments=32, v_segments=16, diameter=radius)
    ob = mesh_obj(name, bm, mat, smooth=True)
    ob.location = loc
    return ob


def text_obj(name, body, size, mat, extrude=0.0):
    tc = bpy.data.curves.new(name, "FONT")
    tc.body = body
    tc.size = size
    tc.align_x = 'CENTER'
    tc.align_y = 'CENTER'
    tc.extrude = extrude
    tc.materials.append(mat)
    return link(bpy.data.objects.new(name, tc))


# ---------------------------------------------------------------- candy cane builder
def build_cane(name, n_cuts, seg, gap):
    """Straight part split into n_cuts+1 slices + hook. One mesh; a 'Spread'
    shape key pushes slices apart along Y. UVMap: u = angle, v = length."""
    verts, vpiece, faces, fuv, frad, fsmooth = [], [], [], [], [], []
    L, R, RI = CANE_LEN, CANE_R, 0.86

    def ring(P, T, radius, piece):
        T = T.normalized()
        B = T.cross(Z).normalized()
        Nn = B.cross(T)
        i0 = len(verts)
        for k in range(seg):
            a = 2 * math.pi * k / seg
            verts.append(P + radius * (math.cos(a) * B + math.sin(a) * Nn))
            vpiece.append(piece)
        return i0

    def side(i0, i1, s0, s1):
        for k in range(seg):
            k1 = (k + 1) % seg
            u0, u1 = k / seg, (k + 1) / seg
            faces.append((i0 + k, i1 + k, i1 + k1, i0 + k1))
            fuv.append(((u0, s0), (u0, s1), (u1, s1), (u1, s0)))
            frad.append((1, 1, 1, 1))
            fsmooth.append(True)

    def cap(P, T, s, piece, end):
        o = ring(P, T, R, piece)
        n = ring(P, T, R * RI, piece)
        for k in range(seg):
            k1 = (k + 1) % seg
            u0, u1 = k / seg, (k + 1) / seg
            if end:
                faces.append((o + k, n + k, n + k1, o + k1))
                fuv.append(((u0, s), (u0, s), (u1, s), (u1, s)))
                frad.append((1, RI, RI, 1))
            else:
                faces.append((o + k, o + k1, n + k1, n + k))
                fuv.append(((u0, s), (u1, s), (u1, s), (u0, s)))
                frad.append((1, 1, RI, RI))
            fsmooth.append(False)
        ks = list(range(seg))
        if end:
            ks.reverse()
        faces.append(tuple(n + k for k in ks))
        fuv.append(tuple((k / seg, s) for k in ks))
        frad.append(tuple(RI for _ in ks))
        fsmooth.append(False)

    Ty = Vector((0, 1, 0))
    b = [-L / 2 + L * j / (n_cuts + 1) for j in range(n_cuts + 2)]
    for j in range(n_cuts + 1):
        P0, P1 = Vector((0, b[j], R)), Vector((0, b[j + 1], R))
        r0, r1 = ring(P0, Ty, R, j), ring(P1, Ty, R, j)
        side(r0, r1, b[j] + L / 2, b[j + 1] + L / 2)
        cap(P0, Ty, b[j] + L / 2, j, False)
        cap(P1, Ty, b[j + 1] + L / 2, j, True)

    # hook, lying flat on the board, attached to the last slice
    steps, prev = 28, None
    for i in range(steps + 1):
        th = math.pi * (1 - i / steps)
        P = Vector((HOOK_R + HOOK_R * math.cos(th), L / 2 + HOOK_R * math.sin(th), R))
        T = Vector((math.sin(th), -math.cos(th), 0))
        s = L + HOOK_R * (math.pi - th)
        r = ring(P, T, R, n_cuts)
        if prev:
            side(prev[0], r, prev[1], s)
        prev = (r, s)
    cap(P, T, s, n_cuts, True)

    me = bpy.data.meshes.new(name)
    me.from_pydata([tuple(v) for v in verts], [], faces)
    uvl = me.uv_layers.new(name="UVMap")
    rdl = me.uv_layers.new(name="Rad")
    uvl.data.foreach_set("uv", [c for f in fuv for corner in f for c in corner])
    rdl.data.foreach_set("uv", [c for f in frad for r in f for c in (r, 0.0)])
    me.polygons.foreach_set("use_smooth", fsmooth)
    me.update()
    me.materials.append(CANDY)
    ob = link(bpy.data.objects.new(name, me))

    if gap and n_cuts:
        ob.shape_key_add(name="Basis")
        sk = ob.shape_key_add(name="Spread", from_mix=False)
        co = [0.0] * (len(verts) * 3)
        sk.data.foreach_get("co", co)
        c = n_cuts / 2
        for i, p in enumerate(vpiece):
            co[i * 3 + 1] += (p - c) * gap
        sk.data.foreach_set("co", co)
        me.update()
    return ob


# ---------------------------------------------------------------- set
box("Board", (0.6, 0.6, 0.03), (0, 0, -0.015), WOOD)
bm = bmesh.new()
for x, y in ((-3, -3), (3, -3), (3, 3), (-3, 3)):
    bm.verts.new((x, y, -0.03))
bm.faces.new(bm.verts)
mesh_obj("Tablecloth", bm, CLOTH)

brand = text_obj("BoardBrand", "UNREAL TEXTURE LAB", 0.014, BURN, extrude=0.00015)
brand.location = (0, -0.235, 0.0002)

# out-of-focus Christmas lights + ornaments behind the board
light_cols = [(1.0, 0.6, 0.25), (1.0, 0.75, 0.4), (1.0, 0.12, 0.05), (0.15, 1.0, 0.25), (1.0, 0.85, 0.5)]
for i in range(34):
    col = random.choice(light_cols)
    s = sphere(f"Bulb{i}", 0.005, (random.uniform(-0.32, 0.32), random.uniform(0.34, 0.75), -0.024),
               emission_mat(f"BulbMat{i}", col, 25))
sphere("OrnamentGold", 0.025, (-0.2, 0.45, -0.005), GOLD)
sphere("OrnamentRed", 0.03, (0.21, 0.52, 0.0), REDGLASS)
sphere("OrnamentGold2", 0.02, (0.04, 0.64, -0.01), GOLD)

# ---------------------------------------------------------------- camera
target = link(bpy.data.objects.new("Target", None))
target.location = (0, 0.005, 0.012)

cam_data = bpy.data.cameras.new("Cam")
cam_data.lens = 35
cam_data.sensor_fit = 'VERTICAL'
cam_data.sensor_height = 36
cam_data.dof.use_dof = True
cam_data.dof.focus_object = target
cam_data.dof.aperture_fstop = 3.5
cam = link(bpy.data.objects.new("Cam", cam_data))
scene.camera = cam
con = cam.constraints.new('TRACK_TO')
con.target, con.track_axis, con.up_axis = target, 'TRACK_NEGATIVE_Z', 'UP_Y'
interp('BEZIER')
cam.location = (0, -0.33, 0.36)
cam.keyframe_insert("location", frame=1)
cam.location = (0, -0.305, 0.33)            # slow push-in
cam.keyframe_insert("location", frame=FRAME_END)


# ---------------------------------------------------------------- lights
def area(name, loc, size, energy, color):
    ld = bpy.data.lights.new(name, 'AREA')
    ld.size, ld.energy, ld.color = size, energy, color
    ob = link(bpy.data.objects.new(name, ld))
    ob.location = loc
    c = ob.constraints.new('TRACK_TO')
    c.target, c.track_axis, c.up_axis = target, 'TRACK_NEGATIVE_Z', 'UP_Y'


area("Key", (-0.35, -0.25, 0.5), 0.5, 8, (1.0, 0.92, 0.82))
area("Rim", (0.15, 0.55, 0.35), 0.3, 6, (0.85, 0.9, 1.0))
area("Fill", (0.45, -0.3, 0.2), 0.6, 2, (1.0, 0.95, 0.9))

world = bpy.data.worlds.new("World")
scene.world = world
world.use_nodes = True
bg = world.node_tree.nodes.get("Background")
if bg:
    bg.inputs["Color"].default_value = (0.012, 0.01, 0.012, 1)

# ---------------------------------------------------------------- knife
knife = link(bpy.data.objects.new("Knife", None))
prof = [(-0.16, 0.014), (-0.13, 0.002), (-0.09, 0.0), (0.06, 0.0), (0.06, 0.048), (-0.06, 0.046), (-0.13, 0.03)]
t = 0.001
bm = bmesh.new()
F = [bm.verts.new((x, -t, z)) for x, z in prof]
Bk = [bm.verts.new((x, t, z)) for x, z in prof]
bm.faces.new(F)
bm.faces.new(list(reversed(Bk)))
for i in range(len(prof)):
    j = (i + 1) % len(prof)
    bm.faces.new((F[i], Bk[i], Bk[j], F[j]))
blade = mesh_obj("Blade", bm, STEEL)
blade.parent = knife
bev = blade.modifiers.new("Bevel", 'BEVEL')
bev.width, bev.segments = 0.0004, 2
handle = box("Handle", (0.13, 0.016, 0.028), (0.125, 0, 0.026), HANDLE)
handle.parent = knife
hb = handle.modifiers.new("Bevel", 'BEVEL')
hb.width, hb.segments = 0.004, 3
kb = text_obj("KnifeBrand", "UNREAL TEXTURE LAB", 0.0075, ETCH)
kb.parent = knife
kb.location = (-0.045, -t - 0.00005, 0.022)
kb.rotation_euler = (math.pi / 2, 0, 0)

# ---------------------------------------------------------------- stages
STAGES = [
    dict(n=1,     start=1,   end=80,  chop=(20, 40),   label="1 CUT",       gap=0.035,   fast=False),
    dict(n=10,    start=81,  end=165, chop=(92, 132),  label="10 CUTS",     gap=0.008,   fast=False),
    dict(n=100,   start=166, end=255, chop=(176, 226), label="100 CUTS",    gap=0.0006,  fast=True),
    dict(n=1000,  start=256, end=345, chop=(266, 316), label="1,000 CUTS",  gap=0.00005, fast=True),
    dict(n=10000, start=346, end=450, chop=(356, 384), label="10,000 CUTS", gap=None,    fast=True),
]
HIDE_Z = -5.0


def visibility(ob, ranges):
    interp('CONSTANT')
    ob.location.z = HIDE_Z
    ob.keyframe_insert("location", index=2, frame=0)
    for a, b_ in ranges:
        ob.location.z = 0.0
        ob.keyframe_insert("location", index=2, frame=a)
        ob.location.z = HIDE_Z
        ob.keyframe_insert("location", index=2, frame=b_)


for si, s in enumerate(STAGES[:4]):
    ob = build_cane(f"Cane_{s['n']}", s['n'], 40 if s['n'] < 1000 else 32, s['gap'])
    visibility(ob, [(0 if si == 0 else s['start'] - 0.4, s['end'] + 0.4)])
    kbk = ob.data.shape_keys.key_blocks["Spread"]
    c0, c1 = s['chop']
    sp0 = c0 + 0.45 * (c1 - c0) / s['n'] if not s['fast'] else c0
    interp('BEZIER')
    kbk.value = 0.0
    kbk.keyframe_insert("value", frame=sp0)
    kbk.value = 1.0
    kbk.keyframe_insert("value", frame=c1 + 8)

last = STAGES[4]
whole = build_cane("Cane_whole", 0, 40, None)
visibility(whole, [(last['start'] - 0.4, last['chop'][1] + 0.5)])

# ---- 10,000 cuts: candy dust pile (hair particles instancing grains)
grains = bpy.data.collections.new("Grains")
scene.collection.children.link(grains)


def grain(name, mat, kind, sc):
    bm_ = bmesh.new()
    if kind == "cube":
        bmesh.ops.create_cube(bm_, size=2.0)
    else:
        try:
            bmesh.ops.create_icosphere(bm_, subdivisions=1, radius=1.0)
        except TypeError:
            bmesh.ops.create_icosphere(bm_, subdivisions=1, diameter=1.0)
    bmesh.ops.scale(bm_, vec=sc, verts=bm_.verts)
    me = bpy.data.meshes.new(name)
    bm_.to_mesh(me)
    bm_.free()
    me.materials.append(mat)
    ob = bpy.data.objects.new(name, me)
    grains.objects.link(ob)


grain("GW1", GRAIN_W, "cube", (1, 0.8, 0.6))
grain("GW2", GRAIN_W, "ico", (1, 0.7, 0.8))
grain("GW3", GRAIN_W, "cube", (1, 1, 0.5))
grain("GR1", GRAIN_R, "cube", (1, 0.8, 0.6))
grain("GR2", GRAIN_R, "ico", (1, 0.7, 0.8))
bpy.context.view_layer.layer_collection.children["Grains"].exclude = True

bm = bmesh.new()
try:
    bmesh.ops.create_uvsphere(bm, u_segments=48, v_segments=24, radius=1.0)
except TypeError:
    bmesh.ops.create_uvsphere(bm, u_segments=48, v_segments=24, diameter=1.0)
bmesh.ops.scale(bm, vec=(0.034, 0.14, 0.016), verts=bm.verts)
bmesh.ops.translate(bm, vec=(0.008, 0.015, 0), verts=bm.verts)
bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.z < -1e-5], context='VERTS')
powder = mesh_obj("Powder", bm, GRAIN_W)
powder.show_instancer_for_render = False
powder.show_instancer_for_viewport = False


def particles(name, count, size, rand, seed):
    powder.modifiers.new(name, 'PARTICLE_SYSTEM')
    ps = powder.particle_systems[-1]
    ps.seed = seed
    st = ps.settings
    st.type = 'HAIR'
    st.use_advanced_hair = True
    st.hair_length = 0.002
    st.count = count
    st.emit_from = 'FACE'
    st.distribution = 'RAND'
    st.use_even_distribution = True
    st.render_type = 'COLLECTION'
    st.instance_collection = grains
    st.use_collection_pick_random = True
    st.particle_size = size
    st.size_random = rand
    st.use_rotations = True
    st.rotation_mode = 'NOR'
    st.rotation_factor_random = 1.0
    st.phase_factor_random = 2.0
    try:
        st.display_percentage = 5
    except Exception:
        pass


particles("Dust", 15000 if PREVIEW else 45000, 0.0007, 0.6, 3)
particles("Chunks", 600 if PREVIEW else 1500, 0.0018, 0.5, 9)
visibility(powder, [(last['chop'][1] + 0.5, FRAME_END + 1)])

# ---------------------------------------------------------------- knife animation
KX, UP, MID, DOWN, HOP = 0.04, 0.075, 0.05, 0.0006, 0.03


def kkey(f, y, z):
    knife.location = (KX, y, z)
    knife.keyframe_insert("location", frame=f)


# ======== everything below this line completes the truncated original script ========
EVENTS = []          # (frame, stage n, kind) for the HUD counter and the sound

interp('LINEAR')
L = CANE_LEN
for si, s in enumerate(STAGES):
    n, (c0, c1) = s['n'], s['chop']
    y_first, y_last = -L / 2 + L / (n + 1), L / 2 - L / (n + 1)
    kkey(0 if si == 0 else s['start'] - 0.4, y_first, UP)
    if not s['fast']:
        d = (c1 - c0) / n
        hi = UP if n == 1 else MID
        kkey(c0, y_first, hi)
        for i in range(n):
            y = -L / 2 + L * (i + 1) / (n + 1)
            tt = c0 + i * d
            kkey(tt, y, hi)
            kkey(tt + 0.45 * d, y, DOWN)
            kkey(tt + 0.9 * d, y, hi)
            EVENTS.append((tt + 0.45 * d, n, "slow" if n == 1 else "cut"))
    else:
        kkey(c0 - 5, y_first, 0.045)
        for f in range(c0, c1 + 1):
            y = y_first + (y_last - y_first) * (f - c0) / max(1, c1 - c0)
            # a blur of chops: blade bounces between the board and a small hop every frame
            kkey(f, y, DOWN if (f - c0) % 2 == 0 else HOP * (0.6 if n < 1000 else 0.35))
            if (f - c0) % 2 == 0:
                EVENTS.append((f, n, "chop"))
        if n == 10000:
            EVENTS.append((c1 + 0.5, n, "dust"))
    # lift the knife out of frame after the stage
    kkey(c1 + 6, y_last, UP)
    kkey(s['end'] - 2, y_last, UP + 0.02)

# ---------------------------------------------------------------- powder pile via Geometry Nodes
# Hair particles instancing an excluded collection render nothing in Blender 5, so the same pile
# (dust + chunks on the dome) is scattered with Geometry Nodes instead when that is available.
def gn_powder():
    for mname in [m.name for m in powder.modifiers if m.type == 'PARTICLE_SYSTEM']:
        powder.modifiers.remove(powder.modifiers[mname])
    tree = bpy.data.node_groups.new("PowderScatter", "GeometryNodeTree")
    if hasattr(tree, "interface"):
        tree.interface.new_socket("Geometry", in_out="INPUT", socket_type="NodeSocketGeometry")
        tree.interface.new_socket("Geometry", in_out="OUTPUT", socket_type="NodeSocketGeometry")
    else:
        tree.inputs.new("NodeSocketGeometry", "Geometry")
        tree.outputs.new("NodeSocketGeometry", "Geometry")
    N_, Lk_ = tree.nodes, tree.links
    gin, gout = N_.new("NodeGroupInput"), N_.new("NodeGroupOutput")
    coll = N_.new("GeometryNodeCollectionInfo")
    coll.inputs["Collection"].default_value = grains
    coll.inputs["Separate Children"].default_value = True
    coll.inputs["Reset Children"].default_value = True
    join = N_.new("GeometryNodeJoinGeometry")
    for density, size, rnd, seed in ((15000 if PREVIEW else 45000, 0.0007, 0.6, 3),
                                     (600 if PREVIEW else 1500, 0.0018, 0.5, 9)):
        dist = N_.new("GeometryNodeDistributePointsOnFaces")
        dist.distribute_method = 'RANDOM'
        area_ = 0.0
        for f in powder.data.polygons:
            area_ += f.area
        dist.inputs["Density"].default_value = density / max(area_, 1e-6)
        dist.inputs["Seed"].default_value = seed
        Lk_.new(gin.outputs[0], dist.inputs["Mesh"])
        inst = N_.new("GeometryNodeInstanceOnPoints")
        inst.inputs["Pick Instance"].default_value = True
        Lk_.new(dist.outputs["Points"], inst.inputs["Points"])
        Lk_.new(coll.outputs[0], inst.inputs["Instance"])
        ridx = N_.new("FunctionNodeRandomValue")
        ridx.data_type = 'INT'
        ridx.inputs["Min"].default_value = 0
        ridx.inputs["Max"].default_value = 10
        ridx.inputs["Seed"].default_value = seed + 1
        Lk_.new(ridx.outputs[2], inst.inputs["Instance Index"])
        rrot = N_.new("FunctionNodeRandomValue")
        rrot.data_type = 'FLOAT_VECTOR'
        rrot.inputs["Max"].default_value = (6.283, 6.283, 6.283)
        rrot.inputs["Seed"].default_value = seed + 2
        Lk_.new(rrot.outputs["Value"], inst.inputs["Rotation"])
        rsc = N_.new("FunctionNodeRandomValue")
        rsc.data_type = 'FLOAT'
        rsc.inputs[2].default_value = size * (1 - rnd)
        rsc.inputs[3].default_value = size
        rsc.inputs["Seed"].default_value = seed + 3
        Lk_.new(rsc.outputs[1], inst.inputs["Scale"])
        Lk_.new(inst.outputs[0], join.inputs[0])
    Lk_.new(join.outputs[0], gout.inputs[0])
    mod = powder.modifiers.new("PowderGN", 'NODES')
    mod.node_group = tree
    powder.show_instancer_for_render = True


try:
    gn_powder()
except Exception as e:      # older Blender: keep the original particle systems
    print("GN powder not available, keeping particles:", e)

# ---------------------------------------------------------------- interpolation fix
# The keyframe interpolation preference is not applied in every Blender build (e.g. bpy module / 5.x
# layered actions), so set it explicitly: show/hide = CONSTANT, knife = LINEAR, rest stays BEZIER.
def fcurves(id_):
    ad = getattr(id_, "animation_data", None)
    act = ad and ad.action
    if not act:
        return []
    if hasattr(act, "fcurves") and len(act.fcurves):
        return list(act.fcurves)
    out = []
    for layer in getattr(act, "layers", []):
        for strip in layer.strips:
            for cb in getattr(strip, "channelbags", []):
                out += list(cb.fcurves)
    return out


for ob in bpy.data.objects:
    if ob.name.startswith("Cane_") or ob.name == "Powder":
        for fc in fcurves(ob):
            if fc.data_path == "location" and fc.array_index == 2:
                for kp in fc.keyframe_points:
                    kp.interpolation = 'CONSTANT'
    elif ob.name == "Knife":
        for fc in fcurves(ob):
            for kp in fc.keyframe_points:
                kp.interpolation = 'LINEAR'

# ---------------------------------------------------------------- render settings
scene.render.engine = 'CYCLES'
scene.cycles.device = 'CPU'
scene.cycles.samples = SAMPLES
scene.cycles.use_denoising = True
try:
    scene.cycles.denoiser = 'OPENIMAGEDENOISE'
except Exception:
    pass
scene.cycles.max_bounces = 6
scene.cycles.transparent_max_bounces = 4
scene.render.resolution_x = 540 if PREVIEW else 1080
scene.render.resolution_y = 960 if PREVIEW else 1920
scene.render.resolution_percentage = 100
scene.render.fps = FPS
scene.frame_start, scene.frame_end = 1, FRAME_END
scene.render.use_motion_blur = True
scene.render.motion_blur_shutter = 0.15
scene.render.image_settings.file_format = 'PNG'
scene.render.image_settings.color_mode = 'RGB'
try:
    scene.view_settings.view_transform = 'AgX'
    scene.view_settings.look = 'AgX - Punchy'
except Exception:
    try:
        scene.view_settings.view_transform = 'Filmic'
    except Exception:
        pass
scene.view_settings.exposure = EXPOSURE

os.makedirs(os.path.join(OUT_DIR, "frames"), exist_ok=True)
with open(os.path.join(OUT_DIR, "events.json"), "w") as fh:
    json.dump(dict(fps=FPS, frames=FRAME_END, stages=[{k: v for k, v in s.items()} for s in STAGES],
                   events=EVENTS, labels=not NO_LABELS), fh)

bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT_DIR, "candy_cane.blend"))

# ---------------------------------------------------------------- render (resumable)
if not NO_RENDER:
    if FRAMES:
        a, _, b_ = FRAMES.partition("-")
        rng = range(int(a), int(b_ or a) + 1)
    else:
        rng = range(1, FRAME_END + 1)
    import time
    for f in rng:
        path = os.path.join(OUT_DIR, "frames", f"{f:04d}.png")
        if os.path.exists(path):
            continue
        t0 = time.time()
        scene.frame_set(f)
        tmp = path + ".tmp.png"
        scene.render.filepath = tmp
        bpy.ops.render.render(write_still=True)
        os.replace(tmp, path)
        print(f"frame {f} rendered in {time.time() - t0:.1f}s", flush=True)
    done = all(os.path.exists(os.path.join(OUT_DIR, "frames", f"{f:04d}.png")) for f in range(1, FRAME_END + 1))
    if done and shutil.which("ffmpeg"):
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-framerate", str(FPS), "-i",
                        os.path.join(OUT_DIR, "frames", "%04d.png"), "-c:v", "libx264", "-pix_fmt", "yuv420p",
                        "-crf", "18", os.path.join(OUT_DIR, "candy_cane.mp4")], check=False)
        print("ALL DONE", flush=True)
