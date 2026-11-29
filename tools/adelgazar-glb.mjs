/**
 * ===========================================================================
 * ADELGAZAR UN .GLB — tirar lo que el estilo mate no usa (22.1)
 * ===========================================================================
 * Saca de un modelo las texturas que este juego **no puede mostrar** y
 * reescribe el archivo. Sin dependencias: lee el contenedor GLB, edita el
 * JSON de glTF y recompone el binario.
 *
 *   node tools/adelgazar-glb.mjs entrada.glb salida.glb
 *   node tools/adelgazar-glb.mjs entrada.glb salida.glb --sin-color
 *
 * ---------------------------------------------------------------------------
 * POR QUE ESTA HERRAMIENTA DECIDE SI LA FASE 22 ENTRA EN EL PRESUPUESTO
 * ---------------------------------------------------------------------------
 * El presupuesto de descarga es de 25 MB, y 12 son modelos. El zombi del
 * banco pesa **3,97 MB y el 69 % son texturas**: normal de 1,29 MB,
 * metallic-roughness de 0,48 y color base de 0,98.
 *
 * De esas tres, **dos no se ven en este juego**:
 *
 * | Textura | Qué hace | Por qué no se usa |
 * |---|---|---|
 * | **normal** | finge relieve con la luz | El estilo es mate y low-poly (D-33): el relieve lo da la geometría, no un mapa |
 * | **metallic-roughness** | dice qué brilla y cuánto | No hay metal en este juego. La paleta de la 12R está medida en difuso plano |
 * | **color base** | el color del personaje | **Esa sí se queda**: es lo que hace que un zombi se vea como un zombi |
 *
 * O sea que 1,77 MB de los 3,97 son peso que el jugador descarga y **no ve
 * nunca**. Sacarlos no es optimizar: es dejar de mandar lo que no se usa.
 *
 * ---------------------------------------------------------------------------
 * LA PARTE DELICADA: REINDEXAR
 * ---------------------------------------------------------------------------
 * Un GLB es un JSON con índices a `bufferViews`, y los `bufferViews` son
 * tramos de un único binario. Sacar una imagen no es borrar su entrada: hay
 * que **recomponer el binario sin su tramo** y después corregir todos los
 * índices y desplazamientos que quedaron corridos — los de los accessors de
 * geometría, los de las animaciones, los de las otras imágenes.
 *
 * Si eso se hace mal, el archivo sigue abriendo y el modelo sale deformado o
 * la animación salta: un error que no se ve en el tamaño ni en la consola.
 * Por eso la herramienta **verifica al final** que todo índice siga apuntando
 * adentro del buffer, y por eso hay una prueba.
 */

import { readFileSync, writeFileSync } from 'node:fs';
import { basename } from 'node:path';
import { leerGlb } from './inspeccionar-glb.mjs';

/** Las texturas que este juego no muestra, por su nombre en el material. */
const TEXTURAS_INUTILES = ['normalTexture', 'occlusionTexture', 'emissiveTexture'];

/**
 * Deja un GLB sin las texturas que el estilo no usa.
 *
 * @param {{json:object, bin:Buffer}} glb lo que devuelve `leerGlb`
 * @param {object} [opt]
 * @param {boolean} [opt.sinColor] también tira el color base. Para props
 *   grises donde el color lo pone el material del juego
 * @returns {{json:object, bin:Buffer, quitadas:string[]}}
 */
