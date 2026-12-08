# Chrono Build - Doric temple self-assembly. Blender 5.1 (bpy), EEVEE.
import bpy, bmesh, math, random, json, sys
import numpy as np
from mathutils import Vector

OUT = '/tmp/claude-0/s/562343099167/scratchpad/'
FPS = 30
NF = 450
random.seed(7)
rng = np.random.default_rng(7)

for ob in list(bpy.data.objects):
    bpy.data.objects.remove(ob, do_unlink=True)
sc = bpy.context.scene
sc.render.fps = FPS
sc.frame_start = 1
sc.frame_end = NF

def t2f(t):
    return t * FPS + 1

# ------------------------------------------------------------ helpers
def link(ob, coll=None):
    (coll or sc.collection).objects.link(ob)
    return ob

def mesh_obj(name, verts, faces, mat=None, smooth=False, bevel=0.0, coll=None):
    me = bpy.data.meshes.new(name)
    me.from_pydata([tuple(v) for v in verts], [], [tuple(f) for f in faces])
    me.validate()
    me.update()
    ob = bpy.data.objects.new(name, me)
    link(ob, coll)
    if mat:
        me.materials.append(mat)
    if smooth:
        me.shade_smooth()
        try:
            me.set_sharp_from_angle(angle=math.radians(35))
        except Exception:
            pass
    if bevel > 0:
        m = ob.modifiers.new('bev', 'BEVEL')
        m.width = bevel
        m.segments = 2
        m.limit_method = 'ANGLE'
        m.harden_normals = False
    return ob

def box_vf(x0, x1, y0, y1, z0, z1, off=0):
    v = [(x0, y0, z0), (x1, y0, z0), (x1, y1, z0), (x0, y1, z0),
         (x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1)]
    f = [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]
    return v, [tuple(i + off for i in q) for q in f]

class MB:
    """mesh builder"""
    def __init__(s):
        s.v = []; s.f = []
    def box(s, x0, x1, y0, y1, z0, z1):
        v, f = box_vf(x0, x1, y0, y1, z0, z1, len(s.v)); s.v += v; s.f += f
    def prism(s, poly, y0, y1):
        # poly in xz, extruded along y; poly CCW seen from -y
        n = len(poly); o = len(s.v)
        s.v += [(x, y0, z) for x, z in poly] + [(x, y1, z) for x, z in poly]
        s.f.append(tuple(o + i for i in range(n)))
        s.f.append(tuple(o + n + i for i in reversed(range(n))))
        for i in range(n):
            j = (i + 1) % n
            s.f.append((o + i, o + n + i, o + n + j, o + j))
    def obj(s, name, mat, **kw):
        return mesh_obj(name, s.v, s.f, mat, **kw)

def centered(ob):
    """move mesh so origin is at bbox center-bottom; return rest location"""
    me = ob.data
    co = np.array([v.co[:] for v in me.vertices])
    c = np.array([(co[:, 0].min() + co[:, 0].max()) / 2, (co[:, 1].min() + co[:, 1].max()) / 2, co[:, 2].min()])
    for v in me.vertices:
        v.co = Vector(v.co) - Vector(c)
    ob.location = Vector(c)
    return Vector(c)

# ------------------------------------------------------------ materials
def new_mat(name):
    m = bpy.data.materials.new(name)
    try:
        m.use_nodes = True
    except Exception:
        pass
    return m, m.node_tree.nodes, m.node_tree.links

def marble_mat():
    m, N, L = new_mat('Marble')
    bsdf = N['Principled BSDF']
    tc = N.new('ShaderNodeTexCoord')
    oi = N.new('ShaderNodeObjectInfo')
    mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (0.35, 0.35, 0.35)
    L.new(tc.outputs['Object'], mp.inputs['Vector'])
    # offset per piece by random so each block has its own vein pattern (constant over time)
    rnd3 = N.new('ShaderNodeCombineXYZ')
    mul = N.new('ShaderNodeMath'); mul.operation = 'MULTIPLY'; mul.inputs[1].default_value = 97.0
    L.new(oi.outputs['Random'], mul.inputs[0])
    for k in range(3): L.new(mul.outputs[0], rnd3.inputs[k])
    add = N.new('ShaderNodeVectorMath'); add.operation = 'ADD'
    L.new(mp.outputs[0], add.inputs[0]); L.new(rnd3.outputs[0], add.inputs[1])
    nz = N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 1.6; nz.inputs['Detail'].default_value = 8; nz.inputs['Roughness'].default_value = 0.6
    L.new(add.outputs[0], nz.inputs['Vector'])
    wv = N.new('ShaderNodeTexWave'); wv.inputs['Scale'].default_value = 0.9; wv.inputs['Distortion'].default_value = 9.0
    wv.inputs['Detail'].default_value = 4; wv.inputs['Detail Scale'].default_value = 1.5
    L.new(nz.outputs['Color'], wv.inputs['Vector'])
    vr = N.new('ShaderNodeValToRGB')  # thin veins
    e = vr.color_ramp.elements
    e[0].position = 0.0; e[0].color = (0.45, 0.45, 0.47, 1)
    e[1].position = 0.06; e[1].color = (1, 1, 1, 1)
    L.new(wv.outputs['Fac'], vr.inputs['Fac'])
    base = N.new('ShaderNodeMix'); base.data_type = 'RGBA'; base.blend_type = 'MULTIPLY'
    base.inputs['Factor'].default_value = 0.35
    base.inputs['A'].default_value = (0.82, 0.79, 0.73, 1)
    L.new(vr.outputs['Color'], base.inputs['B'])
    # wear / grime: large-scale noise darkening + per-piece tint
    nz2 = N.new('ShaderNodeTexNoise'); nz2.inputs['Scale'].default_value = 0.8; nz2.inputs['Detail'].default_value = 6
    L.new(add.outputs[0], nz2.inputs['Vector'])
    gr = N.new('ShaderNodeValToRGB'); g = gr.color_ramp.elements
    g[0].position = 0.45; g[0].color = (0.78, 0.74, 0.66, 1)
    g[1].position = 0.75; g[1].color = (1, 1, 1, 1)
    L.new(nz2.outputs['Fac'], gr.inputs['Fac'])
    wear = N.new('ShaderNodeMix'); wear.data_type = 'RGBA'; wear.blend_type = 'MULTIPLY'
    wear.inputs['Factor'].default_value = 1.0
    L.new(base.outputs['Result'], wear.inputs['A']); L.new(gr.outputs['Color'], wear.inputs['B'])
    tint = N.new('ShaderNodeMix'); tint.data_type = 'RGBA'; tint.blend_type = 'MULTIPLY'
    tint.inputs['Factor'].default_value = 0.035
    L.new(wear.outputs['Result'], tint.inputs['A'])
    hr = N.new('ShaderNodeCombineColor')
    L.new(oi.outputs['Random'], hr.inputs[2])
    hr.inputs[0].default_value = 0.6; hr.inputs[1].default_value = 0.4
    L.new(hr.outputs[0], tint.inputs['B'])
    L.new(tint.outputs['Result'], bsdf.inputs['Base Color'])
    rr = N.new('ShaderNodeMapRange'); rr.inputs['To Min'].default_value = 0.32; rr.inputs['To Max'].default_value = 0.62
    L.new(nz2.outputs['Fac'], rr.inputs['Value']); L.new(rr.outputs['Result'], bsdf.inputs['Roughness'])
    bsdf.inputs['Subsurface Weight'].default_value = 0.08
    bsdf.inputs['Subsurface Radius'].default_value = (0.6, 0.5, 0.4)
    bsdf.inputs['Subsurface Scale'].default_value = 0.05
    # micro bump (pitting)
    nz3 = N.new('ShaderNodeTexNoise'); nz3.inputs['Scale'].default_value = 40; nz3.inputs['Detail'].default_value = 4
    L.new(tc.outputs['Object'], nz3.inputs['Vector'])
    bp = N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = 0.12; bp.inputs['Distance'].default_value = 0.01
    L.new(nz3.outputs['Fac'], bp.inputs['Height']); L.new(bp.outputs['Normal'], bsdf.inputs['Normal'])
    return m

def simple_mat(name, col, rough=0.6, noise_scale=0.0, col2=None, bump=0.0, obj_coords=True, nscale_detail=6):
    m, N, L = new_mat(name)
    b = N['Principled BSDF']
    b.inputs['Roughness'].default_value = rough
    b.inputs['Base Color'].default_value = (*col, 1)
    if noise_scale:
        tc = N.new('ShaderNodeTexCoord')
        nz = N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = noise_scale; nz.inputs['Detail'].default_value = nscale_detail
        L.new(tc.outputs['Object' if obj_coords else 'Generated'], nz.inputs['Vector'])
        r = N.new('ShaderNodeValToRGB')
        r.color_ramp.elements[0].color = (*col, 1)
        r.color_ramp.elements[1].color = (*(col2 or col), 1)
        r.color_ramp.elements[0].position = 0.3; r.color_ramp.elements[1].position = 0.7
        L.new(nz.outputs['Fac'], r.inputs['Fac']); L.new(r.outputs['Color'], b.inputs['Base Color'])
        if bump:
            bp = N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = bump
            L.new(nz.outputs['Fac'], bp.inputs['Height']); L.new(bp.outputs['Normal'], b.inputs['Normal'])
    return m

