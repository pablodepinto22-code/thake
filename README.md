# Thake Studio · Nueva web (sin build · ES Modules + 3D)

Web corporativa y portfolio interactivo de **Thake Studio** (estudio audiovisual en Madrid), construida con la misma arquitectura modular sin compilación que Superliga Alegría: **HTML, CSS, ES Modules nativos, Three.js y GSAP**.

Pensada para rediseños ágiles y evolución continua del apartado 3D sin romper los datos ni la lógica de negocio.

## Estructura

- `web/`: carpeta publicable tal cual en Cloudflare Pages (guía detallada en [`web/LEEME.md`](./web/LEEME.md)).
- `scripts/grafo-modulos.mjs`: calcula los módulos de inicio para `<link rel="modulepreload">`.
- `scripts/versionar-web.mjs`: añade `?v=` a módulos/estilos y renombra la caché del service worker al publicar.
- `tests/`: tests unitarios con `node:test` (lógica pura, cámara 3D, precarga y versionado).
- `.github/workflows/deploy-pages.yml`: CI con lint, tests, despliegue automático en **GitHub Pages** (`https://pablodepinto22-code.github.io/thake/`) y despliegue opcional en Cloudflare Pages si están configurados `CLOUDFLARE_API_TOKEN` y `CLOUDFLARE_ACCOUNT_ID`.

## Comprobar en local

```bash
npm run lint && npm test
python3 -m http.server 4173 --directory web
```

Abre `http://localhost:4173/`. Para probar el modo sin 3D añade `?3d=0`, o `?3d=1` para forzarlo.
