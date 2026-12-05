import * as pc from 'playcanvas';

import { EventBus, EV } from './core/events.js';
import { GameStateMachine, State } from './core/gameState.js';
import { device } from './core/device.js';
import { DebugOverlay } from './core/debugOverlay.js';
import { CollisionWorld } from './physics/collisionWorld.js';
import { InputManager } from './input/inputManager.js';
import { PlayerController } from './player/playerController.js';
import { CameraController } from './player/cameraController.js';
import { medirEncuadre } from './player/encuadre.js';
import { WorldBuilder } from './world/worldBuilder.js';
import { VentanaDeMundo } from './world/ventana.js';
import { Esclusa, EstadoPuerta } from './missions/esclusa.js';
import { MissionManager } from './missions/missionManager.js';
import { Hud } from './ui/hud.js';
import { PantallaDeCartas } from './ui/cartas.js';
import { Modificadores } from './cartas/modificadores.js';
import { sortearMano } from './cartas/mano.js';
import { carta as cartaPorId } from './cartas/catalogo.js';
import { createRng } from './core/rng.js';
import { mission001 } from './config/mission001.js';
import { montarPostProceso } from './render/postProcess.js';
import { SpawnManager } from './enemies/spawnManager.js';
import { WeaponController } from './combat/weaponController.js';
import { SelectorDeBlanco } from './combat/blanco.js';
import { objetivoAutomatico } from './combat/objetivo.js';
import { CombatFx } from './combat/combatFx.js';
import { Gus, Pose } from './characters/gus.js';
import { ArmasEnMano } from './characters/armas.js';
import { dibujarDiagnosticoZombis } from './enemies/zombieDebug.js';
import { montarEscena } from './visual/escena.js';
import { precargar as precargarModelos } from './visual/modelos.js';
import { HORIZONTE } from './visual/paleta.js';
import { calidadElegida, aplicarCalidad, Calidad } from './render/postProcess.js';
import { ajustes } from './core/settings.js';
import { Estadisticas, Progreso, formatearTiempo } from './core/progreso.js';
import {
  rumboHacia,
  rumboEntre,
  dirDeRumbo,
  direccionDeEntrada
} from './core/rumbo.js';

/** El perfil de calidad decide tambien la resolucion de las sombras. */
const calidadAlta = () => calidadElegida() === Calidad.ALTA;
import {
  PERF,
  UNITS,
  CAMERA,
  PLAYER,
  ZOMBIE_STANDARD,
  HORDA
} from './config/balance.js';

/**
 * ===========================================================================
 * PUNTO DE ENTRADA
 * ===========================================================================
 * Arma la aplicacion, construye la escena y corre el bucle. El orden importa:
 * primero los sistemas que no dependen de nada (bus, estado), despues el
 * mundo, y recien al final el bucle de actualizacion.
 */

// Primero el dispositivo: marca el <body> para que el CSS sepa si dibujar
// controles tactiles o ayudas de teclado antes del primer cuadro.
device.init();

const canvas = document.getElementById('game-canvas');

const app = new pc.Application(canvas, {
  mouse: new pc.Mouse(canvas),
  touch: new pc.TouchDevice(canvas),
  keyboard: new pc.Keyboard(window),
  graphicsDeviceOptions: {
    antialias: false, // En movil cuesta caro; se compensa con la resolucion.
    alpha: false,
    preserveDrawingBuffer: false,
    powerPreference: 'high-performance'
  }
});

app.setCanvasFillMode(pc.FILLMODE_FILL_WINDOW);
app.setCanvasResolution(pc.RESOLUTION_AUTO);
// Tope de densidad de pixeles: un telefono a 3x renderiza 9 veces mas que a 1x.
/*
 * Tope de densidad de pixeles.
 *
 * Un telefono a 3x renderiza nueve veces mas pixeles que a 1x. Recortarlo
 * es el ajuste que mas FPS devuelve por menos perdida visual, y por eso
 * depende del perfil de calidad y no del tipo de aparato: alguien puede
 * elegir NORMAL en una computadora para que vaya mas suelto.
 */
const topeDpr = () =>
  calidadElegida() === Calidad.ALTA ? PERF.maxDevicePixelRatio : Math.min(PERF.maxDevicePixelRatio, 1.75);
app.graphicsDevice.maxPixelRatio = Math.min(devicePixelRatio, topeDpr());
addEventListener('resize', () => app.resizeCanvas());

// --- Sistemas base ---------------------------------------------------------

const bus = new EventBus();
const state = new GameStateMachine(bus);
const hud = new Hud(bus, state);
const debug = new DebugOverlay(app);
const collision = new CollisionWorld(8);
const input = new InputManager(canvas);

// --- Escena ----------------------------------------------------------------

/*
 * Luz, niebla y cielo: tres luces con temperaturas distintas y una cupula
 * con degrade. El porque de cada numero esta en src/visual/escena.js.
 *
 * La niebla va adentro de eso: de dia no oscurece, aclara. Lo lejano se
 * destiñe hacia el color del horizonte, que es lo que separa un plano del
 * siguiente sin tener que oscurecer nada.
 */
const { sol, cupula } = montarEscena(app, { sombrasDeCalidad: calidadAlta() });

const cameraEntity = new pc.Entity('Camara');
cameraEntity.addComponent('camera', {
  // El color de fondo iguala al del horizonte de la cupula: donde se
  // termina la cupula no tiene que verse un escalon.
  clearColor: new pc.Color(HORIZONTE[0], HORIZONTE[1], HORIZONTE[2]),
  fov: CAMERA.fov,
  // El campo se mide a lo ancho, no a lo alto: ver la nota en balance.js.
  horizontalFov: CAMERA.fovHorizontal,
  nearClip: 0.2,
  // El clip lejano acompaña a la niebla: nada se dibuja mas alla de lo que se ve.
  farClip: 230
});
app.root.addChild(cameraEntity);

// Pipeline de imagen: HDR, oclusion ambiental, bloom, mapeo de tonos,
// grading y viñeta. Sin esto la escena nocturna se ve plana y sucia.
const { frame: postProceso, calidad } = montarPostProceso(app, cameraEntity, sol);
console.info(`[render] perfil de calidad: ${calidad}`);

// Suelo de respaldo, por si el jugador se sale del trazado de calles.
const ground = new pc.Entity('SueloBase');
const groundMat = new pc.StandardMaterial();
groundMat.diffuse = new pc.Color(0.34, 0.35, 0.33);
groundMat.gloss = 0.1;
groundMat.metalness = 0;
groundMat.useMetalness = true;
groundMat.update();
ground.addComponent('render', { type: 'plane', material: groundMat, castShadows: false });
ground.setLocalScale(600, 1, 600);
ground.setPosition(-50, -0.2, -120);
app.root.addChild(ground);

// --- Jugador ---------------------------------------------------------------

/**
 * Gus (Fase 12.B).
 *
 * La capsula provisional con un bloque al frente se fue. El modelo cuelga
 * de la misma entidad, asi que el controlador no cambio ni una linea: el
 * personaje se mueve igual, lo que cambio es lo que se ve.
 */
const playerEntity = new pc.Entity('Gus');

/**
 * Marca de posicion en el piso: un aro fino, no un disco.
 *
 * ---------------------------------------------------------------------------
 * POR QUE DEJO DE SER UN DISCO (12R.3)
 * ---------------------------------------------------------------------------
 * Nacio como un disco ambar de 2,5 m lleno, y estaba justificado: "Gus va de
 * negro sobre asfalto NOCTURNO y mide 40 px". Las dos premisas se cayeron.
 * El juego es de dia (D-16), la camara se acerco y Gus pasa a 43 px (D-23), y
 * el asfalto nuevo tiene 0,30 de albedo contra los 0,19 del cuero: se lee
 * solo. Se comparo con y sin, y sin el disco la escena mejora.
 *
 * Pero en el medio de una horda, perder de vista al personaje propio se paga
 * caro, asi que la red de seguridad se queda: un aro fino, del ancho de los
 * hombros, con la mitad de opacidad. Marca donde esta sin taparle los pies ni
 * parecer el selector de un juego de estrategia.
 *
 * Plano y sin iluminar, para que no cambie de color al entrar en sombra: es
 * informacion, no decorado.
 */
