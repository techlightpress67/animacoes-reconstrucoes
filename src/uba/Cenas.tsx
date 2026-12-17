import {ReactNode} from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {CenaBase} from '../components/CenaBase';
import {Cao, Cartao, ChaoFrente, MapaAbertura, Pessoa, Pluvio2D, Rosca} from '../components/Extras2D';
import {Agua, Caminhao, Casa, Cidade, Entulho, Estacao, Morros, Pino, Ponte} from '../components/Kit3D';
import {Rig} from '../components/Rig';
import {distribuir, FPS, horizonteY, mix, orbita, prog, Trecho, virgula} from '../components/util';
import {TEMPOS} from './tempos';

// Roteiro de Ubá (ver guia/EXEMPLO-UBA.md). Escala: 1 unidade = 1 metro.
// Rio: fundo em y = -6,6; a régua de nível mede a partir do fundo (7,82 m = y +1,22).
const FUNDO = -6.6;
const RIO = 6; // meia largura do canal
const FONTE = "'Arial Black', Impact, 'DejaVu Sans', sans-serif";

const Camera = ({alvo, d, el, az}: {alvo: [number, number, number]; d: number; el: number; az: number}) => {
  const c = orbita(alvo, d, el, az);
  return <Rig pos={c.pos} olhar={c.olhar} />;
};

// Plano de câmera por pontos-chave: entre dois pontos a câmera desliza suave; dois pontos
// colados (quadros seguidos) fazem um corte.
type V3 = [number, number, number];
type KF = {f: number; alvo: V3; d: number; el: number; az: number};
type Plano = Omit<KF, 'f'>;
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
const Cam = ({c}: {c: Plano}) => <Camera alvo={c.alvo} d={c.d} el={c.el} az={c.az} />;
// A casa fica no campo, longe da cidade (a névoa esconde uma da outra).
const CASA: V3 = [420, 0, 0];
const CASA_ALVO: V3 = [420, 1.4, 0];

// horizonte (px) para o ângulo da câmera; +26 px porque o chão 3D termina um pouco abaixo dele.
const hor = (el: number) => horizonteY(el) + 26;

// Faixa de chão da frente, com personagens em volta do contador.
const Frente = ({cor, children}: {cor: string; children?: ReactNode}) => (
  <ChaoFrente cor={cor} meio={cor}>
    {children}
  </ChaoFrente>
);

const Rio = ({y, largura}: {y: number; largura: number}) => (
  <Agua nivel={y} largura={largura} cor={y > 0 ? '#A9743F' : '#4F8196'} opac={y > 0 ? 0.92 : 0.95} />
);

// ---------- 1. Abertura com mapa + 174 mm ----------
export const Cena1 = () => {
  const f = useCurrentFrame();
  const T = TEMPOS[0];
  const L = T.lead * FPS;
  const p = prog(f, 0, L);
  const el = mix(82, 20, p);
  const mm = Math.round(174 * prog(f, L, (T.lead + T.narr) * FPS));
  const trechos: Trecho[] = [
    {texto: 'EM TRÊS HORAS,', fala: 'Em três horas,', dest: 'HORAS'},
    {texto: 'UBÁ RECEBEU 174', fala: 'Ubá recebeu cento e setenta e quatro', dest: '174'},
    {texto: 'MILÍMETROS DE CHUVA.', fala: 'milímetros de chuva.', dest: 'CHUVA'},
  ];
  return (
    <CenaBase
      ceu={['#1B2540', '#56688C']}
      hor={hor(el)}
      az={f * 0.04}
      escuro={0.6}
      nuvens={0.9}
      luz={[0.55, 0.5, '#9DB4FF']}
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
      <Camera alvo={[0, 4, -5]} d={mix(260, 125, p)} el={el} az={f * 0.04} />
      <Cidade semente={1} excluirX={RIO} luz={0.55} brilho={1} />
      <Morros />
      <Rio y={FUNDO + 3} largura={RIO * 2 + 0.2} />
      <Pino escala={Math.max(0.001, 6 * (1 - prog(f, L * 0.35, L * 0.9)))} />
    </CenaBase>
  );
};

