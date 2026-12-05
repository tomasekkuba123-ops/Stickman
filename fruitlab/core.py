"""Unreal Texture Lab - "1 Cut vs 10,000 Cuts": shared scene template (Blender bpy 5.x).

Generalised from the watermelon build (branch claude/blender-bpy-watermelon-video-oz9nb4).
Everything that is the same in every video lives here: studio (table, lights, camera), the branded
knife, cutting/fracturing, rigid-body physics, juice, the six phases and the render loop.
Everything that is fruit specific (shape, skin + flesh shaders, juice colour, extras such as kiwi
fuzz) comes from a spec module in fruits/<name>.py.

Units: 1 BU is "hero scale" (every fruit is framed about as large as the melon was); gravity is
scaled per fruit so small fruit still fall like small fruit.
"""
import bpy, bmesh, math, random, sys, os, json, time
from mathutils import Vector, Matrix, Euler, noise as mnoise

FPS = 60
FONT = "/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf"

PHASES = {
    0:     dict(frames=110),
    1:     dict(frames=360),
    10:    dict(frames=480),
    100:   dict(frames=540, pieces=90, flurry=(30, 330), chops=100, chop_len=(13, 6)),
    1000:  dict(frames=600, pieces=650, flurry=(30, 360), chops=1000, chop_len=(10, 4)),
    10000: dict(frames=720, pieces=2600, flurry=(30, 420), chops=10000, chop_len=(8, 4)),
}

# =========================================================================== shape

class Shape:
    """Ellipsoid lying on the table (long axis = x), with an optional profile along x (egg/pear),
    low-frequency lumps and a gently flattened underside where it touches the table.

    Shader space: the `orig` attribute holds the un-flattened position; norm_vec() maps it to a
    space where the skin is at |p| = 1, so every slice/chunk keeps a continuous interior."""

    def __init__(self, A, B, C, prof=(1.0, 0.0, 0.0), lump=0.0, lump_scale=1.4, seed=0,
                 flat_from=0.55, flat_k=0.35):
        self.A, self.B, self.C = A, B, C
        self.prof = prof
        self.lump, self.lump_scale, self.seed = lump, lump_scale, seed
        # lowest point of the un-flattened shape
        zmin = 0.0
        for i in range(1, 400):
            t = -1 + 2 * i / 400
            zmin = min(zmin, -C * self.s(t) * math.sqrt(max(0, 1 - t * t)))
        self.zmin = zmin
        self.FLAT_Z0 = zmin * flat_from
        self._FL = self.FLAT_Z0 - zmin
        self._FA = self._FL * flat_k
        self.rest_z = -zmin - self._FA + 0.004

    def s(self, t):
        p0, p1, p2 = self.prof
        return p0 + p1 * t + p2 * t * t

    def flat_z(self, z):
        if z >= self.FLAT_Z0 or self._FL <= 0:
            return z
        u = self.FLAT_Z0 - z
        return z + self._FA * (u / self._FL) ** 2

    def unflat_z(self, z):
        if z >= self.FLAT_Z0 or self._FA <= 0:
            return z
        up = self.FLAT_Z0 - z
        k = self._FA / self._FL ** 2
        u = (1 - math.sqrt(max(0.0, 1 - 4 * k * up))) / (2 * k)
        return self.FLAT_Z0 - u

    def point(self, u):
        """unit-sphere direction -> surface point (before flattening)"""
        t = u.x
        s = self.s(t)
        p = Vector((self.A * u.x, self.B * s * u.y, self.C * s * u.z))
        if self.lump:
            n = mnoise.noise(u * self.lump_scale + Vector((self.seed * 3.1, 1.7, -2.3)))
            p *= 1 + self.lump * n
        return p

    def section(self, x):
        """half-axes (y, z) of the cross-section at x"""
        t = max(-1.0, min(1.0, x / self.A))
        k = math.sqrt(max(0.0, 1 - t * t)) * self.s(t)
        return self.B * k, self.C * k

    def bm(self, seg=96, rings=48):
        bm = bmesh.new()
        bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=rings, radius=1.0)
        for v in bm.verts:
            p = self.point(v.co.normalized())
            v.co = Vector((p.x, p.y, self.flat_z(p.z)))
        for f in bm.faces:
            f.material_index = 0
            f.smooth = True
        return bm


# =========================================================================== node helpers

def reset(gscale=1.0):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.unit_settings.scale_length = 0.1
    sc.gravity = (0, 0, -98.1 * gscale)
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


def math_node(nt, op, a=None, b=None, val_a=None, val_b=None, c=None, val_c=None):
    n = nt.nodes.new("ShaderNodeMath")
    n.operation = op
    for i, (s, v) in enumerate(((a, val_a), (b, val_b), (c, val_c))):
        if s is not None:
            nt.links.new(s, n.inputs[i])
        elif v is not None:
            n.inputs[i].default_value = v
    return n.outputs[0]


def mad(nt, x, mul, add):
    return math_node(nt, "MULTIPLY_ADD", x, val_b=mul, val_c=add)


def ramp(nt, inp, stops, interp="LINEAR"):
    r = nt.nodes.new("ShaderNodeValToRGB")
    r.color_ramp.interpolation = interp
    els = r.color_ramp.elements
    while len(els) > 1:
        els.remove(els[-1])
    els[0].position, els[0].color = stops[0][0], (*stops[0][1], 1)
    for p, c in stops[1:]:
        e = els.new(p)
        e.color = (*c, 1)
    nt.links.new(inp, r.inputs[0])
    return r.outputs[0]


def _maprange(nt, inp, a, b, interp="SMOOTHSTEP"):
    m = nt.nodes.new("ShaderNodeMapRange")
    m.interpolation_type = interp
    m.clamp = True
    nt.links.new(inp, m.inputs["Value"])
    m.inputs["From Min"].default_value = a
    m.inputs["From Max"].default_value = b
    return m.outputs["Result"]


def smooth(nt, inp, a, b):
    """smoothstep(a, b, inp); a > b gives a falling edge"""
    if a <= b:
        return _maprange(nt, inp, a, b)
    return math_node(nt, "SUBTRACT", val_a=1.0, b=_maprange(nt, inp, b, a))


def band(nt, inp, a0, a1, b0, b1):
    """1 between a1..b0, smooth edges a0->a1 and b0->b1"""
    return math_node(nt, "MULTIPLY", smooth(nt, inp, a0, a1), smooth(nt, inp, b1, b0))


