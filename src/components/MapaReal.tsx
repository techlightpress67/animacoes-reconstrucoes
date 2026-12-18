import {Easing, interpolate, useCurrentFrame} from 'remotion';
import {CIDADES, MG, MUN_MG, UBA, UFS} from '../uba/mapaGeo';

// Abertura com o mapa real (malhas do IBGE): Brasil -> Minas Gerais -> Ubá.
// Coordenadas em km com origem em Ubá; a "câmera" do mapa é centro + escala (px por km).
const FONTE = "'Arial Black', Impact, 'DejaVu Sans', sans-serif";
const CX = 540;
const CY = 820;

// paradas da câmera: [fração do tempo, centro x, centro y, px por km]
const PARADAS: [number, number, number, number][] = [
  [0, -1000, -760, 0.2],
  [0.14, -1000, -760, 0.21],
  [0.4, -170, -290, 0.82],
  [0.5, -150, -270, 0.86],
  [0.8, 0, 0, 30],
  [1, 0, 0, 34],
];

const camera = (t: number) => {
  let i = 0;
  while (i < PARADAS.length - 2 && t > PARADAS[i + 1][0]) i++;
  const [t0, x0, y0, s0] = PARADAS[i];
  const [t1, x1, y1, s1] = PARADAS[i + 1];
  const u = Easing.inOut(Easing.cubic)(Math.min(1, Math.max(0, (t - t0) / (t1 - t0))));
  // zoom em escala logarítmica, e o centro acompanha o zoom (sem "arrastar" a tela)
  const ls = Math.log(s0) + (Math.log(s1) - Math.log(s0)) * u;
  const s = Math.exp(ls);
  const k = s1 === s0 ? u : (1 / s0 - 1 / s) / (1 / s0 - 1 / s1);
  return {x: x0 + (x1 - x0) * k, y: y0 + (y1 - y0) * k, s};
};

const Rotulo = ({x, y, texto, tam, cor = '#FFFFFF', op = 1}: {x: number; y: number; texto: string; tam: number; cor?: string; op?: number}) => (
  <text x={x} y={y} textAnchor="middle" fontFamily={FONTE} fontSize={tam} fill={cor} stroke="#14202E" strokeWidth={tam * 0.22} paintOrder="stroke" opacity={op}>
    {texto}
  </text>
);

export const MapaReal = ({fim}: {fim: number}) => {
  const f = useCurrentFrame();
  const t = Math.min(1, f / fim);
  const op = interpolate(f, [fim * 0.86, fim], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  if (op <= 0) return null;
  const c = camera(t);
  const tela = (p: [number, number]) => [CX + (p[0] - c.x) * c.s, CY + (p[1] - c.y) * c.s];
  const fase = (a: number, b: number) => interpolate(t, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const brasil = 1 - fase(0.2, 0.27);
  const minas = fase(0.28, 0.36) * (1 - fase(0.62, 0.72));
  const municipios = fase(0.45, 0.6);
  const ubaCor = fase(0.55, 0.68);
  const ubaTxt = fase(0.68, 0.76);
  const queda = fase(0.7, 0.8);
  const pino = tela([0, 0]);
  const pinoY = pino[1] - (1 - Easing.out(Easing.bounce)(queda)) * 700;
  const larg = 1 / c.s;
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: op}}>
      <rect width={1080} height={1920} fill="#9CC3DE" />
      <g transform={`translate(${CX} ${CY}) scale(${c.s}) translate(${-c.x} ${-c.y})`}>
        {UFS.map((d, i) => (
          <path key={i} d={d} fill="#EFE8D6" stroke="#FFFFFF" strokeWidth={2.4 * larg} />
        ))}
        <path d={MG} fill="#F4D27A" stroke="#FFFFFF" strokeWidth={3 * larg} />
        <path d={MUN_MG} fill="none" stroke="#B08F3A" strokeOpacity={0.55 * municipios} strokeWidth={1.4 * larg} />
        <path d={UBA} fill="#E53935" fillOpacity={0.25 + 0.55 * ubaCor} stroke="#7F1D1B" strokeWidth={4 * larg} strokeOpacity={ubaCor} />
      </g>
      {/* rótulos (tamanho fixo na tela) */}
      <Rotulo x={540} y={440} texto="BRASIL" tam={92} op={brasil} />
      <Rotulo x={540} y={440} texto="MINAS GERAIS" tam={84} op={minas} />
      {(['Belo Horizonte', 'Juiz de Fora'] as const).map((n) => {
        const p = tela(CIDADES[n]);
        return (
          <g key={n} opacity={fase(0.42, 0.5) * (1 - fase(0.66, 0.72))}>
            <circle cx={p[0]} cy={p[1]} r={11} fill="#14202E" />
            <Rotulo x={p[0]} y={p[1] - 24} texto={n} tam={36} />
          </g>
        );
      })}
      <Rotulo x={540} y={440} texto="UBÁ" tam={110} cor="#FFC933" op={ubaTxt} />
      {queda > 0 ? (
        <g transform={`translate(${pino[0]} ${pinoY})`}>
          <ellipse cx={0} cy={6} rx={36 * queda} ry={10 * queda} fill="rgba(0,0,0,0.3)" />
          <path d="M 0 0 C -50 -70 -58 -94 -58 -118 A 58 58 0 1 1 58 -118 C 58 -94 50 -70 0 0 Z" fill="#E53935" stroke="#7F1D1B" strokeWidth={5} />
          <circle cx={0} cy={-118} r={22} fill="#FFFFFF" />
        </g>
      ) : null}
      <text x={1040} y={1400} textAnchor="end" fontFamily="Arial, sans-serif" fontSize={24} fill="#14202E" opacity={0.7}>
        Mapa: IBGE
      </text>
    </svg>
  );
};
