# Cambios 5.91.0 (23-12-2026)

Se han medido las 19 ventanas del recurso en escritorio y en móvil, en modo claro y oscuro: entrada y salida del foco, recorrido con Tab, cierre con Escape, contraste y etiquetado (reglas automáticas de axe para WCAG 2.0, 2.1 y 2.2, niveles A y AA).

## Teclado

- Lectura, guía didáctica, detalle del catálogo, preferencias y andamiaje dejaban salir el foco a la página de detrás.
- Escape no cerraba lectura, guía, modo alumno, panel docente, preferencias ni andamiaje.
- Al pasar del detalle a la ficha, el foco podía volver a la página. Ahora se queda en la ventana nueva y, al cerrar, regresa al punto de partida.

## Contraste y presentación

- Modo alumno: las preguntas de lectura eran marrones sobre fondo casi negro.
- «Más consultados»: la cabecera y la lista aparecían como cajas sueltas, una junto a otra, y se salían de la pantalla en el móvil.
- Corregidos además textos de la exposición, el comparador, el panel docente, las preferencias y el andamiaje.
- Las estrellas de la ficha miden al menos 24 píxeles.

## Guía didáctica

- Asignaba las mismas competencias (CCL, CPSAA, CCEC) a todas las obras. Ahora usa las orientativas del uso pedagógico principal de cada una.
- El selector solo mostraba los 100 primeros títulos, y el del andamiaje, 60. Ahora están los 287.
- El documento generado recupera sus tildes.

## Otros

- Las estrellas de implicación solo se podían quitar si se habían marcado las cinco.
- La búsqueda del andamiaje no distingue tildes.
- «Reflexión personal» pasa a «Reflexión» en las guías genéricas.

## Pruebas nuevas

`tests/specs/ventanas.spec.js` recorre 20 aperturas de ventana en escritorio. La medición en móvil y en modo oscuro se hizo aparte.

## Límites

Una revisión automática no acredita la conformidad con WCAG. Falta probar con lector de pantalla y con personas usuarias.
