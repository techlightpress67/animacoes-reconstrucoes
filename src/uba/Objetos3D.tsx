import {DoubleSide} from 'three';
import {useCurrentFrame} from 'remotion';
import {prog, rnd} from '../components/util';

type V3 = [number, number, number];

const Caixa = ({p, s, cor, rot, opac}: {p: V3; s: V3; cor: string; rot?: V3; opac?: number}) => (
  <mesh position={p} rotation={rot}>
    <boxGeometry args={s} />
    <meshStandardMaterial color={cor} flatShading transparent={opac !== undefined} opacity={opac ?? 1} />
  </mesh>
);

const AGUA = '#3B8BEB';
const VERDES = ['#5CB85C', '#4CA84C'];
const PASTEIS = ['#F4B183', '#F6D86B', '#9CC5E8', '#E8A0A0', '#B7D9A8', '#FFFFFF'];

// ---------- Cena 1: pluviômetro enchendo ----------
export const Pluviometro = () => {
  const f = useCurrentFrame();
  const nivel = 4.35 * prog(f, 15, 125);
  return (
    <group rotation={[0, f * 0.012, 0]}>
      <mesh position={[0, 0.15, 0]}>
        <cylinderGeometry args={[1.4, 1.4, 0.3, 24]} />
        <meshStandardMaterial color="#6B7785" flatShading />
      </mesh>
      <mesh position={[0, 0.3 + nivel / 2, 0]}>
        <cylinderGeometry args={[0.95, 0.95, Math.max(nivel, 0.001), 24]} />
        <meshStandardMaterial color={AGUA} />
      </mesh>
      <mesh position={[0, 2.9, 0]}>
        <cylinderGeometry args={[1, 1, 5.2, 24, 1, true]} />
        <meshStandardMaterial color="#CFE8FF" transparent opacity={0.25} side={DoubleSide} />
      </mesh>
      {[1, 2, 3, 4].map((k) => (
        <mesh key={k} position={[0, 0.3 + k * 1.0875, 0]}>
          <cylinderGeometry args={[1.03, 1.03, 0.05, 24]} />
          <meshStandardMaterial color="#FFC933" />
        </mesh>
      ))}
    </group>
  );
};

// ---------- Cena 2: rio sobe até a cota de 7,82 m ----------
export const nivelRio = (f: number) => 1.5 + (7.82 - 1.5) * prog(f, 10, 150);

export const Rio = () => {
  const f = useCurrentFrame();
  const nivel = nivelRio(f);
  const larg = 6 + 3 * Math.max(0, nivel - 4.5);
  const casas: [number, number][] = [[-6.5, -4], [-6.8, 0.5], [-6.4, 4.5], [6.5, -3.5], [6.8, 1], [6.4, 5]];
  return (
    <group>
      <Caixa p={[0, 0.25, 0]} s={[6, 0.5, 14]} cor="#7A6A55" />
      <Caixa p={[-6, 2.25, 0]} s={[6, 4.5, 14]} cor={VERDES[0]} />
      <Caixa p={[6, 2.25, 0]} s={[6, 4.5, 14]} cor={VERDES[1]} />
      {casas.map(([x, z], i) => (
        <Caixa key={i} p={[x, 5.3, z]} s={[1.6, 1.6, 1.6]} cor={PASTEIS[i % PASTEIS.length]} />
      ))}
      <Caixa p={[0, nivel / 2, 0]} s={[larg, nivel, 14]} cor={AGUA} opac={0.85} />
      {/* régua de cota e linha amarela em 7,82 m */}
      <Caixa p={[-10.5, 4, 7.2]} s={[0.15, 8, 0.15]} cor="#FFFFFF" />
      {[1, 2, 3, 4, 5, 6, 7].map((k) => (
        <Caixa key={k} p={[-10.3, k, 7.2]} s={[0.5, 0.05, 0.15]} cor="#FFFFFF" />
      ))}
      <Caixa p={[0, 7.82, 7.2]} s={[22, 0.1, 0.12]} cor="#FFC933" />
    </group>
  );
};

