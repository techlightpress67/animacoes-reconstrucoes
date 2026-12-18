import {ReactNode} from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {CenaBase} from '../components/CenaBase';
import {Comparativo2D} from '../components/Comparativo2D';
import {Boiando, Desaba} from '../components/Eventos3D';
import {Cao, Cartao, ChaoFrente, MapaAbertura, Pessoa, Pluvio2D, Rosca} from '../components/Extras2D';
import {Caminhao, Casa, Estacao, Pino, Ponte} from '../components/Kit3D';
import {Rig} from '../components/Rig';
import {altura, Deslizamento, Enchente, FUNDO_CANAL, LARG, NORMAL, PICO, Vale, XD, ZD} from '../components/Vale';
import {distribuir, FPS, horizonteY, mix, orbita, prog, Trecho, virgula} from '../components/util';
import {TEMPOS} from './tempos';

// Roteiro de Ubá (ver guia/EXEMPLO-UBA.md e guia/REFERENCIAS-UBA.md). Escala: 1 unidade = 1 metro.
// Cada cena acontece em um lugar diferente do vale (ver Vale.tsx para o mapa).
const FONTE = "'Arial Black', Impact, 'DejaVu Sans', sans-serif";

type V3 = [number, number, number];
type KF = {f: number; alvo: V3; d: number; el: number; az: number};
type Plano = Omit<KF, 'f'>;

// Câmera por pontos-chave: entre dois pontos desliza suave; dois pontos colados fazem um corte.
const plano = (f: number, k: KF[]): Plano => {
  if (f <= k[0].f) return k[0];
  for (let i = 1; i < k.length; i++) {
    if (f <= k[i].f) {
      const a = k[i - 1];
      const b = k[i];
      const t = prog(f, a.f, b.f);
      return {alvo: [mix(a.alvo[0], b.alvo[0], t), mix(a.alvo[1], b.alvo[1], t), mix(a.alvo[2], b.alvo[2], t)], d: mix(a.d, b.d, t), el: mix(a.el, b.el, t), az: mix(a.az, b.az, t)};
    }
  }
  return k[k.length - 1];
};
const Cam = ({c}: {c: Plano}) => {
  const o = orbita(c.alvo, c.d, c.el, c.az);
  return <Rig pos={o.pos} olhar={o.olhar} />;
};
// Câmera por posição (para planos na altura da rua): pos e alvo em cada ponto-chave.
type KP = {f: number; pos: V3; alvo: V3};
const planoP = (f: number, k: KP[]): {pos: V3; olhar: V3} => {
  let a = k[k.length - 1];
  let b = a;
  if (f <= k[0].f) a = b = k[0];
  else {
    for (let i = 1; i < k.length; i++) {
      if (f <= k[i].f) {
        a = k[i - 1];
        b = k[i];
        break;
      }
    }
  }
  const t = a === b ? 0 : prog(f, a.f, b.f);
  const m3 = (u: V3, v: V3): V3 => [mix(u[0], v[0], t), mix(u[1], v[1], t), mix(u[2], v[2], t)];
  return {pos: m3(a.pos, b.pos), olhar: m3(a.alvo, b.alvo)};
};
const CamP = ({k}: {k: KP[]}) => {
  const f = useCurrentFrame();
  const c = planoP(f, k);
  return <Rig pos={c.pos} olhar={c.olhar} />;
};
// elevação aproximada só para o horizonte do fundo 2D
const elDe = (pos: V3, alvo: V3) => (Math.atan2(pos[1] - alvo[1], Math.hypot(pos[0] - alvo[0], pos[2] - alvo[2])) * 180) / Math.PI;

const hor = (el: number) => horizonteY(el) + 26;

// A casa em corte fica longe do vale (a névoa esconde uma da outra).
const CASA: V3 = [0, 0, 760];
const CASA_ALVO: V3 = [0, 1.4, 760];
const ChaoCasa = () => (
  <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.08, 760]}>
    <planeGeometry args={[600, 600]} />
    <meshStandardMaterial color="#8A8A80" />
  </mesh>
);

const Frente = ({cor, children}: {cor: string; children?: ReactNode}) => (
  <ChaoFrente cor={cor} meio={cor}>
    {children}
  </ChaoFrente>
);

