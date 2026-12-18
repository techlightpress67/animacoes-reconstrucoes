import {useMemo} from 'react';
import {Inst, Inst3D, V3} from './Kit3D';
import {mixHex, rnd} from './util';

// Interior de uma loja do centro depois da enchente: prateleiras, balcão, porta de aço,
// marca da água nas paredes, mercadoria caída na lama. Frente aberta para +z (onde fica a câmera).
// Mesmo espaço da Casa: 9,4 x 7,4 m, paredes de 3,2 m.

const LAMA = '#6A4C30';
const MARCA = 2.3; // altura da marca de água nas paredes (m)
const PRODUTOS = ['#E53935', '#1E88E5', '#FDD835', '#43A047', '#FB8C00', '#8E24AA', '#F5F5F5', '#00ACC1'];

const Caixa = ({p, s, cor, r = [0, 0, 0]}: {p: V3; s: V3; cor: string; r?: V3}) => (
  <mesh position={p} rotation={r}>
    <boxGeometry args={s} />
    <meshStandardMaterial color={cor} />
  </mesh>
);

// gôndola com 4 prateleiras; nas de baixo a mercadoria sumiu ou ficou suja
const Gondola = ({x, z, ry = 0, larg = 2.6}: {x: number; z: number; ry?: number; larg?: number}) => {
  const itens = useMemo(() => {
    const out: Inst[] = [];
    for (let n = 0; n < 4; n++) {
      const y = 0.35 + n * 0.62;
      for (let i = 0; i < 9; i++) {
        const k = x * 13 + z * 7 + n * 31 + i;
        if (y < MARCA && rnd(k) < 0.45) continue; // levado pela água
        const cor = PRODUTOS[Math.floor(rnd(k + 1) * PRODUTOS.length)];
        out.push({p: [-larg / 2 + 0.2 + i * ((larg - 0.4) / 8), y + 0.2, 0.05], s: [0.22, 0.3 + rnd(k + 2) * 0.12, 0.3], cor: y < MARCA ? mixHex(cor, LAMA, 0.6) : cor});
      }
    }
    return out;
  }, [x, z, larg]);
  return (
    <group position={[x, 0, z]} rotation={[0, ry, 0]}>
      <Caixa p={[0, 1.35, -0.28]} s={[larg, 2.7, 0.06]} cor={mixHex('#D9DDE1', LAMA, 0.15)} />
      {[-1, 1].map((l) => (
        <Caixa key={l} p={[(l * larg) / 2, 1.35, 0]} s={[0.06, 2.7, 0.6]} cor="#AEB4BA" />
      ))}
      {[0, 1, 2, 3].map((n) => (
        <Caixa key={n} p={[0, 0.35 + n * 0.62, 0]} s={[larg, 0.05, 0.6]} cor={0.35 + n * 0.62 < MARCA ? mixHex('#C9CED3', LAMA, 0.5) : '#C9CED3'} />
      ))}
      <Inst3D dados={itens}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#FFFFFF" />
      </Inst3D>
    </group>
  );
};

