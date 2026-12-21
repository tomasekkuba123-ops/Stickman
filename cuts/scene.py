# "1 Cut vs 10,000 Cuts" - procedural Blender scene, one fruit per run.
# blender -b -P scene.py -- --fruit lemon --out /path/frames/ [--frames 1-720 | --frames 10,200,400] [--res 100] [--samples 20]
import bpy, bmesh, math, sys, random, json, os
from mathutils import Vector, Matrix, Quaternion

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
A = {'fruit': 'lemon', 'out': '/tmp/frames/', 'frames': '', 'res': '100', 'samples': '20', 'save': '', 'engine': 'cycles'}
for i in range(0, len(argv) - 1, 2):
    A[argv[i].lstrip('-')] = argv[i + 1]

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from episode import FPS, SEGF as NF, T_SPLIT, T_FIN
FRUIT = A['fruit']
if not A['frames']: A['frames'] = '1-%d' % NF
rng = random.Random(hash(FRUIT) & 0xffff)

# ---------------------------------------------------------------- helpers
def hexc(h, a=1.0):
    h = h.lstrip('#')
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    c = [x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c]
    return (c[0], c[1], c[2], a)

def clamp(x, a=0.0, b=1.0): return max(a, min(b, x))
def smooth(x): x = clamp(x); return x * x * (3 - 2 * x)
def eout3(x): x = clamp(x); return 1 - (1 - x) ** 3
def ein2(x): x = clamp(x); return x * x
def eoutback(x, s=1.6):
    x = clamp(x); x -= 1; return x * x * ((s + 1) * x + s) + 1
def lerp(a, b, t): return a + (b - a) * t
def vlerp(a, b, t): return Vector(a).lerp(Vector(b), t)

# ---------------------------------------------------------------- fruit profiles
def prof_lemon(u):
    s = 2 * u - 1; return max(0.0, 1 - s * s) ** 0.62
def prof_pome(u):
    s = 2 * u - 1; return max(0.0, 1 - s * s) ** 0.5 * (1 - 0.04 * s)
def prof_apple(u):
    s = 2 * u - 1; return max(0.0, 1 - abs(s) ** 2.3) ** 0.5 * (1 + 0.07 * s)
def prof_pine(u):
    s = 2 * u - 1; return max(0.0, 1 - abs(s) ** 4) ** 0.45
def prof_straw(u):
    return math.sin(clamp(u) * math.pi * 0.5) ** 0.8 * max(0.0, 1 - u ** 9) ** 0.28 * 1.04

def ss_(e0, e1, x): x = clamp((x - e0) / (e1 - e0)); return x * x * (3 - 2 * x)
def prof_star(u):
    s = 2 * u - 1; return max(0.0, 1 - abs(s) ** 2.4) ** 0.55
def prof_mango(u):
    s = 2 * u - 1; return max(0.0, 1 - s * s) ** 0.55 * (1 + 0.07 * s)
def prof_avo(u):
    s = 2 * u - 1; return max(0.0, 1 - abs(s) ** 2.2) ** 0.5 * (1.0 - 0.34 * ss_(0.5, 0.97, u)) * 1.02
def prof_banana(u):
    s = 2 * u - 1; return max(0.0, 1 - abs(s) ** 3.2) ** 0.5 * (1.0 - 0.12 * ss_(0.6, 1.0, u))
def prof_papaya(u):
    s = 2 * u - 1; return max(0.0, 1 - abs(s) ** 2.4) ** 0.5 * (1.0 - 0.22 * ss_(0.35, 1.0, u)) * 1.03
def prof_canta(u):
    s = 2 * u - 1; return max(0.0, 1 - s * s) ** 0.52

def ang_star(a):   # five ribs, a tip pointing up
    return 0.52 + 0.48 * ((1 + math.cos(5 * (a - math.pi / 2))) / 2) ** 1.4
def ang_mango(a):  # oval, wider than tall
    return 1.0 / math.sqrt(math.cos(a) ** 2 + (math.sin(a) / 0.84) ** 2)
def ang_banana(a): # soft pentagon
    return 0.93 + 0.07 * math.cos(5 * (a - math.pi / 2))
def bend_banana(u):  # ends curve away from the camera
    return 0.30 * (2 * u - 1) ** 2

FR = {
    'starfruit':  dict(L=1.30, R=0.52, prof=prof_star,   juice='#F4D23C', ang=ang_star),
    'mango':      dict(L=1.30, R=0.56, prof=prof_mango,  juice='#FFA21E', ang=ang_mango),
    'avocado':    dict(L=1.28, R=0.52, prof=prof_avo,    juice='#CBDA6C', pit=0.27),
    'banana':     dict(L=1.95, R=0.36, prof=prof_banana, juice='#F2E2A8', ang=ang_banana, bend=bend_banana),
    'papaya':     dict(L=1.75, R=0.58, prof=prof_papaya, juice='#FF8240'),
    'cantaloupe': dict(L=1.12, R=0.62, prof=prof_canta,  juice='#FFAA55'),
    'lemon':      dict(L=1.35, R=0.50, prof=prof_lemon, juice='#F6E04A'),
    'pomegranate':dict(L=1.02, R=0.53, prof=prof_pome,  juice='#B80F2A'),
    'apple':      dict(L=0.98, R=0.53, prof=prof_apple, juice='#E6CF7A'),
    'pineapple':  dict(L=1.90, R=0.55, prof=prof_pine,  juice='#F7D23A'),
    'strawberry': dict(L=1.12, R=0.50, prof=prof_straw, juice='#E0213A'),
}
F = FR[FRUIT]
L, R, prof = F['L'], F['R'], F['prof']
ANG = F.get('ang', lambda a: 1.0)
BEND = F.get('bend', lambda u: 0.0)
def rad(u): return R * prof(clamp(u, 0.0, 1.0))
FLAT = 0.94   # fruit flattened where it rests on the table
# rest height: lowest point of the widest cross-section, clamped by the flattening
ZREST = min(FLAT * R, -min(R * ANG(2 * math.pi * j / 720) * math.sin(2 * math.pi * j / 720) for j in range(720)))

# ---------------------------------------------------------------- scene reset
bpy.ops.wm.read_factory_settings(use_empty=True)
scn = bpy.context.scene
scn.render.fps = FPS
scn.frame_start, scn.frame_end = 1, NF

# ---------------------------------------------------------------- node builder
class NB:
    def __init__(s, name):
        s.mat = bpy.data.materials.new(name); s.mat.use_nodes = True
        s.nt = s.mat.node_tree; s.N = s.nt.nodes; s.Lk = s.nt.links
        s.N.clear()
        s.out = s.N.new('ShaderNodeOutputMaterial')
        s.b = s.N.new('ShaderNodeBsdfPrincipled')
        s.Lk.new(s.b.outputs[0], s.out.inputs[0])
    def node(s, t, **kw):
        n = s.N.new(t)
        for k, v in kw.items(): setattr(n, k, v)
        return n
    def i(s, n, idx, v):
        if v is None: return
        sock = n.inputs[idx]
        if isinstance(v, (int, float)):
            sock.default_value = v
        elif isinstance(v, tuple):
            sock.default_value = v
        else:
            s.Lk.new(v, sock)
    def m(s, op, a, b=None, c=None, clamp=False):
        n = s.node('ShaderNodeMath', operation=op, use_clamp=clamp)
        s.i(n, 0, a); s.i(n, 1, b); s.i(n, 2, c); return n.outputs[0]
    def attr(s, name):
        return s.node('ShaderNodeAttribute', attribute_name=name).outputs['Vector']
    def objco(s):
        return s.node('ShaderNodeTexCoord').outputs['Object']
    def sep(s, v):
        n = s.node('ShaderNodeSeparateXYZ'); s.i(n, 0, v); return n.outputs[0], n.outputs[1], n.outputs[2]
    def comb(s, x, y, z=0.0):
        n = s.node('ShaderNodeCombineXYZ'); s.i(n, 0, x); s.i(n, 1, y); s.i(n, 2, z); return n.outputs[0]
    def mix(s, fac, a, b):
        n = s.node('ShaderNodeMix', data_type='RGBA'); n.clamp_factor = True
        s.i(n, 0, fac); s.i(n, 6, a); s.i(n, 7, b); return n.outputs[2]
    def ss(s, x, e0, e1):  # smoothstep from e0 to e1 (e0>e1 allowed -> falling)
        n = s.node('ShaderNodeMapRange', interpolation_type='SMOOTHSTEP', clamp=True)
        s.i(n, 0, x)
        if e0 <= e1:
            n.inputs[1].default_value, n.inputs[2].default_value = e0, e1
            n.inputs[3].default_value, n.inputs[4].default_value = 0.0, 1.0
        else:
            n.inputs[1].default_value, n.inputs[2].default_value = e1, e0
            n.inputs[3].default_value, n.inputs[4].default_value = 1.0, 0.0
        return n.outputs[0]
    def noise(s, vec, scale, detail=2.0, rough=0.5):
        n = s.node('ShaderNodeTexNoise'); s.i(n, 0, vec)
        n.inputs['Scale'].default_value = scale; n.inputs['Detail'].default_value = detail
        n.inputs['Roughness'].default_value = rough
        return n.outputs['Fac']
    def vor(s, vec, scale, feature='F1', dims='3D', rnd=1.0):
        n = s.node('ShaderNodeTexVoronoi'); n.voronoi_dimensions = dims; n.feature = feature
        s.i(n, 0, vec); n.inputs['Scale'].default_value = scale; n.inputs['Randomness'].default_value = rnd
        return n.outputs['Distance'], n.outputs.get('Color')
    def length(s, v):
        n = s.node('ShaderNodeVectorMath', operation='LENGTH'); s.i(n, 0, v); return n.outputs['Value']
    def bump(s, h, strength, dist=0.02):
        n = s.node('ShaderNodeBump'); n.inputs['Strength'].default_value = strength
        n.inputs['Distance'].default_value = dist; s.Lk.new(h, n.inputs['Height']); return n.outputs['Normal']
    def set(s, name, v): s.i(s.b, s.b.inputs.find(name), v)

