import {readDrawing, writeDrawing} from '../planos-2d/geometria.js?v=6';
import {practiceFigureNames} from '../planos-2d/figuras-acotacion.js?v=1';

const saved = window.MADSavedViews;
const format = 'mi-aula-digital-laboratorio-vistas';
const libraryKey = 'mi_aula_digital_vistas_catalogo_v1';
const identificationKey = 'mad-ficha1-identificacion-v1';
const dimensionPrefix = 'mad-acotacion-v1:';
const planKey = 'mi-aula-digital.planos-2d.v1';
const fileLimit = 12 * 1024 * 1024;
const sections = ['projections', 'identification', 'library', 'dimensions', 'plans'];
const views = saved.views;
const axes = ['horizontal', 'vertical', 'aligned'];
const record = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const range = (value, min, max) => Number.isFinite(value) && value >= min && value <= max;
const integer = (value, min, max) => Number.isInteger(value) && range(value, min, max);
const figureKey = id => /^[1-9]\d*$/.test(id) && integer(Number(id), 1, saved.practiceFigureCount);
const fromStorage = key => JSON.parse(localStorage.getItem(key));
const filled = value => value && Object.keys(value).length > 0;

function invalid() {
  throw new Error('El archivo contiene trabajos que no tienen un formato compatible con el laboratorio.');
}

function entries(data, validKey, convert) {
  if (!record(data)) invalid();
  return Object.fromEntries(Object.entries(data).map(([key, value]) => {
    if (!validKey(key)) invalid();
    return [key, convert(value, key)];
  }));
}

function faceMarks(data) {
  return entries(data, key => /^\d+$/.test(key), value => {
    const roles = Array.isArray(value) ? value : [value];
    if (!roles.length || roles.length > views.length || !roles.every(role => views.includes(role))) invalid();
    return value;
  });
}

function gridPoint(value) {
  if (!record(value) || !integer(value.x, 0, 12) || !integer(value.y, 0, 12)) invalid();
  return {x: value.x, y: value.y};
}

function projection(value) {
  if (!record(value) || !record(value.lines)) invalid();
  const extent = {};
  const lines = Object.fromEntries(views.map(view => {
    const traces = value.lines[view] ?? [];
    if (!Array.isArray(traces)) invalid();
    let w = 2, h = 2;
    const normalized = traces.map(trace => {
      if (!record(trace)) invalid();
      const a = gridPoint(trace.a), b = gridPoint(trace.b);
      w = Math.max(w, a.x, b.x);
      h = Math.max(h, a.y, b.y);
      return {a, b, dash: trace.dash === true || trace.style === 'dash',
        ...(Number.isFinite(trace.timestamp) ? {timestamp: trace.timestamp} : {})};
    });
    const raw = record(value.n) ? value.n[view] : value.n;
    extent[view] = {
      w: Math.max(w, (record(raw) ? raw.w : raw) ?? 4),
      h: Math.max(h, (record(raw) ? raw.h : raw) ?? 4)
    };
    if (!integer(extent[view].w, 2, 12) || !integer(extent[view].h, 2, 12)) invalid();
    return [view, normalized];
  }));
  const width = Math.max(extent.front.w, extent.top.w);
  const height = Math.max(extent.front.h, extent.side.h);
  const depth = Math.max(extent.side.w, extent.top.h);
  const n = {front: {w: width, h: height}, side: {w: depth, h: height}, top: {w: width, h: depth}};
  return {lines, n, faces: faceMarks(value.faces ?? {})};
}

function libraryItem(value, id) {
  if (!record(value) || typeof value.name !== 'string' || !value.name.trim() ||
      !integer(value.n, 3, 7) || !Array.isArray(value.vox)) invalid();
  const {n} = value;
  const cube = key => typeof key === 'string' && /^\d,\d,\d$/.test(key) && key.split(',').every(axis => Number(axis) < n);
  const point = p => Array.isArray(p) && p.length === 3 && p.every(v => range(v, 0, n));
  const ramps = value.ramps ?? [], isoLines = value.isoLines ?? [], isoPolys = value.isoPolys ?? [];
  if (!value.vox.every(cube) || !Array.isArray(ramps) ||
      !ramps.every(pair => Array.isArray(pair) && pair.length === 2 && cube(pair[0]) && ['x+', 'x-', 'y+', 'y-'].includes(pair[1])) ||
      !Array.isArray(isoLines) || !isoLines.every(line => record(line) && point(line.a) && point(line.b)) ||
      !Array.isArray(isoPolys) || !isoPolys.every(poly => Array.isArray(poly) && poly.length >= 3 && poly.every(point)) ||
      (!value.vox.length && !isoLines.length)) invalid();
  const colors = value => entries(value ?? {}, key => key.length > 0, color => {
    if (typeof color !== 'string' || color.length > 64 || !CSS.supports('color', color)) invalid();
    return color;
  });
  const thumb = value.thumb ?? '';
  if (typeof thumb !== 'string' || (thumb && !/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(thumb))) invalid();
  return {id, name: value.name.slice(0, 70), n, vox: value.vox, ramps, isoLines, isoPolys,
    faceColors: colors(value.faceColors), sketchColors: colors(value.sketchColors), thumb,
    saved: typeof value.saved === 'string' ? value.saved : ''};
}

