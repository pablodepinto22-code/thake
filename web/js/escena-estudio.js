/* ==========================================================================
   CÁMARA DE CINE 3D MONOCROMA · THAKE STUDIO (web/js/escena-estudio.js)
   Cámara cinematográfica procedimental de eje óptico Z (lente hacia +Z,
   chasis hueco y sensor CMOS hacia -Z, centro óptico en x=0, y=11).
   Solo usa los exports exactos de web/vendor/three/three-hud.min.js.
   ========================================================================== */

const CENTRO_Y = 11.0;

const PANTALLAS_3D = [
  { img: './img/velada-backstage.jpg',     code: '01A · 2.39:1', titulo: 'LA VELADA',    w: 9.2, h: 5.2,  pos: [-16.5, 13.8, -6.0],  rotY: 0.42 },
  { img: './img/motion-escultura.jpg',     code: '02A · 16:9',   titulo: 'SPOTAHOME',    w: 8.6, h: 5.0,  pos: [17.0, 12.6, -9.5],   rotY: -0.45 },
  { img: './img/redes-vertical.jpg',       code: '03A · 9:16',   titulo: 'PEREIRA × LG', w: 5.2, h: 7.4,  pos: [-12.5, 11.8, 12.5],  rotY: 0.65 },
  { img: './img/spot-padel.jpg',           code: '04A · 16:9',   titulo: 'PÁDEL MADRID', w: 8.4, h: 5.0,  pos: [13.5, 10.8, 11.0],   rotY: -0.62 },
  { img: './img/fotografia-editorial.jpg', code: '05A · 4:3',    titulo: 'EDITORIAL',    w: 7.2, h: 5.4,  pos: [-18.0, 9.2, -18.0],  rotY: 0.30 },
  { img: './img/produccion-set.jpg',       code: '06A · 16:9',   titulo: 'PLATÓ 01',     w: 9.4, h: 5.4,  pos: [18.5, 14.2, -20.5],  rotY: -0.28 }
];

