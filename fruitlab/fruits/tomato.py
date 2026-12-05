"""TOMATO - very glossy red, slightly lobed and squat, green stem stub with a star of sepals.
Inside: thick red wall, 5 locules full of translucent orange gel with pale seeds, radial septa and a
lighter, pinkish centre (columella) that turns into a pale core under the stem; thin red-orange juice;
skin pop then wet squish.

The stem axis is the core's long axis (x): the tomato lies on its side with the stem towards the
camera (+x), so the 1 CUT and the 10 slices are equatorial cuts that show the locule star."""
import math, random
import bmesh
from mathutils import Vector, noise as mnoise
from mathutils.bvhtree import BVHTree
from core import (Shape, NV, nodes_mat, N, math_node, mad, ramp, smooth, band, mix_rgb, noise, voronoi,
                  combine, bump, gn_scatter)

NAME = "tomato"
LABEL = "TOMATO"
GSCALE = 2.0
CAM_DIST = 0.94
HALF_TILT = 30
KICK = 0.95

# thin, translucent red-orange (bright, never dark): reads as tomato water, not blood
JUICE = dict(color=(1.0, 0.20, 0.018), transmission=0.45, puddle_color=(0.62, 0.075, 0.008),
             puddle_transmission=0.4, puddle=0.65, amount=0.95, drop_size=0.85)

PULP_ORIG = (0.0, 1.36 * 0.88, 0.0)   # crumbs: red wall flesh
PULP = 0.6
PULP_SIZE = 0.65

LOC = 5            # locules
GAP = {0: 0.0, 1: 0.0, 10: 0.0, 100: 0.012, 1000: 0.02, 10000: 0.03}


class TomatoShape(Shape):
    """squat sphere lying on its side: x = stem axis (stem at +x). Shallow lobes that are strongest at
    the stem shoulder, a dimple where the stem sits, a slightly flatter blossom end."""

    def __init__(self, lobes=5, lobe_amp=0.028, dimple=0.12, **kw):
        self.lobes, self.lobe_amp, self.dimple = lobes, lobe_amp, dimple
        super().__init__(**kw)

    def point(self, u):
        p = super().point(u)
        t = u.x
        rr = math.sqrt(u.y * u.y + u.z * u.z)
        th = math.atan2(u.z, u.y)
        w = (0.35 + 0.65 * max(0.0, t)) * rr
        lobe = 1 + self.lobe_amp * w * (math.cos(self.lobes * th + 0.35 * math.sin(2 * th + 1.0)) +
                                         0.4 * math.cos(2 * th + 0.7))
        p.y *= lobe
        p.z *= lobe
        if t > 0:
            p.x -= self.A * self.dimple * math.exp(-(rr / 0.34) ** 2) * t ** 2
        else:
            p.x *= 1 - 0.05 * math.exp(-(rr / 0.45) ** 2)
        return p


def shape():
    return TomatoShape(A=1.08, B=1.42, C=1.26, prof=(1.0, 0.02, -0.03), lump=0.01, lump_scale=1.5,
                       seed=11, flat_from=0.62, flat_k=0.25)


# --------------------------------------------------------------------------- materials

def mat_skin(sh):
    m, nt, bsdf = nodes_mat("TomatoSkin")
    nv = NV(nt, sh)
    o = nv.o
    mott = noise(nt, o, 2.2, 5, 0.6)
    fine = noise(nt, o, 14.0, 3, 0.5)
    col = mix_rgb(nt, mott, (0.40, 0.010, 0.005), (0.52, 0.018, 0.006))
    col = mix_rgb(nt, smooth(nt, fine, 0.6, 0.75), col, (0.36, 0.010, 0.006))
    # orange-ish shoulders round the stem, a faint star of streaks from it
    sh_ = smooth(nt, nv.x, 0.55, 0.92)
    streak = math_node(nt, "ABSOLUTE", math_node(nt, "SINE", math_node(nt, "MULTIPLY", nv.th, val_b=LOC * 1.0)))
    sh2 = math_node(nt, "MULTIPLY", sh_, mad(nt, streak, 0.5, 0.5))
    col = mix_rgb(nt, math_node(nt, "MULTIPLY", sh2, val_b=0.55), col, (0.55, 0.075, 0.006))
    # tiny pale specks (lenticels)
    sp = voronoi(nt, o, 55, 1.0)
    speck = smooth(nt, sp.outputs["Distance"], 0.07, 0.03)
    col = mix_rgb(nt, math_node(nt, "MULTIPLY", speck, val_b=0.5), col, (0.75, 0.35, 0.15))
    # blossom-end scar (-x): small brownish star dot
    scar = smooth(nt, nv.x, -0.985, -0.998)
    col = mix_rgb(nt, math_node(nt, "MULTIPLY", scar, val_b=0.8), col, (0.16, 0.09, 0.03))
    nt.links.new(col, bsdf.inputs["Base Color"])
    nt.links.new(mad(nt, mott, 0.06, 0.13), bsdf.inputs["Roughness"])
    bsdf.inputs["Specular IOR Level"].default_value = 0.55
    bsdf.inputs["Subsurface Weight"].default_value = 0.15
    bsdf.inputs["Subsurface Radius"].default_value = (0.9, 0.12, 0.05)
    bsdf.inputs["Subsurface Scale"].default_value = 0.05
    bsdf.inputs["Coat Weight"].default_value = 0.75
    bsdf.inputs["Coat Roughness"].default_value = 0.045
    bsdf.inputs["Coat IOR"].default_value = 1.45
    # skin is taut and smooth: only a very soft orange-peel + specks
    h = math_node(nt, "ADD", math_node(nt, "MULTIPLY", noise(nt, o, 40, 3, 0.5), val_b=0.5),
                  math_node(nt, "MULTIPLY", speck, val_b=0.3))
    bump(nt, h, 0.06, 0.005, bsdf)
    return m


