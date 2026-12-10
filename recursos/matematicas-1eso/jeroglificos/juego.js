import { levels, types } from './retos.js';

const byId = id => document.getElementById(id);
const setup = byId('setup');
const play = byId('play');
const finished = byId('finished');
const answerForm = byId('answer-form');
const answerInput = byId('answer');
const hintButton = byId('hint');
const hintText = byId('hint-text');
const feedback = byId('feedback');
const nextButton = byId('next');
const board = byId('challenge-clues');

const shapeNames = { '✦': 'estrella', '◆': 'rombo', '▲': 'triángulo', '●': 'círculo', '■': 'cuadrado' };
const spokenOperators = { '+': 'más', '−': 'menos', '=': 'igual a', '×': 'por' };
let level;
let index;
let correct;
let revealed;
let hintsUsed;
let answered;

function currentChallenge() {
  return level.challenges[index];
}

function element(tag, className = '', value = '') {
  const node = document.createElement(tag);
  node.className = className;
  node.textContent = value;
  return node;
}

function numberTile(value) {
  const tile = element('span', 'jer-tile', value === null ? '·' : value);
  if (value === '?') tile.classList.add('jer-missing');
  return tile;
}

function spokenNumber(value) {
  if (value === null) return 'casilla sin rellenar';
  return value === '?' ? 'casilla buscada' : String(value);
}

function showEquations(rows) {
  for (const equation of rows) {
    const row = element('p', 'jer-equation');
    const words = equation.split(' ');
    const accessible = words.map(word => shapeNames[word] || spokenOperators[word] || word).join(' ');
    row.append(element('span', 'jer-sr', accessible));
    for (const word of words) {
      const token = element('span', shapeNames[word] ? 'jer-figure' : '', word);
      token.setAttribute('aria-hidden', 'true');
      row.append(token);
    }
    board.append(row);
  }
}

function showTiles(values, label, parent) {
  const row = element('div', 'jer-tile-row');
  row.setAttribute('role', 'img');
  row.setAttribute('aria-label', label + ' ' + values.map(spokenNumber).join(', '));
  for (const value of values) {
    const tile = numberTile(value);
    tile.setAttribute('aria-hidden', 'true');
    row.append(tile);
  }
  parent.append(row);
}

function showGrid(grid) {
  const table = element('table', 'jer-grid');
  table.append(element('caption', 'jer-sr', 'Cuadrícula con totales por fila y columna'));
  const head = table.createTHead().insertRow();
  for (const label of ['Fila', ...grid.columnTotals.map((_, offset) => 'Col. ' + (offset + 1)), 'Suma']) {
    const header = element('th', '', label);
    header.scope = 'col';
    head.append(header);
  }
  const body = table.createTBody();
  for (const [offset, values] of grid.rows.entries()) {
    const row = body.insertRow();
    const label = element('th', '', String(offset + 1));
    label.scope = 'row';
    row.append(label);
    for (const value of [...values, grid.rowTotals[offset]]) {
      const cell = row.insertCell();
      const tile = numberTile(value);
      if (value === null || value === '?') {
        tile.setAttribute('aria-hidden', 'true');
        cell.append(element('span', 'jer-sr', spokenNumber(value)));
      }
      cell.append(tile);
    }
    row.lastElementChild.className = 'jer-total';
  }
  const foot = table.createTFoot().insertRow();
  foot.className = 'jer-total';
  const label = element('th', '', 'Suma');
  label.scope = 'row';
  foot.append(label);
  for (const total of grid.columnTotals) foot.insertCell().append(numberTile(total));
  foot.insertCell();
  board.append(table);
}

function showClues(type, clues) {
  board.replaceChildren();
  switch (type) {
    case 'series':
      showTiles(clues, 'Sucesión.', board);
      break;
    case 'piramides':
      clues.forEach((row, i) => showTiles(row, 'Fila ' + (i + 1) + '.', board));
      break;
    case 'cuadriculas':
      showGrid(clues);
      break;
    default:
      showEquations(clues);
  }
}

