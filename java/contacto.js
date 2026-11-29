/* =========================================================
   CONTACTO — contacto.js (solo contacto.html)
   Validación del formulario + contador de caracteres
   ========================================================= */
(() => {
  'use strict';
  // Todo el archivo queda dentro de esta función que se ejecuta sola
  // (IIFE) para no mezclar estas variables con las de otros scripts de la
  // página. Se usa querySelector('#...') en vez de getElementById(): en
  // clase se enseñó el método querySelector() para capturar elementos del
  // DOM a partir de un selector, igual que en CSS, y no se vio
  // getElementById() con ese nombre.
  const form = document.querySelector('#form-contacto');
  if (!form) return; // si esta página no tiene el formulario, no hacemos nada más

  // Configuración de cada campo del formulario: el mínimo de caracteres
  // que debe tener (cuando corresponde) y los mensajes de error a mostrar
  // según el caso (campo vacío, demasiado corto, o con formato inválido).
  const campos = {
    nombre:  { min: 3,  vacio: 'Ingresá tu nombre y apellido.', corto: 'Debe tener al menos 3 caracteres.' },
    email:   { vacio: 'Ingresá tu correo electrónico.', formato: 'Ingresá un correo electrónico válido.' },
    motivo:  { vacio: 'Seleccioná un motivo de contacto.' },
    mensaje: { min: 15, vacio: 'Escribí tu mensaje.', corto: 'Debe tener al menos 15 caracteres.' }
  };

  // Expresión regular para validar que el correo tenga la forma
  // "algo@algo.algo" (sin espacios antes ni después de la arroba).
  const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  const mensaje = document.querySelector('#mensaje');
  const contador = document.querySelector('#contador-caracteres');
  const exito = document.querySelector('#mensaje-exito');

  // Actualiza el texto "X / 500 caracteres" debajo del textarea del
  // mensaje, cada vez que la persona escribe.
  function actualizarContador() {
    if (!mensaje || !contador) return;
    contador.innerText = `${mensaje.value.length} / 500 caracteres`;
  }
  // Se usa un if tradicional en vez del atajo "mensaje && mensaje.add...":
  // el resultado es exactamente el mismo (sólo se engancha el evento si el
  // elemento existe), pero un if explícito se entiende más fácil.
  if (mensaje) {
    mensaje.addEventListener('input', actualizarContador);
  }

  // Valida un campo puntual por su id: revisa si está vacío, si el correo
  // tiene formato válido o si no llega al mínimo de caracteres pedido.
  // Marca visualmente el campo como inválido (o lo destaca como válido) y
  // muestra u oculta el mensaje de error correspondiente.
  function validarCampo(id) {
    const el = document.querySelector('#' + id);
    const err = document.querySelector('#error-' + id);
    const cfg = campos[id];
    if (!el) return true;
    const val = el.value.trim();
    let msg = '';

    if (!val) msg = cfg.vacio;
    else if (id === 'email' && !emailRe.test(val)) msg = cfg.formato;
    else if (cfg.min && val.length < cfg.min) msg = cfg.corto;

    if (msg) {
      el.classList.add('is-invalid');
      if (err) err.innerText = msg;
      return false;
    }
    el.classList.remove('is-invalid');
    if (err) err.innerText = '';
    return true;
  }

  // Enganchamos la validación de cada campo a sus eventos: al perder el
  // foco (blur) siempre se valida; mientras se escribe o se cambia un
  // valor (input/change), sólo se vuelve a validar si el campo ya estaba
  // marcado como inválido, para corregir el mensaje de error apenas se
  // arregla el dato.
  Object.keys(campos).forEach(id => {
    const el = document.querySelector('#' + id);
    if (!el) return;
    el.addEventListener('blur', () => validarCampo(id));
    el.addEventListener('input', () => { if (el.classList.contains('is-invalid')) validarCampo(id); });
    el.addEventListener('change', () => { if (el.classList.contains('is-invalid')) validarCampo(id); });
  });

  form.addEventListener('submit', e => {
    e.preventDefault();

    // Validamos todos los campos del formulario. En vez de encadenar
    // Object.keys(campos).map(validarCampo).every(Boolean) (métodos
    // funcionales avanzados, no vistos en clase, que además son difíciles
    // de leer en voz alta), recorremos los ids con forEach y vamos
    // guardando en una variable (formularioValido) si en algún momento
    // encontramos un campo inválido.
    let formularioValido = true;
    Object.keys(campos).forEach(id => {
      const esteCampoEsValido = validarCampo(id);
      if (!esteCampoEsValido) {
        formularioValido = false;
      }
    });

    if (!formularioValido) {
      if (exito) {
        exito.classList.add('d-none');
      }
      const primerError = form.querySelector('.is-invalid');
      if (primerError) primerError.focus();
      return;
    }

    if (exito) {
      exito.classList.remove('d-none');
    }
    form.reset();
    actualizarContador();
    if (exito) {
      exito.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  });
})();