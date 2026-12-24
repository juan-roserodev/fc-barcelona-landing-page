/*
  El Camp Nou visto desde arriba en puntos: un punto son 500 sillas.
  Las dos primeras gradas están abiertas; la tercera se dibuja vacía porque sigue en obra.
*/

const SILLAS_POR_PUNTO = 500;
const totalPuntos = Math.round(ESTADIO.final / SILLAS_POR_PUNTO);
const puntosAbiertos = Math.round(ESTADIO.hoy / SILLAS_POR_PUNTO);

function dibujarEstadio() {
  // Anillos ovalados alrededor de la cancha, del más cercano al más lejano.
  const anillos = [
    { rx: 150, ry: 104 },
    { rx: 172, ry: 124 },
    { rx: 194, ry: 144 },
    { rx: 222, ry: 170 },
    { rx: 244, ry: 190 },
  ];
  const perimetro = (a) => Math.PI * (3 * (a.rx + a.ry) - Math.sqrt((3 * a.rx + a.ry) * (a.rx + 3 * a.ry)));

  // Los puntos se reparten: las tres primeras filas son lo abierto y las dos últimas, lo que falta.
  const reparto = (filas, puntos) => {
    const largo = filas.reduce((t, a) => t + perimetro(a), 0);
    let quedan = puntos;
    return filas.map((a, i) => {
      const n = i === filas.length - 1 ? quedan : Math.round((perimetro(a) / largo) * puntos);
      quedan -= n;
      return { ...a, n };
    });
  };
  const abiertos = reparto(anillos.slice(0, 3), puntosAbiertos);
  const cerrados = reparto(anillos.slice(3), totalPuntos - puntosAbiertos);

  const puntos = [...abiertos.map((a) => ({ ...a, abierto: true })), ...cerrados]
    .map((a) =>
      Array.from({ length: a.n }, (_, i) => {
        const angulo = ((i + 0.5) / a.n) * Math.PI * 2 - Math.PI / 2;
        const x = (260 + a.rx * Math.cos(angulo)).toFixed(1);
        const y = (208 + a.ry * Math.sin(angulo)).toFixed(1);
        return `<circle cx="${x}" cy="${y}" r="6.2" class="${a.abierto ? "silla" : "silla silla--obra"}"/>`;
      }).join("")
    )
    .join("");

  const miles = (n) => n.toLocaleString("es-CO");
  document.getElementById("dibujo-estadio").innerHTML = `
    <svg viewBox="0 0 520 416" role="img" aria-label="Camp Nou en puntos: ${puntosAbiertos} llenos, lo que está abierto, y ${totalPuntos - puntosAbiertos} vacíos, lo que falta por abrir.">
      <g class="campo" aria-hidden="true">
        <rect x="150" y="142" width="220" height="132" rx="3"/>
        <path d="M260 142v132M150 176h32v64h-32M370 176h-32v64h32"/>
        <circle cx="260" cy="208" r="22"/>
      </g>
      ${puntos}
    </svg>`;
  document.getElementById("texto-estadio").textContent =
    `Hoy entran ${miles(ESTADIO.hoy)} personas. Cuando termine la obra serán unas ${miles(ESTADIO.final)}.`;
}

dibujarEstadio();
