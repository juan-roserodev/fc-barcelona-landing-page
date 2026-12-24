/*
  Revisa los datos de la temporada antes de publicar.
  Si al actualizar JS/datos.js se cuela un dorsal repetido o una fecha en desorden, esto avisa.
  Se corre con: node --test
*/
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");

const leer = (archivo) => readFileSync(join(__dirname, "..", "JS", archivo), "utf8");
const { PARTIDOS, PROXIMOS, PLANTILLA, TABLAS, ESTADIO } = new Function(
  `${leer("datos.js")}; return { PARTIDOS, PROXIMOS, PLANTILLA, TABLAS, ESTADIO };`
)();

test("los partidos jugados están en orden y tienen marcador", () => {
  const fechas = PARTIDOS.map((p) => p.fecha);
  assert.deepEqual(fechas, [...fechas].sort());
  for (const p of PARTIDOS) {
    assert.ok(Number.isInteger(p.favor) && Number.isInteger(p.contra), `${p.rival} no tiene marcador`);
  }
});

test("los próximos partidos van después del último jugado", () => {
  const ultimo = PARTIDOS.at(-1).fecha;
  assert.ok(PROXIMOS.every((p) => p.fecha > ultimo));
});

test("ningún dorsal está repetido", () => {
  const dorsales = PLANTILLA.map((j) => j.dorsal);
  assert.equal(new Set(dorsales).size, dorsales.length);
});

test("los puntos de LaLiga cuadran con los partidos dibujados", () => {
  const liga = PARTIDOS.filter((p) => p.torneo === "LaLiga");
  const puntos = liga.reduce((t, p) => t + (p.favor > p.contra ? 3 : p.favor === p.contra ? 1 : 0), 0);
  const barca = TABLAS.laliga.find((e) => e.equipo === "Barcelona");
  assert.equal(barca.jugados, liga.length);
  assert.equal(barca.puntos, puntos);
});

test("los puntos de la Champions también cuadran", () => {
  const champions = PARTIDOS.filter((p) => p.torneo === "Champions");
  const puntos = champions.reduce((t, p) => t + (p.favor > p.contra ? 3 : p.favor === p.contra ? 1 : 0), 0);
  const barca = TABLAS.champions.find((e) => e.equipo === "Barcelona");
  assert.equal(barca.jugados, champions.length);
  assert.equal(barca.puntos, puntos);
});

test("las tablas están ordenadas por puntos", () => {
  for (const tabla of Object.values(TABLAS)) {
    const puntos = tabla.map((e) => e.puntos);
    assert.deepEqual(puntos, [...puntos].sort((a, b) => b - a));
  }
});

test("cada formación tiene once puestos y un once inicial válido", () => {
  const codigo = leer("once.js");
  const trozo = codigo.slice(codigo.indexOf("const FORMACIONES"), codigo.indexOf("const CLAVE"));
  const { FORMACIONES, INICIAL } = new Function(`${trozo}; return { FORMACIONES, INICIAL };`)();
  for (const [nombre, filas] of Object.entries(FORMACIONES)) {
    assert.equal(filas.flat().length, 11, nombre);
    assert.equal(new Set(INICIAL[nombre]).size, 11, nombre);
    filas.flat().forEach((linea, i) => {
      const jugador = PLANTILLA.find((j) => j.dorsal === INICIAL[nombre][i]);
      assert.ok(jugador, `${nombre}: falta el dorsal ${INICIAL[nombre][i]}`);
      if (linea === "por" || linea === "def") assert.equal(jugador.linea, linea, `${nombre}: ${jugador.nombre}`);
    });
  }
});

test("el estadio no puede tener más gente hoy que al terminar la obra", () => {
  assert.ok(ESTADIO.hoy < ESTADIO.final);
});
