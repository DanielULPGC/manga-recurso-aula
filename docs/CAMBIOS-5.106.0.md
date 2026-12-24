# 5.106.0 · Sistema visual único

Mejora de diseño (23-12-2026). No cambia ningún contenido didáctico.

| Medida (ordenador, 1366 px) | Antes | Ahora |
| --- | --- | --- |
| Tipografías | 6 | 3 |
| Tamaños de letra | 49 | 20 |
| Texto por debajo de 13 px | 14 % | 0,1 % (esquemas SVG) |
| Letra monoespaciada | 15 % | 3 % |

- **Letra:** Shippori Mincho para leer, titular y pulsar; JetBrains Mono solo en rótulos cortos; Noto Serif JP en japonés. Se retiran de la página Cinzel, EB Garamond e Inter.
- **Escala:** los tamaños sueltos se ajustan en origen al escalón más próximo de una escala común. Los bloques de impresión no se han tocado, aunque heredan la nueva letra.
- **Botones y pestañas:** misma forma, altura mínima y tipo de letra, en minúscula. Los colores que indican área o etapa se conservan.
- **Títulos de sección:** mismo cuerpo y color, sin el signo «⊕». «Recorridos didácticos universitarios — ULPGC · Campus del Obelisco» pasa a «Recorridos universitarios de la ULPGC».
## Errores corregidos

- **Cursiva en media página:** dos etiquetas `<em>` sin cerrar en los recorridos universitarios ponían en cursiva las situaciones, los recursos y todas las ventanas. Corregido en origen y con una prueba que lo vigila.
- **Impresión:** los accesos de la portada (5.104.0) y las tarjetas con estampa (5.105.0) se imprimían amontonados; ahora se imprime solo la lista de partes.
- **Mitos:** el sello rojo pisaba el título en las tarjetas de mitos.

`css/sistema.css` (nuevo) reúne las reglas comunes; `tests/specs/sistema.spec.js` comprueba familias, número de tamaños y tamaño mínimo.

## Límites

Los documentos aparte (manual, presentación, jardín de tinta) conservan su diseño. Sin pruebas con usuarios ni en teléfonos reales. Conviene revisar una impresión en papel, porque cambia la letra.
