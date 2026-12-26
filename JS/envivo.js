/*
  Resultados que llegan solos.

  Cuando se abre la página, mira si hay un partido que ya empezó y no tiene resultado.
  Si lo hay, le pregunta a la API; cuando el partido termina, lo anota y vuelve a pintar todo.
  Si no lo hay, no pregunta nada: así la página carga igual de rápido.
*/

const CADA = 2 * 60 * 1000; // con un partido en juego, se vuelve a preguntar cada dos minutos

async function consultar(id) {
  const respuesta = await fetch(`${API}/lookupevent.php?id=${id}`, { signal: AbortSignal.timeout(10000) });
  if (!respuesta.ok) throw new Error(`La API respondió ${respuesta.status}`);
  const { events } = await respuesta.json();
  return events?.[0] ? leerEvento(events[0]) : null;
}

async function revisarResultados() {
  const pendientes = sinResultado(TEMPORADA);
  if (!pendientes.length) return;

  let nuevo = null;
  let fallo = false;
  for (const { id } of pendientes) {
    try {
      const partido = await consultar(id);
      if (!partido) continue;
      if (termino(partido)) nuevo = anotar(TEMPORADA, partido) ? partido : nuevo;
      else if (Date.parse(partido.inicio) > Date.now()) programar(TEMPORADA, partido); // lo aplazaron
    } catch {
      fallo = true; // sin internet o con la API ocupada: se queda lo guardado y se intenta otra vez
    }
  }

  if (nuevo) {
    elegido = TEMPORADA.partidos.length - 1;
    pintarTemporada();
  } else {
    pintarCalendario();
  }
  const enJuego = sinResultado(TEMPORADA).some((partido) => seEstaJugando(partido));
  if (nuevo) el("estado").textContent = `Acaba de terminar: ${describir(TEMPORADA.partidos[elegido])}.`;
  else if (fallo) el("estado").textContent = "No se pudo consultar el resultado. Se intenta otra vez en dos minutos.";
  else if (enJuego) el("estado").textContent = "El resultado aparece aquí cuando termine.";
  else if (sinResultado(TEMPORADA).length) el("estado").textContent = "El resultado todavía no llega. Vuelve en un rato.";

  if (enJuego || fallo) setTimeout(revisarResultados, CADA);
}

/* Si la página queda abierta, arranca a preguntar cuando empiece el próximo partido. */
function esperarElProximo() {
  const [proximo] = TEMPORADA.proximos;
  const falta = proximo ? Date.parse(proximo.inicio) - Date.now() : 0;
  if (falta > 0 && falta < DIA) setTimeout(() => { pintarCalendario(); revisarResultados(); }, falta + 1000);
}

portada.classList.add("portada--estreno");
pintarTemporada();
revisarResultados();
esperarElProximo();
