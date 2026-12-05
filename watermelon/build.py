"""Unreal Texture Lab - "1 Cut vs 10,000 Cuts" watermelon scene builder (Blender bpy 5.x).

Usage:  python build.py <phase> [--frames 1,50,120] [--samples 32] [--res 100] [--out DIR] [--save]
phase: 0 (intro knife shot), 1, 10, 100, 1000, 10000

Units: 1 Blender unit = 1 dm (melon ~33 cm long), gravity scaled to match.
"""
import bpy, bmesh, math, random, sys, os, json, time, argparse
from mathutils import Vector, Matrix, Euler

A, B, C = 1.65, 1.2, 1.2          # melon semi-axes (x long axis)
MELON_Z = C + 0.004               # resting on the table (tiny clearance for physics)
FPS = 60
FONT = "/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf"

PHASES = {
    #        frames  description
    0:     dict(frames=180),
    1:     dict(frames=360),
    10:    dict(frames=480),
    100:   dict(frames=540, grid=(9, 4, 4), flurry=(40, 330), chops=100),
    1000:  dict(frames=600, grid=(15, 8, 8), flurry=(40, 360), chops=1000),
    10000: dict(frames=720, grid=(22, 13, 12), flurry=(40, 420), chops=10000),
}

# --------------------------------------------------------------------------- utils

def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.unit_settings.scale_length = 0.1
    sc.gravity = (0, 0, -98.1)
    sc.render.fps = FPS
    return sc


def link(obj):
    bpy.context.scene.collection.objects.link(obj)
    return obj


def nodes_mat(name):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    for n in list(nt.nodes):
        nt.nodes.remove(n)
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    nt.links.new(bsdf.outputs[0], out.inputs[0])
    return m, nt, bsdf


def N(nt, typ, **kw):
    n = nt.nodes.new(typ)
    for k, v in kw.items():
        setattr(n, k, v)
    return n


def math_node(nt, op, a=None, b=None, val_a=None, val_b=None):
    n = nt.nodes.new("ShaderNodeMath")
    n.operation = op
    if a is not None:
        nt.links.new(a, n.inputs[0])
    elif val_a is not None:
        n.inputs[0].default_value = val_a
    if b is not None:
        nt.links.new(b, n.inputs[1])
    elif val_b is not None:
        n.inputs[1].default_value = val_b
    return n.outputs[0]


def ramp(nt, inp, stops):
    r = nt.nodes.new("ShaderNodeValToRGB")
    els = r.color_ramp.elements
    while len(els) > 1:
        els.remove(els[-1])
    els[0].position, els[0].color = stops[0][0], (*stops[0][1], 1)
    for p, c in stops[1:]:
        e = els.new(p)
        e.color = (*c, 1)
    nt.links.new(inp, r.inputs[0])
    return r.outputs[0]


def mix_rgb(nt, fac, a, b, blend="MIX"):
    m = nt.nodes.new("ShaderNodeMix")
    m.data_type = "RGBA"
    m.blend_type = blend
    for idx, v in ((0, fac), (6, a), (7, b)):
        if isinstance(v, (tuple, list)):
            m.inputs[idx].default_value = (*v, 1) if len(v) == 3 else v
        elif isinstance(v, float):
            m.inputs[idx].default_value = v
        else:
            nt.links.new(v, m.inputs[idx])
    return m.outputs[2]

# --------------------------------------------------------------------------- materials

def orig_coords(nt):
    at = N(nt, "ShaderNodeAttribute", attribute_name="orig")
    return at.outputs["Vector"]


def ellipsoid_r(nt, vec):
    d = N(nt, "ShaderNodeVectorMath", operation="DIVIDE")
    nt.links.new(vec, d.inputs[0])
    d.inputs[1].default_value = (A, B, C)
    l = N(nt, "ShaderNodeVectorMath", operation="LENGTH")
    nt.links.new(d.outputs[0], l.inputs[0])
    return l.outputs["Value"], d.outputs[0]


def mat_rind():
    m, nt, bsdf = nodes_mat("Rind")
    o = orig_coords(nt)
    sep = N(nt, "ShaderNodeSeparateXYZ")
    nt.links.new(o, sep.inputs[0])
    theta = math_node(nt, "ARCTAN2", sep.outputs[2], sep.outputs[1])
    # jagged distortion of the stripes
    nz = N(nt, "ShaderNodeTexNoise")
    nz.inputs["Scale"].default_value = 1.6
    nz.inputs["Detail"].default_value = 6
    nz.inputs["Roughness"].default_value = 0.62
    nt.links.new(o, nz.inputs["Vector"])
    nz2 = N(nt, "ShaderNodeTexNoise")
    nz2.inputs["Scale"].default_value = 7.0
    nz2.inputs["Detail"].default_value = 4
    nt.links.new(o, nz2.inputs["Vector"])
    dist = math_node(nt, "MULTIPLY_ADD", nz.outputs["Fac"], val_b=3.2)
    nt.nodes[-1].inputs[2].default_value = -1.6
    dist2 = math_node(nt, "MULTIPLY", nz2.outputs["Fac"], val_b=1.1)
    ph = math_node(nt, "MULTIPLY", theta, val_b=8.0)
    ph = math_node(nt, "ADD", ph, dist)
    ph = math_node(nt, "ADD", ph, dist2)
    s = math_node(nt, "SINE", ph)
    stripe = ramp(nt, s, [(0.0, (0, 0, 0)), (0.42, (0, 0, 0)), (0.62, (1, 1, 1)), (1.0, (1, 1, 1))])
    # mottling inside the light bands
    mott = N(nt, "ShaderNodeTexNoise")
    mott.inputs["Scale"].default_value = 14
    mott.inputs["Detail"].default_value = 3
    nt.links.new(o, mott.inputs["Vector"])
    light = mix_rgb(nt, mott.outputs["Fac"], (0.055, 0.12, 0.022), (0.12, 0.20, 0.035))
    dark = (0.006, 0.020, 0.005)
    col = mix_rgb(nt, stripe, dark, light)
    # pale field spot on the underside
    zr = math_node(nt, "DIVIDE", sep.outputs[2], val_b=-C)
    spotn = math_node(nt, "MULTIPLY_ADD", nz.outputs["Fac"], val_b=0.25)
    nt.nodes[-1].inputs[2].default_value = 0.0
    zz = math_node(nt, "ADD", zr, spotn)
    spot = ramp(nt, zz, [(0.0, (0, 0, 0)), (0.88, (0, 0, 0)), (0.95, (1, 1, 1)), (1.0, (1, 1, 1))])
    col = mix_rgb(nt, spot, col, (0.50, 0.44, 0.16))
    nt.links.new(col, bsdf.inputs["Base Color"])
    bsdf.inputs["Roughness"].default_value = 0.5
    bsdf.inputs["Specular IOR Level"].default_value = 0.55
    bsdf.inputs["Specular IOR Level"].default_value = 0.5
    # fine dimples
    bn = N(nt, "ShaderNodeTexNoise")
    bn.inputs["Scale"].default_value = 60
    bn.inputs["Detail"].default_value = 2
    nt.links.new(o, bn.inputs["Vector"])
    bump = N(nt, "ShaderNodeBump")
    bump.inputs["Strength"].default_value = 0.12
    bump.inputs["Distance"].default_value = 0.01
    nt.links.new(bn.outputs["Fac"], bump.inputs["Height"])
    nt.links.new(bump.outputs[0], bsdf.inputs["Normal"])
    return m


