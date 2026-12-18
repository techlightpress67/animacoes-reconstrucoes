import {useCurrentFrame} from 'remotion';
import {fachada, V3} from './Kit3D';
import {geoCarroCabine, geoCarroCorpo, geoRoda} from './Carro';

// carro avulso (fora do vale instanciado), com o mesmo modelo dos estacionados
const GEO_CARRO = {corpo: geoCarroCorpo(), cabine: geoCarroCabine(), roda: geoRoda()};
export const Carro3D = ({cor, ry = 0}: {cor: string; ry?: number}) => (
  <group rotation={[0, ry, 0]}>
    <mesh geometry={GEO_CARRO.corpo} position={[0, 0.95, 0]}>
      <meshStandardMaterial color={cor} roughness={0.45} />
    </mesh>
    <mesh geometry={GEO_CARRO.cabine} position={[0, 1.7, 0]}>
      <meshStandardMaterial color="#2B3A48" roughness={0.2} metalness={0.3} />
    </mesh>
    {[[-0.86, 1.25], [0.86, 1.25], [-0.86, -1.3], [0.86, -1.3]].map(([x, z], k) => (
      <mesh key={k} geometry={GEO_CARRO.roda} position={[x, 0.36, z]}>
        <meshStandardMaterial color="#1A1C1F" />
      </mesh>
    ))}
  </group>
);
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
            <Carro3D cor={CORES[i % CORES.length]} />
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

// Prédio de 3 andares que desaba em direção à avenida (-x). t de 0 a 1.
export const Desaba = ({x, z, t, andares = 3}: {x: number; z: number; t: number; andares?: number}) => {
  const f = useCurrentFrame();
  const AND = 3.2;
  const tremor = t > 0 && t < 0.3 ? Math.sin(f * 2.3) * 0.12 * (t / 0.3) : 0;
  return (
    <group position={[x, 0, z]}>
      {Array.from({length: andares}).map((_, i) => {
        const u = Math.min(1, Math.max(0, (t - 0.12 - (andares - 1 - i) * 0.1) / 0.55));
        const e = u * u;
        const tex = fachada('cor', 0.15, 5 + i, 2, 0.8);
        return (
          <group
            key={i}
            position={[-e * (3 + (i + 1) * 4.5) + tremor, 0.1 + i * AND + AND / 2 - e * (i * AND * 0.7), 0]}
            rotation={[e * 0.12 * (i - 1), e * 0.25, e * (0.2 + i * 0.4)]}
            scale={[1, 1 - (i === 0 ? e * 0.45 : 0), 1]}
          >
            <mesh>
              <boxGeometry args={[14, AND, 9]} />
              <meshStandardMaterial map={tex} />
            </mesh>
            <mesh position={[0, AND / 2 + 0.1, 0]}>
              <boxGeometry args={[14.4, 0.3, 9.4]} />
              <meshStandardMaterial color="#9AA0A6" />
            </mesh>
          </group>
        );
      })}
      {Array.from({length: 40}).map((_, i) => {
        const k = 70 + i * 5;
        const e = Math.min(1, Math.max(0, (t - 0.2) * 1.5));
        const s = 0.4 + rnd(k) * 1.5;
        return (
          <mesh
            key={i}
            position={[-e * (2 + rnd(k + 1) * 14), 0.3 + s / 2 + Math.max(0, Math.sin(e * 3.1)) * rnd(k + 2) * 7 * (1 - e * 0.6), (rnd(k + 3) - 0.5) * 12]}
            rotation={[rnd(k + 4) * e * 4, rnd(k + 5) * 3, rnd(k + 6) * e * 4]}
          >
            <boxGeometry args={[s, s * 0.7, s]} />
            <meshStandardMaterial color={['#B5543A', '#C9B79C', '#8A8F94', '#EFE3CC'][i % 4]} flatShading />
          </mesh>
        );
      })}
      {t > 0.15
        ? Array.from({length: 9}).map((_, i) => {
            const u = Math.min(1, (t - 0.15) * 1.3);
            const e = 2 + u * 9;
            return (
              <mesh key={i} position={[-u * (3 + i * 1.6), 2 + u * (3 + (i % 4) * 1.5), (i - 4) * 1.6]} scale={[e * 0.5, e * 0.45, e * 0.5]}>
                <sphereGeometry args={[1, 10, 8]} />
                <meshStandardMaterial color="#C9BFB2" transparent opacity={Math.max(0, 0.8 - u * 0.85)} depthWrite={false} />
              </mesh>
            );
          })
        : null}
    </group>
  );
};

