/*
  La portada: el marcador y el dibujo de la temporada.
  En computador el dibujo es la grada (grada.js) y en celular, la bufanda (bufanda.js).
  Los dos salen de los mismos partidos, así que un resultado nuevo se ve igual en ambos.
*/

const enComputador = window.matchMedia("(min-width: 900px)");
const sinMovimiento = window.matchMedia("(prefers-reduced-motion: reduce)");
const portada = document.getElementById("inicio");
const dibujoGrada = document.getElementById("dibujo-grada");
const dibujoTela = document.getElementById("dibujo-tela");
const tira = document.getElementById("tira");
const tela = document.getElementById("tela");
const lista = document.getElementById("rayas");
const insignia = document.getElementById("insignia");
let botones = [];
let lugares = [];
let elegido = TEMPORADA.partidos.length - 1;

const el = (id) => document.getElementById(id);

/* ---------- Textos ---------- */

/* Pasa "2026-12-19" a una fecha local, sin que la zona horaria la corra un día. */
function leerFecha(texto) {
  const [ano, mes, dia] = texto.split("-").map(Number);
  return new Date(ano, mes - 1, dia);
}

function fechaLarga(texto) {
  return leerFecha(texto).toLocaleDateString("es-CO", { weekday: "long", day: "numeric", month: "long" }).replace(",", "");
}

function resultado(partido) {
  if (partido.favor > partido.contra) return "Victoria";
  if (partido.favor < partido.contra) return "Derrota";
  return "Empate";
}

/* El color de cada partido: una derrota manda sobre si fue en casa o de visita. */
function tipoDe(partido) {
  if (partido.favor < partido.contra) return "derrota";
  return partido.casa && !partido.sede ? "casa" : "visita"; // en cancha neutral nadie es local
}

/* Como en cualquier marcador, el local va primero. */
function enOrden(partido) {
  const barca = { nombre: BARCA, goles: partido.favor };
  const rival = { nombre: partido.rival, goles: partido.contra, escudo: partido.escudo };
  return partido.casa ? [barca, rival] : [rival, barca];
}

function describir(partido) {
  const [local, visitante] = enOrden(partido);
  return `${fechaLarga(partido.fecha)}, ${partido.torneo}: ${local.nombre} ${local.goles}, ${visitante.nombre} ${visitante.goles}`;
}

/* ---------- Escudos ---------- */

/* Pone el escudo de un equipo o torneo. Si la imagen no carga, quedan sus iniciales. */
function ponerEscudo(sitio, nombre, propia, tamano = "small") {
  if (sitio.dataset.nombre === nombre) return;
  sitio.dataset.nombre = nombre;
  const direccion = direccionEscudo(nombre, propia, tamano);
  const conLetras = () => {
    if (sitio.dataset.nombre !== nombre) return; // mientras cargaba, se pasó a otro equipo
    sitio.textContent = iniciales(nombre);
    sitio.classList.add("escudo--letras");
  };
  sitio.classList.remove("escudo--letras");
  if (!direccion) return conLetras();

  const imagen = new Image();
  imagen.alt = "";
  imagen.decoding = "async";
  imagen.onerror = conLetras;
  imagen.src = direccion;
  sitio.replaceChildren(imagen);
}

function crearEscudo(nombre, propia, tamano) {
  const sitio = document.createElement("span");
  sitio.className = "escudo";
  sitio.setAttribute("aria-hidden", "true");
  ponerEscudo(sitio, nombre, propia, tamano);
  return sitio;
}

/* ---------- Marcador ---------- */

function mostrar(i) {
  elegido = i;
  const partido = TEMPORADA.partidos[i];
  const [local, visitante] = enOrden(partido);

  ponerEscudo(el("escudo-torneo"), partido.torneo);
  el("marcador-torneo").textContent = `${partido.torneo}, ${partido.ronda}`;
  ponerEscudo(el("escudo-local"), local.nombre, local.escudo);
  ponerEscudo(el("escudo-visitante"), visitante.nombre, visitante.escudo);
  el("nombre-local").textContent = sinPartir(local.nombre);
  el("nombre-visitante").textContent = sinPartir(visitante.nombre);
  el("goles-local").textContent = local.goles;
  el("goles-visitante").textContent = visitante.goles;
  el("marcador-detalle").textContent = `${resultado(partido)} ${lugar(partido)}, ${fechaLarga(partido.fecha)}`;
  el("marcador").classList.toggle("marcador--derrota", tipoDe(partido) === "derrota");
  el("anterior").disabled = i === 0;
  el("siguiente").disabled = i === TEMPORADA.partidos.length - 1;

  // Solo la raya elegida entra en el orden del tabulador; con las flechas se pasa a las demás.
  botones.forEach((boton, n) => {
    boton.tabIndex = n === i ? 0 : -1;
    boton.toggleAttribute("data-elegida", n === i);
  });
  dibujoGrada.querySelectorAll(".columna").forEach((columna, n) => columna.classList.toggle("columna--elegida", n === i));
  dibujoTela.querySelectorAll(".franja").forEach((franja, n) => franja.classList.toggle("franja--elegida", n === i));

  // El escudo del rival se para encima de su partido.
  ponerEscudo(insignia, partido.rival, partido.escudo, "tiny");
  insignia.style.setProperty("--x", `${lugares[i].centro * 100}%`);
  insignia.style.setProperty("--y", `${(lugares[i].arriba || 0) * 100}%`);
}

function mover(paso) {
  const destino = Math.min(Math.max(elegido + paso, 0), TEMPORADA.partidos.length - 1);
  if (enComputador.matches) mostrar(destino);
  else centrar(destino, "smooth");
  el("aviso").textContent = describir(TEMPORADA.partidos[destino]);
  return destino;
}

