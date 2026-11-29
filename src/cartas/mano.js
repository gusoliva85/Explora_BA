import { EJE } from './catalogo.js';

/**
 * ===========================================================================
 * LA MANO — qué tres cartas salen en un control (19B.9, D-44, D-48)
 * ===========================================================================
 * Tres cartas, se elige una. Eso lo pidió la especificación. Lo que esta
 * tarea decide es **cuáles tres**, y no es un detalle de reparto: es lo que
 * convierte el control en una decisión o en un trámite.
 *
 * ---------------------------------------------------------------------------
 * POR QUE NO ALCANZA CON SACAR TRES AL AZAR
 * ---------------------------------------------------------------------------
 * Con quince cartas en el mazo y siete controles en toda la partida (D-46),
 * un sorteo plano hace dos cosas malas, y las dos están medidas en el plan:
 *
 * **1. Tres cartas del mismo eje no son una decisión.** Si salen *Mejora de
 * Ataque*, su *Premium* y *Ataque crítico*, el jugador no elige una
 * estrategia: elige el número más grande. El eje de una carta —conteo,
 * daño, ritmo, aguante, caos— es exactamente la pregunta que la mano le
 * hace al jugador, y una mano que hace tres veces la misma pregunta no
 * pregunta nada.
 *
 * **2. Una carta de daño al principio no se nota, y eso ya está medido**
 * (D-44). El daño es aditivo sobre la base y **se multiplica por la cantidad
 * de proyectiles**: con un solo proyectil, el +30 % del Premium regala 7,5
 * de daño por ráfaga; con ocho, regala 60. No es que la carta esté mal: es
 * que en el primer control no hay nada que multiplicar. Un jugador que toma
 * la carta más fuerte del mazo y no siente nada aprende lo contrario de lo
 * que el sistema quiere enseñarle.
 *
 * Por eso las dos reglas son:
 *
 *   (a) las tres cartas de una mano salen de **tres ejes distintos**;
 *   (b) las tres del **primer** control salen del eje del **conteo**.
 *
 * ---------------------------------------------------------------------------
 * Y UNA TERCERA, QUE ES LA QUE HAY QUE MIRAR JUGANDO
 * ---------------------------------------------------------------------------
 * El eje **aguante** —*Sanar*, *Aumentar HP*, *Sed de sangre*— pesa más
 * cuando a Gus le falta vida. El motivo está en D-31: el daño es permanente
 * y no se regenera, así que llegar con 20 de 120 al cuarto control no es un
 * mal rato, es una partida ya perdida que todavía no terminó.
 *
 * La decisión que Gus describió —*sacrificar ataque por curación*— sólo
 * existe si la curación **está sobre la mesa** en el momento en que duele.
 * Con sorteo plano, estar herido y que no salga nada de aguante es lo más
 * probable, y entonces la decisión no la toma el jugador: la toma el azar.
 *
 * Esto **no garantiza** la carta: le sube el peso. Que el número sea 3 y no
 * 2 ni 6 es lo único de este archivo que se ajusta jugando.
 *
 * ---------------------------------------------------------------------------
 * ES LOGICA PURA, Y RECIBE EL AZAR DE AFUERA
 * ---------------------------------------------------------------------------
 * No conoce a `Modificadores`, ni al HUD, ni a la esclusa: recibe la lista
 * de cartas que todavía pueden salir y un generador con semilla. Con la
 * misma semilla, la misma mano, siempre — que es la única forma de poder
 * discutir un reparto que salió mal en vez de acordarse de él.
 */

/** Tres cartas por control, y se elige una. Textual de la especificación. */
export const CARTAS_POR_MANO = 3;

/**
 * Por debajo de esta fracción de vida, el eje `aguante` pesa más.
 *
 * 0,4 sobre 120 son 48, o sea **cinco mordidas de las doce que matan**
 * (D-31). Antes de eso, ofrecer curación insistentemente le quitaría al
 * jugador cartas de ataque que sí puede aprovechar; después, es tarde.
 */
export const VIDA_BAJA = 0.4;

/**
 * Cuánto más pesa `aguante` con poca vida.
 *
 * Tres veces, no diez: tiene que **aparecer seguido**, no ser la única cosa
 * que aparece. Si la mano de un jugador herido fuera siempre curación, el
 * juego estaría tomando la decisión por él, que es el error opuesto y es
 * peor porque no se ve.
 */
export const PESO_AGUANTE_HERIDO = 3;

/**
 * Elige un elemento de `items` con pesos, y lo saca de la lista.
 *
 * Saca en vez de marcar porque todos los sorteos de este archivo son **sin
 * reposición**: tres ejes distintos, y una sola carta por eje.
 *
 * @param {Array} items se modifica: el elegido se quita
 * @param {(item:any) => number} peso
 * @param {Function} rng
 */
