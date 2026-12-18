import {ReactNode, useLayoutEffect, useMemo, useRef} from 'react';
import {CanvasTexture, Color, InstancedMesh, Object3D, PlaneGeometry, RepeatWrapping, SRGBColorSpace} from 'three';
import {useCurrentFrame} from 'remotion';
import {mix, mixHex, prog, rnd} from './util';

export type V3 = [number, number, number];
export type Inst = {p: V3; s?: V3; r?: number; cor?: string};

const obj = new Object3D();
const corTmp = new Color();

// Desenha muitas cópias de uma forma com uma só chamada (rápido no render sem GPU).
export const Inst3D = ({dados, children}: {dados: Inst[]; children: ReactNode}) => {
  const ref = useRef<InstancedMesh>(null);
  useLayoutEffect(() => {
    const m = ref.current;
    if (!m) return;
    dados.forEach((d, i) => {
      obj.position.set(d.p[0], d.p[1], d.p[2]);
      obj.rotation.set(0, d.r ?? 0, 0);
      const s = d.s ?? [1, 1, 1];
      obj.scale.set(s[0], s[1], s[2]);
      obj.updateMatrix();
      m.setMatrixAt(i, obj.matrix);
      m.setColorAt(i, corTmp.set(d.cor ?? '#FFFFFF'));
    });
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  }, [dados]);
  if (dados.length === 0) return null;
  return (
    <instancedMesh key={dados.length} ref={ref} args={[undefined, undefined, dados.length]} frustumCulled={false}>
      {children}
    </instancedMesh>
  );
};

// ---------- fachadas com janelas (textura desenhada em canvas) ----------
const texCache = new Map<string, CanvasTexture>();
export const fachada = (modo: 'cor' | 'luz', luz: number, seed: number, rx: number, ry: number) => {
  const k = `${modo}|${luz}|${seed}|${rx}|${ry}`;
  const achada = texCache.get(k);
  if (achada) return achada;
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const g = c.getContext('2d')!;
  g.fillStyle = modo === 'cor' ? '#FFFFFF' : '#000000';
  g.fillRect(0, 0, 256, 256);
  for (let r = 0; r < 4; r++) {
    for (let q = 0; q < 4; q++) {
      const x = q * 64 + 13;
      const y = r * 64 + 12;
      const acesa = rnd(seed + r * 9 + q * 3.7) < luz;
      if (modo === 'cor') {
        g.fillStyle = acesa ? '#FFE9A8' : '#34414F';
        g.fillRect(x, y, 38, 40);
        g.fillStyle = 'rgba(255,255,255,0.35)';
        g.fillRect(x, y, 38, 5);
        g.fillStyle = '#E4DED2';
        g.fillRect(x - 3, y + 40, 44, 5);
      } else if (acesa) {
        g.fillStyle = '#FFD36B';
        g.fillRect(x, y, 38, 40);
      }
    }
  }
  const t = new CanvasTexture(c);
  t.wrapS = t.wrapT = RepeatWrapping;
  t.colorSpace = SRGBColorSpace;
  t.repeat.set(rx, ry);
  texCache.set(k, t);
  return t;
};

// ---------- cidade ----------
const CEL = 14; // célula: quarteirão + rua
const BLK = 9.6; // lado do quarteirão
const L = 4.5; // lado do lote
const TIPOS = [3, 6, 9, 15]; // alturas: 1, 2, 3 e 5 andares (3 m cada)
const PAREDES = ['#F0E4C8', '#EBB79B', '#EDD27A', '#F4F1EA', '#C9D8E8', '#D9E6C3'];
const TELHAS = ['#B5543A', '#A64B33', '#C26A45'];
const VERDES = ['#4F9A4A', '#3F8A47', '#62A84F'];
const CARROS = ['#C0392B', '#2C3E50', '#F1F1F1', '#E1B12C', '#7F8C8D'];
const MADEIRA = ['#8B6B4A', '#A98A62', '#6E6E6E', '#C9B79C', '#7A4E2D', '#B5543A'];

