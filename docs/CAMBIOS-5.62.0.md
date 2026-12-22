# Corrección 5.62.0: tipografías locales y código QR

## Privacidad

- Las seis familias tipográficas se sirven desde `assets/fonts/` (licencia SIL OFL 1.1). Al cargar cualquiera de las páginas ya no se envía la IP del visitante a Google.
- El japonés se ha reducido a los caracteres usados en el recurso y los silabarios completos. **Al añadir kanji nuevos hay que regenerar los ficheros `*-japanese-*`**; mientras tanto se muestran con la fuente del sistema.
- Se retira `js/lazy-fonts.js`: el navegador ya descarga cada fuente solo cuando se usa.
- Siguen consultándose, solo al abrir ciertas ventanas, las portadas de Google Books.

## Errores corregidos

- El código QR del pasaporte (Modo alumno) dependía de Google Image Charts, servicio cerrado. Ahora se genera en el navegador con `assets/libs/qrcode.min.js` (qrcode-generator 2.0.4, MIT) y funciona sin conexión.
- El enlace del QR llevaba a la portada con un parámetro que nadie leía. Ahora abre el catálogo con la obra buscada.
- Los enlaces compartidos con `?q=` no filtraban porque la búsqueda se lanzaba antes de dibujar las tarjetas.
- La sección de primeras etapas publicaba 21 títulos con advertencia; son 80. `tools/check-cifras.mjs` vigila ahora esta cifra.
- Etiquetas «3.er–4.º ESO»: ahora «3.º–4.º ESO».
- La portada (`landing/htm-app.js`) seguía anunciando 280 títulos.
- El signo «º» de Shippori Mincho B1 se dibuja como una «o» («1.o ciclo»). Ahora se toma de EB Garamond.
- Contraste: buscadores, enlaces bajo la leyenda, distintivos ODS, viñetas de ejemplo y subtítulo del eje canario. axe-core no podía medirlos o no los señalaba.
