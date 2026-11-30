/* =========================================================
   PATRICIO REY — index.js (SOLO index.html)
   Lo único de esta página que no se repite en ninguna otra: la barra
   amarilla en bucle, el carrusel continuo de discografía y el efecto de
   serigrafía ligado al scroll de una sección puntual.
   Requiere: global.js cargado antes (usa PR.$, PR.$$, PR.REDUCE,
   PR.hasGSAP, PR.lenis, PR.fontsReady, PR.setOffset), más GSAP +
   ScrollTrigger.
   ========================================================= */
(() => {
  /*activa el modo estricto de js, para prevenir errores y pisadas de codigo 
  (recomendado por la ia por la cantidad de archivos utilizados)*/
  'use strict';
  /*toma el objeto creado y sbido a window previamente en el global.js 
  para no tener que reescribir ccodigo inecesariamente*/
  const PR = window.PR;
  // Si no cargó GSAP, esta página no tiene las animaciones que necesita:
  // se corta acá la ejecución del resto del archivo. Reutilizamos
  // PR.hasGSAP (ya calculado en global.js) en vez de volver a chequear
  // "window.gsap" acá.
  if (!PR || !PR.hasGSAP) return;

  // $, $$, REDUCE, fontsReady y setOffset NO se vuelven a declarar acá:
  // ya están armados una sola vez en global.js y se reutilizan desde PR,
  // así no se repite el mismo código en los dos archivos.
  const $ = PR.$;
  const $$ = PR.$$;
  const REDUCE = PR.REDUCE;
  const fontsReady = PR.fontsReady;
  const setOffset = PR.setOffset;

  /* ---------- Barra amarilla: bucle infinito continuo ---------- */
  // [data-marquee] El "track" se desplaza de
  // forma continua hacia la izquierda y, al llegar al final de una copia
  // del contenido, "salta" de nuevo al principio sin que se note el corte
  // (gsap.utils.wrap). La velocidad aumenta un poco según qué tan rápido
  // se esté scrolleando (lenis.velocity).
  $$('[data-marquee]').forEach(m => {
    if (REDUCE) return;
    const track = $('.marquee__track', m);
    const group = $('.marquee__group', m);
    const setX = gsap.quickSetter(track, 'x', 'px');
    const speed = parseFloat(m.getAttribute('data-speed') || 45);
    let x = 0, boost = 0, w = group.offsetWidth;
    gsap.ticker.add((t, dt) => {
      const v = PR.lenis ? Math.min(Math.abs(PR.lenis.velocity), 60) : 0;
      boost += (v * 3 - boost) * .04;
      x = gsap.utils.wrap(-w, 0, x - (speed + boost) * dt / 1000);
      setX(x);
    });
    addEventListener('resize', () => { w = group.offsetWidth; });
    fontsReady.then(() => { w = group.offsetWidth; });
  });

  /* ---------- Discografía: carrusel continuo que frena en hover ---------- */
  // [data-carousel]  Mismo bucle infinito que
  // la barra amarilla, pero además se frena suavemente cuando el mouse
  // entra (o el foco de teclado llega) al carrusel, y retoma la velocidad
  // normal al salir.
  $$('[data-carousel]').forEach(c => {
    if (REDUCE) return;
    c.classList.add('is-auto');
    const track = $('.disco__track', c);
    const group = $('.disco__group', c);
    const setX = gsap.quickSetter(track, 'x', 'px');
    const base = parseFloat(c.getAttribute('data-speed') || 38);
    const st = { v: base };
    let x = 0, w = group.offsetWidth;
    gsap.ticker.add((t, dt) => {
      x = gsap.utils.wrap(-w, 0, x - st.v * dt / 1000);
      setX(x);
    });
    const viewport = $('.disco__viewport', c);
    const brake = () => gsap.to(st, { v: 0, duration: .7, ease: 'power2.out', overwrite: true });
    const go = () => gsap.to(st, { v: base, duration: 1.8, ease: 'power2.inOut', overwrite: true });
    viewport.addEventListener('pointerenter', brake);
    viewport.addEventListener('pointerleave', go);
    viewport.addEventListener('focusin', brake);
    viewport.addEventListener('focusout', go);
    addEventListener('resize', () => { w = group.offsetWidth; });
  });

  /* ---------- Desfase de serigrafía ligado al scroll ---------- */
  // [data-misreg-scroll]: el desfase de la
  // serigrafía se va achicando a medida que el elemento aparece en
  // pantalla al hacer scroll. Reutiliza PR.setOffset (definido en
  // global.js) en vez de volver a escribir la misma función acá.
  $$('[data-misreg-scroll]').forEach(el => {
    if (REDUCE) return;
    const st = { v: .12 };
    const apply = () => setOffset(el, st.v, st.v * .6);
    apply();
    gsap.to(st, {
      v: .03, ease: 'none', onUpdate: apply,
      scrollTrigger: { trigger: el, start: 'top 90%', end: 'center 45%', scrub: 1.5 }
    });
  });
})();