def mat_flesh():
    m, nt, bsdf = nodes_mat("Flesh")
    o = orig_coords(nt)
    r, d = ellipsoid_r(nt, o)
    nz = N(nt, "ShaderNodeTexNoise")
    nz.inputs["Scale"].default_value = 3.0
    nz.inputs["Detail"].default_value = 6
    nt.links.new(o, nz.inputs["Vector"])
    rn = math_node(nt, "MULTIPLY_ADD", nz.outputs["Fac"], val_b=0.035)
    nt.nodes[-1].inputs[2].default_value = -0.0175
    rr = math_node(nt, "ADD", r, rn)
    base = ramp(nt, rr, [
        (0.00, (0.40, 0.000, 0.006)),
        (0.55, (0.48, 0.002, 0.008)),
        (0.78, (0.56, 0.015, 0.018)),
        (0.835, (0.75, 0.22, 0.15)),
        (0.865, (0.78, 0.80, 0.52)),
        (0.950, (0.55, 0.70, 0.30)),
        (0.975, (0.05, 0.16, 0.025)),
        (1.000, (0.012, 0.035, 0.010)),
    ])
    # granular crystalline flesh variation
    g = N(nt, "ShaderNodeTexVoronoi")
    g.inputs["Scale"].default_value = 70
    nt.links.new(o, g.inputs["Vector"])
    gg = ramp(nt, g.outputs["Distance"], [(0.0, (1.15, 1.15, 1.15)), (0.6, (0.88, 0.88, 0.88)), (1.0, (0.88, 0.88, 0.88))])
    base = mix_rgb(nt, 1.0, base, gg, blend="MULTIPLY")
    # seeds: elongated voronoi cells in the seed band
    sc = N(nt, "ShaderNodeVectorMath", operation="MULTIPLY")
    nt.links.new(o, sc.inputs[0])
    sc.inputs[1].default_value = (3.0, 4.4, 4.4)
    v = N(nt, "ShaderNodeTexVoronoi")
    v.inputs["Scale"].default_value = 1.0
    v.inputs["Randomness"].default_value = 0.85
    nt.links.new(sc.outputs[0], v.inputs["Vector"])
    seed = ramp(nt, v.outputs["Distance"], [(0.0, (1, 1, 1)), (0.15, (1, 1, 1)), (0.175, (0, 0, 0)), (1.0, (0, 0, 0))])
    band = ramp(nt, r, [(0.0, (0, 0, 0)), (0.36, (0, 0, 0)), (0.42, (1, 1, 1)), (0.70, (1, 1, 1)), (0.76, (0, 0, 0)), (1.0, (0, 0, 0))])
    sepc = N(nt, "ShaderNodeSeparateColor")
    nt.links.new(v.outputs["Color"], sepc.inputs[0])
    keep = math_node(nt, "GREATER_THAN", sepc.outputs[0], val_b=0.3)
    seedm = math_node(nt, "MULTIPLY", N_out(nt, seed), N_out(nt, band))
    seedm = math_node(nt, "MULTIPLY", seedm, keep)
    col = mix_rgb(nt, seedm, base, (0.02, 0.012, 0.008))
    nt.links.new(col, bsdf.inputs["Base Color"])
    rough = math_node(nt, "MULTIPLY_ADD", seedm, val_b=-0.15)
    nt.nodes[-1].inputs[2].default_value = 0.32
    nt.links.new(rough, bsdf.inputs["Roughness"])
    bsdf.inputs["Subsurface Weight"].default_value = 0.0      # SSS off: invisible at this scale, costly
    bsdf.inputs["Subsurface Radius"].default_value = (0.9, 0.12, 0.1)
    bsdf.inputs["Subsurface Scale"].default_value = 0.05
    bsdf.inputs["Coat Weight"].default_value = 0.35         # wet juicy film
    bsdf.inputs["Coat Roughness"].default_value = 0.06
    bsdf.inputs["Specular IOR Level"].default_value = 0.6
    bump = N(nt, "ShaderNodeBump")
    bump.inputs["Strength"].default_value = 0.12
    bump.inputs["Distance"].default_value = 0.01
    nt.links.new(g.outputs["Distance"], bump.inputs["Height"])
    nt.links.new(bump.outputs[0], bsdf.inputs["Normal"])
    return m


def N_out(nt, sock):
    return sock


def mat_simple(name, color, rough=0.5, metal=0.0, **extra):
    m, nt, bsdf = nodes_mat(name)
    bsdf.inputs["Base Color"].default_value = (*color, 1)
    bsdf.inputs["Roughness"].default_value = rough
    bsdf.inputs["Metallic"].default_value = metal
    for k, v in extra.items():
        bsdf.inputs[k].default_value = v
    return m, nt, bsdf


def mat_table():
    m, nt, bsdf = mat_simple("Table", (0.78, 0.68, 0.50), rough=0.38)
    tc = N(nt, "ShaderNodeTexCoord")
    nz = N(nt, "ShaderNodeTexNoise")
    nz.inputs["Scale"].default_value = 0.6
    nz.inputs["Detail"].default_value = 8
    nt.links.new(tc.outputs["Object"], nz.inputs["Vector"])
    col = mix_rgb(nt, nz.outputs["Fac"], (0.70, 0.60, 0.43), (0.82, 0.73, 0.55))
    nt.links.new(col, bsdf.inputs["Base Color"])
    rr = ramp(nt, nz.outputs["Fac"], [(0.3, (0.30, 0.30, 0.30)), (0.7, (0.45, 0.45, 0.45))])
    nt.links.new(rr, bsdf.inputs["Roughness"])

    return m


def mat_juice():
    m, nt, bsdf = mat_simple("Juice", (0.16, 0.002, 0.008), rough=0.03)
    bsdf.inputs["Transmission Weight"].default_value = 0.0    # opaque glossy juice renders much faster
    bsdf.inputs["IOR"].default_value = 1.34
    bsdf.inputs["Coat Weight"].default_value = 0.5
    bsdf.inputs["Coat Roughness"].default_value = 0.02
    return m


