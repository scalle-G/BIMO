/* =========================================================================
   PERSONALIZADOR BIYU
   El avatar se arma con capas SVG. Todas las piezas se miden en las mismas
   unidades que la cabeza (U × V), así que el conjunto encaja en cualquier
   tamaño de pantalla.
   ========================================================================= */
(function () {
  const U = 491.19; // ancho de la cabeza (referencia)
  const V = 262.03; // alto de la cabeza

  // Posición vertical de cada capa, en unidades de la cabeza (0 = borde superior).
  // Si una pieza queda fuera de lugar, se ajusta aquí.
  const ALTO = { cabezas: 0, cabellos: 0, ojos: 145, cejas: 110, narices: 195, bocas: 220, brillos: 145, accesorios: 0, piercings: 120, rubores: 120 };

  // Piezas que necesitan su propia altura (reemplaza la de su parte)
  const ALTO_PIEZA = {
    'ojos2-con-pesta-as': 130, 'ojos2': 130,
    'ojos7-con-pesta-as': 130, 'ojos7': 130,
    'ojos8-con-pesta-as': 130, 'ojos8': 130,
    'ojos3-con-pesta-as': 158, 'ojos3': 158,
    'ojos6': 158,
    // Cejas más altas: su borde inferior queda donde el de las demás
    'cejas1-con-raya': 79, 'cejas1': 79,
    'cejas3-con-raya': 94, 'cejas3': 94,
    // Piercing bajo la nariz: entre la nariz y la boca
    'antenas': 203,
    // Curita sobre la nariz
    'curita': 188,
    // Gafas a la altura de los ojos (medido en la captura marcada en azul)
    'gafas-cuadradas': 163, 'gafas-redondas': 148,
    // Rubores en las mejillas, a la altura de la boca (medido en la captura marcada en rojo)
    'mejillas1': 217.9, 'mejillas2': 217.9, 'mejillas3': 213.1, 'mejillas4': 219.3, 'mejillas5': 215.2
  };

  // Altura de una pieza; los brillos siguen a los ojos elegidos
  function altoDe (grupo, op) {
    if (grupo === 'brillos') return ALTO_PIEZA[elegido.ojos] ?? ALTO.ojos;
    return ALTO_PIEZA[op.id] ?? ALTO[grupo];
  }

  // Orden de las capas: de atrás hacia adelante
  const ORDEN = ['cabezas', 'ojos', 'brillos', 'cejas', 'narices', 'bocas', 'cabellos', 'rubores', 'piercings', 'accesorios'];

  /* ---------- Paletas (las mismas del personalizador de MINISO) ----------
     "fantasia": tonos especiales que el botón aleatorio no elige nunca. */
  const PALETAS = {
    tono: {
      nombre: 'Tono de piel',
      colores: [
        { id: '#FFDCC6', nombre: 'Porcelana' }, { id: '#FFD8B5', nombre: 'Marfil' },
        { id: '#FFCCAB', nombre: 'Durazno' }, { id: '#FFC08A', nombre: 'Albaricoque' },
        { id: '#FFAF7D', nombre: 'Miel' }, { id: '#E18D60', nombre: 'Canela' },
        { id: '#C6815D', nombre: 'Caramelo' }, { id: '#AF735C', nombre: 'Cacao' },
        { id: '#FBF8F0', nombre: 'Nube', fantasia: true }, { id: '#A9C48F', nombre: 'Hoja', fantasia: true },
        { id: '#8EC5F2', nombre: 'Cielo', fantasia: true }
      ]
    },
    pelo: {
      nombre: 'Color de cabello',
      colores: [
        { id: '#3F3B33', nombre: 'Negro' }, { id: '#5A3932', nombre: 'Castaño' },
        { id: '#814142', nombre: 'Caoba' }, { id: '#C05333', nombre: 'Cobrizo' },
        { id: '#F2CF37', nombre: 'Dorado' }, { id: '#D2CA7F', nombre: 'Rubio' },
        { id: '#959092', nombre: 'Gris' }, { id: '#CECCBA', nombre: 'Platino' },
        { id: '#448AD7', nombre: 'Azul' }, { id: '#9CB8C5', nombre: 'Azul grisáceo' },
        { id: '#858840', nombre: 'Oliva' }, { id: '#66C7B4', nombre: 'Turquesa' },
        { id: '#EB5352', nombre: 'Rojo' }, { id: '#F58454', nombre: 'Naranja' },
        { id: '#DA98D0', nombre: 'Lila' }, { id: '#F89FAD', nombre: 'Rosa' }
      ]
    },
    iris: {
      nombre: 'Color de ojos',
      colores: [
        { id: '#616972', nombre: 'negro' }, { id: '#9C7657', nombre: 'Café' },
        { id: '#49ACB2', nombre: 'Turquesa' }, { id: '#8FA17B', nombre: 'verde' },
        { id: '#527EDA', nombre: 'Azul' }, { id: '#9B97A2', nombre: 'Gris' },
        { id: '#E8508A', nombre: 'Fucsia', fantasia: true }, { id: '#F08A4B', nombre: 'naranja', fantasia: true },
        { id: '#F5C24B', nombre: 'amarillo', fantasia: true }, { id: '#E98CE6', nombre: 'magenta', fantasia: true },
        { id: '#C9C3DE', nombre: 'Mora palido', fantasia: true }, 
      ]
    }
  };

  // Las cejas tienen su propio color, con las mismas opciones que el cabello
  PALETAS.ceja = { nombre: 'Color de cejas', colores: PALETAS.pelo.colores };

  // La curita tiene dos colores independientes: las del cabello sin las cuatro primeras
  PALETAS.banda = { nombre: 'Color de la banda', corto: 'Banda', colores: PALETAS.pelo.colores.slice(4) };
  PALETAS.centro = { nombre: 'Color del centro', corto: 'Centro', colores: PALETAS.pelo.colores.slice(4) };
  // Brillos y pupila: su propio color, con las mismas opciones que los ojos
  // Primero su color original (blanco / negro) para poder volver a él
  PALETAS.colBrillo = { nombre: 'Color del brillo', corto: 'Brillo', colores: [{ id: '#FFFFFF', nombre: 'Blanco' }, ...PALETAS.iris.colores] };
  PALETAS.colPupila = { nombre: 'Color de la pupila', corto: 'Pupila', colores: [{ id: '#1D1D1B', nombre: 'Negro' }, ...PALETAS.iris.colores] };
  const SIN_AZAR = ['colBrillo', 'colPupila', 'clip0', 'clip1']; // el aleatorio deja estos colores como están
  // Paletas que aparecen al elegir una pieza concreta
  // Cada clip tiene su color (aunque sean el mismo clip dos veces): mismas opciones que las gafas
  PALETAS.clip0 = { nombre: 'Color del clip 1', corto: 'Clip 1', colores: null };
  PALETAS.clip1 = { nombre: 'Color del clip 2', corto: 'Clip 2', colores: null };
  PALETAS.colGafas = { nombre: 'Color de las gafas', corto: 'Gafas', colores: [{ id: '#1D1D1B', nombre: 'Negro' }, ...PALETAS.pelo.colores.slice(4)] };

  // Qué paleta se muestra (y se aplica) en cada parte
  PALETAS.clip0.colores = PALETAS.clip1.colores = PALETAS.colGafas.colores;

  const PALETA_DE = { cabezas: 'tono', cabellos: 'pelo', cejas: 'ceja', ojos: 'iris' };

  const $ = (s) => document.querySelector(s);
  const avatar = $('#avatar');
  const subgrupos = $('#subgrupos');
  const muestras = $('#colores');
  const opciones = $('#opciones');
  const aviso = $('#comprar-aviso');
  const botones = {
    deshacer: $('#deshacer'),
    rehacer: $('#rehacer'),
    azar: $('#azar'),
    reiniciar: $('#reiniciar')
  };

  // Los rubores (mejillas1-5) vienen dentro de "piercings" en biyu-data.js: aquí se separan en su propio grupo
  // Piercings que no se muestran en el personalizador (por su id)
  const PIERCINGS_OCULTOS = ['eyebrow-corto', 'piercing'];

  // Los rubores (mejillas1-5) vienen dentro de "piercings" en biyu-data.js: aquí se separan en su propio grupo
  const GRUPOS = BIYU_GRUPOS.flatMap(g => {
    if (g.id !== 'piercings') return [g];
    const esRubor = o => o.id.startsWith('mejillas');
    const visible = o => !PIERCINGS_OCULTOS.includes(o.id);
    return [
      { ...g, opciones: g.opciones.filter(o => !esRubor(o) && visible(o)) },
      { ...g, id: 'rubores', nombre: 'Rubores', opciones: g.opciones.filter(esRubor) }
    ];
  });
  const grupos = Object.fromEntries(GRUPOS.map(g => [g.id, g]));

  /* ---------- Partes: los 12 botones con icono del panel ----------
     "grupo" es la capa del avatar a la que pertenecen y "tipos" filtra qué piezas del grupo muestra.
     Los iconos están en assets/biyu/botones/ (el nombre del archivo debe coincidir exactamente). */
  const CARPETA_ICONOS = 'assets/biyu/botones/';
  const PARTES = [
    { id: 'cabezas',   categoria: 'cara',       nombre: 'Orejas',          grupo: 'cabezas',    icono: 'icono_botones_BIYU_Orejas.svg' },
    { id: 'cabellos',  categoria: 'cara',       nombre: 'Cabello',         grupo: 'cabellos',   icono: 'icono_botones_BIYU_Cabello.svg' },
    { id: 'ojos',      categoria: 'cara',       nombre: 'Ojos',            grupo: 'ojos',       icono: 'icono_botones_BIYU_ojos.svg' },
    { id: 'cejas',     categoria: 'cara',       nombre: 'Cejas',           grupo: 'cejas',      icono: 'icono_botones_BIYU_Cejas.svg' },
    { id: 'narices',   categoria: 'cara',       nombre: 'Nariz',           grupo: 'narices',    icono: 'icono_botones_BIYU_nariz.svg' },
    { id: 'bocas',     categoria: 'cara',       nombre: 'Boca',            grupo: 'bocas',      icono: 'icono_botones_BIYU_boca.svg' },
    { id: 'lentes',    categoria: 'accesorios', nombre: 'Lentes y curita', grupo: 'accesorios', tipos: ['curita', 'lentes'], icono: 'icono_botones_BIYU_lentes_curita.svg' },
    { id: 'clips',     categoria: 'accesorios', nombre: 'Clips de cabello', grupo: 'accesorios', tipos: ['clip'],            icono: 'icono_botones_BIYU_clipsdecebello.svg' },
    { id: 'brillos',   categoria: 'accesorios', nombre: 'Brillos de ojos', grupo: 'brillos',    tipos: ['brillo'],           icono: 'icono_botones_BIYU_brillosojos.svg' },
    { id: 'pupilas',   categoria: 'accesorios', nombre: 'Pupilas',         grupo: 'brillos',    tipos: ['pupila'],           icono: 'icono_botones_BIYU_pupilas.svg' },
    { id: 'piercings', categoria: 'accesorios', nombre: 'Piercings',       grupo: 'piercings',  icono: 'icono_botones_BIYU_pircings.svg' },
    { id: 'rubores',   categoria: 'accesorios', nombre: 'Rubores',         grupo: 'rubores',    icono: 'icono_botones_BIYU_rubor.svg' }
  ];
  const parteDe = Object.fromEntries(PARTES.map(p => [p.id, p]));
  // Piezas que muestra una parte (las del grupo, filtradas por tipo si hace falta)
  const piezasDe = p => grupos[p.grupo].opciones.filter(o => !p.tipos || p.tipos.includes(o.tipo));
  // Estado: una pieza por parte y un color por paleta (null = color original del dibujo)
  const INICIAL = { ...Object.fromEntries(GRUPOS.map(g => [g.id, g.defecto])), tono: null, pelo: null, ceja: null, iris: null, banda: null, centro: null, colBrillo: null, colPupila: null, colGafas: null, brillos: [],
    curita: false, lentes: null, clips: [] }; // accesorios: curita sí/no, unas gafas y hasta dos clips
  const MAX_BRILLOS = 2; // brillos y pupila: hasta dos a la vez
  const MAX_CLIPS = 2; // clips de cabello: dos, distintos o el mismo repetido
  const elegido = { ...INICIAL };
  let categoria = 'cara';
  let activo = 'cabezas'; // id de una parte (ver PARTES)

  // Historial: cada cambio guarda el estado anterior
  let deshechos = [];
  let rehechos = [];

  /* ---------- Recoloreado de los SVG ---------- */
  const textos = new Map(); // SVG originales ya descargados

  // Mezcla dos colores hex (t = cuánto del segundo)
  function mezclar (a, b, t) {
    const n = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
    const [x, y] = [n(a), n(b)];
    return '#' + x.map((v, i) => Math.round(v * (1 - t) + y[i] * t).toString(16).padStart(2, '0')).join('');
  }
  const SOMBRA = '#8b4a24'; // para las marcas de las orejas y la nariz

  // Tiñe un SVG entero de un solo color, conservando su forma y su transparencia.
  // No depende de cómo esté escrito el color original (#fff, white, clases, rgb…):
  // un filtro rellena con el color elegido todo lo que el dibujo pinta.
  function teñirBrillo (texto, color) {
    const fin = texto.lastIndexOf('</svg>');
    const abre = texto.match(/<svg[^>]*>/i);
    if (fin < 0 || !abre) return texto;
    const filtro = '<defs><filter id="tinte-biyu" x="-20%" y="-20%" width="140%" height="140%" color-interpolation-filters="sRGB">' +
      `<feFlood flood-color="${color}" result="relleno"/>` +
      '<feComposite in="relleno" in2="SourceAlpha" operator="in"/></filter></defs>' +
      '<g filter="url(#tinte-biyu)">';
    const i = abre.index + abre[0].length;
    return texto.slice(0, i) + filtro + texto.slice(i, fin) + '</g>' + texto.slice(fin);
  }

  // Devuelve el SVG con los colores elegidos, o null si la pieza no cambia de color
  function recolorear (texto, grupo, op) {
    const { tono, pelo, ceja, iris, banda, centro } = elegido;

    if (grupo === 'brillos-avatar') {
      // Brillo: blanco salvo que se elija otro color · Pupila: negra salvo que se elija otro
      const color = op.tipo === 'brillo' ? (elegido.colBrillo || '#ffffff') : elegido.colPupila;
      if (!color) return null;
      if (op.tipo === 'pupila') return texto.replace(/#1d1d1b/gi, color);
      return teñirBrillo(texto, color); // el brillo toma el color elegido sin importar cómo esté pintado su SVG
    }

    if (grupo.startsWith('clip|')) return grupo.length > 5 ? texto.replace(/#1d1d1b/gi, grupo.slice(5)) : null;
    if (op.id.startsWith('gafas')) return elegido.colGafas ? texto.replace(/#1d1d1b/gi, elegido.colGafas) : null;
    if (op.id === 'curita') {
      let t = texto;
      if (banda) t = t.replace(/#1d1d1b/gi, banda);
      if (centro) t = t.replace(/#fff(?![0-9a-f])/gi, centro);
      return t;
    }
    if (grupo === 'cabezas' && tono) {
      return texto.replace(/#f3d7ae/gi, tono).replace(/#d39768/gi, mezclar(tono, SOMBRA, 0.4));
    }
    if (grupo === 'narices' && tono) {
      return texto.replace(/#cfaf87/gi, mezclar(tono, SOMBRA, 0.22));
    }
    // Cabello y cejas: si el SVG no declara color, se lo da la raíz
    const color = grupo === 'cabellos' ? pelo : grupo === 'cejas' ? ceja : null;
    if (color) {
      return texto.replace(/#(070608|030304|1d1d1b)/gi, color).replace('<svg ', `<svg fill="${color}" `);
    }
    if (grupo === 'ojos' && iris) {
      return texto.replace(/#4[de]433[56]/gi, iris);
    }
    return null;
  }

  function claveColor (grupo, op) {
    if (grupo === 'brillos-avatar') return op.tipo === 'brillo' ? (elegido.colBrillo || 'blanco') : elegido.colPupila;
    if (grupo.startsWith('clip|')) return grupo.slice(5) || null;
    if (op.id.startsWith('gafas')) return elegido.colGafas;
    if (op.id === 'curita') return (elegido.banda || elegido.centro) ? `${elegido.banda}/${elegido.centro}` : null;
    if (grupo === 'cabezas' || grupo === 'narices') return elegido.tono;
    if (grupo === 'cabellos') return elegido.pelo;
    if (grupo === 'cejas') return elegido.ceja;
    if (grupo === 'ojos') return elegido.iris;
    return null;
  }

  // Guarda (como promesa) la URL final de cada pieza con su color ya preparada
  const urls = new Map();

  // Prepara la imagen de una pieza con sus colores y la decodifica fuera de pantalla.
  // Devuelve la URL lista para ponerla en un <img> sin que se vea el cambio a medias.
  function prepararUrl (op, grupo) {
    const color = claveColor(grupo, op);
    const pedido = op.src + '|' + (color || '');
    if (!urls.has(pedido)) {
      urls.set(pedido, (async () => {
        let url = op.src;
        if (color) {
          try {
            if (!textos.has(op.src)) textos.set(op.src, fetch(op.src).then(r => r.text()));
            const base = await textos.get(op.src);
            // Si mientras tanto cambió el color elegido, este pedido ya no vale: se rehace
            if (claveColor(grupo, op) !== color) { urls.delete(pedido); return prepararUrl(op, grupo); }
            const texto = recolorear(base, grupo, op);
            if (texto) url = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(texto);
          } catch (e) {
            url = op.src;
          }
        }
        try {
          const previa = new Image();
          previa.src = url;
          await previa.decode();
        } catch (e) { /* si falla, se usa igual */ }
        return url;
      })());
    }
    return urls.get(pedido);
  }

  // Para las miniaturas: la pieza se pone en cuanto está lista
  async function ponerSrc (img, op, grupo) {
    const pedido = op.src + '|' + (claveColor(grupo, op) || '');
    img.dataset.pedido = pedido;
    const url = await prepararUrl(op, grupo);
    if (img.dataset.pedido === pedido) img.src = url;
  }

  // Capas del avatar
  const capas = {};
  function nuevaCapa () {
    const img = document.createElement('img');
    img.className = 'capa';
    img.alt = '';
    avatar.append(img);
    return img;
  }
  // Los brillos van dentro de un recuadro del tamaño del ojo, recortado con su forma
  const marcoBrillos = document.createElement('div');
  marcoBrillos.className = 'capa marco-brillos';
  ORDEN.forEach(id => {
    if (id === 'accesorios') {
      capas.accesorios = { curita: nuevaCapa(), lentes: nuevaCapa(), clips: [nuevaCapa(), nuevaCapa()] };
      capas.accesorios.clips.forEach(arrastrable);
      return;
    }
    if (id !== 'brillos') { capas[id] = nuevaCapa(); return; }
    avatar.append(marcoBrillos);
    capas.brillos = Array.from({ length: MAX_BRILLOS * 2 }, () => {
      const img = document.createElement('img');
      img.className = 'capa';
      img.alt = '';
      marcoBrillos.append(img);
      return img;
    });
  });

  // Máscara del ojo: solo el blanco y el iris (sin contorno, párpado ni pestañas).
  // En los ojos sin iris (negros) se usa el ojo completo.
  const OSCUROS_OJO = /#(0e0e10|0c0b0e|0d0c0e|050506|050505|0e0d10|030304|0b0a0d)/gi;
  // Prepara la máscara del ojo (se guarda para no repetirla)
  const mascaras = new Map();
  function prepararMascara (ojo) {
    if (!mascaras.has(ojo.id)) {
      mascaras.set(ojo.id, (async () => {
        try {
          if (!textos.has(ojo.src)) textos.set(ojo.src, fetch(ojo.src).then(r => r.text()));
          let texto = await textos.get(ojo.src);
          if (ojo.tamPupila) texto = texto.replace(OSCUROS_OJO, 'transparent');
          const datos = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(texto)}`;
          try {
            const previa = new Image();
            previa.src = datos;
            await previa.decode();
          } catch (e) { /* si falla, se usa igual */ }
          return `url("${datos}")`;
        } catch (e) {
          return 'none';
        }
      })());
    }
    return mascaras.get(ojo.id);
  }

  /* Brillos y pupila: uno en cada ojo, en los puntos guardados para cada ojo (biyu-data.js).
     Pupila → centro. Brillo → punto rojo; si hay dos brillos, el segundo va al punto verde. */
  const tipoBrillo = id => grupos.brillos.opciones.find(o => o.id === id).tipo;

  function dibujarBrillos (lote) {
    const imgs = capas.brillos;
    imgs.forEach(img => lote.ocultar(img));
    lote.marco = null;
    const ojo = grupos.ojos.opciones.find(o => o.id === elegido.ojos);
    if (!ojo || !ojo.brillos) return; // ojos cerrados: sin brillos
    const sel = elegido.brillos.map(id => grupos.brillos.opciones.find(o => o.id === id)).filter(Boolean);
    const piezas = [
      ...sel.filter(o => o.tipo === 'pupila').map(o => [o, 'centro']), // la pupila va detrás
      ...sel.filter(o => o.tipo === 'brillo').map((o, n) => [o, n === 0 ? 'rojo' : 'verde'])
    ];
    if (piezas.length === 0) return;
    // El recuadro ocupa justo el ojo; dentro, las medidas van en unidades del ojo
    lote.marco = {
      ojo,
      estilo: {
        left: ((U - ojo.w) / 2 / U * 100) + '%',
        top: (altoDe('ojos', ojo) / V * 100) + '%',
        width: (ojo.w / U * 100) + '%',
        height: (ojo.h / V * 100) + '%'
      }
    };
    const escala = ojo.escalaBrillos || 1; // en ojos pequeños los brillos se achican (biyu-data.js)
    let k = 0;
    piezas.forEach(([op, punto]) => {
      ojo.brillos.forEach(lado => {
        const img = imgs[k++];
        const [px, py] = lado[punto];
        // Las pupilas toman el tamaño guardado para cada ojo; los brillos, su escala
        const factor = op.tipo === 'pupila' && ojo.tamPupila ? ojo.tamPupila / op.w : escala;
        const ancho = op.w * factor, alto = op.h * factor;
        lote.mostrar(img, op, 'brillos-avatar', {
          width: (ancho / ojo.w * 100) + '%',
          left: ((px - ancho / 2) / ojo.w * 100) + '%',
          top: ((py - alto / 2) / ojo.h * 100) + '%',
          transform: ''
        });
      });
    });
  }

  /* ---------- Accesorios: curita, gafas y clips ---------- */
  const opAcc = id => grupos.accesorios.opciones.find(o => o.id === id);
  const cuantos = op => elegido.clips.filter(c => c.id === op.id).length;

  // Posición de un clip: la que dejó el usuario o, si no lo movió, la del peinado (1.º rojo, 2.º azul)
  function posicionClip (i) {
    const slot = elegido.clips[i];
    const pelo = grupos.cabellos.opciones.find(o => o.id === elegido.cabellos);
    const [dx, dy, giro] = (pelo && pelo.clips && pelo.clips[i]) || [U / 2, 40, 0];
    return { x: slot.x ?? dx, y: slot.y ?? dy, giro };
  }

  function colocarClip (img, op, x, y, giro) {
    img.style.width = (op.w / U * 100) + '%';
    img.style.left = ((x - op.w / 2) / U * 100) + '%';
    img.style.top = ((y - op.h / 2) / V * 100) + '%';
    img.style.transform = giro ? `rotate(${giro}deg)` : '';
  }

  function dibujarAccesorios (lote) {
    const c = capas.accesorios;
    // Curita y gafas: centradas, cada una a su altura
    [[c.curita, elegido.curita ? 'curita' : null], [c.lentes, elegido.lentes]].forEach(([img, id]) => {
      const op = id && opAcc(id);
      if (!op) { lote.ocultar(img); return; }
      lote.mostrar(img, op, 'accesorios', {
        width: (op.w / U * 100) + '%',
        left: ((U - op.w) / 2 / U * 100) + '%',
        top: (altoDe('accesorios', op) / V * 100) + '%',
        transform: ''
      });
    });
    c.clips.forEach((img, i) => {
      const slot = elegido.clips[i];
      const op = slot && opAcc(slot.id);
      if (!op) { lote.ocultar(img); return; }
      const p = posicionClip(i);
      lote.mostrar(img, op, 'clip|' + (slot.color || ''), {
        width: (op.w / U * 100) + '%',
        left: ((p.x - op.w / 2) / U * 100) + '%',
        top: ((p.y - op.h / 2) / V * 100) + '%',
        transform: p.giro ? `rotate(${p.giro}deg)` : ''
      }, nueva => arrastrable(nueva, i)); // la imagen nueva también se puede arrastrar
    });
  }

  // Los clips se pueden arrastrar sobre el avatar (ratón o dedo)
  function arrastrable (img, i) {
    img.classList.add('clip');
    img.title = 'Arrastra para mover el clip';
    img.addEventListener('pointerdown', e => {
      const slot = elegido.clips[i];
      if (!slot) return;
      e.preventDefault();
      img.setPointerCapture(e.pointerId);
      img.classList.add('arrastrando');
      const op = opAcc(slot.id);
      const ini = posicionClip(i);
      const k = U / avatar.getBoundingClientRect().width; // unidades de la cabeza por píxel
      const x0 = e.clientX;
      const y0 = e.clientY;
      let x = ini.x;
      let y = ini.y;
      let movido = false;
      const mover = ev => {
        x = Math.min(U, Math.max(0, ini.x + (ev.clientX - x0) * k));
        y = Math.min(V, Math.max(-20, ini.y + (ev.clientY - y0) * k));
        movido = true;
        colocarClip(img, op, x, y, ini.giro);
      };
      const soltar = () => {
        img.removeEventListener('pointermove', mover);
        img.removeEventListener('pointerup', soltar);
        img.removeEventListener('pointercancel', soltar);
        img.classList.remove('arrastrando');
        if (movido) cambiar(() => { elegido.clips = elegido.clips.map((c, j) => (j === i ? { ...c, x, y } : c)); });
      };
      img.addEventListener('pointermove', mover);
      img.addEventListener('pointerup', soltar);
      img.addEventListener('pointercancel', soltar);
    });
  }

  // "Ninguno": quita solo lo que pertenece a esa parte
  function quitarParte (p) {
    if (p.id === 'lentes') { elegido.curita = false; elegido.lentes = null; return; }
    if (p.id === 'clips') { elegido.clips = []; return; }
    if (p.id === 'brillos') { elegido.brillos = elegido.brillos.filter(id => tipoBrillo(id) !== 'brillo'); return; }
    if (p.id === 'pupilas') { elegido.brillos = elegido.brillos.filter(id => tipoBrillo(id) !== 'pupila'); return; }
    elegido[p.grupo] = null;
  }

  // ¿La parte está vacía? (marca la opción "Ninguno")
  function parteVacia (p) {
    if (p.id === 'lentes') return !elegido.curita && !elegido.lentes;
    if (p.id === 'clips') return elegido.clips.length === 0;
    if (p.id === 'brillos') return !elegido.brillos.some(id => tipoBrillo(id) === 'brillo');
    if (p.id === 'pupilas') return !elegido.brillos.some(id => tipoBrillo(id) === 'pupila');
    return elegido[p.grupo] === null;
  }

  // Brillos y pupila: si ya estaba marcado se desmarca; solo una pupila; hasta dos piezas en total
  function elegirBrillo (op) {
    if (elegido.brillos.includes(op.id)) { elegido.brillos = elegido.brillos.filter(id => id !== op.id); return; }
    const lista = op.tipo === 'pupila' ? elegido.brillos.filter(id => tipoBrillo(id) !== 'pupila') : [...elegido.brillos];
    lista.push(op.id);
    elegido.brillos = lista.slice(-MAX_BRILLOS);
  }

  // Reglas: la curita se pone o quita siempre; unas gafas a la vez; hasta dos clips
  function elegirAccesorio (op) {
    if (op.tipo === 'curita') { elegido.curita = !elegido.curita; return; }
    if (op.tipo === 'lentes') { elegido.lentes = elegido.lentes === op.id ? null : op.id; return; }
    const n = cuantos(op);
    if (n === 0) elegido.clips = [...elegido.clips, { id: op.id }].slice(-MAX_CLIPS); // si ya hay dos, sale el más antiguo
    else if (n === 1 && elegido.clips.length < MAX_CLIPS) elegido.clips = [...elegido.clips, { id: op.id }]; // el mismo dos veces
    else elegido.clips = elegido.clips.filter(c => c.id !== op.id); // ya no cabe otro: se quita
  }

  function seleccionado (p, op) {
    if (op.id === null) return parteVacia(p);
    if (p.grupo === 'brillos') return elegido.brillos.includes(op.id);
    if (p.grupo === 'accesorios') {
      if (op.tipo === 'curita') return elegido.curita;
      if (op.tipo === 'lentes') return elegido.lentes === op.id;
      return cuantos(op) > 0;
    }
    return elegido[p.grupo] === op.id;
  }

  /* Dibujo del avatar en un solo paso:
     1) se calcula qué imagen y qué posición lleva cada capa;
     2) se espera a que TODAS las imágenes nuevas estén listas;
     3) se cambian todas a la vez.
     Así nunca se ve una capa vieja movida a la posición nueva, ni capas mezcladas. */
  // Cuando una capa se reemplaza por una imagen nueva, `capas` debe apuntar a la nueva
  function sustituir (viejo, nuevo) {
    const buscar = obj => {
      Object.keys(obj).forEach(k => {
        const v = obj[k];
        if (v === viejo) obj[k] = nuevo;
        else if (v && typeof v === 'object' && !(v instanceof Element)) buscar(v);
      });
    };
    buscar(capas);
  }

  let version = 0;
  async function dibujarAvatar () {
    const mia = ++version;
    const lote = {
      lista: [],
      marco: null,
      mostrar (img, op, grupo, estilo, alCrear) { this.lista.push({ img, op, grupo, estilo, alCrear }); },
      ocultar (img) { this.lista.push({ img, op: null }); }
    };
    dibujarBrillos(lote);
    dibujarAccesorios(lote);
    ORDEN.filter(id => id !== 'brillos' && id !== 'accesorios').forEach(id => {
      const img = capas[id];
      let op = grupos[id].opciones.find(o => o.id === elegido[id]);
      // Piercing de ceja: con cejas gruesas se usa la versión larga
      const ceja = grupos.cejas.opciones.find(o => o.id === elegido.cejas);
      if (op && op.gruesa && ceja && ceja.gruesa) op = { ...op, ...op.gruesa };
      if (!op) { lote.ocultar(img); return; }
      // Piercing de nariz: sigue a la nariz elegida (posición y separación medidas para cada nariz)
      const nariz = op.separacion && grupos.narices.opciones.find(o => o.id === elegido.narices);
      if (nariz && nariz.piercing) {
        const [, dy, sep] = nariz.piercing;
        const f = sep / op.separacion;
        lote.mostrar(img, op, id, {
          width: (op.w * f / U * 100) + '%',
          left: ((U - op.w * f) / 2 / U * 100) + '%', // centrado, igual que la nariz
          top: ((altoDe('narices', nariz) + dy - op.h * f / 2) / V * 100) + '%',
          transform: ''
        });
        return;
      }
      // Algunas piezas se usan más pequeñas o giradas (escala y giro en biyu-data.js)
      const ancho = op.w * (op.escala || 1);
      lote.mostrar(img, op, id, {
        width: (ancho / U * 100) + '%',
        left: ((U - ancho) / 2 / U * 100) + '%',
        transform: op.giro ? `rotate(${op.giro}deg)` : '',
        top: (altoDe(id, op) / V * 100) + '%'
      });
    });

    // Se espera a que todo esté listo (si ya estaba en caché, es inmediato)
    const [listas, mascara] = await Promise.all([
      Promise.all(lote.lista.map(c => (c.op ? prepararUrl(c.op, c.grupo) : null))),
      lote.marco ? prepararMascara(lote.marco.ojo) : null
    ]);
    if (mia !== version) return; // ya hay un dibujo más nuevo: este se descarta

    // Doble búfer: las imágenes nuevas se crean aparte, en su sitio final, y se decodifican
    // mientras la pantalla sigue mostrando las viejas. Solo las capas que cambian de imagen.
    const nuevas = lote.lista.map((c, i) => {
      if (!c.op || c.img.dataset.url === listas[i]) return null;
      const nueva = c.img.cloneNode(false);
      nueva.hidden = false;
      Object.assign(nueva.style, c.estilo);
      nueva.dataset.url = listas[i];
      nueva.src = listas[i];
      return nueva;
    });
    await Promise.all(nuevas.map(n => (n ? n.decode().catch(() => {}) : null)));
    if (mia !== version) return;

    // Todo cambia a la vez: las nuevas ocupan el lugar de las viejas
    lote.lista.forEach((c, i) => {
      if (!c.op) { c.img.hidden = true; return; }
      const nueva = nuevas[i];
      if (!nueva) {
        c.img.hidden = false;
        Object.assign(c.img.style, c.estilo);
        return;
      }
      c.img.replaceWith(nueva);
      sustituir(c.img, nueva);
      if (c.alCrear) c.alCrear(nueva);
    });
    marcoBrillos.hidden = !lote.marco;
    if (lote.marco) {
      Object.assign(marcoBrillos.style, lote.marco.estilo);
      marcoBrillos.style.maskImage = marcoBrillos.style.webkitMaskImage = mascara;
    }
  }

  function miniatura (op, grupo) {
    const img = document.createElement('img');
    img.alt = '';
    if (op.giro) img.style.transform = `rotate(${op.giro}deg)`;
    ponerSrc(img, op, grupo);
    return img;
  }

  // Círculos con el icono de cada parte (Orejas, Cabello, Ojos…, Lentes y curita, Clips…)
  function pintarSubgrupos () {
    subgrupos.replaceChildren();
    PARTES.filter(p => p.categoria === categoria).forEach(p => {
      const b = document.createElement('button');
      const img = document.createElement('img');
      img.src = CARPETA_ICONOS + p.icono;
      img.alt = '';
      b.type = 'button';
      b.className = 'circulo';
      b.setAttribute('role', 'tab');
      b.setAttribute('aria-label', p.nombre);
      b.setAttribute('aria-selected', String(p.id === activo));
      b.title = p.nombre;
      b.append(img);
      b.addEventListener('click', () => { activo = p.id; pintar(); });
      subgrupos.append(b);
    });
  }

  // Muestras de color de la parte activa (piel, cabello, cejas, ojos) o de la pieza elegida (curita)
  function pintarColores () {
    const parte = parteDe[activo];
    let claves = PALETA_DE[parte.grupo] ? [PALETA_DE[parte.grupo]] : [];
    // Lentes y curita: colores de la curita y/o de las gafas elegidas
    if (activo === 'lentes') {
      claves = [...(elegido.curita ? ['banda', 'centro'] : []), ...(elegido.lentes ? ['colGafas'] : [])];
    }
    // Clips: un color por cada clip puesto
    if (activo === 'clips') claves = elegido.clips.map((_, i) => 'clip' + i);
    // Brillos y pupilas: su color solo si hay una pieza de ese tipo elegida
    if (activo === 'brillos' || activo === 'pupilas') {
      const tipo = activo === 'brillos' ? 'brillo' : 'pupila';
      claves = elegido.brillos.some(id => tipoBrillo(id) === tipo) ? [tipo === 'brillo' ? 'colBrillo' : 'colPupila'] : [];
    }
    muestras.replaceChildren();
    muestras.hidden = claves.length === 0;
    muestras.classList.toggle('compacta', claves.length > 1); // dos paletas: muestras más pequeñas
    claves.forEach(clave => {
      const paleta = PALETAS[clave];
      const grupo = document.createElement('div');
      grupo.className = 'paleta';
      grupo.setAttribute('role', 'group');
      grupo.setAttribute('aria-label', paleta.nombre);
      if (claves.length > 1) {
        const titulo = document.createElement('p');
        titulo.className = 'paleta-titulo';
        titulo.textContent = paleta.corto || paleta.nombre;
        grupo.append(titulo);
      }
      paleta.colores.forEach(c => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'muestra';
        b.style.background = c.id;
        b.title = c.nombre;
        b.setAttribute('aria-label', `${paleta.nombre}: ${c.nombre}`);
        // Los clips guardan su color en su propia casilla
        const clip = clave.startsWith('clip') ? Number(clave.slice(4)) : null;
        const actual = clip === null ? elegido[clave] : (elegido.clips[clip].color || '#1D1D1B');
        b.setAttribute('aria-pressed', String(actual === c.id));
        b.addEventListener('click', () => cambiar(() => {
          if (clip === null) { elegido[clave] = c.id; return; }
          elegido.clips = elegido.clips.map((sl, j) => (j === clip ? { ...sl, color: c.id } : sl));
        }));
        grupo.append(b);
      });
      muestras.append(grupo);
    });
    if (activo === 'clips' && elegido.clips.length) {
      const pista = document.createElement('p');
      pista.className = 'pista';
      pista.textContent = 'Arrastra los clips sobre el avatar para moverlos.';
      muestras.append(pista);
      muestras.hidden = false;
    }
  }

  // Rejilla: las opciones de la parte activa
  function pintarOpciones () {
    const parte = parteDe[activo];
    const g = grupos[parte.grupo];
    const piezas = piezasDe(parte);
    const lista = g.defecto === null ? [{ id: null, nombre: 'Ninguno' }, ...piezas] : piezas;
    const scroll = opciones.scrollTop;
    const mismaParte = opciones.dataset.parte === parte.id;
    opciones.replaceChildren();
    lista.forEach(op => {
      const b = document.createElement('button');
      const sel = seleccionado(parte, op);
      b.type = 'button';
      b.className = 'opcion' + (sel ? ' is-on' : '');
      b.setAttribute('role', 'option');
      b.setAttribute('aria-selected', String(sel));
      b.setAttribute('aria-label', op.nombre);
      if (op.src) b.append(miniatura(op, g.id));
      else b.innerHTML = '<svg class="icono-ninguno" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8"/><path d="M6.5 17.5l11-11"/></svg>';
      // El mismo clip puesto dos veces lleva una marca "×2"
      if (g.id === 'accesorios' && op.tipo === 'clip' && cuantos(op) === 2) {
        const marca = document.createElement('span');
        marca.className = 'insignia';
        marca.textContent = '×2';
        b.append(marca);
      }
      b.addEventListener('click', () => cambiar(() => {
        if (op.id === null) { quitarParte(parte); return; }
        if (g.id === 'accesorios') { elegirAccesorio(op); return; }
        if (g.id === 'brillos') { elegirBrillo(op); return; }
        elegido[g.id] = op.id;
      }));
      opciones.append(b);
    });
    opciones.dataset.parte = parte.id;
    opciones.scrollTop = mismaParte ? scroll : 0;
  }

  function pintarBotones () {
    botones.deshacer.disabled = deshechos.length === 0;
    botones.rehacer.disabled = rehechos.length === 0;
  }

  function pintar () {
    pintarSubgrupos();
    pintarColores();
    pintarOpciones();
    dibujarAvatar();
    pintarBotones();
  }

  // Todo cambio pasa por aquí para poder deshacerlo
  function cambiar (modificar) {
    deshechos.push(JSON.stringify(elegido));
    rehechos = [];
    modificar();
    pintar();
  }

  botones.deshacer.addEventListener('click', () => {
    if (!deshechos.length) return;
    rehechos.push(JSON.stringify(elegido));
    Object.assign(elegido, JSON.parse(deshechos.pop()));
    pintar();
  });

  botones.rehacer.addEventListener('click', () => {
    if (!rehechos.length) return;
    deshechos.push(JSON.stringify(elegido));
    Object.assign(elegido, JSON.parse(rehechos.pop()));
    pintar();
  });

  const alAzar = lista => lista[Math.floor(Math.random() * lista.length)];

  // Aleatorio: una pieza al azar por parte (los accesorios pueden quedar en "Ninguno")
  // y un color por paleta, sin los tonos de fantasía
  botones.azar.addEventListener('click', () => cambiar(() => {
    GRUPOS.forEach(g => {
      const ids = g.opciones.map(o => o.id);
      if (g.id === 'brillos') {
        const cantidad = Math.floor(Math.random() * (MAX_BRILLOS + 1));
        const lista = [];
        ids.sort(() => Math.random() - 0.5).forEach(id => {
          const otraPupila = tipoBrillo(id) === 'pupila' && lista.some(x => tipoBrillo(x) === 'pupila');
          if (lista.length < cantidad && !otraPupila) lista.push(id);
        });
        elegido.brillos = lista;
        return;
      }
      if (g.id === 'accesorios') {
        elegido.curita = Math.random() < 0.3;
        elegido.lentes = alAzar([null, null, 'gafas-cuadradas', 'gafas-redondas']);
        const pinzas = g.opciones.filter(o => o.tipo === 'clip').map(o => o.id);
        elegido.clips = Array.from({ length: Math.floor(Math.random() * (MAX_CLIPS + 1)) }, () => ({ id: alAzar(pinzas) }));
        return;
      }
      if (g.defecto === null) ids.push(null);
      elegido[g.id] = alAzar(ids);
    });
    Object.entries(PALETAS).forEach(([clave, p]) => {
      if (SIN_AZAR.includes(clave)) return;
      elegido[clave] = alAzar(p.colores.filter(c => !c.fantasia)).id;
    });
  }));

  // Reiniciar: vuelve al diseño inicial
  botones.reiniciar.addEventListener('click', () => cambiar(() => { Object.assign(elegido, INICIAL); }));

  document.querySelectorAll('.pestana').forEach(p => {
    p.addEventListener('click', () => {
      categoria = p.dataset.cat;
      activo = PARTES.find(p => p.categoria === categoria).id;
      document.querySelectorAll('.pestana').forEach(x => x.setAttribute('aria-selected', String(x === p)));
      pintar();
    });
  });

  $('#comprar').addEventListener('click', () => { aviso.hidden = false; });

  pintar();
})();