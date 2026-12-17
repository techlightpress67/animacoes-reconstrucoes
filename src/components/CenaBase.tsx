import {ReactNode} from 'react';
import {AbsoluteFill, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {Etiquetas, Tag} from './Etiquetas';
import {Chuva, Fundo2D} from './Fundo2D';
import {Legenda, Seg} from './Legenda';
import {Selo} from './Selo';

type Props = {
  ceu: [string, string];
  chuva?: number; // 0 a 1
  chuvaAte?: number; // quadro em que a chuva some
  tags: Tag[];
  legenda: Seg[];
  contador?: string; // número grande abaixo do 3D
  sobreposicao?: ReactNode;
  children: ReactNode; // objetos 3D (use <Rig/> dentro)
};

// Molde de toda cena: fundo 2.5D, 3D só no foco, chuva, etiquetas, legenda e selo "Simulação".
export const CenaBase = ({ceu, chuva, chuvaAte, tags, legenda, contador, sobreposicao, children}: Props) => {
  const {width, height} = useVideoConfig();
  return (
    <AbsoluteFill>
      <Fundo2D ceu={ceu} />
      <ThreeCanvas
        width={width}
        height={height}
        camera={{fov: 40, position: [0, 4, 14], near: 0.1, far: 200}}
      >
        <ambientLight intensity={0.9} />
        <directionalLight position={[8, 14, 6]} intensity={1.4} />
        {children}
      </ThreeCanvas>
      {chuva ? <Chuva intensidade={chuva} ate={chuvaAte} /> : null}
      {sobreposicao}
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
    </AbsoluteFill>
  );
};