// ---------- 2. Rio Ubá 7,82 m ----------
export const Cena2 = () => {
  const f = useCurrentFrame();
  const T = TEMPOS[1];
  const m = mix(1.6, 7.82, prog(f, T.lead * FPS, (T.lead + T.narr * 0.85) * FPS));
  const y = FUNDO + m;
  const c = plano(f, [
    {f: 0, alvo: [0, 3, -10], d: 118, el: 17, az: 0},
    {f: 120, alvo: [0, 3, -10], d: 85, el: 12, az: -55},
    {f: 214, alvo: [0, 2, -20], d: 70, el: 9, az: -95},
  ]);
  const el = c.el;
  const az = c.az;
  const trechos: Trecho[] = [
    {texto: 'O RIO UBÁ CHEGOU', fala: 'O Rio Ubá chegou', dest: 'CHEGOU'},
    {texto: 'A 7,82 METROS,', fala: 'a sete vírgula oitenta e dois metros,', dest: '7,82'},
    {texto: 'COM PICO EM', fala: 'com pico em'},
    {texto: 'CERCA DE 50 MINUTOS.', fala: 'cerca de cinquenta minutos.', dest: '50'},
  ];
  return (
    <CenaBase
      ceu={['#3A4B6B', '#8497B3']}
      hor={hor(el)}
      az={az}
      escuro={0.4}
      luz={[0.7, 0.8]}
      chuva={0.6}
      narr={{arquivo: T.arquivo, lead: T.lead}}
      sons={[{arquivo: 'audio/trovao.mp3', de: 0.3, vol: 0.5}]}
      contador={`${virgula(m, 2)} m`}
      tags={[
        {texto: 'RIO UBÁ · 7,82 m', cor: 'branca', em: T.lead + T.narr * 0.4},
        {texto: 'PICO EM ~50 MIN', cor: 'branca', em: T.lead + T.narr * 0.75},
      ]}
      legenda={distribuir(trechos, T.lead, T.narr)}
      sobreposicao={<Frente cor="#3B4552" />}
    >
      <Cam c={c} />
      <Cidade semente={1} excluirX={RIO} luz={0.4} brilho={0.7} />
      <Morros />
      <Rio y={y} largura={y > 0 ? RIO * 2 + 0.2 + y * 55 : RIO * 2 + 0.2} />
      {/* régua de nível: marca a cada metro, vermelha a cada 5 */}
      <mesh position={[-5.6, FUNDO + 5, -2]}>
        <boxGeometry args={[0.35, 10, 0.2]} />
        <meshStandardMaterial color="#FFFFFF" />
      </mesh>
      {Array.from({length: 10}).map((_, k) => (
        <mesh key={k} position={[-5.1, FUNDO + k + 0.5, -2]}>
          <boxGeometry args={[k % 5 === 4 ? 1.2 : 0.8, 0.12, 0.25]} />
          <meshStandardMaterial color={k % 5 === 4 ? '#E53935' : '#FFC933'} />
        </mesh>
      ))}
    </CenaBase>
  );
};

