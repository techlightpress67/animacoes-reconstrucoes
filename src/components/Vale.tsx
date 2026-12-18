import {useMemo} from 'react';
import {farolDe, geoCarroCabine, geoCarroCorpo, geoRoda, rodasDe} from './Carro';
import {CanvasTexture, ConeGeometry, DoubleSide, Float32BufferAttribute, PlaneGeometry, RepeatWrapping, SRGBColorSpace} from 'three';
import {Agua, fachada, Inst, Inst3D, V3} from './Kit3D';
import {mix, mixHex, prog, rnd} from './util';

// Vale de Ubá (referência: fotos de Ubá no Wikimedia Commons, ver guia/REFERENCIAS-UBA.md).
// Escala: 1 unidade = 1 metro. O rio corre ao longo do eixo z, em x = 0.
//  - canal de concreto estreito (10 m) com avenida e fileira de palmeiras dos dois lados (Av. Beira Rio);
//  - centro baixo (1 a 7 andares), telhado de cerâmica, laje com caixa d'água, igreja de duas torres;
//  - morros de terra vermelha com casas empilhadas na encosta (tijolo aparente, laje).

export const CANAL = 5; // meia largura do canal
export const FUNDO_CANAL = -3.2;
export const NORMAL = -2.2; // nível normal da água no canal
export const PICO = NORMAL + 7.82; // 7,82 m acima do normal

const NOISE = (x: number, z: number) => Math.sin(x * 0.021 + z * 0.017) * 0.5 + Math.sin(x * 0.047 - z * 0.031) * 0.3 + Math.sin(z * 0.011 + x * 0.009) * 0.4;
export const LARG = (z: number) => 104 + 10 * Math.sin(z * 0.012 + 1);
export const altura = (x: number, z: number) => {
  const d = Math.max(0, Math.abs(x) - LARG(z));
  const n = NOISE(x, z);
  const cap = 75 + 30 * n;
  let h = cap * Math.tanh(d / (cap * 1.5)) + 7 * Math.sin(x * 0.06 + z * 0.05) * Math.tanh(d / 40);
  if (z < -300) h += (-300 - z) * 0.45;
  return Math.max(0, h);
};

// local do deslizamento (encosta da esquerda)
export const ZD = -62;
export const XD = -(LARG(ZD) + 52);

const PAREDES = ['#F3EBDD', '#EFE3CC', '#F1D9C4', '#F5F2EC', '#E9D49A', '#CFE0E8', '#E6C6C0', '#DDE5C8'];
const TELHAS = ['#C0653D', '#B35A36', '#CC7447'];
const CASAS_MORRO = ['#C8623F', '#D9B79A', '#EDE3C9', '#9FC4D8', '#E6C45A', '#C9CDB5', '#E39BB0', '#B8B4AA', '#C8623F', '#D87F5C'];
const CARROS = ['#C0392B', '#2C3E50', '#F1F1F1', '#E1B12C', '#7F8C8D', '#1F3B6E', '#2E7D5B'];
const SUCATA = ['#8B6B4A', '#A98A62', '#6E6E6E', '#C9B79C', '#7A4E2D', '#B5543A', '#4D6A8F', '#D9B27A', '#E2D6C0'];

// ---------- relevo ----------
const Relevo = ({lado}: {lado: 1 | -1}) => {
  const geo = useMemo(() => {
    const g = new PlaneGeometry(360, 1800, 90, 300);
    g.rotateX(-Math.PI / 2);
    const p = g.attributes.position;
    const cores: number[] = [];
    const verde = ['#46803D', '#518C45', '#3A7335', '#5E8F42'];
    const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
    for (let i = 0; i < p.count; i++) {
      const x = lado * (270 + p.getX(i)); // metade de x = 90..450
      const z = p.getZ(i);
      const h = altura(x, z);
      p.setY(i, h);
      p.setX(i, x);
      const dx = altura(x + 3, z) - altura(x - 3, z);
      const dz = altura(x, z + 3) - altura(x, z - 3);
      const incl = Math.hypot(dx, dz) / 6;
      const n = Math.sin(x * 0.09 + z * 0.07) * Math.sin(z * 0.05 - x * 0.03);
      let c = verde[Math.floor(rnd(Math.floor(x / 14) * 31 + Math.floor(z / 14)) * 4)];
      if (incl > 0.42 && n > 0.1) c = mixHex('#A9532F', '#8E4528', rnd(i) * 0.6);
      if (h < 0.4) c = '#A8AC96';
      cores.push(...hex(c));
    }
    g.setAttribute('color', new Float32BufferAttribute(cores, 3));
    g.computeVertexNormals();
    return g;
  }, [lado]);
  return (
    <mesh geometry={geo} position={[0, -0.15, 0]}>
      <meshStandardMaterial vertexColors flatShading side={DoubleSide} />
    </mesh>
  );
};