export function adelgazar(glb, opt = {}) {
  // Copia profunda: la herramienta no modifica lo que recibe, así una prueba
  // puede comparar el antes y el después sin releer el archivo.
  const json = JSON.parse(JSON.stringify(glb.json));
  const quitadas = [];

  /*
   * 1. SACAR LAS REFERENCIAS DE LOS MATERIALES.
   *
   * Primero los materiales y después las imágenes, y no al revés: una imagen
   * se tira **porque nadie la usa**, así que hay que dejar de usarla antes de
   * decidir que sobra. Al revés habría que adivinar.
   */
  for (const mat of json.materials ?? []) {
    for (const campo of TEXTURAS_INUTILES) {
      if (mat[campo]) {
        quitadas.push(campo);
        delete mat[campo];
      }
    }
    const pbr = mat.pbrMetallicRoughness;
    if (pbr?.metallicRoughnessTexture) {
      quitadas.push('metallicRoughnessTexture');
      delete pbr.metallicRoughnessTexture;
      /*
       * Y se fijan los dos números que esa textura traía.
       *
       * Sin textura, glTF usa los factores, y por omisión `metallicFactor`
       * es **1**: o sea que un modelo al que le sacás el mapa de metalness
       * pasa a ser **cromado**. Es el error clásico de esta operación y se
       * ve enseguida, pero conviene no cometerlo: mate es 0 de metal y 0,9
       * de rugosidad.
       */
      pbr.metallicFactor = 0;
      pbr.roughnessFactor = 0.9;
    }
    if (opt.sinColor && pbr?.baseColorTexture) {
      quitadas.push('baseColorTexture');
      delete pbr.baseColorTexture;
      if (!pbr.baseColorFactor) pbr.baseColorFactor = [0.8, 0.8, 0.8, 1];
    }
  }

  /*
   * 2. QUE TEXTURAS E IMAGENES QUEDARON HUERFANAS.
   *
   * Se recorre el JSON entero buscando `{index: n}` bajo cualquier campo que
   * termine en `Texture`, en vez de mirar una lista de campos conocidos. El
   * motivo es que las extensiones de glTF agregan los suyos —claro de luna,
   * transmisión, specular— y una lista fija dejaría una imagen viva sin que
   * nadie se enterara, que es el error que no se ve.
   */
  const texturasUsadas = new Set();
  const buscar = (nodo) => {
    if (!nodo || typeof nodo !== 'object') return;
    for (const [clave, valor] of Object.entries(nodo)) {
      if (clave.endsWith('Texture') && valor && typeof valor.index === 'number') {
        texturasUsadas.add(valor.index);
      }
      if (typeof valor === 'object') buscar(valor);
    }
  };
  buscar(json.materials ?? []);

  const imagenesUsadas = new Set();
  for (const i of texturasUsadas) {
    const tex = json.textures?.[i];
    if (tex && typeof tex.source === 'number') imagenesUsadas.add(tex.source);
  }

  /*
   * 3. RECOMPONER EL BINARIO.
   *
   * Se conservan todos los `bufferViews` menos los de las imágenes que ya no
   * usa nadie, y se vuelven a escribir uno tras otro, alineados a cuatro
   * bytes. La alineación no es prolijidad: glTF la exige para los accessors,
   * y sin ella hay lectores que devuelven basura en vez de fallar.
   */
  const viewsDeImagenesMuertas = new Set();
  for (const [i, img] of (json.images ?? []).entries()) {
    if (!imagenesUsadas.has(i) && typeof img.bufferView === 'number') {
      viewsDeImagenesMuertas.add(img.bufferView);
    }
  }

  const nuevoIndice = new Map();
  const tramos = [];
  let offset = 0;
  for (const [i, bv] of (json.bufferViews ?? []).entries()) {
    if (viewsDeImagenesMuertas.has(i)) continue;
    const desde = bv.byteOffset ?? 0;
    const datos = glb.bin.subarray(desde, desde + bv.byteLength);
    nuevoIndice.set(i, tramos.length);
    tramos.push({ bv, datos, offset });
    offset += bv.byteLength;
    // Relleno hasta el próximo múltiplo de 4.
    const sobra = offset % 4;
    if (sobra !== 0) offset += 4 - sobra;
  }

  const bin = Buffer.alloc(offset);
  for (const t of tramos) t.datos.copy(bin, t.offset);

  json.bufferViews = tramos.map((t) => {
    const copia = { ...t.bv, byteOffset: t.offset };
    return copia;
  });
  json.buffers = [{ byteLength: bin.length }];

  /*
   * 4. CORREGIR TODOS LOS INDICES QUE SE CORRIERON.
   *
   * Acá es donde esto se rompe en silencio si se hace mal: un accessor que
   * apunta al bufferView equivocado no falla, **devuelve otra geometría**.
   */
  for (const acc of json.accessors ?? []) {
    if (typeof acc.bufferView === 'number') {
      acc.bufferView = nuevoIndice.get(acc.bufferView);
    }
  }
  for (const img of json.images ?? []) {
    if (typeof img.bufferView === 'number') {
      img.bufferView = nuevoIndice.get(img.bufferView);
    }
  }
  // Las imágenes muertas se van, y con ellas sus texturas.
  const imagenesViejas = json.images ?? [];
  const nuevoIndiceImagen = new Map();
  json.images = imagenesViejas.filter((img, i) => {
    if (!imagenesUsadas.has(i)) return false;
    nuevoIndiceImagen.set(i, nuevoIndiceImagen.size);
    return true;
  });

  const texturasViejas = json.textures ?? [];
  const nuevoIndiceTextura = new Map();
  json.textures = texturasViejas.filter((tex, i) => {
    if (!texturasUsadas.has(i)) return false;
    nuevoIndiceTextura.set(i, nuevoIndiceTextura.size);
    return true;
  });
  for (const tex of json.textures) {
    if (typeof tex.source === 'number') tex.source = nuevoIndiceImagen.get(tex.source);
  }
  // Y las referencias de los materiales a las texturas que quedaron.
  const reindexar = (nodo) => {
    if (!nodo || typeof nodo !== 'object') return;
    for (const [clave, valor] of Object.entries(nodo)) {
      if (clave.endsWith('Texture') && valor && typeof valor.index === 'number') {
        valor.index = nuevoIndiceTextura.get(valor.index);
      }
      if (typeof valor === 'object') reindexar(valor);
    }
  };
  reindexar(json.materials ?? []);

  if (json.images.length === 0) delete json.images;
  if (json.textures.length === 0) delete json.textures;
  if (json.samplers?.length && !json.textures) delete json.samplers;

  verificar(json, bin);
  return { json, bin, quitadas };
}

