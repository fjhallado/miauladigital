'use strict';

(() => {
  const root = document.getElementById('curso');
  const lesson = document.getElementById('lesson');
  const tabs = document.getElementById('block-tabs');
  const steps = document.getElementById('block-steps');
  const progress = root.querySelector('.progress-bar');
  const total = courseBlocks.length;
  const fields = {prompt: 'Prompt exacto utilizado', bien: '¿Qué ha salido bien?', falla: '¿Qué falla o falta?', cambio: '¿Qué cambiarás en la siguiente versión?'};
  const extensions = ['pdf', 'docx', 'txt', 'md', 'html', 'htm', 'png', 'jpg', 'jpeg'];
  const state = readProgress();
  let active = 0;

  function readProgress() {
    let saved;
    try {
      saved = JSON.parse(localStorage.getItem(root.dataset.studyKey));
    } catch {
      document.getElementById('storage-warning').hidden = false;
    }
    return courseBlocks.map((block, index) => {
      const current = saved?.[index];
      return {
        theory: current?.theory === true,
        versions: block.v.map((_, version) => current?.versions?.[version] ?? {}),
        deliverable: current?.deliverable ?? '',
        deliverableDraft: current?.deliverableDraft,
        complete: current?.complete === true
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
  const isOpen = index => state.slice(0, index).every(block => block.complete);
  const number = index => String(index + 1).padStart(2, '0');

  function renderNavigation() {
    const finished = state.filter(block => block.complete).length;
    document.getElementById('progress-copy').textContent = finished + ' de ' + total + ' bloques completados';
    progress.setAttribute('aria-valuenow', finished);
    document.getElementById('progress-fill').style.width = 100 * finished / total + '%';

    for (const [menu, side] of [[tabs, false], [steps, true]]) {
      menu.innerHTML = courseBlocks.map((block, index) => {
        const open = isOpen(index);
        const status = state[index].complete ? '✓' : open ? '○' : '🔒';
        const label = state[index].complete ? 'completado' : open ? 'disponible' : 'bloqueado';
        return `<button type="button" data-block="${index}" aria-controls="lesson" aria-label="Bloque ${index + 1}, ${block.t}, ${label}"
          ${index === active ? 'class="active" aria-current="step"' : ''} ${open ? '' : 'disabled'}>
          <b>${number(index)}</b> ${block.t}${side ? `<span aria-hidden="true">${status}</span>` : ''}</button>`;
      }).join('');
    }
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

  function versionForm(version, index, draft) {
    return `<article class="course-version">
      <h4 id="version-title" tabindex="-1">Versión ${index + 1} · ${version.t}</h4>
      ${version.i}
      <form class="course-form" data-form="version" data-version="${index}">
        ${version.montar ? '<button type="button" class="ghost" id="build-draft">Montar borrador con mis bloques</button>' : ''}
        ${Object.entries(fields).map(([field, label]) =>
          `<label for="${field}">${label}<textarea id="${field}" name="${field}" data-field="${field}" required>${escape(draft[field])}</textarea></label>`).join('')}
        <label for="evidence">Conversación de Gemini
          <input type="file" id="evidence" name="evidence" accept="${extensions.map(ext => '.' + ext).join(',')}" required>
        </label>
        <details class="course-help">
          <summary>Cómo guardar la conversación</summary>
          <ol><li>Abre la conversación en Gemini y pulsa <kbd>Ctrl</kbd> + <kbd>P</kbd> (o <kbd>⌘</kbd> + <kbd>P</kbd> en Mac).</li>
          <li>Selecciona «Guardar como PDF» y pon un nombre que identifique el bloque y la versión.</li>
          <li>Selecciona el archivo en este formulario y pulsa «Registrar versión».</li></ol>
          <small>También puedes adjuntar un documento de Word, texto o una captura. Usa datos ficticios y evita incluir información personal.</small>
        </details>
        <button type="submit" class="primary">Registrar versión ${index + 1}</button>
        <p class="course-message" role="status"></p>
      </form>
    </article>`;
  }

  function deliverableForm(block, current) {
    const final = active === total - 1;
    const label = current.complete ? 'Guardar cambios' : final ? 'Finalizar el proyecto' : 'Guardar y desbloquear el siguiente bloque';
    return `<form class="course-form" data-form="deliverable">
      <label id="deliverable-label" for="deliverable">${block.ent.t}
        <textarea id="deliverable" name="deliverable" data-field="deliverable" required>${escape(current.deliverableDraft ?? current.deliverable)}</textarea>
      </label>
      <p>${block.ent.a}</p>
      <button type="submit" class="primary">${label}</button>
      <p class="course-message" role="status"></p>
    </form>`;
  }

  function pdfPanel(index, previous = false) {
    const label = previous ? 'Descargar PDF · Bloque ' + number(index) : 'Descargar PDF del bloque';
    const hint = previous ? 'Ya puedes entregar el bloque anterior en Teams.' :
      'Incluye las versiones, la bitácora y el entregable si ya lo has escrito.';
    return `<div class="course-pdf">
      <button type="button" class="${previous ? 'ghost' : 'primary'}" data-download-block="${index}">${label}</button>
      <p>${hint}</p><p class="course-pdf-status" role="status"></p>
    </div>`;
  }

  function task(block, current) {
    if (!current.theory) return '<p class="course-locked">🔒 Responde la pregunta de teoría para abrir la primera versión.</p>';
    const pending = current.versions.findIndex(version => !version.evidence);
    const list = current.versions.map((version, index) => {
      const label = 'Versión ' + (index + 1);
      if (version.evidence) {
        return `<li class="course-evidence">✓ ${label} registrada · ${escape(version.evidence.name)}</li>`;
      }
      return `<li>${label} · ${index === pending ? 'En curso' : '🔒 Bloqueada'}</li>`;
    }).join('');

    return `<ol class="course-versions">${list}</ol>${pending < 0 ? pdfPanel(active) + deliverableForm(block, current) :
      versionForm(block.v[pending], pending, current.versions[pending])}`;
  }

  function render(focusId) {
    renderNavigation();
    const block = courseBlocks[active];
    const current = state[active];
    lesson.innerHTML = `<div class="section-number">Bloque ${number(active)} / ${number(total - 1)}</div>
      <h2 id="block-title" tabindex="-1">${block.t}</h2><p class="lead">${block.obj}</p>
      ${active > 0 && state[active - 1].complete ? pdfPanel(active - 1, true) : ''}
      ${theory(block, current)}
      <section class="course-task" aria-labelledby="task-title">
        <h3 id="task-title">Tarea y bitácora</h3>${task(block, current)}
      </section>
      ${active === total - 1 && current.complete ? `<section class="course-result">
        <h3>Prompt maestro listo para entregar</h3>
        <p>Identifica tus archivos con tu nombre al entregarlos en Teams.</p>
        <pre id="master-prompt">${escape(current.deliverable)}</pre>
        <div class="course-exports">
          <button type="button" class="primary" id="download-prompt">Descargar prompt maestro</button>
          <button type="button" class="ghost" id="copy-prompt">Copiar prompt</button>
        </div><p role="status" id="copy-status"></p>
      </section>` : ''}`;
    document.getElementById(focusId)?.focus();
  }

  function select(index, scroll = false) {
    if (!courseBlocks[index] || !isOpen(index)) return;
    active = index;
    history.replaceState(null, '', '#bloque-' + (index + 1));
    render(scroll ? 'block-title' : undefined);
    if (scroll) lesson.scrollIntoView({block: 'start'});
  }

  function latestBlock() {
    const next = state.findIndex(block => !block.complete);
    return next === -1 ? total - 1 : next;
  }

  function followHash() {
    const match = /^#bloque-(\d+)$/.exec(location.hash);
    const index = match ? Number(match[1]) - 1 : latestBlock();
    if (location.hash === '#entrega' || location.hash === '#curso') {
      active = latestBlock();
      render();
    } else {
      select(courseBlocks[index] && isOpen(index) ? index : latestBlock(), Boolean(match));
    }
  }

  function masterDraft() {
    const sections = ['PROYECTO', 'ESTÉTICA', 'ESTRUCTURA Y NAVEGACIÓN', 'CONTENIDO', 'IMÁGENES', 'INTERACTIVIDAD Y REQUISITOS TÉCNICOS'];
    return ['## ROL\nActúa como diseñador y desarrollador web. Genera el archivo index.html completo de la web que se describe abajo.',
      ...sections.map((title, index) => '## ' + title + '\n' + state[index].deliverable),
      '## RESTRICCIONES\n[Resume los límites acordados y elimina esta instrucción.]',
      '## HTML DE PARTIDA\n[Si tu encargo hace referencia a tu página anterior, incluye aquí el HTML necesario sin datos personales. Si no hace falta, elimina este apartado.]'
    ].join('\n\n');
  }

  function dossier() {
    return courseBlocks.map((block, index) => {
      const current = state[index];
      const versions = block.v.map((version, step) => {
        const draft = current.versions[step];
        return [`Versión ${step + 1} · ${version.t}`,
          draft.evidence ? 'Evidencia registrada: ' + draft.evidence.name : 'Evidencia pendiente',
          ...Object.entries(fields).map(([field, label]) => label + '\n' + (draft[field] ?? ''))].join('\n');
      });
      return ['BLOQUE ' + (index + 1) + ' · ' + block.t, ...versions,
        block.ent.t + '\n' + current.deliverable,
        ...(current.deliverableDraft !== undefined ? ['Borrador del entregable\n' + current.deliverableDraft] : [])].join('\n\n');
    }).join('\n\n' + '─'.repeat(28) + '\n\n');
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
    if (!current || !current.versions.every(version => version.evidence)) return;
    const status = button.closest('.course-pdf').querySelector('[role="status"]');
    status.textContent = 'Preparando el PDF…';
    button.disabled = true;
    const draft = current.deliverableDraft?.trim();
    const deliverable = draft || current.deliverable;
    try {
      const pdf = await createCourseBlockPdf({
        number: number(index),
        title: block.t,
        versions: block.v.map((version, step) => {
          const entry = current.versions[step];
          return {
            title: version.t,
            file: entry.evidence.name,
            fields: Object.entries(fields).map(([field, label]) => [label, entry[field] || '—'])
          };
        }),
        deliverable: deliverable ? {
          title: (draft ? 'Borrador · ' : 'Entregable · ') + block.ent.t,
          text: deliverable
        } : null
      });
      downloadBlob('TIC-web-IA-bloque-' + number(index) + '.pdf', pdf);
      status.textContent = 'PDF listo para entregar en Teams.';
    } catch {
      status.textContent = 'No se pudo generar el PDF. Vuelve a intentarlo.';
    } finally {
      button.disabled = false;
    }
  }

  lesson.addEventListener('input', event => {
    const input = event.target;
    const field = input.dataset.field;
    if (!field) return;
    const current = state[active];
    if (field === 'deliverable') current.deliverableDraft = input.value;
    else current.versions[Number(input.form.dataset.version)][field] = input.value;
    save();
  });

  lesson.addEventListener('submit', event => {
    event.preventDefault();
    const form = event.target;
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
        if (!current.theory || index !== current.versions.findIndex(version => !version.evidence)) return;
        const entries = Object.keys(fields).map(field => [field, data.get(field).trim()]);
        if (entries.some(([, value]) => !value)) {
          message.textContent = 'Completa el prompt y las tres preguntas de la bitácora.';
          return;
        }
        const file = data.get('evidence');
        if (!file?.size || !extensions.includes(file.name.split('.').pop().toLowerCase())) {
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
        const wasComplete = current.complete;
        current.deliverable = value;
        delete current.deliverableDraft;
        current.complete = true;
        save();
        if (!wasComplete && active < total - 1) select(active + 1, true);
        else render(active === total - 1 ? 'download-prompt' : 'deliverable');
      }
    }
  });

  lesson.addEventListener('click', async event => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button.hasAttribute('data-download-block')) {
      await downloadBlock(button);
      return;
    }
    const current = state[active];
    if (button.id === 'build-draft') {
      const prompt = document.getElementById('prompt');
      if (prompt.value.trim() && !window.confirm('¿Sustituir el texto por un borrador de tus seis entregables?')) return;
      prompt.value = masterDraft();
      prompt.dispatchEvent(new Event('input', {bubbles: true}));
      prompt.focus();
    }
    if (button.id === 'download-prompt') download('prompt-maestro.txt', current.deliverable);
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
  document.getElementById('download-dossier').addEventListener('click', () => download('dossier-curso-ia-web.txt', dossier()));
  document.getElementById('print-unit').addEventListener('click', () => window.print());
  // El resumen impreso identifica las sesiones sin adelantar las consignas bloqueadas.
  document.getElementById('print-blocks').innerHTML = '<h2>Plan de trabajo</h2>' +
    courseBlocks.map((block, index) => `<article><h3>${number(index)} · ${block.t}</h3>
      <p>${block.obj}</p><p><strong>Entregable</strong> · ${block.ent.t}.</p></article>`).join('');

  window.addEventListener('hashchange', followHash);
  followHash();
})();
