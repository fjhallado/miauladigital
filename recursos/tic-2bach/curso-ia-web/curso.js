'use strict';

(() => {
  const root = document.getElementById('curso');
  const lesson = document.getElementById('lesson');
  const tabs = document.getElementById('block-tabs');
  const steps = document.getElementById('block-steps');
  const progress = root.querySelector('.progress-bar');
  const projectAccess = document.getElementById('course-access');
  const reviewMode = root.hasAttribute('data-review');
  const api = reviewMode ? undefined : window.MAD_CONTROL;
  const total = courseBlocks.length;
  const fields = {bien: '¿Qué ha salido bien?', falla: '¿Qué falla o falta?', cambio: '¿Qué cambiarás en la siguiente versión?'};
  const identity = document.getElementById('course-identity');
  const identityDialog = document.getElementById('student-edit-dialog');
  const passwordForm = document.getElementById('student-password-form');
  const passwordInput = document.getElementById('student-edit-password');
  const passwordMessage = document.getElementById('student-password-message');
  const unlockStudent = document.getElementById('student-unlock');
  const editStudent = document.getElementById('student-edit');
  const progressKey = root.dataset.studyKey + (reviewMode ? '-revision' : '');
  const studentKey = progressKey + '-student';
  const copyHistoryPrefix = progressKey + '-before-import-';
  const copyStatus = document.getElementById('course-copy-status');
  const copyFile = document.getElementById('course-copy-file');
  const openCopy = document.getElementById('course-copy-open');
  const masterIndex = courseBlocks.findIndex(block => block.master);
  const previousFinalBlocks = [
    {id: 9, t: 'Presentación multimedia', v: ['Guion y storyboard', 'Montaje multimedia', 'Ensayo y publicación'],
      ent: {t: 'Ficha de la presentación multimedia'}},
    {id: 10, t: 'Infografía', v: ['Seleccionar y verificar', 'Diseñar y comparar', 'Integrar y comprobar'],
      ent: {t: 'Ficha de la infografía'}},
    {id: 11, t: 'Presencia digital', v: ['Conectar los materiales', 'Probar con un lector', 'Defender y entregar'],
      ent: {t: 'Memoria de Presencia digital'}}
  ];
  let storedProgress = null;
  const state = readProgress();
  let student = readStudent() ?? (reviewMode ? {name: 'Vista', surnames: 'de revisión'} : null);
  let correctingStudent = false;
  let pendingVerification = null;
  let teacherBlocks = {};
  let accessReady = !api?.remote;
  let accessError = false;
  let projectEnabled = true;
  let active = -1;
  let viewedVersion = null;
  let accessRetryTimer;
  let accessRetryDelay = 2000;
  const workspaceVisible = () => accessReady && projectEnabled;
  const canWork = () => workspaceVisible() && !accessError;

  function registered(version) {
    // Los registros anteriores se daban por válidos al elegir un archivo.
    return version?.registered === true || Boolean(version?.evidence);
  }

  function cleanName(value) {
    return typeof value === 'string' ? value.trim().replace(/\s+/g, ' ') : '';
  }

  function readStudent() {
    try {
      const saved = JSON.parse(localStorage.getItem(studentKey));
      const name = cleanName(saved?.name);
      const surnames = cleanName(saved?.surnames);
      return name && surnames ? {name, surnames} : null;
    } catch {
      return null;
    }
  }

  function renderIdentity() {
    identity.hidden = !workspaceVisible() || (Boolean(student) && !correctingStudent);
    identity.inert = !canWork();
    document.getElementById('course-student').hidden = !workspaceVisible() || !student || correctingStudent;
    editStudent.hidden = reviewMode;
    editStudent.disabled = !canWork();
    document.getElementById('student-form-title').textContent = correctingStudent ? 'Corrige tus datos' : 'Identifica tu trabajo';
    document.getElementById('student-submit').textContent = correctingStudent ? 'Guardar corrección' : 'Guardar y comenzar';
    document.getElementById('student-cancel').hidden = !correctingStudent;
    document.getElementById('start-unit').hidden = !workspaceVisible() || !student;
    document.getElementById('start-unit').disabled = !canWork();
    document.getElementById('download-dossier').disabled = !canWork() || !student;
    document.getElementById('course-copy-download').disabled = !student && !state.some(ticProgressCopy.hasWork);
    if (student) document.getElementById('student-label').textContent = student.name + ' ' + student.surnames;
  }

  function renderProjectAccess() {
    const visible = workspaceVisible();
    const available = canWork();
    const reconnecting = visible && !available;
    projectAccess.hidden = available;
    projectAccess.toggleAttribute('data-reconnecting', reconnecting);
    root.toggleAttribute('data-access-paused', !available);
    for (const id of ['course-navigation', 'course-work', 'course-progress-summary', 'print-unit']) {
      document.getElementById(id).hidden = !visible;
    }
    document.getElementById('course-navigation').inert = reconnecting;
    document.getElementById('course-work').inert = reconnecting;
    document.getElementById('print-unit').disabled = !available;
    if (!available) {
      if (identityDialog.open) closeIdentityDialog();
      const closed = accessReady && !projectEnabled;
      document.getElementById('course-access-title').textContent = closed ? 'Actividad cerrada por el profesor' :
        reconnecting ? 'Volviendo a conectar' : accessError ? 'No se ha podido comprobar el acceso' : 'Comprobando el acceso';
      document.getElementById('course-access-message').textContent = closed ?
        'Podrás continuar con tus respuestas guardadas cuando el profesor vuelva a abrirla.' : reconnecting ?
          'Tu trabajo sigue guardado. Podrás continuar cuando se confirme el acceso.' : accessError ?
            'Se volverá a intentar automáticamente.' : 'Consultando si la actividad está abierta.';
      document.getElementById('course-access-retry').hidden = !accessReady && !accessError;
    }
    if (!visible) {
      correctingStudent = false;
      lesson.replaceChildren();
    }
    renderIdentity();
  }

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
      theory: presentation?.theory || versions.some(registered),
      complete: finalProject?.complete && versions.every(registered),
      resetVersion: presentation?.resetVersion, archive: undefined
    };
  }

  function readProgress() {
    let saved;
    try {
      storedProgress = localStorage.getItem(progressKey);
      saved = JSON.parse(storedProgress);
    } catch {
      document.getElementById('storage-warning').hidden = false;
    }
    return normalizeProgress(saved);
  }

  function normalizeProgress(saved) {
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
      const progress = JSON.stringify(state);
      localStorage.setItem(progressKey, progress);
      storedProgress = progress;
    } catch {
      document.getElementById('storage-warning').hidden = false;
    }
  }

  const escape = value => String(value ?? '').replace(/[&<>"']/g, char =>
    ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[char]));
  const teacherBlock = index => teacherBlocks[courseBlocks[index]?.id];
  const resetAvailable = index => (teacherBlock(index)?.reset || 0) > state[index].resetVersion;
  const blockAvailable = index => Boolean(student) && index >= 0 && index < total && !teacherBlock(index)?.closed &&
    (reviewMode || state[index].complete || state[index].previouslyCompleted || teacherBlock(index)?.open === true ||
      state.slice(0, index).every(block => block.complete || block.previouslyCompleted));
  const isOpen = index => canWork() && blockAvailable(index);
  const number = index => String(index + 1).padStart(2, '0');
  const stepLabel = (block, index) => (block.phase || 'Versión') + ' ' + (index + 1);
  const versionText = (version, field) => version?.draft?.[field] ?? version?.[field] ?? '';
  const nextVersion = current => current.versions.findIndex(version => !registered(version));
  const canEditVersion = (current, index) => Number.isInteger(index) && index >= 0 && index < current.versions.length &&
    (reviewMode || (current.theory && (registered(current.versions[index]) || index === nextVersion(current))));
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
          <button type="submit" class="primary">${reviewMode ? 'Comprobar respuesta' : 'Comprobar y desbloquear la tarea'}</button>
          <p class="course-message" role="status"></p>
        </fieldset>
      </form>`}`;
  }

  function versionForm(block, index, draft) {
    const version = block.v[index];
    const editing = registered(draft);
    return `<article class="course-version">
      <h4 id="version-title" tabindex="-1">${stepLabel(block, index)} · ${version.t}</h4>
      <h5>Qué tienes que hacer</h5>
      ${block.id <= 7 ? '<p><strong>Abre un chat nuevo en Gemini para esta versión.</strong> Incluye el contexto que necesita y guarda la conversación para Teams. Si obtienes una web, conserva el HTML y sus recursos.</p>' : ''}
      ${version.i}
      ${version.montar ? `<details class="course-draft">
        <summary>Ver borrador a partir de mis bloques</summary>
        <pre id="draft-prompt">${escape(masterDraft())}</pre>
        <button type="button" class="ghost" id="copy-draft">Copiar borrador</button>
        <p class="course-message" role="status" id="draft-status"></p>
      </details>` : ''}
      <h5>Qué tienes que responder</h5>
      <p>Contesta las tres preguntas usando detalles del resultado que acabas de obtener. Si una prueba funciona, indica qué comprobaste.</p>
      <form class="course-form" data-form="version" data-version="${index}">
        ${Object.entries(fields).map(([field, label], question) =>
          `<label for="${field}">${label}<span id="${field}-help" class="course-field-help">${version.review[question]}</span>
            <textarea id="${field}" name="${field}" data-field="${field}" aria-describedby="${field}-help" required>${escape(versionText(draft, field))}</textarea></label>`).join('')}
        <div class="course-exports">
          <button type="submit" class="primary">${editing ? 'Guardar cambios' : 'Registrar ' + stepLabel(block, index).toLowerCase()}</button>
          ${editing && !reviewMode ? '<button type="button" class="ghost" id="return-to-task">Continuar con la tarea</button>' : ''}
        </div>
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
    return `<div class="course-pdf" data-pdf-panel>
      <button type="button" class="${previous ? 'ghost' : 'primary'}" data-download-block="${index}">${label}</button>
      <p>${hint}</p><p class="course-pdf-status" data-pdf-status role="status"></p>
    </div>`;
  }

  function task(block, current) {
    const pending = nextVersion(current);
    const showDeliverable = (reviewMode && viewedVersion === 'deliverable') ||
      (pending === -1 && !canEditVersion(current, viewedVersion));
    const selected = canEditVersion(current, viewedVersion) ? viewedVersion : pending;
    const locked = '<p class="course-locked">🔒 Responde la pregunta de teoría para empezar la tarea.</p>';
    const taskOpen = current.theory || reviewMode;
    if (!taskOpen && !block.phase) return locked;
    const list = current.versions.map((version, index) => {
      const label = stepLabel(block, index) + ' · ' + block.v[index].t;
      if (!taskOpen) return `<li>${label}</li>`;
      if (!canEditVersion(current, index)) return `<li>${label} · 🔒 Bloqueada</li>`;
      const status = registered(version) ? ' · Registrada, editar' : index === pending ? ' · En curso' : '';
      return `<li><button type="button" class="ghost course-version-link" data-select-version="${index}"${!showDeliverable && index === selected ? ' aria-current="step"' : ''}>
        ${label}${status}</button></li>`;
    }).join('');

    return `<ol class="course-versions">${list}</ol>
      ${reviewMode ? `<button type="button" class="ghost course-review-deliverable" id="review-deliverable"${showDeliverable ? ' aria-current="step"' : ''}>Ver entregable del bloque</button>` : ''}
      ${!taskOpen ? locked : showDeliverable ? (pending === -1 ? pdfPanel(active) : '') + deliverableForm(block, current) :
        versionForm(block, selected, current.versions[selected])}`;
  }

  function render(focusId) {
    if (!canWork()) return;
    renderNavigation();
    const block = courseBlocks[active];
    if (!student) {
      lesson.innerHTML = '<h2 id="block-title">Antes de empezar</h2><p class="course-locked">Escribe tu nombre y apellidos al principio de la página para acceder a la actividad.</p>';
      return;
    }
    if (!isOpen(active)) {
      const notice = block ? 'Este bloque está cerrado por el profesor.' :
        'Cuando se abra un bloque, aparecerá disponible en el menú.';
      lesson.innerHTML = `<h2 id="block-title" tabindex="-1">${block?.t ?? 'Bloques del proyecto'}</h2>
        <p class="course-locked" role="status">🔒 ${notice}</p>`;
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
      ${block.master && current.complete ? `<section class="course-result" data-pdf-panel>
        <h3>Prompt maestro listo para entregar</h3>
        <p>Identifica tus archivos con tu nombre al entregarlos en Teams.</p>
        <pre id="master-prompt">${escape(current.deliverable)}</pre>
        <div class="course-exports">
          <button type="button" class="primary" id="download-prompt">Descargar prompt maestro en PDF</button>
          <button type="button" class="ghost" id="copy-prompt">Copiar prompt</button>
        </div><p class="course-pdf-status" data-pdf-status role="status"></p><p role="status" id="copy-status"></p>${criterionFooter(block)}
      </section>` : ''}
      ${active === total - 1 && current.complete ? `<section class="course-result" data-pdf-panel>
        <h3 id="finished-project" tabindex="-1">Proyecto listo para entregar</h3>
        <p>Entrega en Teams el PDF de este bloque, las conversaciones de Gemini, el prompt maestro en PDF, la presentación con la infografía y las carpetas con las versiones web que guardaste.</p>
        ${published ? `<p><a href="${escape(published)}" target="_blank" rel="noopener noreferrer">Abrir el proyecto publicado ↗</a></p>` : ''}
        <div class="course-exports">
          ${savedDeliverable(state[masterIndex]) ? '<button type="button" class="ghost" id="download-project-prompt">Descargar prompt maestro en PDF</button>' : ''}
        </div><p class="course-pdf-status" data-pdf-status role="status"></p>${criterionFooter(block)}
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
    if (!student || !canWork()) return;
    if (index !== -1 && !isOpen(index) && !teacherBlock(index)?.closed) return;
    active = index;
    viewedVersion = null;
    if (index !== -1) history.replaceState(null, '', '#bloque-' + (index + 1));
    render(scroll ? 'block-title' : undefined);
    if (scroll) lesson.scrollIntoView({block: 'start'});
  }

  function latestBlock() {
    const next = state.findIndex((block, index) => !block.complete && isOpen(index));
    return next === -1 ? state.findLastIndex((_, index) => isOpen(index)) : next;
  }

  function followHash() {
    if (!canWork()) return;
    if (!student) {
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
      ...sections.map((title, index) => '## ' + title + '\n' + (savedDeliverable(state[index]) || '[' + courseBlocks[index].ent.a + ']')),
      '## TAREA Y FORMATO\nEntrega el archivo index.html completo, con el CSS y el JavaScript necesarios.',
      '## RESTRICCIONES\n[Resume los límites acordados y elimina esta instrucción.]',
      '## REVISIÓN\nComprueba las afirmaciones que puedan verificarse. Marca las que necesiten una fuente y señala posibles estereotipos. Prueba los enlaces, la navegación con teclado y la vista móvil con ejemplos que no aparezcan en este encargo.',
      '## HTML DE PARTIDA\n[Si tu encargo hace referencia a tu página anterior, incluye aquí el HTML necesario sin datos personales. Si no hace falta, elimina este apartado.]'
    ].join('\n\n');
  }

  function pdfBlock(block, current, title = 'Bloque ' + number(block.id - 1) + ' · ' + block.t) {
    const versions = block.v.flatMap((version, index) => {
      const entry = current.versions?.[index];
      const answers = Object.entries(fields).map(([field, label]) => [label, versionText(entry, field)]);
      if (!answers.some(([, value]) => value.trim())) return [];
      const draft = Object.keys(fields).some(field => entry.draft?.[field] !== undefined) || !registered(entry) ? ' · Borrador' : '';
      return [{title: stepLabel(block, index) + ' · ' + version.t + draft, fields: answers}];
    });
    const text = current.deliverableDraft ?? current.deliverable;
    const link = externalUrl(current.webUrlDraft ?? current.webUrl);
    const deliverable = text || link ? {
      title: (current.deliverableDraft !== undefined ? 'Borrador · ' : '') + block.ent.t,
      text, link
    } : null;
    return {title, criterion: criterion(block), versions, deliverable};
  }

  function previousFinalBlocksForPdf(current) {
    return previousFinalBlocks.flatMap((block, index) => {
      const saved = current.previousBlocks?.[index];
      if (!saved) return [];
      const renderBlock = {...block, criterion: courseBlocks[total - 1].criterion, v: block.v.map(t => ({t}))};
      return [pdfBlock(renderBlock, saved),
        ...(saved.archive ? [pdfBlock(renderBlock, saved.archive, 'Intento archivado · ' + block.t)] : [])];
    });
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

  function downloadProgressCopy(copy, previous = false) {
    const date = new Intl.DateTimeFormat('sv-SE', {timeZone: 'Europe/Madrid'}).format(new Date(copy.savedAt));
    const filename = 'progreso-tic-2bach' + (previous ? '-anterior' : '') + '-' + date + '.json';
    downloadBlob(filename, new Blob([JSON.stringify(copy)], {type: 'application/json'}));
  }

  function renderCopyHistory() {
    const historyList = document.getElementById('course-copy-history-list');
    historyList.replaceChildren();
    const dateLabel = new Intl.DateTimeFormat('es-ES', {
      dateStyle: 'short', timeStyle: 'short', timeZone: 'Europe/Madrid'
    });
    try {
      const keys = Object.keys(localStorage).filter(key => key.startsWith(copyHistoryPrefix)).sort().reverse();
      for (const key of keys) {
        const copy = JSON.parse(localStorage.getItem(key));
        if (!copy || !Number.isFinite(Date.parse(copy.savedAt))) continue;
        const item = document.createElement('li');
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'ghost';
        button.textContent = 'Descargar copia del ' + dateLabel.format(new Date(copy.savedAt));
        button.addEventListener('click', () => downloadProgressCopy(copy, true));
        item.append(button);
        historyList.append(item);
      }
    } catch {
      // Si el navegador no ofrece almacenamiento, aún se puede descargar el progreso en memoria.
    }
    document.getElementById('course-copy-history').hidden = !historyList.childElementCount;
  }

  function storeRestoredProgress(blocks, restoredStudent, recovery) {
    if (localStorage.getItem(progressKey) !== storedProgress) {
      throw new Error('El progreso ha cambiado en otra pestaña. Abre esa pestaña para cargar la copia.');
    }
    const progress = JSON.stringify(blocks);
    const oldIdentity = localStorage.getItem(studentKey);
    let updatedIdentity = false;
    let recoveryKey;
    try {
      if (recovery) {
        recoveryKey = copyHistoryPrefix + recovery.savedAt + '-' + crypto.randomUUID();
        localStorage.setItem(recoveryKey, JSON.stringify(recovery));
      }
      if (!readStudent() && restoredStudent) {
        localStorage.setItem(studentKey, JSON.stringify(restoredStudent));
        updatedIdentity = true;
      }
      localStorage.setItem(progressKey, progress);
    } catch {
      if (updatedIdentity) {
        if (oldIdentity === null) localStorage.removeItem(studentKey);
        else localStorage.setItem(studentKey, oldIdentity);
      }
      if (recoveryKey) localStorage.removeItem(recoveryKey);
      throw new Error('El navegador no ha podido guardar la copia. Tu progreso anterior sigue disponible.');
    }
    storedProgress = progress;
  }

  function restoreProgressCopy(copy) {
    const localStudent = readStudent() || student;
    const importedStudent = copy.student && {
      name: cleanName(copy.student.name),
      surnames: cleanName(copy.student.surnames)
    };
    const sameName = (left, right) => left.normalize('NFC').toLocaleLowerCase('es') === right.normalize('NFC').toLocaleLowerCase('es');
    if (localStudent && importedStudent &&
      (!sameName(localStudent.name, importedStudent.name) || !sameName(localStudent.surnames, importedStudent.surnames))) {
      throw new Error('La copia pertenece a otro nombre y apellidos. Usa un perfil de navegador distinto para cargarla.');
    }
    const {blocks, conflicts} = ticProgressCopy.restoreBlocks(state, normalizeProgress(copy.blocks));
    let recovery;
    if (conflicts.length) {
      const names = conflicts.map(index => courseBlocks[index].t).join(', ');
      if (!confirm('Ya hay progreso en estos bloques · ' + names +
        '. Se guardará una copia del progreso de este navegador antes de cargar el archivo. ¿Continuar?')) {
        copyStatus.textContent = 'Carga cancelada. Tu progreso sigue disponible.';
        return;
      }
      recovery = ticProgressCopy.create(localStudent, state);
    }
    const restoredStudent = localStudent || importedStudent;
    storeRestoredProgress(blocks, restoredStudent, recovery);
    state.splice(0, state.length, ...blocks);
    student = restoredStudent;
    active = -1;
    viewedVersion = null;
    if (identityDialog.open) closeIdentityDialog();
    correctingStudent = false;
    renderProjectAccess();
    if (canWork() && student) select(latestBlock());
    else followHash();
    renderCopyHistory();
    copyStatus.textContent = recovery ? 'Copia cargada. Encontrarás tu progreso anterior en las copias guardadas.' :
      'Copia cargada. Tu progreso ya está disponible en este navegador.';
    api?.refresh(true);
  }

  document.getElementById('course-copy-download').addEventListener('click', () => {
    downloadProgressCopy(ticProgressCopy.create(student, state));
    copyStatus.textContent = 'Copia descargada. Llévala al ordenador donde quieras continuar.';
  });
  openCopy.addEventListener('click', () => copyFile.click());
  copyFile.addEventListener('change', async () => {
    const file = copyFile.files[0];
    copyFile.value = '';
    if (!file) return;
    openCopy.disabled = true;
    try {
      if (file.size > 12 * 1024 * 1024) throw new Error('El archivo es demasiado grande para una copia de progreso.');
      const copy = ticProgressCopy.parse(await file.text(), courseBlocks.map(block => block.v.length));
      restoreProgressCopy(copy);
    } catch (error) {
      copyStatus.textContent = error instanceof SyntaxError ? 'El archivo seleccionado no es una copia JSON válida.' :
        error.message || 'No se ha podido cargar la copia.';
    } finally {
      openCopy.disabled = false;
    }
  });

  async function downloadPdf(button, filename, documentData, stillAvailable = () => true) {
    if (!student || !canWork()) return;
    const status = button.closest('[data-pdf-panel]').querySelector('[data-pdf-status]');
    const fullName = student.name + ' ' + student.surnames;
    const filenameName = fullName.replace(/[^\p{L}\p{M}\p{N}-]+/gu, '-').replace(/^-+|-+$/g, '').slice(0, 80);
    status.textContent = 'Preparando el PDF…';
    button.disabled = true;
    try {
      const pdf = await createCoursePdf({...documentData, student: fullName});
      if (canWork() && stillAvailable()) {
        downloadBlob(filename + (filenameName ? '-' + filenameName : '') + '.pdf', pdf);
        status.textContent = 'PDF descargado.';
      } else {
        status.textContent = 'El bloque ya no está disponible.';
      }
    } catch {
      status.textContent = 'No se pudo generar el PDF. Vuelve a intentarlo.';
    } finally {
      button.disabled = false;
    }
  }

  function downloadBlock(button) {
    const index = Number(button.dataset.downloadBlock);
    const current = state[index];
    if (!isOpen(index) || nextVersion(current) !== -1) return;
    const section = pdfBlock(courseBlocks[index], current);
    return downloadPdf(button, 'TIC-web-IA-bloque-' + number(index), {title: section.title, blocks: [section]},
      () => isOpen(index) && current === state[index]);
  }

  function downloadDossier(event) {
    if (!canWork()) return;
    const button = event.currentTarget;
    const blocks = courseBlocks.map((block, index) => pdfBlock(block, state[index]))
      .concat(previousFinalBlocksForPdf(state[total - 1]))
      .filter(block => block.versions.length || block.deliverable);
    if (!blocks.length) {
      button.closest('[data-pdf-panel]').querySelector('[data-pdf-status]').textContent = 'Escribe tu primera respuesta antes de descargar la bitácora.';
      return;
    }
    return downloadPdf(button, 'bitacora-curso-ia-web', {title: 'Bitácora de trabajo', blocks});
  }

  function renderTeacherNotice() {
    const notice = document.getElementById('course-teacher-notice');
    if (!notice) return;
    notice.innerHTML = `${teacherBlock(active)?.open ? '<p class="course-confirmed">Bloque desbloqueado por el profesor.</p>' : ''}
      ${resetAvailable(active) ? `<div class="course-pdf">
        <p>Tu profesor ha autorizado un nuevo intento. Puedes archivar lo que llevas hecho y empezar este bloque de nuevo.</p>
        <button type="button" class="ghost" id="course-restart">Archivar y reiniciar este bloque</button>
      </div>` : ''}
      ${state[active].archive || state[active].previousBlocks ? `<div class="course-pdf" data-pdf-panel>
        <div class="course-exports">
          ${state[active].archive ? '<button type="button" class="ghost" id="course-archive">Descargar intento anterior en PDF</button>' : ''}
          ${state[active].previousBlocks ? '<button type="button" class="ghost" id="course-previous-final">Descargar bitácoras anteriores en PDF</button>' : ''}
        </div><p class="course-pdf-status" data-pdf-status role="status"></p>
      </div>` : ''}`;
  }

  function restartBlock() {
    if (!resetAvailable(active) || !confirm('¿Archivar lo que has hecho y comenzar de nuevo este bloque?')) return;
    archiveAttempt(active, teacherBlock(active).reset);
    viewedVersion = null;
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
    else {
      const version = current.versions[Number(input.form.dataset.version)];
      version.draft ??= {};
      version.draft[field] = input.value;
    }
    save();
  });

  lesson.addEventListener('submit', async event => {
    event.preventDefault();
    if (!isOpen(active)) return;
    const form = event.target;
    if (api?.remote) {
      await api.refresh(true);
      if (!isOpen(active) || !lesson.contains(form)) return;
    }
    const message = form.querySelector('[role="status"]');
    const current = state[active];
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
        if (!canEditVersion(current, index)) return;
        const entries = Object.keys(fields).map(field => [field, data.get(field).trim()]);
        if (entries.some(([, value]) => !value)) {
          message.textContent = 'Responde las tres preguntas sobre el resultado.';
          return;
        }
        const previous = current.versions[index];
        const stay = registered(previous) || (reviewMode && index !== nextVersion(current));
        const {draft, ...saved} = previous;
        current.versions[index] = {
          ...saved, ...Object.fromEntries(entries), registered: true,
          ...(draft?.prompt === undefined ? {} : {draft: {prompt: draft.prompt}})
        };
        save();
        viewedVersion = stay ? index : null;
        render(!stay && nextVersion(current) === -1 ? 'deliverable' : 'version-title');
        if (stay) lesson.querySelector('[data-form="version"] [role="status"]').textContent = 'Cambios guardados.';
        break;
      }
      case 'deliverable': {
        if (!reviewMode && (!current.theory || nextVersion(current) !== -1)) return;
        const block = courseBlocks[active];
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
    if (button.hasAttribute('data-select-version')) {
      const index = Number(button.dataset.selectVersion);
      if (canEditVersion(current, index)) {
        viewedVersion = index;
        render('version-title');
      }
      return;
    }
    if (button.id === 'review-deliverable' && reviewMode) {
      viewedVersion = 'deliverable';
      render('deliverable');
      return;
    }
    if (button.id === 'return-to-task') {
      viewedVersion = null;
      render(nextVersion(current) === -1 ? 'deliverable' : 'version-title');
      return;
    }
    if (button.id === 'course-restart') {
      restartBlock();
      return;
    }
    if (button.id === 'course-archive' && current.archive) {
      const section = pdfBlock(courseBlocks[active], current.archive);
      await downloadPdf(button, 'TIC-web-IA-intento-anterior-bloque-' + number(active),
        {title: 'Intento anterior', blocks: [section]});
      return;
    }
    if (button.id === 'course-previous-final' && current.previousBlocks) {
      await downloadPdf(button, 'TIC-web-IA-bitacoras-anteriores',
        {title: 'Bitácoras anteriores', blocks: previousFinalBlocksForPdf(current)});
      return;
    }
    if (button.id === 'download-prompt' || button.id === 'download-project-prompt') {
      const prompt = savedDeliverable(state[masterIndex]);
      if (prompt) await downloadPdf(button, 'prompt-maestro', {title: 'Prompt maestro definitivo', prompt});
      return;
    }
    if (button.id === 'copy-prompt' || button.id === 'copy-draft') {
      const draft = button.id === 'copy-draft';
      const text = document.getElementById(draft ? 'draft-prompt' : 'master-prompt').textContent;
      const status = document.getElementById(draft ? 'draft-status' : 'copy-status');
      try {
        await navigator.clipboard.writeText(text);
        status.textContent = draft ? 'Borrador copiado.' : 'Prompt copiado.';
      } catch {
        status.textContent = 'Selecciona el texto y cópialo desde el navegador.';
      }
    }
  });

  for (const menu of [tabs, steps]) {
    menu.addEventListener('click', event => {
      const button = event.target.closest('button[data-block]');
      if (button) select(Number(button.dataset.block), true);
    });
  }

  identity.addEventListener('submit', event => {
    event.preventDefault();
    if (!canWork() || (student && !correctingStudent)) return;
    const data = new FormData(identity);
    const name = cleanName(data.get('name'));
    const surnames = cleanName(data.get('surnames'));
    const message = document.getElementById('student-message');
    if (!name || !surnames) {
      message.textContent = 'Escribe tu nombre y tus apellidos.';
      return;
    }
    const first = !student;
    student = {name, surnames};
    correctingStudent = false;
    try {
      localStorage.setItem(studentKey, JSON.stringify(student));
    } catch {
      document.getElementById('storage-warning').hidden = false;
    }
    message.textContent = '';
    renderIdentity();
    if (first) {
      followHash();
      document.getElementById('block-title')?.focus();
      lesson.scrollIntoView({block: 'start'});
    } else {
      editStudent.focus();
    }
  });
  document.getElementById('student-cancel').addEventListener('click', () => {
    correctingStudent = false;
    document.getElementById('student-message').textContent = '';
    renderIdentity();
    editStudent.focus();
  });

  function closeIdentityDialog() {
    pendingVerification?.abort();
    pendingVerification = null;
    passwordForm.reset();
    passwordMessage.textContent = '';
    unlockStudent.disabled = false;
    identityDialog.close();
  }

  editStudent.addEventListener('click', () => {
    if (canWork()) identityDialog.showModal();
  });
  document.getElementById('student-dialog-cancel').addEventListener('click', closeIdentityDialog);
  identityDialog.addEventListener('cancel', event => {
    event.preventDefault();
    closeIdentityDialog();
  });
  passwordForm.addEventListener('submit', async event => {
    event.preventDefault();
    if (!canWork() || !student || !identityDialog.open || pendingVerification) return;
    if (!api?.remote) {
      passwordMessage.textContent = 'El servicio de corrección no está disponible.';
      return;
    }

    const request = new AbortController();
    pendingVerification = request;
    const timeout = window.setTimeout(() => request.abort(), 8000);
    const password = passwordInput.value;
    passwordInput.value = '';
    passwordMessage.textContent = 'Comprobando contraseña…';
    unlockStudent.disabled = true;
    try {
      const response = await fetch(api.url + '/project-tic/verify-identity', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({password}),
        signal: request.signal
      });
      if (request.signal.aborted) return;
      if (response.status !== 204) {
        const problem = await response.json().catch(() => null);
        if (request.signal.aborted) return;
        passwordMessage.textContent = problem?.error || 'No se pudo comprobar la contraseña.';
        passwordInput.focus();
        return;
      }

      closeIdentityDialog();
      correctingStudent = true;
      renderIdentity();
      identity.elements.namedItem('name').value = student.name;
      identity.elements.namedItem('surnames').value = student.surnames;
      identity.elements.namedItem('name').focus();
    } catch {
      if (pendingVerification === request) passwordMessage.textContent = 'No se pudo conectar con el servicio de corrección.';
    } finally {
      window.clearTimeout(timeout);
      if (pendingVerification === request) {
        pendingVerification = null;
        unlockStudent.disabled = false;
      }
    }
  });
  document.getElementById('start-unit').addEventListener('click', () => select(latestBlock(), true));
  document.getElementById('course-access-retry').addEventListener('click', retryAccess);
  document.getElementById('download-dossier').addEventListener('click', downloadDossier);
  document.getElementById('print-unit').addEventListener('click', () => {
    if (canWork()) window.print();
  });
  function renderPrintPlan() {
    document.getElementById('print-blocks').innerHTML = canWork() ? '<h2>Plan de trabajo</h2>' +
      courseBlocks.map((block, index) => teacherBlock(index)?.closed ? '' : `<article><h3>${number(index)} · ${block.t}</h3>
        <p>${block.obj}</p><p><strong>Entregable</strong> · ${block.ent.t}.</p>${criterionFooter(block)}
        ${visualExample(block)}</article>`).join('') : '';
  }

  function retryAccess() {
    window.clearTimeout(accessRetryTimer);
    accessRetryTimer = undefined;
    api?.refresh();
  }

  window.addEventListener('hashchange', () => {
    if (!canWork()) active = -1;
    followHash();
  });
  renderProjectAccess();
  renderCopyHistory();
  document.getElementById('course-copy').hidden = false;
  followHash();
  if (canWork()) renderPrintPlan();
  api?.onChange((status, ready, error) => {
    if (!ready) return;
    if (error) {
      if (!accessError) {
        accessError = true;
        renderProjectAccess();
      }
      if (accessRetryTimer === undefined) {
        accessRetryTimer = window.setTimeout(retryAccess, accessRetryDelay);
        accessRetryDelay = Math.min(accessRetryDelay * 2, 10000);
      }
      return;
    }

    window.clearTimeout(accessRetryTimer);
    accessRetryTimer = undefined;
    accessRetryDelay = 2000;
    const wasVisible = workspaceVisible();
    const wasOpen = wasVisible && blockAvailable(active);
    const firstCheck = !accessReady;
    const enabled = status.projectTicEnabled !== false;
    const accessStateChanged = firstCheck || projectEnabled !== enabled;
    const recovering = accessError;
    accessReady = true;
    accessError = false;
    projectEnabled = enabled;
    if (accessStateChanged || recovering) renderProjectAccess();
    if (!canWork()) {
      if (accessStateChanged) renderPrintPlan();
      if (wasVisible) document.getElementById('course-access-title').focus();
      return;
    }
    const previous = teacherBlocks;
    teacherBlocks = status.projectTic ?? {};
    const accessChanged = accessStateChanged || JSON.stringify(previous) !== JSON.stringify(teacherBlocks);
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
      else if (!wasVisible || isOpen(active) !== wasOpen || restarted.includes(active)) {
        if (restarted.includes(active)) viewedVersion = null;
        render('block-title');
      }
      else {
        renderNavigation();
        renderTeacherNotice();
      }
    }
  });
})();
