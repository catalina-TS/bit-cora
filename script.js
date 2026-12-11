// Dirección de mi backend (bit-cora-backend, corriendo con "node index.js").
// Todo fetch() de este archivo apunta acá. El día que lo suba a internet
// (Render u otro hosting), esta es la ÚNICA línea que tengo que cambiar.
const API_URL = "https://bit-cora-backend-hg16.onrender.com";

// ===== MI USUARIO =====
// Lo que se ve arriba a la derecha, en el saludo del inicio y en el login.
// "nombre" es mi nombre de perfil (el del saludo) y "usuario" mi nombre de
// usuario (se ve como @malahierba, y arma el correo del login).
// "foto" es la ruta a mi foto de perfil: basta con dejar una imagen con ese
// nombre en la misma carpeta que index.html. Si no existe (o no carga), se
// muestra la inicial de mi nombre en un círculo de color en su lugar.
const USUARIO = {
  nombre: "catalina",   // en minúscula, así se ve en todos lados
  usuario: "malahierba",
  foto: "foto-perfil.jpg"
};

// Arma el círculo de la foto de perfil. La inicial va DEBAJO de la foto: si
// la imagen no carga, onerror la saca y queda visible la inicial.
function avatarHTML(clase) {
  return '<span class="avatar ' + (clase || "") + '">'
    + '<span class="avatar-iniciales">' + USUARIO.nombre.charAt(0) + '</span>'
    + '<img src="' + USUARIO.foto + '" alt="' + USUARIO.nombre + '" onerror="this.remove()">'
    + '</span>';
}

// Pinta mi usuario en la barra superior (foto + nombre + @usuario) y en la
// tarjeta del login.
function pintarUsuario() {
  document.getElementById("usuario").innerHTML = avatarHTML()
    + '<span class="usuario-textos">'
    +   '<span class="usuario-nombre">' + USUARIO.nombre + '</span>'
    +   '<span class="usuario-arroba">@' + USUARIO.usuario + '</span>'
    + '</span>';
  document.getElementById("login-avatar").innerHTML = avatarHTML("avatar-grande");
  document.getElementById("login-titulo").textContent = "Hola de nuevo, " + USUARIO.nombre;
}

// ===== CATEGORÍAS =====
// La lista maestra de secciones de mi bitácora. "id" es el valor técnico que
// uso en las URLs del backend y como clave interna; "nombre" es lo que se ve
// en pantalla. Si algún día agrego una categoría nueva, es acá donde la sumo.
// Cada categoría es una pareja "cuadrado + círculo" de mi paleta:
//   "color"   -> el cuadrado (fondo de su afiche en el inicio, su pastilla
//                en la barra superior y sus portadas sin foto)
//   "circulo" -> el círculo que va encima
//   "texto"   -> el color del nombre sobre el cuadrado
//   "numero"  -> el color del número de entradas, dentro del círculo
// "texto" y "numero" se eligieron para que siempre se lean bien: cuando el
// círculo contrasta poco con el cuadrado, se usa un tono oscuro de la misma
// familia en vez de repetir el color.
const categorias = [
  { id: "peliculas", nombre: "Películas", color: "#d9694a", circulo: "#6b1b3b", texto: "#6b1b3b", numero: "#f7cdb8" },  // terracota + ciruela
  { id: "series",    nombre: "Series",    color: "#cedd6a", circulo: "#255238", texto: "#255238", numero: "#cedd6a" },  // lima + verde bosque
  { id: "libros",    nombre: "Libros",    color: "#e8b4cb", circulo: "#f9dc8a", texto: "#6b1b3b", numero: "#6b1b3b" },  // rosado + amarillo
  { id: "juegos",    nombre: "Juegos",    color: "#8fa0ee", circulo: "#f5be7a", texto: "#1d2547", numero: "#1d2547" },  // pervinca + damasco
  { id: "mangas",    nombre: "Mangas",    color: "#f7cdb8", circulo: "#f98a4f", texto: "#7a2e12", numero: "#4a1a08" },  // durazno + naranja
  { id: "anime",     nombre: "Anime",     color: "#afc29e", circulo: "#b98a52", texto: "#1f3d2b", numero: "#1f2e22" }   // salvia + ocre
];
// Las otras dos parejas de la paleta no son categorías: verde oscuro + lila
// es el bloque del saludo (en style.css, .tile-saludo) y azul pizarra +
// celeste son los botones principales (--pizarra y --celeste en style.css).

// Atajo id -> nombre visible ({peliculas: "Películas", series: "Series", ...}).
const titulos = {};
categorias.forEach(function (c) { titulos[c.id] = c.nombre; });
// Atajo id -> categoría completa (para leer su color, nombre, etc.).
function categoriaPorId(id) {
  return categorias.find(function (c) { return c.id === id; });
}

// Colores suaves (tonos claros de mi paleta) para las etiquetas de género
// nuevas; las que ya existen guardan su color en la base de datos. Se van asignando en orden
// a cada etiqueta nueva que se crea (y se repiten en ciclo si hay muchas).
const paletaEtiquetas = ["#f7cdb8", "#e8b4cb", "#c8daf2", "#afc29e", "#f9dc8a", "#e2a3d8", "#cedd6a"];

// ===== CAMPOS "EXTRA" POR CATEGORÍA =====
// Cada categoría puede pedir campos distintos (a un libro no le pido
// "Directora/o"). Todos estos campos viven dentro de la columna JSONB
// "detalles" en Postgres (Fase 6) - por eso puedo inventar categorías
// nuevas o cambiarles los campos sin tener que tocar la base de datos.
// Cada campo: "id" (la clave dentro de detalles), "etiqueta" (lo que se
// ve), "icono" (ya no se dibuja: quedó de la versión anterior del
// formulario, se puede borrar sin problema), y opcionalmente
// "tipo": "select" + "opciones" para un desplegable en vez de texto libre.
const camposExtra = {
  peliculas: [
    { id: "director", icono: "persona", etiqueta: "Directora/o" },
    { id: "estudio", icono: "edificio", etiqueta: "Estudio" },
    { id: "anio", icono: "calendario", etiqueta: "Fecha de publicación" },
    { id: "pais", icono: "bandera", etiqueta: "País" }
  ],
  libros: [
    { id: "autor", icono: "persona", etiqueta: "Autora/o" },
    { id: "editorial", icono: "edificio", etiqueta: "Editorial" },
    { id: "pais", icono: "bandera", etiqueta: "País" },
    { id: "paginas", icono: "texto", etiqueta: "Páginas" },
    { id: "primeraEdicion", icono: "calendario", etiqueta: "Fecha de publicación (1ª edición)" },
    { id: "edicionLeida", icono: "calendario", etiqueta: "Fecha de la edición que leí" },
    { id: "formato", icono: "etiqueta", etiqueta: "Formato", tipo: "select", opciones: ["Físico", "Digital"] }
  ],
  juegos: [
    { id: "director", etiqueta: "Directora/o" },
    { id: "estudio", etiqueta: "Estudio" },
    { id: "anio", etiqueta: "Fecha de publicación" },
    { id: "pais", etiqueta: "País" },
    { id: "horas", etiqueta: "Horas jugadas" },
    { id: "plataforma", etiqueta: "Plataforma" }
  ],
  // En los <select>, la opción "" deja el campo en blanco (se ve "—").
  mangas: [
    { id: "autor", etiqueta: "Autora/o" },
    { id: "editorial", etiqueta: "Editorial" },
    { id: "tomos", etiqueta: "Tomos" },
    { id: "capitulos", etiqueta: "Capítulos" },
    { id: "publicacion", etiqueta: "Fecha de publicación" },
    { id: "demografia", etiqueta: "Demografía", tipo: "select", opciones: ["", "Shōnen", "Shōjo", "Seinen", "Josei", "Kodomo"] },
    { id: "estado", etiqueta: "Estado", tipo: "select", opciones: ["", "En publicación", "Finalizado"] },
    { id: "formato", etiqueta: "Formato", tipo: "select", opciones: ["Físico", "Digital"] }
  ],
  // "temporadas" es especial (tipo: "temporadas"): no es un texto, es una
  // LISTA de temporadas, cada una con su nombre y su nota, guardada en
  // detalles.temporadas como [{ nombre: "Temporada 1", nota: 4.5 }, ...].
  // Las estrellas de la entrada son el PROMEDIO de esas notas (ver
  // promedioTemporadas). Se dibuja aparte en la ficha y el formulario.
  // Series: como anime (temporadas con nota y promedio), pero con los datos
  // de una serie "normal": quién la creó, dónde se emite y de qué país es.
  series: [
    { id: "creador", etiqueta: "Creadora/o" },   // la clave sigue siendo "creador" (así se llamaba antes): lo ya anotado no se pierde
    { id: "plataforma", etiqueta: "Plataforma / canal" },
    { id: "pais", etiqueta: "País" },
    { id: "emision", etiqueta: "Fecha de emisión" },
    { id: "capitulos", etiqueta: "Capítulos" },
    { id: "temporadas", etiqueta: "Temporadas", tipo: "temporadas" }
  ],
  anime: [
    { id: "autor", etiqueta: "Autora/o" },
    { id: "estudio", etiqueta: "Estudio" },
    { id: "emision", etiqueta: "Fecha de emisión" },
    { id: "capitulos", etiqueta: "Capítulos" },
    { id: "temporadas", etiqueta: "Temporadas", tipo: "temporadas" }
  ]
};
// Devuelve los campos extra de una categoría, o los de "peliculas" si
// todavía no la personalicé (series, juegos, mangas, anime, por ahora).
function camposExtraDe(categoria) {
  return camposExtra[categoria] || camposExtra.peliculas;
}

// Etiqueta para "¿cuándo la consumí?" - cambia según la categoría (una
// película se "ve", un libro se "lee"). Si alguna categoría no necesita
// esta pregunta para nada, se le pone "null" y esa fila directamente no
// aparece (ni en la ficha ni en el formulario).
const etiquetaFechaVista = {
  peliculas: "Fecha en que la vi",
  libros: "Fecha en que lo leí",
  mangas: "Fecha en que lo leí",
  juegos: "Fecha en que lo jugué",
  series: "Fecha en que la vi",
  anime: "Fecha en que lo vi"
};
// Devuelve la etiqueta de esta categoría, o "Fecha en que la vi" si todavía
// no la personalicé (series, juegos, mangas, anime, por ahora).
function etiquetaFechaVistaDe(categoria) {
  return etiquetaFechaVista.hasOwnProperty(categoria) ? etiquetaFechaVista[categoria] : "Fecha en que la vi";
}

// ===== FECHAS: cuándo la vi / leí / jugué =====
// - Películas (se ven en un día): UNA fecha, "vista".
// - El resto (series, anime, libros, mangas, juegos - duran semanas o
//   meses): "inicio" (empecé) y "fin" (terminé). Con "inicio" pero sin
//   "fin" = EN CURSO.
// En todas se elige mes y año, y el día es opcional (ver el calendario).
// Se guardan dentro de "detalles" como texto "2026", "2026-03" o
// "2026-03-14" (así se ordenan solas y no hubo que tocar el backend).
// Antes la fecha era un texto libre (fecha_vista, ej: "11 de noviembre,
// 2026"): si una entrada todavía no tiene las fechas nuevas, las saco de
// ese texto (convertirTextoFecha) - y si no se entiende ("el verano
// pasado"), queda el texto tal cual ("legado") hasta que la corrija.
const categoriasDeUnDia = ["peliculas"];
function esDeUnDia(cat) { return categoriasDeUnDia.indexOf(cat) !== -1; }
const verboEnCurso = { libros: "Leyendo", mangas: "Leyendo", juegos: "Jugando", series: "Viendo", anime: "Viendo" };
const MESES_LARGOS = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio",
  "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
const MESES_CORTOS = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sept", "oct", "nov", "dic"];
const MESES_TEXTO = { ene: 0, feb: 1, mar: 2, abr: 3, may: 4, jun: 5, jul: 6, ago: 7, sep: 8, set: 8, oct: 9, nov: 10, dic: 11 };

function dosCifras(n) { return (n < 10 ? "0" : "") + n; }

// (año, mes 1-12 o null, día o null) -> "2026", "2026-03" o "2026-03-14".
function armarFecha(anio, mes, dia) {
  if (!/^\d{4}$/.test(String(anio))) return "";
  let s = String(anio);
  if (mes >= 1 && mes <= 12) {
    s += "-" + dosCifras(mes);
    if (dia >= 1 && dia <= 31) s += "-" + dosCifras(dia);
  }
  return s;
}
// "2026-03-14" -> { anio: "2026", mes: 3, dia: 14 } (mes y día pueden ser null).
function partesFecha(valor) {
  const m = String(valor || "").match(/^(\d{4})(?:-(\d{2})(?:-(\d{2}))?)?$/);
  if (!m) return { anio: "", mes: null, dia: null };
  return { anio: m[1], mes: m[2] ? Number(m[2]) : null, dia: m[3] ? Number(m[3]) : null };
}
// Para leer: "14 de marzo, 2026", "marzo 2026" o "2026" (corta: "14 mar
// 2026" / "mar 2026").
function fechaLegible(valor, corta) {
  const f = partesFecha(valor);
  if (!f.anio) return "";
  if (!f.mes) return f.anio;
  if (corta) return (f.dia ? f.dia + " " : "") + MESES_CORTOS[f.mes - 1] + " " + f.anio;
  if (f.dia) return f.dia + " de " + MESES_LARGOS[f.mes - 1] + ", " + f.anio;
  return MESES_LARGOS[f.mes - 1] + " " + f.anio;
}
// Día y mes sin el año ("3 de marzo" / "marzo"), para los rangos dentro de un mismo año.
function diaYMes(f) {
  return (f.dia ? f.dia + " de " : "") + MESES_LARGOS[f.mes - 1];
}

// El texto libre de antes -> fecha nueva ("" si no se entiende).
function convertirTextoFecha(texto) {
  const t = normalizar(texto);
  const anio = t.match(/\b(19|20)\d{2}\b/);
  if (!anio) return "";
  let mes = null, dia = null;
  const numerica = t.match(/\b(\d{1,2})[\/.-](\d{1,2})[\/.-](19|20)\d{2}\b/);
  const iso = t.match(/\b(19|20)\d{2}-(\d{1,2})(?:-(\d{1,2}))?\b/);
  const conNombre = t.match(/(?:\b(\d{1,2})\s+(?:de\s+)?)?\b(ene|feb|mar|abr|may|jun|jul|ago|sep|set|oct|nov|dic)[a-z]*\b/);
  if (numerica) { dia = Number(numerica[1]); mes = Number(numerica[2]); }
  else if (iso) { mes = Number(iso[2]); dia = iso[3] ? Number(iso[3]) : null; }
  else if (conNombre) { mes = MESES_TEXTO[conNombre[2]] + 1; dia = conNombre[1] ? Number(conNombre[1]) : null; }
  return armarFecha(anio[0], mes, dia);
}

// Las fechas de una entrada: { vista } (películas), { inicio, fin } (el
// resto), { legado } (texto viejo que no se entendió) o {} (nada anotado).
function fechasDe(p, cat) {
  const d = p.detalles || {};
  if (esDeUnDia(cat)) {
    if (d.vista) return { vista: d.vista };
  } else if (d.inicio || d.fin) {
    return { inicio: d.inicio || "", fin: d.fin || "" };
  }
  const convertida = convertirTextoFecha(p.fechaVista);
  if (convertida) return esDeUnDia(cat) ? { vista: convertida } : { inicio: "", fin: convertida };
  return p.fechaVista ? { legado: p.fechaVista } : {};
}
// La fecha "de cuándo es" la entrada (la que cuenta en filtros y
// estadísticas): el día que la vi, o cuándo la terminé. "" si no hay.
function fechaFinal(p, cat) {
  const f = fechasDe(p, cat);
  return f.vista || f.fin || "";
}
function estaEnCurso(p, cat) {
  const f = fechasDe(p, cat);
  return Boolean(f.inicio && !f.fin);
}
// Para mostrar: "14 de marzo, 2026", "marzo – junio 2026", "3 – 20 de
// marzo, 2026", "3 de marzo – 20 de junio, 2026", "dic 2025 – feb 2026",
// "Leyendo desde marzo 2026"...
function textoFechas(p, cat) {
  const f = fechasDe(p, cat);
  if (f.vista) return fechaLegible(f.vista);
  if (f.legado) return f.legado;
  if (f.inicio && f.fin) {
    const a = partesFecha(f.inicio), b = partesFecha(f.fin);
    if (f.inicio === f.fin) return fechaLegible(f.fin);
    if (a.anio === b.anio && a.mes && b.mes) {
      if (a.mes === b.mes) {
        // Mismo mes: "3 – 20 de marzo, 2026" (o "marzo 2026" si falta algún día).
        if (a.dia && b.dia) return a.dia + " – " + b.dia + " de " + MESES_LARGOS[b.mes - 1] + ", " + b.anio;
        return fechaLegible(armarFecha(b.anio, b.mes, null));
      }
      return diaYMes(a) + " – " + diaYMes(b) + (b.dia ? ", " : " ") + b.anio;
    }
    return fechaLegible(f.inicio, true) + " – " + fechaLegible(f.fin, true);
  }
  if (f.inicio) return (verboEnCurso[cat] || "En curso") + " desde " + fechaLegible(f.inicio);
  if (f.fin) return fechaLegible(f.fin);
  return "";
}

// Campo de fecha del formulario: un botón que muestra la fecha elegida
// ("14 de marzo, 2026") y, al tocarlo, abre un calendario chico (ver
// "CALENDARIO PARA ELEGIR FECHA"). El valor de verdad va en un <input
// hidden> con el mismo id ("2026-03-14"), que es lo que lee leerCampoFecha.
function campoFechaHTML(id, valor, conDia) {
  return '<div class="f-fecha-campo">'
    + '<input type="hidden" id="' + id + '" value="' + escaparHTML(valor || "") + '">'
    + '<button type="button" class="f-fecha-boton" data-campo="' + id + '"' + (conDia ? ' data-con-dia="1"' : '') + ' aria-haspopup="dialog">'
    +   textoBotonFecha(valor)
    + '</button>'
    + '</div>';
}
function textoBotonFecha(valor) {
  const icono = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M9 3v4M15 3v4"/></svg>';
  if (!valor) return icono + '<span class="f-fecha-vacia">Elegir fecha</span>';
  return icono + '<span>' + escaparHTML(fechaLegible(valor)) + '</span>';
}
// Lee el valor elegido -> { valor: "2026-03" } ("" si no eligió nada).
function leerCampoFecha(id) {
  const el = document.getElementById(id);
  return { valor: el ? el.value : "" };
}

// ===== CALENDARIO PARA ELEGIR FECHA =====
// Un panelcito flotante: arriba el año con flechas ‹ ›, y los 12 meses
// como pastillas; al elegir el mes aparecen los días de ese mes (el día es
// opcional: "Sin día" se queda solo con el mes). Abajo, "Borrar". Flota
// sobre la página (position: fixed, pegado a su botón) porque la columna
// de color del formulario recorta lo que se sale.
let calendario = null;   // { boton, input, conDia, anio, mes, vista: "meses" | "dias", pop }

function abrirCalendario(boton) {
  if (calendario && calendario.boton === boton) { cerrarCalendario(); return; }
  cerrarCalendario();
  const input = document.getElementById(boton.dataset.campo);
  const f = partesFecha(input.value);
  let anio = f.anio ? Number(f.anio) : null;
  // "Terminé" vacío: parte en el año de "Empecé" (lo más probable).
  if (!anio && input.id === "f-fin") {
    const inicio = partesFecha(document.getElementById("f-inicio").value);
    if (inicio.anio) anio = Number(inicio.anio);
  }
  const pop = document.createElement("div");
  pop.className = "calendario";
  pop.setAttribute("role", "dialog");
  pop.setAttribute("aria-label", "Elegir fecha");
  document.body.appendChild(pop);
  calendario = {
    boton: boton, input: input, conDia: Boolean(boton.dataset.conDia), pop: pop,
    anio: anio || new Date().getFullYear(),
    mes: f.mes,
    vista: (boton.dataset.conDia && f.mes) ? "dias" : "meses"
  };
  boton.setAttribute("aria-expanded", "true");
  pop.addEventListener("click", clicEnCalendario);
  dibujarCalendario();
}

function cerrarCalendario() {
  if (!calendario) return;
  calendario.pop.remove();
  calendario.boton.setAttribute("aria-expanded", "false");
  calendario = null;
}

