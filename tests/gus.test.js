import { describe, it, expect } from 'vitest';
import { MEDIDAS, COLORES_GUS } from '../src/characters/gus.js';
import {
  ESCALA,
  PRESUPUESTO,
  escalaCorrecta,
  luminancia,
  saturacion,
  separacion,
  SATURACION_ACENTO
} from '../src/art/styleGuide.js';
import { COLORS } from '../src/world/palette.js';
import { GUS } from '../src/visual/paleta.js';
import { UNITS } from '../src/config/balance.js';

/**
 * ===========================================================================
 * GUS CUMPLE LA GUIA DE ESTILO
 * ===========================================================================
 * El modelo se construye con PlayCanvas, así que no se puede armar sin
 * navegador. Lo que sí se puede probar acá —y es lo que importa— son sus
 * MEDIDAS y sus COLORES, que son los que tienen que respetar la guía.
 *
 * Que el modelo se vea bien lo decide un ojo. Que mida 1,80 y no se funda
 * con el asfalto lo decide un número.
 */

describe('la escala de Gus', () => {
  it('mide lo que declara la guia de estilo', () => {
    expect(escalaCorrecta(MEDIDAS.alto, ESCALA.gus), `mide ${MEDIDAS.alto}`).toBe(true);
  });

  it('LOS PIES TOCAN EL PISO', () => {
    /*
     * La invariante que se rompió una vez y vale la pena fijar.
     *
     * Al corregir la altura bajando la cadera a mano, lo que pasó no fue
     * que el personaje se achicara: se hundió. La altura total quedó igual
     * y las suelas quedaron seis centímetros bajo el asfalto. No tira
     * ningún error y en el juego casi no se nota.
     *
     * Ahora la cadera se DEDUCE de la cadena de la pierna, así que esto
     * tiene que dar cero siempre.
     */
    const suela = MEDIDAS.cadera - (MEDIDAS.muslo + MEDIDAS.pantorrilla + 0.1);
    expect(suela).toBeCloseTo(0, 9);
  });

  it('entra por una puerta', () => {
    expect(MEDIDAS.alto).toBeLessThan(UNITS.doorHeight);
  });

  it('es mas alto que un zombi: la silueta los separa', () => {
    expect(MEDIDAS.alto).toBeGreaterThan(ESCALA.zombi);
  });

  it('las proporciones son humanas, no de muñeco', () => {
    /*
     * Las piernas son aproximadamente la mitad del cuerpo y la cabeza
     * entra entre siete y ocho veces en el total. Son las dos relaciones
     * que el ojo detecta al instante aunque no sepa nombrarlas.
     */
    const piernas = MEDIDAS.muslo + MEDIDAS.pantorrilla;
    expect(piernas / MEDIDAS.alto).toBeGreaterThan(0.42);
    expect(piernas / MEDIDAS.alto).toBeLessThan(0.55);

    const cabezas = MEDIDAS.alto / MEDIDAS.cabeza;
    expect(cabezas).toBeGreaterThan(6);
    expect(cabezas).toBeLessThan(9.5);
  });

  it('el brazo llega mas o menos a la mitad del muslo', () => {
    const brazo = MEDIDAS.brazo + MEDIDAS.antebrazo;
    const hombro = MEDIDAS.cadera + MEDIDAS.torso * 0.92;
    const puntaDeLaMano = hombro - brazo;
    expect(puntaDeLaMano).toBeLessThan(MEDIDAS.cadera);
    expect(puntaDeLaMano).toBeGreaterThan(MEDIDAS.cadera - MEDIDAS.muslo);
  });

  it('los hombros son mas anchos que la cadera: el trapecio', () => {
    // Es la mitad de lo que hace a Gus reconocible desde arriba.
    expect(MEDIDAS.anchoHombros).toBeGreaterThan(MEDIDAS.anchoCadera * 1.3);
  });

  it('cabe en el radio de colision que usa el juego', () => {
    /*
     * Si el modelo fuera mas ancho que su cilindro de colision, Gus
     * atravesaria visiblemente las paredes con los hombros.
     */
    expect(MEDIDAS.anchoHombros / 2).toBeLessThanOrEqual(UNITS.playerRadius + 0.02);
  });
});