def mix_rgb(nt, fac, a, b, blend="MIX"):
    m = nt.nodes.new("ShaderNodeMix")
    m.data_type = "RGBA"
    m.blend_type = blend
    for idx, v in ((0, fac), (6, a), (7, b)):
        if isinstance(v, (tuple, list)):
            m.inputs[idx].default_value = (*v, 1) if len(v) == 3 else v
        elif isinstance(v, (float, int)):
            m.inputs[idx].default_value = float(v)
        else:
            nt.links.new(v, m.inputs[idx])
    return m.outputs[2]


def noise(nt, vec, scale, detail=2.0, rough=0.5, distortion=0.0):
    n = N(nt, "ShaderNodeTexNoise")
    n.inputs["Scale"].default_value = scale
    n.inputs["Detail"].default_value = detail
    n.inputs["Roughness"].default_value = rough
    n.inputs["Distortion"].default_value = distortion
    nt.links.new(vec, n.inputs["Vector"])
    return n.outputs["Fac"]


def voronoi(nt, vec, scale, rnd=1.0, feature="F1"):
    v = N(nt, "ShaderNodeTexVoronoi")
    v.feature = feature
    v.inputs["Scale"].default_value = scale
    v.inputs["Randomness"].default_value = rnd
    nt.links.new(vec, v.inputs["Vector"])
    return v


def vmul(nt, vec, s):
    n = N(nt, "ShaderNodeVectorMath", operation="MULTIPLY")
    nt.links.new(vec, n.inputs[0])
    n.inputs[1].default_value = s
    return n.outputs[0]


def combine(nt, x, y, z):
    n = N(nt, "ShaderNodeCombineXYZ")
    for i, v in enumerate((x, y, z)):
        if isinstance(v, (int, float)):
            n.inputs[i].default_value = v
        else:
            nt.links.new(v, n.inputs[i])
    return n.outputs[0]


def bump(nt, height, strength, dist, bsdf, coat=False):
    b = N(nt, "ShaderNodeBump")
    b.inputs["Strength"].default_value = strength
    b.inputs["Distance"].default_value = dist
    nt.links.new(height, b.inputs["Height"])
    nt.links.new(b.outputs[0], bsdf.inputs["Normal"])
    if coat:
        nt.links.new(b.outputs[0], bsdf.inputs["Coat Normal"])
    return b


def orig_coords(nt):
    return N(nt, "ShaderNodeAttribute", attribute_name="orig").outputs["Vector"]


class NV:
    """normalised fruit coordinates in a shader: p (vector), x/y/z, r = |p| (1 at the skin),
    rho = radial distance from the long axis normalised to that cross-section (1 at the skin),
    th = angle around the long axis."""

    def __init__(self, nt, shape, o=None):
        o = o or orig_coords(nt)
        self.o = o
        sep = N(nt, "ShaderNodeSeparateXYZ")
        nt.links.new(o, sep.inputs[0])
        t = math_node(nt, "DIVIDE", sep.outputs[0], val_b=shape.A)
        p0, p1, p2 = shape.prof
        s = math_node(nt, "MULTIPLY_ADD", t, val_b=p1, val_c=p0)
        if p2:
            s = math_node(nt, "ADD", s, math_node(nt, "MULTIPLY", math_node(nt, "MULTIPLY", t, t), val_b=p2))
        y = math_node(nt, "DIVIDE", sep.outputs[1], math_node(nt, "MULTIPLY", s, val_b=shape.B))
        z = math_node(nt, "DIVIDE", sep.outputs[2], math_node(nt, "MULTIPLY", s, val_b=shape.C))
        self.x, self.y, self.z = t, y, z
        self.p = combine(nt, t, y, z)
        ln = N(nt, "ShaderNodeVectorMath", operation="LENGTH")
        nt.links.new(self.p, ln.inputs[0])
        self.r = ln.outputs["Value"]
        rr = math_node(nt, "SQRT", math_node(nt, "ADD", math_node(nt, "MULTIPLY", y, y), math_node(nt, "MULTIPLY", z, z)))
        sec = math_node(nt, "SQRT", math_node(nt, "MAXIMUM", math_node(nt, "SUBTRACT", val_a=1.0, b=math_node(nt, "MULTIPLY", t, t)), val_b=1e-4))
        self.rho_abs = rr
        self.rho = math_node(nt, "DIVIDE", rr, sec)
        self.th = math_node(nt, "ARCTAN2", z, y)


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


def mat_juice(spec):
    """clear, glossy, fruit coloured droplets (transmission), never dark/blood-like"""
    j = spec.JUICE
    m, nt, bsdf = mat_simple("Juice", j["color"], rough=0.02)
    bsdf.inputs["Transmission Weight"].default_value = j.get("transmission", 0.6)
    bsdf.inputs["IOR"].default_value = 1.34
    bsdf.inputs["Specular IOR Level"].default_value = 0.75
    return m


def mat_puddle(spec):
    j = spec.JUICE
    m, nt, bsdf = mat_simple("PuddleJuice", j.get("puddle_color", j["color"]), rough=0.02)
    bsdf.inputs["Transmission Weight"].default_value = j.get("puddle_transmission", 0.3)
    bsdf.inputs["IOR"].default_value = 1.34
    bsdf.inputs["Specular IOR Level"].default_value = 0.8
    return m


def mat_steel():
    m, nt, bsdf = mat_simple("Steel", (0.80, 0.80, 0.82), rough=0.16, metal=1.0)
    bsdf.inputs["Anisotropic"].default_value = 0.6
    tc = N(nt, "ShaderNodeTexCoord")
    sc = N(nt, "ShaderNodeVectorMath", operation="MULTIPLY")
    sc.inputs[1].default_value = (300, 3, 300)
    nt.links.new(tc.outputs["Object"], sc.inputs[0])
    nz = N(nt, "ShaderNodeTexNoise")
    nz.inputs["Scale"].default_value = 1.0
    nt.links.new(sc.outputs[0], nz.inputs["Vector"])
    rr = ramp(nt, nz.outputs["Fac"], [(0.3, (0.13, 0.13, 0.13)), (0.7, (0.19, 0.19, 0.19))])
    nt.links.new(rr, bsdf.inputs["Roughness"])
    return m


def reflection_card(loc, target, size, strength, glossy_only=False):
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
    if glossy_only:
        ob.visible_diffuse = False
        ob.visible_transmission = False
        ob.visible_volume_scatter = False
    return ob


# =========================================================================== geometry nodes

