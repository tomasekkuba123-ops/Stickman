"""ORANGE - round, slightly oblate navel orange lying on its side (stem axis = x, so every cut across
x shows the wheel of segments). Pitted glossy peel, a stem with a calyx and a leaf; inside 10 uneven
segments with pale membranes, juicy radial pulp vesicles, white pith (albedo) and a thin coloured
peel. Bright orange juice, lots of spray; juicy sound with a bit of peel crack."""
import math, random
import bpy, bmesh
from mathutils import Vector, Matrix
from core import (Shape, NV, nodes_mat, N, math_node, mad, ramp, smooth, band, mix_rgb, noise, voronoi,
                  combine, bump, mat_simple, gn_scatter, link, add_rb, release, juice_burst, ring_emitter,
                  shell_emitter, PHASES)

NAME = "orange"
LABEL = "ORANGE"
GSCALE = 2.1
CAM_DIST = 0.9
HALF_TILT = 34
KICK = 1.0

NSEG = 10

JUICE = dict(color=(1.0, 0.36, 0.0), transmission=0.6, puddle_color=(1.0, 0.45, 0.03),
             puddle_transmission=0.45, puddle=0.95, amount=1.5, drop_size=1.25)

_A, _B = 1.22, 1.30


def shape():
    # nearly a ball, a bit flatter along the stem axis, soft lumps, sits on a small flat patch
    return Shape(A=_A, B=_B, C=_B * 0.985, prof=(1.0, 0.0, 0.0), lump=0.009, lump_scale=1.6,
                 seed=7, flat_from=0.62, flat_k=0.3)


PULP_ORIG = (0.0, _B * 0.55, 0.12)     # crumbs: pulp colour
PULP = 0.6
PULP_SIZE = 0.62


# ----------------------------------------------------------------------------- skin

def mat_skin(sh):
    m, nt, bsdf = nodes_mat("OrangeSkin")
    nv = NV(nt, sh)
    o = nv.o
    mott = noise(nt, o, 2.2, 5, 0.55)
    fine = noise(nt, o, 14.0, 3, 0.5)
    col = ramp(nt, mott, [(0.30, (0.36, 0.085, 0.0)), (0.55, (0.44, 0.115, 0.0)), (0.75, (0.50, 0.145, 0.0))])
    col = mix_rgb(nt, math_node(nt, "MULTIPLY", fine, val_b=0.25), col, (0.55, 0.19, 0.0))
    # oil glands: the whole peel is pebbled with close-packed dimples, a touch darker in the pits
    pv = voronoi(nt, o, 46, 1.0)
    cell = smooth(nt, pv.outputs["Distance"], 0.0, 0.55)               # 0 in the pit, 1 on the ridges
    pore = math_node(nt, "SUBTRACT", val_a=1.0, b=cell)
    col = mix_rgb(nt, math_node(nt, "MULTIPLY", smooth(nt, pore, 0.6, 0.95), val_b=0.3), col, (0.22, 0.035, 0.0))
    # stem end (-x): green-brown scar ring; navel (+x): small darker puckered spot
    sx = math_node(nt, "SUBTRACT", val_a=0.0, b=nv.x)
    scar = smooth(nt, sx, 0.965, 0.99)
    tint = smooth(nt, sx, 0.80, 0.97)
    col = mix_rgb(nt, math_node(nt, "MULTIPLY", tint, val_b=0.35), col, (0.45, 0.30, 0.01))
    col = mix_rgb(nt, scar, col, (0.10, 0.09, 0.02))
    navel = smooth(nt, nv.x, 0.975, 0.993)
    col = mix_rgb(nt, navel, col, (0.35, 0.10, 0.006))
    nt.links.new(col, bsdf.inputs["Base Color"])
    nt.links.new(math_node(nt, "MULTIPLY_ADD", pore, val_b=0.12, c=mad(nt, mott, 0.08, 0.26)), bsdf.inputs["Roughness"])
    bsdf.inputs["Specular IOR Level"].default_value = 0.35
    bsdf.inputs["Coat Weight"].default_value = 0.18
    bsdf.inputs["Coat Roughness"].default_value = 0.1
    bsdf.inputs["Subsurface Weight"].default_value = 0.05
    bsdf.inputs["Subsurface Radius"].default_value = (1.0, 0.25, 0.05)
    bsdf.inputs["Subsurface Scale"].default_value = 0.02
    h = math_node(nt, "ADD", math_node(nt, "MULTIPLY", pore, val_b=-1.0),
                  math_node(nt, "MULTIPLY", fine, val_b=0.25))
    navel_n = noise(nt, o, 40, 3)
    h = math_node(nt, "ADD", h, math_node(nt, "MULTIPLY", navel, navel_n))
    b = bump(nt, h, 0.3, 0.012, bsdf)
    nt.links.new(b.outputs[0], bsdf.inputs["Coat Normal"])
    return m


