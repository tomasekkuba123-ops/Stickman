"""KIWI - brown fuzzy egg, bright green translucent flesh with white rays, white core and a ring
of tiny black seeds; light green juice; soft, wet sound."""
from core import (Shape, NV, nodes_mat, N, math_node, mad, ramp, smooth, band, mix_rgb, noise, voronoi,
                  combine, bump, mat_simple, gn_scatter)

NAME = "kiwi"
LABEL = "KIWI"
GSCALE = 2.2          # small fruit: falls faster in hero-scale units
CAM_DIST = 0.92
HALF_TILT = 32
KICK = 0.9

JUICE = dict(color=(0.62, 0.88, 0.30), transmission=0.5, puddle_color=(0.55, 0.80, 0.22),
             puddle_transmission=0.6, puddle=0.55, amount=0.6, drop_size=0.9)


def shape():
    # egg: the right end a bit fuller, slightly squashed sideways, low lumps
    return Shape(A=1.6, B=1.12, C=1.05, prof=(1.0, 0.06, 0.1), lump=0.013, lump_scale=1.3,
                 seed=4, flat_from=0.6, flat_k=0.28)


PULP_ORIG = (0.0, 1.12 * 0.86, 0.0)   # crumbs: deeper green from just under the skin
PULP = 0.55
PULP_SIZE = 0.7


def mat_skin(sh):
    m, nt, bsdf = nodes_mat("KiwiSkin")
    nv = NV(nt, sh)
    o = nv.o
    mott = noise(nt, o, 3.0, 6, 0.6)
    blot = noise(nt, o, 9.0, 4, 0.55)
    col = mix_rgb(nt, mott, (0.030, 0.018, 0.007), (0.060, 0.036, 0.015))
    col = mix_rgb(nt, smooth(nt, blot, 0.55, 0.7), col, (0.035, 0.02, 0.008))
    # pale lenticels / specks
    sp = voronoi(nt, o, 70, 1.0)
    speck = smooth(nt, sp.outputs["Distance"], 0.12, 0.05)
    col = mix_rgb(nt, math_node(nt, "MULTIPLY", speck, val_b=0.45), col, (0.16, 0.11, 0.055))
    # stem scar (left end) and blossom tip (right end): dark, slightly shiny
    scar = smooth(nt, nv.x, -0.955, -0.99)
    tip = smooth(nt, nv.x, 0.975, 0.995)
    ends = math_node(nt, "MAXIMUM", scar, tip)
    col = mix_rgb(nt, ends, col, (0.025, 0.016, 0.008))
    nt.links.new(col, bsdf.inputs["Base Color"])
    nt.links.new(mad(nt, mott, 0.15, 0.72), bsdf.inputs["Roughness"])
    bsdf.inputs["Specular IOR Level"].default_value = 0.35
    bsdf.inputs["Sheen Weight"].default_value = 0.35
    bsdf.inputs["Sheen Roughness"].default_value = 0.45
    bsdf.inputs["Sheen Tint"].default_value = (0.6, 0.45, 0.28, 1)
    # fine wrinkles + pores
    w = noise(nt, o, 22, 6, 0.65, distortion=0.4)
    h = math_node(nt, "ADD", w, math_node(nt, "MULTIPLY", speck, val_b=-0.3))
    bump(nt, h, 0.35, 0.02, bsdf)
    return m


