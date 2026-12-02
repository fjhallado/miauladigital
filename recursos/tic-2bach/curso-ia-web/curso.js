'use strict';

(() => {
  const root = document.getElementById('curso');
  const lesson = document.getElementById('lesson');
  const tabs = document.getElementById('block-tabs');
  const steps = document.getElementById('block-steps');
  const progress = root.querySelector('.progress-bar');
  const api = window.MAD_CONTROL;
  const total = courseBlocks.length;
  const fields = {prompt: 'Prompt exacto utilizado', bien: '¿Qué ha salido bien?', falla: '¿Qué falla o falta?', cambio: '¿Qué cambiarás en la siguiente versión?'};
  const extensions = ['pdf', 'docx', 'txt', 'md', 'html', 'htm', 'png', 'jpg', 'jpeg'];
  const practiceExtensions = [...extensions, 'pptx', 'odp', 'webp', 'mp4', 'webm'];
  const previousFinalBlocks = [
    {id: 9, t: 'Presentación multimedia', v: ['Guion y storyboard', 'Montaje multimedia', 'Ensayo y publicación'],
      ent: {t: 'Ficha de la presentación multimedia'}},
    {id: 10, t: 'Infografía', v: ['Seleccionar y verificar', 'Diseñar y comparar', 'Integrar y comprobar'],
      ent: {t: 'Ficha de la infografía'}},
    {id: 11, t: 'Presencia digital', v: ['Conectar los materiales', 'Probar con un lector', 'Defender y entregar'],
      ent: {t: 'Memoria de Presencia digital'}}
  ];
  const state = readProgress();
  let teacherBlocks = {};
  let accessReady = !api?.remote;
  let accessError = false;
  let active = -1;

  function blankBlock(block) {
    return {theory: false, versions: block.v.map(() => ({})), deliverable: '',
      webUrl: '', complete: false, resetVersion: 0, previouslyCompleted: false};
  }

  function combinePreviousFinalBlocks(saved) {
    const previousBlocks = saved.slice(8, 11);
    const [presentation, infographic, finalProject] = previousBlocks;
    // Recupera el registro anterior que documentaba el resultado de cada paso.
    const versions = [presentation?.versions?.[1], infographic?.versions?.[2], finalProject?.versions?.[1]];
    return {
      ...finalProject, versions, previousBlocks,
      theory: presentation?.theory || versions.some(version => version?.evidence),
      complete: finalProject?.complete && versions.every(version => version?.evidence),
      resetVersion: presentation?.resetVersion, archive: undefined
    };
  }

  function readProgress() {
    let saved;
    try {
      saved = JSON.parse(localStorage.getItem(root.dataset.studyKey));
    } catch {
      document.getElementById('storage-warning').hidden = false;
    }
    return courseBlocks.map((block, index) => {
      const current = block.phase && Array.isArray(saved) && saved.length > total ?
        combinePreviousFinalBlocks(saved) : saved?.[index];
      return {
        ...blankBlock(block),
        theory: current?.theory === true,
        versions: block.v.map((_, version) => current?.versions?.[version] ?? {}),
        deliverable: current?.deliverable ?? '',
        deliverableDraft: current?.deliverableDraft,
        webUrl: current?.webUrl ?? '',
        webUrlDraft: current?.webUrlDraft,
        complete: current?.complete === true,
        previouslyCompleted: current?.previouslyCompleted === true,
        resetVersion: Number.isSafeInteger(current?.resetVersion) ? current.resetVersion : 0,
        archive: current?.archive,
        previousBlocks: current?.previousBlocks
      };
    });
  }

  function save() {
    try {
      localStorage.setItem(root.dataset.studyKey, JSON.stringify(state));
    } catch {
      document.getElementById('storage-warning').hidden = false;
    }
  }

  const escape = value => String(value ?? '').replace(/[&<>"']/g, char =>
    ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[char]));
  const teacherBlock = index => teacherBlocks[courseBlocks[index]?.id];
  const resetAvailable = index => (teacherBlock(index)?.reset || 0) > state[index].resetVersion;
  const isOpen = index => accessReady && index >= 0 && index < total && !teacherBlock(index)?.closed &&
    (state[index].complete || state[index].previouslyCompleted || teacherBlock(index)?.open === true ||
      state.slice(0, index).every(block => block.complete || block.previouslyCompleted));
  const number = index => String(index + 1).padStart(2, '0');
  const stepLabel = (block, index) => (block.phase || 'Versión') + ' ' + (index + 1);
  const entryFields = block => block.criterion ? {...fields, prompt: 'Prompt utilizado o pasos realizados'} : fields;
  const criterion = block => block.criterion || 'CE1 · 1.1 · UD1. Web y publicación digital';
  const criterionFooter = block => `<footer class="course-criterion">Criterio trabajado · ${criterion(block)}</footer>`;
  const savedDeliverable = block => block.deliverable || block.archive?.deliverable || '';
  const externalUrl = value => {
    try {
      const url = new URL(value);
      if (['https:', 'http:'].includes(url.protocol)) return url.href;
    } catch {
      // Solo se incorpora al PDF un enlace de publicación válido.
    }
    return '';
  };

  function renderNavigation() {
    const finished = state.filter(block => block.complete).length;
    document.getElementById('progress-copy').textContent = finished + ' de ' + total + ' bloques completados';
    progress.setAttribute('aria-valuenow', finished);
    progress.setAttribute('aria-valuemax', total);
    document.getElementById('progress-fill').style.width = 100 * finished / total + '%';

    for (const [menu, side] of [[tabs, false], [steps, true]]) {
      menu.innerHTML = courseBlocks.map((block, index) => {
        const open = isOpen(index);
        const status = !open ? '🔒' : state[index].complete ? '✓' : '○';
        const label = !open ? 'bloqueado' : resetAvailable(index) ? 'nuevo intento disponible' :
          state[index].complete ? 'completado' : 'disponible';
        return `<button type="button" data-block="${index}" aria-controls="lesson" aria-label="Bloque ${index + 1}, ${block.t}, ${label}"
          ${index === active ? 'class="active" aria-current="step"' : ''} ${open ? '' : 'disabled'}>
          <b>${number(index)}</b> ${block.t}${side ? `<span aria-hidden="true">${status}</span>` : ''}</button>`;
      }).join('');
    }
    const navigation = tabs.parentElement;
    const selected = tabs.querySelector('[aria-current="step"]')?.getBoundingClientRect();
    if (!selected) return;
    const viewport = navigation.getBoundingClientRect();
    navigation.scrollLeft += Math.min(0, selected.left - viewport.left - 10) +
      Math.max(0, selected.right - viewport.right + 10);
  }

  function theory(block, current) {
    return `<h3>Teoría</h3>
      <div class="two-col">${block.teoria.map(card => `<article class="white-card"><h4>${card.h}</h4>${card.p}</article>`).join('')}</div>
      ${current.theory ? '<p class="course-confirmed">✓ Teoría comprobada</p>' : `
      <form data-form="theory">
        <fieldset class="course-check">
          <legend>${block.quiz.q}</legend>
          ${block.quiz.o.map((option, index) => `<label><input required type="radio" name="answer" value="${index}">${option}</label>`).join('')}
          <button type="submit" class="primary">Comprobar y desbloquear la tarea</button>
          <p class="course-message" role="status"></p>
        </fieldset>
      </form>`}`;
  }

  function versionForm(block, index, draft) {
    const version = block.v[index];
    const formats = block.criterion ? practiceExtensions : extensions;
    return `<article class="course-version">
      <h4 id="version-title" tabindex="-1">${stepLabel(block, index)} · ${version.t}</h4>
      <h5>Qué tienes que hacer</h5>
      ${version.i}
      <h5>Qué tienes que registrar</h5>
      <p>${block.criterion ? 'Escribe los pasos que seguiste o el prompt si usaste IA.' : 'Pega el prompt que usaste en esta versión.'}
        Anota en la bitácora qué salió bien, qué faltó y qué cambiarás. Adjunta la evidencia y pulsa «Registrar ${stepLabel(block, index).toLowerCase()}» para continuar.</p>
      <form class="course-form" data-form="version" data-version="${index}">
        ${version.montar ? '<button type="button" class="ghost" id="build-draft">Montar borrador con mis bloques</button>' : ''}
        ${Object.entries(entryFields(block)).map(([field, label]) =>
          `<label for="${field}">${label}<textarea id="${field}" name="${field}" data-field="${field}" required>${escape(draft[field])}</textarea></label>`).join('')}
        <label for="evidence">${block.phase ? 'Evidencia de este paso' : block.criterion ? 'Archivo de evidencia de esta versión' : 'Conversación de Gemini'}
          <input type="file" id="evidence" name="evidence" accept="${formats.map(ext => '.' + ext).join(',')}" required>
        </label>
        ${block.criterion ? '<p>Si usaste IA, registra el prompt y explica qué verificaste.</p>' : `<details class="course-help">
          <summary>Cómo guardar la conversación</summary>
          <ol><li>Abre la conversación en Gemini y pulsa <kbd>Ctrl</kbd> + <kbd>P</kbd> (o <kbd>⌘</kbd> + <kbd>P</kbd> en Mac).</li>
          <li>Selecciona «Guardar como PDF» y pon un nombre que identifique el bloque y la versión.</li>
          <li>Selecciona el archivo en este formulario y pulsa «Registrar versión».</li></ol>
          <small>También puedes adjuntar un documento de Word, texto o una captura. Usa datos ficticios y evita incluir información personal.</small>
        </details>`}
        <button type="submit" class="primary">Registrar ${stepLabel(block, index).toLowerCase()}</button>
        <p class="course-message" role="status"></p>
      </form>
    </article>`;
  }

  function deliverableForm(block, current) {
    const final = active === total - 1;
    const label = current.complete ? 'Guardar cambios' : final ? 'Finalizar el proyecto' : block.master ?
      'Guardar prompt maestro y continuar' : 'Guardar y desbloquear el siguiente bloque';
    return `<form class="course-form" data-form="deliverable">
      <label id="deliverable-label" for="deliverable">${block.ent.t}
        <textarea id="deliverable" name="deliverable" data-field="deliverable" required>${escape(current.deliverableDraft ?? current.deliverable)}</textarea>
      </label>
      ${block.ent.link ? `<label for="publication-url">${block.ent.link}
        <input type="url" id="publication-url" name="webUrl" data-field="webUrl" placeholder="https://…" required
          value="${escape(current.webUrlDraft ?? (current.webUrl || (final ? state.find(block => block.webUrl)?.webUrl : '')))}">
      </label>` : ''}
      <p>${block.ent.a}</p>
      <button type="submit" class="primary">${label}</button>
      <p class="course-message" role="status"></p>
    </form>`;
  }

  function pdfPanel(index, previous = false) {
    const final = courseBlocks[index].phase;
    const label = previous ? 'Descargar PDF · Bloque ' + number(index) : final ? 'Descargar PDF de la tarea final' : 'Descargar PDF del bloque';
    const hint = previous ? 'Ya puedes entregar el bloque anterior en Teams.' :
      final ? 'Un solo PDF con los tres pasos de la tarea y la memoria cuando la hayas guardado.' :
        'Este PDF es la entrega para Teams. Incluye la bitácora de las versiones y el entregable cuando lo hayas guardado.';
    return `<div class="course-pdf">
      <button type="button" class="${previous ? 'ghost' : 'primary'}" data-download-block="${index}">${label}</button>
      <p>${hint}</p><p class="course-pdf-status" role="status"></p>
    </div>`;
  }

  function task(block, current) {
    const pending = current.versions.findIndex(version => !version.evidence);
    const locked = '<p class="course-locked">🔒 Responde la pregunta de teoría para empezar la tarea.</p>';
    if (!current.theory && !block.phase) return locked;
    const list = current.versions.map((version, index) => {
      const label = stepLabel(block, index) + (block.phase ? ' · ' + block.v[index].t : '');
      if (!current.theory) return `<li>${label}</li>`;
      if (version.evidence) {
        return `<li class="course-evidence">✓ ${label} registrada · ${escape(version.evidence.name)}</li>`;
      }
      return `<li>${label} · ${index === pending ? 'En curso' : '🔒 Bloqueada'}</li>`;
    }).join('');

    return `<ol class="course-versions">${list}</ol>${!current.theory ? locked : pending < 0 ? pdfPanel(active) + deliverableForm(block, current) :
      versionForm(block, pending, current.versions[pending])}`;
  }

  function render(focusId) {
    renderNavigation();
    const block = courseBlocks[active];
    if (!isOpen(active)) {
      const notice = accessReady ? block ? 'Este bloque está cerrado por el profesor.' :
        'Cuando se abra un bloque, aparecerá disponible en el menú.' :
        accessError ? 'No se ha podido comprobar el acceso. Vuelve a intentarlo en unos segundos.' :
          'Comprobando el acceso a los bloques…';
      lesson.innerHTML = `<h2 id="block-title" tabindex="-1">${block?.t ?? 'Bloques del proyecto'}</h2>
        <p class="course-locked" role="status">${accessReady ? '🔒 ' : ''}${notice}</p>`;
      document.getElementById(focusId)?.focus();
      return;
    }
    const current = state[active];
    const published = externalUrl(current.webUrl);
    const example = visualExample(block);
    lesson.innerHTML = `<div class="section-number">Bloque ${number(active)} / ${String(total).padStart(2, '0')}</div>
      <h2 id="block-title" tabindex="-1">${block.t}</h2><p class="lead">${block.obj}</p>
      <div id="course-teacher-notice"></div>
      ${active > 0 && isOpen(active - 1) && state[active - 1].complete ? pdfPanel(active - 1, true) : ''}
      ${block.phase ? example : ''}
      <section aria-label="Teoría del bloque">${theory(block, current)}${criterionFooter(block)}</section>
      ${block.phase ? '' : example}
      <section class="course-task" aria-labelledby="task-title">
        <h3 id="task-title">${block.phase ? 'Tarea final · Tres pasos, una entrega' : 'Tarea y bitácora'}</h3>${task(block, current)}
        ${criterionFooter(block)}
      </section>
      ${block.master && current.complete ? `<section class="course-result">
        <h3>Prompt maestro listo para entregar</h3>
        <p>Identifica tus archivos con tu nombre al entregarlos en Teams.</p>
        <pre id="master-prompt">${escape(current.deliverable)}</pre>
        <div class="course-exports">
          <button type="button" class="primary" id="download-prompt">Descargar prompt maestro</button>
          <button type="button" class="ghost" id="copy-prompt">Copiar prompt</button>
        </div><p role="status" id="copy-status"></p>${criterionFooter(block)}
      </section>` : ''}
      ${active === total - 1 && current.complete ? `<section class="course-result">
        <h3 id="finished-project" tabindex="-1">Proyecto listo para entregar</h3>
        <p>Entrega en Teams el PDF de este bloque, el prompt maestro en TXT y la presentación con la infografía incluida.</p>
        ${published ? `<p><a href="${escape(published)}" target="_blank" rel="noopener noreferrer">Abrir el proyecto publicado ↗</a></p>` : ''}
        <div class="course-exports">
          <button type="button" class="ghost" id="download-project-prompt">Descargar prompt maestro</button>
        </div>${criterionFooter(block)}
      </section>` : ''}`;
    renderTeacherNotice();
    document.getElementById(focusId)?.focus();
  }

  function visualExample(block) {
    const example = document.getElementById('course-example-' + block.id);
    if (!example) return '';
    return `<section class="course-example" aria-label="Ejemplo visual">
      <h3>Ejemplo visual · Mi Aula Digital</h3>${example.innerHTML}${criterionFooter(block)}
    </section>`;
  }

  function select(index, scroll = false) {
    if (index !== -1 && !isOpen(index) && !teacherBlock(index)?.closed) return;
    active = index;
    if (index !== -1) history.replaceState(null, '', '#bloque-' + (index + 1));
    render(scroll ? 'block-title' : undefined);
    if (scroll) lesson.scrollIntoView({block: 'start'});
  }

  function latestBlock() {
    const next = state.findIndex((block, index) => !block.complete && isOpen(index));
    return next === -1 ? state.findLastIndex((_, index) => isOpen(index)) : next;
  }

  function followHash() {
    if (!accessReady) {
      render();
      return;
    }
    const match = /^#bloque-(\d+)$/.exec(location.hash);
    const requested = match ? Number(match[1]) : 0;
    const index = requested === 10 || requested === 11 ? total - 1 : match ? requested - 1 : latestBlock();
    if (location.hash === '#entrega' || location.hash === '#curso') {
      active = latestBlock();
      render();
    } else {
      select(isOpen(index) || teacherBlock(index)?.closed ? index : latestBlock(), Boolean(match));
    }
  }

  function masterDraft() {
    const sections = ['PROYECTO', 'ESTÉTICA', 'ESTRUCTURA Y NAVEGACIÓN', 'CONTENIDO', 'IMÁGENES', 'INTERACTIVIDAD Y REQUISITOS TÉCNICOS'];
    return ['## ROL\nActúa como diseñador y desarrollador web.',
      ...sections.map((title, index) => '## ' + title + '\n' + savedDeliverable(state[index])),
      '## TAREA Y FORMATO\nEntrega el archivo index.html completo, con el CSS y el JavaScript necesarios.',
      '## RESTRICCIONES\n[Resume los límites acordados y elimina esta instrucción.]',
      '## REVISIÓN\nComprueba las afirmaciones que puedan verificarse. Marca las que necesiten una fuente y señala posibles estereotipos. Prueba los enlaces, la navegación con teclado y la vista móvil con ejemplos que no aparezcan en este encargo.',
      '## HTML DE PARTIDA\n[Si tu encargo hace referencia a tu página anterior, incluye aquí el HTML necesario sin datos personales. Si no hace falta, elimina este apartado.]'
    ].join('\n\n');
  }

  function blockDossier(block, current) {
      const versions = block.v.map((version, step) => {
        const draft = current.versions?.[step] || {};
        return [`${stepLabel(block, step)} · ${version.t}`,
          draft.evidence ? 'Evidencia registrada: ' + draft.evidence.name : 'Evidencia pendiente',
          ...Object.entries(entryFields(block)).map(([field, label]) => label + '\n' + (draft[field] ?? ''))].join('\n');
      });
      return ['BLOQUE ' + block.id + ' · ' + block.t, ...versions,
        block.ent.t + '\n' + (current.deliverable ?? ''),
        ...(current.webUrl ? ['Web publicada\n' + current.webUrl] : []),
        ...(current.deliverableDraft !== undefined ? ['Borrador del entregable\n' + current.deliverableDraft] : [])].join('\n\n');
  }

  function dossier() {
    return courseBlocks.map((block, index) => blockDossier(block, state[index]))
      .concat(previousFinalDossier(state[total - 1])).filter(Boolean).join('\n\n' + '─'.repeat(28) + '\n\n');
  }

  function previousFinalDossier(current) {
    if (!current.previousBlocks) return '';
    const sections = previousFinalBlocks.flatMap((block, index) => {
      const saved = current.previousBlocks[index];
      if (!saved) return [];
      const renderBlock = {...block, criterion: true, v: block.v.map(t => ({t}))};
      return [blockDossier(renderBlock, saved),
        ...(saved.archive ? ['Intento archivado\n' + blockDossier(renderBlock, saved.archive)] : [])];
    });
    return ['BITÁCORAS ANTERIORES A LA UNIÓN DE LAS TAREAS', ...sections].join('\n\n');
  }

  function downloadBlob(name, content) {
    const url = URL.createObjectURL(content);
    const link = document.createElement('a');
    link.href = url;
    link.download = name;
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function download(name, content) {
    downloadBlob(name, new Blob([content], {type: 'text/plain;charset=utf-8'}));
  }

  async function downloadBlock(button) {
    const index = Number(button.dataset.downloadBlock);
    const block = courseBlocks[index];
    const current = state[index];
    if (!isOpen(index) || !current.versions.every(version => version.evidence)) return;
    const status = button.closest('.course-pdf').querySelector('[role="status"]');
    status.textContent = 'Preparando el PDF…';
    button.disabled = true;
    const draft = current.deliverableDraft?.trim();
    const deliverable = draft || current.deliverable;
    try {
      const pdf = await createCourseBlockPdf({
        number: number(index),
        title: block.t,
        criterion: criterion(block),
        practice: !!block.criterion,
        phase: block.phase,
        versions: block.v.map((version, step) => {
          const entry = current.versions[step];
          return {
            title: version.t,
            file: entry.evidence.name,
            fields: Object.entries(entryFields(block)).map(([field, label]) => [label, entry[field] || '—'])
          };
        }),
        deliverable: deliverable ? {
          title: (draft ? 'Borrador · ' : 'Entregable · ') + block.ent.t,
          text: deliverable,
          link: externalUrl(current.webUrlDraft ?? current.webUrl)
        } : null
      });
      if (!isOpen(index) || current !== state[index]) return;
      downloadBlob('TIC-web-IA-bloque-' + number(index) + '.pdf', pdf);
      status.textContent = 'PDF listo para entregar en Teams.';
    } catch {
      status.textContent = 'No se pudo generar el PDF. Vuelve a intentarlo.';
    } finally {
      button.disabled = false;
    }
  }

  function renderTeacherNotice() {
    const notice = document.getElementById('course-teacher-notice');
    if (!notice) return;
    notice.innerHTML = `${teacherBlock(active)?.open ? '<p class="course-confirmed">Bloque desbloqueado por el profesor.</p>' : ''}
      ${resetAvailable(active) ? `<div class="course-pdf">
        <p>Tu profesor ha autorizado un nuevo intento. Puedes archivar lo que llevas hecho y empezar este bloque de nuevo.</p>
        <button type="button" class="ghost" id="course-restart">Archivar y reiniciar este bloque</button>
      </div>` : ''}
      ${state[active].archive ? '<p><button type="button" class="ghost" id="course-archive">Descargar intento anterior (TXT)</button></p>' : ''}
      ${state[active].previousBlocks ? '<p><button type="button" class="ghost" id="course-previous-final">Descargar bitácoras anteriores (TXT)</button></p>' : ''}`;
  }

  function restartBlock() {
    if (!resetAvailable(active) || !confirm('¿Archivar lo que has hecho y comenzar de nuevo este bloque?')) return;
    archiveAttempt(active, teacherBlock(active).reset);
    save();
    render('block-title');
  }

  function archiveAttempt(index, resetVersion) {
    const previous = state[index];
    const {archive, previousBlocks, ...attempt} = previous;
    const hasWork = previous.theory || previous.deliverable || previous.deliverableDraft || previous.webUrl || previous.webUrlDraft ||
      previous.versions.some(version => Object.keys(version).length);
    state[index] = {...blankBlock(courseBlocks[index]), resetVersion,
      previouslyCompleted: previous.complete || previous.previouslyCompleted, archive: hasWork ? attempt : archive, previousBlocks};
  }

  lesson.addEventListener('input', event => {
    const input = event.target;
    const field = input.dataset.field;
    if (!field || !isOpen(active)) return;
    const current = state[active];
    if (field === 'deliverable') current.deliverableDraft = input.value;
    else if (field === 'webUrl') current.webUrlDraft = input.value;
    else current.versions[Number(input.form.dataset.version)][field] = input.value;
    save();
  });

  lesson.addEventListener('submit', event => {
    event.preventDefault();
    if (!isOpen(active)) return;
    const form = event.target;
    const message = form.querySelector('[role="status"]');
    const current = state[active];
    const block = courseBlocks[active];
    const data = new FormData(form);

    switch (form.dataset.form) {
      case 'theory':
        if (data.get('answer') === null || Number(data.get('answer')) !== courseBlocks[active].quiz.ok) {
          message.textContent = 'Repasa la teoría y vuelve a intentarlo.';
          return;
        }
        current.theory = true;
        save();
        render('version-title');
        break;
      case 'version': {
        const index = Number(form.dataset.version);
        if (!current.theory || index !== current.versions.findIndex(version => !version.evidence)) return;
        const entries = Object.keys(entryFields(block)).map(field => [field, data.get(field).trim()]);
        if (entries.some(([, value]) => !value)) {
          message.textContent = block.criterion ? 'Completa el registro y las tres preguntas de la bitácora.' :
            'Completa el prompt y las tres preguntas de la bitácora.';
          return;
        }
        const file = data.get('evidence');
        const formats = block.criterion ? practiceExtensions : extensions;
        if (!file?.size || !formats.includes(file.name.split('.').pop().toLowerCase())) {
          message.textContent = 'Selecciona un archivo admitido y con contenido.';
          return;
        }
        current.versions[index] = {...Object.fromEntries(entries), evidence: {name: file.name}};
        save();
        render(index + 1 === current.versions.length ? 'deliverable' : 'version-title');
        break;
      }
      case 'deliverable': {
        if (!current.theory || current.versions.some(version => !version.evidence)) return;
        const value = data.get('deliverable').trim();
        if (!value) {
          message.textContent = 'Escribe tu entregable antes de continuar.';
          return;
        }
        const webUrl = externalUrl(data.get('webUrl'));
        if (block.ent.link && !webUrl) {
          message.textContent = 'Introduce el enlace de visita a la web, con http o https.';
          return;
        }
        const wasComplete = current.complete;
        current.deliverable = value;
        current.webUrl = webUrl;
        delete current.deliverableDraft;
        delete current.webUrlDraft;
        current.complete = true;
        save();
        if (!wasComplete && (isOpen(active + 1) || teacherBlock(active + 1)?.closed)) select(active + 1, true);
        else render(active === total - 1 ? 'finished-project' : block.master ? 'download-prompt' : 'deliverable');
      }
    }
  });

  lesson.addEventListener('click', async event => {
    const button = event.target.closest('button');
    if (!button || !isOpen(active)) return;
    if (button.hasAttribute('data-download-block')) {
      await downloadBlock(button);
      return;
    }
    const current = state[active];
    if (button.id === 'course-restart') {
      restartBlock();
      return;
    }
    if (button.id === 'course-archive' && current.archive) {
      download('TIC-web-IA-intento-anterior-bloque-' + number(active) + '.txt', blockDossier(courseBlocks[active], current.archive));
    }
    if (button.id === 'course-previous-final' && current.previousBlocks) {
      download('TIC-web-IA-bitacoras-anteriores.txt', previousFinalDossier(current));
    }
    if (button.id === 'build-draft') {
      const prompt = document.getElementById('prompt');
      if (prompt.value.trim() && !window.confirm('¿Sustituir el texto por un borrador de tus seis entregables?')) return;
      prompt.value = masterDraft();
      prompt.dispatchEvent(new Event('input', {bubbles: true}));
      prompt.focus();
    }
    if (button.id === 'download-prompt') download('prompt-maestro.txt', current.deliverable);
    if (button.id === 'download-project-prompt') {
      download('prompt-maestro.txt', savedDeliverable(state[courseBlocks.findIndex(block => block.master)]));
    }
    if (button.id === 'copy-prompt') {
      const status = document.getElementById('copy-status');
      try {
        await navigator.clipboard.writeText(current.deliverable);
        status.textContent = 'Prompt copiado.';
      } catch {
        status.textContent = 'Puedes seleccionar el texto o descargar el archivo TXT.';
      }
    }
  });

  for (const menu of [tabs, steps]) {
    menu.addEventListener('click', event => {
      const button = event.target.closest('button[data-block]');
      if (button) select(Number(button.dataset.block), true);
    });
  }

  document.getElementById('start-unit').addEventListener('click', () => select(latestBlock(), true));
  document.getElementById('download-dossier').addEventListener('click', () => download('bitacora-curso-ia-web.txt', dossier()));
  document.getElementById('print-unit').addEventListener('click', () => window.print());
  function renderPrintPlan() {
    document.getElementById('print-blocks').innerHTML = '<h2>Plan de trabajo</h2>' +
      courseBlocks.map((block, index) => teacherBlock(index)?.closed ? '' : `<article><h3>${number(index)} · ${block.t}</h3>
        <p>${block.obj}</p><p><strong>Entregable</strong> · ${block.ent.t}.</p>${criterionFooter(block)}
        ${visualExample(block)}</article>`).join('');
  }

  window.addEventListener('hashchange', followHash);
  followHash();
  if (accessReady) renderPrintPlan();
  api?.onChange((status, ready, error) => {
    if (!ready) return;
    if (error) {
      if (!accessReady && !accessError) {
        accessError = true;
        render();
      }
      return;
    }
    const wasOpen = isOpen(active);
    const firstCheck = !accessReady;
    const previous = teacherBlocks;
    teacherBlocks = status.projectTic ?? {};
    accessReady = true;
    const accessChanged = firstCheck || JSON.stringify(previous) !== JSON.stringify(teacherBlocks);
    const restarted = state.flatMap((block, index) => {
      const restart = teacherBlock(index)?.restart || 0;
      if (restart <= block.resetVersion) return [];
      archiveAttempt(index, restart);
      return [index];
    });
    if (restarted.length) save();
    if (accessChanged) renderPrintPlan();
    if (firstCheck || active === -1) {
      followHash();
    } else if (restarted.length || accessChanged) {
      if (!isOpen(active) && !teacherBlock(active)?.closed) select(latestBlock(), true);
      else if (isOpen(active) !== wasOpen || restarted.includes(active)) render('block-title');
      else {
        renderNavigation();
        renderTeacherNotice();
      }
    }
  });
})();
