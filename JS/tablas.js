/* Tablas de posiciones y próximos partidos. */

function llenarTabla(id, filas) {
  document.getElementById(id).innerHTML = filas
    .map(
      (fila, i) => `
      <tr class="${fila.equipo === "Barcelona" ? "posiciones__barca" : ""}">
        <th scope="row"><span class="posiciones__puesto">${i + 1}</span>${fila.equipo}</th>
        <td>${fila.jugados}</td>
        <td>${fila.puntos}</td>
      </tr>`
    )
    .join("");
}

llenarTabla("tabla-laliga", TABLAS.laliga);
llenarTabla("tabla-champions", TABLAS.champions);

/* Los partidos que ya pasaron se esconden solos: la lista no queda vieja al día siguiente. */
const hoy = new Date();
hoy.setHours(0, 0, 0, 0);
const pendientes = PROXIMOS.filter((partido) => leerFecha(partido.fecha) >= hoy);

document.getElementById("proximos").innerHTML = pendientes.length
  ? pendientes
      .slice(0, 6)
      .map((partido) => {
        const dia = leerFecha(partido.fecha);
        const fecha = `${dia.getDate()} ${dia.toLocaleDateString("es-CO", { month: "short" }).replace(".", "")}`;
        return `
        <li>
          <span class="proximos__fecha">${fecha}</span>
          <span class="proximos__rival">${partido.rival}
            <small>${partido.torneo}, ${partido.lugar}</small>
          </span>
          <span class="proximos__hora">${partido.hora || "por confirmar"}</span>
        </li>`;
      })
      .join("")
  : "<li>El calendario está por actualizar.</li>";