function dimensions(value) {
  if (!record(value) || !range(value.millimetres, .1, 10000) || !Array.isArray(value.marks)) invalid();
  const marks = value.marks.map(mark => {
    if (!record(mark) || !views.includes(mark.view) || !axes.includes(mark.direction) ||
        !range(mark.offset, -40, 40) || (mark.value != null && !range(mark.value, .01, 170000))) invalid();
    const {view, direction, offset, value} = mark;
    return {view, direction, offset, a: gridPoint(mark.a), b: gridPoint(mark.b), ...(value == null ? {} : {value})};
  });
  return {millimetres: value.millimetres, marks};
}

function planStorageKey(id) {
  if (id === 'free') return planKey;
  const match = /^(figura|acotacion)-(\d+)$/.exec(id);
  if (!match) return '';
  const allowed = match[1] === 'figura' ? figureKey(match[2]) || match[2] === '0' :
    figureKey(match[2]) && Number(match[2]) <= practiceFigureNames.length;
  return allowed ? planKey + '.' + id : '';
}

function normalize(data) {
  if (data?.format !== format || data.version !== 1) throw new Error('Selecciona una copia general del Laboratorio de vistas.');
  return {format, version: 1,
    projections: entries(data.projections, figureKey, projection),
    identification: entries(data.identification, figureKey, faceMarks),
    library: entries(data.library, id => id.length > 0 && id.length <= 200, libraryItem),
    dimensions: entries(data.dimensions, figureKey, dimensions),
    plans: entries(data.plans, planStorageKey, (plan, id) => {
      const drawing = readDrawing(JSON.stringify(plan));
      if (id.startsWith('acotacion-') && drawing.practice !== Number(id.slice(10))) invalid();
      if (id.startsWith('figura-') && !id.endsWith('-0') && drawing.projection?.figure !== Number(id.slice(7))) invalid();
      return JSON.parse(writeDrawing(drawing));
    })
  };
}

function snapshot() {
  const {figures} = saved.read();
  const storedMarks = fromStorage(identificationKey);
  const library = fromStorage(libraryKey) ?? [];
  const data = {format, version: 1, projections: {}, identification: {}, library: {}, dimensions: {}, plans: {}};
  // The numbered slots remain tied to the reference figures through future updates.
  figures.slice(0, saved.practiceFigureCount).forEach((figure, index) => {
    if (figure && (filled(figure.faces) || views.some(view => figure.lines?.[view]?.length))) {
      data.projections[index + 1] = {...figure, lines: figure.lines ?? {}};
    }
  });
  (storedMarks ?? figures.map(figure => figure?.faces)).slice(0, saved.practiceFigureCount).forEach((marks, index) => {
    if (filled(marks)) data.identification[index + 1] = marks;
  });
  data.library = Object.fromEntries(library.map(item => [String(item.id), item]));
  const storageKeys = Array.from({length: localStorage.length}, (_, i) => localStorage.key(i));
  for (const key of storageKeys) {
    if (!key) continue;
    if (key.startsWith(dimensionPrefix) && figureKey(key.slice(dimensionPrefix.length))) {
      const draft = fromStorage(key);
      if (draft?.marks?.length) data.dimensions[key.slice(dimensionPrefix.length)] = draft;
    } else if (key === planKey || key.startsWith(planKey + '.')) {
      const id = key === planKey ? 'free' : key.slice(planKey.length + 1);
      if (planStorageKey(id)) {
        const plan = fromStorage(key);
        if (plan?.entities?.length) data.plans[id] = plan;
      }
    }
  }
  return normalize(data);
}

function merge(current, copy, overwrite) {
  const additions = {};
  let added = 0, conflicts = 0;
  for (const section of sections) {
    const accepted = [];
    for (const [id, incoming] of Object.entries(copy[section])) {
      if (!Object.hasOwn(current[section], id)) {
        accepted.push([id, incoming]);
        added++;
      } else if (JSON.stringify(current[section][id]) !== JSON.stringify(incoming)) {
        conflicts++;
        if (overwrite) accepted.push([id, incoming]);
      }
    }
    additions[section] = accepted;
  }
  return {additions, added, conflicts};
}

