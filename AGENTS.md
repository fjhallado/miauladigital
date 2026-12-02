# Mi Aula Digital

## Formato de los nuevos temas

Usa como plantilla el [tema de orbitales y configuración electrónica](recursos/fisica-quimica-2eso/orbitales/index.html). Comparte el diseño del tema de gases y el visor de [actividad científica](recursos/fisica-quimica-2eso/actividad-cientifica/index.html).

- Reutiliza `cabecera-sitio.css`, `cabecera-sitio.js`, `recursos/visor-temas.css` y `recursos/visor-temas.js`. Adapta la portada a cada tema con asignatura, número de tema, título, introducción, ilustración y los botones «Comenzar el tema» e «Imprimir apuntes».
- Agrupa el contenido en apartados numerados según el temario. Presenta uno cada vez, con el índice superior «Contenidos», el panel «Tu recorrido» y los botones de apartado anterior y siguiente. Usa los mismos identificadores de apartado en los dos índices para que sus enlaces abran el contenido correspondiente.
- Asigna un `data-study-key` único y estable a cada tema. La barra se actualiza al pulsar «Siguiente apartado» o «Finalizar repaso», y el progreso se conserva en ese navegador.
- Integra ejemplos, ejercicios y simuladores en el apartado correspondiente. Comprueba en móvil los controles y los enlaces directos. La impresión debe incluir la teoría y los ejercicios de todos los apartados.

Organiza el catálogo por asignaturas. Añade los temas de distintos cursos en la misma asignatura y reutiliza la ficha de cada tema compartido. Para registrar los temas, consulta [docs/guias/LEEME_TEMAS.txt](docs/guias/LEEME_TEMAS.txt).

## Notas de versión

Guarda las notas de cada nueva publicación directamente en `docs/historial/`.
