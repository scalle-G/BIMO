/* =========================================================================
   COMPRA — al pulsar "Compra ahora tu BIYU" se abre una ventana que pide
   teléfono y correo, y adjunta una imagen del BIYU que la persona diseñó.
   Al enviar se da las gracias y la ventana se cierra sola.

   Los datos llegan por correo mediante FormSubmit (formsubmit.co), un servicio
   gratuito que reenvía el formulario al correo de DESTINO. La primera vez
   FormSubmit envía un mensaje a ese correo para activarlo (ver más abajo).
   ========================================================================= */
(function compra () {
  /* ---------- Ajustes (lo único que normalmente se toca) ---------- */
  const DESTINO = 'https://formsubmit.co/Wearebimo@gmail.com'; // correo que recibe los datos
  const ASUNTO = 'Nuevo BIYU diseñado';
  const ANCHO_IMAGEN = 1400;                      // ancho en píxeles de la imagen que se envía
  const FONDO_IMAGEN = ['#0093D4', '#70B1D1'];    // degradado del marco azul; null = fondo transparente
  const MARGEN_IMAGEN = 0.06;                     // espacio alrededor del bolso (fracción del ancho)
  const CIERRE_MS = 3000;                         // cuánto se ve el "gracias" antes de cerrar
  const ESPERA_MS = 25000;                        // tiempo máximo de espera del envío

  const $ = (selector, raiz = document) => raiz.querySelector(selector);
  const avatar = $('#avatar');
  const boton = $('#comprar');
  const modal = $('#modal-compra');
  if (!avatar || !boton || !modal) return;

  const formulario = $('#modal-form');
  const vista = $('#modal-vista');
  const campoTel = $('#modal-telefono');
  const campoCorreo = $('#modal-correo');
  const campoAcepto = $('#modal-acepto');
  const campoTrampa = $('#modal-trampa');
  const mensajeError = $('#modal-error');
  const botonEnviar = $('#modal-enviar');
  const bloqueForm = $('#modal-formulario');
  const bloqueGracias = $('#modal-gracias');

  let imagen = null;      // Blob PNG del diseño
  let urlVista = null;    // dirección temporal de la vista previa
  let enviando = false;
  let temporizador = null;

  /* ---------- Imagen del diseño ----------
     El bolso son varias capas (imágenes) apiladas. Se vuelven a dibujar una por una
     en un lienzo, con la misma posición, tamaño y giro que tienen en pantalla. */
  const cargar = url => new Promise((ok, fallo) => {
    const img = new Image();
    img.onload = () => ok(img);
    img.onerror = fallo;
    img.src = url;
  });

  const siguienteCuadro = () => new Promise(ok => requestAnimationFrame(() => requestAnimationFrame(ok)));

  // Dibuja una capa donde está en pantalla. "origen" es la caja respecto a la que se mide
  function dibujarCapa (ctx, img, origen) {
    if (img.hidden || !img.getAttribute('src') || !img.complete) return;
    const estilo = getComputedStyle(img);
    if (estilo.display === 'none') return;
    const w = parseFloat(estilo.width);
    const h = parseFloat(estilo.height);
    if (!w || !h) return;
    const caja = img.getBoundingClientRect();             // la caja visible (con giro, si lo tiene)
    const cx = caja.left + caja.width / 2 - origen.left;  // el giro se hace desde el centro: el centro no se mueve
    const cy = caja.top + caja.height / 2 - origen.top;
    const m = new DOMMatrix(estilo.transform === 'none' ? undefined : estilo.transform);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(Math.atan2(m.b, m.a));
    try { ctx.drawImage(img, -w / 2, -h / 2, w, h); } catch (e) { /* una capa rota no debe impedir el resto */ }
    ctx.restore();
  }

  // Los brillos van dentro de un recuadro recortado con la forma del ojo (máscara)
  async function dibujarBrillos (ctx, marco, origen, k) {
    if (marco.hidden || getComputedStyle(marco).display === 'none') return;
    const caja = marco.getBoundingClientRect();
    if (!caja.width || !caja.height) return;
    const aparte = document.createElement('canvas');
    aparte.width = Math.max(1, Math.round(caja.width * k));
    aparte.height = Math.max(1, Math.round(caja.height * k));
    const c = aparte.getContext('2d');
    c.scale(k, k);
    marco.querySelectorAll('img').forEach(img => dibujarCapa(c, img, caja));
    const mascara = marco.style.maskImage || marco.style.webkitMaskImage || '';
    const url = (mascara.match(/url\(["']?(.+?)["']?\)\s*$/) || [])[1];
    if (url) {
      try {
        const forma = await cargar(url);
        c.setTransform(1, 0, 0, 1, 0, 0);
        c.globalCompositeOperation = 'destination-in';
        c.drawImage(forma, 0, 0, aparte.width, aparte.height);
      } catch (e) { /* sin máscara los brillos saldrían sin recortar: se prefiere no dibujarlos */
        return;
      }
    }
    ctx.drawImage(aparte, caja.left - origen.left, caja.top - origen.top, caja.width, caja.height);
  }

  async function crearImagen () {
    await siguienteCuadro(); // por si el último cambio del diseño todavía se está pintando
    const origen = avatar.getBoundingClientRect();
    const margen = origen.width * MARGEN_IMAGEN;
    const k = ANCHO_IMAGEN / (origen.width + margen * 2);
    const lienzo = document.createElement('canvas');
    lienzo.width = ANCHO_IMAGEN;
    lienzo.height = Math.round((origen.height + margen * 2) * k);
    const ctx = lienzo.getContext('2d');

    if (FONDO_IMAGEN) {
      const degradado = ctx.createLinearGradient(0, 0, 0, lienzo.height);
      degradado.addColorStop(0, FONDO_IMAGEN[0]);
      degradado.addColorStop(1, FONDO_IMAGEN[1]);
      ctx.fillStyle = degradado;
      ctx.fillRect(0, 0, lienzo.width, lienzo.height);
    }

    ctx.save();
    ctx.scale(k, k);
    ctx.translate(margen, margen);
    for (const capa of avatar.children) {
      if (capa.classList.contains('marco-brillos')) await dibujarBrillos(ctx, capa, origen, k);
      else if (capa.tagName === 'IMG') dibujarCapa(ctx, capa, origen);
    }
    ctx.restore();

    return new Promise((ok, fallo) => lienzo.toBlob(b => (b ? ok(b) : fallo(new Error('sin imagen'))), 'image/png'));
  }

  /* ---------- Ventana ---------- */
  function limpiarVista () {
    if (urlVista) URL.revokeObjectURL(urlVista);
    urlVista = null;
    vista.removeAttribute('src');
    vista.hidden = true;
  }

  function mostrarError (texto, campo) {
    mensajeError.textContent = texto;
    mensajeError.hidden = !texto;
    [campoTel, campoCorreo, campoAcepto].forEach(c => c.removeAttribute('aria-invalid'));
    if (campo) { campo.setAttribute('aria-invalid', 'true'); campo.focus(); }
  }

  async function abrir () {
    clearTimeout(temporizador);
    mostrarError('');
    bloqueForm.hidden = false;
    bloqueGracias.hidden = true;
    botonEnviar.disabled = true; // se activa cuando la imagen está lista
    botonEnviar.textContent = 'Enviar';
    document.documentElement.classList.add('modal-abierto');
    modal.showModal();
    imagen = null;
    limpiarVista();
    try {
      imagen = await crearImagen();
      urlVista = URL.createObjectURL(imagen);
      vista.src = urlVista;
      vista.hidden = false;
    } catch (e) {
      imagen = null; // si no se pudo generar, igual se pueden enviar los datos
    }
    botonEnviar.disabled = false;
  }

  function cerrar () {
    if (modal.open) modal.close();
  }

  // Se ejecuta al cerrar por cualquier camino (botón, Esc, clic fuera, cierre automático)
  modal.addEventListener('close', () => {
    clearTimeout(temporizador);
    document.documentElement.classList.remove('modal-abierto');
    limpiarVista();
    imagen = null;
    formulario.reset();
    mostrarError('');
    enviando = false;
  });

  $('#modal-cerrar').addEventListener('click', cerrar);
  modal.addEventListener('click', e => { if (e.target === modal) cerrar(); }); // clic en el fondo oscuro
  boton.addEventListener('click', abrir);

  /* ---------- Envío ---------- */
  function validar () {
    const tel = campoTel.value.trim();
    const digitos = tel.replace(/\D/g, '');
    if (!tel) { mostrarError('Escribe tu número de teléfono.', campoTel); return false; }
    if (!/^[+\d\s().-]+$/.test(tel) || digitos.length < 7 || digitos.length > 15) {
      mostrarError('Revisa tu teléfono: debe tener entre 7 y 15 números.', campoTel); return false;
    }
    const correo = campoCorreo.value.trim();
    if (!correo) { mostrarError('Escribe tu correo electrónico.', campoCorreo); return false; }
    if (campoCorreo.validity.typeMismatch || !/^\S+@\S+\.\S+$/.test(correo)) {
      mostrarError('Revisa tu correo: parece que le falta algo.', campoCorreo); return false;
    }
    if (!campoAcepto.checked) { mostrarError('Para continuar, acepta el uso de tus datos.', campoAcepto); return false; }
    mostrarError('');
    return true;
  }

  function agradecer () {
    if (!modal.open) return; // si ya la cerraron, no hay nada que mostrar
    bloqueForm.hidden = true;
    bloqueGracias.hidden = false;
    temporizador = setTimeout(cerrar, CIERRE_MS);
  }

  formulario.addEventListener('submit', async e => {
    e.preventDefault();
    if (enviando || !validar()) return;

    // Campo trampa para robots: una persona nunca lo ve ni lo rellena. Si viene con texto, se simula el éxito sin enviar.
    if (campoTrampa.value) { agradecer(); return; }

    enviando = true;
    botonEnviar.disabled = true;
    botonEnviar.textContent = 'Enviando…';

    const datos = new FormData();
    datos.set('Telefono', campoTel.value.trim());
    datos.set('email', campoCorreo.value.trim()); // FormSubmit usa el campo "email" como dirección de respuesta
    datos.set('Autoriza_uso_de_datos', 'Si');
    datos.set('_subject', ASUNTO);
    datos.set('_template', 'table');
    datos.set('_captcha', 'false'); // sin esto FormSubmit muestra una página de verificación y el envío no termina
    datos.set('_honey', '');
    if (imagen) datos.set('Diseno_del_BIYU', imagen, 'mi-biyu.png');
    else datos.set('Diseno_del_BIYU', 'No se pudo generar la imagen');

    const control = new AbortController();
    const limite = setTimeout(() => control.abort(), ESPERA_MS);
    try {
      // "no-cors": el navegador envía el formulario pero no deja leer la respuesta de FormSubmit
      await fetch(DESTINO, { method: 'POST', body: datos, mode: 'no-cors', signal: control.signal });
      agradecer();
    } catch (error) {
      if (modal.open) {
        mostrarError('No pudimos enviar tus datos. Revisa tu conexión e inténtalo de nuevo.');
        botonEnviar.disabled = false;
        botonEnviar.textContent = 'Enviar';
      }
    } finally {
      clearTimeout(limite);
      enviando = false;
    }
  });
})();
