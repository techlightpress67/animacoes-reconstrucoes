import {interpolate, useCurrentFrame} from 'remotion';
import {rnd} from './util';

type CamadaProps = {
  cor: string;
  base: number;
  hMin: number;
  hMax: number;
  lMin: number;
  lMax: number;
  semente: number;
  vel: number;
  frame: number;
};

// Uma faixa de prédios (silhueta) que desliza devagar: parallax 2.5D.
const Camada = ({cor, base, hMin, hMax, lMin, lMax, semente, vel, frame}: CamadaProps) => {
  const predios = [];
  let x = 0;
  let i = 0;
  while (x < 1200) {
    const w = lMin + rnd(semente + i) * (lMax - lMin);
    const h = hMin + rnd(semente + i + 50) * (hMax - hMin);
    predios.push(<rect key={i} x={x} y={base - h} width={w} height={h} fill={cor} />);
    x += w + rnd(semente + i + 90) * 12;
    i++;
  }
  const dx = -((frame * vel) % 1200);
  return (
    <g transform={`translate(${dx},0)`}>
      {predios}
      <g transform="translate(1200,0)">{predios}</g>
      <g transform="translate(2400,0)">{predios}</g>
    </g>
  );
};

// Céu em degradê, três camadas de cidade e chão. Tudo plano (2.5D).
export const Fundo2D = ({ceu}: {ceu: [string, string]}) => {
  const frame = useCurrentFrame();
  return (
    <svg
      width={1080}
      height={1920}
      style={{position: 'absolute', inset: 0}}
    >
      <defs>
        <linearGradient id="ceu" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={ceu[0]} />
          <stop offset="1" stopColor={ceu[1]} />
        </linearGradient>
      </defs>
      <rect width={1080} height={1920} fill="url(#ceu)" />
      <Camada cor="#8497AE" base={1180} hMin={160} hMax={420} lMin={60} lMax={130} semente={1} vel={0.15} frame={frame} />
      <Camada cor="#6B7F98" base={1330} hMin={140} hMax={340} lMin={70} lMax={150} semente={40} vel={0.3} frame={frame} />
      <Camada cor="#51627A" base={1480} hMin={110} hMax={260} lMin={80} lMax={170} semente={90} vel={0.55} frame={frame} />
      <rect y={1480} width={1080} height={440} fill="#34414F" />
    </svg>
  );
};

// Chuva: riscos inclinados que caem. ate = quadro em que some (opcional).
export const Chuva = ({intensidade, ate}: {intensidade: number; ate?: number}) => {
  const frame = useCurrentFrame();
  const n = Math.round(110 * intensidade);
  const opacidade = ate ? interpolate(frame, [ate - 20, ate], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) : 1;
  const riscos = [];
  for (let i = 0; i < n; i++) {
    const x = rnd(i) * 1300 - 100;
    const v = 38 + rnd(i + 99) * 30;
    const y = ((rnd(i + 7) * 2200 + frame * v) % 2200) - 150;
    riscos.push(<line key={i} x1={x} y1={y} x2={x - 18} y2={y + 90} stroke="rgba(225,235,255,0.55)" strokeWidth={3} />);
  }
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: opacidade}}>
      {riscos}
    </svg>
  );
};