type Livre = {x: number; z: number; r: number};

type Gerado = {
  calcadas: Inst[];
  tipos: Inst[][];
  telhados: Inst[];
  lajes: Inst[];
  caixas: Inst[];
  troncos: Inst[];
  copas: Inst[];
  postes: Inst[];
  lampadas: Inst[];
  corpos: Inst[];
  topos: Inst[];
  faixas: Inst[];
  lamas: Inst[];
  toldos: Inst[];
  bueiros: Inst[];
};

const gerar = (sem: number, nx: number, nz: number, excluirX: number, livre: Livre[], lama: number, raio: number): Gerado => {
  const g: Gerado = {
    calcadas: [], tipos: [[], [], [], []], telhados: [], lajes: [], caixas: [], troncos: [], copas: [],
    postes: [], lampadas: [], corpos: [], topos: [], faixas: [], lamas: [], toldos: [], bueiros: [],
  };
  const maxd = Math.hypot((nx * CEL) / 2, (nz * CEL) / 2);
  for (let ix = 0; ix < nx; ix++) {
    for (let iz = 0; iz < nz; iz++) {
      const cx = (ix - (nx - 1) / 2) * CEL;
      const cz = (iz - (nz - 1) / 2) * CEL;
      if (excluirX > 0 && Math.abs(cx) < excluirX + BLK / 2 + 1) continue;
      if (livre.some((l) => Math.hypot(cx - l.x, cz - l.z) < l.r)) continue;
      if (raio < 1 && Math.hypot(cx, cz) / maxd > raio) continue;
      const a0 = ix * 31 + iz * 17 + sem * 101;
      g.calcadas.push({p: [cx, 0.1, cz], s: [BLK + 0.6, 0.2, BLK + 0.6], cor: lama > 0 ? '#9C8466' : '#B9BDC0'});
      for (const sx of [-1, 1]) {
        for (const sz of [-1, 1]) {
          const lx = cx + sx * 2.4;
          const lz = cz + sz * 2.4;
          const a = a0 + (sx + 1) * 5 + (sz + 1) * 3;
          const pc = 1 - Math.hypot(lx, lz) / maxd;
          const u = rnd(a);
          const t3 = 0.3 * Math.pow(Math.max(pc, 0), 1.2);
          const t2 = t3 + 0.25 + 0.15 * pc;
          const t1 = t2 + 0.3;
          const tipo = u < t3 ? 3 : u < t2 ? 2 : u < t1 ? 1 : 0;
          const h = TIPOS[tipo];
          g.tipos[tipo].push({p: [lx, 0.2 + h / 2, lz], r: Math.floor(rnd(a + 3) * 4) * (Math.PI / 2), cor: PAREDES[Math.floor(rnd(a + 2) * 6)]});
          if (tipo <= 1 && rnd(a + 9) < 0.55) {
            g.toldos.push({p: [lx, 2.3, lz + L / 2 + 0.55], cor: ['#D84A3A', '#2E7D5B', '#E1B12C', '#3D6FB6'][Math.floor(rnd(a + 8) * 4)]});
          }
          if (tipo <= 1) {
            g.telhados.push({p: [lx, 0.2 + h + 1, lz], r: Math.PI / 4, cor: TELHAS[Math.floor(rnd(a + 5) * 3)]});
          } else {
            g.lajes.push({p: [lx, 0.2 + h + 0.15, lz]});
            g.caixas.push({p: [lx + 1.1, 0.2 + h + 0.9, lz - 1.1], cor: '#E8EDF2'});
          }
          if (lama > 0) g.lamas.push({p: [lx, 0.2 + 1.2 * lama, lz], s: [L + 0.14, 2.4 * lama, L + 0.14], cor: '#7A5A3A'});
        }
      }
      // árvores na calçada
      for (let k = 0; k < 2; k++) {
        const b = a0 + 50 + k * 7;
        if (rnd(b) < 0.75) {
          const tx = cx + (rnd(b + 1) < 0.5 ? -1 : 1) * 5;
          const tz = cz + (rnd(b + 2) - 0.5) * 7;
          const e = 0.8 + rnd(b + 3) * 0.6;
          g.troncos.push({p: [tx, 1.3, tz]});
          g.copas.push({p: [tx, 3.2 + e, tz], s: [e, e, e], cor: VERDES[Math.floor(rnd(b + 4) * 3)]});
        }
      }
      // poste com lâmpada
      g.postes.push({p: [cx + 5.1, 3.4, cz + 5.1]});
      g.lampadas.push({p: [cx + 5.1, 6.8, cz + 5.1]});
      // carros e faixas nas ruas
      const ns = cx + CEL / 2;
      const ew = cz + CEL / 2;
      if (rnd(a0 + 70) < 0.6) {
        g.corpos.push({p: [ns + 1.1, 0.95, cz + (rnd(a0 + 71) - 0.5) * 8], cor: CARROS[Math.floor(rnd(a0 + 72) * 5)]});
        g.topos.push({p: [ns + 1.1, 1.7, cz + (rnd(a0 + 71) - 0.5) * 8 - 0.2]});
      }
      if (rnd(a0 + 80) < 0.6) {
        g.corpos.push({p: [cx + (rnd(a0 + 81) - 0.5) * 8, 0.95, ew + 1.1], r: Math.PI / 2, cor: CARROS[Math.floor(rnd(a0 + 82) * 5)]});
        g.topos.push({p: [cx + (rnd(a0 + 81) - 0.5) * 8 - 0.2, 1.7, ew + 1.1], r: Math.PI / 2});
      }
      g.bueiros.push({p: [ns, 0.04, ew]});
      g.faixas.push({p: [ns, 0.05, cz - 3.5]}, {p: [ns, 0.05, cz + 3.5]});
      g.faixas.push({p: [cx - 3.5, 0.05, ew], r: Math.PI / 2}, {p: [cx + 3.5, 0.05, ew], r: Math.PI / 2});
    }
  }
  return g;
};