const ringMat = new pc.StandardMaterial();
ringMat.diffuse = new pc.Color(0, 0, 0);
ringMat.emissive = new pc.Color(1.0, 0.7, 0.12);
ringMat.emissiveIntensity = 1;
ringMat.useLighting = false;
ringMat.blendType = pc.BLEND_NORMAL;
ringMat.depthWrite = false;
ringMat.opacity = 0.26;
ringMat.update();
const ring = new pc.Entity('MarcaJugador');
/*
 * Un cilindro chato y chico, no un toro: la primitiva de toro de PlayCanvas
 * tiene tan pocos segmentos que achatada se dibuja como dos manchas.
 */
ring.addComponent('render', { type: 'cylinder', material: ringMat, castShadows: false });
ring.setLocalScale(0.95, 0.01, 0.95);
ring.setLocalPosition(0, 0.025, 0);
playerEntity.addChild(ring);

app.root.addChild(playerEntity);

const player = new PlayerController(playerEntity, collision, bus);
const camera = new CameraController(cameraEntity, collision);

// --- Mundo y mision --------------------------------------------------------

/*
 * Los modelos externos se cargan ANTES de construir el mundo, porque el
 * generador es sincronico: pide un arbol y lo quiere en el momento. Son
 * 120 KB en total; si alguno falla, el generador usa geometria propia y el
 * juego arranca igual.
 */
await precargarModelos(app);

const builder = new WorldBuilder(app, collision);

/*
 * ---------------------------------------------------------------------------
 * LA VENTANA DE MUNDO (18.12, D-42 y D-47)
 * ---------------------------------------------------------------------------
 * La ciudad no se construye entera: se construye una ventana de cuadras
 * alrededor del jugador y lo que queda atras se suelta. Con las dieciseis
 * cuadras de D-46 esto no es una optimizacion — **sin esto el juego no abre
 * en un telefono**.
 *
 * El tramo sale de los controles de la mision, no de una distancia: un
 * tramo es lo que hay entre dos controles, y `mission.nextCheckpoint` ya
 * lleva esa cuenta. Es el "evento y no distancia adivinada" que pide D-42,
 * y con la esclusa (D-37) el recorrido es de ida, asi que no hay borde que
 * titile.
 */
const CUADRAS_TOTAL = mission001.route.length - 1;
const TRAMOS = mission001.checkpoints.length + 1;
const ventana = new VentanaDeMundo({
  cuadrasPorTramo: Math.max(1, Math.round(CUADRAS_TOTAL / TRAMOS)),
  totalCuadras: CUADRAS_TOTAL
});

/**
 * Levanta la ventana inicial de una, sin repartir: es el arranque.
 *
 * Acá repartir no sirve de nada —el jugador está mirando una pantalla de
 * carga, no el juego— y encima haría falta construir igual antes de
 * empezar. Es el único lugar donde se vacía la cola de un saque.
 */
function ventanaInicial() {
  ventana.irAlTramo(0);
  const cuadras = [];
  let tarea;
  while ((tarea = ventana.siguienteTarea())) {
    // Al arrancar no hay nada construido, así que no puede haber nada que
    // soltar; si alguna vez lo hubiera, se ignora y la cuadra no entra.
    if (tarea.tipo === 'construir') cuadras.push(tarea.indice);
  }
  return cuadras;
}

const built = builder.build(mission001, { cuadras: ventanaInicial() });
const mission = new MissionManager(mission001, bus);

/*
 * Los zombis. Se preparan una vez: las entidades se crean aca y despues
 * solo se encienden y se apagan. Ver spawnManager.js para el porque.
 */
const zombis = new SpawnManager(app, collision, builder.mats, bus);
zombis.preparar(mission001);
console.info(`[zombis] ${zombis.stats.total} puestos repartidos en el mapa`);

// --- Combate ---------------------------------------------------------------

const efectos = new CombatFx(app, builder.mats);

/*
 * El modelo de Gus se construye DESPUES del constructor de materiales del
 * mundo, para compartir su cache. Cada material nuevo rompe el agrupado de
 * mallas, y Gus usa varios tonos oscuros que el mundo ya tiene.
 */
const gus = new Gus(playerEntity, builder.mats);

/*
 * El arma cuelga del anclaje de la mano derecha de Gus, asi que se mueve
 * sola con la animacion: el arma no sabe nada del personaje y el personaje
 * no sabe nada del arma.
 *
 * No se guarda en una variable, y antes si: era `armasEnMano` y el `main`
 * le pedia `equipar()` en cada cambio de arma. Sin cambio de arma, lo unico
 * que hace es colgarse del anclaje al arrancar y quedarse ahi.
 */
new ArmasEnMano(gus.anclaArma, builder.mats);

/*
 * ---------------------------------------------------------------------------
 * ACA HABIA UN GENERADOR DE AZAR PROPIO DEL COMBATE, Y SE FUE EN LA 17.3 bis
 * ---------------------------------------------------------------------------
 * `createRng(WORLD_SEED ^ 0x9e3779b9)`. Lo consumia una sola cosa: la
 * dispersion del tiro. Sin dispersion (D-36), **el combate no tiene una
 * sola decision al azar**.
 *
 * Y aca estaba la trampa de la tarea, que valia la pena verificar ANTES de
 * borrar: si el combate hubiera compartido el generador del mundo, sacarle
 * un consumidor **habria corrido la secuencia** y cambiado el mapa entero
 * sin que nadie lo pidiera.
 *
 * No paso, y no por suerte: el combate tenia su propia semilla justamente
 * por eso, y el gestor de zombis tiene la suya (`mission.seed ^ 0x5a5a`).
 * La separacion que parecia prolijidad resulto ser lo que permitio
 * borrar esto sin tocar nada mas. **Dos generadores separados se pueden
 * razonar por separado, y tambien borrar por separado.**
 */

/** Lo que dura un intento, y lo que sobrevive a cerrar la pestaña (D-14). */
const stats = new Estadisticas();
const progreso = new Progreso();

/*
 * ---------------------------------------------------------------------------
 * LAS CARTAS (19B.2)
 * ---------------------------------------------------------------------------
 * Tres cosas y cada una sabe una sola: `mods` lleva lo que se tomó y hace la
 * cuenta, `sortearMano` decide qué tres salen, y `pantallaCartas` las
 * muestra. Ninguna conoce a la esclusa: lo único que las conecta con el
 * mundo es el evento `CONTROL_ABIERTO`, que ya existía desde la 19A.10.
 *
 * Gus es Guerrero, así que el mazo es de quince y las ocho de Mago no
 * aparecen.
 */
const mods = new Modificadores();
const pantallaCartas = new PantallaDeCartas();

/**
 * El azar de las cartas, con su propia semilla.
 *
 * Separado del mundo y del gestor de zombis a propósito, y el motivo está
 * escrito más arriba con todas las letras: cuando la 17.3 bis borró la
 * dispersión del tiro, lo que permitió borrarla sin cambiar el mapa fue que
 * el combate tuviera su propio generador. **Dos generadores separados se
 * pueden razonar por separado, y también borrar por separado.**
 */
let rngCartas = createRng(mission001.seed ^ 0xca27a5);

/** Color del anillo de ruido en el diagnostico: el mismo ambar del HUD. */
const COLOR_RUIDO = new pc.Color(1, 0.72, 0.15);

/*
 * El arma. Resuelve el rayo y el daño; los efectos y el ruido se enganchan
 * por callbacks, para que el controlador no tenga que conocer ni la escena
 * ni el gestor de zombis.
 */