// ---------- ponte detalhada: 4 jeitos de cair ----------
// tipo 0: quebra no meio e as duas metades caem; 1: desliza rio abaixo e gira; 2: um lado cede e tomba;
// 3: boia, gira e é levada pela correnteza. t de 0 (inteira) a 1 (caída).
const ConcretoPonte = '#B9BCBE';
const Deck = ({comprimento, cor = '#9DA1A5'}: {comprimento: number; cor?: string}) => (
  <group>
    <mesh>
      <boxGeometry args={[comprimento, 0.7, 8]} />
      <meshStandardMaterial color={cor} />
    </mesh>
    <mesh position={[0, 0.38, 0]}>
      <boxGeometry args={[comprimento, 0.06, 6.2]} />
      <meshStandardMaterial color="#3B4047" />
    </mesh>
    <mesh position={[0, 0.43, 0]}>
      <boxGeometry args={[comprimento, 0.02, 0.18]} />
      <meshStandardMaterial color="#F2C94C" />
    </mesh>
    {[-1, 1].map((s) => (
      <group key={s}>
        <mesh position={[0, 0.5, s * 3.6]}>
          <boxGeometry args={[comprimento, 0.3, 0.8]} />
          <meshStandardMaterial color="#C9CCCF" />
        </mesh>
        <mesh position={[0, 1.25, s * 3.95]}>
          <boxGeometry args={[comprimento, 0.12, 0.12]} />
          <meshStandardMaterial color="#E9E6DA" />
        </mesh>
        {Array.from({length: Math.round(comprimento / 1.8)}).map((_, i) => (
          <mesh key={i} position={[-comprimento / 2 + 0.5 + i * 1.8, 0.85, s * 3.95]}>
            <boxGeometry args={[0.14, 0.8, 0.14]} />
            <meshStandardMaterial color="#E9E6DA" />
          </mesh>
        ))}
      </group>
    ))}
  </group>
);