// ---------- 3. Causas: a cidade cresce ----------
export const Cena3 = () => {
  const f = useCurrentFrame();
  const T = TEMPOS[2];
  const cresce = mix(0.3, 1, prog(f, T.lead * FPS, (T.lead + T.narr * 0.75) * FPS));
  const c = plano(f, [
    {f: 0, alvo: [0, 3, -8], d: 135, el: 22, az: 20},
    {f: 128, alvo: [0, 3, -8], d: 120, el: 30, az: 200},
    {f: 257, alvo: [0, 3, -8], d: 135, el: 24, az: 380},
  ]);
  const el = c.el;
  const az = c.az;
  const trechos: Trecho[] = [
    {texto: 'SEGUNDO ESPECIALISTAS,', fala: 'Segundo especialistas,', dest: 'ESPECIALISTAS'},
    {texto: 'O CRESCIMENTO DA CIDADE', fala: 'o crescimento da cidade', dest: 'CRESCIMENTO'},
    {texto: 'E A OCUPAÇÃO DO SOLO', fala: 'e a ocupação do solo', dest: 'OCUPAÇÃO'},
    {texto: 'AUMENTARAM O RISCO.', fala: 'aumentaram o risco.', dest: 'RISCO'},
    {texto: 'E O RIO NÃO DEU CONTA.', fala: 'E o rio não deu conta.', dest: 'CONTA'},
  ];
  return (
    <CenaBase
      ceu={['#5B6F8F', '#9DB0C7']}
      hor={hor(el)}
      az={az}
      chuva={0.3}
      luz={[0.8, 1.0]}
      narr={{arquivo: T.arquivo, lead: T.lead}}
      tags={[
        {texto: 'PROBLEMA', cor: 'vermelha', em: T.lead},
        {texto: 'SEGUNDO ESPECIALISTAS', cor: 'branca', em: T.lead + 0.4},
      ]}
      legenda={distribuir(trechos, T.lead, T.narr)}
      sobreposicao={<Frente cor="#4B5563" />}
    >
      <Cam c={c} />
      <Cidade semente={1} excluirX={RIO} raio={cresce} luz={0.3} brilho={0.4} />
      <Morros />
      <Rio y={FUNDO + 3} largura={RIO * 2 + 0.2} />
    </CenaBase>
  );
};

// ---------- 4. Área alagada ----------
export const Cena4 = () => {
  const f = useCurrentFrame();
  const T = TEMPOS[3];
  const sobe = prog(f, T.lead * FPS, (T.lead + T.narr * 0.5) * FPS);
  const CORTE = 170;
  const dentro = f >= CORTE;
  const c = plano(f, [
    {f: 0, alvo: [0, 2, -5], d: 140, el: 30, az: 0},
    {f: CORTE - 1, alvo: [0, 2, -5], d: 110, el: 24, az: 140},
    {f: CORTE, alvo: CASA_ALVO, d: 10, el: 9, az: 0},
    {f: 288, alvo: CASA_ALVO, d: 7.5, el: 7, az: 10},
  ]);
  const el = c.el;
  const az = c.az;
  const trechos: Trecho[] = [
    {texto: 'A ÁGUA COBRIU 47 KM²,', fala: 'A água cobriu quarenta e sete quilômetros quadrados,', dest: '47'},
    {texto: '11,6% DO MUNICÍPIO.', fala: 'onze vírgula seis por cento do município.', dest: '11,6%'},
    {texto: 'SETE PESSOAS MORRERAM.', fala: 'Sete pessoas morreram.', dest: 'MORRERAM'},
  ];
  return (
    <CenaBase
      ceu={['#6E8099', '#B7C6D6']}
      hor={hor(el)}
      az={az}
      luz={[0.8, 0.9]}
      nuvens={0.8}
      narr={{arquivo: T.arquivo, lead: T.lead}}
      contador={`${virgula(47.4 * prog(f, T.lead * FPS, (T.lead + T.narr * 0.5) * FPS))} km²`}
      tags={[
        {texto: '47,4 km² · 11,6%', cor: 'branca', em: T.lead + T.narr * 0.2},
        {texto: '7 MORTES', cor: 'vermelha', em: T.lead + T.narr * 0.72},
      ]}
      legenda={distribuir(trechos, T.lead, T.narr)}
      sobreposicao={
        <>
          <Frente cor="#4A4038" />
          <Rosca pct={11.6} prog={prog(f, T.lead * FPS + 10, (T.lead + T.narr * 0.6) * FPS)} x={150} y={900} />
        </>
      }
    >
      <Cam c={c} />
      <Cidade semente={1} excluirX={RIO} lama={0} luz={0.2} brilho={0.2} />
      <Morros />
      <Agua nivel={mix(FUNDO + 2, 2.7, sobe)} largura={260} cor="#A9743F" opac={0.9} />
      {dentro ? <Casa p={CASA} agua={mix(0.2, 1.2, prog(f, CORTE, 260))} /> : null}
    </CenaBase>
  );
};