const arma = new WeaponController({
  /*
   * El escenario y el azar entran por aca.
   *
   * El arma no conoce ni PlayCanvas ni el mundo: recibe una funcion para
   * preguntar si hay algo en el camino y otra para el azar. Es lo que
   * permite probar la balistica entera con numeros, y lo que mantiene el
   * azar atado a la semilla de la partida (D-12).
   */
  rayo: (ax, az, bx, bz, altura) => collision.raycast(ax, az, bx, bz, altura),

  /*
   * Las cartas entran acá, y entran como función (19B.2).
   *
   * El arma le pregunta los números en cada disparo, así que una carta
   * tomada en el control 3 vale desde el tiro siguiente y no desde la
   * partida siguiente.
   */
  valores: () => mods.valores(),

  alGolpear: ({ objetivo, daño, dirX, dirZ }) => {
    const vivoAntes = objetivo.vivo;
    objetivo.recibirDaño(daño, { dirX, dirZ, fuente: 'jugador' });
    // La baja se cuenta en el cruce, mirando si estaba vivo antes: el
    // zombi no avisa cuando muere, y agregarle un aviso solo para esto
    // seria cablear dos sistemas que no se necesitan.
    if (vivoAntes && !objetivo.vivo) stats.zombisEliminados++;
    const q = objetivo.posicion;
    efectos.mostrarImpacto(q.x, q.z);
    // Sacudon corto: marca el impacto sin estorbar la lectura.
    camera.sacudir(0.12, 0.14);
  },

  alFallar: () => {
    // Nada de sacudon: fallar tiene que sentirse distinto a acertar.
  },

  alHacerRuido: ({ x, z, radio }) => {
    const alertados = zombis.propagarRuido(x, z, radio);
    // El anillo se marca siempre; el diagnostico decide si se dibuja.
    efectos.marcarRuido(x, z, radio);
    if (alertados > 0) {
      /*
       * Avisar que el ruido junto gente NO es un adorno.
       *
       * El criterio de salida de la fase es que el jugador dude antes de
       * disparar, y para dudar tiene que haber aprendido que el tiro
       * trae zombis. Eso pasa cuando los ve venir, pero un zombi que se
       * acerca desde treinta metros tarda diez segundos en ser visible, y
       * para entonces ya nadie conecta una cosa con la otra. El aviso
       * cierra la relacion causa-efecto en el momento.
       */
      hud.flash(alertados === 1 ? 'ALGO TE ESCUCHÓ' : `${alertados} TE ESCUCHARON`, 1500);
    }
  },

  alDisparar: ({ desde, hasta, altura, acerto }) => {
    stats.disparos++;
    gus.gesto(Pose.DISPARAR);

    /*
     * ===========================================================================
     * EL TIRO SALE DEL ARMA, NO DEL OMBLIGO (21.7)
     * ===========================================================================
     * Gus, jugando: *"las balas no salen de donde está la pistola, sino que
     * salen directamente del medio del cuerpo"*. Y era literal: esto dibujaba
     * el trazado y el fogonazo desde `desde`, que es la posición del jugador —
     * el eje del cuerpo— a la altura de tabla del arma.
     *
     * El ancla del arma ya existe desde la 12.12, está en la mano derecha y se
     * mueve con la animación del brazo. Lo único que faltaba era usarla.
     *
     * ---------------------------------------------------------------------------
     * Y EL RAYO QUE HACE EL DAÑO SIGUE SALIENDO DEL CENTRO. ESTA DECIDIDO
     * ---------------------------------------------------------------------------
     * No es un descuido que queden distintos. Si el rayo saliera del caño, un
     * zombi pegado al hombro izquierdo podría quedar **tapado por el propio
     * cuerpo de Gus**, y el tiro apuntado no falla (D-36): es la promesa del
     * juego y no puede depender de dónde quedó la mano en la animación.
     *
     * Así que lo que se ve sale del arma y lo que daña sale del centro. La
     * diferencia es de treinta y cinco centímetros y nadie la va a notar; lo
     * que sí se notaba era una bala saliendo de la panza.
     */
    const boca = gus.anclaArma.getPosition();
    efectos.mostrarDisparo({ x: boca.x, z: boca.z }, hasta, boca.y, acerto);
    /*
     * Retroceso de camara, mas corto y mas seco que el del cuerpo a
     * cuerpo. Un sacudon largo en un arma que dispara dos veces por
     * segundo se acumularia hasta marear.
     */
    camera.sacudir(0.1, 0.08);
  }
});

/*
 * ---------------------------------------------------------------------------
 * ACA HABIA UN `actualizarHudArma()`, Y SE FUE ENTERO EN LA 16.4
 * ---------------------------------------------------------------------------
 * Hacia tres cosas cada vez que el arma cambiaba: esconder la pistola del
 * cinto, encender el modelo de la equipada y escribir el nombre en el HUD.
 * Se llamaba desde `alCambiarArma`, desde el boton de cambiar y desde el
 * arranque de cada mision.
 *
 * Con un arma sola las tres se cayeron solas —no hay cinto, no hay
 * eleccion y el HUD no muestra el nombre— y lo que importa es que **se
 * cayeron en cadena**: el metodo del cinto, el `equipar()` de
 * `ArmasEnMano`, el `setArma()` del HUD y el aviso `alCambiarArma` no
 * tenian nada de malo cada uno por su lado; estaban todos sostenidos por
 * esta funcion. Dejarla como una funcion vacia habria mantenido los cuatro
 * vivos y sin usar.
 */

console.info(
  `[mundo] ${built.stats.boxes} cajas, ${built.stats.colliders} colisionadores, ` +
    `${built.markers.length} marcadores`
);

// --- Reglas de partida -----------------------------------------------------

/*
 * A quien le dispara Gus al quedarse quieto (D-28).
 *
 * Usa el alcance y la altura de tiro del arma, no numeros propios: lo que
 * se puede elegir como blanco tiene que ser exactamente lo que se puede
 * alcanzar de un tiro. Si el selector buscara mas lejos que el arma, Gus se
 * quedaria encarando a alguien al que no le llega.
 */
const blanco = new SelectorDeBlanco({
  alcance: arma.arma.range,
  altura: arma.arma.shotHeight,
  rayo: (ax, az, bx, bz, altura) => collision.raycast(ax, az, bx, bz, altura)
});

/*
 * ---------------------------------------------------------------------------
 * LA ESCLUSA (19A, D-37)
 * ---------------------------------------------------------------------------
 * El corazón del juego nuevo: la puerta no abre hasta que no quede un zombi
 * vivo en el tramo, y se cierra a tus espaldas.
 *
 * La máquina de estados es lógica pura y vive en `missions/esclusa.js`.
 * Acá sólo se la conecta con tres cosas que ella no conoce: **las hojas de
 * la puerta, su caja de colisión y el HUD.**
 */
const esclusa = new Esclusa(mission001.puertas ?? []);

/** Las hojas de cada puerta, para poder correrlas. */
const hojasDePuerta = new Map();

/**
 * Las cajas de colisión que se le quitaron a cada puerta al abrirla.
 *
 * Se guardan para poder **reponerlas al sellar** (21.5 bis): la puerta se
 * cierra a tus espaldas (D-37), y hasta ahora se cerraba sólo a la vista.
 */
const cajasDePuerta = new Map();

/**
 * Encuentra las dos hojas de una puerta en el mundo construido.
 *
 * Se buscan **cuando hacen falta** y no al construir, y es a proposito: la
 * puerta pertenece a su cuadra (18.12), asi que puede no existir todavia
 * cuando la mision arranca, y puede volver a crearse si el jugador muere y
 * reaparece. Guardar una referencia al construir daria una entidad muerta.
 *
 * Las hojas se reconocen por nombre —`HojaIzq` y `HojaDer`— que es lo que
 * el prop les puso justamente para esto.
 */
function buscarHojas(puerta) {
  const raiz = builder.root
    .find((n) => n.name === 'PuertaEsclusa')
    .find((e) => {
      const q = e.getPosition();
      return Math.hypot(q.x - puerta.x, q.z - puerta.z) < 1;
    });
  if (!raiz) return null;

  const ancho = puerta.args?.ancho ?? 16;
  const hojas = [];
  for (const [nombre, signo] of [
    ['HojaIzq', -1],
    ['HojaDer', 1]
  ]) {
    /*
     * Se juntan por prefijo: la hoja y sus franjas de peligro.
     *
     * Las franjas son hermanas y no hijas —la hoja es una caja escalada y
     * un hijo heredaria el escalado— asi que hay que moverlas a mano. La
     * primera version movia solo la hoja y dejaba las franjas atravesadas
     * en la calle con el paso ya libre: la puerta figuraba abierta, sin
     * colision y sin cartel, y en pantalla seguia tapando todo.
     */
    for (const entidad of raiz.find((n) => n.name.startsWith(nombre))) {
      hojas.push({ entidad, signo, ancho: ancho / 2 });
    }
  }
  hojasDePuerta.set(puerta.tramo, hojas);
  return hojas;
}

/**
 * Corre las hojas de una puerta y **abre su colisión con ellas**.
 *
 * Las dos cosas van juntas a propósito. Si la colisión no se fuera con la
 * hoja, el paso quedaría abierto a la vista y cerrado al caminar — que es
 * la peor combinación posible, porque el jugador ve que puede pasar y el
 * juego le dice que no sin explicarle nada. Es la misma familia que la
 * pared invisible de la 18.12.
 */
