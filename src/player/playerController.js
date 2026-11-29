import * as pc from 'playcanvas';
import { PLAYER, UNITS } from '../config/balance.js';
import { EV } from '../core/events.js';
import { rumboHacia, direccionDeEntrada, normalizarRumbo } from '../core/rumbo.js';

/**
 * Controlador cinematico del protagonista (Gus).
 *
 * No usa rigidbody: integra velocidad a mano y resuelve el choque contra el
 * CollisionWorld. El movimiento es relativo a la camara, que es lo que
 * espera cualquiera que juegue en tercera persona: "arriba" en el joystick
 * es "hacia donde estoy mirando".
 */
/**
 * ¿Gus esta quieto? **Logica pura, y por eso se puede probar con numeros.**
 *
 * Se mide **la entrada**, no la velocidad, y el porque largo esta en
 * `PLAYER.quietoDelay`. En una linea: lo que el juego necesita saber es si
 * el jugador decidio frenar, y eso esta en el pulgar, no en el cuerpo.
 *
 * Vive afuera de la clase por el mismo motivo que `approach` y
 * `approachAngle`: `PlayerController` necesita una entidad de PlayCanvas
 * para existir, asi que todo lo que se pueda contestar con numeros se
 * contesta afuera. Es la entrada de todo el combate automatico (D-28) y
 * tiene que poder probarse sin abrir un navegador.
 *
 * @param {number} tiempoSinEntrada segundos acumulados con el joystick en cero
 * @param {number} dt
 * @param {number} inputMag largo del vector de entrada, de 0 a 1
 * @param {number} [retardo] segundos que hay que aguantar. Para probar.
 * @returns {{tiempoSinEntrada:number, quieto:boolean}}
 */
export function avanzarQuieto(tiempoSinEntrada, dt, inputMag, retardo = PLAYER.quietoDelay) {
  /*
   * El umbral de "hay entrada" es el MISMO que usa el movimiento:
   * `inputMag > 0`. No se inventa uno propio, y es deliberado.
   *
   * Si quieto usara un umbral mas alto que el del movimiento, quedaria una
   * franja —el pulgar apenas desviado— donde Gus camina despacio **y**
   * dispara al mismo tiempo. Eso contradice D-28 de la peor manera: no con
   * un error visible, sino con un rincon del joystick donde el juego se
   * rompe y nadie sabe por que.
   */
  if (inputMag > 0) return { tiempoSinEntrada: 0, quieto: false };

  /*
   * El contador se REINICIA al tocar —arriba—, no se pausa.
   *
   * Soltar y volver a tocar dentro del retardo no cuenta como haber estado
   * quieto. Si se pausara, un pulgar que se mueve a tirones acumularia
   * quietud que nunca tuvo, y Gus dispararia en medio de una corrida
   * entrecortada.
   */
  const t = tiempoSinEntrada + dt;
  return { tiempoSinEntrada: t, quieto: t >= retardo };
}

export class PlayerController {
  /**
   * @param {pc.Entity} entity
   * @param {import('../physics/collisionWorld.js').CollisionWorld} world
   * @param {import('../core/events.js').EventBus} bus
   */
  constructor(entity, world, bus) {
    this.entity = entity;
    this.world = world;
    this.bus = bus;

    this.health = PLAYER.maxHealth;
    /**
     * El techo de vida, que **ya no es una constante** (19B.12, D-44).
     *
     * Era `PLAYER.maxHealth` en todas partes. La carta *Aumentar HP* sube el
     * techo un 20 % y no cura nada, asi que el maximo pasa a ser un dato del
     * jugador y no de la tabla de balance. `balance.js` sigue siendo la base
     * y no se escribe nunca (criterio de salida de la 19B).
     */
    this.maxHealth = PLAYER.maxHealth;
    this.radius = UNITS.playerRadius;

    /** Velocidad actual en el plano XZ. */
    this.velocity = new pc.Vec3();
    /** Angulo al que mira el personaje, en grados. */
    this.yaw = 0;
    this.invulnerableFor = 0;

    /**
     * ¿El jugador solto el joystick hace al menos `PLAYER.quietoDelay`?
     *
     * Es la entrada del combate automatico (D-28). Lo produce `update()` y
     * lo lee el resto del juego; nadie lo escribe desde afuera.
     */
    this.quieto = false;
    /** Segundos acumulados con la entrada en cero. */
    this.tiempoSinEntrada = 0;
    /*
     * Habia un `isRunning`, y era el estado mas leido del jugador: elegia
     * la velocidad, elegia la pose, y lo miraba el HUD. Se fue en la Fase
     * 16.5 con la segunda velocidad (D-30). No se reemplaza por nada,
     * porque no hay nada que preguntar: si Gus se mueve, corre.
     */

    this._desired = new pc.Vec3();
    this._tmp = new pc.Vec3();
  }

