/*
  Arma tu once.
  Cada puesto de la cancha es un <select> nativo: en el celular abre el selector
  del teléfono y con teclado funciona sin escribir nada extra.
*/

/* Cada formación se lee de abajo (portero) hacia arriba (delanteros). */
const FORMACIONES = {
  "4-2-3-1": [["por"], ["def", "def", "def", "def"], ["med", "med"], ["del", "med", "del"], ["del"]],
  "4-3-3": [["por"], ["def", "def", "def", "def"], ["med", "med", "med"], ["del", "del", "del"]],
  "3-4-3": [["por"], ["def", "def", "def"], ["med", "med", "med", "med"], ["del", "del", "del"]],
};

/* Un punto de partida para cada formación, por dorsal. No es la alineación oficial. */
const INICIAL = {
  "4-2-3-1": [1, 3, 24, 5, 23, 21, 8, 11, 7, 10, 9],
  "4-3-3": [1, 3, 24, 5, 23, 8, 16, 21, 11, 9, 10],
  "3-4-3": [1, 24, 5, 23, 3, 8, 21, 7, 11, 9, 10],
};

const CLAVE = "barca-once";
const cancha = document.getElementById("cancha");
const jugadoresEnCancha = document.getElementById("cancha-jugadores");
const aviso = document.getElementById("once-aviso");
let equipo = leerDelEnlace() || leerGuardado() || crear("4-2-3-1");

function crear(formacion) {
  return { formacion, dorsales: [...INICIAL[formacion]] };
}

/* Comprueba que un equipo guardado o recibido por enlace tenga sentido antes de usarlo. */
function esValido(e) {
  return Boolean(
    e && FORMACIONES[e.formacion] && Array.isArray(e.dorsales) && e.dorsales.length === 11 &&
    new Set(e.dorsales).size === 11 &&
    e.dorsales.every((d) => PLANTILLA.some((j) => j.dorsal === d))
  );
}

function leerDelEnlace() {
  const datos = new URLSearchParams(location.search);
  if (!datos.has("once")) return null;
  const recibido = { formacion: datos.get("f"), dorsales: datos.get("once").split("-").map(Number) };
  return esValido(recibido) ? recibido : null;
}

function leerGuardado() {
  try {
    const guardado = JSON.parse(localStorage.getItem(CLAVE));
    return esValido(guardado) ? guardado : null;
  } catch {
    return null; // sin permiso para guardar o con datos dañados: se empieza de cero
  }
}

function guardar() {
  try {
    localStorage.setItem(CLAVE, JSON.stringify(equipo));
  } catch {
    /* si el navegador no deja guardar, la página sigue funcionando igual */
  }
}

function buscar(dorsal) {
  return PLANTILLA.find((jugador) => jugador.dorsal === dorsal);
}

function opciones(linea, dorsalActual) {
  const grupo = (titulo, jugadores) =>
    `<optgroup label="${titulo}">` +
    jugadores
      .map((j) => `<option value="${j.dorsal}" ${j.dorsal === dorsalActual ? "selected" : ""}>${j.dorsal}  ${j.nombre}</option>`)
      .join("") +
    "</optgroup>";

  // Primero los de ese puesto; después el resto, por si alguien quiere inventar.
  return (
    grupo(`${LINEAS[linea]}s`, PLANTILLA.filter((j) => j.linea === linea)) +
    grupo("El resto", PLANTILLA.filter((j) => j.linea !== linea))
  );
}

/*
  La cancha en perspectiva.
  u va de lado a lado (-1 a 1) y v, del arco propio (0) al contrario (1).
  Lo lejano se ve más pequeño, pero poco: si se exagera, los jugadores de adelante se montan.
*/
const CANCHA = { ancho: 860, computador: 860, celular: 1300, fuga: 0.42 };
const escala = (v) => 1 / (1 + CANCHA.fuga * v);

function punto(u, v, alto) {
  const avance = (1 - escala(v)) / (1 - escala(1)); // 0 en el arco propio, 1 en el contrario
  return { x: CANCHA.ancho / 2 + u * 405 * escala(v), y: alto - 24 - avance * (alto - 64) };
}

function dibujarCancha(alto) {
  const p = (u, v) => {
    const { x, y } = punto(u, v, alto);
    return `${x.toFixed(1)} ${y.toFixed(1)}`;
  };
  const cuadro = (u, desde, hasta) => `M${p(-u, desde)}L${p(u, desde)} ${p(u, hasta)} ${p(-u, hasta)}Z`;
  const franjas = [0, 2, 4, 6, 8].map((i) => cuadro(1, i / 10, (i + 1) / 10)).join("");
  const circulo = Array.from({ length: 41 }, (_, i) => {
    const a = (i / 40) * Math.PI * 2;
    return p(Math.cos(a) * 0.27, 0.5 + Math.sin(a) * 0.087);
  }).join("L");

  document.getElementById("cancha-pasto").innerHTML = `
    <svg viewBox="0 0 ${CANCHA.ancho} ${alto}" aria-hidden="true" focusable="false">
      <path class="cesped__canto" d="${cuadro(1.05, -0.02, 1.02)}" transform="translate(0 16)"/>
      <path class="cesped" d="${cuadro(1.05, -0.02, 1.02)}"/>
      <path class="cesped__franjas" d="${franjas}"/>
      <path class="cesped__lineas" d="${cuadro(0.97, 0.01, 0.99)}M${p(-0.97, 0.5)}L${p(0.97, 0.5)}M${circulo}${cuadro(0.59, 0.01, 0.165)}${cuadro(0.59, 0.835, 0.99)}${cuadro(0.27, 0.01, 0.062)}${cuadro(0.27, 0.938, 0.99)}"/>
    </svg>`;
}

