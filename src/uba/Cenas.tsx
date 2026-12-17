import {useCurrentFrame} from 'remotion';
import {CenaBase} from '../components/CenaBase';
import {Rig} from '../components/Rig';
import {prog, virgula} from '../components/util';
import {Lojas, Mapa, Moedas, nivelRio, Pluviometro, Pontes, Rio, Risco, Sima, Vale} from './Objetos3D';

// Roteiro de Ubá (ver guia/EXEMPLO-UBA.md). Legenda: tempos em segundos dentro da cena,
// estimados, porque ainda não há locução gravada.

export const Cena1 = () => {
  const f = useCurrentFrame();
  const mm = Math.round(174 * prog(f, 15, 125));
  return (
    <CenaBase
      ceu={['#1F2A44', '#4A5C80']}
      chuva={1}
      contador={`${mm} mm`}
      tags={[
        {texto: '24 FEV 2026', cor: 'amarela', em: 0.2},
        {texto: '174 mm · 3 h', cor: 'branca', em: 1.7},
      ]}
      legenda={[
        {de: 0.3, ate: 1.7, texto: 'EM TRÊS HORAS,', dest: 'HORAS'},
        {de: 1.7, ate: 3.1, texto: 'UBÁ RECEBEU 174', dest: '174'},
        {de: 3.1, ate: 5, texto: 'MILÍMETROS DE CHUVA.', dest: 'CHUVA'},
      ]}
    >
      <Rig pos={[0, 3.5, 14]} olhar={[0, 2.8, 0]} />
      <Pluviometro />
    </CenaBase>
  );
};

export const Cena2 = () => {
  const f = useCurrentFrame();
  const a = 0.6 + f * 0.003;
  return (
    <CenaBase
      ceu={['#3B4C6B', '#7C8FA8']}
      chuva={0.6}
      contador={`${virgula(nivelRio(f), 2)} m`}
      tags={[
        {texto: 'RIO UBÁ · 7,82 m', cor: 'branca', em: 2.2},
        {texto: 'PICO EM ~50 MIN', cor: 'branca', em: 6},
      ]}
      legenda={[
        {de: 0.2, ate: 2.2, texto: 'O RIO UBÁ CHEGOU', dest: 'CHEGOU'},
        {de: 2.2, ate: 4, texto: 'A 7,82 METROS.', dest: '7,82'},
        {de: 4, ate: 6, texto: 'A CHEIA ATINGIU O PICO', dest: 'PICO'},
        {de: 6, ate: 8, texto: 'EM CERCA DE 50 MINUTOS.', dest: '50'},
      ]}
    >
      <Rig pos={[Math.sin(a) * 22, 9, Math.cos(a) * 22]} olhar={[0, 3.5, 0]} />
      <Rio />
    </CenaBase>
  );
};

export const Cena3 = () => {
  const f = useCurrentFrame();
  const a = 0.7 + f * 0.0025;
  return (
    <CenaBase
      ceu={['#5B6F8F', '#9DB0C7']}
      chuva={0.3}
      tags={[
        {texto: 'PROBLEMA', cor: 'vermelha', em: 0.3},
        {texto: 'SEGUNDO ESPECIALISTAS', cor: 'branca', em: 2.3},
      ]}
      legenda={[
        {de: 0.3, ate: 2.3, texto: 'SEGUNDO ESPECIALISTAS,', dest: 'ESPECIALISTAS'},
        {de: 2.3, ate: 4.1, texto: 'O CRESCIMENTO DA CIDADE', dest: 'CRESCIMENTO'},
        {de: 4.1, ate: 5.9, texto: 'E A OCUPAÇÃO DO SOLO', dest: 'OCUPAÇÃO'},
        {de: 5.9, ate: 7.4, texto: 'AUMENTARAM O RISCO.', dest: 'RISCO'},
        {de: 7.4, ate: 9, texto: 'E O RIO NÃO DEU CONTA', dest: 'CONTA'},
        {de: 9, ate: 10, texto: 'DO VOLUME.', dest: 'VOLUME'},
      ]}
    >
      <Rig pos={[Math.sin(a) * 19, 12, Math.cos(a) * 19]} olhar={[0, 1, 0]} />
      <Vale />
    </CenaBase>
  );
};