def polar(nb):
    cx, cy, _ = nb.sep(nb.attr('cs'))
    rr = nb.length(nb.comb(cx, cy, 0.0))
    a = nb.m('ARCTAN2', cy, cx)
    return cx, cy, rr, a

# ---------------------------------------------------------------- materials
def flesh_lemon():
    nb = NB('flesh'); cx, cy, rr, a = polar(nb)
    seg = nb.m('ABSOLUTE', nb.m('SINE', nb.m('MULTIPLY', a, 5.0)))
    wall = nb.ss(nb.m('MULTIPLY', rr, seg), 0.030, 0.010)
    ves = nb.noise(nb.comb(nb.m('MULTIPLY', rr, 9.0), nb.m('MULTIPLY', a, 7.0), 0.0), 2.2, 3.0, 0.6)
    col = nb.mix(ves, hexc('#E2B20C'), hexc('#F7D84A'))
    col = nb.mix(wall, col, hexc('#F7F1D6'))
    col = nb.mix(nb.ss(rr, 0.15, 0.10), col, hexc('#F4EFD4'))
    col = nb.mix(nb.ss(rr, 0.835, 0.86), col, hexc('#F6F1DA'))
    col = nb.mix(nb.ss(rr, 0.935, 0.955), col, hexc('#EDBF10'))
    nb.set('Base Color', col); nb.set('Roughness', 0.16); nb.set('Emission Color', col); nb.set('Emission Strength', 0.015)
    nb.set('Normal', nb.bump(nb.m('MULTIPLY', ves, 1.0), 0.15, 0.01))
    return nb.mat

def flesh_pome():
    nb = NB('flesh'); cx, cy, rr, a = polar(nb)
    v = nb.comb(cx, cy, 0.0)
    d, c = nb.vor(v, 9.0, 'F1', '2D', 0.9)
    de, _ = nb.vor(v, 9.0, 'DISTANCE_TO_EDGE', '2D', 0.9)
    glow = nb.ss(d, 0.45, 0.05)
    cr, _, _ = nb.sep(c)
    col = nb.mix(glow, hexc('#4A020C'), hexc('#D8172F'))
    col = nb.mix(nb.m('MULTIPLY', cr, 0.35), col, hexc('#FF4A5E'))
    col = nb.mix(nb.ss(de, 0.07, 0.03), col, hexc('#3A0408'))
    mem = nb.m('ABSOLUTE', nb.m('SUBTRACT', nb.noise(nb.comb(cx, cy, 0.3), 1.6, 1.0), 0.5))
    col = nb.mix(nb.ss(mem, 0.018, 0.007), col, hexc('#F1E0BE'))
    col = nb.mix(nb.ss(rr, 0.16, 0.11), col, hexc('#EFD9B0'))
    col = nb.mix(nb.ss(rr, 0.84, 0.865), col, hexc('#F2DDB4'))
    col = nb.mix(nb.ss(rr, 0.93, 0.95), col, hexc('#8E1A19'))
    nb.set('Base Color', col); nb.set('Roughness', 0.08); nb.set('Emission Color', col); nb.set('Emission Strength', 0.015)
    nb.set('Normal', nb.bump(glow, 0.35, 0.02))
    return nb.mat

def flesh_apple():
    nb = NB('flesh'); cx, cy, rr, a = polar(nb)
    n1 = nb.noise(nb.comb(cx, cy, 0.0), 6.0, 3.0, 0.6)
    col = nb.mix(n1, hexc('#EBD9A0'), hexc('#F4E6BC'))
    col = nb.mix(nb.ss(rr, 0.78, 0.95), col, hexc('#EDE2A6'))
    star = nb.m('MULTIPLY', 0.30, nb.m('ADD', 1.0, nb.m('MULTIPLY', 0.28, nb.m('COSINE', nb.m('MULTIPLY', a, 5.0)))))
    dl = nb.m('ABSOLUTE', nb.m('SUBTRACT', rr, star))
    col = nb.mix(nb.ss(nb.m('SUBTRACT', rr, star), 0.0, -0.02), col, hexc('#ECE4B4'))
    col = nb.mix(nb.ss(dl, 0.016, 0.006), col, hexc('#D2BE86'))
    a5 = nb.m('SUBTRACT', nb.m('FLOORED_MODULO', nb.m('ADD', a, 0.6283), 1.2566), 0.6283)
    dt = nb.m('MULTIPLY', rr, a5)
    dr = nb.m('SUBTRACT', rr, 0.17)
    e = nb.m('ADD', nb.m('POWER', nb.m('DIVIDE', dr, 0.075), 2.0), nb.m('POWER', nb.m('DIVIDE', dt, 0.036), 2.0))
    col = nb.mix(nb.ss(e, 2.6, 1.6), col, hexc('#C9B07C'))
    col = nb.mix(nb.ss(e, 1.05, 0.85), col, hexc('#3E1E0C'))
    col = nb.mix(nb.ss(rr, 0.962, 0.975), col, hexc('#B0101A'))
    nb.set('Base Color', col); nb.set('Roughness', 0.22); nb.set('Emission Color', col); nb.set('Emission Strength', 0.015)
    nb.set('Normal', nb.bump(n1, 0.08, 0.01))
    return nb.mat

def flesh_pine():
    nb = NB('flesh'); cx, cy, rr, a = polar(nb)
    n1 = nb.noise(nb.comb(nb.m('MULTIPLY', rr, 3.0), nb.m('MULTIPLY', a, 30.0), 0.0), 1.0, 2.0)
    fib = nb.m('MULTIPLY', 0.5, nb.m('ADD', 1.0, nb.m('SINE', nb.m('ADD', nb.m('MULTIPLY', a, 70.0), nb.m('MULTIPLY', n1, 6.0)))))
    col = nb.mix(fib, hexc('#F0B417'), hexc('#FCDC52'))
    col = nb.mix(nb.ss(rr, 0.23, 0.17), col, hexc('#F7E6A4'))
    spot = nb.m('MULTIPLY', nb.ss(nb.m('COSINE', nb.m('MULTIPLY', a, 16.0)), 0.75, 0.95),
                nb.m('MULTIPLY', nb.ss(rr, 0.80, 0.83), nb.ss(rr, 0.90, 0.87)))
    col = nb.mix(spot, col, hexc('#A67B22'))
    col = nb.mix(nb.ss(rr, 0.90, 0.93), col, hexc('#7E5A1E'))
    nb.set('Base Color', col); nb.set('Roughness', 0.2); nb.set('Emission Color', col); nb.set('Emission Strength', 0.015)
    nb.set('Normal', nb.bump(fib, 0.12, 0.01))
    return nb.mat

def flesh_straw():
    nb = NB('flesh'); cx, cy, rr, a = polar(nb)
    n1 = nb.noise(nb.comb(cx, cy, 0.0), 4.0, 3.0, 0.6)
    rrn = nb.m('ADD', rr, nb.m('MULTIPLY', nb.m('SUBTRACT', n1, 0.5), 0.12))
    col = nb.mix(nb.ss(rrn, 0.18, 0.55), hexc('#F4B9B4'), hexc('#EE4555'))
    col = nb.mix(nb.ss(rrn, 0.55, 0.86), col, hexc('#D41A2A'))
    seg = nb.m('ABSOLUTE', nb.m('SINE', nb.m('MULTIPLY', a, 7.0)))
    streak = nb.m('MULTIPLY', nb.ss(nb.m('MULTIPLY', rr, seg), 0.03, 0.008), nb.ss(rr, 0.85, 0.6))
    col = nb.mix(nb.m('MULTIPLY', streak, 0.8), col, hexc('#FBD3CF'))
    col = nb.mix(nb.ss(rr, 0.93, 0.96), col, hexc('#B30E1C'))
    nb.set('Base Color', col); nb.set('Roughness', 0.14); nb.set('Emission Color', col); nb.set('Emission Strength', 0.015)
    nb.set('Normal', nb.bump(n1, 0.15, 0.01))
    return nb.mat

def skin_lemon():
    nb = NB('skin'); fc = nb.attr('fc')
    p = nb.noise(fc, 70.0, 2.0, 0.5)
    fx, _, _ = nb.sep(fc)
    col = nb.mix(nb.noise(fc, 3.0), hexc('#E9B90C'), hexc('#F6D21E'))
    col = nb.mix(nb.m('MULTIPLY', nb.ss(nb.m('ABSOLUTE', nb.m('ADD', fx, L / R / 2)), 1.0, 1.35), 0.6), col, hexc('#B9B21A'))
    nb.set('Base Color', col); nb.set('Roughness', 0.32); nb.set('Normal', nb.bump(p, 0.35, 0.01))
    return nb.mat

def skin_pome():
    nb = NB('skin'); fc = nb.attr('fc')
    n1 = nb.noise(fc, 2.5, 3.0, 0.6)
    col = nb.mix(n1, hexc('#6E0A12'), hexc('#C2302A'))
    col = nb.mix(nb.m('MULTIPLY', nb.ss(nb.noise(fc, 1.3, 2.0), 0.55, 0.72), 0.55), col, hexc('#D99A5A'))
    nb.set('Base Color', col); nb.set('Roughness', 0.33); nb.set('Normal', nb.bump(nb.noise(fc, 25.0), 0.12, 0.01))
    return nb.mat

