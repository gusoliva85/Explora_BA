import * as pc from 'playcanvas';
import { COLORS, ACABADO } from './palette.js';
import * as kitArbol from '../visual/kit/arbol.js';
import * as kitMobiliario from '../visual/kit/mobiliario.js';
import * as modelos from '../visual/modelos.js';

/**
 * ===========================================================================
 * BIBLIOTECA DE PROPS
 * ===========================================================================
 * Cada objeto de la calle, armado con piezas. Low-poly no quiere decir
 * "un cubo pintado": quiere decir pocas formas, pero las correctas.
 *
 * A la distancia de camara del juego (unos 20 m, 57 grados) un metro ocupa
 * cerca de 58 pixeles. Un arbol de cuatro metros es una figura grande en
 * pantalla, asi que tiene que tener tronco, copa y sombra propia o se lee
 * como una mancha verde.
 *
 * ---------------------------------------------------------------------------
 * REGLAS DE CONSTRUCCION
 * ---------------------------------------------------------------------------
 *  - Entre 3 y 8 piezas por prop. Menos y es un cubo; mas y no se nota.
 *  - La SILUETA manda. Desde arriba se ve sobre todo el contorno: un
 *    contenedor se reconoce por la tapa que sobresale, una parada de
 *    colectivo por el techo volado.
 *  - Todo lo que mida mas de medio metro proyecta sombra. La sombra es lo
 *    que lo apoya en el piso.
 *  - Nada de materiales nuevos: todos salen del cache compartido.
 *  - El origen de cada prop esta en el PISO y centrado, para poder
 *    colocarlo con la coordenada del suelo sin hacer cuentas.
 */

/**
 * Ayudante para armar props. Acumula piezas bajo una raiz comun.
 */
class Armador {
  /**
   * @param {string} nombre
   * @param {import('./palette.js').Materiales} mats
   */
  constructor(nombre, mats) {
    this.raiz = new pc.Entity(nombre);
    this.mats = mats;
    this.piezas = 0;
  }

  /**
   * Agrega una pieza.
   *
   * @param {string} tipo primitiva: box, cylinder, sphere, cone, capsule
   * @param {number[]} pos [x, y, z] con y = base de la pieza, no su centro
   * @param {number[]} esc [ancho, alto, profundidad]
   * @param {number[]} color
   * @param {object} [opt]
   */
  add(tipo, pos, esc, color, opt = {}) {
    const e = new pc.Entity(`${this.raiz.name}_${this.piezas++}`);
    e.addComponent('render', {
      type: tipo,
      material: this.mats.get(color, opt.acabado ?? ACABADO.revoque),
      // Por debajo de medio metro la sombra no aporta y si cuesta.
      /*
       * Umbral de sombra. Antes era medio metro y entraba casi todo. A un
       * metro, las piezas que dejan de proyectar son las que de todos
       * modos quedaban escondidas bajo el prop: ruedas, manijas, barandas.
       * Se gana mucho en llamadas de dibujo y no se nota.
       */
      castShadows: opt.sombra ?? esc[1] > 1.0
    });
    e.setLocalScale(esc[0], esc[1], esc[2]);
    // El eje Y de las primitivas esta centrado: se compensa aca para poder
    // pensar en "apoyado sobre el piso".
    e.setLocalPosition(pos[0], pos[1] + esc[1] / 2, pos[2]);
    if (opt.rot) e.setLocalEulerAngles(opt.rot[0], opt.rot[1], opt.rot[2]);
    this.raiz.addChild(e);
    return e;
  }

  /** Termina y devuelve la raiz. */
  fin() {
    return this.raiz;
  }
}

/* =========================================================================
   VEGETACION
   ========================================================================= */

/**
 * Arbol de vereda. Lo diseña `src/visual/kit/arbol.js` (12R.6).
 *
 * Aca solo queda el enganche: el kit necesita un `Armador` y este archivo
 * es el que lo tiene. El arbol viejo —un cilindro y tres esferas— se fue
 * entero: era textualmente lo que el prompt maestro prohibe.
 */
