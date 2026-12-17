import {ReactNode} from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {Etiquetas, Tag} from './Etiquetas';
import {Chuva, Fundo2D} from './Fundo2D';
import {Legenda, Seg} from './Legenda';
import {Selo} from './Selo';
import {FPS} from './util';

// Som pontual dentro da cena: de/dur em segundos.
export type Som = {arquivo: string; de: number; vol: number; dur?: number};

type Props = {
  ceu: [string, string]; // [topo, bruma]; a bruma também é a cor da névoa do 3D
  hor: number; // y (px) do horizonte
  az?: number;
  nuvens?: number;
  escuro?: number;
  nevoa?: [number, number];
  luz?: [number, number, string?]; // [ambiente, sol, cor do sol]
  chuva?: number; // 0 a 1
  chuvaAte?: number; // quadro em que a chuva some
  relampagos?: number[]; // quadros dos clarões
  tags: Tag[];
  legenda: Seg[];
  contador?: string; // número grande abaixo do 3D
  narr: {arquivo: string; lead: number};
  sons?: Som[];
  sobreposicao?: ReactNode;
  children: ReactNode; // objetos 3D (use <Rig/> dentro)
};

const Clarao = ({quadros}: {quadros: number[]}) => {
  const f = useCurrentFrame();
  let o = 0;
  for (const q of quadros) {
    const d = f - q;
    if (d >= 0 && d <= 3) o = Math.max(o, 0.8);
    else if (d >= 6 && d <= 8) o = Math.max(o, 0.5);
  }
  return o > 0 ? <div style={{position: 'absolute', inset: 0, background: `rgba(230,238,255,${o})`}} /> : null;
};

// Molde de toda cena: fundo 2D, 3D com névoa, chuva, etiquetas, legenda, selo "Simulação" e áudio.
export const CenaBase = ({ceu, hor, az, nuvens, escuro, nevoa = [150, 420], luz = [0.9, 1.3], chuva, chuvaAte, relampagos, tags, legenda, contador, narr, sons, sobreposicao, children}: Props) => {
  const {width, height} = useVideoConfig();
  return (
    <AbsoluteFill>
      <Fundo2D ceu={ceu} hor={hor} az={az} nuvens={nuvens} escuro={escuro} />
      <ThreeCanvas width={width} height={height} camera={{fov: 40, position: [0, 30, 120], near: 1, far: 9000}}>
        <fog attach="fog" args={[ceu[1], nevoa[0], nevoa[1]]} />
        <ambientLight intensity={luz[0]} />
        <directionalLight position={[60, 90, 40]} intensity={luz[1]} color={luz[2] ?? '#FFFFFF'} />
        {children}
      </ThreeCanvas>
      {sobreposicao}
      {chuva ? <Chuva intensidade={chuva} ate={chuvaAte} /> : null}
      {relampagos ? <Clarao quadros={relampagos} /> : null}
      <Selo />
      <Etiquetas tags={tags} />
      {contador ? (
        <div
          style={{
            position: 'absolute',
            top: 1280,
            left: 0,
            right: 0,
            textAlign: 'center',
            fontFamily: "'Arial Black', Impact, 'DejaVu Sans', sans-serif",
            fontWeight: 900,
            fontSize: 110,
            color: '#FFFFFF',
            WebkitTextStroke: '10px #000000',
            paintOrder: 'stroke fill',
          }}
        >
          {contador}
        </div>
      ) : null}
      <Legenda legenda={legenda} />
      <Sequence from={Math.round(narr.lead * FPS)} layout="none">
        <Audio src={staticFile(narr.arquivo)} volume={1} />
      </Sequence>
      {(sons ?? []).map((s, i) => (
        <Sequence key={i} from={Math.round(s.de * FPS)} durationInFrames={Math.round((s.dur ?? 6) * FPS)} layout="none">
          <Audio src={staticFile(s.arquivo)} volume={s.vol} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
