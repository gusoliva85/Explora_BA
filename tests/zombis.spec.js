import { test, expect } from '@playwright/test';

/**
 * ===========================================================================
 * ZOMBIS EN JUEGO
 * ===========================================================================
 * Las pruebas unitarias verifican el cerebro. Estas verifican lo otro: que
 * el cerebro este de verdad conectado al cuerpo, al mapa y al jugador.
 *
 * Es la distincion que importa. La IA puede estar perfecta y el juego no
 * tener un solo zombi porque el gestor no los enciende, o porque todos
 * nacieron dentro de una pared.
 */

test('aparecen zombis repartidos por el mapa', async ({ page }) => {
  const errores = [];
  page.on('pageerror', (e) => errores.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error') errores.push(m.text());
  });

  await page.goto('/');
  await page.locator('#btn-start').click();
  await expect(page.locator('#screen-hud')).toBeVisible();

  const info = await page.evaluate(() => {
    const g = globalThis.game;
    return {
      puestos: g.zombis.stats.total,
      reserva: g.zombis.reserva.length,
      zonas: g.mission.mission.zonas.filter((z) => z.tipo === 'zombis').length
    };
  });

  expect(info.zonas).toBeGreaterThan(3);
  // Si los puestos son muchos menos que las zonas, es que casi todos
  // cayeron dentro de una pared y se descartaron.
  expect(info.puestos).toBeGreaterThan(info.zonas);
  expect(info.reserva).toBeGreaterThan(0);
  expect(errores).toEqual([]);
});

test('un zombi detecta al jugador, lo persigue y lo muerde', async ({ page }) => {
  await page.goto('/');
  await page.locator('#btn-start').click();
  await expect(page.locator('#screen-hud')).toBeVisible();

  const info = await page.evaluate(async () => {
    const g = globalThis.game;
    const { zombis, player } = g;

    // Llevar al jugador a la primera zona de zombis y dejar que el gestor
    // los encienda.
    const zona = g.mission.mission.zonas.find((z) => z.tipo === 'zombis');
    player.teleport(zona.x, zona.z + 18);

    const esperar = (cuadros) =>
      new Promise((resolve) => {
        let n = 0;
        const paso = () => (++n >= cuadros ? resolve() : requestAnimationFrame(paso));
        requestAnimationFrame(paso);
      });

    await esperar(30);
    const encendidos = zombis.enJuego.length;

    // Ponerlo encima del zombi mas cercano y esperar la mordida.
    const vivos = zombis.enJuego.filter((z) => z.vivo);
    if (vivos.length === 0) return { encendidos, sinZombis: true };

    const z = vivos[0];
    const p = z.posicion;
    player.teleport(p.x + 1.0, p.z);

    const vidaAntes = player.health;
    let estadoVisto = null;
    for (let i = 0; i < 180; i++) {
      await esperar(1);
      estadoVisto = z.ai.estado;
      if (player.health < vidaAntes) break;
    }

    return {
      encendidos,
      estadoVisto,
      vidaAntes,
      vidaDespues: player.health,
      mordio: player.health < vidaAntes
    };
  });

  expect(info.sinZombis, 'no se encendio ningun zombi cerca del jugador').toBeFalsy();
  expect(info.encendidos).toBeGreaterThan(0);
  expect(['CHASE', 'ATTACK'], 'el zombi no reacciono al jugador').toContain(info.estadoVisto);
  expect(info.mordio, 'el zombi nunca llego a hacer daño').toBe(true);
});

