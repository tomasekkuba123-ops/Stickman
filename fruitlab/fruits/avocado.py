"""AVOCADO - pear-shaped, dark green pebbly matte skin (Hass type); creamy yellow-green flesh that turns
green towards the skin; a big glossy brown pit. Very little juice; soft, creamy, wet sound.

The pit lives in the flesh shader as a region (an egg around PIT_C) so every slice / chunk that goes
through it shows the cut pit (tan interior, thin brown seed coat). In the 1-cut phase post_phase() adds
the pit as a real glossy object sitting in the right half (sticking out of its cut face) and hollows the
left half with a matching cavity."""
import math, random
import bpy, bmesh
from mathutils import Vector, Matrix, noise as mnoise
from core import (Shape, NV, nodes_mat, N, math_node, mad, ramp, smooth, band, mix_rgb, noise, voronoi,
                  combine, bump, mat_simple, gn_scatter, fcurves_of)

NAME = "avocado"
LABEL = "AVOCADO"
GSCALE = 1.8
CAM_DIST = 0.95
HALF_TILT = 30
KICK = 0.8            # soft fruit: the heap slumps rather than bursts

JUICE = dict(color=(0.60, 0.66, 0.22), transmission=0.55, puddle_color=(0.55, 0.62, 0.20),
             puddle_transmission=0.55, puddle=0.28, amount=0.22, drop_size=0.75)

# pit: egg centred a little towards the fat (+x) end, in un-flattened shape coordinates
PIT_C = (0.24, 0.0, 0.0)
PIT_R = (0.64, 0.56, 0.54)

PULP_ORIG = (0.0, 0.0, 1.06 * 0.78)   # mash crumbs: yellow-green flesh between pit and skin
PULP = 0.7
PULP_SIZE = 0.85


def shape():
    # pear: narrow neck at -x (stem end), fat round bottom at +x; low lumps, flattened where it lies
    return Shape(A=1.8, B=1.08, C=1.02, prof=(1.0, 0.5, -0.2), lump=0.028, lump_scale=1.7,
                 seed=11, flat_from=0.62, flat_k=0.3)


def _pit_dist(nt, o):
    """normalised distance from the pit centre (1 = pit surface)"""
    sub = N(nt, "ShaderNodeVectorMath", operation="SUBTRACT")
    nt.links.new(o, sub.inputs[0])
    sub.inputs[1].default_value = PIT_C
    div = N(nt, "ShaderNodeVectorMath", operation="DIVIDE")
    nt.links.new(sub.outputs[0], div.inputs[0])
    div.inputs[1].default_value = PIT_R
    ln = N(nt, "ShaderNodeVectorMath", operation="LENGTH")
    nt.links.new(div.outputs[0], ln.inputs[0])
    return ln.outputs["Value"], div.outputs[0]


def mat_skin(sh):
    m, nt, bsdf = nodes_mat("AvocadoSkin")
    nv = NV(nt, sh)
    o = nv.o
    # pebbles: domed Voronoi cells, a second finer layer on top
    peb = voronoi(nt, o, 13.0, 1.0)
    dome = smooth(nt, peb.outputs["Distance"], 0.42, 0.0)
    peb2 = voronoi(nt, o, 34.0, 1.0)
    dome2 = smooth(nt, peb2.outputs["Distance"], 0.45, 0.0)
    mott = noise(nt, o, 2.2, 5, 0.6)
    blot = noise(nt, o, 5.5, 4, 0.55)
    col = mix_rgb(nt, mott, (0.0035, 0.010, 0.0022), (0.009, 0.024, 0.0035))
    # darker purplish-black ripening patches
    col = mix_rgb(nt, smooth(nt, blot, 0.56, 0.72), col, (0.006, 0.005, 0.0045))
    # pebble tips a touch lighter / greener, valleys darker
    col = mix_rgb(nt, math_node(nt, "MULTIPLY", dome, val_b=0.5), col, (0.010, 0.026, 0.0035))
    col = mix_rgb(nt, math_node(nt, "MULTIPLY", smooth(nt, dome, 0.25, 0.0), val_b=0.6), col, (0.002, 0.004, 0.0015))
    # tiny pale lenticels
    sp = voronoi(nt, o, 55, 1.0)
    speck = smooth(nt, sp.outputs["Distance"], 0.10, 0.04)
    col = mix_rgb(nt, math_node(nt, "MULTIPLY", speck, val_b=0.12), col, (0.03, 0.035, 0.015))
    # stem scar at the narrow end: dry brown button
    scar = smooth(nt, nv.x, -0.955, -0.985)
    col = mix_rgb(nt, scar, col, (0.050, 0.030, 0.014))
    nt.links.new(col, bsdf.inputs["Base Color"])
    nt.links.new(mad(nt, dome, -0.15, 0.72), bsdf.inputs["Roughness"])
    bsdf.inputs["Specular IOR Level"].default_value = 0.3
    bsdf.inputs["Sheen Weight"].default_value = 0.06
    bsdf.inputs["Sheen Roughness"].default_value = 0.4
    bsdf.inputs["Sheen Tint"].default_value = (0.5, 0.6, 0.4, 1)
    h = math_node(nt, "ADD", dome, math_node(nt, "MULTIPLY", dome2, val_b=0.35))
    h = math_node(nt, "ADD", h, math_node(nt, "MULTIPLY", noise(nt, o, 40, 4, 0.6), val_b=0.25))
    bump(nt, h, 0.8, 0.03, bsdf)
    return m


