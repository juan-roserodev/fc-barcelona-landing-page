/*
  Datos de la temporada 2026-27.
  Para actualizar la página solo hay que tocar este archivo:
  el resto del código dibuja lo que encuentre aquí.
*/

const FECHA_DATOS = "2026-12-24";

/*
  Partidos ya jugados, en orden.
  casa: true si el Barça jugó en el Camp Nou.
  favor / contra: goles del Barça y goles del rival.
*/
const PARTIDOS = [
  { fecha: "2026-08-23", torneo: "LaLiga", ronda: "jornada 2", rival: "Elche", casa: false, favor: 5, contra: 0 },
  { fecha: "2026-08-27", torneo: "LaLiga", ronda: "jornada 1", rival: "Athletic Club", casa: true, favor: 2, contra: 0 },
  { fecha: "2026-08-31", torneo: "LaLiga", ronda: "jornada 3", rival: "Rayo Vallecano", casa: true, favor: 5, contra: 2 },
  { fecha: "2026-09-06", torneo: "LaLiga", ronda: "jornada 4", rival: "Valencia", casa: false, favor: 5, contra: 0 },
  { fecha: "2026-09-09", torneo: "Champions", ronda: "fase de liga", rival: "Feyenoord", casa: true, favor: 5, contra: 1 },
  { fecha: "2026-09-13", torneo: "LaLiga", ronda: "jornada 5", rival: "Levante", casa: false, favor: 4, contra: 2 },
  { fecha: "2026-09-16", torneo: "LaLiga", ronda: "jornada 6", rival: "Racing", casa: true, favor: 7, contra: 2 },
  { fecha: "2026-09-19", torneo: "LaLiga", ronda: "jornada 7", rival: "Sevilla", casa: false, favor: 3, contra: 1 },
  { fecha: "2026-10-10", torneo: "LaLiga", ronda: "jornada 8", rival: "Getafe", casa: true, favor: 3, contra: 0 },
  { fecha: "2026-10-13", torneo: "Champions", ronda: "fase de liga", rival: "Galatasaray", casa: false, favor: 4, contra: 1 },
  { fecha: "2026-10-17", torneo: "LaLiga", ronda: "jornada 9", rival: "Real Betis", casa: false, favor: 5, contra: 2 },
  { fecha: "2026-10-20", torneo: "Champions", ronda: "fase de liga", rival: "PSG", casa: false, favor: 2, contra: 4 },
  { fecha: "2026-10-25", torneo: "LaLiga", ronda: "jornada 10", rival: "Real Madrid", casa: true, favor: 1, contra: 2 },
  { fecha: "2026-10-31", torneo: "LaLiga", ronda: "jornada 11", rival: "Alavés", casa: true, favor: 6, contra: 1 },
  { fecha: "2026-11-03", torneo: "Champions", ronda: "fase de liga", rival: "Aston Villa", casa: true, favor: 3, contra: 0 },
  { fecha: "2026-11-08", torneo: "LaLiga", ronda: "jornada 12", rival: "Atlético de Madrid", casa: false, favor: 2, contra: 1 },
  { fecha: "2026-11-22", torneo: "LaLiga", ronda: "jornada 13", rival: "Villarreal", casa: true, favor: 3, contra: 2 },
  { fecha: "2026-11-25", torneo: "Champions", ronda: "fase de liga", rival: "Sabah", casa: false, favor: 4, contra: 1 },
  { fecha: "2026-11-29", torneo: "LaLiga", ronda: "jornada 14", rival: "Deportivo", casa: false, favor: 5, contra: 1 },
  { fecha: "2026-12-02", torneo: "LaLiga", ronda: "jornada 23, adelantada", rival: "Atlético de Madrid", casa: true, favor: 2, contra: 1 },
  { fecha: "2026-12-05", torneo: "LaLiga", ronda: "jornada 15", rival: "Celta", casa: true, favor: 4, contra: 1 },
  { fecha: "2026-12-08", torneo: "Champions", ronda: "fase de liga", rival: "Manchester City", casa: true, favor: 2, contra: 1 },
  { fecha: "2026-12-12", torneo: "LaLiga", ronda: "jornada 16", rival: "Málaga", casa: false, favor: 6, contra: 0 },
  { fecha: "2026-12-15", torneo: "Copa del Rey", ronda: "eliminatoria", rival: "Zaragoza", casa: false, favor: 3, contra: 0 },
  { fecha: "2026-12-19", torneo: "LaLiga", ronda: "jornada 17", rival: "Real Sociedad", casa: true, favor: 3, contra: 0 },
];