MARBLE = marble_mat()
TERRA = simple_mat('Terracotta', (0.42, 0.14, 0.07), 0.65, 6.0, (0.62, 0.27, 0.13), 0.2)
def rock_mat():
    m, N, L = new_mat('Rock')
    b = N['Principled BSDF']
    tc = N.new('ShaderNodeTexCoord')
    nz = N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 1.6; nz.inputs['Detail'].default_value = 12; nz.inputs['Roughness'].default_value = 0.65
    L.new(tc.outputs['Object'], nz.inputs['Vector'])
    vo = N.new('ShaderNodeTexVoronoi'); vo.feature = 'DISTANCE_TO_EDGE'; vo.inputs['Scale'].default_value = 1.3
    vw = N.new('ShaderNodeVectorMath'); vw.operation = 'MULTIPLY_ADD'; vw.inputs[1].default_value = (0.5, 0.5, 0.5)
    L.new(nz.outputs['Color'], vw.inputs[0]); L.new(tc.outputs['Object'], vw.inputs[2]); L.new(vw.outputs[0], vo.inputs['Vector'])
    cr = N.new('ShaderNodeValToRGB'); e = cr.color_ramp.elements
    e[0].position = 0.3; e[0].color = (0.14, 0.125, 0.105, 1); e[1].position = 0.72; e[1].color = (0.40, 0.37, 0.32, 1)
    L.new(nz.outputs['Fac'], cr.inputs['Fac'])
    crack = N.new('ShaderNodeMapRange'); crack.inputs['From Min'].default_value = 0.0; crack.inputs['From Max'].default_value = 0.06
    crack.inputs['To Min'].default_value = 0.7; crack.inputs['To Max'].default_value = 1.0
    L.new(vo.outputs['Distance'], crack.inputs['Value'])
    mul = N.new('ShaderNodeMix'); mul.data_type = 'RGBA'; mul.blend_type = 'MULTIPLY'; mul.inputs['Factor'].default_value = 1.0
    L.new(cr.outputs['Color'], mul.inputs['A']); L.new(crack.outputs['Result'], mul.inputs['B'])
    L.new(mul.outputs['Result'], b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = 0.88
    hb = N.new('ShaderNodeMath'); hb.operation = 'MULTIPLY_ADD'; hb.inputs[1].default_value = 0.6
    L.new(crack.outputs['Result'], hb.inputs[0]); L.new(nz.outputs['Fac'], hb.inputs[2])
    bp = N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = 0.9; bp.inputs['Distance'].default_value = 0.08
    L.new(hb.outputs[0], bp.inputs['Height']); L.new(bp.outputs['Normal'], b.inputs['Normal'])
    return m
ROCK = rock_mat()
BARK = simple_mat('Bark', (0.12, 0.10, 0.08), 0.9, 8.0, (0.30, 0.27, 0.22), 0.5)
LEAF = simple_mat('OliveLeaf', (0.17, 0.20, 0.10), 0.55, 3.0, (0.40, 0.43, 0.30), 0.0)
LEAF_IN = simple_mat('OliveInner', (0.05, 0.06, 0.03), 0.9)
def foliage_mat():
    m, N, L = new_mat('Foliage')
    b = N['Principled BSDF']
    tc = N.new('ShaderNodeTexCoord')
    mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1, 1, 1.4)
    L.new(tc.outputs['Object'], mp.inputs['Vector'])
    wn = N.new('ShaderNodeTexNoise'); wn.inputs['Scale'].default_value = 3.0; wn.inputs['Detail'].default_value = 3
    L.new(mp.outputs[0], wn.inputs['Vector'])
    wm = N.new('ShaderNodeVectorMath'); wm.operation = 'MULTIPLY_ADD'; wm.inputs[1].default_value = (0.08, 0.08, 0.08)
    L.new(wn.outputs['Color'], wm.inputs[0]); L.new(mp.outputs[0], wm.inputs[2])
    vo = N.new('ShaderNodeTexVoronoi'); vo.inputs['Scale'].default_value = 14.0; vo.inputs['Randomness'].default_value = 1.0
    L.new(wm.outputs[0], vo.inputs['Vector'])
    # leaf mask: cells -> leaves, edges -> holes; random fraction of cells dropped
    am = N.new('ShaderNodeMapRange'); am.inputs['From Min'].default_value = 0.42; am.inputs['From Max'].default_value = 0.30
    L.new(vo.outputs['Distance'], am.inputs['Value'])
    keep = N.new('ShaderNodeSeparateColor'); L.new(vo.outputs['Color'], keep.inputs[0])
    km = N.new('ShaderNodeMath'); km.operation = 'GREATER_THAN'; km.inputs[1].default_value = 0.28
    L.new(keep.outputs[0], km.inputs[0])
    al = N.new('ShaderNodeMath'); al.operation = 'MULTIPLY'
    L.new(am.outputs['Result'], al.inputs[0]); L.new(km.outputs[0], al.inputs[1])
    L.new(al.outputs[0], b.inputs['Alpha'])
    cr = N.new('ShaderNodeValToRGB'); e = cr.color_ramp.elements
    e[0].position = 0.0; e[0].color = (0.05, 0.07, 0.03, 1); e[1].position = 1.0; e[1].color = (0.20, 0.24, 0.13, 1)
    L.new(keep.outputs[1], cr.inputs['Fac'])
    geo = N.new('ShaderNodeNewGeometry')
    mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.inputs['B'].default_value = (0.22, 0.25, 0.18, 1)
    L.new(geo.outputs['Backfacing'], mx.inputs['Factor']); L.new(cr.outputs['Color'], mx.inputs['A'])
    L.new(mx.outputs['Result'], b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = 0.5
    bp = N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = 0.6
    L.new(vo.outputs['Distance'], bp.inputs['Height']); L.new(bp.outputs['Normal'], b.inputs['Normal'])
    try: m.surface_render_method = 'DITHERED'
    except Exception: pass
    try: m.use_backface_culling = False
    except Exception: pass
    return m
FOLIAGE = foliage_mat()
FOLIAGE.use_transparent_shadow = False
LEAF.node_tree.nodes['Principled BSDF'].inputs['Subsurface Weight'].default_value = 0.0
GRASS = simple_mat('DryGrass', (0.46, 0.36, 0.17), 0.8, 0.15, (0.72, 0.62, 0.38), 0.0, obj_coords=False)
gN, gL = GRASS.node_tree.nodes, GRASS.node_tree.links
goi = gN.new('ShaderNodeObjectInfo')
grr = gN.new('ShaderNodeValToRGB'); ge = grr.color_ramp.elements
ge[0].position = 0.0; ge[0].color = (0.32, 0.27, 0.16, 1); ge[1].position = 1.0; ge[1].color = (0.62, 0.55, 0.38, 1)
gL.new(goi.outputs['Random'], grr.inputs['Fac'])
gm = gN.new('ShaderNodeMix'); gm.data_type = 'RGBA'; gm.blend_type = 'MULTIPLY'; gm.inputs['Factor'].default_value = 1.0
gL.new(gN['Principled BSDF'].inputs['Base Color'].links[0].from_socket, gm.inputs['A']); gL.new(grr.outputs['Color'], gm.inputs['B'])
gm2 = gN.new('ShaderNodeMath'); gm2.operation = 'MULTIPLY'
gc = gN.new('ShaderNodeMix'); gc.data_type = 'RGBA'; gc.blend_type = 'MULTIPLY'; gc.inputs['Factor'].default_value = 1.0
gL.new(gm.outputs['Result'], gc.inputs['A']); gc.inputs['B'].default_value = (1.7, 1.7, 1.7, 1)
gL.new(gc.outputs['Result'], gN['Principled BSDF'].inputs['Base Color'])
# olive leaves: silvery underside
lN, lL = LEAF.node_tree.nodes, LEAF.node_tree.links
lgeo = lN.new('ShaderNodeNewGeometry')
lmx = lN.new('ShaderNodeMix'); lmx.data_type = 'RGBA'
lL.new(lgeo.outputs['Backfacing'], lmx.inputs['Factor'])
lL.new(lN['Principled BSDF'].inputs['Base Color'].links[0].from_socket, lmx.inputs['A'])
lmx.inputs['B'].default_value = (0.42, 0.45, 0.36, 1)
lL.new(lmx.outputs['Result'], lN['Principled BSDF'].inputs['Base Color'])
for mm in (LEAF, GRASS):
    mm.node_tree.nodes['Principled BSDF'].inputs['Transmission Weight'].default_value = 0.0

# ------------------------------------------------------------ temple dims
S = 2.3
NX, NY = 6, 13
XC = [(i - (NX - 1) / 2) * S for i in range(NX)]
YC = [(j - (NY - 1) / 2) * S for j in range(NY)]
XO, YO = XC[-1], YC[-1]       # 5.75, 13.8
STEP_H, STEP_D = 0.4, 0.5
TOPX, TOPY = XO + 0.85, YO + 0.85
Z_STY = 3 * STEP_H            # 1.2
R0, R1 = 0.56, 0.45           # column radius bottom / top
NDRUM = 4
DRUM_H = 1.3
Z_CAP = Z_STY + NDRUM * DRUM_H   # 6.4
CAP_H = 0.45
Z_ARC = Z_CAP + CAP_H            # 6.85
ABA = 0.62
ARC_H, FRZ_H, COR_H = 0.9, 0.9, 0.4
Z_FRZ = Z_ARC + ARC_H            # 7.75
Z_COR = Z_FRZ + FRZ_H            # 8.65
Z_ROOF = Z_COR + COR_H           # 9.05
FX, FY = XO + 0.55, YO + 0.55    # frieze outer
CX, CY = XO + 1.0, YO + 0.9      # cornice outer (6.75, 14.7)
SLOPE = math.tan(math.radians(15.5))
def P(x):
    return Z_ROOF + (CX - abs(x)) * SLOPE
RAKE_T = 0.3
TYMP_Y0, TYMP_Y1 = FY, FY - 0.6   # 14.35 .. 13.75 (front: negative)
TILE_Y = TYMP_Y1                  # tiles span |y| <= 13.75

pieces = []   # dict(ob, rest, kind, t0, dur, mode, vec)

def add_piece(ob, kind):
    rest = centered(ob)
    p = dict(ob=ob, rest=rest, kind=kind)
    pieces.append(p)
    return p

# ---- platform (3 layers)
plat = []
for k in range(3):
    hx = TOPX + (2 - k) * STEP_D
    hy = TOPY + (2 - k) * STEP_D
    nbx, nby = (4, 7) if k < 2 else (3, 6)
    xs = np.linspace(-hx, hx, nbx + 1)
    ys = np.linspace(-hy, hy, nby + 1)
    lay = []
    for a in range(nbx):
        for b in range(nby):
            g = 0.006
            mb = MB(); mb.box(xs[a] + g, xs[a + 1] - g, ys[b] + g, ys[b + 1] - g, k * STEP_H, (k + 1) * STEP_H)
            ob = mb.obj(f'plat{k}_{a}_{b}', MARBLE, bevel=0.025)
            p = add_piece(ob, 'plat'); p['layer'] = k; p['ab'] = (a, b, nbx, nby)
            lay.append(p)
    plat.append(lay)

# ---- columns
NSEG = 96
NFL = 20
def flute_r(theta, R):
    fr = (theta * NFL / (2 * math.pi)) % 1.0
    return R * (1 - 0.055 * math.sin(math.pi * fr) ** 0.6)

def drum_mesh(name, za, zb, Ra, Rb):
    v = []; f = []
    nring = 3
    for r in range(nring + 1):
        z = za + (zb - za) * r / nring
        R = Ra + (Rb - Ra) * r / nring
        for i in range(NSEG):
            th = 2 * math.pi * i / NSEG
            rr = flute_r(th, R)
            v.append((rr * math.cos(th), rr * math.sin(th), z))
    for r in range(nring):
        for i in range(NSEG):
            j = (i + 1) % NSEG
            f.append((r * NSEG + i, r * NSEG + j, (r + 1) * NSEG + j, (r + 1) * NSEG + i))
    f.append(tuple(reversed(range(NSEG))))
    f.append(tuple(nring * NSEG + i for i in range(NSEG)))
    return mesh_obj(name, v, f, MARBLE, smooth=True)

def capital_mesh(name, z0):
    # echinus (revolved) + abacus box
    v = []; f = []
    prof = []
    n = 8
    for k in range(n + 1):
        u = k / n
        z = z0 + 0.05 + u * 0.26
        r = R1 + (ABA - 0.04 - R1) * (math.sin(u * math.pi / 2) ** 1.6)
        prof.append((r, z))
    prof = [(R1 + 0.01, z0), (R1 + 0.01, z0 + 0.05)] + prof[1:]
    nseg = 64
    for (r, z) in prof:
        for i in range(nseg):
            th = 2 * math.pi * i / nseg
            v.append((r * math.cos(th), r * math.sin(th), z))
    for a in range(len(prof) - 1):
        for i in range(nseg):
            j = (i + 1) % nseg
            f.append((a * nseg + i, a * nseg + j, (a + 1) * nseg + j, (a + 1) * nseg + i))
    f.append(tuple(reversed(range(nseg))))
    top = len(prof) - 1
    f.append(tuple(top * nseg + i for i in range(nseg)))
    zt = prof[-1][1]
    bv, bf = box_vf(-ABA, ABA, -ABA, ABA, zt, z0 + CAP_H, len(v))
    v += bv; f += bf
    ob = mesh_obj(name, v, f, MARBLE, smooth=True)
    return ob

cols = []
for i, x in enumerate(XC):
    for j, y in enumerate(YC):
        if not (i in (0, NX - 1) or j in (0, NY - 1)):
            continue
        segs = []
        for d in range(NDRUM):
            za = Z_STY + d * DRUM_H
            Ra = R0 + (R1 - R0) * d / NDRUM
            Rb = R0 + (R1 - R0) * (d + 1) / NDRUM
            ob = drum_mesh(f'drum_{i}_{j}_{d}', za, za + DRUM_H - 0.004, Ra, Rb)
            ob.data.transform(__import__('mathutils').Matrix.Translation((x, y, 0)))
            segs.append(add_piece(ob, 'drum'))
        ob = capital_mesh(f'cap_{i}_{j}', Z_CAP)
        ob.data.transform(__import__('mathutils').Matrix.Translation((x, y, 0)))
        segs.append(add_piece(ob, 'cap'))
        cols.append(dict(x=x, y=y, segs=segs))

# ---- entablature: generic band builder along sides
def side_frame(side):
    """returns function mapping (u along, n outward, z) -> world, and dir vector"""
    if side == '+x': return (lambda u, n, z: (n, u, z)), Vector((1, 0, 0))
    if side == '-x': return (lambda u, n, z: (-n, u, z)), Vector((-1, 0, 0))
    if side == '+y': return (lambda u, n, z: (u, n, z)), Vector((0, 1, 0))
    if side == '-y': return (lambda u, n, z: (u, -n, z)), Vector((0, -1, 0))

def band_box(mb, side, u0, u1, n0, n1, z0, z1):
    fn, _ = side_frame(side)
    a = fn(u0, n0, z0); b = fn(u1, n1, z1)
    mb.box(min(a[0], b[0]), max(a[0], b[0]), min(a[1], b[1]), max(a[1], b[1]), z0, z1)

ent = {'arc': [], 'frz': [], 'cor': [], 'tymp': [], 'rake': []}
g = 0.004
# architrave
ARC_IN = XO - ABA  # inner face offset relative: band n in [XO-ABA, XO+ABA]
for side in ('+x', '-x'):
    edges = [-(YO + ABA)] + [(YC[j] + YC[j + 1]) / 2 for j in range(NY - 1)] + [YO + ABA]
    for k in range(len(edges) - 1):
        mb = MB(); band_box(mb, side, edges[k] + g, edges[k + 1] - g, XO - ABA, XO + ABA, Z_ARC, Z_FRZ - 0.003)
        p = add_piece(mb.obj(f'arc{side}{k}', MARBLE, bevel=0.015), 'arc'); p['side'] = side; ent['arc'].append(p)
for side in ('+y', '-y'):
    edges = list(np.linspace(-(XO - ABA), XO - ABA, 6))
    for k in range(len(edges) - 1):
        mb = MB(); band_box(mb, side, edges[k] + g, edges[k + 1] - g, YO - ABA, YO + ABA, Z_ARC, Z_FRZ - 0.003)
        p = add_piece(mb.obj(f'arc{side}{k}', MARBLE, bevel=0.015), 'arc'); p['side'] = side; ent['arc'].append(p)

# frieze: triglyph + metope pieces
TRI_W = 0.62
def frieze_side(side, centers, umin, umax, nout, nin):
    segs = []
    for c in centers:
        segs.append(('t', max(umin, c - TRI_W / 2), min(umax, c + TRI_W / 2), c))
    segs.sort(key=lambda s: s[1])
    full = []
    cur = umin
    for s in segs:
        if s[1] > cur + 1e-6:
            full.append(('m', cur, s[1], None))
        full.append(s)
        cur = s[2]
    if cur < umax - 1e-6:
        full.append(('m', cur, umax, None))
    out = []
    for k, (typ, u0, u1, c) in enumerate(full):
        mb = MB()
        if typ == 't':
            band_box(mb, side, u0 + g, u1 - g, nin, nout, Z_FRZ, Z_COR - 0.003)
            # three vertical bars (glyphs) + small band on top
            w = 0.62 / 6
            for b in range(3):
                uc = c - 0.62 / 2 + w * (1 + 2 * b)
                uc = min(max(uc, u0 + w / 2 + 0.02), u1 - w / 2 - 0.02)
                band_box(mb, side, uc - w * 0.42, uc + w * 0.42, nout, nout + 0.045, Z_FRZ + 0.02, Z_COR - 0.12)
            band_box(mb, side, u0 + g, u1 - g, nout, nout + 0.03, Z_COR - 0.1, Z_COR - 0.003)
        else:
            band_box(mb, side, u0 + g, u1 - g, nin, nout - 0.06, Z_FRZ, Z_COR - 0.003)
            band_box(mb, side, u0 + g, u1 - g, nout - 0.06, nout, Z_COR - 0.11, Z_COR - 0.003)  # metope crown moulding
        p = add_piece(mb.obj(f'frz{side}{k}', MARBLE, bevel=0.008), 'frz'); p['side'] = side
        out.append(p)
    return out

for side in ('+x', '-x'):
    cen = sorted(YC + [(YC[j] + YC[j + 1]) / 2 for j in range(NY - 1)])
    cen[0] = -FY + TRI_W / 2; cen[-1] = FY - TRI_W / 2      # corner triglyphs flush
    ent['frz'] += frieze_side(side, cen, -FY, FY, FX, FX - 1.0)
for side in ('+y', '-y'):
    cen = [c for c in sorted(XC + [(XC[i] + XC[i + 1]) / 2 for i in range(NX - 1)]) if abs(c) < XO - 0.5]
    ent['frz'] += frieze_side(side, cen, -(FX - 1.0), FX - 1.0, FY, FY - 1.0)

# cornice (geison) ring
for side in ('+x', '-x'):
    edges = list(np.linspace(-CY, CY, 7))
    for k in range(6):
        mb = MB()
        band_box(mb, side, edges[k] + g, edges[k + 1] - g, FX - 1.0, CX, Z_COR, Z_ROOF - 0.12)
        band_box(mb, side, edges[k] + g, edges[k + 1] - g, FX - 1.0, CX - 0.06, Z_ROOF - 0.12, Z_ROOF)
        # mutules hint: drip band underside
        p = add_piece(mb.obj(f'cor{side}{k}', MARBLE, bevel=0.01), 'cor'); p['side'] = side; ent['cor'].append(p)
for side in ('+y', '-y'):
    edges = list(np.linspace(-(FX - 1.0), FX - 1.0, 3))
    for k in range(2):
        mb = MB()
        band_box(mb, side, edges[k] + g, edges[k + 1] - g, FY - 1.0, CY, Z_COR, Z_ROOF - 0.12)
        band_box(mb, side, edges[k] + g, edges[k + 1] - g, FY - 1.0, CY - 0.06, Z_ROOF - 0.12, Z_ROOF)
        p = add_piece(mb.obj(f'cor{side}{k}', MARBLE, bevel=0.01), 'cor'); p['side'] = side; ent['cor'].append(p)

# pediments
XT = CX - RAKE_T / SLOPE   # tympanum half width at base
for sgn, side in ((-1, '-y'), (1, '+y')):
    ya, yb = sorted((sgn * TYMP_Y0, sgn * TYMP_Y1))
    cuts = [-XT, -2.1, 2.1, XT]
    for k in range(3):
        xa, xb = cuts[k] + g, cuts[k + 1] - g
        poly = [(xa, Z_ROOF), (xb, Z_ROOF)]
        def top(x): return P(x) - RAKE_T - 0.004
        if xa < 0 < xb:
            poly += [(xb, top(xb)), (0, top(0)), (xa, top(xa))]
        else:
            poly += [(xb, top(xb)), (xa, top(xa))]
        mb = MB(); mb.prism(poly, ya, yb)
        p = add_piece(mb.obj(f'tymp{side}{k}', MARBLE), 'tymp'); p['side'] = side; ent['tymp'].append(p)
    ya, yb = sorted((sgn * CY, sgn * TILE_Y))
    for lr in (-1, 1):
        # raking cornice: quad in xz
        if lr < 0:
            poly = [(-CX, Z_ROOF), (-XT, Z_ROOF), (-0.003, P(0) - RAKE_T), (-0.003, P(0))]
        else:
            poly = [(XT, Z_ROOF), (CX, Z_ROOF), (0.003, P(0)), (0.003, P(0) - RAKE_T)]
        mb = MB(); mb.prism(poly, ya, yb)
        p = add_piece(mb.obj(f'rake{side}{lr}', MARBLE, bevel=0.01), 'rake'); p['side'] = side; ent['rake'].append(p)

# ---- roof tiles
NROW = 8
NSEGY = 3
tiles = []
cover_r = 0.085
pitch = 0.46
ysegs = np.linspace(-TILE_Y, TILE_Y, NSEGY + 1)
for lr in (-1, 1):
    for r in range(NROW):
        xa = CX - r * CX / NROW
        xb = CX - (r + 1) * CX / NROW
        for sgi in range(NSEGY):
            y0, y1 = ysegs[sgi] + 0.002, ysegs[sgi + 1] - 0.002
            v = []; f = []
            # pan slab: under surface = P, thickness 0.07 (plus slight step at lower edge)
            xo, xi = xa - 0.002, xb + 0.002
            if r == NROW - 1: xi = 0.0015
            th = 0.07
            poly = [(xo, P(xo)), (xi, P(xi)), (xi, P(xi) + th), (xo, P(xo) + th + 0.03)]
            if lr < 0: poly = [(-px, pz) for px, pz in reversed(poly)]
            mb = MB(); mb.prism(poly, y0, y1)
            # cover tiles: half cylinders along slope
            ny = int((y1 - y0) / pitch)
            ystart = y0 + ((y1 - y0) - (ny - 1) * pitch) / 2
            nseg = 8
            for t in range(ny):
                yc = ystart + t * pitch
                o = len(mb.v)
                for end, xx in enumerate((xo, xi)):
                    zz = P(xx) + th + (0.03 if end == 0 else 0)
                    for s_ in range(nseg + 1):
                        a = math.pi * s_ / nseg
                        mb.v.append((lr * xx, yc + cover_r * math.cos(a), zz + cover_r * math.sin(a) * 0.95))
                for s_ in range(nseg):
                    a0, a1 = o + s_, o + s_ + 1
                    b0, b1 = o + nseg + 1 + s_, o + nseg + 2 + s_
                    mb.f.append((a0, a1, b1, b0) if lr > 0 else (a0, b0, b1, a1))
                mb.f.append(tuple(o + i for i in range(nseg + 1)) if lr < 0 else tuple(o + i for i in reversed(range(nseg + 1))))
                mb.f.append(tuple(o + nseg + 1 + i for i in reversed(range(nseg + 1))) if lr < 0 else tuple(o + nseg + 1 + i for i in range(nseg + 1)))
            ob = mb.obj(f'tile{lr}_{r}_{sgi}', TERRA, smooth=True)
            p = add_piece(ob, 'tile'); p['row'] = r; p['lr'] = lr; p['seg'] = sgi
            tiles.append(p)
ridge = []
for sgi in range(NSEGY):
    y0, y1 = ysegs[sgi] + 0.002, ysegs[sgi + 1] - 0.002
    zb = P(0) + 0.07 + cover_r + 0.002
    poly = [(-0.22, zb), (0.22, zb), (0.22, zb + 0.08), (0.12, zb + 0.2), (-0.12, zb + 0.2), (-0.22, zb + 0.08)]
    mb = MB(); mb.prism(poly, y0, y1)
    p = add_piece(mb.obj(f'ridge{sgi}', TERRA, smooth=False), 'ridge'); p['seg'] = sgi
    ridge.append(p)

# ------------------------------------------------------------ schedule
def ease_out(u):
    return 1 - (1 - u) ** 3

cam_target = Vector((2.6, 0.5, 4.0))
cam_dir = Vector((-0.50, -0.86, 0.0)).normalized()
right = Vector((-cam_dir.y, cam_dir.x, 0)) * -1  # screen right
right = Vector((cam_dir.y * -1, cam_dir.x, 0))
# screen right = cross(forward, up); forward = -cam_dir
fwd = -cam_dir
right = Vector((fwd.y, -fwd.x, 0)).normalized()

# platform: layer by layer, one by one
order = []
for k in range(3):
    lay = plat[k]
    lay.sort(key=lambda p: (-(p['rest'].y), p['rest'].x * (1 if (int(p['rest'].y) % 2) else -1)))
    order += lay
n = len(order)
for idx, p in enumerate(order):
    land = 1.95 + idx * (3.95 - 1.95) / (n - 1)
    p['dur'] = 0.6
    p['t0'] = land - p['dur']
    c = p['rest']
    a, b, nbx, nby = p['ab']
    # outward horizontal direction from nearest edge
    ox = (a - (nbx - 1) / 2) / max(1, (nbx - 1) / 2)
    oy = (b - (nby - 1) / 2) / max(1, (nby - 1) / 2)
    d = Vector((ox * 1.0, oy * 0.5, 0))
    if d.length < 0.2: d = Vector((random.choice((-1, 1)), 0.3, 0))
    d.normalize()
    p['mode'] = 'arc'
    p['vec'] = d * 22 + Vector((0, 0, 34))

# columns: left to right, drums drop from above with settle bounce
cols.sort(key=lambda c: c['x'] * right.x + c['y'] * right.y)
for ci, c in enumerate(cols):
    c0 = 4.0 + ci * (6.85 - 4.0) / (len(cols) - 1)
    for si, p in enumerate(c['segs']):
        p['t0'] = c0 + si * 0.16
        p['dur'] = 0.42
        p['mode'] = 'drop'
        p['vec'] = Vector((0, 0, 14))
        p['bounce'] = 0.02 if si < NDRUM else 0.015

def slide_vec(side, dist):
    return {'+x': Vector((dist, 0, 0)), '-x': Vector((-dist, 0, 0)), '+y': Vector((0, dist, 0)), '-y': Vector((0, -dist, 0))}[side]

def angle_key(p):
    # sweep around the building, starting at front-left (camera side)
    c = p['rest']
    return (math.atan2(c.y, c.x) + math.pi * 0.75) % (2 * math.pi)

def schedule(lst, ta, tb, dur, dist, extra_up=0.0):
    lst.sort(key=angle_key)
    for i, p in enumerate(lst):
        land = ta + i * (tb - ta) / max(1, len(lst) - 1)
        p['t0'] = land - dur; p['dur'] = dur
        p['mode'] = 'line'
        p['vec'] = slide_vec(p['side'], dist) + Vector((0, 0, extra_up))

schedule(ent['arc'], 8.35, 9.35, 0.55, 40)
schedule(ent['frz'], 8.75, 9.95, 0.55, 40)
schedule(ent['cor'], 10.1, 10.45, 0.5, 40)
schedule(ent['tymp'], 10.45, 10.7, 0.5, 40)
schedule(ent['rake'], 10.75, 10.95, 0.5, 40)

for p in tiles:
    p['dur'] = 0.45
    p['t0'] = 11.0 + p['row'] * 0.19 + p['seg'] * 0.07 + (0.03 if p['lr'] > 0 else 0)
    p['mode'] = 'drop'
    p['vec'] = Vector((0, 0, 9))
    p['bounce'] = 0.0
for p in ridge:
    p['dur'] = 0.45
    p['t0'] = 12.45 + p['seg'] * 0.07
    p['mode'] = 'drop'
    p['vec'] = Vector((0, 0, 8))
    p['bounce'] = 0.0

def offset_at(p, t):
    """offset from rest at time t (seconds)"""
    t0, dur = p['t0'], p['dur']
    if t <= t0:
        return Vector(p['vec']), False
    u = (t - t0) / dur
    b = p.get('bounce', 0.0)
    if p['mode'] == 'drop' and b > 0:
        # 85% of time: ease-out descent; rest: small settle bump
        if u < 0.85:
            return Vector(p['vec']) * (1 - ease_out(u / 0.85)), True
        if u < 1.0:
            w = (u - 0.85) / 0.15
            return Vector((0, 0, b * math.sin(math.pi * w))), True
        return Vector((0, 0, 0)), True
    if u >= 1:
        return Vector((0, 0, 0)), True
    if p['mode'] == 'arc':
        v = Vector(p['vec'])
        return Vector((v.x * (1 - u) ** 6, v.y * (1 - u) ** 6, v.z * (1 - u) ** 3)), True
    return Vector(p['vec']) * (1 - ease_out(u)), True

def land_time(p):
    b = p.get('bounce', 0.0)
    return p['t0'] + p['dur'] * (0.85 if (p['mode'] == 'drop' and b > 0) else 1.0)

# keyframes
for p in pieces:
    ob = p['ob']
    f0 = int(math.floor(t2f(p['t0'])))
    f1 = int(math.ceil(t2f(p['t0'] + p['dur']))) + 1
    ob.hide_render = True; ob.hide_viewport = False
    ob.keyframe_insert('hide_render', frame=1)
    ob.hide_render = False
    ob.keyframe_insert('hide_render', frame=f0)
    for fr in range(f0, f1 + 1):
        t = (fr - 1) / FPS
        off, _ = offset_at(p, t)
        ob.location = p['rest'] + off
        ob.keyframe_insert('location', frame=fr)
    ad = ob.animation_data
    # constant/linear interpolation for sampled keys
for p in pieces:
    ad = p['ob'].animation_data
    if ad and ad.action:
        try:
            fcs = ad.action.fcurves
        except AttributeError:
            fcs = [fc for layer in ad.action.layers for strip in layer.strips for cb in strip.channelbags for fc in cb.fcurves]
        for fc in fcs:
            for kp in fc.keyframe_points:
                kp.interpolation = 'CONSTANT' if fc.data_path == 'hide_render' else 'LINEAR'

# ------------------------------------------------------------ collision check (AABB, all pieces, every frame)
def local_bounds(ob):
    co = np.array([v.co[:] for v in ob.data.vertices])
    return co.min(0), co.max(0)
LB = [local_bounds(p['ob']) for p in pieces]
rest = np.array([p['rest'][:] for p in pieces])
issues = []
for fr in range(1, NF + 1, 1):
    t = (fr - 1) / FPS
    pos = []; vis = []
    for p in pieces:
        off, v = offset_at(p, t)
        pos.append((p['rest'] + off)[:]); vis.append(v)
    pos = np.array(pos); vis = np.array(vis)
    mn = pos + np.array([b[0] for b in LB]); mx = pos + np.array([b[1] for b in LB])
    idx = np.where(vis)[0]
    if len(idx) < 2: continue
    A0 = mn[idx]; A1 = mx[idx]
    tol = 0.003
    ov = np.all((A0[:, None, :] < A1[None, :, :] - tol) & (A1[:, None, :] > A0[None, :, :] + tol), axis=2)
    np.fill_diagonal(ov, False)
    ii, jj = np.where(np.triu(ov))
    for a, b in zip(ii, jj):
        pa, pb = pieces[idx[a]], pieces[idx[b]]
        # ignore column-drum vs own capital AABB (round in square) not needed: same column stacks vertical only
        issues.append((fr, pa['ob'].name, pb['ob'].name))
pairs = {}
for fr, a, b in issues:
    pairs.setdefault((a, b), []).append(fr)
print('COLLISION PAIRS', len(pairs))
for k, v in list(pairs.items())[:60]:
    print(k, v[0], v[-1])
# also: every piece must have landed and be supported: check final z vs piece below
print('pieces', len(pieces), 'last landing', max(land_time(p) for p in pieces))

# events for audio
ev = []
for p in pieces:
    ev.append(dict(t=land_time(p), kind=p['kind'], x=float((p['rest'] - cam_target).dot(right))))
json.dump(ev, open(OUT + 'events.json', 'w'))

# ------------------------------------------------------------ terrain
def vnoise(x, y, seed):
    r = np.random.default_rng(seed)
    perm = r.random((256, 256))
    xi = np.floor(x).astype(int); yi = np.floor(y).astype(int)
    xf = x - xi; yf = y - yi
    u = xf * xf * (3 - 2 * xf); v = yf * yf * (3 - 2 * yf)
    def h(a, b): return perm[a % 256, b % 256]
    return (h(xi, yi) * (1 - u) * (1 - v) + h(xi + 1, yi) * u * (1 - v) + h(xi, yi + 1) * (1 - u) * v + h(xi + 1, yi + 1) * u * v) * 2 - 1

def fbm(x, y, oct=5, seed=1):
    s = 0; a = 1; f = 1; tot = 0
    for o in range(oct):
        s += a * vnoise(x * f, y * f, seed + o); tot += a; a *= 0.5; f *= 2.03
    return s / tot

def smooth(e0, e1, x):
    t = np.clip((x - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t)

GX0, GX1, GY0, GY1, RES = -110, 200, -130, 230, 1.2
nx = int((GX1 - GX0) / RES) + 1; ny = int((GY1 - GY0) / RES) + 1
X, Y = np.meshgrid(np.linspace(GX0, GX1, nx), np.linspace(GY0, GY1, ny), indexing='ij')
hc = np.array([-14.0, -22.0])
R = np.hypot((X - hc[0]) / 1.0, (Y - hc[1]) / 1.15)
# rect distance from temple footprint
bx, by = TOPX + 2 * STEP_D, TOPY + 2 * STEP_D
dr = np.hypot(np.maximum(np.abs(X) - bx, 0), np.maximum(np.abs(Y) - by, 0))
flat = smooth(1.5, 9.0, dr)
und = fbm(X / 16, Y / 16, 4, 3) * 1.5 + fbm(X / 5, Y / 5, 3, 9) * 0.25
drop = -58 * smooth(48, 125, R) ** 1.25
rough = fbm(X / 22, Y / 22, 5, 21) * (2 + 9 * smooth(45, 120, R))
H = und * flat + drop + rough * smooth(40, 70, R)
H = np.where(dr <= 0.8, np.minimum(H, -0.02), H)
H = np.where(dr <= 0.8, -0.02 + 0 * H, H)
verts = np.stack([X, Y, H], -1).reshape(-1, 3)
faces = []
idg = np.arange(nx * ny).reshape(nx, ny)
a = idg[:-1, :-1].ravel(); b = idg[1:, :-1].ravel(); c = idg[1:, 1:].ravel(); d = idg[:-1, 1:].ravel()
faces = np.stack([a, b, c, d], -1)
me = bpy.data.meshes.new('terrain')
me.vertices.add(len(verts)); me.vertices.foreach_set('co', verts.ravel())
me.loops.add(faces.size); me.loops.foreach_set('vertex_index', faces.ravel())
me.polygons.add(len(faces)); me.polygons.foreach_set('loop_start', np.arange(0, faces.size, 4));
me.update(); me.validate()
me.shade_smooth()
terrain = bpy.data.objects.new('terrain', me); link(terrain)
# terrain material: soil, dry grass, crisp limestone patches
m, N, L = new_mat('Ground')
b = N['Principled BSDF']
tc = N.new('ShaderNodeTexCoord')
geo = N.new('ShaderNodeNewGeometry')
sep = N.new('ShaderNodeSeparateXYZ'); L.new(geo.outputs['Normal'], sep.inputs[0])
def gnoise(scale, detail=8, rough=0.55):
    n_ = N.new('ShaderNodeTexNoise'); n_.inputs['Scale'].default_value = scale
    n_.inputs['Detail'].default_value = detail; n_.inputs['Roughness'].default_value = rough
    L.new(tc.outputs['Object'], n_.inputs['Vector']); return n_
def ramp(src, p0, c0, p1, c1):
    r = N.new('ShaderNodeValToRGB'); e = r.color_ramp.elements
    e[0].position = p0; e[0].color = (*c0, 1); e[1].position = p1; e[1].color = (*c1, 1)
    L.new(src, r.inputs['Fac']); return r
def mixc(fac, A, B):
    mm = N.new('ShaderNodeMix'); mm.data_type = 'RGBA'
    L.new(fac, mm.inputs['Factor']); L.new(A, mm.inputs['A']); L.new(B, mm.inputs['B']); return mm
n_soil = gnoise(0.9, 10, 0.6)
soil = ramp(n_soil.outputs['Fac'], 0.3, (0.13, 0.08, 0.045), 0.7, (0.27, 0.18, 0.10))
n_gr = gnoise(0.11, 6, 0.6)
grc = ramp(gnoise(2.5, 6).outputs['Fac'], 0.3, (0.30, 0.22, 0.09), 0.75, (0.52, 0.41, 0.19))
grm = ramp(n_gr.outputs['Fac'], 0.38, (0, 0, 0), 0.55, (1, 1, 1))
c1 = mixc(grm.outputs['Color'], soil.outputs['Color'], grc.outputs['Color'])
# limestone: crisp-edged patches, more on slopes
n_ls = gnoise(0.07, 7, 0.62)
slope = N.new('ShaderNodeMath'); slope.operation = 'MULTIPLY_ADD'; slope.inputs[1].default_value = -0.9; slope.inputs[2].default_value = 0.9
L.new(sep.outputs['Z'], slope.inputs[0])
lsv = N.new('ShaderNodeMath'); lsv.operation = 'ADD'; L.new(n_ls.outputs['Fac'], lsv.inputs[0]); L.new(slope.outputs[0], lsv.inputs[1])
lsm = ramp(lsv.outputs[0], 0.635, (0, 0, 0), 0.655, (1, 1, 1))
lsc = ramp(gnoise(1.8, 8).outputs['Fac'], 0.3, (0.32, 0.30, 0.27), 0.7, (0.58, 0.55, 0.49))
c2 = mixc(lsm.outputs['Color'], c1.outputs['Result'], lsc.outputs['Color'])
L.new(c2.outputs['Result'], b.inputs['Base Color'])
b.inputs['Roughness'].default_value = 0.9
n_b = gnoise(4.0, 8)
vor = N.new('ShaderNodeTexVoronoi'); vor.feature = 'DISTANCE_TO_EDGE'; vor.inputs['Scale'].default_value = 1.2
L.new(tc.outputs['Object'], vor.inputs['Vector'])
vr = ramp(vor.outputs['Distance'], 0.0, (0, 0, 0), 0.05, (1, 1, 1))
hb = N.new('ShaderNodeMath'); hb.operation = 'MULTIPLY_ADD'
L.new(lsm.outputs['Color'], hb.inputs[0]); L.new(vr.outputs['Color'], hb.inputs[1]); L.new(n_b.outputs['Fac'], hb.inputs[2])
bp = N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = 0.45; bp.inputs['Distance'].default_value = 0.05
L.new(hb.outputs[0], bp.inputs['Height']); L.new(bp.outputs['Normal'], b.inputs['Normal'])
me.materials.append(m)

# grass density vertex group (flat, near, not under temple)
vg = terrain.vertex_groups.new(name='grass')
nzm = fbm(X / 6, Y / 6, 3, 44)
camxy = np.array([0, 0])
w = flat * (1 - smooth(40, 80, R)) * np.clip(0.55 + nzm * 1.2, 0, 1)
w = w * ((X > -28) & (X < 32) & (Y > -38) & (Y < 28))
w = np.where(dr < 2.0, 0, w).ravel()
for i_, ww in enumerate(w):
    if ww > 0.02:
        vg.add([i_], float(ww), 'REPLACE')

# grass clump instances (several variants, picked randomly)
gcol = bpy.data.collections.new('GrassVariants')
sc.collection.children.link(gcol)
variants = []
for vi in range(14):
    gv = []; gf = []
    for k in range(random.randint(14, 24)):
        ang = random.uniform(0, 2 * math.pi); lean = random.uniform(0.15, 0.6)
        hgt = random.uniform(0.2, 0.7) * (1.3 if vi % 4 == 0 else 1.0); wid = 0.018
        dx, dy = math.cos(ang), math.sin(ang)
        rr = random.uniform(0, 0.3) ** 0.7 * 0.45; pa = random.uniform(0, 2 * math.pi)
        px, py = rr * math.cos(pa), rr * math.sin(pa)
        o = len(gv)
        gv += [(px - dy * wid, py + dx * wid, 0), (px + dy * wid, py - dx * wid, 0),
               (px + dx * lean * hgt, py + dy * lean * hgt, hgt)]
        gf += [(o, o + 1, o + 2)]
    cl = mesh_obj(f'grass_clump{vi}', gv, gf, GRASS, coll=gcol)
    cl.location = (0, 0, -500)
    variants.append(cl)
ps_mod = terrain.modifiers.new('grass', 'PARTICLE_SYSTEM')
pset = terrain.particle_systems[0].settings
pset.type = 'HAIR'; pset.count = 40000; pset.hair_length = 1.0
pset.render_type = 'COLLECTION'; pset.instance_collection = gcol
pset.use_collection_pick_random = True
pset.distribution = 'RAND'
pset.size_random = 0.7
pset.particle_size = 1.0; pset.size_random = 0.6
pset.use_rotations = False
pset.use_advanced_hair = True
terrain.particle_systems[0].vertex_group_density = 'grass'
terrain.show_instancer_for_render = True

# ------------------------------------------------------------ rocks
def rock(name, loc, size, seed):
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=4, radius=1.0)
    r_ = np.random.default_rng(seed)
    sc_ = r_.uniform(0.7, 1.3, 3) * np.array([1, 1, 0.6])
    planes = [Vector(r_.normal(size=3)).normalized() for _ in range(9)]
    cuts = [r_.uniform(0.55, 0.85) for _ in planes]
    for v in bm.verts:
        n_ = v.co.normalized()
        d_ = 1 + 0.18 * vnoise(np.array(n_.x * 2 + seed), np.array(n_.y * 2 + n_.z), seed) + 0.06 * vnoise(np.array(n_.x * 7), np.array(n_.y * 7 + n_.z * 3), seed + 1)
        p_ = n_ * d_
        for pl, cu in zip(planes, cuts):   # chiselled facets
            dd_ = p_.dot(pl)
            if dd_ > cu: p_ = p_ - pl * (dd_ - cu)
        v.co = Vector((p_.x * sc_[0], p_.y * sc_[1], p_.z * sc_[2])) * size
    me_ = bpy.data.meshes.new(name); bm.to_mesh(me_); bm.free()
    me_.shade_smooth(); me_.materials.append(ROCK)
    try: me_.set_sharp_from_angle(angle=math.radians(40))
    except Exception: pass
    ob = bpy.data.objects.new(name, me_); link(ob)
    ob.location = loc; ob.rotation_euler = (0, 0, r_.uniform(0, 6.28))
    return ob

def ground_h(x, y):
    xi = (x - GX0) / RES; yi = (y - GY0) / RES
    i0, j0 = int(xi), int(yi)
    fx, fy = xi - i0, yi - j0
    return (H[i0, j0] * (1 - fx) * (1 - fy) + H[i0 + 1, j0] * fx * (1 - fy) + H[i0, j0 + 1] * (1 - fx) * fy + H[i0 + 1, j0 + 1] * fx * fy)

def clear_of_temple(x, y, m_):
    return abs(x) > bx + m_ or abs(y) > by + m_

rk_spots = []
tries = 0
while len(rk_spots) < 46 and tries < 4000:
    tries += 1
    x = random.uniform(-24, 30); y = random.uniform(-32, 26)
    if not clear_of_temple(x, y, 6): continue
    if any(math.hypot(x - a, y - b) < 2.5 for a, b in rk_spots): continue
    rk_spots.append((x, y))
for k, (x, y) in enumerate(rk_spots):
    s_ = random.uniform(0.4, 1.2) * (1.7 if random.random() < 0.2 else 1)
    rock(f'rock{k}', (x, y, ground_h(x, y) - 0.35 * s_), s_, k + 100)

# limestone outcrops (large, half buried, flattened)
oc = 0; tries = 0
while oc < 9 and tries < 3000:
    tries += 1
    x = random.uniform(-24, 28); y = random.uniform(-34, 24)
    if not clear_of_temple(x, y, 7): continue
    if any(math.hypot(x - a_, y - b_) < 5 for a_, b_ in rk_spots): continue
    if math.hypot(x + 17, y + 22) < 4 or math.hypot(x + 8.5, y + 28.5) < 4: continue
    rk_spots.append((x, y))
    s_ = random.uniform(1.6, 3.0)
    ob = rock(f'outcrop{oc}', (x, y, ground_h(x, y) - 0.55 * s_ * 0.6), s_, 900 + oc)
    ob.scale = (1.4, 1.0, 0.55)
    oc += 1
# pebbles via particles
pb_v = []; pb_f = []
bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=1, radius=0.1)
for vv in bm.verts: vv.co = Vector((vv.co.x * random.uniform(0.8, 1.3), vv.co.y * random.uniform(0.8, 1.3), vv.co.z * 0.55))
pme = bpy.data.meshes.new('pebble'); bm.to_mesh(pme); bm.free(); pme.materials.append(ROCK)
pebble = bpy.data.objects.new('pebble', pme); link(pebble); pebble.location = (0, 0, -520)
terrain.modifiers.new('pebbles', 'PARTICLE_SYSTEM')
pps = terrain.particle_systems[-1]
pst = pps.settings
pst.type = 'HAIR'; pst.count = 2500; pst.hair_length = 0.1
pst.render_type = 'OBJECT'; pst.instance_object = pebble
pst.particle_size = 1.0; pst.size_random = 0.85; pst.use_rotations = False
pst.use_advanced_hair = True
pps.vertex_group_density = 'grass'
pps.seed = 11

