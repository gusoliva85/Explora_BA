import { describe, it, expect } from 'vitest';
import { leerObj, leerMtl, medidas, construirGlb } from '../tools/obj-a-glb.mjs';
import { verificar } from '../tools/adelgazar-glb.mjs';

/**
 * ===========================================================================
 * EL CONVERSOR DE OBJ (22.1 bis)
 * ===========================================================================
 * El plan decía que las armas y los autos del banco estaban en `.fbx` y que
 * hacía falta Blender. Y es cierto para el FBX — pero los dos packs traen
 * **también OBJ**, que es texto, y su MTL trae **colores planos**, que es
 * exactamente lo que usa un juego mate y low-poly (D-33).
 *
 * Lo que esto desbloquea: once pistolas y revólveres (22.5) y siete autos con
 * taxi (22.7).
 *
 * ---------------------------------------------------------------------------
 * LO QUE SE PRUEBA ES LA GEOMETRIA, NO EL TAMAÑO DEL ARCHIVO
 * ---------------------------------------------------------------------------
 * Un conversor que se equivoca produce **modelos que abren y se ven mal**: un
 * quad triangulado al revés deja un agujero, una normal faltante deja la malla
 * negra, un índice de más la deforma. Nada de eso falla al cargar, así que no
 * hay forma de enterarse salvo mirando cada modelo — o probando la cuenta.
 */

/** Un cubo de un metro, con dos materiales y caras de cuatro lados. */
const CUBO = `
# un cubo con dos materiales
mtllib cubo.mtl
o Cubo
v 0 0 0
v 1 0 0
v 1 1 0
v 0 1 0
v 0 0 1
v 1 0 1
v 1 1 1
v 0 1 1
vn 0 0 -1
vn 0 0 1
usemtl Rojo
f 1//1 2//1 3//1 4//1
usemtl Azul
f 5//2 6//2 7//2 8//2
`;

const MTL = `
newmtl Rojo
Kd 0.900000 0.100000 0.050000
Ks 0.500000 0.500000 0.500000
newmtl Azul
Kd 0.050000 0.200000 0.800000
d 0.500000
`;

describe('leer el OBJ', () => {
  it('agrupa por material, no por objeto', () => {
    /*
     * Es lo que decide las llamadas de dibujo: un auto con cinco materiales
     * son cinco llamadas, y da igual si por dentro eran veinte objetos. El
     * presupuesto de la fase 26 se mide en llamadas, no en objetos.
     */
    const g = leerObj(CUBO);
    expect([...g.keys()]).toEqual(['Rojo', 'Azul']);
  });

  it('triangula los cuadriláteros: cuatro lados dan dos triángulos', () => {
    const g = leerObj(CUBO);
    expect(g.get('Rojo').indices).toHaveLength(6);
    // Y en abanico desde el primer vértice: 0-1-2 y 0-2-3.
    expect(g.get('Rojo').indices).toEqual([0, 1, 2, 0, 2, 3]);
  });

  it('cuenta los índices desde UNO, como manda el formato', () => {
    const g = leerObj(CUBO);
    // El primer vértice de la cara `f 1//1` es el `v 0 0 0`.
    expect(g.get('Rojo').pos.slice(0, 3)).toEqual([0, 0, 0]);
    // Y el segundo, el `v 1 0 0`.
    expect(g.get('Rojo').pos.slice(3, 6)).toEqual([1, 0, 0]);
  });

  it('acepta índices negativos, que cuentan desde el final', () => {
    const g = leerObj('v 0 0 0\nv 1 0 0\nv 2 0 0\nvn 0 1 0\nf -3//-1 -2//-1 -1//-1');
    expect(g.get('default').pos).toEqual([0, 0, 0, 1, 0, 0, 2, 0, 0]);
  });

  it('reusa un vértice repetido en vez de duplicarlo', () => {
    // Dos triángulos que comparten dos vértices: cuatro en total, no seis.
    const obj = 'v 0 0 0\nv 1 0 0\nv 1 1 0\nv 0 1 0\nvn 0 0 1\n' +
      'f 1//1 2//1 3//1\nf 1//1 3//1 4//1';
    const g = leerObj(obj);
    expect(g.get('default').pos).toHaveLength(12);
    expect(g.get('default').indices).toHaveLength(6);
  });

  it('a un vértice sin normal le pone una, para que no se vea negro', () => {
    /*
     * En glTF, una malla sin NORMAL se ilumina con la normal de la cara si el
     * motor la calcula, y con nada si no. "Nada" se ve negro, y eso parece un
     * problema de material y no del conversor.
     */
    const g = leerObj('v 0 0 0\nv 1 0 0\nv 0 1 0\nf 1 2 3');
    expect(g.get('default').nor).toEqual([0, 1, 0, 0, 1, 0, 0, 1, 0]);
  });
});

