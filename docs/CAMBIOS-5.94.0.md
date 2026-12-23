# Cambios 5.94.0 — Guías de lectura

Corrección editorial de las guías de lectura de `js/app.js` y del modo en que se eligen.

## Obras retiradas que seguían ofreciendo actividades (error grave)

Siete obras sin ninguna etapa en el catálogo mostraban una guía y un cuestionario de Secundaria. Tres de ellas son de contenido sexual o violento 18+: *Adam y Eve*, *La chica a la orilla del mar* y *Sick*. Las otras son *Sunny Sunny Ann!*, *El pájaro azul*, *Grashros* y *El profe del profe*. Ahora explican que están retiradas y no ofrecen guía, cuestionario, actividad exprés, preguntas en la ficha ni andamiaje.

## Guías genéricas

116 de las 427 guías por obra y etapa eran preguntas comunes, iguales para cualquier obra. Ya no queda ninguna:

- 13 etapas de Secundaria con preguntas propias. Su nota docente advierte de que no están contrastadas con el ejemplar.
- En Bachillerato y Universidad, si falta guía, se conservan las preguntas sobre la obra y se añaden tareas propias de la etapa según su uso pedagógico.
- Nunca se toma la guía de una etapa superior para otra inferior.

Otras 25 obras tenían guías compuestas automáticamente. Ahora son propias, pero **están redactadas a partir de la reseña del catálogo, no del ejemplar**. Su nota docente lo advierte.

## Correcciones

- La versión de *Romeo y Julieta* de Yumiko Igarashi mostraba la nota de la edición de Norma.
- *Sailor Moon* (13+) conservaba una guía de Primaria que no llegaba a mostrarse. Se elimina.
- *Usagi Yojimbo*: el bushidō se presentaba como código documentado del período Edo.
- *Thermae Romae*: tópicos sobre termas e higiene. Se añade el islote de Lobos como ejemplo de presencia romana en Canarias.
- *Astroboy*: fecha de la prueba de Turing respecto al manga.
- *The one pound gospel*: actividades sobre el peso y la dieta, contrarias a la advertencia del propio recurso.
- *Dororo*: la discapacidad se trataba como carencia.
- Preguntas que pedían experiencias personales dolorosas, frases mal construidas, anglicismos y elogios sin respaldo.
- Ocho guías duplicadas que no se usaban.

## Pruebas

`tests/specs/guias.spec.js`: tres comprobaciones de cobertura, obras retiradas y etapa.

## Pendiente de validar

Las 25 guías redactadas a partir de la reseña y las 13 de Secundaria, con el ejemplar delante.
