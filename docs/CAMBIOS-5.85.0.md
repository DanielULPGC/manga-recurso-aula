# Cambios 5.85.0 (23-12-2026)

Imágenes más ligeras. No cambia ningún contenido.

| Medida | 5.84.0 | 5.85.0 |
|---|---|---|
| Carpeta `img/` | 10,8 MB | 5,5 MB |
| Descarga para el uso sin conexión, sin comprimir | 7,1 MB | 5,7 MB |
| Estampa de Kyōsai (*yōkai*) | 3,4 MB | 0,5 MB |

- Nueve imágenes recomprimidas. Cinco eran PNG con extensión `.jpg`; ahora son JPEG.
- La estampa de Kyōsai pasa de 2544 a 1600 píxeles de ancho. Las demás conservan sus dimensiones.
- Se retiran `logo-aula-comic.jpg` y `banner-ulpgc-aulacomic.jpg`. Se descargaban en cada instalación, pero ninguna página los usaba: el recurso muestra sus versiones WebP.
- Las imágenes en las que el ahorro no llegaba al 15 % quedan como estaban.

## Comprobaciones

Similitud estructural (SSIM) con el original, entre 0,956 y 0,994; revisión visual de tres imágenes. Pruebas: 86 superadas.

## Límites

La recompresión pierde algo de detalle fino. Los originales siguen en el historial de Git. Para un estudio detallado de las estampas, conviene acudir a la institución que las conserva.
