import {Easing, interpolate} from 'remotion';

export const FPS = 30;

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

export const mix = (a: number, b: number, t: number) => a + (b - a) * t;

// Mistura duas cores "#RRGGBB" (t = 0 dá a, t = 1 dá b).
export const mixHex = (a: string, b: string, t: number) => {
  const p = (h: string, i: number) => parseInt(h.slice(1 + i * 2, 3 + i * 2), 16);
  const c = [0, 1, 2].map((i) => Math.round(mix(p(a, i), p(b, i), t)));
  return '#' + c.map((v) => v.toString(16).padStart(2, '0')).join('');
};

export const virgula =(n: number, casas = 1) => n.toFixed(casas).replace('.', ',');

// Um trecho da legenda: texto na tela, fala (como a voz diz, números por extenso) e palavra em amarelo.
export type Trecho = {texto: string; fala: string; dest?: string};

// Reparte o tempo da locução entre os trechos, pelo tamanho da fala.
export const distribuir = (trechos: Trecho[], lead: number, narr: number) => {
  const total = trechos.reduce((s, t) => s + t.fala.length, 0);
  let acc = 0;
  return trechos.map((t, i) => {
    const de = lead + (acc / total) * narr;
    acc += t.fala.length;
    const ate = lead + (acc / total) * narr + (i === trechos.length - 1 ? 0.5 : 0);
    return {de, ate, texto: t.texto, dest: t.dest};
  });
};

type V3 = [number, number, number];

// Câmera orbital: olha para `alvo` a distância d, elevação el e azimute az (graus).
export const orbita = (alvo: V3, d: number, el: number, az: number): {pos: V3; olhar: V3} => {
  const e = (el * Math.PI) / 180;
  const a = (az * Math.PI) / 180;
  return {
    pos: [alvo[0] + d * Math.sin(a) * Math.cos(e), alvo[1] + d * Math.sin(e), alvo[2] + d * Math.cos(a) * Math.cos(e)],
    olhar: alvo,
  };
};

// Altura na tela (px, vídeo 1080x1920, fov 40) em que aparece o horizonte para uma elevação.
export const horizonteY = (el: number) => 960 - Math.tan((el * Math.PI) / 180) * 2637;