def _in(node, name):
    for s in node.inputs:
        if s.name == name and s.enabled:
            return s
    raise KeyError(f"{node.bl_idname}: no input {name}")


def _out(node, name):
    for s in node.outputs:
        if s.name == name and s.enabled:
            return s
    raise KeyError(f"{node.bl_idname}: no output {name}")


def _gn_group(name):
    ng = bpy.data.node_groups.new(name, "GeometryNodeTree")
    ng.interface.new_socket("Geometry", in_out="INPUT", socket_type="NodeSocketGeometry")
    ng.interface.new_socket("Geometry", in_out="OUTPUT", socket_type="NodeSocketGeometry")
    gi = ng.nodes.new("NodeGroupInput")
    go = ng.nodes.new("NodeGroupOutput")
    return ng, gi, go


def _rand(ng, lo, hi, seed):
    r = ng.nodes.new("FunctionNodeRandomValue")
    r.data_type = "FLOAT"
    _in(r, "Min").default_value = lo
    _in(r, "Max").default_value = hi
    _in(r, "Seed").default_value = seed
    return _out(r, "Value")


_gn_cache = {}


def gn_scatter(ob, kind, mat, density, inst_mat, size=(0.01, 0.03), seed=0, length=0.08, radius=0.004,
               lean=(0.6, 1.2)):
    """Adds a geometry-nodes modifier that scatters things on the faces of `ob` that use `mat`.
    kind='hair': short fuzz strands (rendered as Cycles curves)
    kind='drops': small flattened juice beads (wet look on cut faces)"""
    key = (kind, mat.name, density, inst_mat.name, size, length, radius, lean, seed)
    ng = _gn_cache.get(key)
    if ng is None:
        ng, gi, go = _gn_group(f"GN_{kind}")
        L = ng.links
        dist = ng.nodes.new("GeometryNodeDistributePointsOnFaces")
        L.new(gi.outputs[0], _in(dist, "Mesh"))
        sel = ng.nodes.new("GeometryNodeMaterialSelection")
        _in(sel, "Material").default_value = mat
        L.new(sel.outputs[0], _in(dist, "Selection"))
        _in(dist, "Density").default_value = density
        _in(dist, "Seed").default_value = seed
        iop = ng.nodes.new("GeometryNodeInstanceOnPoints")
        L.new(_out(dist, "Points"), _in(iop, "Points"))
        L.new(_out(dist, "Rotation"), _in(iop, "Rotation"))
        if kind == "hair":
            line = ng.nodes.new("GeometryNodeCurvePrimitiveLine")
            _in(line, "Start").default_value = (0, 0, -0.004)
            _in(line, "End").default_value = (0, 0, length)
            rs = ng.nodes.new("GeometryNodeResampleCurve")
            L.new(line.outputs[0], _in(rs, "Curve"))
            _in(rs, "Count").default_value = 3
            L.new(rs.outputs[0], _in(iop, "Instance"))
            L.new(_rand(ng, 0.45, 1.25, seed + 1), _in(iop, "Scale"))
            # lean each strand over in a random direction (kiwi fuzz lies fairly flat)
            rot = ng.nodes.new("GeometryNodeRotateInstances")
            L.new(_out(iop, "Instances"), _in(rot, "Instances"))
            e2r = ng.nodes.new("FunctionNodeEulerToRotation")
            cmb = ng.nodes.new("ShaderNodeCombineXYZ")
            L.new(_rand(ng, lean[0], lean[1], seed + 2), cmb.inputs[0])
            L.new(_rand(ng, 0, 6.283, seed + 3), cmb.inputs[2])
            L.new(cmb.outputs[0], e2r.inputs[0])
            L.new(e2r.outputs[0], _in(rot, "Rotation"))
            _in(rot, "Local Space").default_value = True
            real = ng.nodes.new("GeometryNodeRealizeInstances")
            L.new(_out(rot, "Instances"), real.inputs[0])
            rad = ng.nodes.new("GeometryNodeSetCurveRadius")
            L.new(real.outputs[0], _in(rad, "Curve"))
            sp = ng.nodes.new("GeometryNodeSplineParameter")
            mth = ng.nodes.new("ShaderNodeMath")
            mth.operation = "MULTIPLY_ADD"
            L.new(_out(sp, "Factor"), mth.inputs[0])
            mth.inputs[1].default_value = -radius * 0.8
            mth.inputs[2].default_value = radius
            L.new(mth.outputs[0], _in(rad, "Radius"))
            last = rad.outputs[0]
        else:
            L.new(_rand(ng, size[0], size[1], seed + 1), _in(iop, "Scale"))
            ico = ng.nodes.new("GeometryNodeMeshIcoSphere")
            _in(ico, "Radius").default_value = 1.0
            _in(ico, "Subdivisions").default_value = 2
            tr = ng.nodes.new("GeometryNodeTransform")
            L.new(_out(ico, "Mesh"), _in(tr, "Geometry"))
            _in(tr, "Scale").default_value = (1.0, 1.0, 0.3)
            sm = ng.nodes.new("GeometryNodeSetShadeSmooth")
            L.new(_out(tr, "Geometry"), _in(sm, "Mesh"))
            L.new(sm.outputs[0], _in(iop, "Instance"))
            last = _out(iop, "Instances")
        smat = ng.nodes.new("GeometryNodeSetMaterial")
        L.new(last, _in(smat, "Geometry"))
        _in(smat, "Material").default_value = inst_mat
        join = ng.nodes.new("GeometryNodeJoinGeometry")
        L.new(smat.outputs[0], join.inputs[0])
        L.new(gi.outputs[0], join.inputs[0])
        L.new(join.outputs[0], go.inputs[0])
        _gn_cache[key] = ng
    mod = ob.modifiers.new(f"gn_{kind}", "NODES")
    mod.node_group = ng
    return mod


# =========================================================================== cutting

