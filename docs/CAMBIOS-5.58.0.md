# Corrección 5.58.0: contenido del catálogo y controles

Copiar estos ficheros sobre los del repositorio, respetando las carpetas. No se elimina ningún fichero ni se altera el orden del catálogo, por lo que los enlaces guardados de «Mi selección» siguen siendo válidos.

## 1. Catálogo

Pasan a «Pendiente de revisión didáctica» (sin etapa, ODS, guía ni cuestionario; siguen localizables en el catálogo):

- El pájaro azul
- Sunny Sunny Ann!
- Sick
- La chica a la orilla del mar. v. 2
- Adam y Eve

Se corrigen argumento, guía y cuestionario de Sky Hawk, Flores de piedra e Issak, y los datos biográficos de Hilnama. Cada ficha revisada incorpora `revision_contenido`, con fecha y fuente.

El pájaro azul y Sunny Sunny Ann! salen de los itinerarios. En la tabla curricular de bioética, Frankenstein (Ito) sustituye a Adam y Eve.

## 2. Controles

Los manejadores en línea de `js/app.js`, bloqueados por la política de seguridad, pasan a `data-action`. Afecta a Modo alumno, Ranking, Reiniciar, mapa, búsqueda global, vocabulario, repetir cuestionario y avisos.

El Modo alumno elegía obras sin mirar la edad: al volver a funcionar habría recomendado títulos para mayores de 18 años. Ahora solo propone obras de Primaria o Secundaria sin aviso de contenido.

`tools/check-inline-handlers.mjs` impide que el problema reaparezca.

## Decisiones que requieren criterio docente

- Confirmar con los ejemplares las cinco fichas pendientes y asignarles, en su caso, etapa y aviso. Los avisos «18+» de Sick, La chica a la orilla del mar y Adam y Eve son provisionales.
- Validar los avisos «16+» añadidos a Issak y Flores de piedra.
- La obra de Hilnama sigue asignada a Secundaria con un aviso «16+».
- La pequeña forastera sigue recomendada en Infantil y Primaria, aunque el catálogo la sitúa en Secundaria.

## Comprobación pendiente ajena a este cambio

`npm run check` sigue señalando tres hojas de estilo ausentes en `extras-revision-visual/`, un borrador que ya fallaba antes.
