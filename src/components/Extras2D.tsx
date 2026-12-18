import {ReactNode} from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {prog, rnd} from './util';

const FONTE = "'Arial Black', Impact, 'DejaVu Sans', sans-serif";

// ---------- personagens 2.5D (recortes planos, estilizados; nunca vítimas) ----------
export type Pose = 'parada' | 'pa' | 'caixa' | 'guarda' | 'aponta';

type PessoaProps = {
  x: number; // centro (px)
  base: number; // y do chão (px)
  h?: number; // altura em px
  camisa: string;
  calca?: string;
  pele?: string;
  cabelo?: string;
  pose?: Pose;
  espelha?: boolean;
  fase?: number;
};

export const Pessoa = ({x, base, h = 300, camisa, calca = '#2F3E55', pele = '#D9A47A', cabelo = '#2B1D14', pose = 'parada', espelha, fase = 0}: PessoaProps) => {
  const f = useCurrentFrame();
  const k = h / 300;
  const t = (f + fase) / 30;
  const bob = Math.sin(t * 5) * (pose === 'pa' ? 5 : 2) * k;
  const braco = pose === 'pa' ? Math.sin(t * 5) * 28 : pose === 'aponta' ? -70 : 0;
  return (
    <g transform={`translate(${x},${base}) scale(${espelha ? -k : k},${k})`}>
      <ellipse cx={0} cy={0} rx={70} ry={10} fill="rgba(0,0,0,0.28)" />
      <g transform={`translate(0,${bob})`}>
        {/* pernas */}
        <rect x={-26} y={-120} width={22} height={118} rx={9} fill={calca} />
        <rect x={4} y={-120} width={22} height={118} rx={9} fill={calca} />
        <rect x={-32} y={-12} width={32} height={12} rx={6} fill="#1D1D22" />
        <rect x={2} y={-12} width={32} height={12} rx={6} fill="#1D1D22" />
        {/* corpo */}
        <rect x={-38} y={-232} width={76} height={122} rx={28} fill={camisa} />
        {/* braço de trás */}
        <line x1={-30} y1={-210} x2={-44} y2={-140} stroke={camisa} strokeWidth={20} strokeLinecap="round" />
        {/* cabeça */}
        <circle cx={0} cy={-262} r={30} fill={pele} />
        <path d="M -31 -266 Q -28 -300 0 -298 Q 30 -300 31 -266 Q 12 -282 -31 -266 Z" fill={cabelo} />
        {/* braço da frente + objeto */}
        <g transform={`rotate(${braco} 28 -208)`}>
          {pose === 'pa' ? (
            <>
              <line x1={28} y1={-208} x2={74} y2={-142} stroke={camisa} strokeWidth={20} strokeLinecap="round" />
              <line x1={60} y1={-168} x2={126} y2={-34} stroke="#7A5A3A" strokeWidth={8} strokeLinecap="round" />
              <rect x={112} y={-50} width={34} height={44} rx={6} fill="#9AA0A6" transform="rotate(-24 129 -28)" />
            </>
          ) : pose === 'caixa' ? (
            <>
              <line x1={28} y1={-208} x2={58} y2={-150} stroke={camisa} strokeWidth={20} strokeLinecap="round" />
              <rect x={30} y={-186} width={88} height={72} rx={6} fill="#C79A5E" stroke="#8B6B4A" strokeWidth={4} />
              <rect x={30} y={-160} width={88} height={10} fill="#E3C79A" />
            </>
          ) : pose === 'guarda' ? (
            <>
              <line x1={28} y1={-208} x2={46} y2={-178} stroke={camisa} strokeWidth={20} strokeLinecap="round" />
              <line x1={46} y1={-178} x2={46} y2={-270} stroke="#444" strokeWidth={5} />
              <path d="M -30 -270 Q 46 -350 122 -270 Z" fill="#E53935" />
            </>
          ) : (
            <line x1={28} y1={-208} x2={42} y2={-138} stroke={camisa} strokeWidth={20} strokeLinecap="round" />
          )}
        </g>
      </g>
    </g>
  );
};

