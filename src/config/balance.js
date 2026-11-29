/**
 * ===========================================================================
 * NUMEROS DE BALANCE
 * ===========================================================================
 * Todo valor que se vaya a tocar mientras se prueba el juego vive aca y en
 * ningun otro lado. Ningun sistema debe tener numeros magicos adentro.
 *
 * Los valores actuales son un PUNTO DE PARTIDA razonable, no una decision
 * cerrada: hay que ajustarlos jugando, y en el telefono, no en la PC.
 *
 * Unidades: metros y segundos. 1 unidad de PlayCanvas = 1 metro.
 */

export const UNITS = {
  /** Altura del protagonista, de pies a cabeza. */
  playerHeight: 1.8,
  /** Radio del cilindro de colision del jugador. */
  playerRadius: 0.35,
  /** Ancho de calzada entre cordones. */
  streetWidth: 10,
  /** Ancho de vereda a cada lado. */
  sidewalkWidth: 3,
  /** Alto del cordon. */
  curbHeight: 0.15,
  /** Largo nominal de una cuadra porteña. */
  blockLength: 100,
  /** Alto de una puerta, referencia de escala para todo el arte. */
  doorHeight: 2.1
};

export const PLAYER = {
  /**
   * La vida de Gus. **120, y el número lo fijó Gus** (D-31).
   *
   * Era 100. Subió junto con la baja del daño del zombi, y las dos cosas
   * apuntan al mismo lado: **doce golpes para matarte** en vez de ocho.
   *
   * ---------------------------------------------------------------------
   * POR QUE MAS MARGEN, SI EL JUEGO SE SUPONE QUE ES MAS DURO
   * ---------------------------------------------------------------------
   * Porque el jugador deja de apretar botones. Con el combate automático
   * (D-28), quedarse quieto para pelear es **la** decisión, y una decisión
   * sólo existe si se puede tomar mal sin perder la partida en el acto.
   * Con ocho golpes, pararse al lado de dos zombis era una sentencia, y
   * nadie elige una sentencia: todos corren. Con doce hay lugar para
   * equivocarse, ver qué pasó y volver a intentar.
   *
   * No hay curación en el juego, así que esto es todo lo que hay para toda
   * la partida salvo lo que den las cartas (D-31, D-32).
   */
  maxHealth: 120,
  /**
   * La velocidad. **Una sola** (D-30).
   *
   * Habia dos, `walkSpeed: 3.2` y `runSpeed: 6.0`, y un boton para
   * alternarlas. Se fue la lenta en la Fase 16.5, y con ella el boton.
   *
   * ---------------------------------------------------------------------
   * POR QUE SE LLAMA `speed` Y NO `runSpeed`
   * ---------------------------------------------------------------------
   * El numero es el de correr, asi que `runSpeed` seguiria siendo cierto.
   * Pero un nombre que dice "correr" implica que hay otra cosa que no es
   * correr, y no la hay: **Gus se mueve de una sola manera.** Un nombre que
   * sugiere una alternativa inexistente es la misma clase de mentira que la
   * funda del cuchillo en la bota, y cuesta lo mismo arreglarla: nada.
   *
   * El zombi SI conserva sus dos velocidades —`walkSpeed` y `chaseSpeed`,
   * mas abajo— porque el zombi si cambia de marcha cuando te ve. La
   * asimetria es a proposito: el jugador no tiene marchas, el zombi si.
   */
  speed: 6.0,
  /** Cuanto tarda en alcanzar la velocidad objetivo (m/s^2). Evita el arranque robotico. */
  acceleration: 28,
  deceleration: 34,
  /** Velocidad de giro del personaje hacia su direccion de movimiento (grados/s). */
  turnSpeed: 720,
  /** Resistencia para correr, en segundos de carrera continua. 0 = sin limite. */
  staminaSeconds: 0,
  /** Segundos de invulnerabilidad despues de recibir un golpe. */
  damageInvulnerability: 0.6,

  /**
   * Cuanto hay que tener el joystick en cero para contar como QUIETO.
   *
   * Es la entrada de todo el combate automatico (D-28): Gus pelea solo
   * mientras esta quieto, asi que esto decide cuando empieza a pelear.
   *
   * ---------------------------------------------------------------------
   * QUIETO ES LA ENTRADA, NO LA VELOCIDAD
   * ---------------------------------------------------------------------
   * Se mide **el joystick en cero**, no que el cuerpo se haya detenido.
   * Las dos cosas se parecen mucho hasta que no se parecen:
   *
   * - Gus frena por inercia en unos 0,18 s. Mirando la velocidad, cada
   *   parada sumaria esa demora ENCIMA de este retardo: casi un tercio de
   *   segundo entre soltar y disparar, en un juego donde matar un zombi
   *   lleva 1,6 s. Se sentiria como que el personaje duda.
   * - Y al reves: chocar de frente contra una pared deja la velocidad en
   *   cero con el pulgar clavado en el joystick. Mirando la velocidad, eso
   *   seria "quieto", y Gus se pondria a pelear contra una pared mientras
   *   el jugador cree que esta escapando.
   *
   * Lo que el juego quiere saber es **si el jugador decidio frenar**, y eso
   * esta en el pulgar, no en el cuerpo.
   *
   * ---------------------------------------------------------------------
   * Y POR QUE HAY RETARDO
   * ---------------------------------------------------------------------
   * No es para castigar: son dos cosas concretas.
   *
   * 1. Un roce del pulgar no tiene que disparar. En un joystick virtual el
   *    dedo nunca vuelve exacto al centro.
   * 2. El jugador tiene que VER a Gus frenar y encarar antes de que salga
   *    la bala. Sin eso, el primer tiro aparece de la nada.
   *
   * Si jugandolo se siente lento, **lo que baja es este numero, no la
   * regla**: quieto sigue siendo el joystick en cero.
   */
  quietoDelay: 0.15,

  /**
   * Cuantos grados de desvio se toleran para considerar que Gus **ya esta
   * encarando** al blanco, y por lo tanto puede disparar.
   *
   * ---------------------------------------------------------------------
   * NO ES PRECISION: ES LECTURA
   * ---------------------------------------------------------------------
   * El tiro apuntado sale **exactamente** hacia el blanco y no falla
   * (D-36), asi que esta tolerancia no afecta la punteria en absoluto. Lo
   * unico que decide es **cuando empieza a disparar**.
   *
   * Y lo que esta en juego es que se lea: si Gus disparara mientras todavia
   * esta girando, el trazado saldria de un cuerpo que mira para otro lado.
   * El jugador no ve angulos, ve una figura de cuarenta pixeles; lo que
   * nota es la incoherencia.
   *
   * Tres grados es lo que tarda en recorrer `turnSpeed` (720 °/s) en cuatro
   * milesimas de segundo: a esa altura del giro, el cuerpo ya se lee como
   * encarado. Mas estricto y el primer tiro llega tarde sin que se note la
   * diferencia; mas flojo y se ve el tiro salir de costado.
   */
  toleranciaEncarado: 3
};