# ----------------------------------------------------------------------------- flesh

def mat_flesh(sh):
    m, nt, bsdf = nodes_mat("OrangeFlesh")
    nv = NV(nt, sh)
    o = nv.o
    rho = math_node(nt, "ADD", nv.rho, mad(nt, noise(nt, o, 5.0, 3), 0.03, -0.015))
    th = nv.th
    # uneven segment widths: periodic warp of the angle + a little noise
    thw = math_node(nt, "ADD", th, math_node(nt, "MULTIPLY", math_node(nt, "SINE", mad(nt, th, 2.0, 0.7)), val_b=0.11))
    thw = math_node(nt, "ADD", thw, math_node(nt, "MULTIPLY", math_node(nt, "SINE", mad(nt, th, 3.0, 2.1)), val_b=0.06))
    thw = math_node(nt, "ADD", thw, mad(nt, noise(nt, o, 2.0, 2), 0.16, -0.08))
    s = math_node(nt, "MULTIPLY", thw, val_b=NSEG / (2 * math.pi))
    u = math_node(nt, "SUBTRACT", math_node(nt, "FRACT", math_node(nt, "ADD", s, val_b=0.5)), val_b=0.5)  # -0.5..0.5
    segid = math_node(nt, "FLOORED_MODULO", math_node(nt, "FLOOR", math_node(nt, "ADD", s, val_b=0.5)), val_b=NSEG)
    au = math_node(nt, "ABSOLUTE", u)
    # distance to the nearest membrane (arc length, normalised radius units)
    dm = math_node(nt, "MULTIPLY", math_node(nt, "SUBTRACT", val_a=0.5, b=au),
                   math_node(nt, "MULTIPLY", rho, val_b=2 * math.pi / NSEG))
    memb = smooth(nt, dm, 0.011, 0.0035)
    # pith boundary bulges in where two segments meet (segments have rounded outer corners)
    e = math_node(nt, "POWER", math_node(nt, "MULTIPLY", au, val_b=2.0), val_b=6.0)
    pin = mad(nt, e, -0.06, 0.915)
    pith = smooth(nt, math_node(nt, "SUBTRACT", rho, pin), -0.006, 0.006)
    core = smooth(nt, rho, 0.085, 0.05)
    peel = smooth(nt, rho, 0.968, 0.985)
    # pulp vesicles: segment-local coords, cells stretched along the radius (teardrop juice sacs)
    tang = math_node(nt, "MULTIPLY", u, math_node(nt, "MULTIPLY", rho, val_b=2 * math.pi / NSEG))
    vv = combine(nt, math_node(nt, "MULTIPLY_ADD", segid, val_b=7.31, c=math_node(nt, "MULTIPLY", tang, val_b=36.0)),
                 math_node(nt, "MULTIPLY", rho, val_b=7.0),
                 math_node(nt, "MULTIPLY", nv.x, val_b=26.0))
    # wobble the cell grid so the sacs are curvy teardrops, not straight-edged tiles
    wn = N(nt, "ShaderNodeTexNoise")
    wn.inputs["Scale"].default_value = 0.9
    wn.inputs["Detail"].default_value = 1.0
    nt.links.new(vv, wn.inputs["Vector"])
    wo = N(nt, "ShaderNodeVectorMath", operation="MULTIPLY_ADD")
    nt.links.new(wn.outputs["Color"], wo.inputs[0])
    wo.inputs[1].default_value = (0.55, 0.35, 0.55)
    nt.links.new(vv, wo.inputs[2])
    vv = wo.outputs[0]
    vc = voronoi(nt, vv, 1.0, 0.9)
    ve = voronoi(nt, vv, 1.0, 0.9, feature="DISTANCE_TO_EDGE")
    edge = ve.outputs["Distance"]
    sepc = N(nt, "ShaderNodeSeparateColor")
    nt.links.new(vc.outputs["Color"], sepc.inputs[0])
    cellv = sepc.outputs[0]
    pulp = ramp(nt, cellv, [(0.0, (0.30, 0.068, 0.0)), (0.5, (0.38, 0.105, 0.0)), (1.0, (0.46, 0.145, 0.0))])
    # brighter, juicier centres; thin paler walls between the sacs
    glow = smooth(nt, edge, 0.04, 0.22)
    pulp = mix_rgb(nt, math_node(nt, "MULTIPLY", glow, val_b=0.4), pulp, (0.56, 0.20, 0.0))
    wall = smooth(nt, edge, 0.025, 0.0)
    pulp = mix_rgb(nt, math_node(nt, "MULTIPLY", wall, val_b=0.35), pulp, (0.52, 0.24, 0.03))
    # deeper colour towards the outside of each segment
    pulp = mix_rgb(nt, math_node(nt, "MULTIPLY", smooth(nt, rho, 0.4, 0.85), val_b=0.3), pulp, (0.30, 0.06, 0.0))
    memb_col = (0.62, 0.38, 0.14)
    col = mix_rgb(nt, math_node(nt, "MULTIPLY", memb, val_b=0.9), pulp, memb_col)
    # albedo: spongy cream, a little orange towards the peel
    sponge = noise(nt, o, 60.0, 3)
    pith_col = ramp(nt, sponge, [(0.35, (0.58, 0.45, 0.24)), (0.65, (0.68, 0.55, 0.34))])
    pith_col = mix_rgb(nt, smooth(nt, rho, 0.90, 0.965), pith_col, (0.78, 0.38, 0.08))
    col = mix_rgb(nt, pith, col, pith_col)
    col = mix_rgb(nt, core, col, (0.80, 0.66, 0.42))
    col = mix_rgb(nt, peel, col, (0.55, 0.17, 0.0))
    nt.links.new(col, bsdf.inputs["Base Color"])
    # material zones: pulp = wet + glossy + translucent; pith/peel = matt
    juicy = math_node(nt, "MULTIPLY", math_node(nt, "SUBTRACT", val_a=1.0, b=math_node(nt, "MAXIMUM", pith, core)),
                      math_node(nt, "SUBTRACT", val_a=1.0, b=peel))
    nt.links.new(mad(nt, juicy, -0.15, 0.6), bsdf.inputs["Roughness"])
    nt.links.new(mad(nt, juicy, 0.22, 0.02), bsdf.inputs["Coat Weight"])
    nt.links.new(mad(nt, juicy, 0.15, 0.03), bsdf.inputs["Subsurface Weight"])
    bsdf.inputs["Subsurface Radius"].default_value = (1.0, 0.45, 0.12)
    bsdf.inputs["Subsurface Scale"].default_value = 0.04
    bsdf.inputs["Coat Roughness"].default_value = 0.03
    bsdf.inputs["Coat IOR"].default_value = 1.34
    bsdf.inputs["Specular IOR Level"].default_value = 0.1
    # relief: domed sacs, sunken membranes, spongy pith
    dome = smooth(nt, edge, 0.0, 0.2)
    h = math_node(nt, "MULTIPLY", dome, juicy)
    h = math_node(nt, "ADD", h, math_node(nt, "MULTIPLY", memb, val_b=-0.4))
    h = math_node(nt, "ADD", h, math_node(nt, "MULTIPLY", math_node(nt, "MULTIPLY", sponge, pith), val_b=0.3))
    bump(nt, h, 0.22, 0.012, bsdf)
    # uneven wet film on the coat: glints instead of one white sheet
    wet = noise(nt, o, 16, 3, 0.5)
    wb = N(nt, "ShaderNodeBump")
    wb.inputs["Strength"].default_value = 0.3
    wb.inputs["Distance"].default_value = 0.02
    nt.links.new(math_node(nt, "ADD", wet, math_node(nt, "MULTIPLY", dome, val_b=1.0)), wb.inputs["Height"])
    nt.links.new(wb.outputs[0], bsdf.inputs["Coat Normal"])
    return m


