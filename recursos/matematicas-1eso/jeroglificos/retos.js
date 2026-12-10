export const levels = {
  inicial: {
    name: 'Inicial',
    challenges: [
      {
        type: 'simbolos', title: 'La estrella y el rombo',
        clues: ['✦ + ✦ + ✦ = 18', '✦ + ◆ = 10'],
        question: '¿Cuánto vale el rombo?', answer: 4,
        hint: 'Divide 18 entre 3 para calcular primero el valor de una estrella.',
        solution: 'Cada estrella vale 18 ÷ 3 = 6. Para que estrella y rombo sumen 10, el rombo tiene que valer 10 − 6 = 4.'
      },
      {
        type: 'series', title: 'Ritmo de dobles', clues: [3, 6, 12, 24, '?'],
        question: '¿Qué número continúa la serie?', answer: 48,
        hint: 'Comprueba qué pasa si multiplicas cada número por 2.',
        solution: 'Cada número es el doble del anterior. El siguiente es 24 × 2 = 48.'
      },
      {
        type: 'piramides', title: 'La cima de la pirámide',
        clues: [['?'], [7, 11], [3, 4, 7]],
        question: '¿Qué número va arriba del todo?', answer: 18,
        hint: 'Fíjate en cómo salen 7 y 11 de la fila inferior. Aplica la misma regla en la cima.',
        solution: 'En la fila intermedia, 3 + 4 = 7 y 4 + 7 = 11. La cima es 7 + 11 = 18.'
      },
      {
        type: 'criptogramas', title: 'Una cifra por duplicado',
        clues: ['A + A = 14'],
        question: '¿Qué cifra representa A?', answer: 7,
        hint: 'A y A tienen el mismo valor. Busca la mitad de 14.',
        solution: 'Dos veces A es 14. Por tanto, A = 14 ÷ 2 = 7.'
      },
      {
        type: 'simbolos', title: 'El triángulo escondido',
        clues: ['■ + ■ = 14', '▲ − ■ = 5'],
        question: '¿Cuánto vale el triángulo?', answer: 12,
        hint: 'Despeja el cuadrado en la primera fila. Después, deshaz la resta.',
        solution: 'El cuadrado vale 14 ÷ 2 = 7. El triángulo debe valer 5 + 7 = 12.'
      },
      {
        type: 'series', title: 'De salto en salto', clues: [4, 9, 14, 19, '?'],
        question: '¿Qué número continúa la serie?', answer: 24,
        hint: 'Resta cada número al que viene después para encontrar el salto.',
        solution: 'La diferencia es siempre 5. El siguiente número es 19 + 5 = 24.'
      }
    ]
  },
  intermedio: {
    name: 'Intermedio',
    challenges: [
      {
        type: 'simbolos', title: 'Una figura de más',
        clues: ['▲ + ▲ + ● = 21', '▲ + ● = 13'],
        question: '¿Cuánto vale el círculo?', answer: 5,
        hint: 'La primera fila tiene un triángulo más que la segunda.',
        solution: 'Al restar los totales queda un solo triángulo, que vale 21 − 13 = 8. El círculo vale 13 − 8 = 5.'
      },
      {
        type: 'cuadriculas', title: 'El cruce de las sumas',
        clues: { rows: [[6, 3, 5], [2, '?', 4], [8, 1, 7]], rowTotals: [14, 12, 16], columnTotals: [16, 10, 16] },
        question: '¿Qué número va en la casilla central?', answer: 6,
        hint: 'Resta del total de la fila central los dos números que ya conoces.',
        solution: 'La fila central suma 12. La casilla vale 12 − 2 − 4 = 6. También encaja en su columna, porque 3 + 6 + 1 = 10.'
      },
      {
        type: 'series', title: 'Saltos que crecen', clues: [2, 5, 9, 14, 20, '?'],
        question: '¿Qué número continúa la serie?', answer: 27,
        hint: 'Los saltos son 3, 4, 5 y 6. ¿Qué salto toca ahora?',
        solution: 'Cada salto aumenta en 1. El siguiente salto es 7, así que el número buscado es 20 + 7 = 27.'
      },
      {
        type: 'criptogramas', title: 'El número invertido',
        clues: ['AB + BA = 77', 'A = B + 1'],
        question: '¿Qué número de dos cifras representa AB?', answer: 43,
        hint: 'En total hay 11 veces A y 11 veces B. Divide 77 entre 11.',
        solution: 'AB + BA = 11 × (A + B), así que A + B = 7. Dos cifras consecutivas que suman 7 son 4 y 3. A es la mayor y AB vale 43.'
      },
      {
        type: 'simbolos', title: 'Doble y diferencia',
        clues: ['◆ + ◆ = 16', '2 × ● + ◆ = 20'],
        question: '¿Cuánto vale rombo menos círculo?', answer: 2,
        hint: 'Averigua cuánto vale el rombo y sustitúyelo en la segunda fila.',
        solution: 'El rombo vale 8. Queda 2 × círculo = 20 − 8 = 12. El círculo vale 6, y la diferencia buscada es 8 − 6 = 2.'
      },
      {
        type: 'piramides', title: 'De arriba abajo',
        clues: [[25], [12, null], [5, null, '?']],
        question: '¿Qué número va abajo a la derecha?', answer: 6,
        hint: 'Puedes recorrer la pirámide al revés restando.',
        solution: 'La casilla derecha de la fila del medio vale 25 − 12 = 13. El centro de la base vale 12 − 5 = 7. La última casilla vale 13 − 7 = 6.'
      }
    ]
  },
  avanzado: {
    name: 'Avanzado',
    challenges: [
      {
        type: 'simbolos', title: 'Dos filas conectadas',
        clues: ['2 × ▲ + ● = 19', '▲ + 2 × ● = 17'],
        question: '¿Cuánto vale triángulo por círculo más triángulo?', answer: 42,
        hint: 'Suma las dos filas para obtener tres veces la suma de un triángulo y un círculo.',
        solution: 'Al sumar las filas queda 3 × (triángulo + círculo) = 36. La suma de los dos vale 12. En la primera fila hay un triángulo extra que vale 19 − 12 = 7. El círculo vale 5 y 7 × 5 + 7 = 42.'
      },
      {
        type: 'piramides', title: 'La base bajo llave',
        clues: [[30], [null, null], [null, null, null], [2, '?', 3, 4]],
        question: '¿Qué número es el segundo de la base?', answer: 5,
        hint: 'Llama x al número buscado. En la fila sobre la base tendrás 2 + x, x + 3 y 7.',
        solution: 'La fila de dos casillas queda en 2x + 5 y x + 10. Al sumarlas en la cima queda 3x + 15 = 30. De ahí sale x = 5.'
      },
      {
        type: 'criptogramas', title: 'Suma y espejo',
        clues: ['AB + BA = 121', 'AB − BA = 27'],
        question: '¿Qué número de dos cifras representa AB?', answer: 74,
        hint: 'Suma 121 y 27. Al sumar esas igualdades, BA se cancela.',
        solution: 'Al sumar las igualdades, BA y −BA se cancelan. Queda 2 × AB = 121 + 27 = 148, así que AB es 74. Su inverso es 47.'
      },
      {
        type: 'cuadriculas', title: 'Totales cruzados',
        clues: { rows: [[2, 7, 5], [6, '?', null], [4, null, 8]], rowTotals: [14, 18, 16], columnTotals: [12, 16, 20] },
        question: '¿Qué número va en la casilla central?', answer: 5,
        hint: 'Completa primero la casilla derecha de la fila central usando el total de su columna.',
        solution: 'La derecha de la fila central vale 20 − 5 − 8 = 7. El centro vale 18 − 6 − 7 = 5. Como comprobación, abajo en el centro debe ir 4 y 7 + 5 + 4 = 16.'
      },
      {
        type: 'series', title: 'Dos series mezcladas', clues: [4, 25, 7, 20, 10, 15, 13, '?'],
        question: '¿Qué número ocupa la octava posición?', answer: 10,
        hint: 'Lee por separado las posiciones impares y las pares.',
        solution: 'En las impares, 4, 7, 10 y 13 suben de 3 en 3. En las pares, 25, 20 y 15 bajan de 5 en 5. La octava posición sigue el segundo patrón y vale 10.'
      },
      {
        type: 'criptogramas', title: 'La llevada misteriosa',
        clues: ['AB + AC = B0', 'A es par'],
        question: '¿Qué número de dos cifras representa AC?', answer: 41,
        hint: 'Las unidades B y C suman 10. En las decenas tienes dos A y una unidad de llevada.',
        solution: 'Se cumple B = 2 × A + 1. Como A es par y B tiene una sola cifra, A puede ser 2 o 4. Con A = 2, B y C serían 5 y dos letras distintas tendrían la misma cifra. Con A = 4, B = 9 y C = 1. Comprueba que 49 + 41 = 90.'
      }
    ]
  }
};

export const types = {
  simbolos: { name: 'Símbolos', rule: 'Cada figura mantiene su valor en todas las filas del reto.' },
  series: { name: 'Sucesiones', rule: 'Encuentra la regla que describe la sucesión y aplícala en la casilla marcada.' },
  piramides: { name: 'Pirámides', rule: 'Cada casilla es la suma de las dos que tiene justo debajo.' },
  cuadriculas: { name: 'Cuadrículas', rule: 'La última columna y la última fila muestran los totales. Resuelve la casilla del signo de interrogación.' },
  criptogramas: { name: 'Cifras ocultas', rule: 'Cada letra representa una cifra del 0 al 9. Letras distintas tienen cifras distintas. La primera cifra de un número de varias cifras debe ser distinta de cero.' }
};
