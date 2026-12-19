/* ==========================================================================
   ESCENA 3D DE PROYECCIÓN · THAKE STUDIO (web/js/escena-estudio.js)
   6 pantallas flotantes con fotogramas reales enmarcados en 35mm orbitando
   un conjunto óptico central de precisión, haces de tungsteno, ciclorama
   calibrado y polvo en suspensión. Solo usa exports de three-hud.min.js.
   ========================================================================== */

const PANTALLAS_3D = [
  { img: './img/velada-backstage.jpg', code: '01A · 2.39:1', titulo: 'LA VELADA', w: 18, h: 10.2 },
  { img: './img/motion-escultura.jpg', code: '02A · 16:9',   titulo: 'SPOTAHOME', w: 15.5, h: 9.2 },
  { img: './img/redes-vertical.jpg',   code: '03A · 9:16',   titulo: 'PEREIRA × LG', w: 8.6, h: 12.6 },
  { img: './img/spot-padel.jpg',       code: '04A · 16:9',   titulo: 'PÁDEL MADRID', w: 14.8, h: 9.2 },
  { img: './img/fotografia-editorial.jpg', code: '05A · 4:3', titulo: 'EDITORIAL', w: 12.6, h: 9.6 },
  { img: './img/produccion-set.jpg',   code: '06A · 16:9',   titulo: 'PLATÓ 01', w: 16.5, h: 9.6 }
];

