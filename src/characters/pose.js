/**
 * ===========================================================================
 * POSES Y ANIMACION — FASE 12.B
 * ===========================================================================
 * Qué ángulo tiene cada articulación en cada momento. Lógica pura: no sabe
 * de PlayCanvas, de entidades ni de mallas. Recibe un estado y un reloj, y
 * devuelve números.
 *
 * ---------------------------------------------------------------------------
 * POR QUE NO HAY ESQUELETO NI MIXAMO
 * ---------------------------------------------------------------------------
 * El roadmap pedía un esqueleto compatible con Mixamo y animaciones
 * importadas. No se hizo, y conviene decir por qué en vez de dejarlo como
 * una tarea a medias:
 *
 * - Un `.glb` con esqueleto y nueve animaciones pesa cientos de kilobytes.
 *   El juego se abre desde un enlace en el teléfono, muchas veces con
 *   datos: ese peso es tiempo antes de poder jugar. Ver la decisión de no
 *   usar texturas, que es el mismo razonamiento.
 * - Todo el proyecto es texto versionable (D-01). Un binario exportado
 *   desde una herramienta externa no se puede revisar en un diff, no se
 *   puede probar, y cuando algo sale mal no se sabe qué cambió.
 * - A veinte metros de cámara, lo que se lee de una animación NO es la
 *   deformación de la malla: es el movimiento de los volúmenes grandes.
 *   Brazos, piernas y torso girando sobre sus pivotes dan exactamente eso.
 *
 * Lo que hay en su lugar es un esqueleto **jerárquico de primitivas**: cada
 * parte cuelga de su padre y gira sobre su pivote, igual que un muñeco
 * articulado. Las poses se calculan acá, con números que se pueden probar.
 *
 * Si algún día hace falta deformación de verdad —una cara, ropa que cae—
 * el camino es el `.glb`, y esta capa se reemplaza entera.
 */

/** Los estados que puede tener un personaje. */
export const Pose = {
  QUIETO: 'quieto',
  /**
   * Quieto CON un zombi enfrente: el arma arriba, esperando el tiro.
   *
   * Se agrega en la 22.4 y llega tarde a proposito: hasta la Fase 17 esta
   * situacion no existia como estado del juego. Se apuntaba con el pulgar
   * y se disparaba con un boton, asi que "parado" era siempre lo mismo.
   * Con el combate automatico (D-28) frenar ES apuntar, y eso necesita
   * una pose propia.
   */
  APUNTAR: 'apuntar',
  CORRER: 'correr',
  DISPARAR: 'disparar',
  GOLPEADO: 'golpeado',
  MUERTO: 'muerto'
};
/*
 * Se fueron dos poses, en dos tareas seguidas.
 *
 * `CAMINAR` se fue en la 16.5 con la segunda velocidad (D-30). Era el mismo
 * ciclo de pasos que `CORRER` con otros cuatro numeros: zancada de 26
 * grados en vez de 42, brazos de 20 en vez de 38, rebote de 0,035 y torso a
 * 4 grados. **Lo que la distinguia no era la velocidad sino la postura**, y
 * esa es justamente la razon por la que no alcanza con acelerar el ciclo:
 * un personaje con la pose de caminar reproducida rapido se ve como alguien
 * caminando en camara rapida, no como alguien corriendo. Si alguna vez
 * vuelve una segunda marcha, tiene que volver con su postura propia.
 *
 * `ATACAR` se fue en la 16.4 con el cuchillo (D-29).
 *
 * Lo que enseñaba vale para las que quedan, asi que queda escrito: el gesto
 * era asimetrico —el brazo salia en la primera cuarta parte y volvia en las
 * tres restantes— y **la asimetria era el gesto**. Un ida y vuelta
 * simetrico se lee como saludar, no como golpear. `DISPARAR` usa la misma
 * idea con el culatazo: fuerte al principio, estabilizandose despues.
 */

