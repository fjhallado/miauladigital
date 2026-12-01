'use strict';

const diagram = document.getElementById('moeller-order');
const rows = document.querySelectorAll('.orbital-capacity tbody tr');
const orbitalCounts = Object.fromEntries([...rows].map(row => [row.dataset.family, Number(row.cells[2].textContent)]));
const fillingOrder = [...diagram.querySelectorAll('[data-fill-order]')].map(cell => cell.dataset.fillOrder);
const marking = window.MAD_PERIODIC_MARKING;
const search = document.getElementById('orbital-search');
const element = document.getElementById('orbital-element');
const stepButton = document.getElementById('orbital-step');
const resetButton = document.getElementById('orbital-reset');
const status = document.getElementById('orbital-status');
const basis = document.getElementById('orbital-basis');
const meter = document.getElementById('orbital-count');
const result = document.getElementById('orbital-result');
const layers = document.getElementById('orbital-layers');
const boxes = document.getElementById('orbital-box-list');
const noElementMatch = 'Prueba con otro nombre, símbolo o número atómico.';
const theoreticalBasis = 'Configuración teórica de referencia para este elemento superpesado.';
let step = 0;

// Ocupaciones que difieren del diagrama de Möller en la base ASD del NIST (Z = 1–108).
// El orden del diagrama coincide con las configuraciones teóricas de PubChem para Mt–Og.
const exceptions = {
  24: {'4s': 1, '3d': 5},
  29: {'4s': 1, '3d': 10},
  41: {'5s': 1, '4d': 4},
  42: {'5s': 1, '4d': 5},
  44: {'5s': 1, '4d': 7},
  45: {'5s': 1, '4d': 8},
  46: {'5s': 0, '4d': 10},
  47: {'5s': 1, '4d': 10},
  57: {'4f': 0, '5d': 1},
  58: {'4f': 1, '5d': 1},
  64: {'4f': 7, '5d': 1},
  78: {'6s': 1, '5d': 9},
  79: {'6s': 1, '5d': 10},
  89: {'5f': 0, '6d': 1},
  90: {'5f': 0, '6d': 2},
  91: {'5f': 2, '6d': 1},
  92: {'5f': 3, '6d': 1},
  93: {'5f': 4, '6d': 1},
  96: {'5f': 7, '6d': 1},
  103: {'6d': 0, '7p': 1}
};

function configuration(total) {
  const sublevels = [];
  let remaining = total;
  for (const name of fillingOrder) {
    const orbitals = orbitalCounts[name.at(-1)];
    const usual = Math.min(remaining, orbitals * 2);
    const electrons = exceptions[total]?.[name] ?? usual;
    if (electrons) sublevels.push({name, orbitals, electrons});
    remaining -= usual;
  }
  return sublevels;
}