// Lo pone justo debajo de su botón (o arriba, si abajo no cabe).
function ubicarCalendario() {
  if (!calendario) return;
  if (!document.body.contains(calendario.boton)) { cerrarCalendario(); return; }
  const r = calendario.boton.getBoundingClientRect();
  const alto = calendario.pop.offsetHeight, ancho = calendario.pop.offsetWidth;
  let top = r.bottom + 6;
  if (top + alto > window.innerHeight - 8 && r.top - alto - 6 > 8) top = r.top - alto - 6;
  calendario.pop.style.top = top + "px";
  calendario.pop.style.left = Math.max(8, Math.min(window.innerWidth - ancho - 8, r.left)) + "px";
}

function dibujarCalendario() {
  const c = calendario;
  const elegido = partesFecha(c.input.value);
  const hoy = new Date();
  let html;
  if (c.vista === "meses") {
    html = '<div class="cal-cabeza">'
      + '<button type="button" class="cal-flecha" data-accion="anterior" aria-label="Año anterior">‹</button>'
      + '<span class="cal-titulo">' + c.anio + '</span>'
      + '<button type="button" class="cal-flecha" data-accion="siguiente" aria-label="Año siguiente">›</button>'
      + '</div>'
      + '<div class="cal-meses">' + MESES_CORTOS.map(function (m, i) {
        const esElegido = Number(elegido.anio) === c.anio && elegido.mes === i + 1;
        const esHoy = hoy.getFullYear() === c.anio && hoy.getMonth() === i;
        return '<button type="button" class="cal-celda' + (esElegido ? ' elegida' : '') + (esHoy ? ' hoy' : '') + '" data-accion="mes" data-mes="' + (i + 1) + '" aria-label="' + MESES_LARGOS[i] + ' ' + c.anio + '">' + m + '</button>';
      }).join("") + '</div>'
      + pieCalendario('');
  } else {
    // Días del mes, con la semana empezando el lunes.
    const primero = (new Date(c.anio, c.mes - 1, 1).getDay() + 6) % 7;
    const cuantos = new Date(c.anio, c.mes, 0).getDate();
    let dias = ["L", "M", "M", "J", "V", "S", "D"].map(function (d) { return '<span class="cal-dia-semana">' + d + '</span>'; }).join("");
    for (let i = 0; i < primero; i++) dias += '<span></span>';
    for (let d = 1; d <= cuantos; d++) {
      const esElegido = Number(elegido.anio) === c.anio && elegido.mes === c.mes && elegido.dia === d;
      const esHoy = hoy.getFullYear() === c.anio && hoy.getMonth() === c.mes - 1 && hoy.getDate() === d;
      dias += '<button type="button" class="cal-celda cal-dia' + (esElegido ? ' elegida' : '') + (esHoy ? ' hoy' : '') + '" data-accion="dia" data-dia="' + d + '">' + d + '</button>';
    }
    html = '<div class="cal-cabeza">'
      + '<button type="button" class="cal-flecha" data-accion="mes-anterior" aria-label="Mes anterior">‹</button>'
      + '<button type="button" class="cal-titulo cal-titulo-boton" data-accion="ver-meses">' + MESES_LARGOS[c.mes - 1] + ' ' + c.anio + '</button>'
      + '<button type="button" class="cal-flecha" data-accion="mes-siguiente" aria-label="Mes siguiente">›</button>'
      + '</div>'
      + '<div class="cal-dias">' + dias + '</div>'
      // El día es opcional: "Sin día" se queda solo con el mes.
      + pieCalendario('<button type="button" class="cal-texto" data-accion="sin-dia">Sin día (solo ' + MESES_LARGOS[c.mes - 1] + ')</button>');
  }
  c.pop.innerHTML = html;
  ubicarCalendario();
}

// Abajo del calendario: la opción extra (si hay) y "Borrar" (si ya hay
// una fecha elegida). Sin ninguna de las dos, no hay pie.
function pieCalendario(extra) {
  const borrar = calendario.input.value ? '<button type="button" class="cal-texto cal-borrar" data-accion="borrar">Borrar</button>' : '';
  if (!extra && !borrar) return '';
  return '<div class="cal-pie">' + (extra || '<span></span>') + borrar + '</div>';
}

function elegirFecha(valor) {
  const c = calendario;
  c.input.value = valor;
  c.boton.innerHTML = textoBotonFecha(valor);
  cerrarCalendario();
  c.boton.focus();
}

function clicEnCalendario(e) {
  // Que el clic no siga hacia el document: como el calendario se redibuja,
  // el botón tocado ya no estaría dentro de él y se cerraría solo.
  e.stopPropagation();
  const b = e.target.closest("[data-accion]");
  if (!b) return;
  const c = calendario;
  switch (b.dataset.accion) {
    case "anterior": c.anio--; break;
    case "siguiente": c.anio++; break;
    case "mes-anterior": if (--c.mes < 1) { c.mes = 12; c.anio--; } break;
    case "mes-siguiente": if (++c.mes > 12) { c.mes = 1; c.anio++; } break;
    case "ver-meses": c.vista = "meses"; break;
    case "mes":
      c.mes = Number(b.dataset.mes);
      if (c.conDia) { c.vista = "dias"; break; }
      elegirFecha(armarFecha(c.anio, c.mes, null)); return;
    case "dia": elegirFecha(armarFecha(c.anio, c.mes, Number(b.dataset.dia))); return;
    case "sin-dia": elegirFecha(armarFecha(c.anio, c.mes, null)); return;
    case "borrar": elegirFecha(""); return;
  }
  dibujarCalendario();
}

// Abrir con el botón; cerrar tocando fuera, con Esc, o al cambiar de vista.
document.addEventListener("click", function (e) {
  const boton = e.target.closest(".f-fecha-boton");
  if (boton) { abrirCalendario(boton); return; }
  if (calendario && !calendario.pop.contains(e.target)) cerrarCalendario();
});
document.addEventListener("keydown", function (e) {
  if (e.key === "Escape" && calendario) { const b = calendario.boton; cerrarCalendario(); b.focus(); }
});
window.addEventListener("scroll", ubicarCalendario, { passive: true });
window.addEventListener("resize", ubicarCalendario);

// ¿Esta categoría lleva lista de temporadas con nota? (hoy: anime)
// ¿Esta categoría lleva un bloque de citas? (frases del libro que quiero
// guardar). Se guardan en detalles.citas como [{ texto, pagina }, ...].
// Para sumar otra categoría, basta con agregarla a esta lista.
const categoriasConCitas = ["libros"];
function usaCitas(categoria) {
  return categoriasConCitas.indexOf(categoria) !== -1;
}
// Para meter texto escrito por mí dentro del HTML sin que un "<" lo rompa.
function escaparHTML(s) {
  if (s === null || s === undefined) return "";
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
function usaTemporadas(categoria) {
  return camposExtraDe(categoria).some(function (c) { return c.tipo === "temporadas"; });
}
// Promedio de las notas de las temporadas (solo las que tienen nota).
// Devuelve { exacto: 4.33, estrellas: 4.5, cuantas: 3 }, o null si
// ninguna temporada tiene nota todavía. "estrellas" va redondeado a media
// estrella, que es lo que se puede dibujar.
function promedioTemporadas(lista) {
  const notas = (lista || []).map(function (t) { return Number(t.nota) || 0; })
    .filter(function (n) { return n > 0; });
  if (notas.length === 0) return null;
  const exacto = notas.reduce(function (a, b) { return a + b; }, 0) / notas.length;
  return { exacto: exacto, estrellas: Math.round(exacto * 2) / 2, cuantas: notas.length };
}
// "24" -> "24 capítulos"; si escribí otra cosa ("24 + 2 OVA"), queda tal cual.
function textoCapitulos(valor) {
  if (!valor) return "";
  return /^\d+$/.test(valor) ? valor + (valor === "1" ? " capítulo" : " capítulos") : valor;
}

// ===== GUARDADO: YA NO ES localStorage =====
// Antes acá vivían "datosPorDefecto" y la función guardar() que escribía en
// localStorage (el cajón secreto de CADA navegador). Se borraron a propósito:
// ahora la única fuente de verdad son mi base de datos Postgres (en Neon) y
// mi servidor Express (bit-cora-backend). Todo se pide/guarda con fetch(),
// nunca con localStorage. Así puedo entrar desde cualquier compu y ver lo mismo.

// Busca una etiqueta de género por nombre (sin importar mayúsculas) en la
// lista que YA traje del backend (generosDisponibles). Si no existe, la creo
// en el backend con el siguiente color de la paleta, y la agrego a mi copia
// local (generosDisponibles) para no tener que volver a pedirla.
async function obtenerOCrearGenero(nombre) {
  const limpio = (nombre || "").trim();
  if (!limpio) return null;
  let tag = generosDisponibles.find(function (g) { return g.nombre.toLowerCase() === limpio.toLowerCase(); });
  if (!tag) {
    const respuesta = await fetchEscritura(API_URL + "/generos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      // "categoria" es la que hace que esta etiqueta quede propia de acá -
      // el mismo nombre creado en otra categoría sería una fila aparte.
      body: JSON.stringify({ nombre: limpio, color: paletaEtiquetas[generosDisponibles.length % paletaEtiquetas.length], categoria: categoriaActual })
    });
    tag = await respuesta.json();
    generosDisponibles.push(tag);
  }
  return tag;
}

// ===== CLAVE PARA EDITAR =====
// Ver la bitácora es público, pero crear, editar o borrar exige mi clave
// (el backend la revisa en cada POST/PUT/DELETE). La escribo una vez
// (al entrar, en la pantalla de inicio de sesión, o tocando mi usuario) y
// dura SOLO esta visita: queda en sessionStorage, que sobrevive a recargar
// la página en la misma pestaña, pero se borra al cerrarla (o al cerrar la
// app del teléfono). Así, cada vez que abro la bitácora la vuelvo a
// escribir yo. Sin clave, la página queda en "solo lectura": no se ven
// los botones de Nueva entrada, Editar ni Eliminar (ver .solo-lectura en
// style.css).
const LLAVE_CLAVE = "bitacora-clave";
// Antes la clave quedaba guardada para siempre (localStorage): si quedó
// alguna de esa época, la borro.
try { localStorage.removeItem(LLAVE_CLAVE); } catch (e) { /* nada que borrar */ }
function leerClave() {
  try { return sessionStorage.getItem(LLAVE_CLAVE) || ""; } catch (e) { return ""; }
}
function guardarClave(clave) {
  try {
    if (clave) sessionStorage.setItem(LLAVE_CLAVE, clave); else sessionStorage.removeItem(LLAVE_CLAVE);
  } catch (e) { /* sin sessionStorage: la clave dura hasta recargar */ }
  claveActual = clave;
  actualizarModoEdicion();
}
let claveActual = leerClave();
function puedeEditar() { return claveActual !== ""; }
function actualizarModoEdicion() {
  document.body.classList.toggle("solo-lectura", !puedeEditar());
  const chip = document.getElementById("usuario");
  if (chip) chip.title = puedeEditar() ? "Editando en esta visita (clic para salir)" : "Clic para escribir la clave y editar";
}

// Igual que fetch(), pero para lo que ESCRIBE en el backend: le agrega mi
// clave, y si algo sale mal lo avisa en pantalla y corta (lanza un error),
// para que el código que la llamó no siga como si se hubiera guardado.
async function fetchEscritura(url, opciones) {
  opciones = opciones || {};
  opciones.headers = Object.assign({}, opciones.headers, { "x-clave": claveActual });
  let respuesta;
  try {
    respuesta = await fetch(url, opciones);
  } catch (e) {
    mostrarAviso("No me pude conectar con el servidor. Revisa tu internet y vuelve a intentarlo.");
    throw e;
  }
  if (respuesta.status === 401) {
    guardarClave("");   // la clave guardada ya no sirve: vuelvo a solo lectura
    mostrarAviso("La clave no es correcta (o cambió). Toca tu usuario para escribirla de nuevo.");
    throw new Error("Sin permiso para escribir");
  }
  if (!respuesta.ok) {
    mostrarAviso("No se pudo guardar el cambio (error " + respuesta.status + "). Vuelve a intentarlo.");
    throw new Error("Error " + respuesta.status);
  }
  return respuesta;
}

// Le pregunta al backend si una clave es la correcta, sin guardar nada.
// Devuelve "ok", "mala" (el backend la rechazó) o "error" (no respondió).
async function comprobarClave(clave) {
  try {
    const respuesta = await fetch(API_URL + "/verificar-clave", { method: "POST", headers: { "x-clave": clave } });
    if (respuesta.ok) return "ok";
    return respuesta.status === 401 ? "mala" : "error";
  } catch (e) {
    return "error";
  }
}

// Un aviso flotante abajo de la pantalla, que se va solo a los segundos.
function mostrarAviso(texto) {
  let aviso = document.getElementById("aviso");
  if (!aviso) {
    aviso = document.createElement("div");
    aviso.id = "aviso";
    aviso.className = "aviso";
    aviso.setAttribute("role", "status");
    document.body.appendChild(aviso);
  }
  aviso.textContent = texto;
  aviso.classList.add("visible");
  clearTimeout(mostrarAviso.espera);
  mostrarAviso.espera = setTimeout(function () { aviso.classList.remove("visible"); }, 5000);
}

// Ventana para escribir la clave (o para "salir" si ya la tengo guardada).
// La clave se comprueba con el backend ANTES de guardarla.
function abrirVentanaClave() {
  const overlay = document.createElement("div");
  overlay.className = "modal-overlay";
  if (puedeEditar()) {
    overlay.innerHTML =
      '<div class="modal-caja">'
      +   '<p class="modal-mensaje">Estás editando en esta visita. ¿Quieres salir? (La bitácora se seguirá viendo, pero sin poder editarla.)</p>'
      +   '<div class="modal-acciones">'
      +     '<button class="btn" id="clave-cancelar">Cancelar</button>'
      +     '<button class="btn btn-primario" id="clave-salir">Salir</button>'
      +   '</div>'
      + '</div>';
  } else {
    overlay.innerHTML =
      '<form class="modal-caja" id="clave-form">'
      +   '<p class="modal-mensaje">Escribe tu clave para editar.</p>'
      +   '<input class="clave-input" id="clave-input" type="password" autocomplete="new-password" placeholder="Clave">'
      +   '<p class="clave-error" id="clave-error"></p>'
      +   '<div class="modal-acciones">'
      +     '<button type="button" class="btn" id="clave-cancelar">Cancelar</button>'
      +     '<button type="submit" class="btn btn-primario" id="clave-entrar">Entrar</button>'
      +   '</div>'
      + '</form>';
  }
  document.body.appendChild(overlay);
  function cerrar() { overlay.remove(); }
  overlay.addEventListener("click", function (e) { if (e.target === overlay) cerrar(); });
  overlay.querySelector("#clave-cancelar").addEventListener("click", cerrar);
  const salir = overlay.querySelector("#clave-salir");
  if (salir) {
    salir.addEventListener("click", function () { guardarClave(""); cerrar(); mostrarAviso("Saliste: la bitácora queda en solo lectura."); });
    return;
  }
  const input = overlay.querySelector("#clave-input");
  const error = overlay.querySelector("#clave-error");
  const entrar = overlay.querySelector("#clave-entrar");
  input.focus();
  overlay.querySelector("#clave-form").addEventListener("submit", async function (e) {
    e.preventDefault();
    const clave = input.value;
    if (!clave) return;
    entrar.disabled = true;
    entrar.textContent = "Comprobando...";
    error.textContent = "";
    const resultado = await comprobarClave(clave);
    if (resultado === "ok") {
      guardarClave(clave);
      cerrar();
      mostrarAviso("Listo: ya puedes editar.");
      return;
    }
    error.textContent = resultado === "mala" ? "Esa clave no es correcta." : "No me pude conectar con el servidor.";
    entrar.disabled = false;
    entrar.textContent = "Entrar";
  });
}

// Escapa comillas y "&" para poder meter texto dentro de value="...".
// Sin esto, si un título tuviera comillas, rompería el HTML del input.
function escaparAtributo(s) {
  return escaparHTML(s);
}

// ===== ELEMENTOS DEL HTML Y ESTADO GLOBAL =====
// Referencias a los elementos del HTML que voy a estar reescribiendo todo
// el tiempo. Las guardo una sola vez acá para no llamar getElementById en
// cada función.
const galeria = document.getElementById("galeria");
const tituloCategoria = document.getElementById("titulo-categoria");
const contadorEntradas = document.getElementById("contador-entradas");
const listaCategorias = document.getElementById("lista-categorias");
const contenido = document.getElementById("contenido");

// Variables de estado: van cambiando mientras uso la app, y varias funciones
// las leen/escriben. No son datos que se guarden en ningún lado - son solo
// "en qué pantalla/paso estoy ahora mismo".
let categoriaActual = null;  // categoría abierta (ej: "peliculas")
let fichaActual = null;      // índice (en entradasActuales) de la película abierta en su ficha
let portadaSubida = "";      // imagen subida desde el computador (mientras el formulario está abierto)
let indiceEditando = null;   // índice de la ficha que se está editando (null = ficha nueva)
let estrellasFormulario = 0; // calificación elegida en el formulario, con clic directo
let citasFormulario = [];      // citas (texto + página) que se están editando en el formulario (libros)
let temporadasFormulario = []; // temporadas (nombre + nota) que se están editando en el formulario (anime)
let generosSeleccionados = []; // nombres de las etiquetas elegidas en el formulario actual
let indiceArrastrado = null; // índice de la tarjeta que se está arrastrando en la grilla
let entradasActuales = [];   // lo que trajo el backend de la categoría abierta ahora mismo
                              // (se llena en recargarEntradasActuales(); YA NO es data[categoriaActual])
let generosDisponibles = []; // lista de etiquetas de género que trajo el backend
                              // (se llena en cargarGeneros(); YA NO es data.generos)
let posicionGaleria = null;  // altura (scroll) de la galería al abrir una ficha, para volver ahí
                              // al salir (null = no hay que volver a ninguna altura)

// Ícono de papelera para el botón "Eliminar" de la ficha (usa currentColor
// para heredar el rojo definido en .btn-eliminar).
const iconoPapelera = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>';

// Cuántas entradas hay en cada categoría - se lo pido al backend con UNA
// sola consulta (GROUP BY), en vez de traer la lista completa de las 6
// categorías solo para contarlas. Lo uso para el numerito del sidebar.
let conteos = {};
async function cargarConteos() {
  const respuesta = await fetch(API_URL + "/entradas-conteo");
  const filas = await respuesta.json();
  conteos = {};
  filas.forEach(function (f) { conteos[f.categoria] = Number(f.cantidad); });
}

// Refresca los conteos y vuelve a dibujar el sidebar con los números al
// día. Como reconstruir el sidebar borra la clase "activa", hay que volver
// a marcarla después.
async function actualizarSidebar() {
  await cargarConteos();
  construirSidebar();
  marcarCategoriaActiva();
}

// Dibuja las "pastillas" de la barra superior: primero "Inicio" y después
// una por categoría (puntito de color + nombre + cantidad). Se llama cada
// vez que cambian los conteos (ver actualizarSidebar), no solo al arrancar.
function construirSidebar() {
  listaCategorias.innerHTML = '<li class="cat-item" data-cat="inicio">Inicio</li>'
    + categorias.map(function (c) {
      const cantidad = conteos.hasOwnProperty(c.id) ? conteos[c.id] : 0;
      // --color-cat queda disponible para .cat-item.activa y .cat-punto en
      // el CSS (el acento pastel propio de esta categoría).
      return '<li class="cat-item" data-cat="' + c.id + '" style="--color-cat:' + c.color + ';--circulo-cat:' + c.circulo + ';--texto-cat:' + c.texto + '">'
        + '<span class="cat-punto"></span>'
        + '<span class="cat-nombre">' + titulos[c.id] + '</span>'
        + '<span class="cat-conteo">' + cantidad + '</span>'
        + '</li>';
    }).join("")
    // Las estadísticas van al final, con la pareja verde oscuro + lila.
    + '<li class="cat-item cat-estadisticas" data-cat="estadisticas" style="--color-cat:var(--verde-oscuro);--texto-cat:var(--lila)">Estadísticas</li>';

  listaCategorias.querySelectorAll(".cat-item").forEach(function (li) {
    li.addEventListener("click", function () {
      if (li.dataset.cat === "inicio") mostrarInicio();
      else if (li.dataset.cat === "estadisticas") mostrarEstadisticas();
      else abrirCategoria(li.dataset.cat);
    });
  });
}

// Marca la pastilla de la vista abierta (clase "activa") y se la quita a
// las demás. Sin categoría abierta (categoriaActual = null) es el inicio.
function marcarCategoriaActiva() {
  listaCategorias.querySelectorAll(".cat-item").forEach(function (li) {
    li.classList.toggle("activa", li.dataset.cat === (categoriaActual || vistaEspecial || "inicio"));
  });
}