export const Cao = ({x, base, h = 120, cor = '#B5813F', espelha, fase = 0}: {x: number; base: number; h?: number; cor?: string; espelha?: boolean; fase?: number}) => {
  const f = useCurrentFrame();
  const k = h / 120;
  const rabo = Math.sin((f + fase) * 0.5) * 22;
  const pata = Math.sin((f + fase) * 0.4) * 5;
  return (
    <g transform={`translate(${x},${base}) scale(${espelha ? -k : k},${k})`}>
      <ellipse cx={0} cy={0} rx={62} ry={8} fill="rgba(0,0,0,0.28)" />
      <rect x={-44} y={-62} width={92} height={40} rx={20} fill={cor} />
      <rect x={-40} y={-26 + pata} width={12} height={26 - pata} rx={5} fill={cor} />
      <rect x={-18} y={-26 - pata} width={12} height={26 + pata} rx={5} fill={cor} />
      <rect x={18} y={-26 + pata} width={12} height={26 - pata} rx={5} fill={cor} />
      <rect x={38} y={-26 - pata} width={12} height={26 + pata} rx={5} fill={cor} />
      <circle cx={58} cy={-72} r={22} fill={cor} />
      <path d="M 70 -90 L 84 -72 L 68 -68 Z" fill="#7A4E2D" />
      <circle cx={64} cy={-76} r={3.5} fill="#1D1D22" />
      <circle cx={78} cy={-66} r={5} fill="#1D1D22" />
      <line x1={-44} y1={-52} x2={-66} y2={-74 + rabo} stroke={cor} strokeWidth={9} strokeLinecap="round" />
    </g>
  );
};

// Faixa de chão em primeiro plano (calçada/lama) onde os personagens pisam e a legenda se apoia.
export const ChaoFrente = ({cor, meio, children}: {cor: string; meio?: string; children?: ReactNode}) => (
  <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
    <defs>
      <linearGradient id="chaof" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={meio ?? cor} />
        <stop offset="1" stopColor="#10151C" />
      </linearGradient>
    </defs>
    <rect x={0} y={1440} width={1080} height={480} fill="url(#chaof)" />
    <rect x={0} y={1436} width={1080} height={8} fill="rgba(255,255,255,0.35)" />
    {children}
  </svg>
);

// ---------- abertura: mapa estilizado com pino ----------
export const MapaAbertura = ({fim}: {fim: number}) => {
  const f = useCurrentFrame();
  const op = interpolate(f, [fim * 0.35, fim * 0.85], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  if (op <= 0) return null;
  const z = 1 + 0.9 * (1 - prog(f, 0, fim));
  const linhas = [];
  for (let i = 0; i < 34; i++) {
    const a = rnd(i * 3) * 1080;
    const b = rnd(i * 3 + 1) * 1920;
    const c = rnd(i * 3 + 2) < 0.5;
    linhas.push(c ? <line key={i} x1={a - 600} y1={b} x2={a + 600} y2={b + (rnd(i) - 0.5) * 300} stroke="#FFFFFF" strokeWidth={4 + rnd(i + 8) * 8} /> : <line key={i} x1={a} y1={b - 900} x2={a + (rnd(i) - 0.5) * 300} y2={b + 900} stroke="#FFFFFF" strokeWidth={4 + rnd(i + 8) * 8} />);
  }
  const manchas = [];
  for (let i = 0; i < 14; i++) {
    manchas.push(<ellipse key={i} cx={rnd(i + 50) * 1080} cy={rnd(i + 70) * 1920} rx={90 + rnd(i + 90) * 160} ry={60 + rnd(i + 110) * 120} fill="#BFD9A8" />);
  }
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: op}}>
      <g transform={`translate(540 760) scale(${z}) translate(-540 -760)`}>
        <rect x={-600} y={-600} width={2300} height={3100} fill="#E9E4D4" />
        {manchas}
        <path d="M 330 -200 C 440 300 700 500 600 1000 S 480 1700 560 2300" stroke="#8FBBE0" strokeWidth={34} fill="none" strokeLinecap="round" />
        {linhas}
        {Array.from({length: 18}).map((_, i) => (
          <line key={'g' + i} x1={i * 70} y1={-600} x2={i * 70} y2={2500} stroke="rgba(0,0,0,0.06)" strokeWidth={2} />
        ))}
        <g transform="translate(690 700)">
          <ellipse cx={0} cy={64} rx={38} ry={11} fill="rgba(0,0,0,0.3)" />
          <path d="M 0 60 C -50 -10 -58 -34 -58 -58 A 58 58 0 1 1 58 -58 C 58 -34 50 -10 0 60 Z" fill="#E53935" stroke="#7F1D1B" strokeWidth={5} />
          <circle cx={0} cy={-58} r={22} fill="#FFFFFF" />
        </g>
      </g>
    </svg>
  );
};

