import {useLayoutEffect} from 'react';
import {useThree} from '@react-three/fiber';

type V3 = [number, number, number];

// Posiciona a câmera a cada quadro (a prop `camera` do Canvas só vale na criação).
export const Rig = ({pos, olhar}: {pos: V3; olhar: V3}) => {
  const camera = useThree((s) => s.camera);
  const invalidate = useThree((s) => s.invalidate);
  useLayoutEffect(() => {
    camera.position.set(pos[0], pos[1], pos[2]);
    camera.lookAt(olhar[0], olhar[1], olhar[2]);
    camera.updateProjectionMatrix();
    invalidate();
  });
  return null;
};