// ---------- geração ----------
type Gerado = {
  tipos: Inst[][];
  telhas: Inst[];
  lajes: Inst[];
  tanques: Inst[];
  toldos: Inst[];
  asfalto: Inst[];
  faixas: Inst[];
  troncos: Inst[];
  copas: Inst[];
  palmas: Inst[];
  postes: Inst[];
  fios: Inst[];
  corpos: Inst[];
  topos: Inst[];
  rodas: Inst[];
  farois: Inst[];
  bueiros: Inst[];
  casasM: Inst[][];
  fundM: Inst[];
  lajesM: Inst[];
  tanquesM: Inst[];
  telhasM: Inst[];
  arvM: Inst[];
  lamas: Inst[];
  sucata: Inst[];
};

const FLOORS = [1, 2, 3, 4, 5, 7];
const COL: [number, number][] = [[17, 38], [48, 69], [79, 100]];
const ZC = Array.from({length: 11}, (_, k) => -250 + 40 * k);

const gerar = (lama: number, vazio?: [number, number][], semPonte = false): Gerado => {
  const g: Gerado = {
    tipos: FLOORS.map(() => []), telhas: [], lajes: [], tanques: [], toldos: [], asfalto: [], faixas: [], troncos: [], copas: [], palmas: [],
    postes: [], fios: [], corpos: [], topos: [], rodas: [], farois: [], bueiros: [], casasM: [[], [], []], fundM: [], lajesM: [], tanquesM: [], telhasM: [], arvM: [], lamas: [], sucata: [],
  };
  const FX = 14;
  const FZ = 9;
  // ruas
  for (const s of [-1, 1]) {
    g.asfalto.push({p: [s * 11.4, 0.04, -40], s: [11.4, 0.08, 900]}); // avenida do rio
    g.asfalto.push({p: [s * 43, 0.04, -40], s: [9, 0.08, 900]});
    g.asfalto.push({p: [s * 74, 0.04, -40], s: [9, 0.08, 900]});
  }
  // ruas transversais; com semPonte, a travessia sobre o canal some (a ponte é desenhada à parte)
  ZC.forEach((zc) => {
    if (!semPonte) {
      g.asfalto.push({p: [0, 0.045, zc], s: [210, 0.08, 9]});
      return;
    }
    for (const s of [-1, 1]) g.asfalto.push({p: [s * (CANAL + 0.9 + 52.05), 0.045, zc], s: [104.1, 0.08, 9]});
  });
  // faixas centrais
  for (const s of [-1, 1]) for (let z = -300; z < 260; z += 8) g.faixas.push({p: [s * 11.4, 0.1, z]});
  // lotes do centro
  for (const s of [-1, 1]) {
    COL.forEach(([x0], r) => {
      ZC.forEach((zc, b) => {
        // praça e igreja
        if (s === -1 && b === 4 && r === 0) return;
        if (s === -1 && b === 4 && r === 1) return;
        for (let q = 0; q < 3; q++) {
          const a = r * 97 + b * 13 + q * 5 + (s + 1) * 211;
          const cz = zc + 10 + q * 10;
          const cx = s * (x0 + 1.5 + FX / 2);
          if (vazio && vazio.some((v) => Math.abs(cx - v[0]) < 3 && Math.abs(cz - v[1]) < 3)) continue;
          const u = rnd(a);
          if (u < 0.08) {
            g.troncos.push({p: [cx, 1.6, cz]});
            g.copas.push({p: [cx, 4.2, cz], s: [1.5, 1.4, 1.5], cor: '#4F9A4A'});
            continue;
          }
          const v = rnd(a + 1);
          let fi: number;
          if (r === 0) fi = v < 0.25 ? 1 : v < 0.55 ? 2 : v < 0.78 ? 3 : v < 0.92 ? 4 : 5;
          else if (r === 1) fi = v < 0.25 ? 0 : v < 0.65 ? 1 : v < 0.9 ? 2 : 3;
          else fi = v < 0.55 ? 0 : v < 0.9 ? 1 : 2;
          const fl = FLOORS[fi];
          const H = 3.2 * fl;
          const cor = PAREDES[Math.floor(rnd(a + 2) * PAREDES.length)];
          g.tipos[fi].push({p: [cx, 0.1 + H / 2, cz], cor});
          if (lama > 0) g.lamas.push({p: [cx, 0.1 + 1.45, cz], s: [FX + 0.16, 2.9, FZ + 0.16], cor: '#7A5230'});
          if (fl <= 2 && rnd(a + 3) < 0.75) g.telhas.push({p: [cx, 0.1 + H + 1.05, cz], s: [FX / 1.414 + 0.3, 2.1, FZ / 1.414 + 0.3], cor: TELHAS[Math.floor(rnd(a + 4) * 3)]});
          else {
            g.lajes.push({p: [cx, 0.1 + H + 0.15, cz]});
            if (rnd(a + 5) < 0.6) g.tanques.push({p: [cx + 3, 0.1 + H + 0.9, cz - 1.5], cor: rnd(a + 6) < 0.5 ? '#3A7CC4' : '#E8EDF2'});
          }
          if (r === 0 && rnd(a + 7) < 0.7) g.toldos.push({p: [cx - s * (FX / 2 + 0.55), 3.1, cz], cor: ['#D84A3A', '#2E7D5B', '#E1B12C', '#3D6FB6'][Math.floor(rnd(a + 8) * 4)]});
        }
      });
    });
  }
  // praça, igreja e bandeira ficam em Marcos()
  // palmeiras da avenida e postes
  for (const s of [-1, 1]) {
    for (let z = -290; z < 250; z += 9) {
      const e = rnd(z * 0.7 + s * 5);
      const h = 10 + e * 3;
      g.troncos.push({p: [s * 7.2, h / 2, z], s: [1.3, h / 2.2, 1.3]});
      g.palmas.push({p: [s * 7.2, h + 0.6, z]});
    }
    for (let z = -280; z < 250; z += 27) {
      g.postes.push({p: [s * 17.8, 4.5, z]});
      g.fios.push({p: [s * 17.8, 8.7, z + 13.5], s: [1, 1, 27]});
      g.fios.push({p: [s * 18.4, 8.4, z + 13.5], s: [1, 1, 27]});
    }
    // árvores nas ruas laterais
    for (let z = -280; z < 250; z += 16) {
      if (rnd(z + s * 9) < 0.6) {
        const x = s * (37.2 + (rnd(z) < 0.5 ? 0 : 11));
        g.troncos.push({p: [x, 1.3, z]});
        g.copas.push({p: [x, 3.8, z], s: [1.2, 1.1, 1.2], cor: ['#4F9A4A', '#3F8A47', '#62A84F'][Math.floor(rnd(z + 3) * 3)]});
      }
    }
    // carros estacionados
    for (let z = -290; z < 250; z += 11) {
      const a = z * 0.31 + s * 7;
      if (rnd(a) < 0.55) {
        const x = s * (14.8 + (rnd(a + 1) < 0.2 ? 3 : 0));
        const zz = z + (rnd(a + 2) - 0.5) * 3;
        const cor = CARROS[Math.floor(rnd(a + 3) * CARROS.length)];
        const dy = lama > 0 ? -0.25 : 0;
        const ry = lama > 0 ? (rnd(a + 9) - 0.5) * 1.4 : 0;
        const cx = x + (lama > 0 ? (rnd(a + 4) - 0.5) * 5 : 0);
        const rr = ry + (rnd(a + 5) < 0.5 ? Math.PI : 0); // metade estacionada de ré
        g.corpos.push({p: [cx, 0.95 + dy, zz], r: rr, cor});
        g.topos.push({p: [cx, 1.7 + dy, zz], r: rr});
        rodasDe(cx, zz, rr, dy).forEach((q) => g.rodas.push({p: q, r: rr}));
        farolDe(cx, zz, rr, dy).forEach((q) => g.farois.push({p: q}));
      }
    }
  }
  // bueiros nos cruzamentos
  ZC.forEach((zc) => [-43, -11.4, 11.4, 43].forEach((x) => g.bueiros.push({p: [x + 5, 0.1, zc + 4.5]})));
  // sucata e entulho na lama
  if (lama > 0) {
    for (let i = 0; i < 380; i++) {
      const k = 500 + i * 3;
      const sx = rnd(k) < 0.5 ? -1 : 1;
      const x = sx * (6 + rnd(k + 1) * 36 + (rnd(k + 2) < 0.3 ? 30 : 0));
      const z = -270 + rnd(k + 3) * 420;
      const t = 0.5 + rnd(k + 4) * 1.6;
      g.sucata.push({p: [x, 0.1 + t * 0.3, z], s: [t * (0.8 + rnd(k + 5)), t * (0.3 + rnd(k + 6) * 0.7), t * (0.8 + rnd(k + 7) * 1.3)], r: rnd(k + 8) * 3, cor: SUCATA[i % SUCATA.length]});
    }
  }
  // casas nos morros (blocos de 7 x 7 m, 1 a 3 andares)
  const ocupado = new Set<string>();
  for (const s of [-1, 1]) {
    for (let iz = -300; iz < 260; iz += 9.5) {
      for (let dx = 0; dx < 215; dx += 8) {
        const z = iz + (rnd(iz * 1.7 + dx + s) - 0.5) * 3;
        const x = s * (LARG(z) + 3 + dx + (rnd(iz + dx * 3.1 + s * 5) - 0.5) * 3);
        const h0 = altura(x, z);
        if (h0 < 1.5 || h0 > 82) continue;
        const incl = Math.hypot(altura(x + 3, z) - altura(x - 3, z), altura(x, z + 3) - altura(x, z - 3)) / 6;
        if (incl < 0.12 || incl > 1.05) continue;
        // área do deslizamento é montada à mão
        if (s === -1 && Math.abs(z - ZD) < 24 && Math.abs(x - XD) < 30) continue;
        const dens = 0.62 * Math.exp(-dx / 120);
        if (rnd(iz * 3.3 + dx * 1.9 + s * 17) > dens) continue;
        const a = iz * 0.7 + dx * 1.3 + s * 3;
        const hs = [altura(x - 3.5, z - 3.5), altura(x + 3.5, z - 3.5), altura(x - 3.5, z + 3.5), altura(x + 3.5, z + 3.5)];
        const hmin = Math.min(...hs);
        const y0 = (hmin + Math.max(...hs)) / 2;
        const fl = rnd(a) < 0.35 ? 0 : rnd(a) < 0.8 ? 1 : 2;
        const alt = [3, 6, 9][fl];
        g.casasM[fl].push({p: [x, y0 + alt / 2, z], cor: CASAS_MORRO[Math.floor(rnd(a + 1) * CASAS_MORRO.length)]});
        g.fundM.push({p: [x, (hmin - 0.4 + y0) / 2, z], s: [6.9, y0 - hmin + 0.4, 6.9], cor: '#8E8A82'});
        if (rnd(a + 2) < 0.3) g.telhasM.push({p: [x, y0 + alt + 0.95, z], s: [5.3, 1.9, 5.3], cor: TELHAS[Math.floor(rnd(a + 3) * 3)]});
        else {
          g.lajesM.push({p: [x, y0 + alt + 0.15, z]});
          if (rnd(a + 4) < 0.55) g.tanquesM.push({p: [x + 1.3, y0 + alt + 0.8, z - 1.2], cor: rnd(a + 5) < 0.55 ? '#3A7CC4' : rnd(a + 6) < 0.5 ? '#E8EDF2' : '#2F3338'});
        }
        for (let ox = -1; ox <= 1; ox++) for (let oz = -1; oz <= 1; oz++) ocupado.add(`${Math.round(x / 9) + ox}|${Math.round(z / 9) + oz}`);
      }
    }
    // árvores no morro
    for (let i = 0; i < 520; i++) {
      const k = i * 7 + s * 1000;
      const z = -320 + rnd(k) * 600;
      const x = s * (LARG(z) + 4 + Math.pow(rnd(k + 1), 1.3) * 260);
      const h = altura(x, z);
      if (h < 1 || ocupado.has(`${Math.round(x / 9)}|${Math.round(z / 9)}`)) continue;
      if (s === -1 && Math.abs(z - ZD) < 24 && Math.abs(x - XD) < 30) continue;
      const e = 1.2 + rnd(k + 2) * 1.6;
      g.arvM.push({p: [x, h + e * 1.4, z], s: [e, e * 0.9, e], cor: ['#3F7F43', '#4F9A4A', '#5E9A52', '#3E7A46'][i % 4]});
    }
  }
  return g;
};

