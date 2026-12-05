import * as pc from 'playcanvas';
import { ACABADO } from '../world/palette.js';
import { ESCALA } from '../art/styleGuide.js';
import { Animador, Pose, estadoDeGus } from './pose.js';
import { GUS } from '../visual/paleta.js';

/**
 * ===========================================================================
 * GUS — FASE 12.B
 * ===========================================================================
 * El protagonista, construido con primitivas encastradas en una jerarquía
 * que se puede animar. Reemplaza a la cápsula provisional.
 *
 * ---------------------------------------------------------------------------
 * LA FICHA, CERRADA
 * ---------------------------------------------------------------------------
 * El documento 02 marcaba en 🔴 que faltaban vistas de frente, espalda,
 * perfil y cuerpo entero para poder modelarlo. Siguen faltando como
 * dibujos, y eso bloquea un modelo *realista*. No bloquea éste, y vale la
 * pena explicar la diferencia.
 *
 * A veinte metros de cámara Gus mide unos cuarenta píxeles de alto. A esa
 * escala no existen la barba de pocos días, el cierre en diagonal ni la
 * costura del bolsillo: lo único que llega al jugador es la **silueta** y
 * el **valor**. Así que lo que hubo que decidir no fue cómo es la espalda
 * de la campera, sino **qué dos rasgos se exageran** para que Gus sea
 * reconocible de un vistazo. El propio documento 02 ya los nombraba:
 *
 *   1. **El pelo con volumen**, que le da una cabeza más ancha y alta de lo
 *      natural y hace una silueta que ningún zombi tiene.
 *   2. **Las solapas de la campera**, que ensanchan los hombros y crean un
 *      trapecio: hombros anchos, cintura angosta.
 *
 * Las otras decisiones que el 02 dejaba abiertas (🟡), resueltas:
 *
 * | Pregunta | Decisión | Por qué |
 * |---|---|---|
 * | ¿Mochila? | **No** | Redondea la espalda y mata el trapecio de los hombros, que es el rasgo que lo identifica desde arriba |
 * | ¿Guantes? | **Sí, oscuros** | Las manos son lo único de piel que se mueve rápido; con guantes la silueta del brazo queda limpia |
 * | ¿Dónde van las armas? | **En la mano, y nada más** | Eran dos volúmenes guardados —pistola al cinto, cuchillo en la bota— y los dos se fueron en la 16.4; ver abajo |
 * | ¿La bazooka a la espalda? | **No** | Cambiaría la silueta por completo, y además la bazooka ya no existe (16.3) |
 * | ¿Detalle facial? | **Ninguno** | A esa distancia la cara son tres píxeles. El pelo hace todo el trabajo |
 *
 * ---------------------------------------------------------------------------
 * LA JERARQUIA
 * ---------------------------------------------------------------------------
 * Cada parte cuelga de su padre y gira sobre su propio pivote, como un
 * muñeco articulado:
 *
 *     raiz
 *      └ cadera
 *         ├ torso ── hombros ─┬ brazoI ─ antebrazoI ─ manoI
 *         │                   └ brazoD ─ antebrazoD ─ manoD ─ [arma]
 *         │          cuello ── cabeza ── pelo
 *         ├ piernaI ─ pantorrillaI ─ pieI
 *         └ piernaD ─ pantorrillaD ─ pieD
 *
 * El truco de siempre con los pivotes: una pieza gira alrededor de su
 * origen, así que el muslo tiene que colgar de la cadera con su origen
 * ARRIBA, no en el centro. Por eso cada miembro es un contenedor vacío que
 * gira, con la malla desplazada hacia abajo dentro de él.
 */

