/* =========================================================
   INTEGRANTES — integrantes.js (solo integrantes.html)
   Requiere: global.js cargado antes (usa PR.$, PR.$$, PR.REDUCE, PR.FINE,
   PR.hasGSAP), más GSAP + ScrollTrigger.
   ========================================================= */
(() => {
  'use strict';
  const PR = window.PR;
  // Si no cargó GSAP, esta página no tiene las animaciones que necesita:
  // se corta acá la ejecución del resto del archivo. Reutilizamos
  // PR.hasGSAP (ya calculado en global.js).
  if (!PR || !PR.hasGSAP) return;

  // $, $$, REDUCE y FINE NO se vuelven a declarar acá: ya están armados
  // una sola vez en global.js y se reutilizan desde PR, así no se repite
  // el mismo código en los dos archivos.
  const $ = PR.$;
  const $$ = PR.$$;
  const REDUCE = PR.REDUCE;
  const FINE = PR.FINE;

  /* ---------- Foto de perfil: se descubre de arriba hacia abajo ---------- */
  // destapar() anima una foto (o varias, si "foto" es una colección) para
  // que se vaya revelando de arriba hacia abajo mediante un recorte
  // (clipPath) que achica su margen superior de 100% a 0%.
  //
  // El segundo parámetro es opcional: cuando se llama desde la primera
  // solapa, se le agrega además una condición de ScrollTrigger para que la
  // animación arranque recién cuando la foto entra en pantalla. En clase
  // no se vieron los parámetros con valor por defecto (foto, extra = {})
  // ni el operador de propagación de objetos (...extra), así que acá se
  // resuelve armando el objeto de opciones a mano y agregándole la
  // condición de scroll sólo si se la indicó.
  function destapar(foto, configScrollTrigger) {
    const opciones = {
      clipPath: 'inset(0 0 0% 0)',
      duration: 1.6,
      ease: 'power3.inOut',
      clearProps: 'clipPath'
    };
    if (configScrollTrigger !== undefined) {
      opciones.scrollTrigger = configScrollTrigger;
    }
    return gsap.fromTo(foto, { clipPath: 'inset(0 0 100% 0)' }, opciones);
  }

  if (!REDUCE) {
    /* Primera solapa: al entrar en pantalla */
    const primera = $('.tab-pane.active .int-foto');
    if (primera) {
      destapar(primera, { trigger: primera, start: 'top 85%', toggleActions: 'play none none none' });
    }

    /* Resto de solapas: al mostrarse */
    // getAttribute('data-bs-target') en vez de .dataset.bsTarget: en clase
    // no se vio la propiedad .dataset, así que se usa el método
    // getAttribute(), que sí hace exactamente lo mismo: leer el valor de
    // un atributo del HTML.
    $$('[data-tabs] [data-bs-toggle="tab"]').forEach(btn => {
      btn.addEventListener('shown.bs.tab', () => {
        destapar($$('.int-foto', $(btn.getAttribute('data-bs-target'))));
      });
    });
  }

  /* ---------- Formación clásica: la fila apuntada queda, las demás se apagan ---------- */
  // Sólo con mouse de precisión: al pasar el mouse sobre una fila de la
  // lista de integrantes, esa fila queda totalmente visible y su título
  // se corre un poco a la derecha; las demás filas se atenúan. Al sacar el
  // mouse de la lista completa, todas vuelven a su estado normal.
  if (FINE && !REDUCE) {
    $$('.int-lista').forEach(lista => {
      const filas = $$('.int-fila', lista);
      const enfocar = activa => filas.forEach(f => {
        gsap.to(f, { opacity: !activa || f === activa ? 1 : .3, duration: .8, ease: 'power2.out', overwrite: 'auto' });
        gsap.to($('.t-h3', f), { x: f === activa ? 24 : 0, duration: 1, overwrite: 'auto' });
      });
      filas.forEach(f => f.addEventListener('pointerenter', () => enfocar(f)));
      lista.addEventListener('pointerleave', () => enfocar(null));
    });
  }
})();