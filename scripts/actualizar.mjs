/*
  Pone al día JS/temporada-datos.js: resultados, calendario y tablas.

  Lo corre GitHub dos o tres veces al día (.github/workflows/actualizar.yml), así la página abre
  siempre con datos frescos aunque la API esté caída. También se puede correr a mano:

      node scripts/actualizar.mjs
*/
import { appendFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const { TEMPORADA } = require("../JS/temporada-datos.js");
const { EQUIPOS, TORNEOS, BARCA } = require("../JS/equipos.js");
const { API, anotar, armarTabla, conBarcaAlDia, fechaColombia, leerEvento, porId, programar, sinResultado, termino } = require("../JS/resultados.js");

const ARCHIVO = new URL("../JS/temporada-datos.js", import.meta.url);
const ANO = "2026-2027";
const DIA = 24 * 60 * 60 * 1000;
const esperar = (ms) => new Promise((listo) => setTimeout(listo, ms));

/* La clave gratis aguanta unas diez consultas por minuto: por eso se espera entre una y otra. */
const PAUSA = 7000;
const PAUSA_LARGA = 70000;
let fallos = 0; // consultas seguidas sin respuesta

async function pedir(ruta) {
  for (const pausa of [PAUSA, PAUSA_LARGA]) {
    if (fallos === 2) return {}; // la API está caída: se guarda lo que haya y en la próxima vuelta se intenta otra vez
    await esperar(pausa);
    try {
      const respuesta = await fetch(`${API}/${ruta}`, { signal: AbortSignal.timeout(20000) });
      if (!respuesta.ok) throw new Error(`respondió ${respuesta.status}`);
      const datos = await respuesta.json();
      fallos = 0;
      return datos;
    } catch (error) {
      console.log(`${ruta}: ${error.message}`);
    }
  }
  fallos++;
  return {};
}

const juegaElBarca = (evento) => [evento.idHomeTeam, evento.idAwayTeam].includes(String(EQUIPOS[BARCA].id));

/* Escribe el archivo con un partido por renglón: así cada cambio se entiende en el historial. */
export function escribir(temporada) {
  const objeto = (o) => `{ ${Object.entries(o).map(([k, v]) => `${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(", ")} }`;
  const lista = (filas, sangria) => `[\n${filas.map((fila) => `${sangria}  ${objeto(fila)}`).join(",\n")}\n${sangria}]`;
  const tablas = Object.entries(temporada.tablas).map(([nombre, filas]) => `    ${JSON.stringify(nombre)}: ${lista(filas, "    ")}`);
  return `/*
  Los resultados, el calendario y las tablas de la temporada 2026-27.
  Este archivo lo mantiene al día scripts/actualizar.mjs, pero también se puede editar a mano.
*/
const TEMPORADA = {
  "revisado": ${JSON.stringify(temporada.revisado)},
  "partidos": ${lista(temporada.partidos, "  ")},
  "proximos": ${lista(temporada.proximos, "  ")},
  "tablas": {
${tablas.join(",\n")}
  }
};

if (typeof module !== "undefined") module.exports = { TEMPORADA };
`;
}

/* 1. Los partidos que ya empezaron: ¿terminaron?, ¿los movieron de fecha? */
async function resultados(temporada) {
  const nuevos = [];
  for (const { id } of sinResultado(temporada)) {
    const { events } = await pedir(`lookupevent.php?id=${id}`);
    if (!events?.[0]) continue;
    const partido = leerEvento(events[0]);
    if (termino(partido)) anotar(temporada, partido) && nuevos.push(partido);
    else if (Date.parse(partido.inicio) > Date.now()) programar(temporada, partido);
  }
  return nuevos;
}

/* 2. Los cinco primeros de cada tabla. */
async function tablas(temporada) {
  const guardar = (nombre, filas) => {
    if (!filas.some((fila) => fila.equipo === BARCA)) return; // respuesta incompleta, o el Barça salió de los cinco
    temporada.tablas[nombre] = conBarcaAlDia(filas, temporada.partidos, nombre);
  };

  const { table } = await pedir(`lookuptable.php?l=${TORNEOS.LaLiga.id}&s=${ANO}`);
  guardar("LaLiga", (table || []).slice(0, 5).map((fila) => ({
    ...nombrar(fila.idTeam, fila.strTeam, fila.strBadge?.replace(/\/tiny$/, "")),
    jugados: Number(fila.intPlayed),
    puntos: Number(fila.intPoints),
  })));

  // La API gratis no da la tabla de la Champions: se arma con los resultados, solo en la semana en que se juega.
  const cerca = [...temporada.partidos, ...temporada.proximos].some(
    (p) => p.torneo === "Champions" && p.ronda === "fase de liga" && Math.abs(Date.now() - Date.parse(p.inicio || p.fecha)) < 4 * DIA
  );
  if (!cerca) return;
  const eventos = [];
  for (let jornada = 1; jornada <= 8; jornada++) {
    const { events } = await pedir(`eventsround.php?id=${TORNEOS.Champions.id}&r=${jornada}&s=${ANO}`);
    if (!events) return; // sin todas las jornadas, la tabla saldría mal
    eventos.push(...events.filter((evento) => evento.dateEvent >= "2026-09-01")); // antes de septiembre son las previas
  }
  guardar("Champions", armarTabla(eventos).slice(0, 5).map(({ id, nombre, escudo, jugados, puntos }) => ({ ...nombrar(id, nombre, escudo), jugados, puntos })));
}

/* El nombre en español si el equipo está en equipos.js; si no, el de la API y su escudo. */
function nombrar(id, nombre, escudo) {
  const equipo = porId(EQUIPOS, id);
  return equipo ? { equipo } : { equipo: nombre, escudo };
}

/* 3. Las fechas y horas de lo que viene, que cambian cuando LaLiga las confirma. */
async function calendario(temporada) {
  const revisar = async (ruta) => {
    const { events } = await pedir(ruta);
    const suyos = (events || []).filter(juegaElBarca);
    console.log(`${ruta}: ${events?.length || 0} partidos, ${suyos.length} del Barça`);
    for (const evento of suyos) {
      const partido = leerEvento(evento);
      if (!termino(partido) && Date.parse(partido.inicio) > Date.now()) programar(temporada, partido);
    }
  };

  // LaLiga: las cinco jornadas que siguen.
  const jornadas = temporada.partidos.map((p) => Number(/^jornada (\d+)$/.exec(p.ronda)?.[1] || 0));
  const ultima = Math.max(...jornadas);
  for (let n = ultima + 1; n <= Math.min(ultima + 5, 38); n++) {
    await revisar(`eventsround.php?id=${TORNEOS.LaLiga.id}&r=${n}&s=${ANO}`);
  }
  // Las copas se descubren aquí: es el siguiente partido, sea del torneo que sea.
  await revisar(`eventsnext.php?id=${EQUIPOS[BARCA].id}`);
  // Y se confirma la fecha de los partidos de copa que ya estaban.
  for (const { id } of temporada.proximos.filter((p) => p.torneo !== "LaLiga")) {
    await revisar(`lookupevent.php?id=${id}`);
  }
}

async function principal() {
  const temporada = structuredClone(TEMPORADA);
  const nuevos = await resultados(temporada);
  await tablas(temporada);
  await calendario(temporada);

  if (escribir(temporada) === escribir(TEMPORADA)) return console.log("Todo sigue igual.");
  temporada.revisado = fechaColombia(Date.now());
  writeFileSync(ARCHIVO, escribir(temporada));

  const marcador = (p) => (p.casa ? `${BARCA} ${p.favor}, ${p.rival} ${p.contra}` : `${p.rival} ${p.contra}, ${BARCA} ${p.favor}`);
  const mensaje = `datos: ${nuevos.map(marcador).join("; ") || "calendario y tablas al día"}`;
  console.log(mensaje);
  if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `mensaje=${mensaje}\n`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await principal();
