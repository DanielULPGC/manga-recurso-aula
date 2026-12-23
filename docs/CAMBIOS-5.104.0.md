# 5.104.0 · Lectura más cómoda y portada por tareas

Mejora de diseño (23-12-2026). No cambia ningún contenido didáctico.

## Lectura

- El texto corrido pasa de cursiva a redonda. La cursiva queda para títulos de obras y voces extranjeras.
- Los textos de situaciones, itinerarios, recorridos universitarios, tablas y recursos suben a un mínimo de 14 píxeles; las situaciones, a 17.
- En pantallas anchas, las situaciones de aprendizaje muestran el apartado a la izquierda y su contenido a la derecha.

## Portada

- «¿Qué necesitas hoy?», con tres accesos: Elegir una obra, Preparar una sesión y Consultar el currículo.
- Las cuatro partes siguen debajo («O recorre el recurso por partes»).
- En móvil, los accesos van antes que el logotipo y los créditos, y el botón de subir no los tapa.
- **Error corregido:** los enlaces internos de la portada podían detenerse hasta 650 píxeles más allá de su sección. Ahora saltan directamente a ella.

## Técnica

`css/lectura.css` (nuevo) solo se aplica en pantalla: la impresión no cambia. Dos pruebas nuevas en `tests/specs/movil.spec.js`.

## Límites

Las etiquetas breves (pestañas, rótulos) conservan 12 píxeles. No se ha probado con usuarios ni en teléfonos reales. Las opciones 1 (navegación por partes), 2 (sistema visual único) y 5 (barra móvil e ilustraciones) no se han tocado.
