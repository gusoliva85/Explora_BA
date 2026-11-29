import { CARTAS } from './catalogo.js';

/**
 * ===========================================================================
 * LOS ICONOS DE LAS CARTAS — dibujados de cero, en SVG (19B.6)
 * ===========================================================================
 * Veintitrés iconos, uno por carta, **originales**.
 *
 * ---------------------------------------------------------------------------
 * POR QUE NO SE USAN LOS QUE YA ESTAN
 * ---------------------------------------------------------------------------
 * En `documentacion/habilidades/` hay 23 imágenes que Gus entregó el 8/11, y
 * **salieron de otro juego**. Son referencia de diseño y no entran a
 * `public/`. Y conviene decir lo que no es obvio: *modificarlas no las
 * vuelve usables*. Una versión alterada de una imagen ajena sigue siendo
 * obra derivada, así que el ahorro sería aparente y la deuda real.
 *
 * Lo que sí se toma de ellas es **el lenguaje**, que es lo único que hace
 * falta para que veintitrés iconos se lean como una familia:
 *
 *   - cuadrado, con marco;
 *   - fondo claro, plano;
 *   - una o dos formas, también planas, sin degradados ni sombras;
 *   - el color dice de qué familia es la carta, no la decora.
 *
 * ---------------------------------------------------------------------------
 * POR QUE SON SVG EN CODIGO Y NO ARCHIVOS EN `public/`
 * ---------------------------------------------------------------------------
 * Tres motivos, y el tercero es el que decide:
 *
 * **1.** Veintitrés archivos chicos son veintitrés pedidos al servidor en el
 * peor momento posible: la pantalla de cartas aparece **justo cuando el
 * jugador terminó de pelear**, y un icono que llega tarde es una carta que
 * aparece vacía.
 *
 * **2.** Un SVG en línea hereda el color del CSS, así que una carta puede
 * resaltarse al tocarla sin tener que dibujar un segundo archivo.
 *
 * **3.** Y se puede **probar**. Hay una prueba que verifica que las
 * veintitrés cartas tienen icono, que ninguno es igual a otro y que todos
 * son del mismo tamaño. Con archivos en `public/`, que falte uno se
 * descubre jugando, y se descubre como un cuadrado vacío.
 *
 * ---------------------------------------------------------------------------
 * EL TAMAÑO ES 64 Y NO IMPORTA
 * ---------------------------------------------------------------------------
 * Todo se dibuja en una grilla de 64×64 y el `viewBox` hace el resto: el
 * mismo icono sirve para la carta grande de la pantalla de elección y para
 * la fila de iconos chicos del HUD (19B.7). Nada se escala a mano.
 */

/** La grilla en la que está dibujado todo. */
export const LADO = 64;

/**
 * Los colores de los iconos.
 *
 * No salen de `visual/paleta.js` a propósito: ésa es la paleta del **mundo
 * iluminado por el sol del juego**, y estos son dibujos planos sobre un
 * panel de interfaz. Mezclarlas haría que un ajuste de la luz de la calle
 * cambiara el color de una carta.
 */
export const TINTA = {
  /** El marco verde militar, que es lo que hace a la familia. */
  marco: '#4a7c3f',
  /** El fondo claro, papel de cartel. */
  fondo: '#e9e5d6',
  /** La forma principal. */
  linea: '#23282e',
  /** Daño y fuego. */
  rojo: '#c6442e',
  /** Hielo. */
  celeste: '#5fb6d8',
  /** Veneno. */
  violeta: '#7a4fa3',
  /** Rayo, y lo premium. */
  ambar: '#e0a92a',
  /** Vida. */
  verde: '#4f9d57'
};

/*
 * ---------------------------------------------------------------------------
 * LAS FORMAS
 * ---------------------------------------------------------------------------
 * Cada entrada es el interior del SVG: lo que va adentro del marco. El
 * marco y el fondo los pone `icono()`, iguales para todas, que es
 * justamente lo que las hace una familia y no veintitrés dibujos.
 *
 * Las coordenadas están a mano y eso es deliberado: son formas de dos o
 * tres trazos, y un generador para dos trazos cuesta más de leer que los
 * dos trazos.
 */

/** Una flecha hacia arriba, con la punta en (x, y). */
const flecha = (x, y, alto, color = TINTA.linea, ancho = 7) =>
  `<path d="M${x} ${y} l${ancho} ${ancho * 1.3} l-${ancho * 0.45} 0 l0 ${alto} ` +
  `l-${ancho * 1.1} 0 l0 -${alto} l-${ancho * 0.45} 0 Z" fill="${color}"/>`;