# ----------------------------------------------------------------------------- stem + leaf

def mat_stem():
    m, nt, bsdf = mat_simple("OrangeStem", (0.10, 0.11, 0.025), rough=0.55)
    return m


def mat_leaf():
    m, nt, bsdf = nodes_mat("OrangeLeaf")
    lc = N(nt, "ShaderNodeAttribute", attribute_name="lc").outputs["Vector"]
    sep = N(nt, "ShaderNodeSeparateXYZ")
    nt.links.new(lc, sep.inputs[0])
    uu, vv = sep.outputs[0], sep.outputs[1]
    av = math_node(nt, "ABSOLUTE", vv)
    rib = smooth(nt, av, 0.06, 0.015)
    # side veins: chevrons running out from the midrib towards the tip
    vph = math_node(nt, "SINE", math_node(nt, "MULTIPLY", math_node(nt, "SUBTRACT", uu, math_node(nt, "MULTIPLY", av, val_b=0.45)), val_b=70.0))
    vein = math_node(nt, "MULTIPLY", smooth(nt, vph, 0.85, 0.97), smooth(nt, av, 0.9, 0.6))
    mott = noise(nt, lc, 8.0, 4)
    col = ramp(nt, mott, [(0.3, (0.018, 0.075, 0.010)), (0.7, (0.03, 0.11, 0.015))])
    col = mix_rgb(nt, math_node(nt, "MULTIPLY", vein, val_b=0.5), col, (0.05, 0.15, 0.025))
    col = mix_rgb(nt, rib, col, (0.12, 0.22, 0.05))
    nt.links.new(col, bsdf.inputs["Base Color"])
    bsdf.inputs["Roughness"].default_value = 0.32
    bsdf.inputs["Coat Weight"].default_value = 0.35
    bsdf.inputs["Coat Roughness"].default_value = 0.12
    bsdf.inputs["Subsurface Weight"].default_value = 0.15
    bsdf.inputs["Subsurface Radius"].default_value = (0.3, 1.0, 0.2)
    bsdf.inputs["Subsurface Scale"].default_value = 0.01
    h = math_node(nt, "ADD", math_node(nt, "MULTIPLY", rib, val_b=-1.0), math_node(nt, "MULTIPLY", vein, val_b=-0.4))
    b = bump(nt, h, 0.3, 0.01, bsdf)
    nt.links.new(b.outputs[0], bsdf.inputs["Coat Normal"])
    return m


