"""DRAGON FRUIT (pitaya) - vivid magenta oval covered in big fleshy curved bracts ("scales") with
green-yellow tips, a crown of bracts at the blossom end; inside snow-white flesh full of thousands of
tiny black seeds and a thick pink rind; almost clear juice; soft, wet sound.

The bracts are real geometry merged into every fruit mesh (material index 2): built once in fruit
space, clipped by the cut planes of each half / slice / chunk (the knife cuts through them too) and
part of the rigid-body hull, so pieces rest on their scales like the real thing."""
import math, random
import bmesh
from mathutils import Vector, Matrix
from core import (Shape, NV, nodes_mat, N, math_node, mad, ramp, smooth, band, mix_rgb, noise, voronoi,
                  combine, bump, gn_scatter)

NAME = "dragonfruit"
LABEL = "DRAGON FRUIT"
GSCALE = 1.8          # ~12 cm fruit
CAM_DIST = 0.98
HALF_TILT = 30
KICK = 0.85

# almost clear, the faintest pink-white tint: reads as water/juice, never blood
JUICE = dict(color=(0.90, 0.84, 0.86), transmission=0.6, puddle_color=(0.97, 0.93, 0.95),
             puddle_transmission=0.8, puddle=0.42, amount=0.55, drop_size=0.85)

PULP_ORIG = (0.0, 0.45, 0.1)   # crumbs: white seeded flesh
PULP = 0.6
PULP_SIZE = 0.65

BRACT_MAT = 2


def shape():
    # oval, a little fuller towards the blossom end (+x), gentle lumps where the bracts sit
    return Shape(A=1.55, B=1.08, C=1.02, prof=(1.0, 0.04, -0.05), lump=0.018, lump_scale=1.8,
                 seed=7, flat_from=0.6, flat_k=0.26)


# =========================================================================== materials

def attr(nt, name):
    return N(nt, "ShaderNodeAttribute", attribute_name=name).outputs["Fac"]


def mat_skin(sh):
    m, nt, bsdf = nodes_mat("DragonSkin")
    nv = NV(nt, sh)
    o = nv.o
    mott = noise(nt, o, 2.2, 5, 0.6)
    fine = noise(nt, o, 14.0, 4, 0.55)
    col = ramp(nt, mott, [(0.25, (0.11, 0.0008, 0.022)), (0.5, (0.17, 0.0012, 0.038)),
                          (0.75, (0.22, 0.003, 0.058))])
    col = mix_rgb(nt, mad(nt, fine, 0.5, -0.1), col, (0.12, 0.0008, 0.022))
    # stem end (-x): a small green-brown scar; blossom end (+x): dark green-pink apex
    scar = smooth(nt, nv.x, -0.955, -0.99)
    col = mix_rgb(nt, scar, col, (0.10, 0.12, 0.02))
    apex = smooth(nt, nv.x, 0.965, 0.995)
    col = mix_rgb(nt, apex, col, (0.18, 0.10, 0.03))
    nt.links.new(col, bsdf.inputs["Base Color"])
    # waxy satin skin
    nt.links.new(mad(nt, fine, 0.12, 0.42), bsdf.inputs["Roughness"])
    bsdf.inputs["Specular IOR Level"].default_value = 0.26
    bsdf.inputs["Subsurface Weight"].default_value = 0.05
    bsdf.inputs["Subsurface Radius"].default_value = (0.9, 0.1, 0.3)
    bsdf.inputs["Subsurface Scale"].default_value = 0.02
    bsdf.inputs["Coat Weight"].default_value = 0.12
    bsdf.inputs["Coat Roughness"].default_value = 0.18
    w = noise(nt, o, 30, 5, 0.6)
    h = math_node(nt, "ADD", math_node(nt, "MULTIPLY", w, val_b=0.6), mott)
    bump(nt, h, 0.18, 0.02, bsdf)
    return m


