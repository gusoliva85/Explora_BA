import * as pc from 'playcanvas';
import { VERDE } from './paleta.js';

/**
 * ===========================================================================
 * MODELOS EXTERNOS
 * ===========================================================================
 * Fase 12R, tarea 12R.6 bis. El primer arte del juego que no es geometria
 * escrita a mano.
 *
 * ---------------------------------------------------------------------------
 * POR QUE APARECIERON RECIEN AHORA
 * ---------------------------------------------------------------------------
 * El prompt maestro nombra una sola biblioteca, threejsassets, y esa **no se
 * puede bajar sin una cuenta**: sus `.glb` devuelven la pagina de login. De
 * ahi salio la conclusion de que no habia assets y que todo habia que
 * escribirlo. **La conclusion estaba mal, por no haber mirado mas alla de la
 * biblioteca que el documento nombraba.**
 *
 * Poly Pizza sirve `.glb` por URL directa, sin cuenta, sin compresion Draco
 * —asi que no hace falta ningun decodificador— y con licencias CC0 y CC-BY.
 * Un arbol de 69 KB y 932 triangulos es mejor que cualquier cosa que se pueda
 * armar con esferas, y pesa menos que la pantalla de carga.
 *
 * Cada modelo que entra se anota en `documentacion/visual/ASSET_AUDIT.md` con
 * su fuente, su autor y su licencia. CC-BY obliga a dar credito.
 *
 * ---------------------------------------------------------------------------
 * COMO SE USA
 * ---------------------------------------------------------------------------
 * Los modelos se cargan ANTES de construir el mundo, porque el generador es
 * sincronico: pide un arbol y lo quiere en el momento.
 *
 *     await precargar(app);
 *     const arbol = instanciar('arbol-01', { alto: 6 });
 */

/** Lo que hay que tener cargado antes de empezar. */
export const CATALOGO = [
  /*
   * `armonizar` lleva los materiales del modelo a la paleta del juego, y
   * **sólo lo piden los árboles**.
   *
   * No es un detalle: la función empuja hacia el verde del juego cualquier
   * material cuyo tono sea verde, y los autos del pack traen uno verde. Sin
   * esta marca, el auto verde saldría del color de una copa de árbol — y el
   * error sería invisible en una captura donde toque un auto naranja.
   *
   * El árbol lo necesita porque viene de otro autor con un verde más ácido
   * que el medido de la referencia, y puesto en la calle le gana en atención
   * a los objetos de misión. El auto no: su color es información (el taxi) o
   * variedad.
   */
  { nombre: 'arbol-01', url: '/modelos/arbol-01.glb', armonizar: true },
  { nombre: 'arbol-02', url: '/modelos/arbol-02.glb', armonizar: true },

  /*
   * -------------------------------------------------------------------------
   * LOS AUTOS (22.7). Siete, y vienen EN METROS
   * -------------------------------------------------------------------------
   * Convertidos del OBJ del Realistic Car Pack con `tools/obj-a-glb.mjs`, que
   * los midió al pasarlos: el taxi sale 1,81 × 1,31 × 4,22 m. O sea que este
   * pack **ya está a escala**, al revés del de armas, que viene ocho veces más
   * grande.
   *
   * Eso importa para D-39: un auto es la referencia de escala más usada de la
   * calle —hay uno cada pocos metros— así que estirarlo para que midiera "lo
   * que parece bien" habría movido la escala de todo lo demás.
   *
   * Y las alturas distintas son correctas y se conservan: el SUV mide 1,53 y
   * el deportivo 1,16. Por eso se instancian con `escala: 1` y no con un alto
   * fijo.
   */
  { nombre: 'auto-taxi', url: '/modelos/auto-taxi.glb' },
  { nombre: 'auto-01', url: '/modelos/auto-01.glb' },
  { nombre: 'auto-02', url: '/modelos/auto-02.glb' },
  { nombre: 'auto-03', url: '/modelos/auto-03.glb' },
  { nombre: 'auto-04', url: '/modelos/auto-04.glb' },
  { nombre: 'auto-suv', url: '/modelos/auto-suv.glb' },
  { nombre: 'auto-patrulla', url: '/modelos/auto-patrulla.glb' },

  /*
   * El zombi (22.6). Viene **sin su textura de color**, y eso es diseño y no
   * ahorro: el verde del zombi está medido para que NO sea el verde de los
   * árboles —si compartieran tono, un zombi parado contra un cantero
   * desaparecería— y hay pruebas que lo fijan. La textura del pack rompería
   * esa separación.
   *
   * De paso pesa 1,22 MB en vez de 3,97: el adelgazador le saca el relieve,
   * la metalness y el color, y le deja los 21 huesos y las 6 animaciones.
   */
  { nombre: 'zombi', url: '/modelos/zombi.glb' }
];

/** Los autos que puede elegir el generador, sin el taxi ni el patrullero. */
export const AUTOS_COMUNES = ['auto-01', 'auto-02', 'auto-03', 'auto-04', 'auto-suv'];

/** @type {Map<string, {asset: pc.Asset, alto: number, baseY: number}>} */
const cargados = new Map();

