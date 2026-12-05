"""RED CABBAGE - round head of purple-blue leaves with a matte bluish bloom, visible leaf edges and
pale veins. Inside: white/purple wavy leaf layers round a white core (stalk) that rises from the
base. No juice at all: pieces are crunchy strips/shreds and crumbs patter onto the table."""
import math, random
import bpy
from mathutils import Vector, Matrix, noise as mnoise
import core
from core import (Shape, NV, nodes_mat, N, math_node, mad, ramp, smooth, band, mix_rgb, noise, voronoi,
                  combine, bump, mat_simple, link, split, shell_emitter, ring_emitter, PHASES)

NAME = "redcabbage"
LABEL = "RED CABBAGE"
GSCALE = 1.5          # ~15 cm head: a bit smaller than the melon
CAM_DIST = 1.0
HALF_TILT = 34
KICK = 0.85

# no juice, no puddle (amount 0 also switches off the template's pulp; crumbs come from post_phase)
JUICE = dict(color=(0.42, 0.20, 0.50), transmission=0.5, puddle_color=(0.4, 0.2, 0.5),
             puddle_transmission=0.6, puddle=0.0, amount=0.0, drop_size=1.0)

PULP_ORIG = (0.0, 0.0, -0.6)
PULP = 0.0
PULP_SIZE = 0.6

# stalk axis = z (the head stands on its base); the 1-cut plane x = 0 runs through the core
CORE_C = (0.0, 0.0, -0.28)   # leaves wrap round this point (normalised coords)


LEAF_K = 3.0          # outer leaf layers across the leaf field
LEAF_STEP = 0.032     # how far each outer leaf margin stands proud of the leaf beneath it


def leaf_field(u):
    """smooth field on the unit direction u; its iso-lines are the outer leaf margins"""
    return 0.5 * mnoise.noise(Vector((u.x * 1.15 + 3.1, u.y * 1.15 - 1.7, u.z * 1.15 + 0.4))) - 0.32 * u.z


class CabbageShape(Shape):
    """round head whose surface steps down at every outer leaf margin (overlapping leaves)"""

    def point(self, u):
        p = Shape.point(self, u)
        lv = leaf_field(u) * LEAF_K
        saw = lv - math.floor(lv)
        return p * (1 + LEAF_STEP * (saw - 0.5))


def shape():
    # nearly round head, a little wider than tall, lumpy where the outer leaves bulge
    return CabbageShape(A=1.36, B=1.32, C=1.2, prof=(1.0, 0.0, -0.03), lump=0.035, lump_scale=1.9,
                 seed=11, flat_from=0.62, flat_k=0.3)


# ----------------------------------------------------------------------------- shader helpers

def vsub(nt, a, b):
    n = N(nt, "ShaderNodeVectorMath", operation="SUBTRACT")
    nt.links.new(a, n.inputs[0])
    n.inputs[1].default_value = b
    return n.outputs[0]


def vlen(nt, a):
    n = N(nt, "ShaderNodeVectorMath", operation="LENGTH")
    nt.links.new(a, n.inputs[0])
    return n.outputs["Value"]


def noise_vec(nt, vec, scale, detail=2.0, rough=0.5):
    n = N(nt, "ShaderNodeTexNoise")
    n.inputs["Scale"].default_value = scale
    n.inputs["Detail"].default_value = detail
    n.inputs["Roughness"].default_value = rough
    nt.links.new(vec, n.inputs["Vector"])
    return n.outputs["Color"]


def vmul(nt, vec, s):
    n = N(nt, "ShaderNodeVectorMath", operation="SCALE")
    nt.links.new(vec, n.inputs[0])
    n.inputs["Scale"].default_value = s
    return n.outputs[0]


def centered(nt, fac, amp):
    """(fac - 0.5) * 2 * amp"""
    return mad(nt, fac, 2 * amp, -amp)


# ----------------------------------------------------------------------------- outer leaves