export const Cena4 = () => {
  const f = useCurrentFrame();
  const a = f * 0.002;
  return (
    <CenaBase
      ceu={['#6E8099', '#B7C6D6']}
      contador={`${virgula(47.4 * prog(f, 20, 170))} km²`}
      tags={[
        {texto: '47,4 km² · 11,6%', cor: 'branca', em: 1},
        {texto: '7 MORTES', cor: 'vermelha', em: 4.8},
      ]}
      legenda={[
        {de: 0.3, ate: 2.6, texto: 'A ÁGUA COBRIU 47 KM²,', dest: '47'},
        {de: 2.6, ate: 4.8, texto: '11,6% DO MUNICÍPIO.', dest: '11,6%'},
        {de: 4.8, ate: 8, texto: 'SETE PESSOAS MORRERAM.', dest: 'MORRERAM'},
      ]}
    >
      <Rig pos={[Math.sin(a) * 4, 17, 12]} olhar={[0, 0, 0]} />
      <Mapa />
    </CenaBase>
  );
};

export const Cena5 = () => {
  const f = useCurrentFrame();
  const a = f * 0.003;
  return (
    <CenaBase
      ceu={['#7C8FA8', '#C4D2E0']}
      tags={[{texto: '4 PONTES', cor: 'branca', em: 0.5}]}
      legenda={[
        {de: 0.3, ate: 3.5, texto: 'QUATRO PONTES CAÍRAM.', dest: 'PONTES'},
        {de: 3.5, ate: 6, texto: 'ESCOLAS E POSTOS DE SAÚDE', dest: 'SAÚDE'},
        {de: 6, ate: 8, texto: 'MUDARAM DE ENDEREÇO.', dest: 'ENDEREÇO'},
      ]}
    >
      <Rig pos={[Math.sin(a) * 13, 10, Math.cos(a) * 13]} olhar={[0, 0.5, 0]} />
      <Pontes />
    </CenaBase>
  );
};

export const Cena6 = () => (
  <CenaBase
    ceu={['#8FB1D6', '#D6E6F2']}
    tags={[
      {texto: '~80% DO COMÉRCIO', cor: 'branca', em: 0.5},
      {texto: 'AGO 2026', cor: 'amarela', em: 5},
      {texto: 'SITUAÇÃO DE EMERGÊNCIA', cor: 'vermelha', em: 6.4},
    ]}
    legenda={[
      {de: 0.3, ate: 2.6, texto: 'CERCA DE 80% DO COMÉRCIO', dest: '80%'},
      {de: 2.6, ate: 3.8, texto: 'FOI ATINGIDO,', dest: 'ATINGIDO'},
      {de: 3.8, ate: 5, texto: 'SEGUNDO A ACIUBÁ.', dest: 'ACIUBÁ'},
      {de: 5, ate: 6.4, texto: 'SEIS MESES DEPOIS,', dest: 'MESES'},
      {de: 6.4, ate: 8, texto: 'AINDA EM EMERGÊNCIA.', dest: 'EMERGÊNCIA'},
    ]}
  >
    <Rig pos={[4, 10, 14]} olhar={[0, 0, 0]} />
    <Lojas />
  </CenaBase>
);