export const CAMERA = {
  /**
   * Inclinacion. 90 seria cenital pura, 0 seria a la altura del hombro.
   *
   * Estuvo en 57 grados, elegido sobre los mockups (D-02). Lo baja D-23,
   * porque medido en el juego Gus quedaba en 29 pixeles de alto: a eso no
   * se le ve ni la ropa ni el arma, y todo el trabajo de modelarlo se tira.
   *
   * 48 grados lo deja en 54 px, casi el doble, y las fachadas entran en el
   * encuadre, que es donde vive la identidad porteña.
   *
   * ⚠️ **Lo contraintuitivo, y esta medido:** bajar el angulo NO hace ver
   * menos calle por delante, hace ver mas (el borde de arriba de la pantalla
   * se acerca al horizonte): de 40 m pasa a 59 m. Lo que de verdad se paga
   * al acercarse es el ANCHO: de 13,8 m de calle visible se baja a 10,3 m,
   * o sea que las veredas de los costados se ven menos. Las cuentas estan en
   * `src/player/encuadre.js` y las verifican pruebas.
   */
  pitchDegrees: 48,
  pitchMin: 36,
  pitchMax: 70,

  /**
   * Giro de la camara respecto del eje de la calle, en grados.
   *
   * Esto es lo que pone la calle en DIAGONAL en vez de subir derecho por el
   * medio de la pantalla. Con el telefono en vertical, una calle vertical
   * desperdicia los costados y una horizontal desperdicia el alto: la
   * diagonal usa la pantalla entera y deja ver mucho mas recorrido hacia
   * adelante. Ver doc 02, D-02 y los mockups.
   *
   * El signo decide hacia que lado cae la diagonal. NEGATIVO manda la calle
   * de abajo a la derecha hacia arriba a la izquierda, que es la
   * composicion elegida; positivo la espeja.
   */
  diagonalOffsetDegrees: -16,

  /**
   * Suavizado con el que la camara vuelve sola a la diagonal despues de que
   * el jugador la movio a mano. Mas alto, vuelve mas rapido.
   */
  alignLerp: 2.2,
  /** Segundos sin tocar la camara antes de que empiece a volver sola. */
  alignDelay: 1.4,

  /**
   * Distancia del pivote a la camara.
   *
   * Estuvo en 20 m para imitar la proyeccion casi ortografica del mockup,
   * que mostraba el ancho de la calle y cincuenta metros de profundidad al
   * mismo tiempo. Funcionaba para eso y convertia a Gus en un icono.
   *
   * A 15 m, con 48 grados y la mira corrida (D-23), el personaje se lee y
   * la cuadra sigue entrando. El tope de 26 deja mirar la cuadra entera
   * cuando hace falta; el piso de 10 evita que la camara se meta adentro
   * de Gus al chocar contra una fachada.
   */
  distance: 15,
  distanceMin: 10,
  distanceMax: 26,

  /**
   * Cuantos metros POR DELANTE del jugador mira la camara, decision D-23.
   *
   * Es la pieza que permite acercarse sin perder lo que viene. Con la mira
   * clavada sobre Gus, acercar la camara se lleva puesta la calle de
   * adelante; corriendo el punto de interes, Gus baja en el encuadre y la
   * calle que viene sube, sin tocar el angulo.
   *
   * Tres metros es poco en el mundo y mucho en pantalla: son unos 70
   * pixeles de un telefono. Mas que eso y Gus empieza a quedar pegado al
   * borde de abajo, que es justo donde esta el pulgar.
   */
  lookAhead: 3,
  /**
   * Por encima de esta altura la camara vuela sobre los techos y ya nada
   * puede taparla, asi que se saltea la prueba de colision. Sin esto, la
   * camara se tiraria encima del jugador cada vez que el rayo roza un
   * edificio que en realidad pasa muy por debajo.
   */
  /** Ya no se usa: la altura la aporta cada caja. Ver cameraController. */
  collisionMaxHeight: 20,
  /** Altura del punto al que mira, sobre los pies del jugador. */
  targetHeight: 1.2,
  /** Suavizado del seguimiento: mas alto, mas pegada al jugador. */
  followLerp: 9,
  /** Sensibilidad de giro horizontal. */
  sensitivityMouse: 0.22,
  sensitivityTouch: 0.28,
  /**
   * Campo de vision HORIZONTAL, en grados.
   *
   * Es importante que sea horizontal y no vertical. Con el telefono en
   * vertical la pantalla es angosta y alta: si se fija el campo vertical,
   * el horizontal queda en unos 27 grados y no entra ni el ancho de la
   * calle. Fijando el horizontal, el vertical se agranda solo y se ve
   * mucho mas lejos por la diagonal, que es justo lo que se busca.
   */
  fov: 38,
  /** Ver arriba: el campo se mide a lo ancho. */
  fovHorizontal: true
};