function updateScore() {
  byId('round-score').textContent = correct === 1 ? '1 acierto' : correct + ' aciertos';
  byId('round-progress').value = index + Number(answered);
}

function showChallenge() {
  const challenge = currentChallenge();
  answered = false;
  byId('round-status').textContent = level.name + ' · Reto ' + (index + 1) + ' de ' + level.challenges.length;
  updateScore();
  byId('challenge-title').textContent = challenge.title;
  byId('challenge-type').textContent = types[challenge.type].name;
  byId('challenge-rule').textContent = types[challenge.type].rule;
  byId('challenge-question').textContent = challenge.question;
  showClues(challenge.type, challenge.clues);
  answerForm.reset();
  answerInput.readOnly = false;
  answerForm.querySelector('button').disabled = false;
  answerInput.removeAttribute('aria-invalid');
  feedback.textContent = '';
  feedback.className = 'jer-feedback';
  hintButton.setAttribute('aria-expanded', 'false');
  hintText.hidden = true;
  hintText.textContent = '';
  byId('help-actions').hidden = false;
  nextButton.hidden = true;
  byId('challenge-title').focus();
}

function startRound() {
  index = 0;
  correct = 0;
  revealed = 0;
  hintsUsed = 0;
  byId('round-progress').max = level.challenges.length;
  setup.hidden = true;
  finished.hidden = true;
  play.hidden = false;
  showChallenge();
}

function resolveChallenge(solved) {
  if (answered) return;
  answered = true;
  if (solved) correct++;
  else revealed++;
  const challenge = currentChallenge();
  answerInput.readOnly = true;
  answerInput.removeAttribute('aria-invalid');
  answerForm.querySelector('button').disabled = true;
  byId('help-actions').hidden = true;
  hintText.hidden = true;
  updateScore();
  feedback.className = 'jer-feedback ' + (solved ? 'jer-correct' : 'jer-solution');
  feedback.textContent = (solved ? '¡Correcto! ' : 'Solución · ') + challenge.solution;
  nextButton.textContent = index + 1 === level.challenges.length ? 'Ver resumen' : 'Siguiente reto';
  nextButton.hidden = false;
  nextButton.focus();
}

setup.addEventListener('submit', event => {
  event.preventDefault();
  level = levels[new FormData(setup).get('level')];
  startRound();
});

answerForm.addEventListener('submit', event => {
  event.preventDefault();
  if (answered) return;
  const value = answerInput.value.trim();
  if (/^\d+$/.test(value) && Number(value) === currentChallenge().answer) {
    resolveChallenge(true);
    return;
  }
  feedback.className = 'jer-feedback jer-retry';
  feedback.textContent = /^\d+$/.test(value)
    ? 'Ese número no encaja. Revisa las pistas e inténtalo otra vez.'
    : 'Escribe un número entero usando cifras.';
  answerInput.setAttribute('aria-invalid', 'true');
  answerInput.focus();
  answerInput.select();
});

answerInput.addEventListener('input', () => answerInput.removeAttribute('aria-invalid'));
hintButton.addEventListener('click', () => {
  if (hintText.hidden) hintsUsed++;
  hintButton.setAttribute('aria-expanded', 'true');
  hintText.textContent = currentChallenge().hint;
  hintText.hidden = false;
  hintText.focus();
});
hintText.tabIndex = -1;
byId('reveal').addEventListener('click', () => resolveChallenge(false));
nextButton.addEventListener('click', () => {
  index++;
  if (index < level.challenges.length) {
    showChallenge();
    return;
  }
  play.hidden = true;
  byId('result').textContent = correct + ' de ' + level.challenges.length + ' retos acertados';
  byId('result-details').textContent = 'Pistas utilizadas: ' + hintsUsed + ' · Soluciones consultadas: ' + revealed;
  finished.hidden = false;
  byId('finished-title').focus();
});
byId('replay').addEventListener('click', startRound);
byId('change-level').addEventListener('click', () => {
  finished.hidden = true;
  setup.hidden = false;
  byId('setup-title').focus();
});
setup.querySelector('button[type="submit"]').disabled = false;
