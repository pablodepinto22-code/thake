"""Exporta la cámara para la web: malla compacta, luz horneada y sombra del suelo.

Uso: python exportar.py <grabado.ttf> <grabado-ancho.ttf> <salida> [lado] [muestras]
"""
import json, math, os, struct, sys, time, zlib, gzip
sys.path.insert(0, os.path.dirname(__file__))
import bpy
import numpy as np
from PIL import Image, ImageFilter
import escena, modelo

F1, F2, SAL = sys.argv[1:4]
LADO = int(sys.argv[4]) if len(sys.argv) > 4 else 2048
SPP = int(sys.argv[5]) if len(sys.argv) > 5 else 48
SIN_LUZ = {'blanco', 'amarillo', 'lcd', 'vidrio', 'vidrio2', 'vidrio3', 'pantalla'}
SOMBRA = 44.0  # semilado del suelo horneado
t0 = time.time()
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
P = modelo.construir(F1, F2)
M = escena.materiales()
nombres = list(M)
for o in P:
    o.data.materials.clear()
    o.data.materials.append(M[o['mat']])
    escena.suavizar(o)


def unir(obs, nombre):
    bpy.ops.object.select_all(action='DESELECT')
    for o in obs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = obs[0]
    bpy.ops.object.convert(target='MESH')
    if len(obs) > 1:
        bpy.ops.object.join()
    r = bpy.context.view_layer.objects.active
    r.name = nombre
    return r


con = lambda f: [o for o in P if f(o)]
# Conjuntos que giran en la web: 1 anillo de foco, 2 anillo de diafragma, 3 piñón.
GIROS = ('foco', 'iris', 'pinon')
giro = lambda o: next((i + 1 for i, g in enumerate(GIROS) if o.name.startswith(g)), 0)
cuerpo = con(lambda o: o['mat'] not in SIN_LUZ)
# Se etiqueta el giro de cada pieza antes de unir.
for o in cuerpo:
    at = o.data.attributes.new('foco', 'FLOAT', 'FACE')
    at.data.foreach_set('value', [float(giro(o))] * len(o.data.polygons))
pintados = [con(lambda o, g=g: o['mat'] in ('blanco', 'amarillo', 'pantalla') and giro(o) == g) for g in range(3)]
# El texto de la pantalla lo dibuja la web en directo; en las fijas es geometría.
for o in con(lambda o: o['mat'] == 'lcd'):
    P.remove(o)
    bpy.data.objects.remove(o)
vidrios = con(lambda o: o['mat'].startswith('vidrio'))
pinturas = [unir(g, f'pintura-{i}') for i, g in enumerate(pintados)]
base = unir(cuerpo, 'base')

# ------------------------------------------------ UV de luz y horneado
bpy.context.view_layer.objects.active = base
bpy.ops.object.mode_set(mode='EDIT')
bpy.ops.mesh.select_all(action='SELECT')
bpy.ops.uv.smart_project(angle_limit=math.radians(60), island_margin=1.6 / LADO, margin_method='FRACTION', area_weight=0.2)
bpy.ops.object.mode_set(mode='OBJECT')
print('uv', round(time.time() - t0, 1), flush=True)

sue = escena.suelo(modelo.SUELO)
sue.is_shadow_catcher = False
me = sue.data
k = SOMBRA
s2 = bpy.data.meshes.new('sombra')
s2.from_pydata([(-k, modelo.SUELO + .002, k), (k, modelo.SUELO + .002, k), (k, modelo.SUELO + .002, -k), (-k, modelo.SUELO + .002, -k)], [], [(0, 1, 2, 3)])
s2.materials.append(me.materials[0])
uv = s2.uv_layers.new(name='uv')
for i, c in enumerate([(0, 0), (1, 0), (1, 1), (0, 1)]):
    uv.data[i].uv = c
losa = bpy.data.objects.new('losa', s2)
sc.collection.objects.link(losa)

escena.cycles(64, SPP)
sc.cycles.use_denoising = False
sc.cycles.max_bounces = 5
for m in M.values():
    n = m.node_tree.nodes.get('Principled BSDF')
    if n:
        n.inputs['Metallic'].default_value = 0  # los metales no tienen difusa que hornear