def mat_steel():
    m, nt, bsdf = mat_simple("Steel", (0.80, 0.80, 0.82), rough=0.16, metal=1.0)
    bsdf.inputs["Anisotropic"].default_value = 0.6
    tc = N(nt, "ShaderNodeTexCoord")
    sc = N(nt, "ShaderNodeVectorMath", operation="MULTIPLY")
    sc.inputs[1].default_value = (300, 3, 300)   # brushed along blade length (local Y)
    nt.links.new(tc.outputs["Object"], sc.inputs[0])
    nz = N(nt, "ShaderNodeTexNoise")
    nz.inputs["Scale"].default_value = 1.0
    nt.links.new(sc.outputs[0], nz.inputs["Vector"])
    rr = ramp(nt, nz.outputs["Fac"], [(0.3, (0.13, 0.13, 0.13)), (0.7, (0.19, 0.19, 0.19))])
    nt.links.new(rr, bsdf.inputs["Roughness"])
    return m


def reflection_card(loc, target, size, strength):
    me = bpy.data.meshes.new("card")
    h = size / 2
    me.from_pydata([(-h, -h * 0.5, 0), (h, -h * 0.5, 0), (h, h * 0.5, 0), (-h, h * 0.5, 0)], [], [(0, 1, 2, 3)])
    m = bpy.data.materials.new("CardEmit")
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    e = nt.nodes.new("ShaderNodeEmission")
    e.inputs["Strength"].default_value = strength
    o = nt.nodes.new("ShaderNodeOutputMaterial")
    nt.links.new(e.outputs[0], o.inputs[0])
    me.materials.append(m)
    ob = link(bpy.data.objects.new("Card", me))
    ob.location = loc
    ob.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("Z", "Y").to_euler()
    ob.visible_camera = False
    ob.visible_shadow = False
    return ob

# --------------------------------------------------------------------------- melon geometry

def melon_bm(seg=96, rings=48):
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=rings, radius=1.0)
    for v in bm.verts:
        v.co = Vector((v.co.x * A, v.co.y * B, v.co.z * C))
    for f in bm.faces:
        f.material_index = 0
        f.smooth = True
    return bm


def split(bm, co, no):
    """Split a closed convex bmesh by a plane; returns (neg, pos) closed meshes or None."""
    co, no = Vector(co), Vector(no)
    d = [(v.co - co).dot(no) for v in bm.verts]
    if max(d) <= 1e-6:
        return bm, None
    if min(d) >= -1e-6:
        return None, bm
    out = []
    for keep_neg in (True, False):
        b = bm.copy()
        geom = b.verts[:] + b.edges[:] + b.faces[:]
        res = bmesh.ops.bisect_plane(b, geom=geom, dist=1e-6, plane_co=co, plane_no=no,
                                     clear_outer=keep_neg, clear_inner=not keep_neg)
        bnd = [e for e in b.edges if e.is_boundary]
        if bnd:
            r = bmesh.ops.holes_fill(b, edges=bnd, sides=0)
            for f in r["faces"]:
                f.material_index = 1
                f.smooth = False
                for e in f.edges:
                    e.smooth = False
        if len(b.verts) < 4 or b.calc_volume() < 1e-6:
            b.free()
            out.append(None)
        else:
            out.append(b)
    bm.free()
    return out[0], out[1]


def bm_to_object(bm, name, mats, gap=0.0):
    me = bpy.data.meshes.new(name)
    bm.normal_update()
    bm.to_mesh(me)
    bm.free()
    co = [v.co.copy() for v in me.vertices]
    at = me.attributes.new("orig", "FLOAT_VECTOR", "POINT")
    for i, c in enumerate(co):
        at.data[i].vector = c
    cen = sum(co, Vector()) / len(co)
    for v, c in zip(me.vertices, co):
        v.co = (c - cen) * (1.0 - gap)
    for m in mats:
        me.materials.append(m)
    ob = bpy.data.objects.new(name, me)
    ob.location = cen + Vector((0, 0, MELON_Z))
    link(ob)
    return ob


def grid_pieces(nx, ny, nz):
    """Hierarchical axis-aligned cuts -> list of bmesh pieces."""
    xs = [-A + (i + 1) * 2 * A / (nx + 1) for i in range(nx)]
    ys = [-B + (i + 1) * 2 * B / (ny + 1) for i in range(ny)]
    zs = [-C + (i + 1) * 2 * C / (nz + 1) for i in range(nz)]
    rnd = random.Random(7)
    jit = lambda v, s: v + rnd.uniform(-s, s)
    pieces = [melon_bm(64, 32)]
    for axis, cuts, step in ((0, xs, 2 * A / (nx + 1)), (1, ys, 2 * B / (ny + 1)), (2, zs, 2 * C / (nz + 1))):
        new = []
        for p in pieces:
            cur = p
            for c in cuts:
                no = [0, 0, 0]
                no[axis] = 1
                # slightly irregular, slightly tilted cuts look hand-made
                no[(axis + 1) % 3] = rnd.uniform(-0.06, 0.06)
                no[(axis + 2) % 3] = rnd.uniform(-0.06, 0.06)
                co = [0, 0, 0]
                co[axis] = jit(c, step * 0.12)
                neg, pos = split(cur, co, Vector(no).normalized())
                if neg is not None:
                    new.append(neg)
                cur = pos
                if cur is None:
                    break
            if cur is not None:
                new.append(cur)
        pieces = new
    return pieces

# --------------------------------------------------------------------------- knife