def mat_skin(sh):
    m, nt, bsdf = nodes_mat("CabbageSkin")
    nv = NV(nt, sh)
    p = nv.p
    # outer leaves: iso-contours of a smooth noise = long wavy leaf margins; the sawtooth height
    # (rises across a leaf, drops at its margin) reads as leaves overlapping each other
    lv = N(nt, "ShaderNodeAttribute", attribute_name="leaf").outputs["Fac"]     # set in decorate()
    saw = math_node(nt, "FRACT", math_node(nt, "MULTIPLY", lv, val_b=LEAF_K))
    edge = smooth(nt, saw, 0.14, 0.0)                    # shadow just under a margin
    edge_line = smooth(nt, saw, 0.93, 0.99)              # pale thick margin on top of the step
    lid = math_node(nt, "FLOOR", math_node(nt, "MULTIPLY", lv, val_b=LEAF_K))
    cellv = noise(nt, combine(nt, lid, 0.3, 0.7), 1.7, 0)
    # primary veins (midribs) fanning up from the base, wavy, fading towards the top
    wav = centered(nt, noise(nt, p, 1.1, 1), 0.7)
    phi = math_node(nt, "ARCTAN2", nv.y, nv.x)
    s1 = math_node(nt, "ADD", math_node(nt, "MULTIPLY", phi, val_b=4.5 / math.pi), wav)    # 9 ribs round the head
    u = math_node(nt, "SUBTRACT", math_node(nt, "FRACT", math_node(nt, "ADD", s1, val_b=0.5)), val_b=0.5)
    au = math_node(nt, "ABSOLUTE", u)
    up = smooth(nt, nv.z, 0.85, -0.7)                    # wider + paler towards the base
    vein1 = math_node(nt, "MULTIPLY", smooth(nt, math_node(nt, "DIVIDE", au, mad_c(nt, up)), 1.0, 0.45),
                      mad(nt, up, 0.6, 0.4))
    # secondary veins: herringbone, running up and out from each midrib, thinner away from it
    s2 = math_node(nt, "ADD", math_node(nt, "MULTIPLY", nv.z, val_b=5.5), math_node(nt, "MULTIPLY", au, val_b=-6.0))
    s2 = math_node(nt, "ADD", s2, centered(nt, noise(nt, p, 3.0, 2), 0.35))
    l2 = math_node(nt, "ABSOLUTE", math_node(nt, "SINE", math_node(nt, "MULTIPLY", s2, val_b=math.pi)))
    vein2 = math_node(nt, "MULTIPLY", smooth(nt, l2, 0.12, 0.0), smooth(nt, au, 0.5, 0.04))
    vein2 = math_node(nt, "MULTIPLY", vein2, mad(nt, up, 0.4, 0.35))
    rn3 = noise(nt, p, 9.0, 2, 0.5, distortion=0.3)
    rid3 = math_node(nt, "SUBTRACT", val_a=1.0, b=math_node(nt, "ABSOLUTE", mad(nt, rn3, 2.0, -1.0)))
    vein3 = math_node(nt, "MULTIPLY", smooth(nt, rid3, 0.98, 0.998), val_b=0.1)
    veins = math_node(nt, "MAXIMUM", vein1, math_node(nt, "MAXIMUM", vein2, vein3))
    # bloom: matte bluish-grey wax, blotchy; deep violet-blue leaf colour underneath
    mott = noise(nt, p, 3.2, 5, 0.6)
    blot = noise(nt, p, 6.5, 3, 0.55)
    col = mix_rgb(nt, mott, (0.018, 0.003, 0.052), (0.032, 0.009, 0.082))
    col = mix_rgb(nt, math_node(nt, "MULTIPLY", smooth(nt, blot, 0.5, 0.8), val_b=0.5), col, (0.042, 0.036, 0.085))
    col = mix_rgb(nt, math_node(nt, "MULTIPLY", cellv, val_b=0.5), col, (0.050, 0.008, 0.065))
    col = mix_rgb(nt, math_node(nt, "MULTIPLY", veins, val_b=0.75), col, (0.21, 0.15, 0.29))
    col = mix_rgb(nt, math_node(nt, "MULTIPLY", edge, val_b=0.85), col, (0.012, 0.003, 0.022))
    col = mix_rgb(nt, math_node(nt, "MULTIPLY", edge_line, val_b=0.6), col, (0.16, 0.12, 0.24))
    nt.links.new(col, bsdf.inputs["Base Color"])
    nt.links.new(mad(nt, mott, 0.2, 0.55), bsdf.inputs["Roughness"])
    bsdf.inputs["Specular IOR Level"].default_value = 0.4
    bsdf.inputs["Sheen Weight"].default_value = 0.25
    bsdf.inputs["Sheen Roughness"].default_value = 0.35
    bsdf.inputs["Sheen Tint"].default_value = (0.65, 0.72, 1.0, 1)
    # relief: raised veins, leaf edges as steps, crinkle between the veins
    crink = noise(nt, p, 9.0, 4, 0.6)
    h = math_node(nt, "ADD", math_node(nt, "MULTIPLY", veins, val_b=0.5),
                  math_node(nt, "MULTIPLY", saw, val_b=0.9))
    h = math_node(nt, "ADD", h, math_node(nt, "MULTIPLY", crink, val_b=0.45))
    bump(nt, h, 0.45, 0.03, bsdf)
    return m


