/*
  La grada de noche: el dibujo de la portada en computador.
  No es una foto ni un adorno, es el gráfico de la temporada: cada columna de cartones
  es un partido y cada cartón, un gol. Los de arriba, en amarillo, son los que nos hicieron.
*/
const Grada = (() => {
  const ANCHO = 1440;
  const FILAS = 15;
  const ORILLA = 11; // sillas de público a cada lado del mosaico
  let sillas = 150; // las de cada fila; cambian con el número de partidos

  const red = (n) => Math.round(n * 10) / 10;
  const curva = (x) => ((x - ANCHO / 2) / (ANCHO / 2)) ** 2;

  /* La tribuna se curva: a los lados está más cerca y por eso es más alta. */
  function medidas(alto) {
    const arriba = (x) => alto * (0.34 - 0.11 * curva(x));
    const abajo = (x) => alto * (0.706 + 0.023 * curva(x));
    return { arriba, abajo, fila: (x, f) => arriba(x) + ((abajo(x) - arriba(x)) * f) / FILAS };
  }

  function posicion(columna) {
    const u = (columna / sillas) * 2 - 1;
    return ANCHO / 2 + 735 * (0.88 * u + 0.12 * u ** 3);
  }

  /* Una silla o un cartón: "lleno" dice cuánto ocupa de su lugar. */
  function celda(m, columna, fila, lleno) {
    const izquierda = posicion(columna);
    const derecha = posicion(columna + 1);
    const centro = (izquierda + derecha) / 2;
    const ancho = (derecha - izquierda) * lleno;
    const y = m.fila(centro, fila);
    const alto = m.fila(centro, fila + 1) - y;
    return `M${red(centro - ancho / 2)} ${red(y + (alto * (1 - lleno)) / 2)}h${red(ancho)}v${red(alto * lleno)}h${red(-ancho)}z`;
  }

  /* El público siempre sale igual: es azar con semilla fija. */
  function publico(m) {
    let semilla = 7;
    const azar = () => (semilla = (semilla * 16807) % 2147483647) / 2147483647;
    const tonos = ["", "", "", ""];
    let celulares = "";
    for (let f = 0; f < FILAS; f++) {
      for (let c = 0; c < sillas; c++) {
        const k = azar();
        tonos[k < 0.42 ? 0 : k < 0.62 ? 1 : k < 0.93 ? 2 : 3] += celda(m, c, f, 0.66);
        if (azar() < 0.018) {
          const x = posicion(c + 0.5);
          celulares += `M${red(x)} ${red(m.fila(x, f + 0.4))}a2 2 0 1 0 .1 0z`;
        }
      }
    }
    return tonos.map((d, i) => `<path class="publico--${i + 1}" d="${d}"/>`).join("") + `<path class="celulares" d="${celulares}"/>`;
  }

  /* Un pasto en perspectiva: u va a lo largo de la cancha y v, de la banda lejana a la cercana. */
  function cancha(alto) {
    const lejos = alto * 0.77;
    const ancho = (v) => 470 / (1 - 0.7 * v);
    const p = (u, v) => `${red(ANCHO / 2 + u * ancho(v))} ${red(lejos + ((alto * 1.02 - lejos) * (ancho(v) - 470)) / (470 / 0.3 - 470))}`;
    let franjas = "";
    for (let i = -14; i < 14; i += 2) franjas += `M${p(i / 7, 0)}L${p((i + 1) / 7, 0)} ${p((i + 1) / 7, 1)} ${p(i / 7, 1)}Z`;
    const circulo = Array.from({ length: 49 }, (_, i) => {
      const a = (i / 48) * Math.PI * 2;
      return p(0.174 * Math.cos(a), 0.4 + 0.135 * Math.sin(a));
    }).join("L");
    const area = (s) => `M${p(s, 0.2)}L${p(s * 0.69, 0.2)} ${p(s * 0.69, 0.78)}`;
    return `
      <rect class="pasto" y="${red(lejos)}" width="${ANCHO}" height="${red(alto - lejos)}"/>
      <path class="pasto__franjas" d="${franjas}"/>
      <path class="pasto__lineas" d="M${p(-1, 0.05)}L${p(1, 0.05)}M${p(0, 0.05)}L${p(0, 0.535)}M${p(-1, 0.05)}L${p(-1, 1)}M${p(1, 0.05)}L${p(1, 1)}${area(-1)}${area(1)}M${circulo}"/>`;
  }

  function torre(x, y, giro) {
    let bombillos = "";
    for (let f = 0; f < 3; f++) for (let c = 0; c < 5; c++) bombillos += `<circle cx="${22 + c * 29}" cy="${24 + f * 24}" r="11"/>`;
    return `
      <g class="torre" transform="translate(${x} ${red(y)})">
        <ellipse class="torre__halo" rx="300" ry="210"/>
        <path class="torre__poste" d="M-8 40h16l14 190h-44z"/>
        <g transform="rotate(${giro}) translate(-80 -48)"><rect class="torre__poste" width="160" height="96" rx="8"/><g class="torre__luz">${bombillos}</g></g>
      </g>`;
  }

  /*
    Dibuja la escena y devuelve dónde quedó cada partido, en porcentajes,
    para poner encima los botones.
  */
  function dibujar(lugar, partidos, alto) {
    const m = medidas(alto);
    // Con más partidos, columnas más angostas: así el mosaico siempre llena la tribuna.
    const paso = Math.min(5, Math.max(2, Math.round(128 / partidos.length)));
    sillas = Math.max(140, partidos.length * paso - 1 + ORILLA * 2);
    const primera = Math.round((sillas - paso * partidos.length + 1) / 2);
    const borde = (fn) => Array.from({ length: 61 }, (_, i) => `${i * 24} ${red(fn(i * 24))}`);
    const y = alto * 0.185; // las torres, sin tapar el menú

    const columnas = partidos.map((partido, i) => {
      const columna = primera + i * paso;
      const goles = Math.min(partido.favor + partido.contra, FILAS);
      const cartones = (desde, hasta) => {
        let d = "";
        for (let g = desde; g < hasta; g++) for (let c = 0; c < paso - 1; c++) d += celda(m, columna + c, FILAS - 1 - g, 0.93);
        return d;
      };
      const izquierda = posicion(columna);
      const derecha = posicion(columna + paso - 1);
      return {
        svg: `<g class="columna columna--${tipoDe(partido)}" style="--i:${i}">
          <path class="columna__favor" d="${cartones(0, partido.favor)}"/><path class="columna__contra" d="${cartones(partido.favor, goles)}"/></g>`,
        izquierda: izquierda / ANCHO,
        ancho: (posicion(columna + paso) - izquierda) / ANCHO,
        centro: (izquierda + derecha) / 2 / ANCHO,
        arriba: m.fila((izquierda + derecha) / 2, FILAS - Math.max(goles, 1)) / alto,
        abajo: m.fila((izquierda + derecha) / 2, FILAS) / alto,
      };
    });

    lugar.innerHTML = `
      <svg viewBox="0 0 ${ANCHO} ${red(alto)}" preserveAspectRatio="none" aria-hidden="true" focusable="false">
        <defs>
          <linearGradient id="cielo" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#040823"/><stop offset=".55" stop-color="#13226b"/><stop offset="1" stop-color="#2c48b8"/></linearGradient>
          <linearGradient id="tribuna" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#070d2e"/><stop offset="1" stop-color="#0f1c5c"/></linearGradient>
          <radialGradient id="halo"><stop stop-color="#fffbe6" stop-opacity=".95"/><stop offset=".22" stop-color="#cfdcff" stop-opacity=".45"/><stop offset="1" stop-color="#8fb0ff" stop-opacity="0"/></radialGradient>
          <radialGradient id="pasto" cx=".5" cy=".1" r=".85"><stop stop-color="#2fa56c"/><stop offset=".6" stop-color="#157a4b"/><stop offset="1" stop-color="#0a4a30"/></radialGradient>
          <linearGradient id="haz" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#eaf1ff" stop-opacity=".34"/><stop offset="1" stop-color="#eaf1ff" stop-opacity="0"/></linearGradient>
        </defs>
        <rect width="${ANCHO}" height="${red(alto)}" fill="url(#cielo)"/>
        <path fill="#040823" d="M${borde((x) => m.arriba(x) - alto * 0.036 + 8 * curva(x)).join("L")}L${borde((x) => m.arriba(x) + 2).reverse().join("L")}Z"/>
        <path fill="url(#tribuna)" d="M${borde((x) => m.arriba(x) - 6).join("L")}L${borde(m.abajo).reverse().join("L")}Z"/>
        ${publico(m)}
        <path class="pasillo" d="M${borde((x) => m.fila(x, 4)).join("L")}"/>
        <path class="baranda" d="M${borde(m.abajo).join("L")}L${ANCHO} ${red(alto * 0.78)}H0Z"/>
        ${cancha(alto)}
        <path fill="url(#haz)" d="M150 ${red(y + 16)}L60 ${red(alto)}H980Z"/><path fill="url(#haz)" d="M1290 ${red(y + 16)}L1380 ${red(alto)}H460Z"/>
        ${torre(146, y, -7)}${torre(1294, y, 7)}
        ${columnas.map((c) => c.svg).join("")}
      </svg>`;
    return columnas;
  }

  return { ANCHO, dibujar };
})();
