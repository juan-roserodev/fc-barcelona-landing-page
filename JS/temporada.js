/*
  Dibuja una raya por partido y mueve el marcador.
  La idea: la altura de la raya son los goles, así que las rayas del Barça
  son también el gráfico de la temporada.
*/

const lista = document.getElementById("rayas");
const botones = [];
let elegido = PARTIDOS.length - 1;

/* Pasa "2026-12-19" a una fecha local, sin que la zona horaria la corra un día. */
function leerFecha(texto) {
  const [ano, mes, dia] = texto.split("-").map(Number);
  return new Date(ano, mes - 1, dia);
}

function fechaLarga(texto) {
  return leerFecha(texto).toLocaleDateString("es-CO", { weekday: "long", day: "numeric", month: "long" });
}

function resultado(partido) {
  if (partido.favor > partido.contra) return "Victoria";
  if (partido.favor < partido.contra) return "Derrota";
  return "Empate";
}

function describir(partido) {
  const lugar = partido.casa ? "en casa" : "de visita";
  return `${fechaLarga(partido.fecha)}, ${partido.torneo}: Barça ${partido.favor}, ${partido.rival} ${partido.contra}. ${resultado(partido)} ${lugar}.`;
}

function dibujarRayas() {
  let mesAnterior = "";

  PARTIDOS.forEach((partido, i) => {
    const raya = document.createElement("li");
    raya.className = partido.casa ? "raya raya--casa" : "raya raya--visita";
    raya.style.setProperty("--favor", partido.favor);
    raya.style.setProperty("--contra", partido.contra);

    const boton = document.createElement("button");
    boton.type = "button";
    boton.setAttribute("aria-label", describir(partido));
    boton.innerHTML = `
      <span class="raya__favor" aria-hidden="true">${partido.favor}</span>
      <span class="raya__contra" aria-hidden="true">${partido.contra || ""}</span>`;
    boton.addEventListener("click", () => mostrar(i));
    boton.addEventListener("focus", () => mostrar(i));
    raya.append(boton);

    // El nombre del mes va debajo del primer partido de cada mes.
    const mes = leerFecha(partido.fecha).toLocaleDateString("es-CO", { month: "long" });
    if (mes !== mesAnterior) {
      const etiqueta = document.createElement("span");
      etiqueta.className = "raya__mes";
      etiqueta.textContent = mes;
      raya.append(etiqueta);
      mesAnterior = mes;
    }

    lista.append(raya);
    botones.push(boton);
  });
}

function mostrar(i) {
  elegido = i;
  const partido = PARTIDOS[i];

  // Solo la raya elegida entra en el orden del tabulador; con las flechas se pasa a las demás.
  botones.forEach((boton, n) => {
    boton.tabIndex = n === i ? 0 : -1;
    boton.toggleAttribute("data-elegida", n === i);
  });

  ponerNumero("marcador-favor", partido.favor);
  ponerNumero("marcador-contra", partido.contra);
  document.getElementById("marcador-torneo").textContent = `${partido.torneo}, ${partido.ronda}`;
  document.getElementById("marcador-rival").textContent = `Barça – ${partido.rival}`;
  document.getElementById("marcador-detalle").textContent =
    `${resultado(partido)} ${partido.casa ? "en casa" : "de visita"}, ${fechaLarga(partido.fecha)}`;
  document.getElementById("marcador").classList.toggle("marcador--derrota", partido.favor < partido.contra);
  document.getElementById("anterior").disabled = i === 0;
  document.getElementById("siguiente").disabled = i === PARTIDOS.length - 1;
}

/* El número se ensancha con los goles: un 7 ocupa más que un 1. */
function ponerNumero(id, goles) {
  const numero = document.getElementById(id);
  numero.textContent = goles;
  numero.style.setProperty("--ancho", `${60 + Math.min(goles, 7) * 12}%`);
}

function mover(paso) {
  const destino = Math.min(Math.max(elegido + paso, 0), PARTIDOS.length - 1);
  mostrar(destino);
  document.getElementById("aviso").textContent = describir(PARTIDOS[destino]);
}

/* Al abrir, el marcador recorre la temporada una vez para mostrar cómo funciona. */
function recorrer() {
  const sinMovimiento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (sinMovimiento) return mostrar(PARTIDOS.length - 1);

  let i = 0;
  mostrar(0);
  const reloj = setInterval(() => {
    i += 1;
    mostrar(i);
    if (i === PARTIDOS.length - 1) clearInterval(reloj);
  }, 75);

  // Si la persona toca las rayas antes de que termine, manda ella.
  ["pointermove", "pointerdown", "keydown"].forEach((evento) =>
    lista.addEventListener(evento, () => clearInterval(reloj), { once: true })
  );
}

function escribirResumen() {
  const ganados = PARTIDOS.filter((p) => p.favor > p.contra).length;
  const goles = PARTIDOS.reduce((total, p) => total + p.favor, 0);
  const derrotas = PARTIDOS.filter((p) => p.favor < p.contra).map((p) => `el ${p.rival}`);

  let racha = 0;
  for (const p of PARTIDOS) racha = p.favor > p.contra ? racha + 1 : 0;

  document.getElementById("resumen").textContent =
    `${ganados} victorias en ${PARTIDOS.length} partidos y ${goles} goles. ` +
    `Solo perdió con ${derrotas.join(" y ")}, y desde entonces ganó ${racha} seguidos.`;
}

dibujarRayas();
escribirResumen();
recorrer();

/* Con el mouse o arrastrando el dedo, se elige la raya que quede debajo. */
lista.addEventListener("pointermove", (evento) => {
  const raya = document.elementFromPoint(evento.clientX, evento.clientY)?.closest(".raya button");
  const i = botones.indexOf(raya);
  if (i !== -1 && i !== elegido) mostrar(i);
});

lista.addEventListener("keydown", (evento) => {
  const pasos = { ArrowRight: 1, ArrowLeft: -1, Home: -PARTIDOS.length, End: PARTIDOS.length };
  if (!(evento.key in pasos)) return;
  evento.preventDefault();
  mover(pasos[evento.key]);
  botones[elegido].focus();
});

document.getElementById("anterior").addEventListener("click", () => mover(-1));
document.getElementById("siguiente").addEventListener("click", () => mover(1));
document.getElementById("fecha-datos").textContent =
  leerFecha(FECHA_DATOS).toLocaleDateString("es-CO", { day: "numeric", month: "long", year: "numeric" });