export const Loja = ({p}: {p: V3}) => {
  const caidos = useMemo(() => {
    const out: Inst[] = [];
    for (let i = 0; i < 46; i++) {
      const k = 500 + i * 3;
      out.push({
        p: [-4 + rnd(k) * 8, 0.32, -2.6 + rnd(k + 1) * 5.2],
        s: [0.2 + rnd(k + 2) * 0.3, 0.18 + rnd(k + 3) * 0.2, 0.25 + rnd(k + 4) * 0.25],
        r: rnd(k + 5) * 6,
        cor: mixHex(PRODUTOS[i % PRODUTOS.length], LAMA, 0.45 + rnd(k + 6) * 0.3),
      });
    }
    return out;
  }, []);
  return (
    <group position={p}>
      {/* piso e lama */}
      <Caixa p={[0, 0.1, 0]} s={[9.4, 0.2, 7.4]} cor="#D8D2C4" />
      <Caixa p={[0, 0.23, 0.3]} s={[9.1, 0.06, 6.6]} cor={LAMA} />
      {/* paredes */}
      <Caixa p={[0, 1.7, -3.6]} s={[9.4, 3.2, 0.25]} cor="#F1ECE2" />
      <Caixa p={[-4.6, 1.7, 0]} s={[0.25, 3.2, 7.4]} cor="#E8E1D3" />
      <Caixa p={[4.6, 1.7, 0]} s={[0.25, 3.2, 7.4]} cor="#E8E1D3" />
      {/* faixa de cor da loja e teto */}
      <Caixa p={[0, 3.05, -3.46]} s={[9.1, 0.4, 0.05]} cor="#1F6FB2" />
      <Caixa p={[0, 3.36, 0]} s={[9.4, 0.12, 7.4]} cor="#F4F4F4" />
      {[-2.2, 0, 2.2].map((x) => (
        <Caixa key={x} p={[x, 3.22, -0.5]} s={[1.4, 0.08, 0.22]} cor="#FFFDF0" />
      ))}
      {/* marca da água nas paredes: faixa suja até 2,3 m e linha escura no topo */}
      <Caixa p={[0, MARCA / 2 + 0.2, -3.46]} s={[9.1, MARCA, 0.04]} cor="#8A6A4A" />
      <Caixa p={[-4.46, MARCA / 2 + 0.2, 0]} s={[0.04, MARCA, 7.2]} cor="#8A6A4A" />
      <Caixa p={[4.46, MARCA / 2 + 0.2, 0]} s={[0.04, MARCA, 7.2]} cor="#8A6A4A" />
      <Caixa p={[0, MARCA + 0.2, -3.44]} s={[9.1, 0.07, 0.04]} cor="#4E3824" />
      <Caixa p={[-4.44, MARCA + 0.2, 0]} s={[0.04, 0.07, 7.2]} cor="#4E3824" />
      <Caixa p={[4.44, MARCA + 0.2, 0]} s={[0.04, 0.07, 7.2]} cor="#4E3824" />
      {/* prateleiras do fundo */}
      <Gondola x={-2.9} z={-3.1} />
      <Gondola x={0} z={-3.1} />
      {/* gôndola tombada pela correnteza */}
      <group position={[-3.6, 0.3, 0.4]} rotation={[0, 0.5, 0]}>
        <group rotation={[-Math.PI / 2 + 0.12, 0, 0]}>
          <Gondola x={0} z={0} larg={2.2} />
        </group>
      </group>
      {/* balcão com caixa registradora */}
      <Caixa p={[2.9, 0.75, -1.2]} s={[2.6, 1.1, 0.8]} cor={mixHex('#9C6B43', LAMA, 0.35)} />
      <Caixa p={[2.9, 1.33, -1.2]} s={[2.7, 0.06, 0.9]} cor="#D7E8EF" />
      <Caixa p={[3.5, 1.52, -1.25]} s={[0.5, 0.32, 0.4]} cor="#2D3238" />
      <Caixa p={[3.5, 1.78, -1.4]} s={[0.4, 0.26, 0.04]} cor="#5C6670" r={[-0.3, 0, 0]} />
      <Caixa p={[4.2, 0.75, -2.2]} s={[0.8, 1.1, 2]} cor={mixHex('#9C6B43', LAMA, 0.35)} />
      {/* porta de aço enrolada no alto da entrada */}
      <Caixa p={[0, 3.1, 3.55]} s={[9.4, 0.55, 0.4]} cor="#8F969C" />
      {[-0.12, 0, 0.12].map((dy) => (
        <Caixa key={dy} p={[0, 3.1 + dy, 3.77]} s={[9.3, 0.03, 0.03]} cor="#6C7379" />
      ))}
      {[-1, 1].map((l) => (
        <Caixa key={l} p={[l * 4.55, 1.7, 3.55]} s={[0.35, 3.2, 0.4]} cor="#C9C2B4" />
      ))}
      {/* mercadoria caída, caixas de papelão molhadas, cadeira virada */}
      <Inst3D dados={caidos}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#FFFFFF" />
      </Inst3D>
      <Caixa p={[1.2, 0.55, 1.6]} s={[0.9, 0.7, 0.7]} cor="#A57F4F" r={[0, 0.4, 0.1]} />
      <Caixa p={[1.4, 1.05, 1.5]} s={[0.7, 0.5, 0.6]} cor="#B48C5A" r={[0.15, 0.9, 0]} />
      <Caixa p={[-1.2, 0.5, 2.2]} s={[0.5, 0.06, 0.5]} cor="#3A3F45" r={[1.3, 0.3, 0]} />
      <Caixa p={[-1.2, 0.35, 1.9]} s={[0.06, 0.5, 0.06]} cor="#3A3F45" r={[0, 0, 1.2]} />
    </group>
  );
};
