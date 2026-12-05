"""POMEGRANATE - round, slightly ribbed, dark-red glossy leathery rind with a crown (calyx) on one end.
Inside: cream pith + thin yellowish membranes splitting the fruit into chambers packed with
hundreds of translucent ruby arils. Ruby/magenta juice, arils spill and bounce on the table.

Axis: the crown sits on the +x end (the template's long axis), so the 1-cut half and the 10 slices
are equatorial cross-sections that show the star of chambers."""
import math, random
import bpy, bmesh
from mathutils import Vector, noise as mnoise
from core import (Shape, NV, nodes_mat, N, math_node, mad, ramp, smooth, band, mix_rgb, noise, voronoi,
                  combine, bump, mat_simple, gn_scatter, link, ring_emitter, shell_emitter,
                  _gn_group, _in, _out, _rand, fcurves_of, PHASES)

NAME = "pomegranate"
LABEL = "POMEGRANATE"
GSCALE = 1.9
CAM_DIST = 0.95
HALF_TILT = 30
KICK = 0.85

JUICE = dict(color=(0.80, 0.035, 0.16), transmission=0.72, puddle_color=(0.72, 0.04, 0.17),
             puddle_transmission=0.7, puddle=0.45, amount=0.55, drop_size=0.85)

PULP_ORIG = (0.0, 0.0, 0.0)     # 10,000 crumbs: cream pith from the core
PULP = 0.25
PULP_SIZE = 0.55

A, B, C = 1.13, 1.22, 1.17
PROF = (1.0, -0.03, -0.06)
CHAMBERS = 3.5                  # |sin(3.5 th)| -> 7 chambers


class PomShape(Shape):
    """near-sphere with soft carpel ribs and shoulders that pull in towards the crown"""

    def point(self, u):
        p = Shape.point(self, u)
        th = math.atan2(u.z, u.y)
        side = max(0.0, 1 - u.x * u.x)
        rib = 0.016 * math.cos(6 * th + 0.5 * math.sin(2.0 * u.x + 1.0)) * side
        shoulder = -0.05 * max(0.0, u.x - 0.55) / 0.45 * side
        f = 1 + rib + shoulder
        return Vector((p.x, p.y * f, p.z * f))


def shape():
    return PomShape(A=A, B=B, C=C, prof=PROF, lump=0.022, lump_scale=1.6, seed=11, flat_from=0.62, flat_k=0.3)


# --------------------------------------------------------------------------- interior pattern (shared by shader + GN)

def septa(nt, nv):
    """0 on a membrane, grows into the chambers; scaled by rho so membranes keep a constant width"""
    w1 = math_node(nt, "SINE", mad(nt, nv.th, 2.0, 0.7))
    w2 = mad(nt, noise(nt, nv.o, 0.9, 2, 0.5), 0.9, -0.45)
    th = math_node(nt, "ADD", nv.th, math_node(nt, "ADD", math_node(nt, "MULTIPLY", w1, val_b=0.28), w2))
    s = math_node(nt, "ABSOLUTE", math_node(nt, "SINE", math_node(nt, "MULTIPLY", th, val_b=CHAMBERS)))
    return math_node(nt, "MULTIPLY", s, math_node(nt, "MAXIMUM", nv.rho, val_b=0.15))


# --------------------------------------------------------------------------- materials

