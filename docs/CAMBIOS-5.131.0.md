# Cambios 5.131.0 · La gran ola, en un ejemplar de época

## Qué cambia

**Una estampa de su tiempo.** La gran ola que usaba el sitio era una copia grabada de nuevo hacia 1930. Ahora es el ejemplar **JP1847 del Museo Metropolitano de Arte de Nueva York**, impreso hacia 1830-1832 (colección H. O. Havemeyer, legado de 1929; 25,7 × 37,9 cm). Es de dominio público.

- Ficha del museo: https://www.metmuseum.org/art/collection/search/45434
- Archivo: «Tsunami by hokusai 19th century.jpg», Wikimedia Commons, 3.859 × 2.594 píxeles. La ficha del archivo se ha leído; la del museo no, porque su web rechaza el navegador de trabajo.

**Dónde se ve.** Introducción, portada, encabezado de la Parte I, «Raíces», Jardín de tinta (estampa y proyección) y banda del catálogo plegado.

**Más resolución.** La lámina pasa de 1.280 a 1.920 píxeles de ancho. La introducción usa ese mismo archivo, así que se retira `img/intro/1831.jpg`, que era un duplicado.

**Cinco detalles nuevos.** Se han recortado otra vez de la lámina nueva. Dos cambian de encuadre para mostrar mejor lo que dice su texto:

- **La espuma**: las gotas blancas se ven sobre el azul de la ola y el gris del cielo.
- **La barca**: aparece el grupo de remeros agachados; antes se veía casi solo el casco.

## Correcciones editoriales

- Los pies dicen ahora «hacia 1830-1832», la fecha del ejemplar, y nombran el museo. En el texto general se mantiene «hacia 1831».
- El pie de los cinco detalles ya no habla de una copia de 1930 y enlaza la ficha del museo.
- `docs/CAMBIOS-5.130.0.md` atribuía al museo un archivo que no es suyo. Queda corregido allí mismo.

No cambia ninguna explicación didáctica de los cinco detalles.

## Dos textos que no se leían bien

- **Nota bajo la gran ola (Parte I).** Estaba en negro sobre fondo negro, también en la versión publicada. Ahora va en claro.
- **«283 títulos» (portada).** El dorado tenía un contraste de 2,6:1 con la lámina anterior. Se aclara el tono para superar 4,5:1. Los demás textos de la primera pantalla cumplen con la lámina nueva, medidos a 390, 820, 1.280 y 1.920 píxeles de ancho.

## Otras láminas comprobadas

- Hiroshige, *Aguacero súbito sobre Shin-Ōhashi* (1857): ejemplar de la Biblioteca del Congreso de Estados Unidos, con la fotografía restaurada digitalmente.
- Kuniyoshi, *Takiyasha y el espectro* (hacia 1844): la ficha de Wikimedia no dice de qué colección procede.

## Comprobación

`npm run check` y las pruebas de navegador. Hay dos pruebas nuevas: una comprueba que la gran ola se carga a 1.920 píxeles y nombra el museo en las páginas que la usan; la otra, que la nota de la Parte I se lee sobre el fondo oscuro.
