import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';

// Cena de teste: ilha low-poly com cubos, câmera aérea girando.
// Serve só para medir o tempo por quadro na máquina de render.
const Bloco = ({x, z, h, cor}: {x: number; z: number; h: number; cor: string}) => (
  <mesh position={[x, h / 2, z]}>
    <boxGeometry args={[0.9, h, 0.9]} />
    <meshStandardMaterial color={cor} flatShading />
  </mesh>
);

export const Teste3D = () => {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const ang = interpolate(frame, [0, 90], [0.3, 1.6]);
  const raio = 14;

  const blocos = [];
  for (let x = -4; x <= 4; x++) {
    for (let z = -4; z <= 4; z++) {
      const h = 0.4 + ((x * 7 + z * 13 + 100) % 5) * 0.35;
      blocos.push(
        <Bloco key={`${x}-${z}`} x={x} z={z} h={h} cor={(x + z) % 2 ? '#5CB85C' : '#4CA84C'} />
      );
    }
  }

  return (
    <AbsoluteFill style={{backgroundColor: '#EAF2F8'}}>
      <ThreeCanvas
        width={width}
        height={height}
        camera={{
          position: [Math.cos(ang) * raio, 9, Math.sin(ang) * raio],
          fov: 40,
          near: 0.1,
          far: 100,
        }}
        onCreated={({camera}) => camera.lookAt(0, 0, 0)}
      >
        <ambientLight intensity={0.9} />
        <directionalLight position={[8, 14, 6]} intensity={1.4} />
        {blocos}
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
