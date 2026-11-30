/* =========================================================
   PATRICIO REY — global.js
   Lógica común a DOS O MÁS páginas del sitio: se carga en las 11 páginas.
   Incluye: helpers compartidos, imágenes rotas, ajuste de texto al ancho
   del contenedor, espera de fuentes, registro de GSAP/Lenis, cortina de
   transición entre páginas, serigrafía (.misreg), entrada del hero,
   secciones que se apilan ("La Mística"), línea de tiempo, solapas,
   deslizamientos, máquina de escribir (una vez y en loop), entradas
   suaves, spotlight + lupa sobre tapas de disco, tarjetas con volteo 3D,
   botón "volver arriba" y el arranque general del sitio.

   Todo lo que está acá adentro se usa en 2 páginas HTML o más. Lo que
   sólo necesitaba UNA página puntual se movió a su propio archivo
   (index.js, integrantes.js, contacto.js o rocambole.js).

   Al final deja colgadas en window.PR las piezas que esos archivos de
   página necesitan reutilizar ($ , $$, REDUCE, FINE, fontsReady, lenis,
   hasGSAP, setOffset), para no repetir ese código en cada uno.

   Requiere (CDN): Bootstrap bundle + GSAP + ScrollTrigger + Lenis, antes
   que este archivo.
   ========================================================= */