def mat_skin(sh):
    m, nt, bsdf = nodes_mat("PomSkin")
    nv = NV(nt, sh)
    o = nv.o
    mott = noise(nt, o, 2.2, 5, 0.6)
    blot = noise(nt, o, 5.0, 4, 0.55, distortion=0.3)
    col = mix_rgb(nt, mott, (0.040, 0.0015, 0.0025), (0.115, 0.004, 0.006))
    # sun-blush / yellowish-brown patches typical of pomegranate rind
    patch = smooth(nt, blot, 0.58, 0.72)
    col = mix_rgb(nt, math_node(nt, "MULTIPLY", patch, val_b=0.45), col, (0.15, 0.03, 0.010))
    # darker veins near the crown + towards the bottom
    streak = noise(nt, combine(nt, math_node(nt, "MULTIPLY", nv.th, val_b=6.0), math_node(nt, "MULTIPLY", nv.x, val_b=1.5), 0.0), 3.0, 3)
    col = mix_rgb(nt, math_node(nt, "MULTIPLY", smooth(nt, streak, 0.55, 0.7), val_b=0.35), col, (0.05, 0.003, 0.004))
    # tiny pale lenticels
    sp = voronoi(nt, o, 55, 1.0)
    speck = smooth(nt, sp.outputs["Distance"], 0.09, 0.03)
    col = mix_rgb(nt, math_node(nt, "MULTIPLY", speck, val_b=0.5), col, (0.30, 0.12, 0.05))
    # stem scar at -x
    scar = smooth(nt, nv.x, -0.95, -0.995)
    col = mix_rgb(nt, scar, col, (0.10, 0.04, 0.015))
    nt.links.new(col, bsdf.inputs["Base Color"])
    nt.links.new(mad(nt, mott, 0.15, 0.42), bsdf.inputs["Roughness"])
    bsdf.inputs["Specular IOR Level"].default_value = 0.2
    bsdf.inputs["Coat Weight"].default_value = 0.10
    bsdf.inputs["Coat Roughness"].default_value = 0.12
    bsdf.inputs["Subsurface Weight"].default_value = 0.05
    bsdf.inputs["Subsurface Radius"].default_value = (1.0, 0.2, 0.15)
    bsdf.inputs["Subsurface Scale"].default_value = 0.02
    w = noise(nt, o, 14, 6, 0.6, distortion=0.3)
    h = math_node(nt, "ADD", w, math_node(nt, "MULTIPLY", speck, val_b=0.2))
    bump(nt, h, 0.18, 0.02, bsdf)
    return m


def mat_flesh(sh):
    """cut face: rind ring, cream albedo, yellow membranes, ruby aril cells with pale seeds"""
    m, nt, bsdf = nodes_mat("PomFlesh")
    nv = NV(nt, sh)
    o = nv.o
    rn = mad(nt, noise(nt, o, 3.0, 4), 0.05, -0.025)
    rho = math_node(nt, "ADD", nv.rho, rn)
    r3 = math_node(nt, "ADD", nv.r, rn)
    rr = math_node(nt, "MAXIMUM", rho, math_node(nt, "MULTIPLY", r3, val_b=0.985))
    sep = septa(nt, nv)
    # arils: 3D voronoi cells
    v = voronoi(nt, vmul3(nt, nv.p, (13.0, 13.0, 13.0)), 1.0, 0.9)
    d = v.outputs["Distance"]
    cc = N(nt, "ShaderNodeSeparateColor")
    nt.links.new(v.outputs["Color"], cc.inputs[0])
    hue = cc.outputs[0]
    aril = ramp(nt, d, [(0.0, (0.46, 0.008, 0.035)), (0.28, (0.27, 0.003, 0.018)),
                        (0.45, (0.09, 0.0015, 0.007)), (0.58, (0.02, 0.0007, 0.003))])
    aril = mix_rgb(nt, math_node(nt, "MULTIPLY", hue, val_b=0.4), aril, (0.58, 0.025, 0.06))
    # pale cut seed in the middle of ~half of the cells
    seed = math_node(nt, "MULTIPLY", smooth(nt, d, 0.16, 0.06),
                     math_node(nt, "GREATER_THAN", cc.outputs[1], val_b=0.45))
    aril = mix_rgb(nt, math_node(nt, "MULTIPLY", seed, val_b=0.5), aril, (0.60, 0.30, 0.25))
    # membranes, central pith and rind ring
    pith = (0.80, 0.66, 0.42)
    mem = smooth(nt, sep, 0.065, 0.03)
    core_ = smooth(nt, rho, 0.14, 0.09)
    alb = smooth(nt, rr, 0.875, 0.905)
    skin = smooth(nt, rr, 0.965, 0.985)
    col = mix_rgb(nt, math_node(nt, "MAXIMUM", mem, core_), aril, (0.66, 0.48, 0.20))
    pithcol = ramp(nt, rr, [(0.875, (0.70, 0.57, 0.31)), (0.94, (0.68, 0.50, 0.29)), (0.972, (0.30, 0.03, 0.03))])
    col = mix_rgb(nt, alb, col, pithcol)
    col = mix_rgb(nt, skin, col, (0.12, 0.005, 0.007))
    spongy = noise(nt, o, 40, 3)
    nt.links.new(col, bsdf.inputs["Base Color"])
    arilness = math_node(nt, "MULTIPLY", math_node(nt, "SUBTRACT", val_a=1.0, b=math_node(nt, "MAXIMUM", mem, core_)),
                         math_node(nt, "SUBTRACT", val_a=1.0, b=alb))
    nt.links.new(mad(nt, arilness, -0.35, 0.55), bsdf.inputs["Roughness"])
    nt.links.new(math_node(nt, "MULTIPLY", arilness, val_b=0.5), bsdf.inputs["Subsurface Weight"])
    bsdf.inputs["Subsurface Radius"].default_value = (1.0, 0.12, 0.15)
    bsdf.inputs["Subsurface Scale"].default_value = 0.04
    bsdf.inputs["Specular IOR Level"].default_value = 0.25
    nt.links.new(math_node(nt, "MULTIPLY", arilness, val_b=0.45), bsdf.inputs["Coat Weight"])
    bsdf.inputs["Coat Roughness"].default_value = 0.03
    bsdf.inputs["Coat IOR"].default_value = 1.38
    # relief: aril domes, crevices between them, spongy pith
    dome = math_node(nt, "MULTIPLY", math_node(nt, "SUBTRACT", val_a=0.6, b=d), arilness)
    h = math_node(nt, "ADD", dome, math_node(nt, "MULTIPLY", spongy, val_b=0.12))
    bump(nt, h, 0.35, 0.03, bsdf)
    wet = noise(nt, o, 18, 3, 0.5)
    wb = N(nt, "ShaderNodeBump")
    wb.inputs["Strength"].default_value = 0.12
    wb.inputs["Distance"].default_value = 0.02
    nt.links.new(wet, wb.inputs["Height"])
    nt.links.new(wb.outputs[0], bsdf.inputs["Coat Normal"])
    return m


