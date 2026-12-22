"""Cámara de cine de Thake: geometría.

Ejes de la web: X hacia la izquierda de la cámara, Y arriba, Z hacia delante.
El eje óptico es (0, 0, z) y 1 unidad equivale a 10,5 mm. Las piezas se crean
ya en esas coordenadas, por lo que Blender se usa sin su convención de Z arriba.
"""
import math
import bmesh
import bpy
from mathutils import Matrix, Vector

SUELO = -9.75
PIEZAS = []


def _objeto(nombre, bm, mat, suave=35):
    me = bpy.data.meshes.new(nombre)
    bm.normal_update()
    bm.to_mesh(me)
    bm.free()
    ob = bpy.data.objects.new(nombre, me)
    bpy.context.scene.collection.objects.link(ob)
    ob['mat'] = mat
    ob['suave'] = suave
    PIEZAS.append(ob)
    return ob


def bisel(ob, ancho, segs=2, angulo=30):
    m = ob.modifiers.new('bisel', 'BEVEL')
    m.width = ancho
    m.segments = segs
    m.limit_method = 'ANGLE'
    m.angle_limit = math.radians(angulo)
    m.harden_normals = False
    return ob


def girar(ob, eje, grados, centro):
    c = Vector(centro)
    ob.data.transform(Matrix.Translation(c) @ Matrix.Rotation(math.radians(grados), 4, eje) @ Matrix.Translation(-c))
    return ob


def caja(n, w, h, d, x, y, z, mat, r=0.12, segs=2):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1)
    bmesh.ops.scale(bm, vec=(w, h, d), verts=bm.verts)
    bmesh.ops.translate(bm, vec=(x, y, z), verts=bm.verts)
    ob = _objeto(n, bm, mat)
    return bisel(ob, r, segs) if r else ob


def prisma(n, puntos, x0, x1, mat, r=0.08, segs=2, eje='x', huecos=()):
    """Extruye un contorno. eje='x': puntos (z, y). eje='z': puntos (x, y)."""
    bm = bmesh.new()
    def cara(pts):
        vs = [bm.verts.new((x0, p[1], p[0]) if eje == 'x' else (p[0], p[1], x0)) for p in pts]
        return bm.faces.new(vs)
    f = cara(puntos)
    res = bmesh.ops.extrude_face_region(bm, geom=[f])
    vs = [v for v in res['geom'] if isinstance(v, bmesh.types.BMVert)]
    bmesh.ops.translate(bm, vec=((x1 - x0, 0, 0) if eje == 'x' else (0, 0, x1 - x0)), verts=vs)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    ob = _objeto(n, bm, mat)
    for h in huecos:
        cortar(ob, h)
    return bisel(ob, r, segs) if r else ob


def redondeado(x0, y0, x1, y1, r, n=6):
    pts = []
    for cx, cy, a0 in ((x1 - r, y1 - r, 0), (x0 + r, y1 - r, 90), (x0 + r, y0 + r, 180), (x1 - r, y0 + r, 270)):
        for i in range(n + 1):
            a = math.radians(a0 + 90 * i / n)
            pts.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    return pts


def cortar(ob, cortador):
    """Boolean inmediato: el cortador desaparece."""
    m = ob.modifiers.new('corte', 'BOOLEAN')
    m.object = cortador
    m.solver = 'EXACT'
    bpy.context.view_layer.objects.active = ob
    # Los cortes van antes que los biseles, como en el mecanizado real.
    while ob.modifiers[0].name != m.name:
        bpy.ops.object.modifier_move_up(modifier=m.name)
    bpy.ops.object.modifier_apply(modifier=m.name)
    if cortador in PIEZAS:
        PIEZAS.remove(cortador)
    bpy.data.objects.remove(cortador)
    return ob