# ------------------------------------------------------------ olive trees
def olive(name, loc, scale, seed):
    r_ = random.Random(seed)
    # trunk: a few tapered twisted segments
    pts = [Vector((0, 0, 0))]
    d = Vector((r_.uniform(-0.3, 0.3), r_.uniform(-0.3, 0.3), 1)).normalized()
    for k in range(5):
        d = (d + Vector((r_.uniform(-0.35, 0.35), r_.uniform(-0.35, 0.35), 0.15))).normalized()
        pts.append(pts[-1] + d * 0.55 * scale)
    v = []; f = []; nseg = 10
    for k, pnt in enumerate(pts):
        rad = (0.32 - 0.045 * k) * scale
        for i in range(nseg):
            a = 2 * math.pi * i / nseg
            wob = 1 + 0.18 * math.sin(3 * a + k)
            v.append((pnt.x + rad * wob * math.cos(a), pnt.y + rad * wob * math.sin(a), pnt.z))
    for k in range(len(pts) - 1):
        for i in range(nseg):
            j = (i + 1) % nseg
            f.append((k * nseg + i, k * nseg + j, (k + 1) * nseg + j, (k + 1) * nseg + i))
    trunk = mesh_obj(name + '_trunk', v, f, BARK, smooth=True)
    trunk.location = loc
    # branches + canopy clusters
    top = pts[-1]
    leafv = [(0, 0, 0), (0.05, 0.018, 0.003), (0.13, 0.012, 0.006), (0.17, 0, 0.008), (0.13, -0.012, 0.006), (0.05, -0.018, 0.003)]
    leaf = bpy.data.objects.get('leaf_inst') or mesh_obj('leaf_inst', leafv, [(0, 1, 2, 3, 4, 5)], LEAF)
    leaf.location = (0, 0, -510)
    centers = []
    for k in range(11):
        az_ = 2 * math.pi * k / 11 + r_.uniform(-0.3, 0.3)
        rad_ = r_.uniform(0.5, 1.7) * scale
        c = top + Vector((math.cos(az_) * rad_, math.sin(az_) * rad_, r_.uniform(-0.2, 1.3) * scale - 0.25 * rad_))
        centers.append(c)
    # branches to the 5 main clusters
    bv = []; bf = []
    for k, c in enumerate(centers[:6]):
        p0 = top - Vector((0, 0, 0.3 * scale)); p1 = c
        dirv = (p1 - p0)
        nring = 6; o = len(bv)
        mid = (p0 + p1) / 2 + Vector((r_.uniform(-0.3, 0.3), r_.uniform(-0.3, 0.3), 0.2)) * scale
        for j in range(4):
            u_ = j / 3
            pc_ = (1 - u_) ** 2 * p0 + 2 * (1 - u_) * u_ * mid + u_ * u_ * p1
            rr_ = (0.13 * (1 - u_) + 0.03 * u_) * scale
            tan_ = dirv.normalized(); ax1 = tan_.orthogonal().normalized(); ax2 = tan_.cross(ax1)
            for i in range(nring):
                an = 2 * math.pi * i / nring
                bv.append(tuple(pc_ + (ax1 * math.cos(an) + ax2 * math.sin(an)) * rr_))
        for j in range(3):
            for i in range(nring):
                i2 = (i + 1) % nring
                bf.append((o + j * nring + i, o + j * nring + i2, o + (j + 1) * nring + i2, o + (j + 1) * nring + i))
    br = mesh_obj(name + '_branches', bv, bf, BARK, smooth=True); br.location = loc
    for k, c in enumerate(centers):
        bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=3, radius=r_.uniform(0.75, 1.15) * scale)
        for vv in bm.verts:
            nn = vv.co.normalized()
            dd = 1 + 0.35 * float(vnoise(np.array(nn.x * 2.2 + k * 7 + seed), np.array(nn.y * 2.2 + nn.z * 1.7), seed + k))
            vv.co = vv.co * dd
            vv.co.z *= 0.7
        me_ = bpy.data.meshes.new(f'{name}_c{k}'); bm.to_mesh(me_); bm.free()
        me_.materials.append(FOLIAGE)
        me_.shade_smooth()
        for sh, shs in enumerate((1.0, 0.82)):
            ob = bpy.data.objects.new(f'{name}_c{k}_{sh}', me_); link(ob)
            ob.location = Vector(loc) + c; ob.scale = (shs, shs, shs)
            ob.rotation_euler = (r_.uniform(0, 3), r_.uniform(0, 3), r_.uniform(0, 3))
        inner = bpy.data.objects.new(f'{name}_ci{k}', me_.copy()); link(inner)
        inner.location = ob.location; inner.scale = (0.5, 0.5, 0.5)
        inner.data.materials[0] = LEAF_IN

