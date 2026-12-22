"""Materiales, luces de plató y cámara de la web para la cámara de Thake."""
import math
import bpy
from mathutils import Matrix, Vector

# nombre: (color lineal, metal, rugosidad, relieve de grano)
MATERIALES = {
    'cuerpo': ((0.30, 0.305, 0.30), 0.0, 0.46, 1.0),
    'cuerpo2': ((0.085, 0.088, 0.09), 0.0, 0.42, 1.0),
    'negro': ((0.017, 0.0172, 0.018), 0.0, 0.33, 0.55),
    'negro-mate': ((0.008, 0.008, 0.0085), 0.0, 0.62, 0.0),
    'goma': ((0.016, 0.016, 0.016), 0.0, 0.68, 1.6),
    'acero': ((0.56, 0.55, 0.53), 1.0, 0.24, 0.2),
    'acero2': ((0.20, 0.20, 0.205), 1.0, 0.30, 0.2),
    'rojo': ((0.62, 0.020, 0.012), 0.0, 0.32, 0.0),
    'blanco': ((0.80, 0.80, 0.77), 0.0, 0.55, 0.0),
    'amarillo': ((0.90, 0.50, 0.012), 0.0, 0.5, 0.0),
    'cinta': ((0.90, 0.54, 0.010), 0.0, 0.62, 0.7),
    'testigo': ((0.42, 0.012, 0.008), 0.0, 0.18, 0.0),
    'pantalla': ((0.006, 0.007, 0.008), 0.0, 0.08, 0.0),
    'lcd': ((0.0, 0.0, 0.0), 0.0, 0.5, 0.0),
    'pala': ((0.05, 0.05, 0.052), 0.9, 0.34, 0.0),
}
VIDRIOS = {'vidrio': (0.50, 0.66, 1.0), 'vidrio2': (1.0, 0.52, 0.72), 'vidrio3': (0.45, 1.0, 0.70)}


def materiales():
    res = {}
    for n, (c, metal, rug, grano) in MATERIALES.items():
        m = bpy.data.materials.new(n)
        m.use_nodes = True
        nt = m.node_tree
        b = nt.nodes['Principled BSDF']
        b.inputs['Base Color'].default_value = (*c, 1)
        b.inputs['Metallic'].default_value = metal
        b.inputs['Roughness'].default_value = rug
        if n == 'lcd':
            b.inputs['Emission Color'].default_value = (0.78, 0.86, 0.84, 1)
            b.inputs['Emission Strength'].default_value = 0.9
        if grano:
            no = nt.nodes.new('ShaderNodeTexNoise')
            no.inputs['Scale'].default_value = 26
            no.inputs['Detail'].default_value = 4
            co = nt.nodes.new('ShaderNodeTexCoord')
            nt.links.new(co.outputs['Object'], no.inputs['Vector'])
            bu = nt.nodes.new('ShaderNodeBump')
            bu.inputs['Strength'].default_value = 0.10 * grano
            bu.inputs['Distance'].default_value = 0.05
            nt.links.new(no.outputs[0], bu.inputs['Height'])
            nt.links.new(bu.outputs[0], b.inputs['Normal'])
        res[n] = m
    for n, tinte in VIDRIOS.items():
        # Reflejo del tratamiento multicapa sobre transparencia: sin cáusticas.
        m = bpy.data.materials.new(n)
        m.use_nodes = True
        nt = m.node_tree
        nt.nodes.clear()
        out = nt.nodes.new('ShaderNodeOutputMaterial')
        mix = nt.nodes.new('ShaderNodeMixShader')
        tr = nt.nodes.new('ShaderNodeBsdfTransparent')
        gl = nt.nodes.new('ShaderNodeBsdfGlossy')
        fr = nt.nodes.new('ShaderNodeFresnel')
        fr.inputs['IOR'].default_value = 1.62
        gl.inputs['Color'].default_value = (*tinte, 1)
        gl.inputs['Roughness'].default_value = 0.015
        nt.links.new(fr.outputs[0], mix.inputs[0])
        nt.links.new(tr.outputs[0], mix.inputs[1])
        nt.links.new(gl.outputs[0], mix.inputs[2])
        nt.links.new(mix.outputs[0], out.inputs[0])
        res[n] = m
    return res


def mirar(pos, hacia, arriba=(0, 1, 0)):
    d = (Vector(hacia) - Vector(pos)).normalized()
    x = d.cross(Vector(arriba)).normalized()
    y = x.cross(d)
    return Matrix.Translation(Vector(pos)) @ Matrix((x, y, -d)).transposed().to_4x4()