export const ZOMBIE_STANDARD = {
  /**
   * Vida del zombi normal. **100, fijado por Gus** (D-31).
   *
   * Era 60, y con el arma en 34 morían en dos tiros. Ahora son **cuatro**,
   * y eso es lo que de verdad cambia: el tiempo que hay que quedarse
   * quieto al lado de un zombi pasa de 0,4 s a 1,2 s. El triple de
   * exposición por cada muerte es lo que hace que *dónde pararse* sea una
   * pregunta y no un trámite.
   */
  maxHealth: 100,
  /**
   * Caminando, sin haberte visto. **1,1 desde la 19D.2** (D-53).
   *
   * Era 1,3. Gus: *"que caminen un poquito más lento"*. Y esta velocidad no
   * es la que lo persigue: es la que tiene mientras **no sabe que estás**,
   * así que lo único que decide es cuánto se mueve el fondo de la cuadra.
   * Más lento se lee mejor desde arriba —un zombi que arrastra los pies es
   * un zombi que todavía no te vio— y hace que el cambio de marcha al
   * detectarte se note más, que es la única señal que tiene la cámara
   * cenital para avisarte (ver `chaseRampUp`).
   */
  walkSpeed: 1.1,
  /**
   * La velocidad de persecución: **un poco menos que la tuya** (6,0).
   *
   * -------------------------------------------------------------------------
   * ERA 2,9, O SEA MENOS DE LA MITAD
   * -------------------------------------------------------------------------
   * Con ese número el zombi no era una amenaza sino un obstáculo: te
   * alejabas caminando en línea recta y no pasaba nada. Y con el combate
   * automático (D-28) eso rompe el juego entero, porque disparar es
   * quedarse quieto y quedarse quieto no costaba nada.
   *
   * -------------------------------------------------------------------------
   * FUE 5,2 UNA TARDE, Y ERA DEMASIADO
   * -------------------------------------------------------------------------
   * La 19C.2 lo subió de 2,9 a 5,2 porque con 2,9 el barrio se cruzaba
   * parado. Gus lo jugó y encontró el otro borde: *"con esta velocidad me
   * alcanzan y no puedo darme vuelta para disparar, no me da tiempo"*.
   *
   * Y eso no es que sea difícil: es que **rompe el bucle del juego**. Con
   * el combate automático (D-28) disparar es frenar, así que el juego
   * entero es *correr, ganar distancia, frenar, disparar, correr*. Si la
   * ventaja no alcanza para abrir el hueco en el que se frena, el paso de
   * "frenar" desaparece y lo único que queda es correr hasta morir.
   *
   * 4,4 contra 6,0 deja **1,6 m/s**, o sea el doble de aire que 5,2: diez
   * metros de ventaja se abren en seis segundos y pico en vez de en doce y
   * medio. Alcanza para darse vuelta y matar a uno, que es exactamente lo
   * que Gus pidió poder hacer.
   *
   * Y sigue siendo muy superior a los 2,9 de antes: pararse en cualquier
   * lado sigue costando caro, que era lo que la 19C.2 vino a arreglar.
   *
   * Que se pueda escapar siempre no es un detalle de balance: es lo que
   * hace que la muerte sea culpa del jugador. Si el zombi corriera más que
   * vos, la única respuesta sería pelear, y pelear es pararse.
   *
   * -------------------------------------------------------------------------
   * Y AHORA ES 3,6 (19D.2, D-53). LA SERIE COMPLETA CUENTA ALGO
   * -------------------------------------------------------------------------
   * **2,9 → 5,2 → 4,4 → 3,6.** Cuatro valores en tres semanas, y no es que
   * el número sea difícil de elegir: es que **depende de cuántos hay**, y la
   * cantidad cambió en el medio dos veces. Con cinco zombis lentos, 5,2 era
   * necesario para que la calle diera miedo; con dieciséis que se juntan,
   * 4,4 sigue siendo demasiado. Gus: *"corren muy rápido y se complica
   * cuando se juntan todos"*.
   *
   * Lo interesante es que con el caudal (D-51) **la velocidad importa
   * menos**: si los zombis entran de a uno, la presión la pone el caudal y
   * no la velocidad. Entonces la velocidad queda libre para decidir lo único
   * que de verdad le toca decidir, que es si se puede abrir el hueco en el
   * que uno frena y dispara (D-28, D-30).
   *
   * 2,4 m/s de ventaja abren diez metros en poco más de cuatro segundos, y
   * matar cuesta 1,6 s: entra una muerte por hueco con margen para girar,
   * que es exactamente lo que Gus pidió en la 19C.2 y lo que 4,4 daba
   * justito. **Es el techo de lo lento que puede ser**: con 3,0 la ventaja
   * sería de 3,0 y el barrio volvería a cruzarse caminando, que es el
   * problema de 2,9.
   */
  chaseSpeed: 3.6,
  /**
   * Cuánto tarda en llegar a esa velocidad desde que te ve.
   *
   * No arranca a 5,2: arranca caminando y **apura la marcha** durante este
   * tiempo. Es lo que pidió Gus —*"cuando te ven, tienen que ser un poco
   * agresivos, tienen que apresurar la marcha"*— y lo que lo vuelve legible
   * desde arriba: la cámara es cenital y la única forma de ver que un zombi
   * te detectó es **que cambie de velocidad**. Un zombi que pasa de 1,3 a
   * 5,2 en un cuadro parece un error de red; uno que acelera en un segundo
   * se entiende, y ese segundo es además el aviso para salir corriendo.
   */
  chaseRampUp: 1.0,
  /** Radio de deteccion si hay linea de vision. */
  sightRange: 16,
  /** Angulo total del cono de vision, en grados. */
  sightAngle: 120,
  /** Radio al que detecta sin necesidad de verte (lo escucha/huele). */
  hearRange: 4,
  attackRange: 1.5,
  /** Daño por mordida. 10, de D-31: doce mordidas matan a Gus. */
  attackDamage: 10,
  /** Segundos entre ataques. */
  attackCooldown: 1.4,
  /** Segundos que sigue buscando en el ultimo lugar conocido antes de calmarse. */
  searchDuration: 6,
  /** Distancia maxima a la que se aleja de su zona antes de volver. */
  leashRange: 35,
  collisionRadius: 0.4
};

