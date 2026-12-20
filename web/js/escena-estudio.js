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
    varying vec3 vWorldPos, vLocal;
    void main() {
      vLocal = position;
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

  // Una sola textura de grano para todas las piezas. Las dos primeras
  // componentes inclinan la normal y la tercera varía el acabado. Los niveles
  // mip de CanvasTexture filtran el relieve al alejarse del objetivo.
  const relieve = textura(256, 256, (g, w, h) => {
    const pixeles = g.createImageData(w, h);
    let semilla = 35;
    for (let i = 0; i < pixeles.data.length; i += 4) {
      semilla = (Math.imul(1664525, semilla) + 1013904223) >>> 0;
      pixeles.data[i] = (semilla >>> 8) & 255;
      pixeles.data[i + 1] = (semilla >>> 16) & 255;
      pixeles.data[i + 2] = semilla >>> 24;
      pixeles.data[i + 3] = 255;
    }
    g.putImageData(pixeles, 0, 0);
  });
  // RepeatWrapping no se exporta en la versión reducida de Three.
  relieve.wrapS = relieve.wrapT = 1000;

  const material = (brillo, {
    rugosidad = 0.45, tinte = [1, 1, 1], mapa = null, torneado = false, boton = false
  } = {}) =>
    new T.ShaderMaterial({
      uniforms: {
        brillo: { value: brillo },
        rugosidad: { value: rugosidad },
        torneado: { value: torneado },
        boton: { value: boton },
        relieve: { value: relieve },
        tinte: { value: tinte },
        rotulo: { value: mapa },
        marcado: { value: Boolean(mapa) },
        dia,
        uPulso
      },
      vertexShader: vertBase,
      fragmentShader: `
      uniform float brillo, rugosidad, dia, uPulso;
      uniform vec3 tinte;
      uniform bool marcado, torneado, boton;
      uniform sampler2D rotulo, relieve;
      varying vec2 vUv;
      varying vec3 vNormal, vWorldPos, vLocal;
      void main() {
        // Proyección oblicua local. El grano gira con la pieza, incluso en el anillo de foco.
        vec2 uv = vLocal.xy + vLocal.z * vec2(.71,-.82);
        bool frontal = abs(vNormal.z)>.99;
        uv *= mix(.42,.12,rugosidad);
        if(torneado && !frontal) uv = vec2(vUv.x*10., vLocal.z*.31);
        vec3 grano = texture2D(relieve, uv).rgb - .5;
        vec3 n = normalize(vNormal);
        vec3 v = normalize(cameraPosition - vWorldPos);
        vec3 micro = vec3(grano.xy, grano.x-grano.y);
        n = normalize(n + micro * (.022 + .13*rugosidad));
        // El bisel de los pulsadores y del dial recoge una línea de luz.
        float borde = 0.;
        if(boton) {
          vec2 tapa = vUv*2.-1.;
          borde = smoothstep(.72,1.,length(tapa)) * step(.99,abs(vNormal.x));
          n = normalize(n + vec3(0.,tapa.y,-tapa.x)*borde);
        }
        vec3 r = reflect(-v,n);
        float fresnel = pow(1.0 - abs(dot(n,v)), 3.0);
        float lateral = smoothstep(-6., 6., vWorldPos.x);
        float arriba = smoothstep(5., 18., vWorldPos.y);
        float clave = max(dot(n,normalize(vec3(-.25,.78,.34))),0.);
        float satinado = 1.-rugosidad;
        float luz = .031 + .031*arriba + .044*clave + .049*arriba*clave;
        luz += .12*pow(max(r.y,0.),6.) + .42*pow(max(dot(r,normalize(vec3(-1.,1.,.04))),0.),14.);
        luz += .11*pow(max(-r.y,0.),6.);
        luz += .28*pow(max(dot(r,normalize(vec3(.25,1.,-.43))),0.),30.);
        luz += fresnel*(.08+.43*arriba);
        luz += .058*arriba*max(n.x,0.) + .085*borde;
        // Tiras de luz del plató. La goma difunde el reflejo, los biseles lo concentran.
        float ancho = .038+.24*rugosidad;
        float tira = 1.-smoothstep(.028,.028+ancho,abs(r.y-.58));
        float lateralFrio = 1.-smoothstep(.012,.012+ancho,abs(r.x+.71));
        luz += satinado * (.44*tira + .27*lateralFrio) * smoothstep(-.8,.42,r.z);
        vec3 color = tinte * brillo * (luz*vec3(.86,.93,1.) + .025*dia);
        vec3 contra = normalize(vec3(0.32,0.21,-1.0));
        float lado = max(dot(contra,n),0.);
        float roja = (.03+.16*lateral)*pow(lado,3.)+.72*pow(max(dot(r,contra),0.),22.);
        roja += lateral * fresnel * (.54+arriba) + .13*pow(max(r.x,0.),32.);
        color += vec3(1.,.19,.045) * roja * (.48+.35*brillo) * (.95+uPulso) * (.46+.63*satinado);
        color *= 1. + grano.b*(.18+.46*rugosidad);
        if(torneado) {
          // Surcos del torno concéntricos en el frontal y paralelos en el barril.
          // Se atenúan antes de que su frecuencia supere la resolución de pantalla.
          float radio = length(vLocal.xy);
          float fase = (frontal ? radio : vLocal.z)*13.;
          float surco = sin(fase*6.2831853) * (1.-smoothstep(.18,.5,fwidth(fase)));
          float junta = min(vUv.y,1.-vUv.y);
          color *= 1. + .14*surco;
          if(frontal) {
            vec2 radial = vLocal.xy / max(.001,radio);
            float reflejo = pow(abs(dot(radial,normalize(vec2(-.55,.83)+v.xy*.4))),6.);
            color += vec3(.08,.09,.11)*reflejo*(1.+.21*surco);
            color *= .55+.45*smoothstep(4.21,4.42,radio);
          } else {
            color *= .54+.46*smoothstep(0.,.09,junta);
            color += vec3(.084,.092,.1)*(1.-smoothstep(.0,.018,abs(junta-.033)));
          }
        }
        // Suavizar las altas luces sobre la placa superior y los cromados.
        vec3 pico = max(color-.68,0.);
        color = min(color,vec3(.68)) + pico / (1.+3.2*pico);
        if(marcado) {
          vec4 t = texture2D(rotulo, vUv);
          color = mix(color, t.rgb * (.62 + .24*arriba + luz), t.a);
          if(!torneado) {
            // Reflejo bajo el cristal de la pantalla lateral.
            float reflejoLCD = smoothstep(.33,1.3,vUv.y+.42*vUv.x+v.z*.24);
            color += vec3(.068,.081,.105)*reflejoLCD;
          }
        }
        gl_FragColor = vec4(color,1.);
      }`,
      side: T.DoubleSide
    });
  const matAnodizado = material(0.88);
  const matNegroMate = material(0.48, { rugosidad: 0.78 });
  const matGoma = material(0.67, { rugosidad: 0.93 });
  const matCromo = material(2.4, { rugosidad: 0.12 });
  const matCanto = material(1.38, { rugosidad: 0.26 });
  const matBoton = material(1.46, { rugosidad: 0.33, boton: true });
  const matDial = material(0.74, { rugosidad: 0.79, boton: true });
  const matRec = material(3.2, { tinte: [2.4, 0.39, 0.09], rugosidad: 0.28, boton: true });
  const matBarril = material(0.91, { rugosidad: 0.34, torneado: true });
  const matRojo = material(4, { tinte: [2.4, 0.39, 0.09], rugosidad: 0.28 });
  const negro = new T.MeshBasicMaterial({ color: 0x040405 });
  const encendido = new T.ShaderMaterial({
    vertexShader: vertBase,
    fragmentShader: `
      varying vec3 vNormal, vLocal;
      void main() {
        vec2 p = vLocal.xy/.35;
        float centro = 1.-smoothstep(.72,1.,length(p));
        float luz = 1.-smoothstep(0.,.75,length(p-vec2(-.3,.5)));
        vec3 led = mix(vec3(.58,.068,.018),vec3(1.,.28,.074),centro);
        led += vec3(.2,.25,.18)*luz;
        gl_FragColor = vec4(led*(.48+.52*abs(vNormal.z)),1.);
      }`
  });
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
    caja(11.5, 0.17, 12, 0, s * 5.53, -4.88, matAnodizado);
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
  agregar(new T.PlaneGeometry(5.61, 4.98), material(0.8, { mapa: pantalla }), 6.2, 1.45, -2.64).rotation.y = Math.PI / 2;
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 2; j++) {
      cilindro(0.39, 0.25, 6.18, -2 - j * 1.27, -0.32 - i * 1.12, i + j === 0 ? matRec : matBoton).rotation.y =
        Math.PI / 2;
    }
  }
  cilindro(1.16, 0.5, 6.21, -2.7, -4.63, matCanto, 48).rotation.y = Math.PI / 2;
  cilindro(0.94, 0.58, 6.25, -2.7, -4.63, matDial, 48).rotation.y = Math.PI / 2;
  for (const z of [0.61, -5.84]) for (const y of [-4.26, 4.35]) tornillo(6.11, y, z, true);
  // Asa de magnesio con inserto de goma y roscas para accesorios.
  caja(3.2, 0.65, 9.7, 0, 5.94, -4.4, matAnodizado);
  caja(2.4, 3.45, 1.66, 0, 7.72, -0.92, matAnodizado, 0.28).rotation.x = -0.24;
  caja(2.1, 3.4, 1.32, 0, 7.66, -8.13, matNegroMate, 0.2).rotation.x = 0.17;
  caja(2.33, 1.03, 14.2, 0, 9.57, -4.71, matCanto, 0.32);
  caja(2.41, 0.4, 14.15, 0, 9.99, -4.71, matNegroMate);
  caja(2.18, 0.52, 6.54, 0, 8.94, -4.49, matGoma);
  for (let i = 0; i < 13; i++) {
    const z = 1.24 - i;
    cilindro(0.24, 0.08, 0, 10.18, z, negro).rotation.x = Math.PI / 2;
    cilindro(0.23, 0.05, 1.16, 9.57, z, negro).rotation.y = Math.PI / 2;
  }
  // Tally y botón de grabación.
  caja(1.6, 0.68, 0.26, 0, 9.57, 2.43, matNegroMate);
  caja(1.12, 0.25, 0.13, 0, 9.57, 2.6, new T.MeshBasicMaterial({ color: 0xff4b20 }));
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
    agregar(g, matGoma, 0, 0, z - d * 0.5, grupo);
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
    return material(0.85, { mapa, torneado: true });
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
  anillo(5.43, 14.01, 1.34, matBarril);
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
  const frontal = aro(4.22, 5.1, 14.36, material(0.82, { mapa: placa, torneado: true }));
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
      float panel(vec2 p, vec2 centro, vec2 semiEjes, float borde) {
        vec2 d = abs(p-centro)-semiEjes;
        return 1.-smoothstep(-borde,borde,max(d.x,d.y));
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
        // El baño óptico cambia de tono según la incidencia sobre la lente convexa.
        vec3 normal = normalize(vec3(p*.56,1.-r*r*.16));
        vec3 vista = normalize(cameraPosition-vWorldPos);
        float incidencia = 1.-max(0.,dot(normal,vista));
        c += mix(vec3(.16,.06,.32),vec3(.05,.46,.54),smoothstep(.1,.55,incidencia))
             * incidencia * (.29+.47*r);
        c += azul*(.075+.13*q.y)*halo(r-.76,.22);
        c += vec3(.23,.18,.38)*halo(d-.56,.14)*.26;
        c += vec3(.56,.19,.04)*halo(r-.91,.06)*smoothstep(.2,.8,p.x-p.y*.6);
        for(int i=1;i<=5;i++) {
          float f=float(i);
          float dist = length(p+v*.08*(6.-f));
          float banda=.18+.127*f;
          float intensidad = .35+.65*abs(dot(p, vec2(-.55,.83)));
          c+=mix(azul,rojo,f*.18)*intensidad*(.14*halo(dist-banda,.007)+.042*halo(dist-banda,.025));
        }
        // Las ventanas del plató se curvan en el vidrio. Cada cara interna
        // devuelve una imagen más pequeña, con un desplazamiento distinto.
        vec2 a=q-vec2(.11*sin(tiempo*.4),0.);
        a.y += .39*a.x*a.x;
        a.x *= 1.+.26*a.y;
        float ventana=panel(a,vec2(-.27,.72),vec2(.53,.113),.034);
        c+=vec3(.45,.66,1.)*ventana*(.16+.63*abs(a.x));
        c+=azul*reflejo(a,vec2(-.22,.62),vec2(.59,.32),.75)*.37;
        c+=vec3(.58,.88,1.)*panel(a,vec2(-.45,.573),vec2(.29,.012),.013)*.84;
        c+=vec3(.67,.84,1.)*panel(a,vec2(-.48,.61),vec2(.26,.005),.007)*.62;
        vec2 b = vec2(q.x,q.y-.38*q.x*q.x);
        c+=rojo*panel(b,vec2(.38,-.57),vec2(.34,.079),.044)*(.92-.65*b.x);
        c+=vec3(1.,.67,.31)*panel(b,vec2(.51,-.482),vec2(.22,.015),.013);
        c+=rojo*halo(length(q-vec2(.42,-.33)),.26)*.45;
        c+=vec3(.4,.26,.88)*reflejo(q,vec2(-.22,.13),vec2(.089,.035),.33);
        c+=vec3(.13,.64,.59)*reflejo(q,vec2(.13,-.11),vec2(.055,.027),.26);
        c+=vec3(.81,.94,1.)*halo(length(q-vec2(-.095,.08)),.026);
        c+=vec3(.32,.68,.96)*halo(r-.951,.006)*smoothstep(.2,.95,p.y-p.x);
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
