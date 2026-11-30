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
 
  if (mensaje) {
    mensaje.addEventListener('input', actualizarContador);
  }
// Evento 'input': se dispara en tiempo real al escribir, borrar o pegar texto (a diferencia de 'change')
    // Se pasa actualizarContador sin paréntesis como callback para que el navegador la ejecute en cada cambio
  // Valida un campo puntual por su id: revisa si está vacío, si el correo
  // tiene formato válido o si no llega al mínimo de caracteres pedido.
  // Marca visualmente el campo como inválido (o lo destaca como válido) y
  // muestra u oculta el mensaje de error correspondiente.
// Función reutilizable que valida cualquier campo del formulario recibiendo su id como parámetro
  function validarCampo(id) {
    // Captura dinámicamente el campo (#nombre, #email, etc.) y su cartel de error asociado (#error-nombre, etc.)
    const el = document.querySelector('#' + id);
    const err = document.querySelector('#error-' + id);
    // Accede por corchetes al objeto de configuración 'campos' usando el valor dinámico de 'id'
    const cfg = campos[id];
    // Cláusula de guarda: si el elemento no existe en el DOM, sale sin romper el script
    if (!el) return true;
    // Lee el valor ingresado y elimina espacios vacíos al inicio y al final con .trim()
    const val = el.value.trim();
    // Inicializa con let la variable que guardará el texto del error (vacía = sin errores)
    let msg = '';

 // Evalúa las reglas en cascada (por prioridad): frena en el primer error encontrado
    if (!val) msg = cfg.vacio; // 1°: verifica si el campo quedó vacío (val === "")
    else if (id === 'email' && !emailRe.test(val)) msg = cfg.formato; // 2°: si es email, valida formato con expresión regular
    else if (cfg.min && val.length < cfg.min) msg = cfg.corto; // 3°: si tiene mínimo configurado, comprueba cantidad de caracteres
    // Si se guardó algún mensaje de error (msg es truthy):
    if (msg) {
      el.classList.add('is-invalid'); // Agrega clase de Bootstrap que marca el borde en rojo y habilita el feedback visual
      if (err) err.innerText = msg; // Imprime el mensaje de error debajo del campo
      return false; // Indica al formulario que este campo no es válido
    }
  // Si pasó todas las validaciones sin errores:
    el.classList.remove('is-invalid'); // Quita el estado de error visual si lo tenía previamente
    if (err) err.innerText = ''; // Limpia el texto de error
    return true; // Indica que el campo es válido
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
    // funcionales avanzados, no vistos en clase que nos había recomendado la ia),
    //  recorremos los ids con forEach y vamos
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