def hornear(ob, lado, nombre):
    img = bpy.data.images.new(nombre, lado, lado, float_buffer=True)
    for m in ob.data.materials:
        nt = m.node_tree
        for x in [x for x in nt.nodes if x.name.startswith('destino')]:
            nt.nodes.remove(x)
        t = nt.nodes.new('ShaderNodeTexImage')
        t.name = 'destino'
        t.image = img
        nt.nodes.active = t
    bpy.ops.object.select_all(action='DESELECT')
    ob.select_set(True)
    bpy.context.view_layer.objects.active = ob
    bpy.ops.object.bake(type='DIFFUSE', pass_filter={'DIRECT', 'INDIRECT'}, margin=3, use_clear=True)
    return np.array(img.pixels[:], dtype=np.float32).reshape(lado, lado, 4)[::-1, :, :3].mean(axis=2)


def filtrar(a, veces=1):
    """Mediana 3x3: quita el grano del trazado sin emborronar las islas."""
    for _ in range(veces):
        p = np.pad(a, 1, mode='edge')
        v = np.stack([p[1 + dy:p.shape[0] - 1 + dy, 1 + dx:p.shape[1] - 1 + dx] for dy in (-1, 0, 1) for dx in (-1, 0, 1)])
        a = np.median(v, axis=0)
    return a


