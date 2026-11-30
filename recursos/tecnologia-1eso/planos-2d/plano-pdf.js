import { boundsOf, format, renderPrintDrawing, svg } from './geometria.js?v=6';
import { practiceCredit, practiceSource } from './figuras-acotacion.js?v=1';

export class PlanScaleError extends Error {}

function requestedScale(text) {
  if (!text) return null;
  const match = /^(\d+(?:[.,]\d+)?)\s*:\s*(\d+(?:[.,]\d+)?)$/.exec(text);
  const ratio = match ? Number(match[1].replace(',', '.')) / Number(match[2].replace(',', '.')) : 0;
  if (!Number.isFinite(ratio) || ratio <= 0) throw new PlanScaleError('Introduce una escala como 1:1, 1:2 o 2:1.');
  return { ratio, label: match.slice(1).join(':').replace(/\./g, ',') };
}

function plotLayout(drawing, area, manualScale) {
  const { width: sheetWidth, height: sheetHeight } = window.MADSheetPDF;
  const width = area.width * 297 / sheetWidth;
  const height = area.height * 210 / sheetHeight;
  const bounds = size => boundsOf(drawing.entities, drawing.projection, size);
  const fit = ({ left, right, top, bottom }) => Math.min(
    (width - 18) / Math.max(right - left, .001),
    (height - 18) / Math.max(top - bottom, .001)
  );
  let scale = manualScale?.ratio ?? Math.min(20, fit(bounds()));
  let frame = bounds(3.3 / scale);
  if (manualScale && scale > fit(frame) + 1e-9) {
    throw new PlanScaleError(`El plano a escala ${manualScale.label} no cabe en el marco A4. Introduce una escala menor o deja el campo vacío.`);
  }
  if (!manualScale && scale > fit(frame)) {
    scale = fit(frame);
    frame = bounds(3.3 / scale);
  }
  const x = width / 2 - (frame.left + frame.right) * scale / 2;
  const y = height / 2 + (frame.bottom + frame.top) * scale / 2;
  return { width, height, scale, x, y };
}

async function drawPlot(ctx, drawing, area, { width, height, scale, x, y }) {
  const plot = svg('svg', { width: area.width, height: area.height, viewBox: `0 0 ${width} ${height}`, preserveAspectRatio: 'none' });
  const drawingLayer = renderPrintDrawing(drawing, { scale, fontSize: 3.3 / scale });
  drawingLayer.setAttribute('transform', `translate(${x} ${y}) scale(${scale})`);
  plot.append(drawingLayer);
  const source = new Blob([new XMLSerializer().serializeToString(plot)], { type: 'image/svg+xml' });
  const url = URL.createObjectURL(source);
  const image = new Image();
  try {
    image.src = url;
    await image.decode();
    ctx.drawImage(image, area.x, area.y, area.width, area.height);
  } finally {
    URL.revokeObjectURL(url);
  }
}

async function drawCrest(ctx, sheetWidth) {
  const image = new Image();
  image.src = new URL('../laboratorio-vistas/escudo-la-asuncion.png', import.meta.url).href;
  await image.decode();
  const scale = Math.min(280 / image.naturalWidth, 106 / image.naturalHeight);
  const width = image.naturalWidth * scale, height = image.naturalHeight * scale;
  ctx.drawImage(image, sheetWidth - 88 - width, 68 + (106 - height) / 2, width, height);
}

function scaleLabel(scale) {
  if (scale === 1) return '1:1';
  const ratio = scale > 1 ? `${format(scale)}:1` : `1:${format(1 / scale)}`;
  return `≈ ${ratio}`;
}

async function getPlanStamp(drawing) {
  const view = drawing.projection?.figure;
  const figure = view ?? drawing.practice ?? 0;
  const kind = view ? 'p' : 'd';
  try {
    const stamp = await window.MADLamina.request('/view-stamp', view ? { figure } : { figure, kind });
    if (stamp.kind === kind && stamp.figure === figure && Number.isSafeInteger(stamp.createdAt) && typeof stamp.code === 'string' && stamp.code) return stamp;
  } catch { /* A network outage must not prevent exporting the drawing. */ }
  return null;
}

export async function downloadPlanPDF(drawing, student, filename) {
  const figure = drawing.projection?.figure;
  const { createSheet, drawTitleBlock, jpgPage, downloadPDF } = window.MADSheetPDF;
  const practice = drawing.practice;
  const heading = figure ? 'TECNOLOGÍA · PLANO DE VISTAS DIÉDRICAS' :
    practice ? 'TECNOLOGÍA · PRÁCTICA DE ACOTACIÓN' : 'TECNOLOGÍA · PLANO 2D';
  const { canvas, ctx } = createSheet(heading, 'MI AULA DIGITAL / COTAS EN MILÍMETROS');
  const manualScale = requestedScale(student.scale);
  const area = { x: 96, y: 217, width: canvas.width - 192, height: 1245 };
  const layout = plotLayout(drawing, area, manualScale);
  const [stamp] = await Promise.all([
    getPlanStamp(drawing),
    drawPlot(ctx, drawing, area, layout),
    drawCrest(ctx, canvas.width)
  ]);
  const createdAt = stamp?.createdAt ?? Date.now();
  const qrWidth = stamp ? 164 : 0;
  const fields = [
    ['ALUMNO / ALUMNA', 530, student.name || '________________________'],
    ['CURSO / GRUPO', 300, [student.course, student.group].filter(Boolean).join(' · ') || '________________'],
    ...(figure || practice ? [['FIGURA', 145, String(figure || practice).padStart(2, '0')]] : []),
    ['ESCALA', 236, manualScale?.label ?? scaleLabel(layout.scale)],
    ['FECHA Y HORA DE CREACIÓN', 450, window.MADLamina.formatTime(createdAt)],
    ['PLANO', null, drawing.title]
  ];
  const block = drawTitleBlock(ctx, fields, qrWidth);
  if (stamp) window.MADLamina.drawSeal(ctx, stamp.code, { x: block.left + 7, y: block.top + 4, width: qrWidth - 14, height: block.height - 8 });
  if (practice) {
    ctx.font = '17px system-ui';
    ctx.fillStyle = '#536a81';
    ctx.fillText(practiceCredit, block.left, block.top + block.height + 22);
    ctx.fillText(practiceSource.url, block.left, block.top + block.height + 42);
  }
  downloadPDF([jpgPage(canvas)], filename, createdAt);
  return stamp ? 'Plano PDF A4 descargado con sello QR.' : 'Plano PDF A4 descargado sin QR. El servicio de sellado no estaba disponible.';
}