// ---------- instrumentos 2D ----------
// Pluviômetro: tubo de vidro que enche até `v` de `max`.
export const Pluvio2D = ({v, max, x = 880, y = 700, alt = 560}: {v: number; max: number; x?: number; y?: number; alt?: number}) => {
  const h = (v / max) * alt;
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      <rect x={x} y={y} width={90} height={alt} rx={18} fill="rgba(255,255,255,0.18)" stroke="#FFFFFF" strokeWidth={6} />
      <rect x={x + 6} y={y + alt - h} width={78} height={h} rx={12} fill="#3B8BEB" />
      {[0, 50, 100, 150].map((m) => (
        <g key={m}>
          <line x1={x - 18} y1={y + alt - (m / max) * alt} x2={x} y2={y + alt - (m / max) * alt} stroke="#FFC933" strokeWidth={6} />
          <text x={x - 28} y={y + alt - (m / max) * alt + 12} textAnchor="end" fontFamily={FONTE} fontSize={34} fill="#FFFFFF" stroke="#000" strokeWidth={6} paintOrder="stroke">
            {m}
          </text>
        </g>
      ))}
    </svg>
  );
};

// Rosca de porcentagem.
export const Rosca = ({pct, prog: p, x = 150, y = 880, r = 90}: {pct: number; prog: number; x?: number; y?: number; r?: number}) => {
  const c = 2 * Math.PI * r;
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      <circle cx={x} cy={y} r={r} fill="rgba(10,18,30,0.55)" stroke="rgba(255,255,255,0.35)" strokeWidth={26} />
      <circle cx={x} cy={y} r={r} fill="none" stroke="#E53935" strokeWidth={26} strokeDasharray={`${(pct / 100) * c * p} ${c}`} transform={`rotate(-90 ${x} ${y})`} />
      <text x={x} y={y + 14} textAnchor="middle" fontFamily={FONTE} fontSize={42} fill="#FFFFFF" stroke="#000" strokeWidth={8} paintOrder="stroke">
        {pct.toString().replace('.', ',')}%
      </text>
    </svg>
  );
};

// Cartão com ícone (estilo das informações do vídeo de referência B).
export const Cartao = ({x, y, icone, rotulo, t}: {x: number; y: number; icone: 'escola' | 'saude' | 'ponte'; rotulo: string; t: number}) => (
  <g transform={`translate(${x} ${y}) scale(${t})`} opacity={t}>
    <rect x={-210} y={-90} width={420} height={190} rx={26} fill="#FFFFFF" stroke="#1A1A1A" strokeWidth={6} />
    {icone === 'escola' ? (
      <g>
        <path d="M -52 -10 L 0 -52 L 52 -10 Z" fill="#E1B12C" stroke="#1A1A1A" strokeWidth={4} />
        <rect x={-44} y={-10} width={88} height={52} fill="#EBB79B" stroke="#1A1A1A" strokeWidth={4} />
        <rect x={-10} y={10} width={20} height={32} fill="#7A4E2D" />
        <line x1={0} y1={-52} x2={0} y2={-78} stroke="#1A1A1A" strokeWidth={4} />
        <rect x={0} y={-78} width={22} height={14} fill="#E53935" />
      </g>
    ) : icone === 'saude' ? (
      <g>
        <rect x={-46} y={-52} width={92} height={92} rx={14} fill="#FFFFFF" stroke="#1A1A1A" strokeWidth={4} />
        <rect x={-10} y={-40} width={20} height={68} fill="#E53935" />
        <rect x={-34} y={-16} width={68} height={20} fill="#E53935" />
      </g>
    ) : (
      <g>
        <rect x={-70} y={-12} width={140} height={20} fill="#9AA0A6" stroke="#1A1A1A" strokeWidth={4} />
        <rect x={-50} y={8} width={16} height={40} fill="#7A8086" />
        <rect x={34} y={8} width={16} height={40} fill="#7A8086" />
      </g>
    )}
    <text x={0} y={80} textAnchor="middle" fontFamily={FONTE} fontSize={32} fill="#1A1A1A">
      {rotulo}
    </text>
  </g>
);