// ---------- Cena 3: vale cercado de morros, água se junta, cidade cresce ----------
export const Vale = () => {
  const f = useCurrentFrame();
  const nivel = 0.4 + 2.2 * prog(f, 60, 270);
  const blocos = [];
  for (let x = -7; x <= 7; x++) {
    for (let z = -7; z <= 7; z++) {
      const h = 0.5 + Math.abs(x) * 0.5 + rnd(x * 17 + z * 5) * 0.25;
      blocos.push(<Caixa key={`${x}-${z}`} p={[x, h / 2, z]} s={[1, h, 1]} cor={VERDES[(x + z + 20) % 2]} />);
    }
  }
  const casas = [];
  for (let i = 0; i < 14; i++) {
    const lado = i % 2 ? 1 : -1;
    const x = lado * Math.round(1.5 + rnd(i) * 4.5);
    const z = Math.round(-6 + rnd(i + 30) * 12);
    const topo = 0.5 + Math.abs(x) * 0.5 + 0.3;
    const e = prog(f, 20 + i * 10, 34 + i * 10);
    casas.push(<Caixa key={i} p={[x, topo + 0.35 * e, z]} s={[0.7 * e + 0.001, 0.7 * e + 0.001, 0.7 * e + 0.001]} cor={PASTEIS[i % 5]} />);
  }
  return (
    <group>
      {blocos}
      {casas}
      <Caixa p={[0, nivel / 2, 0]} s={[Math.max(1, 4 * (nivel - 0.5)), nivel, 15]} cor={AGUA} opac={0.85} />
    </group>
  );
};

// ---------- Cena 4: mapa da cidade, água avança ----------
export const Mapa = () => {
  const f = useCurrentFrame();
  const e = prog(f, 20, 170);
  const predios = [];
  for (let i = 0; i < 8; i++) {
    for (let j = 0; j < 8; j++) {
      const h = 0.5 + rnd(i * 9 + j) * 1.6;
      predios.push(
        <Caixa key={`${i}-${j}`} p={[(i - 3.5) * 1.6, 0.3 + h / 2, (j - 3.5) * 1.6]} s={[1.1, h, 1.1]} cor={PASTEIS[(i + j) % 6]} />
      );
    }
  }
  return (
    <group>
      <Caixa p={[0, 0.15, 0]} s={[14, 0.3, 14]} cor="#BFC8CE" />
      {predios}
      <mesh position={[0, 0.55, 0]}>
        <cylinderGeometry args={[Math.max(e * 6, 0.001), Math.max(e * 6, 0.001), 0.9, 40]} />
        <meshStandardMaterial color={AGUA} transparent opacity={0.8} />
      </mesh>
      <mesh position={[2.2, 0.55, -1.8]}>
        <cylinderGeometry args={[Math.max(e * 3.6, 0.001), Math.max(e * 3.6, 0.001), 0.9, 40]} />
        <meshStandardMaterial color={AGUA} transparent opacity={0.8} />
      </mesh>
    </group>
  );
};

// ---------- Cena 5: quatro pontes caem ----------
export const Pontes = () => {
  const f = useCurrentFrame();
  const xs = [-4.5, -1.5, 1.5, 4.5];
  return (
    <group>
      <Caixa p={[0, 0.45, 0]} s={[20, 0.9, 7]} cor={AGUA} />
      <Caixa p={[0, 0.6, -6.5]} s={[20, 1.2, 6]} cor={VERDES[0]} />
      <Caixa p={[0, 0.6, 6.5]} s={[20, 1.2, 6]} cor={VERDES[1]} />
      {xs.map((x, i) => {
        const t = prog(f, 40 + i * 35, 65 + i * 35);
        return (
          <group key={i} position={[x, -t * 1.0, 0]} rotation={[t * 0.55, 0, t * 0.12]}>
            <Caixa p={[0, 1.35, 0]} s={[1.2, 0.25, 9]} cor={t > 0 ? '#8A8F94' : '#B5B9BD'} />
            <Caixa p={[0, 0.65, -1.2]} s={[0.4, 1.3, 0.4]} cor="#9AA0A6" />
            <Caixa p={[0, 0.65, 1.2]} s={[0.4, 1.3, 0.4]} cor="#9AA0A6" />
          </group>
        );
      })}
    </group>
  );
};

// ---------- Cena 6: 8 de 10 lojas atingidas ----------
export const Lojas = () => {
  const f = useCurrentFrame();
  const atingidas = [0, 1, 2, 4, 5, 6, 8, 9];
  const lojas = [];
  for (let i = 0; i < 10; i++) {
    const x = i % 2 ? 1.4 : -1.4;
    const z = (Math.floor(i / 2) - 2) * 2.4;
    const ordem = atingidas.indexOf(i);
    const lama = ordem >= 0 && f > 30 + ordem * 14;
    lojas.push(
      <group key={i} position={[x, 0, z]}>
        <Caixa p={[0, 1.1, 0]} s={[2, 2.2, 2]} cor={lama ? '#8B6B4A' : PASTEIS[i % 5]} />
        <Caixa p={[0, 2.3, 1.1]} s={[2.1, 0.15, 0.7]} cor={lama ? '#5A4630' : '#E53935'} />
        <Caixa p={[0, 0.7, 1.02]} s={[0.8, 1.4, 0.05]} cor="#2B3340" />
      </group>
    );
  }
  return (
    <group>
      <Caixa p={[0, -0.1, 0]} s={[8, 0.2, 14]} cor="#7C8794" />
      {lojas}
    </group>
  );
};