/**
 * El arma. **Una sola, y por eso es un diccionario de una entrada** (D-29).
 *
 * Hasta la Fase 16.4 habia tres —cuchillo, pistola y bazooka— y el juego
 * tenia un boton para alternarlas. Las tres se fueron: la bazooka en la
 * 16.3, el cuchillo y el cambio de arma en la 16.4. Lo que queda no es
 * "la pistola de antes": es **el arma**, y el jugador no elige nada.
 *
 * ---------------------------------------------------------------------------
 * POR QUE SIGUE SIENDO UNA TABLA
 * ---------------------------------------------------------------------------
 * Un diccionario de una entrada parece de mas, y se podria haber escrito
 * `export const ARMA = { ... }`. No se hizo por una razon concreta: en la
 * 20.8 Gus elige cual de las once armas renderizadas es la suya, y lo que
 * va a cambiar es el contenido de esta entrada, no su forma. Dejarla como
 * tabla mantiene el cambio en un solo lugar.
 *
 * Lo que SI se fueron son `name` y `type`. `name` lo leia la caja del HUD,
 * que se borro con el cambio de arma; `type` separaba `melee` de `hitscan`,
 * y sin cuerpo a cuerpo no hay nada que separar. Quedaron huerfanos y el
 * criterio de la fase no admite constantes huerfanas.
 */