// ===== ESTRELLAS =====
// Estrella dibujada a mano (no el carácter "★" de la fuente): así conozco
// su geometría exacta y el recorte al 50% cae justo en la mitad real de la
// figura, en vez de la mitad "visual" del cajón de texto (que con la fuente
// dejaba la estrella casi completa en vez de a la mitad).
const SVG_ESTRELLA = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87L18.18 21 12 17.77 5.82 21 7 14.14l-5-4.87 6.91-1.01L12 2z"/></svg>';

// Dibuja 5 estrellas de solo lectura; cada una se llena 100%, 50% o 0%
// según la nota "n". La uso en las tarjetas de la galería.
function estrellasHTML(n) {
  let s = '<span class="estrellas-cont">';
  for (let i = 1; i <= 5; i++) {
    let ancho = 0;
    if (n >= i) ancho = 100;              // estrella entera
    else if (n >= i - 0.5) ancho = 50;    // media estrella
    s += '<span class="estrella"><span class="e-fondo">' + SVG_ESTRELLA + '</span>'
       + '<span class="e-frente" style="width:' + ancho + '%">' + SVG_ESTRELLA + '</span></span>';
  }
  return s + '</span>';
}
// Igual que la anterior, pero agrega dos zonas clickeables por estrella:
// la mitad izquierda vale i-0.5 y la derecha vale i. La uso en el formulario
// y en la ficha, donde sí se puede calificar haciendo clic.
function estrellasEditablesHTML(n) {
  let s = '<span class="estrellas-cont editable">';
  for (let i = 1; i <= 5; i++) {
    let ancho = 0;
    if (n >= i) ancho = 100;
    else if (n >= i - 0.5) ancho = 50;
    s += '<span class="estrella">'
       +   '<span class="e-fondo">' + SVG_ESTRELLA + '</span>'
       +   '<span class="e-frente" style="width:' + ancho + '%">' + SVG_ESTRELLA + '</span>'
       +   '<span class="zona izq" data-val="' + (i - 0.5) + '"></span>'
       +   '<span class="zona der" data-val="' + i + '"></span>'
       + '</span>';
  }
  return s + '</span>';
}

// ===== ETIQUETAS DE GÉNERO =====
// Lectura (ficha): pastillas de color, sin interacción. "nombres" es el
// arreglo de nombres de género que trae la entrada (viene ya armado desde
// el backend, ver adaptarEntrada más abajo).
function etiquetasHTML(nombres) {
  if (!nombres || nombres.length === 0) return "—";
  return nombres.map(function (n) {
    const tag = generosDisponibles.find(function (g) { return g.nombre === n; });
    const color = tag ? tag.color : "#e5e5e5";   // por si el género se borró y ya no está en la lista
    return '<span class="etiqueta-genero" style="background:' + escaparHTML(color) + '">' + escaparHTML(n) + '</span>';
  }).join(" ");
}
// Edición (formulario). Se dibujan dos cosas:
//   - en la fila Género, SOLO las etiquetas elegidas (#f-etiquetas-elegidas);
//     un clic en una la desmarca;
//   - dentro del cajón (#f-etiquetas), TODAS las existentes, marcando las
//     elegidas; un clic prende/apaga, y cada una trae su "×" para borrarla
//     del todo (no solo desmarcarla).
function renderEtiquetasFormulario() {
  const cont = document.getElementById("f-etiquetas");
  if (!cont) return;   // el formulario todavía no está en pantalla
  cont.innerHTML = generosDisponibles.map(function (g) {
    const activa = generosSeleccionados.indexOf(g.nombre) !== -1;
    return '<span class="etiqueta-genero' + (activa ? " activa" : " inactiva") + '" data-genero="'
      + escaparHTML(g.nombre) + '" style="background:' + escaparHTML(g.color) + '">' + escaparHTML(g.nombre)
      + '<span class="etiqueta-quitar" data-quitar="' + escaparHTML(g.nombre) + '" title="Eliminar etiqueta">×</span>'
      + '</span>';
  }).join("");

  const elegidas = document.getElementById("f-etiquetas-elegidas");
  if (!elegidas) return;
  elegidas.innerHTML = generosSeleccionados.length
    ? generosSeleccionados.map(function (nombre) {
        const tag = generosDisponibles.find(function (g) { return g.nombre === nombre; });
        const color = tag ? tag.color : "#e5e5e5";
        return '<span class="etiqueta-genero activa" data-genero="' + escaparHTML(nombre) + '" style="background:' + escaparHTML(color) + '" title="Quitar">'
          + escaparHTML(nombre) + '<span class="etiqueta-x">×</span></span>';
      }).join("")
    : '<span class="sin-generos">Sin género todavía</span>';
}

// Cierra el cajón de géneros al hacer clic en cualquier otro lado. Se usa
// "mousedown" (y no "click") porque al marcar una etiqueta, el cajón se
// redibuja por dentro: para cuando llega el "click", el elemento
// clickeado ya no está en la página y parecería un clic "afuera".
document.addEventListener("mousedown", function (e) {
  const cajon = document.getElementById("f-generos-cajon");
  if (!cajon || cajon.hidden) return;
  if (cajon.contains(e.target) || e.target.closest("#f-generos-abrir")) return;
  cajon.hidden = true;
});

// Borra una etiqueta de género DE RAÍZ en el backend (no solo la desmarca
// acá). Gracias al ON DELETE CASCADE de la tabla puente, el backend ya se
// encarga de sacarla de cualquier entrada que la tuviera puesta.
async function eliminarGenero(nombre) {
  const tag = generosDisponibles.find(function (g) { return g.nombre === nombre; });
  if (!tag) return;
  await fetchEscritura(API_URL + "/generos/" + tag.id, { method: "DELETE" });
  await cargarGeneros();   // refresco mi copia local con la lista real, ya sin esa etiqueta
  const pos = generosSeleccionados.indexOf(nombre);
  if (pos !== -1) generosSeleccionados.splice(pos, 1);   // por si estaba elegida en el formulario abierto
  renderEtiquetasFormulario();
}

// Reemplaza el contenido de #galeria con un fundido corto, en vez de un
// cambio instantáneo - la uso cada vez que cambio de "vista" (galería <->
// ficha <-> formulario). El "void galeria.offsetWidth" obliga al navegador
// a procesar el quite de la clase ANTES de volver a ponerla: si no, como
// pasa todo en el mismo instante, el navegador no vuelve a disparar la
// animación (la da por "ya hecha" de la vez anterior).
function establecerGaleria(html) {
  if (typeof cerrarCalendario === "function") cerrarCalendario();   // un calendario abierto no sobrevive al cambio de vista
  galeria.innerHTML = html;
  galeria.classList.remove("entrada-vista");
  void galeria.offsetWidth;
  galeria.classList.add("entrada-vista");
}

