import {Composition} from 'remotion';
import {Teste3D} from './Teste3D';
import {TesteVale} from './TesteVale';
import {TOTAL_UBA, Uba} from './uba/Uba';

export const Root = () => (
  <>
    <Composition id="Teste3D" component={Teste3D} durationInFrames={90} fps={30} width={1080} height={1920} />
    <Composition id="Uba" component={Uba} durationInFrames={TOTAL_UBA} fps={30} width={1080} height={1920} />
    <Composition id="TesteVale" component={TesteVale} durationInFrames={30} fps={30} width={1080} height={1920} />
  </>
);