function abrirPuerta(tramo) {
  const puerta = esclusa.puertaDe(tramo);
  if (!puerta) return;

  const hojas = hojasDePuerta.get(tramo) ?? buscarHojas(puerta);
  if (hojas) {
    for (const { entidad, signo, ancho } of hojas) {
      const p = entidad.getLocalPosition();
      // Se corre una hoja entera hacia su costado: el hueco que queda es
      // el ancho completo de la calle.
      entidad.setLocalPosition(p.x + signo * ancho, p.y, p.z);
    }
  }

  // Y la caja se va. El `tag` es único por tramo, de ahí que se pueda.
  // Se guarda para poder reponerla al sellar: ver `cerrarPuerta`.
  const quitadas = collision.boxes.filter((b) => b.tag === puerta.tag);
  cajasDePuerta.set(tramo, quitadas);
  for (const caja of quitadas) collision.remove(caja);
}

/**
 * ===========================================================================
 * SELLAR: la puerta se cierra a tus espaldas, Y AHORA TAMBIEN FRENA (21.5 bis)
 * ===========================================================================
 * **Esto faltaba entero.** La esclusa venía emitiendo el evento `sella` desde
 * la 19A y no lo escuchaba nadie, así que la puerta se mostraba cerrada
 * —estado SELLADA, hojas en su lugar, chapa y todo— y **se podía atravesar
 * caminando**, porque su caja de colisión se había ido al abrirla y nunca
 * volvía.
 *
 * Contradice D-37 con todas las letras: *"se cierra a tus espaldas, el
 * recorrido es de ida"*. Y además era una de las formas de salirse del mapa,
 * que es otro de los bugs que encontró Gus: volviendo por una puerta sellada
 * se llega a cuadras que la ventana del mundo ya soltó.
 *
 * Lo encontró leyendo el código, no jugando, y vale decir cómo: buscando
 * `'sella'` en `main.js` para ver qué hacía el juego con el evento. No hacía
 * nada. Un evento sin oyente es exactamente lo que `NOISE_EMITTED` tiene
 * anotado como riesgo, y acá se cobró.
 */
function cerrarPuerta(tramo) {
  const puerta = esclusa.puertaDe(tramo);
  if (!puerta) return;

  // Las hojas vuelven a su lugar: lo que se ve tiene que coincidir con lo
  // que frena, que es la mitad del criterio de `abrirPuerta`.
  const hojas = hojasDePuerta.get(tramo);
  if (hojas) {
    for (const { entidad, signo, ancho } of hojas) {
      const p = entidad.getLocalPosition();
      entidad.setLocalPosition(p.x - signo * ancho, p.y, p.z);
    }
  }

  /*
   * Y la caja vuelve. Se reponen **las mismas** que se quitaron, no unas
   * nuevas: así el sellado no puede inventar una colisión distinta de la que
   * el jugador ya conocía.
   *
   * Si la cuadra se liberó y se reconstruyó en el medio, las cajas nuevas ya
   * están puestas y las viejas no se reponen: de eso se encarga el `has`.
   */
  const guardadas = cajasDePuerta.get(tramo) ?? [];
  for (const caja of guardadas) {
    if (!collision.boxes.includes(caja)) collision.add(caja);
  }
  cajasDePuerta.delete(tramo);
}

/**
 * ===========================================================================
 * LAS TRES CARTAS DE UN CONTROL (19B.2, D-32, D-48)
 * ===========================================================================
 * La puerta abrió: el juego se detiene y salen tres cartas. Se elige una, se
 * aplica, y sigue.
 *
 * ---------------------------------------------------------------------------
 * POR QUE ACA Y NO EN LA ESCLUSA
 * ---------------------------------------------------------------------------
 * La esclusa **no sabe que existen las cartas**, y eso estaba preparado desde
 * la 19A.10: emite `CONTROL_ABIERTO` y se desentiende. Las cartas se
 * enchufan escuchando ese evento, así que se pueden sacar enteras del juego
 * borrando esta función y no queda un solo resto en la puerta.
 *
 * ---------------------------------------------------------------------------
 * EL JUEGO SE DETIENE, Y NO ES UNA PAUSA
 * ---------------------------------------------------------------------------
 * `State.CARTAS` es un estado propio. La diferencia con la pausa no es
 * cosmética: en pausa se puede reiniciar la misión o irse al menú, y con una
 * decisión a medio tomar eso deja al juego corriendo con tres botones
 * encima. Lo único que comparten es que la simulación no corre.
 *
 * Y el momento es el correcto: la puerta abre cuando **no queda un zombi
 * vivo en el tramo** (D-37), así que detener el juego acá no congela ninguna
 * pelea. Es el único instante de la partida en que el jugador puede leer.
 */
function ofrecerCartas(control) {
  const mano = sortearMano(mods.disponibles, rngCartas, {
    // El primer control es el 1: la regla (b) de la 19B.9 mira ESTE número y
    // no "si todavía no tomé nada", que sería falso al volver de una muerte.
    primera: control === 1,
    vidaFraccion: player.health / player.maxHealth
  });

  /*
   * Sin cartas no hay pantalla.
   *
   * Pasa si el mazo se agotó —no con siete controles y quince cartas, pero
   * pasaría con un recorrido más largo— y lo que NO se puede hacer es
   * mostrar un panel vacío y esperar un toque: eso traba la partida, que es
   * la peor forma de fallar que tiene este juego.
   */
  if (mano.length === 0) return;

  state.set(State.CARTAS);
  input.setEnabled(false);

  pantallaCartas.mostrar(mano, {
    control,
    alElegir: (id) => tomarCarta(id)
  });
}

/** Aplica la carta elegida y devuelve el control al jugador. */
function tomarCarta(id) {
  const resultado = mods.tomar(id);

  if (resultado.ok) {
    /*
     * EL TECHO DE VIDA, QUE NO ES LO MISMO QUE CURAR (D-44)
     * -----------------------------------------------------------------------
     * `Aumentar HP` sube el máximo un 20 % y **no cura nada**: con 30 de
     * vida, el jugador queda en 30 de 144. Se aplica siempre y no sólo al
     * tomar esa carta, porque es el único lugar donde el número puede
     * cambiar y escribirlo una vez cuesta menos que acordarse de cuándo.
     */
    player.setMaxHealth(mods.valores().vidaMaxima);

    /*
     * Y lo INSTANTANEO, que hoy es una sola carta: `Sanar`, el 40 %.
     *
     * Es un premio de una sola vez y no un recurso que se administra —eso
     * era el botón de curarse y se fue en la 16.1—, así que no contradice
     * D-31: el daño sigue sin regenerarse solo.
     */
    const curar = resultado.instantaneo?.curar;
    if (curar) player.heal(player.maxHealth * curar);

    hud.setLlevadas(mods.tomadas.map((t) => cartaPorId(t)));
    // Y la barra se redibuja con el techo nuevo, aunque la vida no se haya
    // movido: con el máximo en 144 y 120 de vida, la barra ya no está llena.
    hud.setHealth(player.health, player.maxHealth);
  }

  state.set(State.PLAYING);
  input.setEnabled(true);
}

/**
 * ===========================================================================
 * SALTAR A UN CONTROL — herramienta de prueba (A.1.4)
 * ===========================================================================
 * Pone a Gus contra la puerta del tramo `n` con el mundo construido alrededor.
 *
 * ---------------------------------------------------------------------------
 * POR QUE ESTO VIVE EN EL JUEGO Y NO EN LA PRUEBA
 * ---------------------------------------------------------------------------
 * Porque mover a Gus de tramo son **tres cosas y no una**: la misión —que es
 * quien sabe en qué tramo está—, la ventana del mundo —que es quien tiene las
 * cuadras construidas— y la posición. Una prueba que lo hiciera por su cuenta
 * tendría que reproducir ese orden, y el día que cambie, la prueba seguiría
 * pasando mientras el juego se rompe. Es el mismo criterio de siempre: **el
 * dato se le pide a su dueño.**
 *
 * Y hace falta: la prueba que verifica que **las quince puertas abren** no
 * puede jugar catorce cuadras para llegar a la quince.
 *
 * @param {number} tramo de 0 a 14
 */