export function arbol(mats, rng) {
  const a = new Armador('Arbol', mats);

  /*
   * El cantero va siempre: es geometria nuestra, tiene que calzar con la
   * vereda y es muy porteño. Lo que cambia es el arbol de arriba.
   */
  kitArbol.cantero(a);

  const cual = rng.chance(0.5) ? 'arbol-01' : 'arbol-02';
  const alto = rng.range(5.2, 7.0);
  const modelo = modelos.instanciar(cual, { alto });
  if (modelo) {
    modelo.setLocalEulerAngles(0, rng.range(0, 360), 0);
    a.fin().addChild(modelo);
    return a.fin();
  }

  // Sin modelo cargado, el de geometria. No es tan bueno y no deberia
  // verse nunca, pero el juego no se queda sin arboles por una descarga.
  kitArbol.construir(a, rng, { sinCantero: true });
  return a.fin();
}

/* =========================================================================
   BASURA
   ========================================================================= */

/** Contenedor de basura: cuerpo, tapa volada y dos ruedas. */
export function contenedor(mats, rng) {
  const a = new Armador('Contenedor', mats);
  a.add('box', [0, 0.18, 0], [1.9, 1.05, 1.0], COLORS.binGreen, { acabado: ACABADO.chapa });
  // La tapa sobresale: es lo que lo hace reconocible desde arriba.
  a.add('box', [0, 1.2, 0.04], [2.05, 0.14, 1.15], COLORS.metalDark, { acabado: ACABADO.chapa });
  // Manija frontal.
  a.add('box', [0, 0.78, -0.55], [1.1, 0.08, 0.1], COLORS.metalDark, { acabado: ACABADO.metal });
  for (const dx of [-0.72, 0.72]) {
    a.add('cylinder', [dx, 0, 0.3], [0.34, 0.18, 0.34], COLORS.tire, {
      acabado: ACABADO.revoque,
      rot: [0, 0, 90],
      sombra: false
    });
  }
  if (rng.chance(0.4)) {
    // Tapa entreabierta con una bolsa asomando.
    a.add('sphere', [0.3, 1.2, 0], [0.7, 0.5, 0.6], COLORS.bag, { acabado: ACABADO.tela });
  }
  return a.fin();
}

/** Monton de bolsas de residuos contra la pared. */
export function bolsas(mats, rng) {
  const a = new Armador('Bolsas', mats);
  const n = rng.int(3, 6);
  for (let i = 0; i < n; i++) {
    const r = rng.range(0.3, 0.52);
    a.add(
      'sphere',
      [rng.range(-0.8, 0.8), 0, rng.range(-0.5, 0.5)],
      [r * 2, r * 1.7, r * 2],
      rng.chance(0.25) ? COLORS.rubble : COLORS.bag,
      { acabado: ACABADO.tela, sombra: r > 0.4 }
    );
  }
  return a.fin();
}

/** Cesto de basura de vereda: canasto calado sobre un poste. */
export function cesto(mats) {
  const a = new Armador('Cesto', mats);
  kitMobiliario.cesto(a);
  return a.fin();
}

/* =========================================================================
   MOBILIARIO URBANO
   ========================================================================= */

/**
 * Parada de colectivo: dos postes, techo volado, banco y cartel.
 * El techo volado es la silueta que la identifica desde arriba.
 */
export function paradaColectivo(mats) {
  const a = new Armador('Parada', mats);
  kitMobiliario.parada(a);
  return a.fin();
}

/**
 * Kiosco de esquina. Uno de los objetos mas reconocibles de una cuadra
 * portena: cuerpo chico, toldo que sobresale y mostrador.
 */
