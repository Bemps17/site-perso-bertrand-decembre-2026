import bpy, math, random, sys
from mathutils import Vector, Matrix, Euler
mode, sortie, L, H, ech = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]), int(sys.argv[5])
random.seed(11)
bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene; R = random.uniform
col = S.collection

def maille(nom, v, f, uv, mat, lisse=True):
    m = bpy.data.meshes.new(nom); m.from_pydata(v, [], f); m.update()
    if uv:
        c = m.uv_layers.new()
        for b in m.loops: c.data[b.index].uv = uv[b.vertex_index]
    if lisse: m.shade_smooth()
    m.materials.append(mat); return m

def feuille_mat(nom, vert, clair, veines, pas, angle, rug=.35, trans=.45):
    mat = bpy.data.materials.new(nom); 
    try: mat.use_nodes = True
    except Exception: pass
    n = mat.node_tree.nodes; l = mat.node_tree.links; n.clear()
    N = lambda t, **k: [x := n.new(t), [setattr(x, a, b) for a, b in k.items()]][0]
    uv = N('ShaderNodeUVMap'); sep = N('ShaderNodeSeparateXYZ'); l.new(uv.outputs[0], sep.inputs[0])
    def M(op, a, b=0., c=0.):
        x = N('ShaderNodeMath', operation=op)
        for i, q in enumerate((a, b, c)):
            if hasattr(q, 'is_linked'): l.new(q, x.inputs[i])
            elif i < len(x.inputs): x.inputs[i].default_value = q
        return x.outputs[0]
    t, s = sep.outputs[0], sep.outputs[1]              # t le long, s de -1 à 1
    a = M('ABSOLUTE', s)
    onde = M('SINE', M('MULTIPLY', M('SUBTRACT', t, M('MULTIPLY', a, angle)), pas * 6.283))
    fin = M('POWER', M('MULTIPLY_ADD', onde, .5, .5), 10.)
    milieu = M('SUBTRACT', 1., M('SMOOTH_MIN', M('MULTIPLY', a, 16.), 1., .2))
    v = M('MINIMUM', M('ADD', M('MULTIPLY', fin, .55), M('MAXIMUM', milieu, 0.)), 1.)
    obj = N('ShaderNodeObjectInfo'); bruit = N('ShaderNodeTexNoise'); bruit.inputs['Scale'].default_value = 5
    g = N('ShaderNodeTexCoord'); l.new(g.outputs['Object'], bruit.inputs['Vector'])
    melange = N('ShaderNodeMix', data_type='RGBA'); melange.inputs[6].default_value = (*vert, 1); melange.inputs[7].default_value = (*clair, 1)
    l.new(M('MULTIPLY_ADD', obj.outputs['Random'], .6, M('MULTIPLY', bruit.outputs[0], .4)), melange.inputs[0])
    nerv = N('ShaderNodeMix', data_type='RGBA'); nerv.inputs[7].default_value = (*veines, 1)
    l.new(M('MULTIPLY', v, .5), nerv.inputs[0]); l.new(melange.outputs[2], nerv.inputs[6])
    p = N('ShaderNodeBsdfPrincipled'); l.new(nerv.outputs[2], p.inputs['Base Color']); p.inputs['Roughness'].default_value = rug
    bosse = N('ShaderNodeBump'); bosse.inputs['Strength'].default_value = .5; bosse.inputs['Distance'].default_value = .02
    l.new(M('MULTIPLY', v, -1.), bosse.inputs['Height']); l.new(bosse.outputs[0], p.inputs['Normal'])
    tr = N('ShaderNodeBsdfTranslucent'); hs = N('ShaderNodeHueSaturation'); hs.inputs['Value'].default_value = 2.6; hs.inputs['Hue'].default_value = .475
    l.new(nerv.outputs[2], hs.inputs['Color']); l.new(hs.outputs[0], tr.inputs[0])
    mx = N('ShaderNodeMixShader'); mx.inputs[0].default_value = trans
    l.new(p.outputs[0], mx.inputs[1]); l.new(tr.outputs[0], mx.inputs[2])
    o = N('ShaderNodeOutputMaterial'); l.new(mx.outputs[0], o.inputs[0]); return mat