test('se puede escapar de un zombi', async ({ page }) => {
  await page.goto('/');
  await page.locator('#btn-start').click();
  await expect(page.locator('#screen-hud')).toBeVisible();

  /*
   * Es la regla de diseño mas importante del combate: **el zombi
   * persiguiendo es mas lento que Gus.** Si alguna vez deja de serlo, el
   * juego pasa de "decidir si pelear" a "pelear siempre".
   *
   * -------------------------------------------------------------------------
   * EL MARGEN ERA DEL DOBLE Y AHORA ES DE 0,8 m/s
   * -------------------------------------------------------------------------
   * Esta prueba dejo escrito, en la 16.5, que 6,0 contra 2,9 era **mucho y
   * no poco**: huir habia dejado de costar, cualquier movimiento alcanzaba
   * para sacarse uno de encima, y terminaba asi — *"si en la 19A los
   * tramos se sienten faciles de atravesar sin pelear, el numero a mirar
   * es este"*.
   *
   * Gus los atraveso sin pelear, y el numero a mirar era ese. 5,2 contra
   * 6,0 (19C.2).
   *
   * Lo que no cambia es la regla, y por eso la prueba sigue: **menor,
   * siempre.** Lo que cambia es el techo del margen, que ahora tambien se
   * vigila: si volviera a crecer, el juego volveria a cruzarse caminando.
   */
  const info = await page.evaluate(() => {
    const { PLAYER, ZOMBIE_STANDARD } = globalThis.game.balance;
    return { jugador: PLAYER.speed, perseguir: ZOMBIE_STANDARD.chaseSpeed };
  });

  expect(info.perseguir).toBeLessThan(info.jugador);
  /*
   * Y el margen, por los dos lados.
   *
   * El piso: tiene que quedar ventaja de verdad, no un empate que haga
   * imposible despegarse. El techo: si la ventaja vuelve a ser del doble,
   * el barrio se cruza caminando.
   */
  const ventaja = info.jugador - info.perseguir;
  expect(ventaja).toBeGreaterThan(0.3);
  /*
   * El techo era 1,5 veces y desde la 19D.2 es 1,8.
   *
   * Lo movio un pedido de Gus —*"corren muy rapido y se complica cuando se
   * juntan todos"*— y 6,0 contra 3,6 da 1,67. **No se aflojo la prueba para
   * que pase: se aflojo porque cambio lo que la sostenia.** Cuando este
   * numero se escribio, la presion de una cuadra la ponia la velocidad;
   * desde D-51 la pone el caudal —entra uno cada 2 s— y la velocidad quedo
   * libre para decidir otra cosa, que es si se puede abrir el hueco donde
   * uno frena y dispara.
   *
   * 1,8 sigue siendo un techo real: con 6,0 contra 3,0 el barrio se cruza
   * caminando, que es el problema que tenia 2,9.
   */
  expect(info.jugador / info.perseguir).toBeLessThan(1.8);
});

/* =========================================================================
   COMBATE

   Aca habia una prueba mas, "dos cuchillazos matan a un zombi": teletransportar
   al jugador al alcance del arco, apuntarlo de verdad —porque el rumbo del
   jugador era lo que orientaba el arco— y exigir que el zombi muriera en no
   mas de cuatro golpes. Se fue con el cuchillo en la Fase 16.4 (D-29).

   Lo que probaba —que el jugador pueda matar a un zombi en el juego de
   verdad, con el cableado completo y sin un error en consola— no se perdio:
   lo cubre `pistola.spec.js`, con cuatro tiros a diez metros. Lo que si dejo
   escrito, y vale para cualquier reemplazo, es el metodo: **el rumbo se le
   pide al convenio del juego, nunca se escribe a mano.** Aca decia
   `player.yaw = 180` con un comentario que afirmaba "mirando hacia -Z", y
   era falso; funcionaba de casualidad porque el arma usaba el convenio
   invertido. Ver src/core/rumbo.js.
   ========================================================================= */

