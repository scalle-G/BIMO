/* =========================================================================
   TRANSICIÓN ENTRE PÁGINAS
   Al pulsar un enlace a otra página del sitio, la página actual se funde
   y luego se navega. La página de destino entra con su propia animación
   (clase "entrada" en <body>, ver styles.css).
   ========================================================================= */
(function () {
  const SALIDA_MS = 320;
  const reducir = window.matchMedia('(prefers-reduced-motion: reduce)');

  document.addEventListener('click', e => {
    // Respeta clics ya gestionados (p. ej. las tarjetas laterales del carrusel) y abrir en otra pestaña
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const enlace = e.target.closest('a[href]');
    if (!enlace || enlace.target === '_blank' || reducir.matches) return;
    const destino = new URL(enlace.href, location.href);
    // Solo páginas del mismo sitio; los saltos dentro de la misma página no se animan
    if (destino.origin !== location.origin || destino.pathname === location.pathname) return;

    e.preventDefault();
    document.body.classList.add('saliendo');
    setTimeout(() => { location.href = destino.href; }, SALIDA_MS);
  });

  // Al volver con "Atrás", el navegador puede restaurar la página ya fundida
  window.addEventListener('pageshow', () => document.body.classList.remove('saliendo'));
})();