def mat_flesh(sh):
    m, nt, bsdf = nodes_mat("AvocadoFlesh")
    nv = NV(nt, sh)
    o = nv.o
    dp, q = _pit_dist(nt, o)
    rn = mad(nt, noise(nt, o, 3.0, 4), 0.05, -0.025)
    r = math_node(nt, "ADD", nv.r, rn)
    # creamy pale yellow near the pit -> yellow-green -> vivid green -> dark green rind under the skin
    col = ramp(nt, r, [
        (0.00, (0.40, 0.39, 0.05)),
        (0.45, (0.37, 0.38, 0.042)),
        (0.68, (0.27, 0.36, 0.026)),
        (0.84, (0.20, 0.34, 0.020)),
        (0.935, (0.10, 0.25, 0.008)),
        (0.972, (0.035, 0.12, 0.004)),
        (0.990, (0.012, 0.035, 0.005)),
        (1.00, (0.010, 0.022, 0.006)),
    ])
    # a paler, buttery halo right round the pit
    halo = smooth(nt, dp, 1.35, 1.0)
    col = mix_rgb(nt, math_node(nt, "MULTIPLY", halo, val_b=0.45), col, (0.44, 0.40, 0.06))
    # faint vascular fibres running along the fruit (thin darker yellow-green threads)
    fpos = combine(nt, math_node(nt, "MULTIPLY", nv.th, val_b=9.0), math_node(nt, "MULTIPLY", nv.rho, val_b=7.0),
                   math_node(nt, "MULTIPLY", nv.x, val_b=0.8))
    fib = noise(nt, fpos, 3.0, 2, 0.5)
    fibl = band(nt, fib, 0.47, 0.495, 0.505, 0.53)
    fibl = math_node(nt, "MULTIPLY", fibl, band(nt, r, 0.35, 0.5, 0.9, 0.96))
    col = mix_rgb(nt, math_node(nt, "MULTIPLY", fibl, val_b=0.35), col, (0.38, 0.42, 0.06))
    # soft blotchy buttery texture
    bl = noise(nt, o, 7.0, 4, 0.55)
    col = mix_rgb(nt, 1.0, col, ramp(nt, bl, [(0.3, (0.90, 0.90, 0.88)), (0.7, (1.06, 1.06, 1.02))]), blend="MULTIPLY")
    # ---- the pit: thin dark-brown seed coat, tan interior with the split between the two halves
    pit = smooth(nt, dp, 1.0, 0.985)
    coat_in = smooth(nt, dp, 0.905, 0.925)
    sq = N(nt, "ShaderNodeSeparateXYZ")
    nt.links.new(q, sq.inputs[0])
    pn = noise(nt, o, 9.0, 4, 0.6)
    pcol = mix_rgb(nt, pn, (0.52, 0.37, 0.17), (0.66, 0.50, 0.27))
    # cut stone oxidises orange towards its rim; fine starchy grain
    ox = band(nt, dp, 0.68, 0.84, 0.90, 0.92)
    pcol = mix_rgb(nt, math_node(nt, "MULTIPLY", ox, val_b=0.3), pcol, (0.50, 0.26, 0.09))
    pg = voronoi(nt, o, 160, 1.0)
    pcol = mix_rgb(nt, 1.0, pcol, ramp(nt, pg.outputs["Distance"], [(0.0, (0.85, 0.85, 0.85)), (0.5, (1.05, 1.05, 1.05))]),
                   blend="MULTIPLY")
    # the seam between the cotyledons (a plane through the pit's long axis), slightly wavy
    seam = math_node(nt, "ABSOLUTE", math_node(nt, "ADD", sq.outputs[1],
                                               mad(nt, noise(nt, o, 4.0, 2), 0.08, -0.04)))
    seam = smooth(nt, seam, 0.035, 0.0)
    pcol = mix_rgb(nt, math_node(nt, "MULTIPLY", seam, val_b=0.45), pcol, (0.30, 0.16, 0.07))
    pcol = mix_rgb(nt, coat_in, pcol, (0.10, 0.045, 0.018))
    col = mix_rgb(nt, pit, col, pcol)
    nt.links.new(col, bsdf.inputs["Base Color"])
    # creamy, buttery: soft sheen, not juicy
    g = voronoi(nt, o, 70, 1.0)
    rough = mad(nt, g.outputs["Distance"], 0.12, 0.42)
    rough = math_node(nt, "ADD", rough, math_node(nt, "MULTIPLY", pit, val_b=0.16))
    nt.links.new(rough, bsdf.inputs["Roughness"])
    bsdf.inputs["Subsurface Weight"].default_value = 0.25
    bsdf.inputs["Subsurface Radius"].default_value = (0.6, 0.7, 0.2)
    bsdf.inputs["Subsurface Scale"].default_value = 0.03
    nt.links.new(mad(nt, pit, -0.06, 0.12), bsdf.inputs["Coat Weight"])
    bsdf.inputs["Coat Roughness"].default_value = 0.03
    bsdf.inputs["Coat IOR"].default_value = 1.4
    bsdf.inputs["Specular IOR Level"].default_value = 0.05
    # smooth cut with knife smears + fine cell grain
    sm = noise(nt, combine(nt, math_node(nt, "MULTIPLY", nv.x, val_b=1.5), math_node(nt, "MULTIPLY", nv.y, val_b=12.0),
                           math_node(nt, "MULTIPLY", nv.z, val_b=12.0)), 1.0, 3)
    h = math_node(nt, "ADD", math_node(nt, "MULTIPLY", sm, val_b=0.5), math_node(nt, "MULTIPLY", g.outputs["Distance"], val_b=0.12))
    h = math_node(nt, "ADD", h, math_node(nt, "MULTIPLY", fibl, val_b=0.2))
    bump(nt, h, 0.1, 0.01, bsdf)
    wet = noise(nt, o, 14, 3, 0.5)
    wb = N(nt, "ShaderNodeBump")
    wb.inputs["Strength"].default_value = 0.35
    wb.inputs["Distance"].default_value = 0.02
    nt.links.new(wet, wb.inputs["Height"])
    nt.links.new(wb.outputs[0], bsdf.inputs["Coat Normal"])
    return m


