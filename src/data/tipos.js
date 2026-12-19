/* Tipos de entrada do diário. */

const TYPES = [
    { k: 'leitura', n: 'Leitura', c: '#3b6fd1' },
    { k: 'experimento', n: 'Experimento', c: '#e0115f' },
    { k: 'escrita', n: 'Escrita', c: '#0f9d8a' },
    { k: 'reuniao', n: 'Reunião', c: '#f08c00' },
    { k: 'ideia', n: 'Ideia', c: '#8a5cf6' },
    { k: 'bloqueio', n: 'Bloqueio', c: '#6b7a93' }
];
const T = Object.fromEntries(TYPES.map(t => [t.k, t]));
