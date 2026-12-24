# 5.107.0 · Navegación por partes

Mejora de diseño (24-12-2026). No cambia ningún contenido didáctico.

El recurso era una página única muy larga. Ahora se muestra una vista cada vez: inicio o una de las cuatro partes.

| Vista (ordenador, 1366 × 800) | Pantallas |
| --- | --- |
| Antes, todo seguido | 88 |
| Inicio | 2 |
| I · Marco pedagógico | 29 |
| II · Primeras etapas | 10 |
| III · El fondo | 26 |
| IV · Llevar al aula | 12 |

- **Barra de partes** arriba y enlaces «Anterior» y «Siguiente» al final de cada una.
- **«Todo en una página»** recupera la lectura seguida; la elección se guarda solo en el navegador.
- **Enlaces, buscador y marcadores:** cualquier salto a una sección abre antes su parte. Las direcciones ya compartidas (`#situaciones`, `?q=…`) siguen funcionando, igual que atrás y adelante.
- **Impresión:** sale el recurso completo. Sin JavaScript, también se ve todo.

## Técnica

`js/vistas.js` y `css/vistas.css` (nuevos). Cada bloque lleva `data-parte` en el HTML; los que se insertan por programa la heredan. Para retirar esta función basta con quitar la carga de esos dos archivos.

Las pruebas generales se ejecutan en «Todo en una página»; `tests/specs/vistas.spec.js` prueba la navegación por partes. Comprobado también en Firefox y en WebKitGTK.

## Límites

- La búsqueda del navegador (Ctrl+F) solo encuentra lo que está en la parte abierta. Para buscar en todo sirven el buscador del recurso o «Todo en una página».
- WebKitGTK no equivale a Safari en iPhone. Falta probarlo en teléfonos reales y con usuarios.
- La Parte I sigue siendo larga (29 pantallas).