def stem_mesh(c):
    """stem nub + star calyx + petiole + leaf, built in world orientation, origin at the stem pole."""
    sh = c.shape
    bm = bmesh.new()
    lc = bm.verts.layers.float_vector.new("lc")
    # calyx: flat 5-point star hugging the pole, facing -x
    n = 10
    ctr = bm.verts.new((-0.012, 0, 0))
    ring = []
    for i in range(n):
        a = 2 * math.pi * i / n
        r = 0.16 if i % 2 == 0 else 0.075
        ring.append(bm.verts.new((0.012 + 0.04 * (r / 0.16) ** 2, r * math.cos(a), r * math.sin(a))))
    for i in range(n):
        f = bm.faces.new((ctr, ring[i], ring[(i + 1) % n]))
        f.material_index = 0
        f.smooth = True
    # stem: short tapered, slightly bent cylinder along -x
    segs, k = 10, 6
    prev = None
    for j in range(k + 1):
        t = j / k
        r = 0.05 * (1 - 0.35 * t)
        cx = -0.01 - 0.17 * t
        cz = 0.03 * t * t
        lay = [bm.verts.new((cx, r * math.cos(2 * math.pi * i / segs), cz + r * math.sin(2 * math.pi * i / segs)))
               for i in range(segs)]
        if prev:
            for i in range(segs):
                f = bm.faces.new((prev[i], prev[(i + 1) % segs], lay[(i + 1) % segs], lay[i]))
                f.material_index = 0
                f.smooth = True
        prev = lay
    cap = bm.faces.new(list(reversed(prev)))
    cap.material_index = 0
    tip = Vector((-0.18, 0, 0.03))
    # leaf frame: grows up and a little outwards / towards the camera
    d = Vector((-0.38, -0.32, 0.87)).normalized()
    up = Vector((0.25, -0.75, 0.55))
    nrm = (up - d * up.dot(d)).normalized()
    side = nrm.cross(d)
    L, W = 0.95, 0.27
    pet = 0.13
    nu, nvv = 22, 8
    grid = []
    for i in range(nu + 1):
        uu = i / nu
        w = W * (math.sin(math.pi * min(1.0, uu * 1.05)) ** 0.75) * (1 - 0.25 * uu) + 0.004
        row = []
        for jv in range(-nvv, nvv + 1):
            v = jv / nvv
            along = pet + uu * L
            lift = 0.10 * abs(v) * w / W - 0.22 * uu * uu + 0.03 * math.sin(uu * 7 + v)
            p = tip + d * along + side * (v * w) + nrm * lift
            vert = bm.verts.new(p)
            vert[lc] = (uu, v, 0.0)
            row.append(vert)
        grid.append(row)
    for i in range(nu):
        for jv in range(2 * nvv):
            f = bm.faces.new((grid[i][jv], grid[i][jv + 1], grid[i + 1][jv + 1], grid[i + 1][jv]))
            f.material_index = 1
            f.smooth = True
    # petiole: thin strip from the stem tip to the leaf base
    p0 = [bm.verts.new(tip + side * s_ * 0.018) for s_ in (-1, 1)]
    f = bm.faces.new((p0[0], p0[1], grid[0][nvv + 1], grid[0][nvv - 1]))
    f.material_index = 1
    for vert in p0:
        vert[lc] = (0.0, 0.0, 0.0)
    me = bpy.data.meshes.new("OrangeStem")
    bm.normal_update()
    bm.to_mesh(me)
    bm.free()
    me.materials.append(c.stem_mat)
    me.materials.append(c.leaf_mat)
    return me, d, nrm


