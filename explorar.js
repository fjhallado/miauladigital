'use strict';

const directory = [
  ['laboratorios', 'Laboratorio de Física', 'Leyes de los gases y conversión de unidades con FactorLab.', 'laboratorios/fisica.html'],
  ['laboratorios', 'Laboratorio de Matemáticas', 'Bingo Matemático y Carrera de Cerebros para practicar cálculo mental.', 'laboratorios/matematicas.html'],
  ['laboratorios', 'Laboratorio de Química', 'Practica con la tabla periódica, los símbolos, grupos y valencias.', 'laboratorios/quimica.html'],
  ['laboratorios', 'Laboratorio de Tecnología', 'Vistas, dibujo, planos en 2D y acotación.', 'laboratorios/tecnologia.html'],
  ['laboratorios', 'Laboratorio de Informática', 'Edita y prueba código HTML y CSS.', 'laboratorios/informatica.html'],
  ['laboratorios', 'Simulador de las leyes de los gases', 'Explora cómo cambian la presión, el volumen y la temperatura.', 'recursos/fisica-quimica-2eso/laboratorio-gases/index.html'],
  ['laboratorios', 'FactorLab', 'Convierte unidades mediante factores de conversión.', 'recursos/fisica-quimica-2eso/conversiones-compuestas/index.html'],
  ['laboratorios', 'Tabla periódica interactiva', 'Practica símbolos, ubica elementos y explora valencias y familias.', 'recursos/tabla-periodica/index.html'],
  ['laboratorios', 'Laboratorio de vistas', 'Dibuja el alzado, la planta y el perfil de una figura.', 'recursos/tecnologia-1eso/laboratorio-vistas/index.html'],
  ['laboratorios', 'Mesa de dibujo 2D', 'Dibuja, mide y acota un plano.', 'recursos/tecnologia-1eso/planos-2d/index.html'],
  ['laboratorios', 'Laboratorio HTML y CSS', 'Edita páginas web y comprueba el resultado.', 'recursos/tic-2bach/laboratorio.html'],
  ['juegos', 'Bingo Matemático', 'Resuelve operaciones y juega con tu grupo.', 'bingo-matematico.html'],
  ['juegos', 'Carrera de Cerebros', 'Compite en una carrera de cálculo mental.', 'https://classroom-impostor.onrender.com/carrera.html'],
  ['juegos', 'El Impostor', 'Comparte el código de sala para jugar en grupo.', 'juegos/impostor.html'],
  ['juegos', 'Arcade Escolar', 'Minijuegos de reflejos y habilidad.', 'juegos/arcade-escolar.html'],
  ['juegos', 'Minijuegos del recreo', 'Memoria escolar y partidas rápidas.', 'juegos/recreo.html'],
  ['temas', 'Densidad de los materiales', 'Compara madera y aluminio y utiliza la calculadora de densidad.', 'recursos/fisica-quimica-2eso/tema2-materia-estados/index.html#apartado-2', 'Física y Química']
];

const normalize = value => String(value || '').normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();
const labels = {
  temas: 'Tema y apuntes',
  actividades: 'Actividad',
  laboratorios: 'Laboratorio',
  juegos: 'Juego'
};
const entries = [];
const root = new URL('.', location.href);
const subjectDirectory = new URL('asignaturas/', root);
const visited = new Map();

function add(group, title, description, href, subject = '') {
  const resolved = new URL(href, root);
  if (!['http:', 'https:'].includes(resolved.protocol)) return;
  const url = resolved.href;
  const titleText = normalize(title);
  const searchText = normalize([title, subject, description, labels[group]].join(' '));
  const existing = visited.get(url);
  if (existing) {
    existing.searchText += ' ' + searchText;
    return;
  }
  const entry = {group, title, titleText, description, url, subject, searchText};
  entries.push(entry);
  visited.set(url, entry);
}

for (const item of directory) add(...item);
for (const subject of window.AULA_MATERIAS || []) {
  const resources = subject.resources || [];
  for (const rawUnit of subject.units || []) {
    const unit = typeof rawUnit === 'string' ? {title: rawUnit} : rawUnit;
    if (!unit.url && !resources.some(resource => resource.unit === unit.title && resource.url)) continue;
    const url = unit.url ? new URL(unit.url, subjectDirectory) :
      new URL('tema.html?' + new URLSearchParams({asignatura: subject.id, unidad: unit.title}), root);
    add('temas', unit.title, unit.description, url, subject.title);
  }
  for (const item of resources) {
    if (!item.url) continue;
    const group = /apuntes|teor[ií]a/i.test(item.type) ? 'temas' : 'actividades';
    add(group, item.title, item.description, new URL(item.url, subjectDirectory), subject.title);
  }
}

const form = document.querySelector('.catalog-search');
const input = document.getElementById('catalog-query');
const buttons = [...document.querySelectorAll('[data-filter]')];
const list = document.getElementById('catalog-results');
const status = document.getElementById('catalog-status');
const more = document.getElementById('catalog-more');
const pageSize = 12;
let filter = 'todo';
let limit = pageSize;

function card(item) {
  const article = document.createElement('article');
  article.className = 'search-result';
  const tag = document.createElement('span');
  tag.className = 'aula-tag';
  tag.textContent = item.subject ? labels[item.group] + ' · ' + item.subject : labels[item.group];
  const heading = document.createElement('h2');
  const link = document.createElement('a');
  link.className = 'aula-text-link';
  link.href = item.url;
  link.textContent = item.title;
  heading.append(link);
  article.append(tag, heading);
  if (item.description) {
    const description = document.createElement('p');
    description.textContent = item.description;
    article.append(description);
  }
  return article;
}

function render() {
  const words = normalize(input.value).match(/[\p{L}\p{N}]+/gu) || [];
  const matches = entries
    .filter(item => (filter === 'todo' || filter === item.group) && words.every(word => item.searchText.includes(word)))
    .map(item => ({item, score: words.filter(word => item.titleText.includes(word)).length}))
    .sort((a, b) => b.score - a.score || a.item.title.localeCompare(b.item.title, 'es'));
  const shown = matches.slice(0, limit);
  list.replaceChildren(...shown.map(({item}) => card(item)));
  status.textContent = matches.length > 1 ? matches.length + ' recursos · Se muestran ' + shown.length :
    matches.length === 1 ? '1 recurso' : 'No hay resultados. Prueba otra palabra o cambia el filtro.';
  more.hidden = limit >= matches.length;
  for (const button of buttons) button.setAttribute('aria-pressed', String(button.dataset.filter === filter));
}

function syncUrl() {
  const url = new URL(location.href);
  const query = input.value.trim();
  if (query) url.searchParams.set('q', query);
  else url.searchParams.delete('q');
  if (filter === 'todo') url.searchParams.delete('tipo');
  else url.searchParams.set('tipo', filter);
  history.replaceState(null, '', url);
  limit = pageSize;
  render();
}

const params = new URLSearchParams(location.search);
input.value = params.get('q') || '';
if (Object.hasOwn(labels, params.get('tipo'))) filter = params.get('tipo');
form.addEventListener('submit', event => {
  event.preventDefault();
  syncUrl();
});
input.addEventListener('input', syncUrl);
for (const button of buttons) {
  button.addEventListener('click', () => {
    filter = button.dataset.filter;
    syncUrl();
  });
}
more.addEventListener('click', () => {
  const previous = limit;
  limit += pageSize;
  render();
  list.children[previous]?.querySelector('a').focus();
});
render();