// ---------- 1. Abertura: mapa, vale à noite e 174 mm ----------
export const Cena1 = () => {
  const f = useCurrentFrame();
  const T = TEMPOS[0];
  const L = T.lead * FPS;
  const p = prog(f, 0, L);
  const el = mix(84, 22, p);
  const mm = Math.round(174 * prog(f, L, (T.lead + T.narr) * FPS));
  const trechos: Trecho[] = [
    {texto: 'FEVEREIRO DE 2026,', fala: 'Fevereiro de dois mil e vinte e seis,', dest: '2026'},
    {texto: 'UBÁ, MINAS GERAIS:', fala: 'Ubá, Minas Gerais:', dest: 'UBÁ'},
    {texto: '174 MILÍMETROS DE CHUVA', fala: 'cento e setenta e quatro milímetros de chuva', dest: '174'},
    {texto: 'EM APENAS 3 HORAS!', fala: 'em apenas três horas!', dest: '3'},
  ];
  return (
    <CenaBase
      ceu={['#1B2540', '#56688C']}
      hor={hor(el)}
      az={55 + f * 0.03}
      escuro={0.6}
      nuvens={0.9}
      nevoa={[320, 1400]}
      luz={[0.6, 0.45, '#9DB4FF']}
      chuva={f > L * 0.6 ? 1 : 0}
      relampagos={[Math.round(L + 20), Math.round(L + 95)]}
      narr={{arquivo: T.arquivo, lead: T.lead}}
      sons={[{arquivo: 'audio/trovao.mp3', de: T.lead + 0.3, vol: 0.6}]}
      contador={f >= L - 6 ? `${mm} mm` : undefined}
      tags={[
        {texto: 'UBÁ · MINAS GERAIS', cor: 'amarela', em: 0.4},
        {texto: '24 FEV 2026', cor: 'amarela', em: T.lead},
        {texto: '174 mm · 3 h', cor: 'branca', em: T.lead + T.narr * 0.5},
      ]}
      legenda={distribuir(trechos, T.lead, T.narr)}
      sobreposicao={
        <>
          <MapaAbertura fim={L} />
          <Frente cor="#2C3440" />
          {f >= L - 6 ? <Pluvio2D v={mm} max={190} x={880} y={720} alt={560} /> : null}
        </>
      }
    >
      <Cam c={{alvo: [0, 10, -60], d: mix(560, 330, p), el, az: 55 + f * 0.03}} />
      <Vale luz={0.55} brilho={1} />
      <Enchente nivel={NORMAL} />
      <group position={[0, 0, -60]}>
        <Pino escala={Math.max(0.001, 9 * (1 - prog(f, L * 0.35, L * 0.9)))} />
      </group>
    </CenaBase>
  );
};