/* Reparte una fila de jugadores a lo ancho. Los de las puntas van un poco más adelante. */
function repartir(cuantos, fila, filas) {
  const alturas = { 4: [0.045, 0.27, 0.56, 0.84], 5: [0.045, 0.24, 0.45, 0.665, 0.885] }[filas];
  const anchos = { 1: [0], 2: [-0.36, 0.36], 3: [-0.7, 0, 0.7], 4: [-0.8, -0.28, 0.28, 0.8] }[cuantos];
  return anchos.map((u) => ({ u, v: alturas[fila] + (cuantos > 2 && Math.abs(u) > 0.5 ? 0.035 : 0) }));
}

function pintar() {
  const angosta = cancha.clientWidth < 560;
  const alto = angosta ? CANCHA.celular : CANCHA.computador;
  const filas = FORMACIONES[equipo.formacion];
  let puesto = 0;

  dibujarCancha(alto);
  jugadoresEnCancha.replaceChildren();
  filas.forEach((fila, f) => {
    const sitios = repartir(fila.length, f, filas.length);
    fila.forEach((tipo, n) => {
      const indice = puesto++;
      const jugador = buscar(equipo.dorsales[indice]);
      const { x, y } = punto(sitios[n].u, sitios[n].v, alto);
      const ficha = document.createElement("label");
      ficha.className = "ficha";
      ficha.style.setProperty("--x", `${(x / CANCHA.ancho) * 100}%`);
      ficha.style.setProperty("--y", `${(y / alto) * 100}%`);
      ficha.innerHTML = `
        ${dibujarCamiseta(jugador, false)}
        <span class="ficha__nombre" aria-hidden="true">${jugador.nombre}</span>
        <select aria-label="${LINEAS[tipo]}, puesto ${indice + 1}">${opciones(tipo, jugador.dorsal)}</select>`;
      ficha.querySelector("select").addEventListener("change", (e) => cambiar(indice, Number(e.target.value)));
      jugadoresEnCancha.append(ficha);
    });
  });
}

function cambiar(indice, dorsal) {
  const repetido = equipo.dorsales.indexOf(dorsal);
  // Si ya estaba en otro puesto, los dos se intercambian y nadie queda repetido.
  if (repetido !== -1) equipo.dorsales[repetido] = equipo.dorsales[indice];
  equipo.dorsales[indice] = dorsal;
  aviso.textContent = "";
  guardar();
  pintar();
  jugadoresEnCancha.querySelectorAll("select")[indice].focus();
}

Object.keys(FORMACIONES).forEach((nombre) => {
  const opcion = document.createElement("label");
  opcion.innerHTML = `<input type="radio" name="formacion" value="${nombre}"><span>${nombre}</span>`;
  const radio = opcion.querySelector("input");
  radio.checked = nombre === equipo.formacion;
  radio.addEventListener("change", () => {
    // Si nadie ha tocado el once, se usa el de esa formación; si no, se respetan los once elegidos.
    const sinTocar = equipo.dorsales.join() === INICIAL[equipo.formacion].join();
    equipo = sinTocar ? crear(nombre) : { ...equipo, formacion: nombre };
    guardar();
    pintar();
  });
  document.getElementById("formaciones").append(opcion);
});

document.getElementById("reiniciar").addEventListener("click", () => {
  equipo = crear(equipo.formacion);
  aviso.textContent = "Volviste al once inicial.";
  guardar();
  pintar();
});

document.getElementById("compartir").addEventListener("click", async () => {
  const enlace = new URL(location.pathname, location.origin);
  enlace.searchParams.set("f", equipo.formacion);
  enlace.searchParams.set("once", equipo.dorsales.join("-"));
  enlace.hash = "once";
  try {
    await navigator.clipboard.writeText(enlace.href);
    aviso.textContent = "Enlace copiado. Quien lo abra verá tu mismo once.";
  } catch {
    aviso.textContent = `Copia este enlace: ${enlace.href}`;
  }
});

/* Al pasar de una pantalla angosta a una ancha cambia el alto de la cancha. */
let eraAngosta = cancha.clientWidth < 560;
window.addEventListener("resize", () => {
  const angosta = cancha.clientWidth < 560;
  if (angosta !== eraAngosta) pintar();
  eraAngosta = angosta;
});

pintar();
