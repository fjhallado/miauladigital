'use strict';

const diagram = document.getElementById('moeller-order');
const rows = document.querySelectorAll('.orbital-capacity tbody tr');
const orbitalCounts = Object.fromEntries([...rows].map(row => [row.dataset.family, Number(row.cells[2].textContent)]));
const fillingOrder = [...diagram.querySelectorAll('[data-fill-order]')].map(cell => cell.dataset.fillOrder);
const element = document.getElementById('orbital-element');
const stepButton = document.getElementById('orbital-step');
const resetButton = document.getElementById('orbital-reset');
const status = document.getElementById('orbital-status');
const meter = document.getElementById('orbital-count');
const result = document.getElementById('orbital-result');
const layers = document.getElementById('orbital-layers');
const boxes = document.getElementById('orbital-box-list');
let step = 0;

function configuration(total) {
  const sublevels = [];
  let remaining = total;
  for (const name of fillingOrder) {
    if (!remaining) break;
    const orbitals = orbitalCounts[name.at(-1)];
    const electrons = Math.min(remaining, orbitals * 2);
    sublevels.push({name, orbitals, electrons});
    remaining -= electrons;
  }
  return sublevels;
}

function renderBoxes({name, orbitals, electrons}) {
  const group = document.createElement('div');
  group.className = 'sim-orbital-group';
  group.setAttribute('role', 'img');

  const label = document.createElement('strong');
  label.textContent = name;
  label.setAttribute('aria-hidden', 'true');
  group.append(label);

  const occupancy = [];
  for (let box = 0; box < orbitals; box++) {
    const arrows = document.createElement('span');
    const paired = electrons > box + orbitals;
    const single = electrons > box;
    arrows.textContent = paired ? '↑↓' : single ? '↑' : '';
    arrows.setAttribute('aria-hidden', 'true');
    occupancy.push(paired ? 'dos electrones' : single ? 'un electrón' : 'vacío');
    group.append(arrows);
  }
  group.setAttribute('aria-label', name + '. Orbitales: ' + occupancy.join(', '));
  return group;
}

function render() {
  const total = Number(element.value);
  const sublevels = configuration(total);
  const filled = sublevels.slice(0, step);
  const placed = filled.reduce((sum, sublevel) => sum + sublevel.electrons, 0);
  const complete = placed === total;

  meter.max = total;
  meter.value = placed;
  stepButton.disabled = complete;
  resetButton.disabled = step === 0;
  status.textContent = placed + ' de ' + total + ' electrones colocados. ' +
    (complete ? 'Configuración completa.' : 'Siguiente subnivel: ' + sublevels[step].name + '.');

  result.replaceChildren(...filled.map(({name, electrons}) => {
    const notation = document.createElement('b');
    const count = document.createElement('sup');
    count.textContent = electrons;
    notation.append(name, count, ' ');
    return notation;
  }));
  const counts = {};
  for (const {name, electrons} of filled) {
    const level = Number(name[0]);
    counts[level] = (counts[level] || 0) + electrons;
  }
  layers.textContent = step
    ? 'Por capas · ' + Object.entries(counts).map(([level, count]) => 'n = ' + level + ' (' + count + ')').join(' · ')
    : '';
  boxes.replaceChildren(...filled.map(renderBoxes));
}

function reset() {
  step = 0;
  render();
}

element.addEventListener('change', reset);
resetButton.addEventListener('click', reset);
stepButton.addEventListener('click', () => {
  step++;
  render();
});
render();
document.getElementById('orbital-simulator').hidden = false;

const printButton = document.getElementById('print-orbitales');
const exercises = [...document.querySelectorAll('.orbital-exercises details')];
let closedBeforePrint;
window.addEventListener('beforeprint', () => {
  closedBeforePrint ??= exercises.filter(exercise => !exercise.open);
  closedBeforePrint.forEach(exercise => { exercise.open = true; });
});
window.addEventListener('afterprint', () => {
  closedBeforePrint?.forEach(exercise => { exercise.open = false; });
  closedBeforePrint = undefined;
});
printButton.addEventListener('click', () => window.print());
printButton.hidden = false;
