/*
  Traduce lo que responde la API al formato de la página y lo guarda en la temporada.
  Lo usan dos: la página abierta (envivo.js) y la tarea programada (scripts/actualizar.mjs).
  Por eso aquí no se toca la pantalla ni la red: solo entran datos y salen datos.
*/
const NODE = typeof module !== "undefined";
const LISTAS = NODE ? require("./equipos.js") : { EQUIPOS, TORNEOS, BARCA };

const API = "https://www.thesportsdb.com/api/v1/json/123";

/* Así marca la API un partido acabado: en los 90, con prórroga o por penales. */
const TERMINADO = ["FT", "AET", "PEN", "Match Finished"];

/* La API numera las rondas de las copas con el número de equipos o con códigos propios. */
const RONDAS = { 32: "dieciseisavos", 16: "octavos", 125: "cuartos", 150: "semifinal", 160: "repechaje", 200: "final" };

/* Busca un nombre por el número que tiene en la API. */
function porId(lista, id) {
  return Object.keys(lista).find((nombre) => lista[nombre].id === Number(id));
}

/* La fecha del partido en Colombia, como "2026-12-19". */
function fechaColombia(inicio) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Bogota" }).format(new Date(inicio));
}

function nombreRonda(torneo, numero) {
  if (torneo === "LaLiga") return `jornada ${numero}`;
  if (torneo === "Champions" && Number(numero) <= 8) return "fase de liga";
  return RONDAS[numero] || "eliminatoria";
}

/* De un evento de la API a un partido de la página, siempre visto desde el Barça. */
function leerEvento(evento) {
  const casa = Number(evento.idHomeTeam) === LISTAS.EQUIPOS[LISTAS.BARCA].id;
  const local = { id: evento.idHomeTeam, nombre: evento.strHomeTeam, escudo: evento.strHomeTeamBadge, goles: evento.intHomeScore };
  const visita = { id: evento.idAwayTeam, nombre: evento.strAwayTeam, escudo: evento.strAwayTeamBadge, goles: evento.intAwayScore };
  const barca = casa ? local : visita;
  const rival = casa ? visita : local;
  const torneo = porId(LISTAS.TORNEOS, evento.idLeague) || evento.strLeague;
  // La API da la hora UTC sin decirlo. Si todavía no hay hora, solo trae el día.
  const inicio = `${(evento.strTimestamp || `${evento.dateEvent}T16:00:00`).replace(/(Z|\+00:00)$/, "")}Z`;

  const partido = {
    id: evento.idEvent,
    inicio,
    torneo,
    ronda: nombreRonda(torneo, evento.intRound),
    rival: porId(LISTAS.EQUIPOS, rival.id) || rival.nombre,
    casa,
  };
  // Un rival que no está en equipos.js trae su propio escudo.
  if (!LISTAS.EQUIPOS[partido.rival] && rival.escudo) partido.escudo = rival.escudo;
  // Las 16:00 UTC son el relleno que pone la API mientras LaLiga no confirma la hora.
  if (!evento.strTimestamp || (torneo === "LaLiga" && inicio.endsWith("T16:00:00Z"))) partido.porConfirmar = true;

  const hayGoles = barca.goles != null && barca.goles !== "" && rival.goles != null && rival.goles !== "";
  if (TERMINADO.includes(evento.strStatus) && hayGoles) {
    partido.favor = Number(barca.goles);
    partido.contra = Number(rival.goles);
  }
  return partido;
}

function termino(partido) {
  return Number.isInteger(partido.favor) && Number.isInteger(partido.contra);
}

