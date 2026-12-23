# 5.97.0 · Revisión en el móvil

Corrección técnica y editorial (23-12-2026). Se han revisado las ocho páginas y veinte ventanas a 320 y 360 px.

## Errores que afectaban a todos los dispositivos

- **Plantillas para imprimir (`pagina-vacia.html`):** las instrucciones piden leer de derecha a izquierda, pero las viñetas estaban numeradas de izquierda a derecha. La cola de los bocadillos aparecía separada del globo.
- **Selector docente:**
  - Desde la segunda tarjeta no se mostraba el propósito, y la actividad era siempre la misma.
  - Como alternativa se proponía casi siempre la primera obra del catálogo con ese uso, aunque fuera de otra etapa.
  - Si no había obras de la etapa elegida, se mostraban sin avisar las de otra.
  - Las descripciones se cortaban a mitad de palabra.
- **Generador de viñetas:** la onomatopeya de ejemplo salía cortada. El tamaño se ajusta ahora a la viñeta.
- **Atlas visual:** las etiquetas «Heredado» y «Linaje» contradecían el propio texto, que advierte de que el parecido no prueba una herencia directa. Ahora dicen «Comparable».
- **Portada:** anunciaba como novedad la versión 5.9 y una «rúbrica generada IA», «6 títulos garantía» (son 4) y «7 áreas» (son 8 usos).
- Ortografía: «noveles», no «nóveles».

## Errores en el móvil

- El selector de etapa mostraba seis botones superpuestos, con los nombres ilegibles.
- El glosario y las propuestas de aula cortaban palabras en dos columnas estrechas.
- La tabla de correspondencias curriculares ocultaba las columnas de título y uso. Ahora cada fila es una tarjeta.
- La ficha de aula se abría por la mitad. Se abre por el principio, con los botones de imprimir y cerrar siempre a la vista, también en la lectura guiada.
- En el mapa de conexiones, los botones quedaban fuera de la ventana.
- En las plantillas, los campos de nombre, curso y fecha se superponían al título.
- En la presentación para el claustro, las miniaturas ocupaban media pantalla.
- Se sustituyen las indicaciones de ratón («pasa el cursor», «haz clic»).

## Pruebas

`tests/specs/movil.spec.js` (8). No se ha probado en teléfonos reales, solo en Chrome con pantalla simulada.