export function kiosco(mats, rng) {
  const a = new Armador('Kiosco', mats);
  a.add('box', [0, 0, 0], [3.2, 2.7, 2.4], COLORS.facade[2], { acabado: ACABADO.revoque });
  // Toldo volado, el acento de color.
  a.add('box', [0, 2.3, -1.5], [3.6, 0.16, 1.3], rng.pick(COLORS.toldo), {
    acabado: ACABADO.tela
  });
  // Mostrador y vitrina.
  a.add('box', [0, 0.9, -1.25], [2.8, 0.12, 0.5], COLORS.wood, { acabado: ACABADO.madera });
  a.add('box', [0, 1.05, -1.2], [2.6, 1.1, 0.1], COLORS.glass, { acabado: ACABADO.vidrio });
  // Cartel sobre el toldo.
  a.add('box', [0, 2.75, -0.9], [2.4, 0.55, 0.1], COLORS.metalDark, { acabado: ACABADO.pintura });
  return a.fin();
}

/** Banco de plaza: asiento, respaldo y patas. */
export function banco(mats) {
  const a = new Armador('Banco', mats);
  kitMobiliario.banco(a);
  return a.fin();
}

/**
 * Semaforo. Los tres circulos de color son los unicos colores puros de
 * toda la escena, asi que marcan la esquina de lejos.
 */
export function semaforo(mats) {
  const a = new Armador('Semaforo', mats);
  kitMobiliario.semaforo(a);
  return a.fin();
}

/** Cartel de nombre de calle: poste con dos chapas cruzadas. */
export function carteCalle(mats, rng, args = {}) {
  const a = new Armador('CartelCalle', mats);
  kitMobiliario.chapaDeCalle(a, { material: args.material });
  return a.fin();
}

/**
 * Cartel de direccion: una chapa sobre dos caños, de cara a la calle.
 *
 * ---------------------------------------------------------------------------
 * NO ES EL CARTEL DE ESQUINA, Y LA DIFERENCIA ES D-40
 * ---------------------------------------------------------------------------
 * El de esquina —`carteCalle`— es **decorado**: esta para que el barrio se
 * vea como un barrio. Nadie frena a leer una chapa a veinte metros de camara
 * mientras lo persiguen, y por eso el nombre informativo se mudo a la
 * brujula (D-38, 18.14).
 *
 * Este es otra cosa: marca **los seis lugares del recorrido real**, los que
 * Gus dio por su nombre, mas las siete puertas. No orienta —de eso se
 * encarga la brujula— sino que **da lugar**: convierte una cuadra generica
 * en "Maza 379".
 *
 * Por eso es grande y va a la altura de la vista, no en un poste de tres
 * metros: tiene que poder leerse de pasada aunque uno no lo este buscando.
 */
export function carteDireccion(mats, rng, args = {}) {
  const a = new Armador('CartelDireccion', mats);
  const ancho = args.ancho ?? 3.2;

  // Dos caños, uno a cada punta.
  for (const dx of [-ancho / 2 + 0.25, ancho / 2 - 0.25]) {
    a.add('cylinder', [dx, 0, 0], [0.09, 2.3, 0.09], COLORS.metalDark, {
      acabado: ACABADO.metal
    });
  }
  // La chapa. El `material` viene de afuera porque lleva texto (12R.5).
  const chapa = a.add('box', [0, 1.75, 0], [ancho, 0.62, 0.08], COLORS.metal, {
    acabado: ACABADO.chapa,
    sombra: true
  });
  if (args.material) chapa.render.meshInstances[0].material = args.material;
  return a.fin();
}