/**
 * Cuánto tarda en mezclarse un cambio de pose, en segundos.
 *
 * Sin mezcla, pasar de caminar a quieto es un salto: las piernas se clavan
 * en mitad del paso. Con mezcla, el cuerpo "aterriza".
 *
 * Es corto a propósito. Más de dos décimas y el personaje se siente
 * pesado, como si respondiera tarde; y en un juego donde se esquiva
 * mordiscos, responder tarde es un problema de jugabilidad, no de estética.
 */
export const MEZCLA = 0.12;

/**
 * La pose neutral. Todas las demás son variaciones de ésta.
 *
 * Los ángulos están en grados. El convenio es el del proyecto: positivo
 * levanta o adelanta.
 */
export function poseNeutral() {
  return {
    /** Inclinación del torso hacia adelante. */
    torso: 0,
    /** Giro del torso sobre su eje, para acompañar el paso. */
    torsoGiro: 0,
    /** Altura de la cadera respecto de la base, en metros. */
    cadera: 0,
    cabeza: 0,
    cabezaGiro: 0,
    /**
     * Brazos. **POSITIVO lleva el brazo hacia ADELANTE.**
     *
     * El signo no es arbitrario y conviene tenerlo escrito: una pieza que
     * cuelga hacia -Y, rotada en X por un angulo t, termina apuntando a
     * `z' = -sin(t)`. Como el frente de los modelos es -Z, positivo es
     * adelante. Es el mismo convenio que usan las piernas.
     *
     * Estuvo al reves. Las poses de apuntar, acuchillar y curarse usaban
     * valores negativos con comentarios que decian "adelante", y el
     * resultado en el juego fue que Gus disparaba con el brazo estirado
     * hacia atras y los zombis corrian con los brazos a la espalda. Se
     * midio en pantalla: el producto escalar entre el frente del zombi y
     * la direccion de su mano daba -0,89.
     */
    brazoI: 0,
    brazoD: 0,
    /** Codos: siempre doblan en el mismo sentido. */
    codoI: 0,
    codoD: 0,
    /**
     * Cuanto cruza cada brazo hacia el centro del cuerpo, en grados.
     *
     * Positivo lleva la mano HACIA el eje; cero es la apertura de siempre.
     * Se agrega en la 22.4 porque sin esto no se puede sostener un arma con
     * las dos manos: la izquierda quedaba estirada al frente pero separada
     * del cuerpo, y lo que se leia no era apuntar sino el gesto de un zombi
     * con los brazos por delante — que es justo de quien hay que
     * distinguirse.
     */
    cruzaI: 0,
    cruzaD: 0,
    piernaI: 0,
    piernaD: 0,
    rodillaI: 0,
    rodillaD: 0,
    /** Giro del cuerpo entero al caer. */
    desplome: 0
  };
}

/**
 * Hacia donde apunta un miembro rotado `anguloX` grados.
 *
 * Existe para que nadie —ni el codigo ni una prueba— tenga que razonar el
 * signo de memoria. Fue exactamente ese razonamiento de memoria el que
 * dejo a Gus disparando hacia atras y a los zombis corriendo con los
 * brazos a la espalda durante toda una fase.
 *
 * Un miembro cuelga hacia -Y; rotado en X por `t`, apunta a
 * `(0, -cos t, -sin t)`. El frente del modelo es -Z.
 *
 * @returns {{y:number, z:number}} direccion unitaria
 */
export function direccionDelMiembro(anguloX) {
  const t = (anguloX * Math.PI) / 180;
  return { y: -Math.cos(t), z: -Math.sin(t) };
}

/** true si el miembro apunta hacia el frente del modelo. */
export function apuntaAdelante(anguloX) {
  return direccionDelMiembro(anguloX).z < -0.05;
}

/** Interpola linealmente dos poses. */
export function mezclarPoses(a, b, k) {
  const t = Math.max(0, Math.min(1, k));
  const out = {};
  for (const clave of Object.keys(a)) {
    out[clave] = a[clave] + (b[clave] - a[clave]) * t;
  }
  return out;
}

