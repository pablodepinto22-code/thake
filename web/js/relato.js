/* ==========================================================================
   PORTADA (web/js/relato.js)
   Cortinilla breve de apertura (menos de un segundo, una vez por sesión).
   ========================================================================== */

const raiz = document.documentElement;

function entrada() {
  if (!raiz.classList.contains('con-intro')) return;
  try { sessionStorage.setItem('thake-intro', '1'); } catch { /* sin almacenamiento */ }
  setTimeout(() => raiz.classList.remove('con-intro'), 900);
}

entrada();