def pole_world(c):
    sh = c.shape
    p = sh.point(Vector((-1.0, 0.0, 0.0)))
    return Vector((p.x, p.y, sh.flat_z(p.z) + sh.rest_z))


def add_stem(c):
    me, d, nrm = stem_mesh(c)
    ob = link(bpy.data.objects.new("OrangeStem", me))
    ob.location = pole_world(c)
    sol = ob.modifiers.new("thick", "SOLIDIFY")
    sol.thickness = 0.008
    sol.offset = 0
    return ob, d, nrm


# ----------------------------------------------------------------------------- spec hooks

def materials(c):
    sh = c.shape
    c.stem_mat = mat_stem()
    c.leaf_mat = mat_leaf()
    return [mat_skin(sh), mat_flesh(sh)]


def decorate(c, ob, kind):
    if kind in ("half", "slice"):
        gn_scatter(ob, "drops", c.flesh, 3.0, c.juice, size=(0.015, 0.04), seed=5)
    elif kind == "piece" and c.phase == 100:
        gn_scatter(ob, "drops", c.flesh, 4.0, c.juice, size=(0.012, 0.03), seed=5)


def _leaf_flat_rot(d, nrm, yaw):
    """rotation that lays the leaf flat on the table (normal up), its length along yaw"""
    side = nrm.cross(d)
    B = Matrix((d, side, nrm)).transposed()               # columns = leaf frame in world
    h = Vector((math.cos(yaw), math.sin(yaw), 0))
    T = Matrix((h, Vector((0, 0, 1)).cross(h), Vector((0, 0, 1)))).transposed()
    return T @ B.transposed()