export function vestirEstudio(T, escena, tiempo, movil) {
  const dia = { value: 0 };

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

  /* ---------- 1. Suelo de plató / ciclorama ---------- */
  const mapaSuelo = textura(movil ? 1024 : 1536, movil ? 1024 : 1536, (g, w, h) => {
    g.fillStyle = '#070708';
    g.fillRect(0, 0, w, h);
    g.save();
    g.translate(w / 2, h / 2);
    g.scale(w / 140, h / 140);

    g.strokeStyle = 'rgba(242, 239, 233, 0.14)';
    g.lineWidth = 0.22;
    for (const r of [16, 30, 44, 60]) {
      g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.stroke();
    }

    g.strokeStyle = 'rgba(242, 239, 233, 0.08)';
    g.lineWidth = 0.16;
    g.beginPath();
    g.moveTo(-66, 0); g.lineTo(66, 0);
    g.moveTo(0, -66); g.lineTo(0, 66);
    g.stroke();

    // Marcas T de gaffer tape en bermellón
    g.strokeStyle = 'rgba(255, 77, 36, 0.72)';
    g.lineWidth = 0.42;
    const tMark = (x, z, a) => {
      g.save(); g.translate(x, z); g.rotate(a);
      g.beginPath(); g.moveTo(-2.4, 0); g.lineTo(2.4, 0); g.moveTo(0, 0); g.lineTo(0, 3); g.stroke();
      g.restore();
    };
    tMark(0, 30, 0); tMark(21, 21, -Math.PI / 4); tMark(-21, 21, Math.PI / 4); tMark(0, -30, Math.PI);

    g.strokeStyle = 'rgba(242, 239, 233, 0.18)';
    g.lineWidth = 0.16;
    for (let i = 0; i < 72; i++) {
      const a = (i / 72) * Math.PI * 2;
      const r0 = i % 6 === 0 ? 41.2 : 43.0;
      g.beginPath();
      g.moveTo(Math.cos(a) * r0, Math.sin(a) * r0);
      g.lineTo(Math.cos(a) * 44.3, Math.sin(a) * 44.3);
      g.stroke();
    }
    g.restore();
  });

  const matSuelo = new T.ShaderMaterial({
    uniforms: { mapa: { value: mapaSuelo }, dia },
    vertexShader: verticePlano,
    fragmentShader: `
      varying vec2 vUv;
      varying vec3 vPos;
      uniform sampler2D mapa;
      uniform float dia;
      void main() {
        vec3 tex = texture2D(mapa, vUv).rgb;
        float dist = length(vPos.xz) / 76.0;
        float foco = exp(-dist * dist * 2.1);
        vec3 trazo = max(vec3(0.0), tex - vec3(0.04));
        float esRojo = smoothstep(0.08, 0.35, trazo.r - trazo.b);
        vec3 osc = vec3(0.027, 0.027, 0.031) + trazo * (0.9 + 0.5 * foco) + vec3(0.28, 0.09, 0.03) * exp(-dist * dist * 5.0) * 0.22;
        vec3 tintaCla = mix(vec3(0.14, 0.13, 0.12), vec3(0.83, 0.22, 0.08), esRojo);
        float intens = clamp(length(trazo) * 2.8, 0.0, 1.0);
        vec3 cla = mix(vec3(0.937, 0.925, 0.898), tintaCla, intens * 0.72 * (0.35 + 0.65 * foco));
        float alfa = 1.0 - smoothstep(0.64, 1.0, dist);
        gl_FragColor = vec4(mix(osc, cla, dia), alfa);
      }`,
    transparent: true,
    depthWrite: false
  });
  const suelo = new T.Mesh(new T.PlaneGeometry(168, 168).rotateX(-Math.PI / 2), matSuelo);
  suelo.position.y = -0.5;
  escena.add(suelo);

  /* ---------- 2. Conjunto óptico central ---------- */
  const texAnillo = textura(512, 512, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    g.save();
    g.translate(w / 2, h / 2);
    g.strokeStyle = 'rgba(242, 239, 233, 0.78)';
    g.lineWidth = 2;
    for (let i = 0; i < 64; i++) {
      const a = (i / 64) * Math.PI * 2;
      const r0 = i % 8 === 0 ? 182 : i % 2 === 0 ? 198 : 210;
      g.beginPath();
      g.moveTo(Math.cos(a) * r0, Math.sin(a) * r0);
      g.lineTo(Math.cos(a) * 224, Math.sin(a) * 224);
      g.stroke();
    }
    g.strokeStyle = 'rgba(255, 77, 36, 0.95)';
    g.lineWidth = 4;
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2;
      g.beginPath(); g.arc(0, 0, 236, a - 0.14, a + 0.14); g.stroke();
    }
    g.restore();
  });

  const anillos = [];
  const specs = [
    { r0: 10.6, r1: 11.4, y: 11.5, rotX: Math.PI / 2, vel: 0.08 },
    { r0: 7.4,  r1: 8.3,  y: 13.0, rotX: Math.PI / 2 - 0.34, vel: -0.14 },
    { r0: 4.5,  r1: 5.1,  y: 14.0, rotX: Math.PI / 2 + 0.28, vel: 0.20 }
  ];
  for (const s of specs) {
    const mat = new T.ShaderMaterial({
      uniforms: { mapa: { value: texAnillo }, dia },
      vertexShader: verticePlano,
      fragmentShader: `
        varying vec2 vUv;
        uniform sampler2D mapa;
        uniform float dia;
        void main() {
          vec4 m = texture2D(mapa, vUv);
          float r = length(vUv - 0.5) * 2.0;
          float canto = smoothstep(0.68, 0.99, r);
          vec3 osc = mix(vec3(0.10, 0.10, 0.12), vec3(0.95, 0.93, 0.90), m.a * 0.72) + vec3(1.0, 0.30, 0.14) * canto * 0.5;
          vec3 cla = mix(vec3(0.12, 0.12, 0.14), vec3(0.83, 0.22, 0.08), canto * 0.75 + m.a * 0.25);
          float a = clamp(0.32 + m.a * 0.56 + canto * 0.24, 0.0, 0.92);
          gl_FragColor = vec4(mix(osc, cla, dia), a);
        }`,
      side: T.DoubleSide,
      transparent: true
    });
    const mesh = new T.Mesh(new T.RingGeometry(s.r0, s.r1, 72, 1), mat);
    mesh.position.y = s.y;
    mesh.rotation.x = s.rotX;
    mesh.userData = { vel: s.vel, baseY: s.y, baseRotX: s.rotX };
    escena.add(mesh);
    anillos.push(mesh);
  }

  // Núcleo REC central minimalista
  const matRec = new T.ShaderMaterial({
    uniforms: { tiempo },
    vertexShader: verticePlano,
    fragmentShader: `
      varying vec2 vUv;
      uniform float tiempo;
      void main() {
        float d = length(vUv - 0.5) * 2.0;
        float pulso = 0.78 + 0.22 * sin(tiempo * 2.4);
        float c = 1.0 - smoothstep(0.0, 0.42, d);
        float halo = (1.0 - smoothstep(0.12, 1.0, d)) * 0.55;
        gl_FragColor = vec4(vec3(1.0, 0.30, 0.14), (c + halo) * pulso);
      }`,
    transparent: true,
    side: T.DoubleSide,
    depthWrite: false
  });
  const rec = new T.Mesh(new T.CircleGeometry(2.2, 32), matRec);
  rec.position.y = 12.6;
  escena.add(rec);

  /* ---------- 3. Haces volumétricos de tungsteno ---------- */
  const matHaz = new T.ShaderMaterial({
    uniforms: { dia },
    vertexShader: verticePlano,
    fragmentShader: `
      varying vec2 vUv;
      uniform float dia;
      void main() {
        float x = abs(vUv.x - 0.5) * 2.0;
        float ancho = mix(0.16, 0.96, 1.0 - vUv.y);
        float ray = 1.0 - smoothstep(0.0, ancho, x);
        float caida = smoothstep(0.0, 0.22, vUv.y) * (1.0 - smoothstep(0.45, 1.0, vUv.y));
        float a = ray * ray * caida * mix(0.16, 0.04, dia);
        gl_FragColor = vec4(vec3(1.0, 0.48, 0.24), a);
      }`,
    transparent: true,
    side: T.DoubleSide,
    blending: T.AdditiveBlending,
    depthWrite: false
  });
  const hazA = new T.Mesh(new T.PlaneGeometry(38, 52), matHaz);
  hazA.position.set(-10, 21, -8);
  hazA.rotation.z = -0.34;
  hazA.rotation.y = 0.25;
  escena.add(hazA);

  /* ---------- 4. 6 pantallas 3D con fotogramas reales ---------- */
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
    return new T.LineSegments(g, new T.LineBasicMaterial({ color, transparent: true, opacity: 0.45 }));
  };

  function pintarPlaca(g, cw, ch, info, img = null) {
    g.fillStyle = '#0c0c0e';
    g.fillRect(0, 0, cw, ch);

    const padX = 20;
    const padTop = 18;
    const padBot = 46;
    const iw = cw - padX * 2;
    const ih = ch - padTop - padBot;

    if (img) {
      // Recorte tipo object-fit: cover
      const ir = img.width / Math.max(1, img.height);
      const tr = iw / Math.max(1, ih);
      let sx = 0, sy = 0, sw = img.width, sh = img.height;
      if (ir > tr) {
        sw = img.height * tr;
        sx = (img.width - sw) / 2;
      } else {
        sh = img.width / tr;
        sy = (img.height - sh) / 2;
      }
      g.drawImage(img, sx, sy, sw, sh, padX, padTop, iw, ih);
      // Viñeta sutil
      const grad = g.createLinearGradient(0, padTop, 0, padTop + ih);
      grad.addColorStop(0, 'rgba(7,7,8,0.12)');
      grad.addColorStop(1, 'rgba(7,7,8,0.42)');
      g.fillStyle = grad;
      g.fillRect(padX, padTop, iw, ih);
    } else {
      g.fillStyle = '#141416';
      g.fillRect(padX, padTop, iw, ih);
    }

    // Marcas de encuadre finas
    g.strokeStyle = 'rgba(242, 239, 233, 0.25)';
    g.lineWidth = 2;
    g.strokeRect(padX, padTop, iw, ih);

    // Esquineras bermellón
    g.strokeStyle = '#ff4d24';
    g.lineWidth = 3.5;
    const t = 18;
    g.beginPath();
    g.moveTo(padX, padTop + t); g.lineTo(padX, padTop); g.lineTo(padX + t, padTop);
    g.moveTo(padX + iw - t, padTop); g.lineTo(padX + iw, padTop); g.lineTo(padX + iw, padTop + t);
    g.moveTo(padX, padTop + ih - t); g.lineTo(padX, padTop + ih); g.lineTo(padX + t, padTop + ih);
    g.moveTo(padX + iw - t, padTop + ih); g.lineTo(padX + iw, padTop + ih); g.lineTo(padX + iw, padTop + ih - t);
    g.stroke();

    // Tira inferior tipo hoja de contacto 35mm
    g.fillStyle = '#f2efe9';
    g.font = '700 20px "JetBrains Mono", monospace';
    g.textBaseline = 'middle';
    g.textAlign = 'left';
    g.fillText(info.titulo, padX, ch - padBot / 2);

    g.fillStyle = '#ff7a45';
    g.font = '600 16px "JetBrains Mono", monospace';
    g.textAlign = 'right';
    g.fillText(info.code, cw - padX, ch - padBot / 2);
  }

  const pantallas = [];
  let indiceFoco = -1;

  PANTALLAS_3D.forEach((info, i) => {
    const cw = 512;
    const ch = Math.round(cw * (info.h / info.w));
    const canvas = document.createElement('canvas');
    canvas.width = cw;
    canvas.height = ch;
    const g = canvas.getContext('2d');
    pintarPlaca(g, cw, ch, info, null);

    const tex = new T.CanvasTexture(canvas);
    tex.anisotropy = 4;

    // Cargar fotograma real sin bloquear el primer render
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      pintarPlaca(g, cw, ch, info, img);
      tex.needsUpdate = true;
    };
    img.src = info.img;

    const ang = (i / PANTALLAS_3D.length) * Math.PI * 2 + 0.2;
    const rad = i % 2 === 0 ? 29 : 34;
    const baseY = 10.5 + (i % 3) * 4.8;

    const mat = new T.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0.90, side: T.DoubleSide });
    const mesh = new T.Mesh(new T.BoxGeometry(info.w, info.h, 0.36), mat);
    mesh.position.set(Math.cos(ang) * rad, baseY, Math.sin(ang) * rad);
    mesh.lookAt(0, baseY * 0.85, 0);

    const wire = crearMarcoWire(info.w + 0.9, info.h + 0.9, 0xff4d24);
    wire.position.z = 0.22;
    mesh.add(wire);

    mesh.userData = { ang, rad, baseY, fase: i * 1.1, mat };
    escena.add(mesh);
    pantallas.push(mesh);
  });

  /* ---------- 5. Polvo atmosférico ---------- */
  const nPart = movil ? 70 : 160;
  const pArr = new Float32Array(nPart * 3);
  for (let i = 0; i < nPart; i++) {
    const r = 10 + Math.random() * 54;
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
      varying float vB;
      void main() {
        vec3 p = position;
        p.y += sin(tiempo * 0.32 + p.x * 0.12) * 1.4;
        p.x += cos(tiempo * 0.2 + p.z * 0.1) * 0.9;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_PointSize = clamp(90.0 / max(1.0, -mv.z), 1.4, 4.8);
        vB = 0.3 + 0.7 * sin(tiempo * 0.85 + position.x * 0.4 + position.z * 0.3);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      uniform float dia;
      varying float vB;
      void main() {
        float d = length(gl_PointCoord - 0.5) * 2.0;
        if (d > 1.0) discard;
        float a = (1.0 - d * d) * vB * mix(0.50, 0.22, dia);
        gl_FragColor = vec4(mix(vec3(1.0, 0.52, 0.30), vec3(0.75, 0.22, 0.08), dia), a);
      }`,
    transparent: true,
    depthWrite: false,
    blending: T.NormalBlending
  });
  escena.add(new T.Points(geoPolvo, matPolvo));

  /* ---------- API ---------- */
  function iluminar(esClaro) {
    dia.value = esClaro ? 1 : 0;
    matSuelo.uniforms.dia.value = dia.value;
    matHaz.uniforms.dia.value = dia.value;
    matPolvo.uniforms.dia.value = dia.value;
    for (const p of pantallas) {
      p.userData.mat.opacity = esClaro ? 0.68 : 0.92;
    }
  }

  function enfocar(idx) {
    indiceFoco = Number.isInteger(idx) ? idx % pantallas.length : -1;
  }

  function actualizar(t, px = 0, py = 0) {
    for (const a of anillos) {
      a.rotation.z = t * a.userData.vel + px * 0.32;
      a.rotation.x = a.userData.baseRotX + py * 0.12;
      a.position.y = a.userData.baseY + Math.sin(t * 0.65 + a.userData.vel * 10) * 0.35;
    }
    rec.rotation.y = px * 0.5;

    for (let i = 0; i < pantallas.length; i++) {
      const m = pantallas[i];
      const { baseY, fase, ang, rad } = m.userData;
      const a = ang + t * 0.022;
      const destacado = indiceFoco === i ? 1 : 0;
      const rObj = rad - destacado * 4.5;
      m.position.x = Math.cos(a) * rObj;
      m.position.z = Math.sin(a) * rObj;
      m.position.y = baseY + Math.sin(t * 0.55 + fase) * 0.9 + destacado * 1.4;
      m.lookAt(0, m.position.y * 0.85, 0);
      const escala = 1 + destacado * 0.08;
      m.scale.set(escala, escala, 1);
    }
  }

  return { iluminar, actualizar, enfocar };
}