def mat_pit():
    """whole pit: glossy, wet, mid-brown with darker mottles and a faint papery coat"""
    m, nt, bsdf = nodes_mat("AvocadoPit")
    tc = N(nt, "ShaderNodeTexCoord")
    o = tc.outputs["Object"]
    mott = noise(nt, o, 3.0, 6, 0.6)
    vein = noise(nt, o, 7.0, 3, 0.5, distortion=1.2)
    col = mix_rgb(nt, mott, (0.13, 0.060, 0.024), (0.21, 0.105, 0.045))
    col = mix_rgb(nt, math_node(nt, "MULTIPLY", smooth(nt, vein, 0.55, 0.7), val_b=0.4), col, (0.09, 0.04, 0.016))
    # patches of lighter papery seed coat
    pap = smooth(nt, noise(nt, o, 4.5, 3, 0.5), 0.6, 0.7)
    col = mix_rgb(nt, math_node(nt, "MULTIPLY", pap, val_b=0.7), col, (0.30, 0.19, 0.10))
    nt.links.new(col, bsdf.inputs["Base Color"])
    nt.links.new(mad(nt, pap, 0.25, 0.42), bsdf.inputs["Roughness"])
    nt.links.new(mad(nt, pap, -0.15, 0.22), bsdf.inputs["Coat Weight"])
    bsdf.inputs["Coat Roughness"].default_value = 0.22
    bsdf.inputs["Specular IOR Level"].default_value = 0.3
    bsdf.inputs["Subsurface Weight"].default_value = 0.05
    h = math_node(nt, "ADD", noise(nt, o, 25, 4, 0.6), math_node(nt, "MULTIPLY", vein, val_b=0.5))
    bump(nt, h, 0.12, 0.01, bsdf)
    return m


def materials(c):
    sh = c.shape
    c.pitmat = mat_pit()
    return [mat_skin(sh), mat_flesh(sh)]


