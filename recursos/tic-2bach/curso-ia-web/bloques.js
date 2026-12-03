'use strict';

const courseBlocks = [
{id:1,t:"El briefing",obj:"Pasar de «hazme una web bonita» a un encargo claro: qué web quieres, para quién y con qué tono.",
teoria:[
 {h:"Por qué «mejora mi web» no funciona",p:`<p>Cuando le das poca información, la IA rellena los huecos con lo más genérico. El resultado «está bien», pero no es tuyo.</p><div class="ex">Un prompt vago da una respuesta vaga. Si no dices nada del público ni del objetivo, la IA se los inventa.</div>`},
 {h:"La escalera del buen prompt",p:`<ol><li><b>Contexto.</b> Tema, público y objetivo de la web.</li><li><b>Rol.</b> El punto de vista desde el que debe responder la aplicación.</li><li><b>Tarea.</b> La acción concreta que le pides.</li><li><b>Formato.</b> La estructura de la respuesta, como una ficha o un archivo HTML.</li><li><b>Límites.</b> Extensión, elementos obligatorios y errores que debe evitar.</li><li><b>Revisión.</b> Compara la propuesta con tus requisitos y cambia el prompt a partir de lo observado.</li></ol>`},
 {h:"Deja que la IA te pregunte",p:`<p>Un truco profesional consiste en pedirle a la IA que te haga preguntas <b>antes</b> de responder. Así descubres decisiones que no habías pensado.</p><div class="ex">«Antes de proponer nada, hazme 8 preguntas sobre mi web. No escribas código todavía.»</div>`},
 {h:"Gemini genera propuestas",p:`<p>Una aplicación de IA generativa procesa instrucciones y genera texto, imágenes u otros contenidos. Describe lo que hace con esos términos y registra en tu bitácora qué comprobaste tú antes de utilizar el resultado.</p>`}],
quiz:{q:"¿Qué le falta al prompt «Mejora mi página web»?",o:["Nada: es corto y claro.","Contexto, objetivo, público y formato de la respuesta.","Escribirlo en mayúsculas para que la IA lo tome en serio."],ok:1},
v:[
 {t:"Prompt libre",i:`<ol><li>Incluye el HTML de partida después de quitar nombres, correos reales y otros datos personales.</li><li>Pide que mejore la web con una frase breve, sin añadir todavía el público, el tono ni la estética. Envía la petición y el HTML en el mismo mensaje.</li><li>Anota dos decisiones que la aplicación ha tomado por su cuenta. Si obtienes una web, guarda el HTML para compararlo con la siguiente versión.</li></ol>`},
 {t:"Rol, contexto y preguntas",i:`<ol><li>Abre otro chat con el mismo HTML y añade el contexto (tema, objetivo y público) y el rol de diseñador web.</li><li>Pide al menos ocho preguntas numeradas sobre el encargo antes de generar código. Ese será el límite de esta versión.</li><li>Compara las dos respuestas e indica qué información útil apareció con el nuevo prompt.</li></ol>`},
 {t:"La ficha del proyecto",i:`<ol><li>Responde las preguntas del paso anterior. Incluye tus respuestas en el prompt del chat nuevo y pide una ficha que recoja tema, objetivo, público, tono, secciones y estilo.</li><li>Comprueba que la ficha respeta tus decisiones y corrige lo que haya supuesto la aplicación. Conserva la ficha que utilizarás en los bloques siguientes.</li></ol>`}],
ent:{t:"Ficha del proyecto",a:"Pega aquí la ficha definitiva (tema, objetivo, público, tono, secciones y estilo). Será la sección PROYECTO de tu prompt maestro."}},

{id:2,t:"Identidad visual",obj:"Definir colores, tipografías y estilo con datos concretos en vez de adjetivos.",
teoria:[
 {h:"Habla el idioma del diseño",p:`<p>«Bonito» y «moderno» significan cosas distintas para cada persona. Da <b>valores exactos</b>:</p><ul><li>Colores en hexadecimal: <code>#1B1B1B</code></li><li>Tipografías de Google Fonts por su nombre</li><li>Tamaños, bordes y sombras</li></ul>`},
 {h:"Usa referencias",p:`<p>Puedes describir un estilo comparándolo con algo conocido: «limpio como la web de un museo», «estilo revista de viajes», «aire de videojuego retro de 8 bits».</p>`},
 {h:"Restricciones negativas",p:`<p>Decir lo que <b>no</b> quieres ahorra muchas vueltas.</p><div class="ex">«No uses más de 3 colores. Nada de degradados. Sin fondos con imágenes.»</div>`},
 {h:"Reglas y modelos basados en datos",p:`<p>Una regla CSS como <code>color: #1B1B1B</code> indica al navegador un valor preciso. Un modelo entrenado con datos identifica patrones y los usa para hacer predicciones o generar propuestas. Prueba en el navegador los valores CSS que proponga Gemini.</p>`}],
quiz:{q:"¿Qué instrucción es más precisa?",o:["Pon colores bonitos y modernos.","Fondo #F7F7F2, texto #1B1B1B y color de acento #E4572E en botones y enlaces.","Elige los colores que quieras."],ok:1},
v:[
 {t:"Tres propuestas",i:`<p>Pega tu ficha del proyecto y pide a Gemini <b>tres propuestas de estilo claramente diferentes</b>. Cada una debe incluir una paleta en hexadecimal (y para qué sirve cada color), dos tipografías de Google Fonts y una descripción del ambiente.</p>`},
 {t:"Refinar la elegida",i:`<p>Compara las propuestas por claridad, adecuación al público y legibilidad. Incluye en el nuevo prompt la propuesta elegida, <b>tres cambios concretos</b> y un límite. Anota qué valor CSS ha cambiado y comprueba su efecto en el navegador.</p>`},
 {t:"Muestra en Canvas",i:`<p>Activa <b>Canvas</b> e incluye tu paleta, las tipografías y las decisiones de estilo en el prompt. Pide una página de muestra con un título, un párrafo, un botón y una tarjeta. Guarda la web de muestra.</p>`}],
ent:{t:"Bloque de estética",a:"Paleta con hexadecimales y uso de cada color, tipografías, estilo de botones, bordes, sombras y ambiente general."}},

{id:3,t:"Estructura y menús",obj:"Organizar las secciones y diseñar una navegación cómoda en ordenador y en móvil.",
teoria:[
 {h:"Arquitectura de la información",p:`<p>Antes de diseñar el menú, decide <b>qué secciones</b> tiene tu web y <b>en qué orden</b>. Lo más importante va primero.</p>`},
 {h:"Tipos de menú",p:`<ul><li><b>Sticky</b>: se queda fijo arriba al hacer scroll.</li><li><b>Hamburguesa</b>: en el móvil, las opciones se esconden tras un icono de tres rayas.</li><li><b>Sección activa</b>: el menú resalta la sección en la que estás.</li></ul>`},
 {h:"Describe el comportamiento",p:`<p>No basta con decir «pon un menú». Explica cómo se comporta:</p><div class="ex">«Menú fijo arriba, con el nombre a la izquierda y los enlaces a la derecha. En pantallas de menos de 768 px, menú hamburguesa.»</div>`},
 {h:"Clases y etiquetas para organizar contenidos",p:`<p>En clasificación, una <b>clase</b> es una categoría y una <b>etiqueta</b> indica la clase asignada a un ejemplo. En aprendizaje supervisado, el modelo aprende a partir de ejemplos etiquetados. Puedes usar esta distinción para revisar el menú: «Recursos» sería una clase y la ficha de descarga llevaría esa etiqueta. Hacer la prueba con un prompt no reentrena el modelo, y una puntuación de fiabilidad tampoco sustituye tu comprobación.</p>`}],
quiz:{q:"¿Qué es un menú «sticky»?",o:["Un menú que se queda fijo en la parte superior al hacer scroll.","Un menú que solo aparece en el móvil.","Un menú con colores llamativos."],ok:0},
v:[
 {t:"Menú básico",i:`<p>Define tres categorías para tus contenidos y escribe un ejemplo etiquetado de cada una. Pide a Gemini que proponga el menú y clasifique dos elementos nuevos. Comprueba en qué sección colocarías tú esos dos elementos. Guarda el orden y las etiquetas que faciliten encontrar cada recurso.</p>`},
 {t:"Menú fijo con identidad",i:`<p>Pide que el menú sea <b>sticky</b>, con el nombre o logotipo de tu web a la izquierda. Describe cómo deben verse los enlaces al pasar el ratón.</p>`},
 {t:"Versión móvil",i:`<p>Pide el <b>menú hamburguesa</b> para el móvil y que se resalte la <b>sección activa</b>. Prueba la vista móvil en Canvas.</p>`},
 {t:"Pie de página y revisión",i:`<p>Añade un pie con créditos y enlaces reales o marcados como ejemplo. Abre tu web y recorre el menú con <kbd>Tab</kbd> y <kbd>Enter</kbd>. Anota qué funcionó, qué corregiste y cómo lo comprobaste en móvil.</p>`}],
ent:{t:"Bloque de estructura y navegación",a:"Secciones en orden, comportamiento del menú en ordenador y en móvil, y contenido del pie de página."}},

{id:4,t:"Contenido y textos",obj:"Conseguir que los textos estén a la altura del diseño, sin datos inventados.",
teoria:[
 {h:"El tono manda",p:`<p>El mismo contenido puede sonar serio, cercano o divertido. Indica el tono de tu ficha y pide que lo mantenga en <b>toda</b> la web.</p>`},
 {h:"La portada (hero)",p:`<p>Es lo primero que se ve. Tiene tres piezas:</p><ul><li>Un <b>titular</b> corto y potente</li><li>Un <b>subtítulo</b> que lo explica</li><li>Un <b>botón</b> que invita a hacer algo</li></ul>`},
 {h:"Cada sección, su formato",p:`<p>No todo tiene que ser un párrafo: tarjetas, columnas, una línea de tiempo, una galería, una lista de preguntas frecuentes…</p>`},
 {h:"Verificar los datos y detectar el sesgo",p:`<p>Una propuesta puede contener cifras o fuentes inexistentes. Contrástalas con una fuente que puedas abrir. Los datos poco representativos pueden provocar <b>sesgo de datos</b>, y los estereotipos de la sociedad pueden quedar reflejados en esos datos y en los resultados. Revisa a quién representan tus ejemplos y desde qué punto de vista.</p>`}],
quiz:{q:"Gemini ha escrito en tu web una cifra muy concreta que no conocías. ¿Qué haces?",o:["La dejo: si lo dice la IA, será verdad.","La compruebo en una fuente fiable antes de usarla.","La cambio por otra cifra que suene mejor."],ok:1},
v:[
 {t:"Reescribir con tono",i:`<p>Pega los textos de tu web original y pide que los reescriba con el <b>tono</b> de tu ficha, manteniendo la información.</p>`},
 {t:"La portada",i:`<p>Pide <b>3 alternativas</b> de titular y subtítulo para la portada, más el texto del botón. Elige una y mejórala.</p>`},
 {t:"Formatos y verificación",i:`<p>Decide el formato de cada sección. Elige una afirmación que haya generado Gemini, verifica su fuente y revisa también si algún ejemplo presupone un perfil de lector o repite un estereotipo. Anota la afirmación, la fuente y el cambio que harás en la web.</p>`}],
ent:{t:"Bloque de contenido",a:"Sección por sección: textos definitivos (o instrucciones muy precisas) y formato de presentación."}},

{id:5,t:"Imágenes",obj:"Escribir prompts de imagen precisos y conseguir un estilo coherente en toda la web.",
teoria:[
 {h:"La fórmula del prompt de imagen",p:`<p><b>Sujeto + estilo + encuadre + iluminación + colores + formato</b></p><div class="ex">«Estudiantes trabajando con portátiles en una biblioteca, ilustración plana, plano general, luz cálida de tarde, tonos azul #2547D0 y coral, formato horizontal 16:9.»</div>`},
 {h:"Coherencia",p:`<p>Las imágenes de una web profesional parecen de la misma familia. Repite en todos tus prompts el mismo estilo, la misma luz y la misma paleta.</p>`},
 {h:"Texto alternativo (alt)",p:`<p>Cada imagen necesita una descripción breve para las personas que usan lector de pantalla. También ayuda a los buscadores.</p>`},
 {h:"Importante para tu prompt final",p:`<p>Tu profesor ejecutará el prompt en una <b>conversación nueva</b>, donde tus imágenes no existen. Por eso, en el prompt maestro debes <b>describir cada imagen con detalle</b>: qué se ve, dónde va, el tamaño y el texto alt.</p>`}],
quiz:{q:"¿Por qué hay que describir las imágenes con detalle en el prompt final?",o:["Porque así el prompt es más largo y saca mejor nota.","Porque el profesor lo ejecutará en un chat nuevo, donde tus imágenes no existen.","No hace falta: Gemini recuerda las imágenes de otras conversaciones."],ok:1},
v:[
 {t:"Imagen de portada",i:`<p>Genera la imagen de portada con un prompt sencillo. Observa qué decide Gemini por su cuenta.</p>`},
 {t:"Con la fórmula completa",i:`<p>Reescribe el prompt con la <b>fórmula completa</b> e incluye los colores de tu paleta. Compara el resultado con el de la versión 1.</p>`},
 {t:"La familia de imágenes",i:`<p>Genera <b>tres imágenes más</b> con un estilo coherente. Revisa detalles incorrectos, representaciones poco variadas y estereotipos. Si detectas alguno, corrige el prompt y compara la nueva propuesta. Escribe el texto alternativo de cada imagen informativa.</p>`}],
ent:{t:"Bloque de imágenes",a:"Para cada imagen: ubicación en la página, descripción detallada, estilo, formato y texto alt."}},

{id:6,t:"Detalles profesionales",obj:"Dar el acabado que diferencia una web amateur de una profesional, y fijar los requisitos técnicos.",
teoria:[
 {h:"Microinteracciones",p:`<p>Pequeños efectos que dan vida a la web: botones que cambian al pasar el ratón, tarjetas que se elevan, transiciones suaves. <b>Menos es más</b>: muchas animaciones distraen.</p>`},
 {h:"Diseño adaptable y casos de prueba",p:`<p>Pide que la web se adapte a pantallas pequeñas y pruébala en móvil y ordenador. Los datos de entrenamiento se usan para ajustar un modelo y los datos de prueba valoran su rendimiento con ejemplos nuevos. Aquí aplicarás una idea similar a la web: reserva casos nuevos para comprobarla después de diseñarla.</p>`},
 {h:"Formularios",p:`<p>Un formulario de contacto profesional comprueba los datos (por ejemplo, que el correo tenga @) y muestra mensajes claros si algo falla.</p>`},
 {h:"Requisitos técnicos",p:`<p>Si fijas cómo debe entregarse el código, el resultado es más predecible:</p><div class="ex">«Todo en un único archivo HTML, con el CSS en &lt;style&gt; y el JavaScript en &lt;script&gt;. Sin frameworks externos salvo Google Fonts. Código comentado por secciones.»</div>`}],
quiz:{q:"¿Para qué sirve pedir «un único archivo HTML con el CSS y el JS dentro»?",o:["Para que la web cargue más imágenes.","Para que el resultado se pueda abrir y probar directamente, sin archivos que falten.","Para que la IA escriba menos código."],ok:1},
v:[
 {t:"Efectos e interacción",i:`<p>Pide efectos al pasar el ratón por botones y tarjetas, y alguna animación suave al hacer scroll. Quita las que sobren.</p>`},
 {t:"Móvil y formulario",i:`<p>Pide una web adaptable y un formulario de demostración con validación local. Prueba el menú en móvil y utiliza dos correos ficticios que no aparecieran en tu prompt, uno bien formado y otro incorrecto. Anota lo que esperabas y lo que hizo la página.</p>`},
 {t:"Requisitos y límites",i:`<p>Redacta los <b>requisitos técnicos</b> y una lista de <b>«lo que no quiero»</b>. Pruébalos con Gemini para ver si los respeta.</p>`}],
ent:{t:"Bloque de interactividad y requisitos técnicos",a:"Efectos, responsive, formulario, requisitos técnicos y la lista de «lo que no quiero»."}},

{id:7,t:"El prompt maestro",master:true,obj:"Unir todo en un único prompt que funcione por sí solo en una conversación nueva.",
teoria:[
 {h:"El prompt maestro y la escalera",p:`<p>Reúne contexto, rol, tarea, formato y límites. Añade una sección de revisión que diga cómo comprobarás el resultado. Puedes organizar debajo las decisiones sobre estética, navegación, contenido e imágenes.</p>`},
 {h:"Debe funcionar solo",p:`<p>Gemini puede usar mensajes previos como contexto de una conversación. Prueba el prompt en un chat nuevo para comprobar que incluye la información que necesita por sí solo.</p>`},
 {h:"La prueba a ciegas",p:`<p>Pide a un compañero que ejecute el prompt en un chat nuevo. Dale dos recorridos para probar, por ejemplo encontrar un recurso en móvil y abrir el menú con teclado. Compara los resultados con lo que pediste para decidir qué corregir.</p>`},
 {h:"Busca contradicciones",p:`<p>Revisa que no pidas dos cosas incompatibles (por ejemplo, «estilo minimalista» y «muchas animaciones»). La IA tendría que adivinar cuál prefieres.</p>`}],
quiz:{q:"¿Dónde debes probar tu prompt maestro?",o:["En la misma conversación donde lo has preparado.","En una conversación nueva de Gemini.","No hace falta probarlo."],ok:1},
v:[
 {t:"Primer montaje",i:`<p>Pulsa <b>«Montar borrador»</b>: se juntan tus 6 entregables en la plantilla. Revísalo, pégalo en una <b>conversación nueva</b> de Gemini con Canvas y mira el resultado.</p>`,montar:true},
 {t:"Prueba a ciegas",i:`<p>Pasa tu prompt completo a un compañero para que lo ejecute en un chat nuevo de Gemini sin ver tu web. Anota qué ha salido diferente. Corrige el prompt, prueba el texto completo en otra conversación y guarda las versiones web que obtengas.</p>`},
 {t:"Versión definitiva",i:`<p>Aplica las últimas mejoras y ejecútalo una vez más en una conversación nueva. Comprueba que se pueden abrir el menú, las secciones y el formulario, y que la versión móvil funciona. Si mencionas tu HTML de partida, inclúyelo dentro del propio prompt para que el profesor pueda reproducir la prueba.</p>`}],
ent:{t:"Prompt maestro definitivo",a:"Entrega el texto exacto que tu profesor podrá ejecutar en un chat nuevo. Guarda el HTML obtenido y las imágenes que hayas utilizado para la publicación."}},

{
 id:8,t:"Publicación web",criterion:"CE1 · 1.1 · UD1. Web y publicación digital",
 obj:"Publicar la web temática que has desarrollado y comprobar que el enlace funciona para el público previsto.",
 teoria:[
  {h:"Ruta recomendada · GitHub Pages",p:`<p>Con GitHub Free puedes publicar el <code>index.html</code>, el CSS, el JavaScript y las imágenes desde un repositorio público, si el centro admite este tipo de publicación. Así puedes abrir en internet la web que preparaste en los bloques 1 a 7.</p><p><a href="https://docs.github.com/es/pages/getting-started-with-github-pages/creating-a-github-pages-site" target="_blank" rel="noopener noreferrer">Guía de GitHub Pages ↗</a></p>`},
  {h:"Ruta con la cuenta del centro · Google Sites",p:`<p>Si trabajas con Google Workspace, reconstruye en Sites la portada, el menú y las secciones con los textos, imágenes y diseño de tu HTML. Conserva el <code>index.html</code> para la entrega. Con «Insertar → Insertar» puedes añadir fragmentos de código o una página ya alojada. En «Publicar» ajusta quién puede ver el sitio y comprueba que el profesor tenga acceso.</p><p><a href="https://support.google.com/sites/answer/6372880?hl=es" target="_blank" rel="noopener noreferrer">Publicar y compartir un sitio ↗</a> · <a href="https://support.google.com/sites/answer/90569?hl=es" target="_blank" rel="noopener noreferrer">Insertar contenido ↗</a></p>`},
  {h:"Archivos y rutas",p:`<p>Conserva las carpetas y los nombres exactos de imágenes, hojas de estilo y archivos enlazados. Por ejemplo, si el HTML apunta a <code>img/portada.webp</code>, esa ruta debe existir también en el alojamiento.</p>`},
  {h:"Prueba con otra persona",p:`<p>Pide a un compañero que acceda con los permisos del público previsto. Comprueba en móvil y ordenador que se ven las imágenes y funcionan el menú y los enlaces.</p>`},
  {h:"Datos y derechos",p:`<p>Publica contenido propio o con licencia compatible y cita su procedencia. Revisa que la web y sus capturas estén libres de datos personales, claves y documentos privados.</p>`}
 ],
 quiz:{q:"¿Qué enlace demuestra que la web está publicada?",o:["La dirección que empieza por file:// en mi ordenador.","El enlace de visita que puede abrir otra persona con los permisos previstos.","La carpeta del editor donde guardé el HTML."],ok:1},
 v:[
  {t:"Preparar los archivos",i:`<ol><li>Guarda juntos el <code>index.html</code> y los archivos que utiliza. Abre esa copia y comprueba el menú, las imágenes y los créditos.</li><li>Reserva una sección para la presentación multimedia. Dentro de ella irá la infografía.</li><li>Elige la ruta de publicación con tu profesor y anota qué archivos publicarás.</li></ol>`},
  {t:"Publicar la web",i:`<ol><li><b>GitHub Pages.</b> Sube el sitio al repositorio público, con <code>index.html</code> en la raíz y las carpetas intactas. En <em>Settings → Pages</em>, elige <em>Deploy from a branch</em>, selecciona <code>main</code> y <code>/(root)</code> y guarda.</li><li><b>Google Sites.</b> Crea las secciones, coloca los textos e imágenes y pulsa «Publicar». Revisa quién tiene permiso para ver el sitio publicado.</li><li>Completa solo la ruta elegida y anota en la bitácora el enlace de visita y cómo lo comprobaste.</li></ol>`},
  {t:"Comprobar el acceso y corregir",i:`<p>Abre el enlace publicado en otro navegador o pídelo a un compañero con permisos de lector. Prueba la portada, un enlace del menú y la vista móvil. Anota qué funcionó y qué corregiste. Guarda una copia de la versión publicada para la entrega final.</p>`}
 ],
 ent:{t:"Ficha de la web publicada",a:"Indica qué plataforma usaste, el tema, el público, dos comprobaciones de funcionamiento y cualquier corrección que hayas hecho. Utiliza el enlace de visita al sitio publicado.",link:"URL de la web publicada"}
},

{
 id:9,t:"Proyecto final · Presencia digital",phase:"Paso",criterion:"CE1 · 1.1, 1.2 y 1.3 · Proyecto 1",
 obj:"Crea una presentación sobre el tema de tu web, incluye una infografía en una diapositiva y enlaza la presentación desde tu sitio publicado.",
 teoria:[
  {h:"Una presentación que puedas enseñar",p:`<p>Usa <a href="https://www.canva.com/es_es/crear/presentaciones/" target="_blank" rel="noopener noreferrer">Canva Gratis</a> o <a href="https://support.google.com/docs/answer/97447?hl=es" target="_blank" rel="noopener noreferrer">Presentaciones de Google</a>. Prepara de cinco a siete diapositivas. Incluye imágenes y un vídeo breve, una narración o una demostración que ayude a explicar tu tema. Si el mensaje depende del audio, incluye subtítulos o una transcripción.</p>`},
  {h:"Una diapositiva que explique de un vistazo",p:`<p>Dedica una diapositiva a explicar un proceso, resumir una comparación o mostrar unos datos. Usa un título claro, texto breve y buen contraste. Incluye una descripción textual y cita las fuentes de los datos o imágenes ajenas. Si usas IA, comprueba los datos y corrige lo que haga falta.</p>`},
  {h:"Un enlace desde tu web",p:`<p>Añade a la web del bloque 8 un botón o enlace «Ver presentación». Comparte con permiso de lectura y comprueba también los permisos del audio o vídeo. Indica en qué diapositiva está la infografía y pide a un compañero que haga el recorrido en móvil.</p>`}
 ],
 quiz:{q:"¿Qué debe poder hacer el profesor desde el enlace a tu web?",o:["Abrir la presentación y encontrar la infografía en una de sus diapositivas.","Ver únicamente una captura de la portada.","Leer únicamente el prompt maestro."],ok:0},
 v:[
  {t:"Crea la presentación",i:`<p>Prepara de cinco a siete diapositivas con portada, explicación y cierre. Incluye el recurso multimedia y deja un lugar para la infografía. Anota cómo has organizado la presentación y conserva el archivo o enlace de entrega.</p>`},
  {t:"Diseña e inserta la infografía",i:`<p>Elige una idea que se beneficie de una explicación visual. Incorpora la infografía a la diapositiva y revisa cómo se lee en móvil. Anota qué representa y en qué diapositiva aparece.</p>`},
  {t:"Enlaza la presentación y prueba el recorrido",i:`<p>Añade «Ver presentación» a tu web publicada. Pide a un compañero que abra el enlace desde la web, compruebe el recurso multimedia y encuentre la infografía. Anota el resultado de la prueba y guarda la versión final de la web.</p>`}
 ],
 ent:{t:"Memoria de Presencia digital",a:"Explica a quién va dirigida tu web, qué cuenta la presentación, dónde está la infografía y qué mejoraste tras las pruebas. Si usaste IA, explica qué verificaste. Entrega en Teams este PDF, el PDF del prompt maestro, la presentación con la infografía y las versiones web guardadas.",link:"URL final del proyecto publicado"}
}
];