/**
 * Un ciclo de pasos.
 *
 * `fase` va de 0 a 1 y vuelve a empezar. Las piernas van en oposición —una
 * adelante, la otra atrás— y los brazos van al revés que las piernas, que
 * es lo que hace que un caminar se lea como caminar y no como un muñeco
 * arrastrado.
 *
 * El torso sube y baja dos veces por ciclo, una por cada paso. Es el
 * detalle que más hace: sin eso, el personaje flota.
 */
function cicloDePasos(fase, { amplitud, amplitudBrazo, rebote, inclinacion }) {
  const a = fase * Math.PI * 2;
  const sen = Math.sin(a);
  const p = poseNeutral();

  p.piernaI = sen * amplitud;
  p.piernaD = -sen * amplitud;

  /*
   * Las rodillas solo doblan cuando la pierna va hacia ATRAS.
   *
   * Una rodilla que dobla en los dos sentidos se ve como una pata de
   * saltamontes. `Math.max(0, ...)` es lo que hace la diferencia entre un
   * paso y un pedaleo.
   */
  p.rodillaI = Math.max(0, -sen) * amplitud * 1.3;
  p.rodillaD = Math.max(0, sen) * amplitud * 1.3;

  // Los brazos, al revés que las piernas del mismo lado.
  p.brazoI = -sen * amplitudBrazo;
  p.brazoD = sen * amplitudBrazo;
  p.codoI = 12 + Math.max(0, sen) * 18;
  p.codoD = 12 + Math.max(0, -sen) * 18;

  // Dos rebotes por ciclo: uno por paso.
  p.cadera = -Math.abs(Math.cos(a)) * rebote;
  p.torso = inclinacion;
  p.torsoGiro = sen * amplitudBrazo * 0.14;

  return p;
}

/**
 * La pose de un estado en un momento dado.
 *
 * @param {string} estado una clave de `Pose`
 * @param {number} fase 0..1 para los ciclos; 0..1 de progreso para los
 *   gestos de una sola vez (disparar, ser golpeado)
 * @returns {object}
 */