export const WEAPONS = {
  pistol: {
    id: 'pistol',
    /**
     * Daño por tiro. **25**, de D-31: cuatro tiros matan a un zombi normal.
     *
     * Era 34, que mataba en dos. El número no se eligió por el arma sino
     * por la cuenta: 25 × 4 = 100, que es la vida del zombi, **exacto**.
     * Esa exactitud es deliberada y está fijada con pruebas: si alguien
     * sube la vida del zombi a 101, hacen falta cinco tiros y la pelea dura
     * un 25% más sin que nadie lo haya decidido.
     */
    damage: 25,
    range: 28,
    cooldown: 0.4,
    windup: 0.05,
    noiseRadius: 22,
    /*
     * Habia un `spreadDegrees: 2.5` —dispersion en grados, chica pero
     * suficiente para castigar el tiro a maxima distancia— y se fue en la
     * Fase 17.3 bis con D-36.
     *
     * El motivo no es que fuera mucho o poco: es que **con el combate
     * automatico, errar dejo de ser informacion**. El jugador no apunta,
     * asi que un tiro que falla no le enseña nada ni le da nada que
     * corregir. Un sistema que castiga con azar a quien no tomo la decision
     * es solo ruido.
     *
     * Lo que SI sigue impidiendo un tiro es una barrera fisica, y eso lo
     * resuelve el rayo, no el azar (D-36).
     */
    /*
     * Sin municion, sin cargador y sin recarga (D-29, Fase 16.2).
     *
     * Habia `ammoType`, `magazineSize: 12`, `reloadTime: 1.6` y
     * `startingReserve: 24`. El costo de la pistola era quedarse sin balas
     * en el peor momento; ahora el costo es otro y es espacial: para
     * disparar hay que frenar, y frenar con zombis encima es la decision.
     */

    /**
     * Altura a la que vuela la bala, en metros.
     *
     * Decide QUE la detiene. A un metro veinte, a la altura del pecho, un
     * auto de uno setenta la para y un cordon de quince centimetros no.
     * Sin esto, o los tiros pasan por arriba de todo o los frena cualquier
     * baldosa. Es el mismo criterio que la linea de ojos del zombi.
     */
    shotHeight: 1.2,
    /** Medio ancho del cuerpo de un zombi para el rayo. */
    targetRadius: 0.45,

    /**
     * ---------------------------------------------------------------------
     * LA RAFAGA (D-44). Hoy sale UN proyectil, y esta escrito como formula.
     * ---------------------------------------------------------------------
     * ```
     * proyectiles = carriles × repeticiones
     * ```
     *
     * **Los dos ejes se multiplican, no se suman.** Dos carriles por dos
     * repeticiones son cuatro proyectiles, no tres, y esa multiplicacion
     * **es** la escalada de la partida: al final hay seis o siete cartas y
     * el personaje dispara para todos lados.
     *
     * Las cartas de la 19B no tocan estos numeros a mano: suman a uno de
     * los dos ejes. `tiro doble` y `disparos diagonales` suman carriles;
     * `disparo multiple` suma repeticiones.
     *
     * Estan en 1 porque todavia no hay cartas. **Estan escritos igual**
     * porque si la Fase 17 dijera "un tiro" en vez de "una rafaga de uno",
     * la 19B no enchufaria las cartas: reharia el disparo entero, y con
     * numeros de combate ya ajustados encima.
     */
    carriles: 1,
    repeticiones: 1,

    /**
     * Separacion entre carriles, en grados.
     *
     * No se usa con `carriles: 1` —no hay segundo carril que separar— y
     * esta igual, por el mismo motivo que la formula: el dia que una carta
     * agregue un carril, el angulo tiene que ser una decision tomada y no
     * un numero inventado en el apuro.
     *
     * Doce grados sale de la geometria del juego, no del gusto: a diez
     * metros son 2,1 m de separacion entre proyectiles, o sea un poco mas
     * de dos cuerpos de zombi (0,9 m de ancho). Alcanza para que el
     * abanico le pegue a un segundo zombi del grupo sin que se superponga
     * con el primero.
     */
    carrilDegrees: 12

    /*
     * Y habia un `aimAssist: { cono: 14, maxima: 5 }`, el apuntado asistido
     * de las pantallas tactiles. Se fue en la misma tarea, y se cayo solo:
     * existia para **perdonarle el temblor del pulgar al jugador**, y ya no
     * se apunta con el pulgar.
     *
     * Lo que dejo escrito, por si alguna vez vuelve algo parecido: la
     * correccion maxima era deliberadamente mas chica que el cono de
     * busqueda, porque el jugador decidia a quien le tiraba y el juego solo
     * le corregia la mano. Pasando los 6 grados ya se siente como que el
     * juego apunta solo, y acertar deja de tener merito.
     */
  }
};

