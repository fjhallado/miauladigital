'use strict';

const courseBlocks = [
{id:1,t:"El briefing",obj:"Pasar de «hazme una web bonita» a un encargo claro: qué web quieres, para quién y con qué tono.",
teoria:[
 {h:"Por qué «mejora mi web» no funciona",p:`<p>Cuando le das poca información, la IA rellena los huecos con lo más genérico. El resultado «está bien», pero no es tuyo.</p><div class="ex">Un prompt vago da una respuesta vaga. Si no dices nada del público ni del objetivo, la IA se los inventa.</div>`},
 {h:"Las 5 piezas de un buen prompt",p:`<ul><li><b>Rol</b>: quién quieres que sea la IA («diseñador web profesional»).</li><li><b>Contexto</b>: tema, público y objetivo.</li><li><b>Tarea</b>: qué tiene que hacer exactamente.</li><li><b>Formato</b>: cómo quieres la respuesta (lista, tabla, código…).</li><li><b>Restricciones</b>: lo que no debe hacer.</li></ul>`},
 {h:"Deja que la IA te pregunte",p:`<p>Un truco profesional consiste en pedirle a la IA que te haga preguntas <b>antes</b> de responder. Así descubres decisiones que no habías pensado.</p><div class="ex">«Antes de proponer nada, hazme 8 preguntas sobre mi web. No escribas código todavía.»</div>`},
 {h:"Tu bitácora",p:`<p>En cada versión anotarás el prompt que usaste, qué salió bien, qué falló y qué vas a cambiar. Así se ve cómo mejora tu prompt, y eso también se evalúa.</p><p>En cada versión adjuntarás la conversación de Gemini. Conserva los archivos para poder entregar las pruebas junto con tu bitácora.</p>`}],
quiz:{q:"¿Qué le falta al prompt «Mejora mi página web»?",o:["Nada: es corto y claro.","Contexto, objetivo, público y formato de la respuesta.","Escribirlo en mayúsculas para que la IA lo tome en serio."],ok:1},
v:[
 {t:"Prompt libre",i:`<p>Abre una <b>conversación nueva</b> en Gemini. Pega el HTML de tu web básica tras quitar nombres, correos reales y otros datos personales. Pide a Gemini que la mejore con un prompt breve, sin instrucciones de diseño.</p><p>Observa qué hace: ¿te ha preguntado algo?, ¿ha entendido de qué va tu web?</p>`},
 {t:"Rol, contexto y preguntas",i:`<p>En una conversación nueva, escribe un prompt que incluya <b>rol</b> (diseñador web profesional), <b>contexto</b> (tema de tu web y a quién va dirigida) y una orden clara: que te haga al menos 8 preguntas y que <b>no escriba código todavía</b>.</p>`},
 {t:"La ficha del proyecto",i:`<p>Responde a sus preguntas. Después pídele que redacte la <b>ficha del proyecto</b> con este formato fijo: Tema · Objetivo · Público · Tono · Secciones · Estilo deseado.</p><p>Corrige lo que no te convenza hasta que la ficha te represente.</p>`}],
ent:{t:"Ficha del proyecto",a:"Pega aquí la ficha definitiva (tema, objetivo, público, tono, secciones y estilo). Será la sección PROYECTO de tu prompt maestro."}},

{id:2,t:"Identidad visual",obj:"Definir colores, tipografías y estilo con datos concretos en vez de adjetivos.",
teoria:[
 {h:"Habla el idioma del diseño",p:`<p>«Bonito» y «moderno» significan cosas distintas para cada persona. Da <b>valores exactos</b>:</p><ul><li>Colores en hexadecimal: <code>#1B1B1B</code></li><li>Tipografías de Google Fonts por su nombre</li><li>Tamaños, bordes y sombras</li></ul>`},
 {h:"Usa referencias",p:`<p>Puedes describir un estilo comparándolo con algo conocido: «limpio como la web de un museo», «estilo revista de viajes», «aire de videojuego retro de 8 bits».</p>`},
 {h:"Restricciones negativas",p:`<p>Decir lo que <b>no</b> quieres ahorra muchas vueltas.</p><div class="ex">«No uses más de 3 colores. Nada de degradados. Sin fondos con imágenes.»</div>`},
 {h:"Compara antes de elegir",p:`<p>Pide <b>varias propuestas distintas</b> y compáralas. Elegir entre tres te ayuda a saber qué te gusta mucho mejor que aceptar la primera.</p>`}],
quiz:{q:"¿Qué instrucción es más precisa?",o:["Pon colores bonitos y modernos.","Fondo #F7F7F2, texto #1B1B1B y color de acento #E4572E en botones y enlaces.","Elige los colores que quieras."],ok:1},
v:[
 {t:"Tres propuestas",i:`<p>Pega tu ficha del proyecto y pide a Gemini <b>tres propuestas de estilo claramente diferentes</b>. Cada una debe incluir una paleta en hexadecimal (y para qué sirve cada color), dos tipografías de Google Fonts y una descripción del ambiente.</p>`},
 {t:"Refinar la elegida",i:`<p>Elige una propuesta y pide <b>al menos 3 cambios concretos</b> (contraste, color de acento, tipografía de títulos…). Incluye al menos <b>una restricción negativa</b>.</p>`},
 {t:"Muestra en Canvas",i:`<p>Activa <b>Canvas</b> y pide una página de muestra que tenga <b>solo</b> esa estética: un título, un párrafo, un botón y una tarjeta. Ajústala hasta que te guste de verdad.</p>`}],
ent:{t:"Bloque de estética",a:"Paleta con hexadecimales y uso de cada color, tipografías, estilo de botones, bordes, sombras y ambiente general."}},

{id:3,t:"Estructura y menús",obj:"Organizar las secciones y diseñar una navegación cómoda en ordenador y en móvil.",
teoria:[
 {h:"Arquitectura de la información",p:`<p>Antes de diseñar el menú, decide <b>qué secciones</b> tiene tu web y <b>en qué orden</b>. Lo más importante va primero.</p>`},
 {h:"Tipos de menú",p:`<ul><li><b>Sticky</b>: se queda fijo arriba al hacer scroll.</li><li><b>Hamburguesa</b>: en el móvil, las opciones se esconden tras un icono de tres rayas.</li><li><b>Sección activa</b>: el menú resalta la sección en la que estás.</li></ul>`},
 {h:"Describe el comportamiento",p:`<p>No basta con decir «pon un menú». Explica cómo se comporta:</p><div class="ex">«Menú fijo arriba, con el nombre a la izquierda y los enlaces a la derecha. En pantallas de menos de 768 px, menú hamburguesa.»</div>`},
 {h:"Accesibilidad básica",p:`<p>Una web profesional se usa bien para todo el mundo: buen contraste, textos legibles y menús que funcionan con el teclado. Puedes pedirle a la IA que revise estos aspectos.</p>`}],
quiz:{q:"¿Qué es un menú «sticky»?",o:["Un menú que se queda fijo en la parte superior al hacer scroll.","Un menú que solo aparece en el móvil.","Un menú con colores llamativos."],ok:0},
v:[
 {t:"Menú básico",i:`<p>Con tu ficha y tu bloque de estética, pide una cabecera con un menú simple que enlace a todas tus secciones.</p>`},
 {t:"Menú fijo con identidad",i:`<p>Pide que el menú sea <b>sticky</b>, con el nombre o logotipo de tu web a la izquierda. Describe cómo deben verse los enlaces al pasar el ratón.</p>`},
 {t:"Versión móvil",i:`<p>Pide el <b>menú hamburguesa</b> para el móvil y que se resalte la <b>sección activa</b>. Prueba la vista móvil en Canvas.</p>`},
 {t:"Pie de página y revisión",i:`<p>Añade un pie de página (contacto, redes, copyright). Después pide a Gemini que revise la <b>accesibilidad</b> de tu menú y aplica sus sugerencias.</p>`}],
ent:{t:"Bloque de estructura y navegación",a:"Secciones en orden, comportamiento del menú en ordenador y en móvil, y contenido del pie de página."}},

{id:4,t:"Contenido y textos",obj:"Conseguir que los textos estén a la altura del diseño, sin datos inventados.",
teoria:[
 {h:"El tono manda",p:`<p>El mismo contenido puede sonar serio, cercano o divertido. Indica el tono de tu ficha y pide que lo mantenga en <b>toda</b> la web.</p>`},
 {h:"La portada (hero)",p:`<p>Es lo primero que se ve. Tiene tres piezas:</p><ul><li>Un <b>titular</b> corto y potente</li><li>Un <b>subtítulo</b> que lo explica</li><li>Un <b>botón</b> que invita a hacer algo</li></ul>`},
 {h:"Cada sección, su formato",p:`<p>No todo tiene que ser un párrafo: tarjetas, columnas, una línea de tiempo, una galería, una lista de preguntas frecuentes…</p>`},
 {h:"Cuidado: la IA se inventa cosas",p:`<p>A veces la IA escribe datos, fechas o cifras <b>falsos</b> con total seguridad. Esto se llama <b>alucinación</b>. Comprueba todo dato concreto en una fuente fiable.</p>`}],
quiz:{q:"Gemini ha escrito en tu web una cifra muy concreta que no conocías. ¿Qué haces?",o:["La dejo: si lo dice la IA, será verdad.","La compruebo en una fuente fiable antes de usarla.","La cambio por otra cifra que suene mejor."],ok:1},
v:[
 {t:"Reescribir con tono",i:`<p>Pega los textos de tu web original y pide que los reescriba con el <b>tono</b> de tu ficha, manteniendo la información.</p>`},
 {t:"La portada",i:`<p>Pide <b>3 alternativas</b> de titular y subtítulo para la portada, más el texto del botón. Elige una y mejórala.</p>`},
 {t:"Formatos y verificación",i:`<p>Decide con Gemini el formato de cada sección. Después <b>revisa los datos</b> y anota en la bitácora qué tuviste que corregir.</p>`}],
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
 {t:"La familia de imágenes",i:`<p>Genera <b>3 imágenes más</b> para tus secciones con un estilo coherente. Para cada una, redacta su descripción y su texto alt.</p>`}],
ent:{t:"Bloque de imágenes",a:"Para cada imagen: ubicación en la página, descripción detallada, estilo, formato y texto alt."}},