type CidadeProps = {
  semente?: number;
  nx?: number;
  nz?: number;
  excluirX?: number; // metade da largura do canal do rio (0 = sem rio)
  livre?: Livre[]; // praças sem construção
  lama?: number; // 0 a 1
  luz?: number; // fração de janelas acesas
  brilho?: number; // força do brilho das janelas e dos postes
  raio?: number; // 0 a 1: só constrói até essa distância do centro (cidade crescendo)
  verde?: string; // cor do terreno fora da cidade
  bueiros?: number; // brilho verde dos bueiros (0 = escondidos)
};

// Bairro com ruas, calçadas, prédios com janelas, casas com telhado, árvores, postes e carros.
export const Cidade = ({semente = 1, nx = 7, nz = 9, excluirX = 0, livre = [], lama = 0, luz = 0.3, brilho = 0.5, raio = 1, verde = '#7FA35A', bueiros = 0}: CidadeProps) => {
  const rq = Math.round(raio * 10) / 10;
  const d = useMemo(() => gerar(semente, nx, nz, excluirX, livre, lama, rq), [semente, nx, nz, excluirX, livre, lama, rq]);
  const asfalto = lama > 0 ? '#6A5A48' : '#4B525A';
  const terreno = lama > 0 ? mixHex(verde, '#8A7355', 0.7) : verde;
  const W = 3000;
  const XC = (nx * CEL) / 2 + 2;
  const ZC = (nz * CEL) / 2 + 2;
  return (
    <group>
      {excluirX > 0 ? (
        <group>
          {[-1, 1].map((s) => (
            <group key={s}>
              <mesh position={[s * (excluirX + W / 2), -3.5, 0]}>
                <boxGeometry args={[W, 6.9, W]} />
                <meshStandardMaterial color={terreno} />
              </mesh>
              <mesh rotation={[-Math.PI / 2, 0, 0]} position={[s * (excluirX + (XC - excluirX) / 2), -0.02, 0]}>
                <planeGeometry args={[XC - excluirX, ZC * 2]} />
                <meshStandardMaterial color={asfalto} />
              </mesh>
              <mesh position={[s * excluirX, -3.4, 0]}>
                <boxGeometry args={[0.5, 6.9, W]} />
                <meshStandardMaterial color="#A5ABB0" />
              </mesh>
            </group>
          ))}
          <mesh position={[0, -6.8, 0]}>
            <boxGeometry args={[excluirX * 2, 0.4, W]} />
            <meshStandardMaterial color="#6D6A5E" />
          </mesh>
        </group>
      ) : (
        <group>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.06, 0]}>
            <planeGeometry args={[W * 2, W * 2]} />
            <meshStandardMaterial color={terreno} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]}>
            <planeGeometry args={[XC * 2, ZC * 2]} />
            <meshStandardMaterial color={asfalto} />
          </mesh>
        </group>
      )}
      <Inst3D dados={d.calcadas}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#FFFFFF" />
      </Inst3D>
      {d.tipos.map((dados, t) => (
        <Inst3D key={t} dados={dados}>
          <boxGeometry args={[L, TIPOS[t], L]} />
          <meshStandardMaterial
            map={fachada('cor', luz, 7 * (t + 1), L / 6, TIPOS[t] / 12)}
            emissiveMap={fachada('luz', luz, 7 * (t + 1), L / 6, TIPOS[t] / 12)}
            emissive="#FFFFFF"
            emissiveIntensity={brilho}
          />
        </Inst3D>
      ))}
      <Inst3D dados={d.telhados}>
        <coneGeometry args={[3.55, 2, 4]} />
        <meshStandardMaterial color="#FFFFFF" flatShading />
      </Inst3D>
      <Inst3D dados={d.lajes}>
        <boxGeometry args={[L + 0.4, 0.3, L + 0.4]} />
        <meshStandardMaterial color="#9AA0A6" />
      </Inst3D>
      <Inst3D dados={d.caixas}>
        <boxGeometry args={[1.1, 1.2, 1.1]} />
        <meshStandardMaterial color="#FFFFFF" />
      </Inst3D>
      <Inst3D dados={d.lamas}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#FFFFFF" />
      </Inst3D>
      <Inst3D dados={d.troncos}>
        <cylinderGeometry args={[0.18, 0.24, 2.2, 6]} />
        <meshStandardMaterial color="#6B4A2E" flatShading />
      </Inst3D>
      <Inst3D dados={d.copas}>
        <icosahedronGeometry args={[1.6, 0]} />
        <meshStandardMaterial color="#FFFFFF" flatShading />
      </Inst3D>
      <Inst3D dados={d.postes}>
        <cylinderGeometry args={[0.12, 0.14, 6.8, 6]} />
        <meshStandardMaterial color="#6E7680" />
      </Inst3D>
      <Inst3D dados={d.lampadas}>
        <sphereGeometry args={[0.38, 8, 8]} />
        <meshStandardMaterial color="#FFE9A8" emissive="#FFD36B" emissiveIntensity={brilho * 1.6} />
      </Inst3D>
      <Inst3D dados={d.corpos}>
        <boxGeometry args={[1.9, 0.9, 4.1]} />
        <meshStandardMaterial color="#FFFFFF" />
      </Inst3D>
      <Inst3D dados={d.topos}>
        <boxGeometry args={[1.6, 0.7, 2.2]} />
        <meshStandardMaterial color="#27313B" />
      </Inst3D>
      <Inst3D dados={d.toldos}>
        <boxGeometry args={[L - 0.4, 0.2, 1.3]} />
        <meshStandardMaterial color="#FFFFFF" />
      </Inst3D>
      {bueiros > 0 ? (
        <Inst3D dados={d.bueiros}>
          <cylinderGeometry args={[1, 1, 0.08, 14]} />
          <meshStandardMaterial color="#2ECC71" emissive="#2ECC71" emissiveIntensity={bueiros} />
        </Inst3D>
      ) : null}
      <Inst3D dados={d.faixas}>
        <boxGeometry args={[0.25, 0.05, 2.2]} />
        <meshStandardMaterial color="#E9E6DA" />
      </Inst3D>
    </group>
  );
};