/* En el celular, elegir un partido es llevar su raya al centro de la pantalla. */
function centrar(i, modo = "auto") {
  mostrar(i);
  tira.scrollTo({
    left: tela.offsetLeft + lugares[i].centro * tela.offsetWidth - tira.clientWidth / 2,
    behavior: sinMovimiento.matches ? "auto" : modo,
  });
}

/* ---------- Dibujo ---------- */

function pintarPortada() {
  const { partidos, proximos } = TEMPORADA;
  portada.classList.toggle("portada--grada", enComputador.matches);

  if (enComputador.matches) {
    const caja = portada.getBoundingClientRect();
    dibujoTela.replaceChildren();
    lugares = Grada.dibujar(dibujoGrada, partidos, (Grada.ANCHO * caja.height) / caja.width);
  } else {
    dibujoGrada.replaceChildren();
    lugares = Bufanda.dibujar(dibujoTela, partidos, proximos[0]);
  }

  ponerBotones(partidos);
  mostrar(Math.min(elegido, partidos.length - 1));
  if (!enComputador.matches) centrar(elegido);
}

/* Un botón transparente encima de cada partido dibujado. */
function ponerBotones(partidos) {
  let mesAnterior = "";
  lista.replaceChildren();
  botones = partidos.map((partido, i) => {
    const raya = document.createElement("li");
    raya.className = "raya";
    raya.style.setProperty("--x", `${lugares[i].izquierda * 100}%`);
    raya.style.setProperty("--ancho", `${lugares[i].ancho * 100}%`);
    raya.style.setProperty("--abajo", `${(lugares[i].abajo || 1) * 100}%`);

    const boton = document.createElement("button");
    boton.type = "button";
    boton.setAttribute("aria-label", describir(partido));
    boton.addEventListener("click", () => (enComputador.matches ? mostrar(i) : centrar(i, "smooth")));
    boton.addEventListener("focus", () => i !== elegido && (enComputador.matches ? mostrar(i) : centrar(i)));
    raya.append(boton);

    // El nombre del mes va debajo del primer partido de cada mes.
    const mes = leerFecha(partido.fecha).toLocaleDateString("es-CO", { month: "long" });
    if (mes !== mesAnterior) {
      raya.insertAdjacentHTML("beforeend", `<span class="raya__mes" aria-hidden="true">${mes}</span>`);
      mesAnterior = mes;
    }
    lista.append(raya);
    return boton;
  });
}

function pintarTextos() {
  const { partidos } = TEMPORADA;
  const ganados = partidos.filter((p) => p.favor > p.contra).length;
  const goles = partidos.reduce((total, p) => total + p.favor, 0);
  const derrotas = partidos.filter((p) => p.favor < p.contra).map((p) => p.rival);

  let racha = 0;
  for (const p of partidos) racha = p.favor > p.contra ? racha + 1 : 0;

  el("titulo-temporada").textContent = `${goles} goles en ${partidos.length} partidos`;
  el("resumen").textContent =
    `${ganados} victorias en ${partidos.length} partidos. ` +
    (derrotas.length ? `Solo perdió con ${unir(derrotas)}` : "No ha perdido") +
    (racha > 1 ? `, y lleva ${racha} victorias seguidas.` : ".");
}

/* ["a", "b", "c"] → "a, b y c" */
function unir(nombres) {
  return nombres.map(sinPartir).join(", ").replace(/, ([^,]*)$/, " y $1");
}

/* Pega las dos partes de "Saint-Germain" para que no queden en renglones distintos. */
function sinPartir(nombre) {
  return nombre.replace(/-/g, "\u2060-\u2060");
}

/* Vuelve a pintar todo lo que depende de los resultados. */
function pintarTemporada() {
  pintarTextos();
  pintarPortada();
  pintarCalendario();
  pintarTablas();
}

/* ---------- Eventos ---------- */

/* Con el mouse, se elige la columna que quede debajo. */
lista.addEventListener("pointermove", (evento) => {
  if (!enComputador.matches) return;
  const i = botones.indexOf(evento.target.closest("button"));
  if (i !== -1 && i !== elegido) mostrar(i);
});

/* Con el dedo, la que pase por el centro. */
tira.addEventListener(
  "scroll",
  () => {
    if (enComputador.matches) return;
    const x = (tira.scrollLeft + tira.clientWidth / 2 - tela.offsetLeft) / tela.offsetWidth;
    const encontrada = lugares.findIndex((lugar) => x < lugar.izquierda + lugar.ancho);
    const i = encontrada === -1 ? lugares.length - 1 : encontrada;
    if (i !== elegido) mostrar(i);
  },
  { passive: true }
);

lista.addEventListener("keydown", (evento) => {
  const todos = TEMPORADA.partidos.length;
  const pasos = { ArrowRight: 1, ArrowLeft: -1, Home: -todos, End: todos };
  if (!(evento.key in pasos)) return;
  evento.preventDefault();
  botones[mover(pasos[evento.key])].focus({ preventScroll: true });
});

el("anterior").addEventListener("click", () => mover(-1));
el("siguiente").addEventListener("click", () => mover(1));

/* Si cambia el tamaño de la ventana, el dibujo se rehace a la medida. */
let espera;
let anchoAnterior = window.innerWidth;
window.addEventListener("resize", () => {
  clearTimeout(espera);
  espera = setTimeout(() => {
    // En el celular, la barra del navegador cambia el alto al bajar: eso no cuenta.
    if (!enComputador.matches && window.innerWidth === anchoAnterior) return;
    anchoAnterior = window.innerWidth;
    portada.classList.remove("portada--estreno");
    pintarPortada();
  }, 150);
});