// ===== RUTAS: el botón "atrás" (y recargar sin perder dónde estaba) =====
// Cada vista deja su "dirección" después del # en la barra del navegador:
//   (nada)                 -> el inicio
//   #libros                -> la galería de libros
//   #libros/ficha/12       -> la ficha de la entrada con id 12
//   #libros/editar/12      -> el formulario editando esa entrada
//   #libros/nueva          -> el formulario de una entrada nueva
// Así el navegador guarda un historial de verdad: el botón "atrás" del
// teléfono vuelve a la vista anterior en vez de cerrar la app, y si recargo
// la página (o mando el link), abre directo esa vista.
//
// En el historial también anoto cuántos pasos hay que retroceder para
// volver a la galería ("pasos"), y si el formulario se abrió desde la ficha
// ("alFicha"). Así "← volver", "Cancelar" y "Guardar" retroceden en el
// historial en vez de amontonar páginas nuevas.
function rutaActual() {
  return decodeURIComponent(location.hash.replace(/^#/, ""));
}

// Pone "ruta" en la barra. Por defecto es una página NUEVA en el historial;
// con { reemplazar: true } pisa la actual (para no dejar en el historial
// algo que ya no existe, como el formulario después de guardar). Si la
// barra ya dice eso (por ejemplo, porque llegué apretando "atrás"), no hace nada.
function marcarRuta(ruta, opciones) {
  opciones = opciones || {};
  if (rutaActual() === ruta) return;
  const url = location.pathname + location.search + (ruta ? "#" + ruta : "");
  if (opciones.reemplazar) history.replaceState(opciones.estado || null, "", url);
  else history.pushState(opciones.estado || null, "", url);
}

function estadoHistorial() {
  return history.state || {};
}

// "← volver", y al terminar de guardar o eliminar: de vuelta a la galería,
// retrocediendo en el historial si se puede (si no - por ejemplo, entré
// directo con el link de la ficha - la dibujo pisando la vista actual).
function volverAGaleria() {
  const pasos = estadoHistorial().pasos;
  if (pasos) history.go(-pasos);
  else mostrarGaleria();
}

// Dibuja la vista que dice una ruta. La usan el botón "atrás"/"adelante"
// (popstate) y la carga inicial cuando el link ya trae un #.
async function irARuta(ruta) {
  const partes = ruta.split("/");
  const cat = partes[0];
  if (cat === "estadisticas") return mostrarEstadisticas();
  if (!cat || !categoriaPorId(cat)) {
    if (ruta) marcarRuta("", { reemplazar: true });   // ruta rara: al inicio
    return mostrarInicio();
  }
  if (partes.length === 1) {
    if (cat === categoriaActual) return mostrarGaleria();   // misma categoría: conserva la altura
    return abrirCategoria(cat);
  }

  // Ficha o formulario: necesito las entradas de esa categoría cargadas.
  const id = Number(partes[2]);
  const buscar = function () {
    return entradasActuales.findIndex(function (p) { return p.id === id; });
  };
  if (cat !== categoriaActual || (partes[1] !== "nueva" && buscar() === -1)) {
    entrarACategoria(cat);
    tituloCategoria.textContent = titulos[cat];
    galeria.innerHTML = '<p class="vacio">Cargando...</p>';
    try {
      await cargarGeneros();
      await Promise.all([recargarEntradasActuales(), actualizarSidebar()]);
    } catch (e) {
      if (categoriaActual === cat) mostrarErrorCarga(function () { irARuta(ruta); });
      return;
    }
    if (categoriaActual !== cat) return;   // mientras cargaba me fui a otra parte
    const n = entradasActuales.length;
    contadorEntradas.innerHTML = '<span class="contador-numero">' + n + '</span>' + (n === 1 ? "entrada" : "entradas");
  }

  if (partes[1] === "nueva") {
    if (puedeEditar()) mostrarFormulario(); else mostrarGaleria();
    return;
  }
  const i = buscar();
  if (i === -1) { mostrarGaleria(); return; }   // esa entrada ya no existe
  if (partes[1] === "editar" && puedeEditar()) mostrarFormulario(i);
  else mostrarFicha(i);
}

// El navegador decide solo a qué altura dejar la página al ir "atrás";
// prefiero manejarlo yo (posicionGaleria), así no pelean.
if ("scrollRestoration" in history) history.scrollRestoration = "manual";
window.addEventListener("popstate", function () {
  cerrarVentanasAbiertas();
  irARuta(rutaActual());
});

// Si "atrás" me saca de una vista con una ventanita abierta (confirmar
// eliminar, la clave), la cierro: si no, quedaría flotando sobre otra vista.
function cerrarVentanasAbiertas() {
  document.querySelectorAll(".modal-overlay").forEach(function (el) { el.remove(); });
}

// ===== ABRIR CATEGORÍA Y GALERÍA =====
// Se llama al hacer clic en una categoría del sidebar.
// Salgo del inicio y "tiño" toda la página con los colores de esta
// categoría: los dejo como variables CSS en el <body>, y desde ahí los usan
// el fondo, el encabezado-afiche, los botones, las tarjetas, la ficha y el
// formulario (ver "DENTRO DE UNA CATEGORÍA" en style.css).
function entrarACategoria(cat) {
  categoriaActual = cat;
  vistaEspecial = null;
  contenido.classList.remove("en-estadisticas");
  marcarCategoriaActiva();
  contenido.classList.remove("en-inicio");
  const c = categoriaPorId(cat);
  document.body.classList.add("en-categoria");
  document.body.dataset.categoria = cat;   // para estilos propios de una categoría (ej: los libros, ver style.css)
  document.body.style.setProperty("--color-cat", c.color);
  document.body.style.setProperty("--circulo-cat", c.circulo);
  document.body.style.setProperty("--texto-cat", c.texto);
  document.body.style.setProperty("--numero-cat", c.numero);
}

async function abrirCategoria(cat) {
  marcarRuta(cat);   // nueva "página" en el historial: "atrás" vuelve a donde estaba
  entrarACategoria(cat);
  window.scrollTo(0, 0);
  posicionGaleria = null;   // categoría recién abierta: la galería parte desde arriba
  filtros = filtrosVacios(); // y sin la búsqueda de la categoría anterior
  // Los géneros son independientes por categoría (Libros no ve las
  // etiquetas de Películas, ni al revés) - por eso hay que volver a
  // pedirlos cada vez que cambio de categoría, no solo una vez al arrancar.
  await cargarGeneros();
  await mostrarGaleria();
}

// ===== INICIO: un mosaico de "afiches" (cuadrado + círculo) =====
// Pide las entradas de las 6 categorías a la vez (en paralelo) y arma un
// mosaico de bloques de color de distintos tamaños, como la paleta: un
// bloque con el saludo y mi foto, y un afiche por categoría, con el número
// de entradas dentro de su círculo (al pasar el mouse, el círculo muestra
// una de sus portadas).
async function mostrarInicio() {
  marcarRuta("");
  categoriaActual = null;
  vistaEspecial = null;
  portadaEnModoMover = null;
  marcarCategoriaActiva();
  contenido.classList.remove("en-estadisticas");
  contenido.classList.add("en-inicio");
  quitarTinte();   // saco el "tinte" de la última categoría abierta
  window.scrollTo(0, 0);
  galeria.innerHTML = '<p class="vacio">Cargando...</p>';

  let listas;
  try {
    listas = await Promise.all(categorias.map(function (c) {
      return fetch(API_URL + "/entradas/" + c.id)
        .then(function (r) { if (!r.ok) throw new Error("Error " + r.status); return r.json(); })
        .then(function (filas) { return filas.map(adaptarEntrada); });
    }));
  } catch (e) {
    if (categoriaActual === null && vistaEspecial === null) mostrarErrorCarga(mostrarInicio);
    return;
  }
  // Si mientras cargaba se abrió una categoría (o las estadísticas), no piso esa vista.
  if (categoriaActual !== null || vistaEspecial !== null) return;

  // De paso actualizo los numeritos de la barra superior con lo que ya traje.
  const porCategoria = {};
  conteos = {};
  categorias.forEach(function (c, i) {
    porCategoria[c.id] = listas[i];
    conteos[c.id] = listas[i].length;
  });
  construirSidebar();
  marcarCategoriaActiva();

  const hora = new Date().getHours();
  const saludo = hora < 12 ? "Buenos días" : (hora < 20 ? "Buenas tardes" : "Buenas noches");
  const fecha = new Date().toLocaleDateString("es-CL", { weekday: "long", day: "numeric", month: "long" });
  // Bloque del saludo: verde oscuro + círculo lila (con mi foto adentro).
  let html = '<section class="bento">'
    + '<div class="tile tile-saludo">'
    +   '<div class="saludo-textos">'
    +     '<p class="saludo-fecha">' + fecha + '</p>'
    +     '<h1 class="saludo-titulo">' + saludo + ',<br><em>' + USUARIO.nombre + '</em>.</h1>'
    +   '</div>'
    +   '<span class="tile-circulo saludo-circulo">' + avatarHTML("avatar-saludo") + '</span>'
    + '</div>';

  // Un afiche por categoría. La portada del círculo es la primera con foto
  // (en el orden que les di en la grilla); si no hay ninguna, el círculo
  // queda solo con el número.
  html += categorias.map(function (c, i) {
    const lista = porCategoria[c.id];
    const conFoto = lista.find(function (p) { return p.portada; });
    const foto = conFoto ? '<span class="circulo-foto" ' + estiloPortada(conFoto) + '></span>' : '';
    return '<button class="tile tile-' + c.id + (conFoto ? ' con-foto' : '') + '" data-cat="' + c.id + '" style="'
      + '--color-cat:' + c.color + ';--circulo-cat:' + c.circulo + ';--texto-cat:' + c.texto + ';--numero-cat:' + c.numero
      + ';animation-delay:' + (60 + i * 60) + 'ms">'
      + '<span class="tile-nombre">' + c.nombre + '</span>'
      + '<span class="tile-flecha">→</span>'
      + '<span class="tile-circulo">'
      +   foto
      +   '<span class="tile-numero">' + lista.length + '</span>'
      + '</span>'
      + '<span class="tile-conteo">' + (lista.length === 1 ? 'entrada' : 'entradas') + '</span>'
      + '</button>';
  }).join("") + '</section>';

  establecerGaleria(html);
}

// ===== ESTADÍSTICAS =====
// Una vista aparte (pestaña "Estadísticas" en la barra de arriba, ruta
// #estadisticas) con números de toda la bitácora: cifras grandes, cuántas
// cosas terminé mes a mes, por categoría, los géneros que más se repiten,
// cómo pongo las estrellas y las favoritas (5 estrellas). Arriba se elige
// el año (o "Todo").
// Cada entrada cuenta en la fecha en que la vi (películas) o la terminé
// (el resto) - ver "FECHAS". Lo que está en curso o no tiene fecha no
// cuenta al elegir un año (se avisa cuántas son), pero sí en "Todo".
// Los gráficos usan UN solo color (--pizarra): los pastel de las categorías
// son muy claros y parecidos entre sí para distinguir barras; cada
// categoría se reconoce por su nombre (el puntito de color es adorno).
let vistaEspecial = null;          // "estadisticas" mientras esa vista está abierta
let periodoEstadisticas = null;    // año elegido ("2026") o "todo"
let datosEstadisticas = [];        // [{ cat, p, fecha }] de todas las categorías

const NOMBRES_MES = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio",
  "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];
const INICIALES_MES = ["E", "F", "M", "A", "M", "J", "J", "A", "S", "O", "N", "D"];
// { anio: "2026", mes: 2 (0-11, o null si solo tiene el año) } de la
// fecha en que la vi / terminé, o null si no tiene (o está en curso).
function fechaDe(p, cat) {
  const f = partesFecha(fechaFinal(p, cat));
  if (!f.anio) return null;
  return { anio: f.anio, mes: f.mes ? f.mes - 1 : null };
}

// El primer número de un texto libre ("unas 40 horas" -> 40, "1.200" ->
// 1200, "12,5" -> 12.5). Sin número: 0.
function numeroDe(s) {
  const t = String(s || "").replace(/(\d)\.(\d{3})(?!\d)/g, "$1$2").replace(",", ".");
  const m = t.match(/\d+(\.\d+)?/);
  return m ? Number(m[0]) : 0;
}
function formatoEntero(n) { return Math.round(n).toLocaleString("es-CL"); }
function formatoDecimal(n) { return n.toFixed(1).replace(".", ","); }

// Saca el "tinte" de la última categoría abierta (lo usan el inicio y las estadísticas).
function quitarTinte() {
  document.body.classList.remove("en-categoria");
  delete document.body.dataset.categoria;
  ["--color-cat", "--circulo-cat", "--texto-cat", "--numero-cat"].forEach(function (v) {
    document.body.style.removeProperty(v);
  });
}

async function mostrarEstadisticas() {
  marcarRuta("estadisticas");
  categoriaActual = null;
  vistaEspecial = "estadisticas";
  portadaEnModoMover = null;
  marcarCategoriaActiva();
  contenido.classList.remove("en-inicio");
  contenido.classList.add("en-estadisticas");
  quitarTinte();
  window.scrollTo(0, 0);
  galeria.innerHTML = '<p class="vacio">Cargando...</p>';

  let listas;
  try {
    listas = await Promise.all(categorias.map(function (c) {
      return fetch(API_URL + "/entradas/" + c.id)
        .then(function (r) { if (!r.ok) throw new Error("Error " + r.status); return r.json(); })
        .then(function (filas) { return filas.map(adaptarEntrada); });
    }));
  } catch (e) {
    if (vistaEspecial === "estadisticas") mostrarErrorCarga(mostrarEstadisticas);
    return;
  }
  if (vistaEspecial !== "estadisticas") return;   // mientras cargaba me fui a otra parte

  datosEstadisticas = [];
  conteos = {};
  categorias.forEach(function (c, i) {
    conteos[c.id] = listas[i].length;
    listas[i].forEach(function (p) { datosEstadisticas.push({ cat: c, p: p, fecha: fechaDe(p, c.id), curso: estaEnCurso(p, c.id) }); });
  });
  construirSidebar();
  marcarCategoriaActiva();
  dibujarEstadisticas();
}

// Columnas verticales (mes a mes, años, estrellas). "columnas" es una lista
// de { etiqueta, valor, tip }; el número solo va arriba de la más alta (el
// resto está en el globito al pasar el mouse o tocar, y en la tabla).
function columnasHTML(columnas, nombre) {
  const max = Math.max.apply(null, columnas.map(function (c) { return c.valor; }).concat([1]));
  let marcadaMax = false;
  return '<div class="est-columnas" role="img" aria-label="' + escaparHTML(nombre) + '">'
    + columnas.map(function (c) {
      const esMax = c.valor === max && c.valor > 0 && !marcadaMax;
      if (esMax) marcadaMax = true;
      return '<div class="est-col" tabindex="0" data-tip="' + escaparHTML(c.tip) + '" aria-label="' + escaparHTML(c.tip) + '">'
        + '<div class="est-col-area">'
        +   (esMax ? '<span class="est-col-valor">' + c.valor + '</span>' : '')
        +   (c.valor > 0 ? '<span class="est-col-barra" style="height:' + (c.valor / max * 100) + '%"></span>' : '')
        + '</div>'
        + '<span class="est-col-etiqueta">' + escaparHTML(c.etiqueta) + '</span>'
        + '</div>';
    }).join("")
    + '</div>';
}

// Barras horizontales con el nombre a la izquierda y el número en la punta.
// "filas": { nombre (HTML), valor, extra (HTML opcional, a la derecha) }.
function barrasHTML(filas) {
  const max = Math.max.apply(null, filas.map(function (f) { return f.valor; }).concat([1]));
  return '<div class="est-barras">' + filas.map(function (f) {
    return '<div class="est-fila">'
      + '<span class="est-fila-nombre">' + f.nombre + '</span>'
      + '<span class="est-fila-pista">'
      +   (f.valor > 0 ? '<span class="est-fila-barra" style="width:' + (f.valor / max * 100) + '%"></span>' : '')
      +   '<span class="est-fila-valor">' + f.valor + '</span>'
      + '</span>'
      + (f.extra !== undefined ? '<span class="est-fila-extra">' + f.extra + '</span>' : '')
      + '</div>';
  }).join("") + '</div>';
}

function promedioEstrellas(lista) {
  const conNota = lista.filter(function (e) { return e.p.estrellas > 0; });
  if (!conNota.length) return null;
  return conNota.reduce(function (s, e) { return s + e.p.estrellas; }, 0) / conNota.length;
}

// "Películas 2 · Libros 3": de qué categorías es un grupo de entradas.
function desgloseCategorias(lista) {
  return categorias.map(function (c) {
    const n = lista.filter(function (e) { return e.cat.id === c.id; }).length;
    return n ? c.nombre + " " + n : "";
  }).filter(Boolean).join(" · ");
}

function dibujarEstadisticas() {
  const todas = datosEstadisticas;
  // Años que aparecen, del más nuevo al más viejo.
  const anios = [];
  todas.forEach(function (e) { if (e.fecha && anios.indexOf(e.fecha.anio) === -1) anios.push(e.fecha.anio); });
  anios.sort().reverse();
  // Por defecto, el año actual (si ya hay algo anotado en él); si no, todo.
  if (periodoEstadisticas === null || (periodoEstadisticas !== "todo" && anios.indexOf(periodoEstadisticas) === -1)) {
    const actual = String(new Date().getFullYear());
    periodoEstadisticas = anios.indexOf(actual) !== -1 ? actual : "todo";
  }
  const esTodo = periodoEstadisticas === "todo";
  const lista = esTodo ? todas : todas.filter(function (e) { return e.fecha && e.fecha.anio === periodoEstadisticas; });
  const enCurso = todas.filter(function (e) { return e.curso; }).length;
  const sinAnio = todas.filter(function (e) { return !e.fecha && !e.curso; }).length;

  // --- Encabezado: título + selector de año ---
  const pastilla = function (valor, texto) {
    return '<button type="button" class="est-periodo' + (periodoEstadisticas === valor ? ' activo' : '') + '" data-periodo="' + valor + '"'
      + (periodoEstadisticas === valor ? ' aria-pressed="true"' : ' aria-pressed="false"') + '>' + texto + '</button>';
  };
  let html = '<section class="estadisticas">'
    + '<div class="est-cabecera">'
    +   '<div><p class="est-eyebrow">Tu bitácora en números</p><h1 class="est-titulo">Estadísticas</h1></div>'
    +   '<div class="est-periodos">' + anios.slice(0, 6).map(function (a) { return pastilla(a, a); }).join("") + pastilla("todo", "Todo") + '</div>'
    + '</div>';
  if (!esTodo && (sinAnio || enCurso)) {
    const partes = [];
    if (enCurso) partes.push(enCurso + " en curso");
    if (sinAnio) partes.push(sinAnio + " sin fecha");
    html += '<p class="est-nota">' + partes.join(" y ") + ': no ' + (enCurso + sinAnio === 1 ? 'cuenta' : 'cuentan')
      + ' en un año hasta que ' + (enCurso ? 'la termines o ' : '') + 'le pongas fecha (sí en «Todo»).</p>';
  }

  if (lista.length === 0) {
    html += '<p class="vacio">No hay nada anotado ' + (esTodo ? 'todavía' : 'en ' + periodoEstadisticas) + '.</p></section>';
    establecerGaleria(html);
    activarEstadisticas();
    return;
  }

  // --- Cifras grandes ---
  const prom = promedioEstrellas(lista);
  const paginas = lista.filter(function (e) { return e.cat.id === "libros"; })
    .reduce(function (s, e) { return s + numeroDe(e.p.detalles.paginas); }, 0);
  const horas = lista.filter(function (e) { return e.cat.id === "juegos"; })
    .reduce(function (s, e) { return s + numeroDe(e.p.detalles.horas); }, 0);
  const cifra = function (clase, valor, etiqueta) {
    return '<div class="est-cifra ' + clase + '"><span class="est-cifra-circulo">' + valor + '</span>'
      + '<span class="est-cifra-etiqueta">' + etiqueta + '</span></div>';
  };
  html += '<div class="est-cifras">'
    + cifra("cifra-entradas", formatoEntero(lista.length), lista.length === 1 ? "entrada" : "entradas")
    + cifra("cifra-estrellas", prom === null ? "—" : formatoDecimal(prom), "estrellas en promedio")
    + cifra("cifra-paginas", formatoEntero(paginas), "páginas leídas")
    + cifra("cifra-horas", formatoEntero(horas), "horas jugadas")
    + '</div>';

  // --- Mes a mes (un año) o año a año (todo) ---
  let columnas, tituloTiempo, notaTiempo = "";
  if (!esTodo) {
    columnas = NOMBRES_MES.map(function (nombre, m) {
      const delMes = lista.filter(function (e) { return e.fecha.mes === m; });
      return { etiqueta: INICIALES_MES[m], valor: delMes.length, nombre: nombre,
        tip: nombre + " " + periodoEstadisticas + ": " + delMes.length + (delMes.length === 1 ? " entrada" : " entradas")
          + (delMes.length ? " (" + desgloseCategorias(delMes) + ")" : "") };
    });
    tituloTiempo = "Mes a mes";
    const sinMes = lista.filter(function (e) { return e.fecha.mes === null; }).length;
    if (sinMes) notaTiempo = sinMes + (sinMes === 1 ? " entrada tiene" : " entradas tienen") + " el año pero no el mes, y no aparecen acá.";
  } else {
    const aniosAsc = anios.slice().reverse();
    columnas = aniosAsc.map(function (a) {
      const delAnio = lista.filter(function (e) { return e.fecha && e.fecha.anio === a; });
      return { etiqueta: a, valor: delAnio.length, nombre: a,
        tip: a + ": " + delAnio.length + (delAnio.length === 1 ? " entrada" : " entradas") + " (" + desgloseCategorias(delAnio) + ")" };
    });
    tituloTiempo = "Año a año";
    if (sinAnio || enCurso) notaTiempo = [enCurso ? enCurso + " en curso" : "", sinAnio ? sinAnio + " sin fecha" : ""].filter(Boolean).join(" y ") + ": no aparecen acá.";
  }
  const tabla = '<details class="est-tabla"><summary>Ver como tabla</summary><table>'
    + '<thead><tr><th>' + (esTodo ? "Año" : "Mes") + '</th><th>Entradas</th><th>Categorías</th></tr></thead><tbody>'
    + columnas.map(function (c) {
      const tip = c.tip.match(/\((.*)\)$/);
      return '<tr><td>' + escaparHTML(c.nombre) + '</td><td>' + c.valor + '</td><td>' + escaparHTML(tip ? tip[1] : "") + '</td></tr>';
    }).join("") + '</tbody></table></details>';
  const panelTiempo = '<div class="est-panel est-panel-ancho">'
    + '<h2 class="est-panel-titulo">' + tituloTiempo + '</h2>'
    + (columnas.length ? columnasHTML(columnas, tituloTiempo) : '<p class="vacio">Ninguna entrada tiene fecha con año todavía.</p>')
    + (notaTiempo ? '<p class="est-nota">' + notaTiempo + '</p>' : '')
    + (columnas.length ? tabla : '')
    + '</div>';

  // --- Por categoría ---
  const panelCategorias = '<div class="est-panel">'
    + '<h2 class="est-panel-titulo">Por categoría</h2>'
    + barrasHTML(categorias.map(function (c) {
      const deCat = lista.filter(function (e) { return e.cat.id === c.id; });
      const pc = promedioEstrellas(deCat);
      return { nombre: '<span class="est-punto" style="background:' + c.color + '"></span>' + c.nombre, valor: deCat.length,
        extra: pc === null ? '<span class="est-sin">—</span>' : '★ ' + formatoDecimal(pc) };
    }))
    + '</div>';

  // --- Géneros más repetidos (los 8 primeros, juntando todas las categorías) ---
  const cuentaGeneros = {};
  lista.forEach(function (e) { (e.p.generos || []).forEach(function (g) { cuentaGeneros[g] = (cuentaGeneros[g] || 0) + 1; }); });
  const topGeneros = Object.keys(cuentaGeneros).sort(function (a, b) {
    return (cuentaGeneros[b] - cuentaGeneros[a]) || a.localeCompare(b, "es");
  }).slice(0, 8);
  const panelGeneros = '<div class="est-panel">'
    + '<h2 class="est-panel-titulo">Géneros que más se repiten</h2>'
    + (topGeneros.length
      ? barrasHTML(topGeneros.map(function (g) { return { nombre: escaparHTML(g), valor: cuentaGeneros[g] }; }))
      : '<p class="vacio">Todavía no hay géneros anotados.</p>')
    + '</div>';

  // --- Mis calificaciones (de ½ a 5) ---
  const pasos = [0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5];
  const columnasEstrellas = pasos.map(function (v) {
    const n = lista.filter(function (e) { return Math.round(e.p.estrellas * 2) / 2 === v; }).length;
    const texto = String(v).replace(".5", "½").replace(/^0½$/, "½");
    return { etiqueta: texto, valor: n, nombre: texto,
      tip: "★ " + formatoDecimal(v).replace(",0", "") + ": " + n + (n === 1 ? " entrada" : " entradas") };
  });
  const sinNota = lista.filter(function (e) { return !(e.p.estrellas > 0); }).length;
  const panelEstrellas = '<div class="est-panel">'
    + '<h2 class="est-panel-titulo">Mis calificaciones</h2>'
    + columnasHTML(columnasEstrellas, "Cantidad de entradas por estrellas")
    + (sinNota ? '<p class="est-nota">' + sinNota + (sinNota === 1 ? ' entrada sin nota.' : ' entradas sin nota.') + '</p>' : '')
    + '</div>';

  // --- Favoritas: las de 5 estrellas, las más recientes primero ---
  const favoritas = lista.filter(function (e) { return e.p.estrellas >= 5; }).sort(function (a, b) {
    const fa = a.fecha ? Number(a.fecha.anio) * 12 + (a.fecha.mes === null ? -1 : a.fecha.mes) : -1;
    const fb = b.fecha ? Number(b.fecha.anio) * 12 + (b.fecha.mes === null ? -1 : b.fecha.mes) : -1;
    return (fb - fa) || (b.p.id - a.p.id);
  }).slice(0, 8);
  const panelFavoritas = '<div class="est-panel">'
    + '<h2 class="est-panel-titulo">Favoritas' + (esTodo ? '' : ' de ' + periodoEstadisticas) + ' <span>★ 5</span></h2>'
    + (favoritas.length
      ? '<div class="est-favoritas">' + favoritas.map(function (e) {
          return '<button type="button" class="est-favorita" data-cat="' + e.cat.id + '" data-id="' + e.p.id + '" style="--color-cat:' + e.cat.color + ';--texto-cat:' + e.cat.texto + '">'
            + '<span class="est-favorita-portada" ' + estiloPortada(e.p) + '>' + (e.p.portada ? '' : '<span>' + escaparHTML(e.p.titulo) + '</span>') + '</span>'
            + '<span class="est-favorita-titulo">' + escaparHTML(e.p.titulo) + '</span>'
            + '<span class="est-favorita-cat">' + e.cat.nombre + '</span>'
            + '</button>';
        }).join("") + '</div>'
      : '<p class="vacio">Ninguna con 5 estrellas' + (esTodo ? '' : ' en ' + periodoEstadisticas) + ' todavía.</p>')
    + '</div>';

  html += '<div class="est-grilla">' + panelTiempo + panelCategorias + panelGeneros + panelEstrellas + panelFavoritas + '</div>'
    + '<div class="est-globo" id="est-globo" role="tooltip" hidden></div>'
    + '</section>';
  establecerGaleria(html);
  activarEstadisticas();
}

function activarEstadisticas() {
  galeria.querySelectorAll(".est-periodo").forEach(function (b) {
    b.addEventListener("click", function () {
      periodoEstadisticas = b.dataset.periodo;
      dibujarEstadisticas();
    });
  });
  // Favorita -> su ficha. "← volver" desde ahí regresa a las estadísticas.
  galeria.querySelectorAll(".est-favorita").forEach(function (b) {
    b.addEventListener("click", function () {
      marcarRuta(b.dataset.cat + "/ficha/" + b.dataset.id, { estado: { pasos: 1 } });
      irARuta(rutaActual());
    });
  });
  // Globito con el detalle de cada columna: al pasar el mouse, al tocarla
  // o al llegar con Tab.
  const globo = document.getElementById("est-globo");
  if (!globo) return;
  const mostrar = function (col) {
    globo.textContent = col.dataset.tip;
    globo.hidden = false;
    const r = col.getBoundingClientRect();
    const g = globo.getBoundingClientRect();
    const x = Math.max(8, Math.min(window.innerWidth - g.width - 8, r.left + r.width / 2 - g.width / 2));
    globo.style.left = x + "px";
    globo.style.top = Math.max(8, r.top - g.height - 8) + "px";
  };
  const ocultar = function () { globo.hidden = true; };
  galeria.querySelectorAll(".est-col").forEach(function (col) {
    col.addEventListener("pointerenter", function () { mostrar(col); });
    col.addEventListener("pointerleave", ocultar);
    col.addEventListener("focus", function () { mostrar(col); });
    col.addEventListener("blur", ocultar);
    col.addEventListener("click", function () { mostrar(col); });
  });
}
// Al hacer scroll, el globito se esconde (si no, quedaría flotando lejos de su columna).
window.addEventListener("scroll", function () {
  const globo = document.getElementById("est-globo");
  if (globo) globo.hidden = true;
}, { passive: true });

// Estilo inline de una portada con foto (grilla, ficha, mosaico del inicio):
// la imagen y su encuadre guardado (posicionX/posicionY). Sin foto devuelve
// "" y la portada queda del color de la categoría (ver .portada en style.css).
function estiloPortada(p) {
  if (!p.portada) return '';
  // El link va "limpio": sin comillas, paréntesis, barras ni espacios que
  // puedan cerrar el url('...') antes de tiempo (los cambio por su código %).
  const url = String(p.portada).replace(/['"()\\\s]/g, function (c) {
    return "%" + c.charCodeAt(0).toString(16).toUpperCase().padStart(2, "0");
  });
  return 'style="background-image:url(\'' + escaparHTML(url) + '\');background-position:' + Number(p.posicionX) + '% ' + Number(p.posicionY) + '%"';
}

// "Traductor" entre lo que devuelve Postgres y lo que espera mi HTML:
// - Postgres usa snake_case (titulo_es, fecha_vista) -> yo uso camelCase.
// - "detalles" (JSONB) lo dejo tal cual, como un objeto - ya no lo "aplano"
//   en propiedades fijas como director/estudio, porque cada categoría tiene
//   sus propias claves ahí adentro (ver camposExtra, más arriba).
function adaptarEntrada(fila) {
  return {
    id: fila.id,
    titulo: fila.titulo,
    tituloEs: fila.titulo_es,
    detalles: fila.detalles || {},
    generos: fila.generos || [],           // ya viene armado por el backend (JOIN + json_agg)
    estrellas: Number(fila.estrellas) || 0,
    sinopsis: fila.sinopsis,
    comentario: fila.comentario,
    portada: fila.portada,
    fechaVista: fila.fecha_vista,
    orden: fila.orden,
    // != null (no ===) para no confundir "0" (una posición válida, el borde
    // de la imagen) con "no tiene valor todavía" - con || 50 el 0 se hubiera
    // perdido, porque en JS "0" cuenta como falso.
    posicionX: fila.posicion_x != null ? Number(fila.posicion_x) : 50,
    posicionY: fila.posicion_y != null ? Number(fila.posicion_y) : 50
  };
}

// Le pregunta al backend todas las entradas de la categoría abierta y las
// guarda (ya traducidas) en entradasActuales. La llamo cada vez que necesito
// que la pantalla refleje lo último que hay en la base de datos.
// Si el servidor no responde (o responde con error), en vez de quedar en
// "Cargando..." para siempre, lo digo y dejo un botón para reintentar.
// "reintentar" es la función que estaba cargando (mostrarInicio o mostrarGaleria).
function mostrarErrorCarga(reintentar) {
  establecerGaleria('<div class="error-carga">'
    + '<p>No pude traer tu bitácora del servidor. Puede estar despertando (tarda hasta un minuto) o sin internet.</p>'
    + '<button class="btn btn-primario" id="btn-reintentar">Reintentar</button>'
    + '</div>');
  document.getElementById("btn-reintentar").addEventListener("click", function () { reintentar(); });
}

async function recargarEntradasActuales() {
  const respuesta = await fetch(API_URL + "/entradas/" + categoriaActual);
  if (!respuesta.ok) throw new Error("Error " + respuesta.status);
  const filas = await respuesta.json();
  entradasActuales = filas.map(adaptarEntrada);
}

// Le pregunta al backend SOLO los géneros de la categoría abierta ahora
// mismo (ya no son compartidos entre todas) y los guarda en generosDisponibles.
async function cargarGeneros() {
  // Si falla, sigo con la lista vacía: la galería igual intenta cargar (y
  // si el servidor de verdad no responde, mostrarGaleria muestra el error).
  try {
    const respuesta = await fetch(API_URL + "/generos/" + categoriaActual);
    if (!respuesta.ok) throw new Error("Error " + respuesta.status);
    generosDisponibles = await respuesta.json();
  } catch (e) {
    generosDisponibles = [];
  }
}

// Dibuja la galería de tarjetas de la categoría abierta. Es "async" porque
// tiene que ESPERAR la respuesta del backend (fetch) antes de poder mostrar
// nada real - por eso el mensaje "Cargando..." que se ve un instante primero.
async function mostrarGaleria() {
  portadaEnModoMover = null;   // se va a redibujar todo: no queda ninguna portada "en modo"
  const categoriaPedida = categoriaActual;
  marcarRuta(categoriaActual, { reemplazar: true });
  tituloCategoria.textContent = titulos[categoriaActual];
  galeria.innerHTML = '<p class="vacio">Cargando...</p>';

  // Las entradas y los conteos del sidebar se piden EN PARALELO (Promise.all)
  // en vez de uno después del otro - no dependen entre sí, así que no tiene
  // sentido esperar a que termine el primero para recién pedir el segundo.
  try {
    await Promise.all([recargarEntradasActuales(), actualizarSidebar()]);
  } catch (e) {
    if (categoriaActual === categoriaPedida) mostrarErrorCarga(mostrarGaleria);
    return;
  }
  // Si mientras cargaba me fui a otra vista (inicio u otra categoría), no la piso.
  if (categoriaActual !== categoriaPedida) return;

  const n = entradasActuales.length;
  // El contador es el "círculo" del encabezado-afiche: número grande arriba,
  // la palabra abajo (ver .contador en style.css).
  contadorEntradas.innerHTML = '<span class="contador-numero">' + n + '</span>' + (n === 1 ? "entrada" : "entradas");
  let html = '<button class="btn btn-primario" id="btn-agregar">+ Nueva entrada</button>';
  if (n === 0) {
    html += '<p class="vacio">Todavía no hay nada aquí. ¡Pronto!</p>';
  } else {
    html += barraFiltrosHTML() + '<div id="resultados"></div>';
  }

  establecerGaleria(html);
  if (n) {
    activarBarraFiltros();
    dibujarTarjetas();
  }
  // Si vengo de una ficha (volver, guardar o eliminar), vuelvo a la altura
  // en la que estaba la galería cuando la abrí, y la "olvido" (así la
  // próxima vez que se dibuje por otro motivo, no salta a esa altura).
  if (posicionGaleria !== null) {
    window.scrollTo(0, posicionGaleria);
    posicionGaleria = null;
  }
  document.getElementById("btn-agregar").addEventListener("click", function () {
    posicionGaleria = window.scrollY;
    marcarRuta(categoriaActual + "/nueva", { estado: { pasos: 1 } });
    mostrarFormulario();
  });
}

// ===== BUSCADOR Y FILTROS DE LA GALERÍA =====
// Una barra arriba de las tarjetas: buscar por texto (título, título en
// español, autora/director, editorial, estudio... cualquier dato de
// "Detalles"), y filtrar por género, por estrellas y por el año en que la
// vi/leí, más un selector de orden. Todo pasa acá mismo, sin volver a
// preguntarle nada al backend: solo se redibujan las tarjetas
// (dibujarTarjetas), así el cursor no se pierde mientras escribo.
// Los filtros se mantienen al entrar a una ficha y volver; se borran al
// cambiar de categoría (ver abrirCategoria).
function filtrosVacios() {
  return { texto: "", genero: "", estrellas: 0, anio: "", estado: "", orden: "mio" };
}
let filtros = filtrosVacios();

function filtrosActivos() {
  return Boolean(filtros.texto.trim() || filtros.genero || filtros.estrellas || filtros.anio || filtros.estado || filtros.orden !== "mio");
}

// Para comparar sin que importen mayúsculas ni tildes ("Pokémon" = "pokemon").
function normalizar(s) {
  return String(s === null || s === undefined ? "" : s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

// El año en que la vi / la terminé ("" si no tiene o está en curso).
function anioDe(p) {
  return partesFecha(fechaFinal(p, categoriaActual)).anio;
}

// Todo el texto en el que busca el buscador, de una entrada.
function textoBuscable(p) {
  const partes = [p.titulo, p.tituloEs];
  Object.keys(p.detalles || {}).forEach(function (clave) {
    const v = p.detalles[clave];
    if (typeof v === "string" || typeof v === "number") partes.push(v);
  });
  return normalizar(partes.join(" "));
}

// Las entradas que pasan los filtros, ya ordenadas. Cada una va con su
// posición "i" dentro de entradasActuales (es la que usa data-index para
// abrir la ficha, aunque la tarjeta se muestre en otro lugar).
function entradasFiltradas() {
  const palabras = normalizar(filtros.texto).split(/\s+/).filter(Boolean);
  const lista = [];
  entradasActuales.forEach(function (p, i) {
    if (palabras.length) {
      const texto = textoBuscable(p);
      // Tienen que estar TODAS las palabras (en cualquier orden).
      if (!palabras.every(function (w) { return texto.indexOf(w) !== -1; })) return;
    }
    if (filtros.genero && (p.generos || []).indexOf(filtros.genero) === -1) return;
    if (filtros.estrellas && !(p.estrellas >= filtros.estrellas)) return;
    if (filtros.anio && anioDe(p) !== filtros.anio) return;
    if (filtros.estado === "curso" && !estaEnCurso(p, categoriaActual)) return;
    if (filtros.estado === "terminadas" && estaEnCurso(p, categoriaActual)) return;
    lista.push({ p: p, i: i });
  });
  if (filtros.orden === "titulo") {
    lista.sort(function (a, b) { return a.p.titulo.localeCompare(b.p.titulo, "es", { sensitivity: "base" }); });
  } else if (filtros.orden === "estrellas") {
    lista.sort(function (a, b) { return (b.p.estrellas - a.p.estrellas) || (a.i - b.i); });
  } else if (filtros.orden === "nuevas") {
    lista.sort(function (a, b) { return b.p.id - a.p.id; });   // el id más alto es la última que agregué
  }
  return lista;
}

function barraFiltrosHTML() {
  const opcion = function (valor, texto, elegido) {
    return '<option value="' + escaparHTML(valor) + '"' + (String(elegido) === String(valor) ? " selected" : "") + '>' + escaparHTML(texto) + '</option>';
  };
  // Géneros: solo los que tiene alguna entrada de esta categoría.
  const usados = {};
  entradasActuales.forEach(function (p) { (p.generos || []).forEach(function (g) { usados[g] = true; }); });
  const generos = Object.keys(usados).sort(function (a, b) { return a.localeCompare(b, "es", { sensitivity: "base" }); });
  // Años: los que aparecen en las fechas, del más nuevo al más viejo.
  const anios = {};
  entradasActuales.forEach(function (p) { const a = anioDe(p); if (a) anios[a] = true; });
  const listaAnios = Object.keys(anios).sort().reverse();

  // Una fila del panel: la etiqueta chica arriba y el selector abajo.
  const fila = function (etiqueta, selectHtml) {
    return '<label class="filtro-fila"><span>' + etiqueta + '</span>' + selectHtml + '</label>';
  };
  // A la vista solo quedan el buscador y el botón "Filtros"; el resto va en
  // un panel que se abre con ese botón (como el cajón de géneros del formulario).
  let html = '<div class="filtros" role="search">'
    + '<label class="filtro-buscar">'
    +   '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg>'
    +   '<input type="search" id="filtro-texto" autocomplete="off" placeholder="Buscar..." aria-label="Buscar" value="' + escaparHTML(filtros.texto) + '">'
    + '</label>'
    + '<div class="filtros-menu">'
    +   '<button type="button" class="filtros-abrir" id="filtros-abrir" aria-expanded="false" aria-controls="filtros-panel">'
    +     '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M7 12h10M10 17h4"/></svg>'
    +     'Filtros<span class="filtros-cuantos" id="filtros-cuantos"></span>'
    +   '</button>'
    +   '<div class="filtros-panel" id="filtros-panel" hidden>';
  if (generos.length) {
    html += fila("Género", '<select id="filtro-genero" class="filtro-select">'
      + opcion("", "Todos", filtros.genero)
      + generos.map(function (g) { return opcion(g, g, filtros.genero); }).join("")
      + '</select>');
  }
  html += fila("Estrellas", '<select id="filtro-estrellas" class="filtro-select">'
    + opcion(0, "Cualquier nota", filtros.estrellas)
    + [1, 2, 3, 4].map(function (n) { return opcion(n, "★ " + n + " o más", filtros.estrellas); }).join("")
    + opcion(5, "★ 5", filtros.estrellas)
    + '</select>');
  if (listaAnios.length) {
    html += fila("Año", '<select id="filtro-anio" class="filtro-select">'
      + opcion("", "Cualquiera", filtros.anio)
      + listaAnios.map(function (a) { return opcion(a, a, filtros.anio); }).join("")
      + '</select>');
  }
  // Estado: solo en las categorías que tienen "empecé / terminé".
  if (!esDeUnDia(categoriaActual)) {
    html += fila("Estado", '<select id="filtro-estado" class="filtro-select">'
      + opcion("", "Todas", filtros.estado)
      + opcion("curso", "En curso", filtros.estado)
      + opcion("terminadas", "Terminadas", filtros.estado)
      + '</select>');
  }
  html += fila("Orden", '<select id="filtro-orden" class="filtro-select">'
    + opcion("mio", "Mi orden", filtros.orden)
    + opcion("titulo", "Título (A-Z)", filtros.orden)
    + opcion("estrellas", "Más estrellas", filtros.orden)
    + opcion("nuevas", "Últimas agregadas", filtros.orden)
    + '</select>')
    +     '<button type="button" class="btn-texto filtro-limpiar" id="filtro-limpiar" hidden>Limpiar filtros</button>'
    +   '</div>'
    + '</div>'
    + '</div>';
  return html;
}

function activarBarraFiltros() {
  const abrir = document.getElementById("filtros-abrir");
  const panel = document.getElementById("filtros-panel");
  abrir.addEventListener("click", function () {
    panel.hidden = !panel.hidden;
    abrir.setAttribute("aria-expanded", String(!panel.hidden));
  });
  const texto = document.getElementById("filtro-texto");
  texto.addEventListener("input", function () {
    filtros.texto = texto.value;
    dibujarTarjetas();
  });
  // Esc borra lo escrito.
  texto.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && texto.value) {
      texto.value = "";
      filtros.texto = "";
      dibujarTarjetas();
    }
  });
  [["filtro-genero", "genero", String], ["filtro-estrellas", "estrellas", Number],
   ["filtro-anio", "anio", String], ["filtro-estado", "estado", String], ["filtro-orden", "orden", String]].forEach(function (f) {
    const el = document.getElementById(f[0]);
    if (!el) return;   // ese filtro no se dibujó (ej: ninguna entrada tiene año)
    el.addEventListener("change", function () {
      filtros[f[1]] = f[2](el.value);
      dibujarTarjetas();
    });
  });
  document.getElementById("filtro-limpiar").addEventListener("click", function () {
    filtros = filtrosVacios();
    ["filtro-texto", "filtro-genero", "filtro-anio", "filtro-estado"].forEach(function (id) {
      const el = document.getElementById(id);
      if (el) el.value = "";
    });
    document.getElementById("filtro-estrellas").value = "0";
    document.getElementById("filtro-orden").value = "mio";
    dibujarTarjetas();
  });
}

// El panel de filtros se cierra al tocar fuera de él, o con Esc.
function cerrarPanelFiltros() {
  const panel = document.getElementById("filtros-panel");
  if (!panel || panel.hidden) return;
  panel.hidden = true;
  document.getElementById("filtros-abrir").setAttribute("aria-expanded", "false");
}
document.addEventListener("mousedown", function (e) {
  if (!e.target.closest(".filtros-menu")) cerrarPanelFiltros();
});
document.addEventListener("touchstart", function (e) {
  if (!e.target.closest(".filtros-menu")) cerrarPanelFiltros();
}, { passive: true });
document.addEventListener("keydown", function (e) {
  if (e.key === "Escape") cerrarPanelFiltros();
});

// Dibuja (o redibuja) solo las tarjetas, con los filtros de ahora. Mientras
// haya algún filtro u otro orden, NO se puede reordenar arrastrando: las
// posiciones que se ven no son las de "mi orden" real, y se armaría un lío.
function dibujarTarjetas() {
  const cont = document.getElementById("resultados");
  if (!cont) return;
  desactivarModoMover();
  const visibles = entradasFiltradas();
  const hayFiltro = filtrosActivos();
  const sePuedeMover = !hayFiltro;
  galeria.classList.toggle("con-filtros", hayFiltro);
  document.getElementById("filtro-limpiar").hidden = !hayFiltro;
  // En el botón, cuántos filtros del panel están puestos ("Filtros · 2").
  const cuantos = [filtros.genero, filtros.estrellas, filtros.anio, filtros.estado, filtros.orden !== "mio"].filter(Boolean).length;
  document.getElementById("filtros-cuantos").textContent = cuantos ? " · " + cuantos : "";
  document.getElementById("filtros-abrir").classList.toggle("activo", cuantos > 0);

  // El "subtítulo" de la tarjeta (bajo el título) es el PRIMER campo extra
  // de esta categoría - director para películas, autor para libros, etc.
  // Se calcula una sola vez acá afuera porque es el mismo para todas las
  // tarjetas de esta pasada (no cambia de una a otra, solo el valor).
  const campoSubtitulo = camposExtraDe(categoriaActual)[0];
  // Misma etiqueta que ya usan la ficha y el formulario ("vi" para
  // películas, "leí" para libros).
  const etiquetaFV = etiquetaFechaVistaDe(categoriaActual);

  let html = '';
  if (hayFiltro) {
    const n = entradasActuales.length;
    html += '<p class="filtros-resumen">' + visibles.length + ' de ' + n + (n === 1 ? ' entrada' : ' entradas')
      + (puedeEditar() ? '<span> · para reordenar arrastrando, limpia los filtros</span>' : '') + '</p>';
  }
  if (visibles.length === 0) {
    html += '<p class="vacio">Nada coincide con la búsqueda.</p>';
  } else {
    html += '<div class="grid-cards">' + visibles.map(function (v, k) {
      const p = v.p, i = v.i;
      // data-index nos permite saber qué película se clickeó (es la posición
      // dentro de entradasActuales, no el id real de la base de datos).
      // Mismo posicionX/posicionY que la ficha (ver estiloPortada).
      const fondo = estiloPortada(p);
      const valorSubtitulo = campoSubtitulo ? p.detalles[campoSubtitulo.id] : "";
      const autor = valorSubtitulo ? '<p class="card-autor">' + escaparHTML(valorSubtitulo) + '</p>' : '';
      const sinopsis = p.sinopsis ? '<p class="card-sinopsis">' + escaparHTML(p.sinopsis) + '</p>' : '';
      // "Fecha en que lo leí: marzo – junio 2026", o "Leyendo desde marzo 2026" si está en curso.
      const textoFecha = textoFechas(p, categoriaActual);
      const fechaVista = !textoFecha ? ''
        : estaEnCurso(p, categoriaActual) ? '<p class="card-fecha-vista en-curso">' + escaparHTML(textoFecha) + '</p>'
        : '<p class="card-fecha-vista">' + etiquetaFV + ': ' + escaparHTML(textoFecha) + '</p>';
      // Capítulos y temporadas (si la categoría los tiene y están anotados):
      // "24 capítulos · 2 temporadas".
      const nTemporadas = (p.detalles.temporadas || []).length;
      const tomos = p.detalles.tomos;
      const partesCap = [
        tomos ? (/^\d+$/.test(tomos) ? tomos + (tomos === "1" ? " tomo" : " tomos") : tomos) : "",
        textoCapitulos(p.detalles.capitulos)
      ];
      if (nTemporadas) partesCap.push(nTemporadas + (nTemporadas === 1 ? " temporada" : " temporadas"));
      // Juegos: "42 horas · Switch".
      const horas = p.detalles.horas;
      if (horas) partesCap.push(/^\d+([.,]\d+)?$/.test(horas) ? horas + (horas === "1" ? " hora" : " horas") : horas);
      if (p.detalles.plataforma) partesCap.push(p.detalles.plataforma);
      const capitulos = partesCap.filter(Boolean).length
        ? '<p class="card-capitulos">' + escaparHTML(partesCap.filter(Boolean).join(" · ")) + '</p>' : '';
      // La portada es "draggable=false" para que arrastrar el ícono (para
      // reposicionar la foto) no dispare el arrastre nativo que reordena la
      // tarjeta entera (ver "ARRASTRAR Y SOLTAR TARJETAS" más abajo).
      // animation-delay escalonado: cada tarjeta "aparece" un poquito
      // después que la anterior (ver @keyframes aparecer-tarjeta en
      // style.css). Lo tapo en 300ms para que con muchas entradas no se
      // demore una eternidad en terminar de aparecer la última.
      return '<div class="card" data-index="' + i + '" draggable="' + (sePuedeMover ? "true" : "false") + '" style="animation-delay:' + Math.min(k * 30, 300) + 'ms">'
        // "Afiche": un bloque del color de la categoría con la portada
        // recortada en círculo al centro (ver .card-afiche en style.css).
        // Sin foto, el título va "impreso" en la portada (solo se ve en los
        // libros, que tienen tapa vertical - ver style.css).
        + '<div class="card-afiche"><div class="portada" draggable="false" ' + fondo + '>'
        +   (p.portada ? '' : '<span class="portada-titulo">' + escaparHTML(p.titulo) + '</span>')
        +   iconoMoverPortadaHTML(p)
        + '</div></div>'
        + '<div class="card-info"><p class="card-titulo">' + escaparHTML(p.titulo) + '</p>'
        + autor + capitulos + sinopsis
        + '<div class="estrellas">' + estrellasHTML(p.estrellas) + '</div>'
        + fechaVista
        + '</div></div>';
    }).join("") + '</div>';
  }
  cont.innerHTML = html;

  // Una portada por tarjeta (las que no tienen foto, activarModoMoverPortada
  // no hace nada con ellas).
  cont.querySelectorAll(".card .portada").forEach(function (el) {
    const card = el.closest(".card");
    const p = entradasActuales[parseInt(card.dataset.index)];
    if (p) activarModoMoverPortada(el, p);
  });
}

// Ícono de "mover": solo si hay foto (si no, no hay nada que arrastrar). Un
// clic prende/apaga el "modo mover" (ver activarModoMoverPortada); el
// arrastre de verdad se hace después, sobre la portada. stroke=currentColor
// para poder invertir los colores por CSS cuando el modo está activo
// (.modo-mover .portada-mover). La usan tanto la grilla como la ficha.
function iconoMoverPortadaHTML(p) {
  if (!p.portada) return '';
  return '<span class="portada-mover">'
    + '<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round">'
    +   '<rect x="4" y="4" width="16" height="16" rx="2"/>'
    + '</svg></span>';
}

// Portada que está "en modo mover" ahora mismo (o null si ninguna). Solo
// puede haber una a la vez: entrar en modo en una desactiva la anterior.
let portadaEnModoMover = null;

function activarModoMover(el) {
  if (portadaEnModoMover && portadaEnModoMover !== el) desactivarModoMover();
  portadaEnModoMover = el;
  el.classList.add("modo-mover");
  // "draggable=false" en la portada no alcanza a bloquear el arrastre
  // nativo de la tarjeta ancestro (es inconsistente entre navegadores) -
  // así que mientras el modo esté prendido, directamente le apago el
  // arrastre a LA TARJETA completa. Así no compite con el arrastre de la
  // foto, que lo maneja este mismo archivo con Pointer Events. La portada
  // de la FICHA no tiene tarjeta alrededor, por eso el chequeo de null.
  const card = el.closest(".card");
  if (card) card.draggable = false;
}
function desactivarModoMover() {
  if (portadaEnModoMover) {
    portadaEnModoMover.classList.remove("modo-mover");
    const card = portadaEnModoMover.closest(".card");
    if (card) card.draggable = !filtrosActivos();   // vuelve a poder reordenarse (si no hay filtros)
  }
  portadaEnModoMover = null;
}
// Clic en cualquier lado que NO sea la portada activa -> apaga el modo
// (un solo listener global, no uno por portada).
document.addEventListener("click", function (e) {
  if (portadaEnModoMover && !portadaEnModoMover.contains(e.target)) desactivarModoMover();
});

// Prende el botón/modo "mover" de UNA portada (foto de fondo con
// posicionX/posicionY guardados por entrada). La usan tanto las portadas
// chicas de la grilla como el banner grande de la ficha - "el" es el
// elemento con el fondo (".portada" o ".ficha-portada"), "p" es la
// entrada correspondiente. El iconito solo prende/apaga el modo; el
// arrastre de verdad se hace clickeando y moviendo sobre la portada
// mientras está en modo. Clickear cualquier otra cosa apaga el modo (ver
// el listener de "click" en document, más arriba).
function activarModoMoverPortada(el, p) {
  const manija = el.querySelector(".portada-mover");
  if (!p.portada || !manija) return;   // sin foto, nada que arrastrar

  // El iconito solo prende/apaga el modo, no arrastra nada él mismo. Corta
  // el "pointerdown" para que NUNCA le llegue (por burbujeo) al listener
  // de abajo que arrastra la portada - si no, ese listener capturaba el
  // puntero (setPointerCapture) antes de que el clic del ícono terminara
  // de procesarse, y el apagado no se disparaba bien.
  manija.addEventListener("pointerdown", function (e) { e.stopPropagation(); });
  manija.addEventListener("click", function (e) {
    e.stopPropagation();
    if (portadaEnModoMover === el) desactivarModoMover(); else activarModoMover(el);
  });

  let arrastrando = false, moved = false;
  let inicioX = 0, inicioY = 0;
  let posXInicio = 0, posYInicio = 0;

  el.addEventListener("pointerdown", function (e) {
    if (portadaEnModoMover !== el) return;   // fuera de modo, la portada no hace nada
    arrastrando = true;
    moved = false;
    inicioX = e.clientX;
    inicioY = e.clientY;
    posXInicio = p.posicionX;
    posYInicio = p.posicionY;
    el.setPointerCapture(e.pointerId);
  });

  el.addEventListener("pointermove", function (e) {
    if (!arrastrando) return;
    const deltaX = e.clientX - inicioX;
    const deltaY = e.clientY - inicioY;
    if (Math.abs(deltaX) > 3 || Math.abs(deltaY) > 3) moved = true;
    let nuevoX = posXInicio - (deltaX / el.offsetWidth) * 100;
    let nuevoY = posYInicio - (deltaY / el.offsetHeight) * 100;
    nuevoX = Math.max(0, Math.min(100, nuevoX));
    nuevoY = Math.max(0, Math.min(100, nuevoY));
    p.posicionX = nuevoX;
    p.posicionY = nuevoY;
    el.style.backgroundPosition = nuevoX + "% " + nuevoY + "%";
  });

  el.addEventListener("pointerup", async function () {
    if (!arrastrando) return;
    arrastrando = false;
    if (!moved) return;   // fue solo un clic: no le pego al backend por nada
    // La posición queda guardada acá mismo (en el backend), así que la
    // próxima vez que se cargue esta entrada (grilla o ficha) viene con la
    // posición nueva - no hace falta nada más para que sea "permanente".
    // Si el guardado falla, lo dejo bien visible en la consola: si no,
    // quedaría la sensación de que se guardó cuando en realidad se va a
    // perder al recargar.
    const respuesta = await fetchEscritura(API_URL + "/entradas/" + categoriaActual + "/" + p.id, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        titulo: p.titulo, tituloEs: p.tituloEs, portada: p.portada,
        estrellas: p.estrellas, sinopsis: p.sinopsis, comentario: p.comentario,
        fechaVista: p.fechaVista, orden: p.orden,
        posicionX: p.posicionX, posicionY: p.posicionY,
        detalles: p.detalles   // ya no hay que armarlo campo por campo: es el mismo objeto que ya tenía
      })
    });
    if (!respuesta.ok) {
      console.error("No se pudo guardar la posición de la portada (respuesta " + respuesta.status + "). Al recargar, va a volver a la posición anterior.");
    }
  });

  // Mientras esté en modo, ningún clic sobre la portada debe hacer su
  // efecto normal (abrir la ficha en la grilla) - se corta acá antes de
  // llegar al detector de clics de la galería.
  el.addEventListener("click", function (e) {
    if (portadaEnModoMover === el) e.stopPropagation();
  });
}

