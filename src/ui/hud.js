import { State } from '../core/gameState.js';
import { EV } from '../core/events.js';
import { PLAYER } from '../config/balance.js';
import { device } from '../core/device.js';
import { icono } from '../cartas/iconos.js';

/**
 * Cuantos iconos de carta entran en la fila de arriba (19B.7).
 *
 * Cinco, y despues un "+2". Con siete controles pueden llegar a ser siete,
 * y siete iconos al lado del objetivo y de la brujula empujan la fila a dos
 * renglones — que es exactamente lo que la 19C.2 vino a arreglar.
 */
const VISIBLES_EN_FILA = 5;

/**
 * Interfaz en DOM sobre el canvas.
 *
 * El HUD no conoce al jugador ni a la mision: escucha eventos del bus y
 * muestra pantallas segun el estado. Eso permite rediseñar la interfaz sin
 * tocar una linea de logica de juego.
 */
export class Hud {
  /**
   * @param {import('../core/events.js').EventBus} bus
   * @param {import('../core/gameState.js').GameStateMachine} state
   */

  constructor(bus, state) {
    this.bus = bus;
    this.state = state;

    this.el = {
      screens: {
        [State.BOOT]: document.getElementById('screen-boot'),
        [State.MENU]: document.getElementById('screen-boot'),
        [State.LOADING]: document.getElementById('screen-loading'),
        [State.PAUSED]: document.getElementById('screen-paused'),
        // La pantalla de cartas la muestra y la oculta `PantallaDeCartas`,
        // que es quien sabe que cartas hay. Por eso NO esta en este mapa:
        // si estuviera, el HUD la mostraria vacia al entrar al estado.
        [State.MISSION_COMPLETE]: document.getElementById('screen-complete'),
        [State.GAME_OVER]: document.getElementById('screen-gameover')
      },
      hud: document.getElementById('screen-hud'),
      healthFill: document.getElementById('health-fill'),
      healthText: document.getElementById('health-text'),
      objective: document.getElementById('objective'),
      joystick: document.getElementById('joystick'),
      joystickKnob: document.getElementById('joystick-knob'),
      completeDetail: document.getElementById('complete-detail'),
      gameoverDetail: document.getElementById('gameover-detail'),
      marcadorWin: document.getElementById('marcador-win'),
      marcadorLose: document.getElementById('marcador-lose'),
      record: document.getElementById('record'),
      loadingBar: document.getElementById('loading-bar'),
      bar: document.querySelector('.bar-health'),
      brujula: document.getElementById('brujula'),
      brujulaFlecha: document.getElementById('brujula-flecha'),
      brujulaTexto: document.getElementById('brujula-texto'),
      brujulaCalle: document.getElementById('brujula-calle'),
      esclusa: document.getElementById('esclusa'),
      esclusaCuantos: document.getElementById('esclusa-cuantos'),
      llevadas: document.getElementById('llevadas'),
      dano: document.getElementById('dano')
      /*
       * Habia un `btnAttack` y se fue en la 16.8. Lo leia `setArma()`, para
       * cambiarle el texto entre ATACAR y DISPARAR segun el arma equipada.
       * `setArma()` se borro en la 16.4 y la referencia quedo: tres meses
       * de `document.getElementById` a un boton que el HUD ya no toca.
       */
    };

    // Si el dispositivo cambia de modo (girar, conectar un mouse, forzarlo
    // para probar), el HUD se redibuja sin recargar la pagina.
    device.onChange(() => {
      this.#showForState(this.state.current);
      this.#checkOrientation();
    });

    bus.on(EV.STATE_CHANGED, ({ to }) => this.#showForState(to));
    /*
     * El techo viaja en el evento (19B.12). El HUD no conoce al jugador —no
     * puede preguntarselo— y con *Aumentar HP* el maximo ya no esta en la
     * tabla de balance. Quien emite el daño es quien sabe cual es.
     */
    bus.on(EV.PLAYER_DAMAGED, ({ health, maxHealth }) => {
      this.setHealth(health, maxHealth);
      this.destelloDano();
    });
    bus.on(EV.PLAYER_HEALED, ({ health, maxHealth }) => this.setHealth(health, maxHealth));
    bus.on(EV.OBJECTIVE_CHANGED, ({ text }) => this.setObjective(text));
    bus.on(EV.CHECKPOINT_REACHED, ({ label }) => this.flash(label));
    /*
     * El subtitulo de la victoria NO repite el tiempo: el marcador ya lo
     * dice, mas grande y acompañado del resto. Repetirlo obligaba a tener
     * dos relojes, y los dos relojes terminaron mostrando numeros
     * distintos en la misma pantalla.
     *
     * Lo que dice es a donde se llego, que es lo unico que el marcador no
     * cuenta y lo que cierra la mision como historia.
     */
    bus.on(EV.MISSION_COMPLETE, () => {
      this.el.completeDetail.textContent = 'Llegaste a Billinghurst 240.';
    });

    addEventListener('resize', () => this.#checkOrientation());
    this.#checkOrientation();
  }

  #showForState(state) {
    for (const s of new Set(Object.values(this.el.screens))) s.classList.add('hidden');
    const screen = this.el.screens[state];
    if (screen) screen.classList.remove('hidden');

    // El HUD se mantiene visible detras de pausa y resultados: ver la vida
    // con la que terminaste es informacion util.
    /*
     * El HUD se queda visible detras de las cartas, y eso importa: la
     * decision de tomar `Sanar` en vez de una de daño se toma mirando la
     * barra de vida. Sin el HUD, el jugador tendria que acordarse de con
     * cuanta vida llego.
     */
    const showHud = [
      State.PLAYING, State.PAUSED, State.CARTAS,
      State.MISSION_COMPLETE, State.GAME_OVER
    ].includes(state);
    this.el.hud.classList.toggle('hidden', !showHud);
    this.el.joystick.classList.toggle('hidden', !(device.isTouch && state === State.PLAYING));
  }

  /** @deprecated usar `device.isTouch`. Se mantiene por compatibilidad. */
  get isTouch() {
    return device.isTouch;
  }

  /*
   * ---------------------------------------------------------------------
   * ACA HABIA UN `setArma()`, Y SE FUE ENTERO EN LA 16.4
   * ---------------------------------------------------------------------
   * Escribia el nombre del arma en una caja del HUD y cambiaba el texto y
   * el color del boton grande entre ATACAR y DISPARAR.
   *
   * Hasta la 16.2 mostraba tambien el cargador y la reserva, con tres
   * niveles de aviso. El momento interesante era el de "me quedan tres
   * balas", cuando se podia elegir entre tirar o pasar al cuchillo.
   *
   * Se murio en dos pasos, y el segundo enseña mas que el primero. Primero
   * se fue la municion y quedo mostrando solo el nombre; despues se fue el
   * cambio de arma, **y un nombre que no puede cambiar no es informacion**:
   * es una etiqueta que ocupa lugar arriba de la pantalla y que el jugador
   * deja de leer en el primer minuto. Lo mismo con el boton: con un arma
   * sola, siempre dice lo mismo, asi que lo dice el HTML y nadie lo toca.
   */

  /**
   * La barra de vida.
   *
   * -------------------------------------------------------------------------
   * EL MAXIMO ES UN PARAMETRO, Y DESDE LA 19B TIENE QUE SERLO
   * -------------------------------------------------------------------------
   * Leia `PLAYER.maxHealth` directo de la tabla. Con la carta *Aumentar HP*
   * el techo sube a 144 y la tabla sigue diciendo 120: la barra se habria
   * dibujado al 120 % —o sea desbordada y clavada— con la vida llena.
   *
   * Y la barra tiene que mostrar la fraccion, no el numero absoluto, porque
   * es lo que decide si el jugador para a pelear o sigue corriendo.
   *
   * @param {number} value vida actual
   * @param {number} [maximo] el techo de AHORA. Sin esto, el de la tabla
   */
  setHealth(value, maximo = PLAYER.maxHealth) {
    const techo = maximo > 0 ? maximo : PLAYER.maxHealth;
    const pct = Math.max(0, Math.min(100, (value / techo) * 100));
    this.el.healthFill.style.width = `${pct}%`;
    this.el.healthText.textContent = String(Math.ceil(value));

    // Por debajo de un tercio la barra late y el numero se pone rojo. Es
    // informacion: en plena corrida nadie lee un numero chico.
    const critico = pct <= 33;
    this.el.bar?.classList.toggle('critica', critico);
    this.el.healthText.classList.toggle('critico', critico);
  }

  /**
   * Destello rojo al recibir un golpe.
   *
   * Se reinicia la animacion a mano quitando la clase y forzando un
   * reflujo: si llegan dos golpes seguidos, sin esto el segundo no se
   * veria porque la animacion ya estaria corriendo.
   */
  destelloDano() {
    const el = this.el.dano;
    if (!el) return;
    el.classList.remove('activo');
    void el.offsetWidth;
    el.classList.add('activo');
  }

  /**
   * Brujula hacia el objetivo.
   *
   * Con la calle poblada de autos, arboles y barricadas, el marcador del
   * piso deja de verse desde lejos. La flecha resuelve la pregunta que el
   * jugador se hace todo el tiempo: hacia donde sigo.
   *
   * El angulo es RELATIVO a la camara, no absoluto: la flecha tiene que
   * apuntar a donde el jugador ve, no al norte.
   *
   * @param {number} anguloGrados 0 = hacia arriba de la pantalla
   * @param {number} distancia en metros
   * @param {string} [calle] por donde va: lo informativo de D-40 vive aca
   */
  setBrujula(anguloGrados, distancia, calle) {
    if (!this.el.brujulaFlecha) return;
    this.el.brujulaFlecha.style.transform = `rotate(${anguloGrados.toFixed(1)}deg)`;
    this.el.brujulaTexto.textContent = `${Math.round(distancia)} m`;
    if (this.el.brujulaCalle && calle !== undefined) {
      /*
       * El nombre se escribe solo cuando CAMBIA.
       *
       * Escribir en el DOM sesenta veces por segundo para un texto que
       * cambia una vez por cuadra es tirar cuadros a la basura en un
       * telefono, y es el mismo criterio que ya seguia el nombre del arma
       * antes de borrarse.
       */
      const nuevo = calle || '';
      if (this.el.brujulaCalle.textContent !== nuevo) {
        this.el.brujulaCalle.textContent = nuevo;
      }
    }
  }

  /**
   * El cartel de la esclusa (19A.4 y 19A.5, D-37).
   *
   * ---------------------------------------------------------------------------
   * EL CONTADOR NO ES UN ADORNO: SIN EL, "MATA A TODOS" ES UNA BUSQUEDA A
   * CIEGAS
   * ---------------------------------------------------------------------------
   * El jugador tiene que poder saber **si le falta uno o le faltan seis**,
   * porque son dos decisiones distintas: con uno se lo busca, con seis se
   * pelea donde uno esta parado.
   *
   * Y cuenta **vivos**, no bajas. Los power-ups de veneno y fuego de la 19B
   * pueden matar a un zombi lejos y sin que el jugador lo vea: contando
   * bajas, el numero se quedaria atras y la puerta no abriria nunca.
   *
   * @param {boolean} frena si la puerta esta cerrando el paso
   * @param {number} cuantos cuantos zombis quedan vivos en el tramo
   */
  setEsclusa(frena, cuantos) {
    if (!this.el.esclusa) return;
    this.el.esclusa.classList.toggle('hidden', !frena);
    if (!frena) return;
    const texto = String(cuantos);
    // Se escribe solo cuando cambia: en el DOM, sesenta veces por segundo
    // para un numero que cambia cada varios segundos es tirar cuadros.
    if (this.el.esclusaCuantos.textContent !== texto) {
      this.el.esclusaCuantos.textContent = texto;
    }
  }

  /**
   * La fila de lo que se lleva puesto (19B.7).
   *
   * -------------------------------------------------------------------------
   * SOLO ICONOS: SIN NOMBRES Y SIN NUMEROS
   * -------------------------------------------------------------------------
   * La pregunta que esta fila contesta es **"que tengo"**, y se mira de
   * reojo mientras se corre. Un nombre no se lee corriendo y un numero
   * —"+45 % de daño"— contesta otra pregunta, la de cuanto da cada cosa,
   * que es la que ya contesto la pantalla de eleccion cuando el juego
   * estaba detenido.
   *
   * Y hay un tope: con siete controles pueden llegar a ser siete iconos, y
   * siete no entran en la fila de arriba al lado del objetivo y la brujula.
   * Entran cinco y despues un "+2".
   *
   * @param {Array<{id:string, nombre:string}>} cartas en el orden en que se tomaron
   */
  setLlevadas(cartas) {
    const el = this.el.llevadas;
    if (!el) return;

    el.classList.toggle('hidden', cartas.length === 0);
    if (cartas.length === 0) {
      el.replaceChildren();
      return;
    }

    /*
     * Se redibuja sola cuando CAMBIA la lista, igual que el nombre de la
     * calle en la brujula. Esto se llama al tomar una carta, o sea siete
     * veces en toda la partida, pero el HUD ya se equivoco una vez en esto
     * —el nombre del arma escribia en el DOM sesenta veces por segundo— y
     * la firma cuesta una linea.
     */
    const firma = cartas.map((c) => c.id).join('|');
    if (el.dataset.firma === firma) return;
    el.dataset.firma = firma;

    el.replaceChildren();
    const visibles = cartas.slice(0, VISIBLES_EN_FILA);
    for (const c of visibles) {
      const span = document.createElement('span');
      span.className = 'llevada';
      // El SVG lo genera el juego a partir de un id del catalogo: no hay
      // ni un caracter de dato externo adentro. El nombre, que si es
      // contenido, va en el `title` por `textContent` del atributo.
      span.innerHTML = icono(c.id);
      span.title = c.nombre;
      el.append(span);
    }
    if (cartas.length > visibles.length) {
      const mas = document.createElement('span');
      mas.className = 'llevadas-mas';
      mas.textContent = `+${cartas.length - visibles.length}`;
      el.append(mas);
    }
  }

  mostrarBrujula(visible) {
    this.el.brujula?.classList.toggle('hidden', !visible);
  }

  setObjective(text) {
    const el = this.el.objective;
    /*
     * Sin el "Objetivo: " adelante.
     *
     * Son diez caracteres de los que entran, y no informan: la pastilla ya
     * esta ahi arriba y dice una sola cosa. Con la fila en una linea el
     * texto tiene que ceder lugar a la brujula y al contador, y lo primero
     * que cede es lo que no dice nada. Antes se leia "Objetivo: Avanza
     * hast..." y ahora entra la frase entera.
     */
    const nuevo = text;
    if (el.textContent === nuevo) return;
    el.textContent = nuevo;
    // Reinicio de la animacion de entrada, igual que con el daño.
    el.classList.remove('nuevo');
    void el.offsetWidth;
    el.classList.add('nuevo');
  }

  /**
   * Llena el marcador de fin de partida.
   *
   * @param {'win'|'lose'} cual
   * @param {Array<{etiqueta:string, valor:string, principal?:boolean}>} filas
   */
  setMarcador(cual, filas) {
    const dl = cual === 'win' ? this.el.marcadorWin : this.el.marcadorLose;
    if (!dl) return;

    /*
     * Se arma con `textContent` fila por fila y no con una plantilla de
     * HTML. Son pocos elementos y asi ningun texto —el nombre de un
     * objetivo, un motivo de muerte— puede inyectar marcado.
     */
    dl.replaceChildren();
    for (const fila of filas) {
      const dt = document.createElement('dt');
      dt.textContent = fila.etiqueta;
      const dd = document.createElement('dd');
      dd.textContent = fila.valor;
      if (fila.principal) dd.classList.add('principal');
      dl.append(dt, dd);
    }
  }

  /** Muestra u oculta el cartel de record. */
  setRecord(visible) {
    this.el.record?.classList.toggle('hidden', !visible);
  }

  setGameOverReason(text) {
    this.el.gameoverDetail.textContent = text;
  }

  setLoadingProgress(pct) {
    this.el.loadingBar.style.width = `${Math.round(pct * 100)}%`;
  }

  /** Mensaje breve en la linea de objetivo. */
  flash(text, ms = 2200) {
    const prev = this.el.objective.textContent;
    this.el.objective.textContent = text;
    clearTimeout(this._flashTimer);
    this._flashTimer = setTimeout(() => {
      if (this.el.objective.textContent === text) this.el.objective.textContent = prev;
    }, ms);
  }

  /** Dibuja el joystick donde el jugador apoyo el dedo. */
  updateJoystick(visual) {
    if (!device.isTouch) return;
    const j = this.el.joystick;
    if (!visual) {
      j.style.opacity = '0.35';
      this.el.joystickKnob.style.transform = 'translate(0px, 0px)';
      return;
    }
    j.style.opacity = '1';
    j.style.left = `${visual.baseX - 66}px`;
    j.style.top = `${visual.baseY - 66}px`;
    j.style.position = 'fixed';
    j.style.bottom = 'auto';
    this.el.joystickKnob.style.transform = `translate(${visual.knobX}px, ${visual.knobY}px)`;
  }

  #checkOrientation() {
    // El juego se diseña para vertical (D-15) y funciona igual en
    // horizontal, asi que no hay nada que avisar. El metodo se conserva
    // porque el HUD si tiene que reacomodarse al girar, cosa que hace el
    // CSS a traves de la clase `is-portrait` que pone `device`.
  }
}
