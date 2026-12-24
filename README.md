# La temporada del Barça, raya por raya

La temporada 2026-27 del FC Barcelona dibujada con sus propias rayas: cada raya es un partido y su altura son los goles que metió. Azul en casa, grana de visita y en amarillo los goles recibidos.

**[Ver la página](https://juan-roserodev.github.io/fc-barcelona-landing-page/)**

[![Pruebas](https://github.com/juan-roserodev/fc-barcelona-landing-page/actions/workflows/pruebas.yml/badge.svg)](https://github.com/juan-roserodev/fc-barcelona-landing-page/actions/workflows/pruebas.yml)

![Inicio de la página: el marcador y las 25 rayas de la temporada](docs/captura.png)

Fue mi primer proyecto web, hecho por mi cuenta para practicar maquetación. En diciembre de 2026 lo rehíce desde cero: la versión vieja pesaba más de 10 MB en imágenes y se había quedado en la temporada 2022-23. Esta pesa menos de 200 KB y no usa ni una foto.

## Qué tiene

- **Las rayas.** Se recorren con el mouse, con el dedo o con las flechas del teclado, y el marcador cambia con cada partido.
- **La plantilla** con los 27 dorsales, como espaldas de camiseta.
- **Arma tu once.** Tres formaciones, el equipo se guarda en el navegador y se puede compartir con un enlace.
- **Tablas y calendario.** Los partidos que ya pasaron desaparecen solos de la lista.
- **El Camp Nou en puntos:** cuánto está abierto hoy y cuánto falta por la obra.

## Cómo está hecho

HTML, CSS y JavaScript, sin librerías.

```
index.html
CSS/estilos.css
JS/datos.js        los partidos, la plantilla y las tablas
JS/temporada.js    las rayas y el marcador
JS/plantilla.js    los dorsales
JS/once.js         el once que arma cada quien
JS/tablas.js       posiciones y próximos partidos
JS/estadio.js      el dibujo del estadio
pruebas/           revisión de los datos
```

Para actualizar la temporada solo se cambia `JS/datos.js`. El resumen, las rayas y los totales se calculan con lo que haya ahí.

## Correrlo

Se abre `index.html` en el navegador y ya. Para revisar los datos:

```bash
node --test
```

La prueba avisa si un dorsal está repetido, si una fecha quedó en desorden o si los puntos de la tabla no cuadran con los partidos.

## Nota

Página de práctica, sin fines comerciales y sin relación con el FC Barcelona. No usa el escudo, fotos ni textos del club. Datos al 24 de diciembre de 2026. Las fuentes Anybody y Onest tienen licencia SIL Open Font; están en `FUENTES/`.

## Autor

**Juan David Rosero Reyes**, desarrollador web full stack en Cali.
[Portafolio](https://juan-roserodev.github.io/) | [LinkedIn](https://www.linkedin.com/in/juan-roserodev) | [juan.rosero21@hotmail.com](mailto:juan.rosero21@hotmail.com)