function saltarAControl(tramo) {
  const puerta = esclusa.puertaDe(tramo);
  if (!puerta) return false;

  mission.nextCheckpoint = tramo;

  /*
   * Diez metros ANTES de la puerta, del lado por el que se llega. La puerta
   * está a diez metros del cruce, así que esto deja a Gus sobre la calzada
   * de su propia cuadra, que es donde el jugador llega de verdad.
   */
  const ck = mission001.checkpoints[tramo];
  const entrada = ck ? { x: ck.plano.dirX, z: ck.plano.dirZ } : { x: 0, z: -1 };
  player.teleport(
    puerta.x - entrada.x * 10,
    puerta.z - entrada.z * 10,
    rumboHacia(entrada.x, entrada.z)
  );

  // El mundo, de un saque: saltar es un salto, no un recorrido.
  ventana.irAlTramo(tramo);
  let tarea;
  while ((tarea = ventana.siguienteTarea())) {
    if (tarea.tipo === 'soltar') builder.liberarCuadra(tarea.indice);
    else builder.construirCuadra(mission001, tarea.indice);
  }

  camera.reset(player.yaw);
  camera.setStreetHeading(mission.streetHeading(player.position));
  camera.snapToStreet();
  return true;
}

bus.on(EV.CONTROL_ABIERTO, ({ control }) => ofrecerCartas(control));

function startMission({ fromCheckpoint = false } = {}) {
  if (!fromCheckpoint) mission.reset();

  /*
   * EL RELOJ NO SE REINICIA AL MORIR.
   *
   * Volver desde un control continua el MISMO intento: el tiempo sigue
   * corriendo y la muerte queda contada. Es lo que hace que el mejor
   * tiempo signifique algo —morir cuesta— sin necesidad de castigar con
   * nada mas. Un reloj que se pone en cero convertiria morir en una forma
   * barata de volver a empezar el cronometro.
   *
   * Solo un arranque limpio borra la cuenta.
   */
  if (fromCheckpoint) {
    stats.muertes++;
  } else {
    stats.reiniciar();
    progreso.contarPartida();
  }
  hud.setRecord(false);
  const sp = fromCheckpoint ? mission.respawn : mission001.spawn;

  player.reset(sp.x, sp.z, sp.yaw ?? 0);

  /*
   * AL MORIR SE PIERDE TODO (19B.8)
   * ---------------------------------------------------------------------------
   * Las cartas se vacían también al volver desde un control, y no sólo al
   * arrancar de cero. Es deliberado y es lo que le da peso a morir: el reloj
   * sigue corriendo (eso ya estaba) y además se van las mejoras, así que
   * volver al control 4 con el mazo en cero es una partida distinta y no un
   * reintento gratis.
   *
   * El techo de vida vuelve solo, dentro de `player.reset()`.
   */
  mods.reiniciar();
  // La semilla vuelve a su valor: si no, dos intentos del mismo control
  // repartirían cartas distintas y no se podría comparar nada.
  rngCartas = createRng(mission001.seed ^ 0xca27a5);
  pantallaCartas.ocultar();
  hud.setLlevadas([]);

  zombis.reiniciar();
  arma.reiniciar();
  blanco.reiniciar();
  esclusa.reiniciar();
  hojasDePuerta.clear();
  cajasDePuerta.clear();
  input.reset();

  // La camara arranca ya puesta en la diagonal de la calle, sin que se vea
  // girar sola en los primeros segundos de partida.
  camera.reset(sp.yaw ?? 0);
  camera.setStreetHeading(mission.streetHeading(sp));
  camera.snapToStreet();

  /*
   * La ventana vuelve al tramo donde reaparece el jugador.
   *
   * Reaparecer en un control es un salto, no un recorrido: sin esto, la
   * ventana se quedaria donde estaba y el jugador apareceria mirando dos
   * cuadras que todavia no estan.
   */
  if (mission.nextCheckpoint !== ventana.tramo) ventana.irAlTramo(mission.nextCheckpoint);
  /*
   * Y acá sí se vacía la cola entera de un saque, por lo mismo que en el
   * arranque: reaparecer es un salto, el jugador está en una pantalla de
   * carga, y tiene que encontrar el mundo puesto al volver.
   */
  let tarea;
  while ((tarea = ventana.siguienteTarea())) {
    if (tarea.tipo === 'soltar') builder.liberarCuadra(tarea.indice);
    else builder.construirCuadra(mission001, tarea.indice);
  }

  hud.setHealth(player.health, player.maxHealth);
  hud.setObjective(mission.objectiveText);

  state.set(State.LOADING);
  state.set(State.PLAYING);
  input.setEnabled(true);
}

/*
 * Llegar a un control.
 *
 * Por ahora SOLO guarda el progreso. Hasta la Fase 16 dejaba tres cajas en
 * el piso —dos de municion y un botiquin— y eso se fue con los objetos.
 *
 * Lo que va a ir aca es la esclusa de D-37: la puerta que no abre hasta que
 * no quede un zombi vivo en el tramo, y las tres cartas de mejora de D-32.
 * Mientras tanto el control es mas pobre que antes, y esta bien que lo sea:
 * es una etapa, no el resultado. Lo construye la Fase 19A.
 */
bus.on(EV.CHECKPOINT_REACHED, ({ index }) => {
  stats.controles = index;
  // Hasta donde se llego alguna vez, no donde termino este intento (D-14).
  progreso.registrarControl(index);
});

bus.on(EV.PLAYER_DAMAGED, ({ amount }) => {
  gus.gesto(Pose.GOLPEADO);
  stats.golpesRecibidos++;
  stats.dañoRecibido += amount;
});

/**
 * Arma las filas del marcador de fin de partida.
 *
 * El tiempo va primero y marcado como principal: es el dato que compara
 * un intento con otro. El resto cuenta COMO se jugo, que es lo que invita
 * a probar distinto la proxima.
 */
function filasDelMarcador(resumen) {
  const filas = [
    { etiqueta: 'TIEMPO', valor: formatearTiempo(resumen.tiempo), principal: true },
    { etiqueta: 'ZOMBIS ELIMINADOS', valor: String(resumen.zombis) },
    { etiqueta: 'VIDA RESTANTE', valor: `${resumen.vida}` },
    { etiqueta: 'GOLPES RECIBIDOS', valor: String(resumen.golpes) }
  ];

  // Las muertes solo se muestran si hubo: un "0 muertes" ocupa una linea
  // para no decir nada, y en una pantalla de telefono las lineas valen.
  if (resumen.muertes > 0) {
    filas.push({ etiqueta: 'MUERTES', valor: String(resumen.muertes) });
  }

  if (progreso.mejorTiempo !== null) {
    filas.push({ etiqueta: 'MEJOR TIEMPO', valor: formatearTiempo(progreso.mejorTiempo) });
  }
  return filas;
}

bus.on(EV.MISSION_COMPLETE, () => {
  const resumen = stats.resumen(player.health);

  /*
   * El orden importa: primero se arma la tabla con el record VIEJO, y
   * recien despues se guarda el nuevo.
   *
   * Al reves, el "mejor tiempo" que se muestra seria el de esta misma
   * partida y la fila no diria nada: siempre coincidiria con el tiempo de
   * arriba.
   */
  const filas = filasDelMarcador(resumen);
  const esRecord = progreso.registrarVictoria(resumen.tiempo);

  hud.setMarcador('win', filas);
  hud.setRecord(esRecord);
});

bus.on(EV.PLAYER_DIED, () => {
  input.setEnabled(false);

  /*
   * La pantalla de derrota dice DOS cosas, y las dos importan: desde donde
   * se vuelve, y cuanto se habia avanzado. Un "perdiste" sin contexto se
   * lee como un castigo; con el marcador, el intento fallido igual dejo
   * algo medido, y eso es lo que invita a reintentar.
   */
  hud.setGameOverReason(
    mission.nextCheckpoint > 0
      ? `Volvés al control ${mission.nextCheckpoint}. El reloj sigue corriendo.`
      : 'Volvés al punto de partida.'
  );

  // La muerte de este intento todavia no esta contada: se suma al reaparecer.
  const resumen = stats.resumen(0);
  hud.setMarcador('lose', [
    { etiqueta: 'TIEMPO', valor: formatearTiempo(resumen.tiempo), principal: true },
    { etiqueta: 'CONTROLES', valor: `${stats.controles} de ${mission001.checkpoints.length}` },
    { etiqueta: 'ZOMBIS ELIMINADOS', valor: String(resumen.zombis) },
    { etiqueta: 'DISTANCIA AL OBJETIVO', valor: `${Math.round(distanciaAlObjetivo())} m` }
  ]);

  state.set(State.GAME_OVER);
});