export function poseDe(estado, fase) {
  const f = ((fase % 1) + 1) % 1;

  switch (estado) {
    case Pose.CORRER:
      /*
       * Correr no es caminar más rápido: es otra postura. Zancada más
       * larga, torso más volcado hacia adelante y brazos más altos.
       *
       * Hasta la 16.5 había un `CAMINAR` al lado con otros números, y era
       * la comparación la que hacía evidente el punto. Ahora que es la
       * única, conviene decirlo solo: **estos cuatro números son los de
       * alguien que corre**, no los de un ciclo acelerado.
       */
      return cicloDePasos(f, {
        amplitud: 42,
        amplitudBrazo: 38,
        rebote: 0.07,
        inclinacion: 13
      });

    case Pose.APUNTAR: {
      /*
       * El arma arriba, tomada con las dos manos, y el cuerpo apenas
       * girado para darle el hombro al blanco.
       *
       * Los numeros son **los mismos de `DISPARAR` ya estabilizado**, y eso
       * no es pereza: es la condicion de que las dos sean una sola
       * animacion. Si el brazo de apuntar estuviera en otro angulo, cada
       * tiro empezaria con un manotazo de recolocacion. Lo unico que hace
       * `DISPARAR` es el culatazo encima de esta postura.
       *
       * Y respira **menos** que `QUIETO`: medio grado contra tres. El que
       * apunta sostiene el arma; el que espera se balancea.
       */
      const p = poseNeutral();
      const r = Math.sin(f * Math.PI * 2);
      p.brazoD = 88 + r * 0.9;
      p.codoD = 10;
      p.brazoI = 62 + r * 0.7;
      p.codoI = 38;
      /*
       * La izquierda cruza al centro y toma el arma; la derecha se cierra
       * un poco contra el cuerpo, que es como se estabiliza un tiro.
       */
      p.cruzaI = 19;
      p.cruzaD = 4;
      p.torsoGiro = -12;
      p.torso = 5 + r * 0.6;
      p.cadera = r * 0.006;
      /*
       * La cabeza NO se balancea, y es la diferencia con quieto: mira al
       * blanco. Un personaje que apunta y mueve la cabeza se lee como
       * alguien distraido con un arma en la mano.
       */
      return p;
    }

    case Pose.DISPARAR: {
      // Brazo extendido al frente y un retroceso corto hacia atrás.
      const p = poseNeutral();
      const culatazo = Math.max(0, 1 - f * 5);
      p.brazoD = 88 - culatazo * 16;
      p.codoD = 10;
      p.brazoI = 62;
      p.codoI = 38;
      p.torsoGiro = -12;
      p.torso = 5 - culatazo * 4;
      return p;
    }

    case Pose.GOLPEADO: {
      // Un latigazo hacia atrás que se recupera solo.
      const p = poseNeutral();
      const k = Math.max(0, 1 - f * 2.2);
      p.torso = -24 * k;
      p.cabeza = -16 * k;
      p.brazoI = 26 * k;
      p.brazoD = 30 * k;
      p.codoI = 20 * k;
      p.codoD = 20 * k;
      return p;
    }

    case Pose.MUERTO: {
      /*
       * Se desploma hacia adelante y se queda. El progreso NO vuelve a
       * empezar: un muerto que repite su caída en bucle es lo primero que
       * delata que un juego está hecho de ciclos.
       */
      const p = poseNeutral();
      const caida = Math.min(1, fase);
      p.desplome = caida * 86;
      p.cadera = -caida * 0.25;
      p.torso = caida * 20;
      p.brazoI = caida * 40;
      p.brazoD = caida * 34;
      p.piernaI = caida * 18;
      p.piernaD = -caida * 12;
      return p;
    }

    case Pose.QUIETO:
    default: {
      /*
       * Quieto no es inmóvil: respira y se balancea apenas.
       *
       * Un personaje perfectamente congelado se lee como un error del
       * juego, no como alguien parado. Son grados, no decenas.
       */
      const p = poseNeutral();
      const r = Math.sin(f * Math.PI * 2);
      p.torso = 2 + r * 1.2;
      p.cadera = r * 0.012;
      p.brazoI = -4 + r * 2;
      p.brazoD = -4 - r * 2;
      p.codoI = 14;
      p.codoD = 14;
      p.cabezaGiro = r * 3;
      return p;
    }
  }
}

/**
 * Cuántos ciclos por segundo le corresponden a cada estado.
 *
 * Correr se multiplica por la velocidad real, para que los pies no patinen:
 * un ciclo fijo hace que el personaje parezca arrastrado por el piso en vez
 * de empujarse contra él.
 *
 * ---------------------------------------------------------------------------
 * POR QUE SIGUE SIENDO UN CALCULO Y NO UN NUMERO FIJO
 * ---------------------------------------------------------------------------
 * La tarea 16.5 lo dejó planteado como una duda: con una sola velocidad,
 * ¿no queda esto siendo una cuenta fija disfrazada de cálculo?
 *
 * No, y por dos motivos que se ven jugando. **La velocidad real casi nunca
 * es la del tope**: hay aceleración (28 m/s²) y frenado (34), así que
 * arrancar y parar pasan por todos los valores del medio, y es ahí donde un
 * ciclo fijo delata el truco — los pies patinan durante el medio segundo
 * que tarda en llegar a los 6 m/s. Y el joystick a medio camino da media
 * velocidad, que es movimiento lento sin que exista una marcha lenta.
 *
 * El piso de 0,3 es lo que impide que el ciclo se congele al arrancar.
 */
