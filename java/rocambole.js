/* =========================================================
   PATRICIO REY — rocambole.js (SOLO rocambole.html)
   Modal con el detalle de cada tapa de disco + máquina de escribir que
   se queda escrita al entrar en pantalla (variante propia de esta
   página, distinta de la de loop infinito que usan las demás).
   Requiere: global.js cargado antes (usa PR.REDUCE).
   ========================================================= */
(() => {
  'use strict';
  const PR = window.PR;
  if (!PR) return;

  /* ---------- Modal con el detalle de cada tapa ---------- */
  const modalPortada = PR.$('#modalPortada');
  if (modalPortada) {
    modalPortada.addEventListener('show.bs.modal', e => {
      const btn = e.relatedTarget;
      PR.$('#modalPortadaTitulo').innerText = btn.getAttribute('data-titulo');
      const img = PR.$('#modalPortadaImg');
      img.src = btn.getAttribute('data-img');
      img.alt = btn.getAttribute('data-titulo');
      PR.$('#modalPortadaDesc').innerText = btn.getAttribute('data-desc');
    });
  }

  /* ---------- Máquina de escribir permanente al entrar en pantalla ---------- */
  if (!PR.REDUCE) PR.$$('[data-typewriter-stay]').forEach(el => {
    let started = false;
    const io = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting && !started) {
          started = true;
          const fullText = el.innerText.trim();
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