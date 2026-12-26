/* Lo que casi no cambia en la temporada: la plantilla y el estadio. Los resultados están en temporada-datos.js. */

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

/* Camp Nou: personas que caben hoy y las que cabrán al terminar la obra. */
const ESTADIO = { hoy: 62652, final: 105000 };

if (typeof module !== "undefined") module.exports = { PLANTILLA, ESTADIO };
