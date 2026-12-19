/* ==========================================================================
   CÁMARA DE CINE 3D REALISTA · THAKE STUDIO (web/js/escena-estudio.js)
   Silueta frontal simétrica inspirada en un rig de cine sobre trípode y
   raíles de travelling, con 4 softboxes traseros en contraluz, neblina de
   plató, banderas de fibra de carbono, doble follow-focus, antenas y EVF.
   Interior hueco con cinta curva 35mm, diafragma de 9 palas, obturador
   rotativo 180° y sensor CMOS full-frame. 100 % monocromo blanco y negro.
   Solo usa los exports exactos de web/vendor/three/three-hud.min.js.
   ========================================================================== */

const CENTRO_Y = 11.0;

const FOTOS_CINTA = [
  './img/velada-backstage.jpg',
  './img/motion-escultura.jpg',
  './img/redes-vertical.jpg',
  './img/spot-padel.jpg',
  './img/fotografia-editorial.jpg',
  './img/produccion-set.jpg'
];

export function vestirEstudio(T, escena, tiempo, movil) {
  const dia = { value: 0 };
  const uPtr = { value: [0, 0] };
  const uInterior = { value: 0 };
  const uPulso = { value: 0 };
  const uCinta = { value: 0 };
  const uIris = { value: 0.30 };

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
      pos.push(0, 0, hz); norm.push(0, 0, 1); uv.push(0.5, 0.5);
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
      pos.push(0, 0, -hz); norm.push(0, 0, -1); uv.push(0.5, 0.5);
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

  function crearCapuchaTrapecio(wF, hF, wB, hB, largo) {
    const hz = largo / 2;
    const f = [[-wF / 2, hF / 2, hz], [wF / 2, hF / 2, hz], [wF / 2, -hF / 2, hz], [-wF / 2, -hF / 2, hz]];
    const b = [[-wB / 2, hB / 2, -hz], [wB / 2, hB / 2, -hz], [wB / 2, -hB / 2, -hz], [-wB / 2, -hB / 2, -hz]];
    const pos = [];
    const norm = [];
    const uv = [];
    const idx = [];
    const vU = new T.Vector3();
    const vV = new T.Vector3();
    const n = new T.Vector3();
    const addQuad = (p0, p1, p2, p3, qIdx) => {
      vU.set(p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]);
      vV.set(p3[0] - p0[0], p3[1] - p0[1], p3[2] - p0[2]);
      n.crossVectors(vU, vV).normalize();
      const base = qIdx * 4;
      for (const p of [p0, p1, p2, p3]) {
        pos.push(p[0], p[1], p[2]);
        norm.push(n.x, n.y, n.z);
      }
      uv.push(0, 1, 1, 1, 1, 0, 0, 0);
      idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
    };
    addQuad(f[0], f[1], b[1], b[0], 0);
    addQuad(f[1], f[2], b[2], b[1], 1);
    addQuad(f[2], f[3], b[3], b[2], 2);
    addQuad(f[3], f[0], b[0], b[3], 3);
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    g.setAttribute('normal', new T.Float32BufferAttribute(norm, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    return g;
  }

  function crearBanderaAchaflanada(ancho, alto, chaflan, esp) {
    // Bandera lateral con borde exterior inclinado/achaflanado (desde x=0 bisagra hasta x=ancho)
    const hh = alto / 2;
    const hz = esp / 2;
    const per = [
      [0, hh],
      [ancho - chaflan, hh],
      [ancho, hh - chaflan * 1.15],
      [ancho, -hh + chaflan * 1.15],
      [ancho - chaflan, -hh],
      [0, -hh]
    ];
    const pos = [];
    const norm = [];
    const uv = [];
    const idx = [];

    // Cara frontal (+hz) y trasera (-hz)
    const addFace = (z, nz) => {
      const start = pos.length / 3;
      for (const [x, y] of per) {
        pos.push(x, y, z);
        norm.push(0, 0, nz);
        uv.push(x / ancho, (y + hh) / alto);
      }
      for (let i = 1; i < per.length - 1; i++) {
        if (nz > 0) idx.push(start, start + i, start + i + 1);
        else idx.push(start, start + i + 1, start + i);
      }
    };
    addFace(hz, 1);
    addFace(-hz, -1);

    // Canto lateral
    for (let i = 0; i < per.length; i++) {
      const p0 = per[i];
      const p1 = per[(i + 1) % per.length];
      const dx = p1[0] - p0[0];
      const dy = p1[1] - p0[1];
      const l = Math.hypot(dx, dy) || 1;
      const nx = dy / l;
      const ny = -dx / l;
      const s = pos.length / 3;
      pos.push(p0[0], p0[1], hz, p1[0], p1[1], hz, p1[0], p1[1], -hz, p0[0], p0[1], -hz);
      norm.push(nx, ny, 0, nx, ny, 0, nx, ny, 0, nx, ny, 0);
      uv.push(0, 0, 1, 0, 1, 1, 0, 1);
      idx.push(s, s + 1, s + 2, s, s + 2, s + 3);
    }

    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    g.setAttribute('normal', new T.Float32BufferAttribute(norm, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    return g;
  }

  function crearBarraEntre(pA, pB, r, segs = 14) {
    const a = new T.Vector3(...pA);
    const b = new T.Vector3(...pB);
    const dir = new T.Vector3().subVectors(b, a);
    const len = dir.length();
    const mid = new T.Vector3().addVectors(a, b).multiplyScalar(0.5);
    const geo = crearTubo(r, r, len, segs, 1, true, true);
    const mesh = new T.Mesh(geo);
    mesh.position.copy(mid);
    mesh.lookAt(b);
    return mesh;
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

  /* ---------- Shaders PBR monocromos ---------- */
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

  function crearMatMetal({
    baseOsc = 0.045,
    baseCla = 0.14,
    especular = 0.72,
    rugosidad = 28.0,
    rim = 0.65,
    tex = null,
    usaTexModo = 0, // 0=none, 1=multiply/pattern (carbon/knurl), 2=engraved white markings, 3=color/albedo map
    uvScale = [1, 1]
  } = {}) {
    return new T.ShaderMaterial({
      uniforms: {
        dia,
        baseOsc: { value: baseOsc },
        baseCla: { value: baseCla },
        especular: { value: especular },
        rugosidad: { value: rugosidad },
        rim: { value: rim },
        mapa: { value: tex },
        usaTexModo: { value: usaTexModo },
        uvScale: { value: uvScale }
      },
      vertexShader: vertBase,
      fragmentShader: `
        uniform float dia;
        uniform float baseOsc;
        uniform float baseCla;
        uniform float especular;
        uniform float rugosidad;
        uniform float rim;
        uniform sampler2D mapa;
        uniform float usaTexModo;
        uniform vec2 uvScale;
        varying vec2 vUv;
        varying vec3 vNormal;
        varying vec3 vWorldPos;
        void main() {
          vec3 N = normalize(gl_FrontFacing ? vNormal : -vNormal);
          vec3 V = normalize(cameraPosition - vWorldPos);

          // Iluminación de plató: clave frontal-cenital + 2 contraluz softbox izq/der + rebote suelo
          vec3 LKey  = normalize(vec3(0.22, 0.78, 0.85));
          vec3 LRimL = normalize(vec3(-0.88, 0.28, -0.46));
          vec3 LRimR = normalize(vec3(0.88, 0.28, -0.46));
          vec3 LBnce = normalize(vec3(0.0, -0.95, 0.25));

          float dKey  = max(dot(N, LKey), 0.0);
          float dRimL = max(dot(N, LRimL), 0.0);
          float dRimR = max(dot(N, LRimR), 0.0);
          float dBnce = max(dot(N, LBnce), 0.0);

          float sKey  = pow(max(dot(N, normalize(LKey + V)), 0.0), rugosidad) * especular;
          float sRimL = pow(max(dot(N, normalize(LRimL + V)), 0.0), rugosidad * 0.65) * especular * 0.95;
          float sRimR = pow(max(dot(N, normalize(LRimR + V)), 0.0), rugosidad * 0.65) * especular * 0.95;

          float fres = pow(1.0 - max(dot(N, V), 0.0), 3.0) * rim;
          // Límite suave de altura para oclusión ambiental cerca del suelo
          float ao = mix(0.68, 1.0, smoothstep(-0.5, 9.0, vWorldPos.y));

          float lumOsc = (baseOsc + dKey * 0.14 + (dRimL + dRimR) * 0.18 + dBnce * 0.05) * ao
            + sKey * 0.50 + (sRimL + sRimR) * 0.42 + fres * 0.44;
          float lumCla = (baseCla + dKey * 0.10 + (dRimL + dRimR) * 0.08) * ao
            + sKey * 0.28 - fres * 0.10;
          float lum = mix(lumOsc, lumCla, dia);

          if (usaTexModo > 0.5) {
            vec4 t = texture2D(mapa, vUv * uvScale);
            if (usaTexModo < 1.5) {
              // Carbono o moleteado: modula contraste especular y tono
              float pat = mix(0.58, 1.48, t.r);
              lum = lum * pat + (t.r - 0.5) * 0.09 * especular;
            } else if (usaTexModo < 2.5) {
              // Marcas grabadas blancas
              float ink = t.r * t.a;
              lum = mix(lum, mix(0.95, 0.92, dia), ink * 0.90);
            } else {
              // Albedo directo (disco de follow focus / etiqueta)
              lum = mix(t.r * (0.72 + dKey * 0.35 + fres * 0.2), t.r * 0.96, dia);
            }
          }

          gl_FragColor = vec4(vec3(clamp(lum, 0.015, 0.985)), 1.0);
        }`,
      side: T.DoubleSide
    });
  }

  /* ---------- Texturas Canvas HD ---------- */
  const texCarbono = textura(512, 512, (g, w, h) => {
    g.fillStyle = '#141414';
    g.fillRect(0, 0, w, h);
    const s = 8;
    for (let y = 0; y < h; y += s) {
      for (let x = 0; x < w; x += s) {
        const fase = ((x / s) + (y / s)) % 2;
        const grad = g.createLinearGradient(x, y, x + s, y + s);
        if (fase === 0) {
          grad.addColorStop(0, '#3a3a3a');
          grad.addColorStop(0.5, '#121212');
          grad.addColorStop(1, '#262626');
        } else {
          grad.addColorStop(0, '#101010');
          grad.addColorStop(0.5, '#424242');
          grad.addColorStop(1, '#141414');
        }
        g.fillStyle = grad;
        g.fillRect(x, y, s - 1, s - 1);
      }
    }
  });

  const texMoleteado = textura(256, 128, (g, w, h) => {
    g.fillStyle = '#282828';
    g.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 6) {
      g.fillStyle = x % 12 === 0 ? '#767676' : '#121212';
      g.fillRect(x, 0, 3, h);
    }
    g.fillStyle = 'rgba(255,255,255,0.12)';
    g.fillRect(0, 0, w, 10);
    g.fillRect(0, h - 10, w, 10);
  });

  const texDiscoFoco = textura(256, 256, (g, w, h) => {
    g.fillStyle = '#ececec';
    g.fillRect(0, 0, w, h);
    g.save();
    g.translate(w / 2, h / 2);
    g.strokeStyle = '#111111';
    for (let i = 0; i < 36; i++) {
      const a = (i / 36) * Math.PI * 2;
      const r0 = i % 6 === 0 ? 82 : i % 3 === 0 ? 94 : 104;
      g.lineWidth = i % 6 === 0 ? 4 : 2;
      g.beginPath();
      g.moveTo(Math.cos(a) * r0, Math.sin(a) * r0);
      g.lineTo(Math.cos(a) * 116, Math.sin(a) * 116);
      g.stroke();
    }
    g.beginPath(); g.arc(0, 0, 62, 0, Math.PI * 2); g.fillStyle = '#161616'; g.fill();
    g.restore();
  });

  const texLenteFrontal = textura(512, 512, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    g.save();
    g.translate(w / 2, h / 2);
    const r = 216;
    const texto = 'THAKE OPTICS  ·  35MM T1.4  ·  CINE PRIME  ·  MAD  ·  ';
    g.fillStyle = 'rgba(255,255,255,0.88)';
    g.font = '600 18px "Geist Mono", monospace';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    for (let i = 0; i < texto.length; i++) {
      const a = (i / texto.length) * Math.PI * 2 - Math.PI / 2;
      g.save();
      g.rotate(a);
      g.fillText(texto[i], 0, -r);
      g.restore();
    }
    g.restore();
  });

  const texHormigon = textura(512, 512, (g, w, h) => {
    g.fillStyle = '#181818';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 4200; i++) {
      const x = Math.random() * w;
      const y = Math.random() * h;
      const v = Math.floor(14 + Math.random() * 28);
      g.fillStyle = `rgb(${v},${v},${v})`;
      g.fillRect(x, y, 2 + Math.random() * 4, 2 + Math.random() * 4);
    }
    g.strokeStyle = 'rgba(255,255,255,0.06)';
    g.lineWidth = 2;
    g.strokeRect(0, 0, w, h);
  });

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
      gCinta.font = '600 13px "Geist Mono", monospace';
      gCinta.fillText(`THAKE 5222 · 0${i + 1}A`, x0 + 6, 54);
    }
  }
  repintarCinta3D();
  const texCinta3D = new T.CanvasTexture(cvCinta);
  texCinta3D.anisotropy = 4;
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

  /* ---------- Materiales compartidos ---------- */
  const matAnodizado = crearMatMetal({ baseOsc: 0.045, baseCla: 0.14, especular: 0.68, rugosidad: 26, rim: 0.62 });
  const matNegroMate = crearMatMetal({ baseOsc: 0.024, baseCla: 0.09, especular: 0.34, rugosidad: 14, rim: 0.50 });
  const matCromo = crearMatMetal({ baseOsc: 0.36, baseCla: 0.52, especular: 1.15, rugosidad: 52, rim: 0.92 });
  const matCarbono = crearMatMetal({ baseOsc: 0.024, baseCla: 0.11, especular: 0.56, rugosidad: 32, rim: 0.52, tex: texCarbono, usaTexModo: 1, uvScale: [1.0, 1.0] });
  const matMoleteado = crearMatMetal({ baseOsc: 0.055, baseCla: 0.14, especular: 0.78, rugosidad: 22, rim: 0.58, tex: texMoleteado, usaTexModo: 1, uvScale: [2.2, 1] });
  const matDiscoFoco = crearMatMetal({ baseOsc: 0.78, baseCla: 0.86, especular: 0.28, rugosidad: 18, rim: 0.2, tex: texDiscoFoco, usaTexModo: 3 });

  /* ---------- 1. Entorno de plató: suelo pulido, raíles de travelling y 4 softboxes ---------- */
  const matSuelo = new T.ShaderMaterial({
    uniforms: { dia, uInterior, mapa: { value: texHormigon } },
    vertexShader: vertBase,
    fragmentShader: `
      varying vec2 vUv;
      varying vec3 vWorldPos;
      uniform float dia;
      uniform float uInterior;
      uniform sampler2D mapa;
      void main() {
        vec2 p = vWorldPos.xz;
        float dist = length(p) / 74.0;
        float n = texture2D(mapa, vUv * 8.0).r;

        // Reflejos especulares difusos de los 4 softboxes traseros sobre el hormigón
        float reflL = exp(-pow((p.x + 21.0) * 0.075, 2.0) - pow((p.y + 4.0) * 0.036, 2.0)) * 0.28;
        float reflR = exp(-pow((p.x - 21.0) * 0.075, 2.0) - pow((p.y + 4.0) * 0.036, 2.0)) * 0.28;
        float reflC = exp(-pow(p.x * 0.06, 2.0) - pow((p.y + 10.0) * 0.04, 2.0)) * 0.16;

        float osc = (0.04 + n * 0.18 + reflL + reflR + reflC);
        float cla = 0.94 - (n * 0.09 + (reflL + reflR) * 0.05);
        float alfa = (1.0 - smoothstep(0.58, 1.0, dist)) * (1.0 - uInterior * 0.92);
        gl_FragColor = vec4(vec3(mix(osc, cla, dia)), alfa);
      }`,
    transparent: true,
    depthWrite: false
  });
  const suelo = new T.Mesh(new T.PlaneGeometry(168, 168).rotateX(-Math.PI / 2), matSuelo);
  suelo.position.y = 0.0;
  escena.add(suelo);

  // Raíles de travelling paralelos (z = +54 hasta z = -28)
  const geoRail = crearTubo(0.32, 0.32, 82, 16, 1, true, true);
  for (const sx of [-4.2, 4.2]) {
    const rail = new T.Mesh(geoRail, matCromo);
    rail.position.set(sx, 0.42, 13.0);
    escena.add(rail);
  }
  // Traviesas metálicas con InstancedMesh (1 sola draw call)
  const nTrav = 28;
  const traviesas = new T.InstancedMesh(new T.BoxGeometry(9.6, 0.24, 0.46), matAnodizado, nTrav);
  const m4 = new T.Matrix4();
  for (let i = 0; i < nTrav; i++) {
    const z = -26 + i * 2.95;
    m4.makeTranslation(0, 0.12, z);
    traviesas.setMatrixAt(i, m4);
  }
  traviesas.instanceMatrix.needsUpdate = true;
  escena.add(traviesas);

  // 4 softboxes / difusores de contraluz al fondo + neblina de plató
  const matSoftbox = new T.ShaderMaterial({
    uniforms: { dia, uInterior },
    vertexShader: vertBase,
    fragmentShader: `
      varying vec2 vUv;
      uniform float dia;
      uniform float uInterior;
      void main() {
        vec2 p = abs(vUv * 2.0 - 1.0);
        float edge = max(p.x, p.y);
        float glow = 1.0 - smoothstep(0.0, 0.96, edge);
        float osc = mix(0.82, 1.0, glow);
        float cla = mix(0.18, 0.56, glow);
        float a = (1.0 - uInterior * 0.95) * (1.0 - smoothstep(0.92, 1.0, edge) * 0.15);
        gl_FragColor = vec4(vec3(mix(osc, cla, dia)), a);
      }`,
    transparent: true,
    side: T.DoubleSide
  });

  const softboxSpecs = [
    { x: -34.0, y: 14.2, z: -22.0, w: 11.0, h: 11.0, ry: 0.38 },
    { x: -18.5, y: 11.8, z: -30.0, w: 8.6,  h: 8.6,  ry: 0.24 },
    { x: 18.5,  y: 11.8, z: -30.0, w: 8.6,  h: 8.6,  ry: -0.24 },
    { x: 34.0,  y: 14.2, z: -22.0, w: 11.0, h: 11.0, ry: -0.38 }
  ];
  for (const s of softboxSpecs) {
    const grp = crearGrupo();
    grp.position.set(s.x, s.y, s.z);
    grp.rotation.y = s.ry;
    const panel = new T.Mesh(new T.PlaneGeometry(s.w, s.h), matSoftbox);
    const marco = new T.Mesh(new T.BoxGeometry(s.w + 0.5, s.h + 0.5, 0.5), matNegroMate);
    marco.position.z = -0.35;
    grp.add(panel, marco);
    escena.add(grp);

    // Pie de iluminación vertical hasta el suelo
    const pie = new T.Mesh(crearTubo(0.18, 0.24, s.y - s.h / 2, 8), matAnodizado);
    pie.rotation.x = Math.PI / 2;
    pie.position.set(s.x, (s.y - s.h / 2) / 2, s.z - 0.35);
    escena.add(pie);
  }

  // Neblina volumétrica detrás de la cámara para recortar la silueta negra
  const matHaze = new T.ShaderMaterial({
    uniforms: { dia, tiempo, uInterior },
    vertexShader: vertBase,
    fragmentShader: `
      varying vec2 vUv;
      uniform float dia;
      uniform float tiempo;
      uniform float uInterior;
      void main() {
        vec2 p = vUv * 2.0 - 1.0;
        float r = length(vec2(p.x * 0.85, p.y * 1.15));
        float wave = 0.85 + 0.15 * sin(p.x * 3.0 + tiempo * 0.22) * cos(p.y * 2.4 - tiempo * 0.18);
        float d = exp(-r * r * 1.9) * wave;
        float a = d * mix(0.24, 0.0, dia) * (1.0 - uInterior);
        gl_FragColor = vec4(vec3(0.95), a);
      }`,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    side: T.DoubleSide
  });
  const haze = new T.Mesh(new T.PlaneGeometry(78, 34), matHaze);
  haze.position.set(0, 12.2, -19.5);
  escena.add(haze);

  /* ---------- 2. Trípode y cabeza fluida de cine (y = 0 -> y = 6.2) ---------- */
  const tripode = crearGrupo();
  escena.add(tripode);

  // Corona central de trípode y tambor de cabeza fluida
  const corona = new T.Mesh(crearTubo(2.4, 2.8, 1.3, 24, 1, true, true), matAnodizado);
  corona.rotation.x = Math.PI / 2;
  corona.position.set(0, 3.6, 4.2);
  tripode.add(corona);

  const cabezaFluida = new T.Mesh(new T.BoxGeometry(4.2, 2.6, 5.2), matNegroMate);
  cabezaFluida.position.set(0, 5.1, 3.8);
  tripode.add(cabezaFluida);

  const dialFluido = new T.Mesh(crearTubo(1.1, 1.1, 4.8, 24, 1, true, true), matAnodizado);
  dialFluido.rotation.y = Math.PI / 2;
  dialFluido.position.set(0, 4.9, 4.2);
  tripode.add(dialFluido);

  // 3 pares de patas tubulares dobles apoyadas sobre los raíles
  const patasTop = [
    [-2.1, 3.4, 5.4], [-3.8, 0.35, 10.6],
    [2.1, 3.4, 5.4],  [3.8, 0.35, 10.6],
    [-2.1, 3.4, 3.0], [-4.1, 0.35, -3.0],
    [2.1, 3.4, 3.0],  [4.1, 0.35, -3.0]
  ];
  for (let i = 0; i < patasTop.length; i += 2) {
    const p0 = patasTop[i];
    const p1 = patasTop[i + 1];
    for (const off of [-0.36, 0.36]) {
      const pata = crearBarraEntre([p0[0] + off, p0[1], p0[2]], [p1[0] + off, p1[1], p1[2]], 0.28, 10);
      pata.material = matNegroMate;
      tripode.add(pata);
    }
    const clampMid = new T.Mesh(new T.BoxGeometry(1.15, 0.45, 0.65), matAnodizado);
    clampMid.position.set((p0[0] + p1[0]) * 0.5, (p0[1] + p1[1]) * 0.5, (p0[2] + p1[2]) * 0.5);
    tripode.add(clampMid);
  }

  /* ---------- 3. Cámara de cine principal (eje óptico Z, centro y = 11) ---------- */
  const camaraRig = crearGrupo();
  camaraRig.position.set(0, CENTRO_Y, 0);
  escena.add(camaraRig);

  // Baseplate y barras de soporte cromadas 15mm
  const basePlate = new T.Mesh(new T.BoxGeometry(8.8, 1.0, 15.8), matNegroMate);
  basePlate.position.set(0, -4.6, 2.8);
  camaraRig.add(basePlate);

  const geoRod = crearTubo(0.32, 0.32, 22.8, 16, 1, true, true);
  for (const sx of [-2.4, 2.4]) {
    const rod = new T.Mesh(geoRod, matCromo);
    rod.position.set(sx, -4.4, 5.2);
    camaraRig.add(rod);
  }

  // Doble Follow-Focus simétrico (izquierda y derecha debajo del Matte Box)
  const ffPuente = new T.Mesh(new T.BoxGeometry(11.8, 0.72, 1.4), matAnodizado);
  ffPuente.position.set(0, -5.65, 11.2);
  camaraRig.add(ffPuente);

  const ffRuedas = [];
  for (const sx of [-1, 1]) {
    const wheelGrp = crearGrupo();
    wheelGrp.position.set(sx * 6.45, -5.65, 11.4);
    // Aro negro moleteado
    const grip = new T.Mesh(crearTubo(1.75, 1.75, 1.25, 32, 1, true, true), matMoleteado);
    grip.rotation.y = Math.PI / 2;
    wheelGrp.add(grip);
    // Disco blanco calibrado hacia fuera
    const disc = new T.Mesh(new T.CircleGeometry(1.52, 32), matDiscoFoco);
    disc.position.x = sx * 0.65;
    disc.rotation.y = sx > 0 ? Math.PI / 2 : -Math.PI / 2;
    wheelGrp.add(disc);
    camaraRig.add(wheelGrp);
    ffRuedas.push(wheelGrp);

    // Empuñadura lateral compacta tipo roseta
    const brazoG = crearBarraEntre([sx * 5.9, -5.65, 10.6], [sx * 7.8, -7.2, 9.6], 0.24, 10);
    brazoG.material = matAnodizado;
    const gripG = new T.Mesh(crearTubo(0.42, 0.50, 2.8, 12, 1, true, true), matMoleteado);
    gripG.rotation.x = Math.PI / 2;
    gripG.position.set(sx * 8.0, -8.8, 9.6);
    camaraRig.add(brazoG, gripG);
  }

  // Matte Box multicapa (carcasa exterior + marco interno + etapas de filtros)
  const matteOuter = new T.Mesh(crearCapuchaTrapecio(13.8, 9.4, 12.2, 8.4, 4.4), matAnodizado);
  matteOuter.position.z = 12.6;
  camaraRig.add(matteOuter);

  // Marco frontal grueso (4 listones sólidos formando bisel real)
  const mbTop = new T.Mesh(new T.BoxGeometry(14.2, 0.85, 0.9), matNegroMate);
  mbTop.position.set(0, 4.45, 14.8);
  const mbBot = new T.Mesh(new T.BoxGeometry(14.2, 0.85, 0.9), matNegroMate);
  mbBot.position.set(0, -4.45, 14.8);
  const mbIzq = new T.Mesh(new T.BoxGeometry(0.85, 9.75, 0.9), matNegroMate);
  mbIzq.position.set(-6.68, 0, 14.8);
  const mbDer = new T.Mesh(new T.BoxGeometry(0.85, 9.75, 0.9), matNegroMate);
  mbDer.position.set(6.68, 0, 14.8);
  camaraRig.add(mbTop, mbBot, mbIzq, mbDer);

  // Etapa interior escalonada oscura rodeando la lente
  const matteInner = new T.Mesh(crearCapuchaTrapecio(11.6, 7.6, 10.6, 7.0, 2.8), matNegroMate);
  matteInner.position.z = 11.4;
  camaraRig.add(matteInner);

  // Visera superior ancha (French Flag) anclada al borde superior frontal
  const flagTop = new T.Mesh(new T.BoxGeometry(19.6, 0.24, 5.2), matCarbono);
  flagTop.position.set(0, 5.05, 16.95);
  flagTop.rotation.x = -0.10;
  camaraRig.add(flagTop);
  for (const sx of [-5.2, 5.2]) {
    const tornillo = new T.Mesh(crearTubo(0.28, 0.28, 0.65, 12, 1, true, true), matCromo);
    tornillo.rotation.x = Math.PI / 2;
    tornillo.position.set(sx, 4.92, 14.95);
    camaraRig.add(tornillo);
  }

  // Banderas laterales de fibra de carbono (Barn Doors) con bisagras metálicas y pomos
  const geoBandera = crearBanderaAchaflanada(5.1, 9.0, 0.95, 0.24);
  for (const s of [-1, 1]) {
    const pivote = crearGrupo();
    pivote.position.set(s * 7.05, 0, 15.05);
    pivote.rotation.y = s * -0.72; // se abren hacia delante-fuera (en forma de alas)
    const door = new T.Mesh(geoBandera, matCarbono);
    if (s < 0) {
      door.scale.x = -1;
    }
    pivote.add(door);

    // Bisagras metálicas plateadas
    for (const hy of [-2.8, 2.8]) {
      const hinge = new T.Mesh(new T.BoxGeometry(0.45, 0.72, 0.45), matCromo);
      hinge.position.set(0, hy, 0);
      pivote.add(hinge);
    }
    // Pomo lateral exterior
    const knob = new T.Mesh(new T.BoxGeometry(0.46, 0.56, 0.46), matCromo);
    knob.position.set(s * 5.05, 0, 0);
    pivote.add(knob);
    camaraRig.add(pivote);
  }

  // Objetivo Cine Prime empotrado: 5 anillos concéntricos escalonados + moleteado
  const lensSteps = [
    { rF: 4.65, rB: 4.65, len: 1.6, z: 11.4, mat: matNegroMate },
    { rF: 4.22, rB: 4.45, len: 1.4, z: 10.4, mat: matMoleteado },
    { rF: 3.85, rB: 4.02, len: 2.0, z: 9.0,  mat: matAnodizado },
    { rF: 3.40, rB: 3.55, len: 2.2, z: 7.4,  mat: matNegroMate },
    { rF: 2.98, rB: 3.12, len: 2.2, z: 5.8,  mat: matAnodizado }
  ];
  const anillosLente = [];
  for (const st of lensSteps) {
    const m = new T.Mesh(crearTubo(st.rF, st.rB, st.len, 48, 1), st.mat);
    m.position.z = st.z;
    camaraRig.add(m);
    const aro = new T.Mesh(new T.RingGeometry(st.rF - 0.14, st.rF + 0.18, 48), st.mat === matNegroMate ? matCromo : matAnodizado);
    aro.position.z = st.z + st.len / 2;
    camaraRig.add(aro);
    anillosLente.push(m);
  }

  // Grabado frontal circular del objetivo cine
  const placaFrontal = new T.Mesh(
    new T.PlaneGeometry(8.9, 8.9),
    new T.ShaderMaterial({
      uniforms: { mapa: { value: texLenteFrontal }, uInterior, dia },
      vertexShader: vertBase,
      fragmentShader: `
        uniform sampler2D mapa;
        uniform float uInterior;
        uniform float dia;
        varying vec2 vUv;
        void main() {
          vec4 t = texture2D(mapa, vUv);
          float a = t.a * (1.0 - uInterior * 0.85) * 0.86;
          gl_FragColor = vec4(vec3(mix(0.92, 0.96, dia)), a);
        }`,
      transparent: true,
      depthWrite: false
    })
  );
  placaFrontal.position.z = 11.82;
  camaraRig.add(placaFrontal);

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
        float seam = smoothstep(0.0, 0.032, leafPhase) * smoothstep(1.0, 0.968, leafPhase);
        float edgeGlow = exp(-pow((dPoly - openR) * 28.0, 2.0)) * 0.65;
        float shade = 0.06 + mod(leafIdx, 2.0) * 0.04 + (1.0 - leafPhase) * 0.14;
        float lum = mix(shade * seam + edgeGlow * 0.85, mix(0.22, 0.08, seam) + edgeGlow * 0.4, dia);
        gl_FragColor = vec4(vec3(clamp(lum, 0.02, 0.98)), 0.98);
      }`,
    transparent: true,
    side: T.DoubleSide
  });
  const discoIris = new T.Mesh(new T.PlaneGeometry(6.8, 6.8), matIris);
  discoIris.position.z = 5.4;
  camaraRig.add(discoIris);

  // Cristal óptico fotorrealista con reflejos circulares concéntricos
  const matCristal = new T.ShaderMaterial({
    uniforms: { tiempo, dia, uInterior },
    vertexShader: vertBase,
    fragmentShader: `
      varying vec2 vUv;
      uniform float tiempo;
      uniform float dia;
      uniform float uInterior;
      void main() {
        vec2 p = vUv * 2.0 - 1.0;
        float r = length(p);
        if (r > 1.0) discard;
        float sheen = exp(-pow((p.x * 0.7 + p.y * 0.65 - 0.34 + sin(tiempo * 0.35) * 0.04) * 5.2, 2.0)) * 0.34;
        float dotKey = exp(-pow(length(p - vec2(-0.26, 0.30)) * 11.0, 2.0)) * 0.78;
        float dotSec = exp(-pow(length(p - vec2(0.18, -0.22)) * 16.0, 2.0)) * 0.38;
        float ring1 = exp(-pow((r - 0.74) * 28.0, 2.0)) * 0.36;
        float ring2 = exp(-pow((r - 0.90) * 32.0, 2.0)) * 0.45;
        float fres = pow(r, 3.0) * 0.42;
        float a = clamp(fres + sheen + dotKey + dotSec + ring1 + ring2 + 0.04, 0.0, 0.85) * (1.0 - uInterior * 0.78);
        vec3 col = vec3(mix(0.96, 0.88, dia));
        gl_FragColor = vec4(col, a);
      }`,
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide
  });
  const cristalFrontal = new T.Mesh(new T.PlaneGeometry(7.9, 7.9), matCristal);
  cristalFrontal.position.z = 10.6;
  camaraRig.add(cristalFrontal);

  // Chasis hueco de la cámara (z = +2.8 -> -16.0)
  const W = 11.2, H = 9.8, D = 18.8, ZC = -6.6;
  const pEsp = 0.65;
  const chTop = new T.Mesh(new T.BoxGeometry(W, pEsp, D), matAnodizado);
  chTop.position.set(0, H / 2, ZC);
  const chBot = new T.Mesh(new T.BoxGeometry(W, pEsp, D), matNegroMate);
  chBot.position.set(0, -H / 2, ZC);
  const chIzq = new T.Mesh(new T.BoxGeometry(pEsp, H, D), matAnodizado);
  chIzq.position.set(-W / 2, 0, ZC);
  const chDer = new T.Mesh(new T.BoxGeometry(pEsp, H, D), matAnodizado);
  chDer.position.set(W / 2, 0, ZC);
  const chBack = new T.Mesh(new T.BoxGeometry(W, H, pEsp), matNegroMate);
  chBack.position.set(0, 0, ZC - D / 2);
  camaraRig.add(chTop, chBot, chIzq, chDer, chBack);

  // Marco frontal del chasis dejando paso libre al túnel óptico
  const fTop = new T.Mesh(new T.BoxGeometry(W, 2.0, 0.9), matAnodizado); fTop.position.set(0, H / 2 - 0.8, 2.6);
  const fBot = new T.Mesh(new T.BoxGeometry(W, 2.0, 0.9), matAnodizado); fBot.position.set(0, -H / 2 + 0.8, 2.6);
  const fIzq = new T.Mesh(new T.BoxGeometry(2.3, H - 3.2, 0.9), matAnodizado); fIzq.position.set(-W / 2 + 1.0, 0, 2.6);
  const fDer = new T.Mesh(new T.BoxGeometry(2.3, H - 3.2, 0.9), matAnodizado); fDer.position.set(W / 2 - 1.0, 0, 2.6);
  camaraRig.add(fTop, fBot, fIzq, fDer);

  // Corona superior de accesorios (silueta idéntica a la foto de referencia)
  // Asa central + riel
  const asa = new T.Mesh(new T.BoxGeometry(1.5, 1.15, 10.6), matAnodizado);
  asa.position.set(0, 7.6, 1.0);
  camaraRig.add(asa);
  const asaRiser = new T.Mesh(new T.BoxGeometry(1.4, 2.4, 1.4), matNegroMate);
  asaRiser.position.set(0, 6.2, 4.4);
  const asaRiserB = new T.Mesh(new T.BoxGeometry(1.4, 2.4, 1.4), matNegroMate);
  asaRiserB.position.set(0, 6.2, -3.2);
  camaraRig.add(asaRiser, asaRiserB);

  const railTop = new T.Mesh(crearTubo(0.28, 0.28, 12.2, 12, 1, true, true), matCromo);
  railTop.rotation.y = Math.PI / 2;
  railTop.position.set(0, 6.2, 4.8);
  camaraRig.add(railTop);

  // Transmisor inalámbrico izquierdo con 2 antenas verticales
  const txBox = new T.Mesh(new T.BoxGeometry(1.8, 3.1, 1.2), matAnodizado);
  txBox.position.set(-4.6, 6.6, 4.2);
  camaraRig.add(txBox);
  for (const ax of [-0.5, 0.5]) {
    const ant = new T.Mesh(crearTubo(0.11, 0.14, 4.4, 10, 1, true, true), matNegroMate);
    ant.rotation.x = Math.PI / 2;
    ant.position.set(-4.6 + ax, 10.3, 4.2);
    camaraRig.add(ant);
  }

  // Visor EVF compacto derecho sobre brazo
  const evfArm = new T.Mesh(new T.BoxGeometry(2.6, 0.85, 0.85), matCromo);
  evfArm.position.set(2.4, 7.4, 4.6);
  const evfBody = new T.Mesh(new T.BoxGeometry(2.8, 3.2, 3.8), matNegroMate);
  evfBody.position.set(4.5, 7.6, 4.2);
  const evfEyecup = new T.Mesh(crearTubo(1.15, 0.92, 1.5, 24, 1, false, true), matAnodizado);
  evfEyecup.position.set(4.5, 7.6, 6.4);
  camaraRig.add(evfArm, evfBody, evfEyecup);

  // Piloto Tally frontal sutil
  const matTally = new T.ShaderMaterial({
    uniforms: { tiempo, dia },
    vertexShader: vertBase,
    fragmentShader: `
      varying vec2 vUv;
      uniform float tiempo;
      uniform float dia;
      void main() {
        float d = length(vUv - 0.5) * 2.0;
        float pulso = 0.7 + 0.3 * sin(tiempo * 3.0);
        float c = (1.0 - smoothstep(0.0, 0.5, d)) + (1.0 - smoothstep(0.2, 1.0, d)) * 0.45;
        gl_FragColor = vec4(vec3(mix(1.0, 0.05, dia)), c * pulso);
      }`,
    transparent: true,
    depthWrite: false
  });
  const tally = new T.Mesh(new T.CircleGeometry(0.36, 16), matTally);
  tally.position.set(4.6, 4.2, 3.12);
  camaraRig.add(tally);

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

  // Sensor Full-Frame CMOS (z = -14.8)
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
          smoothstep(0.012, 0.0, abs(p.y)) * step(abs(p.x), 0.08),
          smoothstep(0.016, 0.0, abs(p.x)) * step(abs(p.y), 0.12)
        );
        float lum = (0.06 + line * 0.30 + foco * (0.34 + 0.14 * sin(d * 10.0 - tiempo * 1.9) + uPulso * 0.22) + frame * 0.65 + ret * 0.72) * mix(0.14, 1.0, smoothstep(0.0, 0.6, uInterior));
        gl_FragColor = vec4(vec3(clamp(mix(lum, 1.0 - lum * 0.88, dia), 0.02, 0.98)), 1.0);
      }`,
    side: T.DoubleSide
  });
  const sensor = new T.Mesh(new T.PlaneGeometry(8.8, 5.6), matSensor);
  sensor.position.z = -14.8;
  camaraRig.add(sensor);

  /* ---------- 5. Polvo atmosférico fino en plató ---------- */
  const nPart = movil ? 60 : 120;
  const pArr = new Float32Array(nPart * 3);
  for (let i = 0; i < nPart; i++) {
    pArr[i * 3] = (Math.random() - 0.5) * 58;
    pArr[i * 3 + 1] = Math.random() * 24 + 1.5;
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

  function enfocar() {
    // Reservado para compatibilidad con thake:foco
  }

  function actualizar(t, px = 0, py = 0, estadoCam = {}) {
    const iris = typeof estadoCam.iris === 'number' ? Math.min(1, Math.max(0.14, estadoCam.iris)) : 0.30;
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

    // Las ruedas del doble follow-focus y el barril moleteado giran con el scroll/enfoque
    for (const w of ffRuedas) {
      w.rotation.x = enfoque * 2.1 + iris * 1.8;
    }
    if (anillosLente[1]) anillosLente[1].rotation.z = enfoque * 1.3 + iris * 0.9;

    grupoShutter.rotation.z = t * (0.95 + transicion * 2.8);

    // Sutil respiración de la cámara exterior (trípode queda firme sobre los raíles)
    const respiro = 1 - uInterior.value;
    camaraRig.position.y = CENTRO_Y + Math.sin(t * 0.6) * 0.06 * respiro;
  }

  return { iluminar, actualizar, enfocar };
}
