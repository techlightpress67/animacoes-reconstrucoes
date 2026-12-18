import {useCurrentFrame} from 'remotion';
import {virgula} from './util';

const FONTE = "'Arial Black', Impact, 'DejaVu Sans', sans-serif";
const K = 38; // px por metro
const BASE = 1120;

// Comparativo de altura: o que a água de 7,82 m equivale (pessoa, ônibus, prédio de 3 andares).
// Painel na largura toda, com espaço entre os itens.
export const Comparativo2D = ({m, aparece}: {m: number; aparece: number}) => {
  const f = useCurrentFrame();
  if (f < aparece) return null;
  const op = Math.min(1, (f - aparece) / 10);
  const h = m * K;
  const rot = (t: string, x: number) => (
    <text x={x} y={BASE + 46} textAnchor="middle" fontFamily={FONTE} fontWeight={900} fontSize={32} fill="#FFFFFF" stroke="#000" strokeWidth={6} paintOrder="stroke">
      {t}
    </text>
  );
  const P = 1.7 * K; // altura da pessoa
  const xp = 150;
  const xo = 250; // ônibus: 250 a 470
  const xb = 540; // prédio: 540 a 700
  const xr = 790; // rio: 790 a 930
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: op}}>
      <rect x={40} y={BASE - 9.6 * K - 70} width={1000} height={9.6 * K + 140} rx={26} fill="rgba(12,22,36,0.6)" stroke="#FFFFFF" strokeWidth={3} />
      {/* pessoa 1,7 m */}
      <g>
        <circle cx={xp} cy={BASE - P + 11} r={11} fill="#F0C27A" stroke="#1A1A1A" strokeWidth={3} />
        <rect x={xp - 13} y={BASE - P + 24} width={26} height={P * 0.42} rx={8} fill="#E1B12C" stroke="#1A1A1A" strokeWidth={3} />
        <rect x={xp - 11} y={BASE - P * 0.5 + 6} width={9} height={P * 0.5 - 6} fill="#2F3E55" />
        <rect x={xp + 2} y={BASE - P * 0.5 + 6} width={9} height={P * 0.5 - 6} fill="#2F3E55" />
      </g>
      {/* ônibus 3,2 m */}
      <g>
        <rect x={xo} y={BASE - 3.2 * K} width={220} height={3.2 * K - 10} rx={14} fill="#F1F1F1" stroke="#1A1A1A" strokeWidth={3} />
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x={xo + 12 + i * 52} y={BASE - 3.2 * K + 12} width={44} height={36} rx={5} fill="#6FB0E8" />
        ))}
        <rect x={xo} y={BASE - 3.2 * K + 62} width={220} height={12} fill="#2E7D5B" />
        <circle cx={xo + 44} cy={BASE - 10} r={14} fill="#26292E" />
        <circle cx={xo + 176} cy={BASE - 10} r={14} fill="#26292E" />
      </g>
      {/* prédio de 3 andares (3,2 m cada) */}
      <g>
        <rect x={xb} y={BASE - 9.6 * K} width={160} height={9.6 * K} fill="#EFE3CC" stroke="#1A1A1A" strokeWidth={3} />
        {[0, 1, 2].map((a) => (
          <g key={a}>
            <line x1={xb} x2={xb + 160} y1={BASE - (a + 1) * 3.2 * K} y2={BASE - (a + 1) * 3.2 * K} stroke="#1A1A1A" strokeWidth={3} />
            {[0, 1, 2].map((j) => (
              <rect key={j} x={xb + 18 + j * 48} y={BASE - (a + 1) * 3.2 * K + 26} width={30} height={50} fill="#34414F" />
            ))}
          </g>
        ))}
      </g>
      {/* água: coluna do rio e linha de nível sobre tudo */}
      <rect x={xr} y={BASE - h} width={140} height={h} fill="#B07A4A" stroke="#1A1A1A" strokeWidth={3} />
      <rect x={60} y={BASE - h} width={960} height={h} fill="rgba(176,122,74,0.22)" />
      <line x1={60} x2={1020} y1={BASE - h} y2={BASE - h} stroke="#FFC933" strokeWidth={5} strokeDasharray="16 10" />
      <text x={xr + 70} y={BASE - h - 16} textAnchor="middle" fontFamily={FONTE} fontWeight={900} fontSize={40} fill="#FFC933" stroke="#000" strokeWidth={7} paintOrder="stroke">
        {virgula(m, 2)} m
      </text>
      <line x1={60} x2={1020} y1={BASE} y2={BASE} stroke="#FFFFFF" strokeWidth={4} />
      {rot('PESSOA', xp)}
      {rot('ÔNIBUS', xo + 110)}
      {rot('3 ANDARES', xb + 80)}
      {rot('RIO', xr + 70)}
    </svg>
  );
};