/** Un rayo. */
const rayo = (color = TINTA.ambar) =>
  `<path d="M36 10 L18 36 L29 36 L26 54 L46 26 L34 26 Z" fill="${color}"/>`;

/** Una llama. */
const llama = (color = TINTA.rojo) =>
  `<path d="M32 10 C22 22 20 28 20 36 a12 12 0 0 0 24 0 c0-8-4-14-12-26 Z" fill="${color}"/>` +
  `<path d="M32 30 c-4 5-5 8-5 11 a5 5 0 0 0 10 0 c0-3-2-6-5-11 Z" fill="${TINTA.ambar}"/>`;

/** Un copo: tres trazos cruzados. */
const copo = (color = TINTA.celeste) =>
  `<g stroke="${color}" stroke-width="5" stroke-linecap="round">` +
  '<path d="M32 12 L32 52"/><path d="M15 22 L49 42"/><path d="M15 42 L49 22"/></g>';

/** Una gota. */
const gota = (x, y, r, color) =>
  `<path d="M${x} ${y} c${r} ${r * 1.4} ${r * 0.9} ${r * 1.9} ${r * 0.9} ${r * 2.3} ` +
  `a${r} ${r} 0 0 1 -${r * 1.8} 0 c0 -${r * 0.4} 0 -${r * 0.9} ${r * 0.9} -${r * 2.3} Z" ` +
  `fill="${color}"/>`;

/** Un orbe orbitando: el anillo y dos bolas. */
const orbita = (color) =>
  `<ellipse cx="32" cy="34" rx="22" ry="10" fill="none" stroke="${TINTA.linea}" ` +
  'stroke-width="3" opacity="0.55"/>' +
  `<circle cx="32" cy="34" r="7" fill="${TINTA.linea}"/>` +
  `<circle cx="10" cy="34" r="6" fill="${color}"/>` +
  `<circle cx="54" cy="34" r="6" fill="${color}"/>`;

/** Una estrella de cuatro puntas, para el crítico. */
const estrella = (cx, cy, r, color = TINTA.ambar) =>
  `<path d="M${cx} ${cy - r} L${cx + r * 0.28} ${cy - r * 0.28} L${cx + r} ${cy} ` +
  `L${cx + r * 0.28} ${cy + r * 0.28} L${cx} ${cy + r} L${cx - r * 0.28} ${cy + r * 0.28} ` +
  `L${cx - r} ${cy} L${cx - r * 0.28} ${cy - r * 0.28} Z" fill="${color}"/>`;

/** Un proyectil: una cápsula apuntando hacia arriba. */
const bala = (x, y, color = TINTA.linea, alto = 16) =>
  `<path d="M${x} ${y} a5 6 0 0 1 5 6 l0 ${alto} l-10 0 l0 -${alto} a5 6 0 0 1 5 -6 Z" ` +
  `fill="${color}"/>`;