/**
 * Colores de Gus. **Ninguno se elige acá: salen de `visual/paleta.js`.**
 *
 * ---------------------------------------------------------------------------
 * LA TAREA 22.3, Y POR QUE ESTE BLOQUE ERA EL BUG
 * ---------------------------------------------------------------------------
 * La 12R.0 midio a Gus contra sus dos referencias —el superviviente del
 * panel de `REFERENCIA_VISUAL.png` y la foto `personajes/Gus.jpeg`— y dejo
 * cada color en `GUS`, con el pixel del que salio anotado al lado. El banco
 * visual los muestra pegados a su pixel y la costura no se ve.
 *
 * **Y el modelo no los uso nunca.** Este bloque venia de la fase 12.B, de
 * cuando no habia medicion: siete colores elegidos a ojo, todos mas oscuros
 * que los medidos. El resultado se ve en la captura del juego y no hace
 * falta discutirlo: campera, jean, pelo y remera caian dentro de la misma
 * mancha negra, y lo unico que ubicaba a Gus en el asfalto era el anillo
 * ambar del piso.
 *
 * Los numeros que lo dicen, en luminancia percibida:
 *
 * | Corte | Antes | Ahora |
 * |---|---|---|
 * | Campera contra jean (donde termina el abrigo) | 0,131 | **0,230** |
 * | Campera contra remera (la V del pecho) | 0,035 | **0,508** |
 * | Campera contra pelo (donde termina el cuerpo) | 0,013 | **0,074** |
 *
 * Que la medicion existiera y el modelo no la usara es el tipo de error que
 * no tira un solo mensaje: las dos mitades funcionan, pero no se tocan.
 */
/**
 * El punto medio entre el color base y su muestra iluminada.
 *
 * ---------------------------------------------------------------------------
 * POR QUE NO SE USA LA MUESTRA `_luz` TAL CUAL, Y ES UN ERROR FACIL
 * ---------------------------------------------------------------------------
 * Los colores `cuero_luz` y `pelo_luz` salieron de pixeles del **lado
 * iluminado** de la referencia: son albedo **por** luz, no albedo. Puestos
 * como albedo de una cara que ademas mira al sol, la luz se aplica dos
 * veces, y eso no se ve como "mas brillante": se ve como **otro material**.
 *
 * Se midio: con las solapas, el cuello y las tres puntas del pelo en la
 * muestra `_luz` entera, la campera de cuero negro de Gus se leia marron
 * claro desde la camara del juego. El punto medio conserva el corte de
 * valor —que es para lo que estan— sin cambiar de que esta hecho.
 */
const mediaLuz = (base, luz) => base.map((v, i) => (v + luz[i]) / 2);

const COLOR = {
  /* --- De Gus.jpeg: la campera de cuero negro ----------------------------- */
  /**
   * El cuero, medido #352f32: negro con violeta, nunca 0,0,0.
   *
   * La razon por la que no es negro puro sigue siendo la de la 12.B —sobre
   * asfalto gris, dos negros son una sola mancha— pero ahora el numero sale
   * de la foto y no del tanteo: queda a 0,135 del asfalto.
   */
  campera: GUS.cuero,
  /** El filo del cuero donde pega el sol. Es el color de las solapas. */
  camperaClara: mediaLuz(GUS.cuero, GUS.cuero_luz),
  /** El lado en sombra. Rompe el frente en dos planos y da el volumen. */
  camperaSombra: GUS.cuero_sombra,

  /* --- Del panel de la referencia: el resto (D-24) ------------------------- */
  /** Remera gris de cuello en V. Lo unico claro del torso. */
  remera: GUS.remera,
  jean: GUS.jean,
  piel: GUS.piel,
  /** Pelo castaño oscuro, y las puntas, que son el rasgo de la silueta. */
  pelo: GUS.pelo,
  peloLuz: mediaLuz(GUS.pelo, GUS.pelo_luz),
  /** Zapatillas de lona con la suela clara, que es el borde del paso. */
  bota: GUS.calzado,
  suela: GUS.suela,
  guante: GUS.guante,
  cinturon: GUS.cinturon,
  reloj: GUS.reloj
  /*
   * Habia un `metal`, y era el de las dos armas guardadas —la del cinto y
   * la de la bota—. Se fue con ellas en la 16.4. El metal del arma que SI
   * se ve vive en `characters/armas.js`, que es de donde sale el modelo.
   */
};

/**
 * Medidas, en metros.
 *
 * ---------------------------------------------------------------------------
 * LA CADERA NO ES UN NUMERO: SE DEDUCE DE LA PIERNA
 * ---------------------------------------------------------------------------
 * Primero estaba escrita a mano, y el resultado fue el error clasico de
 * armar un personaje por partes: al bajar la cadera para corregir la
 * altura, lo que pasa NO es que el personaje se achique, sino que se hunde
 * en el piso. La altura total es la misma y los pies quedan enterrados.
 *
 * La cadera tiene que estar exactamente a la altura que necesita la cadena
 * de la pierna para que la suela toque el suelo. Es una invariante, no una
 * preferencia, y se calcula.
 *
 * Lo que queda para elegir son las proporciones. Estan ajustadas para que
 * el total de `ESCALA.gus`, y hay una prueba que lo verifica: si alguien
 * alarga una pierna, la prueba avisa que Gus dejo de medir 1,80.
 */
