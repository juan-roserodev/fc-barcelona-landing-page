/* Prueba el camino completo de un resultado: de la respuesta de la API a la tabla. */
const { test } = require("node:test");
const assert = require("node:assert/strict");

const { TEMPORADA } = require("../JS/temporada-datos.js");
const { iniciales, direccionEscudo } = require("../JS/equipos.js");
const { anotar, armarTabla, fechaColombia, leerEvento, programar, seEstaJugando, sinResultado, termino } = require("../JS/resultados.js");

/* Una respuesta como la que da la API, para el primer partido que viene en estos datos. */
const evento = (cambios = {}) => ({
  idEvent: "2506343",
  strTimestamp: "2027-01-02T20:00:00",
  idLeague: "4335",
  strLeague: "Spanish La Liga",
  intRound: "18",
  idHomeTeam: "133734",
  strHomeTeam: "Espanyol",
  intHomeScore: "1",
  idAwayTeam: "133739",
  strAwayTeam: "Barcelona",
  intAwayScore: "3",
  strStatus: "FT",
  ...cambios,
});

/* Una temporada pequeña con ese partido por jugar: así la prueba no depende de los datos reales. */
const temporada = () => ({
  partidos: [{ fecha: "2026-12-19", torneo: "LaLiga", ronda: "jornada 17", rival: "Real Sociedad", casa: true, favor: 3, contra: 0 }],
  proximos: [
    { id: "2506343", inicio: "2027-01-02T20:00:00Z", torneo: "LaLiga", ronda: "jornada 18", rival: "RCD Espanyol", casa: false },
    { id: "2506357", inicio: "2027-01-10T20:00:00Z", torneo: "LaLiga", ronda: "jornada 19", rival: "CA Osasuna", casa: false },
  ],
  tablas: { LaLiga: [{ equipo: "Real Madrid", jugados: 2, puntos: 4 }, { equipo: "FC Barcelona", jugados: 1, puntos: 3 }] },
});

test("un partido de visita se lee desde el lado del Barça", () => {
  const partido = leerEvento(evento());
  assert.equal(partido.rival, "RCD Espanyol");
  assert.equal(partido.casa, false);
  assert.equal(partido.favor, 3);
  assert.equal(partido.contra, 1);
  assert.equal(partido.ronda, "jornada 18");
});

test("mientras no termina, un partido no tiene resultado", () => {
  assert.equal(termino(leerEvento(evento({ strStatus: "2H" }))), false);
  assert.equal(termino(leerEvento(evento({ strStatus: "NS", intHomeScore: null, intAwayScore: null }))), false);
  assert.equal(termino(leerEvento(evento({ intHomeScore: "0", intAwayScore: "0" }))), true, "un 0-0 sí es un resultado");
});

test("al anotar un resultado, sale de los próximos y la tabla se reordena", () => {
  const t = temporada();
  assert.equal(anotar(t, leerEvento(evento())), true);
  assert.equal(t.partidos.at(-1).rival, "RCD Espanyol");
  assert.deepEqual(t.proximos.map((p) => p.rival), ["CA Osasuna"]);
  assert.deepEqual(t.tablas.LaLiga[0], { equipo: "FC Barcelona", jugados: 2, puntos: 6 });
});

test("el mismo resultado no se anota dos veces", () => {
  const t = temporada();
  anotar(t, leerEvento(evento()));
  assert.equal(anotar(t, leerEvento(evento())), false);
  assert.equal(t.partidos.length, 2);
});

test("un rival que no está en la lista trae su nombre y su escudo", () => {
  const partido = leerEvento(evento({ idLeague: "4483", intRound: "16", idHomeTeam: "1", strHomeTeam: "Real Unión", strHomeTeamBadge: "https://ejemplo.com/u.png" }));
  assert.equal(partido.torneo, "Copa del Rey");
  assert.equal(partido.ronda, "octavos");
  assert.equal(partido.rival, "Real Unión");
  assert.equal(direccionEscudo(partido.rival, partido.escudo), "https://ejemplo.com/u.png/small");
});

test("la tabla se arma con los partidos terminados y desempata por diferencia de gol", () => {
  const partido = (local, a, b, visita, estado = "FT") => ({ idHomeTeam: local, strHomeTeam: local, intHomeScore: a, intAwayScore: b, idAwayTeam: visita, strAwayTeam: visita, strStatus: estado });
  const tabla = armarTabla([partido("A", "1", "0", "B"), partido("C", "4", "0", "D"), partido("B", "2", "2", "D"), partido("A", "0", "3", "C", "2H")]);
  assert.deepEqual(tabla.map((e) => [e.nombre, e.jugados, e.puntos]), [["C", 1, 3], ["A", 1, 3], ["B", 2, 1], ["D", 2, 1]]);
});

test("solo se pregunta por los partidos que ya empezaron", () => {
  const t = temporada();
  assert.equal(sinResultado(t, Date.parse("2027-01-02T19:59:00Z")).length, 0);
  assert.equal(sinResultado(t, Date.parse("2027-01-02T20:01:00Z")).length, 1);
});

test("un partido se está jugando desde que empieza y hasta tres horas después", () => {
  const [partido] = temporada().proximos;
  assert.equal(seEstaJugando(partido, Date.parse("2027-01-02T19:59:00Z")), false);
  assert.equal(seEstaJugando(partido, Date.parse("2027-01-02T21:30:00Z")), true);
  assert.equal(seEstaJugando(partido, Date.parse("2027-01-02T23:01:00Z")), false);
});

test("la fecha es la de Colombia aunque en Europa ya sea el día siguiente", () => {
  assert.equal(fechaColombia("2027-01-03T01:30:00Z"), "2027-01-02");
});

test("LaLiga sin hora confirmada se marca como por confirmar", () => {
  const sinHora = { strStatus: "NS", intHomeScore: null, intAwayScore: null, strTimestamp: "2027-01-17T16:00:00" };
  assert.equal(leerEvento(evento(sinHora)).porConfirmar, true);
  assert.equal(leerEvento(evento()).porConfirmar, undefined);

  const soloElDia = leerEvento(evento({ ...sinHora, strTimestamp: null, dateEvent: "2027-02-14" }));
  assert.equal(fechaColombia(soloElDia.inicio), "2027-02-14");
  assert.equal(soloElDia.porConfirmar, true);
});

test("las iniciales sirven de escudo cuando la imagen no carga", () => {
  assert.equal(iniciales("Deportivo de La Coruña"), "DL");
  assert.equal(iniciales("Real Sociedad"), "RS");
  assert.equal(iniciales("FC Barcelona"), "B");
});

test("si cambian la fecha de un partido, se corrige sin duplicarlo y sin perder la sede", () => {
  const t = temporada();
  const conHora = { ...t.proximos[1], inicio: "2027-01-09T20:00:00Z" };
  t.proximos[1] = { ...t.proximos[1], porConfirmar: true, sede: "Estambul" }; // la sede se anota a mano
  programar(t, conHora);
  assert.deepEqual(t.proximos[1], { ...conHora, sede: "Estambul" });
  assert.equal(t.proximos.length, 2);
});

test("lo que escribe la tarea programada se puede volver a leer igual", async () => {
  const { escribir } = await import("../scripts/actualizar.mjs");
  const leido = new Function(`${escribir(TEMPORADA)}; return TEMPORADA;`)();
  assert.deepEqual(leido, TEMPORADA);
});