// ---------- 2. Av. Beira Rio: o rio sobe 7,82 m ----------
export const Cena2 = () => {
  const f = useCurrentFrame();
  const T = TEMPOS[1];
  const sobe = prog(f, T.lead * FPS, (T.lead + T.narr * 0.8) * FPS);
  const m = mix(0.4, 7.82, sobe);
  const y = NORMAL + m;
  const K2: KP[] = [
    {f: 0, pos: [0, 8, 40], alvo: [0, -1, -60]},
    {f: 110, pos: [-1, 6.5, -2], alvo: [1, -1, -72]},
    {f: 230, pos: [0, 21, 34], alvo: [0, 0, -50]},
  ];
  const c = {el: elDe(planoP(f, K2).pos, planoP(f, K2).olhar), az: 0};
  const trechos: Trecho[] = [
    {texto: 'O RIO UBÁ SUBIU 7,82 m:', fala: 'O Rio Ubá subiu sete metros e oitenta e dois:', dest: '7,82'},
    {texto: 'QUASE 3 ANDARES DE PRÉDIO!', fala: 'quase três andares de prédio!', dest: '3'},
    {texto: 'O PICO VEIO EM', fala: 'O pico veio em', dest: 'PICO'},
    {texto: 'CERCA DE 50 MINUTOS.', fala: 'cerca de cinquenta minutos.', dest: '50'},
  ];
  return (
    <CenaBase
      ceu={['#3A4B6B', '#8497B3']}
      hor={hor(c.el)}
      az={c.az}
      escuro={0.4}
      nevoa={[160, 900]}
      luz={[0.7, 0.8]}
      chuva={0.6}
      narr={{arquivo: T.arquivo, lead: T.lead}}
      sons={[{arquivo: 'audio/trovao.mp3', de: 0.3, vol: 0.5}]}
      contador={`${virgula(m, 2)} m`}
      tags={[
        {texto: 'AV. BEIRA RIO · UBÁ', cor: 'amarela', em: 0.3},
        {texto: 'RIO UBÁ · 7,82 m', cor: 'branca', em: T.lead + T.narr * 0.25},
        {texto: '≈ 3 ANDARES', cor: 'amarela', em: T.lead + T.narr * 0.5},
      ]}
      legenda={distribuir(trechos, T.lead, T.narr)}
      sobreposicao={
        <>
          <Frente cor="#3B4552" />
          <Comparativo2D m={m} aparece={Math.round(T.lead * FPS)} />
        </>
      }
    >
      <CamP k={K2} />
      <Vale luz={0.4} brilho={0.7} />
      <Enchente nivel={y} />
      {/* régua de nível: marca a cada metro acima do normal, vermelha a cada 5 */}
      <mesh position={[-4.4, NORMAL + 5.5, -45]}>
        <boxGeometry args={[0.3, 11, 0.3]} />
        <meshStandardMaterial color="#FFFFFF" />
      </mesh>
      {Array.from({length: 11}).map((_, k) => (
        <mesh key={k} position={[-3.9, NORMAL + k + 0.5, -45]}>
          <boxGeometry args={[k % 5 === 4 ? 1.3 : 0.9, 0.14, 0.3]} />
          <meshStandardMaterial color={k % 5 === 4 ? '#E53935' : '#FFC933'} />
        </mesh>
      ))}
    </CenaBase>
  );
};

// ---------- 3. Calçadão: água no segundo andar ----------
export const Cena3 = () => {
  const f = useCurrentFrame();
  const T = TEMPOS[2];
  const sobe = prog(f, 20, (T.lead + T.narr * 0.7) * FPS);
  const y = mix(NORMAL, 4.9, sobe);
  const K3: KP[] = [
    {f: 0, pos: [70, 80, 30], alvo: [-5, 4, -25]},
    {f: 80, pos: [-11.5, 7, 12], alvo: [-11.5, 3, -45]},
    {f: T.frames, pos: [-9, 8, -30], alvo: [-22, 4, -60]},
  ];
  const c = {el: elDe(planoP(f, K3).pos, planoP(f, K3).olhar), az: 0};
  const trechos: Trecho[] = [
    {texto: 'NO CALÇADÃO, A ÁGUA CHEGOU', fala: 'No Calçadão, a água chegou', dest: 'CALÇADÃO'},
    {texto: 'AO 2º ANDAR DAS LOJAS.', fala: 'ao segundo andar das lojas.', dest: '2º'},
    {texto: 'DENTRO DE UMA DELAS,', fala: 'Dentro de uma delas,', dest: 'DELAS'},
    {texto: 'SUBIU 5 METROS.', fala: 'subiu cinco metros.', dest: '5'},
  ];
  return (
    <CenaBase
      ceu={['#5B6F8F', '#9DB0C7']}
      hor={hor(c.el)}
      az={c.az}
      chuva={0.45}
      nevoa={[140, 800]}
      luz={[0.8, 0.9]}
      narr={{arquivo: T.arquivo, lead: T.lead}}
      contador={`${virgula(Math.max(0, y) , 1)} m`}
      tags={[
        {texto: 'CENTRO · CALÇADÃO', cor: 'amarela', em: 0.3},
        {texto: 'ÁGUA NO 2º ANDAR', cor: 'vermelha', em: T.lead + T.narr * 0.3},
        {texto: '5 m DENTRO DA LOJA', cor: 'branca', em: T.lead + T.narr * 0.7},
      ]}
      legenda={distribuir(trechos, T.lead, T.narr)}
      sobreposicao={<Frente cor="#4B5563" />}
    >
      <CamP k={K3} />
      <Vale luz={0.3} brilho={0.4} />
      <Enchente nivel={y} />
      <Boiando nivel={y} n={12} x0={-30} x1={30} z0={-70} z1={-5} />
    </CenaBase>
  );
};

