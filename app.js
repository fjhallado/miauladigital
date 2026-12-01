"use strict";

const subjects = window.AULA_MATERIAS || [];

function subjectCard(subject) {
  const card = document.createElement('a');
  card.className = 'subject-card ' + subject.tone;
  card.href = 'asignaturas/' + subject.id + '.html';
  card.innerHTML = '<div class="icon-wrap" aria-hidden="true"></div><h3></h3><p></p><span class="arrow">Entrar en la asignatura →</span>';
  card.querySelector('.icon-wrap').textContent = subject.glyph;
  card.querySelector('h3').textContent = subject.title;
  card.querySelector('p').textContent = subject.desc;
  return card;
}

function unitCard(subject, unit, index) {
  const item = typeof unit === 'string' ? {title: unit} : unit;
  const card = document.createElement('article');
  card.className = 'unit unit-card';
  if (item.image) {
    const image = document.createElement('img');
    image.className = 'unit-cover';
    image.src = item.image;
    image.alt = 'Portada de ' + item.title;
    image.loading = 'lazy';
    card.append(item.coverLines && window.crearPortadaConTitulo ? crearPortadaConTitulo(image, item.coverLines) : image);
  }
  const body = document.createElement('div');
  body.className = 'unit-body';
  const heading = document.createElement('h3');
  heading.textContent = String(item.number ?? index + 1).padStart(2, '0') + ' · ' + item.title;
  body.append(heading);
  if (item.description) {
    const description = document.createElement('p');
    description.textContent = item.description;
    body.append(description);
  }
  const count = (subject.resources || []).filter(resource => resource.unit === item.title).length;
  const status = document.createElement('span');
  status.className = 'unit-resource-count';
  status.textContent = item.url ? 'Curso interactivo disponible' :
    count ? count + (count === 1 ? ' recurso disponible' : ' recursos disponibles') : 'Materiales en preparación';

  const link = document.createElement('a');
  link.href = item.url || '../tema.html?' + new URLSearchParams({asignatura: subject.id, unidad: item.title});
  link.className = 'unit-link';
  link.textContent = 'Entrar en el tema →';
  link.setAttribute('aria-label', 'Abrir tema ' + item.title);
  body.append(status, link);
  card.append(body);
  return card;
}

function resourceCard(item) {
  const article = document.createElement('article');
  article.className = 'resource';
  if (item.image) {
    const image = document.createElement('img');
    image.src = item.image;
    image.alt = 'Imagen del recurso: ' + (item.title || '');
    image.loading = 'lazy';
    image.className = 'resource-thumb';
    article.append(image);
  }
  if (item.unit) {
    const unit = document.createElement('small');
    unit.className = 'resource-unit';
    unit.textContent = 'Unidad: ' + item.unit;
    article.append(unit);
  }
  const tag = document.createElement('span');
  tag.className = 'tag';
  tag.textContent = item.type || 'Recurso';
  const heading = document.createElement('h3');
  heading.textContent = item.title || 'Recurso';
  const description = document.createElement('p');
  description.textContent = item.description || '';
  const link = document.createElement('a');
  link.textContent = 'Abrir recurso →';
  link.href = item.url;
  if (/^https?:\/\//i.test(item.url)) {
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
  }
  article.append(tag, heading, description, link);
  return article;
}

function renderResources(root, resources, emptyMessage) {
  if (resources.length) {
    root.append(...resources.map(resourceCard));
  } else {
    const notice = document.createElement('p');
    notice.className = 'notice';
    notice.textContent = emptyMessage;
    root.append(notice);
  }
}

const grid = document.getElementById('subject-grid');
if (grid) grid.append(...subjects.map(subjectCard));

const subject = subjects.find(item => item.id === document.body.dataset.course);
if (subject) {
  if (document.title === 'Mi Aula Digital') document.title = subject.title + ' | Mi Aula Digital';
  document.getElementById('course-title').textContent = subject.title;
  document.getElementById('course-breadcrumb').textContent = subject.title;
  document.getElementById('course-description').textContent = subject.desc;
  document.getElementById('units').append(...subject.units.map((unit, index) => unitCard(subject, unit, index)));

  const resources = subject.resources || [];
  const isInteractive = item => (item.type || '').toLowerCase().startsWith('actividad interactiva');
  renderResources(document.getElementById('extra-resources'), resources.filter(item => !isInteractive(item)),
    'Próximamente: nuevos recursos para esta materia.');
  renderResources(document.getElementById('interactive-resources'), resources.filter(isInteractive),
    'Próximamente: nuevas actividades interactivas.');
}
