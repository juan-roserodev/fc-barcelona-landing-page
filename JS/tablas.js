/* El próximo partido, el calendario y las tablas de posiciones. */

const DIA = 24 * 60 * 60 * 1000;

function enColombia(inicio, opciones) {
  return new Date(inicio).toLocaleString("es-CO", { timeZone: "America/Bogota", ...opciones });
}

function hora(partido) {
  if (partido.porConfirmar) return "hora por confirmar";
  return enColombia(partido.inicio, { hour: "numeric", minute: "2-digit", hour12: true });
}

/* "sede" solo la tienen los partidos en cancha neutral, como una final. */
function lugar(partido) {
  if (partido.sede) return `en ${partido.sede}`;
  return partido.casa ? "en casa" : "de visita";
}

/* Cuántos días faltan, contando días del calendario y no bloques de 24 horas. */
function cuentaRegresiva(partido, ahora = Date.now()) {
  if (seEstaJugando(partido, ahora)) return "Se está jugando";
  if (Date.parse(partido.inicio) < ahora) return "Ya se jugó";
  const dia = (momento) => Date.parse(fechaColombia(momento));
  const dias = Math.round((dia(partido.inicio) - dia(ahora)) / DIA);
  if (dias === 0) return "Es hoy";
  return dias === 1 ? "Es mañana" : `Faltan ${dias} días`;
}

function pintarCalendario() {
  // Los que ya empezaron siguen de primeros hasta que llegue el resultado.
  const pendientes = TEMPORADA.proximos.filter((p) => Date.parse(p.inicio) > Date.now() - DIA);
  const [proximo, ...siguientes] = pendientes;
  el("proximo").hidden = !proximo;
  el("viene").hidden = !siguientes.length;
  if (!proximo) return;

  const equipos = proximo.casa ? [BARCA, proximo.rival] : [proximo.rival, BARCA];
  ["proximo-local", "proximo-visitante"].forEach((id, i) => {
    ponerEscudo(el(`${id}-escudo`), equipos[i], equipos[i] === BARCA ? null : proximo.escudo);
    el(id).textContent = equipos[i];
  });
  ponerEscudo(el("proximo-torneo"), proximo.torneo);
  el("proximo-fecha").textContent =
    `${proximo.torneo}, ${enColombia(proximo.inicio, { weekday: "long", day: "numeric", month: "long" }).replace(",", "")}, ${hora(proximo)}`;
  el("proximo-cuenta").textContent = cuentaRegresiva(proximo);

  el("boletas").replaceChildren(
    ...siguientes.slice(0, 6).map((partido) => {
      const boleta = document.createElement("li");
      boleta.className = `boleta boleta--${tipoDe(partido)}`;
      boleta.innerHTML = `
        <span class="boleta__fecha"><strong>${enColombia(partido.inicio, { day: "numeric" })}</strong>${enColombia(partido.inicio, { month: "long" })}</span>
        <span class="boleta__datos"><strong></strong><span></span><span class="boleta__hora">${hora(partido)}</span></span>`;
      boleta.querySelector(".boleta__fecha").prepend(crearEscudo(partido.torneo));
      // Los nombres vienen de la API: van como texto para que nunca se interpreten como HTML.
      const [rival, torneo] = boleta.querySelector(".boleta__datos").children;
      rival.textContent = partido.rival;
      torneo.textContent = `${partido.torneo}, ${lugar(partido)}`;
      boleta.append(crearEscudo(partido.rival, partido.escudo));
      return boleta;
    })
  );
}

function pintarTablas() {
  document.querySelectorAll("[data-tabla]").forEach((cuerpo) => {
    ponerEscudo(cuerpo.closest("table").querySelector("caption .escudo"), cuerpo.dataset.tabla);
    cuerpo.replaceChildren(
      ...TEMPORADA.tablas[cuerpo.dataset.tabla].map((fila, i) => {
        const renglon = document.createElement("tr");
        renglon.className = fila.equipo === BARCA ? "posiciones__barca" : "";
        renglon.innerHTML = `<td class="posiciones__puesto">${i + 1}</td><th scope="row"><span></span></th><td>${fila.jugados}</td><td class="posiciones__puntos">${fila.puntos}</td>`;
        renglon.querySelector("th span").textContent = fila.equipo;
        renglon.querySelector("th").prepend(crearEscudo(fila.equipo, fila.escudo, "tiny"));
        return renglon;
      })
    );
  });
}