// ---------- textura de lama ----------
let texLama: CanvasTexture | null = null;
const lamaTex = () => {
  if (texLama) return texLama;
  const c = document.createElement('canvas');
  c.width = c.height = 512;
  const g = c.getContext('2d')!;
  g.fillStyle = '#7B5233';
  g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 260; i++) {
    const x = rnd(i * 3) * 512;
    const y = rnd(i * 3 + 1) * 512;
    const r = 8 + rnd(i * 3 + 2) * 46;
    g.fillStyle = ['rgba(94,61,37,0.5)', 'rgba(154,107,69,0.45)', 'rgba(110,72,44,0.5)', 'rgba(170,125,86,0.3)'][i % 4];
    g.beginPath();
    g.ellipse(x, y, r, r * (0.4 + rnd(i) * 0.6), rnd(i + 9) * 3, 0, Math.PI * 2);
    g.fill();
  }
  for (let i = 0; i < 6; i++) {
    g.strokeStyle = 'rgba(70,44,26,0.55)';
    g.lineWidth = 7;
    g.beginPath();
    g.moveTo(0, 60 + i * 80);
    g.bezierCurveTo(150, 40 + i * 80, 300, 100 + i * 80, 512, 60 + i * 80);
    g.stroke();
  }
  for (let i = 0; i < 18; i++) {
    g.fillStyle = 'rgba(190,165,130,0.55)'; // poças
    g.beginPath();
    g.ellipse(rnd(i + 40) * 512, rnd(i + 70) * 512, 14 + rnd(i) * 26, 6 + rnd(i + 5) * 10, rnd(i) * 3, 0, Math.PI * 2);
    g.fill();
  }
  const t = new CanvasTexture(c);
  t.wrapS = t.wrapT = RepeatWrapping;
  t.colorSpace = SRGBColorSpace;
  t.repeat.set(10, 40);
  texLama = t;
  return t;
};