def torno(n, perfil, mat, segs=128, eje='z', centro=(0, 0, 0), cerrado=False, suave=30):
    """Revolución de un perfil [(a, r)] alrededor del eje; a es la cota axial."""
    bm = bmesh.new()
    anillos = []
    for a, r in perfil:
        if r < 1e-5:
            anillos.append([bm.verts.new(_eje(a, 0, 0, eje, centro))])
        else:
            anillos.append([bm.verts.new(_eje(a, r * math.cos(t), r * math.sin(t), eje, centro))
                            for t in (2 * math.pi * i / segs for i in range(segs))])
    pares = list(zip(anillos, anillos[1:])) + ([(anillos[-1], anillos[0])] if cerrado else [])
    for A, B in pares:
        for i in range(segs):
            j = (i + 1) % segs
            q = [A[i % len(A)], B[i % len(B)], B[j % len(B)], A[j % len(A)]]
            q = list(dict.fromkeys(q))
            if len(q) > 2:
                bm.faces.new(q)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return _objeto(n, bm, mat, suave)


def _eje(a, u, v, eje, c):
    p = {'z': (u, v, a), 'x': (a, u, v), 'y': (u, a, v)}[eje]
    return (p[0] + c[0], p[1] + c[1], p[2] + c[2])


def cilindro(n, r, largo, x, y, z, mat, eje='z', segs=48, b=0.05):
    h = largo / 2
    return torno(n, [(h, 0), (h, r - b), (h - b, r), (-h + b, r), (-h, r - b), (-h, 0)], mat, segs, eje, (x, y, z))


def tubo_hueco(n, re, ri, z0, z1, mat, segs=128, b=0.05):
    return torno(n, [(z1, ri), (z1, re - b), (z1 - b, re), (z0 + b, re), (z0, re - b), (z0, ri)], mat, segs, cerrado=True)