export function velocidadDeCiclo(estado, velocidad = 0) {
  switch (estado) {
    case Pose.CORRER:
      // Un paso por cada 0,85 m recorridos, aproximadamente.
      return Math.max(0.3, velocidad / 1.7);
    case Pose.QUIETO:
      return 0.35;
    case Pose.APUNTAR:
      // Mas lento que quieto: es una respiracion contenida, no un balanceo.
      return 0.22;
    default:
      return 1;
  }
}

/**
 * Los gestos que ocurren UNA vez y vuelven solos a lo anterior.
 *
 * Los ciclos —quieto, caminar, correr— no están acá: ésos duran mientras
 * dure la situación.
 */
export const GESTOS = {
  [Pose.DISPARAR]: 0.3,
  [Pose.GOLPEADO]: 0.5
};

export function esGesto(estado) {
  return Object.prototype.hasOwnProperty.call(GESTOS, estado);
}

/**
 * A partir de que velocidad se considera que Gus corre, en m/s.
 *
 * Esta acá y no suelto dentro de `Gus.update` porque es el numero que
 * decide si al soltar el joystick Gus llega a levantar el arma o sigue
 * "corriendo" durante el frenado por inercia. Con 34 m/s² de frenado,
 * bajar de 6 a 0,35 son unas dieciseis centesimas.
 */
export const VELOCIDAD_DE_CORRER = 0.35;

/**
 * Que animacion le toca a Gus, dada la situacion del cuadro.
 *
 * ---------------------------------------------------------------------------
 * POR QUE ES UNA FUNCION Y NO TRES `if` DENTRO DE `Gus.update`
 * ---------------------------------------------------------------------------
 * Ahi estaba, y ahi no se podia probar: `gus.js` construye entidades de
 * PlayCanvas, asi que para ejercitar tres comparaciones habia que levantar
 * un navegador. Son cuatro numeros y un nombre; vive aca, con las poses.
 *
 * El orden de las tres preguntas ES la regla del juego, en este orden:
 *
 *   1. **Muerto gana sobre todo.** No hay nada que un muerto pueda hacer.
 *   2. **Moverse gana sobre apuntar**, porque moverse corta el combate
 *      (D-28). Si fuera al reves, Gus saldria corriendo con el arma
 *      levantada y la animacion estaria contando una regla falsa.
 *   3. **Quieto con blanco es apuntar**; quieto sin blanco, quieto.
 *
 * @param {{velocidad?:number, vivo?:boolean, apuntando?:boolean}} situacion
 */
export function estadoDeGus({ velocidad = 0, vivo = true, apuntando = false } = {}) {
  if (!vivo) return Pose.MUERTO;
  if (velocidad > VELOCIDAD_DE_CORRER) return Pose.CORRER;
  return apuntando ? Pose.APUNTAR : Pose.QUIETO;
}

/**
 * Lleva la cuenta de qué pose toca, mezclando los cambios.
 *
 * Es el único pedazo con estado, y sigue sin tocar el motor: quien la usa
 * le pide `pose()` y aplica los números a donde quiera.
 */
export class Animador {
  /**
   * @param {string} [estadoInicial]
   * @param {object} [repertorio] con que poses trabaja
   * @param {Function} [repertorio.poseDe]
   * @param {Record<string, number>} [repertorio.gestos]
   * @param {Function} [repertorio.velocidadDeCiclo]
   *
   * El repertorio entra por parametro para que el zombi pueda usar la
   * MISMA maquina de estados con otras poses. Lo que comparten es el
   * mecanismo —mezclas, gestos que se reproducen enteros, ciclos que se
   * repiten—; lo que los separa es como se mueven, que es justamente lo
   * que tiene que distinguirlos en pantalla.
   */
  constructor(estadoInicial = Pose.QUIETO, repertorio = {}) {
    this.poseDe = repertorio.poseDe ?? poseDe;
    this.gestos = repertorio.gestos ?? GESTOS;
    this.velocidadDeCiclo = repertorio.velocidadDeCiclo ?? velocidadDeCiclo;

    this.estado = estadoInicial;
    this.anterior = estadoInicial;
    this.fase = 0;
    /** Progreso del gesto en curso, en segundos. */
    this.gesto = null;
    /** Cuánto falta para terminar de mezclar, en segundos. */
    this.mezclando = 0;
    this.faseAnterior = 0;

    /*
     * A que estado vuelve cuando termina un gesto, y cual es "estar
     * muerto" para este repertorio.
     *
     * Entran por parametro porque el zombi tiene sus propias claves. Sin
     * esto, al terminar un mordisco el zombi volvia al estado QUIETO de
     * Gus, que no existe en su repertorio, y se quedaba en pose neutral
     * humana: parado derecho, indistinguible de una persona.
     */
    this.estadoDeReposo = repertorio.reposo ?? Pose.QUIETO;
    this.estadoDeMuerte = repertorio.muerte ?? Pose.MUERTO;
  }