def ecorce(nom, c1, c2, ech_):
    mat = bpy.data.materials.new(nom)
    try: mat.use_nodes = True
    except Exception: pass
    n = mat.node_tree.nodes; l = mat.node_tree.links; p = n.get('Principled BSDF') or n.new('ShaderNodeBsdfPrincipled')
    tc = n.new('ShaderNodeTexCoord'); mp = n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (ech_, ech_, ech_ * .22)
    b = n.new('ShaderNodeTexNoise'); b.inputs['Detail'].default_value = 9; b.inputs['Scale'].default_value = 3
    mousse = n.new('ShaderNodeTexNoise'); mousse.inputs['Scale'].default_value = 1.3; mousse.inputs['Detail'].default_value = 6
    r = n.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].color = (*c1, 1); r.color_ramp.elements[1].color = (*c2, 1)
    r.color_ramp.elements[0].position = .35; r.color_ramp.elements[1].position = .7
    rm = n.new('ShaderNodeValToRGB'); rm.color_ramp.elements[0].position = .48; rm.color_ramp.elements[1].position = .6
    mx = n.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.inputs[7].default_value = (.035, .075, .012, 1)
    bp = n.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .9; bp.inputs['Distance'].default_value = .06
    l.new(tc.outputs['Object'], mp.inputs[0]); l.new(mp.outputs[0], b.inputs['Vector']); l.new(tc.outputs['Object'], mousse.inputs['Vector'])
    l.new(b.outputs[0], r.inputs[0]); l.new(mousse.outputs[0], rm.inputs[0]); l.new(rm.outputs[0], mx.inputs[0]); l.new(r.outputs[0], mx.inputs[6])
    l.new(mx.outputs[2], p.inputs['Base Color']); l.new(b.outputs[0], bp.inputs['Height']); l.new(bp.outputs[0], p.inputs['Normal'])
    p.inputs['Roughness'].default_value = .85; return mat

M_ban = feuille_mat('ban', (.018, .085, .008), (.05, .17, .012), (.16, .30, .05), 34, .10)
M_mon = feuille_mat('mon', (.008, .050, .010), (.018, .09, .012), (.10, .22, .05), 9, .30, .22, .35)
M_pal = feuille_mat('pal', (.012, .06, .008), (.045, .14, .012), (.10, .2, .03), 0, 0, .4)
M_fou = feuille_mat('fou', (.02, .09, .008), (.07, .19, .015), (.1, .2, .03), 0, 0, .5, .5)
M_can = feuille_mat('can', (.010, .048, .006), (.04, .12, .010), (.08, .16, .03), 7, .3, .4, .5)
M_tronc = ecorce('tronc', (.018, .012, .008), (.10, .075, .05), 2.2)
M_liane = ecorce('liane', (.02, .015, .008), (.07, .055, .03), 6)
M_sol = ecorce('sol', (.010, .008, .004), (.05, .035, .018), 1.2)

def lame(nom, mat, longueur, large, prof, pli, chute, nt=60, ns=16, garde=None, onde=0.):
    """Une feuille : t le long de la nervure, s de part et d'autre."""
    v, uv, f = [], [], []; x = z = 0.; ang = 0.
    for i in range(nt + 1):
        t = i / nt; ang = -chute * t ** 1.3
        if i: x += math.cos(ang) * longueur / nt; z += math.sin(ang) * longueur / nt
        w = large * prof(t)
        for j in range(ns + 1):
            s = j / ns * 2 - 1
            h = abs(s) * w * pli + onde * w * math.sin(t * 31 + s * 2 + (3 if s > 0 else 0)) * abs(s) ** 2
            v.append((x - math.sin(ang) * h, s * w, z + math.cos(ang) * h)); uv.append((t, s))
    k = ns + 1
    for i in range(nt):
        for j in range(ns):
            t, s = (i + .5) / nt, (j + .5) / ns * 2 - 1
            if garde and not garde(t, s): continue
            f.append((i * k + j, i * k + j + 1, (i + 1) * k + j + 1, (i + 1) * k + j))
    return maille(nom, v, f, uv, mat)