def _clear_drops(c):
    # with refractive caustics off a clear drop casts a solid shadow and you look through it at that
    # shadow -> dark brown grains. Drops without shadows read as bright, clear orange juice.
    d = getattr(c, "_drop", None)
    if d is not None:
        d.visible_shadow = False
    for ob in bpy.data.objects:
        if ob.name.startswith("Puddle"):
            ob.visible_shadow = False


def post_phase(c):
    ph = c.phase
    stem, d, nrm = add_stem(c)
    if ph == 0:
        return
    if ph == 1:
        # the stem + leaf are flung off when the halves fall open and land flat in front
        f_cut1 = c.cut_frames[0]
        f_a, f_b, f_c = f_cut1 + 2, f_cut1 + 14, f_cut1 + 30
        stem.rotation_mode = "QUATERNION"
        q0 = stem.rotation_quaternion.copy()
        stem.keyframe_insert("location", frame=f_a)
        stem.keyframe_insert("rotation_quaternion", frame=f_a)
        R = _leaf_flat_rot(d, nrm, math.radians(28))
        me = stem.data
        zs = [(R @ v.co).z for v in me.vertices]
        end = Vector((-0.35, -1.45, -min(zs) + 0.012))
        q1 = R.to_quaternion()
        stem.location = stem.location.lerp(end, 0.5) + Vector((0, 0, 0.7))
        stem.rotation_quaternion = q0.slerp(q1, 0.55)
        stem.keyframe_insert("location", frame=f_b)
        stem.keyframe_insert("rotation_quaternion", frame=f_b)
        stem.location = end
        stem.rotation_quaternion = q1
        stem.keyframe_insert("location", frame=f_c)
        stem.keyframe_insert("rotation_quaternion", frame=f_c)
        wob = (Matrix.Rotation(math.radians(4), 3, "X") @ R).to_quaternion()
        stem.rotation_quaternion = wob
        stem.keyframe_insert("rotation_quaternion", frame=f_c + 6)
        stem.rotation_quaternion = q1
        stem.keyframe_insert("rotation_quaternion", frame=f_c + 13)
        # extra fine spray: peel oil + juice mist right at the cut
        juice_burst(c, "JuiceMist", ring_emitter(c, 0.0, r_scale=0.97, width=0.03), f_cut1 - 150, f_cut1,
                    200, 5.0, 0.014, seed=11)
        juice_burst(c, "JuiceDrip", ring_emitter(c, 0.0, r_scale=0.6, width=0.04, th0=0.6, th1=math.pi - 0.6),
                    f_cut1 + 2, f_cut1 + 30, 120, 1.6, 0.03, seed=12)
        _clear_drops(c)
        return
    # physics phases: the stem is a light rigid body that only hits the table; it falls off when
    # the first cut separates it (10) or when the chopped fruit collapses (100+)
    f_rel = c.cut_frames[0] if ph == 10 else PHASES[ph]["flurry"][1] + 1
    rb = add_rb(stem, mass=0.04, friction=0.9, bounce=0.05)
    cols = [False] * 20
    cols[1] = True
    rb.collision_collections = cols
    tcols = list(c.table.rigid_body.collision_collections)
    tcols[1] = True
    c.table.rigid_body.collision_collections = tcols
    stem.keyframe_insert("location", frame=f_rel - 1)
    stem.keyframe_insert("rotation_euler", frame=f_rel - 1)
    stem.location += Vector((-0.08, -0.72, 0.1))
    stem.rotation_euler.y += 0.08
    stem.keyframe_insert("location", frame=f_rel + 2)
    stem.keyframe_insert("rotation_euler", frame=f_rel + 2)
    release(stem, f_rel + 3)
    _clear_drops(c)