os.makedirs(SAL, exist_ok=True)
info = {'max': {}, 'suelo': modelo.SUELO, 'sombra': SOMBRA}
for tema, enc in (('claro', True), ('oscuro', False)):
    for o in [o for o in bpy.data.objects if o.type == 'LIGHT']:
        bpy.data.objects.remove(o)
    escena.luces(enc)
    sue.hide_render = False
    losa.hide_render = True
    a = filtrar(hornear(base, LADO, 'luz' + tema))
    mx = float(np.percentile(a, 99.8))
    info['max'][tema] = round(mx, 4)
    im = Image.fromarray((np.sqrt(np.clip(a / mx, 0, 1)) * 255).round().astype('uint8'))
    im.save(f'{SAL}/luz-{tema}.webp', quality=82, method=6)
    im.resize((LADO // 2, LADO // 2), Image.LANCZOS).save(f'{SAL}/luz-{tema}-m.webp', quality=80, method=6)
    # Sombra: proporción de luz del papel con la cámara y sin ella.
    sue.hide_render = True
    losa.hide_render = False
    objs = [base, *pinturas, *vidrios]
    sc.cycles.samples = 220
    con_c = hornear(losa, 512, 'sc')
    for o in objs:
        o.hide_render = True
    sin_c = hornear(losa, 512, 'ss')
    for o in objs:
        o.hide_render = False
    sc.cycles.samples = SPP
    r = np.clip(1 - con_c / np.maximum(sin_c, 1e-4), 0, 1)
    y, x = np.mgrid[-1:1:512j, -1:1:512j]
    r *= escena.desvanecer(np.hypot(x, y) * SOMBRA)
    Image.fromarray((r * 255).round().astype('uint8')).filter(ImageFilter.GaussianBlur(2.6)).save(f'{SAL}/sombra-{tema}.webp', quality=80, method=6)
    print(tema, 'max', mx, round(time.time() - t0, 1), flush=True)


# ------------------------------------------------------------ malla
def extraer(ob, con_uv):
    me = ob.data
    me.calc_loop_triangles()
    nl = len(me.loops)
    vi = np.empty(nl, int); me.loops.foreach_get('vertex_index', vi)
    co = np.empty(len(me.vertices) * 3, 'f4'); me.vertices.foreach_get('co', co)
    no = np.empty(nl * 3, 'f4'); me.corner_normals.foreach_get('vector', no)
    uv = np.zeros(nl * 2, 'f4')
    if con_uv:
        me.uv_layers.active.data.foreach_get('uv', uv)
    nt = len(me.loop_triangles)
    tl = np.empty(nt * 3, int); me.loop_triangles.foreach_get('loops', tl)
    tp = np.empty(nt, int); me.loop_triangles.foreach_get('polygon_index', tp)
    mi = np.empty(len(me.polygons), int); me.polygons.foreach_get('material_index', mi)
    fo = np.zeros(len(me.polygons), 'f4')
    if 'foco' in me.attributes:
        me.attributes['foco'].data.foreach_get('value', fo)
    return co.reshape(-1, 3)[vi], no.reshape(-1, 3), uv.reshape(-1, 2), tl.reshape(-1, 3), np.array([nombres.index(m.name) for m in me.materials])[mi][tp], np.round(fo[tp]).astype(int)


ESC = 1500.0  # posiciones en int16
grupos, buf_v, buf_i = [], [], []
nv = 0
for ob, conuv, foco_fijo in ((base, True, None), *((p, False, i) for i, p in enumerate(pinturas)), *((v, False, 0) for v in vidrios)):
    co, no, uv, tri, mat, fo = extraer(ob, conuv)
    if foco_fijo is not None:
        fo = np.full(len(tri), foco_fijo)
    for m in np.unique(mat):
        for g in range(4):
            sel = tri[(mat == m) & (fo == g)]
            if not len(sel):
                continue
            l = sel.reshape(-1)
            q = np.concatenate([np.round(co[l] * ESC).astype('i4'), np.round(no[l] * 127).astype('i4'), np.round(uv[l] * 65535).astype('i4')], axis=1)
            u, inv = np.unique(q, axis=0, return_inverse=True)
            inv = inv.reshape(-1)
            # Orden de primer uso: los índices consecutivos comprimen mucho mejor.
            prim = np.full(len(u), len(inv)); np.minimum.at(prim, inv, np.arange(len(inv)))
            orden = np.argsort(prim); nuevo = np.empty(len(u), int); nuevo[orden] = np.arange(len(u))
            u = u[orden]; inv = nuevo[inv]
            grupos.append({'m': nombres[m], 'giro': g, 'uv': int(conuv), 'v': len(u), 'i': len(inv)})
            buf_v.append(u); buf_i.append(inv)

# Flujos separados por atributo y en diferencias, después gzip.
partes = []
for u, i, g in zip(buf_v, buf_i, grupos):
    d = lambda a: np.diff(a, prepend=0)
    def bytes2(a):
        a = (d(a) & 0xffff).astype('<u2'); return (a & 255).astype('u1').tobytes() + (a >> 8).astype('u1').tobytes()
    for c in range(3): partes.append(bytes2(u[:, c]))
    for c in range(3, 6): partes.append((d(u[:, c]) & 255).astype('u1').tobytes())
    if g['uv']:
        for c in (6, 7): partes.append(bytes2(u[:, c]))
    di = np.diff(i, prepend=0)
    z = ((di << 1) ^ (di >> 63)).astype('<u4')
    for b in range(3): partes.append(((z >> (8 * b)) & 255).astype('u1').tobytes())
info |= {'escala': ESC, 'grupos': grupos,
         'materiales': {n: [*c, metal, rug, grano] for n, (c, metal, rug, grano) in escena.MATERIALES.items()},
         'vidrios': escena.VIDRIOS,
         # Radiancia de cada panel (medida en Cycles: 0,325 · P / área).
         'luces': [{'pos': pos, 'hacia': hacia, 'w': w, 'h': h, 'claro': round(.325 * p1 / (w * h), 3), 'oscuro': round(.325 * p0 / (w * h), 3), 'tinte': c}
                   for n, pos, hacia, w, h, p1, p0, c in escena.LUCES]}
cab = json.dumps(info, separators=(',', ':')).encode()
crudo = struct.pack('<I', len(cab)) + cab + b''.join(partes)
open(f'{SAL}/camara.bin', 'wb').write(gzip.compress(crudo, 9, mtime=0))
print('vertices', sum(g['v'] for g in grupos), 'triangulos', sum(g['i'] for g in grupos) // 3, 'crudo', len(crudo))
for f in sorted(os.listdir(SAL)):
    print(f, os.path.getsize(f'{SAL}/{f}'))
print('total', round(time.time() - t0, 1))
