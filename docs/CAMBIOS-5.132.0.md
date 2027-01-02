# Cambios 5.132.0 · Una página real, leída en clase

## Qué cambia

**El capítulo VI trabaja con una página de verdad.** «Una página, leída en clase» usaba un esquema con viñetas casi vacías, así que varias preguntas no se podían contestar mirando la imagen. Ahora usa la página 10 de *Shō-chan no sonogo* (1926): una ardilla intenta abrir una bellota gigante.

- **Se entiende sin saber japonés.** Las nueve preguntas se responden con lo que se ve. Las respuestas se han comprobado viñeta a viñeta.
- **Conserva el protocolo.** Siguen las tres fases y sus tiempos: 15, 25 y 10 minutos.
- **Tiene continuación.** La página 11 está oculta. Primero el grupo imagina qué pasará y después la abre.
- **Incluye la traducción** de los textos y una nota para adaptarla a cada etapa.

**Enlace con «Raíces».** La parada de 1923 ya citaba la serie *Shō-chan*, con Exner (2022), por combinar globos y narrador. Ahora lleva a esta página, y la página lleva a la parada.

**La página suelta de la Parte I.** `parte-i-marco.html` era una copia antigua a la que no enlazaba ninguna otra página. Ahora lleva a `recurso.html#parte-i`. El texto anterior queda en el historial del repositorio.

## Fuente y derechos

- Oda Shōsei (1889-1967) y Kabashima Katsuichi (1888-1965), *Shō-chan no sonogo* [正チャンの其後], Tokio, Tōkyō Asahi Shimbunsha, 25 de diciembre de 1926, pp. 10-11.
- Ejemplar de la Biblioteca Nacional de la Dieta de Japón: https://doi.org/10.11501/1717943
- Archivo: «NDL1717943 正チャンの其後.pdf», Wikimedia Commons, página 9 del PDF, marcado como de dominio público en Japón.
- En Japón, el plazo de ambos autores (cincuenta años desde su muerte) venció a finales de 2015 y de 2017, antes de la ampliación de diciembre de 2018. En España, el plazo del país de origen se aplica por el artículo 199.4 de la Ley de Propiedad Intelectual. Este párrafo no es un dictamen jurídico.

## Pendiente

- **La traducción es propia.** Debe revisarla alguien que lea japonés. La página lo dice.
- **La actividad no se ha probado con alumnado.** Los tiempos son una estimación.

## Comprobación

`npm run check` y las pruebas de navegador. Hay dos pruebas nuevas: una comprueba que la página es nítida, cita su fuente y oculta la continuación; la otra, que la página suelta lleva al recurso. Se retira la prueba sobre el contorno del bocadillo del esquema anterior, que ya no existe en este capítulo.