test('cada tiro se resuelve una sola vez, y nada revienta', async ({ page }) => {
  test.setTimeout(60000);
  const errores = [];
  page.on('pageerror', (e) => errores.push(e.message));

  await page.goto('/');
  await page.locator('#btn-start').click();
  await expect(page.locator('#screen-hud')).toBeVisible();

  const info = await page.evaluate(async () => {
    const g = globalThis.game;
    const esperar = (n) =>
      new Promise((r) => {
        let i = 0;
        const paso = () => (++i >= n ? r() : requestAnimationFrame(paso));
        requestAnimationFrame(paso);
      });

    // Lejos de todo.
    g.player.teleport(0, -20);
    await esperar(10);

    /*
     * Lo que se cuenta cambio en la 17.5, y conviene decir por que.
     *
     * Antes esta prueba contaba SOLO los fallos y exigia que hubiera al
     * menos uno: alcanzaba, porque `(0, -20)` estaba lejos de todo y nadie
     * disparaba sin que se lo pidieran.
     *
     * Con el combate automatico (D-28) ninguna de las dos cosas sigue
     * siendo cierta: Gus dispara solo, el ruido atrae zombis, y para
     * cuando la prueba corre puede haber alguien a tiro. Pedir un fallo
     * paso a ser pedir que **no** haya nadie cerca, que es suerte, no una
     * regla.
     *
     * Lo que se mide ahora es mas fuerte y no depende de donde esten los
     * zombis: **cada disparo se resuelve exactamente una vez**, como
     * acierto o como fallo. Ni dos avisos por tiro, ni ninguno.
     */
    let fallos = 0;
    let golpes = 0;
    const alFallar = g.arma.alFallar;
    const alGolpear = g.arma.alGolpear;
    g.arma.alFallar = (i) => {
      fallos++;
      alFallar?.(i);
    };
    g.arma.alGolpear = (i) => {
      golpes++;
      alGolpear?.(i);
    };
    const disparos0 = g.stats.disparos;

    /*
     * Pocos cuadros: esta prueba corre con WebGL por software y cada
     * cuadro cuesta. Con la espera del arma en cuatro decimas, cuarenta
     * cuadros alcanzan para varios tiros.
     */
    for (let i = 0; i < 40; i++) {
      if (g.arma.puedeAtacar) g.arma.atacar();
      await esperar(1);
    }
    g.arma.alFallar = alFallar;
    g.arma.alGolpear = alGolpear;

    return {
      fallos,
      golpes,
      disparos: g.stats.disparos - disparos0,
      vivos: g.zombis.stats.vivos
    };
  });

  expect(info.disparos, 'no salio ni un tiro').toBeGreaterThan(0);
  expect(
    info.fallos + info.golpes,
    `${info.disparos} tiros produjeron ${info.golpes} golpes y ${info.fallos} fallos`
  ).toBe(info.disparos);
  expect(errores).toEqual([]);
});

/**
 * ===========================================================================
 * EL CAUDAL, EN EL JUEGO DE VERDAD (19D.1, D-51)
 * ===========================================================================
 * Lo pidió Gus el 28/11: *"que no aparezcan todos al mismo tiempo, sino que
 * vayan apareciendo cada X cantidad de segundos"*.
 *
 * La prueba unitaria verifica la cola con números. Esta verifica lo otro, que
 * es lo que Gus vio: que **el gestor no encienda diez en el mismo cuadro**.
 */