for k, (x, y, s_) in enumerate([(-17, -22, 1.0), (-8.5, -28.5, 0.8), (-13, 12, 1.2), (15, -9, 1.1), (21, 13, 1.0)]):
    olive(f'olive{k}', (x, y, ground_h(x, y) - 0.1), s_, k + 50)

# ------------------------------------------------------------ sea & islands with distance haze
def haze_mat(name, base_col, rough, haze_dist, glossy=False, haze_max=0.8, colfn=None):
    m, N, L = new_mat(name)
    b = N['Principled BSDF']
    b.inputs['Base Color'].default_value = (*base_col, 1)
    b.inputs['Roughness'].default_value = rough
    if colfn:
        colfn(N, L, b)
    if glossy:
        tc = N.new('ShaderNodeTexCoord')
        mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1, 3.0, 1)
        L.new(tc.outputs['Object'], mp.inputs['Vector'])
        nz = N.new('ShaderNodeTexNoise'); nz.noise_dimensions = '4D'; nz.name = 'Waves1'
        nz.inputs['Scale'].default_value = 0.09; nz.inputs['Detail'].default_value = 6
        L.new(mp.outputs[0], nz.inputs['Vector'])
        mp2 = N.new('ShaderNodeMapping'); mp2.inputs['Scale'].default_value = (1, 2.0, 1)
        mp2.inputs['Rotation'].default_value = (0, 0, 0.6)
        L.new(tc.outputs['Object'], mp2.inputs['Vector'])
        nz2 = N.new('ShaderNodeTexNoise'); nz2.noise_dimensions = '4D'; nz2.name = 'Waves2'
        nz2.inputs['Scale'].default_value = 0.5; nz2.inputs['Detail'].default_value = 4
        L.new(mp2.outputs[0], nz2.inputs['Vector'])
        ad = N.new('ShaderNodeMath'); ad.operation = 'MULTIPLY_ADD'; ad.inputs[1].default_value = 0.35
        L.new(nz2.outputs['Fac'], ad.inputs[0]); L.new(nz.outputs['Fac'], ad.inputs[2])
        bp = N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = 0.4
        L.new(ad.outputs[0], bp.inputs['Height']); L.new(bp.outputs['Normal'], b.inputs['Normal'])
        for nn in (nz, nz2):
            nn.inputs['W'].default_value = 0.0; nn.inputs['W'].keyframe_insert('default_value', frame=1)
            nn.inputs['W'].default_value = 2.2; nn.inputs['W'].keyframe_insert('default_value', frame=NF)
        for fc in m.node_tree.animation_data.action.fcurves if hasattr(m.node_tree.animation_data.action, 'fcurves') else []:
            for kp in fc.keyframe_points: kp.interpolation = 'LINEAR'
    cd = N.new('ShaderNodeCameraData')
    mr = N.new('ShaderNodeMath'); mr.operation = 'DIVIDE'; mr.inputs[1].default_value = haze_dist
    L.new(cd.outputs['View Distance'], mr.inputs[0])
    ex = N.new('ShaderNodeMath'); ex.operation = 'MULTIPLY'; ex.inputs[1].default_value = -1
    L.new(mr.outputs[0], ex.inputs[0])
    ex2 = N.new('ShaderNodeMath'); ex2.operation = 'EXPONENT'; L.new(ex.outputs[0], ex2.inputs[0])
    inv = N.new('ShaderNodeMath'); inv.operation = 'SUBTRACT'; inv.inputs[0].default_value = 1.0
    L.new(ex2.outputs[0], inv.inputs[1])
    hm = N.new('ShaderNodeMath'); hm.operation = 'MULTIPLY'; hm.inputs[1].default_value = haze_max
    L.new(inv.outputs[0], hm.inputs[0])
    em = N.new('ShaderNodeEmission'); em.name = 'HazeEm'
    em.inputs['Color'].default_value = (0.55, 0.68, 0.85, 1); em.inputs['Strength'].default_value = 1.0
    ms = N.new('ShaderNodeMixShader')
    L.new(hm.outputs[0], ms.inputs[0]); L.new(b.outputs[0], ms.inputs[1]); L.new(em.outputs[0], ms.inputs[2])
    out = N['Material Output']; L.new(ms.outputs[0], out.inputs['Surface'])
    return m

