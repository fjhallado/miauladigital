# Copia de trabajo del rediseño visual

La rama `rediseno-visual` parte de la versión con commit `a185f7b`. La publicación de Mi Aula Digital sigue usando su rama principal y su dominio habitual.

- Portada con accesos a asignaturas, recursos destacados, laboratorios, juegos y zona docente.
- Buscador con filtros de temas, actividades, laboratorios y juegos. Lee los contenidos registrados en `datos.js` y los accesos principales.
- Navegación más compacta con enlaces directos a las materias y prácticas. Se ajustaron también el directorio de laboratorios, las cuatro páginas de asignatura y la Cafetería.
- Se conservaron las rutas y las claves de guardado de las actividades, los exámenes y el contenido de los temas.

La copia no tiene dominio personalizado. Las directivas de indexación corresponden a una vista de revisión. Para probarla, sirve la raíz del repositorio con `python3 -m http.server 8000` y abre el puerto 8000 en el navegador. El tablón, el contador y los ajustes docentes compartidos se conectan únicamente desde el dominio público. Los enlaces a partidas en Render siguen disponibles.
