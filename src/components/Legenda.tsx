import {interpolate, useCurrentFrame, useVideoConfig} from 'remotion';

// de/ate em segundos dentro da cena. dest = palavra em amarelo.
// Tempos estimados (ainda não há locução gravada): ajustar quando houver áudio.
export type Seg = {de: number; ate: number; texto: string; dest?: string};

const limpa = (p: string) => p.replace(/[.,;:!?]+$/, '');

// Legenda no terço inferior, caixa alta, branco com contorno preto e uma palavra em amarelo.
export const Legenda = ({legenda}: {legenda: Seg[]}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const s = legenda.find((x) => t >= x.de && t < x.ate);
  if (!s) return null;
  const entra = interpolate(frame - s.de * fps, [0, 4], [0.88, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const destaques = (s.dest ?? '').toUpperCase().split(' ');
  return (
    <div
      style={{
        position: 'absolute',
        left: 70,
        right: 70,
        bottom: 330,
        textAlign: 'center',
        transform: `scale(${entra})`,
        fontFamily: "'Arial Black', Impact, 'DejaVu Sans', sans-serif",
        fontWeight: 900,
        fontSize: 88,
        lineHeight: 1.05,
        textTransform: 'uppercase',
        color: '#FFFFFF',
        WebkitTextStroke: '14px #000000',
        paintOrder: 'stroke fill',
      }}
    >
      {s.texto.split(' ').map((p, i) => (
        <span key={i} style={{color: destaques.includes(limpa(p).toUpperCase()) ? '#FFC933' : '#FFFFFF'}}>
          {p}{' '}
        </span>
      ))}
    </div>
  );
};
