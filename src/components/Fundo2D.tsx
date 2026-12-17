import {interpolate, useCurrentFrame} from 'remotion';
import {mixHex, rnd} from './util';

// Serra desenhada como curva (soma de ondas). O degradê chega na cor da bruma no pé: sem emenda com o chão 3D.
const Serra = ({cor, bruma, base, alt, semente, desloc, id}: {cor: string; bruma: string; base: number; alt: number; semente: number; desloc: number; id: string}) => {
  let d = `M -200 ${base + 40}`;
  for (let x = -200; x <= 1300; x += 20) {
    const u = x + desloc;
    const y =
      base -
      alt * (0.55 + 0.28 * Math.sin(u * 0.006 + semente) + 0.17 * Math.sin(u * 0.017 + semente * 2.3) + 0.08 * Math.sin(u * 0.043 + semente * 4.1));
    d += ` L ${x} ${y.toFixed(1)}`;
  }
  d += ` L 1300 ${base + 40} Z`;
  return (
    <g>
      <defs>
        <linearGradient id={id} gradientUnits="userSpaceOnUse" x1="0" y1={base - alt} x2="0" y2={base + 8}>
          <stop offset="0" stopColor={cor} />
          <stop offset="0.7" stopColor={cor} />
          <stop offset="1" stopColor={bruma} />
        </linearGradient>
      </defs>
      <path d={d} fill={`url(#${id})`} />
    </g>
  );
};

// Fileira de árvores (copas redondas) sobre uma serra mais baixa.
const Mata = ({cor, base, semente, desloc}: {cor: string; base: number; semente: number; desloc: number}) => {
  const c = [];
  for (let i = 0; i < 70; i++) {
    const x = i * 19 - 120 - (desloc % 19);
    const r = 12 + rnd(semente + i) * 12;
    c.push(<circle key={i} cx={x} cy={base - 4 - rnd(semente + i + 30) * 8} r={r} fill={cor} />);
  }
  return <g>{c}</g>;
};

type Props = {
  ceu: [string, string]; // [topo, bruma no horizonte]
  hor: number; // y (px) do horizonte
  az?: number; // azimute da câmera (graus): desloca as serras
  nuvens?: number; // 0 a 1
  escuro?: number; // 0 a 1: escurece as serras (tempestade/noite)
};

// Céu em degradê, nuvens, três serras e mata. Tudo plano (2.5D), sem borda: a bruma do horizonte
// tem a mesma cor da névoa do 3D, então o chão 3D some nela.
export const Fundo2D = ({ceu, hor, az = 0, nuvens = 0.6, escuro = 0}: Props) => {
  const frame = useCurrentFrame();
  const desloc = az * 14;
  const serra = (t: number) => mixHex(mixHex(ceu[1], '#3C6B4F', t), '#1B2A3A', escuro * 0.55);
  const nuv = [];
  for (let i = 0; i < 7; i++) {
    const x = ((rnd(i + 3) * 1500 + frame * (0.25 + rnd(i + 9) * 0.35) - desloc * 0.5) % 1500) - 200;
    const y = hor * (0.15 + rnd(i + 20) * 0.7);
    const w = 220 + rnd(i + 30) * 260;
    nuv.push(<ellipse key={i} cx={x} cy={y} rx={w} ry={w * 0.16} fill="url(#nuvem)" opacity={nuvens * (0.5 + rnd(i + 40) * 0.5)} />);
  }
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      <defs>
        <linearGradient id="ceu" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={ceu[0]} />
          <stop offset="1" stopColor={ceu[1]} />
        </linearGradient>
        <radialGradient id="nuvem">
          <stop offset="0" stopColor={mixHex('#FFFFFF', ceu[0], 0.25 + escuro * 0.55)} stopOpacity={0.95} />
          <stop offset="1" stopColor={mixHex('#FFFFFF', ceu[0], 0.25 + escuro * 0.55)} stopOpacity={0} />
        </radialGradient>
      </defs>
      <rect width={1080} height={1920} fill={ceu[1]} />
      <rect width={1080} height={Math.max(hor, 1)} fill="url(#ceu)" />
      {nuv}
      <Serra id="s1" cor={serra(0.35)} bruma={ceu[1]} base={hor} alt={150} semente={1.3} desloc={desloc * 0.5} />
      <Serra id="s2" cor={serra(0.55)} bruma={ceu[1]} base={hor} alt={110} semente={4.1} desloc={desloc * 0.8} />
      <Serra id="s3" cor={serra(0.75)} bruma={ceu[1]} base={hor} alt={70} semente={7.7} desloc={desloc * 1.2} />
      <Mata cor={serra(0.9)} base={hor + 6} semente={5} desloc={desloc * 1.6} />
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