// ---------- morros ao redor (mar de morros) ----------
export const Morros = ({semente = 3, raioMin = 150, n = 24, altura = 0.5, terra = 0.15}: {semente?: number; raioMin?: number; n?: number; altura?: number; terra?: number}) => {
  const dados = useMemo(() => {
    const out: Inst[] = [];
    for (let i = 0; i < n; i++) {
      const ang = -2.3 + (i / n) * 4.6 + rnd(semente + i) * 0.2; // 0 = direção -z (fundo)
      const dx = Math.sin(ang);
      const dz = -Math.cos(ang);
      const dist = raioMin + rnd(semente + i + 40) * 80;
      const h = (22 + rnd(semente + i + 80) * 38) * altura;
      const r = 30 + rnd(semente + i + 120) * 26;
      const barro = rnd(semente + i + 160) < terra;
      out.push({p: [dx * dist, -2, dz * dist], s: [r, h, r], r: rnd(semente + i) * 6, cor: barro ? '#9C6B4A' : ['#4F8A4A', '#5E9A52', '#3E7A46'][i % 3]});
    }
    return out;
  }, [semente, raioMin, n, altura, terra]);
  return (
    <Inst3D dados={dados}>
      <icosahedronGeometry args={[1, 1]} />
      <meshStandardMaterial color="#FFFFFF" flatShading />
    </Inst3D>
  );
};