def mat_bract():
    """magenta at the base -> green-yellow tips; fleshy, waxy, a touch translucent"""
    m, nt, bsdf = nodes_mat("DragonBract")
    s = attr(nt, "bs")
    v = math_node(nt, "ABSOLUTE", attr(nt, "bv"))
    tc = N(nt, "ShaderNodeTexCoord").outputs["Object"]
    nz = noise(nt, tc, 9.0, 3, 0.5)
    # tip zone starts earlier along the edges, with a little noise in the boundary
    t = math_node(nt, "ADD", s, math_node(nt, "MULTIPLY", math_node(nt, "MULTIPLY", v, v), val_b=0.22))
    t = math_node(nt, "ADD", t, mad(nt, nz, 0.16, -0.08))
    col = ramp(nt, t, [(0.0, (0.17, 0.0012, 0.038)), (0.35, (0.24, 0.003, 0.06)), (0.55, (0.30, 0.03, 0.05)),
                       (0.70, (0.30, 0.25, 0.025)), (0.85, (0.20, 0.36, 0.02)), (1.1, (0.26, 0.42, 0.03))])
    nt.links.new(col, bsdf.inputs["Base Color"])
    nt.links.new(mad(nt, nz, 0.1, 0.32), bsdf.inputs["Roughness"])
    bsdf.inputs["Specular IOR Level"].default_value = 0.45
    bsdf.inputs["Subsurface Weight"].default_value = 0.12
    bsdf.inputs["Subsurface Radius"].default_value = (0.8, 0.4, 0.3)
    bsdf.inputs["Subsurface Scale"].default_value = 0.02
    bsdf.inputs["Coat Weight"].default_value = 0.12
    bsdf.inputs["Coat Roughness"].default_value = 0.2
    # fine longitudinal veins
    vein = noise(nt, combine(nt, math_node(nt, "MULTIPLY", attr(nt, "bv"), val_b=14.0),
                             math_node(nt, "MULTIPLY", s, val_b=1.5), 0.0), 1.0, 3)
    bump(nt, vein, 0.15, 0.01, bsdf)
    return m


def mat_flesh(sh):
    m, nt, bsdf = nodes_mat("DragonFlesh")
    nv = NV(nt, sh)
    o = nv.o
    # wavy rind boundary
    rn = mad(nt, noise(nt, o, 3.0, 3), 0.035, -0.0175)
    r = math_node(nt, "ADD", nv.r, rn)
    cell = voronoi(nt, o, 55, 1.0)
    grain = cell.outputs["Distance"]
    # white, slightly translucent flesh -> thin pale-pink transition -> thick magenta rind -> skin
    base = ramp(nt, r, [
        (0.00, (0.56, 0.55, 0.53)),
        (0.80, (0.60, 0.585, 0.57)),
        (0.85, (0.62, 0.55, 0.56)),
        (0.862, (0.40, 0.06, 0.15)),
        (0.88, (0.22, 0.003, 0.055)),
        (0.975, (0.18, 0.0015, 0.04)),
        (1.00, (0.12, 0.001, 0.025)),
    ])
    # subtle cell grain in the white flesh
    gcol = ramp(nt, grain, [(0.0, (1.06, 1.06, 1.06)), (0.6, (0.90, 0.895, 0.89))])
    col = mix_rgb(nt, 1.0, base, gcol, blend="MULTIPLY")
    # faint watery-translucent mottling in the white flesh
    mot = smooth(nt, noise(nt, o, 5.0, 4, 0.55), 0.45, 0.7)
    mot = math_node(nt, "MULTIPLY", math_node(nt, "MULTIPLY", mot, smooth(nt, r, 0.84, 0.8)), val_b=0.35)
    col = mix_rgb(nt, mot, col, (0.47, 0.46, 0.46))
    # seeds: thousands of tiny black seeds, 3D voronoi sliced by the cut plane -> dots of varying size
    sp = vmul(nt, o, (1.0, 1.0, 1.0))
    sv = voronoi(nt, sp, 22.0, 0.95)
    dist = sv.outputs["Distance"]
    sepc = N(nt, "ShaderNodeSeparateColor")
    nt.links.new(sv.outputs["Color"], sepc.inputs[0])
    keep = math_node(nt, "GREATER_THAN", sepc.outputs[0], val_b=0.1)
    zone = smooth(nt, r, 0.83, 0.78)
    seed = smooth(nt, dist, 0.36, 0.29)
    seedm = math_node(nt, "MULTIPLY", math_node(nt, "MULTIPLY", seed, keep), zone)
    halo = math_node(nt, "MULTIPLY", math_node(nt, "MULTIPLY", smooth(nt, dist, 0.45, 0.28), keep), zone)
    col = mix_rgb(nt, math_node(nt, "MULTIPLY", halo, val_b=0.35), col, (0.42, 0.40, 0.40))
    col = mix_rgb(nt, seedm, col, (0.010, 0.009, 0.008))
    nt.links.new(col, bsdf.inputs["Base Color"])
    # rind a little rougher than the juicy flesh
    rind = smooth(nt, r, 0.86, 0.88)
    rough = mad(nt, grain, 0.18, 0.32)
    rough = math_node(nt, "ADD", rough, math_node(nt, "MULTIPLY", rind, val_b=0.1))
    rough = math_node(nt, "SUBTRACT", rough, math_node(nt, "MULTIPLY", seedm, val_b=0.2))
    nt.links.new(rough, bsdf.inputs["Roughness"])
    bsdf.inputs["Subsurface Weight"].default_value = 0.35
    bsdf.inputs["Subsurface Radius"].default_value = (0.6, 0.55, 0.5)
    bsdf.inputs["Subsurface Scale"].default_value = 0.03
    bsdf.inputs["Specular IOR Level"].default_value = 0.08
    bsdf.inputs["Coat Weight"].default_value = 0.24
    bsdf.inputs["Coat Roughness"].default_value = 0.025
    bsdf.inputs["Coat IOR"].default_value = 1.34
    # seeds stand slightly proud, fine cell relief
    h = math_node(nt, "ADD", math_node(nt, "MULTIPLY", grain, val_b=0.45), math_node(nt, "MULTIPLY", seedm, val_b=0.6))
    bump(nt, h, 0.2, 0.01, bsdf)
    # uneven wet film so the coat highlight breaks into glints instead of a white sheet
    wet = noise(nt, o, 34, 3, 0.55)
    wb = N(nt, "ShaderNodeBump")
    wb.inputs["Strength"].default_value = 0.45
    wb.inputs["Distance"].default_value = 0.02
    nt.links.new(wet, wb.inputs["Height"])
    nt.links.new(wb.outputs[0], bsdf.inputs["Coat Normal"])
    return m


