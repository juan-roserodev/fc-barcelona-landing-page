/*
  Revisa los datos antes de publicar. Si se cuela un dorsal repetido, una fecha en desorden
  o una tabla que no cuadra, esto avisa. Se corre con: node --test
*/
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");

const { TEMPORADA } = require("../JS/temporada-datos.js");
const { PLANTILLA, ESTADIO } = require("../JS/datos.js");
const { EQUIPOS, TORNEOS, BARCA } = require("../JS/equipos.js");
const { conBarcaAlDia } = require("../JS/resultados.js");

test("los partidos jugados están en orden y tienen marcador", () => {
  const fechas = TEMPORADA.partidos.map((p) => p.fecha);
  assert.deepEqual(fechas, [...fechas].sort());
  for (const p of TEMPORADA.partidos) {
    assert.ok(Number.isInteger(p.favor) && Number.isInteger(p.contra), `${p.rival} no tiene marcador`);
  }
});

test("los próximos partidos están en orden, tienen su número y no se repiten", () => {
  const inicios = TEMPORADA.proximos.map((p) => p.inicio);
  assert.deepEqual(inicios, [...inicios].sort());
  const numeros = TEMPORADA.proximos.map((p) => p.id);
  assert.ok(numeros.every(Boolean), "sin su número no se puede consultar el resultado");
  assert.equal(new Set(numeros).size, numeros.length);
});

test("todos los torneos existen y cada rival tiene nombre y escudo", () => {
  for (const p of [...TEMPORADA.partidos, ...TEMPORADA.proximos]) {
    assert.ok(TORNEOS[p.torneo], `falta el torneo ${p.torneo}`);
    assert.ok(EQUIPOS[p.rival] || p.escudo, `falta el escudo de ${p.rival}`);
  }
});

test("ningún equipo ni dorsal está repetido", () => {
  const numeros = Object.values(EQUIPOS).map((e) => e.id);
  assert.equal(new Set(numeros).size, numeros.length);
  const dorsales = PLANTILLA.map((j) => j.dorsal);
  assert.equal(new Set(dorsales).size, dorsales.length);
});

test("en cada tabla, la fila del Barça cuadra con sus partidos y el orden es por puntos", () => {
  for (const [nombre, filas] of Object.entries(TEMPORADA.tablas)) {
    assert.ok(filas.some((f) => f.equipo === BARCA), `${nombre}: falta el Barça`);
    assert.deepEqual(filas, conBarcaAlDia(filas, TEMPORADA.partidos, nombre), nombre);
  }
});

test("cada formación tiene once puestos y un once inicial válido", () => {
  const codigo = readFileSync(join(__dirname, "../JS/once.js"), "utf8");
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