// ---------- 4. O vale inteiro alagado: 47 km² ----------
export const Cena4 = () => {
  const f = useCurrentFrame();
  const T = TEMPOS[3];
  const c = plano(f, [
    {f: 0, alvo: [0, 5, -30], d: 380, el: 36, az: -20},
    {f: T.frames, alvo: [0, 5, -30], d: 330, el: 30, az: 130},
  ]);
  const trechos: Trecho[] = [
    {texto: 'SEGUNDO ESPECIALISTAS,', fala: 'Segundo especialistas,', dest: 'ESPECIALISTAS'},
    {texto: 'A OCUPAÇÃO DO SOLO', fala: 'a ocupação do solo', dest: 'OCUPAÇÃO'},
    {texto: 'AUMENTOU O RISCO.', fala: 'aumentou o risco.', dest: 'RISCO'},
    {texto: 'A ÁGUA COBRIU 47 KM²:', fala: 'A água cobriu quarenta e sete quilômetros quadrados:', dest: '47'},
    {texto: '11,6% DO MUNICÍPIO.', fala: 'onze vírgula seis por cento do município.', dest: '11,6%'},
  ];
  const km = 47.4 * prog(f, (T.lead + T.narr * 0.35) * FPS, (T.lead + T.narr * 0.85) * FPS);
  return (
    <CenaBase
      ceu={['#6E8099', '#B7C6D6']}
      hor={hor(c.el)}
      az={c.az}
      nuvens={0.8}
      nevoa={[300, 1500]}
      luz={[0.75, 0.8]}
      narr={{arquivo: T.arquivo, lead: T.lead}}
      contador={f >= (T.lead + T.narr * 0.35) * FPS ? `${virgula(km)} km²` : undefined}
      tags={[
        {texto: 'PROBLEMA', cor: 'vermelha', em: T.lead},
        {texto: 'SEGUNDO ESPECIALISTAS', cor: 'branca', em: T.lead + 0.4},
        {texto: '47,4 km² · 11,6%', cor: 'branca', em: T.lead + T.narr * 0.45},
      ]}
      legenda={distribuir(trechos, T.lead, T.narr)}
      sobreposicao={
        <>
          <Frente cor="#4A4038" />
          <Rosca pct={11.6} prog={prog(f, (T.lead + T.narr * 0.4) * FPS, (T.lead + T.narr * 0.9) * FPS)} x={150} y={900} />
        </>
      }
    >
      <Cam c={c} />
      <Vale luz={0.2} brilho={0.2} />
      <Enchente nivel={mix(2.5, PICO, prog(f, 0, 90))} />
    </CenaBase>
  );
};

