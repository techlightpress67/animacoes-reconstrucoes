import {useCurrentFrame} from 'remotion';
import {fachada} from './Kit3D';
import {rnd} from './util';

const CORES = ['#C0392B', '#2C3E50', '#F1F1F1', '#E1B12C', '#1F3B6E', '#2E7D5B'];

// Carros, caçambas e móveis boiando na água (y = nível da água).
export const Boiando = ({nivel, n = 10, x0 = -12, x1 = 12, z0 = -80, z1 = -10}: {nivel: number; n?: number; x0?: number; x1?: number; z0?: number; z1?: number}) => {
  const f = useCurrentFrame();
  if (nivel < 0.3) return null;
  return (
    <group>
      {Array.from({length: n}).map((_, i) => {
        const k = 900 + i * 11;
        const x = x0 + rnd(k) * (x1 - x0) + Math.sin(f * 0.02 + i) * 1.2;
        const z = z0 + rnd(k + 1) * (z1 - z0) + f * 0.03 * (1 + rnd(k + 2));
        const ry = rnd(k + 3) * 6 + Math.sin(f * 0.015 + i) * 0.2;
        const bal = Math.sin(f * 0.07 + i * 2) * 0.05;
        const carro = i % 3 !== 2;
        return carro ? (
          <group key={i} position={[x, nivel - 0.45 + Math.sin(f * 0.08 + i) * 0.06, z]} rotation={[bal, ry, bal * 1.4]}>
            <mesh position={[0, 0.95, 0]}>
              <boxGeometry args={[1.9, 0.9, 4.1]} />
              <meshStandardMaterial color={CORES[i % CORES.length]} />
            </mesh>
            <mesh position={[0, 1.7, -0.2]}>
              <boxGeometry args={[1.6, 0.7, 2.2]} />
              <meshStandardMaterial color="#5A6B7A" />
            </mesh>
          </group>
        ) : (
          <mesh key={i} position={[x, nivel + 0.1, z]} rotation={[bal, ry, bal]}>
            <boxGeometry args={[2.2, 0.9, 1.4]} />
            <meshStandardMaterial color={i % 2 ? '#8B5E3C' : '#C9A15E'} />
          </mesh>
        );
      })}
    </group>
  );
};

// Prédio que desaba em direção ao canal (t de 0 a 1).
export const Desaba = ({x, z, t}: {x: number; z: number; t: number}) => {
  const tex = fachada('cor', 0.2, 5, 1.6, 0.8);
  return (
    <group>
      <group position={[x - t * 3, 4.8 - t * 3.4, z]} rotation={[0, 0, t * 1.05]}>
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[10, 9.6, 9]} />
          <meshStandardMaterial map={tex} />
        </mesh>
        <mesh position={[0, 5, 0]}>
          <boxGeometry args={[10.4, 0.3, 9.4]} />
          <meshStandardMaterial color="#9AA0A6" />
        </mesh>
      </group>
      {Array.from({length: 26}).map((_, i) => {
        const k = 70 + i * 5;
        const e = Math.min(1, Math.max(0, (t - 0.25) * 1.6));
        const s = 0.5 + rnd(k) * 1.4;
        return (
          <mesh key={i} position={[x - 2 - e * (4 + rnd(k + 1) * 9), 0.4 + s / 2 - (e > 0.6 ? 0 : 0) + (1 - e) * rnd(k + 2) * 6, z + (rnd(k + 3) - 0.5) * 12]} rotation={[rnd(k + 4), rnd(k + 5) * 3, rnd(k + 6)]}>
            <boxGeometry args={[s, s * 0.7, s]} />
            <meshStandardMaterial color={['#B5543A', '#C9B79C', '#8A8F94', '#EFE3CC'][i % 4]} flatShading />
          </mesh>
        );
      })}
    </group>
  );
};