ovale = lambda t: max(.02, math.sin(math.pi * min(1, t ** .75))) ** .7
coeur = lambda t: max(.01, (1 - t) ** .62 * min(1, (t * 9 + .35)) ** .5 * 1.05)
bananes = []
for k in range(4):
    dech = [(R(.15, .92), random.choice((-1, 1)), R(.12, .6), R(.003, .010)) for _ in range(9 + k * 4)]
    bananes.append(lame(f'ban{k}', M_ban, 2.6, .36, ovale, R(.1, .35), R(.9, 1.7), 170, 18,
        lambda t, s, d=dech: not any(s * c > p and abs(t - abs(s) * .10 - q) < e * (abs(s) - p + .1) * 2.4 for q, c, p, e in d), .05))
def trou(t, s):
    a = abs(s); u = (t - a * .30) * 9; q = abs(u - round(u))
    fente = a > .42 and q < .17 * min(1, (a - .42) * 5) and .02 < t < .9
    oeil = ((u - round(u)) / .17) ** 2 + ((a - .24) / .07) ** 2 < 1 and .12 < t < .7
    return not (fente or oeil)
monst = [lame(f'mon{k}', M_mon, .62, .33, coeur, R(.05, .2), R(.5, 1.2), 150, 60, trou, .03) for k in range(3)]
petites = [lame(f'pet{k}', M_can, .34, .085, ovale, .25, R(.4, 1.2), 14, 6) for k in range(3)]

def fronde(nom, mat, longueur, n, foliole, large, chute, tombe, base=.12):
    v, uv, f = [], [], []; x = z = 0.
    for i in range(n):
        t = i / n; a = .15 - chute * t ** 1.4
        x += math.cos(a) * longueur / n; z += math.sin(a) * longueur / n
        if t < base: continue
        lon = foliole * math.sin(math.pi * min(1, (t - base) / (1 - base) * .86 + .14)) ** .75 * R(.88, 1.06)
        for c in (-1, 1):
            av = .35 + .8 * t + R(-.08, .08); d0 = Vector((math.sin(av), c * math.cos(av), .30)).normalized()
            p = Vector((x, 0, z)); k0 = len(v); np = 6
            for q in range(np + 1):
                u = q / np; w = large * math.sin(math.pi * (u * .86 + .13)) ** .8
                d = (d0 + Vector((0, 0, -tombe * u * u * 1.5))).normalized()
                if q: p = p + d * lon / np
                cote = Vector((math.cos(av), -c * math.sin(av), 0))
                for s in (-1, 0, 1): v.append(tuple(p + cote * w * s + Vector((0, 0, abs(s) * w * .4)))); uv.append((u, s))
            for q in range(np):
                for s in (0, 1): b = k0 + q * 3 + s; f.append((b, b + 1, b + 4, b + 3))
    # la nervure
    x = z = 0.; k0 = len(v)
    for i in range(n):
        t = i / n; a = .15 - chute * t ** 1.4; x += math.cos(a) * longueur / n; z += math.sin(a) * longueur / n
        w = .022 * longueur / 3 * (1 - t * .85)
        v += [(x, -w, z), (x, 0, z + w), (x, w, z)]; uv += [(t, .9)] * 3
        if i: 
            b = k0 + i * 3
            f += [(b - 3, b - 2, b + 1, b), (b - 2, b - 1, b + 2, b + 1)]
    return maille(nom, v, f, uv, mat)
palmes = [fronde(f'pal{k}', M_pal, 3.2, 84, .78, .020, R(1., 1.7), R(.5, 1.1)) for k in range(4)]
fougeres = [fronde(f'fou{k}', M_fou, 1.15, 70, .20, .0095, R(1.2, 1.9), .4, .08) for k in range(3)]

