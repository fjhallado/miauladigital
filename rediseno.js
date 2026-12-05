/* Mi Aula Digital · propuesta de rediseño.
   Mejoras de la capa «v2»: buscador de temas, carpetas de asignatura,
   laboratorio en portada y detalles de las páginas de asignatura y tema.
   No modifica datos.js ni novedades.js: solo los lee. */
(() => {
  'use strict';
  const script = document.currentScript;
  const base = new URL('.', script.src);
  const subjectsBase = new URL('asignaturas/', base);
  const subjects = window.AULA_MATERIAS || [];
  const news = window.AULA_NOVEDADES || [];
  const COLORS = {matematicas: 'var(--mat)', tecnologia: 'var(--tec)', 'fisica-quimica': 'var(--fyq)', tic: 'var(--tic)'};
  const TONES = {matematicas: 'math', tecnologia: 'tec', 'fisica-quimica': 'fyq', tic: 'tic'};
  const ICONS = [
    [/apunte|teor/i, '📘'], [/ficha|pdf|ejercicio/i, '✏️'], [/v[ií]deo/i, '🎬'],
    [/interactiv|reto|actividad/i, '🧩'], [/laboratorio|simulador/i, '🔬'], [/examen|prueba/i, '📝'],
    [/proyecto|curso/i, '🚀']
  ];
  const LABS = [
    ['Física', 'p·V', 'lab-physics', 'laboratorios/fisica.html', ['Laboratorio de gases', 'FactorLab']],
    ['Química', 'Fe', 'lab-chemistry', 'laboratorios/quimica.html', ['Tabla periódica interactiva']],
    ['Matemáticas', '∑', 'lab-maths', 'laboratorios/matematicas.html', ['Bingo Matemático', 'Carrera de Cerebros']],
    ['Tecnología', '◇', 'lab-technology', 'laboratorios/tecnologia.html', ['Laboratorio de vistas', 'Mesa de dibujo 2D']],
    ['Informática', '</>', 'lab-computing', 'laboratorios/informatica.html', ['Laboratorio HTML y CSS']]
  ];

  const el = (tag, props = {}, ...children) => {
    const node = Object.assign(document.createElement(tag), props);
    node.append(...children.filter(child => child != null));
    return node;
  };
  const unitTitle = unit => typeof unit === 'string' ? unit : unit.title;
  const fold = text => String(text || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const iconFor = type => (ICONS.find(([pattern]) => pattern.test(type || '')) || [, '📄'])[1];
  const unitUrl = (subject, unit) => unit.url
    ? new URL(unit.url, subjectsBase).href
    : new URL('tema.html?' + new URLSearchParams({asignatura: subject.id, unidad: unitTitle(unit)}), base).href;
  const subjectOf = name => subjects.find(subject => fold(name).includes(fold(subject.title).split(' ')[0]));

  /* ---------- Portada: carpetas de asignatura ---------- */
  const folders = document.getElementById('folders');
  if (folders) {
    for (const subject of subjects) {
      const units = subject.units.length;
      const resources = (subject.resources || []).length;
      const card = el('a', {className: 'folder ' + (TONES[subject.id] || ''), href: new URL(subject.id + '.html', subjectsBase).href},
        el('span', {className: 'folder-glyph', ariaHidden: 'true', textContent: subject.glyph}),
        el('h3', {textContent: subject.title}),
        el('p', {textContent: subject.desc}),
        el('span', {className: 'folder-meta'},
          el('span', {textContent: units + (units === 1 ? ' tema' : ' temas')}),
          resources ? el('span', {textContent: resources + (resources === 1 ? ' recurso' : ' recursos')}) : null));
      folders.append(el('li', {}, card));
    }
  }

  /* ---------- Portada: laboratorio ---------- */
  const labs = document.getElementById('lab-strip');
  if (labs) {
    for (const [name, symbol, tone, url, tools] of LABS) {
      labs.append(el('li', {}, el('a', {className: 'lab-tile ' + tone, href: new URL(url, base).href},
        el('span', {className: 'lab-symbol', ariaHidden: 'true', textContent: symbol}),
        el('h3', {textContent: 'Laboratorio de ' + name}),
        el('ul', {}, ...tools.map(tool => el('li', {textContent: tool}))))));
    }
  }

  /* ---------- Portada: novedades con color de asignatura ---------- */
  const newsList = document.getElementById('news-list');
  if (newsList) {
    const decorate = () => {
      newsList.querySelectorAll('.news-item:not([data-v2])').forEach(item => {
        item.dataset.v2 = '';
        const small = item.querySelector('small');
        const [date, ...rest] = (small?.textContent || '').split(' · ');
        const label = rest.join(' · ') || 'Mi Aula Digital';
        const subject = subjectOf(label);
        if (subject) item.style.setProperty('--c', COLORS[subject.id]);
        else if (/cafeter/i.test(label)) item.style.setProperty('--c', 'var(--cafe)');
        if (small) small.replaceChildren(el('span', {className: 'news-tag', textContent: label.replace(/^Mi Aula Digital · /, '')}), el('time', {textContent: date}));
      });
    };
    decorate();
    new MutationObserver(decorate).observe(newsList, {childList: true});
  }

  /* ---------- Buscador de temas ---------- */
  const finder = document.getElementById('finder-input');
  if (finder) {
    const results = document.getElementById('finder-results');
    const index = [];
    for (const subject of subjects) {
      index.push({title: subject.title, meta: 'Asignatura · ' + subject.desc, url: new URL(subject.id + '.html', subjectsBase).href, color: COLORS[subject.id]});
      subject.units.forEach((unit, i) => {
        const data = typeof unit === 'string' ? {title: unit} : unit;
        index.push({title: data.title, meta: subject.title + ' · Tema ' + (data.number ?? i + 1), extra: data.description, url: unitUrl(subject, data), color: COLORS[subject.id]});
      });
      for (const resource of subject.resources || []) {
        index.push({title: resource.title, meta: subject.title + ' · ' + (resource.type || 'Recurso'), extra: (resource.description || '') + ' ' + (resource.unit || ''), url: new URL(resource.url, subjectsBase).href, color: COLORS[subject.id]});
      }
    }
    for (const [name, , , url, tools] of LABS) {
      for (const tool of tools) index.push({title: tool, meta: 'Laboratorio de ' + name, url: new URL(url, base).href, color: 'var(--ink)'});
    }
    for (const item of index) item.haystack = fold(item.title + ' ' + item.meta + ' ' + (item.extra || ''));

    const highlight = (text, words) => {
      const span = el('strong');
      const plain = fold(text);
      let from = 0;
      const marks = [];
      for (const word of words) {
        const at = plain.indexOf(word);
        if (at >= 0) marks.push([at, at + word.length]);
      }
      marks.sort((a, b) => a[0] - b[0]);
      for (const [start, end] of marks) {
        if (start < from) continue;
        span.append(text.slice(from, start), el('mark', {textContent: text.slice(start, end)}));
        from = end;
      }
      span.append(text.slice(from));
      return span;
    };
    let active = -1;
    const options = () => [...results.querySelectorAll('a')];
    const select = next => {
      const list = options();
      list.forEach(option => option.removeAttribute('aria-selected'));
      active = list.length ? (next + list.length) % list.length : -1;
      if (active >= 0) {
        list[active].setAttribute('aria-selected', 'true');
        list[active].scrollIntoView({block: 'nearest'});
        finder.setAttribute('aria-activedescendant', list[active].id);
      } else finder.removeAttribute('aria-activedescendant');
    };
    const search = () => {
      const words = fold(finder.value).split(/\s+/).filter(word => word.length > 1);
      results.replaceChildren();
      active = -1;
      finder.removeAttribute('aria-activedescendant');
      if (!words.length) { results.hidden = true; finder.setAttribute('aria-expanded', 'false'); return; }
      const found = index
        .map(item => ({item, score: words.every(word => item.haystack.includes(word)) ? words.reduce((sum, word) => sum + (fold(item.title).includes(word) ? 2 : 1), 0) : 0}))
        .filter(entry => entry.score)
        .sort((a, b) => b.score - a.score)
        .slice(0, 8);
      if (found.length) {
        found.forEach(({item}, i) => {
          const link = el('a', {href: item.url, id: 'finder-option-' + i, role: 'option'},
            el('span', {className: 'dot', ariaHidden: 'true'}), highlight(item.title, words), el('small', {textContent: item.meta}));
          link.style.setProperty('--c', item.color);
          results.append(el('li', {role: 'presentation'}, link));
        });
      } else {
        results.append(el('li', {className: 'finder-empty', textContent: 'No hay temas con «' + finder.value.trim() + '». Prueba con otra palabra o entra en tu asignatura.'}));
      }
      results.hidden = false;
      finder.setAttribute('aria-expanded', 'true');
      document.getElementById('finder-status').textContent = found.length ? found.length + (found.length === 1 ? ' resultado' : ' resultados') : 'Sin resultados';
    };
    finder.addEventListener('input', search);
    finder.addEventListener('focus', () => { if (finder.value.trim()) search(); });
    finder.addEventListener('keydown', event => {
      if (event.key === 'ArrowDown') { event.preventDefault(); select(active + 1); }
      else if (event.key === 'ArrowUp') { event.preventDefault(); select(active - 1); }
      else if (event.key === 'Enter') {
        const list = options();
        const target = list[active >= 0 ? active : 0];
        if (target) { event.preventDefault(); location.href = target.href; }
      } else if (event.key === 'Escape') { results.hidden = true; finder.setAttribute('aria-expanded', 'false'); }
    });
    document.addEventListener('click', event => {
      if (!event.target.closest('.finder')) { results.hidden = true; finder.setAttribute('aria-expanded', 'false'); }
    });
    document.querySelectorAll('[data-finder-hint]').forEach(button => button.addEventListener('click', () => {
      finder.value = button.dataset.finderHint;
      finder.focus();
      search();
    }));
  }

  /* ---------- Página de asignatura ---------- */
  const course = subjects.find(subject => subject.id === document.body.dataset.course);
  const hero = document.querySelector('.page-hero');
  if (course && hero && document.getElementById('units')) {
    hero.classList.add('course-hero');
    hero.append(el('span', {className: 'course-glyph', ariaHidden: 'true', textContent: course.glyph}));
    const resources = course.resources || [];
    const ready = course.units.filter(unit => unit.url || resources.some(resource => resource.unit === unitTitle(unit))).length;
    const stats = el('ul', {className: 'course-stats', ariaLabel: 'Resumen de la asignatura'},
      el('li', {textContent: course.units.length + ' temas'}),
      el('li', {textContent: ready + ' con materiales'}),
      el('li', {textContent: resources.length + ' recursos'}));
    hero.querySelector('.buttons')?.before(stats);

    const jump = el('ul', {className: 'unit-jump', ariaLabel: 'Ir a un tema'});
    document.querySelectorAll('#units .unit-card').forEach((card, i) => {
      card.id = 'tema-' + (i + 1);
      const heading = card.querySelector('h3');
      const match = heading?.textContent.match(/^(\d+)\s·\s(.*)$/);
      if (match) heading.replaceChildren(el('span', {className: 'unit-num', textContent: String(+match[1])}), match[2]);
      const status = card.querySelector('.unit-resource-count');
      if (status && !/preparaci/i.test(status.textContent)) status.classList.add('is-ready');
      else card.classList.add('is-soon');
      jump.append(el('li', {}, el('a', {href: '#tema-' + (i + 1), textContent: (match ? +match[1] + '. ' + match[2] : heading?.textContent || 'Tema ' + (i + 1))})));
    });
    document.getElementById('units').before(jump);
  }

  /* ---------- Página de tema ---------- */
  if (document.getElementById('topic-content')) {
    const id = new URLSearchParams(location.search).get('asignatura') || '';
    const match = subjects.find(subject => subject.id === id || subject.aliases?.includes(id));
    if (match) document.body.dataset.course = match.id;
  }

  /* ---------- Iconos por tipo de recurso ---------- */
  document.querySelectorAll('.resource .tag').forEach(tag => { tag.dataset.icon = iconFor(tag.textContent); });
})();