def island_colors(N, L, b):
    tc = N.new('ShaderNodeTexCoord')
    nz = N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 0.012; nz.inputs['Detail'].default_value = 10
    L.new(tc.outputs['Object'], nz.inputs['Vector'])
    geo = N.new('ShaderNodeNewGeometry')
    sep = N.new('ShaderNodeSeparateXYZ'); L.new(geo.outputs['Normal'], sep.inputs[0])
    # flat-ish & low = scrub (dark olive), steep = pale limestone
    mx = N.new('ShaderNodeMath'); mx.operation = 'MULTIPLY_ADD'; mx.inputs[1].default_value = 0.9
    L.new(sep.outputs['Z'], mx.inputs[0]); L.new(nz.outputs['Fac'], mx.inputs[2])
    mr = N.new('ShaderNodeMapRange'); mr.inputs['From Min'].default_value = 1.05; mr.inputs['From Max'].default_value = 1.35
    L.new(mx.outputs[0], mr.inputs['Value'])
    cr = N.new('ShaderNodeMix'); cr.data_type = 'RGBA'
    cr.inputs['A'].default_value = (0.30, 0.27, 0.22, 1)   # rock
    cr.inputs['B'].default_value = (0.11, 0.12, 0.07, 1)   # maquis scrub
    L.new(mr.outputs['Result'], cr.inputs['Factor'])
    L.new(cr.outputs['Result'], b.inputs['Base Color'])
    nb = N.new('ShaderNodeTexNoise'); nb.inputs['Scale'].default_value = 0.05; nb.inputs['Detail'].default_value = 12
    L.new(tc.outputs['Object'], nb.inputs['Vector'])
    bp = N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = 0.6
    L.new(nb.outputs['Fac'], bp.inputs['Height']); L.new(bp.outputs['Normal'], b.inputs['Normal'])