def vmul3(nt, vec, s):
    n = N(nt, "ShaderNodeVectorMath", operation="MULTIPLY")
    nt.links.new(vec, n.inputs[0])
    n.inputs[1].default_value = s
    return n.outputs[0]


def mat_aril():
    """loose / exposed arils: glossy translucent ruby jelly with a pale seed glowing through the middle"""
    m, nt, bsdf = nodes_mat("PomAril")
    lw = N(nt, "ShaderNodeLayerWeight")
    lw.inputs["Blend"].default_value = 0.35
    face = lw.outputs["Facing"]
    oi = N(nt, "ShaderNodeObjectInfo")
    col = mix_rgb(nt, face, (0.62, 0.025, 0.055), (0.22, 0.0015, 0.012))
    col = mix_rgb(nt, math_node(nt, "MULTIPLY", oi.outputs["Random"], val_b=0.5), col, (0.50, 0.012, 0.04))
    nt.links.new(col, bsdf.inputs["Base Color"])
    bsdf.inputs["Roughness"].default_value = 0.07
    bsdf.inputs["Transmission Weight"].default_value = 0.85
    bsdf.inputs["IOR"].default_value = 1.38
    bsdf.inputs["Subsurface Weight"].default_value = 0.1
    bsdf.inputs["Subsurface Radius"].default_value = (1.0, 0.12, 0.15)
    bsdf.inputs["Subsurface Scale"].default_value = 0.05
    bsdf.inputs["Specular IOR Level"].default_value = 0.6
    bsdf.inputs["Coat Weight"].default_value = 0.6
    bsdf.inputs["Coat Roughness"].default_value = 0.02
    # pressed, slightly faceted jelly surface -> broken, irregular glints instead of identical dots
    tc = N(nt, "ShaderNodeTexCoord")
    v = voronoi(nt, tc.outputs["Object"], 2.2, 1.0)
    bump(nt, v.outputs["Distance"], 0.25, 0.1, bsdf)
    wb = N(nt, "ShaderNodeBump")
    wb.inputs["Strength"].default_value = 0.15
    nt.links.new(noise(nt, tc.outputs["Object"], 3.0, 2), wb.inputs["Height"])
    nt.links.new(wb.outputs[0], bsdf.inputs["Coat Normal"])
    return m