test('los zombis entran de a uno y no diez juntos', async ({ page }) => {
  await page.goto('/');
  await page.locator('#btn-start').click();
  await expect(page.locator('#screen-hud')).toBeVisible();

  /*
   * Se mide contando ENTRADAS cuadro a cuadro, no mirando cuántos hay.
   *
   * Mirar el total no alcanza: diez que entran juntos y diez que entran de a
   * uno dan el mismo número un rato después, y la diferencia —que es toda la
   * mecánica— está en cómo llegaron ahí.
   */
  const medicion = await page.evaluate(async () => {
    const g = globalThis.game;
    const vistos = new Set();
    let maximoEnUnCuadro = 0;
    const muestras = [];

    await new Promise((listo) => {
      let transcurrido = 0;
      const paso = (dt) => {
        let nuevos = 0;
        for (const z of g.zombis.enJuego) {
          if (z.puestoId !== undefined && !vistos.has(z.puestoId)) {
            vistos.add(z.puestoId);
            nuevos++;
          }
        }
        if (nuevos > maximoEnUnCuadro) maximoEnUnCuadro = nuevos;
        transcurrido += dt;
        muestras.push({ t: transcurrido, entraron: vistos.size });
        if (transcurrido > 6) {
          g.app.off('update', paso);
          listo();
        }
      };
      g.app.on('update', paso);
    });

    return { maximoEnUnCuadro, entraron: vistos.size, muestras };
  });

  // Uno por cuadro: es lo que la cadencia garantiza.
  expect(medicion.maximoEnUnCuadro).toBeLessThanOrEqual(1);

  /*
   * Y en seis segundos no pueden haber entrado más de cuatro: la cadencia es
   * de 2 s. El tope se deja flojo —cuatro y no tres— porque el primer cuadro
   * de la partida entra en cero y el reloj arranca ahí.
   */
  expect(medicion.entraron).toBeLessThanOrEqual(4);

  /*
   * Pero ALGUNO tiene que haber entrado. Una cuadra que no se puebla es el
   * error opuesto, y con la esclusa (D-37) traba la partida: la puerta espera
   * a zombis que no van a aparecer nunca.
   */
  expect(medicion.entraron).toBeGreaterThan(0);
});

/**
 * ===========================================================================
 * EL PRESUPUESTO DE PANTALLA, MEDIDO (22.7, regla 7 del proyecto)
 * ===========================================================================
 * *"Llamadas de dibujo con F1, antes y despues."* Era una regla que se
 * cumplia a mano mirando el diagnostico, y los autos de verdad son el primer
 * cambio que puede romperla sin que se vea: un modelo con seis materiales son
 * seis llamadas, y hay un auto cada pocos metros.
 *
 * Asi que el numero queda escrito como prueba. No es un tope final —ese lo
 * fija la fase 26 midiendo el peor caso— es un **testigo**: si alguien mete
 * arte que duplica las llamadas, se entera acá y no en el telefono de Gus.
 */
test('el presupuesto de pantalla no se dispara', async ({ page }) => {
  await page.goto('/');
  await page.locator('#btn-start').click();
  await expect(page.locator('#screen-hud')).toBeVisible();

  // Unos segundos para que el mundo quede armado y los lotes generados.
  const medida = await page.evaluate(
    () =>
      new Promise((listo) => {
        const g = globalThis.game;
        let t = 0;
        const paso = (dt) => {
          t += dt;
          if (t > 3) {
            g.app.off('update', paso);
            const s = g.app.stats;
            /*
             * Los nombres salen del diagnostico (F1), que es la fuente que el
             * proyecto ya usa para esto: `drawCalls.total` y
             * `frame.primitives`. La primera version leia `frame.drawCalls` y
             * `frame.triangles`, que en PlayCanvas no existen: devolvia
             * `undefined` y la comparacion pasaba sin medir nada.
             */
            listo({
              dibujo: s.drawCalls?.total ?? 0,
              sombra: s.drawCalls?.shadow ?? 0,
              primitivas: s.frame?.primitives ?? 0,
              materiales: s.frame?.materials ?? 0,
              props: g.builder.stats.props
            });
          }
        };
        g.app.on('update', paso);
      })
  );

  console.log(
    `[pantalla] ${medida.dibujo} llamadas de dibujo (${medida.sombra} de sombra) · ` +
    `${medida.primitivas} primitivas · ${medida.materiales} materiales · ` +
    `${medida.props} props`
  );

  /*
   * El techo. Era 231 al aparecer con los autos de cajas; los modelos agregan
   * materiales propios, que el agrupador no puede juntar con los del kit.
   *
   * 520 es holgado a proposito: lo que esta prueba cuida es que no se vaya a
   * mil sin que nadie lo note, no el ajuste fino. Ese es de la fase 26.
   */
  // Y que de verdad midio algo: un `undefined` leido de la estructura
  // equivocada pasaba la comparacion sin medir nada. Paso.
  expect(medida.dibujo, 'no se midieron las llamadas de dibujo').toBeGreaterThan(0);
  expect(medida.dibujo, 'las llamadas de dibujo se dispararon').toBeLessThan(520);
  expect(medida.primitivas, 'las primitivas se dispararon').toBeLessThan(400000);
});