bus.on(EV.MISSION_COMPLETE, () => {
  input.setEnabled(false);
  state.set(State.MISSION_COMPLETE);
});

/** Cuanto falta hasta el proximo objetivo, en metros. */
function distanciaAlObjetivo() {
  const destino = mission.objetivoActual();
  if (!destino) return 0;
  const p = player.position;
  return Math.hypot(destino.x - p.x, destino.z - p.z);
}

/**
 * Actualiza la flecha que apunta al proximo objetivo.
 *
 * El angulo es RELATIVO a la camara, no absoluto: al jugador le sirve
 * saber que el objetivo queda a su izquierda, no que queda al noroeste.
 * Se calcula el rumbo hacia el destino y se le resta el de la camara; lo
 * que queda es cuanto girar la flecha en pantalla.
 *
 * Con la calle poblada de autos, arboles y barricadas, el marcador del
 * piso deja de verse desde lejos. Esta flecha es lo que reemplaza eso.
 */
function actualizarBrujula() {
  /*
   * LA BRUJULA CAMBIA DE BLANCO MIENTRAS LA PUERTA FRENA (19A.6, D-38)
   * ---------------------------------------------------------------------------
   * Con el tramo sucio, el control **no es el objetivo**: es una puerta
   * cerrada. Apuntar ahi seria mandar al jugador contra una pared y
   * dejarlo buscando a ciegas al que falta, que es justo lo que el
   * contador vino a evitar.
   *
   * Asi que mientras frene, la flecha apunta al **zombi vivo mas cercano**.
   * Las dos lecturas se distinguen porque el cartel rojo de la esclusa esta
   * en pantalla: si esta, la flecha busca; si no, la flecha lleva.
   */
  const frena = esclusa.frena(mission.nextCheckpoint);
  if (frena) {
    const p = player.position;
    const cerca = objetivoAutomatico(
      { x: p.x, z: p.z },
      zombis.enJuego,
      { alcance: PERF.zombieCullDistance }
    );
    if (cerca) {
      hud.mostrarBrujula(true);
      hud.setBrujula(
        cerca.rumbo - camera.yaw - 90,
        cerca.distancia,
        mission.calleActual(p)
      );
      return;
    }
    // Sin ninguno a la vista, la flecha vuelve al control: el que falta
    // esta lejos, y la direccion del tramo es mejor que nada.
  }

  const destino = mission.objetivoActual();
  if (!destino) {
    hud.mostrarBrujula(false);
    return;
  }

  const p = player.position;
  const dx = destino.x - p.x;
  const dz = destino.z - p.z;
  const distancia = Math.hypot(dx, dz);

  const rumboDestino = rumboHacia(dx, dz);
  // El glifo de la flecha apunta a la derecha, de ahi el -90.
  const relativo = rumboDestino - camera.yaw - 90;

  hud.mostrarBrujula(true);
  hud.setBrujula(relativo, distancia, mission.calleActual(p));
}

function pause() {
  if (state.current !== State.PLAYING) return;
  state.set(State.PAUSED);
  input.setEnabled(false);
}

function resume() {
  if (state.current !== State.PAUSED) return;
  state.set(State.PLAYING);
  input.setEnabled(true);
}

// --- Conexion de la interfaz ----------------------------------------------

const byId = (id) => document.getElementById(id);

byId('btn-start').addEventListener('click', () => {
  // El toque de "empezar" es el unico momento en que el navegador permite
  // pedir pantalla completa y habilitar el audio. En iOS la pantalla
  // completa no existe para elementos y falla en silencio, a proposito.
  device.requestFullscreen();
  startMission();
});
byId('btn-pause').addEventListener('click', pause);
byId('btn-resume').addEventListener('click', resume);
byId('btn-restart-pause').addEventListener('click', () => startMission());
byId('btn-restart-win').addEventListener('click', () => startMission());
// Al morir se reanuda desde el ultimo control, no desde cero.
byId('btn-restart-lose').addEventListener('click', () => startMission({ fromCheckpoint: true }));

/*
 * ---------------------------------------------------------------------------
 * ACA SE CONECTABA EL BOTON DE DISPARAR, Y SE FUE
 * ---------------------------------------------------------------------------
 * No era un boton comun: un toque disparaba hacia adelante y mantenerlo y
 * arrastrar lo convertia en un joystick de apuntado. Era lo mas
 * inteligente del control tactil del juego.
 *
 * Y dejo de hacer falta en la 17.5, cuando el combate paso a ser
 * automatico al quedarse quieto (D-28). Se dejo una fase mas a proposito
 * —para poder comparar las dos formas jugando— y la comparacion la hizo
 * Gus: el boton se va.
 *
 * Con esto **D-28 se cumple entero**: no hay un solo boton de accion en
 * pantalla. La unica decision del jugador es donde pararse y cuanto tiempo.
 *
 * Lo que el apuntado con el pulgar enseñaba y no se pierde: el umbral de
 * 18 px para distinguir un toque de un arrastre —un pulgar nunca toca un
 * punto exacto— sigue escrito en `bindAimButton`, que queda sin llamadores
 * y se borra con el.
 */


/*
 * Ajustes del menu de pausa.
 *
 * Los dos se guardan y los dos se aplican EN VIVO. El de calidad sobre
 * todo: si hubiera que recargar para verlo, nadie compararia nunca los dos
 * perfiles y el ajuste seria decorativo.
 */
function refreshAjustesUi() {
  byId('input-mode-label').textContent = device.isTouch ? 'TACTIL' : 'TECLADO';
  byId('calidad-label').textContent =
    ajustes.get('calidad') === Calidad.ALTA ? 'ALTA' : 'NORMAL';
  byId('device-info').textContent = `${device.describe()} · ${calidadElegida()}`;
}

byId('btn-toggle-input').addEventListener('click', () => {
  device.toggleForcedMode();
  refreshAjustesUi();
});

byId('btn-toggle-calidad').addEventListener('click', () => {
  const nueva = ajustes.alternar('calidad');
  aplicarCalidad(postProceso, nueva, sol);
  // El tope de densidad de pixeles tambien depende del perfil.
  app.graphicsDevice.maxPixelRatio = Math.min(devicePixelRatio, topeDpr());
  refreshAjustesUi();
});

device.onChange(refreshAjustesUi);
refreshAjustesUi();

addEventListener('keydown', (e) => {
  if (e.code !== 'Escape') return;
  if (state.current === State.PLAYING) pause();
  else if (state.current === State.PAUSED) resume();
});

// Pausa automatica al cambiar de pestaña o al atender una llamada: evita
// volver y encontrarse muerto sin haber tocado nada.
document.addEventListener('visibilitychange', () => {
  if (document.hidden) pause();
});

/**
 * Mueve la ventana de mundo si el jugador cambio de tramo, y construye lo
 * pendiente de a una cuadra por cuadro.
 *
 * ---------------------------------------------------------------------------
 * SOLTAR ES INMEDIATO; CONSTRUIR SE REPARTE
 * ---------------------------------------------------------------------------
 * El orden no es casual. Si se construyera primero, el pico de memoria
 * seria el de la ventana nueva **mas** lo que sobra de la vieja, que es
 * justo el momento en que un telefono se queda sin aire.
 *
 * Y construir una cuadra cuesta varios milisegundos: varias juntas en el
 * mismo cuadro son un tiron, y el momento en que la ventana se mueve es el
 * peor para tenerlo, porque es cuando el jugador acaba de cruzar una puerta
 * y viene de pelear.
 */
/**
 * A qué tramo tiene que apuntar la ventana (21.3).
 *
 * ---------------------------------------------------------------------------
 * SE ADELANTA UN TRAMO EN CUANTO LA PUERTA ABRE
 * ---------------------------------------------------------------------------
 * Antes la ventana se movía **al cruzar** el control, y eso llegaba tarde: la
 * cuadra que el jugador estaba pisando todavía se estaba armando, así que una
 * caja de colisión podía aparecer **encima de él**. El solver lo expulsaba por
 * el lado más cercano del eje en que se movía, y con una valla de corte de
 * trece metros eso son saltos de hasta cinco metros. Es el bug que Gus
 * describió como *"llego al punto y el personaje salta a una posición X"*.
 *
 * Con la puerta abierta ya se sabe que el jugador va a cruzar, y además **el
 * juego se detiene para elegir una carta**: ahí hay tiempo de sobra para
 * construir sin que se note un solo tirón. Ver el bucle principal.
 */