def skin_apple():
    nb = NB('skin'); fc = nb.attr('fc')
    fx, fy, fz = nb.sep(fc)
    st = nb.noise(nb.comb(nb.m('MULTIPLY', fx, 0.5), nb.m('MULTIPLY', fy, 5.0), nb.m('MULTIPLY', fz, 5.0)), 1.4, 3.0, 0.6)
    col = nb.mix(st, hexc('#8E0A12'), hexc('#D23A22'))
    col = nb.mix(nb.m('MULTIPLY', nb.ss(nb.noise(fc, 1.2), 0.6, 0.75), 0.5), col, hexc('#E6B030'))
    d, _ = nb.vor(fc, 40.0)
    col = nb.mix(nb.ss(d, 0.07, 0.03), col, hexc('#E8C878'))
    nb.set('Base Color', col); nb.set('Roughness', 0.2); nb.set('Coat Weight', 0.25)
    return nb.mat

def skin_pine():
    nb = NB('skin'); fc = nb.attr('fc')
    fx, fy, fz = nb.sep(fc)
    ang = nb.m('MULTIPLY', nb.m('ARCTAN2', fy, fz), 16.0 / (2 * math.pi))
    X = nb.m('MULTIPLY', fx, 2.3)
    v = nb.comb(nb.m('ADD', X, ang), nb.m('SUBTRACT', X, ang), 0.0)
    d, c = nb.vor(v, 1.0, 'F1', '2D', 0.15)
    de, _ = nb.vor(v, 1.0, 'DISTANCE_TO_EDGE', '2D', 0.15)
    col = nb.mix(nb.ss(d, 0.15, 0.5), hexc('#4A2C0E'), hexc('#C68A2E'))
    col = nb.mix(nb.ss(d, 0.45, 0.65), col, hexc('#7B7A2C'))
    col = nb.mix(nb.ss(de, 0.08, 0.03), col, hexc('#2C1D0A'))
    h = nb.m('MULTIPLY', nb.ss(de, 0.0, 0.25), 1.0)
    nb.set('Base Color', col); nb.set('Roughness', 0.55); nb.set('Normal', nb.bump(h, 0.6, 0.05))
    return nb.mat

def skin_straw():
    nb = NB('skin'); fc = nb.attr('fc')
    d, _ = nb.vor(fc, 9.0, 'F1', '3D', 0.6)
    seed = nb.ss(d, 0.13, 0.08)
    pit = nb.ss(d, 0.22, 0.10)
    col = nb.mix(nb.noise(fc, 3.0), hexc('#B80C18'), hexc('#E0222C'))
    col = nb.mix(seed, col, hexc('#E3BE46'))
    nb.set('Base Color', col); nb.set('Roughness', 0.18); nb.set('Coat Weight', 0.3)
    nb.set('Normal', nb.bump(nb.m('SUBTRACT', 1.0, pit), 0.5, 0.015))
    return nb.mat

def simple_mat(name, col, rough=0.4, metal=0.0, coat=0.0):
    nb = NB(name); nb.set('Base Color', hexc(col)); nb.set('Roughness', rough); nb.set('Metallic', metal)
    if coat: nb.set('Coat Weight', coat)
    return nb.mat

def juice_mat():
    nb = NB('juice'); nb.set('Base Color', hexc(F['juice'])); nb.set('Roughness', 0.04)
    nb.set('Transmission Weight', 0.45); nb.set('IOR', 1.33); nb.set('Coat Weight', 0.5)
    nb.set('Emission Color', hexc(F['juice'])); nb.set('Emission Strength', 0.4)
    return nb.mat


# ---- episode 2 fruits
def fin(nb, col, rough):
    nb.set('Base Color', col); nb.set('Roughness', rough); nb.set('Emission Color', col); nb.set('Emission Strength', 0.015)

def flesh_star():
    nb = NB('flesh'); cx, cy, rr, a = polar(nb)
    rib = nb.m('COSINE', nb.m('MULTIPLY', nb.m('SUBTRACT', a, math.pi / 2), 5.0))
    off = nb.m('MULTIPLY', rr, nb.m('SUBTRACT', 1.0, rib))
    col = nb.mix(nb.ss(rr, 0.1, 0.85), hexc('#FBEA8E'), hexc('#F2C626'))
    n1 = nb.noise(nb.comb(cx, cy, 0.0), 7.0, 3.0, 0.6)
    col = nb.mix(nb.m('MULTIPLY', n1, 0.35), col, hexc('#FFE680'))
    col = nb.mix(nb.m('MULTIPLY', nb.ss(off, 0.022, 0.005), nb.ss(rr, 0.12, 0.2)), col, hexc('#FFF6C8'))
    e = nb.m('ADD', nb.m('POWER', nb.m('DIVIDE', nb.m('SUBTRACT', rr, 0.40), 0.085), 2.0), nb.m('DIVIDE', off, 0.025))
    col = nb.mix(nb.ss(e, 1.0, 0.7), col, hexc('#B58A2C'))
    col = nb.mix(nb.ss(rr, 0.15, 0.10), col, hexc('#F8EEB4'))
    col = nb.mix(nb.ss(rr, 0.935, 0.965), col, hexc('#B7AE24'))
    fin(nb, col, 0.08); nb.set('Normal', nb.bump(n1, 0.12, 0.01))
    return nb.mat

def skin_star():
    nb = NB('skin'); fc = nb.attr('fc'); fx, fy, fz = nb.sep(fc)
    rib = nb.m('COSINE', nb.m('MULTIPLY', nb.m('SUBTRACT', nb.m('ARCTAN2', fz, fy), math.pi / 2), 5.0))
    col = nb.mix(nb.noise(fc, 2.5), hexc('#E2BC1C'), hexc('#F4D840'))
    col = nb.mix(nb.m('MULTIPLY', nb.ss(rib, 0.90, 0.995), 0.85), col, hexc('#8C8A1E'))
    nb.set('Base Color', col); nb.set('Roughness', 0.2); nb.set('Coat Weight', 0.5)
    nb.set('Normal', nb.bump(nb.noise(fc, 30.0), 0.08, 0.01))
    return nb.mat

def flesh_mango():
    nb = NB('flesh'); cx, cy, rr, a = polar(nb)
    fx, fy, fz = nb.sep(nb.attr('fc'))
    n1 = nb.noise(nb.comb(nb.m('MULTIPLY', rr, 4.0), nb.m('MULTIPLY', a, 12.0), 0.0), 1.5, 3.0, 0.6)
    col = nb.mix(nb.ss(rr, 0.2, 0.95), hexc('#FFC43C'), hexc('#F8921A'))
    col = nb.mix(nb.m('MULTIPLY', n1, 0.4), col, hexc('#FFB021'))
    ex = nb.m('DIVIDE', nb.m('ADD', fx, 0.5 * L / R), 0.42 * L / R)
    e = nb.m('ADD', nb.m('ADD', nb.m('POWER', ex, 2.0), nb.m('POWER', nb.m('DIVIDE', fy, 0.46), 2.0)), nb.m('POWER', nb.m('DIVIDE', fz, 0.15), 2.0))
    col = nb.mix(nb.m('MULTIPLY', nb.ss(e, 1.6, 1.0), 0.45), col, hexc('#FFD77A'))
    col = nb.mix(nb.ss(e, 1.0, 0.9), col, hexc('#EFE3C0'))
    col = nb.mix(nb.ss(rr, 0.955, 0.975), col, hexc('#A9402A'))
    fin(nb, col, 0.1); nb.set('Normal', nb.bump(n1, 0.15, 0.01))
    return nb.mat

def skin_mango():
    nb = NB('skin'); fc = nb.attr('fc'); fx, fy, fz = nb.sep(fc)
    t = nb.m('ADD', nb.m('ADD', nb.m('MULTIPLY', fz, 0.45), 0.5), nb.m('MULTIPLY', nb.m('SUBTRACT', nb.noise(fc, 1.2), 0.5), 0.5))
    col = nb.mix(nb.ss(t, 0.15, 0.5), hexc('#4F8A26'), hexc('#E9B030'))
    col = nb.mix(nb.ss(t, 0.5, 0.9), col, hexc('#C8302A'))
    d, _ = nb.vor(fc, 34.0)
    col = nb.mix(nb.m('MULTIPLY', nb.ss(d, 0.07, 0.03), 0.55), col, hexc('#F2E4A2'))
    nb.set('Base Color', col); nb.set('Roughness', 0.28); nb.set('Coat Weight', 0.35)
    return nb.mat

def flesh_avo(cavity=False):
    nb = NB('flesh_half' if cavity else 'flesh'); cx, cy, rr, a = polar(nb)
    fx, fy, fz = nb.sep(nb.attr('fc'))
    n1 = nb.noise(nb.comb(cx, cy, 0.0), 5.0, 3.0, 0.6)
    col = nb.mix(nb.ss(rr, 0.15, 0.75), hexc('#EEE79C'), hexc('#CEDB62'))
    col = nb.mix(nb.ss(rr, 0.76, 0.93), col, hexc('#7FAE30'))
    col = nb.mix(nb.ss(rr, 0.955, 0.972), col, hexc('#263610'))
    PRn = F['pit'] / R
    d = nb.length(nb.comb(nb.m('ADD', fx, 0.5 * L / R), fy, nb.m('MULTIPLY', fz, 0.95)))
    if cavity:
        col = nb.mix(nb.ss(d, PRn + 0.10, PRn), col, hexc('#F3EEB0'))
        col = nb.mix(nb.ss(d, PRn + 0.005, PRn - 0.01), col, hexc('#D9D98C'))
    else:
        col = nb.mix(nb.ss(d, PRn + 0.002, PRn - 0.012), col, hexc('#6E3C1A'))
        col = nb.mix(nb.ss(d, PRn - 0.03, PRn - 0.045), col, hexc('#E8D2A0'))
    fin(nb, col, 0.18); nb.set('Normal', nb.bump(n1, 0.06, 0.01))
    return nb.mat