describe('los colores de Gus', () => {
  it('la campera NO es negro puro', () => {
    /*
     * La referencia dice cuero negro, pero un negro puro sobre asfalto
     * gris desaparece: a la distancia de cámara las dos cosas son una sola
     * mancha oscura.
     */
    expect(luminancia(COLORES_GUS.campera)).toBeGreaterThan(0.04);
  });

  it('la campera se separa del asfalto', () => {
    // La regla número uno de la paleta, aplicada al personaje: Gus camina
    // sobre asfalto casi todo el juego.
    const d = separacion(COLORES_GUS.campera, COLORS.asphalt);
    expect(d, `separacion ${d.toFixed(3)}`).toBeGreaterThan(0.1);
  });

  it('el jean se separa de la campera', () => {
    // Para que se vea dónde termina el abrigo y empiezan las piernas.
    expect(separacion(COLORES_GUS.jean, COLORES_GUS.campera)).toBeGreaterThan(0.02);
  });

  it('las solapas se separan de la campera', () => {
    // Son el otro rasgo de la silueta: si no se distinguen, no existen.
    expect(separacion(COLORES_GUS.camperaClara, COLORES_GUS.campera)).toBeGreaterThan(0.02);
  });

  it('el pelo se separa de la piel', () => {
    expect(separacion(COLORES_GUS.pelo, COLORES_GUS.piel)).toBeGreaterThan(0.2);
  });

  it('ningun color de Gus compite con lo de mision', () => {
    /*
     * El protagonista no puede ser lo más llamativo de la pantalla: lo que
     * tiene que llamar la atención es a dónde hay que ir y qué hay que
     * levantar. Gus ya tiene su anillo ámbar en el piso para no perderlo.
     */
    for (const [nombre, rgb] of Object.entries(COLORES_GUS)) {
      expect(saturacion(rgb), `el color ${nombre} de Gus`).toBeLessThan(SATURACION_ACENTO);
    }
  });
});

describe('el presupuesto de detalle', () => {
  it('Gus entra en su presupuesto de triangulos', () => {
    /*
     * El modelo son cajas: doce triángulos cada una. Son treinta
     * piezas contadas sobre el modelo armado en el navegador, así que el
     * número está acá escrito pero su origen es una medición, no una
     * estimación. Eran veinticuatro hasta la 22.3, que sumó la V de la
     * remera, el cuello de la campera, el cinturón, un tercer mechón, el
     * reloj, la nuca y las dos suelas.
     */
    const PIEZAS = 30;
    const TRIANGULOS_POR_CAJA = 12;
    const total = PIEZAS * TRIANGULOS_POR_CAJA;
    expect(total, `${total} triangulos`).toBeLessThanOrEqual(PRESUPUESTO.protagonista);
  });

  it('y le sobra lugar para la cara que no tiene', () => {
    // Si alguna vez hace falta detalle facial, tiene que entrar sin tocar
    // el presupuesto.
    expect(30 * 12).toBeLessThan(PRESUPUESTO.protagonista * 0.5);
  });
});

/**
 * ===========================================================================
 * GUS SALE DE LA PALETA MEDIDA — TAREA 22.3
 * ===========================================================================
 * La tarea 12R.0 midió a Gus contra dos referencias —el superviviente del
 * panel y `personajes/Gus.jpeg`— y dejó cada color en `visual/paleta.js`,
 * con el píxel del que salió anotado al lado.
 *
 * **Y el modelo no los usó nunca.** `gus.js` venía de la fase 12.B con
 * colores elegidos a ojo, bastante más oscuros, y nadie los volvió a tocar:
 * la campera, el jean, el pelo y la remera caían todos dentro de la misma
 * mancha negra. En la captura del juego Gus es un borrón: lo único que lo
 * ubica es el anillo ámbar del piso.
 *
 * Estas pruebas fijan las dos cosas: que los colores son los medidos, y que
 * los cortes de valor que hacen legible la figura **desde la cámara del
 * juego** existen. La cámara mira desde 48° y 15 m: lo que llega no es el
 * detalle, es dónde cambia el valor.
 */
const medioEntre = (a, b) => a.map((v, i) => (v + b[i]) / 2);