def mat_flesh(sh):
    m, nt, bsdf = nodes_mat("TomatoFlesh")
    nv = NV(nt, sh)
    o = nv.o
    rn = mad(nt, noise(nt, o, 3.0, 3), 0.07, -0.035)
    rho = math_node(nt, "ADD", nv.rho, rn)
    ax = math_node(nt, "ABSOLUTE", nv.x)
    # septa: LOC walls, slightly wavy and unevenly spaced
    warp = mad(nt, noise(nt, o, 1.3, 2), 0.7, -0.35)
    ph = math_node(nt, "MULTIPLY", math_node(nt, "ADD", nv.th, warp), val_b=LOC / 2.0)
    d = math_node(nt, "MULTIPLY", math_node(nt, "ABSOLUTE", math_node(nt, "SINE", ph)), rho)
    d = math_node(nt, "MULTIPLY", d, val_b=2.0 / LOC * 2.6)     # ~ distance to the nearest septum
    # locule = rounded wedge between columella (rho ~0.26) and wall (rho ~0.74), thinning at the ends
    endk = smooth(nt, ax, 0.84, 0.55)
    inner = math_node(nt, "SUBTRACT", rho, val_b=0.25)
    outer = math_node(nt, "SUBTRACT", math_node(nt, "MULTIPLY", endk, val_b=0.75), rho)
    sep = math_node(nt, "SUBTRACT", d, val_b=0.075)
    L = math_node(nt, "MINIMUM", math_node(nt, "MINIMUM", inner, outer), sep)
    loc = smooth(nt, L, 0.0, 0.035)
    gel_c = smooth(nt, L, 0.0, 0.11)       # gel deeper in the locule is clearer/darker
    # colour of the solid flesh: red wall, a bit pinker towards the centre, pale core near the stem
    base = ramp(nt, rho, [
        (0.00, (0.42, 0.075, 0.04)),
        (0.22, (0.40, 0.040, 0.020)),
        (0.35, (0.30, 0.011, 0.005)),
        (0.80, (0.27, 0.0075, 0.003)),
        (0.95, (0.25, 0.006, 0.003)),
        (0.985, (0.42, 0.016, 0.004)),
        (1.00, (0.26, 0.006, 0.003)),
    ])
    corez = math_node(nt, "MULTIPLY", smooth(nt, nv.x, 0.45, 0.85), smooth(nt, rho, 0.32, 0.12))
    base = mix_rgb(nt, math_node(nt, "MULTIPLY", corez, val_b=0.8), base, (0.50, 0.22, 0.10))
    # vascular dots in the wall (faint lighter ring) + granular cell texture
    vas = band(nt, rho, 0.80, 0.83, 0.86, 0.89)
    vv = voronoi(nt, o, 30, 1.0)
    vdot = math_node(nt, "MULTIPLY", smooth(nt, vv.outputs["Distance"], 0.25, 0.1), vas)
    base = mix_rgb(nt, math_node(nt, "MULTIPLY", vdot, val_b=0.5), base, (0.48, 0.10, 0.03))
    cells = voronoi(nt, o, 70, 1.0)
    cc = cells.outputs["Distance"]
    base = mix_rgb(nt, 1.0, base, ramp(nt, cc, [(0.0, (1.08, 1.12, 1.15)), (0.5, (0.93, 0.92, 0.9))]),
                   blend="MULTIPLY")
    # gel: translucent orange-red, lighter yellowish near the seeds
    gel = ramp(nt, gel_c, [(0.0, (0.46, 0.085, 0.007)), (1.0, (0.34, 0.040, 0.004))])
    # seeds: 3D voronoi cells inside the locules, mostly in the inner half (placenta side)
    pw = mad(nt, noise(nt, o, 2.0, 2), 1.2, -0.6)
    sv = voronoi(nt, combine(nt, math_node(nt, "MULTIPLY", math_node(nt, "ADD", nv.th, math_node(nt, "MULTIPLY", pw, val_b=0.2)), val_b=6.0),
                             math_node(nt, "MULTIPLY", rho, val_b=11.0), math_node(nt, "MULTIPLY", nv.x, val_b=8.0)), 1.0, 0.95)
    sd = sv.outputs["Distance"]
    sepc = N(nt, "ShaderNodeSeparateColor")
    nt.links.new(sv.outputs["Color"], sepc.inputs[0])
    keep = math_node(nt, "GREATER_THAN", sepc.outputs[0], val_b=0.42)
    seed_zone = math_node(nt, "MULTIPLY", smooth(nt, L, 0.015, 0.05), band(nt, rho, 0.25, 0.29, 0.52, 0.64))
    seed = math_node(nt, "MULTIPLY", smooth(nt, sd, 0.40, 0.31), math_node(nt, "MULTIPLY", keep, seed_zone))
    sac = math_node(nt, "MULTIPLY", smooth(nt, sd, 0.62, 0.38), math_node(nt, "MULTIPLY", keep, seed_zone))
    gel = mix_rgb(nt, math_node(nt, "MULTIPLY", sac, val_b=0.7), gel, (0.60, 0.25, 0.03))
    seedcol = mix_rgb(nt, smooth(nt, sd, 0.12, 0.33), (0.52, 0.40, 0.17), (0.30, 0.15, 0.035))
    gel = mix_rgb(nt, seed, gel, seedcol)
    col = mix_rgb(nt, loc, base, gel)
    rim = math_node(nt, "MULTIPLY", band(nt, L, -0.03, -0.006, 0.004, 0.025), val_b=0.55)
    col = mix_rgb(nt, rim, col, (0.22, 0.012, 0.004))
    colf = noise(nt, combine(nt, math_node(nt, "MULTIPLY", nv.th, val_b=12.0), math_node(nt, "MULTIPLY", rho, val_b=18.0),
                              math_node(nt, "MULTIPLY", nv.x, val_b=4.0)), 1.0, 3)
    colm = math_node(nt, "MULTIPLY", smooth(nt, rho, 0.30, 0.18), smooth(nt, colf, 0.5, 0.7))
    col = mix_rgb(nt, math_node(nt, "MULTIPLY", colm, val_b=0.2), col, (0.50, 0.17, 0.10))
    nt.links.new(col, bsdf.inputs["Base Color"])
    # flesh: juicy satin; gel: glassy, translucent
    nt.links.new(mix_rgb_f(nt, loc, mad(nt, cc, 0.18, 0.30), 0.06), bsdf.inputs["Roughness"])
    nt.links.new(math_node(nt, "MAXIMUM", math_node(nt, "SUBTRACT", mix_rgb_f(nt, loc, 0.2, 0.45), seed), val_b=0.0),
                 bsdf.inputs["Subsurface Weight"])
    nt.links.new(mix_rgb_f(nt, loc, 0.05, 0.2), bsdf.inputs["Specular IOR Level"])
    nt.links.new(math_node(nt, "MULTIPLY", math_node(nt, "SUBTRACT", loc, seed), val_b=0.08),
                 bsdf.inputs["Transmission Weight"])
    bsdf.inputs["Subsurface Radius"].default_value = (1.0, 0.25, 0.1)
    bsdf.inputs["Subsurface Scale"].default_value = 0.04
    bsdf.inputs["IOR"].default_value = 1.36
    bsdf.inputs["Coat Weight"].default_value = 0.22
    bsdf.inputs["Coat Roughness"].default_value = 0.03
    bsdf.inputs["Coat IOR"].default_value = 1.34
    # relief: granular wall cells, smooth gel, raised seeds, slight step at the locule edge
    h = math_node(nt, "MULTIPLY", cc, math_node(nt, "SUBTRACT", val_a=1.0, b=loc))
    h = math_node(nt, "ADD", h, math_node(nt, "MULTIPLY", seed, val_b=0.9))
    h = math_node(nt, "ADD", h, math_node(nt, "MULTIPLY", loc, val_b=-0.35))
    bump(nt, h, 0.14, 0.012, bsdf)
    wet = noise(nt, o, 34, 3, 0.55)
    wb = N(nt, "ShaderNodeBump")
    wb.inputs["Strength"].default_value = 0.7
    wb.inputs["Distance"].default_value = 0.02
    nt.links.new(wet, wb.inputs["Height"])
    nt.links.new(wb.outputs[0], bsdf.inputs["Coat Normal"])
    return m