/* Pasa un partido terminado de "próximos" a "jugados". Devuelve false si ya estaba. */
function anotar(temporada, partido) {
  const fecha = fechaColombia(partido.inicio);
  if (temporada.partidos.some((p) => p.fecha === fecha && p.rival === partido.rival)) return false;

  // Lo que se anotó a mano, como la sede de una final, se conserva.
  const anunciado = temporada.proximos.find((p) => p.id === partido.id);
  const { id, inicio, porConfirmar, ...datos } = { ...anunciado, ...partido };

  temporada.partidos.push({ fecha, ...datos });
  temporada.partidos.sort((a, b) => a.fecha.localeCompare(b.fecha));
  temporada.proximos = temporada.proximos.filter((p) => p !== anunciado);
  temporada.tablas = Object.fromEntries(
    Object.entries(temporada.tablas).map(([nombre, filas]) => [nombre, conBarcaAlDia(filas, temporada.partidos, nombre)])
  );
  return true;
}

/* Mete un partido por jugar en el calendario, o corrige el que ya estaba si cambió de fecha u hora. */
function programar(temporada, partido) {
  const anunciado = temporada.proximos.find((p) => p.id === partido.id);
  const { porConfirmar, ...datos } = { ...anunciado, ...partido };
  if (partido.porConfirmar) datos.porConfirmar = true;
  temporada.proximos = [...temporada.proximos.filter((p) => p !== anunciado), datos].sort((a, b) => a.inicio.localeCompare(b.inicio));
}

/*
  La fila del Barça se calcula con sus propios partidos.
  Así la tabla cuadra al instante, aunque la API se demore en actualizar la suya.
*/
function conBarcaAlDia(filas, partidos, torneo) {
  const suyos = partidos.filter((p) => p.torneo === torneo && (torneo !== "Champions" || p.ronda === "fase de liga"));
  const puntos = suyos.reduce((t, p) => t + (p.favor > p.contra ? 3 : p.favor === p.contra ? 1 : 0), 0);
  return filas
    .map((fila) => (fila.equipo === LISTAS.BARCA ? { ...fila, jugados: suyos.length, puntos } : fila))
    .sort((a, b) => b.puntos - a.puntos);
}

/*
  Arma una tabla con los partidos terminados.
  Los empates se deciden como en la Champions: diferencia de gol, goles a favor y goles de visita.
*/
function armarTabla(eventos) {
  const equipos = {};
  const sumar = (id, nombre, escudo, favor, contra, deVisita) => {
    const e = (equipos[id] ||= { id, nombre, escudo, jugados: 0, puntos: 0, diferencia: 0, goles: 0, golesDeVisita: 0 });
    e.jugados++;
    e.puntos += favor > contra ? 3 : favor === contra ? 1 : 0;
    e.diferencia += favor - contra;
    e.goles += favor;
    if (deVisita) e.golesDeVisita += favor;
  };
  for (const e of eventos.filter((evento) => TERMINADO.includes(evento.strStatus))) {
    const [local, visita] = [Number(e.intHomeScore), Number(e.intAwayScore)];
    sumar(e.idHomeTeam, e.strHomeTeam, e.strHomeTeamBadge, local, visita, false);
    sumar(e.idAwayTeam, e.strAwayTeam, e.strAwayTeamBadge, visita, local, true);
  }
  return Object.values(equipos).sort(
    (a, b) => b.puntos - a.puntos || b.diferencia - a.diferencia || b.goles - a.goles || b.golesDeVisita - a.golesDeVisita
  );
}

/* Un partido, con prórroga y penales, no pasa de tres horas. */
function seEstaJugando(partido, ahora = Date.now()) {
  const transcurrido = ahora - Date.parse(partido.inicio);
  return transcurrido >= 0 && transcurrido < 3 * 60 * 60 * 1000;
}

/* Los que ya empezaron y todavía no tienen resultado. */
function sinResultado(temporada, ahora = Date.now()) {
  return temporada.proximos.filter((p) => Date.parse(p.inicio) < ahora);
}

if (NODE) {
  module.exports = { API, anotar, armarTabla, conBarcaAlDia, fechaColombia, leerEvento, porId, programar, seEstaJugando, sinResultado, termino };
}
