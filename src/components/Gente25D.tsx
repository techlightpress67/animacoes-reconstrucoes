import {useCurrentFrame} from 'remotion';
import {CanvasTexture, DoubleSide, SRGBColorSpace} from 'three';
import {V3} from './Kit3D';

// Personagens 2.5D: recortes desenhados (com rosto e contorno) postos dentro do mundo 3D.
// Ficam sempre de frente para a câmera e pisam no chão da cena, então acompanham o 3D.

export type Pose25 = 'parada' | 'anda' | 'pa' | 'caixa' | 'aponta';
type Visual = {camisa: string; calca: string; pele: string; cabelo: string; bota?: string};

const W = 256;
const H = 512;
const QUADROS = 6; // quadros da animação de cada pose
const cache = new Map<string, CanvasTexture>();

const escurece = (hex: string, k: number) => {
  const n = parseInt(hex.slice(1), 16);
  const c = (s: number) => Math.max(0, Math.min(255, Math.round(((n >> s) & 255) * k)));
  return `rgb(${c(16)},${c(8)},${c(0)})`;
};

const desenhar = (pose: Pose25, q: number, v: Visual) => {
  const cv = document.createElement('canvas');
  cv.width = W;
  cv.height = H;
  const g = cv.getContext('2d')!;
  const fase = (q / QUADROS) * Math.PI * 2;
  const LIN = '#1B1F26';
  g.lineJoin = 'round';
  g.lineCap = 'round';
  const membro = (x1: number, y1: number, x2: number, y2: number, larg: number, cor: string) => {
    g.strokeStyle = LIN;
    g.lineWidth = larg + 10;
    g.beginPath();
    g.moveTo(x1, y1);
    g.lineTo(x2, y2);
    g.stroke();
    g.strokeStyle = cor;
    g.lineWidth = larg;
    g.beginPath();
    g.moveTo(x1, y1);
    g.lineTo(x2, y2);
    g.stroke();
  };
  const cx = 128;
  const quadril = 300;
  const ombro = 178;
  const passo = pose === 'anda' || pose === 'caixa' ? Math.sin(fase) : 0;
  const bob = Math.abs(passo) * 6;
  // pernas
  const pe = (lado: number) => {
    const a = lado * passo * 0.45;
    const x2 = cx + lado * 16 + Math.sin(a) * 190;
    const y2 = quadril + Math.cos(a) * 190 - bob;
    membro(cx + lado * 16, quadril - bob, x2, y2, 30, v.calca);
    g.fillStyle = v.bota ?? '#2B2622';
    g.strokeStyle = LIN;
    g.lineWidth = 5;
    g.beginPath();
    g.ellipse(x2 + lado * 6, y2 + 6, 22, 11, 0, 0, Math.PI * 2);
    g.fill();
    g.stroke();
  };
  pe(-1);
  pe(1);
  // tronco
  g.fillStyle = v.camisa;
  g.strokeStyle = LIN;
  g.lineWidth = 6;
  g.beginPath();
  g.roundRect(cx - 50, ombro - 12 - bob, 100, quadril - ombro + 30, 26);
  g.fill();
  g.stroke();
  g.fillStyle = escurece(v.camisa, 0.78); // sombra lateral (2.5D)
  g.beginPath();
  g.roundRect(cx + 18, ombro - 6 - bob, 26, quadril - ombro + 18, 12);
  g.fill();
  // braços
  const mao: [number, number][] = [];
  const braco = (lado: number, ang: number, comp = 120) => {
    const x1 = cx + lado * 52;
    const y1 = ombro + 6 - bob;
    const x2 = x1 + Math.sin(ang) * comp * lado;
    const y2 = y1 + Math.cos(ang) * comp;
    membro(x1, y1, x2, y2, 22, v.camisa);
    g.fillStyle = v.pele;
    g.strokeStyle = LIN;
    g.lineWidth = 5;
    g.beginPath();
    g.arc(x2, y2, 13, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    mao.push([x2, y2]);
  };
  if (pose === 'pa') {
    const s = Math.max(0, Math.sin(fase));
    // cabo da pá na diagonal, sobe e desce
    const topo: [number, number] = [cx + 60, ombro + 10 - s * 40];
    const ponta: [number, number] = [cx - 70, quadril + 170 - s * 60];
    membro(topo[0], topo[1], ponta[0], ponta[1], 8, '#8A6A45');
    g.fillStyle = '#8E979F';
    g.strokeStyle = LIN;
    g.lineWidth = 5;
    g.beginPath();
    g.ellipse(ponta[0] - 6, ponta[1] + 10, 26, 18, -0.6, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    braco(1, 0.35 + s * 0.2, 100);
    braco(-1, -0.4 + s * 0.15, 120);
  } else if (pose === 'caixa') {
    braco(-1, -0.9, 95);
    braco(1, -0.9, 95);
    g.fillStyle = '#C79A5E';
    g.strokeStyle = LIN;
    g.lineWidth = 6;
    g.fillRect(cx - 62, ombro + 40 - bob, 124, 92);
    g.strokeRect(cx - 62, ombro + 40 - bob, 124, 92);
    g.beginPath();
    g.moveTo(cx - 62, ombro + 70 - bob);
    g.lineTo(cx + 62, ombro + 70 - bob);
    g.stroke();
  } else if (pose === 'aponta') {
    braco(-1, 0.15);
    braco(1, 2.2 + Math.sin(fase) * 0.08, 125);
  } else {
    braco(-1, 0.12 + passo * 0.4);
    braco(1, 0.12 - passo * 0.4);
  }
  // pescoço e cabeça
  const hy = 112 - bob;
  g.fillStyle = v.pele;
  g.fillRect(cx - 12, hy + 40, 24, 30);
  g.strokeStyle = LIN;
  g.lineWidth = 6;
  g.beginPath();
  g.arc(cx, hy, 54, 0, Math.PI * 2);
  g.fill();
  g.stroke();
  // cabelo
  g.fillStyle = v.cabelo;
  g.beginPath();
  g.arc(cx, hy - 6, 56, Math.PI * 1.02, Math.PI * 1.98);
  g.quadraticCurveTo(cx + 30, hy - 26, cx - 54, hy - 10);
  g.fill();
  g.stroke();
  // rosto
  const piscar = q === 3 ? 0.15 : 1;
  for (const lado of [-1, 1]) {
    g.fillStyle = '#FFFFFF';
    g.beginPath();
    g.ellipse(cx + lado * 20, hy + 6, 11, 13 * piscar, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#1B1F26';
    g.beginPath();
    g.arc(cx + lado * 20 + 2, hy + 8, 6 * piscar, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = escurece(v.cabelo, 0.8);
    g.lineWidth = 5;
    g.beginPath();
    g.moveTo(cx + lado * 30, hy - 16);
    g.lineTo(cx + lado * 11, hy - 13);
    g.stroke();
  }
  g.strokeStyle = '#8E3B32';
  g.lineWidth = 5;
  g.beginPath();
  g.arc(cx, hy + 22, 13, 0.25 * Math.PI, 0.75 * Math.PI);
  g.stroke();
  g.fillStyle = 'rgba(230,120,110,0.35)';
  for (const lado of [-1, 1]) {
    g.beginPath();
    g.arc(cx + lado * 34, hy + 22, 9, 0, Math.PI * 2);
    g.fill();
  }
  const t = new CanvasTexture(cv);
  t.colorSpace = SRGBColorSpace;
  return t;
};

const textura = (pose: Pose25, q: number, v: Visual) => {
  const k = `${pose}|${q}|${v.camisa}|${v.calca}|${v.pele}|${v.cabelo}`;
  let t = cache.get(k);
  if (!t) {
    t = desenhar(pose, q, v);
    cache.set(k, t);
  }
  return t;
};

const virar = (p: V3, cam?: V3) => (cam ? Math.atan2(cam[0] - p[0], cam[2] - p[2]) : 0);

export const Pessoa25D = ({p, cam, pose = 'parada', camisa, calca = '#2F3E55', pele = '#D9A47A', cabelo = '#2B1D14', fase = 0, altura = 1.95}: {p: V3; cam?: V3; pose?: Pose25; fase?: number; altura?: number} & Partial<Visual> & {camisa: string}) => {
  const f = useCurrentFrame();
  const vel = pose === 'pa' ? 2.6 : 3.2; // quadros de vídeo por quadro de desenho
  const q = Math.floor(f / vel + fase * QUADROS) % QUADROS;
  const map = textura(pose, q, {camisa, calca, pele, cabelo});
  const larg = altura * (W / H);
  return (
    <group position={p} rotation={[0, virar(p, cam), 0]}>
      <mesh position={[0, altura / 2, 0]}>
        <planeGeometry args={[larg, altura]} />
        <meshBasicMaterial map={map} transparent alphaTest={0.4} side={DoubleSide} color="#E6E6E6" />
      </mesh>
      {/* sombra no chão */}
      <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[larg * 0.42, 16]} />
        <meshBasicMaterial color="#000000" transparent opacity={0.28} depthWrite={false} />
      </mesh>
    </group>
  );
};

// ---------- cachorro 2.5D (de perfil) ----------
const cacheCao = new Map<string, CanvasTexture>();
const desenharCao = (q: number, cor: string) => {
  const cv = document.createElement('canvas');
  cv.width = 256;
  cv.height = 192;
  const g = cv.getContext('2d')!;
  const LIN = '#1B1F26';
  const fase = (q / QUADROS) * Math.PI * 2;
  g.lineCap = 'round';
  g.lineJoin = 'round';
  const perna = (x: number, a: number) => {
    g.strokeStyle = LIN;
    g.lineWidth = 20;
    g.beginPath();
    g.moveTo(x, 110);
    g.lineTo(x + Math.sin(a) * 50, 110 + Math.cos(a) * 60);
    g.stroke();
    g.strokeStyle = cor;
    g.lineWidth = 12;
    g.stroke();
  };
  const s = Math.sin(fase) * 0.5;
  perna(80, s);
  perna(98, -s);
  perna(168, -s);
  perna(184, s);
  g.fillStyle = cor;
  g.strokeStyle = LIN;
  g.lineWidth = 6;
  g.beginPath();
  g.ellipse(132, 104, 68, 32, 0, 0, Math.PI * 2);
  g.fill();
  g.stroke();
  // rabo
  g.lineWidth = 10;
  g.beginPath();
  g.moveTo(66, 96);
  g.quadraticCurveTo(40, 70 + Math.sin(fase * 2) * 10, 34, 50);
  g.stroke();
  // cabeça
  g.beginPath();
  g.ellipse(204, 72, 34, 28, 0, 0, Math.PI * 2);
  g.fill();
  g.lineWidth = 6;
  g.stroke();
  g.beginPath();
  g.ellipse(232, 82, 20, 14, 0, 0, Math.PI * 2);
  g.fill();
  g.stroke();
  g.fillStyle = LIN;
  g.beginPath();
  g.arc(250, 78, 6, 0, Math.PI * 2);
  g.fill();
  g.beginPath();
  g.arc(212, 64, 6, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = escurece(cor, 0.7);
  g.beginPath();
  g.ellipse(188, 58, 12, 24, -0.4, 0, Math.PI * 2);
  g.fill();
  g.stroke();
  const t = new CanvasTexture(cv);
  t.colorSpace = SRGBColorSpace;
  return t;
};

export const Cao25D = ({p, cam, cor = '#B5813F', fase = 0, andando = true, paraDireita = true}: {p: V3; cam?: V3; cor?: string; fase?: number; andando?: boolean; paraDireita?: boolean}) => {
  const f = useCurrentFrame();
  const q = andando ? Math.floor(f / 2.4 + fase * QUADROS) % QUADROS : 0;
  const k = `${q}|${cor}`;
  let map = cacheCao.get(k);
  if (!map) {
    map = desenharCao(q, cor);
    cacheCao.set(k, map);
  }
  const larg = 1.1;
  return (
    <group position={p} rotation={[0, virar(p, cam), 0]}>
      <mesh position={[0, larg * 0.375, 0]} scale={[paraDireita ? 1 : -1, 1, 1]}>
        <planeGeometry args={[larg, larg * 0.75]} />
        <meshBasicMaterial map={map} transparent alphaTest={0.4} side={DoubleSide} color="#E6E6E6" />
      </mesh>
      <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.4, 14]} />
        <meshBasicMaterial color="#000000" transparent opacity={0.25} depthWrite={false} />
      </mesh>
    </group>
  );
};
