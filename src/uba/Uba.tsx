import {Audio, interpolate, Sequence, Series, staticFile} from 'remotion';
import {Cena1, Cena2, Cena3, Cena4, Cena5, Cena6, Cena7, Cena8, Cena9, Cena10, Cena11} from './Cenas';
import {TEMPOS, TOTAL_UBA} from './tempos';

export {TOTAL_UBA};

const CENAS = [Cena1, Cena2, Cena3, Cena4, Cena5, Cena6, Cena7, Cena8, Cena9, Cena10, Cena11];

const inicio = (i: number) => TEMPOS.slice(0, i).reduce((s, t) => s + t.frames, 0);

// Som de fundo que cobre várias cenas seguidas, com entrada e saída suaves.
const Ambiente = ({arquivo, de, ate, vol}: {arquivo: string; de: number; ate: number; vol: number}) => {
  const dur = ate - de;
  return (
    <Sequence from={de} durationInFrames={dur} layout="none">
      <Audio
        src={staticFile(arquivo)}
        loop
        volume={(f) => vol * Math.min(1, f / 20, (dur - f) / 20)}
      />
    </Sequence>
  );
};

export const Uba = () => (
  <>
    <Series>
      {CENAS.map((C, i) => (
        <Series.Sequence key={i} durationInFrames={TEMPOS[i].frames}>
          <C />
        </Series.Sequence>
      ))}
    </Series>
    {/* trilha sob tudo, some no fim */}
    <Audio
      src={staticFile('audio/trilha.mp3')}
      loop
      volume={(f) => interpolate(f, [0, 30, TOTAL_UBA - 75, TOTAL_UBA], [0, 0.13, 0.13, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}
    />
    {/* chuva leve: cenas 1 a 3, 7 (morro) e começo da 10 */}
    <Ambiente arquivo="audio/chuva.mp3" de={0} ate={inicio(3)} vol={0.1} />
    <Ambiente arquivo="audio/chuva.mp3" de={inicio(6)} ate={inicio(7)} vol={0.1} />
    <Ambiente arquivo="audio/chuva.mp3" de={inicio(9)} ate={inicio(9) + Math.round((TEMPOS[9].lead + TEMPOS[9].narr * 0.4) * 30)} vol={0.1} />
    {/* correnteza: cenas 2 a 6 */}
    <Ambiente arquivo="audio/agua.mp3" de={inicio(1)} ate={inicio(6)} vol={0.2} />
  </>
);
