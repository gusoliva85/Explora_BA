/**
 * ===========================================================================
 * OBJ + MTL  →  GLB  (22.1 bis)
 * ===========================================================================
 * Convierte un modelo OBJ con su material a un `.glb` que el juego carga.
 * Sin dependencias y sin Blender.
 *
 *   node tools/obj-a-glb.mjs entrada.obj public/modelos/salida.glb
 *   node tools/obj-a-glb.mjs entrada.obj salida.glb --alto=2.1
 *
 * ---------------------------------------------------------------------------
 * POR QUE ESTO EXISTE, Y POR QUE RESULTO MAS BARATO DE LO QUE PARECIA
 * ---------------------------------------------------------------------------
 * El plan decía que las armas y los autos del banco estaban en `.fbx` y que
 * hacía falta un convertidor por Blender —o buscarlos de nuevo en Poly Pizza—.
 * Y es verdad para el FBX, que es binario y propietario.
 *
 * **Pero los dos packs traen también OBJ**, que es un formato de texto de los
 * años ochenta: vértices, normales y caras, una línea cada uno. Y su MTL trae
 * **colores planos** (`Kd`), que es exactamente lo que este juego usa: el
 * estilo es mate y low-poly (D-33), así que no hay texturas que convertir.
 *
 * Lo que se desbloquea es concreto: **once pistolas y revólveres** (22.5, la
 * lámina para que Gus elija) y **siete autos con taxi** (22.7, que son la
 * cobertura del combate y lo que tapa las emboscadas).
 *
 * ---------------------------------------------------------------------------
 * LO QUE NO HACE, DICHO ANTES DE QUE ALGUIEN LO ESPERE
 * ---------------------------------------------------------------------------
 * No convierte texturas UV, no trae huesos y no trae animaciones: OBJ no las
 * tiene. Sirve para **props rígidos**, que es lo que las armas y los autos
 * son. Gus y los zombis vienen por otro lado y ya están en glTF.
 */