def split(bm, co, no):
    """Split a closed bmesh by a plane; returns (neg, pos) closed meshes (or None)."""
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
        bmesh.ops.bisect_plane(b, geom=geom, dist=1e-6, plane_co=co, plane_no=no,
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


def random_pieces(shape, n, seed):
    """Random knife cuts at random angles -> irregular chunks of very different sizes."""
    import heapq
    rnd = random.Random(seed)
    base = shape.bm(64, 32)
    key = lambda vol: -vol * math.exp(rnd.gauss(0, 0.75))
    heap = [(key(base.calc_volume()), 0, base)]
    uid, tries = 1, 0
    while len(heap) < n and tries < n * 4:
        tries += 1
        k, _, b = heapq.heappop(heap)
        co = [v.co for v in b.verts]
        mn = Vector((min(c.x for c in co), min(c.y for c in co), min(c.z for c in co)))
        mx = Vector((max(c.x for c in co), max(c.y for c in co), max(c.z for c in co)))
        ext = mx - mn
        cen = (mn + mx) / 2
        # cut mostly across the longest side (chunky pieces, no slivers) but at a random angle
        no = Vector((rnd.gauss(0, 1) * ext.x ** 2, rnd.gauss(0, 1) * ext.y ** 2, rnd.gauss(0, 1) * ext.z ** 2))
        if no.length < 1e-6:
            heapq.heappush(heap, (k, uid, b)); uid += 1
            continue
        no.normalize()
        pt = cen + Vector((rnd.uniform(-0.16, 0.16) * ext.x, rnd.uniform(-0.16, 0.16) * ext.y,
                           rnd.uniform(-0.16, 0.16) * ext.z))
        neg, pos = split(b, pt, no)
        if neg is None or pos is None:
            heapq.heappush(heap, (k * 0.5, uid, neg or pos)); uid += 1
            continue
        for q in (neg, pos):
            heapq.heappush(heap, (key(q.calc_volume()), uid, q)); uid += 1
    return [b for _, _, b in heap]


def bm_to_object(c, bm, name, gap=0.0):
    sh = c.shape
    me = bpy.data.meshes.new(name)
    bm.normal_update()
    bm.to_mesh(me)
    bm.free()
    co = [v.co.copy() for v in me.vertices]
    at = me.attributes.new("orig", "FLOAT_VECTOR", "POINT")
    for i, p in enumerate(co):
        at.data[i].vector = (p.x, p.y, sh.unflat_z(p.z))
    cen = sum(co, Vector()) / len(co)
    for v, p in zip(me.vertices, co):
        v.co = (p - cen) * (1.0 - gap)
    for m in c.fruit_mats:
        me.materials.append(m)
    ob = bpy.data.objects.new(name, me)
    ob.location = cen + Vector((0, 0, sh.rest_z))
    link(ob)
    return ob


# =========================================================================== knife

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
        zf = bot + h * 0.62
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
    bpy.ops.mesh.primitive_cube_add(size=1)
    bol = bpy.context.object
    bol.scale = (0.07, 0.12, 0.60 * S / 2 + 0.02)
    bol.location = (0, -0.06, 0.56 * S / 2 + 0.01)
    bol.data.materials.append(steel)
    bm_ = bol.modifiers.new("bevel", "BEVEL")
    bm_.width = 0.03
    bm_.segments = 4
    bol.parent = knife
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


def key_knife(knife, f, loc, rot=(0, 0, 0)):
    knife.location = loc
    knife.rotation_euler = rot
    knife.keyframe_insert("location", frame=f)
    knife.keyframe_insert("rotation_euler", frame=f)


def fcurves_of(ad):
    act = ad.action
    if hasattr(act, "fcurves") and len(getattr(act, "fcurves", [])):
        return list(act.fcurves)
    out = []
    for layer in getattr(act, "layers", []):
        for strip in layer.strips:
            for cb in strip.channelbags:
                out += list(cb.fcurves)
    return out


# =========================================================================== studio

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
    w = bpy.data.worlds.new("World")
    sc.world = w
    w.use_nodes = True
    w.node_tree.nodes["Background"].inputs[0].default_value = (0.0035, 0.0035, 0.004, 1)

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
    reflection_card((6.5, 7.0, 1.2), (0, -1.5, 1.5), 9.0, 2.2, glossy_only=True)
    reflection_card((7.5, 2.0, 3.0), (0, -1.5, 1.5), 7.0, 1.6, glossy_only=True)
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


# =========================================================================== physics

def ensure_rbw(sc, f0, f1):
    if sc.rigidbody_world is None:
        bpy.ops.rigidbody.world_add()
    w = sc.rigidbody_world
    w.substeps_per_frame = 6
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


def release(ob, f_release):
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


def table_collision(c):
    if "col" in c.table.modifiers:
        return
    c.table.modifiers.new("col", "COLLISION")
    c.table.collision.damping_factor = 0.9
    c.table.collision.friction_factor = 0.9
    c.table.collision.stickiness = 0.5


# =========================================================================== juice

def droplet_obj(c):
    if getattr(c, "_drop", None) is None:
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=1.0, location=(0, 0, -60))
        d = bpy.context.object
        d.name = "DropProto"
        d.data.materials.append(c.juice)
        for p in d.data.polygons:
            p.use_smooth = True
        c._drop = d
    return c._drop


def juice_burst(c, name, mesh_obj, f0, f1, count, speed, size, rnd_speed=0.6, seed=0, inst=None):
    count = int(count * c.spec.JUICE.get("amount", 1.0))
    if count <= 0:
        mesh_obj.hide_render = True
        return None
    ob = mesh_obj
    ob.name = name
    ob.modifiers.new("juice", "PARTICLE_SYSTEM")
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
    st.particle_size = size * c.spec.JUICE.get("drop_size", 1.0)
    st.size_random = 0.8
    st.render_type = "OBJECT"
    st.instance_object = inst or droplet_obj(c)
    st.use_rotation_instance = True
    st.use_rotations = True
    st.rotation_mode = "VEL"
    st.mass = 0.01
    st.drag_factor = 0.05
    st.effector_weights.gravity = 1.0
    ob.show_instancer_for_render = False
    ob.show_instancer_for_viewport = False
    return ps