/**
 * La puerta de la esclusa (D-37, 19A.3).
 *
 * ===========================================================================
 * NO ES UN OBSTACULO: ES UNA REGLA
 * ===========================================================================
 * El ejercito selló la ciudad cuadra por cuadra (D-43), y esto es lo que
 * queda del operativo: una puerta corrediza que cruza los dieciseis metros
 * de calle —calzada y las dos veredas— y **que no abre hasta que no quede
 * un zombi vivo en el tramo**.
 *
 * Es el corazon del juego nuevo. Todo lo demas —el combate automatico, el
 * recorrido de ida, las cartas— existe alrededor de esto.
 *
 * ---------------------------------------------------------------------------
 * TIENE QUE VERSE DESDE LEJOS, Y POR ESO ES ALTA
 * ---------------------------------------------------------------------------
 * Si el jugador la descubre al chocarla, el tramo se siente como un pasillo
 * con un error al final. Si la ve a cincuenta metros, el tramo se siente
 * como una sala — y eso cambia como se juega: se pelea distinto cuando uno
 * sabe que la salida esta cerrada.
 *
 * Por eso mide tres metros y medio y lleva franjas de peligro: a veinte
 * metros de camara cenital, lo que llega de un objeto es su altura contra
 * el fondo y el contraste de sus bandas.
 *
 * ---------------------------------------------------------------------------
 * DOS HOJAS, Y ESO NO ES DECORACION
 * ---------------------------------------------------------------------------
 * Abre corriendose a los costados, que es una animacion de posicion: barata,
 * sin particulas, y legible desde arriba porque lo que cambia es **el
 * hueco**, no un color.
 *
 * Las hojas son hijas con nombre —`HojaIzq` y `HojaDer`— para que el juego
 * pueda moverlas sin tener que adivinar cual es cual.
 */
export function puertaEsclusa(mats, rng, args = {}) {
  const a = new Armador('PuertaEsclusa', mats);
  const ancho = args.ancho ?? 16;
  const alto = 3.5;
  const hoja = ancho / 2;

  // El marco: dos columnas de hormigon, una a cada punta.
  for (const dx of [-ancho / 2 - 0.4, ancho / 2 + 0.4]) {
    a.add('box', [dx, 0, 0], [0.8, alto + 0.4, 0.8], COLORS.rubble, {
      acabado: ACABADO.revoque,
      sombra: true
    });
  }

  /*
   * Las dos hojas. Se arman como entidades propias para poder correrlas:
   * el `Armador` devuelve la pieza, asi que se le cuelga lo demas encima.
   */
  for (const [nombre, signo] of [
    ['HojaIzq', -1],
    ['HojaDer', 1]
  ]) {
    const pieza = a.add('box', [(signo * hoja) / 2, 0, 0], [hoja, alto, 0.35], COLORS.metal, {
      acabado: ACABADO.persiana,
      sombra: true
    });
    pieza.name = nombre;

    /*
     * Franjas de peligro: lo que la hace legible desde veinte metros.
     *
     * Llevan **el nombre de su hoja como prefijo**, y no es cosmético: al
     * abrir, la puerta corre las hojas, y una franja que se quede quieta
     * deja una banda negra atravesada en la calle con el paso ya libre.
     * Pasó, y se vio en la primera captura: la puerta figuraba abierta —sin
     * colisión y sin cartel— y en pantalla seguía tapando todo.
     *
     * No se cuelgan como hijas de la hoja porque la hoja es una caja
     * **escalada**, y un hijo heredaría ese escalado. Así que son
     * hermanas con apellido, y quien las mueve las junta por el nombre.
     */
    for (let i = 0; i < 3; i++) {
      const franja = a.add(
        'box',
        [(signo * hoja) / 2, 0.5 + i * 1.1, -0.2],
        [hoja * 0.92, 0.3, 0.08],
        i % 2 === 0 ? COLORS.paintYellow : COLORS.metalDark,
        { acabado: ACABADO.pintura, sombra: false }
      );
      franja.name = `${nombre}_franja${i}`;
    }
  }

  return a.fin();
}

/** Farol de vereda. De dia es mobiliario, no una luz. */
export function farol(mats) {
  const a = new Armador('Farol', mats);
  kitMobiliario.farol(a);
  return a.fin();
}

/* =========================================================================
   OBSTACULOS
   ========================================================================= */

