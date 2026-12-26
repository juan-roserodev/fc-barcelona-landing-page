/*
  Los resultados, el calendario y las tablas de la temporada 2026-27.
  Este archivo lo mantiene al día scripts/actualizar.mjs, pero también se puede editar a mano.
*/
const TEMPORADA = {
  "revisado": "2026-12-26",
  "partidos": [
    { "fecha": "2026-08-23", "torneo": "LaLiga", "ronda": "jornada 2", "rival": "Elche CF", "casa": false, "favor": 5, "contra": 0 },
    { "fecha": "2026-08-27", "torneo": "LaLiga", "ronda": "jornada 1", "rival": "Athletic Club", "casa": true, "favor": 2, "contra": 0 },
    { "fecha": "2026-08-31", "torneo": "LaLiga", "ronda": "jornada 3", "rival": "Rayo Vallecano", "casa": true, "favor": 5, "contra": 2 },
    { "fecha": "2026-09-06", "torneo": "LaLiga", "ronda": "jornada 4", "rival": "Valencia CF", "casa": false, "favor": 5, "contra": 0 },
    { "fecha": "2026-09-09", "torneo": "Champions", "ronda": "fase de liga", "rival": "Feyenoord", "casa": true, "favor": 5, "contra": 1 },
    { "fecha": "2026-09-13", "torneo": "LaLiga", "ronda": "jornada 5", "rival": "Levante UD", "casa": false, "favor": 4, "contra": 2 },
    { "fecha": "2026-09-16", "torneo": "LaLiga", "ronda": "jornada 6", "rival": "Racing de Santander", "casa": true, "favor": 7, "contra": 2 },
    { "fecha": "2026-09-19", "torneo": "LaLiga", "ronda": "jornada 7", "rival": "Sevilla FC", "casa": false, "favor": 3, "contra": 1 },
    { "fecha": "2026-10-10", "torneo": "LaLiga", "ronda": "jornada 8", "rival": "Getafe CF", "casa": true, "favor": 3, "contra": 0 },
    { "fecha": "2026-10-13", "torneo": "Champions", "ronda": "fase de liga", "rival": "Galatasaray", "casa": false, "favor": 4, "contra": 1 },
    { "fecha": "2026-10-17", "torneo": "LaLiga", "ronda": "jornada 9", "rival": "Real Betis", "casa": false, "favor": 5, "contra": 2 },
    { "fecha": "2026-10-20", "torneo": "Champions", "ronda": "fase de liga", "rival": "Paris Saint-Germain", "casa": false, "favor": 2, "contra": 4 },
    { "fecha": "2026-10-25", "torneo": "LaLiga", "ronda": "jornada 10", "rival": "Real Madrid", "casa": true, "favor": 1, "contra": 2 },
    { "fecha": "2026-10-31", "torneo": "LaLiga", "ronda": "jornada 11", "rival": "Deportivo Alavés", "casa": true, "favor": 6, "contra": 1 },
    { "fecha": "2026-11-03", "torneo": "Champions", "ronda": "fase de liga", "rival": "Aston Villa", "casa": true, "favor": 3, "contra": 0 },
    { "fecha": "2026-11-08", "torneo": "LaLiga", "ronda": "jornada 12", "rival": "Atlético de Madrid", "casa": false, "favor": 2, "contra": 1 },
    { "fecha": "2026-11-22", "torneo": "LaLiga", "ronda": "jornada 13", "rival": "Villarreal CF", "casa": true, "favor": 3, "contra": 2 },
    { "fecha": "2026-11-25", "torneo": "Champions", "ronda": "fase de liga", "rival": "Sabah FK", "casa": false, "favor": 4, "contra": 1 },
    { "fecha": "2026-11-29", "torneo": "LaLiga", "ronda": "jornada 14", "rival": "Deportivo de La Coruña", "casa": false, "favor": 5, "contra": 1 },
    { "fecha": "2026-12-02", "torneo": "LaLiga", "ronda": "jornada 23, adelantada", "rival": "Atlético de Madrid", "casa": true, "favor": 2, "contra": 1 },
    { "fecha": "2026-12-05", "torneo": "LaLiga", "ronda": "jornada 15", "rival": "Celta de Vigo", "casa": true, "favor": 4, "contra": 1 },
    { "fecha": "2026-12-08", "torneo": "Champions", "ronda": "fase de liga", "rival": "Manchester City", "casa": true, "favor": 2, "contra": 1 },
    { "fecha": "2026-12-12", "torneo": "LaLiga", "ronda": "jornada 16", "rival": "Málaga CF", "casa": false, "favor": 6, "contra": 0 },
    { "fecha": "2026-12-15", "torneo": "Copa del Rey", "ronda": "dieciseisavos", "rival": "Real Zaragoza", "casa": false, "favor": 3, "contra": 0 },
    { "fecha": "2026-12-19", "torneo": "LaLiga", "ronda": "jornada 17", "rival": "Real Sociedad", "casa": true, "favor": 3, "contra": 0 }
  ],
  "proximos": [
    { "id": "2506343", "inicio": "2027-01-02T20:00:00Z", "torneo": "LaLiga", "ronda": "jornada 18", "rival": "RCD Espanyol", "casa": false },
    { "id": "2654322", "inicio": "2027-01-07T20:00:00Z", "torneo": "Copa del Rey", "ronda": "octavos", "rival": "Sporting de Gijón", "casa": false },
    { "id": "2506357", "inicio": "2027-01-10T20:00:00Z", "torneo": "LaLiga", "ronda": "jornada 19", "rival": "CA Osasuna", "casa": false },
    { "id": "2506359", "inicio": "2027-01-17T16:00:00Z", "torneo": "LaLiga", "ronda": "jornada 20", "rival": "Elche CF", "casa": true, "porConfirmar": true },
    { "id": "2594596", "inicio": "2027-01-20T20:00:00Z", "torneo": "Champions", "ronda": "fase de liga", "rival": "Sporting de Portugal", "casa": false },
    { "id": "2506373", "inicio": "2027-01-24T16:00:00Z", "torneo": "LaLiga", "ronda": "jornada 21", "rival": "Deportivo Alavés", "casa": false, "porConfirmar": true },
    { "id": "2594618", "inicio": "2027-01-27T20:00:00Z", "torneo": "Champions", "ronda": "fase de liga", "rival": "Como 1907", "casa": true },
    { "id": "2506379", "inicio": "2027-01-31T16:00:00Z", "torneo": "LaLiga", "ronda": "jornada 22", "rival": "Valencia CF", "casa": true, "porConfirmar": true },
    { "id": "2546487", "inicio": "2027-02-02T19:00:00Z", "torneo": "Supercopa de España", "ronda": "semifinal", "rival": "Atlético de Madrid", "casa": true, "sede": "Estambul" }
  ],
  "tablas": {
    "LaLiga": [
      { "equipo": "FC Barcelona", "jugados": 18, "puntos": 51 },
      { "equipo": "Real Madrid", "jugados": 18, "puntos": 43 },
      { "equipo": "Atlético de Madrid", "jugados": 18, "puntos": 38 },
      { "equipo": "Real Betis", "jugados": 17, "puntos": 31 },
      { "equipo": "Sevilla FC", "jugados": 17, "puntos": 29 }
    ],
    "Champions": [
      { "equipo": "Real Madrid", "jugados": 6, "puntos": 18 },
      { "equipo": "FC Barcelona", "jugados": 6, "puntos": 15 },
      { "equipo": "Paris Saint-Germain", "jugados": 6, "puntos": 14 },
      { "equipo": "Como 1907", "jugados": 6, "puntos": 13 },
      { "equipo": "Real Betis", "jugados": 6, "puntos": 13 }
    ]
  }
};

if (typeof module !== "undefined") module.exports = { TEMPORADA };