(() => {
  'use strict';

  const root = document.documentElement;

  const REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FINE = matchMedia('(hover: hover) and (pointer: fine)').matches;

  const $ = (s, c) => {
    if (c === undefined) c = document;
    return c.querySelector(s);
  };
  const $$ = (s, c) => {
    if (c === undefined) c = document;
    return c.querySelectorAll(s);
  };
  let lenis = null;

  window.PR = { $, $$, REDUCE, FINE };
  const PR = window.PR;

  /* ---------- Imágenes faltantes: queda visible la trama ---------- */
  $$('img').forEach(img => {
    img.addEventListener('error', () => img.classList.add('is-missing'));
    img.addEventListener('load', () => img.classList.remove('is-missing'));
    if (img.getAttribute('src') && img.complete && img.naturalWidth === 0) img.classList.add('is-missing');
  });

  /* ---------- Texto al ancho del contenedor ---------- */
  function fitAll() {
    $$('[data-fit-box]').forEach(box => {
      const ref = $('[data-fit]', box);
      if (!ref) return;
      box.style.setProperty('--fs', '100px');
      const cs = getComputedStyle(box);
      const avail = box.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      const w = ref.getBoundingClientRect().width;
      if (w) box.style.setProperty('--fs', (100 * avail / w * .995).toFixed(2) + 'px');
    });
  }

  const fontsReady = Promise.race([
    document.fonts ? document.fonts.ready : Promise.resolve(),
    new Promise(r => setTimeout(r, 1800))
  ]);
  PR.fontsReady = fontsReady;

  if (REDUCE) $$('video[autoplay]').forEach(v => { v.removeAttribute('autoplay'); v.pause(); });

  PR.hasGSAP = !!(window.gsap && window.ScrollTrigger);

  /* Sin GSAP: sitio estático pero funcional */
  if (!PR.hasGSAP) {
    root.classList.remove('js');
    fontsReady.then(fitAll);
    addEventListener('resize', fitAll);
    return;
  }

  gsap.registerPlugin(ScrollTrigger);
  gsap.defaults({ ease: 'power3.out', duration: 1.4 });

  /* ---------- Scroll suave ---------- */
  if (!REDUCE && window.Lenis) {
    lenis = new Lenis({ lerp: .07, wheelMultiplier: .9 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  PR.lenis = lenis;

  /* ---------- Cortina entre páginas ---------- */
  const curtain = $('.curtain');
  const curtainLayers = curtain ? $$('.curtain__layer', curtain) : null;
  const layerA = curtainLayers ? curtainLayers[0] : undefined;
  const layerB = curtainLayers ? curtainLayers[1] : undefined;
  const cLabel = curtain && $('.curtain__label', curtain);

  function hideCurtainImmediate() {
    if (!curtain) return;
    gsap.set([layerA, layerB], { yPercent: -100 });
    gsap.set(curtain, { visibility: 'hidden' });
  }

  function curtainOut() {
    const tl = gsap.timeline({
      defaults: { duration: REDUCE ? 0 : 1.3, ease: 'power4.inOut' },
      onComplete: hideCurtainImmediate
    });
    if (!curtain || !layerA || !layerB) {
      hideCurtainImmediate();
      return tl;
    }
    return tl
      .set(curtain, { visibility: 'visible' })
      .to(layerB, { yPercent: -100 })
      .to(layerA, { yPercent: -100 }, REDUCE ? 0 : .16)
      .set(curtain, { visibility: 'hidden' });
  }

  function curtainIn(label, done) {
    if (!curtain || !layerA || !layerB || REDUCE) return done();
    if (cLabel) cLabel.innerText = label;
    const tl = gsap.timeline({ defaults: { duration: 1.1, ease: 'power4.inOut' }, onComplete: done })
      .set(curtain, { visibility: 'visible' })
      .fromTo(layerA, { yPercent: 100 }, { yPercent: 0 })
      .fromTo(layerB, { yPercent: 100 }, { yPercent: 0 }, .14);
    if (cLabel) {
      tl.fromTo(cLabel, { yPercent: 110 }, { yPercent: 0, duration: 1, ease: 'power3.out' }, .7);
    }
  }

  document.addEventListener('click', e => {
    let a = e.target;
    while (a && !(a.tagName === 'A' && a.hasAttribute('href'))) {
      a = a.parentElement;
    }
    if (!a || a.hasAttribute('data-bs-toggle') || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if ((a.target && a.target !== '_self') || a.hasAttribute('download')) return;
    if (a.origin !== location.origin) return;
    if (a.pathname === location.pathname && a.hash) return;
    if (!/\.html?$/.test(a.pathname)) return;
    e.preventDefault();
    curtainIn(a.getAttribute('data-label') || a.innerText.trim().replace(/\s+/g, ' '), () => { location.href = a.href; });
  });

  addEventListener('pageshow', e => {
    if (!e.persisted || !curtain) return;
    hideCurtainImmediate();
  });

  /* ---------- Desfase de serigrafía ---------- */
  const setOffset = (el, x, y) => {
    el.style.setProperty('--mx', x.toFixed(3) + 'em');
    el.style.setProperty('--my', y.toFixed(3) + 'em');
  };
  PR.setOffset = setOffset;

  function misregPointer(area) {
    if (!FINE || REDUCE) return;
    const st = { x: .035, y: .025 };
    const apply = () => setOffset(area, st.x, st.y);
    area.addEventListener('pointermove', e => {
      const r = area.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width - .5;
      const ny = (e.clientY - r.top) / r.height - .5;
      gsap.to(st, { x: .035 + nx * .05, y: .025 + ny * .04, duration: 1.6, ease: 'power2.out', overwrite: true, onUpdate: apply });
    });
    area.addEventListener('pointerleave', () => {
      gsap.to(st, { x: .035, y: .025, duration: 2, ease: 'power2.out', overwrite: true, onUpdate: apply });
    });
  }

  /* ---------- Entrada del hero ---------- */
  function buildIntro() {
    const hero = $('[data-intro]');
    const tl = gsap.timeline({ paused: true, defaults: { ease: 'power4.out' } });
    if (!hero) return tl;
    tl.eventCallback('onComplete', () => misregPointer(hero));
    if (REDUCE) return tl;

    const lines = $$('.line > *', hero);
    const media = $$('.hero__media', hero);
    const fades = $$('[data-intro-fade]', hero);
    const off = { v: .16 };
    const apply = () => setOffset(hero, off.v, off.v * .7);
    apply();

    if (lines.length) {
      tl.fromTo(lines, { yPercent: 105 }, { yPercent: 0, duration: 1.8, stagger: .14 });
    }
    if (media.length) {
      tl.fromTo(media, { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 2, ease: 'power3.inOut' }, .2);
    }
    tl.to(off, { v: .035, duration: 2.4, ease: 'power2.out', onUpdate: apply }, .5);
    if (fades.length) {
      tl.fromTo(fades, { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 1.6, stagger: .12 }, .9);
    }
    return tl;
  }
  const intro = buildIntro();

  /* ---------- "La Mística" + secciones que se apoyan unas sobre otras ---------- */
  const mm = gsap.matchMedia();
  const mistica = $('[data-words-pin]');
  const wordsEl = $('[data-words]');
  let spans = [];
  if (wordsEl) {
    const words = wordsEl.innerText.trim().split(/\s+/);
    const frag = document.createDocumentFragment();
    words.forEach((w, i) => {
      const s = document.createElement('span');
      s.innerText = w;
      frag.append(s, i < words.length - 1 ? ' ' : '');
    });
    wordsEl.innerText = '';
    wordsEl.append(frag);
    spans = wordsEl.children;
  }

  const layers = $$('[data-layer]');
  layers.forEach(p => {
    const shade = document.createElement('div');
    shade.className = 'sec__shade';
    shade.setAttribute('aria-hidden', 'true');
    p.append(shade);
  });

  mm.add({
    desk: '(min-width: 768px)',
    reduce: '(prefers-reduced-motion: reduce)'
  }, ctx => {
    const desk = ctx.conditions.desk;
    const reduce = ctx.conditions.reduce;
    if (reduce) return;
    const gaps = [];

    if (!desk && spans.length) {
      gsap.fromTo(spans, { opacity: .12 }, {
        opacity: 1, ease: 'none', stagger: .06,
        scrollTrigger: { trigger: wordsEl, start: 'top 85%', end: 'bottom 40%', scrub: 1.4 }
      });
    }

    if (desk) {
      layers.forEach((panel, i) => {
        if (i === layers.length - 1) return;
        const gap = document.createElement('div');
        gap.className = 'pin-gap';
        gap.setAttribute('aria-hidden', 'true');
        gap.style.height = parseFloat(panel.getAttribute('data-hold') || 60) + 'vh';
        panel.after(gap);
        gaps.push(gap);
        const next = gap.nextElementSibling || layers[i + 1];

        ScrollTrigger.create({
          trigger: panel,
          start: 'bottom bottom',
          end: () => '+=' + (gap.offsetHeight + innerHeight),
          pin: true,
          pinSpacing: false,
          anticipatePin: 1,
          invalidateOnRefresh: true
        });

        const shadeEl = $('.sec__shade', panel);
        if (shadeEl && next) {
          gsap.fromTo(shadeEl, { opacity: 0 }, {
            opacity: .55, ease: 'none',
            scrollTrigger: { trigger: next, start: 'top bottom', end: 'top top', scrub: true, invalidateOnRefresh: true }
          });
        }

        if (panel === mistica && spans.length) {
          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: panel,
              start: 'top 75%',
              end: () => 'bottom+=' + gap.offsetHeight + ' bottom',
              scrub: 1.2,
              invalidateOnRefresh: true
            }
          });
          tl.fromTo(spans, { opacity: .12 }, { opacity: 1, ease: 'none', duration: .5, stagger: .06 });
          tl.to({}, { duration: tl.duration() * .9 });
        }
      });
    }

    return () => gaps.forEach(g => g.remove());
  });

  /* ---------- Línea de tiempo vertical ---------- */
  $$('[data-timeline]').forEach(tl => {
    const fill = $('.timeline__fill', tl);
    const hitos = $$('.hito', tl);
    if (REDUCE) {
      if (fill) gsap.set(fill, { scaleY: 1 });
      hitos.forEach(h => h.classList.add('is-active'));
      return;
    }
    if (fill) {
      gsap.fromTo(fill, { scaleY: 0 }, {
        scaleY: 1, ease: 'none',
        scrollTrigger: { trigger: tl, start: 'top 65%', end: 'bottom 65%', scrub: 1.4 }
      });
    }
    hitos.forEach(h => ScrollTrigger.create({
      trigger: h,
      start: 'top 65%',
      onEnter: () => h.classList.add('is-active'),
      onLeaveBack: () => h.classList.remove('is-active')
    }));
  });

  /* ---------- Solapas ---------- */
  $$('[data-tabs]').forEach(nav => {
    const bar = $('.tabs-pr__bar', nav);
    const move = (btn, instant) => {
      if (!btn || !bar) return;
      gsap.to(bar, { x: btn.offsetLeft, width: btn.offsetWidth, duration: instant || REDUCE ? 0 : 1.1, ease: 'power3.inOut' });
    };
    const current = () => $('.active', nav);
    $$('[data-bs-toggle="tab"]', nav).forEach(btn => {
      btn.addEventListener('show.bs.tab', () => move(btn));
      btn.addEventListener('shown.bs.tab', () => {
        if (REDUCE) return;
        const pane = $(btn.getAttribute('data-bs-target'));
        if (pane) {
          gsap.fromTo($$('[data-pane-item]', pane), { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 1.4, stagger: .12 });
        }
        ScrollTrigger.refresh();
      });
    });
    fontsReady.then(() => move(current(), true));
    addEventListener('resize', () => move(current(), true));
  });

  /* ---------- Entradas con deslizamiento suave ---------- */
  $$('[data-slide]').forEach(el => {
    if (REDUCE) return;
    const dir = el.getAttribute('data-slide') === 'right' ? 1 : -1;
    gsap.fromTo(el, { x: dir * 80, autoAlpha: 0 }, {
      x: 0, autoAlpha: 1, duration: 2, ease: 'power3.out', delay: parseFloat(el.getAttribute('data-delay') || 0),
      scrollTrigger: { trigger: el, start: 'top 88%', toggleActions: 'play none none none' }
    });
  });

  /* ---------- Máquina de escribir (títulos, una sola vez) ---------- */
  const typeTargets = $$('[data-typewriter]');
  const typeChars = [];
  typeTargets.forEach(el => {
    const texto = el.innerText;
    const letras = texto.split('');
    el.innerText = '';
    letras.forEach(letra => {
      const s = document.createElement('span');
      s.className = 'tw';
      s.innerText = letra;
      el.append(s);
      typeChars.push(s);
    });
  });
  if (!REDUCE && typeChars.length) {
    typeTargets.forEach(el => el.classList.add('is-typing'));
    gsap.set(typeChars, { opacity: 0 });
    fontsReady.then(() => {
      gsap.to(typeChars, {
        opacity: 1, duration: .03, stagger: .016, ease: 'none', delay: .6,
        onComplete: () => typeTargets.forEach(el => el.classList.remove('is-typing'))
      });
    });
  }

  /* ---------- Máquina de escribir en loop infinito (cita del disco) ---------- */
  $$('[data-typewriter-loop]').forEach(el => {
    const full = el.innerText.trim();
    if (REDUCE || !full) return;
    el.setAttribute('aria-label', full);
    el.innerText = '';

    const TYPE_MS = 70;
    const DELETE_MS = 42;
    const HOLD_MS = 2400;
    const PAUSE_MS = 700;
    let i = 0, typing = true;

    const tick = () => {
      if (typing) {
        i++;
        el.innerText = full.slice(0, i);
        if (i >= full.length) { typing = false; setTimeout(tick, HOLD_MS); return; }
        setTimeout(tick, TYPE_MS);
      } else {
        i--;
        el.innerText = full.slice(0, i);
        if (i <= 0) { typing = true; setTimeout(tick, PAUSE_MS); return; }
        setTimeout(tick, DELETE_MS);
      }
    };

    fontsReady.then(() => setTimeout(tick, 900));
  });

  /* ---------- Entradas suaves ---------- */
  $$('[data-reveal]').forEach(el => {
    if (REDUCE) return;
    gsap.fromTo(el, { autoAlpha: 0, y: 48 }, {
      autoAlpha: 1, y: 0, duration: 1.6, delay: parseFloat(el.getAttribute('data-delay') || 0), ease: 'power3.out',
      clearProps: 'transform,opacity,visibility',
      scrollTrigger: { trigger: el, start: 'top 85%', toggleActions: 'play none none none' }
    });
  });

  /* ---------- Spotlight: oscurece la sección y deja la tapa iluminada ---------- */
  if (FINE) $$('.ok-cover').forEach(img => {
    let sec = img;
    while (sec && sec.tagName !== 'SECTION') {
      sec = sec.parentElement;
    }
    if (!sec) return;
    const dim = document.createElement('div');
    dim.className = 'ok-dim';
    dim.setAttribute('aria-hidden', 'true');
    sec.append(dim);
    img.addEventListener('pointerenter', () => dim.classList.add('is-on'));
    img.addEventListener('pointerleave', () => dim.classList.remove('is-on'));
  });

  /* ---------- Tarjetas postal con volteo 3D ---------- */
  const flipCards = $$('[data-flip]');
  if (FINE) {
    flipCards.forEach(card => {
      card.addEventListener('pointerenter', () => card.classList.add('is-flipped'));
      card.addEventListener('pointerleave', () => card.classList.remove('is-flipped'));
      card.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); card.classList.toggle('is-flipped'); }
      });
    });
  } else {
    flipCards.forEach(card => {
      card.addEventListener('click', () => card.classList.toggle('is-flipped'));
    });
    if ('IntersectionObserver' in window) {
      const flipObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          entry.target.classList.toggle('is-flipped', entry.isIntersecting);
        });
      }, { rootMargin: '-42% 0px -42% 0px' });

      flipCards.forEach(card => flipObserver.observe(card));
    }
  }

  /* ---------- Volver arriba ---------- */
  $$('[data-top]').forEach(b => b.addEventListener('click', () => {
    lenis ? lenis.scrollTo(0, { duration: 2.2 }) : scrollTo({ top: 0, behavior: REDUCE ? 'auto' : 'smooth' });
  }));

  /* ---------- Arranque ---------- */
  fontsReady.then(() => {
    fitAll();
    ScrollTrigger.refresh();
    curtainOut().add(() => intro.play(), REDUCE ? 0 : '-=.8');
  });

  let rT;
  addEventListener('resize', () => {
    clearTimeout(rT);
    rT = setTimeout(() => { fitAll(); ScrollTrigger.refresh(); }, 200);
  });
})();