// ---------- água com ondas ----------
// largura = largura real (m); o plano é feito em degraus de 16 m e ajustado por escala.
export const Agua = ({nivel, largura, comp = 500, cor = '#A9743F', opac = 0.9, onda = 0.14, x = 0}: {nivel: number; largura: number; comp?: number; cor?: string; opac?: number; onda?: number; x?: number}) => {
  const f = useCurrentFrame();
  const wq = Math.max(16, Math.ceil(largura / 16) * 16);
  const geo = useMemo(() => new PlaneGeometry(wq, comp, Math.min(60, Math.round(wq / 3)), 80), [wq, comp]);
  useLayoutEffect(() => {
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const px = p.getX(i);
      const py = p.getY(i);
      p.setZ(i, Math.sin(px * 0.35 + py * 0.05 + f * 0.12) * onda + Math.cos(py * 0.28 + f * 0.09) * onda * 0.8);
    }
    p.needsUpdate = true;
    geo.computeVertexNormals();
  });
  return (
    <mesh geometry={geo} rotation={[-Math.PI / 2, 0, 0]} position={[x, nivel, 0]} scale={[largura / wq, 1, 1]}>
      <meshStandardMaterial color={cor} transparent opacity={opac} roughness={0.35} metalness={0.15} />
    </mesh>
  );
};

// ---------- ponte (t = 0 inteira, 1 caída) ----------
export const Ponte = ({x, z, t}: {x: number; z: number; t: number}) => (
  <group position={[x, -t * 6.2, z]} rotation={[0, 0, -t * 0.35]}>
    <mesh position={[0, 0, 0]}>
      <boxGeometry args={[14, 0.7, 4.4]} />
      <meshStandardMaterial color={t > 0 ? '#8A8F94' : '#B5B9BD'} />
    </mesh>
    {[-1, 1].map((s) => (
      <mesh key={s} position={[0, 0.8, s * 2.1]}>
        <boxGeometry args={[14, 0.9, 0.25]} />
        <meshStandardMaterial color="#D9DCDF" />
      </mesh>
    ))}
    {[-1, 1].map((s) => (
      <mesh key={s} position={[s * 2.2, -3, 0]}>
        <boxGeometry args={[0.8, 7, 3.6]} />
        <meshStandardMaterial color="#9AA0A6" />
      </mesh>
    ))}
  </group>
);