// ---------- 5. Pontes caem + escolas e postos ----------
export const Cena5 = () => {
  const f = useCurrentFrame();
  const T = TEMPOS[4];
  const zs = [49, 21, -7, -35];
  const ini = zs.map((_, k) => (T.lead + 0.2 + k * 0.55) * FPS);
  const ts = ini.map((a) => prog(f, a, a + 26));
  const c = plano(f, [
    {f: 0, alvo: [0, 2, 0], d: 105, el: 19, az: 8},
    {f: 184, alvo: [0, 2, 10], d: 62, el: 10, az: 30},
  ]);
  const el = c.el;
  const az = c.az;
  const ct = prog(f, (T.lead + T.narr * 0.5) * FPS, (T.lead + T.narr * 0.5) * FPS + 10);
  const trechos: Trecho[] = [
    {texto: 'QUATRO PONTES CAÍRAM.', fala: 'Quatro pontes caíram.', dest: 'PONTES'},
    {texto: 'ESCOLAS E POSTOS DE SAÚDE', fala: 'Escolas e postos de saúde', dest: 'SAÚDE'},
    {texto: 'MUDARAM DE ENDEREÇO.', fala: 'mudaram de endereço.', dest: 'ENDEREÇO'},
  ];
  return (
    <CenaBase
      ceu={['#7C8FA8', '#C4D2E0']}
      hor={hor(el)}
      az={az}
      chuva={0.25}
      luz={[0.8, 1.0]}
      narr={{arquivo: T.arquivo, lead: T.lead}}
      sons={ini.map((a) => ({arquivo: 'audio/queda.mp3', de: a / FPS, vol: 0.55}))}
      tags={[{texto: '4 PONTES', cor: 'branca', em: T.lead + 0.2}]}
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
      <Cidade semente={1} excluirX={RIO} lama={0} luz={0.2} brilho={0.2} />
      <Morros />
      <Agua nivel={0.9} largura={60} cor="#A9743F" opac={0.92} />
      {zs.map((z, k) => (
        <Ponte key={k} x={0} z={z} t={ts[k]} />
      ))}
    </CenaBase>
  );
};

