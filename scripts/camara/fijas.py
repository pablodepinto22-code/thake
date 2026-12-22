"""Imágenes fijas de la portada (LCP y equipos sin 3D), con el encuadre de la web.

Uso: python fijas.py <grabado.ttf> <grabado-ancho.ttf> <salida> <claro|oscuro> [lado] [muestras]
"""
import math, os, sys
sys.path.insert(0, os.path.dirname(__file__))
import bpy
import numpy as np
from PIL import Image
import escena, modelo

F1, F2, SAL, TEMA = sys.argv[1:5]
LADO = int(sys.argv[5]) if len(sys.argv) > 5 else 2000
SPP = int(sys.argv[6]) if len(sys.argv) > 6 else 72

bpy.ops.wm.read_factory_settings(use_empty=True)
piezas = modelo.construir(F1, F2)
modelo.palas(1.12)  # iris 0,34 en ESTACIONES_CAMARA.inicio
M = escena.materiales()
for o in piezas:
    o.data.materials.clear()
    o.data.materials.append(M[o['mat']])
    escena.suavizar(o)
escena.luces(TEMA == 'claro')
papel = escena.suelo(modelo.SUELO)
# ESTACIONES_CAMARA.inicio en web/js/fondo-3d.js, con el eje óptico en y = 0.
# MARGEN (igual en fondo-3d.js y escena-3d.css) deja sitio para que la sombra se pierda.
POS, MIRA, FOV, MARGEN = (44, 10, 64), (0, -.9, 0), 21.5, 1.6
apertura = MARGEN * math.tan(math.radians(FOV / 2))
cam = escena.camara(POS, MIRA, 2 * math.degrees(math.atan(apertura)))


def renderizar(muestras):
    escena.cycles(LADO, muestras)
    exr = f'{SAL}/_{TEMA}.exr'
    bpy.context.scene.render.filepath = exr
    bpy.ops.render.render(write_still=True)
    im = bpy.data.images.load(exr, check_existing=False)
    a = np.array(im.pixels[:], dtype=np.float32).reshape(LADO, LADO, 4)[::-1]
    bpy.data.images.remove(im)
    os.remove(exr)
    return a


a = renderizar(SPP)
papel.hide_render = True
silueta = renderizar(8)[..., 3:]


def tono(x):
    """La misma curva que TONO en web/js/escena-estudio.js."""
    x = np.maximum(x, 0) * .92
    return np.clip((x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14), 0, 1)


alfa = np.clip(a[..., 3:], 0, 1)
srgb = lambda c: np.where(c <= .0031308, c * 12.92, 1.055 * np.maximum(c, 1e-6) ** (1 / 2.4) - .055)
rgb = srgb(tono(a[..., :3] / np.maximum(alfa, 1e-4)))
# Distancia de cada píxel de suelo a la cámara, para desvanecer la sombra.
v, u = np.mgrid[1:-1:LADO * 1j, -1:1:LADO * 1j] * apertura
m = np.array(cam.matrix_world)
rayo = np.stack([u, v, -np.ones_like(u)], axis=-1) @ m[:3, :3].T
t = (modelo.SUELO - POS[1]) / np.minimum(rayo[..., 1], -1e-5)
suelo = np.array(POS) + rayo * t[..., None]
f = escena.desvanecer(np.hypot(suelo[..., 0], suelo[..., 2]))[..., None]
alfa = silueta + np.clip(alfa - silueta, 0, 1) * f
im = Image.fromarray((np.concatenate([rgb, alfa], axis=2) * 255).round().astype('uint8'), 'RGBA')
for w, q in ((640, 80), (1000, 80), (1200, 76), (1500, 80), (2000, 78)):
    (im if w == LADO else im.resize((w, w), Image.LANCZOS)).save(f'{SAL}/{TEMA}-{w}.webp', quality=q, method=6, alpha_quality=80)
    print(TEMA, w, os.path.getsize(f'{SAL}/{TEMA}-{w}.webp'), flush=True)