export function vestirEstudio(T, escena, tiempo, movil) {
  const dia = { value: 0 };
  const uPtr = { value: [0, 0] };
  const uInterior = { value: 0 };
  const uPulso = { value: 0 };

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

  /* ---------- Helpers geométricos con BufferGeometry pura ---------- */
  function crearTubo(rFrente, rFondo, largo, segs = 48, uRep = 1) {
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
      const nx = ca / len;
      const ny = sa / len;
      const nz = slope / len;

      // Frente (+hz)
      pos.push(ca * rFrente, sa * rFrente, hz);
      norm.push(nx, ny, nz);
      uv.push(t * uRep, 1);

      // Fondo (-hz)
      pos.push(ca * rFondo, sa * rFondo, -hz);
      norm.push(nx, ny, nz);
      uv.push(t * uRep, 0);
    }

    for (let i = 0; i < segs; i++) {
      const a = i * 2;
      const b = a + 1;
      const c = a + 2;
      const d = a + 3;
      idx.push(a, b, c, b, d, c);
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
    const f = [
      [-wF / 2, hF / 2, hz],
      [wF / 2, hF / 2, hz],
      [wF / 2, -hF / 2, hz],
      [-wF / 2, -hF / 2, hz]
    ];
    const b = [
      [-wB / 2, hB / 2, -hz],
      [wB / 2, hB / 2, -hz],
      [wB / 2, -hB / 2, -hz],
      [-wB / 2, -hB / 2, -hz]
    ];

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

    addQuad(f[0], f[1], b[1], b[0], 0); // Techo
    addQuad(f[1], f[2], b[2], b[1], 1); // Derecha
    addQuad(f[2], f[3], b[3], b[2], 2); // Base
    addQuad(f[3], f[0], b[0], b[3], 3); // Izquierda

    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    g.setAttribute('normal', new T.Float32BufferAttribute(norm, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    return g;
  }

  function crearWireTrapecio(wF, hF, wB, hB, largo, color, opacity = 0.5) {
    const hz = largo / 2;
    const f = [
      [-wF / 2, hF / 2, hz], [wF / 2, hF / 2, hz],
      [wF / 2, -hF / 2, hz], [-wF / 2, -hF / 2, hz]
    ];
    const b = [
      [-wB / 2, hB / 2, -hz], [wB / 2, hB / 2, -hz],
      [wB / 2, -hB / 2, -hz], [-wB / 2, -hB / 2, -hz]
    ];
    const pts = [];
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4;
      pts.push(...f[i], ...f[j], ...b[i], ...b[j], ...f[i], ...b[i]);
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(pts, 3));
    return new T.LineSegments(g, new T.LineBasicMaterial({ color, transparent: true, opacity }));
  }

  function crearWireCaja(w, h, d, color, opacity = 0.45) {
    return crearWireTrapecio(w, h, w, h, d, color, opacity);
  }

  function crearWireAnillo(r, segs, color, opacity = 0.55) {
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

  function crearPalaIris() {
    // Pala de diafragma con pivote en el borde exterior (r = 4.7).
    // En el marco local del pivote, +Y apunta hacia el centro óptico y -X es tangencial.
    const pts = new Float32Array([
      0.0, 0.0, 0.0,
      -1.7, 2.35, 0.0,
      -4.15, 1.35, 0.0,
      0.0, 0.0, 0.0,
      -4.15, 1.35, 0.0,
      -3.35, -0.45, 0.0
    ]);
    const norms = new Float32Array([
      0, 0, 1, 0, 0, 1, 0, 0, 1,
      0, 0, 1, 0, 0, 1, 0, 0, 1
    ]);
    const uvs = new Float32Array([
      0, 0, 0.45, 1, 1, 0.72,
      0, 0, 1, 0.72, 0.78, 0
    ]);
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(pts, 3));
    g.setAttribute('normal', new T.BufferAttribute(norms, 3));
    g.setAttribute('uv', new T.BufferAttribute(uvs, 2));
    return g;
  }

  function crearBordePalaIris(color, opacity = 0.48) {
    const segs = new Float32Array([
      0.0, 0.0, 0.01, -1.7, 2.35, 0.01,
      -1.7, 2.35, 0.01, -4.15, 1.35, 0.01,
      -4.15, 1.35, 0.01, -3.35, -0.45, 0.01,
      -3.35, -0.45, 0.01, 0.0, 0.0, 0.01
    ]);
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(segs, 3));
    return new T.LineSegments(g, new T.LineBasicMaterial({ color, transparent: true, opacity }));
  }

  function crearDiscoSemi(rIn, rOut, arco = Math.PI, segs = 32) {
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

  /* ---------- Shaders GLSL monocromos ---------- */
  const vertBase = `
    varying vec2 vUv;
    varying vec3 vNormal;
    varying vec3 vWorldPos;
    void main() {
      vUv = uv;
      vNormal = normalize(normalMatrix * normal);
      vec4 wp = modelMatrix * vec4(position, 1.0);
      vWorldPos = wp.xyz;
      gl_Position = projectionMatrix * viewMatrix * wp;
    }`;

  const materialesMetal = [];
  function crearMatMetal(tonoOsc = 0.08, tonoCla = 0.22, brillo = 0.72, texGrabada = null) {
    const mat = new T.ShaderMaterial({
      uniforms: {
        dia,
        tonoOsc: { value: tonoOsc },
        tonoCla: { value: tonoCla },
        brillo: { value: brillo },
        mapa: { value: texGrabada },
        usaMapa: { value: texGrabada ? 1.0 : 0.0 }
      },
      vertexShader: vertBase,
      fragmentShader: `
        uniform float dia;
        uniform float tonoOsc;
        uniform float tonoCla;
        uniform float brillo;
        uniform sampler2D mapa;
        uniform float usaMapa;
        varying vec2 vUv;
        varying vec3 vNormal;
        varying vec3 vWorldPos;
        void main() {
          vec3 N = normalize(gl_FrontFacing ? vNormal : -vNormal);
          vec3 V = normalize(cameraPosition - vWorldPos);
          vec3 L1 = normalize(vec3(0.55, 0.78, 0.68));
          vec3 L2 = normalize(vec3(-0.72, 0.45, -0.52));
          vec3 L3 = normalize(vec3(0.0, -0.9, 0.35));

          float d1 = max(dot(N, L1), 0.0);
          float d2 = max(dot(N, L2), 0.0);
          float d3 = max(dot(N, L3), 0.0);
          vec3 H1 = normalize(L1 + V);
          vec3 H2 = normalize(L2 + V);
          float s1 = pow(max(dot(N, H1), 0.0), 26.0) * brillo;
          float s2 = pow(max(dot(N, H2), 0.0), 18.0) * (brillo * 0.6);
          float fres = pow(1.0 - max(dot(N, V), 0.0), 2.8);

          // Micro-cepillado anodizado sutil
          float brush = sin(vUv.y * 190.0 + vUv.x * 24.0) * 0.014;
          float luz = d1 * 0.54 + d2 * 0.30 + d3 * 0.14 + s1 * 0.68 + s2 * 0.36 + fres * 0.48 + brush;

          float baseOsc = tonoOsc + luz * (0.28 + brillo * 0.34);
          float baseCla = tonoCla + (1.0 - d1) * 0.08 + s1 * 0.32 - fres * 0.14 + brush;
          float lum = mix(baseOsc, baseCla, dia);

          if (usaMapa > 0.5) {
            vec4 tex = texture2D(mapa, vUv);
            float tinta = tex.r * tex.a;
            float colGrabado = mix(0.96, 0.94, dia);
            lum = mix(lum, colGrabado, tinta * 0.92);
          }

          gl_FragColor = vec4(vec3(clamp(lum, 0.02, 0.98)), 1.0);
        }`,
      side: T.DoubleSide
    });
    materialesMetal.push(mat);
    return mat;
  }

  const wires = [];
  const regWire = (mesh, opOsc = 0.55, opCla = 0.42) => {
    mesh.userData.opOsc = opOsc;
    mesh.userData.opCla = opCla;
    wires.push(mesh);
    return mesh;
  };

  /* ---------- Texturas grabadas en Canvas ---------- */
  const texFocus = textura(1024, 192, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    g.fillStyle = '#000000';
    g.fillRect(0, 0, w, h);
    // Estrías sutiles de rueda de enfoque
    g.fillStyle = 'rgba(255,255,255,0.16)';
    for (let x = 0; x < w; x += 12) {
      g.fillRect(x, 0, 2, h * 0.24);
      g.fillRect(x, h * 0.76, 2, h * 0.24);
    }
    g.strokeStyle = 'rgba(255,255,255,0.85)';
    g.fillStyle = '#ffffff';
    g.font = '600 28px "Geist Mono", monospace';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    const marcas = ['0.6m', '1m', '1.5m', '2m', '3m', '5m', '10m', '∞', '35MM T1.8', 'THAKE'];
    marcas.forEach((m, i) => {
      const x = (i + 0.5) * (w / marcas.length);
      g.fillText(m, x, h * 0.5);
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(x, h * 0.24);
      g.lineTo(x, h * 0.34);
      g.moveTo(x, h * 0.66);
      g.lineTo(x, h * 0.76);
      g.stroke();
    });
  });

  const texIrisRing = textura(1024, 160, (g, w, h) => {
    g.fillStyle = '#000000';
    g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(255,255,255,0.18)';
    for (let x = 0; x < w; x += 10) {
      g.fillRect(x, 0, 2, h * 0.25);
      g.fillRect(x, h * 0.75, 2, h * 0.25);
    }
    g.fillStyle = '#ffffff';
    g.font = '600 26px "Geist Mono", monospace';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    const stops = ['T1.4', 'T1.8', 'T2', 'T2.8', 'T4', 'T5.6', 'T8', 'T11', 'T16', 'CINE'];
    stops.forEach((s, i) => {
      const x = (i + 0.5) * (w / stops.length);
      g.fillText(s, x, h * 0.5);
    });
  });

  const texMonitor = textura(512, 320, (g, w, h) => {
    g.fillStyle = '#080808';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(255,255,255,0.85)';
    g.lineWidth = 3;
    g.strokeRect(14, 14, w - 28, h - 28);

    // Retícula central y framing 2.39:1
    g.strokeStyle = 'rgba(255,255,255,0.28)';
    g.lineWidth = 1.5;
    g.strokeRect(32, 62, w - 64, h - 124);
    g.beginPath();
    g.moveTo(w / 2 - 16, h / 2); g.lineTo(w / 2 + 16, h / 2);
    g.moveTo(w / 2, h / 2 - 16); g.lineTo(w / 2, h / 2 + 16);
    g.stroke();

    // Datos técnicos monocromos
    g.fillStyle = '#ffffff';
    g.beginPath(); g.arc(42, 38, 6, 0, Math.PI * 2); g.fill();
    g.font = '600 20px "Geist Mono", monospace';
    g.textBaseline = 'middle';
    g.textAlign = 'left';
    g.fillText('REC · 24FPS', 58, 38);
    g.textAlign = 'right';
    g.fillText('4K RAW', w - 32, 38);

    g.fillStyle = 'rgba(255,255,255,0.82)';
    g.font = '500 18px "Geist Mono", monospace';
    g.textAlign = 'left';
    g.fillText('THAKE · MAD', 32, h - 38);
    g.textAlign = 'right';
    g.fillText('T1.8 · 180°', w - 32, h - 38);
  });

  const texBodyLabel = textura(512, 256, (g, w, h) => {
    g.fillStyle = '#000000';
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#ffffff';
    g.font = '700 62px "Geist", system-ui, sans-serif';
    g.textAlign = 'left';
    g.textBaseline = 'middle';
    g.fillText('THAKE', 34, 96);
    g.font = '500 22px "Geist Mono", monospace';
    g.fillStyle = 'rgba(255,255,255,0.75)';
    g.fillText('CINE · 35MM · S35/FF', 36, 152);
    g.strokeStyle = 'rgba(255,255,255,0.5)';
    g.lineWidth = 2;
    g.strokeRect(34, 184, 180, 32);
    g.font = '600 16px "Geist Mono", monospace';
    g.fillText('MAD · 40.4°N', 46, 201);
  });

  /* ---------- 1. Suelo de plató / ciclorama ---------- */
  const mapaSuelo = textura(movil ? 768 : 1280, movil ? 768 : 1280, (g, w, h) => {
    g.fillStyle = '#000000';
    g.fillRect(0, 0, w, h);
    g.save();
    g.translate(w / 2, h / 2);
    g.scale(w / 140, h / 140);

    g.strokeStyle = 'rgba(255, 255, 255, 0.16)';
    g.lineWidth = 0.24;
    for (const r of [14, 26, 38, 52]) {
      g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.stroke();
    }
    // Eje óptico Z y ejes transversales
    g.strokeStyle = 'rgba(255, 255, 255, 0.18)';
    g.lineWidth = 0.2;
    g.beginPath();
    g.moveTo(-64, 0); g.lineTo(64, 0);
    g.moveTo(0, -64); g.lineTo(0, 64);
    g.stroke();

    // Escala longitudinal tipo travelling
    g.strokeStyle = 'rgba(255, 255, 255, 0.34)';
    g.lineWidth = 0.26;
    for (let z = -48; z <= 48; z += 6) {
      g.beginPath();
      g.moveTo(-2.6, z); g.lineTo(2.6, z);
      g.stroke();
    }

    // Marcas T de gaffer tape
    g.strokeStyle = 'rgba(255, 255, 255, 0.72)';
    g.lineWidth = 0.45;
    const tMark = (x, z, a) => {
      g.save(); g.translate(x, z); g.rotate(a);
      g.beginPath(); g.moveTo(-2.4, 0); g.lineTo(2.4, 0); g.moveTo(0, 0); g.lineTo(0, 3); g.stroke();
      g.restore();
    };
    tMark(0, 26, 0); tMark(18, 22, -Math.PI / 4); tMark(-18, 22, Math.PI / 4); tMark(0, -24, Math.PI);
    g.restore();
  });

  const matSuelo = new T.ShaderMaterial({
    uniforms: { mapa: { value: mapaSuelo }, dia, uInterior },
    vertexShader: vertBase,
    fragmentShader: `
      varying vec2 vUv;
      varying vec3 vWorldPos;
      uniform sampler2D mapa;
      uniform float dia;
      uniform float uInterior;
      void main() {
        float t = texture2D(mapa, vUv).r;
        float dist = length(vWorldPos.xz) / 68.0;
        float foco = exp(-dist * dist * 2.1);
        vec3 osc = vec3(t * (0.62 + 0.58 * foco));
        vec3 cla = mix(vec3(1.0), vec3(0.06), clamp(t * 1.4, 0.0, 1.0) * (0.4 + 0.6 * foco));
        float alfa = (1.0 - smoothstep(0.62, 1.0, dist)) * (1.0 - uInterior * 0.78);
        gl_FragColor = vec4(mix(osc, cla, dia), alfa);
      }`,
    transparent: true,
    depthWrite: false
  });
  const suelo = new T.Mesh(new T.PlaneGeometry(150, 150).rotateX(-Math.PI / 2), matSuelo);
  suelo.position.y = -1.0;
  escena.add(suelo);

  /* ---------- 2. Conjunto principal: Cámara de Cine ---------- */
  const camaraRig = crearGrupo();
  camaraRig.position.set(0, CENTRO_Y, 0);
  escena.add(camaraRig);

  const matCuerpo = crearMatMetal(0.07, 0.14, 0.78);
  const matChasisOsc = crearMatMetal(0.04, 0.10, 0.56);
  const matBarril = crearMatMetal(0.06, 0.12, 0.88);
  const matAnilloFocus = crearMatMetal(0.08, 0.16, 0.76, texFocus);
  const matAnilloIris = crearMatMetal(0.08, 0.16, 0.76, texIrisRing);
  const matCromo = crearMatMetal(0.32, 0.42, 0.96);
  const matPala = crearMatMetal(0.11, 0.18, 0.86);

  // 2A. Matte Box (z = +17.4 -> +11.8) + French Flag + barras 15mm
  const matteBox = crearCapuchaTrapecio(15.6, 10.6, 11.0, 8.2, 5.6);
  const mMatte = new T.Mesh(matteBox, matChasisOsc);
  mMatte.position.z = 14.6;
  camaraRig.add(mMatte);
  const wMatte = regWire(crearWireTrapecio(15.68, 10.68, 11.08, 8.28, 5.62, 0xffffff, 0.52), 0.56, 0.45);
  wMatte.position.z = 14.6;
  camaraRig.add(wMatte);

  // Visera superior (French Flag) anclada al borde superior frontal (y=5.3, z=17.4)
  const flagTop = new T.Mesh(new T.BoxGeometry(15.8, 0.22, 4.0), matCuerpo);
  flagTop.position.set(0, 5.66, 19.37);
  flagTop.rotation.x = -0.18;
  camaraRig.add(flagTop);
  const wFlagTop = regWire(crearWireCaja(15.84, 0.26, 4.04, 0xffffff, 0.45), 0.48, 0.40);
  wFlagTop.position.copy(flagTop.position);
  wFlagTop.rotation.copy(flagTop.rotation);
  camaraRig.add(wFlagTop);

  // Banderas laterales ancladas a los bordes (±7.8, 0, 17.4) y abiertas hacia fuera
  for (const s of [-1, 1]) {
    const fLat = new T.Mesh(new T.BoxGeometry(0.18, 10.6, 2.6), matChasisOsc);
    fLat.position.set(s * 8.21, 0, 18.63);
    fLat.rotation.y = s * 0.32;
    camaraRig.add(fLat);
    const wf = regWire(crearWireCaja(0.2, 10.62, 2.62, 0xffffff, 0.36), 0.40, 0.34);
    wf.position.copy(fLat.position);
    wf.rotation.copy(fLat.rotation);
    camaraRig.add(wf);
  }

  // Dos barras de soporte 15mm y puente frontal
  const geoBarra = crearTubo(0.42, 0.42, 28.2, 16);
  for (const s of [-1, 1]) {
    const barra = new T.Mesh(geoBarra, matCromo);
    barra.position.set(s * 3.8, -6.4, 3.1);
    camaraRig.add(barra);
  }
  const puente = new T.Mesh(new T.BoxGeometry(10.6, 1.1, 1.8), matCuerpo);
  puente.position.set(0, -6.2, 12.6);
  camaraRig.add(puente);
  const wp = regWire(crearWireCaja(10.64, 1.14, 1.84, 0xffffff, 0.36), 0.38, 0.36);
  wp.position.copy(puente.position);
  camaraRig.add(wp);

  // Baseplate / placa de trípode
  const basePlate = new T.Mesh(new T.BoxGeometry(13.6, 1.4, 19.4), matCuerpo);
  basePlate.position.set(0, -7.6, -5.8);
  camaraRig.add(basePlate);
  const wb = regWire(crearWireCaja(13.66, 1.46, 19.46, 0xffffff, 0.42), 0.44, 0.40);
  wb.position.copy(basePlate.position);
  camaraRig.add(wb);

  // 2B. Objetivo Cine Prime 35mm (z = +11.8 -> +1.6)
  const barrilExt = new T.Mesh(crearTubo(5.45, 5.25, 10.2, 48), matBarril);
  barrilExt.position.z = 6.7;
  camaraRig.add(barrilExt);

  // Anillos frontales y collarín PL-Mount
  const labioFrente = new T.Mesh(crearTubo(5.55, 5.55, 0.9, 48), matCromo);
  labioFrente.position.z = 11.45;
  camaraRig.add(labioFrente);

  const wFrontRing = regWire(crearWireAnillo(5.6, 56, 0xffffff, 0.72), 0.74, 0.56);
  wFrontRing.position.z = 11.88;
  camaraRig.add(wFrontRing);

  const plMount = new T.Mesh(crearTubo(5.9, 5.9, 1.0, 48), matCromo);
  plMount.position.z = 2.0;
  camaraRig.add(plMount);
  const wPL = regWire(crearWireAnillo(6.0, 48, 0xffffff, 0.65), 0.68, 0.48);
  wPL.position.z = 2.52;
  camaraRig.add(wPL);

  // 4 pestañas de bloqueo PL
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const lug = new T.Mesh(new T.BoxGeometry(0.9, 0.9, 0.9), matCromo);
    lug.position.set(Math.cos(a) * 6.05, Math.sin(a) * 6.05, 2.05);
    lug.rotation.z = a;
    camaraRig.add(lug);
  }

  // Anillo de enfoque giratorio
  const anilloEnfoque = new T.Mesh(crearTubo(5.78, 5.78, 2.8, 56), matAnilloFocus);
  anilloEnfoque.position.z = 9.0;
  camaraRig.add(anilloEnfoque);

  // Anillo de diafragma giratorio
  const anilloDiafragma = new T.Mesh(crearTubo(5.66, 5.66, 1.8, 56), matAnilloIris);
  anilloDiafragma.position.z = 4.6;
  camaraRig.add(anilloDiafragma);

  // Anillos deflectores ópticos internos (crean profundidad al entrar)
  const bafflesZ = [10.4, 8.2, 6.4, 3.3, 1.2];
  const bafflesR = [4.85, 4.65, 4.50, 4.42, 4.35];
  bafflesZ.forEach((z, i) => {
    const r = bafflesR[i];
    const wA = regWire(crearWireAnillo(r, 48, 0xffffff, 0.44), 0.46, 0.36);
    wA.position.z = z;
    camaraRig.add(wA);
    const aro = new T.Mesh(new T.RingGeometry(r - 0.16, r + 0.35, 48), matChasisOsc);
    aro.position.z = z;
    camaraRig.add(aro);
  });

  // Elemento frontal de cristal Fresnel + destello anamórfico sutil
  const matCristal = new T.ShaderMaterial({
    uniforms: { tiempo, dia, uInterior },
    vertexShader: vertBase,
    fragmentShader: `
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vWorldPos;
      uniform float tiempo;
      uniform float dia;
      uniform float uInterior;
      void main() {
        vec2 p = vUv * 2.0 - 1.0;
        float r = length(p);
        if (r > 1.0) discard;
        vec3 V = normalize(cameraPosition - vWorldPos);
        float fres = pow(r, 2.2) * 0.62;
        float aro = smoothstep(0.84, 0.96, r) * (1.0 - smoothstep(0.96, 1.0, r));
        // Reflejo diagonal sutil de recubrimiento óptico monocromo
        float diag = exp(-pow((p.x + p.y * 0.7 - 0.25 + sin(tiempo * 0.45) * 0.06) * 4.5, 2.0)) * 0.28;
        // Destello anamórfico horizontal fino
        float streak = exp(-pow(p.y * 14.0, 2.0)) * (1.0 - smoothstep(0.15, 0.95, abs(p.x))) * 0.18;
        float baseAlpha = clamp(fres * 0.46 + aro * 0.72 + diag + streak + 0.05, 0.0, 0.72);
        // Al volar dentro de la lente, el cristal se aclara para entrar limpio
        float a = baseAlpha * (1.0 - uInterior * 0.68);
        vec3 col = mix(vec3(0.96), vec3(0.12), dia * 0.55) * (0.8 + 0.2 * abs(V.z));
        gl_FragColor = vec4(col, a);
      }`,
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    blending: T.NormalBlending
  });
  const lenteFrontal = new T.Mesh(new T.PlaneGeometry(9.9, 9.9), matCristal);
  lenteFrontal.position.z = 11.1;
  camaraRig.add(lenteFrontal);

  // 2C. Diafragma mecánico analítico de 9 palas (z = +5.2)
  const uIris = { value: 0.34 };
  const matIris = new T.ShaderMaterial({
    uniforms: { uIris, dia, tiempo },
    vertexShader: vertBase,
    fragmentShader: `
      varying vec2 vUv;
      uniform float uIris;
      uniform float dia;
      uniform float tiempo;
      void main() {
        vec2 p = vUv * 2.0 - 1.0;
        float r = length(p);
        if (r > 1.0) discard;

        // Apertura de 9 lados (nonágono mecánico que se abre de T8 a T1.4)
        float openR = mix(0.26, 0.88, clamp(uIris, 0.0, 1.0));
        float ang = atan(p.y, p.x) + uIris * 0.55;
        float n = 9.0;
        float sector = 6.2831853 / n;
        float halfSec = sector * 0.5;
        float aMod = mod(ang + halfSec, sector) - halfSec;
        float dPoly = r * cos(aMod) / cos(halfSec * 0.92);

        // Hueco central limpio
        if (dPoly < openR) discard;

        // Costuras curvas solapadas entre las 9 palas
        float aLeaf = ang - (r - openR) * 1.15;
        float leafIdx = floor(mod(aLeaf, 6.2831853) / sector);
        float leafPhase = fract(mod(aLeaf, 6.2831853) / sector);
        float seam = smoothstep(0.0, 0.032, leafPhase) * smoothstep(1.0, 0.968, leafPhase);
        float edgeGlow = exp(-pow((dPoly - openR) * 28.0, 2.0)) * 0.72;
        float outerRing = smoothstep(0.92, 0.985, r);

        // Sombreado metálico alterno por pala + micro-cepillado
        float shade = 0.08 + mod(leafIdx, 2.0) * 0.045 + (1.0 - leafPhase) * 0.14;
        float brushed = sin(r * 110.0) * 0.012;
        float lumOsc = (shade + brushed) * seam + edgeGlow * 0.92 + outerRing * 0.55;
        float lumCla = mix(0.26, 0.08, seam) + edgeGlow * 0.55 + (1.0 - leafPhase) * 0.12 - outerRing * 0.08;
        vec3 col = vec3(clamp(mix(lumOsc, lumCla, dia), 0.03, 0.98));
        gl_FragColor = vec4(col, 0.98);
      }`,
    transparent: true,
    side: T.DoubleSide
  });
  const discoIris = new T.Mesh(new T.PlaneGeometry(9.6, 9.6), matIris);
  discoIris.position.z = 5.2;
  camaraRig.add(discoIris);
  const wIrisHalo = regWire(crearWireAnillo(4.78, 54, 0xffffff, 0.62), 0.64, 0.48);
  wIrisHalo.position.z = 5.24;
  camaraRig.add(wIrisHalo);

  // 2D. Cuerpo hueco de la cámara (z = +1.6 -> -17.2, ancho 14.6, alto 13.2)
  const W = 14.6, H = 13.2, D = 18.8, ZC = -7.8;
  const paredEsp = 0.7;

  // Frontal del cuerpo con abertura circular (anillo cuadrado exterior)
  const techo = new T.Mesh(new T.BoxGeometry(W, paredEsp, D), matCuerpo);
  techo.position.set(0, H / 2, ZC);
  camaraRig.add(techo);

  const base = new T.Mesh(new T.BoxGeometry(W, paredEsp, D), matCuerpo);
  base.position.set(0, -H / 2, ZC);
  camaraRig.add(base);

  const latIzq = new T.Mesh(new T.BoxGeometry(paredEsp, H, D), matCuerpo);
  latIzq.position.set(-W / 2, 0, ZC);
  camaraRig.add(latIzq);

  const latDer = new T.Mesh(new T.BoxGeometry(paredEsp, H, D), matCuerpo);
  latDer.position.set(W / 2, 0, ZC);
  camaraRig.add(latDer);

  const trasera = new T.Mesh(new T.BoxGeometry(W, H, paredEsp), matChasisOsc);
  trasera.position.set(0, 0, ZC - D / 2);
  camaraRig.add(trasera);

  // Marco frontal (4 piezas dejando paso libre al túnel óptico)
  const fTop = new T.Mesh(new T.BoxGeometry(W, 2.2, 1.0), matCuerpo);
  fTop.position.set(0, H / 2 - 0.9, 1.4);
  const fBot = new T.Mesh(new T.BoxGeometry(W, 2.2, 1.0), matCuerpo);
  fBot.position.set(0, -H / 2 + 0.9, 1.4);
  const fIzq = new T.Mesh(new T.BoxGeometry(2.8, H - 3.6, 1.0), matCuerpo);
  fIzq.position.set(-W / 2 + 1.2, 0, 1.4);
  const fDer = new T.Mesh(new T.BoxGeometry(2.8, H - 3.6, 1.0), matCuerpo);
  fDer.position.set(W / 2 - 1.2, 0, 1.4);
  camaraRig.add(fTop, fBot, fIzq, fDer);

  // Wireframe principal del chasis
  const wChasis = regWire(crearWireCaja(W + 0.14, H + 0.14, D + 0.14, 0xffffff, 0.56), 0.58, 0.48);
  wChasis.position.set(0, 0, ZC);
  camaraRig.add(wChasis);

  // Costillas estructurales internas (se ven al viajar dentro del cuerpo)
  for (const rz of [-1.2, -5.2, -9.2, -13.2]) {
    const costilla = regWire(crearWireCaja(W - 1.1, H - 1.1, 0.08, 0xffffff, 0.28), 0.30, 0.24);
    costilla.position.set(0, 0, rz);
    camaraRig.add(costilla);
  }

  // Placa grabada THAKE en el lateral derecho (visible en el 3/4 de Inicio)
  const placaMarca = new T.Mesh(
    new T.PlaneGeometry(9.2, 4.6),
    new T.ShaderMaterial({
      uniforms: { mapa: { value: texBodyLabel }, dia },
      vertexShader: vertBase,
      fragmentShader: `
        uniform sampler2D mapa;
        uniform float dia;
        varying vec2 vUv;
        void main() {
          float t = texture2D(mapa, vUv).r;
          vec3 col = mix(vec3(0.95), vec3(0.06), dia);
          gl_FragColor = vec4(col, t * 0.92);
        }`,
      transparent: true,
      depthWrite: false
    })
  );
  placaMarca.position.set(W / 2 + 0.42, 1.4, -7.2);
  placaMarca.rotation.y = Math.PI / 2;
  camaraRig.add(placaMarca);

  // Asa superior de cine + elevadores
  const asa = new T.Mesh(new T.BoxGeometry(2.2, 1.1, 13.0), matCuerpo);
  asa.position.set(0, H / 2 + 2.8, -5.0);
  camaraRig.add(asa);
  const wAsa = regWire(crearWireCaja(2.26, 1.16, 13.06, 0xffffff, 0.5), 0.52, 0.42);
  wAsa.position.copy(asa.position);
  camaraRig.add(wAsa);
  for (const rz of [-0.2, -9.8]) {
    const riser = new T.Mesh(new T.BoxGeometry(1.9, 2.8, 1.4), matCromo);
    riser.position.set(0, H / 2 + 1.4, rz);
    camaraRig.add(riser);
  }

  // Monitor lateral EVF (en el lado izquierdo, ligeramente orientado al frente)
  const brazoEvf = new T.Mesh(new T.BoxGeometry(2.4, 0.8, 0.8), matCromo);
  brazoEvf.position.set(-W / 2 - 1.0, 2.0, -3.6);
  camaraRig.add(brazoEvf);

  const cajaEvf = crearGrupo();
  cajaEvf.position.set(-W / 2 - 2.4, 2.0, -3.6);
  cajaEvf.rotation.y = 0.42;
  const evfBody = new T.Mesh(new T.BoxGeometry(6.8, 4.4, 0.7), matChasisOsc);
  const evfScreen = new T.Mesh(new T.PlaneGeometry(6.2, 3.8), new T.MeshBasicMaterial({ map: texMonitor }));
  evfScreen.position.z = 0.37;
  const wEvf = regWire(crearWireCaja(6.86, 4.46, 0.76, 0xffffff, 0.62), 0.66, 0.5);
  cajaEvf.add(evfBody, evfScreen, wEvf);
  camaraRig.add(cajaEvf);

  // Botón REC Tally frontal pulsante
  const matTally = new T.ShaderMaterial({
    uniforms: { tiempo, dia },
    vertexShader: vertBase,
    fragmentShader: `
      varying vec2 vUv;
      uniform float tiempo;
      uniform float dia;
      void main() {
        float d = length(vUv - 0.5) * 2.0;
        float pulso = 0.68 + 0.32 * sin(tiempo * 3.1);
        float core = 1.0 - smoothstep(0.0, 0.42, d);
        float halo = (1.0 - smoothstep(0.1, 1.0, d)) * 0.55;
        vec3 col = mix(vec3(1.0), vec3(0.05), dia);
        gl_FragColor = vec4(col, (core + halo) * pulso);
      }`,
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide
  });
  const tally = new T.Mesh(new T.CircleGeometry(0.95, 24), matTally);
  tally.position.set(5.4, 5.2, 1.98);
  camaraRig.add(tally);

  // 2E. Obturador rotativo mecánico 180° (z = -2.2)
  const grupoShutter = crearGrupo();
  grupoShutter.position.z = -2.2;
  camaraRig.add(grupoShutter);

  const palaShutter = new T.Mesh(crearDiscoSemi(1.1, 5.8, Math.PI * 0.96, 36), matPala);
  grupoShutter.add(palaShutter);
  const aroShutter = new T.Mesh(new T.RingGeometry(5.55, 6.05, 48), matCromo);
  grupoShutter.add(aroShutter);
  const wShutter = regWire(crearWireAnillo(5.95, 48, 0xffffff, 0.55), 0.58, 0.44);
  grupoShutter.add(wShutter);
  // Contrapeso semicircular fino
  const contrapeso = new T.Mesh(crearDiscoSemi(4.8, 5.6, Math.PI * 0.68, 24), matCromo);
  contrapeso.rotation.z = Math.PI;
  grupoShutter.add(contrapeso);

  // 2F. Sensor Full-Frame CMOS (z = -15.5)
  const matSensor = new T.ShaderMaterial({
    uniforms: { tiempo, dia, uPtr, uPulso },
    vertexShader: vertBase,
    fragmentShader: `
      varying vec2 vUv;
      uniform float tiempo;
      uniform float dia;
      uniform vec2 uPtr;
      uniform float uPulso;
      void main() {
        vec2 uv = vUv;
        vec2 p = uv * 2.0 - 1.0;

        // Micro-retícula de píxeles CMOS
        vec2 grid = abs(fract(uv * vec2(48.0, 30.0) - 0.5) - 0.5) / 0.14;
        float line = 1.0 - min(min(grid.x, grid.y), 1.0);

        // Onda radial de exposición reactiva al puntero
        vec2 centro = vec2(uPtr.x * 0.25, -uPtr.y * 0.25);
        float d = length(p - centro);
        float wave = 0.5 + 0.5 * sin(d * 10.0 - tiempo * 1.9);
        float foco = exp(-d * d * 2.4);

        // Marcas 2.39:1 y centro óptico
        float frame = step(0.955, max(abs(p.x), abs(p.y)));
        float crossH = smoothstep(0.012, 0.0, abs(p.y)) * step(abs(p.x), 0.08);
        float crossV = smoothstep(0.016, 0.0, abs(p.x)) * step(abs(p.y), 0.12);
        float ret = max(crossH, crossV);

        float lum = 0.08 + line * 0.30 + foco * (0.34 + wave * 0.16 + uPulso * 0.22) + frame * 0.65 + ret * 0.72;
        vec3 osc = vec3(clamp(lum, 0.04, 1.0));
        vec3 cla = vec3(clamp(1.0 - lum * 0.88, 0.06, 0.96));
        gl_FragColor = vec4(mix(osc, cla, dia), 1.0);
      }`,
    side: T.DoubleSide
  });
  const sensor = new T.Mesh(new T.PlaneGeometry(10.8, 6.8), matSensor);
  sensor.position.z = -15.5;
  camaraRig.add(sensor);

  const wSensor = regWire(crearWireCaja(11.3, 7.3, 0.5, 0xffffff, 0.82), 0.86, 0.68);
  wSensor.position.z = -15.45;
  camaraRig.add(wSensor);

  // Pines metálicos alrededor del sensor CMOS
  for (let i = 0; i < 10; i++) {
    const x = -4.5 + i * 1.0;
    const pinT = new T.Mesh(new T.BoxGeometry(0.32, 0.45, 0.14), matCromo);
    pinT.position.set(x, 3.85, -15.42);
    const pinB = new T.Mesh(new T.BoxGeometry(0.32, 0.45, 0.14), matCromo);
    pinB.position.set(x, -3.85, -15.42);
    camaraRig.add(pinT, pinB);
  }

  /* ---------- 3. Haces volumétricos plateados ---------- */
  const matHaz = new T.ShaderMaterial({
    uniforms: { dia, uInterior, uPulso },
    vertexShader: vertBase,
    fragmentShader: `
      varying vec2 vUv;
      uniform float dia;
      uniform float uInterior;
      uniform float uPulso;
      void main() {
        float x = abs(vUv.x - 0.5) * 2.0;
        float ancho = mix(0.18, 0.95, vUv.y);
        float ray = 1.0 - smoothstep(0.0, ancho, x);
        float caida = smoothstep(0.0, 0.15, vUv.y) * (1.0 - smoothstep(0.55, 1.0, vUv.y));
        float a = ray * ray * caida * mix(0.10 + uInterior * 0.08 + uPulso * 0.08, 0.0, dia);
        gl_FragColor = vec4(vec3(1.0), a);
      }`,
    transparent: true,
    side: T.DoubleSide,
    blending: T.AdditiveBlending,
    depthWrite: false
  });
  const hazInt = new T.Mesh(new T.PlaneGeometry(11, 24), matHaz);
  hazInt.rotation.x = Math.PI / 2;
  hazInt.position.set(0, 0, -4.0);
  camaraRig.add(hazInt);

  const hazExt = new T.Mesh(new T.PlaneGeometry(24, 34), matHaz);
  hazExt.position.set(-6, 10, -14);
  hazExt.rotation.z = -0.32;
  escena.add(hazExt);

  /* ---------- 4. 6 fotogramas reales en segundo plano óptico ---------- */
  function pintarPlaca(g, cw, ch, info, img = null) {
    g.fillStyle = '#000000';
    g.fillRect(0, 0, cw, ch);
    const padX = 14, padTop = 12, padBot = 30;
    const iw = cw - padX * 2;
    const ih = ch - padTop - padBot;

    if (img) {
      const ir = img.width / Math.max(1, img.height);
      const tr = iw / Math.max(1, ih);
      let sx = 0, sy = 0, sw = img.width, sh = img.height;
      if (ir > tr) { sw = img.height * tr; sx = (img.width - sw) / 2; }
      else { sh = img.width / tr; sy = (img.height - sh) / 2; }
      g.filter = 'grayscale(100%) contrast(1.08)';
      g.drawImage(img, sx, sy, sw, sh, padX, padTop, iw, ih);
      g.filter = 'none';
    } else {
      g.fillStyle = '#141414';
      g.fillRect(padX, padTop, iw, ih);
    }
    g.strokeStyle = 'rgba(255,255,255,0.4)';
    g.lineWidth = 2;
    g.strokeRect(padX, padTop, iw, ih);
    g.fillStyle = '#ffffff';
    g.font = '500 16px "Geist Mono", monospace';
    g.textBaseline = 'middle';
    g.textAlign = 'left';
    g.fillText(info.titulo, padX, ch - padBot / 2);
    g.fillStyle = '#a3a3a3';
    g.textAlign = 'right';
    g.fillText(info.code, cw - padX, ch - padBot / 2);
  }

  const pantallas = [];
  let indiceFoco = -1;

  PANTALLAS_3D.forEach((info, i) => {
    const cw = 384;
    const ch = Math.round(cw * (info.h / info.w));
    const canvas = document.createElement('canvas');
    canvas.width = cw;
    canvas.height = ch;
    const g = canvas.getContext('2d');
    pintarPlaca(g, cw, ch, info, null);

    const tex = new T.CanvasTexture(canvas);
    tex.anisotropy = 2;
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      pintarPlaca(g, cw, ch, info, img);
      tex.needsUpdate = true;
    };
    img.src = info.img;

    const mat = new T.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0.42, side: T.DoubleSide });
    const mesh = new T.Mesh(new T.PlaneGeometry(info.w, info.h), mat);
    mesh.position.set(info.pos[0], info.pos[1], info.pos[2]);
    mesh.rotation.y = info.rotY;

    const wire = regWire(crearWireCaja(info.w + 0.35, info.h + 0.35, 0.04, 0xffffff, 0.28), 0.34, 0.26);
    mesh.add(wire);

    mesh.userData = { baseY: info.pos[1], fase: i * 1.1, mat };
    escena.add(mesh);
    pantallas.push(mesh);
  });

  /* ---------- 5. Polvo atmosférico ---------- */
  const nPart = movil ? 60 : 120;
  const pArr = new Float32Array(nPart * 3);
  for (let i = 0; i < nPart; i++) {
    pArr[i * 3] = (Math.random() - 0.5) * 60;
    pArr[i * 3 + 1] = Math.random() * 26 + 1;
    pArr[i * 3 + 2] = (Math.random() - 0.5) * 64;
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
        p.y += sin(tiempo * 0.35 + p.x * 0.14) * 0.9;
        p.x += cos(tiempo * 0.22 + p.z * 0.12) * 0.6;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_PointSize = clamp(68.0 / max(1.0, -mv.z), 1.2, 3.8);
        vB = 0.25 + 0.75 * sin(tiempo * 0.9 + position.x * 0.4 + position.z * 0.3);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      uniform float dia;
      varying float vB;
      void main() {
        float d = length(gl_PointCoord - 0.5) * 2.0;
        if (d > 1.0) discard;
        float a = (1.0 - d * d) * vB * mix(0.42, 0.16, dia);
        gl_FragColor = vec4(vec3(mix(1.0, 0.12, dia)), a);
      }`,
    transparent: true,
    depthWrite: false,
    blending: T.NormalBlending
  });
  escena.add(new T.Points(geoPolvo, matPolvo));

  /* ---------- API pública ---------- */
  let esClaroActual = false;

  function iluminar(esClaro) {
    esClaroActual = Boolean(esClaro);
    dia.value = esClaroActual ? 1 : 0;
    for (const w of wires) {
      w.material.color.setHex(esClaroActual ? 0x0a0a0a : 0xffffff);
      w.material.opacity = esClaroActual ? w.userData.opCla : w.userData.opOsc;
    }
  }

  function enfocar(idx) {
    indiceFoco = Number.isInteger(idx) ? idx % pantallas.length : -1;
  }

  function actualizar(t, px = 0, py = 0, estadoCam = {}) {
    const iris = typeof estadoCam.iris === 'number' ? Math.min(1, Math.max(0.14, estadoCam.iris)) : 0.34;
    const enfoque = typeof estadoCam.enfoque === 'number' ? estadoCam.enfoque : 0;
    const profundidad = typeof estadoCam.profundidad === 'number' ? estadoCam.profundidad : 0;
    const transicion = typeof estadoCam.transicion === 'number' ? estadoCam.transicion : 0;

    uPtr.value[0] = px;
    uPtr.value[1] = py;
    uInterior.value = profundidad > 0.08 ? Math.min(1, (profundidad - 0.08) / 0.25) : 0;
    uPulso.value = transicion;

    // Anillos de lente giran con el enfoque y la apertura
    anilloEnfoque.rotation.z = enfoque * 1.45 + Math.sin(t * 0.28) * 0.05;
    anilloDiafragma.rotation.z = (iris - 0.34) * 1.9;

    // El diafragma analítico de 9 palas se abre/cierra de forma continua y simétrica
    uIris.value = iris;

    // Obturador rotativo 180° dentro del cuerpo
    grupoShutter.rotation.z = t * (0.95 + transicion * 2.8);

    // Sutil respiración de la cámara en el plató exterior
    const respiro = 1 - uInterior.value;
    camaraRig.rotation.y = Math.sin(t * 0.22) * 0.025 * respiro;
    camaraRig.position.y = CENTRO_Y + Math.sin(t * 0.45) * 0.14 * respiro;

    // Fotogramas de archivo: discretos en exterior, destacan al hacer hover
    const opBase = esClaroActual
      ? (0.28 * (1 - uInterior.value * 0.72))
      : (0.38 * (1 - uInterior.value * 0.68));
    for (let i = 0; i < pantallas.length; i++) {
      const m = pantallas[i];
      const destacado = indiceFoco === i ? 1 : 0;
      m.position.y = m.userData.baseY + Math.sin(t * 0.5 + m.userData.fase) * 0.45 + destacado * 0.7;
      m.userData.mat.opacity = Math.min(0.95, opBase + destacado * 0.52);
      const sc = 1 + destacado * 0.08;
      m.scale.set(sc, sc, 1);
    }
  }

  return { iluminar, actualizar, enfocar };
}