// ===== FICHA Y FORMULARIO: el "afiche" de dos columnas =====
// La ficha (ver una entrada) y el formulario (crearla o editarla) usan el
// MISMO armado, así editar se siente como "abrir" el afiche y no como
// cambiar de pantalla:
//   - a la izquierda (.af-lado), un bloque del color de la categoría con la
//     portada, las estrellas, los géneros y la fecha en que la vi;
//   - a la derecha (.af-cuerpo), el título grande y el bloque Detalles, que
//     se estira hasta el final del bloque de color;
//   - abajo, a todo el ancho (.af-ancho), los bloques Sinopsis y Comentario.
// En el formulario, cada cosa queda en el mismo lugar, pero escribible.

// Una fila "etiqueta + valor" de un bloque (la usan la ficha y el formulario).
function filaDato(etiqueta, valorHtml) {
  return '<div class="af-fila">'
    + '<span class="af-etiqueta">' + etiqueta + '</span>'
    + '<div class="af-valor">' + valorHtml + '</div>'
    + '</div>';
}

// Un bloque con su título chico arriba ("Detalles", "Sinopsis"...).
function bloqueAfiche(titulo, contenidoHtml, claseExtra) {
  return '<div class="af-bloque' + (claseExtra ? ' ' + claseExtra : '') + '">'
    + '<p class="af-bloque-titulo">' + titulo + '</p>'
    + contenidoHtml
    + '</div>';
}