def skin_avo():
    nb = NB('skin'); fc = nb.attr('fc')
    d, _ = nb.vor(fc, 16.0, 'F1', '3D', 0.9)
    col = nb.mix(nb.noise(fc, 4.0), hexc('#18220C'), hexc('#2E4216'))
    col = nb.mix(nb.m('MULTIPLY', nb.ss(d, 0.25, 0.05), 0.5), col, hexc('#4D5E22'))
    nb.set('Base Color', col); nb.set('Roughness', 0.42); nb.set('Normal', nb.bump(nb.ss(d, 0.4, 0.0), 0.7, 0.02))
    return nb.mat

def pit_mat():
    nb = NB('pit'); co = nb.objco()
    n1 = nb.noise(co, 9.0, 4.0, 0.6)
    col = nb.mix(n1, hexc('#4A2812'), hexc('#8A5630'))
    nb.set('Base Color', col); nb.set('Roughness', 0.22); nb.set('Coat Weight', 0.6)
    nb.set('Normal', nb.bump(n1, 0.12, 0.01))
    return nb.mat

def flesh_banana():
    nb = NB('flesh'); cx, cy, rr, a = polar(nb)
    n1 = nb.noise(nb.comb(cx, cy, 0.0), 6.0, 3.0, 0.6)
    col = nb.mix(n1, hexc('#F3E5B4'), hexc('#FAF0CC'))
    tri = nb.m('ABSOLUTE', nb.m('SINE', nb.m('MULTIPLY', a, 1.5)))
    col = nb.mix(nb.m('MULTIPLY', nb.ss(nb.m('MULTIPLY', rr, tri), 0.02, 0.006), nb.ss(rr, 0.42, 0.25)), col, hexc('#E2CC88'))
    d, _ = nb.vor(nb.comb(cx, cy, 0.0), 26.0, 'F1', '2D', 0.8)
    col = nb.mix(nb.m('MULTIPLY', nb.ss(d, 0.16, 0.08), nb.ss(rr, 0.22, 0.16)), col, hexc('#5E4220'))
    col = nb.mix(nb.ss(rr, 0.86, 0.90), col, hexc('#F6EDBE'))
    col = nb.mix(nb.ss(rr, 0.905, 0.93), col, hexc('#E7CF58'))
    col = nb.mix(nb.ss(rr, 0.965, 0.98), col, hexc('#C9A01C'))
    fin(nb, col, 0.2); nb.set('Normal', nb.bump(n1, 0.08, 0.01))
    return nb.mat

def skin_banana():
    nb = NB('skin'); fc = nb.attr('fc'); fx, fy, fz = nb.sep(fc)
    rib = nb.m('COSINE', nb.m('MULTIPLY', nb.m('SUBTRACT', nb.m('ARCTAN2', fz, fy), math.pi / 2), 5.0))
    col = nb.mix(nb.noise(fc, 2.0), hexc('#E9BC20'), hexc('#F7D83C'))
    col = nb.mix(nb.m('MULTIPLY', nb.ss(rib, 0.93, 0.995), 0.5), col, hexc('#B9961C'))
    d, _ = nb.vor(fc, 20.0)
    col = nb.mix(nb.m('MULTIPLY', nb.ss(d, 0.07, 0.035), nb.ss(nb.noise(fc, 1.5), 0.45, 0.65)), col, hexc('#6B4A1E'))
    col = nb.mix(nb.ss(fx, -0.30, -0.08), col, hexc('#3A2812'))
    col = nb.mix(nb.ss(fx, -L / R + 0.45, -L / R + 0.1), col, hexc('#8A8A2A'))
    nb.set('Base Color', col); nb.set('Roughness', 0.34); nb.set('Coat Weight', 0.2)
    return nb.mat

def flesh_papaya():
    nb = NB('flesh'); cx, cy, rr, a = polar(nb)
    n1 = nb.noise(nb.comb(cx, cy, 0.0), 5.0, 3.0, 0.6)
    col = nb.mix(nb.ss(rr, 0.35, 0.95), hexc('#FFA45C'), hexc('#F5682A'))
    col = nb.mix(nb.m('MULTIPLY', n1, 0.3), col, hexc('#FF8A48'))
    cav = nb.m('MULTIPLY', 0.36, nb.m('ADD', 1.0, nb.m('MULTIPLY', 0.12, nb.m('COSINE', nb.m('MULTIPLY', a, 5.0)))))
    dr = nb.m('SUBTRACT', rr, cav)
    inside = nb.ss(dr, 0.0, -0.015)
    col = nb.mix(nb.ss(nb.m('ABSOLUTE', dr), 0.035, 0.0), col, hexc('#FFBC88'))
    col = nb.mix(inside, col, hexc('#B8441E'))
    d, _ = nb.vor(nb.comb(cx, cy, 0.0), 15.0, 'F1', '2D', 0.8)
    seed = nb.m('MULTIPLY', nb.ss(d, 0.33, 0.24), inside)
    col = nb.mix(seed, col, hexc('#121010'))
    col = nb.mix(nb.ss(rr, 0.93, 0.955), col, hexc('#E9B040'))
    col = nb.mix(nb.ss(rr, 0.972, 0.985), col, hexc('#6E9430'))
    fin(nb, col, 0.12); nb.set('Normal', nb.bump(nb.m('ADD', n1, nb.m('MULTIPLY', seed, 2.0)), 0.25, 0.015))
    return nb.mat

def skin_papaya():
    nb = NB('skin'); fc = nb.attr('fc')
    col = nb.mix(nb.noise(fc, 1.5), hexc('#558726'), hexc('#82A83A'))
    col = nb.mix(nb.ss(nb.noise(fc, 1.1, 3.0), 0.48, 0.66), col, hexc('#EDA632'))
    nb.set('Base Color', col); nb.set('Roughness', 0.28); nb.set('Coat Weight', 0.3)
    nb.set('Normal', nb.bump(nb.noise(fc, 20.0), 0.06, 0.01))
    return nb.mat

def flesh_canta():
    nb = NB('flesh'); cx, cy, rr, a = polar(nb)
    n1 = nb.noise(nb.comb(cx, cy, 0.0), 5.0, 3.0, 0.6)
    col = nb.mix(nb.ss(rr, 0.4, 0.86), hexc('#FFB868'), hexc('#F7963C'))
    col = nb.mix(nb.m('MULTIPLY', n1, 0.3), col, hexc('#FFA850'))
    col = nb.mix(nb.ss(rr, 0.84, 0.92), col, hexc('#D3DA9C'))
    col = nb.mix(nb.ss(rr, 0.925, 0.945), col, hexc('#9FAA70'))
    col = nb.mix(nb.ss(rr, 0.97, 0.985), col, hexc('#D2C59C'))
    cav = nb.m('ADD', 0.36, nb.m('MULTIPLY', 0.03, nb.m('SINE', nb.m('MULTIPLY', a, 6.0))))
    inside = nb.ss(nb.m('SUBTRACT', rr, cav), 0.0, -0.02)
    pulp = nb.noise(nb.comb(nb.m('MULTIPLY', rr, 3.0), nb.m('MULTIPLY', a, 4.0), 0.0), 3.0, 3.0, 0.7)
    col = nb.mix(inside, col, nb.mix(pulp, hexc('#D8702A'), hexc('#F4A458')))
    d, _ = nb.vor(nb.comb(nb.m('MULTIPLY', cx, 1.0), nb.m('MULTIPLY', cy, 1.6), 0.0), 11.0, 'F1', '2D', 0.75)
    seed = nb.m('MULTIPLY', nb.m('MULTIPLY', nb.ss(d, 0.30, 0.20), inside), nb.ss(rr, 0.10, 0.16))
    col = nb.mix(seed, col, hexc('#F3E6BC'))
    fin(nb, col, 0.12); nb.set('Normal', nb.bump(nb.m('ADD', nb.m('MULTIPLY', pulp, inside), nb.m('MULTIPLY', seed, 1.5)), 0.3, 0.015))
    return nb.mat

def skin_canta():
    nb = NB('skin'); fc = nb.attr('fc')
    de, _ = nb.vor(fc, 13.0, 'DISTANCE_TO_EDGE', '3D', 1.0)
    net = nb.ss(de, 0.065, 0.02)
    col = nb.mix(nb.noise(fc, 3.0), hexc('#4E5A30'), hexc('#7A8048'))
    col = nb.mix(net, col, hexc('#C8BC94'))
    nb.set('Base Color', col); nb.set('Roughness', 0.62); nb.set('Normal', nb.bump(net, 0.8, 0.02))
    return nb.mat

FLESH = {'lemon': flesh_lemon, 'pomegranate': flesh_pome, 'apple': flesh_apple, 'pineapple': flesh_pine, 'strawberry': flesh_straw,
         'starfruit': flesh_star, 'mango': flesh_mango, 'avocado': flesh_avo, 'banana': flesh_banana, 'papaya': flesh_papaya, 'cantaloupe': flesh_canta}