const PIE_BAJO = 0.1;

const M = {
  torso: 0.54,
  cuello: 0.08,
  cabeza: 0.21,
  muslo: 0.44,
  pantorrilla: 0.4,
  brazo: 0.3,
  antebrazo: 0.28,
  anchoHombros: 0.52,
  anchoCadera: 0.32,

  /** Cuanto sobresale el pelo por encima del craneo. */
  pelo: 0.075,

  /*
   * A que distancia del eje cuelga cada brazo.
   *
   * Antes salia de `anchoHombros * 0.42`, que daba 0,218: con la campera
   * de 0,44 de ancho —0,22 de medio ancho— y brazos de 0,12 de grosor, la
   * mitad del brazo quedaba FUERA del torso y los brazos se veian pegados
   * al aire, como una pose en T mal resuelta.
   *
   * Con 0,195 el brazo apoya contra el costado de la campera y la silueta
   * se cierra.
   */
  offsetBrazo: 0.195
};

/** Altura de la cadera: la que deja la suela apoyada en el piso. */
M.cadera = M.muslo + M.pantorrilla + PIE_BAJO;

/** Alto total, de la suela a la punta del pelo. */
M.alto = M.cadera + (M.torso + M.cuello * 0.4) + (M.cabeza + 0.03 + M.pelo * 0.6);

export class Gus {
  /**
   * @param {pc.Entity} raiz entidad que ya mueve el controlador
   * @param {import('../world/palette.js').Materiales} mats
   */
  constructor(raiz, mats) {
    this.raiz = raiz;
    this.mats = mats;
    this.animador = new Animador(Pose.QUIETO);

    const mat = (c, acabado = ACABADO.tela) => mats.get(c, acabado);

    /** Contenedor que gira al desplomarse, sin tocar la raíz del jugador. */
    this.cuerpo = new pc.Entity('GusCuerpo');
    raiz.addChild(this.cuerpo);

    // --- Cadera -------------------------------------------------------------
    this.cadera = new pc.Entity('Cadera');
    this.cadera.setLocalPosition(0, M.cadera, 0);
    this.cuerpo.addChild(this.cadera);

    this.#pieza(this.cadera, 'Pelvis', 'box', COLOR.jean, [M.anchoCadera, 0.22, 0.26], [0, -0.06, 0]);

    // --- Torso --------------------------------------------------------------
    this.torso = new pc.Entity('Torso');
    this.cadera.addChild(this.torso);

    this.#pieza(this.torso, 'Remera', 'box', COLOR.remera, [0.38, M.torso, 0.24], [0, M.torso / 2, 0]);
    /*
     * La campera va POR ENCIMA de la remera y un poco más ancha, en vez de
     * ser una sola caja. Dos volúmenes apenas separados dan un borde que a
     * contraluz se lee como "lleva algo puesto"; una caja sola se lee como
     * un torso pintado.
     */
    this.#pieza(
      this.torso,
      'Campera',
      'box',
      COLOR.campera,
      [0.44, M.torso * 0.86, 0.3],
      [0, M.torso * 0.52, 0],
      null,
      ACABADO.tela,
      true
    );