// ===== FICHA (al hacer clic en una entrada) =====
// Dibuja el detalle completo de una entrada. "i" es su posición dentro de
// entradasActuales (no su id real).
function mostrarFicha(i) {
  portadaEnModoMover = null;   // se va a redibujar todo: no queda ninguna portada "en modo"
  fichaActual = i;
  window.scrollTo(0, 0);
  const p = entradasActuales[i];
  marcarRuta(categoriaActual + "/ficha/" + p.id, { reemplazar: true });
  // Misma foto y encuadre que la tarjeta de la grilla; se ajusta con el
  // mismo botón/modo "mover" (ver activarModoMoverPortada).
  const fondo = estiloPortada(p);
  // Una fila por cada campo extra de esta categoría (Directora/o, Estudio...
  // para películas; Autora/o, Editorial... para libros) - "—" si está vacío.
  const filasDetalles = camposExtraDe(categoriaActual).map(function (campo) {
    // Temporadas: una lista, cada una con su nombre y sus estrellas.
    if (campo.tipo === "temporadas") {
      const lista = p.detalles.temporadas || [];
      const valor = lista.length
        ? '<div class="temporadas-lista">' + lista.map(function (t) {
            return '<div class="temporada"><span class="temporada-nombre">' + escaparAtributo(t.nombre) + '</span>'
              + (Number(t.nota) > 0 ? estrellasHTML(Number(t.nota)) : '<span class="temporada-sin-nota">sin nota</span>')
              + '</div>';
          }).join("") + '</div>'
        : "—";
      return filaDato(campo.etiqueta, valor);
    }
    return filaDato(campo.etiqueta, escaparHTML(p.detalles[campo.id]) || "—");
  }).join("");
  // Si las estrellas son el promedio de las temporadas, lo digo abajo de
  // ellas, con el número exacto (ej: "4,3 · promedio de 3 temporadas").
  const prom = usaTemporadas(categoriaActual) ? promedioTemporadas(p.detalles.temporadas) : null;
  const notaPromedio = prom
    ? '<p class="af-promedio">' + prom.exacto.toFixed(1).replace(".", ",") + ' · promedio de '
      + (prom.cuantas === 1 ? 'la temporada' : prom.cuantas + ' temporadas') + '</p>'
    : '';
  // "Fecha en que la vi/leí", con la etiqueta que le toque a esta categoría
  // (o nada, si esa categoría no la usa o no la anoté).
  const etiquetaFV = etiquetaFechaVistaDe(categoriaActual);
  const textoFecha = textoFechas(p, categoriaActual);
  const fechaVista = textoFecha
    ? '<p class="af-fecha"><span>' + (estaEnCurso(p, categoriaActual) ? "En curso" : etiquetaFV) + '</span>' + escaparHTML(textoFecha) + '</p>'
    : '';
  const generos = p.generos || [];

  const html =
    '<div class="ficha-acciones">'
    +   '<button class="btn" id="btn-volver">← volver</button>'
    +   '<button class="btn" id="btn-editar">Editar</button>'
    +   '<button class="btn btn-eliminar" id="btn-eliminar" title="Eliminar" aria-label="Eliminar">' + iconoPapelera + '</button>'
    + '</div>'
    + '<div class="afiche-ficha">'
    +   '<aside class="af-lado">'
    +     '<div class="ficha-portada" ' + fondo + '>' + (p.portada ? '' : '<span class="portada-titulo">' + escaparHTML(p.titulo) + '</span>') + iconoMoverPortadaHTML(p) + '</div>'
    // Estrellas de SOLO LECTURA acá: la calificación se cambia en "Editar".
    +     '<div class="af-estrellas">' + estrellasHTML(prom ? prom.estrellas : p.estrellas) + '</div>'
    +     notaPromedio
    +     (generos.length ? '<div class="af-generos">' + etiquetasHTML(generos) + '</div>' : '')
    +     fechaVista
    +   '</aside>'
    +   '<section class="af-cuerpo">'
    +     '<h2 class="af-titulo">' + escaparHTML(p.titulo) + '</h2>'
    +     (p.tituloEs ? '<p class="af-subtitulo">' + escaparHTML(p.tituloEs) + '</p>' : '')
    +     bloqueAfiche("Detalles", filasDetalles, "af-detalles")
    +   '</section>'
    // Sinopsis y Comentario van fuera de la columna: a todo el ancho, abajo.
    +   bloqueAfiche("Sinopsis", '<p class="af-texto">' + (escaparHTML(p.sinopsis) || "—") + '</p>', "af-ancho")
    +   citasFichaHTML(p)
    +   bloqueAfiche("Comentario", '<p class="af-texto af-cita">' + (escaparHTML(p.comentario) || "Todavía no escribo nada.") + '</p>', "af-ancho af-opinion")
    + '</div>';
  establecerGaleria(html);

  const elPortada = document.querySelector(".ficha-portada");
  if (elPortada) activarModoMoverPortada(elPortada, p);
}

// Bloque "Citas" de la ficha: cada cita con unas comillas grandes dentro de
// un círculo (la figura de la página) y la página abajo, si la anoté. Si
// la categoría no usa citas o no hay ninguna, no se dibuja nada.
function citasFichaHTML(p) {
  const citas = usaCitas(categoriaActual) ? (p.detalles.citas || []) : [];
  if (citas.length === 0) return "";
  return bloqueAfiche(citas.length === 1 ? "Cita" : "Citas",
    '<div class="citas-lista">' + citas.map(function (c) {
      return '<figure class="cita">'
        + '<span class="cita-comillas" aria-hidden="true">“</span>'
        + '<blockquote>' + escaparHTML(c.texto).replace(/\n/g, "<br>") + '</blockquote>'
        + (c.pagina ? '<figcaption>pág. ' + escaparHTML(c.pagina) + '</figcaption>' : '')
        + '</figure>';
    }).join("") + '</div>',
    "af-ancho af-citas");
}

// ===== FORMULARIO PARA AGREGAR O EDITAR =====
// Mismo afiche que la ficha, pero escribible. Si se pasa "indice", se
// precarga con esa entrada (de entradasActuales) y al guardar se reemplaza
// en vez de crear una nueva. Los id de los campos (f-titulo, f-sinopsis...)
// son los que lee guardarPelicula().
function mostrarFormulario(indice) {
  indiceEditando = (typeof indice === "number") ? indice : null;
  window.scrollTo(0, 0);
  const editando = indiceEditando !== null ? entradasActuales[indiceEditando] : null;
  marcarRuta(categoriaActual + (editando ? "/editar/" + editando.id : "/nueva"), { reemplazar: true });

  portadaSubida = editando ? (editando.portada || "") : "";
  estrellasFormulario = editando ? (editando.estrellas || 0) : 0;
  generosSeleccionados = editando ? (editando.generos || []).slice() : [];
  // Copia de las temporadas (para no tocar la entrada real hasta "Guardar").
  citasFormulario = (editando && editando.detalles.citas || []).map(function (c) {
    return { texto: c.texto || "", pagina: c.pagina || "" };
  });
  temporadasFormulario = (editando && editando.detalles.temporadas || []).map(function (t) {
    return { nombre: t.nombre || "", nota: Number(t.nota) || 0 };
  });

  const val = function (campo) { return editando ? escaparAtributo(editando[campo]) : ""; };
  const texto = function (campo) { return editando ? escaparHTML(editando[campo]) : ""; };
  // Como val(), pero para leer adentro de "detalles" (autor, editorial...).
  const valDetalle = function (campo) { return editando ? escaparAtributo(editando.detalles[campo]) : ""; };

  // Una fila por cada campo extra de esta categoría. Si el campo es
  // "select" (como Formato: Físico/Digital), un <select>; si no, un <input>.
  const filasDetalles = camposExtraDe(categoriaActual).map(function (campo) {
    let campoHtml;
    if (campo.tipo === "temporadas") {
      // La lista la dibuja renderTemporadasFormulario() (se redibuja al
      // agregar o quitar una temporada).
      return filaDato(campo.etiqueta,
        '<div class="temporadas-lista" id="f-temporadas"></div>'
        + '<button type="button" class="btn-cajon" id="f-temporada-agregar">+ temporada</button>');
    } else if (campo.tipo === "select") {
      const opcionesHtml = campo.opciones.map(function (op) {
        const marcado = editando && editando.detalles[campo.id] === op ? " selected" : "";
        return '<option value="' + escaparHTML(op) + '"' + marcado + '>' + (escaparHTML(op) || "—") + '</option>';
      }).join("");
      campoHtml = '<select id="f-' + campo.id + '">' + opcionesHtml + '</select>';
    } else {
      campoHtml = '<input id="f-' + campo.id + '" type="text" autocomplete="off" placeholder="—" value="' + valDetalle(campo.id) + '">';
    }
    return filaDato('<label for="f-' + campo.id + '">' + campo.etiqueta + '</label>', campoHtml);
  }).join("");

  // Géneros: en la fila solo se ven los elegidos + el botón "Elegir
  // géneros", que abre un cajón flotante (encima de la página, así la fila
  // no crece) con todas las etiquetas, una barra para bajar si son muchas,
  // y el campo para crear una nueva. Ver renderEtiquetasFormulario().
  const filaGeneros = filaDato("Género",
    '<div class="generos-fila">'
    +   '<div class="etiquetas-form" id="f-etiquetas-elegidas"></div>'
    +   '<button type="button" class="btn-cajon" id="f-generos-abrir">Elegir géneros ▾</button>'
    +   '<div class="generos-cajon" id="f-generos-cajon" hidden>'
    +     '<p class="generos-cajon-titulo">Toca para marcar o desmarcar</p>'
    +     '<div class="etiquetas-form" id="f-etiquetas"></div>'
    +     '<div class="etiqueta-nueva">'
    +       '<input id="f-genero-nuevo" type="text" autocomplete="off" placeholder="nueva etiqueta...">'
    +       '<button type="button" class="btn" id="f-genero-agregar">+ etiqueta</button>'
    +     '</div>'
    +   '</div>'
    + '</div>');

  // Fechas (ver "FECHAS"): en películas, el día que la vi; en el resto,
  // cuándo empecé y cuándo terminé. Si había un texto viejo que no se
  // entendió, lo muestro abajo para que lo pase a los selectores.
  const etiquetaFV = etiquetaFechaVistaDe(categoriaActual);
  const fechasEditando = editando ? fechasDe(editando, categoriaActual) : {};
  let campoFechaVista = esDeUnDia(categoriaActual)
    ? '<div class="af-fecha f-fecha"><span>' + etiquetaFV + '</span>' + campoFechaHTML("f-vista", fechasEditando.vista, true) + '</div>'
    : '<div class="af-fecha f-fecha"><span>Empecé</span>' + campoFechaHTML("f-inicio", fechasEditando.inicio, true) + '</div>'
      + '<div class="af-fecha f-fecha"><span>Terminé</span>' + campoFechaHTML("f-fin", fechasEditando.fin, true)
      + '<small class="f-fecha-ayuda">Sin fecha de término queda «en curso».</small></div>';
  if (fechasEditando.legado) {
    campoFechaVista += '<p class="f-fecha-legado">Antes decía «' + escaparHTML(fechasEditando.legado)
      + '». Elige la fecha en el calendario (si no eliges nada, queda así).</p>';
  }

  // El link de portada solo se precarga si era un link (no una imagen subida en base64).
  const linkPortada = (editando && editando.portada && editando.portada.indexOf("data:") !== 0)
    ? editando.portada : "";

  // autocomplete="off" en cada campo: que el navegador no sugiera cosas
  // escritas antes en campos parecidos.
  const html =
    '<div class="afiche-ficha es-formulario">'
    +   '<aside class="af-lado">'
    // La portada es una zona para hacer clic (abre el selector de archivos,
    // por el <label for="f-archivo">) o para soltar una imagen arrastrada.
    +     '<label class="ficha-portada f-zona' + (portadaSubida ? ' tiene-imagen' : '') + '" for="f-archivo" id="f-zona">'
    +       '<div id="f-preview">' + (portadaSubida ? '<img src="' + escaparAtributo(portadaSubida) + '" alt="">' : '') + '</div>'
    +       '<span class="f-zona-texto">Elige o arrastra<br>una imagen</span>'
    +     '</label>'
    +     '<input id="f-archivo" type="file" accept="image/*" class="input-archivo-oculto">'
    +     '<div class="f-portada-info">'
    +       '<span class="nombre-archivo" id="f-archivo-nombre">' + (portadaSubida ? "Imagen actual" : "Sin imagen") + '</span>'
    +       '<button type="button" class="btn-texto" id="f-quitar-imagen"' + (portadaSubida ? '' : ' hidden') + '>Quitar</button>'
    +     '</div>'
    +     '<input id="f-portada" class="f-link" type="text" autocomplete="off" placeholder="...o pega un link de imagen" value="' + escaparAtributo(linkPortada) + '">'
    +     '<div class="af-estrellas rating-edit" id="f-rating">' + estrellasEditablesHTML(estrellasFormulario) + '</div>'
    +     campoFechaVista
    +   '</aside>'
    +   '<section class="af-cuerpo">'
    +     '<input id="f-titulo" class="af-titulo" type="text" autocomplete="off" placeholder="Título" value="' + val("titulo") + '">'
    +     '<input id="f-tituloEs" class="af-subtitulo" type="text" autocomplete="off" placeholder="Título en español" value="' + val("tituloEs") + '">'
    +     bloqueAfiche("Detalles", filasDetalles + filaGeneros, "af-detalles")
    +   '</section>'
    // Sinopsis, Comentario y los botones van a todo el ancho, abajo.
    +   bloqueAfiche("Sinopsis", '<textarea id="f-sinopsis" class="af-texto" rows="4" autocomplete="off" placeholder="¿De qué se trata?">' + texto("sinopsis") + '</textarea>', "af-ancho")
    +   (usaCitas(categoriaActual)
          ? bloqueAfiche("Citas",
              '<div class="citas-lista" id="f-citas"></div>'
              + '<button type="button" class="btn-cajon" id="f-cita-agregar">+ cita</button>',
              "af-ancho af-citas")
          : '')
    +   bloqueAfiche("Comentario", '<textarea id="f-comentario" class="af-texto af-cita" rows="4" autocomplete="off" placeholder="¿Qué te pareció?">' + texto("comentario") + '</textarea>', "af-ancho af-opinion")
    +   '<div class="af-ancho">'
    +     '<p id="f-error" class="f-error"></p>'
    +     '<div class="form-acciones">'
    +       '<button class="btn btn-primario" id="f-guardar">Guardar</button>'
    +       '<button class="btn" id="f-cancelar">Cancelar</button>'
    +     '</div>'
    +   '</div>'
    + '</div>';
  establecerGaleria(html);

  renderEtiquetasFormulario();
  if (usaCitas(categoriaActual)) {
    renderCitasFormulario();
    document.getElementById("f-cita-agregar").addEventListener("click", function () {
      citasFormulario.push({ texto: "", pagina: "" });
      renderCitasFormulario();
      // El cursor queda listo en la cita nueva.
      const areas = document.querySelectorAll("#f-citas textarea");
      areas[areas.length - 1].focus();
    });
  }
  if (usaTemporadas(categoriaActual)) {
    renderTemporadasFormulario();
    document.getElementById("f-temporada-agregar").addEventListener("click", function () {
      temporadasFormulario.push({ nombre: "Temporada " + (temporadasFormulario.length + 1), nota: 0 });
      renderTemporadasFormulario();
    });
  }

  document.getElementById("f-archivo").addEventListener("change", leerArchivo);
  document.getElementById("f-guardar").addEventListener("click", guardarPelicula);
  // Cancelar = "atrás" (si el formulario se abrió desde la ficha o la
  // galería; si entré directo con el link, la dibujo en su lugar).
  document.getElementById("f-cancelar").addEventListener("click", function () {
    if (indiceEditando !== null) {
      if (estadoHistorial().alFicha) history.back(); else mostrarFicha(indiceEditando);
    } else {
      volverAGaleria();
    }
  });
  document.getElementById("f-genero-nuevo").addEventListener("keydown", function (e) {
    if (e.key === "Enter") {
      e.preventDefault();   // que Enter no intente enviar ningún formulario nativo
      document.getElementById("f-genero-agregar").click();
    }
  });
  document.getElementById("f-quitar-imagen").addEventListener("click", quitarImagenFormulario);

  // Sinopsis y Comentario crecen solos para mostrar el texto completo (al
  // abrir el formulario y mientras se escribe), en vez de quedar cortados
  // con una barra para bajar adentro.
  ["f-sinopsis", "f-comentario"].forEach(function (id) {
    const area = document.getElementById(id);
    ajustarAlto(area);
    area.addEventListener("input", function () { ajustarAlto(area); });
  });

  // Abrir/cerrar el cajón de géneros (se cierra solo al hacer clic afuera,
  // ver el listener de "mousedown" junto a renderEtiquetasFormulario).
  document.getElementById("f-generos-abrir").addEventListener("click", function () {
    const cajon = document.getElementById("f-generos-cajon");
    cajon.hidden = !cajon.hidden;
  });

  // Pegar un link: la vista previa lo muestra al tiro, y pasa a ser la
  // portada (en vez de una imagen subida antes).
  // Además, apenas dejo de escribir, intento recortarle los bordes blancos
  // (ver recortarBordesBlancos): si se puede, la portada pasa a ser la
  // versión recortada; si la página de origen no lo permite, aviso.
  let esperaLink = null;
  document.getElementById("f-portada").addEventListener("input", function () {
    const campo = this;
    const link = campo.value.trim();
    portadaSubida = "";
    mostrarPreviewPortada(link);
    const nombre = document.getElementById("f-archivo-nombre");
    nombre.textContent = link ? "Imagen desde link" : "Sin imagen";
    document.getElementById("f-quitar-imagen").hidden = !link;
    clearTimeout(esperaLink);
    if (!link) return;
    esperaLink = setTimeout(function () {
      recortarBordesBlancos(link).then(function (resultado) {
        if (campo.value.trim() !== link) return;   // mientras tanto escribí otro link: lo ignoro
        if (resultado.recortada) {
          portadaSubida = resultado.recortada;   // guardo la versión sin bordes
          mostrarPreviewPortada(portadaSubida);
          nombre.textContent = "Imagen desde link (bordes blancos recortados)";
        } else if (resultado.bloqueada) {
          nombre.textContent = "Esta página no deja recortar su imagen: si tiene bordes blancos, descárgala y súbela";
        }
      });
    }, 500);
  });

  // Arrastrar y soltar una imagen sobre la zona de la portada.
  const zona = document.getElementById("f-zona");
  zona.addEventListener("dragover", function (e) {
    e.preventDefault();               // sin esto, el navegador no deja soltar acá
    zona.classList.add("arrastrando-encima");
  });
  zona.addEventListener("dragleave", function () { zona.classList.remove("arrastrando-encima"); });
  zona.addEventListener("drop", function (e) {
    e.preventDefault();               // que el navegador no abra la imagen en otra pestaña
    zona.classList.remove("arrastrando-encima");
    cargarImagenPortada(e.dataTransfer.files[0]);
  });
}

