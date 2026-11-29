/**
 * ===========================================================================
 * EL CAUDAL — los zombis de una cuadra entran de a uno (19D.1, D-51)
 * ===========================================================================
 * Lo pidió Gus el 28/11, y lo pidió como una mecánica y no como un ajuste:
 *
 * > *"que no aparezcan todos al mismo tiempo, sino que vayan apareciendo
 * > cada X cantidad de segundos, así si uno no los elimina rápido se van
 * > acumulando, y si los va eliminando se va poniendo al día y tiene más
 * > chance de sobrevivir."*
 *
 * ---------------------------------------------------------------------------
 * ES UNA COLA, Y ESO LE DA AL JUGADOR ALGO QUE HOY NO TIENE
 * ---------------------------------------------------------------------------
 * La cuadra tiene un caudal de entrada fijo —un zombi cada tantos
 * segundos— y el jugador tiene un caudal de salida que depende de su
 * puntería, de dónde se para y de las cartas que tomó. Si mata más rápido de
 * lo que entran, la cuadra se despeja y la puerta abre; si mata más lento, se
 * le juntan encima.
 *
 * Lo que eso agrega es **la posibilidad de remontar.** Hasta hoy los
 * dieciséis de un tramo estaban ahí desde el principio, así que una cuadra
 * mal empezada se peleaba mal hasta el final: no había forma de ponerse al
 * día porque no había nada que se pusiera al día. Con una cola, aflojar un
 * segundo se paga y recuperarse es posible — y ésa es exactamente la
 * diferencia entre *difícil* e *injusto*.
 *
 * ---------------------------------------------------------------------------
 * LA PUERTA NO SE ENTERA, Y ESO YA ESTABA BIEN
 * ---------------------------------------------------------------------------
 * Un zombi que todavía no entró **cuenta como vivo** para la esclusa: eso lo
 * decidió la 19A.0 y acá se cobra solo. La puerta no abre porque la cola se
 * vació: abre cuando no queda ninguno ni en la calle ni en la cola. Si
 * contara sólo los que están en pantalla, la cadencia abriría la puerta en el
 * primer hueco.
 *
 * ---------------------------------------------------------------------------
 * POR QUE ESTO ES UN ARCHIVO Y NO DOS LINEAS EN EL GESTOR
 * ---------------------------------------------------------------------------
 * Porque el número que importa —los segundos entre entradas— **es la perilla
 * principal del juego nuevo**, y hay que poder razonarlo con una cuenta antes
 * de ir al teléfono:
 *
 *   con 1,6 s por muerte (D-31) y un zombi cada 2 s, el jugador gana 0,4 s
 *   por muerte y una cuadra de diez dura unos veinte segundos;
 *   con un zombi cada 1,2 s, **nunca se pone al día.**
 *
 * Eso es una propiedad del caudal y no del gestor de zombis, y se prueba con
 * números.
 */

export class Caudal {
  /**
   * @param {number} segundos entre dos entradas
   */
  constructor(segundos) {
    this.segundos = segundos;
    /** Lo que falta para que pueda entrar el próximo. */
    this.espera = 0;
  }

  /**
   * Arranca abierto: el primero entra enseguida.
   *
   * Es deliberado. Si la cuadra arrancara esperando, el jugador cruzaría los
   * primeros metros de cada tramo sin nada enfrente, y eso se lee como que el
   * juego todavía no empezó.
   */
  reiniciar() {
    this.espera = 0;
  }

  update(dt) {
    if (this.espera > 0) this.espera -= dt;
  }

  /** ¿Puede entrar uno ahora? */
  get abierto() {
    return this.espera <= 0;
  }

  /** Entró uno: a esperar de nuevo. */
  consumir() {
    this.espera = this.segundos;
  }

  /**
   * Cuánto tarda en entrar una cuadra entera, en segundos.
   *
   * No lo usa el juego: lo usan las pruebas y el diagnóstico. Está acá para
   * que el número de la cadencia se pueda discutir en segundos de partida,
   * que es la unidad en la que Gus lo va a sentir, y no en "cada cuántos
   * cuadros entra uno".
   */
  tiempoDe(cuantos) {
    return Math.max(0, cuantos - 1) * this.segundos;
  }
}

/**
 * ¿Está este punto lejos de todos los de la lista? (D-52)
 *
 * ---------------------------------------------------------------------------
 * POR QUE HACIA FALTA: DIEZ ZOMBIS POR EL MISMO AGUJERO
 * ---------------------------------------------------------------------------
 * Gus: *"en la fase 1 salen como 10 zombis del mismo lugar, y la gracia es
 * que salgan de forma aleatoria."*
 *
 * Y pasaba por una razón que no es azar. Desde la 19C.6 una emboscada busca
 * un lugar **cerca, adelante y tapado**: las tres a la vez son tan exigentes
 * que en una cuadra concreta suele haber **un solo punto que las cumpla** —el
 * mismo auto, el mismo zaguán—. El sorteo elegía ese punto una y otra vez,
 * porque era el único que pasaba el filtro.
 *
 * La regla que faltaba: **dos emboscadas seguidas no salen del mismo lado.**
 * Se recuerdan las últimas y se pide separación. Y se recuerdan pocas a
 * propósito: con muchas, la cuadra se queda sin lugares válidos y el que
 * paga es el jugador, esperando a un zombi que no puede entrar.
 *
 * @param {number} x
 * @param {number} z
 * @param {Array<{x:number,z:number}>} lugares
 * @param {number} minimo metros
 */
export function lejosDeTodos(x, z, lugares, minimo) {
  for (const l of lugares) {
    if (Math.hypot(x - l.x, z - l.z) < minimo) return false;
  }
  return true;
}

/**
 * Agrega un lugar a la memoria de los últimos, descartando el más viejo.
 *
 * Devuelve una lista nueva en vez de modificar la que recibe: es lo que
 * permite probarla sin montar un gestor de zombis.
 *
 * @param {Array<{x:number,z:number}>} lugares
 * @param {{x:number,z:number}} nuevo
 * @param {number} cuantos cuántos recordar
 */
export function recordarLugar(lugares, nuevo, cuantos) {
  const salida = [...lugares, { x: nuevo.x, z: nuevo.z }];
  while (salida.length > cuantos) salida.shift();
  return salida;
}