// ---------- 5. Pontes e prédios caem ----------
const PONTES_Z = [-90, -50, -10, 30];
export const Cena5 = () => {
  const f = useCurrentFrame();
  const T = TEMPOS[4];
  const ini = PONTES_Z.map((_, k) => (T.lead + 0.2 + k * 0.6) * FPS);
  const ts = ini.map((a) => prog(f, a, a + 26));
  const desaba = prog(f, (T.lead + T.narr * 0.3) * FPS, (T.lead + T.narr * 0.3) * FPS + 40);
  const c = plano(f, [
    {f: 0, alvo: [0, 0, -30], d: 120, el: 26, az: 8},
    {f: 120, alvo: [6, 2, -30], d: 62, el: 24, az: 38},
    {f: T.frames, alvo: [22, 3, -30], d: 52, el: 26, az: 62},
  ]);
  const ct = prog(f, (T.lead + T.narr * 0.62) * FPS, (T.lead + T.narr * 0.62) * FPS + 10);
  const trechos: Trecho[] = [
    {texto: 'QUATRO PONTES CAÍRAM.', fala: 'Quatro pontes caíram.', dest: 'PONTES'},
    {texto: 'IMÓVEIS DESABARAM.', fala: 'Imóveis desabaram.', dest: 'DESABARAM'},
    {texto: 'SETE PESSOAS MORRERAM.', fala: 'Sete pessoas morreram.', dest: 'MORRERAM'},
    {texto: 'ESCOLAS E POSTOS DE SAÚDE', fala: 'Escolas e postos de saúde', dest: 'SAÚDE'},
    {texto: 'MUDARAM DE ENDEREÇO.', fala: 'mudaram de endereço.', dest: 'ENDEREÇO'},
  ];
  return (
    <CenaBase
      ceu={['#7C8FA8', '#C4D2E0']}
      hor={hor(c.el)}
      az={c.az}
      chuva={0.25}
      nevoa={[160, 900]}
      luz={[0.8, 0.9]}
      narr={{arquivo: T.arquivo, lead: T.lead}}
      sons={[...ini.map((a) => ({arquivo: 'audio/queda.mp3', de: a / FPS, vol: 0.55})), {arquivo: 'audio/queda.mp3', de: T.lead + T.narr * 0.3, vol: 0.7}]}
      tags={[
        {texto: '4 PONTES', cor: 'branca', em: T.lead + 0.2},
        {texto: '7 MORTES', cor: 'vermelha', em: T.lead + T.narr * 0.45},
      ]}
      legenda={distribuir(trechos, T.lead, T.narr)}
      sobreposicao={
        <>
          <Frente cor="#4A4038" />
          <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
            <Cartao x={290} y={1130} icone="escola" rotulo="ESCOLAS" t={ct} />
            <Cartao x={790} y={1130} icone="saude" rotulo="POSTOS DE SAÚDE" t={ct} />
          </svg>
        </>
      }
    >
      <Cam c={c} />
      <Vale luz={0.2} brilho={0.2} vazio={[25.5, -30]} />
      <Enchente nivel={0.05} />
      {PONTES_Z.map((z, k) => (
        <Ponte key={k} x={0} z={z} t={ts[k]} />
      ))}
      <Desaba x={25.5} z={-30} t={desaba} />
    </CenaBase>
  );
};

// ---------- 6. Morros: deslizamento de terra (ilustração do risco) ----------
export const Cena6 = () => {
  const f = useCurrentFrame();
  const T = TEMPOS[5];
  const t = prog(f, (T.lead + T.narr * 0.15) * FPS, (T.lead + T.narr * 0.85) * FPS);
  const alvoY = altura(XD + 8, ZD) + 5;
  const c = plano(f, [
    {f: 0, alvo: [XD + 12, alvoY, ZD], d: 190, el: 17, az: 70},
    {f: T.frames, alvo: [XD + 12, alvoY, ZD], d: 120, el: 15, az: 100},
  ]);
  const trechos: Trecho[] = [
    {texto: 'NOS MORROS, O PERIGO É OUTRO:', fala: 'Nos morros, o perigo é outro:', dest: 'MORROS'},
    {texto: 'A TERRA ENCHARCADA PODE DESLIZAR.', fala: 'a terra encharcada pode deslizar.', dest: 'DESLIZAR'},
    {texto: 'A DEFESA CIVIL PEDE:', fala: 'A Defesa Civil pede:', dest: 'DEFESA'},
    {texto: 'EM CHUVA FORTE, SAIA DA ENCOSTA.', fala: 'em chuva forte, saia da encosta.', dest: 'SAIA'},
  ];
  return (
    <CenaBase
      ceu={['#4B5A73', '#97A8BC']}
      hor={hor(c.el)}
      az={c.az}
      escuro={0.3}
      nevoa={[420, 1800]}
      luz={[0.55, 0.9]}
      chuva={0.8}
      narr={{arquivo: T.arquivo, lead: T.lead}}
      sons={[{arquivo: 'audio/queda.mp3', de: T.lead + T.narr * 0.3, vol: 0.7}, {arquivo: 'audio/trovao.mp3', de: T.lead + 0.2, vol: 0.4}]}
      tags={[
        {texto: 'ENCOSTAS · RISCO', cor: 'vermelha', em: T.lead},
        {texto: 'ILUSTRAÇÃO DO RISCO', cor: 'amarela', em: T.lead + 0.5},
        {texto: 'DEFESA CIVIL', cor: 'branca', em: T.lead + T.narr * 0.55},
      ]}
      legenda={distribuir(trechos, T.lead, T.narr)}
      sobreposicao={<Frente cor="#3A3F3A" />}
    >
      <Cam c={c} />
      <Vale luz={0.45} brilho={0.7} />
      <Enchente nivel={2.2} />
      <Deslizamento t={t} />
    </CenaBase>
  );
};