// ---------- estação de monitoramento ----------
export const Estacao = ({p, acesa, t}: {p: V3; acesa: boolean; t: number}) => (
  <group position={p}>
    <mesh position={[0, 2.5, 0]}>
      <cylinderGeometry args={[0.18, 0.25, 5, 8]} />
      <meshStandardMaterial color="#5F6770" />
    </mesh>
    <mesh position={[0, 5.2, 0]}>
      <boxGeometry args={[1.4, 0.5, 0.9]} />
      <meshStandardMaterial color="#E9EDF0" />
    </mesh>
    <mesh position={[0.9, 4.4, 0]}>
      <boxGeometry args={[0.1, 0.9, 1.3]} />
      <meshStandardMaterial color="#2E4E7E" />
    </mesh>
    <mesh position={[0, 5.9, 0]}>
      <sphereGeometry args={[0.45, 14, 14]} />
      <meshStandardMaterial color={acesa ? '#FFC933' : '#777777'} emissive={acesa ? '#FFC933' : '#000000'} emissiveIntensity={0.9} />
    </mesh>
    {acesa ? (
      <mesh position={[0, 0.5, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[1 + t * 7, 1 + t * 7, 1]}>
        <ringGeometry args={[0.9, 1, 40]} />
        <meshBasicMaterial color="#FFC933" transparent opacity={1 - t} />
      </mesh>
    ) : null}
  </group>
);

// ---------- entulho e móveis sujos de lama ----------
export const Entulho = ({n = 90, semente = 11, alvoZ = 14, dispersao = 36}: {n?: number; semente?: number; alvoZ?: number; dispersao?: number}) => {
  const dados = useMemo(() => {
    const out: Inst[] = [];
    for (let i = 0; i < n; i++) {
      const k = semente + i * 3;
      const tam = 0.5 + rnd(k) * 1.3;
      out.push({
        p: [(rnd(k + 1) - 0.5) * dispersao, 0.3 + tam / 2, alvoZ + (rnd(k + 2) - 0.5) * dispersao],
        s: [tam * (0.8 + rnd(k + 3)), tam * (0.5 + rnd(k + 4) * 0.8), tam * (0.8 + rnd(k + 5))],
        r: rnd(k + 6) * 3,
        cor: MADEIRA[i % MADEIRA.length],
      });
    }
    return out;
  }, [n, semente, alvoZ, dispersao]);
  return (
    <Inst3D dados={dados}>
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial color="#FFFFFF" flatShading />
    </Inst3D>
  );
};

// ---------- caminhão de doações com carga aberta ----------
export const Caminhao = ({caixas = 12}: {caixas?: number}) => (
  <group>
    <mesh position={[0, 1, -0.8]}>
      <boxGeometry args={[3.2, 0.35, 6.6]} />
      <meshStandardMaterial color="#F1F1F1" />
    </mesh>
    <mesh position={[0, 1.9, 3.5]}>
      <boxGeometry args={[3.1, 2.5, 2.4]} />
      <meshStandardMaterial color="#2E7D5B" />
    </mesh>
    <mesh position={[0, 2.5, 4.72]}>
      <boxGeometry args={[2.6, 0.9, 0.1]} />
      <meshStandardMaterial color="#BFE3F5" />
    </mesh>
    {[[-1.6, -2.6], [1.6, -2.6], [-1.6, 3.6], [1.6, 3.6]].map(([x, z], i) => (
      <mesh key={i} position={[x, 0.6, z]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.65, 0.65, 0.5, 14]} />
        <meshStandardMaterial color="#26292E" />
      </mesh>
    ))}
    {Array.from({length: caixas}).map((_, i) => (
      <mesh key={i} position={[(i % 2) * 1.5 - 0.75, 1.15 + 0.6 + Math.floor(i / 6) * 1.2, -3 + Math.floor((i % 6) / 2) * 1.5]}>
        <boxGeometry args={[1.3, 1.1, 1.3]} />
        <meshStandardMaterial color={i % 3 === 0 ? '#D9B27A' : '#C79A5E'} />
      </mesh>
    ))}
  </group>
);