def mat_crown():
    m, nt, bsdf = nodes_mat("PomCrown")
    tc = N(nt, "ShaderNodeTexCoord")
    o = tc.outputs["Object"]
    n1 = noise(nt, o, 9.0, 5, 0.6)
    col = mix_rgb(nt, n1, (0.07, 0.006, 0.005), (0.16, 0.012, 0.010))
    # dry brownish tips
    sep = N(nt, "ShaderNodeSeparateXYZ")
    nt.links.new(o, sep.inputs[0])
    tip = smooth(nt, sep.outputs[0], 0.22, 0.36)
    col = mix_rgb(nt, tip, col, (0.12, 0.05, 0.022))
    nt.links.new(col, bsdf.inputs["Base Color"])
    bsdf.inputs["Roughness"].default_value = 0.42
    bump(nt, noise(nt, o, 30, 4), 0.25, 0.01, bsdf)
    return m


def mat_stamen():
    m, nt, bsdf = nodes_mat("PomStamen")
    tc = N(nt, "ShaderNodeTexCoord")
    v = voronoi(nt, tc.outputs["Object"], 60, 1.0)
    dot = smooth(nt, v.outputs["Distance"], 0.25, 0.1)
    col = mix_rgb(nt, dot, (0.07, 0.03, 0.015), (0.42, 0.26, 0.10))
    nt.links.new(col, bsdf.inputs["Base Color"])
    bsdf.inputs["Roughness"].default_value = 0.8
    bump(nt, dot, 0.6, 0.01, bsdf)
    return m


def materials(c):
    sh = c.shape
    c.arilmat = mat_aril()
    c.crownmat = mat_crown()
    c.stamenmat = mat_stamen()
    return [mat_skin(sh), mat_flesh(sh)]


# --------------------------------------------------------------------------- arils on the cut faces (geometry nodes)

_aril_ng = {}


def aril_proto_mesh(ng, L):
    """aril: plump, slightly faceted teardrop"""
    ico = ng.nodes.new("GeometryNodeMeshIcoSphere")
    _in(ico, "Radius").default_value = 1.0
    _in(ico, "Subdivisions").default_value = 2
    tr = ng.nodes.new("GeometryNodeTransform")
    L.new(_out(ico, "Mesh"), _in(tr, "Geometry"))
    _in(tr, "Scale").default_value = (1.0, 0.8, 0.66)
    _in(tr, "Translation").default_value = (0, 0, -0.18)
    pos = ng.nodes.new("GeometryNodeInputPosition")
    nz = ng.nodes.new("ShaderNodeTexNoise")
    nz.noise_dimensions = "3D"
    _in(nz, "Scale").default_value = 1.3
    _in(nz, "Detail").default_value = 1.0
    L.new(pos.outputs[0], _in(nz, "Vector"))
    off = ng.nodes.new("ShaderNodeVectorMath")
    off.operation = "MULTIPLY_ADD"
    L.new(_out(nz, "Color"), off.inputs[0])
    off.inputs[1].default_value = (0.35, 0.35, 0.35)
    off.inputs[2].default_value = (-0.175, -0.175, -0.175)
    sp = ng.nodes.new("GeometryNodeSetPosition")
    L.new(_out(tr, "Geometry"), _in(sp, "Geometry"))
    L.new(off.outputs[0], _in(sp, "Offset"))
    sm = ng.nodes.new("GeometryNodeSetShadeSmooth")
    L.new(sp.outputs[0], _in(sm, "Mesh"))
    return sm.outputs[0]