def build_knife(steel, mats_handle, etch):
    S = 1.4
    L = 2.8
    n = 60
    t = 0.032
    verts, faces = [], []
    ring = []
    for i in range(n + 1):
        y = L * i / n
        top = 0.56 - 0.26 * (y / L) ** 2.4
        bot = 0.0 if y < 1.6 else 0.30 * ((y - 1.6) / 1.2) ** 2
        if i == n:
            top = bot = 0.30
        h = top - bot
        zf = bot + h * 0.62                   # flat grind ends here
        th = t * (1 - 0.55 * y / L)
        if i == n:
            th = 0.002
        idx = len(verts)
        verts += [(th / 2, y, top), (th / 2, y, zf), (0.0, y, bot), (-th / 2, y, zf), (-th / 2, y, top)]
        ring.append(idx)
    for i in range(n):
        a, b = ring[i], ring[i + 1]
        for k in range(5):
            k2 = (k + 1) % 5
            faces.append((a + k, a + k2, b + k2, b + k))
    faces.append(tuple(reversed([ring[0] + k for k in range(5)])))
    faces.append(tuple(ring[n] + k for k in range(5)))
    me = bpy.data.meshes.new("Blade")
    me.from_pydata([(x * S, y * S, z * S) for x, y, z in verts], [], faces)
    me.validate()
    me.materials.append(steel)
    for p in me.polygons:
        p.use_smooth = False
    knife = link(bpy.data.objects.new("Knife", None))
    blade = link(bpy.data.objects.new("Blade", me))
    blade.parent = knife
    bv = blade.modifiers.new("bevel", "BEVEL")
    bv.width = 0.004
    bv.segments = 2
    bv.limit_method = "ANGLE"
    # bolster
    bpy.ops.mesh.primitive_cube_add(size=1)
    bol = bpy.context.object
    bol.scale = (0.07, 0.12, 0.60 * S / 2 + 0.02)
    bol.location = (0, -0.06, 0.56 * S / 2 + 0.01)
    bol.data.materials.append(steel)
    bm_ = bol.modifiers.new("bevel", "BEVEL")
    bm_.width = 0.03
    bm_.segments = 4
    bol.parent = knife
    # handle
    bpy.ops.mesh.primitive_cube_add(size=1)
    h = bpy.context.object
    h.name = "Handle"
    h.scale = (0.24, 1.55, 0.36)
    h.location = (0, -0.12 - 0.78, 0.50)
    h.data.materials.append(mats_handle)
    hb = h.modifiers.new("bevel", "BEVEL")
    hb.width = 0.09
    hb.segments = 6
    sub = h.modifiers.new("sub", "SUBSURF")
    sub.levels = sub.render_levels = 1
    h.parent = knife
    for k, yy in enumerate((-0.40, -0.85, -1.30)):
        bpy.ops.mesh.primitive_cylinder_add(radius=0.045, depth=0.27, vertices=24)
        rv = bpy.context.object
        rv.rotation_euler = (0, math.pi / 2, 0)
        rv.location = (0, yy, 0.50)
        rv.data.materials.append(steel)
        rv.parent = knife
    for p in h.data.polygons:
        p.use_smooth = True
    # etched brand text on the +X face
    cu = bpy.data.curves.new("Brand", "FONT")
    cu.body = "UNREAL TEXTURE LAB"
    try:
        cu.font = bpy.data.fonts.load(FONT)
    except Exception:
        pass
    cu.size = 0.17
    cu.align_x = "CENTER"
    cu.align_y = "CENTER"
    cu.extrude = 0.0006
    cu.space_character = 1.08
    tx = link(bpy.data.objects.new("BrandText", cu))
    tx.data.materials.append(etch)
    yc = 1.22 * S
    tx.location = (t / 2 * S + 0.0012, yc, 0.42 * S)
    tx.rotation_euler = (math.pi / 2, 0, math.pi / 2)
    tx.parent = knife
    for ob in (blade, bol, h, tx):
        ob.cycles.use_motion_blur = True
    return knife


def key_knife(knife, f, loc, rot=(0, 0, 0), interp=None):
    knife.location = loc
    knife.rotation_euler = rot
    knife.keyframe_insert("location", frame=f)
    knife.keyframe_insert("rotation_euler", frame=f)


def set_interp(ob, mode):
    ad = ob.animation_data
    if not ad or not ad.action:
        return
    for fc in fcurves_of(ad):
        for kp in fc.keyframe_points:
            kp.interpolation = mode


def fcurves_of(ad):
    act = ad.action
    if hasattr(act, "fcurves") and len(getattr(act, "fcurves", [])):
        return list(act.fcurves)
    out = []
    # Blender 5 layered actions
    for layer in getattr(act, "layers", []):
        for strip in layer.strips:
            for cb in strip.channelbags:
                out += list(cb.fcurves)
    return out

# --------------------------------------------------------------------------- environment

def build_env(sc, cam_loc, cam_target, lens=55):
    table = mat_table()
    bpy.ops.mesh.primitive_cube_add(size=1)
    t = bpy.context.object
    t.name = "Table"
    t.scale = (26, 13, 1)
    t.location = (0, 2.0, -0.5)
    t.data.materials.append(table)
    tb = t.modifiers.new("bevel", "BEVEL")
    tb.width = 0.08
    tb.segments = 4
    # world: near-black studio
    w = bpy.data.worlds.new("World")
    sc.world = w
    w.use_nodes = True
    w.node_tree.nodes["Background"].inputs[0].default_value = (0.0035, 0.0035, 0.004, 1)
    # lights
    def area(name, loc, target, power, size, color=(1, 1, 1), spread=180):
        ld = bpy.data.lights.new(name, "AREA")
        ld.shape = "DISK"
        ld.size = size
        ld.spread = math.radians(spread)
        ld.energy = power
        ld.color = color
        lo = link(bpy.data.objects.new(name, ld))
        lo.location = loc
        d = Vector(target) - Vector(loc)
        lo.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()
        return lo
    area("Key", (-3.5, -4.0, 9.0), (0, 0, 0.5), 1500, 4.0, (1.0, 0.95, 0.88), spread=55)
    area("Fill", (8.0, -4.0, 3.0), (0, 0, 0.8), 160, 4.0, (0.85, 0.92, 1.0), spread=70)
    area("Rim", (1.5, 7.5, 4.5), (0, 0, 1.0), 1300, 2.5, (1.0, 0.97, 0.95), spread=60)
    reflection_card((7.5, -2.0, 6.5), (0, 0, 1), 6.0, 1.0)
    reflection_card((-6.0, -6.0, 5.0), (0, 0, 1), 4.0, 1.2)
    # camera on a pivot (slow orbit)
    piv = link(bpy.data.objects.new("CamPivot", None))
    piv.location = cam_target
    cd = bpy.data.cameras.new("Cam")
    cd.lens = lens
    cam = link(bpy.data.objects.new("Cam", cd))
    cam.parent = piv
    cam.location = Vector(cam_loc) - Vector(cam_target)
    d = -Vector(cam.location)
    cam.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()
    sc.camera = cam
    return t, cam, piv


def render_settings(sc, samples, res_pct, mblur=True):
    sc.render.engine = "CYCLES"
    cy = sc.cycles
    cy.device = "CPU"
    cy.samples = samples
    cy.use_adaptive_sampling = True
    cy.adaptive_threshold = 0.05
    cy.adaptive_min_samples = 0
    try:
        cy.denoising_prefilter = "FAST"
        cy.denoising_quality = "BALANCED"
    except Exception:
        pass
    cy.use_denoising = True
    try:
        cy.denoiser = "OPENIMAGEDENOISE"
    except Exception:
        pass
    cy.max_bounces = 4
    cy.diffuse_bounces = 1
    cy.glossy_bounces = 2
    cy.transmission_bounces = 3
    cy.transparent_max_bounces = 4
    cy.caustics_reflective = False
    cy.caustics_refractive = False
    cy.sample_clamp_indirect = 4.0
    sc.render.resolution_x = 1920
    sc.render.resolution_y = 1080
    sc.render.resolution_percentage = res_pct
    sc.render.use_motion_blur = mblur
    sc.render.motion_blur_shutter = 0.5
    sc.render.use_persistent_data = True
    sc.view_settings.view_transform = "AgX"
    sc.view_settings.exposure = -0.9
    try:
        sc.view_settings.look = "AgX - Punchy"
    except Exception:
        pass
    sc.render.image_settings.file_format = "PNG"
    sc.render.image_settings.color_mode = "RGB"