// ---------- 6. Antes e depois: comércio atingido ----------
export const Cena6 = () => {
  const f = useCurrentFrame();
  const T = TEMPOS[5];
  const troca = Math.round((T.lead + T.narr * 0.38) * FPS);
  const depois = f >= troca;
  const CORTE2 = 205;
  const dentro = f >= CORTE2;
  const c = plano(f, [
    {f: 0, alvo: [0, 3, -8], d: 112, el: 18, az: -14},
    {f: troca - 1, alvo: [0, 3, -8], d: 100, el: 20, az: 25},
    {f: troca, alvo: [0, 2, 10], d: 90, el: 14, az: -10},
    {f: CORTE2 - 1, alvo: [0, 2, 10], d: 50, el: 8, az: 15},
    {f: CORTE2, alvo: CASA_ALVO, d: 9, el: 8, az: -5},
    {f: 299, alvo: CASA_ALVO, d: 6.5, el: 6, az: 8},
  ]);
  const el = c.el;
  const az = c.az;
  const flash = interpolate(f, [troca - 2, troca, troca + 10], [0, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const trechos: Trecho[] = [
    {texto: 'CERCA DE 80% DO COMÉRCIO', fala: 'Cerca de oitenta por cento do comércio', dest: '80%'},
    {texto: 'FOI ATINGIDO, SEGUNDO A ACIUBÁ.', fala: 'foi atingido, segundo a Aciubá.', dest: 'ACIUBÁ'},
    {texto: 'SEIS MESES DEPOIS,', fala: 'Seis meses depois,', dest: 'MESES'},
    {texto: 'A CIDADE SEGUIA EM EMERGÊNCIA.', fala: 'a cidade seguia em emergência.', dest: 'EMERGÊNCIA'},
  ];
  return (
    <CenaBase
      ceu={depois ? ['#8896A6', '#C5CDD6'] : ['#6FB1EA', '#CFE5F4']}
      hor={hor(el)}
      az={az}
      nuvens={depois ? 0.9 : 0.5}
      luz={depois ? [0.8, 0.8] : [0.9, 1.4, '#FFF3D6']}
      narr={{arquivo: T.arquivo, lead: T.lead}}
      sons={[{arquivo: 'audio/whoosh.mp3', de: troca / FPS, vol: 0.4}]}
      tags={[
        {texto: 'ANTES', cor: 'amarela', em: T.lead},
        {texto: 'DEPOIS', cor: 'vermelha', em: troca / FPS},
        {texto: '~80% DO COMÉRCIO', cor: 'branca', em: T.lead + T.narr * 0.55},
        {texto: 'SITUAÇÃO DE EMERGÊNCIA', cor: 'vermelha', em: T.lead + T.narr * 0.8},
      ]}
      legenda={distribuir(trechos, T.lead, T.narr)}
      sobreposicao={
        <>
          <Frente cor={depois ? '#6A5A48' : '#8A94A0'}>
            {depois ? (
              <>
                <Pessoa x={130} base={1500} h={290} camisa="#E1B12C" pose="pa" />
                <Pessoa x={330} base={1520} h={260} camisa="#3D6FB6" calca="#3B3B44" pele="#B07A52" pose="pa" fase={9} espelha />
                <Pessoa x={940} base={1500} h={290} camisa="#2E7D5B" pose="caixa" espelha />
                <Cao x={780} base={1530} h={110} />
              </>
            ) : (
              <>
                <Pessoa x={140} base={1500} h={290} camisa="#D84A3A" pose="parada" />
                <Pessoa x={930} base={1500} h={290} camisa="#3D6FB6" calca="#3B3B44" pele="#B07A52" pose="aponta" espelha />
              </>
            )}
          </Frente>
          <div style={{position: 'absolute', inset: 0, background: `rgba(255,255,255,${flash})`}} />
        </>
      }
    >
      <Cam c={c} />
      <Cidade semente={1} excluirX={RIO} lama={depois ? 1 : 0} luz={0.2} brilho={depois ? 0.2 : 0.1} />
      <Morros />
      <Agua nivel={depois ? FUNDO + 2.6 : FUNDO + 3} largura={RIO * 2 + 0.2} cor={depois ? '#8A6A43' : '#4F8196'} />
      {depois ? <Entulho n={150} alvoZ={6} dispersao={80} /> : null}
      {dentro ? <Casa p={CASA} lama={1} /> : null}
    </CenaBase>
  );
};

// ---------- 7. Ajuda ----------
export const Cena7 = () => {
  const f = useCurrentFrame();
  const T = TEMPOS[6];
  const c = plano(f, [
    {f: 0, alvo: [21, 3, 8], d: 100, el: 15, az: 0},
    {f: 130, alvo: [21, 2, 8], d: 60, el: 9, az: 30},
    {f: 260, alvo: [21, 2, 8], d: 52, el: 12, az: 75},
  ]);
  const el = c.el;
  const az = c.az;
  const trechos: Trecho[] = [
    {texto: 'VEIO AJUDA:', fala: 'Veio ajuda:', dest: 'AJUDA'},
    {texto: 'R$ 4,9 MILHÕES DA UNIÃO', fala: 'quatro vírgula nove milhões de reais da União', dest: '4,9'},
    {texto: 'E R$ 10 MIL PARA', fala: 'e dez mil reais para', dest: '10'},
    {texto: 'CERCA DE 300 EMPRESAS.', fala: 'cerca de trezentas empresas.', dest: '300'},
  ];
  return (
    <CenaBase
      ceu={['#6FB1EA', '#D6E9F5']}
      hor={hor(el)}
      az={az}
      nuvens={0.5}
      luz={[0.9, 1.4, '#FFF3D6']}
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
      <Cam c={c} />
      <Cidade semente={1} excluirX={RIO} lama={0.4} luz={0.2} brilho={0.1} />
      <Morros />
      <Agua nivel={FUNDO + 2.6} largura={RIO * 2 + 0.2} cor="#8A7A55" />
      <group position={[21, 0, 8]}>
        <Caminhao />
      </group>
      <Entulho n={40} alvoZ={-20} dispersao={50} semente={5} />
    </CenaBase>
  );
};

// ---------- 8. Novo temporal + SIMA ----------
const ESTACOES: [number, number][] = [
  [7, -35], [-7, 7], [7, 35], [-35, -35], [35, 49], [-21, 21], [21, -21], [35, 7], [-35, 49],
];

export const Cena8 = () => {
  const f = useCurrentFrame();
  const T = TEMPOS[7];
  const c = plano(f, [
    {f: 0, alvo: [0, 3, -5], d: 125, el: 20, az: 0},
    {f: 200, alvo: [0, 3, -5], d: 80, el: 14, az: 60},
    {f: 414, alvo: [0, 3, -5], d: 150, el: 28, az: 120},
  ]);
  const el = c.el;
  const az = c.az;
  const ligaDe = (T.lead + T.narr * 0.4) * FPS;
  const chuvaAte = Math.round((T.lead + T.narr * 0.38) * FPS);
  const trechos: Trecho[] = [
    {texto: 'EM OUTUBRO, NOVO TEMPORAL:', fala: 'Em outubro, novo temporal:', dest: 'TEMPORAL'},
    {texto: '96 MILÍMETROS EM', fala: 'noventa e seis milímetros em', dest: '96'},
    {texto: 'MENOS DE DUAS HORAS.', fala: 'menos de duas horas.', dest: 'HORAS'},
    {texto: 'HOJE UBÁ TEM 9 ESTAÇÕES', fala: 'Hoje Ubá tem nove estações', dest: '9'},
    {texto: 'DE MONITORAMENTO.', fala: 'de monitoramento.', dest: 'MONITORAMENTO'},
    {texto: 'MAS, PARA O PREFEITO,', fala: 'Mas, para o prefeito,', dest: 'PREFEITO'},
    {texto: 'NENHUM SISTEMA GARANTE', fala: 'nenhum sistema garante', dest: 'GARANTE'},
    {texto: 'NOVA ENCHENTE.', fala: 'nova enchente.', dest: 'ENCHENTE'},
  ];
  return (
    <CenaBase
      ceu={['#2F3B58', '#7587A6']}
      hor={hor(el)}
      az={az}
      escuro={0.5}
      nuvens={0.9}
      luz={[0.6, 0.6, '#B8C8F5']}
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
      <Cidade semente={1} excluirX={RIO} lama={0.6} luz={0.5} brilho={0.9} />
      <Morros />
      <Agua nivel={FUNDO + 3} largura={RIO * 2 + 0.2} cor="#4F8196" />
      {ESTACOES.map(([x, z], k) => {
        const a = ligaDe + k * 6;
        return <Estacao key={k} p={[x, 0, z]} acesa={f >= a} t={((f - a) % 40) / 40} />;
      })}
    </CenaBase>
  );
};

// ---------- 9. Fecho ----------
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
        FONTES: Defesa Civil de Ubá · Prefeitura de Ubá · Câmara Municipal · Itatiaia · Tribuna de Minas · Acessa
      </div>
    </>
  );
};