    /*
     * LA V DE LA REMERA: la campera va ABIERTA, como en las dos referencias.
     *
     * Es el cambio de la 22.3 que mas se nota desde la camara del juego. La
     * remera de abajo estaba tapada por la caja de la campera y no se veia
     * nunca; este panel asoma dos centimetros por delante, entre las dos
     * solapas, y parte el torso en tres franjas de valor —cuero, gris,
     * cuero— donde antes habia una sola mancha.
     *
     * Son 0,508 de luminancia de diferencia contra el cuero: el corte mas
     * fuerte que tiene Gus, y el unico claro de toda la figura.
     */
    this.#pieza(
      this.torso,
      'Pechera',
      'box',
      COLOR.remera,
      [0.11, M.torso * 0.52, 0.06],
      [0, M.torso * 0.56, -0.135]
    );

    /*
     * LAS SOLAPAS: uno de los dos rasgos que hacen a Gus reconocible.
     *
     * Son dos cuñas giradas hacia afuera en el pecho, y ahora enmarcan la
     * V de la remera en vez de flotar sobre una campera cerrada. Exageradas
     * a proposito: desde arriba convierten los hombros en un trapecio ancho
     * que ningun zombi tiene.
     */
    for (const lado of [-1, 1]) {
      this.#pieza(
        this.torso,
        `Solapa${lado < 0 ? 'I' : 'D'}`,
        'box',
        COLOR.camperaClara,
        [0.13, 0.3, 0.08],
        [lado * 0.135, M.torso * 0.72, -0.15],
        [0, 0, lado * -20]
      );
    }

    /*
     * EL CUELLO DE LA CAMPERA, y existe por la camara.
     *
     * El juego se mira desde 48 grados: lo que mas superficie ocupa de Gus
     * no es el pecho, son los hombros y la espalda. Las solapas, que estan
     * al frente, casi no llegan a esa vista. El cuello parado detras de la
     * nuca si, y es ademas lo que hace que una campera de cuero se lea como
     * una campera de cuero y no como un buzo.
     */
    this.#pieza(
      this.torso,
      'CuelloCampera',
      'box',
      COLOR.camperaClara,
      [0.26, 0.085, 0.11],
      [0, M.torso * 0.96, 0.075]
    );

    /*
     * El cinturon de cuero marron del panel. Se ve poco —un dedo de ancho
     * debajo de la remera— y esta porque es lo que separa el final de la
     * ropa de arriba del principio del jean.
     */
    this.#pieza(
      this.torso,
      'Cinturon',
      'box',
      COLOR.cinturon,
      [0.19, 0.055, 0.08],
      [0, M.torso * 0.14, -0.13]
    );

    // Hombros: la barra de la que cuelgan los brazos.
    this.hombros = new pc.Entity('Hombros');
    this.hombros.setLocalPosition(0, M.torso * 0.92, 0);
    this.torso.addChild(this.hombros);
    this.#pieza(
      this.hombros,
      'Hombreras',
      'box',
      COLOR.campera,
      [M.anchoHombros, 0.14, 0.28],
      [0, 0, 0]
    );

    // --- Cabeza -------------------------------------------------------------
    this.cuello = new pc.Entity('Cuello');
    this.cuello.setLocalPosition(0, M.torso + M.cuello * 0.4, 0);
    this.torso.addChild(this.cuello);

    this.cabeza = new pc.Entity('Cabeza');
    this.cuello.addChild(this.cabeza);
    this.#pieza(
      this.cabeza,
      'Craneo',
      'box',
      COLOR.piel,
      [0.19, M.cabeza, 0.2],
      [0, M.cabeza / 2, 0],
      null,
      ACABADO.tela,
      true
    );

    /*
     * EL PELO: el otro rasgo. Es una caja más ancha y más alta que el
     * cráneo, desplazada hacia atrás, con dos mechones hacia arriba.
     *
     * Está deliberadamente fuera de proporción. A cuarenta píxeles de alto,
     * un pelo "realista" es un borde de un píxel y no existe; este volumen
     * es lo que hace que la cabeza de Gus tenga una forma propia desde
     * cualquier ángulo.
     */
    this.#pieza(this.cabeza, 'Pelo', 'box', COLOR.pelo, [0.23, 0.145, 0.23], [0, M.cabeza * 0.85, 0.01]);
    /*
     * LA NUCA, y es un error que solo se ve en la lamina.
     *
     * El pelo era una tapa apoyada arriba del craneo, asi que de frente
     * estaba bien y **de espaldas Gus era pelado**: la cara posterior de la
     * cabeza quedaba en color piel. En el juego se lo ve casi siempre desde
     * atras, que es justo donde fallaba, y a cuarenta pixeles nadie lo iba a
     * saber nombrar: se iba a ver "raro" y nada mas.
     *
     * De la foto, ademas, sale que el pelo baja corto por la nuca y los
     * costados. Esta pieza es eso.
     */
    this.#pieza(this.cabeza, 'Nuca', 'box', COLOR.pelo, [0.2, 0.12, 0.08], [0, M.cabeza * 0.68, 0.075]);
    /*
     * Las puntas van en el tono claro del pelo, no en el mismo.
     *
     * El volumen de una caja se lee por su sombra propia, y a cuarenta
     * pixeles de alto la sombra propia de un mechon de nueve centimetros no
     * llega. Lo que llega es el cambio de valor: con las tres puntas un
     * tono mas claras, el pelo se lee como pelo revuelto —que es lo que
     * tiene Gus en la foto— y no como un casco.
     */
    this.#pieza(this.cabeza, 'Mechon1', 'box', COLOR.peloLuz, [0.09, 0.09, 0.1], [-0.04, M.cabeza + 0.03, 0.03], [0, 0, 16]);
    this.#pieza(this.cabeza, 'Mechon2', 'box', COLOR.peloLuz, [0.07, 0.07, 0.09], [0.05, M.cabeza + 0.02, 0.0], [0, 0, -12]);
    this.#pieza(this.cabeza, 'Mechon3', 'box', COLOR.peloLuz, [0.06, 0.07, 0.08], [0.0, M.cabeza + 0.025, -0.06], [0, 0, 6]);

    // --- Brazos -------------------------------------------------------------
    this.brazoI = this.#miembro(this.hombros, 'BrazoI', -1, M.brazo, 0.12, COLOR.campera, M.offsetBrazo);
    this.brazoD = this.#miembro(this.hombros, 'BrazoD', 1, M.brazo, 0.12, COLOR.campera, M.offsetBrazo);

    this.codoI = this.#segmento(this.brazoI, 'AntebrazoI', M.brazo, M.antebrazo, 0.1, COLOR.campera);
    this.codoD = this.#segmento(this.brazoD, 'AntebrazoD', M.brazo, M.antebrazo, 0.1, COLOR.campera);

    // Guantes. Oscuros, para que el brazo termine en una silueta limpia.
    this.manoI = this.#punta(this.codoI, 'ManoI', M.antebrazo, 0.1, COLOR.guante);
    this.manoD = this.#punta(this.codoD, 'ManoD', M.antebrazo, 0.1, COLOR.guante);

    /**
     * Anclaje del arma, en la mano derecha (tarea 12.12).
     *
     * Es un contenedor vacío. Quien equipe un arma la cuelga acá y se mueve
     * sola con la animación, sin que el arma tenga que saber nada del
     * personaje.
     */
    /* El reloj de la muñeca derecha, del panel de la referencia (D-24). */
    this.#pieza(this.codoD, 'Reloj', 'box', COLOR.reloj, [0.11, 0.045, 0.11], [0, -M.antebrazo + 0.04, 0]);

    this.anclaArma = new pc.Entity('AnclaArma');
    this.anclaArma.setLocalPosition(0, -0.06, -0.04);
    this.manoD.addChild(this.anclaArma);

    // --- Piernas ------------------------------------------------------------
    // Los muslos SI proyectan: son los que separan las piernas en la sombra
    // y los que hacen que un caminar se lea desde arriba.
    this.piernaI = this.#miembro(this.cadera, 'PiernaI', -1, M.muslo, 0.14, COLOR.jean, 0.09, true);
    this.piernaD = this.#miembro(this.cadera, 'PiernaD', 1, M.muslo, 0.14, COLOR.jean, 0.09, true);

    this.rodillaI = this.#segmento(this.piernaI, 'PantorrillaI', M.muslo, M.pantorrilla, 0.12, COLOR.jean);
    this.rodillaD = this.#segmento(this.piernaD, 'PantorrillaD', M.muslo, M.pantorrilla, 0.12, COLOR.jean);

    this.#pie(this.rodillaI, 'PieI', M.pantorrilla);
    this.#pie(this.rodillaD, 'PieD', M.pantorrilla);

    /*
     * ---------------------------------------------------------------------
     * ACA HABIA DOS ARMAS GUARDADAS, Y LAS DOS SE FUERON EN LA 16.4
     * ---------------------------------------------------------------------
     * Una pistola al cinto y un cuchillo en la bota. No eran interactivos:
     * eran dos volúmenes que rompían la línea recta de la cadera y la
     * pierna, y que contaban que el personaje estaba preparado. Ocho
     * triángulos cada uno.
     *
     * Se fueron por dos motivos distintos, y conviene separarlos:
     *
     * - **El cuchillo de la bota** era una funda de un arma que el juego ya
     *   no tiene. No molestaba a nadie y nadie lo habría notado, y eso es
     *   exactamente lo que lo hace peligroso: un modelo que cuenta algo
     *   falso sobre las reglas.
     * - **La pistola del cinto** se escondía cuando estaba en la mano, con
     *   `mostrarPistolaAlCinto()`. Con un arma sola, el arma está SIEMPRE en
     *   la mano, así que la del cinto quedaba apagada toda la partida: una
     *   pieza que no se ve nunca y un método que recibía siempre `false`.
     *
     * Lo que se pierde es silueta en la cadera, y está anotado a propósito:
     * si Gus se ve demasiado liso de perfil, la respuesta NO es devolver la
     * funda —no hay qué guardar ahí— sino resolverlo en la 20.4, donde Gus
     * pasa a ser un `.glb` del banco.
     */
  }

  // =========================================================================
  // CONSTRUCCION
  // =========================================================================

  /**
   * @param {boolean} [sombra] si la pieza proyecta sombra
   *
   * Casi ninguna lo hace, y es deliberado. Cada pieza que proyecta cuesta
   * una llamada de dibujo EXTRA en el mapa de sombras: con veinticuatro
   * piezas, Gus solo costaba cuarenta y ocho. A veinte metros de camara la
   * sombra de un mechon de pelo cae dentro de la sombra del cuerpo y no se
   * distingue; lo unico que hace falta para que la figura se apoye en el
   * piso son los volumenes grandes.
   *
   * Es la misma medida que ya se habia tomado con los zombis.
   */
  #pieza(padre, nombre, tipo, color, escala, pos, rot = null, acabado = ACABADO.tela, sombra = false) {
    const e = new pc.Entity(nombre);
    e.addComponent('render', {
      type: tipo,
      material: this.mats.get(color, acabado),
      castShadows: sombra
    });
    e.setLocalScale(escala[0], escala[1], escala[2]);
    e.setLocalPosition(pos[0], pos[1], pos[2]);
    if (rot) e.setLocalEulerAngles(rot[0], rot[1], rot[2]);
    padre.addChild(e);
    return e;
  }

  /**
   * Un miembro que cuelga: pivote arriba, malla hacia abajo.
   *
   * Es el detalle que hace que todo funcione. Una caja gira alrededor de su
   * origen; si la malla estuviera centrada en el pivote, el muslo rotaría
   * alrededor de su propio medio y la pierna se partiría.
   */
  #miembro(padre, nombre, lado, largo, grosor, color, offsetX = 0, sombra = false) {
    const pivote = new pc.Entity(nombre);
    const x = lado * (offsetX || M.anchoHombros * 0.42);
    pivote.setLocalPosition(x, 0, 0);
    padre.addChild(pivote);
    this.#pieza(
      pivote,
      `${nombre}_m`,
      'box',
      color,
      [grosor, largo, grosor],
      [0, -largo / 2, 0],
      null,
      ACABADO.tela,
      sombra
    );
    return pivote;
  }

  /** El segmento siguiente: cuelga del extremo de su padre. */
  #segmento(padre, nombre, largoPadre, largo, grosor, color) {
    const pivote = new pc.Entity(nombre);
    pivote.setLocalPosition(0, -largoPadre, 0);
    padre.addChild(pivote);
    this.#pieza(pivote, `${nombre}_m`, 'box', color, [grosor, largo, grosor], [0, -largo / 2, 0]);
    return pivote;
  }

  /** La punta del miembro: mano o similar. */
  #punta(padre, nombre, largoPadre, tam, color) {
    const pivote = new pc.Entity(nombre);
    pivote.setLocalPosition(0, -largoPadre, 0);
    padre.addChild(pivote);
    this.#pieza(pivote, `${nombre}_m`, 'box', color, [tam, tam, tam], [0, -tam / 2, 0]);
    return pivote;
  }

  #pie(padre, nombre, largoPadre) {
    const pivote = new pc.Entity(nombre);
    pivote.setLocalPosition(0, -largoPadre, 0);
    padre.addChild(pivote);
    // El pie sale hacia adelante (-Z), que es el frente del modelo.
    this.#pieza(pivote, `${nombre}_m`, 'box', COLOR.bota, [0.13, 0.1, 0.26], [0, -0.05, -0.05]);
    /*
     * La suela, que es lo unico claro de los pies y el motivo por el que
     * esta: desde 48 grados los pies estan casi debajo del cuerpo y en su
     * propia sombra. El borde claro de la suela es lo que hace que el paso
     * se vea, y que el paso se vea es lo que hace que Gus parezca caminar
     * en vez de deslizarse.
     */
    this.#pieza(pivote, `${nombre}_suela`, 'box', COLOR.suela, [0.135, 0.03, 0.265], [0, -0.095, -0.05]);
    return pivote;
  }

  // =========================================================================
  // ANIMACION
  // =========================================================================

  /**
   * @param {number} dt
   * @param {object} situacion
   * @param {number} situacion.velocidad m/s
   * @param {boolean} situacion.vivo
   * @param {boolean} [situacion.apuntando] si hay un zombi tomado de blanco
   *
   * La animacion es una LECTURA del estado del juego, no una copia: no hay
   * una maquina de estados propia que haya que mantener sincronizada. Que
   * animacion le toca lo decide `estadoDeGus`, que vive en `pose.js`
   * porque ahi se puede probar sin levantar un navegador.
   */
  update(dt, situacion) {
    const { velocidad = 0, vivo = true, apuntando = false } = situacion;

    this.animador.pedir(estadoDeGus({ velocidad, vivo, apuntando }));
    this.animador.update(dt, velocidad);
    this.aplicar(this.animador.pose());
  }

  /** Pide un gesto de una sola vez. */
  gesto(cual) {
    this.animador.pedir(cual);
  }

  /** Lleva los números de una pose a la jerarquía. */
  aplicar(p) {
    this.cuerpo.setLocalEulerAngles(-p.desplome, 0, 0);
    this.cadera.setLocalPosition(0, M.cadera + p.cadera, 0);

    this.torso.setLocalEulerAngles(p.torso, p.torsoGiro, 0);
    this.cabeza.setLocalEulerAngles(p.cabeza, p.cabezaGiro, 0);

    /*
     * Tres grados de apertura, no seis: lo justo para que los brazos no
     * queden paralelos como palos, sin que se despeguen del torso. Encima
     * de eso va `cruza`, que lleva la mano hacia el eje del cuerpo (22.4):
     * es lo que hace que apuntar se vea como un arma tomada con las dos
     * manos y no como dos brazos estirados en paralelo.
     *
     * **El signo se midio, no se dedujo**, y la primera version estaba al
     * reves: un miembro que cuelga hacia -Y, rotado en Z por t, se va a
     * `x' = L·sen t`. El brazo izquierdo vive en -X, asi que para traerlo
     * al centro hace falta t POSITIVO, y el derecho al reves. Puesto mal,
     * apuntar abria los brazos en cruz en vez de juntarlos sobre el arma.
     * Es el mismo error de signo que en la 12.B dejo a Gus disparando
     * hacia atras media fase, y por eso queda la cuenta escrita.
     */
    this.brazoI.setLocalEulerAngles(p.brazoI, 0, -3 + p.cruzaI);
    this.brazoD.setLocalEulerAngles(p.brazoD, 0, 3 - p.cruzaD);
    this.codoI.setLocalEulerAngles(-p.codoI, 0, 0);
    this.codoD.setLocalEulerAngles(-p.codoD, 0, 0);

    this.piernaI.setLocalEulerAngles(p.piernaI, 0, 0);
    this.piernaD.setLocalEulerAngles(p.piernaD, 0, 0);
    this.rodillaI.setLocalEulerAngles(-p.rodillaI, 0, 0);
    this.rodillaD.setLocalEulerAngles(-p.rodillaD, 0, 0);
  }

  /** Alto del modelo, de la suela a la punta del pelo. */
  get altura() {
    return M.alto;
  }

  /**
   * A que altura queda la suela. Tiene que ser cero.
   *
   * Existe para poder PROBARLO: un personaje medio enterrado en el asfalto
   * se ve mal y no tira ningun error.
   */
  get alturaDeLaSuela() {
    return M.cadera - (M.muslo + M.pantorrilla + PIE_BAJO);
  }
}

export { Pose };
export const MEDIDAS = M;
export const COLORES_GUS = COLOR;
