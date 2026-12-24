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

function pintar() {
  cancha.innerHTML = "";
  let puesto = 0;

  FORMACIONES[equipo.formacion].forEach((fila) => {
    const linea = document.createElement("div");
    linea.className = "cancha__fila";

    fila.forEach((tipo) => {
      const indice = puesto++;
      const jugador = buscar(equipo.dorsales[indice]);
      const ficha = document.createElement("label");
      ficha.className = `ficha ficha--${tipo}`;
      ficha.innerHTML = `
        <span class="ficha__dorsal" aria-hidden="true">${jugador.dorsal}</span>
        <span class="ficha__nombre" aria-hidden="true">${jugador.nombre}</span>
        <select aria-label="${LINEAS[tipo]}, puesto ${indice + 1}">${opciones(tipo, jugador.dorsal)}</select>`;
      ficha.querySelector("select").addEventListener("change", (e) => cambiar(indice, Number(e.target.value)));
      linea.append(ficha);
    });

    cancha.prepend(linea); // el portero queda abajo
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
  cancha.querySelectorAll("select")[ordenEnPantalla(indice)]?.focus();
}

/* Las filas se pintan de adelante hacia atrás, así que el orden en pantalla no es el del arreglo. */
function ordenEnPantalla(indice) {
  const filas = FORMACIONES[equipo.formacion].map((fila) => fila.length);
  let resto = indice;
  let fila = 0;
  while (resto >= filas[fila]) resto -= filas[fila++];
  const delante = filas.slice(fila + 1).reduce((a, b) => a + b, 0);
  return delante + resto;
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

pintar();