def vmul(nt, vec, s):
    n = N(nt, "ShaderNodeVectorMath", operation="MULTIPLY")
    nt.links.new(vec, n.inputs[0])
    n.inputs[1].default_value = s
    return n.outputs[0]


def materials(c):
    sh = c.shape
    return [mat_skin(sh), mat_flesh(sh), mat_bract()]


# =========================================================================== bracts (scales)

def _surf(sh, u):
    """unit direction -> (flattened surface point, outward normal)"""
    u = u.normalized()
    p = sh.point(u)
    a = Vector((0, 0, 1)) if abs(u.z) < 0.9 else Vector((0, 1, 0))
    t1 = u.cross(a).normalized()
    t2 = u.cross(t1).normalized()
    e = 2e-3
    d1 = sh.point((u + t1 * e).normalized()) - sh.point((u - t1 * e).normalized())
    d2 = sh.point((u + t2 * e).normalized()) - sh.point((u - t2 * e).normalized())
    n = d1.cross(d2).normalized()
    if n.dot(p) < 0:
        n = -n
    return Vector((p.x, p.y, sh.flat_z(p.z))), n


def _dir(phi, th):
    return Vector((math.cos(phi), math.sin(phi) * math.cos(th), math.sin(phi) * math.sin(th)))


def _bract_list(sh):
    rnd = random.Random(23)
    out = []
    golden = math.pi * (3 - math.sqrt(5))
    n = 20
    for i in range(n):
        f = i / (n - 1)
        phi0 = 0.95 + f * 1.95 + rnd.uniform(-0.06, 0.06)           # from the shoulder to near the stem end
        th0 = i * golden * 1.0 + rnd.uniform(-0.12, 0.12)
        size = 1.0 - 0.3 * f                                        # smaller towards the stem
        out.append(dict(phi0=phi0, th0=th0, dphi=rnd.uniform(0.56, 0.68) * size,
                        w=rnd.uniform(0.25, 0.31) * (0.75 + 0.25 * size), lift=rnd.uniform(0.15, 0.22) * size,
                        twist=rnd.uniform(-0.15, 0.15), curl=rnd.uniform(1.5, 2.0)))
    # crown at the blossom end: longer bracts converging on the apex, tips flaring out
    k = 6
    for i in range(k):
        out.append(dict(phi0=0.72 + rnd.uniform(-0.04, 0.04), th0=2 * math.pi * i / k + rnd.uniform(-0.2, 0.2),
                        dphi=0.6, w=rnd.uniform(0.24, 0.28), lift=rnd.uniform(0.24, 0.3),
                        twist=rnd.uniform(-0.1, 0.1), curl=1.5))
    return out


