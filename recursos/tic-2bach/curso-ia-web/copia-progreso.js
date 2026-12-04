'use strict';

const ticProgressCopy = (() => {
  const format = 'miauladigital-tic-2bach-presencia-digital';
  const answers = ['prompt', 'bien', 'falla', 'cambio'];
  const textFields = ['deliverable', 'deliverableDraft', 'webUrl', 'webUrlDraft'];
  const flags = ['theory', 'complete', 'previouslyCompleted'];
  const record = value => Boolean(value) && typeof value === 'object' && !Array.isArray(value);
  const strings = (value, keys) => keys.every(key => value[key] === undefined || typeof value[key] === 'string');

  function validVersion(value) {
    return value == null || (record(value) && strings(value, answers) &&
      (value.draft == null || (record(value.draft) && strings(value.draft, answers))) &&
      (value.evidence == null || (record(value.evidence) && typeof value.evidence.name === 'string')) &&
      (value.registered === undefined || typeof value.registered === 'boolean'));
  }

  function validAttempt(value, count) {
    return record(value) && Array.isArray(value.versions) && value.versions.length <= count &&
      value.versions.every(validVersion) && strings(value, textFields) &&
      flags.every(key => value[key] === undefined || typeof value[key] === 'boolean') &&
      (value.resetVersion === undefined || (Number.isSafeInteger(value.resetVersion) && value.resetVersion >= 0));
  }

  function validBlock(value, count) {
    return validAttempt(value, count) && (value.archive == null || validAttempt(value.archive, count));
  }

  function create(student, blocks) {
    return {format, version: 1, savedAt: new Date().toISOString(), student, blocks};
  }

  function parse(text, counts) {
    const data = JSON.parse(text);
    if (data?.format !== format || data.version !== 1) {
      throw new Error('Selecciona una copia de progreso de esta actividad de TIC.');
    }
    const {student, blocks} = data;
    const validStudent = student === null || (record(student) && typeof student.name === 'string' &&
      student.name.trim() && student.name.length <= 70 && typeof student.surnames === 'string' &&
      student.surnames.trim() && student.surnames.length <= 90);
    if (!validStudent || !Array.isArray(blocks) || blocks.length !== counts.length ||
      !blocks.every((block, index) => validBlock(block, counts[index]) &&
        (block.previousBlocks == null ||
          (index === counts.length - 1 && Array.isArray(block.previousBlocks) && block.previousBlocks.length <= 3 &&
            block.previousBlocks.every(previous => previous == null || validBlock(previous, 3)))))) {
      throw new Error('La copia está incompleta o contiene datos que no se pueden cargar.');
    }
    return data;
  }

  function hasWork(block) {
    return flags.some(key => block[key]) || textFields.some(key => block[key]) ||
      block.versions.some(version => version && Object.keys(version).length) ||
      Boolean(block.archive || block.previousBlocks || block.resetVersion);
  }

  const orderedJson = value => JSON.stringify(value, (_, item) => record(item) ?
    Object.fromEntries(Object.keys(item).sort().map(key => [key, item[key]])) : item);

  function restoreBlocks(local, incoming) {
    const conflicts = [];
    const blocks = local.map((previous, index) => {
      const restored = incoming[index];
      if (!hasWork(restored) || orderedJson(previous) === orderedJson(restored)) return previous;
      if (hasWork(previous)) conflicts.push(index);
      return restored;
    });
    return {blocks, conflicts};
  }

  return {create, parse, restoreBlocks, hasWork};
})();
