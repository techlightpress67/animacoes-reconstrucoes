import {FPS} from '../components/util';
import {NARRACAO} from './narracao';

// Tempo de cada cena = silêncio inicial + locução + respiro final (segundos).
// A cena 1 tem 4,5 s de abertura (mapa e descida da câmera) antes da voz entrar;
// a cena 11 tem respiro maior para o cartão final.
const LEAD = [4.5, 0.5, 0.5, 0.5, 0.3, 0.3, 0.5, 0.5, 0.5, 0.5, 0.5];
const TAIL = [0.8, 0.8, 0.9, 1.0, 3.6, 0.9, 0.9, 1.2, 0.8, 1.0, 3.2];

export const TEMPOS = NARRACAO.map((n, i) => ({
  arquivo: n.arquivo,
  lead: LEAD[i],
  narr: n.seg,
  frames: Math.round((LEAD[i] + n.seg + TAIL[i]) * FPS),
}));

export const TOTAL_UBA = TEMPOS.reduce((s, t) => s + t.frames, 0);