# Posición, punto de mira, ancho, alto, potencia en plató encendido y apagado, tinte
LUCES = [
    ('techo', (-6, 34, 4), (0, 0, 0), 34, 26, 11000, 1500, (1, 0.985, 0.96)),
    ('clave', (-30, 20, 30), (0, 0, 4), 16, 22, 9500, 3400, (1, 0.975, 0.94)),
    ('tira', (34, 12, 14), (0, 0, 2), 4, 30, 3800, 6400, (0.95, 0.975, 1)),
    ('contra', (14, 20, -34), (0, 2, 0), 22, 8, 5200, 9000, (1, 0.98, 0.95)),
    ('frente', (6, 6, 52), (0, 0, 10), 10, 10, 1700, 700, (0.97, 0.985, 1)),
]


def luces(encendido=True):
    for n, pos, hacia, w, h, p1, p0, c in LUCES:
        l = bpy.data.lights.new(n, 'AREA')
        l.shape = 'RECTANGLE'
        l.size, l.size_y = w, h
        l.energy = p1 if encendido else p0
        l.color = c
        ob = bpy.data.objects.new(n, l)
        ob.matrix_world = mirar(pos, hacia)
        bpy.context.scene.collection.objects.link(ob)
    w = bpy.data.worlds.new('w')
    bpy.context.scene.world = w
    w.use_nodes = True
    bg = w.node_tree.nodes['Background']
    v = 0.34 if encendido else 0.022
    bg.inputs[0].default_value = (v, v, v * 1.02, 1)
    # Bandera negra frente al objetivo: solo la ven los reflejos. Sin ella el cristal
    # devuelve un gris plano en vez de las ventanas de los paneles.
    me = bpy.data.meshes.new('bandera')
    me.from_pydata([(-160, -9.7, 90), (160, -9.7, 90), (160, 130, 90), (-160, 130, 90)], [], [(0, 1, 2, 3)])
    m = bpy.data.materials.new('bandera')
    m.use_nodes = True
    m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (0, 0, 0, 1)
    m.node_tree.nodes['Principled BSDF'].inputs['Emission Color'].default_value = (.06, .06, .06, 1)
    m.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = 1
    me.materials.append(m)
    b = bpy.data.objects.new('bandera', me)
    b.visible_camera = b.visible_diffuse = b.visible_shadow = b.visible_transmission = False
    bpy.context.scene.collection.objects.link(b)


def suavizar(ob):
    """Sombreado suave con aristas vivas según el ángulo de cada pieza."""
    bpy.context.view_layer.objects.active = ob
    for o in bpy.context.selected_objects:
        o.select_set(False)
    ob.select_set(True)
    bpy.ops.object.shade_smooth_by_angle(angle=math.radians(ob.get('suave', 35)))


def cycles(ancho, muestras):
    s = bpy.context.scene
    s.render.engine = 'CYCLES'
    s.cycles.samples = muestras
    s.cycles.use_denoising = True
    s.cycles.device = 'CPU'
    s.cycles.max_bounces = 7
    s.cycles.transparent_max_bounces = 12
    s.cycles.caustics_reflective = s.cycles.caustics_refractive = False
    s.render.resolution_x = s.render.resolution_y = ancho
    s.render.resolution_percentage = 100
    s.render.film_transparent = True
    s.render.image_settings.file_format = 'OPEN_EXR'
    s.render.image_settings.color_mode = 'RGBA'
    s.view_settings.view_transform = 'Raw' if 'Raw' in [i.identifier for i in s.view_settings.bl_rna.properties['view_transform'].enum_items] else 'Standard'


def camara(pos, hacia, fov=36):
    c = bpy.data.cameras.new('cam')
    c.angle = math.radians(fov)
    c.clip_end = 500
    ob = bpy.data.objects.new('cam', c)
    ob.matrix_world = mirar(pos, hacia)
    bpy.context.scene.collection.objects.link(ob)
    bpy.context.scene.camera = ob
    return ob


def desvanecer(d):
    """La sombra se pierde en el papel entre 9 y 23 unidades de la cámara."""
    import numpy as np
    t = np.clip((23 - d) / 14, 0, 1)
    return t * t * (3 - 2 * t)


def suelo(y):
    """Papel de fondo: solo recoge la sombra."""
    me = bpy.data.meshes.new('suelo')
    k = 90
    me.from_pydata([(-k, y, k), (k, y, k), (k, y, -k), (-k, y, -k)], [], [(0, 1, 2, 3)])
    ob = bpy.data.objects.new('suelo', me)
    bpy.context.scene.collection.objects.link(ob)
    m = bpy.data.materials.new('papel')
    m.use_nodes = True
    m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (0.66, 0.67, 0.65, 1)
    m.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value = 0.9
    me.materials.append(m)
    ob.is_shadow_catcher = True
    return ob
