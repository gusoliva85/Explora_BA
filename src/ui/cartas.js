import { icono } from '../cartas/iconos.js';

/**
 * ===========================================================================
 * LA PANTALLA DE LAS TRES CARTAS (19B.5, 19B.2)
 * ===========================================================================
 * Tres cartas en vertical, se toca una, el juego sigue.
 *
 * ---------------------------------------------------------------------------
 * EN VERTICAL, Y NO EN TRES COLUMNAS
 * ---------------------------------------------------------------------------
 * Tres columnas es lo que hace cualquier juego de cartas, y en un teléfono
 * en vertical es lo peor: cada carta queda de poco más de cien píxeles de
 * ancho, así que el texto —que es lo que explica qué hace la carta— entra en
 * cinco renglones de cuatro palabras o no entra.
 *
 * Apiladas, cada carta cruza la pantalla entera: el icono a la izquierda, el
 * nombre y la descripción a la derecha, en dos renglones. Y el pulgar
 * alcanza las tres sin recolocar la mano, que es el criterio de salida de la
 * fase: *"las tres cartas se leen y se eligen con un pulgar"*.
 *
 * ---------------------------------------------------------------------------
 * NO HAY BOTON DE CONFIRMAR
 * ---------------------------------------------------------------------------
 * Tocar la carta la toma. Un segundo paso —elegir y después confirmar— es
 * un toque más en el único momento de la partida en que el juego está
 * detenido con zombis del otro lado de la puerta, y no protege de nada: lo
 * que se elige no se puede deshacer igual.
 *
 * Lo que sí hay es un instante de confirmación **visual**: la carta elegida
 * se marca y recién después la pantalla se va. Sin eso, el juego se reanuda
 * tan rápido que el jugador no alcanza a ver qué tomó.
 *
 * ---------------------------------------------------------------------------
 * ES DOM, COMO TODO EL HUD (D-13)
 * ---------------------------------------------------------------------------
 * Y no conoce a `Modificadores` ni al sorteo: recibe tres cartas y avisa
 * cuál se eligió. Quien las sortea y quien las aplica es `main`.
 */

/** Cuánto se queda en pantalla la carta elegida antes de seguir, en ms. */
const CONFIRMACION_MS = 420;

export class PantallaDeCartas {
  /**
   * @param {object} [opt]
   * @param {Document} [opt.doc] para poder probarla sin navegador
   */
  constructor(opt = {}) {
    const doc = opt.doc ?? document;
    this.doc = doc;
    this.seccion = doc.getElementById('screen-cartas');
    this.lista = doc.getElementById('cartas-lista');
    this.titulo = doc.getElementById('cartas-titulo');
    /** @type {((id:string) => void)|null} */
    this.alElegir = null;
    this.cartas = [];
    this.eligiendo = false;

    /*
     * El teclado existe para probar en la PC, no para el juego.
     *
     * 1, 2 y 3 eligen. En el teléfono no hay teclado y no hace falta: lo
     * que manda es el toque. Pero probar una pantalla de cartas tocando un
     * mouse tres veces por control, siete controles por partida, es lo que
     * hace que uno deje de probarla.
     */
    this._teclas = (e) => {
      if (!this.visible || this.eligiendo) return;
      const n = Number(e.key);
      if (!Number.isInteger(n) || n < 1 || n > this.cartas.length) return;
      this.#elegir(this.cartas[n - 1].id);
    };
    doc.addEventListener('keydown', this._teclas);
  }

  get visible() {
    return !!this.seccion && !this.seccion.classList.contains('hidden');
  }

  /**
   * Muestra las cartas.
   *
   * @param {object[]} cartas las que salieron del sorteo
   * @param {object} [datos]
   * @param {number} [datos.control] el número de control, para el título
   * @param {(id:string) => void} [datos.alElegir]
   */
  mostrar(cartas, datos = {}) {
    if (!this.seccion) return;
    this.cartas = cartas;
    this.alElegir = datos.alElegir ?? null;
    this.eligiendo = false;

    if (this.titulo) {
      this.titulo.textContent = datos.control
        ? `CONTROL ${datos.control} — ELEGÍ UNA`
        : 'ELEGÍ UNA';
    }

    this.lista.replaceChildren();
    cartas.forEach((carta, i) => {
      this.lista.append(this.#armarCarta(carta, i));
    });

    this.seccion.classList.remove('hidden');
  }

  ocultar() {
    this.seccion?.classList.add('hidden');
    this.lista?.replaceChildren();
    this.cartas = [];
  }

  /** Una carta: icono, nombre y la descripción que escribió Gus. */
  #armarCarta(carta, i) {
    const doc = this.doc;
    const btn = doc.createElement('button');
    btn.className = 'carta';
    btn.type = 'button';
    btn.dataset.carta = carta.id;
    btn.dataset.eje = carta.eje;

    const fig = doc.createElement('span');
    fig.className = 'carta-icono';
    /*
     * El icono entra por `innerHTML`, y es la única cosa de toda la
     * interfaz que lo hace. Se puede porque **el SVG lo genera el juego**
     * desde un id del catálogo: no hay ni un carácter de dato externo
     * adentro. El nombre y el texto, que sí son contenido, van por
     * `textContent` como en el resto del HUD.
     */
    fig.innerHTML = icono(carta.id);

    const cuerpo = doc.createElement('span');
    cuerpo.className = 'carta-cuerpo';

    const nombre = doc.createElement('b');
    nombre.className = 'carta-nombre';
    nombre.textContent = carta.nombre;

    const texto = doc.createElement('span');
    texto.className = 'carta-texto';
    texto.textContent = carta.texto;

    cuerpo.append(nombre, texto);

    // El número sirve para el teclado y, en el teléfono, para contar que
    // son tres sin leerlas.
    const num = doc.createElement('span');
    num.className = 'carta-num';
    num.textContent = String(i + 1);

    btn.append(num, fig, cuerpo);
    btn.addEventListener('click', () => this.#elegir(carta.id));
    return btn;
  }

  #elegir(id) {
    // Dos toques rápidos sobre dos cartas distintas tomarían las dos. Es el
    // tipo de error que no aparece probando a mano y sí con un pulgar
    // apurado después de una pelea.
    if (this.eligiendo) return;
    this.eligiendo = true;

    const btn = this.lista.querySelector(`[data-carta="${id}"]`);
    btn?.classList.add('elegida');
    for (const otro of this.lista.querySelectorAll('.carta')) {
      if (otro !== btn) otro.classList.add('descartada');
    }

    const seguir = () => {
      this.ocultar();
      this.alElegir?.(id);
    };
    // En una prueba sin temporizadores reales, `setTimeout` igual corre:
    // lo que no se puede es esperarlo sin avanzar el reloj, y por eso
    // `elegir()` está expuesto abajo.
    setTimeout(seguir, CONFIRMACION_MS);
  }

  /** Elegir desde afuera. Lo usan las pruebas y el diagnóstico. */
  elegir(id) {
    this.#elegir(id);
  }

  destruir() {
    this.doc.removeEventListener('keydown', this._teclas);
  }
}
