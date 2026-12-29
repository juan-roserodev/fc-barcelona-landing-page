# La temporada del Barça, gol por gol

La temporada 2026-27 del FC Barcelona dibujada con sus propios goles. En computador es la grada de noche: cada columna de cartones es un partido y cada cartón, un gol. En celular es una bufanda que se va tejiendo: cada gol es una vuelta de lana.

**[Ver la página](https://juan-roserodev.github.io/fc-barcelona-landing-page/)**

[![Pruebas](https://github.com/juan-roserodev/fc-barcelona-landing-page/actions/workflows/pruebas.yml/badge.svg)](https://github.com/juan-roserodev/fc-barcelona-landing-page/actions/workflows/pruebas.yml)
[![Actualizar resultados](https://github.com/juan-roserodev/fc-barcelona-landing-page/actions/workflows/actualizar.yml/badge.svg)](https://github.com/juan-roserodev/fc-barcelona-landing-page/actions/workflows/actualizar.yml)

![Inicio de la página: el estadio de noche, el marcador y una columna de cartones por cada partido](docs/captura.png)

<img src="docs/celular.png" alt="La misma portada en celular: la bufanda en el partido contra el PSG, tejido en gris porque se perdió" width="300">

Fue mi primer proyecto web, hecho por mi cuenta para practicar maquetación. En diciembre de 2026 lo rehíce desde cero: la versión vieja pesaba más de 10 MB en imágenes y se había quedado en la temporada 2022-23.

## Qué tiene

- **La portada.** Se recorre con el mouse, con el dedo o con las flechas del teclado, y el marcador cambia con cada partido. Azul en casa, grana de visita, amarillo lo que nos hicieron y gris si perdimos.
- **Se actualiza sola.** Cuando termina un partido aparecen el resultado, la columna nueva y los puntos en la tabla.
- **Lo que viene,** como boletas, con la hora de Colombia.
- **La plantilla** con los 27 dorsales, colgada en el vestuario.
- **Arma tu once.** Tres formaciones, el equipo se guarda en el navegador y se puede compartir con un enlace.
- **El Camp Nou en puntos:** cuánto está abierto hoy y cuánto falta por la obra.

## Cómo se actualiza

Los resultados salen de la API gratuita de [TheSportsDB](https://www.thesportsdb.com/) y llegan por dos caminos:

1. **La página.** Al abrirla, si hay un partido que ya empezó y no tiene resultado, le pregunta a la API. Mientras se juega, repite la consulta cada dos minutos.
2. **Una tarea programada.** GitHub Actions corre `scripts/actualizar.mjs`, que trae resultados, horarios y tablas. Está puesta cada hora, pero GitHub no promete puntualidad: en la práctica corre dos o tres veces al día. Si algo cambió, revisa los datos con las pruebas, los guarda en `JS/temporada-datos.js` y vuelve a publicar.

El primer camino es el que tiene el resultado a tiempo. El segundo deja todo guardado, para que la página abra aunque la API esté caída.

## Cómo está hecho

HTML, CSS y JavaScript, sin librerías.

```
index.html
CSS/estilos.css
JS/temporada-datos.js   partidos, calendario y tablas (lo mantiene la tarea programada)
JS/datos.js             la plantilla y el estadio
JS/equipos.js           nombre, número y escudo de cada equipo y torneo
JS/resultados.js        pasa la respuesta de la API al formato de la página
JS/grada.js             el dibujo de la portada en computador
JS/bufanda.js           el dibujo de la portada en celular
JS/temporada.js         el marcador y el recorrido por los partidos
JS/tablas.js            próximo partido, boletas y posiciones
JS/plantilla.js         el vestuario
JS/once.js              el once que arma cada quien
JS/estadio.js           el estadio en puntos
JS/envivo.js            pregunta por los partidos en juego
scripts/actualizar.mjs  la tarea programada
pruebas/                revisión de los datos y del camino de un resultado
```

## Correrlo

Se abre `index.html` en el navegador y ya. Para correr las pruebas:

```bash
node --test
```

Avisan si un dorsal está repetido, si los puntos de la tabla no cuadran con los partidos o si un resultado se anotaría dos veces.

Para traer los datos a mano:

```bash
node scripts/actualizar.mjs
```

## Nota

Página de práctica, sin fines comerciales y sin relación con el FC Barcelona. Los escudos son de cada club o torneo: no están en este repositorio, se cargan desde TheSportsDB. No usa fotos ni textos del club. Las fuentes Amarante y Titillium Web tienen licencia SIL Open Font y están en `FUENTES/`.

## Autor

**Juan David Rosero Reyes**, desarrollador web full stack en Cali.
[Portafolio](https://juan-roserodev.github.io/) | [LinkedIn](https://www.linkedin.com/in/juan-roserodev) | [juan.rosero.dev@gmail.com](mailto:juan.rosero.dev@gmail.com)