function restore(result) {
  const {additions} = result;
  const updates = new Map();
  const {figures} = saved.read();
  function updateSlots(key, previous, incoming) {
    if (!incoming.length) return;
    const slots = previous.slice();
    for (const [id, value] of incoming) slots[Number(id) - 1] = value;
    updates.set(key, slots);
  }
  if (additions.projections.length) updateSlots(saved.key, figures, additions.projections);
  if (additions.identification.length) {
    const previous = fromStorage(identificationKey) ?? figures.map(figure => figure?.faces ?? null);
    updateSlots(identificationKey, previous, additions.identification);
  }
  if (additions.library.length) {
    const library = new Map((fromStorage(libraryKey) ?? []).map(item => [String(item.id), item]));
    for (const [id, value] of additions.library) library.set(id, value);
    if (library.size > 100) throw new Error('Las dos bibliotecas juntas superan el límite de 100 figuras. Reduce la biblioteca antes de importar.');
    updates.set(libraryKey, [...library.values()]);
  }
  for (const [id, value] of additions.dimensions) updates.set(dimensionPrefix + id, value);
  for (const [id, value] of additions.plans) updates.set(planStorageKey(id), value);

  const changes = [...updates].map(([key, value]) => ({
    key, previous: localStorage.getItem(key), next: JSON.stringify(value)
  })).filter(entry => entry.next !== entry.previous);
  const sizeChange = entry => entry.next.length - (entry.previous?.length ?? 0);
  changes.sort((a, b) => sizeChange(a) - sizeChange(b));
  const applied = [];
  try {
    for (const item of changes) {
      localStorage.setItem(item.key, item.next);
      applied.push(item);
    }
  } catch {
    for (const item of applied.reverse()) {
      if (item.previous === null) localStorage.removeItem(item.key);
      else localStorage.setItem(item.key, item.previous);
    }
    throw new Error('El navegador no tiene espacio para restaurar la copia. Se ha recuperado el trabajo que ya había guardado.');
  }
}

const describeCount = (count, single, plural) => count + ' ' + (count === 1 ? single : plural);
function summary(data) {
  const fields = [
    ['projections', 'dibujo de vistas', 'dibujos de vistas'],
    ['identification', 'ejercicio de identificación', 'ejercicios de identificación'],
    ['library', 'figura de biblioteca', 'figuras de biblioteca'],
    ['dimensions', 'práctica de cotas', 'prácticas de cotas'],
    ['plans', 'plano 2D', 'planos 2D']
  ];
  return fields.flatMap(([section, single, plural]) => {
    const count = Object.keys(data[section]).length;
    return count ? [describeCount(count, single, plural)] : [];
  }).join(' · ');
}

const root = document.getElementById('views-backup');
if (root && document.body.dataset.fichaMode !== 'exam') {
  root.hidden = false;
  const $ = id => document.getElementById('views-backup-' + id);
  const status = $('status'), file = $('file'), dialog = $('dialog'), overwrite = $('overwrite');
  let pending, importRevision = 0;
  function message(text, error = false) {
    status.textContent = text;
    status.toggleAttribute('data-error', error);
  }
  function download(copy) {
    const date = new Intl.DateTimeFormat('sv-SE', {timeZone: 'Europe/Madrid'}).format(new Date());
    const url = URL.createObjectURL(new Blob([JSON.stringify(copy)], {type: 'application/json'}));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'Laboratorio_de_vistas_' + date + '.json';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 12000);
  }
  $('save').addEventListener('click', () => {
    try {
      const copy = snapshot(), description = summary(copy);
      if (!description) return message('Aún no hay figuras, prácticas ni planos guardados.');
      download(copy);
      message('Copia descargada · ' + description + '.');
    } catch (error) {
      message(error.message || 'No se pudo leer el trabajo guardado.', true);
    }
  });
  $('open').addEventListener('click', () => file.click());
  file.addEventListener('change', async () => {
    const selected = file.files[0];
    file.value = '';
    if (!selected) return;
    const revision = ++importRevision;
    try {
      if (selected.size > fileLimit) throw new Error('La copia ocupa más de 12 MB.');
      const content = await selected.text();
      if (revision !== importRevision) return;
      const copy = normalize(JSON.parse(content));
      const description = summary(copy);
      if (!description) throw new Error('La copia está vacía.');
      const {conflicts} = merge(snapshot(), copy, false);
      pending = copy;
      $('contents').textContent = description;
      $('conflicts').textContent = conflicts ?
        'Coincidencias con cambios: ' + conflicts + '. Puedes conservar la versión de este navegador o usar la de la copia.' :
        'Los trabajos de la copia se añadirán a los que ya hay en este navegador.';
      overwrite.checked = false;
      $('choice').hidden = !conflicts;
      $('error').textContent = '';
      dialog.showModal();
    } catch (error) {
      if (revision !== importRevision) return;
      message(error instanceof SyntaxError ? 'El archivo seleccionado no es una copia JSON válida.' : error.message, true);
    }
  });
  $('cancel').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => { pending = null; });
  $('form').addEventListener('submit', event => {
    event.preventDefault();
    if (!pending) return;
    try {
      const overwriteMatches = !$('choice').hidden && overwrite.checked;
      const result = merge(snapshot(), pending, overwriteMatches);
      restore(result);
      dialog.close();
      const added = describeCount(result.added, 'trabajo añadido', 'trabajos añadidos');
      const overlaps = overwriteMatches ?
        describeCount(result.conflicts, 'coincidencia sustituida', 'coincidencias sustituidas') :
        describeCount(result.conflicts, 'coincidencia conservada', 'coincidencias conservadas');
      message('Copia cargada · ' + added + (result.conflicts ? ' · ' + overlaps : '') + '.');
      window.dispatchEvent(new Event('mad-views-backup-restored'));
    } catch (error) {
      $('error').textContent = error.message;
    }
  });
}