/**
 * ===========================================================================
 * ¿ENTRA EL ZOMBI DE VERDAD EN EL PRESUPUESTO? (22.6, medicion previa)
 * ===========================================================================
 * El modelo del banco tiene **14.572 triangulos**, y el tope de zombis vivos
 * a la vez es 22. Eso son 320.000 triangulos de zombis, contra los 64.000 que
 * cuesta el mundo entero.
 *
 * Esta prueba no integra nada: **mide antes de invertir**. Instancia el modelo
 * tantas veces como zombis puede haber y mira que pasa con las llamadas de
 * dibujo y con el cuadro. Si no entra, la respuesta no es "probemos igual":
 * es reducir el modelo o quedarse con la geometria, y el dato lo dice antes
 * de reescribir el zombi entero.
 */
test('el modelo del zombi entra en el presupuesto, o no', async ({ page }) => {
  await page.goto('/');
  await page.locator('#btn-start').click();
  await expect(page.locator('#screen-hud')).toBeVisible();

  const medida = await page.evaluate(async () => {
    const g = globalThis.game;
    const pc = g.pc;

    const medir = () =>
      new Promise((listo) => {
        let t = 0;
        let peor = 0;
        const paso = (dt) => {
          t += dt;
          peor = Math.max(peor, dt * 1000);
          if (t > 2.5) {
            g.app.off('update', paso);
            listo({
              dibujo: g.app.stats.drawCalls?.total ?? 0,
              primitivas: g.app.stats.frame?.primitives ?? 0,
              peorCuadroMs: +peor.toFixed(1)
            });
          }
        };
        g.app.on('update', paso);
      });

    const antes = await medir();

    // El modelo, instanciado tantas veces como zombis puede haber a la vez.
    const asset = g.app.assets.find('zombi.glb') ??
      [...g.app.assets.filter((a) => (a.file?.url ?? '').includes('zombi'))][0];
    if (!asset) return { error: 'el modelo del zombi no está cargado' };

    const puestos = [];
    const p = g.player.position;
    const tope = g.balance.PERF.maxActiveZombies;
    for (let i = 0; i < tope; i++) {
      const e = asset.resource.instantiateRenderEntity();
      const ang = (i / tope) * Math.PI * 2;
      e.setLocalScale(1.75 / 2, 1.75 / 2, 1.75 / 2);
      e.setPosition(p.x + Math.cos(ang) * 12, 0, p.z + Math.sin(ang) * 12);
      g.app.root.addChild(e);
      puestos.push(e);
    }

    const despues = await medir();
    for (const e of puestos) e.destroy();

    return { antes, despues, cuantos: tope };
  });

  if (medida.error) throw new Error(medida.error);

  console.log(
    `[zombi] con ${medida.cuantos} modelos: ` +
    `${medida.antes.dibujo} → ${medida.despues.dibujo} llamadas · ` +
    `${medida.antes.primitivas} → ${medida.despues.primitivas} primitivas · ` +
    `peor cuadro ${medida.antes.peorCuadroMs} → ${medida.despues.peorCuadroMs} ms`
  );

  // Lo unico que esta prueba afirma es que la medicion ocurrio: el numero se
  // lee y se decide con el. El tope real lo fija la fase 26.
  expect(medida.despues.primitivas).toBeGreaterThan(medida.antes.primitivas);
});
