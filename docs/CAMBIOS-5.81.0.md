# Cambios 5.81.0 (22-12-2026)

## Se retira el asistente de IA

El equipo docente había pedido retirarlo, pero solo estaba oculto. Quedaban un botón «Generar con IA» en el panel de detalle, dos paneles que pedían una clave de Google y permisos para conectar con dos servicios externos.

- Se eliminan el asistente, sus dos versiones anteriores, el generador unificado y las llamadas a Anthropic y Gemini: unas 1.600 líneas de programa y 160 reglas de estilo.
- La página ya no puede conectar con esos servicios (política de seguridad de contenido).
- **Cambio de función:** los generadores de rúbricas y secuencias trabajan solo con plantillas propias. Antes admitían, de forma opcional, una clave de Gemini.
- **Declaración falsa corregida.** La guía imprimible podía llevar, marcado por defecto, un aviso de «contenido generado con asistencia digital», y el código conservaba otra versión que añadía «IA (Gemini)» y «revisado y validado por personal docente». No se corresponde con lo que hace: ordena datos del catálogo. Se elimina.
- Se mantiene la consulta de portadas a Google Books, que envía el título y el autor de la obra.

## Pruebas automáticas

- Las pruebas del repositorio apuntaban a una carpeta inexistente, por lo que no podían funcionar. Se reparan y se corrigen las que habían quedado desfasadas.
- Se añaden comprobaciones de avisos y etapas, fuentes, cuestionarios, rúbricas, apoyos, ausencia de servicios de IA, contraste y accesibilidad.
- Se ejecutan en GitHub con cada propuesta y con cada publicación (`.github/workflows/pruebas.yml`).
- Han detectado un error: el nombre japonés de las eras en la portada animada tenía un contraste de 2,83:1 (el mínimo es 3:1). Corregido.

## Límites

Las herramientas automáticas solo detectan una parte de las barreras de accesibilidad. No sustituyen una revisión con personas usuarias ni con lector de pantalla.
