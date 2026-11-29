import { describe, it, expect } from 'vitest';
import { adelgazar, escribirGlb, verificar } from '../tools/adelgazar-glb.mjs';
import { leerGlb } from '../tools/inspeccionar-glb.mjs';

/**
 * ===========================================================================
 * EL ADELGAZADOR DE MODELOS (22.1)
 * ===========================================================================
 * Saca de un `.glb` las texturas que el estilo mate no muestra. En el zombi
 * del banco son **1,77 MB de 3,97**: peso que el jugador descarga y no ve.
 *
 * ---------------------------------------------------------------------------
 * POR QUE ESTO SE PRUEBA Y NO SE MIRA
 * ---------------------------------------------------------------------------
 * Un GLB es un JSON con índices a tramos de un único binario. Sacar una
 * imagen obliga a **recomponer el binario y corregir todos los índices que
 * quedaron corridos**: los de la geometría, los de los huesos, los de cada
 * animación.
 *
 * Y si eso se hace mal **no falla**: el archivo abre igual y devuelve otra
 * geometría. Se ve como un modelo deformado o una animación que salta, que es
 * justo el síntoma que uno le echa al modelo y no a la herramienta.
 *
 * ---------------------------------------------------------------------------
 * EL MODELO DE PRUEBA ES SINTETICO, Y ES A PROPOSITO
 * ---------------------------------------------------------------------------
 * No se lee nada de `_assets/`: esa carpeta no está en el repositorio (D-33),
 * así que una prueba que dependiera de ella fallaría en cualquier máquina que
 * no sea ésta. Acá se arma un GLB a mano con lo que importa —dos imágenes, un
 * accessor de geometría, uno de animación— y se verifica byte a byte que lo
 * que no se tira llega intacto.
 */

/** Arma un GLB mínimo pero realista, con texturas de sobra. */
function glbDePrueba() {
  // Tres tramos de datos reconocibles, para poder comparar byte a byte.
  const geometria = Buffer.from(Array.from({ length: 48 }, (_, i) => i % 251));
  const normal = Buffer.alloc(200, 0xaa); // la textura que se va
  const color = Buffer.alloc(120, 0xbb); // la que se queda
  const animacion = Buffer.from(Array.from({ length: 32 }, (_, i) => 200 - i));

  const partes = [geometria, normal, color, animacion];
  const offsets = [];
  let o = 0;
  for (const p of partes) {
    offsets.push(o);
    o += p.length;
    const sobra = o % 4;
    if (sobra) o += 4 - sobra;
  }
  const bin = Buffer.alloc(o);
  partes.forEach((p, i) => p.copy(bin, offsets[i]));

  const json = {
    asset: { version: '2.0' },
    buffers: [{ byteLength: bin.length }],
    bufferViews: [
      { buffer: 0, byteOffset: offsets[0], byteLength: geometria.length },
      { buffer: 0, byteOffset: offsets[1], byteLength: normal.length },
      { buffer: 0, byteOffset: offsets[2], byteLength: color.length },
      { buffer: 0, byteOffset: offsets[3], byteLength: animacion.length }
    ],
    accessors: [
      { bufferView: 0, componentType: 5126, count: 4, type: 'VEC3' },
      { bufferView: 3, componentType: 5126, count: 8, type: 'SCALAR' }
    ],
    images: [
      { bufferView: 1, mimeType: 'image/png', name: 'normal' },
      { bufferView: 2, mimeType: 'image/png', name: 'base-color' }
    ],
    samplers: [{}],
    textures: [
      { source: 0, sampler: 0 },
      { source: 1, sampler: 0 }
    ],
    materials: [
      {
        name: 'conTodo',
        normalTexture: { index: 0 },
        pbrMetallicRoughness: {
          baseColorTexture: { index: 1 },
          metallicRoughnessTexture: { index: 0 }
        }
      }
    ],
    meshes: [{ primitives: [{ attributes: { POSITION: 0 } }] }],
    animations: [
      {
        samplers: [{ input: 1, output: 1, interpolation: 'LINEAR' }],
        channels: [{ sampler: 0, target: { node: 0, path: 'translation' } }]
      }
    ],
    nodes: [{ mesh: 0 }],
    scenes: [{ nodes: [0] }]
  };

  return { json, bin, partes: { geometria, color, animacion } };
}

describe('qué se tira', () => {
  it('se van la normal y la de metalness, y el color se queda', () => {
    const { json, bin } = glbDePrueba();
    const r = adelgazar({ json, bin });

    expect(r.quitadas).toContain('normalTexture');
    expect(r.quitadas).toContain('metallicRoughnessTexture');
    expect(r.quitadas).not.toContain('baseColorTexture');

    // Queda una sola imagen, y es la del color.
    expect(r.json.images).toHaveLength(1);
    expect(r.json.images[0].name).toBe('base-color');
  });

  it('el material queda mate y no cromado', () => {
    /*
     * El error clásico de esta operación: sin el mapa de metalness, glTF usa
     * `metallicFactor`, **que por omisión es 1**. O sea que sacarle la textura
     * a un modelo lo deja espejado. Hay que fijar los dos números.
     */
    const { json, bin } = glbDePrueba();
    const r = adelgazar({ json, bin });
    const pbr = r.json.materials[0].pbrMetallicRoughness;
    expect(pbr.metallicFactor).toBe(0);
    expect(pbr.roughnessFactor).toBeGreaterThan(0.5);
  });

  it('con --sin-color se va también el color, con un factor en su lugar', () => {
    const { json, bin } = glbDePrueba();
    const r = adelgazar({ json, bin }, { sinColor: true });
    expect(r.json.images).toBeUndefined();
    expect(r.json.textures).toBeUndefined();
    expect(r.json.materials[0].pbrMetallicRoughness.baseColorFactor).toHaveLength(4);
  });

  it('un modelo que ya está flaco no se toca', () => {
    const { json, bin } = glbDePrueba();
    const flaco = adelgazar({ json, bin });
    const otraVez = adelgazar({ json: flaco.json, bin: flaco.bin });
    expect(otraVez.quitadas).toEqual([]);
    expect(otraVez.bin.length).toBe(flaco.bin.length);
  });
});