export const PonteDet = ({z, t, tipo}: {z: number; t: number; tipo: 0 | 1 | 2 | 3}) => {
  const f = useCurrentFrame();
  const a = Math.min(1, t * 1.1);
  const tremor = t > 0 && t < 0.35 ? Math.sin(f * 2.1) * 0.05 : 0;
  const carros = (
    <>
      <group position={[-2, 0.25, 1.4]}>
        <Carro3D cor={tipo % 2 ? '#C0392B' : '#1F3B6E'} ry={Math.PI / 2} />
      </group>
    </>
  );
  let corpo;
  if (tipo === 0) {
    const ang = a * 1.0;
    corpo = (
      <>
        <group position={[-7, 0, 0]} rotation={[0, 0, -ang]}>
          <group position={[3.4, 0, 0]}>
            <Deck comprimento={6.8} />
            {carros}
          </group>
        </group>
        <group position={[7, 0, 0]} rotation={[0, 0, ang * 0.9]}>
          <group position={[-3.4, 0, 0]}>
            <Deck comprimento={6.8} />
          </group>
        </group>
      </>
    );
  } else if (tipo === 1) {
    corpo = (
      <group position={[0, -a * 3.2 + tremor, -a * 22]} rotation={[a * 0.15, a * 0.7, a * 0.25]}>
        <Deck comprimento={14} />
        {carros}
      </group>
    );
  } else if (tipo === 2) {
    corpo = (
      <group position={[-7, 0, 0]} rotation={[0, 0, -a * 1.25]}>
        <group position={[7, 0, 0]}>
          <Deck comprimento={14} />
          {carros}
        </group>
      </group>
    );
  } else {
    const sobe = Math.min(1, a * 3) * 1.0;
    corpo = (
      <group position={[a * 3, sobe - a * 1.4 + tremor, -a * 34]} rotation={[a * 0.3, a * 1.5, -a * 0.35]}>
        <Deck comprimento={14} />
      </group>
    );
  }
  const seco = tipo !== 1 && tipo !== 3;
  return (
    <group position={[0, 0, z]}>
      {/* encontros de concreto nas duas margens */}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 5.9, -1.4, 0]} scale={[1, tipo === 2 && s === 1 ? 1 - a * 0.5 : 1, 1]}>
          <boxGeometry args={[1.6, 3.6, 8]} />
          <meshStandardMaterial color={ConcretoPonte} />
        </mesh>
      ))}
      {/* pilar central de algumas pontes */}
      {tipo === 0 || tipo === 2 ? (
        <mesh position={[0, -1.7, 0]} rotation={[0, 0, tipo === 2 ? a * 0.25 : 0]}>
          <boxGeometry args={[1.2, 3, 5]} />
          <meshStandardMaterial color="#8E9296" />
        </mesh>
      ) : null}
      {/* postes de luz da ponte */}
      {t < 0.3
        ? [-1, 1].map((s) => (
            <mesh key={s} position={[s * 6.3, 3.6, 4.2]}>
              <cylinderGeometry args={[0.1, 0.12, 6, 6]} />
              <meshStandardMaterial color="#6E7680" />
            </mesh>
          ))
        : null}
      {corpo}
      {/* pedaços e respingos */}
      {t > 0.08
        ? Array.from({length: 14}).map((_, i) => {
            const k = 600 + i * 7 + tipo * 91;
            const u = Math.min(1, (t - 0.08) * 1.6);
            const s = 0.4 + rnd(k) * 1.1;
            return (
              <mesh
                key={i}
                position={[(rnd(k + 1) - 0.5) * 12 + (rnd(k + 2) - 0.5) * u * 10, -0.4 + Math.sin(u * 3.1) * (1 + rnd(k + 3) * 4) * (1 - u * 0.3) - u * 0.8, (rnd(k + 4) - 0.5) * 6 - (seco ? 0 : u * (6 + rnd(k + 5) * 20))]}
                rotation={[rnd(k + 6) * 3 * u, rnd(k + 7) * 3 * u, rnd(k + 8) * 3 * u]}
              >
                <boxGeometry args={[s, s * 0.6, s]} />
                <meshStandardMaterial color={['#9DA1A5', '#B5543A', '#C9CCCF', '#E9E6DA'][i % 4]} flatShading />
              </mesh>
            );
          })
        : null}
      {t > 0.2
        ? Array.from({length: 7}).map((_, i) => {
            const u = Math.min(1, (t - 0.2) * 1.4);
            const e = 1 + u * 5;
            return (
              <mesh key={i} position={[(i - 3) * 1.8, -0.2 + u * (2 + (i % 3)), (i % 2 ? 1 : -1) * 1.5]} scale={[e * 0.6, e * 0.6, e * 0.6]}>
                <sphereGeometry args={[0.7, 8, 8]} />
                <meshStandardMaterial color="#F3F6F8" transparent opacity={Math.max(0, 0.75 - u * 0.75)} />
              </mesh>
            );
          })
        : null}
    </group>
  );
};