def mad_c(nt, up):
    """vein width: wider at the base"""
    return mad(nt, up, 0.05, 0.012)


# ----------------------------------------------------------------------------- cut face

def mat_flesh(sh):
    m, nt, bsdf = nodes_mat("CabbageFlesh")
    nv = NV(nt, sh)
    p = nv.p
    # crinkled leaf layers: domain-warp the coordinates (stronger towards the centre), then nested shells
    d0 = vlen(nt, vsub(nt, p, CORE_C))
    inner = smooth(nt, d0, 1.05, 0.2)
    amp = mad(nt, inner, 1.0, 0.45)
    n1 = noise_vec(nt, p, 3.2, 3, 0.55)
    n2 = noise_vec(nt, p, 5.5, 3, 0.55)
    wv = N(nt, "ShaderNodeVectorMath", operation="ADD")
    nt.links.new(vsub(nt, n1, (0.5, 0.5, 0.5)), wv.inputs[0])
    nt.links.new(vmul(nt, vsub(nt, n2, (0.5, 0.5, 0.5)), 0.6), wv.inputs[1])
    wv = vmul(nt, wv.outputs[0], 0.30)
    lob = N(nt, "ShaderNodeVectorMath", operation="ADD")                 # big lobes: layers are not circles
    nt.links.new(wv, lob.inputs[0])
    nt.links.new(vmul(nt, vsub(nt, noise_vec(nt, p, 1.3, 1, 0.5), (0.5, 0.5, 0.5)), 0.22), lob.inputs[1])
    wv = lob.outputs[0]
    wv2 = N(nt, "ShaderNodeVectorMath", operation="SCALE")
    nt.links.new(wv, wv2.inputs[0])
    nt.links.new(amp, wv2.inputs["Scale"])
    pw = N(nt, "ShaderNodeVectorMath", operation="ADD")
    nt.links.new(p, pw.inputs[0])
    nt.links.new(wv2.outputs[0], pw.inputs[1])
    d = vlen(nt, vsub(nt, pw.outputs[0], CORE_C))
    rxy = math_node(nt, "SQRT", math_node(nt, "ADD", math_node(nt, "MULTIPLY", nv.x, nv.x),
                                          math_node(nt, "MULTIPLY", nv.y, nv.y)))
    L = math_node(nt, "MULTIPLY", d, val_b=22.0)
    L = math_node(nt, "ADD", L, centered(nt, noise(nt, p, 1.6, 2), 1.6))
    f = math_node(nt, "FRACT", L)
    tri = math_node(nt, "ABSOLUTE", math_node(nt, "SUBTRACT", f, val_b=0.5))   # 0 mid-leaf, 0.5 at a gap
    # stalk: a tapering tongue rising from the base to about the middle, slightly wobbly outline
    ez = math_node(nt, "DIVIDE", math_node(nt, "ADD", nv.z, val_b=1.05), val_b=1.15)
    sq = math_node(nt, "SQRT", math_node(nt, "MAXIMUM", math_node(nt, "SUBTRACT", val_a=1.0, b=math_node(nt, "MULTIPLY", ez, ez)), val_b=0.0))
    core_w = math_node(nt, "MULTIPLY", sq, mad(nt, ez, -0.95, 1.35))
    core_w = math_node(nt, "MULTIPLY", core_w, mad(nt, noise(nt, p, 4.0, 2), 0.06, 0.13))
    cd = math_node(nt, "SUBTRACT", rxy, core_w)
    corem = math_node(nt, "MULTIPLY", smooth(nt, cd, 0.008, -0.008), smooth(nt, ez, 0.99, 0.9))
    # thick white leaf bases near the stalk, whiter inner leaves, white ribs in patches
    near = math_node(nt, "MULTIPLY", smooth(nt, cd, 0.30, 0.0), smooth(nt, nv.z, 0.55, -0.4))
    rib = smooth(nt, noise(nt, p, 4.0, 3, 0.55), 0.42, 0.72)
    lrand = noise(nt, combine(nt, math_node(nt, "FLOOR", L), 0.37, 0.71), 1.3, 0)
    hw = math_node(nt, "ADD", math_node(nt, "MULTIPLY", rib, val_b=0.17), mad(nt, lrand, 0.16, -0.09))
    hw = math_node(nt, "MAXIMUM", hw, val_b=0.025)
    hw = math_node(nt, "ADD", hw, math_node(nt, "MULTIPLY", near, val_b=0.30))
    hw = math_node(nt, "ADD", hw, math_node(nt, "MULTIPLY", inner, val_b=0.06))
    hw = math_node(nt, "MINIMUM", hw, val_b=0.43)
    white = smooth(nt, math_node(nt, "SUBTRACT", tri, hw), 0.03, -0.015)
    # midribs of the inner leaves: curved white bands fanning up and out of the stalk
    zc = math_node(nt, "SUBTRACT", nv.z, val_b=CORE_C[2])
    cth = math_node(nt, "DIVIDE", zc, math_node(nt, "MAXIMUM", d0, val_b=1e-3))
    pol = math_node(nt, "ARCCOSINE", math_node(nt, "MINIMUM", math_node(nt, "MAXIMUM", cth, val_b=-1.0), val_b=1.0))
    rr = math_node(nt, "ADD", math_node(nt, "MULTIPLY", pol, val_b=4.0 / math.pi),
                   centered(nt, noise(nt, p, 1.7, 2), 1.4))
    rr = math_node(nt, "ADD", rr, math_node(nt, "MULTIPLY", d0, val_b=1.3))       # curl outwards
    rr = math_node(nt, "ADD", rr, val_b=0.5)
    mr = math_node(nt, "ABSOLUTE", math_node(nt, "SINE", math_node(nt, "MULTIPLY", rr, val_b=math.pi)))
    mw = math_node(nt, "MULTIPLY", smooth(nt, d0, 0.6, 0.12), val_b=0.5)
    midrib = smooth(nt, math_node(nt, "SUBTRACT", mr, mw), 0.02, -0.02)
    midrib = math_node(nt, "MULTIPLY", midrib, smooth(nt, d0, 0.05, 0.22))
    midrib = math_node(nt, "MULTIPLY", midrib, smooth(nt, tri, 0.47, 0.40))          # leaves stay separated
    white = math_node(nt, "MAXIMUM", white, midrib)
    gap = smooth(nt, tri, 0.44, 0.495)
    # colours: magenta-violet leaf flesh, lilac-white ribs, deep violet gaps
    hue = noise(nt, p, 1.8, 2)
    purple = mix_rgb(nt, hue, (0.12, 0.005, 0.12), (0.070, 0.006, 0.135))
    purple = mix_rgb(nt, math_node(nt, "MULTIPLY", smooth(nt, math_node(nt, "SUBTRACT", tri, hw), 0.12, 0.0), val_b=0.7),
                     purple, (0.23, 0.03, 0.24))                                     # brighter next to the white
    wcol = mix_rgb(nt, noise(nt, p, 9.0, 2), (0.62, 0.50, 0.66), (0.76, 0.68, 0.77))
    col = mix_rgb(nt, white, purple, wcol)
    col = mix_rgb(nt, math_node(nt, "MULTIPLY", gap, val_b=0.85), col, (0.030, 0.002, 0.040))
    fib = noise(nt, combine(nt, math_node(nt, "MULTIPLY", nv.x, val_b=28.0), math_node(nt, "MULTIPLY", nv.y, val_b=28.0),
                            math_node(nt, "MULTIPLY", nv.z, val_b=2.5)), 1.0, 3)
    ccol = mix_rgb(nt, smooth(nt, fib, 0.35, 0.65), (0.50, 0.52, 0.32), (0.74, 0.74, 0.56))
    col = mix_rgb(nt, corem, col, ccol)
    # fine cell grain / streaks
    grain = noise(nt, vsub(nt, p, (0, 0, 0)), 40.0, 2)
    col = mix_rgb(nt, 1.0, col, ramp(nt, grain, [(0.3, (0.88, 0.88, 0.88)), (0.7, (1.08, 1.06, 1.08))]), blend="MULTIPLY")
    # outermost leaf = the skin colour
    col = mix_rgb(nt, smooth(nt, nv.r, 0.965, 0.995), col, (0.07, 0.03, 0.15))
    nt.links.new(col, bsdf.inputs["Base Color"])
    # crisp + moist: fairly smooth, thin wet coat broken up by the bumps
    g = voronoi(nt, p, 70, 1.0)
    rough = mad(nt, g.outputs["Distance"], 0.2, 0.42)
    nt.links.new(rough, bsdf.inputs["Roughness"])
    bsdf.inputs["Subsurface Weight"].default_value = 0.12
    bsdf.inputs["Subsurface Radius"].default_value = (0.6, 0.25, 0.6)
    bsdf.inputs["Subsurface Scale"].default_value = 0.02
    bsdf.inputs["Coat Weight"].default_value = 0.15
    bsdf.inputs["Coat Roughness"].default_value = 0.035
    bsdf.inputs["Coat IOR"].default_value = 1.34
    bsdf.inputs["Specular IOR Level"].default_value = 0.1
    # relief: grooves between the leaves, cell grain, stalk fibres
    h = math_node(nt, "MULTIPLY", gap, val_b=-1.0)
    h = math_node(nt, "ADD", h, math_node(nt, "MULTIPLY", g.outputs["Distance"], val_b=0.25))
    h = math_node(nt, "ADD", h, math_node(nt, "MULTIPLY", white, val_b=0.15))
    bump(nt, h, 0.18, 0.012, bsdf)
    wet = noise(nt, p, 16, 3, 0.5)
    wb = N(nt, "ShaderNodeBump")
    wb.inputs["Strength"].default_value = 0.12
    wb.inputs["Distance"].default_value = 0.02
    nt.links.new(wet, wb.inputs["Height"])
    nt.links.new(wb.outputs[0], bsdf.inputs["Coat Normal"])
    return m