def pose(m, lieu, rot, e=1.):
    o = bpy.data.objects.new(m.name, m); o.location = lieu; o.rotation_euler = rot; o.scale = (e,) * 3 if not hasattr(e, '__len__') else e
    col.objects.link(o); return o
def rosette(ms, lieu, n, e, lever, varie=.35):
    d = R(0, 6.28)
    for i in range(n): pose(random.choice(ms), lieu, (R(-.25, .25), -(lever + R(-varie, varie)), d + i * 2.4 + R(-.2, .2)), e * R(.75, 1.15))
# un rameau de petites feuilles, réuni en un seul maillage pour la canopée
def rameau(nom):
    v, uv, f = [], [], []
    for i in range(130):
        m = random.choice(petites); r = R(.1, 1) ** .6
        T = Matrix.Translation(Vector((R(-1, 1), R(-1, 1), R(-.45, .45))) * r) @ Euler((R(-.7, .7), R(-.5, 1.1), R(0, 6.28))).to_matrix().to_4x4() @ Matrix.Scale(R(.7, 1.35), 4)
        k = len(v); v += [tuple(T @ x.co) for x in m.vertices]; f += [tuple(k + q for q in p.vertices) for p in m.polygons]
        U = [None] * len(m.vertices)
        for b in m.loops: U[b.vertex_index] = tuple(m.uv_layers[0].data[b.index].uv)
        uv += U
    return maille(nom, v, f, uv, M_can)
rameaux = [rameau(f'ram{k}') for k in range(4)]

def tube(points, rayons, mat):
    c = bpy.data.curves.new('t', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = 1; c.bevel_resolution = 5; s = c.splines.new('NURBS'); s.points.add(len(points) - 1)
    for p, q, r in zip(s.points, points, rayons): p.co = (*q, 1); p.radius = r
    s.use_endpoint_u = True; s.order_u = 3; c.materials.append(mat); o = bpy.data.objects.new('t', c); col.objects.link(o)
def tronc(x, y, r, h=16, plante=True):
    pen = (R(-.06, .06), R(-.05, .05))
    pts = [(x + pen[0] * z + R(-.09, .09) * (z > 1), y + pen[1] * z + R(-.09, .09), z) for z in [-.4, .3, 1, 2.2, 4, 6, 8.5, 11, h]]
    tube(pts, [r * k for k in (2.6, 1.7, 1.25, 1.05, 1, .95, .9, .85, .75)], M_tronc)
    for a in range(5):  # contreforts
        d = a * 1.26 + R(-.3, .3); tube([(x + math.cos(d) * r * k, y + math.sin(d) * r * k, z) for k, z in ((.5, 2.2), (1.2, 1), (2.4, .3), (4.2, -.1))], [r * .3, r * .32, r * .26, r * .1], M_tronc)
    if plante:
        for _ in range(int(16 + r * 40)):
            z = R(.3, 7); d = R(0, 6.28); pose(random.choice(monst), (x + math.cos(d) * r * 1.05, y + math.sin(d) * r * 1.05, z), (R(-.3, .3), R(.2, .9), d), R(.6, 1.25))
        for _ in range(2):
            z = R(2.5, 6); d = R(-2.6, -.5); rosette(fougeres, (x + math.cos(d) * r, y + math.sin(d) * r, z), 11, R(.7, 1.1), .3)
def liane(a, b, creux, r):
    pts = [tuple(Vector(a).lerp(Vector(b), i / 8) - Vector((R(-.05, .05), R(-.05, .05), creux * math.sin(math.pi * i / 8)))) for i in range(9)]
    tube(pts, [r] * 9, M_liane)

S.render.engine = 'CYCLES'; S.cycles.device = 'CPU'; S.cycles.samples = ech; S.cycles.use_denoising = True; S.cycles.use_adaptive_sampling = True
S.cycles.adaptive_threshold = .03
S.cycles.max_bounces = 8; S.cycles.transmission_bounces = 4; S.cycles.volume_bounces = 0; S.cycles.sample_clamp_indirect = 4
S.render.threads_mode = 'FIXED'; S.render.threads = 4
S.render.resolution_x, S.render.resolution_y = L, H
S.view_settings.view_transform = 'AgX'
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); col.objects.link(cam); S.camera = cam
w = bpy.data.worlds.new('w'); S.world = w
try: w.use_nodes = True
except Exception: pass
fd = w.node_tree.nodes.get('Background') or w.node_tree.nodes.new('ShaderNodeBackground')

