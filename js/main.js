const $ = (selector, root = document) => root.querySelector(selector);
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

/* ---------- Utilidades de carrusel ---------- */
function crearPuntos (contenedor, total, alElegir) {
  return Array.from({ length: total }, (_, i) => {
    const punto = document.createElement('button');
    punto.type = 'button';
    punto.setAttribute('aria-label', `Ir al elemento ${i + 1} de ${total}`);
    punto.addEventListener('click', () => alElegir(i));
    contenedor.append(punto);
    return punto;
  });
}

function alDeslizar (zona, mover) {
  let inicio = null;
  let deslizo = false;
  zona.addEventListener('pointerdown', e => { inicio = e.clientX; deslizo = false; });
  zona.addEventListener('pointerup', e => {
    if (inicio === null) return;
    const distancia = e.clientX - inicio;
    inicio = null;
    if (Math.abs(distancia) > 40) { deslizo = true; mover(distancia < 0 ? 1 : -1); }
  });
  zona.addEventListener('pointercancel', () => { inicio = null; });
  zona.addEventListener('dragstart', e => e.preventDefault());
  return () => deslizo;
}

/* ---------- Color aleatorio de la marca (sin crema ni negro, nunca dos seguidos igual) ---------- */
const COLORES_MARCA = ['--grape', '--dragon', '--lime', '--cherry', '--orange', '--blueberry'];
let ultimoColor = -1;
function colorAleatorio () {
  let i;
  do { i = Math.floor(Math.random() * COLORES_MARCA.length); } while (i === ultimoColor);
  ultimoColor = i;
  return `var(${COLORES_MARCA[i]})`;
}

/* ---------- Menú: cada vez que se activa un enlace, la línea toma un color distinto ---------- */
(function menuColores () {
  document.querySelectorAll('.nav-link').forEach(enlace => {
    const activar = () => enlace.style.setProperty('--c', colorAleatorio());
    enlace.addEventListener('mouseenter', activar);
    enlace.addEventListener('focus', activar);
  });
})();

/* ---------- Buscador: cada vez que se enfoca, el anillo toma un color al azar ---------- */
(function buscadorColor () {
  const caja = document.querySelector('.search-box');
  caja.addEventListener('focusin', () => caja.style.setProperty('--c', colorAleatorio()));
})();

/* ---------- Flechas: al activarse toman un color al azar y lo cambian con fade ---------- */
(function flechasColores () {
  document.querySelectorAll('.arrow, .chips-arrow').forEach(flecha => {
    const activar = () => flecha.style.setProperty('--c', colorAleatorio());
    flecha.addEventListener('mouseenter', activar);
    flecha.addEventListener('focus', activar);
  });
})();

/* ---------- Banner ---------- */
(function banner () {
  const seccion = $('.banner');
  const pista = $('.banner-track', seccion);
  const slides = [...pista.children];
  let actual = 0;
  let reloj;

  const puntos = crearPuntos($('.dots', seccion), slides.length, ir);

  function ir (i) {
    actual = (i + slides.length) % slides.length;
    slides.forEach((s, n) => {
      s.classList.toggle('is-active', n === actual); // fundido entre fotos
      s.inert = n !== actual;
    });
    puntos.forEach((p, n) => p.setAttribute('aria-current', n === actual));
    reiniciar();
  }

  // Avanza solo; se detiene con el cursor o el foco encima
  function reiniciar () {
    clearInterval(reloj);
    if (reducedMotion.matches || seccion.matches(':hover, :focus-within')) return;
    reloj = setInterval(() => ir(actual + 1), 6000);
  }

  $('.arrow--prev', seccion).addEventListener('click', () => ir(actual - 1));
  $('.arrow--next', seccion).addEventListener('click', () => ir(actual + 1));
  ['mouseenter', 'focusin'].forEach(ev => seccion.addEventListener(ev, () => clearInterval(reloj)));
  ['mouseleave', 'focusout'].forEach(ev => seccion.addEventListener(ev, () => setTimeout(reiniciar)));
  alDeslizar($('.banner-view', seccion), paso => ir(actual + paso));
  ir(0);
})();

/* ---------- Carrusel de colecciones: bucle continuo sin saltos visibles ----------
   Una sola pista se desplaza. Hay tres copias de cada tarjeta en fila: siempre
   hay vecinas a los dos lados. Al terminar una transición fuera de la copia
   central, la pista salta (sin animar) a la copia equivalente: la imagen en
   pantalla no cambia, así que nadie lo nota. */
