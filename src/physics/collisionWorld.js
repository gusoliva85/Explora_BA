/**
 * ===========================================================================
 * MUNDO DE COLISIONES 2D
 * ===========================================================================
 * El escenario es una ciudad: paredes verticales sobre suelo plano. Eso se
 * resuelve con circulos contra rectangulos en el plano XZ, sin necesidad de
 * un motor de fisica completo (ver doc 02, decision D-09).
 *
 * Ventajas concretas: cero descargas de wasm, cero coste de arranque en
 * movil, comportamiento determinista (el jugador nunca "vibra" ni atraviesa
 * una pared por un frame largo) y un unico lugar donde depurar el
 * movimiento. Si mas adelante hacen falta ragdolls o escombros, se agrega
 * ammo.js solo para eso, sin tocar al jugador ni a los zombis.
 */

/**
 * Caja alineada a los ejes, en el plano XZ.
 *
 * Guarda tambien su altura. El movimiento no la usa —todo pasa a ras del
 * piso— pero la camara si: vuela a casi veinte metros y necesita saber que
 * un auto de metro y medio no puede taparla.
 */
export class Box2D {
  constructor(minX, minZ, maxX, maxZ, tag = 'static', height = Infinity) {
    this.minX = minX;
    this.minZ = minZ;
    this.maxX = maxX;
    this.maxZ = maxZ;
    this.tag = tag;
    this.height = height;
  }

  /** Crea una caja desde centro y tamaño. */
  static fromCenter(cx, cz, width, depth, tag = 'static', height = Infinity) {
    return new Box2D(
      cx - width / 2, cz - depth / 2,
      cx + width / 2, cz + depth / 2,
      tag, height
    );
  }

  contains(x, z) {
    return x >= this.minX && x <= this.maxX && z >= this.minZ && z <= this.maxZ;
  }
}

export class CollisionWorld {
  constructor(cellSize = 8) {
    /** @type {Box2D[]} */
    this.boxes = [];
    /**
     * Grilla espacial. Sin esto, cada zombi compararia contra cada pared en
     * cada frame; con 12 zombis y 200 cajas serian 2400 pruebas por frame.
     */
    this.cellSize = cellSize;
    /** @type {Map<string, Box2D[]>} */
    this.grid = new Map();
  }

  add(box) {
    this.boxes.push(box);
    this.#index(box);
    return box;
  }

  /**
   * Saca una caja del mundo, de la lista y de la grilla.
   *
   * ---------------------------------------------------------------------------
   * POR QUE ESTO NO EXISTIA HASTA LA FASE 18
   * ---------------------------------------------------------------------------
   * Hasta ahora el mapa se construia entero al empezar y se borraba entero al
   * reiniciar: `add` y `clear` alcanzaban. Con la ciudad construida por
   * tramos (D-42, D-47) eso deja de valer, porque se libera una cuadra
   * mientras el resto sigue en pie.
   *
   * ---------------------------------------------------------------------------
   * Y POR QUE ES LA PARTE PELIGROSA DE LIBERAR
   * ---------------------------------------------------------------------------
   * **Una caja que sobrevive a su fachada es una pared invisible**, y es el
   * peor error posible en un juego de correr por una calle: el jugador choca
   * contra nada, no tiene forma de entender que paso, y no hay nada en
   * pantalla que se pueda mirar para diagnosticarlo.
   *
   * Por eso se saca de los dos lados. La grilla indexa la MISMA caja en
   * varias celdas —una caja de doce metros con celdas de ocho entra en
   * cuatro— asi que olvidarse de una celda deja la pared viva en un pedazo
   * del mapa y muerta en el resto, que es todavia peor: falla a veces.
   *
   * @returns {boolean} true si la caja estaba
   */
  remove(box) {
    const i = this.boxes.indexOf(box);
    if (i < 0) return false;
    this.boxes.splice(i, 1);

    /*
     * Se recorren exactamente las mismas celdas que `#index` recorrio al
     * agregarla, y no la grilla entera. Es lo que hace que sacar una cuadra
     * cueste lo mismo sin importar cuanto mapa haya construido.
     */
    const c = this.cellSize;
    const x0 = Math.floor(box.minX / c);
    const x1 = Math.floor(box.maxX / c);
    const z0 = Math.floor(box.minZ / c);
    const z1 = Math.floor(box.maxZ / c);
    for (let x = x0; x <= x1; x++) {
      for (let z = z0; z <= z1; z++) {
        const k = this.#key(x, z);
        const cell = this.grid.get(k);
        if (!cell) continue;
        const j = cell.indexOf(box);
        if (j >= 0) cell.splice(j, 1);
        // Una celda vacia se borra: con dieciseis cuadras, dejarlas
        // acumuladas es una fuga lenta de claves que nadie vuelve a mirar.
        if (cell.length === 0) this.grid.delete(k);
      }
    }
    return true;
  }