describe('lo que NO se tira llega intacto', () => {
  it('la geometría y la animación quedan byte a byte iguales', () => {
    /*
     * **La prueba que justifica el archivo.** Es lo único que distingue un
     * adelgazador de un corruptor de modelos: los índices se corrieron, así
     * que hay que verificar que lo que cada uno apunta sigue siendo lo mismo.
     */
    const { json, bin, partes } = glbDePrueba();
    const r = adelgazar({ json, bin });

    const leer = (acc) => {
      const bv = r.json.bufferViews[acc.bufferView];
      return r.bin.subarray(bv.byteOffset, bv.byteOffset + bv.byteLength);
    };

    expect(Buffer.compare(leer(r.json.accessors[0]), partes.geometria)).toBe(0);
    expect(Buffer.compare(leer(r.json.accessors[1]), partes.animacion)).toBe(0);

    const img = r.json.images[0];
    const bvImg = r.json.bufferViews[img.bufferView];
    expect(
      Buffer.compare(r.bin.subarray(bvImg.byteOffset, bvImg.byteOffset + bvImg.byteLength), partes.color)
    ).toBe(0);
  });

  it('las mallas, los nodos y las animaciones siguen existiendo', () => {
    const { json, bin } = glbDePrueba();
    const r = adelgazar({ json, bin });
    expect(r.json.meshes).toHaveLength(1);
    expect(r.json.animations).toHaveLength(1);
    expect(r.json.nodes).toHaveLength(1);
  });

  it('el binario se achica de verdad', () => {
    const { json, bin } = glbDePrueba();
    const r = adelgazar({ json, bin });
    expect(r.bin.length).toBeLessThan(bin.length);
    // Los 200 bytes de la normal, menos el relleno de alineación.
    expect(bin.length - r.bin.length).toBeGreaterThan(190);
  });

  it('todos los tramos quedan alineados a cuatro bytes', () => {
    // glTF lo exige para los accessors, y sin eso hay lectores que devuelven
    // basura en vez de fallar.
    const { json, bin } = glbDePrueba();
    const r = adelgazar({ json, bin });
    for (const bv of r.json.bufferViews) {
      expect(bv.byteOffset % 4, `un bufferView arranca en ${bv.byteOffset}`).toBe(0);
    }
  });
});

describe('el archivo que sale', () => {
  it('es un GLB válido que se puede volver a leer', () => {
    const { json, bin } = glbDePrueba();
    const r = adelgazar({ json, bin });
    const archivo = escribirGlb(r.json, r.bin);

    // La firma, la versión y el largo declarado.
    expect(archivo.readUInt32LE(0)).toBe(0x46546c67);
    expect(archivo.readUInt32LE(4)).toBe(2);
    expect(archivo.readUInt32LE(8)).toBe(archivo.length);
    expect(archivo.length % 4).toBe(0);
  });

  it('y se relee con el mismo contenido', () => {
    /*
     * Ida y vuelta completa: escribir y volver a leer con el lector de verdad.
     * Si el contenedor quedara mal armado —un relleno de menos, un largo mal
     * escrito— esto es lo que lo encuentra.
     */
    const { json, bin, partes } = glbDePrueba();
    const r = adelgazar({ json, bin });
    const archivo = escribirGlb(r.json, r.bin);

    // `leerGlb` lee de disco, así que se reimplementa el corte mínimo acá.
    const largoJson = archivo.readUInt32LE(12);
    const texto = archivo.subarray(20, 20 + largoJson).toString('utf8');
    const releido = JSON.parse(texto);
    const inicioBin = 20 + largoJson + 8;
    const binario = archivo.subarray(inicioBin, inicioBin + archivo.readUInt32LE(20 + largoJson));

    expect(releido.images).toHaveLength(1);
    verificar(releido, binario);

    const bv = releido.bufferViews[releido.accessors[0].bufferView];
    expect(
      Buffer.compare(binario.subarray(bv.byteOffset, bv.byteOffset + bv.byteLength), partes.geometria)
    ).toBe(0);
  });
});

describe('la verificación', () => {
  it('se queja si un accessor apunta a un bufferView que no existe', () => {
    const { json, bin } = glbDePrueba();
    const r = adelgazar({ json, bin });
    r.json.accessors[0].bufferView = 99;
    expect(() => verificar(r.json, r.bin)).toThrow(/accessor/);
  });

  it('se queja si un tramo se sale del buffer', () => {
    const { json, bin } = glbDePrueba();
    const r = adelgazar({ json, bin });
    r.json.bufferViews[0].byteLength = r.bin.length + 10;
    expect(() => verificar(r.json, r.bin)).toThrow(/bufferView/);
  });

  it('se queja si una textura apunta a una imagen que ya no está', () => {
    const { json, bin } = glbDePrueba();
    const r = adelgazar({ json, bin });
    r.json.textures[0].source = 42;
    expect(() => verificar(r.json, r.bin)).toThrow(/textura/);
  });
});

describe('leerGlb', () => {
  it('rechaza un archivo que no es GLB', () => {
    expect(() => leerGlb('package.json')).toThrow(/no es un GLB/);
  });
});