SKIN = {'lemon': skin_lemon, 'pomegranate': skin_pome, 'apple': skin_apple, 'pineapple': skin_pine, 'strawberry': skin_straw,
        'starfruit': skin_star, 'mango': skin_mango, 'avocado': skin_avo, 'banana': skin_banana, 'papaya': skin_papaya, 'cantaloupe': skin_canta}
M_SKIN = SKIN[FRUIT]()
M_FLESH = FLESH[FRUIT]()
M_FLESH_HALF = flesh_avo(cavity=True) if FRUIT == 'avocado' else M_FLESH
M_JUICE = juice_mat()

# ---------------------------------------------------------------- geometry
def link(ob): scn.collection.objects.link(ob); return ob

def piece(name, u0, u1, nseg=48, xcenter_u=None, flesh=None):
    """solid of revolution between u0,u1 (fruit axis along X, u=0 right tip at x=0, u=1 at x=-L).
    origin at slice centre on axis."""
    u0c, u1c = max(u0, 0.003), min(u1, 0.997)
    span = u1c - u0c
    nst = max(2, int(math.ceil(span / 0.025)) + 1)
    us = [u0c + span * (0.5 - 0.5 * math.cos(math.pi * i / (nst - 1))) if span > 0.2 else u0c + span * i / (nst - 1) for i in range(nst)]
    uc = (u0 + u1) / 2 if xcenter_u is None else xcenter_u
    xc = -uc * L
    bc = BEND(uc)
    bm = bmesh.new()
    lfc = bm.verts.layers.float_vector.new('fc')
    lcs = bm.verts.layers.float_vector.new('cs')
    rings = []
    for u in us:
        r = rad(u); x = -u * L; by = BEND(u) - bc
        ring = []
        for j in range(nseg):
            a = 2 * math.pi * j / nseg
            ra = r * ANG(a)
            y, z = ra * math.cos(a), max(ra * math.sin(a), -ZREST)
            v = bm.verts.new((x - xc, y + by, z)); v[lfc] = (x / R, y / R, z / R); v[lcs] = (math.cos(a), math.sin(a), 0)
            ring.append(v)
        rings.append(ring)
    for k in range(nst - 1):
        for j in range(nseg):
            f = bm.faces.new((rings[k][j], rings[k][(j + 1) % nseg], rings[k + 1][(j + 1) % nseg], rings[k + 1][j]))
            f.smooth = True; f.material_index = 0
    for end, u in ((0, us[0]), (1, us[-1])):
        r = rad(u); x = -u * L; by = BEND(u) - bc
        at_tip = (end == 0 and u0 <= 0.0031) or (end == 1 and u1 >= 0.9969)
        c = bm.verts.new((x - xc, by, 0)); c[lfc] = (x / R, 0, 0); c[lcs] = (0, 0, 0)
        ring = []
        for j in range(nseg):
            a = 2 * math.pi * j / nseg
            ra = max(1e-5, r * ANG(a))
            y, z = ra * math.cos(a), max(ra * math.sin(a), -ZREST)
            v = bm.verts.new((x - xc, y + by, z)); v[lfc] = (x / R, y / R, z / R); v[lcs] = (y / ra, z / ra, 0)
            ring.append(v)
        for j in range(nseg):
            f = bm.faces.new((c, ring[j], ring[(j + 1) % nseg]))
            f.smooth = False; f.material_index = 0 if at_tip else 1
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    me.materials.append(M_SKIN); me.materials.append(flesh or M_FLESH)
    ob = bpy.data.objects.new(name, me); link(ob)
    ob.rotation_mode = 'QUATERNION'
    return ob, xc

def bm_add_cone(bm, r1, r2, depth, seg, mat_idx, M):
    res = bmesh.ops.create_cone(bm, cap_ends=True, cap_tris=False, segments=seg, radius1=r1, radius2=r2, depth=depth)
    vs = res['verts']
    bmesh.ops.transform(bm, matrix=M, verts=vs)
    for f in {f for v in vs for f in v.link_faces}: f.material_index = mat_idx; f.smooth = True

def crown(name, x_end, uc=1.0):
    """crown / stem / leaves at the left end (fruit local x = -L), returned object origin at x_end offset."""
    bm = bmesh.new(); mats = []
    def mat(m):
        if m not in mats: mats.append(m)
        return mats.index(m)
    left = Vector((-L - x_end, BEND(1.0) - BEND(uc), 0))
    def Mat(loc, direction, sx=1, sy=1, sz=1, roll=0.0):
        d = Vector(direction).normalized()
        q = Vector((0, 0, 1)).rotation_difference(d)
        rot = q.to_matrix().to_4x4() @ Matrix.Rotation(roll, 4, 'Z')
        return Matrix.Translation(loc) @ rot @ Matrix.Diagonal((sx, sy, sz, 1))
    if FRUIT == 'lemon':
        g = mat(simple_mat('nub', '#B8B21E', 0.4))
        bm_add_cone(bm, 0.07, 0.025, 0.09, 12, g, Mat(left + Vector((0.01, 0, 0)), (-1, 0, 0)))
    elif FRUIT == 'pomegranate':
        g = mat(M_SKIN)
        bm_add_cone(bm, 0.15, 0.13, 0.12, 16, g, Mat(left + Vector((0.0, 0, 0)), (-1, 0, 0)))
        for k in range(6):
            a = 2 * math.pi * k / 6
            d = Vector((-1.0, 0.55 * math.cos(a), 0.55 * math.sin(a)))
            p = left + Vector((-0.06, 0.12 * math.cos(a), 0.12 * math.sin(a)))
            bm_add_cone(bm, 0.05, 0.0, 0.17, 6, g, Mat(p + d.normalized() * 0.07, d, 1, 0.6, 1, a))
    elif FRUIT == 'apple':
        s = mat(simple_mat('stem', '#5B3A1C', 0.6))
        lf = mat(simple_mat('leaf', '#3D7A26', 0.35))
        bm_add_cone(bm, 0.025, 0.018, 0.26, 8, s, Mat(left + Vector((-0.1, 0, 0.03)), (-1, 0, 0.25)))
        bm_add_cone(bm, 0.11, 0.0, 0.36, 10, lf, Mat(left + Vector((-0.18, -0.05, 0.12)), (-0.6, -0.5, 0.6), 1, 0.12, 1, 0.3))
    elif FRUIT == 'pineapple':
        g = mat(simple_mat('pleaf', '#4F7A33', 0.45))
        g2 = mat(simple_mat('pleaf2', '#6E8F3E', 0.5))
        rr = random.Random(7)
        n = 30
        for k in range(n):
            a = 2 * math.pi * k / 8.0 + k * 0.37
            ring = k / n
            spread = lerp(0.15, 0.95, ring ** 0.8)
            ln = lerp(0.95, 0.45, ring) * rr.uniform(0.85, 1.1)
            d = Vector((-1.0, spread * math.cos(a), spread * math.sin(a))).normalized()
            p = left + Vector((0.05, 0.06 * math.cos(a), 0.06 * math.sin(a)))
            bm_add_cone(bm, 0.075, 0.0, ln, 4, g if k % 2 else g2, Mat(p + d * ln * 0.5, d, 1.0, 0.22, 1.0, a))
    elif FRUIT == 'strawberry':
        g = mat(simple_mat('sleaf', '#3E8A2A', 0.4))
        for k in range(8):
            a = 2 * math.pi * k / 8
            d = Vector((0.35, math.cos(a), math.sin(a))).normalized()
            p = left + Vector((0.06, 0.05 * math.cos(a), 0.05 * math.sin(a)))
            bm_add_cone(bm, 0.07, 0.0, 0.33, 4, g, Mat(p + d * 0.15, d, 1.0, 0.18, 1.0, a))
        bm_add_cone(bm, 0.03, 0.025, 0.18, 8, g, Mat(left + Vector((-0.06, 0, 0)), (-1, 0, 0.15)))
    elif FRUIT in ('starfruit', 'mango', 'avocado', 'papaya'):
        col = {'starfruit': '#7A6A24', 'mango': '#5B4A22', 'avocado': '#5B3A1C', 'papaya': '#6E8A34'}[FRUIT]
        g = mat(simple_mat('stem', col, 0.5))
        bm_add_cone(bm, 0.045, 0.03, 0.12, 10, g, Mat(left + Vector((-0.02, 0, 0.0)), (-1, 0, 0.1)))
    elif FRUIT == 'banana':
        g = mat(simple_mat('bstem', '#7C7A2E', 0.45)); b = mat(simple_mat('bcap', '#3A2A14', 0.6))
        bm_add_cone(bm, 0.11, 0.075, 0.36, 10, g, Mat(left + Vector((-0.16, 0.02, 0.02)), (-1, 0.12, 0.08)))
        bm_add_cone(bm, 0.08, 0.075, 0.04, 10, b, Mat(left + Vector((-0.35, 0.045, 0.035)), (-1, 0.12, 0.08)))
    elif FRUIT == 'cantaloupe':
        g = mat(simple_mat('cstem', '#8A7A4A', 0.6))
        bm_add_cone(bm, 0.06, 0.05, 0.05, 12, g, Mat(left + Vector((0.0, 0, 0)), (-1, 0, 0)))
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    for m in mats: me.materials.append(m)
    ob = bpy.data.objects.new(name, me); link(ob)
    return ob