// ===== CITAS EN EL FORMULARIO (libros) =====
// Una fila por cita: el texto (crece solo al escribir), la página
// (opcional) y una "×" para quitarla. Lo escrito se va guardando en
// citasFormulario; recién se manda al backend al apretar "Guardar".
function renderCitasFormulario() {
  const cont = document.getElementById("f-citas");
  cont.innerHTML = citasFormulario.map(function (c, i) {
    return '<div class="cita cita-form">'
      + '<span class="cita-comillas" aria-hidden="true">“</span>'
      + '<textarea class="cita-texto" data-i="' + i + '" rows="1" autocomplete="off" placeholder="Escribe la cita...">' + escaparHTML(c.texto) + '</textarea>'
      + '<div class="cita-pie">'
      +   '<label>pág. <input type="text" class="cita-pagina" data-i="' + i + '" autocomplete="off" placeholder="—" value="' + escaparAtributo(c.pagina) + '"></label>'
      +   '<button type="button" class="temporada-quitar" data-i="' + i + '" title="Quitar cita" aria-label="Quitar cita">×</button>'
      + '</div>'
      + '</div>';
  }).join("");
  cont.querySelectorAll(".cita-texto").forEach(function (area) {
    ajustarAlto(area);
    area.addEventListener("input", function () {
      citasFormulario[Number(area.dataset.i)].texto = area.value;
      ajustarAlto(area);
    });
  });
  cont.querySelectorAll(".cita-pagina").forEach(function (input) {
    input.addEventListener("input", function () {
      citasFormulario[Number(input.dataset.i)].pagina = input.value;
    });
  });
  cont.querySelectorAll(".temporada-quitar").forEach(function (boton) {
    boton.addEventListener("click", function () {
      citasFormulario.splice(Number(boton.dataset.i), 1);
      renderCitasFormulario();
    });
  });
}

// ===== TEMPORADAS EN EL FORMULARIO (anime) =====
// Dibuja una fila por temporada: su nombre (escribible), sus estrellas
// (clic para ponerle nota, ver el detector de clics de la galería) y una
// "×" para quitarla. Después actualiza las estrellas generales.
function renderTemporadasFormulario() {
  const cont = document.getElementById("f-temporadas");
  cont.innerHTML = temporadasFormulario.map(function (t, i) {
    return '<div class="temporada temporada-form">'
      + '<input type="text" class="temporada-nombre" data-i="' + i + '" autocomplete="off" placeholder="Temporada ' + (i + 1) + '" value="' + escaparAtributo(t.nombre) + '">'
      + '<span class="t-rating" data-i="' + i + '">' + estrellasEditablesHTML(t.nota) + '</span>'
      + '<button type="button" class="temporada-quitar" data-i="' + i + '" title="Quitar temporada" aria-label="Quitar temporada">×</button>'
      + '</div>';
  }).join("");
  cont.querySelectorAll(".temporada-nombre").forEach(function (input) {
    input.addEventListener("input", function () {
      temporadasFormulario[Number(input.dataset.i)].nombre = input.value;
    });
  });
  cont.querySelectorAll(".temporada-quitar").forEach(function (boton) {
    boton.addEventListener("click", function () {
      temporadasFormulario.splice(Number(boton.dataset.i), 1);
      renderTemporadasFormulario();
    });
  });
  actualizarEstrellasPromedio();
}
// Si alguna temporada tiene nota, las estrellas generales pasan a ser el
// promedio (de solo lectura, con un aviso abajo); si ninguna tiene nota,
// vuelven a ser las de siempre, para elegir a mano.
function actualizarEstrellasPromedio() {
  const cont = document.getElementById("f-rating");
  const prom = promedioTemporadas(temporadasFormulario);
  if (prom) {
    estrellasFormulario = prom.estrellas;
    cont.innerHTML = estrellasHTML(prom.estrellas)
      + '<span class="af-promedio">' + prom.exacto.toFixed(1).replace(".", ",") + ' · promedio de las temporadas</span>';
  } else {
    cont.innerHTML = estrellasEditablesHTML(estrellasFormulario);
  }
}

// Ajusta el alto de un <textarea> a su contenido: primero lo achica a
// "auto" (para que también pueda encogerse si borro texto) y después le da
// justo el alto que necesita (scrollHeight).
function ajustarAlto(area) {
  area.style.height = "auto";
  area.style.height = area.scrollHeight + "px";
}

// Muestra (o borra, con "") la vista previa dentro de la zona de la portada.
function mostrarPreviewPortada(src) {
  document.getElementById("f-preview").innerHTML = src ? '<img src="' + escaparAtributo(src) + '" alt="">' : '';
  document.getElementById("f-zona").classList.toggle("tiene-imagen", !!src);
}

// Borra la portada actual del formulario (subida o por link), sin tocar
// el resto de los datos; recién se guarda de verdad al apretar "Guardar".
function quitarImagenFormulario() {
  portadaSubida = "";
  mostrarPreviewPortada("");
  document.getElementById("f-portada").value = "";
  document.getElementById("f-archivo").value = "";
  document.getElementById("f-archivo-nombre").textContent = "Sin imagen";
  document.getElementById("f-quitar-imagen").hidden = true;
}

// Se dispara al elegir un archivo con el selector.
function leerArchivo(e) {
  cargarImagenPortada(e.target.files[0]);
}

// Lee la imagen (elegida o arrastrada) y la convierte en texto (base64)
// para poder mandarla al backend igual que cualquier otro campo de texto.
function cargarImagenPortada(archivo) {
  if (!archivo || archivo.type.indexOf("image/") !== 0) return;   // solo imágenes
  const lector = new FileReader();          // el "lector de archivos" del navegador
  lector.onload = function () {             // cuando termina de leer...
    // Le recorto los bordes blancos (si los tiene) antes de usarla.
    recortarBordesBlancos(lector.result).then(function (resultado) {
      portadaSubida = resultado.recortada || lector.result;   // la imagen convertida en texto
      mostrarPreviewPortada(portadaSubida);
      document.getElementById("f-archivo-nombre").textContent = archivo.name + (resultado.recortada ? " (bordes blancos recortados)" : "");
      document.getElementById("f-portada").value = "";   // la imagen subida manda sobre el link
      document.getElementById("f-quitar-imagen").hidden = false;
    });
  };
  lector.readAsDataURL(archivo);            // dispara la lectura (es asíncrona)
}

// Recorta el fondo blanco (o transparente) que rodea una imagen: muchas
// portadas de tiendas son "fotos de producto", con el libro sobre un fondo
// blanco, y ese blanco quedaba como parte de la tapa. Dibuja la imagen en un
// <canvas>, busca dónde empieza y termina lo que NO es blanco, y devuelve
// esa parte como una imagen nueva (en texto base64, igual que una subida).
// Devuelve una promesa con:
//   { recortada: "data:image/jpeg..." }  -> había bordes y se recortaron
//   { bloqueada: true }  -> la página de origen no deja leer su imagen
//                           (pasa con algunos links, como los de Buscalibre)
//   {}                   -> no tenía bordes blancos, o no cargó
function recortarBordesBlancos(src) {
  return new Promise(function (resolve) {
    const img = new Image();
    // Para links de otras páginas hay que pedir permiso para leer los
    // píxeles; si la página no lo da, getImageData falla (ver más abajo).
    if (src.indexOf("data:") !== 0) img.crossOrigin = "anonymous";
    img.onerror = function () { resolve(src.indexOf("data:") !== 0 ? { bloqueada: true } : {}); };
    img.onload = function () {
      // Achico a máximo 1000px de lado: suficiente para una portada y así
      // la imagen guardada no pesa de más.
      const escala = Math.min(1, 1000 / Math.max(img.naturalWidth, img.naturalHeight));
      const ancho = Math.round(img.naturalWidth * escala);
      const alto = Math.round(img.naturalHeight * escala);
      const lienzo = document.createElement("canvas");
      lienzo.width = ancho;
      lienzo.height = alto;
      const ctx = lienzo.getContext("2d");
      ctx.drawImage(img, 0, 0, ancho, alto);
      let pixeles;
      try {
        pixeles = ctx.getImageData(0, 0, ancho, alto).data;
      } catch (e) {
        resolve({ bloqueada: true });   // la página de origen no da permiso
        return;
      }
      // ¿Este píxel es "fondo"? (casi blanco, o casi transparente)
      function esFondo(i) {
        return pixeles[i + 3] < 20 || (pixeles[i] > 232 && pixeles[i + 1] > 232 && pixeles[i + 2] > 232);
      }
      // Una fila/columna cuenta como "contenido" si más del 2% de sus
      // píxeles no son fondo (así una sombrita suelta no la salva).
      function filaTieneContenido(y) {
        let n = 0;
        for (let x = 0; x < ancho; x++) if (!esFondo((y * ancho + x) * 4)) n++;
        return n > ancho * 0.02;
      }
      function columnaTieneContenido(x) {
        let n = 0;
        for (let y = 0; y < alto; y++) if (!esFondo((y * ancho + x) * 4)) n++;
        return n > alto * 0.02;
      }
      let arriba = 0, abajo = alto - 1, izq = 0, der = ancho - 1;
      while (arriba < abajo && !filaTieneContenido(arriba)) arriba++;
      while (abajo > arriba && !filaTieneContenido(abajo)) abajo--;
      while (izq < der && !columnaTieneContenido(izq)) izq++;
      while (der > izq && !columnaTieneContenido(der)) der--;
      const nuevoAncho = der - izq + 1;
      const nuevoAlto = abajo - arriba + 1;
      // Si casi no hay borde (menos de 2% por lado), o si el "recorte"
      // dejaría casi nada (una imagen casi toda blanca), no toco nada.
      const sobra = nuevoAncho < ancho * 0.98 || nuevoAlto < alto * 0.98;
      const razonable = nuevoAncho > ancho * 0.3 && nuevoAlto > alto * 0.3;
      if (!sobra || !razonable) { resolve({}); return; }
      const recorte = document.createElement("canvas");
      recorte.width = nuevoAncho;
      recorte.height = nuevoAlto;
      recorte.getContext("2d").drawImage(lienzo, izq, arriba, nuevoAncho, nuevoAlto, 0, 0, nuevoAncho, nuevoAlto);
      resolve({ recortada: recorte.toDataURL("image/jpeg", 0.9) });
    };
    img.src = src;
  });
}

// Junta todo lo del formulario, lo manda al backend (crear o editar según
// indiceEditando), y sincroniza los géneros elegidos. Es el corazón de
// "Guardar".
// El botón "Guardar" queda bloqueado mientras se guarda: así un doble clic
// no crea dos fichas iguales. Si algo falla, fetchEscritura ya mostró el
// aviso, y el formulario queda abierto con todo lo escrito para reintentar.
async function guardarPelicula() {
  const boton = document.getElementById("f-guardar");
  if (boton.disabled) return;
  boton.disabled = true;
  boton.textContent = "Guardando...";
  try {
    await guardarPeliculaDeVerdad();
  } catch (e) {
    console.error(e);
  } finally {
    // Si el formulario sigue en pantalla (falló), el botón vuelve a servir.
    if (document.body.contains(boton)) { boton.disabled = false; boton.textContent = "Guardar"; }
  }
}
async function guardarPeliculaDeVerdad() {
  const titulo = document.getElementById("f-titulo").value.trim();
  if (titulo === "") {
    document.getElementById("f-error").textContent = "El título no puede estar vacío.";
    return;
  }
  // Armo "detalles" leyendo, uno por uno, los campos que le tocan a ESTA
  // categoría (ver camposExtra) - así sirve igual para películas, libros, o
  // cualquier categoría nueva que agregue después, sin tener que escribir
  // un bloque de código distinto para cada una.
  const detallesForm = {};
  camposExtraDe(categoriaActual).forEach(function (campo) {
    if (campo.tipo === "temporadas") {
      // Las temporadas se guardan como lista; a las que quedaron sin
      // nombre les pongo "Temporada N".
      detallesForm.temporadas = temporadasFormulario.map(function (t, i) {
        return { nombre: t.nombre.trim() || ("Temporada " + (i + 1)), nota: t.nota };
      });
      return;
    }
    const el = document.getElementById("f-" + campo.id);
    detallesForm[campo.id] = el ? el.value.trim() : "";
  });
  // Si hay temporadas con nota, las estrellas de la entrada son su promedio.
  // Citas: solo las que tienen texto (una fila vacía no se guarda).
  if (usaCitas(categoriaActual)) {
    detallesForm.citas = citasFormulario
      .map(function (c) { return { texto: c.texto.trim(), pagina: c.pagina.trim() }; })
      .filter(function (c) { return c.texto !== ""; });
  }
  const prom = usaTemporadas(categoriaActual) ? promedioTemporadas(detallesForm.temporadas) : null;
  if (prom) estrellasFormulario = prom.estrellas;
  // Fechas: se leen de los selectores y se guardan en "detalles" (ver
  // "FECHAS"). En "fecha_vista" queda además el texto para leer ("marzo –
  // junio 2026"); si no puse ninguna fecha, se conserva el texto viejo que
  // no se pudo entender (si había).
  const lecturas = esDeUnDia(categoriaActual)
    ? [["vista", leerCampoFecha("f-vista")]]
    : [["inicio", leerCampoFecha("f-inicio")], ["fin", leerCampoFecha("f-fin")]];
  for (const [clave, lectura] of lecturas) {
    if (lectura.valor) detallesForm[clave] = lectura.valor;
  }
  // (Se comparan solo hasta donde las dos tienen dato: "2026" vs "2026-03" compara el año.)
  const largoComun = Math.min((detallesForm.inicio || "").length, (detallesForm.fin || "").length);
  if (detallesForm.inicio && detallesForm.fin && detallesForm.fin.slice(0, largoComun) < detallesForm.inicio.slice(0, largoComun)) {
    document.getElementById("f-error").textContent = "«Terminé» no puede ser antes de «Empecé».";
    return;
  }
  const anteriorFechas = indiceEditando !== null ? fechasDe(entradasActuales[indiceEditando], categoriaActual) : {};
  const textoFechaGuardar = (detallesForm.vista || detallesForm.inicio || detallesForm.fin)
    ? textoFechas({ detalles: detallesForm, fechaVista: "" }, categoriaActual)
    : (anteriorFechas.legado || "");

  const entrada = {
    titulo: titulo,
    tituloEs: document.getElementById("f-tituloEs").value.trim(),
    portada: portadaSubida || document.getElementById("f-portada").value.trim(),
    estrellas: estrellasFormulario,     // se elige haciendo clic en las estrellas
    sinopsis: document.getElementById("f-sinopsis").value.trim(),
    comentario: document.getElementById("f-comentario").value.trim(),
    fechaVista: textoFechaGuardar,
    orden: indiceEditando !== null ? entradasActuales[indiceEditando].orden : null,
    // Igual que "orden": si estoy editando, mantengo la posición de recorte
    // que ya tenía (no quiero que guardar el formulario descentre la foto
    // sin querer); si es una ficha nueva, arranca centrada (50/50).
    posicionX: indiceEditando !== null ? entradasActuales[indiceEditando].posicionX : 50,
    posicionY: indiceEditando !== null ? entradasActuales[indiceEditando].posicionY : 50,
    detalles: detallesForm
  };

  let id;                      // id real de la entrada (lo necesito para conectar géneros)
  let generosAnteriores = [];  // qué géneros tenía ANTES de guardar (solo aplica si estoy editando)

  if (indiceEditando === null) {
    // Ficha nueva: creo la entrada y leo la respuesta para saber qué id le
    // asignó Postgres (todavía no lo sé, porque recién se está creando).
    const respuesta = await fetchEscritura(API_URL + "/entradas/" + categoriaActual, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(entrada)
    });
    const creada = await respuesta.json();
    id = creada.id;
  } else {
    // Ficha existente: ya sé el id, y guardo qué géneros tenía antes de
    // pisarlos, para poder compararlos más abajo.
    const anterior = entradasActuales[indiceEditando];
    id = anterior.id;
    generosAnteriores = anterior.generos || [];
    await fetchEscritura(API_URL + "/entradas/" + categoriaActual + "/" + id, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(entrada)
    });
  }

  // Sincronizo los géneros comparando "lo que había antes" contra "lo que
  // elegí ahora en el formulario": lo nuevo se conecta, lo que saqué se
  // desconecta. (Uso "for...of" y no ".forEach" porque .forEach no espera
  // los await de adentro - seguiría al siguiente antes de terminar el fetch.)
  for (const nombre of generosSeleccionados) {
    if (generosAnteriores.indexOf(nombre) === -1) {
      const tag = generosDisponibles.find(function (g) { return g.nombre === nombre; });
      if (tag) await fetchEscritura(API_URL + "/entradas/" + id + "/generos/" + tag.id, { method: "POST" });
    }
  }
  for (const nombre of generosAnteriores) {
    if (generosSeleccionados.indexOf(nombre) === -1) {
      const tag = generosDisponibles.find(function (g) { return g.nombre === nombre; });
      if (tag) await fetchEscritura(API_URL + "/entradas/" + id + "/generos/" + tag.id, { method: "DELETE" });
    }
  }

  volverAGaleria();
}