  clear() {
    this.boxes.length = 0;
    this.grid.clear();
  }

  #key(cx, cz) {
    return `${cx},${cz}`;
  }

  #index(box) {
    const c = this.cellSize;
    const x0 = Math.floor(box.minX / c);
    const x1 = Math.floor(box.maxX / c);
    const z0 = Math.floor(box.minZ / c);
    const z1 = Math.floor(box.maxZ / c);
    for (let x = x0; x <= x1; x++) {
      for (let z = z0; z <= z1; z++) {
        const k = this.#key(x, z);
        if (!this.grid.has(k)) this.grid.set(k, []);
        this.grid.get(k).push(box);
      }
    }
  }

  /** Cajas candidatas para un circulo en (x, z) de radio `r`. */
  query(x, z, r) {
    const c = this.cellSize;
    const x0 = Math.floor((x - r) / c);
    const x1 = Math.floor((x + r) / c);
    const z0 = Math.floor((z - r) / c);
    const z1 = Math.floor((z + r) / c);
    const out = new Set();
    for (let cx = x0; cx <= x1; cx++) {
      for (let cz = z0; cz <= z1; cz++) {
        const cell = this.grid.get(this.#key(cx, cz));
        if (cell) for (const b of cell) out.add(b);
      }
    }
    return out;
  }

  /**
   * Mueve un circulo de `from` por `delta` y devuelve la posicion resuelta.
   *
   * Se mueve en X y en Z por separado. Eso produce el "deslizar por la
   * pared" que el jugador espera: si vas en diagonal contra un muro, seguis
   * avanzando por el eje libre en vez de frenar en seco.
   *
   * El desplazamiento se subdivide en pasos menores al radio. Sin esto, un
   * frame largo (cambio de pestaña, pico de GC, telefono lento) o una
   * bazooka empujando al jugador lo haria atravesar una pared finita: a
   * mitad de camino el circulo ya esta del otro lado y no hay solape que
   * detectar. Es el bug clasico de tunneling, y lo cubre un test.
   *
   * @param {{x:number,z:number}} from
   * @param {number} dx
   * @param {number} dz
   * @param {number} radius
   * @returns {{x:number, z:number, hitX:boolean, hitZ:boolean}}
   */
  moveCircle(from, dx, dz, radius) {
    let x = from.x;
    let z = from.z;
    let hitX = false;
    let hitZ = false;

    const dist = Math.hypot(dx, dz);
    const maxStep = radius * 0.8;
    const steps = Math.max(1, Math.ceil(dist / maxStep));
    const sx = dx / steps;
    const sz = dz / steps;

    for (let i = 0; i < steps; i++) {
      x += sx;
      z += sz;

      /*
       * 🐛 ACA SE RESOLVIA EJE POR EJE, Y PRODUCIA SALTOS DE CINCO METROS
       * ---------------------------------------------------------------------
       * Lo que habia: mover en X y corregir X, mover en Z y corregir Z. La
       * idea era buena —es el truco clasico para deslizar por una pared— y
       * tenia un agujero que tardo en aparecer porque hace falta una caja
       * **grande** para notarlo.
       *
       * Al corregir el eje X, la funcion preguntaba *"¿hay solape?"* y
       * empujaba hasta el borde X mas cercano. Pero el solape podia venir
       * **del otro eje**: Gus caminando por la vereda roza un edificio en Z
       * por quince centimetros, y entonces el empujon en X lo manda al borde
       * X de la manzana, que esta a **cuatro metros y medio**.
       *
       * Medido el 29/11 en los controles 1, 3 y 4: saltos de 4,3, 4,5 y 5,1 m
       * en un cuadro, con la velocidad en cero y sin un solo `teleport`. Es el
       * *"el personaje salta a una posicion X"* de Gus, literal.
       *
       * Lo que hay ahora: se mueve el paso completo y se sale por **el eje de
       * menor penetracion** (el MTV de toda la vida). Eso:
       *
       *   - **sigue deslizando por la pared**, y por el mismo motivo: contra
       *     un muro de frente, el eje minimo es el perpendicular, asi que la
       *     componente paralela se conserva;
       *   - **no puede saltar**, porque la correccion nunca es mayor que el
       *     radio mas el paso;
       *   - y es el mismo criterio que `despegar`, asi que hay una sola forma
       *     de salir de una caja en todo el juego y no dos.
       */
      const salida = this.despegar(x, z, radius);
      if (salida.movido > 0) {
        if (salida.x !== x) hitX = true;
        if (salida.z !== z) hitZ = true;
        x = salida.x;
        z = salida.z;
      }
    }

    return { x, z, hitX, hitZ };
  }

  /**
   * ===========================================================================
   * DESPEGAR: sacar al circulo de una caja por el camino MAS CORTO (21.3)
   * ===========================================================================
   * Se usa **antes** de mover, para el caso en que el circulo ya esta adentro
   * de algo sin haberse movido.
   *
   * ---------------------------------------------------------------------------
   * POR QUE NO ALCANZA CON `moveCircle`
   * ---------------------------------------------------------------------------
   * `moveCircle` resuelve **por el eje en el que se movio**, y eso es lo
   * correcto mientras el circulo venga de afuera: empuja hacia el lado por el
   * que entro y produce el deslizar por la pared.
   *
   * Pero si la caja **aparecio encima** —una cuadra que se construye con el
   * jugador adentro— no hay "lado por el que entro", y entonces el eje del
   * movimiento es casual. Con una valla de corte de trece metros de largo, el
   * borde mas cercano de ESE eje puede estar a seis metros y medio: el jugador
   * sale disparado.
   *
   * Medido el 29/11 en los controles 1, 3 y 4: saltos de **3,2 a 5,1 metros**
   * en un solo cuadro, con la velocidad del jugador en cero y sin que nadie
   * llamara a `teleport`. Y despues un ping-pong de 1,4 m entre dos cajas,
   * porque cada cuadro lo expulsaba al lado opuesto.
   *
   * Esto en cambio elige **el eje de menor penetracion**, que es la salida
   * minima y la unica estable: con una pared delgada siempre sale de costado,
   * y nunca recorre el largo.
   *
   * @returns {{x:number, z:number, movido:number}} la posicion ya despegada
   */
  despegar(x, z, radius) {
    let px = x;
    let pz = z;
    let movido = 0;

    /*
     * Hasta tres pasadas: salir de una caja puede meter al circulo en otra
     * —pasa en las esquinas, donde el corte y la fachada se tocan— y una sola
     * pasada lo dejaria adentro de la segunda.
     *
     * Tres y no "hasta que salga": un bucle sin tope es un cuadro infinito
     * cuando dos cajas se superponen de una forma que no tiene salida, y
     * quedarse adentro es mejor que colgar el juego.
     */
    for (let pasada = 0; pasada < 3; pasada++) {
      let peor = null;
      let peorDentro = 0;

      for (const b of this.query(px, pz, radius)) {
        const nx = Math.max(b.minX, Math.min(px, b.maxX));
        const nz = Math.max(b.minZ, Math.min(pz, b.maxZ));
        const ddx = px - nx;
        const ddz = pz - nz;
        const d2 = ddx * ddx + ddz * ddz;
        if (d2 >= radius * radius) continue;

        // Cuanto hay que empujar en cada eje para quedar justo afuera.
        const salirIzq = px - (b.minX - radius);
        const salirDer = b.maxX + radius - px;
        const salirAtras = pz - (b.minZ - radius);
        const salirAdel = b.maxZ + radius - pz;
        const dentro = Math.min(salirIzq, salirDer, salirAtras, salirAdel);
        if (dentro > peorDentro) {
          peorDentro = dentro;
          peor = { b, salirIzq, salirDer, salirAtras, salirAdel };
        }
      }

      if (!peor) break;

      // El menor de los cuatro: la salida mas corta.
      const { salirIzq, salirDer, salirAtras, salirAdel } = peor;
      const minimo = Math.min(salirIzq, salirDer, salirAtras, salirAdel);
      if (minimo === salirIzq) px = peor.b.minX - radius;
      else if (minimo === salirDer) px = peor.b.maxX + radius;
      else if (minimo === salirAtras) pz = peor.b.minZ - radius;
      else pz = peor.b.maxZ + radius;
      movido += minimo;
    }

    return { x: px, z: pz, movido };
  }

  /*
   * ---------------------------------------------------------------------------
   * ACA VIVIA `#resolveAxis`, Y SE FUE EN LA 21.3
   * ---------------------------------------------------------------------------
   * Corregia **un** eje: preguntaba si habia solape y empujaba al borde mas
   * cercano de ese eje. Era la mitad del truco de "mover en X, corregir X,
   * mover en Z, corregir Z", que es como se desliza por una pared.
   *
   * Lo que tenia mal: el solape podia venir del OTRO eje. Gus rozando un
   * edificio en Z por quince centimetros se iba al borde X de la manzana, a
   * cuatro metros y medio. Medido: saltos de hasta 5,1 m en un cuadro.
   *
   * Lo reemplaza `despegar`, que sale por el eje de **menor** penetracion:
   * desliza igual, no puede saltar, y deja una sola forma de salir de una
   * caja en todo el juego en vez de dos.
   */

  /**
   * Linea de vision entre dos puntos del plano XZ.
   *
   * Lo usa la IA del zombi para no "verte" a traves de una pared y el
   * disparo de la pistola para no atravesar edificios. Algoritmo de slab
   * sobre cada caja candidata, que para cajas alineadas a ejes es exacto y
   * muy barato.
   *
   * @returns {boolean} true si NO hay obstaculo entre a y b.
   */
  hasLineOfSight(ax, az, bx, bz, alturaMinima = 0) {
    return this.raycast(ax, az, bx, bz, alturaMinima) === null;
  }

  /**
   * Lanza un rayo de (ax,az) a (bx,bz).
   *
   * El rayo es 2D, pero tiene una altura: una caja solo tapa si es mas alta
   * que el rayo donde lo cruza. Sin eso, el cordon le taparia la vista a una
   * camara que vuela a doce metros.
   *
   * La altura puede ir cambiando a lo largo del rayo, y para la camara es
   * imprescindible: el rayo sale del pecho de Gus, a 1,2 m, y llega a la
   * camara, a 12,3 m. Con una sola altura hay que elegir, y las dos
   * opciones estan mal: con la de la camara, un colectivo de 3 m no tapa
   * nada y se come a Gus en pantalla; con la de Gus, cualquier auto tira la
   * camara encima del personaje.
   *
   * @param {number} [alturaDesde] altura del rayo en el origen
   * @param {number} [alturaHasta] altura en el destino; por defecto, la misma
   * @returns {{x:number, z:number, t:number, box:Box2D}|null} impacto mas cercano, o null.
   */
  raycast(ax, az, bx, bz, alturaDesde = 0, alturaHasta = alturaDesde) {
    const dx = bx - ax;
    const dz = bz - az;
    const len = Math.hypot(dx, dz);
    if (len === 0) return null;

    // Se recorre la grilla por celdas a lo largo del rayo para no probar
    // todas las cajas del mapa.
    const candidates = new Set();
    const c = this.cellSize;
    const steps = Math.max(1, Math.ceil(len / c) * 2);
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const px = ax + dx * t;
      const pz = az + dz * t;
      const cell = this.grid.get(`${Math.floor(px / c)},${Math.floor(pz / c)}`);
      if (cell) for (const b of cell) candidates.add(b);
    }

    const plano = alturaDesde === alturaHasta;
    let best = null;
    for (const b of candidates) {
      // Con altura constante se puede descartar antes de cruzar la caja,
      // que es lo barato y el caso mas comun.
      if (plano && b.height < alturaDesde) continue;
      const hit = rayBox2D(ax, az, dx, dz, b);
      if (hit === null) continue;
      if (!plano && b.height < alturaDesde + (alturaHasta - alturaDesde) * hit) continue;
      if (best === null || hit < best.t) {
        best = { t: hit, box: b, x: ax + dx * hit, z: az + dz * hit };
      }
    }
    return best;
  }
}

/**
 * Interseccion rayo-caja por el metodo de slabs.
 * @returns {number|null} t en [0,1] del primer impacto, o null.
 */
export function rayBox2D(ox, oz, dx, dz, box) {
  let tmin = 0;
  let tmax = 1;

  for (const axis of ['x', 'z']) {
    const o = axis === 'x' ? ox : oz;
    const d = axis === 'x' ? dx : dz;
    const lo = axis === 'x' ? box.minX : box.minZ;
    const hi = axis === 'x' ? box.maxX : box.maxZ;

    if (Math.abs(d) < 1e-9) {
      // Rayo paralelo a este eje: o esta dentro de la franja, o no toca nunca.
      if (o < lo || o > hi) return null;
      continue;
    }

    let t1 = (lo - o) / d;
    let t2 = (hi - o) / d;
    if (t1 > t2) [t1, t2] = [t2, t1];
    tmin = Math.max(tmin, t1);
    tmax = Math.min(tmax, t2);
    if (tmin > tmax) return null;
  }

  return tmin;
}