// ---------- 7. Lama: ruas e interior ----------
export const Cena7 = () => {
  const f = useCurrentFrame();
  const T = TEMPOS[6];
  const CORTE = Math.round((T.lead + T.narr * 0.55) * FPS);
  const dentro = f >= CORTE;
  const K7: KP[] = [
    {f: 0, pos: [0, 9, 32], alvo: [-8, 1.5, -40]},
    {f: CORTE - 1, pos: [0, 8, -8], alvo: [-9, 1.5, -62]},
    {f: CORTE, pos: orbita(CASA_ALVO, 10, 8, 0).pos, alvo: CASA_ALVO},
    {f: T.frames, pos: orbita(CASA_ALVO, 6.5, 6, 12).pos, alvo: CASA_ALVO},
  ];
  const c = {el: elDe(planoP(f, K7).pos, planoP(f, K7).olhar), az: 0};
  const trechos: Trecho[] = [
    {texto: 'QUANDO A ÁGUA BAIXOU,', fala: 'Quando a água baixou,', dest: 'BAIXOU'},
    {texto: 'FICOU A LAMA.', fala: 'ficou a lama.', dest: 'LAMA'},
    {texto: 'CERCA DE 80% DO COMÉRCIO', fala: 'Cerca de oitenta por cento do comércio', dest: '80%'},
    {texto: 'FOI ATINGIDO, SEGUNDO A ACIUBÁ.', fala: 'foi atingido, segundo a Aciubá.', dest: 'ACIUBÁ'},
  ];
  return (
    <CenaBase
      ceu={['#8896A6', '#C5CDD6']}
      hor={hor(c.el)}
      az={c.az}
      nuvens={0.9}
      nevoa={[120, 700]}
      luz={[0.85, 0.9, '#FFE9C8']}
      narr={{arquivo: T.arquivo, lead: T.lead}}
      tags={[
        {texto: 'DEPOIS DA ENCHENTE', cor: 'vermelha', em: 0.3},
        {texto: '~80% DO COMÉRCIO', cor: 'branca', em: T.lead + T.narr * 0.5},
      ]}
      legenda={distribuir(trechos, T.lead, T.narr)}
      sobreposicao={
        <Frente cor="#6A5A48">
          <Pessoa x={130} base={1500} h={290} camisa="#E1B12C" pose="pa" />
          <Pessoa x={330} base={1520} h={260} camisa="#3D6FB6" calca="#3B3B44" pele="#B07A52" pose="pa" fase={9} espelha />
          <Pessoa x={940} base={1500} h={290} camisa="#2E7D5B" pose="caixa" espelha />
          <Cao x={780} base={1530} h={110} />
        </Frente>
      }
    >
      <CamP k={K7} />
      {dentro ? (
        <>
          <ChaoCasa />
          <Casa p={CASA} lama={1} />
        </>
      ) : (
        <>
          <Vale luz={0.1} brilho={0.1} lama={1} />
          <Enchente nivel={-1.4} cor="#8A6A43" />
        </>
      )}
    </CenaBase>
  );
};