// ===== CLICS DENTRO DE LA GALERÍA (un solo detector para todo) =====
// En vez de poner un addEventListener por cada botón/tarjeta (que además se
// re-dibujan todo el tiempo y perderían sus listeners), pongo UN SOLO
// detector en el contenedor "galeria" y me fijo QUÉ se clickeó mirando
// e.target. Es "async" porque varias ramas de acá adentro usan await/fetch.
galeria.addEventListener("click", async function (e) {
  // ¿clic en media/entera estrella? Solo puede venir del formulario: en la
  // ficha las estrellas son de solo lectura (estrellasHTML, sin data-val) -
  // para cambiar la calificación hay que entrar a "Editar".
  const media = e.target.closest("[data-val]");
  if (media) {
    const contenedorForm = media.closest("#f-rating");
    if (contenedorForm) {
      // Solo cambio la variable local, todavía no se manda nada al backend
      // (eso pasa recién al apretar "Guardar").
      estrellasFormulario = parseFloat(media.dataset.val);
      contenedorForm.innerHTML = estrellasEditablesHTML(estrellasFormulario);
    }
    // ¿Estrellas de una temporada? -> su nota, y se recalcula el promedio.
    const contenedorTemp = media.closest(".t-rating");
    if (contenedorTemp) {
      const t = temporadasFormulario[Number(contenedorTemp.dataset.i)];
      const valor = parseFloat(media.dataset.val);
      t.nota = (t.nota === valor) ? 0 : valor;   // clic en la misma nota = la borra
      contenedorTemp.innerHTML = estrellasEditablesHTML(t.nota);
      actualizarEstrellasPromedio();
    }
    return;
  }
  // ¿clic en la "×" de una etiqueta? -> la borra del todo (con confirmación)
  const quitar = e.target.closest(".etiqueta-quitar");
  if (quitar) {
    const nombre = quitar.dataset.quitar;
    confirmarPersonalizado('¿Eliminar la etiqueta "' + escaparHTML(nombre) + '"? Se va a sacar de todas las fichas que la tengan.').then(async function (ok) {
      if (ok) await eliminarGenero(nombre);
    });
    return;
  }
  // ¿clic en una etiqueta del formulario? -> la prende/apaga (solo local,
  // todavía no toca el backend - eso pasa al guardar la ficha).
  const etiqueta = e.target.closest(".etiqueta-genero");
  if (etiqueta && document.getElementById("f-etiquetas")) {
    const nombre = etiqueta.dataset.genero;
    const pos = generosSeleccionados.indexOf(nombre);
    if (pos === -1) generosSeleccionados.push(nombre); else generosSeleccionados.splice(pos, 1);
    renderEtiquetasFormulario();
    return;
  }
  // ¿clic en "+ etiqueta"? -> crea (o reutiliza) la etiqueta escrita en el
  // backend y la marca como elegida.
  if (e.target.closest("#f-genero-agregar")) {
    const inputNuevo = document.getElementById("f-genero-nuevo");
    const tag = await obtenerOCrearGenero(inputNuevo.value);
    if (tag) {
      if (generosSeleccionados.indexOf(tag.nombre) === -1) generosSeleccionados.push(tag.nombre);
      inputNuevo.value = "";
      renderEtiquetasFormulario();
    }
    return;
  }
  // ¿clic en una categoría del mosaico del inicio? -> la abre
  const tile = e.target.closest(".tile[data-cat]");
  if (tile) { abrirCategoria(tile.dataset.cat); return; }
  // ¿clic en "volver"?
  if (e.target.closest("#btn-volver")) { volverAGaleria(); return; }
  // ¿clic en "editar"? -> abre el formulario precargado con esta ficha
  if (e.target.closest("#btn-editar")) {
    // "pasos": desde el formulario, la galería queda un paso más atrás que desde la ficha.
    const pasos = estadoHistorial().pasos;
    marcarRuta(categoriaActual + "/editar/" + entradasActuales[fichaActual].id,
      { estado: { pasos: pasos ? pasos + 1 : 0, alFicha: true } });
    mostrarFormulario(fichaActual);
    return;
  }
  // ¿clic en "eliminar"? -> pide confirmación con el modal propio y borra la
  // ficha DE VERDAD en el backend (no solo de la pantalla).
  if (e.target.closest("#btn-eliminar")) {
    confirmarPersonalizado("¿Eliminar esta ficha? No se puede deshacer.").then(async function (ok) {
      if (!ok) return;
      const id = entradasActuales[fichaActual].id;
      await fetchEscritura(API_URL + "/entradas/" + categoriaActual + "/" + id, { method: "DELETE" });
      volverAGaleria();
    });
    return;
  }
  // ¿clic en una tarjeta? -> abre su ficha (el clic en el iconito de mover
  // la portada nunca llega hasta acá: corta su propia propagación)
  const card = e.target.closest(".card");
  if (card) {
    if (Date.now() < clicBloqueadoHasta) return;   // recién terminé de arrastrarla con el dedo
    posicionGaleria = window.scrollY;   // para volver a esta misma altura al salir de la ficha
    const i = parseInt(card.dataset.index);
    marcarRuta(categoriaActual + "/ficha/" + entradasActuales[i].id, { estado: { pasos: 1 } });
    mostrarFicha(i);
    return;
  }
});

// ===== ARRASTRAR Y SOLTAR TARJETAS (reordenar la grilla) =====
// Las 5 funciones de acá abajo se disparan en distintos momentos del
// arrastre nativo del navegador (drag & drop de HTML5).

// Se dispara al EMPEZAR a arrastrar una tarjeta: anoto cuál es.
galeria.addEventListener("dragstart", function (e) {
  // Si el arrastre empieza dentro de la portada (foto o el iconito de
  // mover), NUNCA es para reordenar la tarjeta - es para reposicionar la
  // foto. "draggable=false" en .portada ya debería bastar, pero esto lo
  // deja garantizado sin depender de esa herencia.
  if (e.target.closest(".portada")) { e.preventDefault(); return; }
  if (!puedeEditar()) { e.preventDefault(); return; }   // sin clave no se reordena
  if (toque) { e.preventDefault(); return; }
  if (filtrosActivos()) { e.preventDefault(); return; }  // con filtros, el orden que se ve no es el real            // con el dedo lo maneja "REORDENAR CON EL DEDO"
  const card = e.target.closest(".card");
  if (!card) return;
  indiceArrastrado = parseInt(card.dataset.index);
  card.classList.add("arrastrando");
  e.dataTransfer.effectAllowed = "move";
});

// Se dispara TODO EL TIEMPO mientras paso arrastrando por encima de una
// tarjeta. e.preventDefault() es obligatorio para que el navegador permita
// soltar ahí (si no, por defecto no deja soltar en ningún lado).
galeria.addEventListener("dragover", function (e) {
  const card = e.target.closest(".card");
  if (!card || indiceArrastrado === null) return;
  e.preventDefault();
  card.classList.add("sobre-destino");
});

// Se dispara al salir de encima de una tarjeta sin soltar ahí todavía.
galeria.addEventListener("dragleave", function (e) {
  const card = e.target.closest(".card");
  if (card) card.classList.remove("sobre-destino");
});

// Mueve la tarjeta de la posición "desde" a la posición "hasta" y guarda el
// orden nuevo. La usan el arrastre con el mouse (drop) y el del dedo (ver
// "REORDENAR CON EL DEDO", más abajo). Es "async" porque después de
// reordenar localmente, tengo que avisarle al backend la nueva posición.
async function reordenar(desde, hasta) {
  if (desde === hasta) return;
  // Reordeno el arreglo local primero: saco la tarjeta de donde estaba y la
  // meto en su lugar nuevo.
  const [movida] = entradasActuales.splice(desde, 1);
  entradasActuales.splice(hasta, 0, movida);

  // Ahora le mando su nueva posición (su índice "i", como "orden") SOLO a
  // las entradas cuyo orden cambió de verdad - antes se reenviaban todas
  // (más de 100 peticiones en películas). Si algo falla a la mitad,
  // fetchEscritura avisa y corta, y la galería se vuelve a dibujar con lo
  // que de verdad quedó guardado.
  try {
    for (let i = 0; i < entradasActuales.length; i++) {
      const p = entradasActuales[i];
      if (p.orden === i) continue;   // ya estaba en su lugar
      await fetchEscritura(API_URL + "/entradas/" + categoriaActual + "/" + p.id, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          titulo: p.titulo, tituloEs: p.tituloEs, portada: p.portada,
          estrellas: p.estrellas, sinopsis: p.sinopsis, comentario: p.comentario,
          fechaVista: p.fechaVista, orden: i,
          posicionX: p.posicionX, posicionY: p.posicionY,
          detalles: p.detalles
        })
      });
      p.orden = i;
    }
  } catch (err) {
    console.error(err);
  }
  posicionGaleria = window.scrollY;   // que reordenar no me mande de vuelta arriba
  await mostrarGaleria();
}

// Se dispara al SOLTAR la tarjeta (con el mouse): acá cambia el orden.
galeria.addEventListener("drop", async function (e) {
  const card = e.target.closest(".card");
  if (!card || indiceArrastrado === null) return;
  e.preventDefault();
  const desde = indiceArrastrado;
  indiceArrastrado = null;
  await reordenar(desde, parseInt(card.dataset.index));
});

// Se dispara SIEMPRE al terminar el arrastre (se haya soltado bien o no).
// Limpia las clases visuales por si el drop no llegó a completarse (se
// soltó afuera de cualquier tarjeta, se canceló, etc.).
galeria.addEventListener("dragend", function () {
  galeria.querySelectorAll(".arrastrando, .sobre-destino").forEach(function (el) {
    el.classList.remove("arrastrando", "sobre-destino");
  });
  indiceArrastrado = null;
});

// ===== REORDENAR CON EL DEDO (teléfono) =====
// En el teléfono no existe el arrastre del mouse, así que lo armo a mano
// con eventos "touch": dejo el dedo apretado sobre una tarjeta un ratito
// (medio segundo, sin moverlo), el teléfono vibra, aparece una copia de la
// tarjeta pegada al dedo, la llevo hasta otra tarjeta y la suelto ahí.
// Si muevo el dedo antes de ese medio segundo, es que quería hacer scroll:
// no pasa nada. Solo funciona con la clave puesta (puedeEditar).
let toque = null;              // el arrastre con el dedo en curso (o null)
let clicBloqueadoHasta = 0;    // al soltar, que el "clic" del dedo no abra la ficha
const ESPERA_TOQUE = 450;      // ms con el dedo quieto para "agarrar" la tarjeta
const MARGEN_TOQUE = 8;        // px que el dedo puede temblar sin que cuente como scroll

galeria.addEventListener("touchstart", function (e) {
  if (!puedeEditar() || e.touches.length !== 1 || portadaEnModoMover || filtrosActivos()) return;
  const card = e.target.closest(".card");
  if (!card || e.target.closest(".portada-mover")) return;
  const t = e.touches[0];
  toque = { card: card, desde: parseInt(card.dataset.index), x: t.clientX, y: t.clientY,
            activo: false, destino: null, fantasma: null };
  toque.espera = setTimeout(agarrarConDedo, ESPERA_TOQUE);
}, { passive: true });

function agarrarConDedo() {
  if (!toque) return;
  toque.activo = true;
  const r = toque.card.getBoundingClientRect();
  // La "copia" que sigue al dedo (la tarjeta de verdad queda en su lugar, desteñida).
  const fantasma = toque.card.cloneNode(true);
  fantasma.classList.add("card-fantasma");
  fantasma.style.width = r.width + "px";
  fantasma.style.height = r.height + "px";
  toque.dx = toque.x - r.left;
  toque.dy = toque.y - r.top;
  // Va dentro de la misma grilla (al final) para que tenga los mismos
  // estilos de su categoría; el color del cuadro lo copio de la original,
  // porque en libros y mangas se alterna según la posición.
  const infoOriginal = toque.card.querySelector(".card-info");
  const infoCopia = fantasma.querySelector(".card-info");
  if (infoOriginal && infoCopia) infoCopia.style.backgroundColor = getComputedStyle(infoOriginal).backgroundColor;
  toque.card.parentNode.appendChild(fantasma);
  toque.fantasma = fantasma;
  moverFantasma(toque.x, toque.y);
  toque.card.classList.add("arrastrando");
  if (navigator.vibrate) navigator.vibrate(15);
  autoScrollConDedo();
}

function moverFantasma(x, y) {
  toque.x = x; toque.y = y;
  toque.fantasma.style.transform = "translate(" + (x - toque.dx) + "px," + (y - toque.dy) + "px) scale(1.04)";
  // ¿Sobre qué tarjeta está el dedo? (la copia no cuenta: tiene pointer-events:none)
  const debajo = document.elementFromPoint(x, y);
  const card = debajo && debajo.closest(".card");
  const destino = card && galeria.contains(card) ? parseInt(card.dataset.index) : null;
  if (destino !== toque.destino) {
    galeria.querySelectorAll(".sobre-destino").forEach(function (el) { el.classList.remove("sobre-destino"); });
    if (card && destino !== toque.desde) card.classList.add("sobre-destino");
    toque.destino = destino;
  }
}

// Con el dedo cerca del borde de arriba o de abajo de la pantalla, la
// página se mueve sola (para poder llevar la tarjeta lejos).
function autoScrollConDedo() {
  if (!toque || !toque.activo) return;
  const borde = 70;
  let paso = 0;
  if (toque.y < borde) paso = -Math.ceil((borde - toque.y) / 5);
  else if (toque.y > window.innerHeight - borde) paso = Math.ceil((toque.y - (window.innerHeight - borde)) / 5);
  if (paso) {
    window.scrollBy(0, paso);
    moverFantasma(toque.x, toque.y);   // la página se movió bajo el dedo: recalculo el destino
  }
  requestAnimationFrame(autoScrollConDedo);
}

galeria.addEventListener("touchmove", function (e) {
  if (!toque) return;
  const t = e.touches[0];
  if (!toque.activo) {
    // Se movió antes de tiempo: era scroll, no arrastre.
    if (Math.abs(t.clientX - toque.x) > MARGEN_TOQUE || Math.abs(t.clientY - toque.y) > MARGEN_TOQUE) {
      clearTimeout(toque.espera);
      toque = null;
    }
    return;
  }
  e.preventDefault();   // mientras arrastro, el dedo no hace scroll
  moverFantasma(t.clientX, t.clientY);
}, { passive: false });

function soltarDedo(e, cancelado) {
  if (!toque) return;
  clearTimeout(toque.espera);
  const t = toque;
  toque = null;
  if (!t.activo) return;   // fue un toque normal: que abra la ficha como siempre
  if (e.cancelable) e.preventDefault();
  clicBloqueadoHasta = Date.now() + 500;
  t.fantasma.remove();
  galeria.querySelectorAll(".arrastrando, .sobre-destino").forEach(function (el) {
    el.classList.remove("arrastrando", "sobre-destino");
  });
  if (!cancelado && t.destino !== null) reordenar(t.desde, t.destino);
}
galeria.addEventListener("touchend", function (e) { soltarDedo(e, false); });
galeria.addEventListener("touchcancel", function (e) { soltarDedo(e, true); });
// Al dejar el dedo apretado, algunos teléfonos abren el menú del sistema
// (copiar, compartir...) - mientras estoy arrastrando, no.
galeria.addEventListener("contextmenu", function (e) {
  if (toque) e.preventDefault();
});

// ===== MODAL DE CONFIRMACIÓN (reemplaza el confirm() nativo del navegador) =====
// Devuelve una promesa que resuelve en true/false según el botón que
// clickeé, para poder usar ".then(...)" (o "await") en vez del feo
// confirm() del navegador, y que combine con el estilo retro de la página.
function confirmarPersonalizado(mensaje) {
  return new Promise(function (resolve) {
    const overlay = document.createElement("div");
    overlay.className = "modal-overlay";
    overlay.innerHTML =
      '<div class="modal-caja">'
      +   '<p class="modal-mensaje">' + mensaje + '</p>'
      +   '<div class="modal-acciones">'
      +     '<button class="btn" id="modal-cancelar">Cancelar</button>'
      +     '<button class="btn btn-eliminar" id="modal-confirmar">Eliminar</button>'
      +   '</div>'
      + '</div>';
    document.body.appendChild(overlay);

    function cerrar(resultado) {
      overlay.remove();
      resolve(resultado);   // acá es donde el .then(function(ok) {...}) recibe el true/false
    }
    overlay.querySelector("#modal-cancelar").addEventListener("click", function () { cerrar(false); });
    overlay.querySelector("#modal-confirmar").addEventListener("click", function () { cerrar(true); });
    // Clic afuera de la caja también cancela.
    overlay.addEventListener("click", function (e) {
      if (e.target === overlay) cerrar(false);
    });
  });
}

// ===== PANTALLA DE ARRANQUE: inicio de sesión =====
// Se ve una vez al cargar la página. El correo se "tipea" solo, letra por
// letra. Después hay dos caminos:
//   - Este dispositivo YA tiene mi clave guardada: la clave aparece en
//     puntitos, se "aprieta" el botón solo y entra (se puede saltar con un
//     clic en cualquier momento).
//   - NO la tiene: el campo de la clave es de verdad. La escribo, aprieto
//     Entrar, se comprueba con el backend y, si está bien, entra con todo
//     para editar. "Solo quiero mirar" entra sin clave (solo lectura) - así
//     cualquiera que abra la página igual puede ver la bitácora.
// En los dos casos no se cierra hasta que "promesaDatos" (la carga del
// inicio) haya terminado, para no mostrar una página vacía si el backend en
// Render está recién despertando.
function mostrarArranque(promesaDatos) {
  return new Promise(function (resolve) {
    const correo = USUARIO.usuario + "@bitacora.com";
    const cantidadPuntosClave = 10;
    const pantalla = document.getElementById("pantalla-arranque");
    const elCorreo = document.getElementById("login-correo");
    const elClave = document.getElementById("login-clave");
    const boton = document.getElementById("login-boton");
    const conClave = puedeEditar();   // ¿ya escribí la clave en esta visita (y recargué)?
    let terminado = false;

    function terminar() {
      if (terminado) return;
      terminado = true;
      pantalla.classList.add("oculta");
      setTimeout(function () { pantalla.remove(); }, 400);
      resolve();
    }
    // Esperar la carga del inicio (aunque falle) y recién ahí cerrar.
    function entrar() { promesaDatos.then(terminar, terminar); }

    if (conClave) {
      pantalla.addEventListener("click", terminar);   // saltar en cualquier momento
    } else {
      prepararClaveDeVerdad();
    }

    // Sin clave guardada: el campo de la clave pasa a ser un <input> de
    // verdad, y el formulario la comprueba con el backend al apretar Entrar.
    function prepararClaveDeVerdad() {
      pantalla.classList.add("pide-clave");
      document.getElementById("login-sub").textContent = "Escribe tu clave para entrar y editar";
      document.getElementById("arranque-hint").hidden = true;
      const visita = document.getElementById("login-visita");
      visita.hidden = false;
      visita.addEventListener("click", function () {
        // Entrar sin clave: solo lectura.
        visita.disabled = true;
        entrar();
      });
      // autocomplete="new-password": le dice al navegador que NO llene una
      // clave guardada (la quiero escribir yo cada vez).
      elClave.innerHTML =
        '<input type="password" id="login-clave-input" class="login-input" autocomplete="new-password" placeholder="Clave" aria-label="Clave">';
      const input = document.getElementById("login-clave-input");
      const error = document.getElementById("login-error");
      document.getElementById("login-form").addEventListener("submit", async function (e) {
        e.preventDefault();
        const clave = input.value;
        if (!clave) { input.focus(); return; }
        boton.disabled = true;
        boton.textContent = "Comprobando...";
        error.textContent = "";
        const resultado = await comprobarClave(clave);
        if (resultado === "ok") {
          guardarClave(clave);
          boton.textContent = "Entrando...";
          entrar();
          return;
        }
        error.textContent = resultado === "mala"
          ? "Esa clave no es correcta."
          : "No me pude conectar con el servidor. Inténtalo de nuevo en un momento.";
        boton.disabled = false;
        boton.textContent = "Entrar";
        input.select();
      });
    }

    // Paso 1: el correo, una letra a la vez, con calma (55ms entre letras -
    // más lento se siente pesado, más rápido ya no se lee como "tipeado").
    let i = 0;
    function tipearCorreo() {
      if (i >= correo.length) {
        elCorreo.classList.remove("activo");
        if (conClave) {
          setTimeout(tipearClave, 300);   // pausa antes de pasar al siguiente campo
        } else {
          document.getElementById("login-clave-input").focus();   // ahora me toca escribir a mí
        }
        return;
      }
      elCorreo.textContent += correo[i];
      i++;
      setTimeout(tipearCorreo, 55);
    }

    // Paso 2: la clave "oculta" - en vez de letras, van apareciendo puntos,
    // uno por uno, más espaciados que el correo (se siente más "secreto").
    function tipearClave() {
      elClave.classList.add("activo");
      let j = 0;
      function siguientePunto() {
        if (j >= cantidadPuntosClave) {
          elClave.classList.remove("activo");
          setTimeout(presionarBoton, 350);
          return;
        }
        elClave.textContent += "•";
        j++;
        setTimeout(siguientePunto, 170);
      }
      siguientePunto();
    }

    // Paso 3: "aprieto" el botón (mismo gesto visual que cualquier
    // .btn al hacerle clic) y recién ahí cierro - si los datos reales
    // todavía no están listos, promesaDatos.then(terminar) espera a que sí
    // lo estén antes de abrir la página de verdad.
    function presionarBoton() {
      boton.classList.add("presionado");
      setTimeout(entrar, 250);
    }

    elCorreo.classList.add("activo");
    setTimeout(tipearCorreo, 400);   // una pausa breve antes de empezar, como si la tarjeta recién apareciera
  });
}

// ===== ARRANQUE =====
// Tiene que ser async porque cargarGeneros() usa fetch/await: necesito
// esperar a tener los géneros ANTES de dibujar cualquier ficha o formulario
// que los use (si no, generosDisponibles estaría vacío la primera vez).
async function iniciar() {
  pintarUsuario();
  actualizarModoEdicion();   // con o sin clave escrita en esta visita
  document.getElementById("usuario").addEventListener("click", abrirVentanaClave);
  construirSidebar();   // primer dibujo, con los conteos en 0 - se actualizan solos en mostrarInicio
  document.getElementById("ir-inicio").addEventListener("click", mostrarInicio);
  // La página abre en el inicio... salvo que el link traiga una vista
  // (#libros, #libros/ficha/12): entonces abre directo esa.
  const cargaInicial = location.hash ? irARuta(rutaActual()) : mostrarInicio();
  await mostrarArranque(cargaInicial);
}
iniciar();
