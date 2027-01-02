# Cambios 5.133.0 · Un solo color para los enlaces del texto

## Qué cambia

Muchos enlaces del texto de `recurso.html` salían en el azul por defecto del navegador, y otros, en gris, negro o rojo claro según la sección. Ahora todos van en **rojo oscuro (#8b1a1a) y subrayados**.

- **Contraste:** al menos 4,5:1 sobre el fondo de cada enlace, comprobado en toda la página.
- **No depende solo del color:** el subrayado se mantiene. Al pasar el ratón se engrosa.
- **Lo que no cambia:** botones, menús, tarjetas, índice de «Raíces» y enlaces sobre fondo oscuro conservan su estilo.

El color se define una sola vez, en `css/sistema.css` (`--enlace`). Los enlaces nuevos lo reciben sin añadir nada.

## Comprobación

`npm run check` y las pruebas de navegador. Una prueba nueva revisa todos los enlaces del texto: ninguno en azul por defecto, todos subrayados y con contraste suficiente.
