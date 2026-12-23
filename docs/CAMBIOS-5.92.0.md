# Cambios 5.92.0 — Lo que se imprime y se descarga

## Impresión en blanco (error grave)

Desde julio de 2026, casi todo lo que se imprimía desde `recurso.html` salía en blanco: ficha de aula, rúbrica, actividad exprés, secuencia, ficha de lectura y página completa. Una regla de `css/andamiaje-lectura.css` ocultaba todo el contenido al imprimir, aunque el andamiaje estuviera cerrado. Ahora solo actúa con esa ventana abierta.

## Fichas y rúbricas en papel

- Texto oscuro en lugar de claro sobre fondo que no se imprime.
- Sin botones ni controles. Las notas escritas a mano sí salen.
- Ficha en PDF: versión real, un solo aviso de edad, color propio en cada ODS y errores de lengua corregidos.
- Ficha de lectura descargable: cada nivel con su título y aviso de edad.
- Guía didáctica descargable: añade aviso de edad y nivel de cada obra.

## Página completa

- Salen las láminas del atlas y los pasos completos de las situaciones de aprendizaje.
- Ya no se repite la barra del comparador en cada hoja. No se imprimen el generador ni el selector.
- Ocupa unas 140 páginas: conviene elegir un intervalo.

## Otros documentos

- `ficha_trabajo_manga.pdf`: rehecho a partir de la versión accesible, porque el anterior tenía textos superpuestos y dos fichas con preguntas distintas. Se genera con `tools/ficha-trabajo-pdf.cjs`.
- Manual docente y plantillas vacías: una hoja por apartado y lectura correcta en el móvil.
- Presentación para el claustro: el texto ya no pisa el pie y la letra pequeña es mayor.

## Contenido

- Los ensayos, catálogos y libros de láminas (cinco) tienen actividades exprés y andamiaje propios. Antes se pedía, por ejemplo, un diario de un personaje de *Mangavisión*, que es un ensayo.
- El andamiaje ya no lee al alumnado la frase de la reseña dirigida al profesorado.
- El manual proponía *Vagabond* (18+) como ejemplo general. Se cambia por *Los guardianes del Louvre*.
- El aviso de edad aparecía con el símbolo repetido en las tarjetas del catálogo.

## Pruebas

`tests/specs/impresion.spec.js`: 18 comprobaciones de impresión, contraste y móvil.

## Sin comprobar

Impresión en papel, y en Firefox y Safari. Las pruebas se han hecho con Chrome y salida a PDF.