function sacarPonderado(items, peso, rng) {
  if (items.length === 0) return undefined;
  const pesos = items.map(peso);
  const total = pesos.reduce((a, b) => a + b, 0);
  if (total <= 0) return items.splice(Math.floor(rng() * items.length), 1)[0];

  let r = rng() * total;
  for (let i = 0; i < items.length; i++) {
    r -= pesos[i];
    // `<= 0` y no `< 0`: con un solo item de peso 1 y `rng()` devolviendo
    // casi 1, un `<` dejaria el bucle sin elegir nada y devolveria undefined.
    if (r <= 0) return items.splice(i, 1)[0];
  }
  return items.pop();
}

/** Agrupa cartas por eje. @returns {Map<string, object[]>} */
function porEje(cartas) {
  const grupos = new Map();
  for (const c of cartas) {
    if (!grupos.has(c.eje)) grupos.set(c.eje, []);
    grupos.get(c.eje).push(c);
  }
  return grupos;
}

/**
 * Las tres cartas de un control.
 *
 * @param {object[]} disponibles las que todavía pueden salir (`Modificadores.disponibles`)
 * @param {Function} rng generador con semilla de `core/rng.js`
 * @param {object} [opt]
 * @param {boolean} [opt.primera] si es el primer control de la partida (regla b)
 * @param {number} [opt.vidaFraccion] vida actual / vida máxima, de 0 a 1
 * @param {number} [opt.cuantas] cuántas cartas pedir. Sólo para probar
 * @returns {object[]} de 0 a 3 cartas. **Menos de tres sólo si el mazo no da**
 */
export function sortearMano(disponibles, rng, opt = {}) {
  const { primera = false, vidaFraccion = 1, cuantas = CARTAS_POR_MANO } = opt;
  const mano = [];
  const pozo = [...disponibles];

  /*
   * REGLA (b): el primer control es TODO conteo.
   *
   * Y la cuenta cierra sin forzar nada: el eje del conteo tiene
   * exactamente tres cartas para Guerrero —disparo múltiple, tiro doble y
   * disparos diagonales—, así que la primera mano es esas tres. Eso es a
   * propósito y no una coincidencia: la primera decisión de la partida es
   * *cómo querés que se multiplique tu disparo*, y las tres respuestas
   * están sobre la mesa.
   *
   * Si el mazo no diera tres —otra clase, otra lista—, se completa con la
   * regla normal. No se repite eje: el conteo ya está usado.
   */
  if (primera) {
    const conteo = pozo.filter((c) => c.eje === EJE.CONTEO);
    while (mano.length < cuantas && conteo.length > 0) {
      const c = sacarPonderado(conteo, () => 1, rng);
      mano.push(c);
      pozo.splice(pozo.indexOf(c), 1);
    }
    if (mano.length >= cuantas) return mano;
  }

  /*
   * REGLA (a): un eje distinto por carta.
   *
   * Se sortea primero EL EJE y después la carta dentro del eje, y el orden
   * importa: sorteando cartas y descartando las de eje repetido, un eje
   * con cinco cartas saldría cinco veces más seguido que uno con una. El
   * eje es la pregunta, y todas las preguntas valen lo mismo.
   */
  const grupos = porEje(pozo);
  // El conteo ya salió entero en la primera mano: no vuelve a pedirse eje.
  for (const c of mano) grupos.delete(c.eje);

  const ejes = [...grupos.keys()];
  const herido = vidaFraccion < VIDA_BAJA;
  const peso = (eje) => (eje === EJE.AGUANTE && herido ? PESO_AGUANTE_HERIDO : 1);

  while (mano.length < cuantas && ejes.length > 0) {
    const eje = sacarPonderado(ejes, peso, rng);
    const cartas = grupos.get(eje);
    mano.push(sacarPonderado(cartas, () => 1, rng));
  }

  /*
   * Y si los ejes se agotaron antes de las tres cartas, se completa con lo
   * que haya aunque repita eje.
   *
   * Pasa al final de una partida larga, con el mazo casi vacío: quedan dos
   * cartas de caos y nada más. **Entre romper la regla (a) y mostrar dos
   * cartas, se rompe la regla:** el jugador no sabe que existe una regla de
   * ejes, pero sí se da cuenta de que la tercera carta falta.
   */
  while (mano.length < cuantas) {
    const resto = pozo.filter((c) => !mano.includes(c));
    if (resto.length === 0) break;
    mano.push(sacarPonderado(resto, () => 1, rng));
  }

  return mano;
}