if mode == 'fond':
    S.view_settings.exposure = .55
    try: S.view_settings.look = 'AgX - High Contrast'
    except Exception as e: print(e)
    cam.location = (0, -7.5, 1.7); cam.rotation_euler = (math.radians(97), 0, 0); cam.data.lens = 25
    cam.data.dof.use_dof = True; cam.data.dof.focus_distance = 11; cam.data.dof.aperture_fstop = 1.4
    fd.inputs[0].default_value = (.70, .92, .55, 1); fd.inputs[1].default_value = .30
    n = 60; v = [(-30 + 60 * i / n, -10 + 70 * j / n, .35 * math.sin(i * .7) * math.cos(j * .5) + .10 * abs(-30 + 60 * i / n) ** 1.1 * .6) for j in range(n + 1) for i in range(n + 1)]
    f = [(j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i) for j in range(n) for i in range(n)]
    pose(maille('sol', v, f, None, M_sol), (0, 0, 0), (0, 0, 0))
    haut = lambda x: .06 * abs(x) ** 1.1
    for x, y, r in ((-4.3, 0.5, .34), (4.9, 2.2, .42), (-7.4, 5, .5), (2.9, 9, .30), (-2.6, 11, .27), (7.6, 9.5, .5), (-5.6, 14, .4), (5.2, 17, .34), (-1.2, 21, .3), (1.6, 25, .34), (-9.5, 18, .5), (10.5, 20, .55), (-4.4, 28, .4), (4.5, 31, .4), (-12, 30, .5), (12, 32, .5)): tronc(x, y, r, 16, y < 20)
    for x, y in ((-3.2, 3.6), (3.6, 5.6), (-6, 9), (6.3, 12.5), (-2.9, 16), (3, 20), (8.6, 4.4), (-9.4, 11), (-6.5, 22), (7.4, 25)):
        h = R(1.4, 3.6); tube([(x, y, haut(x) - .2), (x + R(-.2, .2), y, h * .6), (x + R(-.3, .3), y, h)], [.1, .075, .06], M_tronc); rosette(palmes, (x, y, h), 13, R(.75, 1.1), .55, .5)
    for x, y in ((-3, 0), (3.4, .6), (-5.2, 4), (5.8, 4.6), (2.3, 6.8), (-2.5, 7.4), (4.4, 10.5), (-4.6, 12), (-1.9, 13.5), (2, 14.6), (7.4, 1)): rosette(bananes, (x, y, haut(x) + .2), 9, R(.75, 1.15), 1.0, .3)
    for _ in range(150):
        y = R(-3.5, 24); x = random.choice((-1, 1)) * (R(.7, 9) if y > 1 else R(1.6, 6)); rosette(fougeres, (x, y, haut(x) + .05), 10, R(.6, 1.35), .75, .3)
    for _ in range(90):
        y = R(-3, 16); x = random.choice((-1, 1)) * R(1.1, 8); rosette(monst, (x, y, haut(x) + R(.2, .7)), 5, R(.7, 1.3), .5, .4)
    # canopée : ouverte au centre, pour laisser tomber la lumière
    for _ in range(620):
        x, y, z = R(-14, 14), R(-4, 34), R(5.2, 12)
        if abs(x - .6) < 1.5 + .05 * y and random.random() < .86 and y > 2: continue
        pose(random.choice(rameaux), (x, y, z), (R(-.4, .4), R(-.4, .4), R(0, 6.28)), R(.8, 1.7))
    for _ in range(130):
        s = random.choice((-1, 1)); y = R(1, 30); pose(random.choice(rameaux), (s * R(3.2, 13), y, R(1.6, 6)), (R(-.4, .4), R(-.4, .4), R(0, 6.28)), R(.6, 1.2))
    for a, b, c, r in (((-4.3, .5, 7.2), (4.9, 2.2, 7.8), 2.6, .035), ((-7.4, 5, 8.5), (2.9, 9, 7.6), 3.0, .045), ((4.9, 2.2, 6.4), (-2.6, 11, 9), 2.4, .03), ((7.6, 9.5, 9), (-5.6, 14, 9), 3.6, .05), ((-3.6, 1.6, 9), (-3.3, 1.8, .2), 0, .03), ((3.7, 2.4, 9), (4.1, 2.2, 0), 0, .028), ((1.9, 8.6, 11), (2.1, 8.4, 2.6), 0, .03), ((-1.9, 9, 11), (-2.2, 9.2, 1.2), 0, .026)): liane(a, b, c, r)
    sun = bpy.data.objects.new('s', bpy.data.lights.new('s', 'SUN')); sun.data.energy = 34; sun.data.color = (1, .80, .46); sun.data.angle = .012
    sun.rotation_euler = Vector((.42, -.75, -1.05)).to_track_quat('-Z', 'Y').to_euler(); col.objects.link(sun)
    # la brume
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 14, 8)); b = bpy.context.object; b.scale = (44, 44, 18)
    m = bpy.data.materials.new('brume')
    try: m.use_nodes = True
    except Exception: pass
    nt = m.node_tree; nt.nodes.clear(); vs = nt.nodes.new('ShaderNodeVolumeScatter'); vs.inputs['Density'].default_value = .021; vs.inputs['Anisotropy'].default_value = .55; vs.inputs['Color'].default_value = (.80, .95, .80, 1)
    nt.links.new(vs.outputs[0], nt.nodes.new('ShaderNodeOutputMaterial').inputs['Volume']); b.data.materials.append(m)