{id:6,t:"Detalles profesionales",obj:"Dar el acabado que diferencia una web amateur de una profesional, y fijar los requisitos técnicos.",
teoria:[
 {h:"Microinteracciones",p:`<p>Pequeños efectos que dan vida a la web: botones que cambian al pasar el ratón, tarjetas que se elevan, transiciones suaves. <b>Menos es más</b>: muchas animaciones distraen.</p>`},
 {h:"Responsive",p:`<p>Muchas visitas se hacen desde el móvil. Pide que la web se adapte a pantallas pequeñas y comprueba la vista móvil en Canvas.</p>`},
 {h:"Formularios",p:`<p>Un formulario de contacto profesional comprueba los datos (por ejemplo, que el correo tenga @) y muestra mensajes claros si algo falla.</p>`},
 {h:"Requisitos técnicos",p:`<p>Si fijas cómo debe entregarse el código, el resultado es más predecible:</p><div class="ex">«Todo en un único archivo HTML, con el CSS en &lt;style&gt; y el JavaScript en &lt;script&gt;. Sin frameworks externos salvo Google Fonts. Código comentado por secciones.»</div>`}],
quiz:{q:"¿Para qué sirve pedir «un único archivo HTML con el CSS y el JS dentro»?",o:["Para que la web cargue más imágenes.","Para que el resultado se pueda abrir y probar directamente, sin archivos que falten.","Para que la IA escriba menos código."],ok:1},
v:[
 {t:"Efectos e interacción",i:`<p>Pide efectos al pasar el ratón por botones y tarjetas, y alguna animación suave al hacer scroll. Quita las que sobren.</p>`},
 {t:"Móvil y formulario",i:`<p>Pide que la web sea <b>responsive</b> y añade un <b>formulario de contacto de demostración</b> con validación local, sin enviar los datos. Prueba entradas válidas e incorrectas en Canvas con datos ficticios.</p>`},
 {t:"Requisitos y límites",i:`<p>Redacta los <b>requisitos técnicos</b> y una lista de <b>«lo que no quiero»</b>. Pruébalos con Gemini para ver si los respeta.</p>`}],
ent:{t:"Bloque de interactividad y requisitos técnicos",a:"Efectos, responsive, formulario, requisitos técnicos y la lista de «lo que no quiero»."}},