/**
 * Barricada: dos caballetes y tablones cruzados.
 *
 * Es el obstaculo que obliga a elegir ruta, asi que tiene que leerse como
 * "no se pasa" de un vistazo. Los tablones en diagonal son lo que lo
 * comunica; una pared lisa se leeria como decorado.
 */
export function barricada(mats, rng) {
  const a = new Armador('Barricada', mats);
  const ancho = 4.2;

  for (const dx of [-ancho / 2 + 0.2, ancho / 2 - 0.2]) {
    a.add('box', [dx, 0, 0], [0.5, 1.0, 0.5], COLORS.metalDark, { acabado: ACABADO.metal });
  }
  for (let i = 0; i < 4; i++) {
    const y = 0.35 + i * 0.28;
    a.add('box', [rng.range(-0.15, 0.15), y, rng.range(-0.1, 0.1)], [ancho, 0.22, 0.14], COLORS.wood, {
      acabado: ACABADO.madera,
      rot: [0, 0, rng.range(-4, 4)]
    });
  }
  // Dos tablones en aspa, que es lo que la vuelve inconfundible.
  for (const signo of [1, -1]) {
    a.add('box', [0, 0.55, 0.12], [ancho * 0.95, 0.18, 0.1], COLORS.wood, {
      acabado: ACABADO.madera,
      rot: [0, 0, signo * 16]
    });
  }
  // Cinta de peligro.
  a.add('box', [0, 1.02, -0.12], [ancho, 0.12, 0.06], COLORS.paintYellow, {
    acabado: ACABADO.pintura,
    sombra: false
  });
  return a.fin();
}

/** Escombros: pedazos de mamposteria desparramados. */
export function escombros(mats, rng) {
  const a = new Armador('Escombros', mats);
  const n = rng.int(5, 9);
  for (let i = 0; i < n; i++) {
    const s = rng.range(0.25, 0.7);
    a.add(
      'box',
      [rng.range(-1.2, 1.2), 0, rng.range(-0.9, 0.9)],
      [s, s * rng.range(0.3, 0.7), s * rng.range(0.6, 1.2)],
      rng.chance(0.3) ? COLORS.brick : COLORS.rubble,
      { acabado: ACABADO.revoque, rot: [0, rng.range(0, 360), 0], sombra: s > 0.45 }
    );
  }
  return a.fin();
}

/** Valla de obra: chapa corrugada sobre pies de hormigon. */
export function valla(mats, largo = 4) {
  const a = new Armador('Valla', mats);
  a.add('box', [0, 0.1, 0], [largo, 1.8, 0.12], COLORS.metal, { acabado: ACABADO.persiana });
  for (const dx of [-largo / 2 + 0.3, largo / 2 - 0.3]) {
    a.add('box', [dx, 0, 0], [0.7, 0.2, 0.6], COLORS.rubble, { acabado: ACABADO.revoque });
  }
  return a.fin();
}

/* =========================================================================
   VEHICULOS
   ========================================================================= */

/**
 * Auto abandonado.
 *
 * Antes era una caja con otra caja encima. Ahora tiene carroceria, cabina
 * mas angosta, cuatro ruedas, parabrisas y luces: a esta distancia de
 * camara la diferencia se nota muchisimo.
 */