function tramoDeVentana() {
  const t = mission.nextCheckpoint;
  return esclusa.estado(t) === EstadoPuerta.ABIERTA ? t + 1 : t;
}

function actualizarVentana() {
  const quiero = tramoDeVentana();
  if (quiero !== ventana.tramo) ventana.irAlTramo(quiero);

  /*
   * UNA sola tarea por cuadro (19C.4).
   *
   * Antes esto soltaba todas las cuadras sobrantes de una y además
   * construía: dos cuadros de más de un segundo justo al cruzar la
   * esclusa. El porqué entero está en `siguienteTarea`.
   */
  const tarea = ventana.siguienteTarea();
  if (!tarea) return;
  if (tarea.tipo === 'soltar') builder.liberarCuadra(tarea.indice);
  else builder.construirCuadra(mission001, tarea.indice);
}

/**
 * Un paso de la esclusa, con todo lo que el mundo real le agrega.
 *
 * La máquina decide; acá se ejecuta lo que decidió y se le cuenta al
 * jugador. Esa separación es la que permite probar la regla con números.
 */
function actualizarEsclusa(pos2d) {
  const tramo = mission.nextCheckpoint;

  for (const ev of esclusa.update(tramo, pos2d, (t) => zombis.vivosEnTramo(t))) {
    if (ev.tipo === 'abre') {
      abrirPuerta(ev.tramo);
      hud.flash(`CONTROL ${ev.control} — PASO LIBRE`, 2200);
      /*
       * El gancho para la 19B (19A.10). Las cartas se enchufan escuchando
       * esto, y la esclusa no se entera de que existen.
       */
      bus.emit(EV.CONTROL_ABIERTO, { control: ev.control, tramo: ev.tramo });
    } else if (ev.tipo === 'sella') {
      /*
       * La puerta se cierra a tus espaldas, y frena (21.5 bis).
       *
       * No lleva aviso en pantalla a propósito: se sella a veinte metros, que
       * es la distancia a la que todavía se ve cerrarse (D-37). Lo que el
       * jugador tiene que percibir es **el movimiento de la hoja**, no un
       * cartel que le explique lo que acaba de ver.
       */
      cerrarPuerta(ev.tramo);
    }
  }

  /*
   * El contador (19A.5).
   *
   * **Cuenta vivos, no matados.** Es una distinción que parece la misma y
   * no lo es: los power-ups de veneno y fuego de la 19B pueden matar a un
   * zombi lejos y sin que el jugador lo vea. Contando bajas, el contador
   * se quedaría atrás y la puerta no abriría nunca.
   */
  const frena = esclusa.frena(tramo);
  const quedan = frena ? zombis.vivosEnTramo(tramo) : 0;
  hud.setEsclusa(frena, quedan);

  /*
   * Y el gestor de zombis se entera de qué tramo está frenando (21.1).
   *
   * Lo necesita para dos cosas: darle el turno de entrada a los zombis que el
   * jugador **puede** matar —antes se lo quedaban los de la cuadra de
   * adelante, del otro lado de la puerta cerrada— y dejar que entren por
   * detrás si no hay otra forma. Es el bug que trababa las quince puertas.
   *
   * Va por una propiedad y no por el evento de la esclusa porque es un estado
   * de cada cuadro, no un cambio: la puerta frena durante todo el tiempo que
   * el jugador tarda en limpiar la cuadra.
   */
  zombis.tramoFrenado = frena ? tramo : null;
}

// --- Bucle -----------------------------------------------------------------