(function colecciones () {
  const seccion = $('.collections');
  const vista = $('.coll-track', seccion);
  const plantillas = [...vista.children];
  const n = plantillas.length;
  const pista = document.createElement('div');
  pista.className = 'coll-inner';
  const tarjetas = [];

  for (let k = 0; k < n * 3; k++) {
    const el = plantillas[k % n].cloneNode(true);
    el.dataset.k = k;
    // Las copias de los lados siguen siendo clicables (son las vecinas); solo se ocultan a lectores de pantalla
    if (k < n || k >= n * 2) el.setAttribute('aria-hidden', 'true');
    pista.append(el);
    tarjetas.push(el);
  }
  vista.replaceChildren(pista);

  let indice = n; // empieza en la copia central
  let medida = { ancho: 0, paso: 0, inicio: 0 };

  // Las proporciones vienen de las variables --r-* de .coll-track (escritorio y móvil)
  function medir () {
    const W = vista.clientWidth;
    const css = getComputedStyle(vista);
    const r = v => parseFloat(css.getPropertyValue(v));
    medida = { ancho: W * r('--r-slide'), paso: W * r('--r-pitch'), inicio: W * r('--r-left') };
    pista.style.gap = `${medida.paso - medida.ancho}px`;
    tarjetas.forEach(el => { el.style.width = `${medida.ancho}px`; });
  }

  function posicionar (animar) {
    if (!animar) pista.classList.add('is-jumping');
    pista.style.transform = `translate3d(${medida.inicio - indice * medida.paso}px, 0, 0)`;
    if (!animar) {
      void pista.offsetWidth; // aplica el salto sin transición
      pista.classList.remove('is-jumping');
    }
  }

  function marcar () {
    const real = indice % n;
    tarjetas.forEach((el, k) => el.classList.toggle('is-active', k === indice));
    puntos.forEach((p, i) => p.setAttribute('aria-current', i === real));
  }

  let reajuste = null;
  function ir (paso) {
    indice += paso;
    marcar();
    posicionar(true);
    // Respaldo: si el navegador no avisa que la transición terminó, vuelve a la copia central igual
    clearTimeout(reajuste);
    reajuste = setTimeout(normalizar, 800);
  }

  // Tras una transición, si quedó fuera de la copia central, vuelve a ella sin que se note
  function normalizar () {
    if (indice >= n && indice < n * 2) return;
    indice = n + (((indice % n) + n) % n);
    posicionar(false);
    marcar(); // la tarjeta activa cambia de copia: hay que volver a marcarla
  }

  const puntos = crearPuntos($('.dots', seccion), n, real => {
    let paso = (real - (indice % n) + n) % n;
    if (paso > n / 2) paso -= n;
    if (paso) ir(paso);
  });

  pista.addEventListener('transitionend', e => {
    if (e.target === pista && e.propertyName === 'transform') normalizar();
  });

  const deslizo = alDeslizar(vista, paso => ir(paso));
  pista.addEventListener('click', e => {
    const el = e.target.closest('.coll-slide');
    if (!el) return;
    const paso = Number(el.dataset.k) - indice;
    // Las tarjetas laterales solo se mueven; la activa sí lleva a su página
    if (paso !== 0 || deslizo()) e.preventDefault();
    if (deslizo()) return;
    if (Math.abs(paso) === 1) ir(paso);
  });

  window.addEventListener('resize', () => { medir(); posicionar(false); });

  medir();
  marcar();
  posicionar(false);
})();

/* ---------- Bloque de marca: las fotos se funden una con otra ---------- */
(function bloqueDeMarca () {
  const fotos = [...document.querySelectorAll('.statement img')];
  let actual = 0;
  setInterval(() => {
    if (reducedMotion.matches) return;
    const siguiente = (actual + 1) % fotos.length;
    if (!fotos[siguiente].complete) return; // espera a que la foto haya cargado
    fotos[actual].classList.remove('is-active');
    fotos[siguiente].classList.add('is-active');
    actual = siguiente;
  }, 5000);
})();

/* ---------- Catálogo: buscador y filtros ---------- */
(function catalogo () {
  const rejilla = $('.grid');
  const buscador = $('#buscar');
  const vacio = $('.empty');
  let categoria = null;

  // Ignora mayúsculas y tildes al buscar
  const normalizar = t => t.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim();

  const tarjetas = PRODUCTOS.map(p => {
    const li = document.createElement('li');
    li.className = 'card';
    li.style.setProperty('--tone', `var(${p.color})`);
    li.innerHTML = '<svg aria-hidden="true"><use href="#simbolo"/></svg><div class="card-info"><h3></h3><p></p></div>';
    if (p.imagen) {
      const img = new Image();
      img.src = p.imagen;
      img.alt = p.nombre;
      img.loading = 'lazy';
      li.firstElementChild.replaceWith(img);
    }
    $('h3', li).textContent = p.nombre;
    $('p', li).textContent = p.categoria;
    rejilla.append(li);
    return { li, ...p };
  });

  function filtrar () {
    const texto = normalizar(buscador.value);
    let visibles = 0;
    tarjetas.forEach(t => {
      const ok = (!categoria || t.categoria === categoria) &&
        normalizar(`${t.nombre} ${t.categoria}`).includes(texto);
      t.li.hidden = !ok;
      if (ok) visibles++;
    });
    vacio.hidden = visibles > 0;
  }

  // "Todas" es la primera opción del ciclo: quita el filtro
  const opciones = ['Todas', ...CATEGORIAS];
  const fila = $('.chips');
  let posicion = 0;

  const chips = opciones.map((nombre, i) => {
    const boton = document.createElement('button');
    boton.type = 'button';
    boton.className = 'chip';
    boton.textContent = nombre;
    boton.setAttribute('aria-pressed', 'false');
    boton.addEventListener('click', () => elegir(i));
    fila.append(boton);
    return boton;
  });

  // Da la vuelta: después de la última opción vuelve a la primera, y al revés
  function elegir (i) {
    posicion = (i + opciones.length) % opciones.length;
    categoria = posicion === 0 ? null : opciones[posicion];
    chips.forEach((c, n) => c.setAttribute('aria-pressed', n === posicion));
    const chip = chips[posicion];
    fila.scrollTo({
      left: chip.offsetLeft - (fila.clientWidth - chip.offsetWidth) / 2,
      behavior: reducedMotion.matches ? 'auto' : 'smooth'
    });
    filtrar();
  }

  $('.chips-arrow--prev').addEventListener('click', () => elegir(posicion - 1));
  $('.chips-arrow--next').addEventListener('click', () => elegir(posicion + 1));

  buscador.addEventListener('input', filtrar);
  $('.search').addEventListener('submit', e => e.preventDefault());
})();
