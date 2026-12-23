# 5.96.0 · Actividades exprés y aviso en los cuestionarios

Corrección editorial y técnica (23-12-2026).

## Errores corregidos

- **El botón «Exprés» no aparecía en ninguna tarjeta del catálogo.** Se intentaba añadir antes de que existieran las tarjetas. Solo se llegaba a estas actividades desde otras ventanas.
- **Resultados de búsqueda en el móvil:** el título se partía letra a letra y el autor quedaba cortado. La tarjeta se lee ahora en una sola columna, con los botones debajo.
- **Actividades que no encajaban con la obra:**
  - Obras mudas (*Gon*, *Cheat Sheets*): se pedía quitar unos textos que no tienen. Ahora cuentan con tres actividades propias.
  - Antologías: se preguntaba por «el protagonista». Las consignas hablan ahora de un personaje, una escena o una página.
  - Clásicos europeos: se analizaba el viaje «de Japón al mundo» o la traducción de títulos escritos en español.
- **Etapa:** las 18 obras de Primaria tienen tres actividades con lenguaje y tareas de esa etapa. Las demás se identifican como «Desde Secundaria».
- **Escritura en primera persona sobre hechos traumáticos:** se retira la entrada de diario «como si fueras un personaje que acaba de vivir el acontecimiento», que se proponía también para obras sobre el Holocausto y la guerra. El USHMM desaconseja simular esas experiencias (https://www.ushmm.org/es/teach/fundamentals/guidelines-for-teaching-the-holocaust). Se sustituye por un titular con su prueba documental.
- **Consejos al personaje:** se retira la carta con un consejo, inadecuada en obras que tratan el suicidio, el maltrato o la enfermedad.

En total se han reescrito las 24 actividades por uso y se han añadido seis: tres de Primaria y tres para obras mudas.

## Aviso en los cuestionarios

Las preguntas redactadas a partir de la ficha (49 obras) muestran un aviso: no se han contrastado con el ejemplar y, si algo no coincide, vale lo que dice la obra. La lista está en `QUIZ_SIN_CONTRASTAR` (`js/app.js`): al validar una obra, basta con quitarla.

Las demás preguntas se revisaron con las fichas y sus fuentes externas, tampoco con los ejemplares.

## Pruebas

`tests/specs/expres.spec.js` (4): actividades según formato y etapa, aviso y botón en las tarjetas de las obras propuestas para el aula, y resultados de búsqueda en el móvil.