// ---------- interior de uma casa em corte (frente aberta) ----------
// agua = nível da água dentro (m); lama = 0 a 1 (marca de lama nas paredes, móveis sujos).
export const Casa = ({p, agua = 0, lama = 0}: {p: V3; agua?: number; lama?: number}) => {
  const f = useCurrentFrame();
  const suja = (c: string) => (lama > 0 ? mixHex(c, '#7A5A3A', 0.55 * lama) : c);
  const flut = Math.max(0, agua - 0.45) * 0.55;
  const bal = Math.sin(f * 0.06) * (agua > 0.4 ? 0.04 : 0);
  const box = (x: number, y: number, z: number, w: number, h: number, d: number, cor: string, extra?: object) => (
    <mesh position={[x, y, z]} {...extra}>
      <boxGeometry args={[w, h, d]} />
      <meshStandardMaterial color={cor} />
    </mesh>
  );
  return (
    <group position={p}>
      {box(0, 0.1, 0, 9.4, 0.2, 7.4, suja('#B08A5E'))}
      {box(0, 1.7, -3.6, 9.4, 3, 0.25, '#EBD9B8')}
      {box(-4.6, 1.7, 0, 0.25, 3, 7.4, '#E3CFA9')}
      {box(4.6, 1.7, 0, 0.25, 3, 7.4, '#E3CFA9')}
      {box(0, 3.25, -3.6, 9.4, 0.12, 0.35, '#FFFFFF')}
      {box(0, 0.32, -3.45, 9, 0.24, 0.06, '#FFFFFF')}
      {/* janela com céu */}
      {box(-2.6, 1.9, -3.46, 2.3, 1.7, 0.08, '#FFFFFF')}
      <mesh position={[-2.6, 1.9, -3.4]}>
        <planeGeometry args={[2, 1.4]} />
        <meshStandardMaterial color="#BFE3F5" emissive="#BFE3F5" emissiveIntensity={0.7} />
      </mesh>
      {box(-2.6, 1.9, -3.38, 0.07, 1.4, 0.04, '#FFFFFF')}
      {/* quadro e tv */}
      {box(0.2, 2.1, -3.46, 1.1, 0.8, 0.06, '#C9A15E')}
      {box(2.9, 1.7, -3.42, 2, 1.1, 0.12, '#15181C')}
      <mesh position={[2.9, 1.7, -3.35]}>
        <planeGeometry args={[1.8, 0.9]} />
        <meshStandardMaterial color="#6FB0E8" emissive="#6FB0E8" emissiveIntensity={lama > 0 || agua > 0 ? 0 : 0.8} />
      </mesh>
      {/* móveis */}
      <group position={[0, flut * 0.3, bal]}>
        {box(-2.6, 0.7, -2.6, 3.2, 0.7, 1.2, suja('#4D6A8F'))}
        {box(-2.6, 1.25, -3.15, 3.2, 0.9, 0.3, suja('#415A7C'))}
        {box(-4.2, 1.0, -2.6, 0.3, 0.7, 1.2, suja('#415A7C'))}
        {box(-1, 1.0, -2.6, 0.3, 0.7, 1.2, suja('#415A7C'))}
      </group>
      <group position={[0, flut, 0]} rotation={[0, bal * 3, 0]}>
        {box(0.2, 1.0, 0.4, 2.2, 0.12, 1.3, suja('#8B5E3C'))}
        {[[-0.8, -0.2], [1.2, -0.2], [-0.8, 1.0], [1.2, 1.0]].map(([x, z], i) => box(x + 0.2, 0.55, z + 0.2, 0.12, 0.9, 0.12, suja('#6B4A2E'), {key: i}))}
        {box(-1.3, 0.65, 1.6, 0.7, 0.1, 0.7, suja('#C9A15E'))}
        {box(-1.3, 1.0, 1.9, 0.7, 0.6, 0.1, suja('#C9A15E'))}
        {box(1.7, 0.65, 1.6, 0.7, 0.1, 0.7, suja('#C9A15E'))}
        {box(1.7, 1.0, 1.9, 0.7, 0.6, 0.1, suja('#C9A15E'))}
      </group>
      <group position={[0, 0, bal * 2]}>
        {box(3.7, 1.35, -2.6, 1.6, 2.3, 0.9, suja('#7A4E2D'))}
        {box(3.7, 1.35, -2.13, 0.04, 2.1, 0.04, '#3B2514')}
      </group>
      {/* abajur */}
      {box(-4.1, 0.95, -0.6, 0.1, 1.5, 0.1, '#444')}
      <mesh position={[-4.1, 1.8, -0.6]}>
        <sphereGeometry args={[0.38, 10, 10]} />
        <meshStandardMaterial color="#FFE9A8" emissive="#FFD36B" emissiveIntensity={agua > 0 ? 0 : 0.8} />
      </mesh>
      {/* marca de lama nas paredes e lama no chão */}
      {lama > 0 ? (
        <group>
          {box(0, 0.8, -3.44, 9.1, 1.4, 0.06, '#7A5A3A')}
          {box(-4.48, 0.8, 0, 0.06, 1.4, 7.2, '#7A5A3A')}
          {box(4.48, 0.8, 0, 0.06, 1.4, 7.2, '#7A5A3A')}
          {box(0, 0.24, 0, 9, 0.08, 7, '#6A4C30')}
          {box(1.6, 0.4, 2.4, 1.1, 0.3, 0.7, '#8B6B4A', {rotation: [0, 0.6, 0]})}
          {box(-3.2, 0.4, 1.4, 0.8, 0.3, 0.9, '#6E6E6E', {rotation: [0, 0.2, 0]})}
          {box(0.4, 0.35, -1.6, 1.3, 0.2, 0.6, '#B5543A', {rotation: [0, 1.1, 0]})}
        </group>
      ) : null}
      {/* água dentro */}
      {agua > 0 ? (
        <mesh position={[0, 0.2 + agua / 2, 0]}>
          <boxGeometry args={[9, agua, 7.2]} />
          <meshStandardMaterial color="#A9743F" transparent opacity={0.82} roughness={0.3} />
        </mesh>
      ) : null}
    </group>
  );
};

// ---------- pino de mapa (abertura) ----------
export const Pino = ({escala}: {escala: number}) => (
  <group scale={[escala, escala, escala]} position={[0, 0, 0]}>
    <mesh position={[0, 2.6, 0]} rotation={[Math.PI, 0, 0]}>
      <coneGeometry args={[1.1, 3.2, 20]} />
      <meshStandardMaterial color="#E53935" />
    </mesh>
    <mesh position={[0, 4.6, 0]}>
      <sphereGeometry args={[1.5, 20, 20]} />
      <meshStandardMaterial color="#E53935" />
    </mesh>
    <mesh position={[0, 4.6, 0]}>
      <sphereGeometry args={[0.55, 14, 14]} />
      <meshStandardMaterial color="#FFFFFF" />
    </mesh>
  </group>
);

export {mix, prog};
