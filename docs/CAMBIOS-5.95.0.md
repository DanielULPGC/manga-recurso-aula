# 5.95.0 · Cuestionarios

Corrección editorial de las preguntas del cuestionario (23-12-2026).

## Errores corregidos

- **Obras sin cuestionario propio.** 28 obras mostraban preguntas generadas de forma automática. Ahora tienen dos o más preguntas propias por etapa.
- **Preguntas de otra etapa.** Cuando faltaba una etapa, se mostraban sin avisar las de otra, incluso las de Bachillerato en Secundaria. Se han redactado preguntas de Secundaria para las obras que solo las tenían de Primaria o de Bachillerato. En Bachillerato y Universidad, si no hay preguntas propias, se usan las de la etapa más próxima y se añade una abierta del nivel.
- ***Sailor Moon***: se retiran las preguntas de Primaria, porque la obra es para mayores de 13 años. ***Gon***: sus preguntas pasan de Infantil a Primaria, conforme a la ficha.
- **Datos y afirmaciones:** «faraónas»; la Ruta de la Seda como «el mayor sistema de intercambio cultural de la historia»; la guerra de Troya como hecho seguro; la alienación atribuida a Weber; el Reglamento europeo de IA citado como norma de responsabilidad civil; *Ranma ½* como representación de la identidad de género.
- **Preguntas abiertas con una sola respuesta sensata** (*Astroboy*, *Bride Stories*, *Joe del mañana*): ahora son cerradas o presentan cuatro posturas defendibles.
- **Textos dirigidos al profesorado** («el objetivo es que el alumno…», «competencias CCL», «conecta con tutoría»): se han reescrito para quien responde. La etiqueta «Currículo» pasa a llamarse «Contexto».
- **Suicidio** (*Hamlet*, *Romeo y Julieta*): la explicación no lo presenta como prueba de amor ni como respuesta filosófica, y anima a hablar con una persona de confianza.
- Se elimina una entrada duplicada de *Norte Sur* que no se mostraba.

## Criterios de redacción

- Se pregunta por la obra o por su contexto, no por el currículo ni por cómo enseñarla.
- Se ha comprobado que la respuesta correcta no se reconozca por ser la más larga: ocurre en torno a una de cada cuatro preguntas cerradas, lo esperable por azar.

## Pendiente

Las preguntas nuevas parten de las fichas del catálogo, ya revisadas, y de datos generales. **No se han contrastado con los ejemplares**: conviene leer la obra antes de usarlas.

## Pruebas

`tests/specs/cuestionarios.spec.js` (3): cobertura por obra y etapa, forma y destinatario de las preguntas, y etapa sin preguntas propias.