function hundBoxes(orbitalCount, electrons) {
  return Array.from({length: orbitalCount}, (_, index) => {
    if (electrons > index + orbitalCount) return ['↑', '↓'];
    return electrons > index ? ['↑'] : [];
  });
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
  for (const spins of hundBoxes(orbitals, electrons)) {
    const arrows = document.createElement('span');
    arrows.textContent = spins.join('');
    arrows.setAttribute('aria-hidden', 'true');
    occupancy.push(['vacío', 'un electrón', 'dos electrones'][spins.length]);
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
  const complete = total > 0 && placed === total;

  meter.max = total || 1;
  meter.value = placed;
  meter.hidden = !total;
  stepButton.disabled = !total || complete;
  resetButton.disabled = step === 0;
  status.textContent = total
    ? 'Electrones mostrados · ' + placed + ' de ' + total + '. ' +
      (complete ? 'Configuración completa.' : 'Siguiente subnivel: ' + sublevels[step].name + '.')
    : 'Sin coincidencias. ' + noElementMatch;
  if (total >= 104) {
    basis.textContent = theoreticalBasis;
  } else if (exceptions[total]) {
    basis.textContent = 'Excepción al orden de Möller. Los pasos muestran la ocupación de referencia del estado fundamental, ordenada por subniveles según el diagrama.';
  } else {
    basis.textContent = '';
  }
  basis.hidden = !basis.textContent;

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

const searchKey = text => text.trim().toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '');

function mountElementPicker(search, select, initial, onChange) {
  const {elements} = marking;
  let selected = initial;

  function updateSelection() {
    if (select.value) selected = select.value;
    onChange(Number(select.value));
  }

  function filterElements() {
    const query = searchKey(search.value);
    const previous = select.value;
    const exact = query && elements.find(({n, symbol}) => String(n) === query || symbol.toLowerCase() === query ||
      marking.correct({n, type: 'nombres', answer: query}));
    const matches = exact ? [exact] : elements.filter(({n, name, symbol}) =>
      searchKey(name).includes(query) || symbol.toLowerCase().startsWith(query) || String(n).startsWith(query));
    select.replaceChildren(...matches.map(({n, name, symbol}) => new Option(n + ' · ' + symbol + ' · ' + name, n)));
    if (matches.some(({n}) => String(n) === selected)) select.value = selected;
    select.disabled = matches.length === 0;
    if (select.disabled) select.add(new Option('Sin coincidencias', ''));
    if (select.value !== previous) updateSelection();
  }

  search.addEventListener('input', filterElements);
  select.addEventListener('change', updateSelection);
  filterElements();
}

if (marking) {
  resetButton.addEventListener('click', reset);
  stepButton.addEventListener('click', () => {
    step++;
    render();
  });
  mountElementPicker(search, element, '8', reset);
  document.getElementById('orbital-simulator').hidden = false;
}

function mountRuleLab() {
  const lab = document.getElementById('reparto');
  const get = id => document.getElementById(id);
  const challenge = get('rule-challenge');
  const ruleBasis = get('rule-basis');
  const rack = get('rule-boxes');
  const spinButtons = [...lab.querySelectorAll('[data-spin]')];
  const formula = get('rule-config');
  const progress = get('rule-progress');
  const singleCount = get('rule-single');
  const pairCount = get('rule-pairs');
  const feedback = get('rule-feedback');
  const undo = get('rule-undo');
  const clear = get('rule-reset');
  const solution = get('rule-solution');
  let target, buttons, moves, spin;

  function distribution() {
    const slots = buttons.map(() => []);
    for (const move of moves) slots[move.index].push(move.spin);
    return slots;
  }

  function explain(title, description, tone) {
    const heading = document.createElement('strong');
    const text = document.createElement('p');
    heading.textContent = title;
    text.textContent = description;
    feedback.dataset.tone = tone;
    feedback.replaceChildren(heading, text);
  }

  function assess(placed, singles, pairs) {
    const total = moves.length;
    if (!target) {
      explain('Sin coincidencias', noElementMatch, 'neutral');
    } else if (!total) {
      explain('Empieza por una caja vacía', 'Elige una flecha y pulsa la caja donde quieras colocar el primer electrón.', 'neutral');
    } else if (pairs && singles.length + pairs < placed.length) {
      explain('Hund · Emparejamiento temprano', 'El par respeta Pauli. Para obtener el reparto de menor energía, ocupa primero las cajas vacías con flechas paralelas.', 'review');
    } else if (new Set(singles.flat()).size > 1) {
      explain('Hund · Alinea los espines', 'Los electrones desapareados deben tener flechas en el mismo sentido en el reparto de menor energía.', 'review');
    } else if (total === target) {
      explain('Reparto correcto', 'Has colocado todos los electrones respetando Pauli y Hund.', 'success');
    } else {
      const empty = placed.some(box => box.length === 0);
      explain('Reparto correcto hasta aquí', empty ? 'Continúa en una caja vacía con una flecha paralela.' :
        'Todas las cajas están ocupadas. Puedes empezar a formar pares con flechas opuestas.', 'success');
    }
  }

  function paint() {
    const placed = distribution();
    const singles = placed.filter(box => box.length === 1);
    const pairs = placed.filter(box => box.length === 2).length;
    const unit = target === 1 ? ' electrón colocado' : ' electrones colocados';
    progress.textContent = target ? moves.length + ' de ' + target + unit : '';
    singleCount.textContent = singles.length;
    pairCount.textContent = pairs;
    undo.disabled = clear.disabled = moves.length === 0;
    placed.forEach((box, index) => {
      const button = buttons[index];
      button.dataset.occupied = String(box.length);
      button.firstElementChild.textContent = box.join('');
      const occupancy = box.length ? box.map(arrow => arrow === '↑' ? 'arriba' : 'abajo').join(' y ') : 'vacío';
      button.setAttribute('aria-label', 'Orbital ' + (index + 1) + ', ' + occupancy);
    });
    assess(placed, singles, pairs);
  }

  function addElectron(index) {
    const box = distribution()[index];
    if (box.length === 2) {
      explain('Pauli · Caja completa', 'Esa caja ya contiene dos electrones con espines opuestos. Deshaz el último movimiento si quieres cambiar el reparto.', 'review');
    } else if (box.includes(spin)) {
      explain('Pauli · Espines iguales', 'Dos electrones en la misma caja deben tener espines opuestos. Cambia la flecha o elige otra caja.', 'review');
    } else if (moves.length === target) {
      explain('Ya has colocado todos los electrones', 'Deshaz el último movimiento o vacía las cajas para probar otro reparto.', 'neutral');
    } else {
      moves.push({index, spin});
      paint();
    }
  }

  function selectSpin(arrow) {
    spin = arrow;
    for (const button of spinButtons) button.setAttribute('aria-pressed', String(button.dataset.spin === arrow));
  }

  function loadChallenge() {
    const [name, count] = challenge.value.split(':');
    target = Number(count || 0);
    formula.replaceChildren();
    if (target) {
      const exponent = document.createElement('sup');
      exponent.textContent = target;
      formula.append(name, exponent);
    }
    solution.disabled = !target;
    for (const button of spinButtons) button.disabled = !target;
    buttons = Array.from({length: orbitalCounts[name.at(-1)] || 0}, (_, index) => {
      const button = document.createElement('button');
      const slot = document.createElement('span');
      const label = document.createElement('small');
      button.type = 'button';
      button.className = 'rule-orbital';
      slot.className = 'rule-slot';
      label.textContent = name + ' · ' + (index + 1);
      button.append(slot, label);
      button.addEventListener('click', () => addElectron(index));
      return button;
    });
    rack.replaceChildren(...buttons);
    moves = [];
    selectSpin('↑');
    paint();
  }

  function loadElement(total) {
    const superscript = '⁰¹²³⁴⁵⁶⁷⁸⁹';
    const options = configuration(total).map(({name, electrons}) => {
      const exponent = String(electrons).replace(/\d/g, digit => superscript[digit]);
      return new Option(name + exponent, name + ':' + electrons);
    });
    challenge.disabled = !options.length;
    challenge.replaceChildren(...(options.length ? options : [new Option('Sin subniveles', '')]));
    challenge.selectedIndex = challenge.options.length - 1;
    ruleBasis.hidden = total < 104;
    ruleBasis.textContent = ruleBasis.hidden ? '' : theoreticalBasis;
    loadChallenge();
  }

  for (const button of spinButtons) button.addEventListener('click', () => selectSpin(button.dataset.spin));
  challenge.addEventListener('change', loadChallenge);
  undo.addEventListener('click', () => { moves.pop(); paint(); });
  clear.addEventListener('click', () => { moves = []; paint(); });
  solution.addEventListener('click', () => {
    const filled = hundBoxes(buttons.length, target);
    moves = [0, 1].flatMap(layer => filled.flatMap((box, index) => box[layer] ? [{index, spin: box[layer]}] : []));
    paint();
  });
  mountElementPicker(get('rule-search'), get('rule-element'), '6', loadElement);
  lab.hidden = false;
}

if (marking) mountRuleLab();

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
