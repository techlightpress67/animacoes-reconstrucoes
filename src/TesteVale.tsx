import {CenaBase} from './components/CenaBase';
import {Vale, Enchente, NORMAL, Deslizamento} from './components/Vale';
import {Rig} from './components/Rig';
import {orbita, horizonteY} from './components/util';

// Quadro de teste do vale (usado só para conferir o 3D).
export const TesteVale = () => {
  const c = orbita([-140, 22, -62], 120, 14, 75);
  return (
    <CenaBase ceu={['#6E8099', '#B7C6D6']} hor={horizonteY(24) + 26} nevoa={[200, 900]} tags={[]} legenda={[]} narr={{arquivo: 'audio/pop.mp3', lead: 99}}>
      <Rig pos={c.pos} olhar={c.olhar} />
      <Vale />
      <Enchente nivel={NORMAL} />
      <Deslizamento t={0.9} />
    </CenaBase>
  );
};