def _build_bract(sh, b, ns=11, nvv=7):
    """closed thin solid lying on the skin, curling outward towards the tip.
    returns (verts, faces, s, v) in flattened fruit space, or None if it would sit under the fruit"""
    u0 = _dir(b["phi0"], b["th0"])
    if u0.z < -0.42:
        return None
    top, bot, ss, vs = [], [], [], []
    for i in range(ns):
        s = i / (ns - 1)
        phi = max(0.04, b["phi0"] - s * b["dphi"])
        w = b["w"] * ((1 - s ** 1.15) ** 0.75 * 0.92 + 0.08) * (0.85 + 0.3 * math.sin(math.pi * min(1, s * 1.6)))
        thk = 0.06 * (1 - 0.7 * s) + 0.008
        for j in range(nvv):
            v = -1 + 2 * j / (nvv - 1)
            th = b["th0"] + (v * w + b["twist"] * s * s) / max(0.25, math.sin(phi))
            p, n = _surf(sh, _dir(phi, th))
            # base and edges sink into the skin so the bract grows out of it, tip curls outward
            emerge = min(1.0, s / 0.3)
            emerge = emerge * emerge * (3 - 2 * emerge)
            off = (-0.05 + 0.045 * emerge + b["lift"] * s ** b["curl"] + 0.025 * s * (1 - v * v)
                   - (0.008 + 0.03 * (1 - emerge)) * v * v)
            q = p + n * off
            # never through the table
            zmin = -sh.rest_z + 0.012
            if q.z < zmin:
                q.z = zmin
            top.append(q)
            bot.append(q - n * thk)
            ss.append(s)
            vs.append(v)
    verts = top + bot
    M = len(top)
    idx = lambda i, j: i * nvv + j
    faces = []
    for i in range(ns - 1):
        for j in range(nvv - 1):
            a, b_, c_, d = idx(i, j), idx(i + 1, j), idx(i + 1, j + 1), idx(i, j + 1)
            faces.append((a, b_, c_, d))
            faces.append((d + M, c_ + M, b_ + M, a + M))
    # side walls
    for i in range(ns - 1):
        for j in (0, nvv - 1):
            a, b_ = idx(i, j), idx(i + 1, j)
            f = (a, b_, b_ + M, a + M)
            faces.append(f if j == 0 else tuple(reversed(f)))
    for i in (0, ns - 1):
        for j in range(nvv - 1):
            a, d = idx(i, j), idx(i, j + 1)
            f = (a, d, d + M, a + M)
            faces.append(f if i == ns - 1 else tuple(reversed(f)))
    return verts, faces, ss + ss, vs + vs


def bracts(c):
    if getattr(c, "_bracts", None) is None:
        sh = c.shape
        out = []
        for b in _bract_list(sh):
            r = _build_bract(sh, b)
            if r is None:
                continue
            vs = r[0]
            mn = Vector((min(p.x for p in vs), min(p.y for p in vs), min(p.z for p in vs)))
            mx = Vector((max(p.x for p in vs), max(p.y for p in vs), max(p.z for p in vs)))
            out.append((r, mn, mx))
        c._bracts = out
    return c._bracts


