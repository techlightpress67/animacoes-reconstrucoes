import {Series} from 'remotion';
import {Cena1, Cena2, Cena3, Cena4, Cena5, Cena6, Cena7, Cena8, Cena9} from './Cenas';

// Duração de cada cena em quadros (30 fps): 5, 8, 10, 8, 8, 8, 6, 12 e 5 segundos = 70 s.
const CENAS = [
  {C: Cena1, frames: 150},
  {C: Cena2, frames: 240},
  {C: Cena3, frames: 300},
  {C: Cena4, frames: 240},
  {C: Cena5, frames: 240},
  {C: Cena6, frames: 240},
  {C: Cena7, frames: 180},
  {C: Cena8, frames: 360},
  {C: Cena9, frames: 150},
];

export const TOTAL_UBA = CENAS.reduce((s, c) => s + c.frames, 0);

export const Uba = () => (
  <Series>
    {CENAS.map(({C, frames}, i) => (
      <Series.Sequence key={i} durationInFrames={frames}>
        <C />
      </Series.Sequence>
    ))}
  </Series>
);
