# 5.108.0 · Las novedades llegan a quien ya había visitado el recurso

Corrección técnica (24-12-2026). No cambia contenidos ni diseño.

## El fallo

El programa que permite usar el recurso sin conexión (`sw.js`) servía primero la copia guardada en el navegador. Consecuencias, reproducidas en una simulación de GitHub Pages:

- La primera visita tras cada publicación mostraba siempre la versión anterior.
- Si la visita se hacía menos de diez minutos después de otra, la copia «nueva» se llenaba con archivos antiguos de la memoria temporal del navegador y quedaba **atascada**: recargar no lo arreglaba.

## La corrección

- Páginas, estilos, programas y datos se piden primero a la red. La copia guardada solo se usa sin conexión o si la red tarda más de 4 segundos.
- La copia se llena siempre desde el servidor.
- Quien venga de la 5.107 o de una versión anterior verá la página recargarse una sola vez, sola, con la versión actual.
- Al actualizar solo se borran las copias de este recurso, no las de otras páginas del mismo dominio.

`tests/specs/actualizacion.spec.js` publica una versión nueva con el navegador ya cargado y comprueba que llega en la primera visita y que el recurso abre sin conexión.

## Límites

Comprobado en Chrome. La copia de la versión antigua (`Manga-para-clase`) borra al cargarse las copias guardadas de todo el dominio, también las de este recurso: no impide verlo con conexión.