def materials(c):
    sh = c.shape
    c.crumb_mats = [
        mat_simple("CrumbPurple", (0.20, 0.012, 0.18), rough=0.4, **{"Coat Weight": 0.2})[0],
        mat_simple("CrumbWhite", (0.80, 0.72, 0.80), rough=0.4, **{"Coat Weight": 0.2})[0],
        mat_simple("CrumbSkin", (0.08, 0.04, 0.16), rough=0.6)[0],
    ]
    return [mat_skin(sh), mat_flesh(sh)]


def decorate(c, ob, kind):
    """bake the outer-leaf field into a point attribute so the skin shader draws the margins exactly
    where the geometry steps"""
    sh = c.shape
    me = ob.data
    org = me.attributes["orig"]
    at = me.attributes.new("leaf", "FLOAT", "POINT")
    for i, d in enumerate(org.data):
        o = d.vector
        at.data[i].value = leaf_field(Vector((o.x / sh.A, o.y / sh.B, o.z / sh.C)).normalized())


# ----------------------------------------------------------------------------- shreds instead of chunks

def shred_pieces(shape, n, seed):
    """Random knife cuts that leave long strips/shreds: each piece has a (random, inherited) grain
    direction; it is cut lengthwise until it is thin, and across only when it gets too long.
    100 cuts stay chunky wedges, 1,000 / 10,000 become shreds."""
    import heapq
    rnd = random.Random(seed)
    ratio = 2.0 if n < 200 else 4.2
    base = shape.bm(64, 32)

    def rdir():
        v = Vector((rnd.gauss(0, 1), rnd.gauss(0, 1), rnd.gauss(0, 1)))
        return v.normalized()

    key = lambda vol: -vol * math.exp(rnd.gauss(0, 0.6))
    heap = [(key(base.calc_volume()), 0, base, rdir())]
    uid, tries = 1, 0
    while len(heap) < n and tries < n * 4:
        tries += 1
        k, _, b, ax = heapq.heappop(heap)
        u = ax.orthogonal().normalized()
        v = ax.cross(u).normalized()
        co = [vv.co for vv in b.verts]
        cen = sum(co, Vector()) / len(co)
        ea = max(p.dot(ax) for p in co) - min(p.dot(ax) for p in co)
        # strongest width direction among a few random directions perpendicular to the grain
        best, bw = None, -1
        for _ in range(4):
            a = rnd.uniform(0, math.pi)
            w = u * math.cos(a) + v * math.sin(a)
            ds = [p.dot(w) for p in co]
            e = max(ds) - min(ds)
            if e > bw:
                best, bw = w, e
        if ea > ratio * bw:
            no = ax + best * rnd.gauss(0, 0.35) + ax.cross(best) * rnd.gauss(0, 0.35)
            ext = ea
        else:
            no = best + ax * rnd.gauss(0, 0.12)
            ext = bw
        no.normalize()
        pt = cen + no * rnd.uniform(-0.18, 0.18) * ext
        neg, pos = split(b, pt, no)
        if neg is None or pos is None:
            heapq.heappush(heap, (k * 0.5, uid, neg or pos, ax)); uid += 1
            continue
        for q in (neg, pos):
            a2 = ax if rnd.random() > 0.06 else rdir()
            a2 = (a2 + rdir() * 0.12).normalized()
            heapq.heappush(heap, (key(q.calc_volume()), uid, q, a2)); uid += 1
    return [h[2] for h in heap]


