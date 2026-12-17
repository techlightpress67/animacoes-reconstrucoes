import {Composition} from 'remotion';
import {Teste3D} from './Teste3D';

export const Root = () => (
  <Composition
    id="Teste3D"
    component={Teste3D}
    durationInFrames={90}
    fps={30}
    width={1080}
    height={1920}
  />
);