def ring_emitter(c, xc, r_scale=1.0, width=0.02, th0=0.15, th1=math.pi - 0.15, no=None):
    """Upper arc of the cross-section at x = xc (outward normals)."""
    sh = c.shape
    ry, rz = sh.section(xc)
    ry, rz = ry * r_scale, rz * r_scale
    n = 24
    verts, faces = [], []
    for i in range(n + 1):
        th = th0 + (th1 - th0) * i / n
        y, z = ry * math.cos(th), rz * math.sin(th)
        verts += [(xc - width, y, sh.flat_z(z) + sh.rest_z), (xc + width, y, sh.flat_z(z) + sh.rest_z)]
    for i in range(n):
        a = 2 * i
        faces.append((a, a + 1, a + 3, a + 2))
    me = bpy.data.meshes.new("ring")
    me.from_pydata(verts, [], faces)
    me.update()
    ob = link(bpy.data.objects.new("ring", me))
    if me.polygons[len(me.polygons) // 2].normal.z < 0:
        me.flip_normals()
    return ob


def shell_emitter(c, scale=1.02, zmin=-0.2):
    sh = c.shape
    bm = sh.bm(32, 16)
    for v in bm.verts:
        v.co *= scale
    rem = [v for v in bm.verts if v.co.z < zmin * sh.C]
    bmesh.ops.delete(bm, geom=rem, context="VERTS")
    me = bpy.data.meshes.new("shell")
    bm.to_mesh(me)
    bm.free()
    ob = link(bpy.data.objects.new("shell", me))
    ob.location.z = sh.rest_z
    return ob


def puddle(c, f0, f1, s0, s1, seed=1, center=(0, 0)):
    k = c.spec.JUICE.get("puddle", 1.0)
    if k <= 0:
        return None
    s0, s1 = s0 * k, s1 * k
    rnd = random.Random(seed)
    n = 96
    harm = [(rnd.uniform(0.04, 0.12), rnd.randint(2, 7), rnd.uniform(0, 6.28)) for _ in range(5)]
    rings = [(0.0, 0.020), (0.55, 0.019), (0.85, 0.014), (0.96, 0.006), (1.0, 0.0)]
    verts = [(0, 0, rings[0][1])]
    for rf, z in rings[1:]:
        for i in range(n):
            th = 2 * math.pi * i / n
            r = (1 + sum(a * math.sin(kk * th + p) for a, kk, p in harm)) * rf
            verts.append((r * math.cos(th) * 1.25, r * math.sin(th), z))
    faces = [(0, 1 + i, 1 + (i + 1) % n) for i in range(n)]
    for j in range(len(rings) - 2):
        o0, o1 = 1 + j * n, 1 + (j + 1) * n
        faces += [(o0 + i, o1 + i, o1 + (i + 1) % n, o0 + (i + 1) % n) for i in range(n)]
    me = bpy.data.meshes.new("puddle")
    me.from_pydata(verts, [], faces)
    me.materials.append(c.puddle_mat)
    for p in me.polygons:
        p.use_smooth = True
    ob = link(bpy.data.objects.new("Puddle", me))
    ob.location = (center[0], center[1], 0.003)
    ob.scale = (s0, s0, 0.3)
    ob.keyframe_insert("scale", frame=f0)
    ob.scale = (s1, s1, 1)
    ob.keyframe_insert("scale", frame=f1)
    return ob


# =========================================================================== phases

class Ctx:
    pass


def common(spec, phase, samples, res, cam_loc, target, lens, mblur=True):
    sc = reset(getattr(spec, "GSCALE", 1.0))
    sc.frame_start, sc.frame_end = 1, PHASES[phase]["frames"]
    c = Ctx()
    c.sc, c.spec, c.phase = sc, spec, phase
    c.shape = spec.shape()
    c.fruit_mats = spec.materials(c)          # [skin (index 0), flesh (index 1), ...]
    c.skin, c.flesh = c.fruit_mats[0], c.fruit_mats[1]
    c.juice = mat_juice(spec)
    c.puddle_mat = mat_puddle(spec)
    c.steel = mat_steel()
    hm, _, _ = mat_simple("HandleMat", (0.012, 0.011, 0.010), rough=0.35, **{"Specular IOR Level": 0.6})
    em, _, _ = mat_simple("Etch", (0.06, 0.06, 0.065), rough=0.55, metal=0.7)
    z = getattr(spec, "CAM_DIST", 1.0)
    tgt = Vector(target)
    cam_loc = tgt + (Vector(cam_loc) - tgt) * z
    c.table, c.cam, c.piv = build_env(sc, cam_loc, target, lens)
    c.knife = build_knife(c.steel, hm, em)
    render_settings(sc, samples, res, mblur)
    c.events = []
    return c


def decorate(c, ob, kind):
    """fruit specific extras (fuzz, wet beads, stem ...) on a whole fruit / half / slice / chunk"""
    if hasattr(c.spec, "decorate"):
        c.spec.decorate(c, ob, kind)


def whole_fruit(c, name="Fruit"):
    ob = bm_to_object(c, c.shape.bm(), name)
    decorate(c, ob, "whole")
    return ob


def orbit(c, f0, f1, deg):
    c.piv.rotation_euler = (0, 0, 0)
    c.piv.keyframe_insert("rotation_euler", frame=f0)
    c.piv.rotation_euler = (0, 0, math.radians(deg))
    c.piv.keyframe_insert("rotation_euler", frame=f1)


def knife_park(c, f, side=1):
    key_knife(c.knife, f, (3.6 * side, -2.4, 3.4), (0, 0.0, 0))


def chop_plane(c, ft, fb, p, rz, top=2.9, depth=0.01):
    """Knife from above straight down through the plane through p with yaw rz (blade along the plane)."""
    d = Vector((-math.sin(rz), math.cos(rz), 0))
    o = Vector(p) - d * 2.45
    key_knife(c.knife, ft, (o.x, o.y, top), (-0.10, -0.12, rz))
    ob_ = o + d * 0.45
    key_knife(c.knife, fb, (ob_.x, ob_.y, depth), (0.0, -0.12, rz))


def phase0(c):
    """Intro hook: the knife flies straight into a hero pose with the brand, fruit softly behind."""
    whole_fruit(c)
    k = c.knife
    key_knife(k, 1, (-1.3, -2.6, 2.9), (0.25, -0.2, math.radians(-95)))
    key_knife(k, 20, (0.6, -3.2, 1.55), (0.0, -0.05, math.radians(-62)))
    key_knife(k, 80, (0.38, -3.25, 1.62), (0.0, -0.02, math.radians(-57)))
    key_knife(k, 110, (2.2, -0.6, 4.6), (-0.5, 0.1, math.radians(-25)))
    tpos = Vector((0.6, -3.2, 1.55)) + Euler((0, -0.05, math.radians(-62))).to_matrix() @ Vector((0, 1.3 * 1.4, 0.6))
    n = Euler((0, -0.05, math.radians(-62))).to_matrix() @ Vector((1, 0, 0))
    camw = c.cam.parent.location + c.cam.location
    d = (tpos - camw).normalized()
    r = d - 2 * d.dot(n) * n
    reflection_card(tpos + r * 7.0, tpos, 9.0, 4.0)
    c.cam.data.dof.use_dof = True
    c.cam.data.dof.focus_object = k
    c.cam.data.dof.aperture_fstop = 2.8
    c.events += [(2, "whoosh", 0.7), (20, "ring", 1.0), (84, "whoosh", 0.5)]
    return c


def _rest_pose(ob, R, xy):
    """place ob with world rotation R so its lowest vertex just touches the table at (x, y)"""
    me = ob.data
    zs = [(R @ v.co).z for v in me.vertices]
    return Vector((xy[0], xy[1], -min(zs) + 0.003)), R.to_euler("XYZ")


def phase1(c):
    """1 CUT: fast approach, slow-mo pass through the fruit, then the halves fall open and turn so
    the whole cross-section faces the camera."""
    sh = c.shape
    m = whole_fruit(c)
    neg, pos = split(sh.bm(), (0, 0, 0), (1, 0, 0))
    h1 = bm_to_object(c, neg, "HalfL")
    h2 = bm_to_object(c, pos, "HalfR")
    for h in (h1, h2):
        decorate(c, h, "half")
    f_top, f_cut0, f_cut1 = 22, 34, 196
    top_z = sh.rest_z + sh.C * sh.s(0) + 0.05
    show_between(m, None, f_cut1)
    for h in (h1, h2):
        show_between(h, f_cut1, None)
    k = c.knife
    key_knife(k, 1, (2.6, -2.3, 3.3), (0, 0, 0.25))
    key_knife(k, f_top, (0.0, -2.5, 3.1), (-0.12, -0.12, 0))
    key_knife(k, f_cut0, (0.0, -2.45, top_z), (-0.08, -0.12, 0))
    key_knife(k, f_cut1, (0.0, -2.0, 0.01), (0.0, -0.12, 0))
    key_knife(k, f_cut1 + 18, (0.0, -1.9, 3.6), (-0.05, -0.12, 0))
    key_knife(k, f_cut1 + 60, (5.0, -3.0, 4.6), (0, 0, 0.4))
    for fc in fcurves_of(k.animation_data):
        for kp in fc.keyframe_points:
            if abs(kp.co.x - f_cut0) < 0.5:
                kp.interpolation = "LINEAR"
    # halves: fall apart, roll over onto their backs, cut face tilted towards the camera
    camdir = (c.piv.location + c.cam.location - Vector((0, 0, 0)))
    camdir.z = 0
    camdir.normalize()
    axis = Vector((0, 0, 1)).cross(camdir).normalized()
    tilt = math.radians(getattr(c.spec, "HALF_TILT", 30))
    sep = max(sh.B, sh.C) * 1.05 + 0.35
    f_a, f_b, f_c = f_cut1 + 3, f_cut1 + 16, f_cut1 + 34
    for h, s, spin in ((h1, -1, math.radians(-14)), (h2, 1, math.radians(11))):
        # neg half (s=-1) has its cut face at +x -> rotate -90 deg about y to face up
        R = (Matrix.Rotation(tilt, 3, axis) @ Matrix.Rotation(spin, 3, "Z") @
             Matrix.Rotation(math.radians(90 * s), 3, "Y"))
        loc_end, eul_end = _rest_pose(h, R, (s * sep, 0.25 * s))
        h.keyframe_insert("location", frame=f_a)
        h.keyframe_insert("rotation_euler", frame=f_a)
        l0 = h.location.copy()
        mid_R = Matrix.Rotation(math.radians(48 * s), 3, "Y")
        h.location = l0.lerp(loc_end, 0.45) + Vector((0, 0, 0.55))
        h.rotation_euler = mid_R.to_euler("XYZ")
        h.keyframe_insert("location", frame=f_b)
        h.keyframe_insert("rotation_euler", frame=f_b)
        h.location = loc_end
        h.rotation_euler = eul_end
        h.keyframe_insert("location", frame=f_c)
        h.keyframe_insert("rotation_euler", frame=f_c)
        # tiny settle wobble
        e2 = (Matrix.Rotation(math.radians(3.5 * s), 3, axis) @ R).to_euler("XYZ")
        h.rotation_euler = e2
        h.keyframe_insert("rotation_euler", frame=f_c + 7)
        h.rotation_euler = eul_end
        h.keyframe_insert("rotation_euler", frame=f_c + 15)
        h.location = loc_end
        h.keyframe_insert("location", frame=f_c + 15)
    c.events += [(f_c, "thud", 0.7), (f_c + 2, "thud", 0.55)]
    # camera: slow push-in during the slow-mo, then crane up so the cross-sections read
    c.cam.data.lens = 50
    c.cam.data.keyframe_insert("lens", frame=f_cut0 - 6)
    c.cam.data.lens = 60
    c.cam.data.keyframe_insert("lens", frame=f_cut1)
    c.cam.data.lens = 50
    c.cam.data.keyframe_insert("lens", frame=f_cut1 + 70)
    orbit(c, 1, c.sc.frame_end, 8)
    c.piv.rotation_euler.x = 0
    c.piv.keyframe_insert("rotation_euler", index=0, frame=f_cut1 + 4)
    c.piv.rotation_euler.x = math.radians(-16)
    c.piv.keyframe_insert("rotation_euler", index=0, frame=f_cut1 + 80)
    c.piv.rotation_euler.x = math.radians(-18)
    c.piv.keyframe_insert("rotation_euler", index=0, frame=c.sc.frame_end)
    table_collision(c)
    juice_burst(c, "JuiceCut", ring_emitter(c, 0.0), f_cut0 + 6, f_cut1, 260, 2.6, 0.022, seed=3)
    juice_burst(c, "JuiceSplit", ring_emitter(c, 0.0, width=0.05), f_cut1, f_cut1 + 8, 140, 6.0, 0.02, seed=4)
    puddle(c, f_cut1, f_cut1 + 140, 0.3, 0.62, seed=2)
    c.events += [(f_top - 6, "whoosh", 0.6), (f_cut0, "slice_slow", (f_cut1 - f_cut0) / FPS)]
    c.cut_frames = [f_cut1]
    c.pieces = [h1, h2]
    return c


def phase10(c):
    """10 CUTS: ten slices, uneven spacing and slightly different angles, falling over."""
    sh = c.shape
    rnd = random.Random(10 + hash(c.spec.NAME) % 1000)
    step = 2 * sh.A / 11
    cuts = []
    for k_ in range(10):
        x = -sh.A + (k_ + 1) * step + rnd.uniform(-0.22, 0.22) * step
        rz = rnd.uniform(-0.12, 0.12)
        cuts.append((x, rz))
    cuts.sort(key=lambda q: q[0])           # left -> right: each slice falls to the left, cut face towards the camera
    rest = sh.bm()
    m = whole_fruit(c)
    ensure_rbw(c.sc, 1, c.sc.frame_end)
    add_rb(c.table, "PASSIVE", "BOX", friction=0.9)
    table_collision(c)
    knife_park(c, 1)
    f = 40
    prev_vis = m
    slices = []
    T = 24
    for i, (x, rz) in enumerate(cuts):
        ft, fb = f + i * T, f + i * T + 11
        no = Vector((math.cos(rz), math.sin(rz), 0))
        neg, pos = split(rest, (x, 0, 0), no)
        if neg is None or pos is None:
            continue
        rest = pos
        sl = bm_to_object(c, neg, f"Slice{i}")
        rem = bm_to_object(c, rest.copy(), f"Rest{i}")
        decorate(c, sl, "slice")
        decorate(c, rem, "slice")
        if prev_vis is m:
            show_between(m, None, fb)
        show_between(sl, fb, None)
        show_between(rem, fb, None if i == len(cuts) - 1 else fb + T)
        prev_vis = rem
        chop_plane(c, ft, fb, (x, 0, 0), rz)
        key_knife(c.knife, fb + 7, (x + 0.15, -2.2, 2.9), (-0.1, -0.12, rz))
        add_rb(sl, mass=0.8)
        sl.keyframe_insert("location", frame=fb)
        sl.keyframe_insert("rotation_euler", frame=fb)
        sl.location -= no * 0.05
        sl.rotation_euler.y -= 0.16 + rnd.uniform(0, 0.1)
        sl.rotation_euler.z += rnd.uniform(-0.12, 0.12)
        sl.keyframe_insert("location", frame=fb + 3)
        sl.keyframe_insert("rotation_euler", frame=fb + 3)
        release(sl, fb + 4)
        slices.append(sl)
        juice_burst(c, f"Juice{i}", ring_emitter(c, x), ft + 4, fb, 70, 6.0, 0.021, seed=i)
        c.events += [(ft + 3, "slice", 0.8)]
        c.cut_frames = getattr(c, "cut_frames", []) + [fb]
    last = prev_vis
    add_rb(last, mass=0.8)
    last.keyframe_insert("location", frame=fb + 20)
    last.keyframe_insert("rotation_euler", frame=fb + 20)
    last.location.x += 0.03
    last.rotation_euler.y += 0.07
    last.keyframe_insert("location", frame=fb + 23)
    last.keyframe_insert("rotation_euler", frame=fb + 23)
    release(last, fb + 24)
    fe = f + 10 * T
    key_knife(c.knife, fe + 40, (5.0, -3.0, 4.4), (0, 0, 0.4))
    puddle(c, f, fe + 60, 0.35, 0.95, seed=5)
    orbit(c, 1, c.sc.frame_end, 10)
    c.pieces = slices + [last]
    return c


def flurry_phase(c, phase):
    """100 / 1,000 / 10,000 CUTS: random-angle fracture, readable chops, then the fruit slumps into a heap."""
    sh = c.shape
    info = PHASES[phase]
    f0, f1 = info["flurry"]
    t0 = time.time()
    bms = random_pieces(sh, info["pieces"], seed=phase)
    print(f"[{phase}] pieces: {len(bms)} in {time.time()-t0:.1f}s", flush=True)
    m = whole_fruit(c)
    show_between(m, None, f0 + 6)
    ensure_rbw(c.sc, 1, c.sc.frame_end)
    add_rb(c.table, "PASSIVE", "BOX", friction=0.95)
    gap = {100: 0.012, 1000: 0.02, 10000: 0.03}[phase]
    pieces = []
    rnd = random.Random(phase)
    for i, b in enumerate(bms):
        vol = b.calc_volume()
        ob = bm_to_object(c, b, f"P{i}", gap=gap)
        ob.cycles.use_motion_blur = False
        show_between(ob, f0 + 6, None)
        decorate(c, ob, "piece")
        pieces.append((ob, vol))
    for ob, vol in pieces:
        add_rb(ob, mass=vol, friction=0.9, bounce=0.02)
        base = ob.location.copy()
        ob.keyframe_insert("location", frame=f0)
        ob.keyframe_insert("rotation_euler", frame=f0)
        d = (base - Vector((0, 0, sh.rest_z)))
        ob.location = base + d * 0.035 * rnd.uniform(0.6, 1.4)
        ob.rotation_euler = (rnd.uniform(-0.05, 0.05), rnd.uniform(-0.05, 0.05), rnd.uniform(-0.05, 0.05))
        ob.keyframe_insert("location", frame=f1)
        ob.keyframe_insert("rotation_euler", frame=f1)
        release(ob, f1 + 1)
        for fc in fcurves_of(ob.animation_data):
            if fc.data_path == "location":
                mod = fc.modifiers.new("NOISE")
                mod.strength = 0.03
                mod.scale = 1.5
                mod.phase = rnd.uniform(0, 100)
                mod.use_restricted_range = True
                mod.frame_start, mod.frame_end = f0 + 6, f1
                mod.blend_in = 20
    kick = getattr(c.spec, "KICK", 1.0)
    fld = link(bpy.data.objects.new("Kick", None))
    fld.location = (0, 0, sh.rest_z * 0.4)
    bpy.context.view_layer.objects.active = fld
    fld.select_set(True)
    bpy.ops.object.forcefield_toggle()
    fld.field.type = "FORCE"
    fld.field.shape = "POINT"
    fld.field.falloff_type = "SPHERE"
    for f, s in ((f1, 0.0), (f1 + 1, {100: 20, 1000: 22, 10000: 18}[phase] * kick), (f1 + 4, 0.0)):
        fld.field.strength = s
        fld.keyframe_insert("field.strength", frame=f)
    tb = link(bpy.data.objects.new("Turb", None))
    tb.location = (0, 0, sh.rest_z)
    bpy.context.view_layer.objects.active = tb
    bpy.ops.object.forcefield_toggle()
    tb.field.type = "TURBULENCE"
    tb.field.size = 1.0
    for f, s in ((f1, 0.0), (f1 + 1, 8.0 * kick), (f1 + 4, 0.0)):
        tb.field.strength = s
        tb.keyframe_insert("field.strength", frame=f)
    chops = info["chops"]
    k = c.knife
    knife_park(c, 1)
    rnd2 = random.Random(phase * 3)
    l0, l1 = info["chop_len"]
    times, t = [], float(f0)
    while True:
        u = (t - f0) / (f1 - f0)
        dt = l0 + (l1 - l0) * min(1.0, u * 1.25)
        if t + dt > f1:
            break
        times.append((t, dt))
        t += dt
    bottoms = []
    for i, (tt, dt) in enumerate(times):
        rz = rnd2.uniform(-0.75, 0.75)
        p = Vector((rnd2.uniform(-sh.A * 0.85, sh.A * 0.85), rnd2.uniform(-sh.B * 0.5, sh.B * 0.5), 0))
        chop_plane(c, tt, tt + dt * 0.5, p, rz, top=2.95, depth=0.02)
        bottoms.append(tt + dt * 0.5)
        c.events.append((tt + dt * 0.3, "chop", 0.7 + 0.3 * rnd2.random()))
    K = len(bottoms)
    w = [(i + 1) ** 1.6 for i in range(K)]
    W = sum(w)
    marks, acc = [], 0.0
    for i in range(K):
        acc += w[i]
        target = chops if i == K - 1 else int(round(chops * acc / W))
        marks += [bottoms[i]] * (target - len(marks))
    c.cut_frames = marks
    if phase >= 1000:
        c.events.append((f0, "storm", chops / (f1 - f0)))
    print(f"[{phase}] visible chops: {K}", flush=True)
    key_knife(k, f1 + 12, (sh.A * 1.2, -2.2, 3.6), (-0.1, 0, 0))
    key_knife(k, f1 + 60, (5.5, -3.0, 4.5), (0, 0, 0.4))
    nj = {100: 700, 1000: 1800, 10000: 3500}[phase]
    juice_burst(c, "JuiceStorm", shell_emitter(c), f0 + 8, f1, nj, 5.0, 0.02, seed=phase)
    juice_burst(c, "JuiceRelease", shell_emitter(c, 0.9, -0.5), f1, f1 + 10, nj // 2, 3.5, 0.022, seed=phase + 1)
    if phase == 10000:
        # pulp / crumbs: thousands of tiny flesh bits
        bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, -60))
        bit = bpy.context.object
        bit.name = "PulpProto"
        bit.data.materials.append(c.flesh)
        at = bit.data.attributes.new("orig", "FLOAT_VECTOR", "POINT")
        po = getattr(c.spec, "PULP_ORIG", (0.0, sh.B * 0.7, 0.0))
        for i in range(len(bit.data.vertices)):
            at.data[i].vector = po
        bv = bit.modifiers.new("bev", "BEVEL")
        bv.width = 0.15
        npulp = int(5000 * getattr(c.spec, "PULP", 1.0))
        ps = juice_burst(c, "Pulp", shell_emitter(c, 0.95, -0.6), f0 + 20, f1 + 6, 5000, 3.0,
                         0.05 * getattr(c.spec, "PULP_SIZE", 1.0), seed=99, inst=bit)
        if ps:
            ps.settings.count = npulp
    s1 = {100: 1.05, 1000: 1.25, 10000: 1.55}[phase]
    puddle(c, f0 + 20, f1 + 120, 0.6, s1, seed=phase)
    table_collision(c)
    c.events += [(f1 + 2, "collapse", 1.0)]
    orbit(c, 1, c.sc.frame_end, 12)
    c.pieces = [p for p, _ in pieces]
    return c