core.random_pieces = shred_pieces      # only flurry_phase uses it; this module is loaded for cabbage only


# ----------------------------------------------------------------------------- crumbs

def crumb_protos(c):
    if getattr(c, "_crumbs", None):
        return c._crumbs
    col = bpy.data.collections.new("Crumbs")
    rnd = random.Random(7)
    protos = []
    for i, (mat, sz, kind) in enumerate([(0, 1.0, "bit"), (1, 0.9, "bit"), (0, 1.0, "strip"),
                                         (1, 0.9, "strip"), (2, 1.0, "flake"), (0, 0.8, "flake")]):
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=1.0, location=(0, 0, -60))
        o = bpy.context.object
        o.name = f"Crumb{i}"
        for vv in o.data.vertices:
            vv.co *= rnd.uniform(0.75, 1.2)
        if kind == "strip":
            o.scale = (2.6, 0.55, 0.35)
        elif kind == "flake":
            o.scale = (1.3, 1.0, 0.25)
        else:
            o.scale = (1.0, 0.8, 0.6)
        bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
        o.data.materials.append(c.crumb_mats[mat])
        bpy.context.scene.collection.objects.unlink(o)
        col.objects.link(o)
        protos.append(o)
    c._crumbs = col
    return col


def crumbs(c, emitter, name, f0, f1, count, speed, size, seed=0):
    ob = emitter
    ob.name = name
    ob.modifiers.new("crumbs", "PARTICLE_SYSTEM")
    ps = ob.particle_systems[-1]
    ps.seed = seed
    st = ps.settings
    st.count = int(count)
    st.frame_start = f0
    st.frame_end = f1
    st.lifetime = 2000
    st.emit_from = "FACE"
    st.use_emit_random = True
    st.normal_factor = speed
    st.factor_random = speed * 0.7
    st.object_align_factor = (0, 0, speed * 0.3)
    st.physics_type = "NEWTON"
    st.particle_size = size
    st.size_random = 0.7
    st.render_type = "COLLECTION"
    st.instance_collection = crumb_protos(c)
    st.use_collection_pick_random = True
    st.use_rotation_instance = True
    st.use_rotations = True
    st.rotation_mode = "NONE"
    st.rotation_factor_random = 1.0
    st.angular_velocity_mode = "RAND"
    st.angular_velocity_factor = 6.0
    st.mass = 0.01
    st.drag_factor = 0.08
    st.use_dynamic_rotation = True
    st.effector_weights.gravity = 1.0
    ob.show_instancer_for_render = False
    ob.show_instancer_for_viewport = False
    return ps