def gn_arils(c, ob, dist_min=0.13, size=(0.075, 0.10), seed=0):
    """plump arils sitting in the chambers of every cut face (not on rind, pith or membranes)"""
    key = (dist_min, size, seed)
    ng = _aril_ng.get(key)
    if ng is None:
        sh = c.shape
        ng, gi, go = _gn_group("GN_arils")
        L = ng.links
        dist = ng.nodes.new("GeometryNodeDistributePointsOnFaces")
        dist.distribute_method = "POISSON"
        L.new(gi.outputs[0], _in(dist, "Mesh"))
        sel = ng.nodes.new("GeometryNodeMaterialSelection")
        _in(sel, "Material").default_value = c.flesh
        L.new(sel.outputs[0], _in(dist, "Selection"))
        _in(dist, "Distance Min").default_value = dist_min
        _in(dist, "Density Max").default_value = 400.0
        _in(dist, "Seed").default_value = seed
        na = ng.nodes.new("GeometryNodeInputNamedAttribute")
        na.data_type = "FLOAT_VECTOR"
        _in(na, "Name").default_value = "orig"
        nv = NV(ng, sh, o=_out(na, "Attribute"))
        rr = math_node(ng, "MAXIMUM", nv.rho, math_node(ng, "MULTIPLY", nv.r, val_b=0.985))
        sep = septa(ng, nv)
        keep = math_node(ng, "MULTIPLY", math_node(ng, "LESS_THAN", rr, val_b=0.87),
                         math_node(ng, "GREATER_THAN", nv.rho, val_b=0.15))
        keep = math_node(ng, "MULTIPLY", keep, math_node(ng, "GREATER_THAN", sep, val_b=0.075))
        dele = ng.nodes.new("GeometryNodeDeleteGeometry")
        dele.domain = "POINT"
        L.new(_out(dist, "Points"), _in(dele, "Geometry"))
        L.new(math_node(ng, "LESS_THAN", keep, val_b=0.5), _in(dele, "Selection"))
        iop = ng.nodes.new("GeometryNodeInstanceOnPoints")
        L.new(dele.outputs[0], _in(iop, "Points"))
        # rotation: normal-aligned, random spin about the normal
        L.new(_out(dist, "Rotation"), _in(iop, "Rotation"))
        L.new(aril_proto_mesh(ng, L), _in(iop, "Instance"))
        rv = ng.nodes.new("FunctionNodeRandomValue")
        rv.data_type = "FLOAT_VECTOR"
        _in(rv, "Min").default_value = (0.8, 0.85, 0.75)
        _in(rv, "Max").default_value = (1.25, 1.15, 1.1)
        _in(rv, "Seed").default_value = seed + 7
        sc = ng.nodes.new("ShaderNodeVectorMath")
        sc.operation = "SCALE"
        L.new(_out(rv, "Value"), sc.inputs[0])
        L.new(_rand(ng, size[0], size[1], seed + 1), sc.inputs["Scale"])
        L.new(sc.outputs[0], _in(iop, "Scale"))
        rot = ng.nodes.new("GeometryNodeRotateInstances")
        L.new(_out(iop, "Instances"), _in(rot, "Instances"))
        e2r = ng.nodes.new("FunctionNodeEulerToRotation")
        cmb = ng.nodes.new("ShaderNodeCombineXYZ")
        L.new(_rand(ng, -0.25, 0.25, seed + 2), cmb.inputs[0])
        L.new(_rand(ng, 0, 6.283, seed + 3), cmb.inputs[2])
        L.new(cmb.outputs[0], e2r.inputs[0])
        L.new(e2r.outputs[0], _in(rot, "Rotation"))
        _in(rot, "Local Space").default_value = True
        smat = ng.nodes.new("GeometryNodeSetMaterial")
        L.new(_out(rot, "Instances"), _in(smat, "Geometry"))
        _in(smat, "Material").default_value = c.arilmat
        join = ng.nodes.new("GeometryNodeJoinGeometry")
        L.new(smat.outputs[0], join.inputs[0])
        L.new(gi.outputs[0], join.inputs[0])
        L.new(join.outputs[0], go.inputs[0])
        _aril_ng[key] = ng
    mod = ob.modifiers.new("gn_arils", "NODES")
    mod.node_group = ng
    return mod