export const Cena9 = () => {
  const f = useCurrentFrame();
  const T = TEMPOS[8];
  const p = prog(f, 0, T.frames);
  const c = plano(f, [
    {f: 0, alvo: [0, 3, -5], d: 125, el: 20, az: -10},
    {f: 230, alvo: [0, 3, -5], d: 200, el: 36, az: 150},
  ]);
  const el = c.el;
  const az = c.az;
  const trechos: Trecho[] = [
    {texto: 'ESPECIALISTAS PEDEM', fala: 'Especialistas pedem', dest: 'ESPECIALISTAS'},
    {texto: 'UM PLANO DE DRENAGEM.', fala: 'um plano de drenagem.', dest: 'DRENAGEM'},
    {texto: 'SUA CIDADE TEM UM?', fala: 'Sua cidade tem um?', dest: 'CIDADE'},
  ];
  return (
    <CenaBase
      ceu={['#35507A', '#F0B87F']}
      hor={hor(el)}
      az={az}
      nuvens={0.7}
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
      <Cidade semente={1} excluirX={RIO} luz={0.4} brilho={0.8} bueiros={0.6 + 0.4 * Math.sin(f * 0.15)} />
      <Morros />
      <Agua nivel={FUNDO + 3} largura={RIO * 2 + 0.2} cor="#4F8196" />
    </CenaBase>
  );
};