def post_phase(c):
    core.table_collision(c)
    ph = c.phase
    if ph == 1:
        f1 = c.cut_frames[0]
        crumbs(c, ring_emitter(c, 0.0), "CrumbsCut", 40, f1, 70, 1.6, 0.03, seed=3)
        crumbs(c, ring_emitter(c, 0.0, width=0.05), "CrumbsSplit", f1, f1 + 6, 50, 3.0, 0.028, seed=4)
    elif ph == 10:
        sh = c.shape
        for i, fb in enumerate(getattr(c, "cut_frames", [])):
            sl = c.pieces[i] if i < len(c.pieces) else None
            # emit from the arc where the blade just went through
            x = sl.location.x + 0.12 if sl else 0.0
            x = max(-sh.A * 0.9, min(sh.A * 0.9, x))
            crumbs(c, ring_emitter(c, x), f"Crumbs{i}", fb - 7, fb, 22, 3.5, 0.03, seed=i + 10)
    elif ph in (100, 1000, 10000):
        f0, f1 = PHASES[ph]["flurry"]
        n = {100: 260, 1000: 900, 10000: 2600}[ph]
        sz = {100: 0.034, 1000: 0.03, 10000: 0.026}[ph]
        crumbs(c, shell_emitter(c), "CrumbStorm", f0 + 8, f1, n, 4.2, sz, seed=ph)
        crumbs(c, shell_emitter(c, 0.9, -0.5), "CrumbRelease", f1, f1 + 10, n // 2, 3.2, sz, seed=ph + 1)