/**
 * Mide la caja de un modelo ya instanciado.
 *
 * Hace falta porque los modelos vienen con cualquier tamaño y con el origen
 * donde el autor lo dejo: estos dos arboles miden 1,74 y 2,46 unidades y
 * tienen el origen en el medio del tronco, no en el pie. Sin medirlos, uno
 * queda enterrado y el otro flotando.
 */
function medir(entidad) {
  const caja = new pc.BoundingBox();
  let primera = true;
  entidad.forEach((e) => {
    if (!e.render) return;
    for (const mi of e.render.meshInstances) {
      if (primera) {
        caja.copy(mi.aabb);
        primera = false;
      } else {
        caja.add(mi.aabb);
      }
    }
  });
  return {
    alto: caja.halfExtents.y * 2,
    baseY: caja.center.y - caja.halfExtents.y
  };
}

/**
 * Carga todos los modelos del catalogo.
 *
 * @param {pc.AppBase} app
 * @returns {Promise<void>}
 */
export function precargar(app) {
  return Promise.all(
    CATALOGO.map(
      ({ nombre, url, armonizar: llevarAPaleta }) =>
        new Promise((listo) => {
          app.assets.loadFromUrl(url, 'container', (err, asset) => {
            if (err || !asset) {
              // Un modelo que no carga no puede voltear el juego: se sigue
              // sin el y el generador usa lo que tenga a mano.
              console.warn(`[modelos] no se pudo cargar ${nombre}: ${err}`);
              listo();
              return;
            }
            const sonda = asset.resource.instantiateRenderEntity();
            /*
             * Ojo: los materiales son del ASSET, no de la instancia. Tocarlos
             * acá los cambia para todas las copias, que es justo lo que se
             * quiere para el árbol y lo que arruinaría al auto.
             */
            if (llevarAPaleta) armonizar(sonda);
            app.root.addChild(sonda);
            const { alto, baseY } = medir(sonda);
            sonda.destroy();
            cargados.set(nombre, { asset, alto, baseY });
            listo();
          });
        })
    )
  ).then(() => undefined);
}

/**
 * Lleva los materiales de un modelo externo a nuestra paleta.
 *
 * El prompt maestro lo pide con todas las letras: no mezclar estilos de
 * assets sin ajustar materiales y paleta. El arbol descargado trae un verde
 * mas acido que el medido de la referencia, y puesto en la calle le gana en
 * atencion a los objetos de mision.
 *
 * Se decide por el tono del material original, no por su nombre: los
 * nombres de material de un modelo ajeno no son de fiar.
 */
function armonizar(entidad) {
  const vistos = new Set();
  entidad.forEach((e) => {
    if (!e.render) return;
    for (const mi of e.render.meshInstances) {
      const m = mi.material;
      if (!m || vistos.has(m.id)) continue;
      vistos.add(m.id);
      const d = m.diffuse;
      const esVerde = d.g > d.r && d.g > d.b;
      const destino = esVerde ? VERDE.medio : VERDE.tronco;
      /*
       * Se conserva la variacion interna del modelo: en vez de pisar el
       * color, se lo lleva hacia el nuestro. Un reemplazo seco aplana las
       * dos tonalidades que el autor le puso a la copa.
       */
      m.diffuse.set(
        d.r * 0.35 + destino[0] * 0.65,
        d.g * 0.35 + destino[1] * 0.65,
        d.b * 0.35 + destino[2] * 0.65
      );
      m.gloss = 0.05;
      m.metalness = 0;
      m.useMetalness = true;
      m.update();
    }
  });
}

/** Si un modelo esta disponible. */
export const hay = (nombre) => cargados.has(nombre);

/**
 * Instancia un modelo, escalado al alto pedido y apoyado en el piso.
 *
 * @param {string} nombre
 * @param {{alto: number}} opt alto final en metros
 * @returns {pc.Entity|null}
 */
export function instanciar(nombre, { alto, escala: escalaFija } = {}) {
  const m = cargados.get(nombre);
  if (!m) return null;

  const e = m.asset.resource.instantiateRenderEntity();
  /*
   * O se pide un alto —y el modelo se estira hasta ahí— o se pide una escala.
   *
   * Las dos formas hacen falta y no son lo mismo. Un árbol se pide por alto,
   * porque un árbol mide lo que uno quiera y el modelo viene en cualquier
   * tamaño. Un **auto se pide con escala 1**, porque el pack ya viene en
   * metros y porque sus alturas distintas son parte del modelo: el SUV mide
   * 1,53 y el deportivo 1,16, y forzarlos al mismo alto los convertiría en el
   * mismo auto de distinto color.
   */
  const escala = escalaFija ?? alto / m.alto;
  e.setLocalScale(escala, escala, escala);
  // El origen del modelo no esta en el pie: se compensa para poder colocarlo
  // con la coordenada del suelo, igual que cualquier prop escrito a mano.
  e.setLocalPosition(0, -m.baseY * escala, 0);

  e.forEach((h) => {
    if (h.render) h.render.castShadows = true;
  });
  return e;
}

/** Libera todo. Se llama al reconstruir el mundo. */
export function limpiar() {
  cargados.clear();
}