def decorate(c, ob, kind):
    if kind in ("half", "slice"):
        gn_arils(c, ob, 0.092, (0.08, 0.12), seed=2)
        gn_scatter(ob, "drops", c.flesh, 2.5, c.juice, size=(0.012, 0.028), seed=5)
    elif kind == "piece" and c.phase == 100:
        gn_arils(c, ob, 0.10, (0.08, 0.11), seed=3)
        gn_scatter(ob, "drops", c.flesh, 2.0, c.juice, size=(0.012, 0.026), seed=5)
    elif kind == "piece" and c.phase == 1000:
        gn_arils(c, ob, 0.10, (0.07, 0.10), seed=4)


# --------------------------------------------------------------------------- crown

def crown_mesh(c):
    """calyx: short neck flaring into 6 pointed, slightly curled sepals; stamens inside. Built along +x,
    origin at the fruit tip."""
    if getattr(c, "_crown_me", None):
        return c._crown_me
    bm = bmesh.new()
    NA, NR = 96, 14
    rows = []
    for j in range(NR + 1):
        v = j / NR
        row = []
        for i in range(NA):
            ph = 2 * math.pi * i / NA
            peak = abs(math.cos(3 * ph + 0.15 * math.sin(5 * ph))) ** 2.2
            hgt = 0.15 + 0.20 * peak
            x = -0.10 + v * hgt
            r = 0.27 - 0.08 * math.sin(min(1.0, v * 1.8) * math.pi * 0.5) + 0.32 * max(0.0, v - 0.5) ** 2 * (0.3 + peak)
            r += 0.012 * mnoise.noise(Vector((math.cos(ph) * 3, math.sin(ph) * 3, v * 2)))
            row.append(bm.verts.new((x, r * math.cos(ph), r * math.sin(ph))))
        rows.append(row)
    for j in range(NR):
        for i in range(NA):
            i2 = (i + 1) % NA
            bm.faces.new((rows[j][i], rows[j][i2], rows[j + 1][i2], rows[j + 1][i]))
    for f in bm.faces:
        f.smooth = True
        f.material_index = 0
    # stamen cushion inside the neck
    cap = bmesh.ops.create_circle(bm, cap_ends=True, segments=32, radius=0.16)
    for vv in cap["verts"]:
        vv.co = Vector((0.06, vv.co.x, vv.co.y))
    for f in bm.faces:
        if all(vv in cap["verts"] for vv in f.verts):
            f.material_index = 1
            f.smooth = True
    me = bpy.data.meshes.new("Crown")
    bm.to_mesh(me)
    bm.free()
    me.materials.append(c.crownmat)
    me.materials.append(c.stamenmat)
    c._crown_me = me
    return me


def add_crown(c, ob):
    """attach a crown to the piece that holds the +x tip of the fruit; same visibility keys"""
    me = ob.data
    at = me.attributes.get("orig")
    if at is None:
        return None
    best, bi = -1e9, 0
    for i, d in enumerate(at.data):
        if d.vector.x > best:
            best, bi = d.vector.x, i
    if best < c.shape.A * 0.97:
        return None
    vo = Vector(at.data[bi].vector)
    tip = Vector((c.shape.A * 0.985, 0.0, 0.0))
    local = me.vertices[bi].co + (tip - vo)
    cr = link(bpy.data.objects.new(ob.name + "_crown", crown_mesh(c)))
    sol = cr.modifiers.new("sol", "SOLIDIFY")
    sol.thickness = 0.04
    sol.offset = 1.0
    sub = cr.modifiers.new("sub", "SUBSURF")
    sub.levels = sub.render_levels = 1
    cr.parent = ob
    cr.location = local
    ad = ob.animation_data
    if ad and ad.action:
        for fc in fcurves_of(ad):
            if fc.data_path == "hide_render":
                for kp in fc.keyframe_points:
                    cr.hide_render = bool(kp.co.y > 0.5)
                    cr.keyframe_insert("hide_render", frame=int(round(kp.co.x)))
    return cr


# --------------------------------------------------------------------------- loose arils (particles)

def aril_proto(c):
    if getattr(c, "_aril", None) is None:
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=1.0, location=(0, 0, -60))
        d = bpy.context.object
        d.name = "ArilProto"
        rnd = random.Random(1)
        for v in d.data.vertices:
            v.co.x *= 1.0 + 0.25 * max(0, v.co.x)
            v.co.y *= 0.72
            v.co.z *= 0.68
            v.co *= 1 + rnd.uniform(-0.03, 0.03)
        d.data.materials.append(c.arilmat)
        for p in d.data.polygons:
            p.use_smooth = True
        c._aril = d
    return c._aril


