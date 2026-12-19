// Lista los módulos que la web carga de inicio (imports estáticos desde los <script type="module">
// de index.html), en orden.
// index.html los precarga todos con <link rel="modulepreload"> para que se pidan a la vez y no
// en cadena. Lo comprueba un test.
import fs from 'node:fs';
import path from 'node:path';

const RAIZ = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../web');

export const ENTRADAS = ['js/app.js', 'js/relato.js', 'js/instalar.js'];

export function modulosDeInicio(entradas = ENTRADAS) {
  const vistos = new Set();
  const visitar = rel => {
    if (vistos.has(rel)) return;
    vistos.add(rel);
    const src = fs.readFileSync(path.join(RAIZ, rel), 'utf8');
    const re = /^\s*(?:import|export)\s[^'"]*?from\s*['"](\.[^'"]+)['"]|^\s*import\s*['"](\.[^'"]+)['"]/gm;
    for (const m of src.matchAll(re)) {
      const dest = path.posix.normalize(path.posix.join(path.posix.dirname(rel), m[1] || m[2]));
      visitar(dest);
    }
  };
  for (const e of entradas) visitar(e);
  return [...vistos];
}

if (process.argv[1] && import.meta.url.endsWith(path.basename(process.argv[1]))) {
  for (const m of modulosDeInicio()) console.log(`  <link rel="modulepreload" href="./${m}">`);
}