type ValeProps = {
  luz?: number; // fração de janelas acesas
  brilho?: number;
  lama?: number; // 0 ou 1
  bueiros?: number;
  camPos?: V3; // posição da câmera: árvores muito perto dela encolhem (não tampam a imagem)
  semPonte?: boolean; // tira o asfalto das ruas transversais sobre o canal
  vazio?: [number, number][]; // lotes sem prédio (para animar um desabamento ali)
};

const FOOT = [14, 9];

// ---------- o vale ----------
const afasta = (dados: Inst[], cam?: V3) => {
  if (!cam) return dados;
  const out: Inst[] = [];
  for (const d of dados) {
    const dist = Math.hypot(d.p[0] - cam[0], (d.p[1] - cam[1]) * 0.5, d.p[2] - cam[2]);
    const k = Math.min(1, Math.max(0, (dist - 7) / 14));
    if (k <= 0.02) continue;
    out.push(k >= 1 ? d : {...d, s: [(d.s?.[0] ?? 1) * k, (d.s?.[1] ?? 1) * k, (d.s?.[2] ?? 1) * k]});
  }
  return out;
};

export const Vale = ({luz = 0.3, brilho = 0.4, lama = 0, bueiros = 0, vazio, camPos, semPonte = false}: ValeProps) => {
  const vk = vazio ? JSON.stringify(vazio) : '';
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const geoCarro = useMemo(() => ({corpo: geoCarroCorpo(), cabine: geoCarroCabine(), roda: geoRoda()}), []);
  const base = useMemo(() => gerar(lama, vazio, semPonte), [lama, vk, semPonte]);
  const d = {...base, palmas: afasta(base.palmas, camPos), troncos: afasta(base.troncos, camPos), copas: afasta(base.copas, camPos)};
  const telhaGeo = useMemo(() => {
    const g = new ConeGeometry(1, 1, 4);
    g.rotateY(Math.PI / 4);
    return g;
  }, []);
  const chao = lama > 0 ? '#8A6A4A' : '#A9ABA0';
  const asfalto = lama > 0 ? '#6B5440' : '#4B525A';
  return (
    <group>
      {/* chão do vale e canal */}
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[s * (CANAL + 46), -0.01, -20]}>
            <planeGeometry args={[92, 900]} />
            <meshStandardMaterial color={chao} />
          </mesh>
          <mesh position={[s * CANAL, FUNDO_CANAL / 2 - 0.05, -20]}>
            <boxGeometry args={[0.6, -FUNDO_CANAL + 0.3, 900]} />
            <meshStandardMaterial color="#B4B9BC" />
          </mesh>
          <Relevo lado={s as 1 | -1} />
          {lama > 0 ? (
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[s * (CANAL + 47), 0.09, -20]}>
              <planeGeometry args={[94, 900]} />
              <meshStandardMaterial map={lamaTex()} roughness={0.28} metalness={0.1} />
            </mesh>
          ) : null}
        </group>
      ))}
      <mesh position={[0, FUNDO_CANAL - 0.1, -20]}>
        <boxGeometry args={[CANAL * 2, 0.3, 900]} />
        <meshStandardMaterial color="#6D6A5E" />
      </mesh>
      {/* ruas */}
      <Inst3D dados={d.asfalto}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color={asfalto} />
      </Inst3D>
      <Inst3D dados={d.faixas}>
        <boxGeometry args={[0.25, 0.05, 4]} />
        <meshStandardMaterial color="#E9E6DA" />
      </Inst3D>
      {/* prédios do centro */}
      {d.tipos.map((dados, t) => (
        <Inst3D key={t} dados={dados}>
          <boxGeometry args={[FOOT[0], 3.2 * FLOORS[t], FOOT[1]]} />
          <meshStandardMaterial
            map={fachada('cor', luz, 7 * (t + 1), FOOT[0] / 7, FLOORS[t] / 4)}
            emissiveMap={fachada('luz', luz, 7 * (t + 1), FOOT[0] / 7, FLOORS[t] / 4)}
            emissive="#FFFFFF"
            emissiveIntensity={brilho}
          />
        </Inst3D>
      ))}
      <Inst3D dados={d.telhas}>
        <primitive object={telhaGeo} attach="geometry" />
        <meshStandardMaterial color="#FFFFFF" flatShading />
      </Inst3D>
      <Inst3D dados={d.lajes}>
        <boxGeometry args={[FOOT[0] + 0.4, 0.3, FOOT[1] + 0.4]} />
        <meshStandardMaterial color="#9AA0A6" />
      </Inst3D>
      <Inst3D dados={d.tanques}>
        <cylinderGeometry args={[0.8, 0.8, 1.3, 10]} />
        <meshStandardMaterial color="#FFFFFF" />
      </Inst3D>
      <Inst3D dados={d.toldos}>
        <boxGeometry args={[1.3, 0.2, 7]} />
        <meshStandardMaterial color="#FFFFFF" />
      </Inst3D>
      <Inst3D dados={d.lamas}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#FFFFFF" roughness={0.4} />
      </Inst3D>
      <Inst3D dados={d.sucata}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#FFFFFF" flatShading />
      </Inst3D>
      {/* palmeiras, árvores, postes */}
      <Inst3D dados={d.palmas}>
        <icosahedronGeometry args={[2.6, 0]} />
        <meshStandardMaterial color="#3F8A3C" flatShading />
      </Inst3D>
      <Inst3D dados={d.troncos}>
        <cylinderGeometry args={[0.22, 0.32, 2.2, 6]} />
        <meshStandardMaterial color="#7A6A58" flatShading />
      </Inst3D>
      <Inst3D dados={d.copas}>
        <icosahedronGeometry args={[1.6, 0]} />
        <meshStandardMaterial color="#FFFFFF" flatShading />
      </Inst3D>
      <Inst3D dados={d.postes}>
        <cylinderGeometry args={[0.13, 0.17, 9, 6]} />
        <meshStandardMaterial color="#8A8F94" />
      </Inst3D>
      <Inst3D dados={d.fios}>
        <boxGeometry args={[0.05, 0.05, 1]} />
        <meshStandardMaterial color="#1B1D20" />
      </Inst3D>
      {/* carros */}
      <Inst3D dados={d.corpos}>
        <primitive object={geoCarro.corpo} attach="geometry" />
        <meshStandardMaterial color="#FFFFFF" roughness={0.45} />
      </Inst3D>
      <Inst3D dados={d.topos}>
        <primitive object={geoCarro.cabine} attach="geometry" />
        <meshStandardMaterial color="#2B3A48" roughness={0.2} metalness={0.3} />
      </Inst3D>
      <Inst3D dados={d.rodas}>
        <primitive object={geoCarro.roda} attach="geometry" />
        <meshStandardMaterial color="#1A1C1F" />
      </Inst3D>
      <Inst3D dados={d.farois}>
        <boxGeometry args={[0.34, 0.14, 0.06]} />
        <meshStandardMaterial color="#FFF4D0" emissive="#FFF4D0" emissiveIntensity={0.4} />
      </Inst3D>
      {bueiros > 0 ? (
        <Inst3D dados={d.bueiros}>
          <cylinderGeometry args={[1, 1, 0.08, 14]} />
          <meshStandardMaterial color="#2ECC71" emissive="#2ECC71" emissiveIntensity={bueiros} />
        </Inst3D>
      ) : null}
      {/* casas dos morros */}
      {d.casasM.map((dados, t) => (
        <Inst3D key={t} dados={dados}>
          <boxGeometry args={[7, 3 * (t + 1), 7]} />
          <meshStandardMaterial map={fachada('cor', luz * 0.7, 3 + t, 1, (t + 1) / 4)} emissiveMap={fachada('luz', luz * 0.7, 3 + t, 1, (t + 1) / 4)} emissive="#FFFFFF" emissiveIntensity={brilho} />
        </Inst3D>
      ))}
      <Inst3D dados={d.fundM}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#FFFFFF" />
      </Inst3D>
      <Inst3D dados={d.lajesM}>
        <boxGeometry args={[7.4, 0.3, 7.4]} />
        <meshStandardMaterial color="#9AA0A6" />
      </Inst3D>
      <Inst3D dados={d.tanquesM}>
        <cylinderGeometry args={[0.75, 0.75, 1.2, 10]} />
        <meshStandardMaterial color="#FFFFFF" />
      </Inst3D>
      <Inst3D dados={d.telhasM}>
        <primitive object={telhaGeo} attach="geometry" />
        <meshStandardMaterial color="#FFFFFF" flatShading />
      </Inst3D>
      <Inst3D dados={d.arvM}>
        <icosahedronGeometry args={[1.5, 0]} />
        <meshStandardMaterial color="#FFFFFF" flatShading />
      </Inst3D>
      <Marcos lama={lama} />
      {/* serras que fecham as pontas do vale */}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[0, 45, s * 520]}>
          <boxGeometry args={[900, 160, 40]} />
          <meshStandardMaterial color="#5E8E4E" />
        </mesh>
      ))}
    </group>
  );
};