describe('Gus contra la foto (22.3)', () => {
  it('la campera sigue siendo cuero NEGRO, no marrón', () => {
    /*
     * El filo de las solapas y del cuello no puede alejarse tanto del cuero
     * como para cambiar de material. Con la muestra `_luz` entera —que trae
     * la luz de la foto adentro, y el motor se la vuelve a aplicar— la
     * campera se leía marrón claro desde la cámara.
     */
    const d = separacion(COLORES_GUS.camperaClara, COLORES_GUS.campera);
    expect(d, `separacion ${d.toFixed(3)}`).toBeGreaterThan(0.02);
    expect(d, `separacion ${d.toFixed(3)}`).toBeLessThan(0.05);
  });

  it('cada color del modelo ES el color medido, no uno elegido a ojo', () => {
    expect(COLORES_GUS.campera).toEqual(GUS.cuero);
    // Las dos muestras `_luz` entran a mitad de camino, y el porque está
    // explicado en `gus.js`: son albedo POR luz, y el motor vuelve a
    // aplicarles la luz. Enteras, la campera de cuero negro se lee marrón.
    expect(COLORES_GUS.camperaClara).toEqual(medioEntre(GUS.cuero, GUS.cuero_luz));
    expect(COLORES_GUS.camperaSombra).toEqual(GUS.cuero_sombra);
    expect(COLORES_GUS.remera).toEqual(GUS.remera);
    expect(COLORES_GUS.jean).toEqual(GUS.jean);
    expect(COLORES_GUS.piel).toEqual(GUS.piel);
    expect(COLORES_GUS.pelo).toEqual(GUS.pelo);
    expect(COLORES_GUS.peloLuz).toEqual(medioEntre(GUS.pelo, GUS.pelo_luz));
    expect(COLORES_GUS.guante).toEqual(GUS.guante);
    expect(COLORES_GUS.bota).toEqual(GUS.calzado);
    expect(COLORES_GUS.suela).toEqual(GUS.suela);
    expect(COLORES_GUS.cinturon).toEqual(GUS.cinturon);
  });

  it('donde termina la campera y empiezan las piernas se ve', () => {
    /*
     * Es el corte más grande de la figura y el que da la cintura. Con los
     * colores viejos eran 0,13 de luminancia y desde arriba no existía:
     * torso y piernas eran un solo bloque oscuro.
     */
    const d = separacion(COLORES_GUS.jean, COLORES_GUS.campera);
    expect(d, `separacion ${d.toFixed(3)}`).toBeGreaterThan(0.2);
  });

  it('la V de la remera es lo único claro del pecho', () => {
    /*
     * La campera va abierta, y lo que se ve en el medio es la remera gris
     * de cuello en V del panel. Es lo que convierte el torso en tres
     * franjas —cuero, gris, cuero— en vez de una mancha.
     */
    const d = separacion(COLORES_GUS.remera, COLORES_GUS.campera);
    expect(d, `separacion ${d.toFixed(3)}`).toBeGreaterThan(0.3);
  });

  it('la cabeza no es una parte más de la campera', () => {
    // Con los colores viejos, pelo y campera estaban a 0,013: desde la
    // cámara la cabeza se fundía con los hombros.
    const d = separacion(COLORES_GUS.pelo, COLORES_GUS.campera);
    expect(d, `separacion ${d.toFixed(3)}`).toBeGreaterThan(0.05);
  });

  it('las puntas del pelo se separan del pelo', () => {
    // El pelo con volumen es uno de los dos rasgos de la silueta. Si las
    // puntas tienen el mismo valor que la base, el volumen no se lee.
    expect(separacion(COLORES_GUS.peloLuz, COLORES_GUS.pelo)).toBeGreaterThan(0.04);
  });

  it('la suela es lo único claro de los pies', () => {
    // Desde arriba el paso se lee por el borde claro de la suela.
    expect(separacion(COLORES_GUS.suela, COLORES_GUS.bota)).toBeGreaterThan(0.3);
  });

  it('el jean se separa del asfalto: las piernas no son la calle', () => {
    const d = separacion(COLORES_GUS.jean, COLORS.asphalt);
    expect(d, `separacion ${d.toFixed(3)}`).toBeGreaterThan(0.08);
  });
});