// ---------- Cena 7: ajuda (pilha de moedas + 300 empresas) ----------
export const Moedas = () => {
  const f = useCurrentFrame();
  const moedas = [];
  for (let i = 0; i < 24; i++) {
    if (f < 20 + i * 3) continue;
    moedas.push(
      <mesh key={i} position={[-1.7, i * 0.24 + 0.11, 0]}>
        <cylinderGeometry args={[0.85, 0.85, 0.22, 24]} />
        <meshStandardMaterial color="#FFC933" flatShading />
      </mesh>
    );
  }
  const empresas = [];
  for (let i = 0; i < 300; i++) {
    if (f < 60 + i * 0.25) continue;
    const col = i % 15;
    const lin = Math.floor(i / 15);
    empresas.push(<Caixa key={i} p={[0.75 + col * 0.13, 0.08 + lin * 0.13, 0]} s={[0.11, 0.11, 0.11]} cor="#2E9E5B" />);
  }
  return (
    <group>
      {moedas}
      {empresas}
      <Caixa p={[0, -0.05, 0]} s={[7, 0.1, 3]} cor="#7C8794" />
    </group>
  );
};

// ---------- Cena 8: 9 estações do SIMA acendem no mapa ----------
export const Sima = () => {
  const f = useCurrentFrame();
  const estacoes = [];
  for (let i = 0; i < 9; i++) {
    const x = ((i % 3) - 1) * 4 + (rnd(i) - 0.5) * 1.5;
    const z = (Math.floor(i / 3) - 1) * 4 + (rnd(i + 20) - 0.5) * 1.5;
    const liga = 150 + i * 12;
    const acesa = f >= liga;
    const t = prog(f, liga, liga + 20);
    estacoes.push(
      <group key={i} position={[x, 0, z]}>
        <mesh position={[0, 0.7, 0]}>
          <cylinderGeometry args={[0.09, 0.09, 1.4, 8]} />
          <meshStandardMaterial color="#555B63" flatShading />
        </mesh>
        <mesh position={[0, 1.5, 0]}>
          <sphereGeometry args={[0.25, 12, 12]} />
          <meshStandardMaterial color={acesa ? '#FFC933' : '#777777'} emissive={acesa ? '#FFC933' : '#000000'} emissiveIntensity={0.7} />
        </mesh>
        {acesa ? (
          <mesh position={[0, 0.35, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[0.5 + t * 3, 0.5 + t * 3, 1]}>
            <ringGeometry args={[0.9, 1, 32]} />
            <meshBasicMaterial color="#FFC933" transparent opacity={1 - t} side={DoubleSide} />
          </mesh>
        ) : null}
      </group>
    );
  }
  const predios = [];
  for (let i = 0; i < 40; i++) {
    const x = (rnd(i + 70) - 0.5) * 12;
    const z = (rnd(i + 110) - 0.5) * 12;
    const h = 0.4 + rnd(i + 150) * 1.1;
    predios.push(<Caixa key={i} p={[x, 0.3 + h / 2, z]} s={[0.9, h, 0.9]} cor={PASTEIS[i % 6]} />);
  }
  return (
    <group>
      <Caixa p={[0, 0.15, 0]} s={[14, 0.3, 14]} cor="#BFC8CE" />
      {predios}
      {estacoes}
    </group>
  );
};

// ---------- Cena 9: áreas de risco pulsando ----------
export const Risco = () => {
  const f = useCurrentFrame();
  const manchas: [number, number][] = [[-3, -2], [2.5, 1.5], [-1, 3.5], [4, -3], [0, -0.5]];
  const predios = [];
  for (let i = 0; i < 40; i++) {
    const x = (rnd(i + 5) - 0.5) * 12;
    const z = (rnd(i + 45) - 0.5) * 12;
    const h = 0.4 + rnd(i + 85) * 1.1;
    predios.push(<Caixa key={i} p={[x, 0.3 + h / 2, z]} s={[0.9, h, 0.9]} cor={PASTEIS[i % 6]} />);
  }
  return (
    <group>
      <Caixa p={[0, 0.15, 0]} s={[14, 0.3, 14]} cor="#BFC8CE" />
      {predios}
      {manchas.map(([x, z], i) => {
        const s = 1 + 0.1 * Math.sin(f * 0.2 + i);
        return (
          <mesh key={i} position={[x, 1.2, z]} scale={[s, 1, s]}>
            <cylinderGeometry args={[1.3, 1.3, 0.1, 32]} />
            <meshStandardMaterial color="#E53935" transparent opacity={0.7} />
          </mesh>
        );
      })}
    </group>
  );
};
