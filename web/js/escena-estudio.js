/* ==========================================================================
   ESCENA 3D DEL PLATÓ · THAKE STUDIO (web/js/escena-estudio.js)
   Maqueta óptica procedural con Three.js (subconjunto three-hud.min.js):
   ciclorama calibrado, conjunto óptico con anillos contrarrotatorios,
   monolitos de encuadre (16:9, 9:16, 2.39:1), haces de tungsteno y polvo
   en suspensión. Todo responde al tema (oscuro/claro) y al tiempo.
   ========================================================================== */

export function vestirEstudio(T, escena, tiempo, movil) {
  const dia = { value: 0 };
  const puntero = { value: new T.Vector3(0, 0, 0) };

  const textura = (ancho, alto, pintar) => {
    const lienzo = document.createElement('canvas');
    lienzo.width = ancho;
    lienzo.height = alto;
    pintar(lienzo.getContext('2d'), ancho, alto);
    const tex = new T.CanvasTexture(lienzo);
    tex.anisotropy = 4;
    return tex;
  };

  const verticePlano = `
    varying vec2 vUv;
    varying vec3 vPos;
    void main() {
      vUv = uv;
      vPos = position;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }`;

  /* ---------- 1. Suelo de plató / ciclorama con marcas de cámara ---------- */
  const mapaSuelo = textura(movil ? 1024 : 1536, movil ? 1024 : 1536, (g, w, h) => {
    g.fillStyle = '#0e0e10';
    g.fillRect(0, 0, w, h);
    g.save();
    g.translate(w / 2, h / 2);
    const esc = w / 120;
    g.scale(esc, esc);

    // Anillos de calibración óptica
    g.strokeStyle = 'rgba(244, 241, 234, 0.14)';
    g.lineWidth = 0.24;
    for (const r of [14, 26, 40, 54]) {
      g.beginPath();
      g.arc(0, 0, r, 0, Math.PI * 2);
      g.stroke();
    }

    // Ejes de travelling / dolly
    g.strokeStyle = 'rgba(244, 241, 234, 0.10)';
    g.lineWidth = 0.18;
    g.beginPath();
    g.moveTo(-58, 0); g.lineTo(58, 0);
    g.moveTo(0, -58); g.lineTo(0, 58);
    g.stroke();

    // Marcas de gaffer tape en T (en bermellón cine)
    g.strokeStyle = 'rgba(224, 90, 43, 0.65)';
    g.lineWidth = 0.42;
    const marcaT = (x, z, ang = 0) => {
      g.save();
      g.translate(x, z);
      g.rotate(ang);
      g.beginPath();
      g.moveTo(-2.2, 0); g.lineTo(2.2, 0);
      g.moveTo(0, 0); g.lineTo(0, 2.8);
      g.stroke();
      g.restore();
    };
    marcaT(0, 26, 0);
    marcaT(18, 18, -Math.PI / 4);
    marcaT(-18, 18, Math.PI / 4);
    marcaT(0, -26, Math.PI);

    // Graduación angular sutil en el anillo exterior
    g.strokeStyle = 'rgba(244, 241, 234, 0.20)';
    g.lineWidth = 0.18;
    for (let i = 0; i < 72; i++) {
      const a = (i / 72) * Math.PI * 2;
      const r0 = i % 6 === 0 ? 37.5 : 39.1;
      g.beginPath();
      g.moveTo(Math.cos(a) * r0, Math.sin(a) * r0);
      g.lineTo(Math.cos(a) * 40.2, Math.sin(a) * 40.2);
      g.stroke();
    }
    g.restore();
  });

  const geoSuelo = new T.PlaneGeometry(150, 150).rotateX(-Math.PI / 2);
  const matSuelo = new T.ShaderMaterial({
    uniforms: { mapa: { value: mapaSuelo }, dia, tiempo },
    vertexShader: verticePlano,
    fragmentShader: `
      varying vec2 vUv;
      varying vec3 vPos;
      uniform sampler2D mapa;
      uniform float dia;
      uniform float tiempo;
      void main() {
        vec3 tex = texture2D(mapa, vUv).rgb;
        float dist = length(vPos.xz) / 68.0;
        float foco = exp(-dist * dist * 2.4);
        vec3 fondoOsc = vec3(0.043, 0.043, 0.047);
        vec3 fondoCla = vec3(0.957, 0.945, 0.918);
        vec3 trazo = max(vec3(0.0), tex - vec3(0.055));
        float esRojo = smoothstep(0.08, 0.35, trazo.r - trazo.b);
        vec3 osc = fondoOsc + trazo * (0.85 + 0.55 * foco) + vec3(0.24, 0.10, 0.04) * exp(-dist * dist * 6.0) * 0.25;
        vec3 tintaCla = mix(vec3(0.18, 0.17, 0.15), vec3(0.79, 0.26, 0.09), esRojo);
        float intensidad = clamp(length(trazo) * 2.6, 0.0, 1.0);
        vec3 cla = mix(fondoCla, tintaCla, intensidad * 0.72 * (0.35 + 0.65 * foco));
        vec3 col = mix(osc, cla, dia);
        float alfa = 1.0 - smoothstep(0.68, 1.0, dist);
        gl_FragColor = vec4(col, alfa);
      }`,
    transparent: true,
    depthWrite: false
  });
  const suelo = new T.Mesh(geoSuelo, matSuelo);
  suelo.position.y = -0.2;
  escena.add(suelo);

  /* ---------- 2. Conjunto óptico central (cuerpo, diafragma y anillos) ---------- */
  const texAnillo = textura(512, 512, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    g.save();
    g.translate(w / 2, h / 2);
    g.strokeStyle = 'rgba(244, 241, 234, 0.72)';
    g.lineWidth = 2;
    for (let i = 0; i < 64; i++) {
      const a = (i / 64) * Math.PI * 2;
      const r0 = i % 8 === 0 ? 185 : i % 2 === 0 ? 198 : 208;
      g.beginPath();
      g.moveTo(Math.cos(a) * r0, Math.sin(a) * r0);
      g.lineTo(Math.cos(a) * 224, Math.sin(a) * 224);
      g.stroke();
    }
    g.strokeStyle = 'rgba(224, 90, 43, 0.95)';
    g.lineWidth = 4;
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2;
      g.beginPath();
      g.arc(0, 0, 236, a - 0.14, a + 0.14);
      g.stroke();
    }
    g.restore();
  });

  const anillos = [];
  const specsAnillos = [
    { r0: 11.2, r1: 12.6, y: 8.5, rotX: Math.PI / 2, vel: 0.12 },
    { r0: 8.4, r1: 9.7, y: 11.2, rotX: Math.PI / 2 - 0.35, vel: -0.18 },
    { r0: 5.5, r1: 6.4, y: 13.0, rotX: Math.PI / 2 + 0.25, vel: 0.26 },
    { r0: 15.2, r1: 15.7, y: 5.8, rotX: Math.PI / 2, vel: -0.06 }
  ];

  for (const s of specsAnillos) {
    const geo = new T.RingGeometry(s.r0, s.r1, 72, 1);
    const mat = new T.ShaderMaterial({
      uniforms: { mapa: { value: texAnillo }, dia, tiempo },
      vertexShader: verticePlano,
      fragmentShader: `
        varying vec2 vUv;
        uniform sampler2D mapa;
        uniform float dia;
        uniform float tiempo;
        void main() {
          vec2 p = vUv - 0.5;
          float r = length(p) * 2.0;
          float canto = smoothstep(0.66, 0.99, r);
          vec4 m = texture2D(mapa, vUv);
          vec3 osc = mix(vec3(0.14, 0.14, 0.16), vec3(0.92, 0.90, 0.86), m.a * 0.65);
          osc += vec3(0.88, 0.35, 0.17) * canto * 0.42;
          vec3 cla = mix(vec3(0.15, 0.15, 0.17), vec3(0.79, 0.26, 0.09), canto * 0.72 + m.a * 0.25);
          float alfa = clamp(0.45 + m.a * 0.5 + canto * 0.25, 0.0, 0.95);
          gl_FragColor = vec4(mix(osc, cla, dia), alfa);
        }`,
      side: T.DoubleSide,
      transparent: true
    });
    const mesh = new T.Mesh(geo, mat);
    mesh.position.y = s.y;
    mesh.rotation.x = s.rotX;
    mesh.userData = { vel: s.vel, baseY: s.y, baseRotX: s.rotX };
    escena.add(mesh);
    anillos.push(mesh);
  }

  // Núcleo de cámara / lente flotante central (bloque minimalista anodizado)
  const geoNucleo = new T.BoxGeometry(5.2, 5.2, 5.2);
  const matNucleo = new T.ShaderMaterial({
    uniforms: { dia, tiempo },
    vertexShader: `
      varying vec3 vNormal;
      varying vec3 vPos;
      void main() {
        vNormal = normalize(normalMatrix * normal);
        vPos = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: `
      varying vec3 vNormal;
      varying vec3 vPos;
      uniform float dia;
      uniform float tiempo;
      void main() {
        vec3 luz = normalize(vec3(0.6, 0.8, 0.5));
        float dif = max(0.0, dot(vNormal, luz));
        float rim = pow(1.0 - max(0.0, abs(vNormal.z)), 2.5);
        vec3 osc = vec3(0.08, 0.08, 0.09) + vec3(0.16, 0.15, 0.14) * dif + vec3(0.88, 0.35, 0.17) * rim * 0.7;
        vec3 cla = vec3(0.14, 0.14, 0.15) + vec3(0.24, 0.22, 0.20) * dif + vec3(0.79, 0.26, 0.09) * rim * 0.5;
        gl_FragColor = vec4(mix(osc, cla, dia), 1.0);
      }`
  });
  const nucleo = new T.Mesh(geoNucleo, matNucleo);
  nucleo.position.y = 10.6;
  escena.add(nucleo);

  // Punto luminoso REC en el núcleo óptico
  const geoRec = new T.CircleGeometry(0.95, 28);
  const matRec = new T.ShaderMaterial({
    uniforms: { tiempo },
    vertexShader: verticePlano,
    fragmentShader: `
      varying vec2 vUv;
      uniform float tiempo;
      void main() {
        float d = length(vUv - 0.5) * 2.0;
        float pulso = 0.72 + 0.28 * sin(tiempo * 2.6);
        float centro = 1.0 - smoothstep(0.0, 0.55, d);
        float halo = (1.0 - smoothstep(0.2, 1.0, d)) * 0.55;
        gl_FragColor = vec4(vec3(0.96, 0.38, 0.18), (centro + halo) * pulso);
      }`,
    transparent: true,
    side: T.DoubleSide,
    depthWrite: false
  });
  const rec = new T.Mesh(geoRec, matRec);
  rec.position.set(0, 10.6, 2.75);
  escena.add(rec);

  // Aristas metálicas del visor alrededor del núcleo
  const crearMarcoWire = (w, h, color) => {
    const hw = w / 2, hh = h / 2;
    const pts = [
      -hw, -hh, 0, hw, -hh, 0,
      hw, -hh, 0, hw, hh, 0,
      hw, hh, 0, -hw, hh, 0,
      -hw, hh, 0, -hw, -hh, 0
    ];
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(pts, 3));
    return new T.LineSegments(g, new T.LineBasicMaterial({ color, transparent: true, opacity: 0.48 }));
  };
  const visorCentral = crearMarcoWire(22, 13, 0xe05a2b);
  visorCentral.position.set(0, 10.6, 0);
  escena.add(visorCentral);

  /* ---------- 3. Haces volumétricos de tungsteno ---------- */
  const matHaz = new T.ShaderMaterial({
    uniforms: { dia },
    vertexShader: verticePlano,
    fragmentShader: `
      varying vec2 vUv;
      uniform float dia;
      void main() {
        float x = abs(vUv.x - 0.5) * 2.0;
        float ancho = mix(0.18, 0.92, 1.0 - vUv.y);
        float ray = 1.0 - smoothstep(0.0, ancho, x);
        float caida = smoothstep(0.0, 0.25, vUv.y) * (1.0 - smoothstep(0.45, 1.0, vUv.y));
        float a = ray * ray * caida * mix(0.17, 0.05, dia);
        gl_FragColor = vec4(vec3(0.95, 0.54, 0.28), a);
      }`,
    transparent: true,
    side: T.DoubleSide,
    blending: T.AdditiveBlending,
    depthWrite: false
  });
  const hazA = new T.Mesh(new T.PlaneGeometry(34, 48), matHaz);
  hazA.position.set(-8, 19, -4);
  hazA.rotation.z = -0.32;
  hazA.rotation.y = 0.28;
  escena.add(hazA);

  const hazB = new T.Mesh(new T.PlaneGeometry(34, 48), matHaz);
  hazB.position.set(-8, 19, -4);
  hazB.rotation.z = -0.32;
  hazB.rotation.y = 1.85;
  escena.add(hazB);

  /* ---------- 4. Monolitos de encuadre audiovisual flotantes ---------- */
  const etiquetas = [
    ['16:9', '4K MÁSTER', 13, 7.6],
    ['9:16', 'REELS', 6.4, 11.2],
    ['2.39:1', 'SCOPE', 14.5, 6.2],
    ['24 FPS', 'CINE', 10.6, 6.6],
    ['1:1', 'FEED', 7.8, 7.8],
    ['4K RAW', 'COLOR', 11.4, 6.8],
    ['9:16', 'TIKTOK', 6.0, 10.4],
    ['STEREO', 'SONIDO', 10.4, 6.4]
  ];

  const monolitos = [];
  etiquetas.forEach(([ratio, sub, w, h], i) => {
    const texPanel = textura(384, 240, (g, cw, ch) => {
      g.fillStyle = '#141416';
      g.fillRect(0, 0, cw, ch);
      g.strokeStyle = 'rgba(244, 241, 234, 0.24)';
      g.lineWidth = 4;
      g.strokeRect(10, 10, cw - 20, ch - 20);
      // Esquineras de encuadre
      g.strokeStyle = '#e05a2b';
      g.lineWidth = 5;
      const m = 28;
      g.beginPath();
      g.moveTo(22, 22 + m); g.lineTo(22, 22); g.lineTo(22 + m, 22);
      g.moveTo(cw - 22 - m, 22); g.lineTo(cw - 22, 22); g.lineTo(cw - 22, 22 + m);
      g.moveTo(22, ch - 22 - m); g.lineTo(22, ch - 22); g.lineTo(22 + m, ch - 22);
      g.moveTo(cw - 22 - m, ch - 22); g.lineTo(cw - 22, ch - 22); g.lineTo(cw - 22, ch - 22 - m);
      g.stroke();

      g.fillStyle = '#f4f1ea';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.font = '700 44px "JetBrains Mono", monospace';
      g.fillText(ratio, cw / 2, ch / 2 - 14);
      g.fillStyle = 'rgba(244, 241, 234, 0.56)';
      g.font = '600 22px "JetBrains Mono", monospace';
      g.fillText(sub, cw / 2, ch / 2 + 32);
    });

    const ang = (i / etiquetas.length) * Math.PI * 2 + 0.35;
    const rad = 28 + (i % 2) * 8.5;
    const baseY = 7.5 + (i % 3) * 5.2;

    const geoM = new T.BoxGeometry(w, h, 0.55);
    const matM = new T.MeshBasicMaterial({ map: texPanel, transparent: true, opacity: 0.78 });
    const slab = new T.Mesh(geoM, matM);
    slab.position.set(Math.cos(ang) * rad, baseY, Math.sin(ang) * rad);
    slab.lookAt(0, baseY * 0.85, 0);
    slab.userData = { ang, rad, baseY, fase: i * 0.85, mat: matM };
    escena.add(slab);

    const guia = crearMarcoWire(w + 1.1, h + 1.1, 0xf08c4b);
    guia.position.z = 0.32;
    slab.add(guia);

    monolitos.push(slab);
  });

  /* ---------- 5. Partículas de polvo en suspensión ---------- */
  const nPart = movil ? 80 : 180;
  const pArr = new Float32Array(nPart * 3);
  for (let i = 0; i < nPart; i++) {
    const r = 10 + Math.random() * 52;
    const a = Math.random() * Math.PI * 2;
    pArr[i * 3] = Math.cos(a) * r;
    pArr[i * 3 + 1] = Math.random() * 34 + 1;
    pArr[i * 3 + 2] = Math.sin(a) * r;
  }
  const geoPolvo = new T.BufferGeometry();
  geoPolvo.setAttribute('position', new T.BufferAttribute(pArr, 3));
  const matPolvo = new T.ShaderMaterial({
    uniforms: { tiempo, dia },
    vertexShader: `
      uniform float tiempo;
      varying float vBrillo;
      void main() {
        vec3 pos = position;
        pos.y += sin(tiempo * 0.35 + pos.x * 0.14) * 1.3;
        pos.x += cos(tiempo * 0.22 + pos.z * 0.11) * 0.8;
        vec4 mv = modelViewMatrix * vec4(pos, 1.0);
        gl_PointSize = clamp(95.0 / max(1.0, -mv.z), 1.4, 5.2);
        vBrillo = 0.35 + 0.65 * sin(tiempo * 0.9 + position.x * 0.5 + position.z * 0.3);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      uniform float dia;
      varying float vBrillo;
      void main() {
        float d = length(gl_PointCoord - 0.5) * 2.0;
        if (d > 1.0) discard;
        float a = (1.0 - d * d) * vBrillo * mix(0.55, 0.28, dia);
        vec3 col = mix(vec3(0.95, 0.62, 0.40), vec3(0.72, 0.25, 0.10), dia);
        gl_FragColor = vec4(col, a);
      }`,
    transparent: true,
    depthWrite: false,
    blending: T.NormalBlending
  });
  escena.add(new T.Points(geoPolvo, matPolvo));

  /* ---------- API de actualización ---------- */
  function iluminar(esClaro) {
    dia.value = esClaro ? 1 : 0;
    monolitos.forEach(m => {
      m.userData.mat.opacity = esClaro ? 0.52 : 0.78;
    });
    matHaz.uniforms.dia.value = dia.value;
    matSuelo.uniforms.dia.value = dia.value;
    matNucleo.uniforms.dia.value = dia.value;
    matPolvo.uniforms.dia.value = dia.value;
  }

  function actualizar(t, px = 0, py = 0) {
    puntero.value.set(px, py, 0);
    // Anillos ópticos contrarrotatorios
    for (const a of anillos) {
      a.rotation.z = t * a.userData.vel + px * 0.35;
      a.rotation.x = a.userData.baseRotX + py * 0.14;
      a.position.y = a.userData.baseY + Math.sin(t * 0.7 + a.userData.vel * 10) * 0.35;
    }
    // Núcleo central con leve giro continuo + inclinación al puntero
    nucleo.rotation.y = t * 0.28 + px * 0.45;
    nucleo.rotation.x = Math.sin(t * 0.42) * 0.16 - py * 0.25;
    rec.position.set(
      Math.sin(nucleo.rotation.y) * 2.8,
      10.6,
      Math.cos(nucleo.rotation.y) * 2.8
    );
    rec.lookAt(
      Math.sin(nucleo.rotation.y) * 12,
      10.6,
      Math.cos(nucleo.rotation.y) * 12
    );
    visorCentral.rotation.y = px * 0.22;
    visorCentral.rotation.x = -py * 0.12;

    // Monolitos con respiración sutil
    for (const m of monolitos) {
      const { baseY, fase, ang, rad } = m.userData;
      const a = ang + t * 0.018;
      m.position.x = Math.cos(a) * rad;
      m.position.z = Math.sin(a) * rad;
      m.position.y = baseY + Math.sin(t * 0.65 + fase) * 0.85;
      m.lookAt(0, m.position.y * 0.85, 0);
    }
  }

  return { iluminar, actualizar };
}
