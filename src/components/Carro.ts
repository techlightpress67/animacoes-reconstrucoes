import {CylinderGeometry, ExtrudeGeometry, Shape} from 'three';

// Geometrias de carro (sedã compacto) em vez de caixas.
// Comprimento no eixo z (frente em +z), largura no x. Medidas em metros.
// Corpo: centro de referência em y=0 equivale a 0,95 m do chão (igual às caixas antigas).

const extrudar = (pts: [number, number][], largura: number, bisel: number) => {
  const s = new Shape();
  s.moveTo(pts[0][0], pts[0][1]);
  for (const p of pts.slice(1)) s.lineTo(p[0], p[1]);
  s.closePath();
  const g = new ExtrudeGeometry(s, {depth: largura - bisel * 2, bevelEnabled: true, bevelThickness: bisel, bevelSize: bisel, bevelSegments: 2, curveSegments: 4});
  g.translate(0, 0, -(largura - bisel * 2) / 2);
  g.rotateY(-Math.PI / 2); // perfil (x = comprimento) vira o eixo z
  return g;
};

// lateral do corpo: para-choque, capô inclinado na frente, porta-malas atrás
export const geoCarroCorpo = () =>
  extrudar(
    [
      [-2.0, -0.5],
      [2.0, -0.5],
      [2.05, -0.15],
      [1.9, 0.12],
      [1.1, 0.24],
      [-1.5, 0.26],
      [-2.0, 0.18],
      [-2.05, -0.2],
    ],
    1.84,
    0.08,
  );

// cabine envidraçada (centro de referência em y=0 equivale a 1,7 m do chão)
export const geoCarroCabine = () =>
  extrudar(
    [
      [1.05, -0.44],
      [-1.45, -0.44],
      [-1.15, 0.22],
      [0.3, 0.24],
    ],
    1.6,
    0.06,
  );

export const geoRoda = () => {
  const g = new CylinderGeometry(0.36, 0.36, 0.26, 14);
  g.rotateZ(Math.PI / 2);
  return g;
};

// posições das 4 rodas e 2 faróis de um carro em (x, z) com giro ry e altura extra dy
export const rodasDe = (x: number, z: number, ry: number, dy: number): [number, number, number][] =>
  [
    [-0.86, 1.25],
    [0.86, 1.25],
    [-0.86, -1.3],
    [0.86, -1.3],
  ].map(([ox, oz]) => [x + ox * Math.cos(ry) + oz * Math.sin(ry), 0.36 + dy, z - ox * Math.sin(ry) + oz * Math.cos(ry)]);

export const farolDe = (x: number, z: number, ry: number, dy: number): [number, number, number][] =>
  [-0.6, 0.6].map((ox) => [x + ox * Math.cos(ry) + 2.06 * Math.sin(ry), 0.88 + dy, z - ox * Math.sin(ry) + 2.06 * Math.cos(ry)]);