/**
 * Comprueba que ningún índice quedó apuntando a cualquier lado.
 *
 * No es paranoia: un `bufferView` corrido no falla al abrir, **devuelve otra
 * geometría**. Eso se ve como un modelo deformado o una animación que salta, y
 * es exactamente el tipo de error que uno le echa al modelo y no a la
 * herramienta.
 */
export function verificar(json, bin) {
  for (const [i, bv] of (json.bufferViews ?? []).entries()) {
    const fin = (bv.byteOffset ?? 0) + bv.byteLength;
    if (fin > bin.length) {
      throw new Error(`el bufferView ${i} termina en ${fin} y el buffer mide ${bin.length}`);
    }
  }
  for (const [i, acc] of (json.accessors ?? []).entries()) {
    if (acc.bufferView === undefined) continue;
    if (!json.bufferViews?.[acc.bufferView]) {
      throw new Error(`el accessor ${i} apunta al bufferView ${acc.bufferView}, que no existe`);
    }
  }
  for (const [i, img] of (json.images ?? []).entries()) {
    if (img.bufferView === undefined) continue;
    if (!json.bufferViews?.[img.bufferView]) {
      throw new Error(`la imagen ${i} apunta al bufferView ${img.bufferView}, que no existe`);
    }
  }
  for (const [i, tex] of (json.textures ?? []).entries()) {
    if (tex.source !== undefined && !json.images?.[tex.source]) {
      throw new Error(`la textura ${i} apunta a la imagen ${tex.source}, que no existe`);
    }
  }
}

/** Vuelve a armar el contenedor GLB. */
export function escribirGlb(json, bin) {
  const texto = Buffer.from(JSON.stringify(json), 'utf8');
  // Los dos trozos se rellenan: el JSON con espacios y el binario con ceros.
  const jsonPad = (4 - (texto.length % 4)) % 4;
  const binPad = (4 - (bin.length % 4)) % 4;

  const largoTotal = 12 + 8 + texto.length + jsonPad + 8 + bin.length + binPad;
  const out = Buffer.alloc(largoTotal);
  let o = 0;

  out.writeUInt32LE(0x46546c67, o); o += 4; // "glTF"
  out.writeUInt32LE(2, o); o += 4; // versión
  out.writeUInt32LE(largoTotal, o); o += 4;

  out.writeUInt32LE(texto.length + jsonPad, o); o += 4;
  out.writeUInt32LE(0x4e4f534a, o); o += 4; // "JSON"
  texto.copy(out, o); o += texto.length;
  out.fill(0x20, o, o + jsonPad); o += jsonPad;

  out.writeUInt32LE(bin.length + binPad, o); o += 4;
  out.writeUInt32LE(0x004e4942, o); o += 4; // "BIN"
  bin.copy(out, o); o += bin.length;

  return out;
}

const mb = (n) => `${(n / 1048576).toFixed(2)} MB`;

// --- Línea de comandos -----------------------------------------------------
if (process.argv[1] && import.meta.url.endsWith(basename(process.argv[1]))) {
  const [entrada, salida] = process.argv.slice(2).filter((a) => !a.startsWith('--'));
  const sinColor = process.argv.includes('--sin-color');

  if (!entrada || !salida) {
    console.error('uso: node tools/adelgazar-glb.mjs entrada.glb salida.glb [--sin-color]');
    process.exit(1);
  }

  const antes = readFileSync(entrada).length;
  const glb = leerGlb(entrada);
  const flaco = adelgazar(glb, { sinColor });
  const out = escribirGlb(flaco.json, flaco.bin);
  writeFileSync(salida, out);

  const ahorro = ((1 - out.length / antes) * 100).toFixed(0);
  console.log(`${basename(entrada)}  ${mb(antes)}  →  ${mb(out.length)}   (−${ahorro} %)`);
  if (flaco.quitadas.length) {
    console.log(`  quitadas: ${[...new Set(flaco.quitadas)].join(', ')}`);
  } else {
    console.log('  no habia nada que sacar');
  }
}