def make_knife():
    pts = [(1.25, 0.0)]
    for i in range(1, 25):
        y = lerp(1.25, -1.1, i / 24); pts.append((y, 0.0))
    for i in range(1, 13):
        s = i / 12; pts.append((-1.1 - 0.62 * s, 0.34 * s ** 2.2))
    for i in range(1, 13):
        s = i / 12; pts.append((-1.72 + 0.62 * s, 0.34 + 0.28 * math.sin(s * math.pi / 2)))
    for i in range(1, 13):
        s = i / 12; pts.append((-1.1 + 2.35 * s, 0.62 + 0.16 * math.sin(s * math.pi / 2)))
    pts.append((1.25, 0.39))
    bm = bmesh.new(); lv, rv = [], []
    for (y, z) in pts:
        w = 0.0025 + 0.019 * (z / 0.78)
        lv.append(bm.verts.new((-w, y, z))); rv.append(bm.verts.new((w, y, z)))
    bm.faces.new(lv); bm.faces.new(rv[::-1])
    n = len(pts)
    for i in range(n):
        j = (i + 1) % n
        bm.faces.new((lv[i], lv[j], rv[j], rv[i]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new('blade'); bm.to_mesh(me); bm.free()
    nb = NB('steel'); co = nb.objco(); _, oy, oz = nb.sep(co)
    edge = nb.ss(oz, 0.07, 0.04)
    br = nb.noise(nb.comb(nb.m('MULTIPLY', oy, 0.5), nb.m('MULTIPLY', oz, 60.0), 0.0), 3.0)
    nb.set('Base Color', nb.mix(edge, hexc('#D5D9DD'), hexc('#F4F6F8')))
    nb.set('Metallic', 0.82)
    nb.set('Roughness', nb.m('ADD', nb.m('MULTIPLY', br, 0.08), nb.m('SUBTRACT', 0.34, nb.m('MULTIPLY', edge, 0.16))))
    me.materials.append(nb.mat)
    knife = bpy.data.objects.new('knife', me); link(knife)
    knife.rotation_mode = 'QUATERNION'
    steel2 = simple_mat('bolster', '#B8BDC2', 0.22, 1.0)
    black = simple_mat('handle', '#0B0B0C', 0.28, 0.0, 0.4)
    def box(name, cx, cy, cz, sx, sy, sz, m, bevel=0.0):
        bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1.0)
        bmesh.ops.transform(bm, matrix=Matrix.Translation((cx, cy, cz)) @ Matrix.Diagonal((sx, sy, sz, 1)), verts=bm.verts)
        me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); me.materials.append(m)
        ob = bpy.data.objects.new(name, me); link(ob); ob.parent = knife
        if bevel:
            md = ob.modifiers.new('bv', 'BEVEL'); md.width = bevel; md.segments = 3
            for p in me.polygons: p.use_smooth = True
        return ob
    box('bolster', 0, 1.31, 0.6, 0.07, 0.13, 0.42, steel2, 0.015)
    box('grip', 0, 1.98, 0.6, 0.15, 1.24, 0.30, black, 0.06)
    for y in (1.65, 1.98, 2.31):
        bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=16, radius1=0.028, radius2=0.028, depth=0.158)
        bmesh.ops.transform(bm, matrix=Matrix.Translation((0, y, 0.6)) @ Matrix.Rotation(math.pi / 2, 4, 'Y'), verts=bm.verts)
        me = bpy.data.meshes.new('rivet'); bm.to_mesh(me); bm.free(); me.materials.append(steel2)
        ob = bpy.data.objects.new('rivet', me); link(ob); ob.parent = knife
    cu = bpy.data.curves.new('brand', 'FONT'); cu.body = 'UNREAL TEXTURE LAB'
    try: cu.font = bpy.data.fonts.load('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf')
    except Exception: pass
    cu.size = 0.105; cu.align_x = 'CENTER'; cu.align_y = 'CENTER'; cu.space_character = 1.1
    tx = bpy.data.objects.new('brand', cu); link(tx); tx.parent = knife
    tx.data.materials.append(simple_mat('etch', '#3A3D40', 0.55, 1.0))
    tx.location = (-0.0158, 0.05, 0.43); tx.rotation_euler = (math.pi / 2, 0, -math.pi / 2)
    return knife

# ---------------------------------------------------------------- world, table, lights, camera
world = bpy.data.worlds.new('w'); scn.world = world; world.use_nodes = True
world.node_tree.nodes['Background'].inputs[0].default_value = (0.0025, 0.0025, 0.003, 1)

bm = bmesh.new(); bmesh.ops.create_grid(bm, x_segments=1, y_segments=1, size=400)
me = bpy.data.meshes.new('table'); bm.to_mesh(me); bm.free()
nb = NB('table')
rn = nb.noise(nb.objco(), 0.8, 2.0)
nb.set('Base Color', hexc('#050505')); nb.set('Roughness', nb.m('ADD', 0.035, nb.m('MULTIPLY', rn, 0.05)))
nb.set('Specular IOR Level', 0.6)
me.materials.append(nb.mat)
link(bpy.data.objects.new('table', me))

def area(name, loc, target, power, size, color=(1, 1, 1), spread=180):
    ld = bpy.data.lights.new(name, 'AREA'); ld.energy = power; ld.size = size; ld.color = color
    ld.spread = math.radians(spread)
    ob = bpy.data.objects.new(name, ld); link(ob); ob.location = loc
    ob.visible_glossy = False
    ob.rotation_euler = (Vector(loc) - Vector(target)).to_track_quat('Z', 'Y').to_euler()
    return ob
area('key', (-3.2, 1.0, 4.4), (0.4, 0, 0.3), 520, 2.0, (1.0, 0.95, 0.88), 70)
area('rim', (3.2, 4.2, 2.2), (0.4, 0, 0.4), 420, 1.2, (0.85, 0.92, 1.0), 60)
area('fill', (-1.5, -6.5, 3.2), (0.4, 0, 0.4), 120, 3.0, (1, 1, 1), 90)

# soft sheen for the glossy table (only seen in reflections)
bm = bmesh.new(); bmesh.ops.create_grid(bm, x_segments=1, y_segments=1, size=1)
bmesh.ops.transform(bm, matrix=Matrix.Translation((0.8, 9.0, 2.2)) @ Matrix.Rotation(math.pi / 2, 4, 'X') @ Matrix.Diagonal((9, 1.6, 1, 1)), verts=bm.verts)
me = bpy.data.meshes.new('sheen'); bm.to_mesh(me); bm.free()
nbs = NB('sheen'); nbs.N.remove(nbs.b)
em = nbs.node('ShaderNodeEmission'); gx, gy, _ = nbs.sep(nbs.node('ShaderNodeTexCoord').outputs['Generated'])
g = nbs.m('MULTIPLY', nbs.m('SINE', nbs.m('MULTIPLY', gx, math.pi)), nbs.m('SINE', nbs.m('MULTIPLY', gy, math.pi)))
nbs.Lk.new(nbs.m('MULTIPLY', nbs.m('POWER', g, 3.0), 0.10), em.inputs['Strength'])
nbs.Lk.new(em.outputs[0], nbs.out.inputs[0]); me.materials.append(nbs.mat)
for nm, M in (('sheen', Matrix()), ('sheen2', Matrix.Translation((-5.5, -1.0, 0.0)) @ Matrix.Rotation(math.radians(55), 4, 'Z') @ Matrix.Translation((-0.8, -9.0, 0.0)))):
    sh = bpy.data.objects.new(nm, me); link(sh); sh.matrix_world = M
    sh.visible_camera = False; sh.visible_diffuse = False; sh.visible_shadow = False; sh.visible_transmission = False

camd = bpy.data.cameras.new('cam'); camd.lens = 40; camd.sensor_width = 36
cam = bpy.data.objects.new('cam', camd); link(cam); scn.camera = cam
cam.rotation_mode = 'QUATERNION'

# ---------------------------------------------------------------- build objects
knife = make_knife()
KY = 0.62

# 1 CUT halves (fruit centred on x=0)
half_r, xr = piece('halfR', 0.0, 0.5, 64, flesh=M_FLESH_HALF)
half_l, xl = piece('halfL', 0.5, 1.0, 64, flesh=M_FLESH_HALF)
cr1 = crown('crown1', xl, 0.75); cr1.parent = half_l
if 'pit' in F:   # avocado: the whole stone stays in the left half and bulges out of its cut face
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=40, v_segments=24, radius=F['pit'])
    bmesh.ops.transform(bm, matrix=Matrix.Diagonal((1.0, 0.97, 1.05, 1)), verts=bm.verts)
    for f in bm.faces: f.smooth = True
    me = bpy.data.meshes.new('pit'); bm.to_mesh(me); bm.free(); me.materials.append(pit_mat())
    pit = bpy.data.objects.new('pit', me); link(pit); pit.parent = half_l
    pit.location = (-0.5 * L - xl, 0, 0)

# 10,000 CUTS: cut schedule (tau = seconds since T_SPLIT)
DUR = T_FIN - T_SPLIT
T_END = NF / FPS
def rate(tau): return 1.7 + 6.3 * clamp(tau / (DUR - 0.4)) ** 1.5
cuts = [0.30]
while True:
    nxt = cuts[-1] + 1.0 / rate(cuts[-1])
    if nxt > DUR - 0.25: break
    cuts.append(nxt)
NC = len(cuts)
periods = [cuts[k + 1] - cuts[k] for k in range(NC - 1)] + [1.0 / rate(cuts[-1])]
U_END = 0.86
w = [periods[0] * 1.15] + periods[:-1]
tot = sum(w)
ub = [0.0]
for k in range(NC): ub.append(ub[-1] + U_END * w[k] / tot)
slices = []
for k in range(NC):
    ob, xc = piece('s%03d' % k, ub[k], ub[k + 1], 40)
    slices.append((ob, ub[k], ub[k + 1]))
