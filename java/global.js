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
  // Todo el archivo queda envuelto en esta función que se llama a sí misma
  // (IIFE), para no mezclar estas variables con las de otros <script>.
  // 'use strict' activa un modo más estricto de JavaScript.

  const root = document.documentElement; // el <html> de la página

  // [ATENCIÓN DEFENSA]: matchMedia() es una API del navegador no vista en
  // clase. Se usa para no animar nada si la persona activó "reducir
  // movimiento" (REDUCE) y para saber si hay mouse con precisión (FINE).
  // No existe otra forma de obtener esa preferencia del sistema operativo
  // con herramientas básicas, así que se conserva tal cual.
  const REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FINE = matchMedia('(hover: hover) and (pointer: fine)').matches;

  // Funciones de ayuda para no escribir "document.querySelector" todo el
  // tiempo. Son funciones flecha (vistas en clase) con un segundo
  // parámetro opcional resuelto con un if adentro (en clase no se vieron
  // los parámetros con valor por defecto escritos con "=").
  const $ = (s, c) => {
    if (c === undefined) c = document;
    return c.querySelector(s);
  };
  const $$ = (s, c) => {
    if (c === undefined) c = document;
    // querySelectorAll() ya devuelve, como dice el apunte de clase, "un
    // array con todos los elementos capturados", así que no hace falta
    // copiarlo con el operador spread (...): se recorre directo con
    // forEach.
    return c.querySelectorAll(s);
  };
  let lenis = null;

  // ---------- Namespace compartido con los scripts de cada página ----------
  // window.PR es, simplemente, un objeto (visto en clase en el tema
  // Objetos) donde dejamos colgadas las piezas que index.js, integrantes.js,
  // contacto.js y rocambole.js necesitan usar, para no tener que
  // declararlas de nuevo en cada uno de esos archivos (eso sería repetir
  // código). Como este archivo se carga primero en el HTML, para cuando
  // el script de la página corre, window.PR ya está completo.
  window.PR = { $, $$, REDUCE, FINE };
  const PR = window.PR; // alias local, para no escribir "window." cada vez

  /* ---------- Imágenes faltantes: queda visible la trama ---------- */
  // Se usa en todas las páginas: si una imagen no carga, se le agrega la
  // clase is-missing para que el CSS muestre la trama de fondo en su
  // lugar; si carga bien, se asegura de sacar esa clase.
  $$('img').forEach(img => {
    img.addEventListener('error', () => img.classList.add('is-missing'));
    img.addEventListener('load', () => img.classList.remove('is-missing'));
    if (img.getAttribute('src') && img.complete && img.naturalWidth === 0) img.classList.add('is-missing');
  });

  /* ---------- Texto al ancho del contenedor ---------- */
  // fitAll() calcula, para cada bloque [data-fit-box] (presente en todas
  // las páginas), qué tamaño de fuente (--fs) hace que el texto de
  // referencia [data-fit] ocupe exactamente el ancho disponible del
  // contenedor.
  // [ATENCIÓN DEFENSA]: getComputedStyle(), clientWidth y
  // getBoundingClientRect() son APIs del navegador para medir en píxeles
  // reales el tamaño de un elemento ya dibujado en pantalla. No se dieron
  // en clase y no hay forma básica de reemplazarlas sin perder precisión
  // (más abajo aparece offsetWidth/offsetHeight, la misma idea).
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

  // fontsReady: "carrera" entre que terminen de cargar las tipografías
  // propias y que pasen 1.8 segundos, lo que ocurra primero. Se expone en
  // PR.fontsReady porque index.js también lo necesita (para la
  // marquesina), y así no hace falta repetirlo ahí.
  // [ATENCIÓN DEFENSA]: document.fonts.ready y Promise.race/new Promise no
  // se vieron en clase (sólo se vio async/await junto con fetch() para
  // pedir datos a una API, en Clase 16). No existe una forma de lograr
  // este mismo resultado con herramientas básicas, así que se conserva.
  const fontsReady = Promise.race([
    document.fonts ? document.fonts.ready : Promise.resolve(),
    new Promise(r => setTimeout(r, 1800))
  ]);
  PR.fontsReady = fontsReady;

  // Si el sistema pide reducir movimiento, los videos que arrancan solos
  // se detienen y se les saca el atributo autoplay.
  if (REDUCE) $$('video[autoplay]').forEach(v => { v.removeAttribute('autoplay'); v.pause(); });

  // PR.hasGSAP: lo consultan los scripts de página antes de hacer nada
  // que dependa de GSAP, para frenarse solos si no llegó a cargar (por
  // ejemplo, sin conexión a internet y falla el CDN).
  PR.hasGSAP = !!(window.gsap && window.ScrollTrigger);

  /* Sin GSAP: sitio estático pero funcional */
  if (!PR.hasGSAP) {
    root.classList.remove('js');
    fontsReady.then(fitAll);
    addEventListener('resize', fitAll);
    return;
  }

  // [ATENCIÓN DEFENSA]: a partir de acá se usa GSAP (y su plugin
  // ScrollTrigger) y la librería Lenis para scroll suave. Son librerías
  // externas (del mismo tipo que las que menciona el material de la
  // cátedra, por ejemplo gsap.com) que no se explicaron método por método
  // en clase. Si se sacaran, se perderían todas las animaciones de scroll
  // del sitio, así que se conservan en todo el proyecto.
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
  // La "cortina" es el rectángulo que tapa la pantalla al cambiar de
  // página (curtainOut la sube/esconde, curtainIn la hace bajar con el
  // nombre de la página de destino). Presente en las 11 páginas.
  const curtain = $('.curtain');
  // En vez de desarmar el resultado de $$() en dos variables con la
  // sintaxis [a, b] = ... (destructuring, no visto en clase), se guarda
  // el resultado completo y se accede a cada capa por su posición.
  const curtainLayers = curtain ? $$('.curtain__layer', curtain) : null;
  const layerA = curtainLayers ? curtainLayers[0] : undefined;
  const layerB = curtainLayers ? curtainLayers[1] : undefined;
  const cLabel = curtain && $('.curtain__label', curtain);

  function curtainOut() {
    const tl = gsap.timeline({ defaults: { duration: REDUCE ? 0 : 1.3, ease: 'power4.inOut' } });
    if (!curtain) return tl;
    return tl
      .set(curtain, { visibility: 'visible' })
      .to(layerB, { yPercent: -100 })
      .to(layerA, { yPercent: -100 }, REDUCE ? 0 : .16)
      .set(curtain, { visibility: 'hidden' });
  }

  function curtainIn(label, done) {
    if (!curtain || REDUCE) return done();
    // innerText en vez de textContent: en clase se enseña innerText para
    // leer/escribir el texto visible de un elemento.
    if (cLabel) cLabel.innerText = label;
    gsap.timeline({ defaults: { duration: 1.1, ease: 'power4.inOut' }, onComplete: done })
      .set(curtain, { visibility: 'visible' })
      .fromTo(layerA, { yPercent: 100 }, { yPercent: 0 })
      .fromTo(layerB, { yPercent: 100 }, { yPercent: 0 }, .14)
      .fromTo(cLabel, { yPercent: 110 }, { yPercent: 0, duration: 1, ease: 'power3.out' }, .7);
  }

  // Interceptor de clics: cuando se hace clic en un link <a> que apunta a
  // otra página del propio sitio, en vez de navegar de golpe reproducimos
  // la animación de cortina y recién al terminar cambiamos de página.
  document.addEventListener('click', e => {
    // Buscamos el <a> más cercano desde el elemento clickeado hacia arriba
    // en el árbol del documento. Esto reemplaza a element.closest(), no
    // visto en clase, con un bucle while clásico que sube por
    // parentElement hasta encontrar una etiqueta <a> con atributo href, o
    // hasta quedarse sin padre (null).
    let a = e.target;
    while (a && !(a.tagName === 'A' && a.hasAttribute('href'))) {
      a = a.parentElement;
    }
    // Si no hay link, o el link en realidad es un botón de Bootstrap
    // (pestañas/menús, marcado con data-bs-toggle), o el clic vino con
    // una tecla modificadora, no hacemos nada y dejamos que el navegador
    // actúe normalmente.
    if (!a || a.hasAttribute('data-bs-toggle') || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if ((a.target && a.target !== '_self') || a.hasAttribute('download')) return;
    // Un elemento <a> ya trae resueltas sus propias propiedades origin,
    // pathname y hash (igual que location.origin/pathname/hash), así que
    // no hace falta construir un objeto URL aparte con "new URL(...)".
    if (a.origin !== location.origin) return;
    if (a.pathname === location.pathname && a.hash) return;
    if (!/\.html?$/.test(a.pathname)) return;
    e.preventDefault();
    curtainIn(a.getAttribute('data-label') || a.innerText.trim().replace(/\s+/g, ' '), () => { location.href = a.href; });
  });

  // Cuando se vuelve a una página desde el historial del navegador (por
  // ejemplo con el botón "atrás") y esa página había quedado guardada en
  // caché con la cortina abajo, la volvemos a esconder de una.
  addEventListener('pageshow', e => {
    if (!e.persisted || !curtain) return;
    gsap.set([layerA, layerB], { yPercent: -100 });
    gsap.set(curtain, { visibility: 'hidden' });
  });

  /* ---------- Desfase de serigrafía ---------- */
  // setOffset guarda, como variables CSS (--mx/--my), cuánto se tiene que
  // correr la copia duplicada de un texto para lograr el efecto de
  // serigrafía mal registrada (ver .misreg en el CSS). Se expone en
  // PR.setOffset porque index.js también lo usa (para su propio efecto de
  // serigrafía ligado al scroll).
  const setOffset = (el, x, y) => {
    el.style.setProperty('--mx', x.toFixed(3) + 'em');
    el.style.setProperty('--my', y.toFixed(3) + 'em');
  };
  PR.setOffset = setOffset;

  // Mientras el mouse se mueve sobre un área (sólo en dispositivos con
  // mouse de precisión, FINE), el desfase de la serigrafía sigue la
  // posición del puntero; al salir, vuelve suavemente a su valor normal.
  // La usa la entrada del hero, en casi todas las páginas.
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
  // Arma (sin reproducirla todavía) la animación de entrada del bloque
  // principal de la portada: las líneas de título suben, la imagen se
  // revela de izquierda a derecha, el desfase de serigrafía se achica y
  // los textos secundarios aparecen con un pequeño desplazamiento.
  // Presente en todas las páginas salvo contacto.html (si no hay hero,
  // buildIntro() devuelve una animación vacía y no hace nada).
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

    return tl
      .fromTo(lines, { yPercent: 105 }, { yPercent: 0, duration: 1.8, stagger: .14 })
      .fromTo(media, { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 2, ease: 'power3.inOut' }, .2)
      .to(off, { v: .035, duration: 2.4, ease: 'power2.out', onUpdate: apply }, .5)
      .fromTo(fades, { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 1.6, stagger: .12 }, .9);
  }
  const intro = buildIntro();

  /* ---------- "La Mística" + secciones que se apoyan unas sobre otras ----------
     [data-layer] está presente en las 11 páginas: es el mecanismo general
     que hace que cada sección quede fija un tramo (data-hold, en vh) y
     recién después la siguiente sube y la tapa. [data-words]/[data-words-pin]
     (el párrafo de "La Mística" que se va entintando) sólo existe en
     index.html: por eso el bloque que lo anima queda protegido con
     "if (panel === mistica && spans.length)" y en el resto de las páginas
     simplemente no hace nada (spans queda vacío). Se deja todo junto acá
     porque separarlo obligaría a repetir la creación del "gap" de cada
     panel (necesaria para el mecanismo general) en dos archivos distintos. */
  const mm = gsap.matchMedia();
  const mistica = $('[data-words-pin]');
  const wordsEl = $('[data-words]');
  let spans = [];
  if (wordsEl) {
    // Partimos el párrafo de "La Mística" en palabras sueltas para poder
    // animarlas una por una (cada palabra se va "entintando" con el
    // scroll). innerText en vez de textContent, como en el resto del
    // archivo.
    const words = wordsEl.innerText.trim().split(/\s+/);
    const frag = document.createDocumentFragment();
    words.forEach((w, i) => {
      const s = document.createElement('span');
      s.innerText = w;
      frag.append(s, i < words.length - 1 ? ' ' : '');
    });
    wordsEl.innerText = '';
    wordsEl.append(frag);
    // wordsEl.children ya es una colección recorrible e indexable, así
    // que no hace falta copiarla con el operador spread (...) a un array
    // aparte.
    spans = wordsEl.children;
  }

  // A cada "capa" se le agrega una sombra (.sec__shade) creada por
  // JavaScript, usada para oscurecerla progresivamente.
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
    // En vez de desarmar ctx.conditions con { desk, reduce } = ...
    // (destructuring, no visto en clase), se leen las dos propiedades una
    // por una, como con cualquier objeto.
    const desk = ctx.conditions.desk;
    const reduce = ctx.conditions.reduce;
    if (reduce) return;
    const gaps = [];

    /* Celular: el párrafo se entinta con el scroll normal (sólo pasa algo
       si existe [data-words], es decir, sólo en index.html) */
    if (!desk && spans.length) {
      gsap.fromTo(spans, { opacity: .12 }, {
        opacity: 1, ease: 'none', stagger: .06,
        scrollTrigger: { trigger: wordsEl, start: 'top 85%', end: 'bottom 40%', scrub: 1.4 }
      });
    }

    /* Escritorio: cada sección se termina de leer, queda fija un tramo
       (data-hold, en vh) y recién después la siguiente sube y la tapa */
    // [ATENCIÓN DEFENSA]: offsetHeight mide en píxeles reales el alto ya
    // dibujado de un elemento; no se vio en clase y no hay forma básica
    // de reemplazarlo sin perder precisión.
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

        gsap.fromTo($('.sec__shade', panel), { opacity: 0 }, {
          opacity: .55, ease: 'none',
          scrollTrigger: { trigger: next, start: 'top bottom', end: 'top top', scrub: true, invalidateOnRefresh: true }
        });

        /* La Mística: se entinta mientras está fija y queda completa un
           buen rato (sólo ocurre en index.html, donde panel === mistica
           y spans.length es mayor que 0) */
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
  // Presente en index.html e integrantes.html: la barra se va llenando
  // (scaleY de 0 a 1) a medida que se hace scroll, y cada "hito" se marca
  // como activo cuando entra en pantalla (y se desmarca si se vuelve para
  // arriba).
  $$('[data-timeline]').forEach(tl => {
    const fill = $('.timeline__fill', tl);
    const hitos = $$('.hito', tl);
    if (REDUCE) {
      gsap.set(fill, { scaleY: 1 });
      hitos.forEach(h => h.classList.add('is-active'));
      return;
    }
    gsap.fromTo(fill, { scaleY: 0 }, {
      scaleY: 1, ease: 'none',
      scrollTrigger: { trigger: tl, start: 'top 65%', end: 'bottom 65%', scrub: 1.4 }
    });
    hitos.forEach(h => ScrollTrigger.create({
      trigger: h,
      start: 'top 65%',
      onEnter: () => h.classList.add('is-active'),
      onLeaveBack: () => h.classList.remove('is-active')
    }));
  });

  /* ---------- Solapas ---------- */
  // Presente en index.html, identidad.html, integrantes.html y
  // rocambole.html. La barrita que indica la solapa activa
  // (.tabs-pr__bar) se mueve y cambia de ancho para alinearse con el
  // botón de la solapa seleccionada; al mostrarse una solapa nueva, su
  // contenido entra con un pequeño desplazamiento hacia arriba.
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
        gsap.fromTo($$('[data-pane-item]', pane), { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 1.4, stagger: .12 });
        ScrollTrigger.refresh();
      });
    });
    fontsReady.then(() => move(current(), true));
    addEventListener('resize', () => move(current(), true));
  });

  /* ---------- Entradas con deslizamiento suave ---------- */
  // Presente en index.html, creditos.html, identidad.html,
  // integrantes.html, gulp.html y noventas.html. Elementos marcados con
  // [data-slide] entran deslizándose desde la izquierda o la derecha
  // (según data-slide="right" o no) apenas quedan visibles en pantalla.
  $$('[data-slide]').forEach(el => {
    if (REDUCE) return;
    const dir = el.getAttribute('data-slide') === 'right' ? 1 : -1;
    gsap.fromTo(el, { x: dir * 80, autoAlpha: 0 }, {
      x: 0, autoAlpha: 1, duration: 2, ease: 'power3.out', delay: parseFloat(el.getAttribute('data-delay') || 0),
      scrollTrigger: { trigger: el, start: 'top 88%', toggleActions: 'play none none none' }
    });
  });

  /* ---------- Máquina de escribir (títulos, una sola vez) ----------
     Presente en contacto.html y en todas las páginas de disco (gulp,
     oktubre, noventas, disolución, fenómeno de las misas, rocambole). */
  // Separamos el texto de cada elemento [data-typewriter] en un <span>
  // por cada letra (incluyendo los espacios), para poder animar la
  // aparición letra por letra con GSAP más abajo.
  //
  // El código original recorría los nodos de texto internos con
  // document.createTreeWalker (una API no vista en clase). Como estos
  // elementos sólo contienen texto simple, sin ninguna otra etiqueta
  // adentro (se verificó en todas las páginas que lo usan), se puede
  // lograr exactamente el mismo resultado leyendo directamente el texto
  // visible con innerText y separándolo en letras con split(''), ambos
  // vistos en clase.
  const typeTargets = $$('[data-typewriter]');
  const typeChars = [];
  typeTargets.forEach(el => {
    const texto = el.innerText;       // el texto original, tal cual se ve
    const letras = texto.split('');   // un array con cada letra por separado
    el.innerText = '';                // vaciamos el elemento para reconstruirlo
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

  /* ---------- Máquina de escribir en loop infinito (cita del disco) ----------
     Presente en gulp, oktubre, noventas, disolución y fenómeno de las
     misas (rocambole.html usa su propia variante "que se queda escrita",
     resuelta en rocambole.js).
     Arranca sola al cargar la página — ya NO espera a entrar en viewport.
     La sección vive pineada detrás del hold del hero, así que esperar
     scroll hacía falta recorrer miles de píxeles antes de que arrancara,
     y por eso parecía no tener ninguna animación. Tipea → pausa → borra
     → pausa, en bucle. */
  $$('[data-typewriter-loop]').forEach(el => {
    // innerText en vez de textContent, como en el resto de los archivos.
    const full = el.innerText.trim();
    if (REDUCE || !full) return;
    // Guardamos el texto completo en aria-label para que los lectores de
    // pantalla lean la frase entera, ya que visualmente el texto se va a
    // ir borrando y volviendo a escribir de a poco.
    el.setAttribute('aria-label', full);
    el.innerText = '';

    const TYPE_MS = 70;
    const DELETE_MS = 42;
    const HOLD_MS = 2400;
    const PAUSE_MS = 700;
    let i = 0, typing = true;

    // tick() se llama a sí misma con setTimeout (en vez de setInterval)
    // para poder usar un tiempo de espera distinto según el momento:
    // escribiendo letra a letra (TYPE_MS), esperando con el texto
    // completo (HOLD_MS), borrando letra a letra (DELETE_MS) o esperando
    // con el texto vacío antes de volver a escribir (PAUSE_MS).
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
  // Presente en contacto.html y en todas las páginas de disco. Elementos
  // marcados con [data-reveal] aparecen con un pequeño desplazamiento
  // hacia arriba apenas entran en pantalla al scrollear.
  $$('[data-reveal]').forEach(el => {
    if (REDUCE) return;
    gsap.fromTo(el, { autoAlpha: 0, y: 48 }, {
      autoAlpha: 1, y: 0, duration: 1.6, delay: parseFloat(el.getAttribute('data-delay') || 0), ease: 'power3.out',
      clearProps: 'transform,opacity,visibility',
      scrollTrigger: { trigger: el, start: 'top 85%', toggleActions: 'play none none none' }
    });
  });

  /* ---------- Spotlight: oscurece la sección y deja la tapa iluminada ---------- */
  // Presente en gulp, oktubre y noventas. Sólo en dispositivos con mouse
  // de precisión: al pasar el mouse sobre una tapa de disco (.ok-cover),
  // se oscurece el resto de la sección que la contiene con una capa
  // semitransparente (.ok-dim), dejando la tapa como foco de atención.
  if (FINE) $$('.ok-cover').forEach(img => {
    // Buscamos la <section> que envuelve esta imagen subiendo por los
    // elementos padres uno a uno. Esto reemplaza a img.closest('section'),
    // no visto en clase, con un bucle while clásico.
    let sec = img;
    while (sec && sec.tagName !== 'SECTION') {
      sec = sec.parentElement;
    }
    const dim = document.createElement('div');
    dim.className = 'ok-dim';
    dim.setAttribute('aria-hidden', 'true');
    sec.append(dim);
    img.addEventListener('pointerenter', () => dim.classList.add('is-on'));
    img.addEventListener('pointerleave', () => dim.classList.remove('is-on'));
  });

  /* ---------- Lupa de inspección sobre la tapa ---------- */
  // Presente en gulp, oktubre y noventas. Dentro de las figuras marcadas
  // [data-lens], al mover el mouse sobre la tapa aparece un círculo
  // (.ok-lens) que muestra esa misma zona de la imagen ampliada (efecto
  // lupa), siguiendo al puntero.
  const LENS = 180;
  const ZOOM = 2.2;
  $$('[data-lens]').forEach(fig => {
    const img = fig.querySelector('.ok-cover');
    const lens = fig.querySelector('.ok-lens');
    if (!img || !lens || !FINE) return;
    // Las template strings (cadenas con comillas invertidas ` ` y ${ })
    // sí se dieron en clase; permiten armar un texto insertando el valor
    // de una variable adentro.
    lens.style.backgroundImage = `url("${img.currentSrc || img.src}")`;

    const place = e => {
      const r = img.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      lens.style.left = `${x - LENS / 2}px`;
      lens.style.top = `${y - LENS / 2}px`;
      lens.style.backgroundSize = `${r.width * ZOOM}px ${r.height * ZOOM}px`;
      lens.style.backgroundPosition = `${-(x * ZOOM - LENS / 2)}px ${-(y * ZOOM - LENS / 2)}px`;
    };

    img.addEventListener('pointerenter', e => { fig.classList.add('is-lens'); place(e); });
    img.addEventListener('pointermove', place);
    img.addEventListener('pointerleave', () => fig.classList.remove('is-lens'));
  });

  /* ---------- Tarjetas postal con volteo 3D ---------- */
  // Presente en oktubre y noventas. Las tarjetas [data-flip] muestran su
  // cara trasera de dos formas distintas según el dispositivo: con mouse,
  // al pasar por encima (hover) o con Enter/Espacio desde el teclado; en
  // táctil, con un toque, y además se voltean solas cuando pasan por el
  // centro de la pantalla.
  const flipCards = $$('[data-flip]');
  if (FINE) {
    /* Desktop/mouse: gira con hover */
    flipCards.forEach(card => {
      card.addEventListener('pointerenter', () => card.classList.add('is-flipped'));
      card.addEventListener('pointerleave', () => card.classList.remove('is-flipped'));
      card.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); card.classList.toggle('is-flipped'); }
      });
    });
  } else {
    /* Táctil: toca para girar, y se gira sola al pasar por el centro de pantalla */
    flipCards.forEach(card => {
      card.addEventListener('click', () => card.classList.toggle('is-flipped'));
    });
    // [ATENCIÓN DEFENSA]: IntersectionObserver es una API del navegador no
    // vista en clase. Se usa para detectar, de forma eficiente, cuándo
    // cada tarjeta pasa por la franja central de la pantalla mientras se
    // scrollea, sin tener que recalcular la posición de cada tarjeta en
    // cada pixel de scroll "a mano". No se conoce una forma de lograr ese
    // mismo resultado (detección continua y eficiente) con las
    // herramientas básicas vistas en clase, así que se conserva intacta.
    if ('IntersectionObserver' in window) {
      const flipObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => entry.target.classList.toggle('is-flipped', entry.isIntersecting));
      }, { rootMargin: '-42% 0px -42% 0px' });
      flipCards.forEach(card => flipObserver.observe(card));
    }
  }

  /* ---------- Volver arriba ---------- */
  // Presente en las 11 páginas. Botón para volver al principio de la
  // página: si está disponible Lenis usa su propio scroll suavizado, si
  // no, el scroll nativo del navegador.
  $$('[data-top]').forEach(b => b.addEventListener('click', () => {
    lenis ? lenis.scrollTo(0, { duration: 2.2 }) : scrollTo({ top: 0, behavior: REDUCE ? 'auto' : 'smooth' });
  }));

  /* ---------- Arranque ---------- */
  // Una vez que las fuentes están listas (o pasó el tiempo límite): se
  // recalculan los tamaños de texto, se le avisa a ScrollTrigger que
  // vuelva a medir todas las posiciones de la página, se reproduce la
  // animación de la cortina abriéndose y, casi en simultáneo, arranca la
  // animación de entrada del hero.
  fontsReady.then(() => {
    fitAll();
    ScrollTrigger.refresh();
    curtainOut().add(() => intro.play(), REDUCE ? 0 : '-=.8');
  });

  // Al cambiar el tamaño de la ventana se vuelve a calcular todo, pero con
  // un pequeño retraso (debounce): si la persona sigue arrastrando el
  // borde de la ventana, se cancela el cálculo anterior con clearTimeout y
  // se programa uno nuevo, para no recalcular cientos de veces por
  // segundo.
  let rT;
  addEventListener('resize', () => {
    clearTimeout(rT);
    rT = setTimeout(() => { fitAll(); ScrollTrigger.refresh(); }, 200);
  });
})();