def vmul_(nt, vec, s):
    n = N(nt, "ShaderNodeVectorMath", operation="MULTIPLY")
    nt.links.new(vec, n.inputs[0])
    n.inputs[1].default_value = s
    return n.outputs[0]


def mix_rgb_f(nt, fac, a, b):
    """float lerp(a, b, fac); a/b are sockets or numbers"""
    m = N(nt, "ShaderNodeMix")
    m.data_type = "FLOAT"
    for idx, v in ((0, fac), (2, a), (3, b)):
        if isinstance(v, (int, float)):
            m.inputs[idx].default_value = float(v)
        else:
            nt.links.new(v, m.inputs[idx])
    return m.outputs[0]


def mat_stem():
    m, nt, bsdf = nodes_mat("TomatoStem")
    tc = N(nt, "ShaderNodeTexCoord")
    o = tc.outputs["Object"]
    nz = noise(nt, o, 9.0, 4, 0.6)
    streak = noise(nt, vmul_(nt, o, (2.0, 30.0, 30.0)), 1.0, 2)
    col = mix_rgb(nt, nz, (0.035, 0.10, 0.012), (0.075, 0.17, 0.022))
    col = mix_rgb(nt, smooth(nt, streak, 0.55, 0.8), col, (0.10, 0.20, 0.04))
    nt.links.new(col, bsdf.inputs["Base Color"])
    bsdf.inputs["Roughness"].default_value = 0.62
    bsdf.inputs["Specular IOR Level"].default_value = 0.25
    bsdf.inputs["Sheen Weight"].default_value = 0.5          # fine hairs
    bsdf.inputs["Sheen Roughness"].default_value = 0.35
    bsdf.inputs["Sheen Tint"].default_value = (0.75, 0.9, 0.6, 1)
    bsdf.inputs["Subsurface Weight"].default_value = 0.1
    bsdf.inputs["Subsurface Radius"].default_value = (0.3, 0.8, 0.2)
    bsdf.inputs["Subsurface Scale"].default_value = 0.02
    bump(nt, math_node(nt, "ADD", nz, streak), 0.25, 0.01, bsdf)
    return m