def mat_flesh(sh):
    m, nt, bsdf = nodes_mat("KiwiFlesh")
    nv = NV(nt, sh)
    o = nv.o
    rn = mad(nt, noise(nt, o, 4.0, 4), 0.06, -0.03)
    rho = math_node(nt, "ADD", nv.rho, rn)
    th = nv.th
    # radial rays (white streaks from the core out to the seed ring), wavy
    wav = mad(nt, noise(nt, o, 2.5, 3), 3.0, -1.5)
    ph = math_node(nt, "ADD", math_node(nt, "MULTIPLY", th, val_b=21.0), wav)
    ray = math_node(nt, "ABSOLUTE", math_node(nt, "SINE", ph))
    ray = smooth(nt, ray, 0.26, 0.07)
    ray_zone = band(nt, rho, 0.10, 0.15, 0.40, 0.56)
    ray = math_node(nt, "MULTIPLY", ray, ray_zone)
    # colour by radius: cream core -> pale yellow-green inner zone -> vivid green -> olive under the skin
    base = ramp(nt, rho, [
        (0.00, (0.62, 0.62, 0.40)),
        (0.10, (0.58, 0.60, 0.33)),
        (0.15, (0.30, 0.48, 0.05)),
        (0.40, (0.17, 0.42, 0.010)),
        (0.60, (0.10, 0.36, 0.004)),
        (0.90, (0.075, 0.30, 0.003)),
        (0.965, (0.09, 0.22, 0.01)),
        (1.00, (0.07, 0.045, 0.018)),
    ])
    col = mix_rgb(nt, math_node(nt, "MULTIPLY", ray, val_b=0.7), base, (0.55, 0.62, 0.30))
    # skin layer near the very ends of the fruit
    col = mix_rgb(nt, smooth(nt, nv.r, 0.965, 0.99), col, (0.07, 0.045, 0.018))
    # seeds: polar Voronoi -> 2-3 staggered rows of tiny black seeds in a ring, radially elongated
    pv = combine(nt, math_node(nt, "MULTIPLY", th, val_b=13.0), math_node(nt, "MULTIPLY", rho, val_b=16.0),
                 math_node(nt, "MULTIPLY", nv.x, val_b=16.0))
    v = voronoi(nt, pv, 1.0, 0.85)
    seed = smooth(nt, v.outputs["Distance"], 0.40, 0.31)
    seed_zone = band(nt, rho, 0.22, 0.26, 0.46, 0.52)
    sepc = N(nt, "ShaderNodeSeparateColor")
    nt.links.new(v.outputs["Color"], sepc.inputs[0])
    keep = math_node(nt, "GREATER_THAN", sepc.outputs[0], val_b=0.2)
    end_fade = smooth(nt, math_node(nt, "ABSOLUTE", nv.x), 0.93, 0.8)
    seedm = math_node(nt, "MULTIPLY", math_node(nt, "MULTIPLY", seed, seed_zone),
                      math_node(nt, "MULTIPLY", keep, end_fade))
    # a little translucent halo round each seed
    halo = math_node(nt, "MULTIPLY", smooth(nt, v.outputs["Distance"], 0.4, 0.2), seed_zone)
    col = mix_rgb(nt, math_node(nt, "MULTIPLY", halo, val_b=0.25), col, (0.30, 0.50, 0.06))
    # fine radial streaks through all of the flesh
    streak = noise(nt, combine(nt, math_node(nt, "MULTIPLY", th, val_b=60.0), math_node(nt, "MULTIPLY", rho, val_b=2.0),
                               math_node(nt, "MULTIPLY", nv.x, val_b=3.0)), 1.0, 2)
    col = mix_rgb(nt, 1.0, col, ramp(nt, streak, [(0.3, (0.82, 0.82, 0.82)), (0.7, (1.12, 1.1, 1.0))]), blend="MULTIPLY")
    col = mix_rgb(nt, seedm, col, (0.012, 0.009, 0.006))
    nt.links.new(col, bsdf.inputs["Base Color"])
    # translucent, juicy, glossy
    g = voronoi(nt, o, 90, 1.0)
    rough = mad(nt, g.outputs["Distance"], 0.15, 0.4)
    nt.links.new(rough, bsdf.inputs["Roughness"])
    bsdf.inputs["Subsurface Weight"].default_value = 0.2
    bsdf.inputs["Subsurface Radius"].default_value = (0.35, 0.8, 0.12)
    bsdf.inputs["Subsurface Scale"].default_value = 0.03
    bsdf.inputs["Coat Weight"].default_value = 0.32
    bsdf.inputs["Coat Roughness"].default_value = 0.025
    bsdf.inputs["Coat IOR"].default_value = 1.34
    bsdf.inputs["Specular IOR Level"].default_value = 0.2
    # fibrous relief along the rays + seed bumps + fine cell grain
    fib = noise(nt, combine(nt, math_node(nt, "MULTIPLY", th, val_b=40.0), math_node(nt, "MULTIPLY", rho, val_b=3.0),
                            math_node(nt, "MULTIPLY", nv.x, val_b=4.0)), 1.0, 3)
    h = math_node(nt, "ADD", fib, math_node(nt, "MULTIPLY", g.outputs["Distance"], val_b=0.15))
    h = math_node(nt, "ADD", h, math_node(nt, "MULTIPLY", seedm, val_b=0.8))
    bump(nt, h, 0.12, 0.01, bsdf)
    # uneven wet film: breaks the coat highlight into glints instead of one white sheet
    wet = noise(nt, o, 18, 3, 0.5)
    wb = N(nt, "ShaderNodeBump")
    wb.inputs["Strength"].default_value = 0.1
    wb.inputs["Distance"].default_value = 0.02
    nt.links.new(wet, wb.inputs["Height"])
    nt.links.new(wb.outputs[0], bsdf.inputs["Coat Normal"])
    return m


def mat_hair():
    m, nt, bsdf = mat_simple("KiwiFuzz", (0.06, 0.04, 0.018), rough=0.6)
    bsdf.inputs["Specular IOR Level"].default_value = 0.4
    return m


def materials(c):
    sh = c.shape
    c.hairmat = mat_hair()
    return [mat_skin(sh), mat_flesh(sh)]


def decorate(c, ob, kind):
    if kind in ("whole", "half", "slice"):
        gn_scatter(ob, "hair", c.skin, 14000.0, c.hairmat, seed=3, length=0.1, radius=0.0045, lean=(0.8, 1.3))
    if kind in ("half", "slice") or (kind == "piece" and c.phase == 100):
        gn_scatter(ob, "drops", c.flesh, 4.0 if kind != "piece" else 3.0, c.juice, size=(0.012, 0.03), seed=5)