// ---------- pessoa 3D de poucos polígonos, com rosto ----------
export type PosePessoa = 'parada' | 'anda' | 'pa' | 'caixa';
export const Pessoa3D = ({p, ry = 0, camisa, calca = '#2F3E55', pele = '#D9A47A', cabelo = '#2B1D14', pose = 'parada', fase = 0, escala = 1.25}: {p: V3; ry?: number; camisa: string; calca?: string; pele?: string; cabelo?: string; pose?: PosePessoa; fase?: number; escala?: number}) => {
  const f = useCurrentFrame();
  const w = Math.sin(f * 0.22 + fase);
  const anda = pose === 'anda' || pose === 'caixa';
  const perna = anda ? w * 0.6 : 0;
  const cava = pose === 'pa' ? Math.max(0, Math.sin(f * 0.2 + fase)) : 0;
  const braco = (lado: number) => {
    if (pose === 'pa') return -0.9 - cava * 0.7;
    if (pose === 'caixa') return -1.35;
    return anda ? -lado * w * 0.6 : 0;
  };
  return (
    <group position={p} rotation={[0, ry, 0]} scale={[escala, escala, escala]}>
      <group position={[0, Math.abs(w) * (anda ? 0.04 : 0), 0]}>
        {[-1, 1].map((s) => (
          <group key={s} position={[s * 0.13, 0.85, 0]} rotation={[s * perna, 0, 0]}>
            <mesh position={[0, -0.42, 0]}>
              <boxGeometry args={[0.2, 0.84, 0.24]} />
              <meshStandardMaterial color={calca} />
            </mesh>
            <mesh position={[0, -0.84, 0.05]}>
              <boxGeometry args={[0.22, 0.1, 0.34]} />
              <meshStandardMaterial color="#2B2622" />
            </mesh>
          </group>
        ))}
        <mesh position={[0, 1.18, 0]} rotation={[pose === 'pa' ? 0.25 + cava * 0.3 : 0, 0, 0]}>
          <boxGeometry args={[0.5, 0.62, 0.28]} />
          <meshStandardMaterial color={camisa} />
        </mesh>
        {[-1, 1].map((s) => (
          <group key={s} position={[s * 0.33, 1.45, 0]} rotation={[braco(s), 0, 0]}>
            <mesh position={[0, -0.27, 0]}>
              <boxGeometry args={[0.14, 0.56, 0.14]} />
              <meshStandardMaterial color={pose === 'caixa' ? camisa : pele} />
            </mesh>
          </group>
        ))}
        {/* cabeça com rosto */}
        <group position={[0, 1.66, 0]}>
          <mesh>
            <sphereGeometry args={[0.17, 14, 12]} />
            <meshStandardMaterial color={pele} />
          </mesh>
          <mesh position={[0, 0.07, -0.01]} scale={[1.04, 0.62, 1.04]}>
            <sphereGeometry args={[0.17, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshStandardMaterial color={cabelo} />
          </mesh>
          {[-1, 1].map((s) => (
            <mesh key={s} position={[s * 0.065, 0.02, 0.15]}>
              <sphereGeometry args={[0.028, 8, 8]} />
              <meshStandardMaterial color="#14110F" />
            </mesh>
          ))}
          <mesh position={[0, -0.07, 0.16]}>
            <boxGeometry args={[0.08, 0.02, 0.02]} />
            <meshStandardMaterial color="#8E3B32" />
          </mesh>
        </group>
        {pose === 'pa' ? (
          <group position={[0.28, 0.95, 0.3]} rotation={[0.5 - cava * 0.5, 0, 0]}>
            <mesh position={[0, 0, 0.3]}>
              <boxGeometry args={[0.05, 0.05, 1.3]} />
              <meshStandardMaterial color="#7A5B3A" />
            </mesh>
            <mesh position={[0, 0, 0.98]}>
              <boxGeometry args={[0.26, 0.04, 0.32]} />
              <meshStandardMaterial color="#8A9096" />
            </mesh>
          </group>
        ) : null}
        {pose === 'caixa' ? (
          <mesh position={[0, 1.15, 0.42]}>
            <boxGeometry args={[0.5, 0.4, 0.4]} />
            <meshStandardMaterial color="#C79A5E" />
          </mesh>
        ) : null}
      </group>
    </group>
  );
};

export const Cao3D = ({p, ry = 0, cor = '#B5813F', fase = 0, andando = true, escala = 1.5}: {p: V3; ry?: number; cor?: string; fase?: number; andando?: boolean; escala?: number}) => {
  const f = useCurrentFrame();
  const w = andando ? Math.sin(f * 0.35 + fase) : 0;
  return (
    <group position={p} rotation={[0, ry, 0]} scale={[escala, escala, escala]}>
      <mesh position={[0, 0.45, 0]}>
        <boxGeometry args={[0.3, 0.3, 0.8]} />
        <meshStandardMaterial color={cor} />
      </mesh>
      <mesh position={[0, 0.62, 0.5]}>
        <boxGeometry args={[0.24, 0.24, 0.26]} />
        <meshStandardMaterial color={cor} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.1, 0.62, 0.62]}>
          <sphereGeometry args={[0.025, 6, 6]} />
          <meshStandardMaterial color="#14110F" />
        </mesh>
      ))}
      <mesh position={[0, 0.5, -0.5]} rotation={[0.8 + w * 0.3, 0, 0]}>
        <boxGeometry args={[0.07, 0.3, 0.07]} />
        <meshStandardMaterial color={cor} />
      </mesh>
      {[[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([sx, sz], i) => (
        <mesh key={i} position={[sx * 0.11, 0.15, sz * 0.3]} rotation={[w * (i % 2 ? 0.7 : -0.7), 0, 0]}>
          <boxGeometry args={[0.08, 0.3, 0.08]} />
          <meshStandardMaterial color={cor} />
        </mesh>
      ))}
    </group>
  );
};