// ---------- 8. Ajuda: caminhão de doações na avenida ----------
export const Cena8 = () => {
  const f = useCurrentFrame();
  const T = TEMPOS[7];
  const K8: KP[] = [
    {f: 0, pos: [-2, 19, 4], alvo: [-11.4, 2, -40]},
    {f: 120, pos: [-11.4, 7, -14], alvo: [-11.4, 2.5, -42]},
    {f: T.frames, pos: [-3, 11, -64], alvo: [-11.4, 2.5, -40]},
  ];
  const c = {el: elDe(planoP(f, K8).pos, planoP(f, K8).olhar), az: 0};
  const trechos: Trecho[] = [
    {texto: 'VEIO AJUDA:', fala: 'Veio ajuda:', dest: 'AJUDA'},
    {texto: 'R$ 4,9 MILHÕES DA UNIÃO', fala: 'quatro vírgula nove milhões de reais da União', dest: '4,9'},
    {texto: 'E R$ 10 MIL PARA', fala: 'e dez mil reais para', dest: '10'},
    {texto: 'CERCA DE 300 EMPRESAS.', fala: 'cerca de trezentas empresas.', dest: '300'},
  ];
  return (
    <CenaBase
      ceu={['#6FB1EA', '#D6E9F5']}
      hor={hor(c.el)}
      az={c.az}
      nuvens={0.5}
      nevoa={[160, 900]}
      luz={[0.9, 1.3, '#FFF3D6']}
      narr={{arquivo: T.arquivo, lead: T.lead}}
      tags={[
        {texto: 'AJUDA', cor: 'verde', em: T.lead},
        {texto: 'R$ 4,9 mi · UNIÃO', cor: 'branca', em: T.lead + T.narr * 0.25},
        {texto: 'R$ 10 mil · ~300 EMPRESAS', cor: 'branca', em: T.lead + T.narr * 0.65},
      ]}
      legenda={distribuir(trechos, T.lead, T.narr)}
      sobreposicao={
        <Frente cor="#7A7466">
          <Pessoa x={130} base={1500} h={290} camisa="#2E7D5B" pose="caixa" />
          <Pessoa x={330} base={1520} h={260} camisa="#E1B12C" calca="#3B3B44" pele="#B07A52" pose="caixa" fase={12} />
          <Pessoa x={940} base={1500} h={290} camisa="#D84A3A" pose="aponta" espelha />
        </Frente>
      }
    >
      <CamP k={K8} />
      <Vale luz={0.1} brilho={0.1} lama={1} />
      <Enchente nivel={-1.6} cor="#8A7A55" />
      <group position={[-11.4, 0, -40]}>
        <Caminhao />
      </group>
    </CenaBase>
  );
};

// ---------- 9. Novo temporal + estações do SIMA ----------
const ESTACOES: [number, number][] = [
  [9, -130], [-9, -60], [9, 20], [-60, -170], [60, 100], [-40, 60], [40, -90], [-95, -20], [95, -40],
];

export const Cena9 = () => {
  const f = useCurrentFrame();
  const T = TEMPOS[8];
  const c = plano(f, [
    {f: 0, alvo: [0, 3, -40], d: 230, el: 22, az: 5},
    {f: 200, alvo: [0, 3, -40], d: 150, el: 16, az: 60},
    {f: T.frames, alvo: [0, 3, -40], d: 260, el: 30, az: 125},
  ]);
  const ligaDe = (T.lead + T.narr * 0.4) * FPS;
  const chuvaAte = Math.round((T.lead + T.narr * 0.38) * FPS);
  const trechos: Trecho[] = [
    {texto: 'EM OUTUBRO, NOVO TEMPORAL:', fala: 'Em outubro, novo temporal:', dest: 'TEMPORAL'},
    {texto: '96 MILÍMETROS EM', fala: 'noventa e seis milímetros em', dest: '96'},
    {texto: 'MENOS DE DUAS HORAS!', fala: 'menos de duas horas!', dest: 'HORAS'},
    {texto: 'UBÁ AGORA TEM 9 ESTAÇÕES', fala: 'Ubá agora tem nove estações', dest: '9'},
    {texto: 'DE MONITORAMENTO.', fala: 'de monitoramento.', dest: 'MONITORAMENTO'},
    {texto: 'MAS NENHUM SISTEMA GARANTE', fala: 'Mas nenhum sistema garante', dest: 'GARANTE'},
    {texto: 'QUE NÃO HAVERÁ NOVA ENCHENTE,', fala: 'que não haverá nova enchente,', dest: 'ENCHENTE'},
    {texto: 'DIZ O PREFEITO.', fala: 'diz o prefeito.', dest: 'PREFEITO'},
  ];
  return (
    <CenaBase
      ceu={['#2F3B58', '#7587A6']}
      hor={hor(c.el)}
      az={c.az}
      escuro={0.5}
      nuvens={0.9}
      nevoa={[250, 1200]}
      luz={[0.6, 0.55, '#B8C8F5']}
      chuva={0.8}
      chuvaAte={chuvaAte}
      relampagos={[Math.round((T.lead + 0.6) * FPS)]}
      narr={{arquivo: T.arquivo, lead: T.lead}}
      sons={[{arquivo: 'audio/trovao.mp3', de: T.lead + 0.5, vol: 0.5}]}
      contador={`${Math.round(96 * prog(f, T.lead * FPS + 20, (T.lead + T.narr * 0.3) * FPS))} mm`}
      tags={[
        {texto: '96 mm · MENOS DE 2 h', cor: 'branca', em: T.lead + T.narr * 0.2},
        {texto: 'SIMA · 9 ESTAÇÕES', cor: 'verde', em: T.lead + T.narr * 0.4},
      ]}
      legenda={distribuir(trechos, T.lead, T.narr)}
      sobreposicao={<Frente cor="#2F3A48" />}
    >
      <Cam c={c} />
      <Vale luz={0.5} brilho={0.9} />
      <Enchente nivel={NORMAL + 1.6} />
      {ESTACOES.map(([x, z], k) => {
        const a = ligaDe + k * 6;
        return (
          <group key={k} position={[x, altura(x, z), z]} scale={[3, 3, 3]}>
            <Estacao p={[0, 0, 0]} acesa={f >= a} t={((f - a) % 40) / 40} />
          </group>
        );
      })}
    </CenaBase>
  );
};