/* Próximos partidos. hora: en Colombia; null si LaLiga todavía no la confirma. */
const PROXIMOS = [
  { fecha: "2027-01-02", hora: "3:00 p. m.", torneo: "LaLiga", rival: "Espanyol", lugar: "de visita" },
  { fecha: "2027-01-07", hora: "3:00 p. m.", torneo: "Copa del Rey", rival: "Sporting de Gijón", lugar: "de visita" },
  { fecha: "2027-01-10", hora: "3:00 p. m.", torneo: "LaLiga", rival: "Osasuna", lugar: "de visita" },
  { fecha: "2027-01-17", hora: null, torneo: "LaLiga", rival: "Elche", lugar: "en casa" },
  { fecha: "2027-01-20", hora: "3:00 p. m.", torneo: "Champions", rival: "Sporting de Portugal", lugar: "de visita" },
  { fecha: "2027-01-24", hora: null, torneo: "LaLiga", rival: "Alavés", lugar: "de visita" },
  { fecha: "2027-01-27", hora: "3:00 p. m.", torneo: "Champions", rival: "Como", lugar: "en casa" },
  { fecha: "2027-01-31", hora: null, torneo: "LaLiga", rival: "Valencia", lugar: "en casa" },
  { fecha: "2027-02-02", hora: "2:00 p. m.", torneo: "Supercopa", rival: "Atlético de Madrid", lugar: "en Estambul" },
];

/*
  Plantilla con los dorsales oficiales.
  linea: por = portero, def = defensa, med = mediocampista, del = delantero.
  llega: de dónde vino, solo en los que se estrenan esta temporada.
*/
const PLANTILLA = [
  { dorsal: 1, nombre: "Joan Garcia", linea: "por" },
  { dorsal: 2, nombre: "Cancelo", linea: "def", llega: "Al-Hilal" },
  { dorsal: 3, nombre: "Balde", linea: "def" },
  { dorsal: 4, nombre: "Fariñas", linea: "med", llega: "La Masia" },
  { dorsal: 5, nombre: "Cubarsí", linea: "def" },
  { dorsal: 6, nombre: "Gavi", linea: "med" },
  { dorsal: 7, nombre: "Fermín", linea: "med" },
  { dorsal: 8, nombre: "Pedri", linea: "med" },
  { dorsal: 9, nombre: "G. Jesus", linea: "del", llega: "Arsenal" },
  { dorsal: 10, nombre: "Lamine Yamal", linea: "del" },
  { dorsal: 11, nombre: "Raphinha", linea: "del" },
  { dorsal: 12, nombre: "Espart", linea: "def", llega: "La Masia" },
  { dorsal: 13, nombre: "Szczęsny", linea: "por" },
  { dorsal: 14, nombre: "Adeyemi", linea: "del", llega: "Dortmund" },
  { dorsal: 15, nombre: "Christensen", linea: "def" },
  { dorsal: 16, nombre: "Rodri", linea: "med", llega: "Manchester City" },
  { dorsal: 17, nombre: "Gordon", linea: "del", llega: "Newcastle" },
  { dorsal: 18, nombre: "G. Martín", linea: "def" },
  { dorsal: 19, nombre: "Roony", linea: "del" },
  { dorsal: 20, nombre: "Olmo", linea: "med" },
  { dorsal: 21, nombre: "De Jong", linea: "med" },
  { dorsal: 22, nombre: "Bernal", linea: "med" },
  { dorsal: 23, nombre: "Koundé", linea: "def" },
  { dorsal: 24, nombre: "Eric García", linea: "def" },
  { dorsal: 25, nombre: "Livaković", linea: "por", llega: "Fenerbahçe" },
  { dorsal: 27, nombre: "Bisiwu", linea: "del", llega: "Brujas" },
  { dorsal: 29, nombre: "Hamza", linea: "del", llega: "Al Ahly" },
];

/* Primeros puestos de cada tabla. */
const TABLAS = {
  laliga: [
    { equipo: "Barcelona", jugados: 18, puntos: 51 },
    { equipo: "Real Madrid", jugados: 18, puntos: 43 },
    { equipo: "Atlético de Madrid", jugados: 18, puntos: 38 },
    { equipo: "Real Betis", jugados: 17, puntos: 31 },
    { equipo: "Sevilla", jugados: 17, puntos: 29 },
    { equipo: "Athletic Club", jugados: 17, puntos: 27 },
  ],
  champions: [
    { equipo: "Real Madrid", jugados: 6, puntos: 18 },
    { equipo: "Barcelona", jugados: 6, puntos: 15 },
    { equipo: "PSG", jugados: 6, puntos: 14 },
    { equipo: "Como", jugados: 6, puntos: 13 },
    { equipo: "Real Betis", jugados: 6, puntos: 13 },
    { equipo: "Borussia Dortmund", jugados: 6, puntos: 13 },
  ],
};

/* Camp Nou: personas que caben hoy y las que cabrán al terminar la obra. */
const ESTADIO = { hoy: 62652, final: 105000 };