def decorate(c, ob, kind):
    if kind in ("half", "slice"):
        gn_scatter(ob, "drops", c.flesh, 2.0, c.juice, size=(0.010, 0.022), seed=5)
    if kind == "piece":
        # soft, buttery pieces: rounded edges instead of sharp crystal-like ones
        bv = ob.modifiers.new("soft", "BEVEL")
        bv.width = {100: 0.05, 1000: 0.03}.get(c.phase, 0.02)
        bv.segments = 1
        bv.limit_method = "ANGLE"
        bv.angle_limit = math.radians(30)
        bv.use_clamp_overlap = True
        sub = ob.modifiers.new("round", "SUBSURF")
        sub.levels = sub.render_levels = 1
        if c.phase == 100:
            gn_scatter(ob, "drops", c.flesh, 1.5, c.juice, size=(0.010, 0.02), seed=5)


# --------------------------------------------------------------------------- 1 cut: pit + cavity

def _pit_bm(scale=1.0, seed=3, seg=48, rings=24):
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=rings, radius=1.0)
    off = Vector((seed * 1.7, 0.3, -1.1))
    for v in bm.verts:
        u = v.co.normalized()
        k = 1.0 + 0.025 * mnoise.noise(u * 1.6 + off)
        # slightly pointed towards the stem end (-x), like a real avocado stone
        tip = 1.0 + 0.06 * max(0.0, -u.x) ** 2
        v.co = Vector((u.x * PIT_R[0] * tip, u.y * PIT_R[1], u.z * PIT_R[2])) * k * scale
    for f in bm.faces:
        f.smooth = True
    return bm


def _centre(c, ob):
    """bm_to_object stores orig = (p.x, p.y, unflat(p.z)) with co = p - cen; exact above the flat zone"""
    me = ob.data
    at = me.attributes["orig"]
    best = max(range(len(me.vertices)), key=lambda i: me.vertices[i].co.z)
    return Vector(at.data[best].vector) - me.vertices[best].co


def _copy_vis(src, dst):
    ad = src.animation_data
    if not ad or not ad.action:
        return
    for fc in fcurves_of(ad):
        if fc.data_path == "hide_render":
            for kp in fc.keyframe_points:
                dst.hide_render = bool(kp.co.y)
                dst.keyframe_insert("hide_render", frame=int(kp.co.x))
            for fc2 in fcurves_of(dst.animation_data):
                if fc2.data_path == "hide_render":
                    for kp in fc2.keyframe_points:
                        kp.interpolation = "CONSTANT"


def _hollow(c, half, cen):
    """boolean a pit-shaped cavity out of a half, then rebuild its shader coordinates"""
    sh = c.shape
    me = bpy.data.meshes.new("cavity")
    bm = _pit_bm(1.03, seed=3, seg=64, rings=32)
    bm.to_mesh(me)
    bm.free()
    me.materials.append(c.flesh)
    cut = bpy.data.objects.new("CavityCutter", me)
    bpy.context.scene.collection.objects.link(cut)
    bpy.context.view_layer.update()
    cut.matrix_world = half.matrix_world @ Matrix.Translation(Vector(PIT_C) - cen)
    bpy.context.view_layer.update()
    saved = [(md, md.show_viewport) for md in half.modifiers]
    for md, _ in saved:
        md.show_viewport = False
    bo = half.modifiers.new("cavity", "BOOLEAN")
    bo.operation = "DIFFERENCE"
    bo.solver = "EXACT"
    bo.object = cut
    try:
        bo.material_mode = "TRANSFER"
    except Exception:
        pass
    dg = bpy.context.evaluated_depsgraph_get()
    new = bpy.data.meshes.new_from_object(half.evaluated_get(dg))
    half.modifiers.remove(bo)
    for md, s in saved:
        md.show_viewport = s
    bpy.data.objects.remove(cut)
    old = half.data
    half.data = new
    bpy.data.meshes.remove(old)
    me = half.data
    if "orig" not in me.attributes:
        me.attributes.new("orig", "FLOAT_VECTOR", "POINT")
    at = me.attributes["orig"]
    pc = Vector(PIT_C)
    inside = []
    for v in me.vertices:
        p = v.co + cen
        at.data[v.index].vector = (p.x, p.y, sh.unflat_z(p.z))
        d = Vector(((p.x - pc.x) / PIT_R[0], (p.y - pc.y) / PIT_R[1], (p.z - pc.z) / PIT_R[2])).length
        inside.append(d < 1.12)
    fl = list(me.materials).index(c.flesh) if c.flesh.name in [m.name for m in me.materials if m] else 1
    for p in me.polygons:
        if all(inside[i] for i in p.vertices):
            p.use_smooth = True
            p.material_index = fl
    me.update()


