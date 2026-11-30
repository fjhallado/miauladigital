// Vectorización a escala de los 12 contornos de «Acotación 01».
// Esta colección se distribuye con la licencia CC BY-SA 4.0 de la ficha original.
export const practiceGrid = 4;
export const practiceSource = {
  title: 'Acotación 01',
  author: 'Carlos Félix Pardo Martín (Picuino)',
  url: 'https://www.picuino.com/es/dibujo-acotacion.html',
  license: 'CC BY-SA 4.0',
  licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/deed.es',
  changes: 'Contornos convertidos en entidades CAD. Un cuadro equivale a 4 mm.'
};
export const practiceCredit = `Adaptación de «${practiceSource.title}» · ${practiceSource.author} · ${practiceSource.license}`;

const point = (x, y) => ({ x: x * practiceGrid, y: y * practiceGrid });
const rect = (x, y) => ({ type: 'rect', a: point(0, 0), b: point(x, y) });
const outline = (points, closed = true) => ({ type: 'polyline', points: points.map(([x, y]) => point(x, y)), closed });
const circle = (x, y, r) => ({ type: 'circle', a: point(x, y), r: r * practiceGrid });
const arc = (x, y, r, start, sweep) => ({ ...circle(x, y, r), type: 'arc', start, sweep });

const figures = [
  ['Cuadrado', [rect(4, 4)]],
  ['Rectángulo horizontal', [rect(8, 4)]],
  ['Rectángulo vertical', [rect(6, 7)]],
  ['Perfil en L', [outline([[0, 0], [7, 0], [7, 5], [3, 5], [3, 8], [0, 8]])]],
  ['Perfil con entrante', [outline([[4, 0], [8, 0], [8, 7], [0, 7], [0, 4], [4, 4]])]],
  ['Perfil escalonado', [outline([[0, 0], [9, 0], [9, 3], [6, 3], [6, 7], [3, 7], [3, 3], [0, 3]])]],
  ['Trapecio', [outline([[0, 0], [7, 0], [7, 6], [3, 6]])]],
  ['Perfil con chaflanes', [outline([[0, 0], [9, 0], [9, 3], [6, 6], [3, 6], [0, 3]])]],
  ['Paralelogramo', [outline([[0, 0], [4, 0], [8, 6], [4, 6]])]],
  ['Circunferencias concéntricas', [circle(5, 5, 5), circle(5, 5, 3)]],
  ['Perfil con semicírculo', [outline([[0, 4], [0, 0], [6, 0], [6, 4]], false), arc(3, 4, 3, 0, 180)]],
  ['Perfil con esquinas redondeadas', [
    outline([[0, 3], [0, 7], [9, 7], [9, 3]], false),
    outline([[3, 0], [6, 0]], false),
    arc(3, 3, 3, 180, 90),
    arc(6, 3, 3, 270, 90)
  ]]
];

export const practiceFigureNames = figures.map(([name]) => name);

export function practiceDrawing(number) {
  const [name, entities] = figures[number - 1];
  return { title: `Figura ${number} · ${name}`, entities: structuredClone(entities), practice: number };
}
