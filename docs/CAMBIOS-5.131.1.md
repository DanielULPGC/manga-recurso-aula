# Cambios 5.131.1 · La ola nueva llega a todos

## El problema

Al comprobar la 5.131.0 ya publicada, un navegador que había visitado antes el recurso mostraba la ola antigua con el pie nuevo: una copia de hacia 1930 atribuida al Museo Metropolitano. Había dos causas:

- La lámina nueva tenía el mismo nombre de archivo que la antigua, así que la primera página se servía con la imagen guardada.
- Los cinco detalles podían quedarse en su versión antigua hasta la publicación siguiente, si la visita anterior era de menos de diez minutos antes.

## El arreglo

- La lámina y sus cinco detalles cambian de nombre: `img/gran-ola-jp1847.jpg` y `img/gran-ola-jp1847-*.jpg`.
- Cuando una imagen no está en la copia guardada, se pide al servidor y no a la caché del navegador (`sw.js`).

No cambia ningún texto ni ninguna imagen.

## Norma para adelante

Una lámina que se sustituye por otra distinta lleva un nombre de archivo nuevo.

## Comprobación

`npm run check` y las pruebas de navegador. Una prueba nueva simula la actualización: visita el recurso con la ola antigua guardada y comprueba que aparece la nueva.