describe('leer el MTL', () => {
  it('toma el color difuso de cada material', () => {
    const m = leerMtl(MTL);
    expect(m.get('Rojo').color.slice(0, 3)).toEqual([0.9, 0.1, 0.05]);
    expect(m.get('Azul').color.slice(0, 3)).toEqual([0.05, 0.2, 0.8]);
  });

  it('respeta la transparencia', () => {
    expect(leerMtl(MTL).get('Azul').color[3]).toBe(0.5);
  });

  it('ignora el especular a propósito', () => {
    /*
     * El pack viene de otro motor y trae `Ks 0.5` en todo. Acá eso se vería
     * como plástico mojado: el juego es mate y la paleta de la 12R está medida
     * en difuso plano.
     */
    const m = leerMtl(MTL);
    expect(m.get('Rojo').especular).toBeUndefined();
  });
});

describe('el GLB que sale', () => {
  const armar = (opt) => construirGlb(leerObj(CUBO), leerMtl(MTL), opt);

  it('tiene una primitiva por material y un material por primitiva', () => {
    const { json } = armar();
    expect(json.meshes[0].primitives).toHaveLength(2);
    expect(json.materials).toHaveLength(2);
    expect(json.materials.map((m) => m.name)).toEqual(['Rojo', 'Azul']);
  });

  it('lleva los colores del MTL al material de glTF', () => {
    const { json } = armar();
    expect(json.materials[0].pbrMetallicRoughness.baseColorFactor.slice(0, 3)).toEqual([
      0.9, 0.1, 0.05
    ]);
  });

  it('todos los materiales quedan mates, no cromados', () => {
    const { json } = armar();
    for (const m of json.materials) {
      expect(m.pbrMetallicRoughness.metallicFactor).toBe(0);
      expect(m.pbrMetallicRoughness.roughnessFactor).toBeGreaterThan(0.5);
    }
  });

  it('POSITION trae su mínimo y su máximo, que glTF exige', () => {
    /*
     * Sin ellos hay motores que no calculan el volumen de recorte y
     * **descartan la malla**: el modelo carga, no da error, y no se ve.
     */
    const { json } = armar();
    const pos = json.accessors[json.meshes[0].primitives[0].attributes.POSITION];
    expect(pos.min).toEqual([0, 0, 0]);
    expect(pos.max).toEqual([1, 1, 0]);
  });

  it('usa índices de 16 bits cuando alcanzan', () => {
    // 5123 es UNSIGNED_SHORT. Con 900 vértices, 32 bits duplicarían el peso
    // del índice sin aportar nada.
    const { json } = armar();
    const idx = json.accessors[json.meshes[0].primitives[0].indices];
    expect(idx.componentType).toBe(5123);
  });

  it('queda consistente: ningún índice apunta a cualquier lado', () => {
    const { json, bin } = armar();
    expect(() => verificar(json, bin)).not.toThrow();
  });

  it('todos los tramos quedan alineados a cuatro bytes', () => {
    const { json } = armar();
    for (const bv of json.bufferViews) expect(bv.byteOffset % 4).toBe(0);
  });

  it('la escala se aplica a las posiciones y al mínimo y máximo', () => {
    const { json } = armar({ escala: 2 });
    const pos = json.accessors[json.meshes[0].primitives[0].attributes.POSITION];
    expect(pos.max).toEqual([2, 2, 0]);
  });
});

describe('las medidas', () => {
  it('dan el cubo que encierra al modelo', () => {
    const m = medidas(leerObj(CUBO));
    expect(m.min).toEqual([0, 0, 0]);
    expect(m.max).toEqual([1, 1, 1]);
    expect(m.tamaño).toEqual([1, 1, 1]);
  });

  it('y son lo que permite escalar con criterio (D-39)', () => {
    /*
     * La regla que manda sobre todo el arte: una puerta mide 2,10 m y todo se
     * mide contra eso. Sin saber cuánto mide un modelo no hay forma de
     * respetarla, y "se ve bien" no es una medida.
     *
     * Medido con el conversor: el taxi del pack sale en 1,81 × 1,31 × 4,22 m
     * —o sea que **ya viene en metros**— y la pistola en 1,82 de largo, que es
     * ocho veces una pistola. Dos packs, dos escalas: por eso esto se mide y
     * no se asume.
     */
    const m = medidas(leerObj(CUBO));
    const alto = 2.1;
    expect(alto / m.tamaño[1]).toBe(2.1);
  });
});
