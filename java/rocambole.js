//* =========================================================
   PATRICIO REY — rocambole.js (SOLO rocambole.html)
   Modal con el detalle de cada tapa de disco + máquina de escribir que
   se queda escrita al entrar en pantalla (variante propia de esta
   página, distinta de la de loop infinito que usan las demás).
   Requiere: global.js cargado antes (usa PR.REDUCE).
   ========================================================= */
(() => {
  'use strict';
  const PR = window.PR;
  // Si por algún motivo global.js no llegó a cargar, PR no existe: nos
  // quedamos sin $$ ni REDUCE para reutilizar, así que no seguimos (nunca
  // debería pasar, porque global.js siempre se linkea antes que este
  // archivo en el HTML).
  if (!PR) return;

  /* ---------- Modal con el detalle de cada tapa ---------- */
  // Al abrir el modal de Bootstrap (#modalPortada), el botón que lo
  // disparó (e.relatedTarget) trae en sus atributos data-titulo/data-img/
  // data-desc la información del disco elegido; con eso completamos el
  // título, la imagen y la descripción del modal antes de que se vea.
  // querySelector('#...') en vez de getElementById(): en clase se enseñó
  // querySelector() y no se vio getElementById() con ese nombre.
  const modalPortada = PR.$('#modalPortada');
  if (modalPortada) {
    modalPortada.addEventListener('show.bs.modal', e => {
      const btn = e.relatedTarget;
      // innerText en vez de textContent: en clase se enseña innerText
      // para leer/escribir el texto visible de un elemento.
      PR.$('#modalPortadaTitulo').innerText = btn.getAttribute('data-titulo');
      const img = PR.$('#modalPortadaImg');
      img.src = btn.getAttribute('data-img');
      img.alt = btn.getAttribute('data-titulo');
      PR.$('#modalPortadaDesc').innerText = btn.getAttribute('data-desc');
    });
  }

  /* ---------- Máquina de escribir permanente al entrar en pantalla ---------- */
  // La cita [data-typewriter-stay] se escribe sola, letra por letra,
  // apenas entra en pantalla, y a diferencia de la de las otras páginas
  // (ok-cita__txt--loop, en global.js) NO se borra: queda escrita.
  // Reutilizamos PR.REDUCE (calculado una sola vez en global.js) en vez
  // de volver a consultar matchMedia acá.
  if (!PR.REDUCE) PR.$$('[data-typewriter-stay]').forEach(el => {
    let started = false;
    // [ATENCIÓN DEFENSA]: IntersectionObserver es una API del navegador no
    // vista en clase. Se usa para detectar, de forma eficiente, el momento
    // exacto en que esta cita entra en pantalla al scrollear, sin tener
    // que recalcular su posición "a mano" en cada evento de scroll. No se
    // conoce una forma de lograr ese mismo resultado con las herramientas
    // básicas vistas en clase, así que se conserva intacta. Lo recomendó la IA
    // para desarrollar esta herramienta de forma correcta.
    const io = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting && !started) {
          started = true;
          // El texto completo se lee acá adentro, recién cuando el
          // párrafo ya entró en pantalla, y no apenas carga la página.
          // innerText depende de cómo el navegador terminó de renderizar
          // el elemento: leerlo demasiado temprano (antes de que termine
          // de calcularse el layout de toda la página) puede devolver un
          // texto vacío. Al leerlo recién en este evento, nos aseguramos
          // de que el elemento ya está completamente renderizado.
          const fullText = el.innerText.trim();
          // Igual que en el loop de global.js: medimos la altura real que
          // ocupa el párrafo con el texto completo ya puesto, y la dejamos
          // fija con min-height ANTES de vaciarlo, para que el bloque no
          // se achique ni se agrande mientras se tipea letra por letra.
          el.style.minHeight = el.offsetHeight + 'px';
          el.innerText = '';
          let i = 0;
          const timer = setInterval(() => {
            i++;
            el.innerText = fullText.slice(0, i);
            if (i >= fullText.length) clearInterval(timer);
          }, 34);
          io.disconnect();
        }
      });
    }, { threshold: 0.35 });
    io.observe(el);
  });
})();