  get position() {
    return this.entity.getPosition();
  }

  /** Reubica al jugador sin arrastrar inercia (spawn, checkpoint, reinicio). */
  teleport(x, z, yaw = 0) {
    this.entity.setPosition(x, 0, z);
    this.velocity.set(0, 0, 0);
    this.yaw = yaw;
    this.entity.setEulerAngles(0, yaw, 0);
    /*
     * Teletransportarse NO deja quieto.
     *
     * Es un respawn o un salto de prueba, no una decision del jugador: si
     * lo dejara quieto, Gus apareceria en el control ya peleando, antes de
     * que el jugador haya mirado la pantalla.
     */
    this.quieto = false;
    this.tiempoSinEntrada = 0;
  }

  /** Ver `avanzarQuieto`, que es donde vive la regla y donde se prueba. */
  #actualizarQuieto(dt, inputMag) {
    const r = avanzarQuieto(this.tiempoSinEntrada, dt, inputMag);
    this.tiempoSinEntrada = r.tiempoSinEntrada;
    this.quieto = r.quieto;
  }

  /**
   * @param {number} dt
   * @param {{x:number,y:number}} moveInput vector de entrada normalizado
   * @param {number} cameraYaw orientacion horizontal de la camara, en grados
   * @param {number} [rumboForzado] si se pasa, el personaje MIRA hacia ahi
   *   aunque camine para otro lado.
   * @param {boolean} [giroInmediato] si el giro forzado es instantaneo
   */
  update(dt, moveInput, cameraYaw, rumboForzado = null, giroInmediato = true) {
    if (this.invulnerableFor > 0) this.invulnerableFor -= dt;

    // 1. Entrada -> direccion en el mundo, relativa a la camara.
    const dir = direccionDeEntrada(moveInput.x, moveInput.y, cameraYaw);
    const dirX = dir.x;
    const dirZ = dir.z;
    const inputMag = Math.hypot(dirX, dirZ);

    this.#actualizarQuieto(dt, inputMag);

    /*
     * 2. Velocidad objetivo con aceleracion, no instantanea.
     *
     * El tope es uno solo. Antes dependia de `runHeld && inputMag > 0.6`:
     * correr pedia **las dos cosas**, el boton apretado y el joystick bien
     * tirado, porque con el pulgar a medio camino un tope alto hacia que el
     * personaje saliera disparado con un gesto chico.
     *
     * Eso ya no hace falta, pero el problema que resolvia sigue existiendo
     * y lo sigue resolviendo `Math.min(inputMag, 1)`: **el joystick a medio
     * camino da media velocidad.** La entrada analogica no se perdio con el
     * boton; lo que se perdio es la marcha, que es otra cosa.
     */
    const targetX = inputMag > 0 ? (dirX / inputMag) * PLAYER.speed * Math.min(inputMag, 1) : 0;
    const targetZ = inputMag > 0 ? (dirZ / inputMag) * PLAYER.speed * Math.min(inputMag, 1) : 0;

    const rate = inputMag > 0 ? PLAYER.acceleration : PLAYER.deceleration;
    this.velocity.x = approach(this.velocity.x, targetX, rate * dt);
    this.velocity.z = approach(this.velocity.z, targetZ, rate * dt);

    /*
     * 3. DESPEGARSE DE LO QUE APARECIO ENCIMA (21.3)
     * -----------------------------------------------------------------------
     * Antes de mover, se comprueba si Gus **ya esta adentro** de algo. Pasa
     * cuando la cuadra se construye con el jugador parado ahi: la caja
     * aparece y nadie la empujo.
     *
     * Y hay que resolverlo ANTES de mover, porque `moveCircle` empuja por el
     * eje en el que uno se movio —correcto para quien viene de afuera— y con
     * una penetracion preexistente ese eje es casual: con una valla de trece
     * metros, el borde de ese eje puede estar a seis y medio. Medido: saltos
     * de hasta 5,1 m en un cuadro.
     *
     * `movido` se guarda para el diagnostico: si esto corrige algo seguido,
     * el problema esta en el orden en que se construye el mundo, no aca.
     */
    const antes = this.entity.getPosition();
    const despegado = this.world.despegar(antes.x, antes.z, this.radius);
    this.ultimoDespegue = despegado.movido;
    if (despegado.movido > 0) {
      this.entity.setPosition(despegado.x, 0, despegado.z);
      // Y se frena: la velocidad que traia apuntaba adentro de la caja.
      this.velocity.x = 0;
      this.velocity.z = 0;
    }

    // 4. Mover y resolver colisiones.
    const pos = this.entity.getPosition();
    const res = this.world.moveCircle(
      { x: pos.x, z: pos.z },
      this.velocity.x * dt,
      this.velocity.z * dt,
      this.radius
    );
    // Si chocamos contra un eje, matamos esa componente para no acumular
    // velocidad "pegado" a la pared y salir disparado al despegarse.
    if (res.hitX) this.velocity.x = 0;
    if (res.hitZ) this.velocity.z = 0;
    this.entity.setPosition(res.x, 0, res.z);

    /*
     * 5. Girar el personaje.
     *
     * Normalmente mira hacia donde camina. Pero si viene un rumbo forzado
     * MANDA ESE, y entonces se puede caminar para un lado y mirar para el
     * otro. Es lo que separa huir de "retroceder tirando", que es la
     * diferencia entre escapar y pelear.
     *
     * ---------------------------------------------------------------------
     * HAY DOS CLIENTES Y GIRAN DISTINTO, A PROPOSITO
     * ---------------------------------------------------------------------
     * | Quien | Giro | Por que |
     * |---|---|---|
     * | El pulgar apuntando | **Instantaneo** | El pulgar ya es el suavizado. Pasarlo por `turnSpeed` haria que la mira vaya atras del dedo, y se siente como que el juego no responde |
     * | El blanco automatico (17.5) | **Suavizado** | No hay dedo que lo suavice. Instantaneo, Gus gira de golpe como una torreta y se pierde la lectura de que esta encarando a alguien |
     *
     * La diferencia no es de gusto: en el primer caso el jugador ya
     * **sabe** hacia donde apunta, porque lo esta haciendo con la mano. En
     * el segundo el giro **es** la unica señal de que el juego eligio un
     * blanco.
     */
    if (rumboForzado !== null) {
      const objetivo = normalizarRumbo(rumboForzado);
      this.yaw = giroInmediato
        ? objetivo
        : approachAngle(this.yaw, objetivo, PLAYER.turnSpeed * dt);
      this.entity.setEulerAngles(0, this.yaw, 0);
      return;
    }

    const speed = Math.hypot(this.velocity.x, this.velocity.z);
    if (speed > 0.15) {
      // Mismo convenio que todo el resto: ver core/rumbo.js.
      const targetYaw = rumboHacia(this.velocity.x, this.velocity.z);
      this.yaw = approachAngle(this.yaw, targetYaw, PLAYER.turnSpeed * dt);
      this.entity.setEulerAngles(0, this.yaw, 0);
    }
  }

  /**
   * Velocidad actual en el plano, en m/s.
   *
   * La usa la curacion para saber si el jugador freno de verdad. Se mira
   * la VELOCIDAD y no la entrada del joystick a proposito: soltar el dedo
   * no frena en seco —hay desaceleracion— y cancelar la curacion por un
   * resbalon de inercia se sentiria arbitrario.
   */
  get velocidadActual() {
    return Math.hypot(this.velocity.x, this.velocity.z);
  }

  /** @returns {boolean} true si el daño se aplico. */
  applyDamage(amount, source = 'unknown') {
    if (this.invulnerableFor > 0 || this.health <= 0) return false;
    this.health = Math.max(0, this.health - amount);
    this.invulnerableFor = PLAYER.damageInvulnerability;
    this.bus.emit(EV.PLAYER_DAMAGED, {
      amount, health: this.health, maxHealth: this.maxHealth, source
    });
    if (this.health === 0) this.bus.emit(EV.PLAYER_DIED, { source });
    return true;
  }

  /**
   * Curar (19B.12).
   *
   * -------------------------------------------------------------------------
   * ESTO EXISTIA Y NO LO LLAMABA NADIE
   * -------------------------------------------------------------------------
   * Quedo del boton de curarse, que se fue en la 16.1 con los items. Lo que
   * cambio en la 19B es quien lo llama: **la carta `Sanar`**, una sola vez y
   * al tomarla. No devuelve ningun boton y no contradice a D-31 —el daño
   * sigue sin regenerarse solo— porque no hay nada que lo llame en el bucle.
   *
   * Y el techo es `this.maxHealth`, no `PLAYER.maxHealth`: con *Aumentar HP*
   * tomada, curarse llena hasta 144. Si leyera la tabla, los 24 puntos de
   * arriba del techo base serian inalcanzables y la carta de HP valdria la
   * mitad de lo que dice.
   */
  heal(amount) {
    const before = this.health;
    this.health = Math.min(this.maxHealth, this.health + amount);
    if (this.health !== before) {
      this.bus.emit(EV.PLAYER_HEALED, {
        amount: this.health - before, health: this.health, maxHealth: this.maxHealth
      });
    }
  }

  /**
   * Sube el techo de vida sin curar nada (`Aumentar HP`).
   *
   * **No toca la vida actual, y eso es la carta.** Con 30 de vida y el
   * maximo en 144, el jugador queda con 30 de 144 — que se siente como una
   * carta que no hizo nada, y es justo el sintoma que el texto de la carta
   * tiene que resolver (D-44, 19B.5). Bajar el techo si recorta la vida
   * actual, porque si no, reiniciar dejaria a Gus con mas vida que su
   * maximo.
   */
  setMaxHealth(valor) {
    this.maxHealth = valor;
    if (this.health > valor) this.health = valor;
  }

  reset(x, z, yaw = 0) {
    // El techo vuelve a la base: las cartas se pierden al morir (19B.8), y
    // si el maximo no volviera, Gus arrancaria la partida siguiente con el
    // techo de la anterior y 120 de vida — una barra a dos tercios sin
    // motivo visible.
    this.maxHealth = PLAYER.maxHealth;
    this.health = this.maxHealth;
    this.invulnerableFor = 0;
    this.teleport(x, z, yaw);
  }
}

/** Acerca `current` a `target` sin pasarse, como maximo `maxDelta`. */
export function approach(current, target, maxDelta) {
  const d = target - current;
  if (Math.abs(d) <= maxDelta) return target;
  return current + Math.sign(d) * maxDelta;
}

/** Igual que `approach` pero por el camino corto del circulo (grados). */
export function approachAngle(current, target, maxDelta) {
  let d = ((target - current + 540) % 360) - 180;
  if (Math.abs(d) <= maxDelta) return ((target % 360) + 360) % 360;
  return ((current + Math.sign(d) * maxDelta) % 360 + 360) % 360;
}