heel, xh = piece('heel', ub[NC], 1.0, 48)
cr2 = crown('crown2', xh, (ub[NC] + 1.0) / 2); cr2.parent = heel

# droplets
bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=2, radius=1.0)
for f in bm.faces: f.smooth = True
drop_me = bpy.data.meshes.new('drop'); bm.to_mesh(drop_me); bm.free(); drop_me.materials.append(M_JUICE)
drops = []  # (obj, t0, p0, v0, size)
G = 14.0
def add_drop(t0, p0, v0, size):
    ob = bpy.data.objects.new('drop', drop_me); link(ob); ob.rotation_mode = 'QUATERNION'
    drops.append((ob, t0, Vector(p0), Vector(v0), size))
TC = 0.42  # 1 CUT moment
for i in range(46):
    side = rng.choice((-1, 1))
    t0 = TC - 0.03 + rng.uniform(0, 0.12)
    p0 = (side * 0.02, rng.uniform(-0.45, 0.35) * R * 2, R + rng.uniform(-0.2, 0.9) * R)
    v0 = (side * rng.uniform(0.4, 2.4), rng.uniform(-2.6, -0.3), rng.uniform(1.0, 4.2))
    add_drop(t0, p0, v0, rng.uniform(0.012, 0.038))
for k in range(NC):
    for i in range(2 if k % 2 == 0 else 1):
        t0 = T_SPLIT + cuts[k] - 0.02
        r_here = rad(ub[k + 1])
        p0 = (rng.uniform(0.0, 0.05), rng.uniform(-0.6, 0.3) * r_here, R + rng.uniform(0.0, 0.8) * r_here)
        v0 = (rng.uniform(-0.6, 1.6), rng.uniform(-1.6, 0.2), rng.uniform(0.6, 2.4))
        add_drop(t0, p0, v0, rng.uniform(0.008, 0.022))

# ---------------------------------------------------------------- animation functions
def knife_cut1(t):
    # starts moving on frame 1, hits the table at TC
    top = 1.45
    if t <= TC:
        p = t / TC; z = top * (1 - (0.35 * p + 0.65 * p * p))
    elif t < TC + 0.12:
        z = 0.0
    else:
        z = 2.3 * eout3((t - TC - 0.12) / 0.55)
    return Vector((0, KY, max(z, 0.0))), Quaternion()

def halves_cut1(t, which):
    sgn = 1 if which == 'R' else -1
    base = Vector(((xr if which == 'R' else xl) + L / 2, BEND(0.25 if which == 'R' else 0.75), ZREST))
    if t < TC: return base, Quaternion()
    p = (t - TC) / 0.55
    e = eoutback(p, 1.3)
    tt = t - TC
    ang = math.radians(68) * e + math.radians(7) * math.exp(-5 * tt) * math.sin(16 * tt) * (1 if p > 0.4 else 0)
    q_sw = Quaternion((0, 0, 1), sgn * ang)
    n_sw = q_sw @ Vector((-sgn, 0, 0))
    n_tilt = (n_sw + Vector((0, 0, 0.16 * e))).normalized()
    q = n_sw.rotation_difference(n_tilt) @ q_sw
    loc = base + Vector((sgn * 0.32 * e, -0.08 * e, 0.0))
    return loc, q

# feed / knife for 10k part (tau)
H_TOP = R + R * 1.0 + 0.12
def feed(tau):
    if tau < 0.22:
        return lerp(-3.8, ub[1] * L, eout3(tau / 0.22))
    F = ub[1] * L
    for k in range(NC - 1):
        a, P = cuts[k], periods[k]
        s0, s1 = a + 0.22 * P, a + 0.52 * P
        if tau <= s0: return F
        F = lerp(ub[k + 1] * L, ub[k + 2] * L, smooth((tau - s0) / (s1 - s0)))
        if tau <= s1: return F
        F = ub[k + 2] * L
    return F

def knife_10k(tau):
    if tau < cuts[0] - 0.16:
        z = H_TOP
    elif tau <= cuts[0]:
        z = H_TOP * (1 - ein2((tau - (cuts[0] - 0.16)) / 0.16))
    else:
        z = None
        for k in range(NC - 1):
            a, b = cuts[k], cuts[k + 1]
            if a <= tau < b:
                P = b - a; p = (tau - a) / P
                hp = 0.48
                z = H_TOP * eout3(p / hp) if p < hp else H_TOP * (1 - ein2((p - hp) / (1 - hp)))
                break
        if z is None:
            z = H_TOP * eout3((tau - cuts[-1]) / 0.25)
    tilt = 0.0
    loc = Vector((0, KY, z))
    if tau > DUR:  # finale: lift away
        e = smooth((tau - DUR) / 0.6)
        loc = Vector((0, KY + 2.5 * e, H_TOP + 2.5 * e))
    return loc, Quaternion((1, 0, 0), tilt)

DF = 0.34
thick = [(ub[k + 1] - ub[k]) * L for k in range(NC)]
rmax = [max(rad(ub[k]), rad(ub[k + 1])) for k in range(NC)]

def lay_pose(center, ang, k, tilt_deg, spin):
    """slice lying (freshly cut face up), leaning along the CCW tangent at angle ang."""
    T = Vector((-math.sin(ang), math.cos(ang), 0))
    tilt = math.radians(tilt_deg)
    n = (Vector((0, 0, 1)) * math.cos(tilt) + T * math.sin(tilt)).normalized()
    Xl = -n
    Yl = Vector((math.cos(ang), math.sin(ang), 0))
    Yl = (Yl - Xl * Yl.dot(Xl)).normalized()
    Zl = Xl.cross(Yl)
    Yl2 = Yl * math.cos(spin) + Zl * math.sin(spin)
    Zl2 = Xl.cross(Yl2)
    q = Matrix((Xl, Yl2, Zl2)).transposed().to_quaternion()
    pos = Vector((center.x, center.y, thick[k] / 2 * math.cos(tilt) + rmax[k] * math.sin(tilt) + 0.004))
    return pos, q

# compact fan while cutting: slices dealt like cards along a spiral right of the knife
spacing = [max(0.085, thick[k] / math.sin(math.radians(32)) + 0.006) for k in range(NC)]
PC = Vector((1.45 + 0.1 * L, 0.35, 0))
pile_slot = {}
sig = 0.0
ang = math.radians(192)
for k in range(NC):
    if k: sig += spacing[k]
    rr_ = 0.82 + 0.10 * sig
    if k: ang += spacing[k] / rr_
    c = PC + Vector((rr_ * math.cos(ang), rr_ * math.sin(ang), 0))
    tilt = max(9.0, math.degrees(math.asin(min(0.95, thick[k] / spacing[k] * 1.12))))
    pile_slot[k] = lay_pose(c, ang, k, tilt, rng.uniform(0, 6.283))
px = [pile_slot[k][0].x for k in range(NC)]; py = [pile_slot[k][0].y for k in range(NC)]
PILE_X1 = max(px) + R
PILE_Y0 = min(py) - R
PILE_LEN = PILE_X1

def pile_pose(k, tau):
    return pile_slot[k]

# wide fan for the finale
FAN_C = Vector((0.6, 0.9, 0))
RADII = [3.15, 2.1] if NC <= 75 else [3.75, 2.8, 1.85]   # outer arc first
RS = RADII[0] / 3.15
cnt = [int(round(NC * r / sum(RADII))) for r in RADII]; cnt[-1] = NC - sum(cnt[:-1])
A0, A1 = math.radians(196), math.radians(344)
fan_slot = {}
ftilt = math.degrees(math.asin(min(0.9, max(thick) / (RADII[0] * (A1 - A0) / cnt[0]) + 0.08)))
ftilt = max(12.0, ftilt)
k = 0
for ai, (Rf, n) in enumerate(zip(RADII, cnt)):
    for i in range(n):
        ang = lerp(A0 + 0.06 * ai, A1 - 0.06 * ai, i / max(1, n - 1))
        fan_slot[k] = lay_pose(FAN_C + Vector((Rf * math.cos(ang), Rf * math.sin(ang), 0)), ang, k, ftilt, rng.uniform(0, 6.283))
        k += 1

def slice_pose(k, tau):
    ob, u0, u1 = slices[k]
    umid = (u0 + u1) / 2
    tk = cuts[k]
    if tau < tk:
        return Vector((feed(tau) - umid * L, BEND(umid), ZREST)), Quaternion()
    if tau < tk + DF:
        p = (tau - tk) / DF
        start = Vector((ub[k + 1] * L - umid * L, BEND(umid), ZREST))
        end, qe = pile_pose(k, tk + DF)
        e = smooth(p)
        pos = start.lerp(end, e)
        pos.x = lerp(start.x, end.x, eout3(p))
        pos.z = lerp(start.z, end.z, ein2(p)) + 0.35 * math.sin(math.pi * p) * (1 - p)
        return pos, Quaternion().slerp(qe, eout3(p * 1.2))
    pp, qp = pile_pose(k, tau)
    if tau <= DUR:
        b = tau - (tk + DF)
        pp = pp + Vector((0, 0, 0.025 * math.exp(-14 * b) * abs(math.sin(22 * b))))
        return pp, qp
    st = DUR + 0.05 + 0.95 * (k / max(1, NC - 1))
    p = (tau - st) / 0.7
    if p <= 0: return pp, qp
    e = eoutback(p, 1.2) if p < 1 else 1.0
    ep = clamp(p)
    fpos, fq = fan_slot[k]
    pos = pp.lerp(fpos, e)
    pos.z += 0.5 * math.sin(math.pi * ep)
    return pos, qp.slerp(fq, smooth(ep))

