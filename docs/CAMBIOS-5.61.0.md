# Corrección 5.61.0: accesibilidad, currículo y cifras

## Accesibilidad

Medido con axe-core (reglas WCAG 2.0, 2.1 y 2.2, niveles A y AA) en siete páginas, a 1366 y 390 px.

| Página | Fallos antes (escritorio) | Ahora |
| --- | --- | --- |
| recurso.html | 131 | 0 |
| parte-i-marco.html | 62 | 0 |
| manual-docente.html | 34 | 0 |
| deck-claustro.html | 9 | 0 |
| jardin-de-tinta.html | 2 | 0 |

- También se han auditado pestañas, guía, cuestionario, Modo alumno, mapa y vitrina abiertos.
- Texto visible menor de 12 px en recurso.html: de 660 elementos a ninguno.
- La vitrina cerrada ya no recibe el foco (`inert`). Se corrigen los roles del buscador, las fases de la sesión y las zonas dinámicas.

Una prueba automática no acredita la conformidad con WCAG ni con el RD 1112/2018. Falta la prueba con lector de pantalla y con usuarios.

## Currículo

- Ciclos de Primaria: 6–8, 8–10 y 10–12 años (antes 6–9 y 9–10).
- La ESO se organiza en cursos, no en ciclos (Real Decreto 217/2022). Se han traducido las etiquetas: el antiguo «1.er ciclo» figura como 1.º–2.º; el «2.º», como 3.º–4.º (salvo la Europa medieval, 1.º–2.º); el «3.er», como 4.º. **Esta equivalencia es una interpretación y debe revisarla el equipo.**
- Áreas de Primaria según el Decreto 211/2022 de Canarias: Conocimiento del Medio Natural, Social y Cultural; Educación Emocional y para la Creatividad en lugar de «Educación para la Ciudadanía».
- Áreas de Infantil según el Decreto 196/2022: Crecimiento en Armonía, Descubrimiento y Exploración del Entorno, y Comunicación y Representación de la Realidad.

## Cifras y datos

- 288 títulos y 80 obras con aviso en todas las páginas (antes 280, y 59 o 21 según la página).
- La versión y la fecha del pie salen de `version.json`. `tools/check-cifras.mjs` detecta cifras desactualizadas.
- El contador de la portada indica que solo cuenta las visitas de ese navegador.
- Autoría de Hirayasumi: Keigo Shinzo. Se retira el año 2020, anterior al inicio de la serie (2021).
- `npm run check` termina sin errores.

## No incluido

Criterios de evaluación numerados, asignación de ODS, división de recurso.html, tipografías locales, retirada del código del asistente de IA y limpieza del repositorio.
