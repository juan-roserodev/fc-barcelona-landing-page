/*
  Cómo se llama cada equipo y dónde está su escudo.

  id:     el número del equipo en TheSportsDB, la API de donde salen los resultados.
  escudo: el nombre de su imagen allá. Los escudos no se guardan en este repositorio:
          son de cada club o torneo, y la página los pide al sitio de la API.
*/
const EQUIPOS = {
  "FC Barcelona": { id: 133739, escudo: "wq9sir1639406443" },
  "Athletic Club": { id: 133727, escudo: "68w7fe1639408210" },
  "Atlético de Madrid": { id: 133729, escudo: "0ulh3q1719984315" },
  "CA Osasuna": { id: 133730, escudo: "rvspvt1473502960" },
  "Celta de Vigo": { id: 133937, escudo: "xfjtku1690436219" },
  "Deportivo Alavés": { id: 134221, escudo: "mfn99h1734673842" },
  "Deportivo de La Coruña": { id: 133816, escudo: "62bvwv1783013156" },
  "Elche CF": { id: 134384, escudo: "e4vaw51655594332" },
  "Getafe CF": { id: 133731, escudo: "eyh2891655594452" },
  "Levante UD": { id: 133732, escudo: "xwtxsx1473503739" },
  "Málaga CF": { id: 133736, escudo: "upqyvr1473502952" },
  "Racing de Santander": { id: 133726, escudo: "97kkiq1536575158" },
  "Rayo Vallecano": { id: 133728, escudo: "nzhu941655595465" },
  "RCD Espanyol": { id: 133734, escudo: "867nzz1681703222" },
  "Real Betis": { id: 133722, escudo: "2oqulv1663245386" },
  "Real Madrid": { id: 133738, escudo: "vwvwrw1473502969" },
  "Real Sociedad": { id: 133724, escudo: "vptvpr1473502986" },
  "Sevilla FC": { id: 133735, escudo: "vpsqqx1473502977" },
  "Valencia CF": { id: 133725, escudo: "dm8l6o1655594864" },
  "Villarreal CF": { id: 133740, escudo: "vrypqy1473503073" },
  "Real Zaragoza": { id: 133737, escudo: "sxpwxs1473503702" },
  "Sporting de Gijón": { id: 133723, escudo: "xxrtqx1473503054" },
  "Aston Villa": { id: 133601, escudo: "uwzw561787679026" },
  "Borussia Dortmund": { id: 133650, escudo: "tqo8ge1716960353" },
  "Como 1907": { id: 134243, escudo: "02x81t1627405841" },
  "Feyenoord": { id: 133758, escudo: "uturtx1473534803" },
  "Galatasaray": { id: 133804, escudo: "io7jk21767941298" },
  "Manchester City": { id: 133613, escudo: "vwpvry1467462651" },
  "Paris Saint-Germain": { id: 133714, escudo: "rwqrrq1473504808" },
  "Sabah FK": { id: 138341, escudo: "5cw7q91723051971" },
  "Sporting de Portugal": { id: 135708, escudo: "5hiuk71783137875" },
};

/* Las competiciones, con su número y su escudo en la misma API. */
const TORNEOS = {
  "LaLiga": { id: 4335, escudo: "ja4it51687628717" },
  "Champions": { id: 4480, escudo: "facv1u1742998896" },
  "Copa del Rey": { id: 4483, escudo: "2ikh3a1671782958" },
  "Supercopa de España": { id: 4511, escudo: "sp4q7d1641378531" },
};

const BARCA = "FC Barcelona";
const IMAGENES = "https://r2.thesportsdb.com/images/media";

/* La dirección de un escudo. Si el equipo no está en la lista, puede venir con la suya desde la API. */
function direccionEscudo(nombre, propia, tamano = "small") {
  const equipo = EQUIPOS[nombre];
  const torneo = TORNEOS[nombre];
  if (equipo?.escudo) return `${IMAGENES}/team/badge/${equipo.escudo}.png/${tamano}`;
  if (torneo?.escudo) return `${IMAGENES}/league/badge/${torneo.escudo}.png/${tamano}`;
  return propia ? `${propia}/${tamano}` : null;
}

/* "Real Sociedad" → "RS": es lo que se ve si el escudo no carga. */
function iniciales(nombre) {
  const cortas = ["de", "del", "la", "FC", "CF", "UD", "CA", "RCD", "FK"];
  return nombre
    .split(/[\s-]+/)
    .filter((palabra) => !cortas.includes(palabra) && /^\p{L}/u.test(palabra))
    .slice(0, 2)
    .map((palabra) => palabra[0].toUpperCase())
    .join("");
}

if (typeof module !== "undefined") module.exports = { EQUIPOS, TORNEOS, BARCA, direccionEscudo, iniciales };
