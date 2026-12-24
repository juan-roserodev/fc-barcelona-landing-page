/* La plantilla como espaldas de camiseta: nombre arriba y dorsal grande abajo. */

const LINEAS = {
  por: "Portero",
  def: "Defensa",
  med: "Mediocampista",
  del: "Delantero",
};

const camisetas = document.getElementById("camisetas");

PLANTILLA.forEach((jugador) => {
  const camiseta = document.createElement("li");
  camiseta.className = jugador.llega ? "camiseta camiseta--nueva" : "camiseta";

  const verbo = jugador.llega === "La Masia" ? "Subió de" : "Llegó de";
  const origen = jugador.llega ? `<span class="camiseta__origen">${verbo} ${jugador.llega}</span>` : "";
  camiseta.innerHTML = `
    <span class="camiseta__nombre">${jugador.nombre}</span>
    <span class="camiseta__dorsal">${jugador.dorsal}</span>
    <span class="camiseta__linea">${LINEAS[jugador.linea]}</span>
    ${origen}`;
  camisetas.append(camiseta);
});