// Bandeira do Brasil desenhada em canvas (proporção 20:14), com a faixa branca e estrelas.
let _bandeira: CanvasTexture | null = null;
const texBandeira = () => {
  if (_bandeira) return _bandeira;
  const W = 400;
  const H = 280;
  const cv = document.createElement('canvas');
  cv.width = W;
  cv.height = H;
  const g = cv.getContext('2d')!;
  g.fillStyle = '#009C3B';
  g.fillRect(0, 0, W, H);
  const m = 34; // margem do losango (1,7/20 da largura)
  g.fillStyle = '#FFDF00';
  g.beginPath();
  g.moveTo(m, H / 2);
  g.lineTo(W / 2, m);
  g.lineTo(W - m, H / 2);
  g.lineTo(W / 2, H - m);
  g.closePath();
  g.fill();
  const r = 70;
  g.fillStyle = '#002776';
  g.beginPath();
  g.arc(W / 2, H / 2, r, 0, Math.PI * 2);
  g.fill();
  // faixa branca (lei 5.700): arcos de raio 8 e 8,5 módulos, centro 2 módulos à esquerda
  // do pé do diâmetro vertical do círculo na base da bandeira; módulo = raio do círculo / 3,5
  g.save();
  g.beginPath();
  g.arc(W / 2, H / 2, r, 0, Math.PI * 2);
  g.clip();
  g.strokeStyle = '#FFFFFF';
  const mod = r / 3.5;
  const ax = W / 2 - 2 * mod;
  const ay = H / 2 + 7 * mod;
  g.lineWidth = 0.5 * mod;
  g.beginPath();
  g.arc(ax, ay, 8.25 * mod, 0, Math.PI * 2);
  g.stroke();
  g.fillStyle = '#FFFFFF';
  for (let i = 0; i < 22; i++) {
    const a = rnd(i * 5 + 700) * Math.PI * 2;
    const d = rnd(i * 5 + 701) * r * 0.9;
    const x = W / 2 + Math.cos(a) * d;
    const y = H / 2 + Math.sin(a) * d;
    if (Math.hypot(x - ax, y - ay) < 7.8 * mod) {
      g.beginPath();
      g.arc(x, y, 1.6 + rnd(i * 5 + 702) * 1.6, 0, Math.PI * 2);
      g.fill();
    }
  }
  g.restore();
  _bandeira = new CanvasTexture(cv);
  _bandeira.colorSpace = SRGBColorSpace;
  return _bandeira;
};

