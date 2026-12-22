/* ==========================================================================
   ESCENA DE LA CÁMARA (web/js/escena-estudio.js)
   La geometría y la luz difusa se preparan en Blender (scripts/camara) y llegan
   en un único archivo. Aquí se calculan los reflejos con los mismos paneles de
   luz, el diafragma de palas y el tránsito a través del objetivo.
   ========================================================================== */

const CENTRO_Y = 11;
const Z_IRIS = 5.42;
const RUTA = new URL('../img/camara/', import.meta.url);

/* ---------- Carga: malla en flujos por atributo, en diferencias y con gzip ---------- */
export async function cargarCamara() {
  const res = await fetch(new URL('camara.bin', RUTA));
  if (!res.ok) throw new Error(`modelo ${res.status}`);
  const datos = new Uint8Array(await new Response(
    res.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
  const largo = new DataView(datos.buffer).getUint32(0, true);
  const info = JSON.parse(new TextDecoder().decode(datos.subarray(4, 4 + largo)));
  let o = 4 + largo;
  for (const g of info.grupos) {
    const corto = (destino, paso, n, signo) => {
      let v = 0;
      for (let i = 0; i < n; i++) {
        v = (v + datos[o + i] + (datos[o + n + i] << 8)) & 0xffff;
        destino[i * paso.de + paso.en] = signo ? (v << 16) >> 16 : v;
      }
      o += n * 2;
    };
    g.pos = new Int16Array(g.v * 4);
    for (let c = 0; c < 3; c++) corto(g.pos, { de: 4, en: c }, g.v, true);
    g.nor = new Int8Array(g.v * 4);
    for (let c = 0; c < 3; c++) {
      let v = 0;
      for (let i = 0; i < g.v; i++) g.nor[i * 4 + c] = v = ((v + datos[o + i]) << 24) >> 24;
      o += g.v;
    }
    if (g.uv) {
      g.luz = new Uint16Array(g.v * 2);
      for (let c = 0; c < 2; c++) corto(g.luz, { de: 2, en: c }, g.v, false);
    }
    g.idx = g.v > 65535 ? new Uint32Array(g.i) : new Uint16Array(g.i);
    let v = 0;
    for (let i = 0; i < g.i; i++) {
      const z = datos[o + i] | (datos[o + g.i + i] << 8) | (datos[o + 2 * g.i + i] << 16);
      g.idx[i] = v += (z >>> 1) ^ -(z & 1);
    }
    o += g.i * 3;
  }
  return info;
}

const cargarImagen = nombre => new Promise((si, no) => {
  const im = new Image();
  im.onload = () => si(im);
  im.onerror = () => no(new Error(`no se pudo cargar ${nombre}`));
  im.src = new URL(nombre, RUTA).href;
});

export const cargarLuz = (claro, movil) => Promise.all([
  cargarImagen(`luz-${claro ? 'claro' : 'oscuro'}${movil ? '-m' : ''}.webp`),
  cargarImagen(`sombra-${claro ? 'claro' : 'oscuro'}.webp`)
]);

/* Curva fílmica común a la escena y a las imágenes fijas (scripts/camara/fijas.py). */
const TONO = `
  vec3 tono(vec3 x) {
    x = max(x, 0.) * .92;
    return clamp((x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14), 0., 1.);
  }`;

export function vestirEstudio(T, renderer, escena, info, movil) {
  const rig = new T.Group();
  rig.position.y = CENTRO_Y;
  escena.add(rig);
  const foco = new T.Group();
  rig.add(foco);

  const u = {
    uMax: { value: 1 },
    uPaso: { value: 0 },
    uPapel: { value: new T.Color() },
    uOcl: { value: 1 }
  };

  /* ---------- Plató para los reflejos ---------- */
  function plato(claro) {
    const s = new T.Scene();
    const panel = (geo, c, k) => new T.Mesh(geo, new T.MeshBasicMaterial({ color: new T.Color(c[0] * k, c[1] * k, c[2] * k), side: T.DoubleSide }));
    const cielo = claro ? .34 : .022;
    s.background = new T.Color(cielo, cielo, cielo * 1.02);
    for (const l of info.luces) {
      const m = panel(new T.PlaneGeometry(l.w, l.h), l.tinte, claro ? l.claro : l.oscuro);
      m.position.set(l.pos[0], l.pos[1], l.pos[2] - 4);
      m.lookAt(l.hacia[0], l.hacia[1], l.hacia[2] - 4);
      s.add(m);
    }
    // El papel pierde luz hacia el fondo y, bajo la cámara, queda en sombra.
    const niveles = claro ? [[90, .3], [62, .5], [46, .64], [28, .82], [15, .3], [10, .08]] : [[90, .05], [60, .1], [44, .18], [30, .3], [15, .08], [10, .02]];
    niveles.forEach(([r, k], i) => {
      const m = panel(new T.CircleGeometry(r, 48), [1, 1, .99], k);
      m.rotation.x = -Math.PI / 2;
      m.position.y = info.suelo + i * .02;
      s.add(m);
    });
    const pm = new T.PMREMGenerator(renderer);
    const rt = pm.fromScene(s, 0, .1, 300);
    pm.dispose();
    s.traverse(m => { m.geometry?.dispose(); m.material?.dispose(); });
    return rt.texture;
  }

  /* ---------- Materiales ---------- */
  const conLuz = [];
  const conReflejo = [];
  function material(nombre, horneado) {
    const [r, g, b, metal, rug, grano] = info.materiales[nombre];
    const m = new T.MeshStandardMaterial({ color: new T.Color(r, g, b), metalness: metal, roughness: rug });
    if (nombre === 'lcd') m.emissive = new T.Color(.70, .77, .75);
    conReflejo.push(m);
    if (horneado) conLuz.push(m);
    m.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, u);
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vLocal;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvLocal = position;');
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', `#include <common>
          varying vec3 vLocal;
          uniform float uMax, uPaso, uOcl;
          uniform vec3 uPapel;
          ${TONO}
          float azar(vec3 p) { p = fract(p * .3183 + .1) * 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
          float ruido(vec3 x) {
            vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f);
            return mix(mix(mix(azar(i), azar(i + vec3(1,0,0)), f.x), mix(azar(i + vec3(0,1,0)), azar(i + vec3(1,1,0)), f.x), f.y),
                       mix(mix(azar(i + vec3(0,0,1)), azar(i + vec3(1,0,1)), f.x), mix(azar(i + vec3(0,1,1)), azar(i + vec3(1,1,1)), f.x), f.y), f.z);
          }`)
        .replace('#include <normal_fragment_maps>', grano ? `#include <normal_fragment_maps>
          {
            // Grano de la pintura en polvo; se desvanece por debajo del píxel.
            vec3 q = vLocal * 22.;
            float ve = 1. - smoothstep(.35, 1.1, length(fwidth(q)));
            if (ve > 0.) normal = normalize(normal + ve * ${(0.075 * grano).toFixed(3)} * (vec3(ruido(q), ruido(q + 19.), ruido(q + 37.)) - .5));
          }` : '#include <normal_fragment_maps>')
        .replace('#include <lights_fragment_maps>', horneado ? `
          float luz = texture2D(lightMap, vLightMapUv).g;
          luz *= luz * uMax;
          irradiance += vec3(luz) * PI;
          // Luz que entra por el diafragma al atravesar el objetivo.
          vec3 haz = vLocal - vec3(0., 0., ${Z_IRIS.toFixed(2)});
          float dentro = step(0., haz.z) * step(length(vLocal.xy), 4.3) * step(vLocal.z, 13.6);
          irradiance += uPapel * uPaso * dentro * 5. / (1. + .22 * dot(haz, haz));
          float oculto = smoothstep(0., uOcl, luz);
          radiance += getIBLRadiance(geometryViewDir, geometryNormal, material.roughness) * mix(.04, 1., oculto);`
          : '#include <lights_fragment_maps>')
        .replace('#include <tonemapping_fragment>', 'gl_FragColor.rgb = tono(gl_FragColor.rgb);');
    };
    m.customProgramCacheKey = () => `thake-${horneado ? 1 : 0}-${grano}`;
    return m;
  }

  // Tratamiento multicapa: solo suma el reflejo teñido; el resto es transparente.
  // Los paneles se intersecan de forma exacta para que las ventanas tengan filo.
  const lentes = [];
  const ejes = info.luces.map(l => {
    const pos = new T.Vector3(...l.pos).sub(new T.Vector3(0, 0, 10));
    const w = new T.Vector3(...l.hacia).sub(new T.Vector3(...l.pos)).normalize();
    const x = new T.Vector3(0, 1, 0).cross(w).normalize();
    return { pos, w, x: x.clone().divideScalar(l.w / 2), y: w.clone().cross(x).divideScalar(l.h / 2) };
  });
  const uPanel = { value: info.luces.map(() => new T.Vector3()) };
  function vidrio(nombre) {
    const m = new T.MeshStandardMaterial({
      color: 0, metalness: 0, roughness: .05, transparent: true, depthWrite: false, side: T.DoubleSide,
      blending: T.CustomBlending, blendEquation: T.AddEquation, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor
    });
    const cerca = { value: 1 };
    const t = info.vidrios[nombre];
    conReflejo.push(m);
    m.onBeforeCompile = sh => {
      sh.uniforms.uCerca = cerca;
      sh.uniforms.uTinte = { value: new T.Vector3(...t) };
      sh.uniforms.uPanel = uPanel;
      for (const k of ['pos', 'w', 'x', 'y']) sh.uniforms[`uP_${k}`] = { value: ejes.map(e => e[k]) };
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', `#include <common>
          #define N_P ${ejes.length}
          uniform float uCerca;
          uniform vec3 uTinte, uPanel[N_P], uP_pos[N_P], uP_w[N_P], uP_x[N_P], uP_y[N_P];
          ${TONO}
          vec3 ventanas(vec3 r) {
            vec3 c = vec3(.05 + .05 * r.y);
            for (int i = 0; i < N_P; i++) {
              float d = dot(uP_pos[i], uP_w[i]) / min(dot(r, uP_w[i]), -1e-4);
              if (d <= 0.) continue;
              vec3 q = r * d - uP_pos[i];
              vec2 k = abs(vec2(dot(q, uP_x[i]), dot(q, uP_y[i])));
              vec2 f = fwidth(k) + .012;
              vec2 e = 1. - smoothstep(1. - f, vec2(1.), k);
              c += uPanel[i] * e.x * e.y * (1. - .35 * dot(k, k) * .5);
            }
            return c;
          }`)
        .replace('#include <opaque_fragment>', `
          float nv = abs(dot(normal, normalize(vViewPosition)));
          float fr = .056 + .944 * pow(1. - nv, 5.);
          vec3 rm = inverseTransformDirection(reflect(-normalize(vViewPosition), normal), viewMatrix);
          vec3 re = ventanas(rm) * fr * uTinte;
          gl_FragColor = vec4(re, fr * .6) * uCerca;`)
        .replace('#include <tonemapping_fragment>', 'gl_FragColor.rgb = tono(gl_FragColor.rgb);');
    };
    m.customProgramCacheKey = () => 'thake-vidrio';
    return { m, cerca };
  }

  /* ---------- Piezas ---------- */
  const cache = new Map();
  for (const g of info.grupos) {
    const geo = new T.BufferGeometry();
    const pos = new Float32Array(g.v * 3);
    for (let i = 0; i < g.v; i++) for (let c = 0; c < 3; c++) pos[i * 3 + c] = g.pos[i * 4 + c] / info.escala;
    geo.setAttribute('position', new T.BufferAttribute(pos, 3));
    const nor = new Int8Array(g.v * 4);
    nor.set(g.nor);
    const an = new T.BufferAttribute(nor, 4, true);
    geo.setAttribute('normal', an);
    if (g.luz) geo.setAttribute('uv', new T.BufferAttribute(g.luz, 2, true));
    geo.setIndex(new T.BufferAttribute(g.idx, 1));
    geo.computeBoundingSphere();
    let malla;
    if (g.m.startsWith('vidrio')) {
      const { m, cerca } = vidrio(g.m);
      // Casquete esférico: normales exactas, sin el error de los 8 bits, que
      // ondularía el borde de las ventanas reflejadas.
      const caja = [Infinity, -Infinity];
      let radio = 0, borde = 0;
      for (let i = 0; i < g.v; i++) {
        const r = Math.hypot(pos[i * 3], pos[i * 3 + 1]), z = pos[i * 3 + 2];
        caja[0] = Math.min(caja[0], z); caja[1] = Math.max(caja[1], z);
        if (r > radio) { radio = r; borde = z; }
      }
      const flecha = caja[1] - caja[0];
      const R = (radio * radio + flecha * flecha) / (2 * flecha);
      const convexa = borde < caja[1] - flecha / 2;
      const centro = convexa ? caja[1] - R : caja[0] + R;
      const n = new Float32Array(g.v * 3);
      for (let i = 0; i < g.v; i++) {
        const k = convexa ? 1 / R : -1 / R;
        n[i * 3] = pos[i * 3] * k; n[i * 3 + 1] = pos[i * 3 + 1] * k; n[i * 3 + 2] = (pos[i * 3 + 2] - centro) * k;
      }
      geo.setAttribute('normal', new T.BufferAttribute(n, 3));
      malla = new T.Mesh(geo, m);
      lentes.push({ malla, cerca, z: geo.boundingSphere.center.z });
    } else {
      const clave = `${g.m}/${g.uv}`;
      if (!cache.has(clave)) cache.set(clave, material(g.m, Boolean(g.uv)));
      malla = new T.Mesh(geo, cache.get(clave));
    }
    (g.foco ? foco : rig).add(malla);
    g.pos = g.nor = g.luz = g.idx = null;
  }
  lentes.sort((a, b) => a.z - b.z).forEach((l, i) => { l.malla.renderOrder = 10 + i; });

  /* ---------- Diafragma de nueve palas ---------- */
  const N = 9, M = 30, R_EXT = 3.24;
  const porPala = (M + 1) * 2;
  const pPos = new Float32Array(N * porPala * 3);
  const pNor = new Float32Array(N * porPala * 3);
  const pIdx = new Uint16Array(N * M * 6);
  for (let p = 0; p < N; p++) for (let i = 0; i < M; i++) {
    const a = p * porPala + i * 2;
    pIdx.set([a, a + 1, a + 2, a + 1, a + 3, a + 2], (p * M + i) * 6);
  }
  const palas = new T.BufferGeometry();
  const aPos = new T.BufferAttribute(pPos, 3).setUsage(T.DynamicDrawUsage);
  palas.setAttribute('position', aPos);
  palas.setAttribute('normal', new T.BufferAttribute(pNor, 3).setUsage(T.DynamicDrawUsage));
  palas.setIndex(new T.BufferAttribute(pIdx, 1));
  const matPala = material('pala', false);
  matPala.side = T.DoubleSide;
  const mallaPalas = new T.Mesh(palas, matPala);
  mallaPalas.frustumCulled = false;
  rig.add(mallaPalas);
  let aperturaActual = -1;
  function abrirPalas(ap) {
    if (Math.abs(ap - aperturaActual) < .002) return;
    aperturaActual = ap;
    const ARCO = 74 * Math.PI / 180, DESDE = -24 * Math.PI / 180;
    const giro = (1 - ap / R_EXT) * 1.1;
    for (let p = 0; p < N; p++) {
      const base = giro + p * 2 * Math.PI / N;
      for (let i = 0; i <= M; i++) {
        const t = i / M;
        const a = base + DESDE + t * ARCO;
        const r = ap + (R_EXT - ap) * Math.pow(Math.max(0, (t - .55) / .45), 1.7);
        const z = Z_IRIS - .14 * (1 - t);
        const k = (p * porPala + i * 2) * 3;
        const c = Math.cos(a), s = Math.sin(a);
        pPos.set([c * r, s * r, z, c * R_EXT, s * R_EXT, z], k);
        // La pala está ligeramente alabeada: el reflejo recorre su superficie.
        const nx = -s * .32 * (t - .4) + c * .1, ny = c * .32 * (t - .4) + s * .1;
        pNor.set([nx, ny, 1, nx * 1.4, ny * 1.4, 1], k);
      }
    }
    aPos.needsUpdate = palas.attributes.normal.needsUpdate = true;
  }

  // Detrás del diafragma está el papel de la página: al atravesarlo se llega a ella.
  const matPaso = new T.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false });
  const paso = new T.Mesh(new T.CircleGeometry(3.3, 64), matPaso);
  paso.position.z = Z_IRIS - .4;
  paso.renderOrder = 2;
  rig.add(paso);
  const fondoNegro = new T.Mesh(new T.CircleGeometry(3.4, 48), new T.MeshBasicMaterial({ color: 0x030303 }));
  fondoNegro.position.z = Z_IRIS - .6;
  rig.add(fondoNegro);

  /* ---------- Sombra sobre el papel ---------- */
  const matSombra = new T.MeshBasicMaterial({ color: 0, transparent: true, depthWrite: false });
  const sombra = new T.Mesh(new T.PlaneGeometry(info.sombra * 2, info.sombra * 2), matSombra);
  sombra.rotation.x = -Math.PI / 2;
  sombra.position.y = info.suelo;
  sombra.renderOrder = 1;
  rig.add(sombra);

  /* ---------- Plató encendido o apagado ---------- */
  const platos = {};
  function preparar(claro, [luz, som]) {
    const tl = new T.Texture(luz);
    tl.generateMipmaps = true;
    tl.minFilter = T.LinearMipmapLinearFilter;
    tl.anisotropy = 4;
    tl.needsUpdate = true;
    const ts = new T.Texture(som);
    ts.needsUpdate = true;
    platos[claro] = { luz: tl, sombra: ts, env: plato(claro) };
  }
  function iluminar(claro, papel) {
    const p = platos[claro];
    if (!p) return false;
    for (const m of conLuz) m.lightMap = p.luz;
    for (const m of conReflejo) m.envMap = p.env;
    matSombra.alphaMap = p.sombra;
    u.uMax.value = info.max[claro ? 'claro' : 'oscuro'];
    u.uOcl.value = u.uMax.value * (claro ? .62 : .5);
    uPanel.value.forEach((v, i) => { const l = info.luces[i]; v.set(...l.tinte).multiplyScalar(claro ? l.claro : l.oscuro); });
    matPaso.color.set(papel);
    u.uPapel.value.set(papel);
    return true;
  }

  function actualizar({ iris = .3, enfoque = 0, dentro = 0, zCamara = 60 } = {}) {
    abrirPalas(.12 + Math.min(1, Math.max(0, iris)) * 2.95);
    foco.rotation.z = -enfoque * .16;
    matPaso.opacity = dentro;
    paso.visible = dentro > .003;
    u.uPaso.value = dentro;
    sombra.visible = zCamara > 16;
    for (const l of lentes) l.cerca.value = Math.min(1, Math.max(0, (zCamara - l.z - .5) / 6)) * (1 - dentro) ** 2;
  }

  return { preparar, iluminar, actualizar, listo: claro => Boolean(platos[claro]) };
}