  /**
   * Pide un estado. Si es un gesto, se reproduce entero y después vuelve.
   *
   * @returns {boolean} true si el estado cambió
   */
  /** Si un estado es un gesto, segun el repertorio de ESTE animador. */
  esGesto(estado) {
    return Object.prototype.hasOwnProperty.call(this.gestos, estado);
  }

  pedir(estado) {
    if (this.esGesto(estado)) {
      // Un gesto nuevo reinicia el gesto en curso: dos tiros seguidos
      // tienen que dar dos culatazos, no uno largo.
      this.#cambiarA(estado);
      this.gesto = 0;
      /*
       * La fase se reinicia ACA y no en el proximo `update`.
       *
       * `#cambiarA` solo la reinicia si el estado cambia, y pedir el mismo
       * gesto dos veces no lo cambia. Sin esta linea, entre el `pedir` y
       * el siguiente `update` quedaba la fase del golpe anterior: quien
       * leyera `pose()` en el medio veia el gesto anterior a mitad de
       * camino.
       */
      this.fase = 0;
      return true;
    }
    if (this.estado === estado) return false;
    // Un ciclo no interrumpe un gesto en curso: el disparo se termina.
    if (this.gesto !== null) {
      this.estadoDeFondo = estado;
      return false;
    }
    this.#cambiarA(estado);
    return true;
  }

  #cambiarA(estado) {
    this.anterior = this.estado;
    this.faseAnterior = this.fase;
    this.estado = estado;
    this.mezclando = MEZCLA;
    if (estado !== this.anterior) this.fase = 0;
  }

  /**
   * @param {number} dt
   * @param {number} [velocidad] m/s, para que los pasos no patinen
   */
  update(dt, velocidad = 0) {
    if (this.mezclando > 0) this.mezclando = Math.max(0, this.mezclando - dt);

    if (this.gesto !== null) {
      this.gesto += dt;
      const dura = this.gestos[this.estado];
      this.fase = Math.min(1, this.gesto / dura);
      if (this.gesto >= dura) {
        this.gesto = null;
        const volverA = this.estadoDeFondo ?? this.estadoDeReposo;
        this.estadoDeFondo = null;
        this.#cambiarA(volverA);
      }
      return;
    }

    if (this.estado === this.estadoDeMuerte) {
      // La caída avanza una sola vez y se queda ahí.
      this.fase = Math.min(1, this.fase + dt * 2.2);
      return;
    }

    this.fase += dt * this.velocidadDeCiclo(this.estado, velocidad);
  }

  /** La pose de este instante, ya mezclada. */
  pose() {
    const actual = this.poseDe(this.estado, this.fase);
    if (this.mezclando <= 0 || this.anterior === this.estado) return actual;
    const vieja = this.poseDe(this.anterior, this.faseAnterior);
    // `mezclando` baja de MEZCLA a 0, así que el peso de la nueva sube.
    const k = 1 - this.mezclando / MEZCLA;
    return mezclarPoses(vieja, actual, k);
  }
}