// ---------- igreja de duas torres, praça e bandeira ----------
const Marcos = ({lama}: {lama: number}) => {
  const z = ZC[4] + 20;
  const parede = lama > 0 ? '#D9CDB8' : '#F4EFE6';
  const telha = '#B35A36';
  return (
    <group>
      {/* praça */}
      <mesh position={[-27.5, 0.12, z]}>
        <boxGeometry args={[21, 0.2, 30]} />
        <meshStandardMaterial color={lama > 0 ? '#8A6A4A' : '#8FB37A'} />
      </mesh>
      <mesh position={[-24, 0.3, z]}>
        <boxGeometry args={[4, 0.1, 30]} />
        <meshStandardMaterial color={lama > 0 ? '#9A7C5C' : '#D8CFBF'} />
      </mesh>
      <mesh position={[-27.5, 5.5, z + 8]}>
        <cylinderGeometry args={[0.1, 0.1, 11, 6]} />
        <meshStandardMaterial color="#DDDDDD" />
      </mesh>
      {/* bandeira do Brasil: textura desenhada, lida certa dos dois lados */}
      <group position={[-27.5 + 1.9, 9.6, z + 8]}>
        {[0, Math.PI].map((ry) => (
          <mesh key={ry} rotation={[0, ry, 0]} position={[ry ? 0 : 0, 0, ry ? -0.02 : 0.02]}>
            <planeGeometry args={[3.6, 2.52]} />
            <meshStandardMaterial map={texBandeira()} />
          </mesh>
        ))}
      </group>
      {[[-1, 0], [1, 0]].map(([a], i) => (
        <group key={i}>
          <mesh position={[-27.5 + a * 7, 3.4, z - 8]}>
            <cylinderGeometry args={[0.2, 0.28, 6, 6]} />
            <meshStandardMaterial color="#7A6A58" />
          </mesh>
          <mesh position={[-27.5 + a * 7, 7.4, z - 8]}>
            <icosahedronGeometry args={[2.4, 0]} />
            <meshStandardMaterial color="#3F8A3C" flatShading />
          </mesh>
        </group>
      ))}
      {/* igreja */}
      <group position={[-58, 0.1, z]}>
        <mesh position={[0, 6, 2]}>
          <boxGeometry args={[14, 12, 26]} />
          <meshStandardMaterial color={parede} />
        </mesh>
        <mesh position={[0, 13.6, 2]} rotation={[0, 0, 0]}>
          <boxGeometry args={[14.6, 0.6, 26.6]} />
          <meshStandardMaterial color={telha} />
        </mesh>
        {[-1, 1].map((s) => (
          <group key={s} position={[s * 4.6, 0, 14]}>
            <mesh position={[0, 11, 0]}>
              <boxGeometry args={[4.6, 22, 4.6]} />
              <meshStandardMaterial color={parede} />
            </mesh>
            <mesh position={[0, 24.5, 0]}>
              <coneGeometry args={[3.6, 6, 4]} />
              <meshStandardMaterial color={telha} flatShading />
            </mesh>
            <mesh position={[0, 17, 2.35]}>
              <boxGeometry args={[1.4, 3, 0.1]} />
              <meshStandardMaterial color="#3B3F45" />
            </mesh>
          </group>
        ))}
        <mesh position={[0, 4, 15.1]}>
          <boxGeometry args={[3, 6, 0.2]} />
          <meshStandardMaterial color="#6B4A2E" />
        </mesh>
        <mesh position={[0, 9, 15.1]}>
          <boxGeometry args={[2.6, 2.6, 0.2]} />
          <meshStandardMaterial color="#BFE3F5" />
        </mesh>
      </group>
    </group>
  );
};