# --------------------------------------------------------------------------- physics

def ensure_rbw(sc, f0, f1):
    if sc.rigidbody_world is None:
        bpy.ops.rigidbody.world_add()
    w = sc.rigidbody_world
    w.substeps_per_frame = 4
    w.solver_iterations = 20
    w.point_cache.frame_start = f0
    w.point_cache.frame_end = f1
    if w.collection is None:
        w.collection = bpy.data.collections.new("RigidBodyWorld")
    return w


def add_rb(ob, typ="ACTIVE", shape="CONVEX_HULL", friction=0.85, bounce=0.05, mass=None):
    sc = bpy.context.scene
    sc.rigidbody_world.collection.objects.link(ob)
    rb = ob.rigid_body
    rb.type = typ
    rb.collision_shape = shape
    rb.friction = friction
    rb.restitution = bounce
    rb.use_margin = True
    rb.collision_margin = 0.002
    rb.linear_damping = 0.15
    rb.angular_damping = 0.6
    if mass is not None:
        rb.mass = max(mass, 0.001)
    return rb


def release(ob, f_release, pre=None):
    """Kinematic (animated) until f_release, then dynamic."""
    rb = ob.rigid_body
    rb.kinematic = True
    ob.keyframe_insert("rigid_body.kinematic", frame=f_release - 1)
    rb.kinematic = False
    ob.keyframe_insert("rigid_body.kinematic", frame=f_release)


def show_between(ob, f_on=None, f_off=None):
    def k(f, hidden):
        ob.hide_render = hidden
        ob.keyframe_insert("hide_render", frame=f)
    if f_on is not None:
        k(0, True)
        k(f_on, False)
    else:
        k(0, False)
    if f_off is not None:
        k(f_off, True)


# --------------------------------------------------------------------------- juice

_drop = None


def droplet_obj(juice):
    global _drop
    if _drop is None:
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=1.0, location=(0, 0, -60))
        _drop = bpy.context.object
        _drop.name = "DropProto"
        _drop.data.materials.append(juice)
        for p in _drop.data.polygons:
            p.use_smooth = True
    return _drop


def juice_burst(name, mesh_obj, f0, f1, count, speed, size, juice, rnd_speed=0.6, seed=0, inst=None):
    ob = mesh_obj
    ob.name = name
    mod = ob.modifiers.new("juice", "PARTICLE_SYSTEM")
    ps = ob.particle_systems[-1]
    ps.seed = seed
    st = ps.settings
    st.count = count
    st.frame_start = f0
    st.frame_end = f1
    st.lifetime = 2000
    st.emit_from = "FACE"
    st.use_emit_random = True
    st.normal_factor = speed
    st.factor_random = speed * rnd_speed
    st.object_align_factor = (0, 0, speed * 0.25)
    st.physics_type = "NEWTON"
    st.particle_size = size
    st.size_random = 0.7
    st.render_type = "OBJECT"
    st.instance_object = inst or droplet_obj(juice)
    st.use_rotation_instance = True
    st.use_rotations = True
    st.rotation_mode = "VEL"
    st.mass = 0.01
    st.drag_factor = 0.05
    ob.show_instancer_for_render = False
    ob.show_instancer_for_viewport = False
    return ps