def aril_burst(c, name, emitter, f0, f1, count, speed, size, seed=0, up=0.4):
    emitter.name = name
    emitter.modifiers.new("arils", "PARTICLE_SYSTEM")
    ps = emitter.particle_systems[-1]
    ps.seed = seed
    st = ps.settings
    st.count = int(count)
    st.frame_start = f0
    st.frame_end = f1
    st.lifetime = 5000
    st.emit_from = "FACE"
    st.use_emit_random = True
    st.normal_factor = speed
    st.factor_random = speed * 0.7
    st.object_align_factor = (0, 0, speed * up)
    st.physics_type = "NEWTON"
    st.particle_size = size
    st.size_random = 0.35
    st.render_type = "OBJECT"
    st.instance_object = aril_proto(c)
    st.use_rotation_instance = True
    st.use_rotations = True
    st.rotation_mode = "NONE"
    st.rotation_factor_random = 1.0
    st.use_dynamic_rotation = True
    st.angular_velocity_mode = "RAND"
    st.angular_velocity_factor = 6.0
    st.mass = 0.02
    st.drag_factor = 0.02
    st.damping = 0.0
    emitter.show_instancer_for_render = False
    emitter.show_instancer_for_viewport = False
    return ps


def post_phase(c):
    ph = c.phase
    sh = c.shape
    # bouncier table for the arils (juice drops are tiny, they barely notice)
    c.table.collision.damping_factor = 0.6
    c.table.collision.stickiness = 0.0
    c.table.collision.friction_factor = 0.8
    obs = [o for o in bpy.data.objects if o.type == "MESH" and o.data.attributes.get("orig") is not None
           and not o.name.startswith("Pulp")]
    if ph in (0, 1, 10):
        for o in obs:
            add_crown(c, o)
    else:
        whole = bpy.data.objects.get("Fruit")
        if whole:
            add_crown(c, whole)
        ps = [o for o in obs if o.name.startswith("P")]
        if ps:
            best = max(ps, key=lambda o: max(d.vector.x for d in o.data.attributes["orig"].data))
            add_crown(c, best)
    if ph == 1:
        fc = c.cut_frames[0]
        aril_burst(c, "ArilSlow", ring_emitter(c, 0.0, r_scale=0.75, width=0.03), fc - 60, fc, 14, 1.2, 0.085,
                   seed=11, up=0.1)
        aril_burst(c, "ArilSplit", ring_emitter(c, 0.0, r_scale=0.7, width=0.06, th0=-0.6, th1=math.pi + 0.6),
                   fc, fc + 6, 34, 3.2, 0.085, seed=12)
    elif ph == 10:
        for i, o in enumerate([o for o in obs if o.name.startswith("Slice")]):
            xs = [d.vector.x for d in o.data.attributes["orig"].data]
            x = max(xs)
            ry, _ = sh.section(x)
            if ry < 0.5:
                continue
            ad = o.animation_data
            fb = None
            for fcv in fcurves_of(ad):
                if fcv.data_path == "hide_render":
                    fb = int(min(kp.co.x for kp in fcv.keyframe_points if kp.co.y < 0.5 and kp.co.x > 0))
            if fb is None:
                continue
            aril_burst(c, f"Aril{i}", ring_emitter(c, x, r_scale=0.72, width=0.04), fb - 6, fb + 4, 9, 2.6, 0.085,
                       seed=20 + i)
    elif ph >= 100:
        f0, f1 = PHASES[ph]["flurry"]
        n1, n2, sz = {100: (60, 160, 0.085), 1000: (300, 900, 0.08), 10000: (700, 2600, 0.075)}[ph]
        aril_burst(c, "ArilStorm", shell_emitter(c, 0.95), f0 + 20, f1, n1, 3.5, sz, seed=ph)
        aril_burst(c, "ArilRelease", shell_emitter(c, 0.85, -0.4), f1, f1 + 10, n2, 3.0, sz, seed=ph + 1)