SEA = haze_mat('Sea', (0.0, 0.055, 0.15), 0.16, 14000, glossy=True, haze_max=0.5)
SEA.node_tree.nodes['Principled BSDF'].inputs['IOR'].default_value = 1.33
SEA.node_tree.nodes['Principled BSDF'].inputs['Specular IOR Level'].default_value = 0.35
ISL = haze_mat('Island', (0.22, 0.20, 0.15), 0.9, 5200, haze_max=0.85, colfn=island_colors)
HAZE_MATS = [SEA, ISL]
bpy.ops.mesh.primitive_plane_add(size=30000, location=(0, 0, -44))
sea = bpy.context.active_object; sea.name = 'sea'; sea.data.materials.append(SEA)

def ridged(x, y, oct, seed):
    s_ = 0; a_ = 1; f_ = 1; tot = 0
    for o in range(oct):
        n_ = 1 - np.abs(vnoise(x * f_, y * f_, seed + o))
        s_ += a_ * n_ * n_; tot += a_; a_ *= 0.5; f_ *= 2.1
    return s_ / tot

ISLANDS = [  # angle offset from view centre (deg), distance, half-width, height
    (-13, 2700, 650, 115), (11, 3300, 900, 160), (-4, 4300, 380, 55),
    (-1, 5600, 1900, 270), (22, 6400, 1500, 210), (-23, 7200, 2100, 240),
    (7, 9800, 3000, 380), (-17, 11000, 2600, 300),
]
base = math.degrees(math.atan2(-cam_dir.y, -cam_dir.x))
GN = 150
for k, (ang, dist, wid, hgt) in enumerate(ISLANDS):
    a = math.radians(base + ang)
    cx_, cy_ = math.cos(a) * dist, math.sin(a) * dist
    U, V = np.meshgrid(np.linspace(-1.15, 1.15, GN), np.linspace(-1.15, 1.15, GN), indexing='ij')
    Uw = U + 0.28 * fbm(U * 1.5 + k * 5.3, V * 1.5, 4, 300 + k)
    Vw = V + 0.28 * fbm(U * 1.5, V * 1.5 + k * 2.1, 4, 400 + k)
    r_ = np.hypot(Uw, Vw * 1.8)
    mask = np.clip(1 - r_, 0, 1)
    peak = 0.55 + 0.45 * ridged(U * 2.2 + k, V * 2.2, 5, 500 + k)
    Hh = (mask ** 0.75) * peak * hgt
    Hh = Hh + np.where(mask > 0, 6 + 10 * smooth(0.0, 0.06, mask), -8)   # cliffy coastline
    Hh = Hh + fbm(U * 12, V * 12, 3, 600 + k) * 4 * (mask > 0)
    vs = np.stack([U * wid, V * wid * 0.55, Hh - 2], -1).reshape(-1, 3)
    idg_ = np.arange(GN * GN).reshape(GN, GN)
    fs = np.stack([idg_[:-1, :-1].ravel(), idg_[1:, :-1].ravel(), idg_[1:, 1:].ravel(), idg_[:-1, 1:].ravel()], -1)
    me_ = bpy.data.meshes.new(f'isl{k}')
    me_.vertices.add(len(vs)); me_.vertices.foreach_set('co', vs.ravel())
    me_.loops.add(fs.size); me_.loops.foreach_set('vertex_index', fs.ravel())
    me_.polygons.add(len(fs)); me_.polygons.foreach_set('loop_start', np.arange(0, fs.size, 4))
    me_.update(); me_.validate(); me_.shade_smooth(); me_.materials.append(ISL)
    ob = bpy.data.objects.new(f'isl{k}', me_); link(ob); ob.location = (cx_, cy_, -44)
    ob.rotation_euler = (0, 0, a + math.pi / 2 + random.uniform(-0.3, 0.3))