app.on('update', (rawDt) => {
  // Techo de dt: tras un alt-tab o un garbage collect largo, un dt enorme
  // teletransportaria al jugador a traves de las paredes.
  const dt = Math.min(rawDt, PERF.maxDeltaTime);

  input.sample();

  if (state.isSimulating) {
    /*
     * El reloj avanza aca y no en el bucle de afuera: en pausa y en las
     * pantallas de resultado la simulacion esta congelada, y un cronometro
     * que corre durante la pausa convertiria el mejor tiempo en una medida
     * de cuanto tardaste en leer la pantalla.
     */
    stats.update(dt);

    /*
     * Aca se calculaba el RUMBO APUNTADO A MANO, el del pulgar sobre el
     * boton de disparar. Se fue con el boton: ya no hay forma de apuntar a
     * mano, y por lo tanto no hay nada que calcular antes de mover.
     *
     * Lo que decia y sigue valiendo para el giro automatico: el rumbo se
     * resuelve ANTES de mover al jugador, para que el personaje ya mire
     * hacia alla en el mismo cuadro en que se dispara.
     */
    const giroPorBlanco = blanco.actual !== null;
    player.update(
      dt,
      input.move,
      camera.yaw,
      giroPorBlanco ? blanco.rumbo : null,
      // El giro por blanco es suavizado; no queda ningun otro cliente.
      false
    );
    mission.update(dt, player.position);
    actualizarVentana();
    // La calle manda: la camara se realinea al tramo que el jugador pisa.
    camera.setStreetHeading(mission.streetHeading(player.position));
    actualizarBrujula();

    // --- Ataque del jugador ------------------------------------------------
    const pos2d = { x: player.position.x, z: player.position.z };

    /*
     * A quien le dispara al estar quieto (17.3 y 17.4).
     *
     * Va DESPUES de `player.update`, que es quien calcula `quieto`, y antes
     * de disparar: la eleccion tiene que ser del mismo cuadro que la
     * posicion con la que se eligio.
     */
    blanco.update(player.quieto, pos2d, zombis.enJuego);

    /*
     * LA ESCLUSA (19A).
     *
     * Va después del blanco porque lo que la mueve son las muertes, y las
     * muertes las produce el combate de este mismo cuadro.
     */
    actualizarEsclusa(pos2d);

    /*
     * DISPARAR SOLO (D-28, 17.5)
     * ------------------------------------------------------------------
     * Tres condiciones, y las tres tienen que valer: quieto, con blanco, y
     * **ya encarado**.
     *
     * La tercera cierra una decision que estaba abierta desde el 7/11:
     * *¿dispara mientras gira, o espera?*. **Espera.** Con cuatro tiros por
     * zombi (D-31), un primer tiro que sale hacia donde Gus miraba antes es
     * un cuarto del daño tirado en cada cambio de objetivo.
     *
     * Y es la UNICA via: el boton de disparar se borro. Lo que el jugador
     * controla es si frena o no.
     */
    if (blanco.encarado(player.yaw, PLAYER.toleranciaEncarado)) arma.atacar();

    /*
     * El tiro sale hacia el BLANCO, no hacia donde mira el cuerpo.
     *
     * Son casi lo mismo —por eso se espera a estar encarado— pero casi no
     * alcanza: la tolerancia son tres grados, y a veintiocho metros tres
     * grados son metro y medio, mas que un cuerpo de zombi. El tiro
     * apuntado no falla (D-36), asi que tiene que salir exacto.
     */
    const rumboDeTiro = blanco.actual ? blanco.rumbo : player.yaw;
    arma.update(dt, pos2d, rumboDeTiro, zombis.enJuego);

    /*
     * La marca del blanco (17.8).
     *
     * Se refresca en cada cuadro porque el zombi camina: una marca que se
     * queda donde el zombi estaba señala el lugar equivocado, y señalar
     * mal es peor que no señalar.
     *
     * ⚠️ Y la camara NO se mueve por esto (D-39): acompaña al jugador, no
     * al blanco. Es lo primero que uno quiere hacer aca —seguir al
     * objetivo, centrar la pelea— y esta prohibido. La camara es la
     * referencia de escala de todo el arte, y una que persigue cosas marea
     * en vertical.
     */
    if (blanco.actual) {
      const q = blanco.actual.posicion;
      efectos.marcarBlanco(q.x, q.z);
    } else {
      efectos.ocultarMarca();
    }

    /*
     * Y aca se dibujaba LA MIRA: una linea en el piso con el alcance real
     * del arma, mientras el pulgar apuntaba.
     *
     * Se fue con el boton. Existia porque apuntar a mano sin ver hacia
     * donde era adivinar; con el combate automatico no se apunta, y lo que
     * contesta "a quien le estoy disparando" es la marca del blanco
     * (17.8), que ademas lo contesta mejor: señala al zombi, no a una
     * direccion.
     */
    efectos.update(dt);

    /*
     * Gus se anima a partir de lo que YA paso en este cuadro: su velocidad
     * real y si esta vivo. No hay
     * una maquina de estados aparte que haya que mantener sincronizada con
     * la del juego; la animacion es una lectura del estado, no una copia.
     */
    gus.update(dt, {
      velocidad: player.velocidadActual,
      vivo: player.health > 0,
      /*
       * Apuntar es tener blanco (22.4). Lo mismo que hace que el arma
       * dispare sola, dicho una vez: si hay blanco, el arma esta arriba.
       *
       * Sin esto, entre tiro y tiro —cadencia 0,4 s contra un gesto de
       * 0,3— Gus bajaba los brazos durante una decima y los volvia a
       * subir. Se leia como un tic, no como apuntar.
       */
      apuntando: !!blanco.actual
    });

    const p = player.position;
    /*
     * El rumbo de la camara va al gestor de zombis, y no es decorativo:
     * es lo que define "adelante" para decidir **donde puede aparecer uno
     * y donde no** (19C.6). La camara es cenital y va detrás del jugador,
     * asi que lo que queda a sus espaldas no está lejos en pantalla: no
     * está en pantalla.
     */
    zombis.update(dt, { x: p.x, z: p.z }, player.health > 0, (daño, zombi) => {
      const golpeo = player.applyDamage(daño, 'zombi');
      if (golpeo) {
        // El sacudon escala con el daño: una mordida de doce no puede
        // sentirse igual que un golpe de cuarenta.
        camera.sacudir(0.18 + (daño / 100) * 0.5, 0.32);
      }
    }, camera.yaw);
  }

  /*
   * MIENTRAS SE ELIGE UNA CARTA, SE CONSTRUYE LA CUADRA SIGUIENTE (21.3)
   * -------------------------------------------------------------------------
   * El único momento de la partida en que el juego está detenido y el jugador
   * está leyendo. Construir ahí es gratis: no hay simulación que trabar ni
   * movimiento que entrecortar, y el tirón queda tapado por una pantalla
   * quieta.
   *
   * Y se drena la cola ENTERA, sin el límite de una cuadra por cuadro que
   * rige mientras se juega (19C.4): ese límite existe para que no se note un
   * tirón, y acá no hay nada que notar.
   */
  if (state.current === State.CARTAS) {
    const quiero = tramoDeVentana();
    if (quiero !== ventana.tramo) ventana.irAlTramo(quiero);
    let tarea;
    while ((tarea = ventana.siguienteTarea())) {
      if (tarea.tipo === 'soltar') builder.liberarCuadra(tarea.indice);
      else builder.construirCuadra(mission001, tarea.indice);
    }
  }

  // La camara se actualiza siempre: en pausa y en los resultados la escena
  // sigue viva, solo que la simulacion esta congelada.
  camera.update(dt, player.position, input.look, input.hasTouch);

  /*
   * La cupula del cielo viaja con la camara. Si se quedara quieta, al
   * caminar se llegaria al borde y se veria el filo de la esfera.
   */
  if (cupula) cupula.setPosition(cameraEntity.getPosition());

  hud.updateJoystick(input.getJoystickVisual());

  debug.set('estado', state.current);
  debug.set('pos', `${player.position.x.toFixed(1)}, ${player.position.z.toFixed(1)}`);
  debug.set('vida', player.health.toFixed(0));
  debug.set('control', `${mission.nextCheckpoint}/${mission001.checkpoints.length}`);
  debug.set('zombis', `${zombis.stats.vivos} vivos / ${zombis.stats.pensando} pensando / ${zombis.stats.total} puestos`);
  debug.set('arma', arma.estado);
  /*
   * Quieto va al diagnostico porque es la entrada del combate automatico y
   * **no se puede ver de otra manera**: no mueve nada en pantalla todavia.
   * Se mira en el telefono, soltando el joystick, que es donde el pulgar
   * tiembla de verdad.
   */
  // Si esto no es 0, algo apareció encima de Gus y lo tuvo que despegar: el
  // problema estaría en el orden en que se construye el mundo (21.3).
  debug.set('despegue', (player.ultimoDespegue ?? 0).toFixed(2));
  debug.set(
    'quieto',
    player.quieto ? 'SI' : `no (${player.tiempoSinEntrada.toFixed(2)} s)`
  );
  /*
   * El blanco, en el diagnostico, porque la marca en pantalla recien llega
   * en la 17.8 y hasta entonces no hay otra forma de ver a quien eligio.
   */
  debug.set(
    'blanco',
    blanco.actual
      ? `${blanco.distancia.toFixed(1)} m, rumbo ${blanco.rumbo.toFixed(0)}`
      : '—'
  );
  debug.set('cam', `yaw ${camera.yaw.toFixed(0)} pitch ${camera.pitch.toFixed(0)}`);

  /*
   * Las dos medidas que deciden si la camara sirve (D-23). Van en el
   * diagnostico y no en un comentario porque se miran EN EL TELEFONO, que es
   * donde la pantalla es angosta y donde la decision se toma.
   */
  const enc = medirEncuadre(
    { ...CAMERA, pitchDegrees: camera.pitch, distance: camera.distance },
    app.graphicsDevice.width,
    app.graphicsDevice.height,
    UNITS.playerHeight
  );
  debug.set(
    'encuadre',
    `Gus ${enc.pixelesGus.toFixed(0)} px   calle adelante ` +
      `${enc.metrosAdelante === Infinity ? 'horizonte' : `${enc.metrosAdelante.toFixed(0)} m`}`
  );

  debug.set('equipo', device.describe());

  // Conos de vision y estado de cada zombi. Solo con el diagnostico
  // encendido: dibujarlo siempre costaria lineas por zombi por cuadro.
  if (debug.visible) {
    const pj = player.position;
    dibujarDiagnosticoZombis(app, zombis, { x: pj.x, z: pj.z });
    // Hasta donde llego cada ruido. El radio es la regla principal de la
    // Fase 6 y es invisible: sin verlo, ajustarlo seria adivinar.
    efectos.dibujarRuidos(app, COLOR_RUIDO);
  }
  debug.update(rawDt);

  input.endFrame();
});

app.start();
state.set(State.MENU);
hud.setHealth(100);
hud.setObjective(mission.objectiveText);

// Util para depurar desde la consola del navegador: game.player.teleport(...)
// Util para depurar desde la consola: game.postProceso.bloom.intensity = 0.2
globalThis.game = {
  app, bus, state, player, camera, mission, collision, builder, input, debug, device,
  postProceso, calidad, zombis, arma, blanco, efectos, gus, ventana, esclusa,
  stats, progreso,
  /*
   * Las cartas, para poder probarlas desde la consola y desde una prueba de
   * navegador sin tener que limpiar un tramo entero a mano:
   * `game.cartas.ofrecer(1)`.
   */
  cartas: { mods, pantalla: pantallaCartas, ofrecer: ofrecerCartas, tomar: tomarCarta },
  /*
   * Saltar a un control, para probar la esclusa sin jugar catorce cuadras:
   * `game.saltarAControl(7)`. Ver la función, que explica por qué vive acá.
   */
  saltarAControl,
  /*
   * Abrir una puerta a mano, para la prueba de que la sellada frena (21.6).
   * No la usa el juego: la puerta la abre la esclusa cuando el tramo queda
   * limpio, y por eso esto no tiene nombre de API sino de prueba.
   */
  abrirPuertaDePrueba: abrirPuerta,
  // El motor, para que una prueba pueda hacer cuentas con Vec3 y Mat4 sin
  // tener que importar playcanvas por su cuenta dentro del navegador.
  pc,
  /*
   * El convenio de rumbos.
   *
   * Esta expuesto porque las pruebas del navegador escribian angulos a
   * mano, y una de ellas tenia `player.yaw = 180` con el comentario "o sea
   * mirando hacia -Z", que era falso. Pasaba igual, porque el arma usaba
   * el convenio invertido y los dos errores se cancelaban. Una prueba que
   * afirma un angulo tiene que pedirselo al juego, no adivinarlo.
   */
  rumbo: { rumboHacia, rumboEntre, dirDeRumbo, direccionDeEntrada },
  // Los numeros de balance, para poder verificarlos desde una prueba.
  balance: { PLAYER, CAMERA, UNITS, PERF, ZOMBIE_STANDARD, HORDA }
};
