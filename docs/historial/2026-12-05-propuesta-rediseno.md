# Propuesta de rediseño (rama `propuesta-rediseno`)

Propuesta para hacer la web más visual, intuitiva y accesible, y atraer a más
alumnado, familias y docentes. No está publicada: la rama `main` no cambia.

## Qué cambia
- **Cabecera común** (`cabecera-sitio.js/.css`): menú más corto (Asignaturas,
  Laboratorio, Cafetería, Novedades, Tablón, Sobre el proyecto, Contacto y un
  desplegable «Docentes» con Recursos para docentes y Zona del profesor),
  enlace «Saltar al contenido», foco visible y botón de menú en móvil.
  Cuando la Cafetería está cerrada desde la zona del profesor se marca como
  «cerrada» en lugar de verse atenuada.
- **Portada** (`index.html`): buscador de temas (sin tildes, con teclado),
  carpetas de colores por asignatura con número de temas y recursos, pasos
  Aprende/Practica/Repasa, novedades con la última destacada, laboratorio con
  sus simuladores, banda de Cafetería, tablón, banda para docentes y nota del autor.
- **Capa visual nueva** (`rediseno.css`, `rediseno.js`), aplicada solo con
  `body.v2` en portada, asignaturas, `tema.html`, laboratorio, laboratorios,
  Cafetería, «¿Qué es?», Contacto y Aviso legal. Fondo claro de papel
  cuadriculado, tipografías Atkinson Hyperlegible (lectura) y Bricolage
  Grotesque (títulos), un color por asignatura y pie con enlaces ordenados.
- Ya no se descarga `fondo_aula_digital.png` (1,7 MB) en esas páginas.

## Qué no cambia
- `datos.js`, `novedades.js`, el editor, la zona del profesor, los temas,
  simuladores, exámenes y juegos (solo heredan la nueva cabecera).
- El tablón, el contador y los controles del profesor funcionan igual.