def _pit_object(c, half, cen):
    me = bpy.data.meshes.new("Pit")
    bm = _pit_bm(1.012, seed=3)
    bm.to_mesh(me)
    bm.free()
    me.materials.append(c.pitmat)
    pit = bpy.data.objects.new("Pit", me)
    bpy.context.scene.collection.objects.link(pit)
    pit.parent = half
    pit.matrix_parent_inverse = Matrix.Identity(4)
    pit.location = Vector(PIT_C) - cen
    _copy_vis(half, pit)
    gn_scatter(pit, "drops", c.pitmat, 6.0, c.juice, size=(0.008, 0.02), seed=9)
    return pit


def mat_stem():
    m, nt, bsdf = nodes_mat("AvocadoStem")
    tc = N(nt, "ShaderNodeTexCoord")
    n = noise(nt, tc.outputs["Object"], 30, 4, 0.6)
    nt.links.new(mix_rgb(nt, n, (0.035, 0.022, 0.010), (0.09, 0.06, 0.03)), bsdf.inputs["Base Color"])
    bsdf.inputs["Roughness"].default_value = 0.75
    bump(nt, n, 0.6, 0.01, bsdf)
    return m


def _stem_mesh(c):
    if getattr(c, "_stem_me", None) is None:
        bm = bmesh.new()
        # short dry stub pointing along -x, a flared base sitting in the skin
        prof = [(0.0, 0.075), (0.03, 0.06), (0.06, 0.048), (0.12, 0.042), (0.15, 0.036), (0.16, 0.0)]
        n = 16
        rings = []
        for x, r in prof:
            ring = []
            for i in range(n):
                a = 2 * math.pi * i / n
                ring.append(bm.verts.new((-x + 0.02, r * math.cos(a), r * math.sin(a))))
            rings.append(ring)
        for r0, r1 in zip(rings, rings[1:]):
            for i in range(n):
                bm.faces.new((r0[i], r0[(i + 1) % n], r1[(i + 1) % n], r1[i]))
        bm.faces.new(list(reversed(rings[0])))
        bmesh.ops.remove_doubles(bm, verts=rings[-1], dist=1e-5)
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
        for f in bm.faces:
            f.smooth = True
        me = bpy.data.meshes.new("Stem")
        bm.to_mesh(me)
        bm.free()
        me.materials.append(mat_stem())
        c._stem_me = me
    return c._stem_me


def _add_stem(c, holder, gap=0.0):
    sh = c.shape
    tip = sh.point(Vector((-1.0, 0.0, 0.0)))
    me = holder.data
    at = me.attributes["orig"]
    best = max(range(len(me.vertices)), key=lambda i: me.vertices[i].co.z)
    cen = Vector(at.data[best].vector) - me.vertices[best].co / (1.0 - gap)
    st = bpy.data.objects.new("Stem", _stem_mesh(c))
    bpy.context.scene.collection.objects.link(st)
    st.parent = holder
    st.matrix_parent_inverse = Matrix.Identity(4)
    st.location = (tip - cen) * (1.0 - gap)
    st.rotation_euler = (0.0, 0.0, 0.0)
    _copy_vis(holder, st)
    return st


def _tip_holder(c):
    """the object (half / slice / chunk) that holds the stem end of the fruit after the cut"""
    best, bx = None, 1e9
    for ob in getattr(c, "pieces", []):
        me = ob.data
        if "orig" not in me.attributes:
            continue
        at = me.attributes["orig"]
        x = min(at.data[i].vector[0] for i in range(len(me.vertices)))
        if x < bx:
            best, bx = ob, x
    return best


def post_phase(c):
    bpy.context.view_layer.update()
    fruit = bpy.data.objects.get("Fruit")
    if fruit is not None:
        _add_stem(c, fruit)
    if c.phase >= 10:
        h = _tip_holder(c)
        if h is not None and h.name != "Fruit":
            gap = {100: 0.012, 1000: 0.02, 10000: 0.03}.get(c.phase, 0.0)
            _add_stem(c, h, gap)
    if c.phase != 1:
        return
    hl = bpy.data.objects.get("HalfL")
    hr = bpy.data.objects.get("HalfR")
    if hl is None or hr is None:
        return
    bpy.context.view_layer.update()
    # the pit centre lies at +x -> it stays in the right half and leaves a cavity in the left one
    _pit_object(c, hr, _centre(c, hr))
    _hollow(c, hl, _centre(c, hl))
    _add_stem(c, hl)