def heel_pose(tau):
    umid = (ub[NC] + 1.0) / 2
    base = Vector((feed(tau) - umid * L, BEND(umid), ZREST))
    if tau <= DUR + 0.2: return base, Quaternion()
    e = smooth((tau - DUR - 0.2) / 0.9)
    target = FAN_C + Vector((0.0, -1.05 * RS, R))
    target.z = ZREST
    q = Quaternion((0, 0, 1), -math.radians(80) * e)
    return base.lerp(target, e), q

def drop_pose(d, t):
    ob, t0, p0, v0, size = d
    if t < t0: return Vector((0, 0, -5)), Quaternion(), Vector((1e-4,) * 3)
    dt = t - t0
    # landing time
    a, b, c = -0.5 * G, v0.z, p0.z - size
    disc = b * b - 4 * a * c
    tl = (-b - math.sqrt(disc)) / (2 * a)
    if dt < tl:
        pos = p0 + v0 * dt + Vector((0, 0, -0.5 * G * dt * dt))
        vel = v0 + Vector((0, 0, -G * dt))
        st = 1 + min(0.8, vel.length * 0.05)
        q = Vector((0, 0, 1)).rotation_difference(vel.normalized())
        return pos, q, Vector((size / st ** 0.5, size / st ** 0.5, size * st))
    pl = p0 + v0 * tl + Vector((0, 0, -0.5 * G * tl * tl))
    e = eout3((dt - tl) / 0.12)
    pl.z = lerp(size, size * 0.18, e)
    sx = size * lerp(1, 1.9, e)
    return pl, Quaternion(), Vector((sx, sx, lerp(size, size * 0.25, e)))

def visible(obj_set, t):
    return (t < T_SPLIT) if obj_set == 1 else (t >= T_SPLIT)

def cam_pose(t):
    if t < T_SPLIT:
        p = t / T_SPLIT
        loc = vlerp((-0.9, -6.6, 2.5), (-0.7, -5.6, 2.1), smooth(p) * 0.6 + p * 0.4)
        tgt = vlerp((0, 0, 0.45), (0, -0.15, 0.38), p)
        lens = 50
    else:
        tau = t - T_SPLIT
        view_w = L + PILE_X1 + 0.6
        cx = (-L + PILE_X1) / 2 - 0.3
        d = Vector((-0.36, -0.86, 0.62)).normalized()
        D = view_w * 1.12
        p = clamp(tau / DUR)
        tgt = Vector((cx, -0.3, 0.55))
        loc1 = tgt + Quaternion((0, 0, 1), math.radians(-4 + 8 * p)) @ d * (D * (1.0 - 0.06 * p))
        lens = 40
        if tau > DUR:
            e = smooth((tau - DUR) / 1.3)
            ftgt = FAN_C + Vector((0, -2.0 * RS, 0.0))
            ftgt.x = FAN_C.x
            fd = Vector((-0.12, -0.72, 0.95)).normalized()
            q = clamp((tau - DUR - 1.3) / (T_END - T_FIN - 1.3))
            loc2 = ftgt + fd * (10.8 * RS * (1 - 0.05 * q))
            loc = loc1.lerp(loc2, e); tgt = tgt.lerp(ftgt, e)
        else:
            loc = loc1
    q = (loc - tgt).to_track_quat('Z', 'Y')
    return loc, q, lens

# ---------------------------------------------------------------- bake
def bake(ob, frames, fn, with_scale=False):
    """fn(t) -> (loc, quat[, scale])"""
    if ob.animation_data is None: ob.animation_data_create()
    act = bpy.data.actions.new(ob.name + 'A'); ob.animation_data.action = act
    data = [fn((f - 1) / FPS) for f in frames]
    prevq = None
    qs = []
    for d in data:
        q = d[1].copy()
        if prevq is not None and prevq.dot(q) < 0: q.negate()
        qs.append(q); prevq = q
    chans = [('location', 3, lambda i: data[i][0]), ('rotation_quaternion', 4, lambda i: qs[i])]
    if with_scale: chans.append(('scale', 3, lambda i: data[i][2]))
    for path, n, get in chans:
        for c in range(n):
            fc = act.fcurve_ensure_for_datablock(ob, path, index=c)
            fc.keyframe_points.add(len(frames))
            co = []
            for i, f in enumerate(frames): co += [f, get(i)[c]]
            fc.keyframe_points.foreach_set('co', co)
            fc.keyframe_points.foreach_set('interpolation', [1] * len(frames))
            fc.update()

ALL = list(range(1, NF + 1))
SPLIT_F = int(round(T_SPLIT * FPS)) + 1   # first 10k frame (blender frame index)
HIDE = Vector((0, 0, -20)), Quaternion(), Vector((1e-4,) * 3)

def with_vis(fn, set_id):
    def g(t):
        if not visible(set_id, t): return HIDE
        r = fn(t)
        return (r[0], r[1], Vector((1, 1, 1))) if len(r) == 2 else r
    return g

bake(knife, ALL, lambda t: knife_cut1(t) if t < T_SPLIT else knife_10k(t - T_SPLIT))
bake(half_r, ALL, with_vis(lambda t: halves_cut1(t, 'R'), 1), True)
bake(half_l, ALL, with_vis(lambda t: halves_cut1(t, 'L'), 1), True)
for k in range(NC):
    ob = slices[k][0]
    bake(ob, ALL, with_vis(lambda t, k=k: slice_pose(k, t - T_SPLIT), 2), True)
bake(heel, ALL, with_vis(lambda t: heel_pose(t - T_SPLIT), 2), True)
for d in drops:
    set_id = 1 if d[1] < T_SPLIT else 2
    f0 = max(1, int(d[1] * FPS))
    fr = [1] + list(range(f0, NF + 1)) if f0 > 1 else ALL
    def fn(t, d=d, set_id=set_id):
        if not visible(set_id, t): return HIDE
        return drop_pose(d, t)
    bake(d[0], fr, fn, True)

def cam_fn(t):
    loc, q, lens = cam_pose(t); return loc, q
bake(cam, ALL, cam_fn)
# lens keyframes
camd.lens = 50; camd.keyframe_insert('lens', frame=1); camd.keyframe_insert('lens', frame=SPLIT_F - 1)
camd.lens = 40; camd.keyframe_insert('lens', frame=SPLIT_F)

# ---------------------------------------------------------------- render settings
r = scn.render
r.engine = 'CYCLES'
if A.get('engine') == 'eevee':
    r.engine = 'BLENDER_EEVEE'
    ee = scn.eevee; ee.taa_render_samples = int(A['samples']); ee.use_raytracing = True
    try: ee.ray_tracing_options.resolution_scale = '2'
    except Exception as e: print(e)
    ee.use_shadows = True
cy = scn.cycles
cy.device = 'CPU'
cy.samples = int(A['samples'])
cy.use_adaptive_sampling = True
cy.adaptive_threshold = 0.08
cy.use_denoising = True
try: cy.denoiser = 'OPENIMAGEDENOISE'
except Exception: pass
cy.max_bounces = 4; cy.diffuse_bounces = 1; cy.glossy_bounces = 2; cy.transmission_bounces = 4
cy.transparent_max_bounces = 4; cy.caustics_reflective = False; cy.caustics_refractive = False
cy.sample_clamp_indirect = 4.0
try:
    cy.denoising_prefilter = 'FAST'; cy.denoising_quality = 'BALANCED'
except Exception as e: print('dn', e)
cy.adaptive_min_samples = 2
cy.blur_glossy = 1.0
r.use_motion_blur = True
for ob in scn.objects:
    if ob == knife or ob.parent == knife: ob.visible_shadow = False
for ob in scn.objects:
    ob.cycles.use_motion_blur = ob.name in ('knife','bolster','grip','rivet','rivet.001','rivet.002','brand')
r.motion_blur_shutter = 0.18
r.use_persistent_data = True
rx = int(round(1920 * int(A['res']) / 1600.0)) * 16   # 67 -> 1280x720 (even, exact 16:9)
r.resolution_x, r.resolution_y = rx, rx * 9 // 16
r.resolution_percentage = 100
r.image_settings.file_format = 'PNG'
r.image_settings.color_mode = 'RGB'
r.image_settings.compression = 15
try:
    scn.view_settings.view_transform = 'Standard'
    scn.view_settings.look = 'Medium High Contrast'
except Exception as e:
    print('look fail', e)
scn.view_settings.exposure = -1.15
r.filepath = A['out']

info = dict(fruit=FRUIT, cuts=[T_SPLIT + c for c in cuts], ncuts=NC, t_cut1=TC)
os.makedirs(A['out'], exist_ok=True)
with open(os.path.join(A['out'], 'cuts.json'), 'w') as f: json.dump(info, f)
print('NCUTS', NC, 'PILE_LEN', round(PILE_LEN, 2))
if A['save']: bpy.ops.wm.save_as_mainfile(filepath=A['save'])

fs = A['frames']
if '-' in fs and ',' not in fs:
    a, b = map(int, fs.split('-'))
    scn.frame_start, scn.frame_end = a, b
    r.use_overwrite = False; r.use_placeholder = True
    bpy.ops.render.render(animation=True)
else:
    for f in [int(x) for x in fs.split(',')]:
        scn.frame_set(f)
        r.filepath = os.path.join(A['out'], '%04d.png' % f)
        bpy.ops.render.render(write_still=True)