export const Cena7 = () => (
  <CenaBase
    ceu={['#8FC1EA', '#E3F1FB']}
    tags={[
      {texto: 'AJUDA', cor: 'verde', em: 0.2},
      {texto: 'R$ 4,9 mi · UNIÃO', cor: 'branca', em: 1.4},
      {texto: 'R$ 10 mil · ~300 EMPRESAS', cor: 'branca', em: 3.4},
    ]}
    legenda={[
      {de: 0.2, ate: 1.4, texto: 'VEIO AJUDA:', dest: 'AJUDA'},
      {de: 1.4, ate: 3.4, texto: 'R$ 4,9 MILHÕES DA UNIÃO', dest: '4,9'},
      {de: 3.4, ate: 4.8, texto: 'E R$ 10 MIL PARA', dest: '10'},
      {de: 4.8, ate: 6, texto: 'CERCA DE 300 EMPRESAS.', dest: '300'},
    ]}
  >
    <Rig pos={[0, 4.5, 16]} olhar={[0, 1.6, 0]} />
    <Moedas />
  </CenaBase>
);

export const Cena8 = () => {
  const f = useCurrentFrame();
  const a = f * 0.003;
  return (
    <CenaBase
      ceu={['#3A4B6B', '#8FA6C4']}
      chuva={0.8}
      chuvaAte={150}
      contador={`${Math.round(96 * prog(f, 78, 130))} mm`}
      tags={[
        {texto: '96 mm · MENOS DE 2 h', cor: 'branca', em: 2.6},
        {texto: 'SIMA · 9 ESTAÇÕES', cor: 'verde', em: 5},
      ]}
      legenda={[
        {de: 0.2, ate: 2.6, texto: 'EM OUTUBRO, NOVO TEMPORAL:', dest: 'TEMPORAL'},
        {de: 2.6, ate: 5, texto: '96 MILÍMETROS EM MENOS DE DUAS HORAS.', dest: '96'},
        {de: 5, ate: 6.8, texto: 'HOJE UBÁ TEM 9 ESTAÇÕES', dest: '9'},
        {de: 6.8, ate: 8.2, texto: 'QUE MONITORAM CHUVA E RIO.', dest: 'MONITORAM'},
        {de: 8.2, ate: 9.5, texto: 'MAS, PARA O PREFEITO,', dest: 'PREFEITO'},
        {de: 9.5, ate: 10.8, texto: 'NENHUM SISTEMA GARANTE', dest: 'GARANTE'},
        {de: 10.8, ate: 12, texto: 'NOVA ENCHENTE.', dest: 'ENCHENTE'},
      ]}
    >
      <Rig pos={[Math.sin(a) * 6, 14, 11]} olhar={[0, 0.5, 0]} />
      <Sima />
    </CenaBase>
  );
};

const FimDeVideo = () => {
  const f = useCurrentFrame();
  const t = prog(f, 90, 105);
  const fonte = "'Arial Black', Impact, 'DejaVu Sans', sans-serif";
  return (
    <>
      <div style={{position: 'absolute', inset: 0, background: `rgba(10,18,30,${0.55 * t})`}} />
      <div
        style={{
          position: 'absolute',
          top: 1050,
          left: 0,
          right: 0,
          textAlign: 'center',
          opacity: t,
          fontFamily: fonte,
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
          top: 1200,
          left: 80,
          right: 80,
          textAlign: 'center',
          opacity: t,
          fontFamily: fonte,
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
  const a = f * 0.004;
  return (
    <CenaBase
      ceu={['#2B3A55', '#5B6F8F']}
      tags={[{texto: 'PLANO DE DRENAGEM', cor: 'amarela', em: 0.3}]}
      legenda={[
        {de: 0.2, ate: 1.5, texto: 'ESPECIALISTAS PEDEM', dest: 'ESPECIALISTAS'},
        {de: 1.5, ate: 3, texto: 'UM PLANO DE DRENAGEM.', dest: 'DRENAGEM'},
        {de: 3, ate: 5, texto: 'SUA CIDADE TEM UM?', dest: 'CIDADE'},
      ]}
      sobreposicao={<FimDeVideo />}
    >
      <Rig pos={[Math.sin(a) * 4, 15, 11]} olhar={[0, 0, 0]} />
      <Risco />
    </CenaBase>
  );
};