export function auto(mats, rng, { esTaxi = false, color } = {}) {
  const a = new Armador(esTaxi ? 'Taxi' : 'Auto', mats);

  /*
   * ===========================================================================
   * EL AUTO DE VERDAD (22.7)
   * ===========================================================================
   * Siete modelos del Realistic Car Pack (CC0), convertidos del OBJ con
   * `tools/obj-a-glb.mjs`. Vienen **en metros**, así que entran con escala 1:
   * el taxi mide 1,81 × 1,31 × 4,22 y el prop de cajas que había acá medía
   * 1,82 × 4,3. La silueta es la misma; lo que cambia es que ahora es un auto.
   *
   * Y el taxi tiene su propio modelo, que importa más de lo que parece: es el
   * único vehículo que el jugador **reconoce desde una cuadra** y lo que hace
   * que la calle se lea como Buenos Aires y no como una calle cualquiera.
   *
   * El de geometría sigue abajo, y sigue por el mismo motivo que el del árbol:
   * si una descarga falla, el juego no se queda sin cobertura — y la cobertura
   * no es decoración, es de lo que el jugador se esconde (19C.6).
   */
  const cual = esTaxi
    ? 'auto-taxi'
    : rng.chance(0.12)
      ? 'auto-patrulla'
      : rng.pick(modelos.AUTOS_COMUNES);
  const modelo = modelos.instanciar(cual, { escala: 1 });
  if (modelo) {
    const raiz = a.fin();
    raiz.addChild(modelo);
    return raiz;
  }

  const cuerpo = esTaxi ? COLORS.taxi : color ?? rng.pick(COLORS.car);
  const largo = 4.3;
  const ancho = 1.82;

  // Ruedas primero: van debajo de todo.
  for (const dz of [-1.35, 1.35]) {
    for (const dx of [-ancho / 2, ancho / 2]) {
      a.add('cylinder', [dx, 0.05, dz], [0.62, 0.26, 0.62], COLORS.tire, {
        acabado: ACABADO.revoque,
        rot: [0, 0, 90],
        sombra: false
      });
    }
  }

  a.add('box', [0, 0.38, 0], [ancho, 0.62, largo], cuerpo, { acabado: ACABADO.chapa });
  // Cabina: mas angosta y corrida hacia atras, que es lo que da la silueta.
  a.add('box', [0, 1.0, 0.15], [ancho * 0.88, 0.62, largo * 0.48], cuerpo, {
    acabado: ACABADO.chapa
  });
  // Vidrios.
  a.add('box', [0, 1.05, -0.88], [ancho * 0.8, 0.5, 0.1], COLORS.glass, {
    acabado: ACABADO.vidrio,
    sombra: false
  });
  a.add('box', [0, 1.05, 1.2], [ancho * 0.8, 0.46, 0.1], COLORS.glass, {
    acabado: ACABADO.vidrio,
    sombra: false
  });
  // Luces.
  a.add('box', [0, 0.52, -largo / 2], [ancho * 0.82, 0.16, 0.08], COLORS.paint, {
    acabado: ACABADO.pintura,
    sombra: false
  });
  a.add('box', [0, 0.52, largo / 2], [ancho * 0.82, 0.16, 0.08], COLORS.toldo[0], {
    acabado: ACABADO.pintura,
    sombra: false
  });

  if (esTaxi) {
    // Techo amarillo y baliza: se reconoce a una cuadra.
    a.add('box', [0, 1.62, 0.15], [ancho * 0.9, 0.1, largo * 0.5], COLORS.taxiTecho, {
      acabado: ACABADO.chapa
    });
    a.add('box', [0, 1.72, 0.1], [0.5, 0.18, 0.22], COLORS.taxiTecho, {
      acabado: ACABADO.pintura,
      sombra: false
    });
  }
  return a.fin();
}

