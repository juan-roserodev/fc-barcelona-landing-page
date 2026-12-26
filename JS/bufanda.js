/*
  La bufanda: el dibujo de la portada en celular.
  Cada gol es una vuelta de tejido, así que un 5-0 se ve más ancho que un 1-0.
  Las puntadas se calculan una por una para que la tela siga la onda de la bufanda.
*/
const Bufanda = (() => {
  const VUELTA = 12; // ancho de una vuelta de tejido
  const PUNTADAS = 17; // las que caben a lo alto
  const INICIO = 48; // donde terminan los flecos
  const ALTO = 330;
  const COLA = 190; // espacio para las agujas y el ovillo

  const red = (n) => Math.round(n * 10) / 10;
  const arriba = (x) => 58 + 17 * Math.sin(x / 200 + 0.5) + 4 * Math.sin(x / 75);
  const altura = (x) => 196 + 7 * Math.sin(x / 200 + 2);
  const Y = (x, puntada) => arriba(x) + (puntada * altura(x)) / PUNTADAS;

  /* Una vuelta son 17 puntadas en V; cada V tiene un lado con luz y otro con sombra. */
  function vuelta(x) {
    const hoja = (j, punta) => {
      const [a, b, c] = [x + 0.6 * VUELTA, x + 1.24 * VUELTA, x + 0.64 * VUELTA];
      return `M${red(x)} ${red(Y(x, j + 0.5))}L${red(a)} ${red(Y(a, j + punta))} ${red(b)} ${red(Y(b, j + punta))} ${red(c)} ${red(Y(c, j + 0.5))}Z`;
    };
    let luz = "";
    let sombra = "";
    for (let j = 0; j < PUNTADAS; j++) {
      luz += hoja(j, 0.04);
      sombra += hoja(j, 0.96);
    }
    return { luz, sombra };
  }

  function dibujar(lugar, partidos, siguiente) {
    let x = INICIO;
    const franjas = partidos.map((partido) => {
      const desde = x;
      const tela = { favor: { luz: "", sombra: "" }, contra: { luz: "", sombra: "" } };
      const vueltas = Math.max(partido.favor + partido.contra, 1); // un 0-0 también deja su raya
      for (let g = 0; g < vueltas; g++) {
        const v = vuelta(x);
        const lado = g < partido.favor || partido.favor + partido.contra === 0 ? tela.favor : tela.contra;
        lado.luz += v.luz;
        lado.sombra += v.sombra;
        x += VUELTA;
      }
      const lado = (nombre) => `<path class="punto punto--${nombre} punto--luz" d="${tela[nombre].luz}"/><path class="punto punto--${nombre}" d="${tela[nombre].sombra}"/>`;
      return { desde, hasta: x, svg: `<g class="franja franja--${tipoDe(partido)}">${lado("favor")}${lado("contra")}</g>` };
    });

    const fin = x;
    const ancho = fin + COLA;
    const puntos = [];
    for (let i = INICIO; i < fin; i += 8) puntos.push(i);
    puntos.push(fin);
    const tela = `M${puntos.map((i) => `${red(i)} ${red(Y(i, 0) - 2)}`).join("L")}L${puntos.reverse().map((i) => `${red(i)} ${red(Y(i, PUNTADAS) + 2)}`).join("L")}Z`;

    const aguja = (y) => fin + 52 - (y - 18) * 0.15;
    let flecos = "";
    let puntadasVivas = "";
    for (let j = 0; j < PUNTADAS; j++) {
      const y = Y(INICIO, j + 0.5);
      flecos += `<path class="fleco fleco--${j % 2 ? "azul" : "grana"}" d="M${INICIO + 2} ${red(y)}q-18 ${((j * 7) % 9) - 2} ${-34 - ((j * 5) % 11)} ${((j * 11) % 15) - 3}"/>`;
      // Las últimas puntadas quedan abiertas y llegan hasta la aguja, que está inclinada.
      const z = Y(fin, j + 0.5);
      const largo = red(aguja(z) - fin + 9);
      puntadasVivas += `M${red(fin - 3)} ${red(z - 5)}h${largo}a5 5 0 0 1 0 9h${-largo}`;
    }

    // El hilo que queda en la aguja es del color del próximo partido.
    const hilo = siguiente?.casa ? "azul" : "grana";
    lugar.innerHTML = `
      <svg viewBox="0 0 ${red(ancho)} ${ALTO}" width="${red(ancho)}" height="${ALTO}" aria-hidden="true" focusable="false">
        <defs>
          <linearGradient id="pliegues" gradientUnits="userSpaceOnUse" x1="0" x2="620" y1="0" y2="30" spreadMethod="repeat">
            <stop stop-color="#02061a" stop-opacity=".34"/><stop offset=".2" stop-color="#fff" stop-opacity=".1"/><stop offset=".42" stop-color="#02061a" stop-opacity=".06"/><stop offset=".58" stop-color="#02061a" stop-opacity=".4"/><stop offset=".8" stop-color="#fff" stop-opacity=".12"/><stop offset="1" stop-color="#02061a" stop-opacity=".34"/>
          </linearGradient>
          <radialGradient id="ovillo" cx=".36" cy=".3" r=".8"><stop class="ovillo__luz ovillo--${hilo}"/><stop offset="1" class="ovillo__sombra ovillo--${hilo}"/></radialGradient>
        </defs>
        ${flecos}
        <path class="tela__canto" d="${tela}" transform="translate(0 9)"/><path class="tela__fondo" d="${tela}"/>
        ${franjas.map((f) => f.svg).join("")}
        <path d="${tela}" fill="url(#pliegues)"/>
        <path class="hilo hilo--${hilo}" d="${puntadasVivas}M${red(aguja(262))} 262c4 52 34 56 70 34"/>
        <g transform="translate(${red(fin + 122)} 268)"><circle r="46" fill="url(#ovillo)"/><path class="ovillo__vueltas" d="M-40-22C-18-39 18-39 40-22M-45-7C-20-26 22-26 45-7M-46 9C-20-10 22-10 46 9M-41 22C-18 5 20 5 41 22M-26-38C-42-12-39 18-19 42M-12-44C-29-15-25 18-5 46M3-46C-12-15-10 17 10 45"/></g>
        <g class="agujas"><path d="M${red(aguja(20))} 20 ${red(aguja(314))} 314M${red(fin + 164)} 60 ${red(fin + 12)} 186"/><circle cx="${red(aguja(16))}" cy="16" r="12"/><circle cx="${red(fin + 166)}" cy="58" r="12"/></g>
      </svg>`;
    return franjas.map((f) => ({ izquierda: f.desde / ancho, ancho: (f.hasta - f.desde) / ancho, centro: (f.desde + f.hasta) / 2 / ancho }));
  }

  return { ALTO, dibujar };
})();