# ------------------------------------------------------------ camera
cam_d = cam_dir * 1.0
CAM_DIST = 49.0
ELEV = math.radians(17)
def cam_pos(dist):
    return cam_target + Vector((cam_dir.x * math.cos(ELEV), cam_dir.y * math.cos(ELEV), math.sin(ELEV))) * dist
camd = bpy.data.cameras.new('cam'); camd.lens = 27; camd.sensor_fit = 'VERTICAL'; camd.sensor_height = 36
camd.clip_start = 0.5; camd.clip_end = 20000
cam = bpy.data.objects.new('cam', camd); link(cam); sc.camera = cam
look = (cam_target - cam_pos(CAM_DIST)).to_track_quat('-Z', 'Y').to_euler()
cam.rotation_euler = look
HOLD_F = 432
for fr in range(1, HOLD_F + 1, 6):
    u = (fr - 1) / (HOLD_F - 1)
    e = u * u * (3 - 2 * u) * 0.35 + u * 0.65   # gentle, slightly eased
    cam.location = cam_pos(CAM_DIST * (1 - 0.045 * e))
    cam.keyframe_insert('location', frame=fr)
cam.location = cam_pos(CAM_DIST * (1 - 0.045)); cam.keyframe_insert('location', frame=HOLD_F)
cam.keyframe_insert('location', frame=NF)