/** Colectivo abandonado: caja larga, franja de linea y ventanillas. */
export function colectivo(mats, rng) {
  const a = new Armador('Colectivo', mats);
  const largo = 11;
  const ancho = 2.5;

  for (const dz of [-3.6, 2.2, 3.6]) {
    for (const dx of [-ancho / 2, ancho / 2]) {
      a.add('cylinder', [dx, 0.05, dz], [0.9, 0.3, 0.9], COLORS.tire, {
        acabado: ACABADO.revoque,
        rot: [0, 0, 90],
        sombra: false
      });
    }
  }

  a.add('box', [0, 0.5, 0], [ancho, 2.5, largo], COLORS.bus, { acabado: ACABADO.chapa });
  // Franja de la linea: lo que lo hace un colectivo y no un camion.
  a.add('box', [0, 1.35, 0], [ancho + 0.06, 0.45, largo * 0.98], COLORS.busFranja, {
    acabado: ACABADO.chapa,
    sombra: false
  });
  // Ventanillas corridas a los dos lados.
  for (const dx of [-ancho / 2 - 0.02, ancho / 2 + 0.02]) {
    a.add('box', [dx, 1.95, 0.4], [0.08, 0.85, largo * 0.72], COLORS.glass, {
      acabado: ACABADO.vidrio,
      sombra: false
    });
  }
  a.add('box', [0, 1.9, -largo / 2], [ancho * 0.85, 1.0, 0.1], COLORS.glass, {
    acabado: ACABADO.vidrio,
    sombra: false
  });
  // Cartel de recorrido.
  a.add('box', [0, 2.75, -largo / 2 + 0.1], [1.2, 0.3, 0.1], COLORS.paintYellow, {
    acabado: ACABADO.pintura,
    sombra: false
  });
  if (rng.chance(0.5)) {
    a.add('box', [0, 3.0, 1.5], [ancho * 0.6, 0.12, 2.0], COLORS.rubble, {
      acabado: ACABADO.revoque
    });
  }
  return a.fin();
}

/* =========================================================================
   MISION
   ========================================================================= */

/**
 * Comisaria: el destino final. Edificio bajo con cartel y garita.
 * Tiene que verse distinto a todo lo demas desde lejos.
 */
/**
 * La casa de Sergio: Billinghurst 250 (D-41, 18.11).
 *
 * ===========================================================================
 * TIENE QUE DISTINGUIRSE SIN DEJAR DE PERTENECER
 * ===========================================================================
 * Es el final de mil seiscientos metros, asi que el jugador tiene que
 * reconocerla. Y es una casa de Almagro, asi que no puede parecer un objeto
 * de videojuego apoyado encima del barrio.
 *
 * Las dos cosas se pelean, y el error facil es resolverlo con **color**: un
 * frente que brilla se ve desde lejos y se lee como un cartel de "meta
 * aqui". Este proyecto ya tiene una regla sobre eso —nada decorado puede
 * ser mas llamativo que lo de mision— y una casa que la rompe no se siente
 * como un lugar, se siente como un marcador.
 *
 * ---------------------------------------------------------------------------
 * ASI QUE SE RESUELVE CON LA FORMA
 * ---------------------------------------------------------------------------
 * El recorrido entero pasa por edificios de siete a veintidos metros con
 * planta baja comercial: persianas, toldos, vidrieras. **Esta es una casa
 * baja de dos plantas**, con:
 *
 *  - **Zaguan retirado**: la puerta no esta sobre la linea municipal, esta
 *    dos metros adentro. Ninguna otra fachada del juego hace eso.
 *  - **Reja y vereda propia**: un jardincito de un metro con su reja al
 *    frente, que es lo que distingue una casa de un local.
 *  - **Balcon corrido** en el primer piso, con baranda de hierro.
 *  - **Tanque de agua** arriba, que remata la silueta a una altura que no
 *    tiene ningun vecino.
 *
 * Desde la camara cenital, lo que llega de todo eso es **un hueco en la
 * linea de fachadas y una silueta mas baja**. Eso se reconoce de lejos sin
 * que nada brille, y lo anuncian el cartel de "Billinghurst 250" —a diez
 * metros— y la brujula.
 */