def materials(c):
    sh = c.shape
    return [mat_skin(sh), mat_flesh(sh), mat_stem()]


# --------------------------------------------------------------------------- stem + calyx geometry

def _surf(sh, alpha, phi):
    """skin point (un-flattened) at angle alpha from the stem pole, angle phi around the axis"""
    u = Vector((math.cos(alpha), math.sin(alpha) * math.cos(phi), math.sin(alpha) * math.sin(phi)))
    return sh.point(u)


def stem_geometry(sh, stub=True, seed=7):
    """list of (verts, faces) parts in fruit (un-flattened) space"""
    rnd = random.Random(seed)
    parts = []
    tip = sh.point(Vector((1, 0, 0)))
    # sepals: 6 narrow pointed leaves following the shoulder, tips curling up
    n = 6
    for k in range(n):
        phi = 2 * math.pi * k / n + rnd.uniform(-0.2, 0.2) + 0.3
        amax = rnd.uniform(0.42, 0.60)
        wmax = rnd.uniform(0.11, 0.15)
        curl = rnd.uniform(-0.01, 0.12) if stub else 0.0
        twist = rnd.uniform(-0.25, 0.25)
        segs = 12
        verts, faces = [], []
        for i in range(segs + 1):
            s = i / segs
            a = 0.03 + amax * s
            ph = phi + twist * s * s
            P = _surf(sh, a, ph)
            nrm = (P - Vector((0, 0, 0))).normalized()
            Pc = _surf(sh, a, ph)
            # tangent across the sepal
            P2 = _surf(sh, a, ph + 0.01)
            tan = (P2 - Pc).normalized()
            w = wmax * (math.sin(math.pi * min(1.0, s * 1.05) ** 0.75) if s < 0.98 else 0.0) * (1 - 0.25 * s)
            w = max(w, 0.004)
            lift = 0.006 + curl * s ** 2.5 + 0.03 * (1 - s) ** 6
            C = Pc + nrm * lift
            th = 0.012 * (1 - 0.6 * s) + 0.002
            verts += [C - tan * w, C + nrm * th, C + tan * w, C - nrm * th * 0.5]
        for i in range(segs):
            a0, a1 = 4 * i, 4 * (i + 1)
            for j in range(4):
                j2 = (j + 1) % 4
                faces.append((a0 + j, a0 + j2, a1 + j2, a1 + j))
        faces.append((3, 2, 1, 0))
        faces.append(tuple(4 * segs + j for j in range(4)))
        parts.append((verts, faces))
    # small star-shaped base where the sepals join
    if stub:
        # stem stub: thick, slightly bent, with a ring knob at the end
        verts, faces = [], []
        ring_n = 12
        rings = 9
        bend = Vector((0, rnd.uniform(-0.05, 0.05), 0.10))
        base = tip - Vector((0.08, 0, 0))
        for i in range(rings + 1):
            s = i / rings
            c0 = base + Vector((0.52 * s, 0, 0)) + bend * s * s
            r = 0.095 - 0.025 * s + 0.03 * math.exp(-((s - 0.12) / 0.08) ** 2) + 0.012 * math.exp(-((s - 0.93) / 0.06) ** 2)
            for j in range(ring_n):
                a = 2 * math.pi * j / ring_n
                rr = r * (1 + 0.06 * math.sin(5 * a + 2 * s))
                verts.append(c0 + Vector((0, rr * math.cos(a), rr * math.sin(a))))
        for i in range(rings):
            for j in range(ring_n):
                j2 = (j + 1) % ring_n
                faces.append((i * ring_n + j, i * ring_n + j2, (i + 1) * ring_n + j2, (i + 1) * ring_n + j))
        cap = len(verts)
        verts.append(base + Vector((0.52, 0, 0)) + bend + Vector((0.01, 0, 0)))
        for j in range(ring_n):
            j2 = (j + 1) % ring_n
            faces.append((rings * ring_n + j, rings * ring_n + j2, cap))
        faces.append(tuple(reversed(range(ring_n))))
        parts.append((verts, faces))
    return parts