def corona(n, r, z0, z1, dientes, prof, mat, ri=None, centro=(0, 0), sub=1):
    """Engranaje recto (paso 0,8) con el diente en trapecio y cantos matados."""
    ri = ri or r - prof - 0.35
    perfil = []
    for i in range(dientes):
        for frac, rr in ((0.02, r - prof), (0.22, r - prof), (0.36, r), (0.64, r), (0.78, r - prof)):
            a = 2 * math.pi * (i + frac) / dientes
            perfil.append((rr * math.cos(a), rr * math.sin(a)))
    bm = bmesh.new()
    c = 0.07
    capas = []
    for z, k in ((z0, 1 - c / r), (z0 + c, 1), (z1 - c, 1), (z1, 1 - c / r)):
        capas.append([bm.verts.new((centro[0] + x * k, centro[1] + y * k, z)) for x, y in perfil])
    m = len(perfil)
    dentro = [[bm.verts.new((centro[0] + ri * math.cos(math.atan2(y, x)), centro[1] + ri * math.sin(math.atan2(y, x)), z))
               for x, y in perfil] for z in (z0, z1)]
    for A, B in ((dentro[0], capas[0]), (capas[0], capas[1]), (capas[1], capas[2]), (capas[2], capas[3]), (capas[3], dentro[1])):
        for i in range(m):
            bm.faces.new((A[i], A[(i + 1) % m], B[(i + 1) % m], B[i]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return _objeto(n, bm, mat, 25)


def cable(n, puntos, r, mat='goma', res=10):
    cu = bpy.data.curves.new(n, 'CURVE')
    cu.dimensions = '3D'
    cu.bevel_depth = r
    cu.bevel_resolution = 3
    cu.resolution_u = res
    sp = cu.splines.new('BEZIER')
    sp.bezier_points.add(len(puntos) - 1)
    for bp, p in zip(sp.bezier_points, puntos):
        bp.co = p
        bp.handle_left_type = bp.handle_right_type = 'AUTO'
    ob = bpy.data.objects.new(n, cu)
    bpy.context.scene.collection.objects.link(ob)
    dg = bpy.context.evaluated_depsgraph_get()
    me = bpy.data.meshes.new_from_object(ob.evaluated_get(dg))
    bpy.data.objects.remove(ob)
    ob = bpy.data.objects.new(n, me)
    bpy.context.scene.collection.objects.link(ob)
    ob['mat'] = mat
    ob['suave'] = 60
    PIEZAS.append(ob)
    return ob


FUENTES = {}


def rotulo(texto, alto, fuente, transformar, mat='blanco', n='rotulo'):
    """Texto como geometría fina (pintura de los grabados), sin texturas."""
    if fuente not in FUENTES:
        FUENTES[fuente] = bpy.data.fonts.load(fuente)
    cu = bpy.data.curves.new(n, 'FONT')
    cu.body = texto
    cu.font = FUENTES[fuente]
    cu.size = alto / 0.7
    cu.align_x = 'CENTER'
    cu.align_y = 'BOTTOM_BASELINE'
    cu.resolution_u = 2
    ob = bpy.data.objects.new(n, cu)
    bpy.context.scene.collection.objects.link(ob)
    dg = bpy.context.evaluated_depsgraph_get()
    me = bpy.data.meshes.new_from_object(ob.evaluated_get(dg))
    bpy.data.objects.remove(ob)
    for v in me.vertices:
        v.co = transformar(v.co.x, v.co.y)
    ob = bpy.data.objects.new(n, me)
    bpy.context.scene.collection.objects.link(ob)
    ob['mat'] = mat
    ob['suave'] = 60
    PIEZAS.append(ob)
    return ob


def en_barril(r, z, ang, inverso=False):
    """Sobre un cilindro de radio r; el texto avanza en ángulo, legible desde atrás
    (como lo lee el foquista) o desde delante si inverso."""
    s = 1 if inverso else -1
    return lambda x, y: Vector(((r + 0.012) * math.cos(ang + s * x / r), (r + 0.012) * math.sin(ang + s * x / r), z - s * -1 * y * (1 if inverso else 1)))


def en_lateral(x0, cy, cz):
    """Cara +X (lado del operador): se lee de pie, con el frente a la izquierda."""
    return lambda x, y: Vector((x0 + 0.012, cy + y, cz - x))


def tornillo(x, y, z, eje='z', r=0.2, s=1):
    """Allen M3: cabeza con hexágono interior."""
    bm = bmesh.new()
    ext, borde, hexa, fondo = [], [], [], []
    N = 18
    for i in range(N):
        a = 2 * math.pi * i / N
        k = (math.cos(math.pi / 6) / math.cos((a % (math.pi / 3)) - math.pi / 6)) * 0.56 * r
        for lista, rr, h in ((ext, r, 0), (borde, r, 0.07), (hexa, k, 0.09), (fondo, k, -0.05)):
            lista.append(bm.verts.new(_eje(s * h, rr * math.cos(a), rr * math.sin(a), eje, (x, y, z))))
    for A, B in ((ext, borde), (borde, hexa), (hexa, fondo)):
        for i in range(N):
            bm.faces.new((A[i], A[(i + 1) % N], B[(i + 1) % N], B[i]))
    bm.faces.new(fondo)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return _objeto('tornillo', bm, 'acero', 25)


def construir(fuente, fuente_ancha):
    # ------------------------------------------------------------ cuerpo
    # Fundición de magnesio: bloque con hombro superior y costados rebajados.
    hombro = [(-5.75, -5.0), (5.75, -5.0), (5.95, -4.8), (5.95, 3.7), (4.75, 5.15), (-4.75, 5.15), (-5.95, 3.7), (-5.95, -4.8)]
    cuerpo = prisma('cuerpo', hombro, -10.6, 1.2, 'cuerpo', r=0.22, segs=3, eje='z')
    # Alojamiento cilíndrico para atravesar el objetivo.
    cortar(cuerpo, cilindro('c', 3.75, 14, 0, 0, -3, 'cuerpo', segs=96, b=0))
    # Rebaje del panel del operador (cara +X) y ventilación.
    cortar(cuerpo, prisma('c', redondeado(-6.1, -3.7, 0.45, 2.9, 0.35), 5.72, 7, 'cuerpo', r=0))
    for i in range(9):
        z = -9.9 + i * 0.38
        cortar(cuerpo, prisma('c', redondeado(z, -3.7, z + 0.17, 2.9, 0.08, 3), 5.35, 7, 'cuerpo', r=0))
        cortar(cuerpo, prisma('c', redondeado(z, -3.7, z + 0.17, 2.9, 0.08, 3), -7, -5.35, 'cuerpo', r=0))
    # Junta entre las dos mitades de la fundición.
    cortar(cuerpo, caja('c', 14, 14, 0.07, 0, 0, -6.45, 'cuerpo', r=0))
    # Frontal: placa oscura atornillada con la bayoneta.
    placa = prisma('placa', redondeado(-5.1, -4.45, 5.1, 4.45, 0.9, 8), 1.2, 1.62, 'negro', r=0.09, eje='z')
    cortar(placa, cilindro('c', 3.7, 4, 0, 0, 1.4, 'negro', segs=96, b=0))
    for sx in (-1, 1):
        for sy in (-1, 1):
            tornillo(sx * 4.4, sy * 3.75, 1.62)
    # Botón de disparo frontal y testigo.
    tubo = cilindro('disparo-aro', 0.52, 0.2, 4.45, 1.9, 1.7, 'acero', segs=40)
    cilindro('disparo', 0.38, 0.24, 4.45, 1.9, 1.74, 'rojo', segs=40, b=0.08)
    # ------------------------------------------------ panel del operador
    prisma('panel', redondeado(-5.95, -3.55, 0.3, 2.75, 0.28), 5.72, 5.82, 'negro', r=0.03, segs=1)
    prisma('cristal-lcd', redondeado(-5.55, -0.35, -0.1, 2.35, 0.12), 5.82, 5.87, 'pantalla', r=0.02, segs=1)
    lcd = lambda cy, cz: en_lateral(5.872, cy, cz)
    rotulo('24.000', 0.44, fuente, lcd(1.55, -1.55), 'lcd')
    rotulo('180°', 0.44, fuente, lcd(1.55, -4.2), 'lcd')
    rotulo('800', 0.44, fuente, lcd(0.42, -1.15), 'lcd')
    rotulo('5600', 0.44, fuente, lcd(0.42, -4.1), 'lcd')
    for t, cy, cz in (('FPS', 1.24, -0.72), ('OBT', 1.24, -3.78), ('ISO', 0.11, -0.72), ('K', 0.11, -3.62)):
        rotulo(t, 0.17, fuente, lcd(cy, cz), 'lcd')
    for i in range(6):
        prisma('tecla', redondeado(-5.45 + i * 0.93, -1.42, -4.75 + i * 0.93, -0.86, 0.12, 4), 5.82, 5.99, 'cuerpo2', r=0.04)
    cilindro('rueda', 0.82, 0.42, 6.0, -2.5, -4.6, 'negro', 'x', 56, 0.08)
    corona_rueda = cilindro('rueda-cap', 0.6, 0.12, 6.24, -2.5, -4.6, 'cuerpo2', 'x', 56, 0.05)
    cilindro('rec-aro', 0.62, 0.16, 5.88, -2.5, -0.95, 'acero', 'x', 48)
    cilindro('rec', 0.48, 0.22, 5.92, -2.5, -0.95, 'rojo', 'x', 48, 0.09)
    for i in range(2):
        prisma('conmutador', redondeado(-3.4 + i * 0.95, -2.85, -2.75 + i * 0.95, -2.15, 0.14, 4), 5.82, 6.02, 'cuerpo2', r=0.05)
    rotulo('THAKE', 0.62, fuente_ancha, en_lateral(5.95, 3.12, -2.75), 'negro-mate')
    for y in (-4.35, 3.35):
        for z in (0.6, -10.0):
            tornillo(5.95, y, z, 'x', 0.17)
    # ------------------------------------------------------ parte superior
    prisma('placa-sup', [(-10.2, 5.15), (0.8, 5.15), (0.8, 5.5), (-10.2, 5.5)], -3.6, 3.6, 'negro', r=0.07)
    for x in (-2.9, 2.9):
        for i in range(8):
            torno('rosca', [(5.505, 0.27), (5.52, 0.24), (5.52, 0.17), (5.3, 0.17), (5.3, 0)], 'acero', 20, 'y', (x, 0, -9.4 + i * 1.3))
    # Asa: pieza única mecanizada con ventana y agarre de goma.
    asa_ext = [(-9.6, 5.5), (-9.6, 5.95), (-8.6, 6.3), (-8.15, 7.9), (-8.6, 8.35), (-8.6, 9.35), (-8.2, 9.75),
               (2.1, 9.75), (2.75, 9.2), (2.75, 8.6), (2.3, 8.2), (0.75, 7.9), (-0.55, 6.3), (0.4, 5.95), (0.4, 5.5)]
    ventana = [(-7.35, 6.2), (-6.95, 8.1), (-0.55, 8.1), (-1.75, 6.2)]
    asa = prisma('asa', asa_ext, -0.95, 0.95, 'negro', r=0.13, segs=3,
                 huecos=[prisma('c', ventana, -3, 3, 'negro', r=0)])
    for i in range(5):
        cortar(asa, cilindro('c', 0.2, 4, 0, 9.28, 0.0 - i * 0.62 + 1.6, 'negro', 'x', 20, 0))
    prisma('agarre', redondeado(-8.2, 8.0, -1.35, 9.0, 0.3), -1.12, 1.12, 'goma', r=0.16, segs=3)
    for i in range(9):
        for s in (-1, 1):
            prisma('estria', redondeado(-7.6 + i * 0.66, 8.18, -7.42 + i * 0.66, 8.82, 0.08, 3), s * 1.1, s * 1.17, 'goma', r=0)
    for z in (-9.1, -0.05):
        tornillo(0, 5.95, z, 'y', 0.24)
    # Testigo de grabación en el frente del asa.
    prisma('testigo-marco', redondeado(-0.62, 8.72, 0.62, 9.2, 0.16, 4), 2.72, 2.82, 'negro-mate', r=0.03, segs=1, eje='z')
    prisma('testigo', redondeado(-0.5, 8.82, 0.5, 9.1, 0.12, 4), 2.8, 2.88, 'testigo', r=0.03, eje='z')
    # ------------------------------------------------------------- visor
    # Bloque EVF en el lado del operador, sujeto al asa por una barra.
    cilindro('evf-barra', 0.36, 6.2, 3.4, 9.28, 2.05, 'acero', 'x', 32)
    prisma('evf-pinza', redondeado(1.15, 8.45, 2.95, 10.1, 0.35), 4.3, 5.35, 'negro', r=0.09)
    cilindro('evf-pomo', 0.42, 0.9, 4.82, 10.35, 2.05, 'negro', 'y', 24, 0.1)
    evf = prisma('evf', redondeado(-4.6, 7.85, 1.55, 10.05, 0.42), 5.1, 7.3, 'cuerpo2', r=0.2, segs=3)
    torno('evf-cuello', [(-4.6, 0), (-4.6, 0.92), (-5.15, 0.98), (-5.2, 0.98), (-5.75, 0.9), (-5.75, 0)], 'negro', 48, 'z', (6.2, 8.95, 0))
    torno('evf-ocular', [(-5.6, 0.95), (-5.8, 1.12), (-6.7, 1.42), (-7.05, 1.4), (-7.1, 1.28), (-6.5, 0.85), (-6.2, 0.78), (-6.2, 0)], 'goma', 56, 'z', (6.2, 8.95, 0), suave=50)
    cilindro('evf-diop', 0.4, 0.18, 7.32, 8.95, -3.7, 'negro', 'x', 32)
    for z in (0.95, -1.2):
        tornillo(7.3, 9.5, z, 'x', 0.14)
    # Cinta de marcas pegada por el equipo: la misma que recorre la web.
    trozo = [(-3.05, 8.14), (-2.97, 8.27), (-3.06, 8.4), (-2.98, 8.55), (-3.05, 8.7), (-3.0, 8.92),
             (1.12, 8.9), (1.04, 8.78), (1.14, 8.62), (1.05, 8.48), (1.13, 8.32), (1.08, 8.12)]
    prisma('cinta', trozo, 7.298, 7.318, 'cinta', r=0)
    rotulo('CÁMARA A', 0.42, fuente_ancha, en_lateral(7.318, 8.31, -0.97), 'negro-mate')
    # --------------------------------------------------- batería y trasera
    caja('v-lock', 7.2, 8.4, 0.55, 0, 0, -10.9, 'negro', 0.1)
    bat = caja('bateria', 7.4, 8.9, 3.4, 0, -0.1, -12.95, 'goma', 0.42, 4)
    cortar(bat, caja('c', 9, 0.09, 5, 0, 2.6, -12.95, 'goma', 0))
    cilindro('sdi1', 0.42, 1.0, 4.9, 3.0, -11.0, 'acero', 'z', 24)
    cilindro('sdi2', 0.42, 1.0, 4.9, 1.6, -11.0, 'acero', 'z', 24)
    # ------------------------------------------------- base, barras de 15 mm
    caja('base', 6.6, 1.05, 12.4, 0, -5.55, -4.2, 'negro', 0.12)
    prisma('cola', [(-3.6, -6.08), (3.6, -6.08), (4.3, -7.0), (-4.3, -7.0)], -11.2, 2.6, 'negro', r=0.07, eje='z')
    prisma('patin', redondeado(-4.6, -9.72, 4.6, -7.02, 0.5, 5), -9.4, 1.6, 'cuerpo2', r=0.16, segs=3, eje='z',
           huecos=[prisma('c', [(-2.6, -10), (2.6, -10), (2.2, -9.2), (-2.2, -9.2)], -12, 4, 'c', r=0, eje='z')])
    for s in (-1, 1):
        cilindro('barra', 0.715, 24.0, s * 2.86, -8.1, -0.15, 'acero2', 'z', 40, 0.09)
        torno('barra-tapa', [(11.86, 0), (11.86, 0.3), (11.8, 0.3), (11.8, 0)], 'negro', 24, 'z', (s * 2.86, -8.1, 0))
    for z in (-7.2, -0.6):
        cilindro('palanca-eje', 0.4, 0.5, 4.75, -8.35, z, 'acero', 'x', 28)
        girar(prisma('palanca', redondeado(z - 0.32, -8.7, z + 0.32, -6.6, 0.3, 5), 4.95, 5.3, 'negro', r=0.1), 'X', 24, (5, -8.35, z))
    # Apoyo del objetivo sobre las barras.
    prisma('apoyo', [(-3.9, -8.95), (3.9, -8.95), (3.9, -7.3), (1.3, -6.7), (1.3, -5.35), (-1.3, -5.35), (-1.3, -6.7), (-3.9, -7.3)], 9.9, 10.95, 'negro', r=0.1, eje='z')
    tornillo(-3.4, -8.1, 10.95)
    tornillo(3.4, -8.1, 10.95)
    # ------------------------------------------------- motor de foco
    # Cilindro paralelo al eje, engranado en la corona de foco.
    mx, my = 5.74, -2.5
    prisma('motor-pinza', [(1.9, -9.1), (3.85, -9.1), (6.9, -4.5), (6.9, -3.4), (4.9, -3.4), (1.9, -7.1)], 4.35, 5.35, 'negro', r=0.12, eje='z')
    cilindro('motor', 1.18, 4.0, mx, my, 4.55, 'cuerpo2', 'z', 56, 0.14)
    cilindro('motor-tapa', 1.0, 0.3, mx, my, 2.5, 'negro', 'z', 48, 0.1)
    cilindro('motor-cuello', 0.62, 1.0, mx, my, 6.8, 'acero', 'z', 32)
    corona('pinon-corona', 1.3, 6.95, 7.95, 32, 0.17, 'negro', ri=0.3, centro=(mx, my))
    cilindro('pinon-eje', 0.32, 1.3, mx, my, 7.5, 'acero', 'z', 24)
    # --------------------------------------------------------- cables
    cable('cable-motor', [(mx + 0.2, my, 2.4), (mx + 1.0, my + 0.1, 1.0), (mx + 1.2, my - 1.6, -1.6), (6.7, -4.6, -4.4), (6.0, -5.3, -7.5), (5.2, -3.6, -11.2)], 0.17)
    cable('cable-evf', [(6.9, 8.0, -3.3), (7.5, 6.7, -4.6), (6.8, 5.0, -7.4), (6.1, 4.2, -10.2), (4.9, 3.0, -11.9), (4.9, 3.0, -11.4)], 0.15)
    # -------------------------------------------------------- objetivo
    N = 144
    # Bayoneta de acero con sus tres aletas.
    tubo_hueco('montura', 4.15, 3.45, 1.6, 2.25, 'acero', N, 0.08)
    for i in range(3):
        a = math.radians(90 + 120 * i + 20)
        pts = [(math.cos(a + t) * rr, math.sin(a + t) * rr) for rr, ts in ((4.95, (-.16, -.08, 0, .08, .16)), (4.05, (.16, .08, 0, -.08, -.16))) for t in ts]
        prisma('aleta', pts, 1.78, 2.12, 'acero', r=0.05, eje='z')
    barril = lambda n, z0, z1, r, mat='negro', b=0.06: tubo_hueco(n, r, 3.6 if z1 < 5.6 else 4.3, z0, z1, mat, N, b)
    barril('b0', 2.25, 2.95, 4.2)
    corona('iris-corona', 4.62, 2.98, 3.78, 104, 0.17, 'negro', ri=3.6)
    barril('iris-b1', 3.8, 5.35, 4.55)
    barril('b1f', 5.35, 5.5, 4.36, 'negro-mate')
    barril('foco-b2', 5.5, 6.9, 5.02)
    corona('foco-corona', 5.06, 6.93, 7.97, 126, 0.17, 'negro', ri=4.3)
    barril('foco-b3', 8.0, 10.25, 5.02)
    barril('b3f', 10.25, 10.38, 4.86, 'negro-mate')
    barril('b4', 10.38, 11.5, 5.14)
    barril('filo', 11.5, 11.62, 5.2, 'amarillo', 0.02)
    # Parasol integrado de 114 mm con rosca interior.
    torno('frente', [(11.62, 4.3), (11.62, 5.3), (11.7, 5.38), (14.12, 5.43), (14.24, 5.36), (14.28, 5.26), (14.28, 5.02), (14.2, 4.96),
                     (13.72, 4.94), (13.72, 4.82), (13.6, 4.78), (13.42, 4.36), (13.36, 4.22), (13.0, 4.2), (13.0, 4.3)], 'negro', N, cerrado=True, suave=25)
    for i in range(5):
        z = 14.12 - i * 0.075
        torno('rosca-filtro', [(z, 4.96), (z - 0.03, 4.9), (z - 0.06, 4.96)], 'negro', N, suave=10)
    # Interior: baffles escalonados que se cierran hacia el diafragma.
    pasos = [(13.0, 4.2)]
    r, z = 4.12, 13.0
    while z > 6.4:
        pasos += [(z, r), (z - 0.42, r - 0.012), (z - 0.42, r - 0.07)]
        r -= 0.05
        z -= 0.46
    pasos += [(5.75, 3.36), (5.75, 3.2), (5.1, 3.2), (5.1, 3.42), (0.4, 3.5), (-1.5, 3.7)]
    torno('interior', pasos, 'negro-mate', 128, suave=20)
    # Grabados: distancias en metros (amarillo) y pies (blanco), diafragma.
    r = 5.02
    pies = ['1', '1.3', '1.6', '2', '2.6', '3.6', '5', '7', '12', '25', '∞']
    metros = ['.3', '.4', '.5', '.6', '.8', '1.1', '1.5', '2.2', '3.6', '8', '∞']
    paso = math.radians(25)
    for i, (p, m) in enumerate(zip(pies, metros)):
        a = math.radians(152) - i * paso
        rotulo(p, 0.46, fuente, en_barril(r, 8.95, a), 'blanco', 'foco-rot')
        rotulo(m, 0.36, fuente, en_barril(r, 6.02, a), 'amarillo', 'foco-rot')
        for j in range(5):
            aa = a - j * paso / 5
            largo = 0.42 if j == 0 else 0.2
            x = lambda u, v, aa=aa: en_barril(r, 8.12, aa)(u, v)
            bm = bmesh.new()
            w = 0.022 if j else 0.034
            bm.faces.new([bm.verts.new(x(u, v)) for u, v in ((-w, 0), (w, 0), (w, largo), (-w, largo))])
            _objeto('foco-marca', bm, 'blanco')
    for i, t in enumerate(['1.8', '2', '2.8', '4', '5.6', '8', '11', '16', '22']):
        rotulo(t, 0.4, fuente, en_barril(4.55, 4.25, math.radians(140) - i * math.radians(20)), 'blanco', 'iris-t')
    rotulo('35', 0.86, fuente_ancha, en_barril(5.4, 12.5, math.radians(38)), 'blanco')
    rotulo('mm', 0.34, fuente_ancha, en_barril(5.4, 12.5, math.radians(20.5)), 'blanco')
    rotulo('T1.8', 0.5, fuente, en_barril(5.4, 12.5, math.radians(83)), 'blanco')
    rotulo('THAKE', 0.5, fuente_ancha, en_barril(5.4, 12.5, math.radians(118)), 'blanco')
    # Nombre en el aro frontal, legible de frente.
    def frontal(rr, a0):
        def f(x, y):
            a = a0 - x / rr
            return Vector(((rr + y) * math.cos(a), (rr + y) * math.sin(a), 13.51 + 0))
        return f
    # Aro frontal rotulado, como en los objetivos de cine.
    aro = 'THAKE CINE PRIME   35 mm   T1.8   MADRID   '
    for i, c in enumerate(aro * 2):
        if c != ' ':
            a = math.radians(150) - 2 * math.pi * i / (2 * len(aro))
            rotulo(c, 0.2, fuente, lambda x, y, a=a: Vector(((4.5 + y) * math.cos(a - x / 4.5), (4.5 + y) * math.sin(a - x / 4.5), 13.42 + (4.5 + y - 4.36) * 0.43 + .02)), 'blanco', 'aro-frontal')
    # Lentes: grupo frontal y dos elementos internos.
    lente('lente1', 4.2, 13.16, 0.62, 'vidrio')
    lente('lente2', 3.86, 10.2, 0.5, 'vidrio2')
    lente('lente3', 3.5, 7.4, -0.38, 'vidrio3')
    return PIEZAS


def lente(n, r, z, flecha, mat):
    """Casquete esférico: flecha > 0 convexo hacia fuera."""
    R = (r * r + flecha * flecha) / (2 * abs(flecha))
    s = 1 if flecha > 0 else -1
    perfil = [(z + s * (math.sqrt(R * R - (r * t) ** 2) - (R - abs(flecha))), r * t) for t in (i / 14 for i in range(15))]
    return torno(n, perfil, mat, 128, suave=80)


def palas(apertura, n=9, r_ext=3.24, z=5.42):
    """Diafragma de n palas curvas; apertura = radio libre. Solo para el render fijo."""
    for i in range(n):
        a = 2 * math.pi * i / n
        bm = bmesh.new()
        pts = pala_contorno(apertura, r_ext)
        c, s = math.cos(a), math.sin(a)
        dz = 0.02
        vs = [bm.verts.new((x * c - y * s, x * s + y * c, z - dz * k)) for x, y, k in pts]
        bm.faces.new(vs)
        bmesh.ops.triangulate(bm, faces=bm.faces)
        _objeto('pala', bm, 'pala')


def pala_contorno(ap, r_ext, m=12):
    pts = []
    L = math.radians(74)
    for i in range(m + 1):
        t = i / m
        a = -math.radians(24) + t * L
        rr = ap + (r_ext - ap) * max(0, (t - 0.55) / 0.45) ** 1.7
        pts.append((rr * math.cos(a), rr * math.sin(a), 1 - t))
    for i in range(m + 1):
        t = 1 - i / m
        a = -math.radians(24) + t * L
        pts.append(((r_ext + 0.02) * math.cos(a), (r_ext + 0.02) * math.sin(a), 1 - t))
    return pts
