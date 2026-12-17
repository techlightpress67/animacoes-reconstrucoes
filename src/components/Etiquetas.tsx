import {Audio, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';

export type Cor = 'amarela' | 'branca' | 'vermelha' | 'verde';
// em = segundo (dentro da cena) em que a etiqueta aparece.
export type Tag = {texto: string; cor: Cor; em: number};

const CORES: Record<Cor, {bg: string; fg: string}> = {
  amarela: {bg: '#FFC933', fg: '#1A1A1A'},
  branca: {bg: '#FFFFFF', fg: '#1A1A1A'},
  vermelha: {bg: '#E53935', fg: '#FFFFFF'},
  verde: {bg: '#2E9E5B', fg: '#FFFFFF'},
};

// Etiquetas no topo, empilhadas (até 3). Estilo Bernabéu.
export const Etiquetas = ({tags}: {tags: Tag[]}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return (
    <div
      style={{
        position: 'absolute',
        top: 270,
        left: 0,
        right: 0,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 18,
      }}
    >
      {tags
        .filter((t) => frame >= t.em * fps)
        .map((t) => {
          const s = spring({frame: frame - t.em * fps, fps, config: {damping: 12}});
          const c = CORES[t.cor];
          return (
            <div
              key={t.texto}
              style={{
                transform: `scale(${s})`,
                background: c.bg,
                color: c.fg,
                border: '5px solid #1A1A1A',
                borderRadius: 18,
                padding: '10px 28px',
                fontFamily: "'Arial Black', Impact, 'DejaVu Sans', sans-serif",
                fontWeight: 900,
                fontSize: 52,
                textAlign: 'center',
                maxWidth: 940,
                lineHeight: 1.1,
              }}
            >
              <Audio src={staticFile('audio/pop.mp3')} volume={0.4} />
              {t.texto}
            </div>
          );
        })}
    </div>
  );
};