def _stem_piece(c, ob):
    """True if `ob` holds the point just under the stem"""
    sh = c.shape
    gap = GAP.get(c.phase, 0.0)
    S = sh.point(Vector((1, 0, 0))) - Vector((0.1, 0, 0))
    cen = ob.location - Vector((0, 0, sh.rest_z))
    q = Vector((S.x, S.y, sh.flat_z(S.z)))
    local = (q - cen) * (1 - gap)
    me = ob.data
    xs = [v.co for v in me.vertices]
    mn = Vector((min(v.x for v in xs), min(v.y for v in xs), min(v.z for v in xs)))
    mx = Vector((max(v.x for v in xs), max(v.y for v in xs), max(v.z for v in xs)))
    if not all(mn[i] - 1e-4 <= local[i] <= mx[i] + 1e-4 for i in range(3)):
        return False
    bvh = BVHTree.FromPolygons([v.co for v in me.vertices], [p.vertices[:] for p in me.polygons])
    hit = bvh.find_nearest(local)
    if hit[0] is None:
        return False
    return (local - hit[0]).dot(hit[1]) < 0


def add_stem(c, ob, stub=True):
    sh = c.shape
    gap = GAP.get(c.phase, 0.0)
    cen = ob.location - Vector((0, 0, sh.rest_z))
    me = ob.data
    bm = bmesh.new()
    bm.from_mesh(me)
    orig = bm.verts.layers.float_vector.get("orig")
    for verts, faces in stem_geometry(sh, stub=stub):
        bv = []
        for p in verts:
            q = Vector((p.x, p.y, sh.flat_z(p.z)))
            v = bm.verts.new((q - cen) * (1 - gap))
            if orig is not None:
                v[orig] = p
            bv.append(v)
        for f in faces:
            try:
                ff = bm.faces.new([bv[i] for i in f])
            except ValueError:
                continue
            ff.material_index = 2
            ff.smooth = True
    bm.normal_update()
    bm.to_mesh(me)
    bm.free()
    me.update()


def decorate(c, ob, kind):
    if kind == "whole":
        add_stem(c, ob)
    elif _stem_piece(c, ob):
        # on a half that lands on its stem end keep only the (pressed flat) calyx
        add_stem(c, ob, stub=(kind != "half"))
    if kind in ("half", "slice") or (kind == "piece" and c.phase == 100):
        gn_scatter(ob, "drops", c.flesh, 5.0 if kind != "piece" else 3.5, c.juice, size=(0.012, 0.032), seed=5)
