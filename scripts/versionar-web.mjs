// Al publicar, pone la versión en las direcciones del código y los estilos
// (./js/app.js → ./js/app.js?v=VERSION) y en el nombre de la caché del service worker.
// Así cada publicación usa archivos «nuevos» para el navegador y evita cachés antiguas.
// Uso: node scripts/versionar-web.mjs web <versión>
import fs from 'node:fs';
import path from 'node:path';

const conV = (ruta, v) => `${ruta}?v=${v}`;

/** Imports relativos de un módulo: estáticos, de efecto y dinámicos con texto fijo. */
export function versionarJs(src, v) {
  return src
    .replace(/(\bfrom\s*)(['"])(\.\.?\/[^'"?#]+\.js)\2/g, (_, a, q, r) => `${a}${q}${conV(r, v)}${q}`)
    .replace(/(^|[;\n]\s*)(import\s*)(['"])(\.\.?\/[^'"?#]+\.js)\3/g, (_, p, a, q, r) => `${p}${a}${q}${conV(r, v)}${q}`)
    .replace(/(\bimport\s*\(\s*)(['"])(\.\.?\/[^'"?#]+\.js)\2(\s*\))/g, (_, a, q, r, c) => `${a}${q}${conV(r, v)}${q}${c}`);
}

/** Scripts, precargas, hojas de estilo e imágenes de la cámara en index.html. */
export function versionarHtml(html, v) {
  return html
    .replace(/((?:src|href)=")(\.\/(?:js|css)\/[^"?#]+\.(?:js|css))(")/g, (_, a, r, c) => `${a}${conV(r, v)}${c}`)
    .replace(/\.\/img\/camara\/[\w-]+\.webp(?=[" ])/g, r => conV(r, v));
}

export function versionarSw(src, v) {
  return src.replace(/^const CACHE = 'thake-[^']*';/m, `const CACHE = 'thake-${v}';`);
}

export function versionarWeb(dir, v) {
  if (!/^[A-Za-z0-9._-]{1,64}$/.test(v)) throw new Error(`Versión no válida: ${v}`);
  const js = path.join(dir, 'js');
  for (const f of fs.readdirSync(js).filter(n => n.endsWith('.js'))) {
    const p = path.join(js, f);
    fs.writeFileSync(p, versionarJs(fs.readFileSync(p, 'utf8'), v));
  }
  const html = path.join(dir, 'index.html');
  fs.writeFileSync(html, versionarHtml(fs.readFileSync(html, 'utf8'), v));
  const sw = path.join(dir, 'sw.js');
  const antes = fs.readFileSync(sw, 'utf8');
  const despues = versionarSw(antes, v);
  if (despues === antes) throw new Error('No se encontró la caché del service worker');
  fs.writeFileSync(sw, despues);
}

if (process.argv[1] && import.meta.url.endsWith(path.basename(process.argv[1]))) {
  const [dir, v] = process.argv.slice(2);
  if (!dir || !v) { console.error('Uso: node scripts/versionar-web.mjs <carpeta> <versión>'); process.exit(1); }
  versionarWeb(dir, v);
  console.log(`Código y estilos con la versión ${v}`);
}