export function casaDeSergio(mats) {
  const a = new Armador('CasaDeSergio', mats);
  const ANCHO = 9;
  const FONDO = 10;

  // El cuerpo: dos plantas y nada mas. Es la mitad de lo que mide un vecino.
  a.add('box', [0, 0, 0], [ANCHO, 6.4, FONDO], COLORS.facade[2], {
    acabado: ACABADO.revoque,
    sombra: true
  });

  /*
   * El zaguan: un hueco de dos metros en la linea municipal.
   *
   * Es lo que mas trabaja desde arriba. La hilera de fachadas del juego es
   * una pared continua de esquina a esquina —asi es una cuadra de Boedo— y
   * un entrante rompe esa linea donde no hay otro.
   */
  a.add('box', [-1.2, 0, -FONDO / 2 - 1.0], [3.4, 3.2, 2.2], COLORS.plinth, {
    acabado: ACABADO.revoque
  });
  a.add('box', [-1.2, 0, -FONDO / 2 - 0.1], [1.5, 2.5, 0.25], COLORS.wood, {
    acabado: ACABADO.madera
  });

  // Jardincito al frente con su reja: lo que separa una casa de un local.
  a.add('box', [1.8, 0, -FONDO / 2 - 1.5], [4.6, 0.25, 3.0], COLORS.plinth, {
    acabado: ACABADO.revoque
  });
  for (let i = 0; i < 9; i++) {
    a.add('cylinder', [-0.3 + i * 0.55, 0.25, -FONDO / 2 - 2.9], [0.07, 1.3, 0.07], COLORS.metalDark, {
      acabado: ACABADO.metal
    });
  }
  a.add('box', [1.8, 1.5, -FONDO / 2 - 2.9], [4.8, 0.12, 0.12], COLORS.metalDark, {
    acabado: ACABADO.metal
  });

  // Balcon corrido del primer piso.
  a.add('box', [0, 3.4, -FONDO / 2 - 0.6], [ANCHO * 0.8, 0.22, 1.3], COLORS.balcony, {
    acabado: ACABADO.revoque
  });
  a.add('box', [0, 3.6, -FONDO / 2 - 1.2], [ANCHO * 0.8, 1.0, 0.1], COLORS.metalDark, {
    acabado: ACABADO.metal
  });

  // Tanque de agua: remata la silueta donde ningun vecino tiene nada.
  a.add('cylinder', [2.6, 6.4, 1.0], [1.7, 1.5, 1.7], COLORS.metal, {
    acabado: ACABADO.chapa,
    sombra: true
  });

  return a.fin();
}

export function comisaria(mats) {
  const a = new Armador('Comisaria', mats);
  a.add('box', [0, 0, 0], [12, 7, 10], COLORS.facade[5], { acabado: ACABADO.revoque });
  // Zocalo y franja azul: el codigo de color de una dependencia policial.
  a.add('box', [0, 0, -5.1], [12.2, 1.4, 0.3], COLORS.police, { acabado: ACABADO.pintura });
  a.add('box', [0, 4.6, -5.1], [12.2, 0.9, 0.3], COLORS.police, { acabado: ACABADO.pintura });
  // Entrada.
  a.add('box', [0, 0, -5.2], [3.0, 3.0, 0.4], COLORS.metalDark, { acabado: ACABADO.metal });
  a.add('box', [0, 3.0, -6.0], [4.2, 0.2, 1.8], COLORS.police, { acabado: ACABADO.chapa });
  for (const dx of [-1.8, 1.8]) {
    a.add('cylinder', [dx, 0, -6.6], [0.14, 3.0, 0.14], COLORS.metal, { acabado: ACABADO.metal });
  }
  // Mastil con bandera.
  a.add('cylinder', [5.0, 0, -6.5], [0.12, 6.0, 0.12], COLORS.metal, { acabado: ACABADO.metal });
  return a.fin();
}

/** Todos los constructores, por nombre, para colocarlos desde datos. */
export const PROPS = {
  farol,
  arbol,
  contenedor,
  bolsas,
  cesto,
  paradaColectivo,
  kiosco,
  banco,
  semaforo,
  carteCalle,
  carteDireccion,
  barricada,
  escombros,
  valla,
  auto,
  colectivo,
  comisaria,
  casaDeSergio,
  puertaEsclusa
};
