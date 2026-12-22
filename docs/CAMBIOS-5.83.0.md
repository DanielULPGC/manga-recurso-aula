# Cambios 5.83.0 (22-12-2026)

Limpieza del repositorio. No cambia ningún contenido ni función del recurso. Pasa de 40 a 18 MB y de 527 a unos 245 archivos.

| Qué se retira | Motivo |
|---|---|
| Diez carpetas de dependencias (`terser`, `acorn`, `source-map`…) | Copias sueltas sin uso: `npm ci` instala las que hacen falta |
| `extras-revision-nuevosbis/` y `extras-revision-visual/` | Prototipos de revisiones anteriores; sus imágenes ya están en `img/` |
| `Parte I - Marco pedagogico.html` y `Vista previa - Parte I integrada.html` | Borradores sin enlazar; la versión vigente es `parte-i-marco.html` |
| `img/estampas/` | Copias exactas de imágenes que están en otras carpetas. *Jardín de tinta* usa ahora las originales |
| Doce informes de la raíz | Repetidos en `reports/` y `docs/`, donde se conservan |
| `tools/minify.sh` y `intro/intro.html-video.yaml` | Herramientas ya sustituidas |

- `revision-uxui.html` pasa a `reports/`.
- La página del marco pedagógico se titulaba «Verificación · Parte I integrada (CSS real)». Ahora: «Parte I · Marco pedagógico | El manga como recurso didáctico».
- Nueva prueba automática: todas las imágenes locales deben cargar.

## Límites

Todo lo retirado sigue en el historial de Git y puede recuperarse. Dejan de funcionar los enlaces externos directos a los archivos retirados o trasladados, si los hubiera.