# ------------------------------------------------------------ light, sky
world = bpy.data.worlds.new('sky')
try: world.use_nodes = True
except Exception: pass
sc.world = world
WN, WL = world.node_tree.nodes, world.node_tree.links
for n_ in list(WN): WN.remove(n_)
sky = WN.new('ShaderNodeTexSky'); sky.sky_type = 'MULTIPLE_SCATTERING'
sky.sun_disc = False
sky.altitude = 120; sky.air_density = 1.3; sky.aerosol_density = 0.35; sky.ozone_density = 1.0
bgn = WN.new('ShaderNodeBackground'); bgn.inputs['Strength'].default_value = 0.22
wo = WN.new('ShaderNodeOutputWorld')
tintn = WN.new('ShaderNodeMix'); tintn.data_type = 'RGBA'; tintn.blend_type = 'MULTIPLY'
tintn.inputs['B'].default_value = (1.0, 0.62, 0.38, 1)
wtc = WN.new('ShaderNodeTexCoord')
wsep = WN.new('ShaderNodeSeparateXYZ'); WL.new(wtc.outputs['Generated'], wsep.inputs[0])
zc = WN.new('ShaderNodeMath'); zc.operation = 'MAXIMUM'; zc.inputs[1].default_value = 0.012
WL.new(wsep.outputs['Z'], zc.inputs[0])
px = WN.new('ShaderNodeMath'); px.operation = 'DIVIDE'; WL.new(wsep.outputs['X'], px.inputs[0]); WL.new(zc.outputs[0], px.inputs[1])
py = WN.new('ShaderNodeMath'); py.operation = 'DIVIDE'; WL.new(wsep.outputs['Y'], py.inputs[0]); WL.new(zc.outputs[0], py.inputs[1])
pc = WN.new('ShaderNodeCombineXYZ'); WL.new(px.outputs[0], pc.inputs[0]); WL.new(py.outputs[0], pc.inputs[1])
cn = WN.new('ShaderNodeTexNoise'); cn.noise_dimensions = '4D'; cn.name = 'CloudNoise'
cn.inputs['Scale'].default_value = 0.3; cn.inputs['Detail'].default_value = 7; cn.inputs['Roughness'].default_value = 0.62
cn.inputs['Lacunarity'].default_value = 2.1
WL.new(pc.outputs[0], cn.inputs['Vector'])
cr = WN.new('ShaderNodeValToRGB'); cr.name = 'CloudRamp'
cr.color_ramp.elements[0].position = 0.47; cr.color_ramp.elements[0].color = (0, 0, 0, 1)
cr.color_ramp.elements[1].position = 0.66; cr.color_ramp.elements[1].color = (1, 1, 1, 1)
WL.new(cn.outputs['Fac'], cr.inputs['Fac'])
# shading: sample noise again shifted toward the sun side -> darker undersides
cn2 = WN.new('ShaderNodeTexNoise'); cn2.noise_dimensions = '4D'; cn2.name = 'CloudNoise2'
cn2.inputs['Scale'].default_value = 0.3; cn2.inputs['Detail'].default_value = 7; cn2.inputs['Roughness'].default_value = 0.62
cn2.inputs['Lacunarity'].default_value = 2.1
off = WN.new('ShaderNodeVectorMath'); off.operation = 'ADD'; off.inputs[1].default_value = (0.35, 0.35, 0)
WL.new(pc.outputs[0], off.inputs[0]); WL.new(off.outputs[0], cn2.inputs['Vector'])
shd = WN.new('ShaderNodeMapRange'); shd.inputs['From Min'].default_value = 0.45; shd.inputs['From Max'].default_value = 0.75
shd.inputs['To Min'].default_value = 1.0; shd.inputs['To Max'].default_value = 0.0
WL.new(cn2.outputs['Fac'], shd.inputs['Value'])
ccol = WN.new('ShaderNodeMix'); ccol.data_type = 'RGBA'; ccol.name = 'CloudCol'
ccol.inputs['A'].default_value = (3.4, 3.6, 4.0, 1); ccol.inputs['B'].default_value = (7.0, 6.8, 6.4, 1)
WL.new(shd.outputs['Result'], ccol.inputs['Factor'])
fadeh = WN.new('ShaderNodeMapRange'); fadeh.inputs['From Min'].default_value = 0.012; fadeh.inputs['From Max'].default_value = 0.07
WL.new(wsep.outputs['Z'], fadeh.inputs['Value'])
dens = WN.new('ShaderNodeMath'); dens.operation = 'MULTIPLY'
WL.new(cr.outputs['Color'], dens.inputs[0]); WL.new(fadeh.outputs['Result'], dens.inputs[1])
dens2 = WN.new('ShaderNodeMath'); dens2.operation = 'MULTIPLY'; dens2.inputs[1].default_value = 0.92
WL.new(dens.outputs[0], dens2.inputs[0])
cmix = WN.new('ShaderNodeMix'); cmix.data_type = 'RGBA'
WL.new(dens2.outputs[0], cmix.inputs['Factor']); WL.new(sky.outputs[0], cmix.inputs['A']); WL.new(ccol.outputs['Result'], cmix.inputs['B'])
for nn in (cn, cn2):
    nn.inputs['W'].default_value = 0.0; nn.inputs['W'].keyframe_insert('default_value', frame=1)
    nn.inputs['W'].default_value = 0.25; nn.inputs['W'].keyframe_insert('default_value', frame=NF)
WL.new(cmix.outputs['Result'], tintn.inputs['A']); WL.new(tintn.outputs['Result'], bgn.inputs[0]); WL.new(bgn.outputs[0], wo.inputs[0])

sund = bpy.data.lights.new('sun', 'SUN'); sund.angle = math.radians(2.2)
sun = bpy.data.objects.new('sun', sund); link(sun)

def sun_dir(el, az):
    # az: angle of direction TOWARD the sun, from +X counterclockwise
    return Vector((math.cos(el) * math.cos(az), math.cos(el) * math.sin(az), math.sin(el)))

cam_az = math.atan2(cam_dir.y, cam_dir.x)
SUN_KEYS = [  # (t, elevation deg, az offset from camera dir deg, strength, color, sky strength, haze col)
    (0.0, 30, -62, 4.6, (1.0, 0.93, 0.84), 0.13, (0.42, 0.58, 0.82)),
    (12.4, 27, -60, 4.6, (1.0, 0.92, 0.82), 0.13, (0.42, 0.58, 0.82)),
    (14.3, 3.0, -72, 4.8, (1.0, 0.45, 0.18), 0.26, (0.95, 0.55, 0.38)),
    (15.0, 3.0, -72, 4.8, (1.0, 0.45, 0.18), 0.26, (0.95, 0.55, 0.38)),
]
def lerp(a, b, u): return a + (b - a) * u
def sun_state(t):
    for k in range(len(SUN_KEYS) - 1):
        a, b = SUN_KEYS[k], SUN_KEYS[k + 1]
        if a[0] <= t <= b[0]:
            u = (t - a[0]) / (b[0] - a[0]); u = u * u * (3 - 2 * u)
            return (lerp(a[1], b[1], u), lerp(a[2], b[2], u), lerp(a[3], b[3], u),
                    tuple(lerp(a[4][i], b[4][i], u) for i in range(3)), lerp(a[5], b[5], u), tuple(lerp(a[6][i], b[6][i], u) for i in range(3)))
    return sun_state(SUN_KEYS[-1][0])

key_frames = [1] + list(range(int(t2f(12.3)), int(t2f(14.4)) + 1, 2))
for fr in key_frames:
    t = (fr - 1) / FPS
    el, azo, st, col, sks, hz = sun_state(t)
    az = cam_az + math.radians(azo)
    d = sun_dir(math.radians(el), az)
    sun.rotation_euler = (-d).to_track_quat('-Z', 'Y').to_euler()
    sun.keyframe_insert('rotation_euler', frame=fr)
    sund.energy = st; sund.color = col
    sund.keyframe_insert('energy', frame=fr); sund.keyframe_insert('color', frame=fr)
    sky.sun_elevation = math.radians(el)
    sky.sun_rotation = (math.pi / 2 - az) % (2 * math.pi)   # Blender sky: rotation measured from +Y clockwise
    sky.inputs and None
    world.node_tree.keyframe_insert(f'nodes["{sky.name}"].sun_elevation', frame=fr) if False else sky.keyframe_insert('sun_elevation', frame=fr)
    sky.keyframe_insert('sun_rotation', frame=fr)
    bgn.inputs['Strength'].default_value = sks; bgn.inputs['Strength'].keyframe_insert('default_value', frame=fr)
    uu = min(1.0, max(0.0, (t - 12.4) / 1.9)); uu = uu * uu * (3 - 2 * uu)
    ccA = [lerp(x0, x1, uu) for x0, x1 in zip((5.0, 5.3, 5.9), (2.2, 1.5, 1.7))]
    ccB = [lerp(x0, x1, uu) for x0, x1 in zip((9.5, 9.4, 9.0), (7.0, 4.8, 3.2))]
    ccol.inputs['A'].default_value = (*ccA, 1); ccol.inputs['A'].keyframe_insert('default_value', frame=fr)
    ccol.inputs['B'].default_value = (*ccB, 1); ccol.inputs['B'].keyframe_insert('default_value', frame=fr)
    tintn.inputs['Factor'].default_value = 0.6 * uu; tintn.inputs['Factor'].keyframe_insert('default_value', frame=fr)
    for hm in HAZE_MATS:
        em = hm.node_tree.nodes['HazeEm']
        em.inputs['Color'].default_value = (*hz, 1)
        em.inputs['Color'].keyframe_insert('default_value', frame=fr)
        hk = 0.8 if hm is ISL else 1.0
        em.inputs['Strength'].default_value = hk * (1.0 if t < 13 else lerp(1.0, 0.75, min(1, (t - 12.4) / 1.9)))
        em.inputs['Strength'].keyframe_insert('default_value', frame=fr)

# ------------------------------------------------------------ render settings
sc.render.engine = 'BLENDER_EEVEE'
ee = sc.eevee
ee.taa_render_samples = 10
ee.use_shadows = True
ee.shadow_ray_count = 2; ee.shadow_step_count = 6
ee.use_raytracing = True
ee.ray_tracing_method = 'SCREEN'
ee.use_fast_gi = True
try:
    ee.fast_gi_method = 'GLOBAL_ILLUMINATION'
except Exception:
    pass
ee.fast_gi_distance = 2.0
ee.ray_tracing_options.resolution_scale = '2'
sc.render.resolution_x = 1080; sc.render.resolution_y = 1920; sc.render.resolution_percentage = 100
sc.render.film_transparent = False
sc.view_settings.view_transform = 'Filmic'
sc.view_settings.look = 'High Contrast'
sc.view_settings.exposure = -0.25
sc.render.image_settings.file_format = 'PNG'
sc.render.image_settings.color_mode = 'RGB'
# compositor bloom
ct = bpy.data.node_groups.new('Comp', 'CompositorNodeTree')
ct.interface.new_socket('Image', in_out='OUTPUT', socket_type='NodeSocketColor')
rl = ct.nodes.new('CompositorNodeRLayers')
gl = ct.nodes.new('CompositorNodeGlare')
gl.inputs['Type'].default_value = 'Bloom'
gl.inputs['Quality'].default_value = 'Medium'
gl.inputs['Threshold'].default_value = 1.1
gl.inputs['Strength'].default_value = 0.25
gl.inputs['Size'].default_value = 0.6
go = ct.nodes.new('NodeGroupOutput')
ct.links.new(rl.outputs['Image'], gl.inputs['Image'])
ct.links.new(gl.outputs['Image'], go.inputs[0])
sc.compositing_node_group = ct
sc.render.use_compositing = True

bpy.ops.wm.save_as_mainfile(filepath=OUT + 'temple.blend')
print('SAVED')