import { readFileSync, writeFileSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import { escribirGlb } from './adelgazar-glb.mjs';

/**
 * Lee un MTL y devuelve el color difuso de cada material.
 *
 * Sólo se mira `Kd`. `Ks` —el brillo especular— se ignora a propósito: el
 * juego es mate, y un pack hecho para otro motor trae especulares de 0,5 que
 * acá se verían como plástico mojado.
 */
export function leerMtl(texto) {
  const materiales = new Map();
  let actual = null;
  for (const linea of texto.split('\n')) {
    const partes = linea.trim().split(/\s+/);
    if (partes[0] === 'newmtl') {
      actual = partes.slice(1).join(' ');
      materiales.set(actual, { nombre: actual, color: [0.8, 0.8, 0.8, 1] });
    } else if (partes[0] === 'Kd' && actual) {
      materiales.get(actual).color = [
        Number(partes[1]),
        Number(partes[2]),
        Number(partes[3]),
        1
      ];
    } else if (partes[0] === 'd' && actual) {
      materiales.get(actual).color[3] = Number(partes[1]);
    }
  }
  return materiales;
}

/**
 * Lee un OBJ y devuelve una malla por material.
 *
 * ---------------------------------------------------------------------------
 * UNA PRIMITIVA POR MATERIAL, Y NO UNA MALLA POR OBJETO
 * ---------------------------------------------------------------------------
 * El OBJ agrupa por objeto (`o`) y por material (`usemtl`), y se puede elegir
 * cualquiera de los dos. Se elige el material porque **es lo que decide las
 * llamadas de dibujo**: un auto con cinco materiales son cinco llamadas, y da
 * igual si por dentro eran veinte objetos. El presupuesto de la fase 26 se
 * mide en llamadas de dibujo, no en objetos.
 */
export function leerObj(texto) {
  const posiciones = [];
  const normales = [];
  /** @type {Map<string, {indices:number[], vertices:Map<string, number>, pos:number[], nor:number[]}>} */
  const grupos = new Map();
  let material = 'default';

  const grupo = () => {
    if (!grupos.has(material)) {
      grupos.set(material, { indices: [], vertices: new Map(), pos: [], nor: [] });
    }
    return grupos.get(material);
  };

  /** Índice de un vértice `v/vt/vn`, deduplicando por combinación. */
  const vertice = (g, token) => {
    if (g.vertices.has(token)) return g.vertices.get(token);

    const [vs, , ns] = token.split('/');
    // OBJ cuenta desde 1, y un índice negativo cuenta desde el final.
    const vi = Number(vs);
    const v = posiciones[vi > 0 ? vi - 1 : posiciones.length + vi];
    const ni = ns ? Number(ns) : 0;
    const n = ni ? normales[ni > 0 ? ni - 1 : normales.length + ni] : null;

    const indice = g.pos.length / 3;
    g.pos.push(v[0], v[1], v[2]);
    // Sin normal declarada, una hacia arriba: mejor eso que `undefined`, que
    // en glTF deja la malla sin iluminar y se ve negra.
    g.nor.push(...(n ?? [0, 1, 0]));
    g.vertices.set(token, indice);
    return indice;
  };

  for (const linea of texto.split('\n')) {
    const t = linea.trim();
    if (t.length === 0 || t[0] === '#') continue;
    const partes = t.split(/\s+/);

    switch (partes[0]) {
      case 'v':
        posiciones.push([Number(partes[1]), Number(partes[2]), Number(partes[3])]);
        break;
      case 'vn':
        normales.push([Number(partes[1]), Number(partes[2]), Number(partes[3])]);
        break;
      case 'usemtl':
        material = partes.slice(1).join(' ') || 'default';
        break;
      case 'f': {
        const g = grupo();
        const tokens = partes.slice(1);
        /*
         * Se triangula en abanico desde el primer vértice.
         *
         * Alcanza porque los OBJ exportados de Blender traen caras convexas
         * —son quads de un modelado low-poly— y para una cara convexa el
         * abanico es exacto. Con caras cóncavas habría que partirlas bien, y
         * el día que aparezca una se va a ver como un triángulo de más.
         */
        for (let i = 1; i + 1 < tokens.length; i++) {
          g.indices.push(
            vertice(g, tokens[0]),
            vertice(g, tokens[i]),
            vertice(g, tokens[i + 1])
          );
        }
        break;
      }
      default:
        break;
    }
  }

  return grupos;
}

/** El cubo que encierra al modelo, para poder escalarlo con criterio (D-39). */
export function medidas(grupos) {
  const min = [Infinity, Infinity, Infinity];
  const max = [-Infinity, -Infinity, -Infinity];
  for (const g of grupos.values()) {
    for (let i = 0; i < g.pos.length; i += 3) {
      for (let e = 0; e < 3; e++) {
        min[e] = Math.min(min[e], g.pos[i + e]);
        max[e] = Math.max(max[e], g.pos[i + e]);
      }
    }
  }
  return { min, max, tamaño: [max[0] - min[0], max[1] - min[1], max[2] - min[2]] };
}

/**
 * Arma el GLB.
 *
 * @param {Map} grupos lo que devuelve `leerObj`
 * @param {Map} materiales lo que devuelve `leerMtl`
 * @param {object} [opt]
 * @param {number} [opt.escala] factor que se aplica a las posiciones
 */
export function construirGlb(grupos, materiales, opt = {}) {
  const escala = opt.escala ?? 1;
  const tramos = [];
  const bufferViews = [];
  const accessors = [];
  const primitivas = [];
  const materialesGltf = [];

  let offset = 0;
  const agregar = (buf) => {
    const vista = { buffer: 0, byteOffset: offset, byteLength: buf.length };
    bufferViews.push(vista);
    tramos.push({ buf, offset });
    offset += buf.length;
    const sobra = offset % 4;
    if (sobra) offset += 4 - sobra;
    return bufferViews.length - 1;
  };

  for (const [nombre, g] of grupos) {
    if (g.indices.length === 0) continue;

    const pos = new Float32Array(g.pos.map((v) => v * escala));
    const nor = new Float32Array(g.nor);
    /*
     * Los índices se escriben de 16 o de 32 bits según cuántos vértices haya.
     * No es microoptimización: para una pistola de 900 vértices, 32 bits
     * duplican el peso del índice sin aportar nada.
     */
    const de16 = pos.length / 3 <= 65535;
    const idx = de16 ? new Uint16Array(g.indices) : new Uint32Array(g.indices);

    const vPos = agregar(Buffer.from(pos.buffer, pos.byteOffset, pos.byteLength));
    const vNor = agregar(Buffer.from(nor.buffer, nor.byteOffset, nor.byteLength));
    const vIdx = agregar(Buffer.from(idx.buffer, idx.byteOffset, idx.byteLength));

    // El mínimo y el máximo de POSITION son OBLIGATORIOS en glTF: sin ellos
    // hay motores que no calculan el volumen de recorte y descartan la malla.
    const min = [Infinity, Infinity, Infinity];
    const max = [-Infinity, -Infinity, -Infinity];
    for (let i = 0; i < pos.length; i += 3) {
      for (let e = 0; e < 3; e++) {
        min[e] = Math.min(min[e], pos[i + e]);
        max[e] = Math.max(max[e], pos[i + e]);
      }
    }

    const aPos = accessors.push({
      bufferView: vPos,
      componentType: 5126,
      count: pos.length / 3,
      type: 'VEC3',
      min,
      max
    }) - 1;
    const aNor = accessors.push({
      bufferView: vNor,
      componentType: 5126,
      count: nor.length / 3,
      type: 'VEC3'
    }) - 1;
    const aIdx = accessors.push({
      bufferView: vIdx,
      componentType: de16 ? 5123 : 5125,
      count: g.indices.length,
      type: 'SCALAR'
    }) - 1;

    const mat = materiales.get(nombre);
    const iMat = materialesGltf.push({
      name: nombre,
      pbrMetallicRoughness: {
        baseColorFactor: mat?.color ?? [0.8, 0.8, 0.8, 1],
        // Mate, siempre. Ver `leerMtl`.
        metallicFactor: 0,
        roughnessFactor: 0.9
      }
    }) - 1;

    primitivas.push({
      attributes: { POSITION: aPos, NORMAL: aNor },
      indices: aIdx,
      material: iMat
    });
  }

  const bin = Buffer.alloc(offset);
  for (const t of tramos) t.buf.copy(bin, t.offset);

  const json = {
    asset: { version: '2.0', generator: 'explorar-ba obj-a-glb' },
    scene: 0,
    scenes: [{ nodes: [0] }],
    nodes: [{ mesh: 0 }],
    meshes: [{ primitives: primitivas }],
    materials: materialesGltf,
    accessors,
    bufferViews,
    buffers: [{ byteLength: bin.length }]
  };

  return { json, bin };
}

/** Convierte un OBJ de disco. Busca el MTL al lado, como manda el formato. */
export function convertir(rutaObj, opt = {}) {
  const texto = readFileSync(rutaObj, 'utf8');
  const grupos = leerObj(texto);

  let materiales = new Map();
  const mtl = texto.match(/^mtllib\s+(.+)$/m);
  if (mtl) {
    try {
      materiales = leerMtl(readFileSync(join(dirname(rutaObj), mtl[1].trim()), 'utf8'));
    } catch {
      // Sin MTL se usa el gris por omisión: es mejor convertir con el color
      // equivocado que no convertir.
    }
  }

  const m = medidas(grupos);
  let escala = opt.escala ?? 1;
  if (opt.alto) escala = opt.alto / (m.tamaño[1] || 1);

  return { ...construirGlb(grupos, materiales, { escala }), medidas: m, escala, grupos };
}

// --- Línea de comandos -----------------------------------------------------
if (process.argv[1] && import.meta.url.endsWith(basename(process.argv[1]))) {
  const args = process.argv.slice(2);
  const sueltos = args.filter((a) => !a.startsWith('--'));
  const alto = args.find((a) => a.startsWith('--alto='));
  const [entrada, salida] = sueltos;

  if (!entrada || !salida) {
    console.error('uso: node tools/obj-a-glb.mjs entrada.obj salida.glb [--alto=2.1]');
    process.exit(1);
  }

  const r = convertir(entrada, { alto: alto ? Number(alto.split('=')[1]) : undefined });
  const archivo = escribirGlb(r.json, r.bin);
  writeFileSync(salida, archivo);

  const tris = r.json.accessors
    .filter((a) => a.type === 'SCALAR')
    .reduce((n, a) => n + a.count / 3, 0);
  const [ax, ay, az] = r.medidas.tamaño.map((v) => (v * r.escala).toFixed(2));

  console.log(
    `${basename(entrada)} → ${basename(salida)}  ` +
    `${(archivo.length / 1024).toFixed(0)} KB · ${tris} triángulos · ` +
    `${r.json.materials.length} materiales · ${ax} × ${ay} × ${az} m`
  );
}