const FORMAS = {
  // ========================= GUERRERO =========================
  // Tres balas en fila: la misma, una tras otra. Es lo que la carta hace.
  'disparo-multiple': bala(32, 8) + bala(32, 26, '#5a626b') + bala(32, 44, '#8f979f'),
  // Dos balas en paralelo: un carril más.
  'tiro-doble': bala(22, 18, TINTA.linea, 24) + bala(42, 18, TINTA.linea, 24),
  // Tres: la apuntada derecho y dos abriéndose. El abanico de D-44.
  'disparos-diagonales':
    bala(32, 14, TINTA.linea, 20) +
    `<g transform="rotate(-28 32 56)">${bala(32, 18, '#5a626b', 18)}</g>` +
    `<g transform="rotate(28 32 56)">${bala(32, 18, '#5a626b', 18)}</g>`,
  // Premium: dos estrellas, y la segunda es la que lo hace premium.
  'critico-premium': estrella(26, 28, 18) + estrella(46, 46, 11, TINTA.rojo),
  critico: estrella(32, 32, 20),
  // La gota que vuelve: sale del enemigo y entra en vos.
  'sed-de-sangre':
    gota(32, 12, 10, TINTA.rojo) +
    `<path d="M14 44 q18 14 36 0" fill="none" stroke="${TINTA.linea}" stroke-width="4" ` +
    'stroke-linecap="round"/>',

  // =========================== MAGO ===========================
  'disparo-rayo': rayo(),
  'disparo-hielo': copo(),
  'disparo-veneno': gota(32, 10, 13, TINTA.violeta) + gota(16, 34, 6, TINTA.violeta),
  'disparo-fuego': llama(),
  'circulo-fuego': orbita(TINTA.rojo),
  'circulo-hielo': orbita(TINTA.celeste),
  'circulo-veneno': orbita(TINTA.violeta),
  'circulo-rayo': orbita(TINTA.ambar),

  // ========================= GENERALES ========================
  // El zigzag entre tres cuerpos: el proyectil salta de uno a otro.
  rebote:
    `<path d="M10 18 L30 34 L50 16" fill="none" stroke="${TINTA.linea}" stroke-width="4" ` +
    'stroke-linecap="round" stroke-linejoin="round"/>' +
    `<circle cx="10" cy="18" r="6" fill="${TINTA.linea}"/>` +
    `<circle cx="30" cy="34" r="6" fill="${TINTA.rojo}"/>` +
    `<circle cx="50" cy="16" r="6" fill="${TINTA.linea}"/>` +
    `<path d="M22 50 L42 50" stroke="${TINTA.linea}" stroke-width="4" stroke-linecap="round"/>`,
  // La pared es gruesa y plana: es lo que la carta agrega.
  'rebote-pared':
    `<rect x="46" y="8" width="10" height="48" fill="${TINTA.linea}"/>` +
    `<path d="M10 20 L44 32 L12 48" fill="none" stroke="${TINTA.rojo}" stroke-width="4" ` +
    'stroke-linecap="round" stroke-linejoin="round"/>',
  // Ocho rayos equidistantes, que son los ocho de la carta.
  'muerte-nova':
    `<g stroke="${TINTA.rojo}" stroke-width="4" stroke-linecap="round">` +
    '<path d="M32 6 L32 20"/><path d="M32 44 L32 58"/>' +
    '<path d="M6 32 L20 32"/><path d="M44 32 L58 32"/>' +
    '<path d="M13 13 L23 23"/><path d="M41 41 L51 51"/>' +
    '<path d="M51 13 L41 23"/><path d="M23 41 L13 51"/></g>' +
    `<circle cx="32" cy="32" r="8" fill="${TINTA.linea}"/>`,
  // Daño: la flecha hacia arriba. La premium lleva dos.
  'ataque-premium': flecha(20, 10, 26, TINTA.rojo) + flecha(42, 22, 18, TINTA.rojo, 5),
  ataque: flecha(32, 14, 26, TINTA.rojo),
  // Ritmo: chevrones, que es lo que se lee como velocidad sin texto.
  'velocidad-premium':
    `<g fill="none" stroke="${TINTA.ambar}" stroke-width="5" stroke-linecap="round">` +
    '<path d="M14 18 L30 32 L14 46"/><path d="M34 18 L50 32 L34 46"/></g>',
  velocidad:
    `<g fill="none" stroke="${TINTA.ambar}" stroke-width="5" stroke-linecap="round">` +
    '<path d="M24 18 L40 32 L24 46"/></g>',
  // El techo que sube: el corazón vacío y la flecha. NO cura, y por eso
  // el corazón es un contorno y no está lleno.
  'aumentar-hp':
    `<path d="M32 50 C14 38 10 30 14 23 a10 10 0 0 1 18 -2 a10 10 0 0 1 18 2 ` +
    `c4 7 0 15 -18 27 Z" fill="none" stroke="${TINTA.verde}" stroke-width="5"/>` +
    flecha(32, 8, 10, TINTA.verde, 6),
  // La cruz llena: lo que falta se llena.
  sanar:
    `<path d="M26 12 L38 12 L38 26 L52 26 L52 38 L38 38 L38 52 L26 52 L26 38 ` +
    `L12 38 L12 26 L26 26 Z" fill="${TINTA.verde}"/>`
};

/**
 * El icono de una carta, como SVG en línea.
 *
 * @param {string} id el id de la carta
 * @param {object} [opt]
 * @param {number} [opt.lado] alto y ancho en píxeles. Sin esto, escala al contenedor
 * @returns {string} el SVG entero, o el marco vacío si la carta no tiene forma
 */
export function icono(id, opt = {}) {
  const forma = FORMAS[id] ?? '';
  const medida = opt.lado ? ` width="${opt.lado}" height="${opt.lado}"` : '';
  return (
    `<svg viewBox="0 0 ${LADO} ${LADO}"${medida} class="icono-carta" aria-hidden="true">` +
    // El fondo y el marco, iguales para las veintitrés. La familia es esto.
    `<rect x="2" y="2" width="${LADO - 4}" height="${LADO - 4}" rx="7" ` +
    `fill="${TINTA.fondo}" stroke="${TINTA.marco}" stroke-width="4"/>` +
    forma +
    '</svg>'
  );
}

/** ¿Están las veintitrés? Lo usa la prueba, y por eso vive acá y no ahí. */
export function faltantes() {
  return CARTAS.filter((c) => !FORMAS[c.id]).map((c) => c.id);
}