if mode == 'devant':
    # un cadre de feuilles proches, sur fond transparent
    S.render.film_transparent = True; S.view_settings.exposure = -.2
    cam.location = (0, 0, 0); cam.rotation_euler = (math.radians(90), 0, 0); cam.data.type = 'ORTHO'; cam.data.ortho_scale = 4
    a = 4 / max(L, H); X, Z = L * a / 2, H * a / 2
    fd.inputs[0].default_value = (.5, .8, .45, 1); fd.inputs[1].default_value = .35
    for sx in (-1, 1):
        for _ in range(9): 
            z = R(-Z, Z * .95); pose(random.choice(monst), (sx * (X + R(.0, .25)), 2 + R(-.4, .4), z), (R(1.0, 1.7), R(-.6, .6), (3.14 if sx > 0 else 0) + R(-.5, .5)), R(.9, 1.6))
        for _ in range(4): pose(random.choice(palmes), (sx * (X + .5), 2.6 + R(-.3, .3), R(-Z, Z)), (R(-.5, .5), R(-.9, .5), (3.14 if sx > 0 else 0) + R(-.5, .5)), R(.42, .6))
        for _ in range(6): pose(random.choice(fougeres), (sx * (X + .1), 1.6 + R(-.2, .2), -Z + R(-.1, .6)), (R(-.4, .4), R(-1.1, -.2), (3.14 if sx > 0 else 0) + R(-.6, .6)), R(.7, 1.1))
        pose(random.choice(bananes), (sx * (X + .5), 3, Z * R(.4, 1.1)), (R(.6, 1.4), R(.2, .7), (3.14 if sx > 0 else 0)), .75)
    for v, e, c in ((( .5, .8, -.9), 9, (1, .85, .5)), ((-.6, -.3, -.8), 1.2, (.6, .9, .8))):
        sun = bpy.data.objects.new('s', bpy.data.lights.new('s', 'SUN')); sun.data.energy = e; sun.data.color = c; sun.rotation_euler = Vector((v[0], -v[1], v[2])).to_track_quat('-Z', 'Y').to_euler(); col.objects.link(sun)
S.render.image_settings.file_format = 'PNG'; S.render.filepath = sortie
bpy.ops.render.render(write_still=True)
