/* Cámara de cine de Thake. El eje óptico recorre Z positivo → negativo.
   El modelo, las inscripciones y la iluminación se generan localmente. */
import { TRABAJOS } from './datos.js';

const CENTRO_Y = 11.0;

const FOTOS_CINTA = TRABAJOS.filter(t => t.ratio !== '9:16').slice(0, 6).map(t => t.imagen);

export function vestirEstudio(T, escena, tiempo, movil) {
  const dia = { value: 0 };
  const uPtr = { value: [0, 0] };
  const uInterior = { value: 0 };
  const uPulso = { value: 0 };
  const uCinta = { value: 0 };
  const uIris = { value: 0.3 };

  const geoVacia = new T.BufferGeometry();
  const matVacio = new T.MeshBasicMaterial({ visible: false });
  const crearGrupo = () => new T.Mesh(geoVacia, matVacio);

  const textura = (ancho, alto, pintar) => {
    const lienzo = document.createElement('canvas');
    lienzo.width = ancho;
    lienzo.height = alto;
    pintar(lienzo.getContext('2d'), ancho, alto);
    const tex = new T.CanvasTexture(lienzo);
    tex.anisotropy = 4;
    return tex;
  };

  /* ---------- Helpers geométricos (BufferGeometry pura) ---------- */
  function crearTubo(rFrente, rFondo, largo, segs = 48, uRep = 1, tapaF = false, tapaB = false) {
    const hz = largo / 2;
    const pos = [];
    const norm = [];
    const uv = [];
    const idx = [];
    const slope = (rFondo - rFrente) / Math.max(0.001, largo);

    for (let i = 0; i <= segs; i++) {
      const t = i / segs;
      const a = t * Math.PI * 2;
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      const len = Math.hypot(1, slope);
      pos.push(ca * rFrente, sa * rFrente, hz, ca * rFondo, sa * rFondo, -hz);
      norm.push(ca / len, sa / len, slope / len, ca / len, sa / len, slope / len);
      uv.push(t * uRep, 1, t * uRep, 0);
    }
    for (let i = 0; i < segs; i++) {
      const a = i * 2;
      idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
    if (tapaF && rFrente > 0.001) {
      const cIdx = pos.length / 3;
      pos.push(0, 0, hz);
      norm.push(0, 0, 1);
      uv.push(0.5, 0.5);
      for (let i = 0; i <= segs; i++) {
        const a = (i / segs) * Math.PI * 2;
        pos.push(Math.cos(a) * rFrente, Math.sin(a) * rFrente, hz);
        norm.push(0, 0, 1);
        uv.push(0.5 + Math.cos(a) * 0.5, 0.5 + Math.sin(a) * 0.5);
      }
      for (let i = 0; i < segs; i++) idx.push(cIdx, cIdx + 1 + i, cIdx + 2 + i);
    }
    if (tapaB && rFondo > 0.001) {
      const cIdx = pos.length / 3;
      pos.push(0, 0, -hz);
      norm.push(0, 0, -1);
      uv.push(0.5, 0.5);
      for (let i = 0; i <= segs; i++) {
        const a = (i / segs) * Math.PI * 2;
        pos.push(Math.cos(a) * rFondo, Math.sin(a) * rFondo, -hz);
        norm.push(0, 0, -1);
        uv.push(0.5 + Math.cos(a) * 0.5, 0.5 + Math.sin(a) * 0.5);
      }
      for (let i = 0; i < segs; i++) idx.push(cIdx, cIdx + 2 + i, cIdx + 1 + i);
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    g.setAttribute('normal', new T.Float32BufferAttribute(norm, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    return g;
  }

  function crearDiscoSemi(rIn, rOut, arco = Math.PI, segs = 36) {
    const pos = [];
    const norm = [];
    const uv = [];
    const idx = [];
    for (let i = 0; i <= segs; i++) {
      const t = i / segs;
      const a = -arco / 2 + t * arco;
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      pos.push(ca * rIn, sa * rIn, 0, ca * rOut, sa * rOut, 0);
      norm.push(0, 0, 1, 0, 0, 1);
      uv.push(t, 0, t, 1);
    }
    for (let i = 0; i < segs; i++) {
      const a = i * 2;
      idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    g.setAttribute('normal', new T.Float32BufferAttribute(norm, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    return g;
  }

  function crearArcoCinta(radio, alto, arcoRad, segs = 40) {
    const pos = [];
    const norm = [];
    const uv = [];
    const idx = [];
    const hh = alto / 2;
    for (let i = 0; i <= segs; i++) {
      const t = i / segs;
      const a = -arcoRad / 2 + t * arcoRad;
      const x = Math.sin(a) * radio;
      const z = -Math.cos(a) * radio;
      pos.push(x, hh, z, x, -hh, z);
      norm.push(-Math.sin(a), 0, Math.cos(a), -Math.sin(a), 0, Math.cos(a));
      uv.push(t, 1, t, 0);
    }
    for (let i = 0; i < segs; i++) {
      const k = i * 2;
      idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    g.setAttribute('normal', new T.Float32BufferAttribute(norm, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    return g;
  }

  function crearWireAnillo(r, segs, color, opacity = 0.5) {
    const pts = [];
    for (let i = 0; i < segs; i++) {
      const a0 = (i / segs) * Math.PI * 2;
      const a1 = ((i + 1) / segs) * Math.PI * 2;
      pts.push(Math.cos(a0) * r, Math.sin(a0) * r, 0, Math.cos(a1) * r, Math.sin(a1) * r, 0);
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(pts, 3));
    return new T.LineSegments(g, new T.LineBasicMaterial({ color, transparent: true, opacity }));
  }

  const vertBase = `
    varying vec2 vUv;
    varying vec3 vNormal;
    varying vec3 vWorldPos;
    void main() {
      vUv = uv;
      vNormal = normalize(mat3(modelMatrix) * normal);
      vec4 wp = modelMatrix * vec4(position, 1.0);
      vWorldPos = wp.xyz;
      gl_Position = projectionMatrix * viewMatrix * wp;
    }`;

  // Cinta 35mm 3D interior para #trabajos
  const cvCinta = document.createElement('canvas');
  cvCinta.width = 1536;
  cvCinta.height = 384;
  const gCinta = cvCinta.getContext('2d');
  const imgsCinta = FOTOS_CINTA.map(() => null);
  function repintarCinta3D() {
    const cw = cvCinta.width;
    const ch = cvCinta.height;
    gCinta.fillStyle = '#070707';
    gCinta.fillRect(0, 0, cw, ch);
    // Perforaciones superiores e inferiores
    gCinta.fillStyle = 'rgba(255,255,255,0.72)';
    for (let x = 14; x < cw; x += 36) {
      gCinta.fillRect(x, 18, 20, 26);
      gCinta.fillRect(x, ch - 44, 20, 26);
    }
    const n = FOTOS_CINTA.length;
    const slotW = cw / n;
    for (let i = 0; i < n; i++) {
      const x0 = i * slotW + 10;
      const fw = slotW - 20;
      const fy = 60;
      const fh = ch - 120;
      const im = imgsCinta[i];
      if (im) {
        gCinta.filter = 'grayscale(100%) contrast(1.12)';
        gCinta.drawImage(im, x0, fy, fw, fh);
        gCinta.filter = 'none';
      } else {
        gCinta.fillStyle = '#1b1b1b';
        gCinta.fillRect(x0, fy, fw, fh);
      }
      gCinta.strokeStyle = 'rgba(255,255,255,0.28)';
      gCinta.lineWidth = 2;
      gCinta.strokeRect(x0, fy, fw, fh);
      gCinta.fillStyle = 'rgba(255,255,255,0.82)';
      gCinta.font = '600 13px "IBM Plex Mono", monospace';
      gCinta.fillText(`THAKE 5222 · 0${i + 1}A`, x0 + 6, 54);
    }
  }
  repintarCinta3D();
  const texCinta3D = new T.CanvasTexture(cvCinta);
  texCinta3D.anisotropy = 4;
  function cargarFotogramas() {
    FOTOS_CINTA.forEach((src, i) => {
      const im = new Image();
      im.decoding = 'async';
      im.onload = () => {
        imgsCinta[i] = im;
        repintarCinta3D();
        texCinta3D.needsUpdate = true;
      };
      im.src = src;
    });
  }
  let cargaIniciada = false;

  /* Material físico simplificado para todo el cuerpo y el objetivo: un único
     programa (una sola compilación) parametrizado por uniforms.
     - Entorno de plató procedural: softbox principal, tiras de luz, techo y
       dos contraluces naranjas de marca. El metal se define por lo que refleja.
     - Fresnel de Schlick, rugosidad que ensancha los reflejos conservando la
       energía, microtextura de chorreado y cepillado circular en el objetivo.
     - Los rótulos son pintura sobre el metal y la pantalla, un LCD bajo cristal.
     - Curva fílmica ACES y salida sRGB. */
  const MATERIALES = {
    anodizado: { base: [0.022, 0.022, 0.024], f0: [0.12, 0.12, 0.125], rugosidad: 0.36, micro: 1 },
    mate: { base: [0.022, 0.022, 0.023], f0: [0.045, 0.045, 0.045], rugosidad: 0.62, micro: 0.6 },
    cromo: { base: [0, 0, 0], f0: [0.66, 0.66, 0.68], rugosidad: 0.14, micro: 0.35 },
    canto: { base: [0, 0, 0], f0: [0.42, 0.42, 0.43], rugosidad: 0.24, micro: 0.5 },
    rojo: { base: [0.09, 0.012, 0.004], f0: [0.62, 0.13, 0.04], rugosidad: 0.28, micro: 0.5 },
    pantalla: { base: [0, 0, 0], f0: [0.04, 0.04, 0.04], rugosidad: 0.04, micro: 0, emisivo: 1 }
  };
  const material = (tipo, mapa = null) => {
    const m = MATERIALES[tipo];
    return new T.ShaderMaterial({
      uniforms: {
        base: { value: m.base },
        f0: { value: m.f0 },
        rugosidad: { value: m.rugosidad },
        micro: { value: m.micro },
        emisivo: { value: m.emisivo || 0 },
        rotulo: { value: mapa },
        marcado: { value: Boolean(mapa) },
        dia,
        uPulso
      },
      vertexShader: vertBase,
      fragmentShader: `
      uniform vec3 base, f0;
      uniform float rugosidad, micro, emisivo, dia, uPulso;
      uniform bool marcado;
      uniform sampler2D rotulo;
      varying vec2 vUv;
      varying vec3 vNormal, vWorldPos;

      float hash1(float n) { return fract(sin(n) * 43758.5453); }
      float ruido1(float x) {
        float i = floor(x), f = fract(x);
        return mix(hash1(i), hash1(i + 1.), f * f * (3. - 2. * f));
      }
      float hash3(vec3 p) {
        p = fract(p * .3183099 + .1) * 17.;
        return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
      }
      float ruido3(vec3 x) {
        vec3 i = floor(x), f = fract(x);
        f = f * f * (3. - 2. * f);
        return mix(mix(mix(hash3(i), hash3(i + vec3(1,0,0)), f.x), mix(hash3(i + vec3(0,1,0)), hash3(i + vec3(1,1,0)), f.x), f.y),
                   mix(mix(hash3(i + vec3(0,0,1)), hash3(i + vec3(1,0,1)), f.x), mix(hash3(i + vec3(0,1,1)), hash3(i + vec3(1,1,1)), f.x), f.y), f.z);
      }
      // Softbox rectangular vista en la dirección r. La rugosidad ensancha el
      // borde y reduce el pico en la misma proporción (energía constante).
      float softbox(vec3 r, vec3 d, vec2 tam, float suave) {
        float c = dot(r, d);
        if (c <= 0.) return 0.;
        vec3 u = normalize(cross(abs(d.y) > .9 ? vec3(0., 0., 1.) : vec3(0., 1., 0.), d));
        vec3 w = cross(d, u);
        vec2 q = abs(vec2(dot(r, u), dot(r, w)) / c);
        vec2 e = 1. - smoothstep(tam - suave, tam + suave, q);
        // Caída de la tela difusora: el centro es más intenso que los bordes.
        vec2 k = min(q / tam, 1.);
        float caida = 1. - .6 * dot(k, k) * .5;
        return e.x * e.y * caida * (tam.x * tam.y) / ((tam.x + suave) * (tam.y + suave));
      }
      // Luces del plató: dirección, tamaño angular (tangentes) e intensidad.
      #define CLAVE normalize(vec3(-.42, .7, .58))
      #define RELLENO normalize(vec3(-.5, -.12, .86))
      #define TIRA normalize(vec3(.92, .06, .38))
      #define TECHO normalize(vec3(.02, 1., -.12))
      #define CONTRA_D normalize(vec3(.78, .26, -.58))
      #define CONTRA_I normalize(vec3(-.82, .14, -.56))
      vec3 naranja() { return vec3(1., .3, .085) * (1. + 1.4 * uPulso); }
      vec3 ciclorama(float y) {
        float h = y * .5 + .5;
        return mix(mix(vec3(.008, .006, .005), vec3(.034, .035, .04), h),
                   mix(vec3(.05, .046, .042), vec3(.34, .335, .33), h), dia);
      }
      vec3 entorno(vec3 r, float s) {
        vec3 c = ciclorama(r.y);
        c += vec3(1., .97, .92) * mix(4., 3., dia) * softbox(r, CLAVE, vec2(.7, .42), s);
        c += vec3(.9, .93, 1.) * mix(.3, .55, dia) * softbox(r, RELLENO, vec2(.95, .6), s);
        c += vec3(.86, .92, 1.) * mix(3., 1.6, dia) * softbox(r, TIRA, vec2(.07, 1.6), s);
        c += vec3(.95, .96, 1.) * mix(1.8, 1.3, dia) * softbox(r, TECHO, vec2(1.4, .1), s);
        c += naranja() * mix(4.2, 1.5, dia) * softbox(r, CONTRA_D, vec2(.12, 1.6), s);
        c += naranja() * mix(2.2, .7, dia) * softbox(r, CONTRA_I, vec2(.1, 1.2), s);
        return c;
      }
      vec3 irradiancia(vec3 n) {
        vec3 c = ciclorama(n.y) * 1.3;
        c += vec3(1., .97, .92) * mix(1.5, 1.2, dia) * max(dot(n, CLAVE), 0.);
        c += vec3(.9, .93, 1.) * mix(.22, .5, dia) * max(dot(n, RELLENO), 0.);
        c += vec3(.86, .92, 1.) * mix(.5, .4, dia) * max(dot(n, TIRA), 0.);
        c += naranja() * mix(.9, .35, dia) * max(dot(n, CONTRA_D), 0.);
        c += naranja() * mix(.45, .2, dia) * max(dot(n, CONTRA_I), 0.);
        return c;
      }
      vec3 aces(vec3 x) { return clamp(x * (2.51 * x + .03) / (x * (2.43 * x + .59) + .14), 0., 1.); }

      void main() {
        vec3 n = normalize(vNormal) * (gl_FrontFacing ? 1. : -1.);
        vec3 v = normalize(cameraPosition - vWorldPos);
        float rug = rugosidad;
        float brillo = 1.;

        // Chorreado del anodizado: microrelieve y manchas suaves de rugosidad.
        // Se desvanece cuando un grano ocupa menos de un píxel (sin chispeo).
        vec3 p = vWorldPos * 30.;
        float nitidez = 1. - smoothstep(.25, .9, length(fwidth(p)));
        n = normalize(n + micro * nitidez * .06 * (vec3(ruido3(p), ruido3(p + 17.), ruido3(p + 31.)) - .5));
        rug = clamp(rug + micro * .1 * (ruido3(vWorldPos * 1.7) - .5), .03, 1.);

        // Cepillado circular del mecanizado en el objetivo (delante del cuerpo).
        vec2 eje = vWorldPos.xy - vec2(0., ${CENTRO_Y.toFixed(1)});
        float enObjetivo = smoothstep(2.3, 2.6, vWorldPos.z) * step(length(eje), 5.6);
        float coord = abs(n.z) > .7 ? length(eje) : vWorldPos.z;
        float cepillo = ruido1(coord * 900.) * .6 + ruido1(coord * 170.) * .4;
        float nitidezCepillo = 1. - smoothstep(.002, .012, fwidth(coord));
        brillo *= mix(1., .8 + .4 * cepillo, enObjetivo * micro * nitidezCepillo);

        vec3 col = base, esp = f0;
        if (marcado) {
          // Pintura de los grabados: dieléctrica y algo satinada.
          vec4 t = texture2D(rotulo, vUv);
          vec3 pintura = pow(t.rgb, vec3(2.2));
          float a = t.a * (1. - emisivo);
          col = mix(col, pintura * .8, a);
          esp = mix(esp, vec3(.04), a);
          rug = mix(rug, .5, a);
        }

        vec3 r = reflect(-v, n);
        float nv = clamp(dot(n, v), 0., 1.);
        vec3 F = esp + (max(vec3(1. - rug), esp) - esp) * pow(1. - nv, 5.);
        float suave = .02 + rug * rug * 1.1;
        vec3 especular = entorno(r, suave) * F * brillo;
        vec3 difusa = col * irradiancia(n) * (1. - F);
        // Oclusión aproximada: las caras que miran al suelo y las del interior óptico.
        float oclusion = mix(.55, 1., smoothstep(-1., .4, n.y)) * mix(.45, 1., smoothstep(2.8, 3.9, length(eje) + (1. - enObjetivo) * 9.));
        vec3 color = (especular + difusa) * oclusion;
        if (marcado && emisivo > 0.) color += pow(texture2D(rotulo, vUv).rgb, vec3(2.2)) * .85;

        color = aces(color * 1.05);
        color = pow(color, vec3(1. / 2.2));
        color += (fract(52.982 * fract(dot(gl_FragCoord.xy, vec2(.06711, .005837)))) - .5) / 255.;
        gl_FragColor = vec4(color, 1.);
      }`,
      side: T.DoubleSide
    });
  };
  const matAnodizado = material('anodizado');
  const matNegroMate = material('mate');
  const matCromo = material('cromo');
  const matCanto = material('canto');
  const matRojo = material('rojo');
  const negro = new T.MeshBasicMaterial({ color: 0x040405 });
  const encendido = new T.MeshBasicMaterial({ color: 0xff4b20 });
  const camaraRig = crearGrupo();
  camaraRig.position.y = CENTRO_Y;
  escena.add(camaraRig);

  const agregar = (geo, mat, x, y, z, grupo = camaraRig) => {
    const m = new T.Mesh(geo, mat);
    m.position.set(x, y, z);
    grupo.add(m);
    return m;
  };

  // Se concentra la subdivisión en el radio del bisel y se calcula la normal
  // desde el núcleo rectangular. Las caras planas siguen siendo dos triángulos.
  const piezas = new Map();
  function caja(w, h, d, x, y, z, mat = matAnodizado, radio = 0.12) {
    const clave = [w, h, d, radio].join('/');
    if (!piezas.has(clave)) {
      const g = new T.BoxGeometry(2, 2, 2, 5, 5, 5);
      const { position, normal } = g.attributes;
      const r = Math.min(radio, Math.min(w, h, d) * 0.49);
      const limites = [w / 2 - r, h / 2 - r, d / 2 - r];
      for (let i = 0; i < position.count; i++) {
        const p = [position.getX(i), position.getY(i), position.getZ(i)];
        const n = p.map(v => Math.sign(v) * Math.max(0, Math.round(Math.abs(v) * 5 - 1)));
        const len = Math.hypot(...n);
        const dir = n.map(v => v / len);
        const punto = p.map((v, k) => Math.sign(v) * limites[k] + r * dir[k]);
        position.setXYZ(i, ...punto);
        normal.setXYZ(i, ...dir);
      }
      piezas.set(clave, g);
    }
    return agregar(piezas.get(clave), mat, x, y, z);
  }

  function cilindro(r, d, x, y, z, mat, segmentos = 24) {
    const clave = [r, d, segmentos].join('/');
    if (!piezas.has(clave)) piezas.set(clave, crearTubo(r, r, d, segmentos, 1, true, true));
    return agregar(piezas.get(clave), mat, x, y, z);
  }

  function tornillo(x, y, z, lateral = false) {
    cilindro(0.185, 0.08, x, y, z, matCanto).rotation.y = lateral ? Math.PI / 2 : 0;
    cilindro(0.105, 0.09, x, y, z, negro, 6).rotation.y = lateral ? Math.PI / 2 : 0;
  }
  // Cuerpo hueco para poder atravesar el objetivo hasta el sensor.
  for (const s of [-1, 1]) {
    caja(0.9, 10.6, 13.2, 5.25 * s, 0, -4.9, matAnodizado, 0.32);
    caja(10.35, 1.05, 13.2, 0, s * 4.83, -4.9, matAnodizado, 0.27);
    caja(11.62, 0.28, 12.4, 0, s * 5.31, -4.84, matNegroMate);
    caja(11.5, 0.17, 12, 0, s * 5.53, -4.88, matCanto);
    caja(1.65, 10.6, 1.26, s * 4.92, 0, 1.63, matAnodizado, 0.28);
    caja(9.4, 1.65, 1.26, 0, s * 4.5, 1.63, matAnodizado, 0.24);
    for (const sy of [-1, 1]) tornillo(s * 5, sy * 4.5, 2.27);
    caja(1.2, 0.66, 9, s * 3.4, 5.91, -4.8, matAnodizado);
    for (let i = 0; i < 8; i++) {
      cilindro(0.26, 0.08, s * 3.4, 6.21, -1.15 - i, negro, 14).rotation.x = Math.PI / 2;
    }
  }
  // Batería, rejillas de refrigeración y placa de montaje.
  caja(9.9, 9.78, 0.86, 0, 0, -11.94);
  caja(9.5, 9.6, 3.54, 0, 0, -13.89, matNegroMate, 0.48);
  caja(9.75, 9.7, 0.32, 0, 0, -12.88, matCanto);
  caja(9.6, 9.61, 0.3, 0, 0, -13.13, matNegroMate);
  caja(9.5, 9.72, 0.22, 0, 0, -14.92);
  caja(8, 0.72, 13, 0, -5.95, -5.1, matAnodizado);
  caja(7, 0.5, 12.6, 0, -6.52, -5.5, matCanto);
  caja(5.5, 0.42, 11, 0, -6.88, -5.5, matNegroMate);
  for (let i = 0; i < 10; i++) caja(0.16, 7.8, 0.16, 5.71, 0, -7.42 - i * 0.34, negro);
  for (let i = 0; i < 6; i++) caja(0.35, 0.34, 2, 4.76, -0.8 + i * 0.77, -14.15, matAnodizado);
  // Módulo de control en el lateral derecho.
  caja(0.54, 9.96, 7.5, 5.74, 0, -2.62, matNegroMate, 0.24);
  caja(0.4, 9.45, 7.18, 5.91, 0, -2.62, matAnodizado, 0.19);
  caja(0.16, 5.38, 6.03, 6.11, 1.45, -2.64, matNegroMate);
  const pantalla = textura(768, 672, (g, w, h) => {
    g.fillStyle = '#0c1015';
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#c7c9cd';
    g.font = 'bold 35px monospace';
    g.fillText('FPS    SHUTTER   EI      WB', 45, 70);
    g.font = 'bold 52px monospace';
    g.fillText('24.00  180°   800  5600', 45, 146);
    g.fillStyle = '#25272c';
    g.fillRect(0, 186, w, 290);
    g.fillStyle = '#ececef';
    g.textAlign = 'center';
    g.font = '900 114px Arial, sans-serif';
    g.fillText('THAKE', w / 2, 375);
    g.textAlign = 'left';
    g.font = 'bold 41px monospace';
    g.fillStyle = '#ff4b22';
    g.fillText('● REC', 40, 565);
    g.fillStyle = '#dadbde';
    g.fillText('A001   4K     16:9', 270, 565);
    for (let i = 0; i < 37; i++) g.fillRect(45 + 18 * i, 610, 12, 16);
  });
  agregar(new T.PlaneGeometry(5.61, 4.98), material('pantalla', pantalla), 6.2, 1.45, -2.64).rotation.y = Math.PI / 2;
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 2; j++) {
      cilindro(0.39, 0.25, 6.18, -2 - j * 1.27, -0.32 - i * 1.12, i + j === 0 ? matRojo : matCanto).rotation.y =
        Math.PI / 2;
    }
  }
  cilindro(1.16, 0.5, 6.21, -2.7, -4.63, matCanto, 48).rotation.y = Math.PI / 2;
  cilindro(0.94, 0.58, 6.25, -2.7, -4.63, matNegroMate, 48).rotation.y = Math.PI / 2;
  for (const z of [0.61, -5.84]) for (const y of [-4.26, 4.35]) tornillo(6.11, y, z, true);
  // Asa de magnesio con inserto de goma y roscas para accesorios.
  caja(3.2, 0.65, 9.7, 0, 5.94, -4.4, matAnodizado);
  caja(2.4, 3.45, 1.66, 0, 7.72, -0.92, matAnodizado, 0.28).rotation.x = -0.24;
  caja(2.1, 3.4, 1.32, 0, 7.66, -8.13, matNegroMate, 0.2).rotation.x = 0.17;
  caja(2.33, 1.03, 14.2, 0, 9.57, -4.71, matCanto, 0.32);
  caja(2.41, 0.4, 14.15, 0, 9.99, -4.71, matNegroMate);
  caja(2.18, 0.52, 6.54, 0, 8.94, -4.49, matNegroMate);
  for (let i = 0; i < 13; i++) {
    const z = 1.24 - i;
    cilindro(0.24, 0.08, 0, 10.18, z, negro).rotation.x = Math.PI / 2;
    cilindro(0.23, 0.05, 1.16, 9.57, z, negro).rotation.y = Math.PI / 2;
  }
  // Tally y botón de grabación.
  caja(1.6, 0.68, 0.26, 0, 9.57, 2.43, matNegroMate);
  caja(1.12, 0.25, 0.13, 0, 9.57, 2.6, encendido);
  cilindro(0.44, 0.16, 5.03, 2.99, 2.28, matCromo);
  cilindro(0.35, 0.19, 5.03, 2.99, 2.38, encendido);

  // Objetivo. Cada sección del barril deja libre el eje del diafragma.
  const segmentos = movil ? 96 : 160;
  function aro(ri, re, z, mat, grupo) {
    return agregar(new T.RingGeometry(ri, re, segmentos), mat, 0, 0, z, grupo);
  }
  function tubo(r1, r2, z1, z2, mat, grupo) {
    return agregar(crearTubo(r1, r2, z1 - z2, segmentos), mat, 0, 0, (z1 + z2) * 0.5, grupo);
  }
  function anillo(r, z, d, mat, grupo) {
    const bisel = Math.min(0.07, d * 0.32);
    tubo(r - bisel, r, z, z - bisel, matCanto, grupo);
    tubo(r, r, z - bisel, z - d + bisel, mat, grupo);
    tubo(r, r - bisel, z - d + bisel, z - d, matNegroMate, grupo);
    aro(3.68, r - bisel, z, mat, grupo);
    aro(3.68, r - bisel, z - d, matNegroMate, grupo);
  }
  // Las estrías se modelan en una única malla por corona dentada.
  function corona(r, z, d, grupo) {
    const n = 120;
    const g = crearTubo(r, r, d, 4 * n);
    const pos = g.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const k = [1, 1, 0.975, 0.975][Math.floor(i / 2) % 4];
      pos.setXYZ(i, k * pos.getX(i), k * pos.getY(i), pos.getZ(i));
    }
    g.computeVertexNormals();
    agregar(g, matAnodizado, 0, 0, z - d * 0.5, grupo);
    anillo(r - 0.11, z, d, matNegroMate, grupo);
  }
  function escala(textos, grande = false) {
    const mapa = textura(4096, 240, (g, w, h) => {
      g.textAlign = 'center';
      for (let i = 0; i < textos.length; i++) {
        const x = ((i + 0.5) * w) / textos.length;
        g.fillStyle = grande ? '#ff6329' : '#f3eee6';
        g.font = grande ? 'bold 152px Arial, sans-serif' : 'bold 84px Arial, sans-serif';
        g.fillText(textos[i], x, grande ? 164 : 118);
        if (!grande)
          for (let j = -4; j <= 4; j++) {
            const ancho = j === 0 ? 7 : 4;
            const alto = j === 0 ? 90 : 40;
            g.fillRect(x + (j * w) / textos.length / 9, h - alto, ancho, alto);
          }
      }
    });
    return material('anodizado', mapa);
  }
  anillo(4.55, 3.03, 1.1, matCromo);
  anillo(4.8, 3.33, 0.41, matNegroMate);
  corona(4.93, 4.28, 0.9);
  anillo(
    4.75,
    5.72,
    1.46,
    escala([
      '1.8',
      '2',
      '2.8',
      '4',
      '5.6',
      '8',
      '11',
      '16',
      '22',
      'T',
      '1.8',
      '2',
      '2.8',
      '4',
      '5.6',
      '8',
      '11',
      '16',
      '22',
      'T'
    ])
  );
  anillo(4.91, 5.93, 0.19, matCromo);
  anillo(4.95, 6.3, 0.36, matNegroMate);
  const foco = crearGrupo();
  camaraRig.add(foco);
  anillo(
    5.15,
    8.2,
    1.9,
    escala([
      '1.5',
      '2',
      '2.5',
      '3',
      '4',
      '5',
      '6',
      '7',
      '8',
      '10',
      '12',
      '15',
      '20',
      '30',
      '50',
      '∞',
      'FT',
      '1',
      '1.2'
    ]),
    foco
  );
  corona(5.38, 9.94, 1.7, foco);
  anillo(5.19, 10.18, 0.32, matCanto);
  anillo(5.25, 12.16, 1.99, escala(['35', 'T1.8', '35', 'T1.8', '35', 'T1.8', '35', 'T1.8'], true));
  anillo(5.34, 12.43, 0.27, matRojo);
  anillo(5.29, 12.72, 0.31, matNegroMate);
  anillo(5.43, 14.01, 1.34, matAnodizado);
  anillo(5.42, 14.29, 0.24, matNegroMate);
  aro(5.29, 5.35, 14.3, matCromo);
  aro(5.05, 5.24, 14.32, matCanto);
  aro(4.16, 5.13, 14.34, matAnodizado);
  const placa = textura(1536, 1536, (g, w, h) => {
    g.translate(w / 2, h / 2);
    g.fillStyle = '#f9f8f6';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.font = 'bold 62px Arial, sans-serif';
    const texto = 'T H A K E   C I N E   P R I M E     •     3 5 M M     T 1 . 8     •     Ø 1 1 4     •     ';
    for (let i = 0; i < texto.length; i++) {
      g.save();
      g.rotate(((i - 15) / texto.length) * Math.PI * 2);
      g.fillText(texto[i], 0, -682);
      g.restore();
    }
  });
  const frontal = aro(4.22, 5.1, 14.36, material('mate', placa));
  // RingGeometry proyecta las UV en el disco unitario.
  frontal.rotation.z = 0.12;
  aro(4.1, 4.21, 14.36, matCanto);
  for (let i = 0; i < 5; i++) {
    const r = 4.11 - i * 0.095,
      z = 14.36 - i * 0.15;
    tubo(r, r - 0.095, z, z - 0.15, matNegroMate);
    aro(r - 0.04, r, z + 0.01, matCanto);
  }
  tubo(3.65, 3.17, 13.63, 5.25, matNegroMate);
  for (let i = 0; i < 16; i++) aro(3.12 - i * 0.02, 3.65, 13.36 - i * 0.5, i % 3 ? matNegroMate : matCanto);
  tubo(3.15, 3.52, 5.25, 0.2, matAnodizado);
  // Diafragma mecánico analítico de 9 palas (z = +5.4)
  const matIris = new T.ShaderMaterial({
    uniforms: { uIris, dia, tiempo },
    vertexShader: vertBase,
    fragmentShader: `
      varying vec2 vUv;
      uniform float uIris;
      uniform float dia;
      void main() {
        vec2 p = vUv * 2.0 - 1.0;
        float r = length(p);
        if (r > 1.0) discard;
        float openR = mix(0.24, 0.88, clamp(uIris, 0.0, 1.0));
        float ang = atan(p.y, p.x) + uIris * 0.55;
        float sector = 6.2831853 / 9.0;
        float halfSec = sector * 0.5;
        float aMod = mod(ang + halfSec, sector) - halfSec;
        float dPoly = r * cos(aMod) / cos(halfSec * 0.92);
        if (dPoly < openR) discard;
        float aLeaf = ang - (r - openR) * 1.15;
        float leafIdx = floor(mod(aLeaf, 6.2831853) / sector);
        float leafPhase = fract(mod(aLeaf, 6.2831853) / sector);
        float seam = smoothstep(0.0, 0.032, leafPhase) * (1.0 - smoothstep(0.968, 1.0, leafPhase));
        float edgeGlow = exp(-pow((dPoly - openR) * 28.0, 2.0)) * 0.65;
        float shade = 0.09 + mod(leafIdx, 2.0) * 0.05 + (1.0 - leafPhase) * 0.14;
        float lum = mix(shade * seam + edgeGlow * 0.85, mix(0.22, 0.08, seam) + edgeGlow * 0.4, dia);
        gl_FragColor = vec4(vec3(1.,.82,.77)*lum + vec3(1.,.16,.024)*edgeGlow, 0.98);
      }`,
    transparent: true,
    side: T.DoubleSide
  });
  const discoIris = new T.Mesh(new T.PlaneGeometry(6.8, 6.8), matIris);
  discoIris.position.z = 5.4;
  camaraRig.add(discoIris);

  // El revestimiento multicapa devuelve reflejos distintos para cada ángulo.
  // Al acercarse al vidrio se desvanece para descubrir las palas mecánicas.
  const cristal = new T.ShaderMaterial({
    uniforms: { tiempo, uInterior, uPulso },
    vertexShader: vertBase,
    fragmentShader: `
      varying vec2 vUv;
      varying vec3 vWorldPos;
      uniform float tiempo, uInterior, uPulso;
      float halo(float d, float ancho) {
        float x = d/ancho;
        return exp(-x*x);
      }
      float reflejo(vec2 p, vec2 centro, vec2 ejes, float borde) {
        return 1.0-smoothstep(1.-borde,1.+borde,length((p-centro)/ejes));
      }
      void main() {
        vec2 p = vUv * 2. - 1.;
        float r = length(p);
        if (r>1.) discard;
        vec2 v = normalize(cameraPosition-vec3(0.,11.,13.5)).xy;
        vec2 q = p+v*.33;
        q = mat2(.88,-.475,.475,.88)*q;
        float d = length(q);
        vec3 azul=vec3(.11,.29,.70), rojo=vec3(1.,.23,.035);
        vec3 c = vec3(.009,.011,.021);
        c += azul*(.11+.13*q.y)*halo(r-.76,.22);
        c += vec3(.23,.18,.38)*halo(d-.56,.14)*.35;
        c += vec3(.6,.21,.03)*halo(r-.91,.08)*smoothstep(.2,.8,p.x-p.y*.6);
        for(int i=1;i<=5;i++) {
          float f=float(i);
          float dist = length(p+v*.08*(6.-f));
          float banda=.18+.127*f;
          c+=mix(azul,rojo,f*.18)*(.1*halo(dist-banda,.008)+.036*halo(dist-banda,.025));
        }
        // Reflejos de las ventanas del estudio en el elemento frontal y en los internos.
        vec2 a=q-vec2(.11*sin(tiempo*.4),0.);
        float ventana=reflejo(a,vec2(-.21,.66),vec2(.59,.137),.26);
        c+=vec3(.5,.71,1.)*ventana*(.25+.66*abs(a.x));
        c+=azul*reflejo(a,vec2(-.22,.54),vec2(.59,.32),.75)*.38;
        c+=vec3(.44,.8,.93)*reflejo(a,vec2(-.44,.52),vec2(.21,.02),.68)*.78;
        c+=rojo*reflejo(q,vec2(.41,-.49),vec2(.38,.095),.28)*.95;
        c+=vec3(.94,.58,.24)*reflejo(q,vec2(.53,-.42),vec2(.22,.026),.31);
        c+=rojo*halo(length(q-vec2(.42,-.33)),.26)*.46;
        c+=vec3(.53,.36,.95)*reflejo(q,vec2(-.22,.13),vec2(.10,.047),.43);
        c+=vec3(.18,.77,.76)*reflejo(q,vec2(.13,-.11),vec2(.073,.033),.36);
        c+=vec3(.8,.96,1.)*halo(length(q-vec2(-.095,.08)),.034);
        c+=rojo*(.22+uPulso)*halo(r-.988,.009);
        c *= 1.-.6*smoothstep(.86,1.,r);
        float op=smoothstep(.9,10.,cameraPosition.z-13.5);
        gl_FragColor = vec4(c, .99*op*(1.-uInterior));
      }`,
    transparent: true,
    depthWrite: false
  });
  agregar(new T.PlaneGeometry(7.42, 7.42), cristal, 0, 0, 13.7);
  /* ---------- 4. Interior óptico: cinta 35mm, obturador y sensor CMOS ---------- */
  // Cinta curva 3D 35mm (visible dentro de la cámara en #trabajos)
  const matCinta3D = new T.ShaderMaterial({
    uniforms: { mapa: { value: texCinta3D }, uCinta, uInterior, dia },
    vertexShader: vertBase,
    fragmentShader: `
      varying vec2 vUv;
      uniform sampler2D mapa;
      uniform float uCinta;
      uniform float uInterior;
      uniform float dia;
      void main() {
        vec2 uv = vec2(fract(vUv.x + uCinta * 0.48), vUv.y);
        vec4 t = texture2D(mapa, uv);
        float a = smoothstep(0.18, 0.42, uInterior) * 0.88;
        gl_FragColor = vec4(mix(t.rgb, t.rgb * 0.92, dia), a);
      }`,
    transparent: true,
    side: T.DoubleSide
  });
  const cintaMesh = new T.Mesh(crearArcoCinta(4.8, 2.8, Math.PI * 0.72, 40), matCinta3D);
  cintaMesh.position.set(0, 0, 1.8);
  camaraRig.add(cintaMesh);

  // Obturador rotativo 180° (z = -2.4)
  const grupoShutter = crearGrupo();
  grupoShutter.position.z = -2.4;
  camaraRig.add(grupoShutter);
  grupoShutter.add(
    new T.Mesh(crearDiscoSemi(0.9, 4.4, Math.PI * 0.96, 36), matAnodizado),
    new T.Mesh(new T.RingGeometry(4.2, 4.65, 48), matCromo),
    crearWireAnillo(4.58, 48, 0xffffff, 0.48)
  );
  const contrapeso = new T.Mesh(crearDiscoSemi(3.6, 4.3, Math.PI * 0.65, 24), matCromo);
  contrapeso.rotation.z = Math.PI;
  grupoShutter.add(contrapeso);

  // Sensor CMOS delante de la placa de la batería (z = -11.51).
  const matSensor = new T.ShaderMaterial({
    uniforms: { tiempo, dia, uPtr, uPulso, uInterior },
    vertexShader: vertBase,
    fragmentShader: `
      varying vec2 vUv;
      uniform float tiempo;
      uniform float dia;
      uniform vec2 uPtr;
      uniform float uPulso;
      uniform float uInterior;
      void main() {
        vec2 p = vUv * 2.0 - 1.0;
        vec2 grid = abs(fract(vUv * vec2(44.0, 28.0) - 0.5) - 0.5) / 0.14;
        float line = 1.0 - min(min(grid.x, grid.y), 1.0);
        vec2 centro = vec2(uPtr.x * 0.25, -uPtr.y * 0.25);
        float d = length(p - centro);
        float foco = exp(-d * d * 2.4);
        float frame = step(0.955, max(abs(p.x), abs(p.y)));
        float ret = max(
          (1.0 - smoothstep(0.0, 0.012, abs(p.y))) * step(abs(p.x), 0.08),
          (1.0 - smoothstep(0.0, 0.016, abs(p.x))) * step(abs(p.y), 0.12)
        );
        float luzFoco = foco * (0.34 + 0.14 * sin(d * 10.0 - tiempo * 1.9) + uPulso * 0.22);
        float lum = (0.06 + line * 0.16 + luzFoco + frame * 0.65 + ret * 0.72)
          * mix(0.14, 1.0, smoothstep(0.0, 0.6, uInterior));
        gl_FragColor = vec4(mix(vec3(1.0, 0.36, 0.16) * lum, vec3(1.0 - lum * 0.72), dia), 1.0);
      }`,
    side: T.DoubleSide
  });
  const sensor = new T.Mesh(new T.PlaneGeometry(8.8, 5.6), matSensor);
  sensor.position.z = -11.45;
  camaraRig.add(sensor);

  /* ---------- 5. Polvo atmosférico fino en plató ---------- */
  const nPart = movil ? 60 : 120;
  const pArr = new Float32Array(nPart * 3);
  for (let i = 0; i < nPart; i++) {
    pArr[i * 3] = (Math.random() - 0.5) * 58;
    pArr[i * 3 + 1] = Math.random() * 30 - 2;
    pArr[i * 3 + 2] = (Math.random() - 0.5) * 56;
  }
  const geoPolvo = new T.BufferGeometry();
  geoPolvo.setAttribute('position', new T.BufferAttribute(pArr, 3));
  const matPolvo = new T.ShaderMaterial({
    uniforms: { tiempo, dia },
    vertexShader: `
      uniform float tiempo;
      varying float vB;
      void main() {
        vec3 p = position;
        p.y += sin(tiempo * 0.35 + p.x * 0.14) * 0.8;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_PointSize = clamp(64.0 / max(1.0, -mv.z), 1.2, 3.6);
        vB = 0.25 + 0.75 * sin(tiempo * 0.9 + position.x * 0.4 + position.z * 0.3);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      uniform float dia;
      varying float vB;
      void main() {
        float d = length(gl_PointCoord - 0.5) * 2.0;
        if (d > 1.0) discard;
        gl_FragColor = vec4(vec3(mix(1.0, 0.12, dia)), (1.0 - d * d) * vB * mix(0.38, 0.14, dia));
      }`,
    transparent: true,
    depthWrite: false,
    blending: T.NormalBlending
  });
  escena.add(new T.Points(geoPolvo, matPolvo));

  /* ---------- API pública ---------- */
  function iluminar(esClaro) {
    dia.value = esClaro ? 1 : 0;
  }

  function actualizar(t, px = 0, py = 0, estadoCam = {}) {
    const iris = typeof estadoCam.iris === 'number' ? Math.min(1, Math.max(0.14, estadoCam.iris)) : 0.3;
    const enfoque = typeof estadoCam.enfoque === 'number' ? estadoCam.enfoque : 0;
    const profundidad = typeof estadoCam.profundidad === 'number' ? estadoCam.profundidad : 0;
    const transicion = typeof estadoCam.transicion === 'number' ? estadoCam.transicion : 0;
    const cintaProg = typeof estadoCam.cintaProg === 'number' ? estadoCam.cintaProg : 0;

    uPtr.value[0] = px;
    uPtr.value[1] = py;
    uIris.value = iris;
    uInterior.value = profundidad > 0.08 ? Math.min(1, (profundidad - 0.08) / 0.24) : 0;
    uPulso.value = transicion;
    uCinta.value = cintaProg;

    if (profundidad > 0 && !cargaIniciada) {
      cargaIniciada = true;
      cargarFotogramas();
    }
    foco.rotation.z = enfoque * 0.45 + iris * 0.4;
    grupoShutter.rotation.z = t * 0.8 + transicion * 0.85;
    camaraRig.position.y = CENTRO_Y + Math.sin(t * 0.6) * 0.08 * (1 - uInterior.value);
  }

  return { iluminar, actualizar };
}