{id:7,t:"El prompt maestro",obj:"Unir todo en un único prompt que funcione por sí solo en una conversación nueva.",
teoria:[
 {h:"Un prompt con secciones",p:`<p>Un prompt largo se lee mejor con títulos: ROL, PROYECTO, ESTÉTICA, ESTRUCTURA, CONTENIDO, IMÁGENES, INTERACTIVIDAD, REQUISITOS TÉCNICOS y LO QUE NO QUIERO.</p>`},
 {h:"Debe funcionar solo",p:`<p>En la conversación donde has trabajado, Gemini «recuerda» todo y tu prompt parece mejor de lo que es. Pruébalo <b>siempre en una conversación nueva</b>.</p>`},
 {h:"La prueba a ciegas",p:`<p>Un compañero ejecuta tu prompt sin haber visto tu web. Si lo que sale no es lo que imaginabas, falta información en el prompt.</p>`},
 {h:"Busca contradicciones",p:`<p>Revisa que no pidas dos cosas incompatibles (por ejemplo, «estilo minimalista» y «muchas animaciones»). La IA tendría que adivinar cuál prefieres.</p>`}],
quiz:{q:"¿Dónde debes probar tu prompt maestro?",o:["En la misma conversación donde lo has preparado.","En una conversación nueva de Gemini.","No hace falta probarlo."],ok:1},
v:[
 {t:"Primer montaje",i:`<p>Pulsa <b>«Montar borrador»</b>: se juntan tus 6 entregables en la plantilla. Revísalo, pégalo en una <b>conversación nueva</b> de Gemini con Canvas y mira el resultado.</p>`,montar:true},
 {t:"Prueba a ciegas",i:`<p>Pasa tu prompt a un compañero. Que lo ejecute él en su Gemini, sin ver tu web, y te cuente qué ha salido diferente. Corrige tu prompt y sube la conversación de esa prueba.</p>`},
 {t:"Versión definitiva",i:`<p>Aplica las últimas mejoras y ejecútalo una vez más en una conversación nueva. Comprueba que se pueden abrir el menú, las secciones y el formulario, y que la versión móvil funciona. Si mencionas tu HTML de partida, inclúyelo dentro del propio prompt para que el profesor pueda reproducir la prueba.</p>`}],
ent:{t:"Prompt maestro definitivo",a:"Este es el prompt que entregarás. Tu profesor lo ejecutará tal cual, sin nada más."}}
];
