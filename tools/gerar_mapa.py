"""Gera src/uba/mapaGeo.ts a partir das malhas do IBGE (public/geo/*.json).

Coordenadas em km, com origem no centro de Ubá (x para leste, y para baixo).
Fonte: IBGE, API de malhas territoriais (servicodados.ibge.gov.br).
"""
import json, math, os

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LAT0, LON0 = -21.12, -42.94
KX = 111.32 * math.cos(math.radians(LAT0))
KY = 110.57


def xy(p):
    return ((p[0] - LON0) * KX, -(p[1] - LAT0) * KY)


def aneis(geom):
    if geom['type'] == 'Polygon':
        return geom['coordinates']
    return [a for poly in geom['coordinates'] for a in poly]


def caminho(geom, passo):
    partes = []
    for anel in aneis(geom):
        pts = [xy(p) for p in anel]
        out = [pts[0]]
        for q in pts[1:]:
            if math.hypot(q[0] - out[-1][0], q[1] - out[-1][1]) >= passo:
                out.append(q)
        if len(out) < 3:
            continue
        partes.append('M' + 'L'.join(f'{x:.1f} {y:.1f}' for x, y in out) + 'Z')
    return ''.join(partes)


br = json.load(open(os.path.join(RAIZ, 'public/geo/br-uf.json')))
mg = json.load(open(os.path.join(RAIZ, 'public/geo/mg-mun.json')))
ufs = [caminho(f['geometry'], 8) for f in br['features'] if f['properties']['codarea'] != '31']
mg_uf = [caminho(f['geometry'], 3) for f in br['features'] if f['properties']['codarea'] == '31'][0]
mun = ''.join(caminho(f['geometry'], 1.2) for f in mg['features'] if f['properties']['codarea'] != '3169901')
uba = [caminho(f['geometry'], 0.15) for f in mg['features'] if f['properties']['codarea'] == '3169901'][0]

cidades = {'Belo Horizonte': (-43.94, -19.92), 'Juiz de Fora': (-43.35, -21.76), 'Rio de Janeiro': (-43.20, -22.91), 'São Paulo': (-46.63, -23.55)}
cid = {k: [round(v, 1) for v in xy(p)] for k, p in cidades.items()}

with open(os.path.join(RAIZ, 'src/uba/mapaGeo.ts'), 'w', encoding='utf-8', newline='\n') as f:
    f.write('// Gerado por tools/gerar_mapa.py (malhas do IBGE). Não editar à mão.\n')
    f.write('// Coordenadas em km, origem no centro de Ubá.\n')
    f.write(f'export const UFS: string[] = {json.dumps(ufs)};\n')
    f.write(f'export const MG = {json.dumps(mg_uf)};\n')
    f.write(f'export const MUN_MG = {json.dumps(mun)};\n')
    f.write(f'export const UBA = {json.dumps(uba)};\n')
    f.write(f'export const CIDADES: Record<string, [number, number]> = {json.dumps(cid, ensure_ascii=False)};\n')
print('ok', sum(map(len, ufs)) + len(mg_uf) + len(mun) + len(uba), 'caracteres')