/**
 * ===========================================================================
 * LA HORDA — el caudal de entrada de una cuadra (19D.1, D-51 y D-52)
 * ===========================================================================
 * Lo pidió Gus el 28/11: que los zombis **no aparezcan todos juntos** y que
 * **no salgan todos del mismo lugar**. Los dos números de acá son las dos
 * mitades de eso, y el primero es la perilla principal del juego nuevo.
 */
export const HORDA = {
  /**
   * Segundos entre dos entradas. **El número más sensible del juego.**
   *
   * -------------------------------------------------------------------------
   * LA CUENTA QUE LO SOSTIENE
   * -------------------------------------------------------------------------
   * Matar un zombi cuesta 1,6 s: cuatro tiros a 0,4 s de cadencia (D-31).
   * Así que el caudal de entrada contra el de salida decide todo:
   *
   *   | Cada | Qué pasa |
   *   |---|---|
   *   | 1,2 s | entran más rápido de lo que se los mata: **no se remonta** |
   *   | 1,6 s | empate exacto. La cuadra no se despeja nunca sola |
   *   | 2,0 s | el jugador gana 0,4 s por muerte. Una cuadra de diez dura unos 20 s |
   *   | 3,0 s | se despeja caminando: deja de haber presión |
   *
   * **2,0 s deja margen pero no regala**, y es lo que Gus describió: *"si no
   * los elimina rápido se van acumulando, y si los va eliminando se va
   * poniendo al día"*. Con 1,6 s el empate es exacto y eso es peor de lo que
   * suena: el resultado depende de un error de puntería, no de una decisión.
   *
   * Y es lo primero que hay que mirar en el teléfono, porque el caudal de
   * salida real no es 1,6 s: hay que girar, correr y volver a frenar.
   */
  segundosEntreApariciones: 2.0,

  /**
   * A cuántos metros, como mínimo, de donde salió la emboscada anterior.
   *
   * Doce metros es **más que el ancho de la calle** (10 m entre cordones), y
   * eso es a propósito: con menos, dos emboscadas podían salir una de cada
   * vereda a la misma altura y seguían leyéndose como el mismo lugar.
   */
  separacionEmboscadas: 12,

  /**
   * Cuántos lugares recordar.
   *
   * Tres, y pocos a propósito. Cada lugar recordado es una zona prohibida de
   * 12 m de radio: con ocho, una cuadra de 100 m se queda sin lugares
   * válidos y el que paga es el jugador, esperando a un zombi que no puede
   * entrar y a una puerta que no abre.
   */
  lugaresRecordados: 3,

  /**
   * ===========================================================================
   * A QUE DISTANCIA PUEDE ENTRAR UNO POR DETRAS. **18 m** (21.1)
   * ===========================================================================
   * Sólo para el tramo cuya puerta está frenando al jugador, y es lo que
   * destrabó el bug que impedía terminar la partida: la esclusa te pide matar
   * a los de la cuadra que **quedó atrás**, y la regla de la emboscada
   * prohibía que un zombi apareciera a tus espaldas. Los que faltaban no
   * podían entrar y la puerta no abría nunca.
   *
   * ---------------------------------------------------------------------------
   * LA REGLA NUNCA FUE "NUNCA ATRAS": ERA "QUE NO SE VEA APARECER"
   * ---------------------------------------------------------------------------
   * Lo que molesta es **verlos aparecer**. La cámara se sienta 7 m detrás de
   * Gus y hasta 14,4 m si el jugador la aleja al máximo (D-23), así que un
   * punto a 18 m detrás de Gus está, en el peor caso, 3,6 m detrás del ojo de
   * la cámara: **fuera de cuadro**. No se lo ve aparecer, se lo ve llegar, que
   * es justo lo que la 19C.3 buscaba.
   *
   * Empezó en 25 por prudencia y la medición dijo que sobraba: quedaban
   * puestos a 20, 22, 23 y 24 m que no podían entrar **estando fuera de la
   * pantalla igual**. Un número prudente que traba la partida no es prudente.
   */
  entradaAtras: 18,

  /**
   * Segundos con la puerta cerrada y sin poder meter a nadie de ese tramo
   * antes de ponerlo donde haya lugar.
   *
   * Es el último recurso y tiene que existir: **un juego que no se puede
   * terminar es peor que un zombi que aparece raro.** Cinco segundos es más de
   * lo que tarda cualquiera de los otros caminos y menos de lo que tarda un
   * jugador en pensar que el juego se colgó.
   */
  esperaPuerta: 5
};