CAMS = {1: ((5.0, -8.6, 3.4), (0, 0, 0.95), 50),
        10: ((5.2, -8.9, 3.6), (0, 0, 0.9), 48),
        100: ((5.4, -9.2, 3.8), (0, 0, 0.9), 48),
        1000: ((5.6, -9.6, 4.0), (0, 0, 0.85), 46),
        10000: ((5.8, -10.0, 4.3), (0, 0, 0.8), 44)}


def build(spec, phase, samples, res):
    if phase == 0:
        c = common(spec, 0, samples, res, cam_loc=(5.4, -9.0, 3.3), target=(1.75, -2.45, 2.05), lens=50)
        return phase0(c)
    cam = CAMS[phase]
    c = common(spec, phase, samples, res, cam_loc=cam[0], target=cam[1], lens=cam[2], mblur=True)
    if phase == 1:
        phase1(c)
    elif phase == 10:
        phase10(c)
    else:
        flurry_phase(c, phase)
    if hasattr(spec, "post_phase"):
        spec.post_phase(c)
    return c


# =========================================================================== render loop

def main(spec, argv):
    import argparse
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
    ap.add_argument("--threads", type=int, default=0)
    a = ap.parse_args(argv)
    t0 = time.time()
    c = build(spec, a.phase, a.samples, a.res)
    if a.threads:
        c.sc.render.threads_mode = "FIXED"
        c.sc.render.threads = a.threads
    print(f"built {spec.NAME} phase {a.phase} in {time.time()-t0:.1f}s", flush=True)
    os.makedirs(a.out, exist_ok=True)
    if a.save:
        bpy.ops.wm.save_as_mainfile(filepath=os.path.join(a.out, f"{spec.NAME}_phase{a.phase}.blend"))
    frames = list(range(c.sc.frame_start, c.sc.frame_end + 1, a.step)) if a.all else \
        [int(x) for x in a.frames.split(",") if x]
    c.sc.render.motion_blur_shutter = 0.05 * a.step      # knife must stay readable
    if not a.force:
        frames = [f for f in frames if not os.path.exists(os.path.join(a.out, f"p{a.phase}_{f:04d}.png"))]
    print(f"{len(frames)} frames to render", flush=True)
    sc = c.sc
    pieces = getattr(c, "pieces", [])
    motion = []
    prev = None
    want = set(frames)
    last = max(want) if want else sc.frame_start
    for f in range(sc.frame_start, sc.frame_end + 1):
        if not a.all and f > last:
            break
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
            os.replace(final + ".tmp.png", final)
            print(f"frame {f} rendered in {time.time()-t1:.1f}s", flush=True)
    if a.all:
        with open(os.path.join(a.out, f"events_{a.phase}.json"), "w") as fh:
            json.dump({"fruit": spec.NAME, "events": c.events, "frames": sc.frame_end, "motion": motion,
                       "cut_frames": getattr(c, "cut_frames", None),
                       "flurry": PHASES[a.phase].get("flurry")}, fh)
    print(f"done in {time.time()-t0:.1f}s", flush=True)