def ring_emitter(xc, r_scale=1.0, width=0.02, th0=0.15, th1=math.pi - 0.15):
    """Upper arc of the melon cross-section at x = xc (outward normals)."""
    k = max(0.0, 1 - (xc / A) ** 2) ** 0.5
    ry, rz = B * k * r_scale, C * k * r_scale
    n = 24
    verts, faces = [], []
    for i in range(n + 1):
        th = th0 + (th1 - th0) * i / n
        y, z = ry * math.cos(th), rz * math.sin(th)
        verts += [(xc - width, y, z + MELON_Z), (xc + width, y, z + MELON_Z)]
    for i in range(n):
        a = 2 * i
        faces.append((a, a + 1, a + 3, a + 2))
    me = bpy.data.meshes.new("ring")
    me.from_pydata(verts, [], faces)
    me.update()
    ob = link(bpy.data.objects.new("ring", me))
    # ensure outward normals
    me.flip_normals() if me.polygons[len(me.polygons) // 2].normal.z < 0 else None
    return ob


def shell_emitter(scale=1.02, zmin=-0.2):
    bm = melon_bm(32, 16)
    for v in bm.verts:
        v.co *= scale
    rem = [v for v in bm.verts if v.co.z < zmin * C]
    bmesh.ops.delete(bm, geom=rem, context="VERTS")
    me = bpy.data.meshes.new("shell")
    bm.to_mesh(me)
    bm.free()
    ob = link(bpy.data.objects.new("shell", me))
    ob.location.z = MELON_Z
    return ob


def puddle(juice, f0, f1, s0, s1, seed=1, center=(0, 0)):
    rnd = random.Random(seed)
    n = 96
    harm = [(rnd.uniform(0.04, 0.12), rnd.randint(2, 7), rnd.uniform(0, 6.28)) for _ in range(5)]
    rings = [(0.0, 0.020), (0.55, 0.019), (0.85, 0.014), (0.96, 0.006), (1.0, 0.0)]
    verts = [(0, 0, rings[0][1])]
    for rf, z in rings[1:]:
        for i in range(n):
            th = 2 * math.pi * i / n
            r = (1 + sum(a * math.sin(k * th + p) for a, k, p in harm)) * rf
            verts.append((r * math.cos(th) * 1.25, r * math.sin(th), z))
    faces = [(0, 1 + i, 1 + (i + 1) % n) for i in range(n)]
    for j in range(len(rings) - 2):
        o0, o1 = 1 + j * n, 1 + (j + 1) * n
        faces += [(o0 + i, o1 + i, o1 + (i + 1) % n, o0 + (i + 1) % n) for i in range(n)]
    me = bpy.data.meshes.new("puddle")
    me.from_pydata(verts, [], faces)
    me.materials.append(juice)
    for p in me.polygons:
        p.use_smooth = True
    ob = link(bpy.data.objects.new("Puddle", me))
    ob.location = (center[0], center[1], 0.003)
    ob.scale = (s0, s0, 0.3)
    ob.keyframe_insert("scale", frame=f0)
    ob.scale = (s1, s1, 1)
    ob.keyframe_insert("scale", frame=f1)
    return ob


# --------------------------------------------------------------------------- phases

class Ctx:
    pass


def common(phase, samples, res, cam_loc=(5.9, -8.6, 4.7), target=(0, 0, 0.9), lens=55, mblur=True):
    sc = reset()
    info = PHASES[phase]
    sc.frame_start, sc.frame_end = 1, info["frames"]
    c = Ctx()
    c.sc = sc
    c.rind, c.flesh = mat_rind(), mat_flesh()
    c.juice = mat_juice()
    c.steel = mat_steel()
    hm, _, _ = mat_simple("HandleMat", (0.012, 0.011, 0.010), rough=0.35, **{"Specular IOR Level": 0.6})
    em, _, _ = mat_simple("Etch", (0.06, 0.06, 0.065), rough=0.55, metal=0.7)
    c.table, c.cam, c.piv = build_env(sc, cam_loc, target, lens)
    c.knife = build_knife(c.steel, hm, em)
    render_settings(sc, samples, res, mblur)
    c.events = []   # sound events (frame, kind, strength)
    return c


def whole_melon(c, name="Melon"):
    return bm_to_object(melon_bm(), name, [c.rind, c.flesh])


def orbit(c, f0, f1, deg):
    c.piv.rotation_euler = (0, 0, 0)
    c.piv.keyframe_insert("rotation_euler", frame=f0)
    c.piv.rotation_euler = (0, 0, math.radians(deg))
    c.piv.keyframe_insert("rotation_euler", frame=f1)


def knife_park(c, f, side=1):
    key_knife(c.knife, f, (3.6 * side, -2.4, 3.4), (0, 0.0, 0))


def chop(c, f_top, f_bot, x, rot_z=0.0, y=-1.9, depth=0.01, top=2.9, slow=False):
    """Knife from above down through the melon at plane x."""
    key_knife(c.knife, f_top, (x, y, top), (-0.10, 0, rot_z))
    key_knife(c.knife, f_bot, (x, y + 0.55, depth), (0.0, 0, rot_z))


def phase0(c):
    """Intro: hero shot of the knife with the brand, melon softly behind."""
    m = whole_melon(c)
    k = c.knife
    # blade faces the camera; knife hovers in front of the melon
    cam = c.cam
    key_knife(k, 1, (0.6, -3.2, 1.55), (0.0, -0.05, math.radians(-62)))
    key_knife(k, 180, (0.35, -3.25, 1.62), (0.0, -0.02, math.radians(-58)))
    # bright card mirrored in the blade so the steel reads light and the etching dark
    tpos = k.matrix_world @ Vector((0, 1.3 * 1.4, 0.6))
    bpy.context.view_layer.update()
    tpos = Vector((0.6, -3.2, 1.55)) + Euler((0, -0.05, math.radians(-62))).to_matrix() @ Vector((0, 1.3 * 1.4, 0.6))
    n = Euler((0, -0.05, math.radians(-62))).to_matrix() @ Vector((1, 0, 0))
    camw = c.cam.parent.location + c.cam.location
    d = (tpos - camw).normalized()
    r = d - 2 * d.dot(n) * n
    reflection_card(tpos + r * 7.0, tpos, 9.0, 4.0)
    cam.data.dof.use_dof = True
    cam.data.dof.focus_object = k
    cam.data.dof.aperture_fstop = 2.8
    c.events.append((20, "ring", 1.0))
    return c


def phase1(c):
    m = whole_melon(c)
    pieces = []
    neg, pos = split(melon_bm(), (0, 0, 0), (1, 0, 0))
    h1 = bm_to_object(neg, "HalfL", [c.rind, c.flesh], gap=0.0)
    h2 = bm_to_object(pos, "HalfR", [c.rind, c.flesh], gap=0.0)
    f_cut0, f_cut1, f_rel = 70, 165, 168
    show_between(m, None, f_cut1)
    for h in (h1, h2):
        show_between(h, f_cut1, None)
    knife_park(c, 1)
    key_knife(c.knife, 40, (0.0, -1.9, 3.0), (-0.12, 0, 0))
    chop(c, f_cut0, f_cut1, 0.0)
    key_knife(c.knife, f_cut1 + 30, (0.0, -1.1, 3.4), (-0.05, 0, 0))
    key_knife(c.knife, f_cut1 + 80, (4.5, -3.0, 4.2), (0, 0, 0.4))
    ensure_rbw(c.sc, 1, c.sc.frame_end)
    add_rb(c.table, "PASSIVE", "BOX", friction=0.9)
    for h, s in ((h1, -1), (h2, 1)):
        add_rb(h, mass=h.data and 3.0)
        h.keyframe_insert("location", frame=f_rel - 3)
        h.keyframe_insert("rotation_euler", frame=f_rel - 3)
        h.location.x += 0.02 * s
        h.rotation_euler.y += 0.035 * s
        h.keyframe_insert("location", frame=f_rel)
        h.keyframe_insert("rotation_euler", frame=f_rel)
        release(h, f_rel + 1)
    juice_burst("JuiceCut", ring_emitter(0.0), f_cut0 + 10, f_cut1, 90, 7.0, 0.035, c.juice, seed=3)
    puddle(c.juice, f_cut1, f_cut1 + 140, 0.4, 1.05, seed=2)
    orbit(c, 1, c.sc.frame_end, 8)
    c.events += [(f_cut0, "slice_long", 1.0)]
    c.cut_frames = [f_cut1]
    c.pieces = [h1, h2]
    return c


def phase10(c):
    cuts = [-A + (k + 1) * 2 * A / 11 for k in range(10)][::-1]   # right -> left
    rest = melon_bm()
    m = whole_melon(c)
    ensure_rbw(c.sc, 1, c.sc.frame_end)
    add_rb(c.table, "PASSIVE", "BOX", friction=0.9)
    knife_park(c, 1)
    f = 40
    prev_vis = m
    rems, slices = [], []
    T = 24
    for i, x in enumerate(cuts):
        ft, fb = f + i * T, f + i * T + 11
        neg, pos = split(rest, (x, 0, 0), (1, 0, 0))
        rest = neg
        sl = bm_to_object(pos, f"Slice{i}", [c.rind, c.flesh])
        rem = bm_to_object(rest.copy(), f"Rest{i}", [c.rind, c.flesh])
        if prev_vis is m:
            show_between(m, None, fb)
        show_between(sl, fb, None)
        show_between(rem, fb, None if i == 9 else fb + T)
        prev_vis = rem
        chop(c, ft, fb, x, y=-1.85)
        key_knife(c.knife, fb + 7, (x - 0.15, -1.6, 2.9), (-0.1, 0, 0))
        add_rb(sl, mass=0.8)
        sl.keyframe_insert("location", frame=fb)
        sl.keyframe_insert("rotation_euler", frame=fb)
        sl.location.x += 0.03
        sl.rotation_euler.y += 0.07
        sl.keyframe_insert("location", frame=fb + 3)
        sl.keyframe_insert("rotation_euler", frame=fb + 3)
        release(sl, fb + 4)
        slices.append(sl)
        juice_burst(f"Juice{i}", ring_emitter(x), ft + 4, fb, 28, 6.0, 0.03, c.juice, seed=i)
        c.events += [(ft + 3, "slice", 0.8)]
        c.cut_frames = getattr(c, "cut_frames", []) + [fb]
    # last remainder becomes a dynamic piece too
    last = prev_vis
    add_rb(last, mass=0.8)
    last.keyframe_insert("location", frame=fb + 20)
    last.keyframe_insert("rotation_euler", frame=fb + 20)
    last.location.x -= 0.03
    last.rotation_euler.y -= 0.07
    last.keyframe_insert("location", frame=fb + 23)
    last.keyframe_insert("rotation_euler", frame=fb + 23)
    release(last, fb + 24)
    fe = f + 10 * T
    key_knife(c.knife, fe + 40, (-4.5, -3.0, 4.2), (0, 0, -0.4))
    puddle(c.juice, f, fe + 60, 0.5, 1.7, seed=5)
    orbit(c, 1, c.sc.frame_end, 10)
    c.pieces = slices + [last]
    return c


def flurry_phase(c, phase):
    info = PHASES[phase]
    nx, ny, nz = info["grid"]
    f0, f1 = info["flurry"]
    t0 = time.time()
    bms = grid_pieces(nx, ny, nz)
    print(f"[{phase}] pieces: {len(bms)} in {time.time()-t0:.1f}s", flush=True)
    m = whole_melon(c)
    show_between(m, None, f0 + 6)
    ensure_rbw(c.sc, 1, c.sc.frame_end)
    add_rb(c.table, "PASSIVE", "BOX", friction=0.95)
    gap = {100: 0.012, 1000: 0.02, 10000: 0.03}[phase]
    pieces = []
    rnd = random.Random(phase)
    for i, b in enumerate(bms):
        vol = b.calc_volume()
        ob = bm_to_object(b, f"P{i}", [c.rind, c.flesh], gap=gap)
        ob.cycles.use_motion_blur = False
        show_between(ob, f0 + 6, None)
        pieces.append((ob, vol))
    # rigid bodies
    for ob, vol in pieces:
        add_rb(ob, mass=vol, friction=0.9, bounce=0.02)
        base = ob.location.copy()
        ob.keyframe_insert("location", frame=f0)
        ob.keyframe_insert("rotation_euler", frame=f0)
        d = (base - Vector((0, 0, MELON_Z)))
        ob.location = base + d * 0.035 * rnd.uniform(0.6, 1.4)
        ob.rotation_euler = (rnd.uniform(-0.05, 0.05), rnd.uniform(-0.05, 0.05), rnd.uniform(-0.05, 0.05))
        ob.keyframe_insert("location", frame=f1)
        ob.keyframe_insert("rotation_euler", frame=f1)
        release(ob, f1 + 1)
        # chopping vibration
        for fc in fcurves_of(ob.animation_data):
            if fc.data_path == "location":
                mod = fc.modifiers.new("NOISE")
                mod.strength = 0.03
                mod.scale = 1.5
                mod.phase = rnd.uniform(0, 100)
                mod.use_restricted_range = True
                mod.frame_start, mod.frame_end = f0 + 6, f1
                mod.blend_in = 20
    # outward/upward kick at release so the stack slumps into a heap
    fld = link(bpy.data.objects.new("Kick", None))
    fld.location = (0, 0, MELON_Z * 0.4)
    bpy.context.view_layer.objects.active = fld
    fld.select_set(True)
    bpy.ops.object.forcefield_toggle()
    fld.field.type = "FORCE"
    fld.field.shape = "POINT"
    fld.field.falloff_type = "SPHERE"
    for f, s in ((f1, 0.0), (f1 + 1, {100: 20, 1000: 22, 10000: 18}[phase]), (f1 + 4, 0.0)):
        fld.field.strength = s
        fld.keyframe_insert("field.strength", frame=f)
    tb = link(bpy.data.objects.new("Turb", None))
    tb.location = (0, 0, MELON_Z)
    bpy.context.view_layer.objects.active = tb
    bpy.ops.object.forcefield_toggle()
    tb.field.type = "TURBULENCE"
    tb.field.size = 1.0
    for f, s in ((f1, 0.0), (f1 + 1, 8.0), (f1 + 4, 0.0)):
        tb.field.strength = s
        tb.keyframe_insert("field.strength", frame=f)
    # knife flurry
    chops = info["chops"]
    k = c.knife
    knife_park(c, 1)
    key_knife(k, f0 - 12, (A * 0.9, -1.9, 3.0), (-0.1, 0, 0))
    rnd2 = random.Random(phase * 3)
    frames = f1 - f0
    if phase == 100:
        # 100 chops: ramp from ~8 frames per chop to ~2
        times = []
        t = float(f0)
        for i in range(chops):
            times.append(t)
            t += max(1.5, 7.0 - i * 0.12)
        sc_ = (f1 - f0) / (times[-1] - f0 + 2)
        times = [f0 + (tt - f0) * sc_ for tt in times]
        for i, tt in enumerate(times):
            u = i / chops
            rz = 0.0 if i < 60 else math.pi / 2
            if rz:
                x = -B * 0.85 + (i - 60) % 20 / 19 * B * 1.7
                loc_top = (A * 1.6, x, 2.9)
                loc_bot = (A * 1.6 - 0.6, x, 0.02)
            else:
                x = A * 0.9 - (i % 30) / 29 * A * 1.8
                loc_top = (x, -1.9, 2.9)
                loc_bot = (x, -1.35, 0.02)
            dt = times[i + 1] - tt if i + 1 < len(times) else 2
            key_knife(k, tt, loc_top, (-0.1, 0, rz))
            key_knife(k, tt + dt * 0.5, loc_bot, (0, 0, rz))
            c.events.append((tt + dt * 0.25, "chop", 0.7 + 0.3 * rnd2.random()))
            c.cut_frames = getattr(c, "cut_frames", []) + [tt + dt * 0.5]
    else:
        # beyond physical speed: knife becomes a motion-blurred storm
        for f in range(f0, f1 + 1):
            u = (f - f0) / frames
            rz = 0.0 if (f // 30) % 2 == 0 else math.pi / 2
            down = (f % 2 == 0)
            if rz == 0.0:
                x = rnd2.uniform(-A * 0.95, A * 0.95)
                loc = (x, -1.9 + (0.55 if down else 0), 0.02 if down else 2.9)
            else:
                y = rnd2.uniform(-B * 0.9, B * 0.9)
                loc = (A * 1.6 - (0.6 if down else 0), y, 0.02 if down else 2.9)
            key_knife(k, f, loc, (-0.1 if not down else 0.0, 0, rz))
        set_interp(k, "LINEAR")
        per_frame = chops / frames
        c.events.append((f0, "storm", per_frame))
    key_knife(k, f1 + 12, (A * 1.2, -2.2, 3.6), (-0.1, 0, 0))
    key_knife(k, f1 + 60, (5.5, -3.0, 4.5), (0, 0, 0.4))
    # juice
    nj = {100: 260, 1000: 900, 10000: 2200}[phase]
    juice_burst("JuiceStorm", shell_emitter(), f0 + 8, f1, nj, 5.0, 0.03, c.juice, seed=phase)
    juice_burst("JuiceRelease", shell_emitter(0.9, -0.5), f1, f1 + 10, nj // 2, 7.0, 0.035, c.juice, seed=phase + 1)
    if phase == 10000:
        # pulp: thousands of tiny flesh bits
        bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, -60))
        bit = bpy.context.object
        bit.name = "PulpProto"
        bit.data.materials.append(c.flesh)
        at = bit.data.attributes.new("orig", "FLOAT_VECTOR", "POINT")
        for i in range(len(bit.data.vertices)):
            at.data[i].vector = (0.1, 0.1, 0.2)
        bv = bit.modifiers.new("bev", "BEVEL")
        bv.width = 0.15
        juice_burst("Pulp", shell_emitter(0.95, -0.6), f0 + 20, f1 + 6, 5000, 3.0, 0.05, c.juice,
                    seed=99, inst=bit)
    s1 = {100: 1.9, 1000: 2.2, 10000: 2.9}[phase]
    puddle(c.juice, f0 + 20, f1 + 120, 0.6, s1, seed=phase)
    # table collision for particles
    col = c.table.modifiers.new("col", "COLLISION")
    c.table.collision.damping_factor = 0.9
    c.table.collision.friction_factor = 0.9
    c.table.collision.stickiness = 0.5
    c.events += [(f1 + 2, "collapse", 1.0)]
    orbit(c, 1, c.sc.frame_end, 12)
    c.pieces = [p for p, _ in pieces]
    return c


def build(phase, samples, res):
    if phase == 0:
        c = common(0, samples, res, cam_loc=(5.4, -9.0, 3.3), target=(1.75, -2.45, 2.05), lens=50)
        return phase0(c)
    cam = {1: ((5.0, -8.6, 3.4), (0, 0, 0.95), 50),
           10: ((5.2, -8.9, 3.6), (0, 0, 0.9), 48),
           100: ((5.4, -9.2, 3.8), (0, 0, 0.9), 48),
           1000: ((5.6, -9.6, 4.0), (0, 0, 0.85), 46),
           10000: ((5.8, -10.0, 4.3), (0, 0, 0.8), 44)}[phase]
    c = common(phase, samples, res, cam_loc=cam[0], target=cam[1], lens=cam[2], mblur=True)
    if phase == 1:
        phase1(c)
    elif phase == 10:
        phase10(c)
    else:
        flurry_phase(c, phase)
    return c


def run_sim_and_record(c, out_json=None):
    """Step through all frames (fills rigid body + particle caches) and record piece motion for audio."""
    sc = c.sc
    rec = []
    prev = None
    pieces = getattr(c, "pieces", [])
    for f in range(sc.frame_start, sc.frame_end + 1):
        sc.frame_set(f)
        if pieces:
            pos = [p.matrix_world.translation.copy() for p in pieces]
            if prev is not None:
                rec.append([(p - q).length for p, q in zip(pos, prev)])
            prev = pos
    return rec


if __name__ == "__main__":
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else sys.argv[1:]
    ap = argparse.ArgumentParser()
    ap.add_argument("phase", type=int)
    ap.add_argument("--frames", default="")
    ap.add_argument("--samples", type=int, default=8)
    ap.add_argument("--res", type=int, default=100)
    ap.add_argument("--out", default="renders")
    ap.add_argument("--save", action="store_true")
    ap.add_argument("--all", action="store_true", help="render the full frame range")
    ap.add_argument("--step", type=int, default=1, help="render every Nth 60 fps frame (2 -> 30 fps)")
    ap.add_argument("--force", action="store_true", help="re-render frames that already exist")
    a = ap.parse_args(argv)
    t0 = time.time()
    c = build(a.phase, a.samples, a.res)
    print(f"built phase {a.phase} in {time.time()-t0:.1f}s", flush=True)
    os.makedirs(a.out, exist_ok=True)
    if a.save:
        bpy.ops.wm.save_as_mainfile(filepath=os.path.join(a.out, f"phase{a.phase}.blend"))
    frames = list(range(c.sc.frame_start, c.sc.frame_end + 1, a.step)) if a.all else \
        [int(x) for x in a.frames.split(",") if x]
    # the shutter stays at half of the *output* frame interval
    c.sc.render.motion_blur_shutter = 0.5 * a.step
    if not a.force:
        frames = [f for f in frames if not os.path.exists(os.path.join(a.out, f"p{a.phase}_{f:04d}.png"))]
    print(f"{len(frames)} frames to render", flush=True)
    # motion data for the sound design: per-frame speed of every piece
    sc = c.sc
    pieces = getattr(c, "pieces", [])
    motion = []
    prev = None
    want = set(frames)
    for f in range(sc.frame_start, sc.frame_end + 1):
        sc.frame_set(f)
        if pieces:
            pos = [tuple(p.matrix_world.translation) for p in pieces]
            if prev is not None:
                motion.append([round(sum((a_ - b_) ** 2 for a_, b_ in zip(p, q)) ** 0.5, 4) for p, q in zip(pos, prev)])
            prev = pos
        if f in want:
            final = os.path.join(a.out, f"p{a.phase}_{f:04d}.png")
            sc.render.filepath = final + ".tmp.png"
            t1 = time.time()
            bpy.ops.render.render(write_still=True)
            os.replace(final + ".tmp.png", final)      # atomic: a half-written frame never counts as done
            print(f"frame {f} rendered in {time.time()-t1:.1f}s", flush=True)
    with open(os.path.join(a.out, f"events_{a.phase}.json"), "w") as fh:
        json.dump({"events": c.events, "frames": sc.frame_end, "motion": motion,
                   "cut_frames": getattr(c, "cut_frames", None),
                   "flurry": PHASES[a.phase].get("flurry")}, fh)
    print(f"done in {time.time()-t0:.1f}s", flush=True)
