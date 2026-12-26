/*
  La plantilla como un vestuario: cada jugador es una camiseta colgada, vista por la espalda.
  La forma de la camiseta está una sola vez en index.html y aquí se reutiliza.
*/

const LINEAS = {
  por: "Portero",
  def: "Defensa",
  med: "Mediocampista",
  del: "Delantero",
};

/* La camiseta de un jugador. También la usa la cancha del once. */
function dibujarCamiseta(jugador, conNombre) {
  return `
    <span class="tela-camiseta tela-camiseta--${jugador.linea}" aria-hidden="true">
      <svg viewBox="0 0 200 200" focusable="false"><use href="#camiseta"/></svg>
      ${conNombre ? `<span class="tela-camiseta__nombre">${jugador.nombre}</span>` : ""}
      <span class="tela-camiseta__dorsal">${jugador.dorsal}</span>
    </span>`;
}

const camisetas = document.getElementById("camisetas");

PLANTILLA.forEach((jugador) => {
  const verbo = jugador.llega === "La Masia" ? "Subió de" : "Llegó de";
  const camiseta = document.createElement("li");
  camiseta.className = "jugador";
  camiseta.innerHTML = `
    ${dibujarCamiseta(jugador, true)}
    <strong><span class="oculto">${jugador.dorsal}, </span>${jugador.nombre}</strong>
    <span>${LINEAS[jugador.linea]}</span>
    ${jugador.llega ? `<span class="jugador__llega">${verbo} ${sinPartir(jugador.llega)}</span>` : ""}`;
  camisetas.append(camiseta);
});