def _clip(r, planes):
    """bmesh of one bract clipped to the convex region behind all planes (cut faces capped);
    None if nothing of the bract's attached base is left"""
    verts, faces, ss, vs = r
    bm = bmesh.new()
    ls = bm.verts.layers.float.new("bs")
    lv = bm.verts.layers.float.new("bv")
    bv = []
    for p, s, v in zip(verts, ss, vs):
        x = bm.verts.new(p)
        x[ls], x[lv] = s, v
        bv.append(x)
    for f in faces:
        bm.faces.new([bv[i] for i in f])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    for co, no in planes:
        d = [(v.co - co).dot(no) for v in bm.verts]
        if not d:
            break
        if max(d) <= 1e-6:
            continue
        if min(d) >= -1e-6:
            bm.free()
            return None
        geom = bm.verts[:] + bm.edges[:] + bm.faces[:]
        bmesh.ops.bisect_plane(bm, geom=geom, dist=1e-6, plane_co=co, plane_no=no, clear_outer=True)
        bnd = [e for e in bm.edges if e.is_boundary]
        if bnd:
            bmesh.ops.holes_fill(bm, edges=bnd, sides=0)
    if len(bm.verts) < 4 or min(v[ls] for v in bm.verts) > 0.12:
        bm.free()
        return None
    return bm


def add_bracts(c, ob, kind):
    sh = c.shape
    me = ob.data
    orig = me.attributes["orig"].data
    pts = [Vector((a.vector[0], a.vector[1], sh.flat_z(a.vector[2]))) for a in orig]
    cen = ob.location - Vector((0, 0, sh.rest_z))
    i = max(range(len(pts)), key=lambda i: me.vertices[i].co.length)
    d = (pts[i] - cen).length
    k = me.vertices[i].co.length / d if d > 1e-6 else 1.0
    mn = Vector((min(p.x for p in pts), min(p.y for p in pts), min(p.z for p in pts))) - Vector((0.02,) * 3)
    mx = Vector((max(p.x for p in pts), max(p.y for p in pts), max(p.z for p in pts))) + Vector((0.02,) * 3)
    # the cut planes of this object (flesh faces), in fruit space
    planes = []
    if kind != "whole":
        seen = []
        for poly in me.polygons:
            if poly.material_index != 1:
                continue
            no = poly.normal.copy()
            co = cen + poly.center / k
            dd = no.dot(co)
            if any(no.dot(n2) > 0.9999 and abs(dd - d2) < 1e-4 for n2, d2 in seen):
                continue
            seen.append((no, dd))
            planes.append((co, no))
    parts = []
    for r, bmn, bmx in bracts(c):
        if bmx.x < mn.x or bmn.x > mx.x or bmx.y < mn.y or bmn.y > mx.y or bmx.z < mn.z or bmn.z > mx.z:
            continue
        b = _clip(r, planes)
        if b is not None:
            parts.append(b)
    if not parts:
        return 0
    bm = bmesh.new()
    bm.from_mesh(me)
    lo = bm.verts.layers.float_vector.get("orig")
    ls = bm.verts.layers.float.get("bs") or bm.verts.layers.float.new("bs")
    lv = bm.verts.layers.float.get("bv") or bm.verts.layers.float.new("bv")
    for b in parts:
        bls, blv = b.verts.layers.float["bs"], b.verts.layers.float["bv"]
        mp = {}
        for v in b.verts:
            x = bm.verts.new((v.co - cen) * k)
            x[lo] = (v.co.x, v.co.y, sh.unflat_z(v.co.z))
            x[ls], x[lv] = v[bls], v[blv]
            mp[v] = x
        for f in b.faces:
            try:
                nf = bm.faces.new([mp[v] for v in f.verts])
            except ValueError:
                continue
            nf.material_index = BRACT_MAT
            nf.smooth = True
        b.free()
    bm.normal_update()
    bm.to_mesh(me)
    bm.free()
    if len(me.materials) < 3:
        me.materials.append(c.fruit_mats[BRACT_MAT])
    return len(parts)


def decorate(c, ob, kind):
    add_bracts(c, ob, kind)
    if kind in ("half", "slice") or (kind == "piece" and c.phase == 100):
        gn_scatter(ob, "drops", c.flesh, 9.0 if kind != "piece" else 5.0, c.juice, size=(0.01, 0.028), seed=5)