// ---------- água ----------
// nivel = y da superfície. Abaixo da margem corre só no canal; acima, cobre o vale.
export const Enchente = ({nivel, cor}: {nivel: number; cor?: string}) => {
  const alta = nivel > -0.6;
  return <Agua nivel={nivel} largura={alta ? 205 : CANAL * 2 - 0.4} comp={900} cor={cor ?? (alta ? '#B07A4A' : '#5B7F86')} opac={alta ? 0.9 : 0.95} onda={alta ? 0.18 : 0.06} />;
};

// ---------- deslizamento de terra (t de 0 a 1) ----------
export const Deslizamento = ({t}: {t: number}) => {
  const g = (altura(XD + 3, ZD) - altura(XD - 3, ZD)) / 6;
  const phi = Math.atan(g);
  const cicatriz = prog(t, 0.04, 0.2);
  const e = prog(t, 0.12, 0.9);
  const dados = useMemo(() => {
    const out: Inst[] = [];
    for (let i = 0; i < 90; i++) {
      const k = 200 + i * 5;
      const tam = 0.9 + rnd(k) * 2.6;
      const delay = rnd(k + 1) * 0.35;
      out.push({p: [rnd(k + 2), tam, rnd(k + 3)], s: [tam * 1.1, tam * 0.8, tam * 1.2], r: rnd(k + 4) * 3, cor: i % 7 === 0 ? '#3F7F43' : i % 3 === 0 ? '#8A4A2A' : '#A8582F'});
      out[i].r = delay; // guarda o atraso
    }
    return out;
  }, []);
  const pos = dados.map((d, i) => {
    const k = 200 + i * 5;
    const delay = d.r ?? 0;
    const ee = Math.min(1, Math.max(0, (e - delay) / (1 - 0.35)));
    const x = mix(XD - 20 + d.p[0] * 14, XD + 18 + d.p[0] * 22, ee * (0.65 + 0.35 * rnd(k + 6)));
    const z = ZD + (d.p[2] - 0.5) * 22 * (1 + ee * 0.7);
    return {p: [x, altura(x, z) + (d.s?.[1] ?? 1) * 0.5, z] as V3, s: d.s, r: rnd(k + 4) * 3, cor: d.cor};
  });
  // casas embaixo (com fundação, janelas e telhado)
  const casas = [[8, 0], [16, 9], [14, -10], [24, 3], [26, -12], [23, 13]].map(([dx, dz], i) => {
    const x = XD + dx;
    const z = ZD + dz;
    const hs = [altura(x - 3.5, z - 3.5), altura(x + 3.5, z - 3.5), altura(x - 3.5, z + 3.5), altura(x + 3.5, z + 3.5)];
    const hmin = Math.min(...hs);
    const y = (hmin + Math.max(...hs)) / 2;
    const hit = prog(t, 0.35 + i * 0.07, 0.6 + i * 0.07);
    return {x, y, hmin, z, hit, cor: CASAS_MORRO[(i * 3 + 1) % CASAS_MORRO.length], pav: i % 2 ? 2 : 1};
  });
  return (
    <group>
      <mesh position={[XD - 6, altura(XD - 6, ZD) + 0.35, ZD]} rotation={[0, 0, phi]}>
        <boxGeometry args={[36 * cicatriz + 0.01, 0.2, 34 * cicatriz + 0.01]} />
        <meshStandardMaterial color="#A64F2B" />
      </mesh>
      {casas.map((c, i) => (
        <group key={i}>
          <mesh position={[c.x, (c.hmin - 0.4 + c.y) / 2 - c.hit * 1.2, c.z]} scale={[1, 1, 1]}>
            <boxGeometry args={[6.9, Math.max(0.2, c.y - c.hmin + 0.4), 6.9]} />
            <meshStandardMaterial color="#8E8A82" />
          </mesh>
          <group position={[c.x + c.hit * 6, c.y + 1.5 * c.pav - c.hit * 1.3, c.z]} rotation={[0, c.hit * 0.3, -c.hit * 0.55]}>
            <mesh>
              <boxGeometry args={[7, 3 * c.pav, 7]} />
              <meshStandardMaterial map={fachada('cor', 0.3, 3 + i, 1, c.pav / 4)} color={c.cor} />
            </mesh>
            <mesh position={[0, 1.5 * c.pav + 0.15, 0]}>
              <boxGeometry args={[7.4, 0.3, 7.4]} />
              <meshStandardMaterial color="#9AA0A6" />
            </mesh>
            <mesh position={[1.3, 1.5 * c.pav + 0.9, -1.2]}>
              <cylinderGeometry args={[0.75, 0.75, 1.2, 10]} />
              <meshStandardMaterial color={i % 2 ? '#3A7CC4' : '#E8EDF2'} />
            </mesh>
          </group>
        </group>
      ))}
      <Inst3D dados={pos}>
        <dodecahedronGeometry args={[1, 0]} />
        <meshStandardMaterial color="#FFFFFF" flatShading />
      </Inst3D>
    </group>
  );
};
