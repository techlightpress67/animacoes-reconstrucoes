import {Easing, interpolate} from 'remotion';

export const FPS = 30;
export const seg = (s: number) => Math.round(s * FPS);

// Número pseudo-aleatório fixo (mesmo resultado em todo quadro).
export const rnd = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

// Progresso suave de 0 a 1 entre os quadros a e b.
export const prog = (f: number, a: number, b: number) =>
  interpolate(f, [a, b], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });

export const virgula = (n: number, casas = 1) => n.toFixed(casas).replace('.', ',');