export const NOISE = {
  /** Segundos que un evento de ruido queda "vivo" atrayendo zombis. */
  lifetime: 1.5,
  /** Multiplicador global; subirlo hace el juego mas tenso. */
  rangeMultiplier: 1.0
};

export const PERF = {
  /** Techo de simulacion por frame: evita saltos gigantes al volver de un alt-tab. */
  maxDeltaTime: 1 / 15,
  /**
   * Cuantos zombis pueden estar activos (IA corriendo) a la vez.
   *
   * -------------------------------------------------------------------------
   * ERA 12, Y DESDE LA 19C.1 ES EL TOPE QUE DE VERDAD MANDA
   * -------------------------------------------------------------------------
   * Con 4 a 10 zombis por tramo repartidos en doscientos metros, nunca se
   * llegaba a doce cerca: el tope era teorico y lo que limitaba era el
   * mapa. Con 16 a 22 por tramo pasa a ser lo que decide **cuantos se te
   * pueden juntar encima**, que es justo lo que tiene que decidir.
   *
   * 22 era un tramo entero del peor momento, y la cuenta que lo sostiene es
   * la del corte: con 55 m de radio entran unos 110 m de calle, o sea poco
   * mas de una cuadra. Si el tope fuera menor, **los que sobran esperarian
   * apagados y la puerta tardaria en abrir sin que se vea por que**.
   *
   * -------------------------------------------------------------------------
   * Y DESDE LA 19D.3 VOLVIO A SER UN TECHO Y NO UNA PERILLA
   * -------------------------------------------------------------------------
   * Con el tramo de una cuadra (D-50) un tramo pide 8 a 12, y con el caudal
   * (D-51) entran de a uno cada 2 s: **llegar a veintidos vivos a la vez
   * dejo de ser lo normal y volvio a ser el peor caso**, que es lo que un
   * tope tiene que ser.
   *
   * Se deja en 22 igual, y vale decir por que no se baja a 12: el corte de
   * 55 m alcanza para ver **dos cuadras**, asi que los de la cuadra
   * siguiente entran en rango antes de que la actual este limpia. Bajarlo a
   * la cantidad de un tramo haria que los de adelante esperaran apagados
   * justo cuando el jugador los esta mirando.
   *
   * Lo que cuesta: la reserva son `tope + 6` entidades creadas una vez al
   * cargar, de 12+6=18 a 22+6=28. Diez entidades mas en un grupo de lote
   * dinamico, y la IA de las que esten dentro del corte.
   */
  maxActiveZombies: 22,
  /** Mas alla de esta distancia el zombi deja de actualizar IA. */
  zombieCullDistance: 55,
  /** Tope de resolucion en moviles. Evita renderizar a 3x en pantallas densas. */
  maxDevicePixelRatio: 2
};

/** Semilla por defecto del mundo. Cambiarla cambia toda la generacion. */
export const WORLD_SEED = 20261024;
