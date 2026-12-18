import {useCurrentFrame} from 'remotion';
import {virgula} from './util';

const FONTE = "'Arial Black', Impact, 'DejaVu Sans', sans-serif";
const K = 30; // px por metro
const BASE = 1090;

// Comparativo de altura: o que a água de 7,82 m equivale (pessoa, ônibus, prédio de 3 andares).
export const Comparativo2D = ({m, aparece}: {m: number; aparece: number}) => {
  const f = useCurrentFrame();
  if (f < aparece) return null;
  const op = Math.min(1, (f - aparece) / 10);
  const h = m * K;
  const rot = (t: string, x: number) => (
    <text x={x} y={BASE + 36} textAnchor="middle" fontFamily={FONTE} fontWeight={900} fontSize={24} fill="#FFFFFF" stroke="#000" strokeWidth={5} paintOrder="stroke">
      {t}
    </text>
  );
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: op}}>
      <g transform={`translate(0 ${BASE * (1 - 1.4)}) scale(1.4)`}>
      <rect x={20} y={BASE - 330} width={470} height={BASE + 70 - (BASE - 330)} rx={22} fill="rgba(12,22,36,0.55)" stroke="#FFFFFF" strokeWidth={3} />
      {/* pessoa 1,7 m */}
      <g>
        <circle cx={58} cy={BASE - 1.7 * K + 8} r={9} fill="#E1B12C" />
        <rect x={47} y={BASE - 1.7 * K + 18} width={22} height={1.7 * K - 18} rx={5} fill="#E1B12C" />
      </g>
      {/* ônibus 3,2 m */}
      <g>
        <rect x={92} y={BASE - 3.2 * K} width={140} height={3.2 * K - 8} rx={12} fill="#F1F1F1" stroke="#1A1A1A" strokeWidth={3} />
        <rect x={100} y={BASE - 3.2 * K + 10} width={124} height={30} rx={5} fill="#6FB0E8" />
        <rect x={92} y={BASE - 3.2 * K + 52} width={140} height={10} fill="#2E7D5B" />
        <circle cx={122} cy={BASE - 8} r={11} fill="#26292E" />
        <circle cx={204} cy={BASE - 8} r={11} fill="#26292E" />
      </g>
      {/* prédio de 3 andares (3,2 m cada) */}
      <g>
        <rect x={256} y={BASE - 9.6 * K} width={100} height={9.6 * K} fill="#EFE3CC" stroke="#1A1A1A" strokeWidth={3} />
        {[0, 1, 2].map((a) => (
          <g key={a}>
            <line x1={256} x2={356} y1={BASE - (a + 1) * 3.2 * K} y2={BASE - (a + 1) * 3.2 * K} stroke="#1A1A1A" strokeWidth={3} />
            <rect x={270} y={BASE - (a + 1) * 3.2 * K + 20} width={26} height={38} fill="#34414F" />
            <rect x={316} y={BASE - (a + 1) * 3.2 * K + 20} width={26} height={38} fill="#34414F" />
          </g>
        ))}
      </g>
      {/* água */}
      <rect x={390} y={BASE - h} width={80} height={h} fill="#B07A4A" stroke="#1A1A1A" strokeWidth={3} />
      <line x1={30} x2={470} y1={BASE - h} y2={BASE - h} stroke="#FFC933" strokeWidth={4} strokeDasharray="14 8" />
      <text x={430} y={BASE - h - 12} textAnchor="middle" fontFamily={FONTE} fontWeight={900} fontSize={30} fill="#FFC933" stroke="#000" strokeWidth={6} paintOrder="stroke">
        {virgula(m, 2)} m
      </text>
      <line x1={22} x2={470} y1={BASE} y2={BASE} stroke="#FFFFFF" strokeWidth={4} />
      {rot('PESSOA', 58)}
      {rot('ÔNIBUS', 162)}
      {rot('3 ANDARES', 306)}
      {rot('RIO', 430)}
      </g>
    </svg>
  );
};