// ---------- 10. Fecho ----------
const FimDeVideo = ({inicio}: {inicio: number}) => {
  const f = useCurrentFrame();
  const t = prog(f, inicio, inicio + 15);
  return (
    <>
      <div style={{position: 'absolute', inset: 0, background: `rgba(10,18,30,${0.6 * t})`}} />
      <div
        style={{
          position: 'absolute',
          top: 1010,
          left: 0,
          right: 0,
          textAlign: 'center',
          opacity: t,
          fontFamily: FONTE,
          fontWeight: 900,
          fontSize: 64,
          color: '#FFC933',
          WebkitTextStroke: '10px #000000',
          paintOrder: 'stroke fill',
        }}
      >
        SEGUE · CURTE · COMENTA
      </div>
      <div
        style={{
          position: 'absolute',
          top: 1160,
          left: 80,
          right: 80,
          textAlign: 'center',
          opacity: t,
          fontFamily: FONTE,
          fontWeight: 700,
          fontSize: 34,
          lineHeight: 1.3,
          color: '#FFFFFF',
        }}
      >
        FONTES: Defesa Civil de Ubá · Prefeitura de Ubá · Câmara Municipal · Itatiaia · Tribuna de Minas · O Liberal
      </div>
    </>
  );
};

export const Cena10 = () => {
  const f = useCurrentFrame();
  const T = TEMPOS[9];
  const c = plano(f, [
    {f: 0, alvo: [0, 3, -40], d: 170, el: 20, az: -15},
    {f: T.frames, alvo: [0, 3, -40], d: 420, el: 40, az: 150},
  ]);
  const trechos: Trecho[] = [
    {texto: 'ESPECIALISTAS PEDEM', fala: 'Especialistas pedem', dest: 'ESPECIALISTAS'},
    {texto: 'UM PLANO DE DRENAGEM.', fala: 'um plano de drenagem.', dest: 'DRENAGEM'},
    {texto: 'E A SUA CIDADE... TEM UM?', fala: 'E a sua cidade... tem um?', dest: 'CIDADE'},
  ];
  return (
    <CenaBase
      ceu={['#35507A', '#F0B87F']}
      hor={hor(c.el)}
      az={c.az}
      nuvens={0.7}
      nevoa={[300, 1500]}
      luz={[0.8, 1.3, '#FFD7A0']}
      narr={{arquivo: T.arquivo, lead: T.lead}}
      tags={[{texto: 'PLANO DE DRENAGEM', cor: 'verde', em: T.lead}]}
      legenda={distribuir(trechos, T.lead, T.narr)}
      sobreposicao={
        <>
          <Frente cor="#5C5648" />
          <FimDeVideo inicio={Math.round((T.lead + T.narr + 0.2) * FPS)} />
        </>
      }
    >
      <Cam c={c} />
      <Vale luz={0.4} brilho={0.8} bueiros={0.6 + 0.4 * Math.sin(f * 0.15)} />
      <Enchente nivel={NORMAL} />
    </CenaBase>
  );
};
