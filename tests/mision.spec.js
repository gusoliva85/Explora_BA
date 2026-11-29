import { test, expect } from '@playwright/test';

/**
 * ===========================================================================
 * LAS REGLAS DE LA MISION
 * ===========================================================================
 * Que se pueda jugar de principio a fin: ganar, perder, reintentar, y que
 * el progreso sobreviva a cerrar la pestaña.
 *
 * ---------------------------------------------------------------------------
 * POR QUE ACA SE TELETRANSPORTA EN VEZ DE CAMINAR
 * ---------------------------------------------------------------------------
 * Si la ruta es transitable ya lo prueba `recorrido.spec.js`, caminándola
 * de verdad con todos los obstáculos puestos. Repetir esa caminata acá
 * costaría minutos por prueba y mediría lo mismo dos veces.
 *
 * Lo que se prueba acá son las REGLAS: que no se pueda saltear un control,
 * que la meta no cuente sin ellos, que las estadísticas cuenten lo que
 * dicen contar, y que reiniciar deje el mundo como estaba. Para eso el
 * teletransporte es la herramienta correcta, porque permite llegar a cada
 * situación en un segundo en vez de en cinco minutos.
 */

const AYUDAS = `
globalThis.__esperar = (n) => new Promise((r) => {
  let i = 0;
  const paso = () => (++i >= n ? r() : requestAnimationFrame(paso));
  requestAnimationFrame(paso);
});
/** Lleva al jugador a un punto y deja que la mision se entere. */
globalThis.__ir = async (p) => {
  globalThis.game.player.teleport(p.x, p.z);
  await globalThis.__esperar(4);
};
/** Toma todos los controles en orden. */
globalThis.__tomarControles = async () => {
  const g = globalThis.game;
  for (const cp of g.mission.mission.checkpoints) {
    await globalThis.__ir(g.mission.mission.route[cp.atRouteIndex]);
  }
  return g.mission.nextCheckpoint;
};
/** Va a la meta. */
globalThis.__irAMeta = async () => {
  const g = globalThis.game;
  await globalThis.__ir(g.mission.mission.route[g.mission.mission.goal.atRouteIndex]);
  await globalThis.__esperar(4);
};
`;

async function entrar(page, { limpio = true } = {}) {
  await page.goto('/');

  /*
   * El guardado se limpia UNA sola vez y despues se recarga.
   *
   * La primera version usaba `addInitScript`, que corre en CADA
   * navegacion: la prueba del record recargaba la pagina para comprobar
   * que sobrevivia, y el script le borraba el record justo antes de
   * mirarlo. La prueba fallaba acusando al juego de algo que hacia ella.
   */
  if (limpio) {
    await page.evaluate(() => {
      try {
        localStorage.removeItem('explorarba.progreso');
      } catch {
        /* en una ventana privada da igual */
      }
    });
    await page.reload();
  }

  await page.locator('#btn-start').click();
  await expect(page.locator('#screen-hud')).toBeVisible();
  await page.evaluate(AYUDAS);
}

/** Lee el marcador de una pantalla como pares etiqueta → valor. */
async function leerMarcador(page, cual) {
  return page.evaluate((cual) => {
    const dl = document.getElementById(`marcador-${cual}`);
    const out = {};
    const hijos = [...dl.children];
    for (let i = 0; i < hijos.length; i += 2) {
      out[hijos[i].textContent] = hijos[i + 1].textContent;
    }
    return out;
  }, cual);
}

test.describe('no se puede saltear el recorrido', () => {
  test('ir directo a la meta NO completa la mision', async ({ page }) => {
    await entrar(page);

    const r = await page.evaluate(async () => {
      await globalThis.__irAMeta();
      return {
        completada: globalThis.game.mission.completed,
        controles: globalThis.game.mission.nextCheckpoint
      };
    });

    expect(r.controles, 'tomo controles sin pasar por ellos').toBe(0);
    expect(r.completada, 'completo la mision salteando los controles').toBe(false);
    await expect(page.locator('#screen-complete')).toBeHidden();
  });

  test('los controles cuentan en orden', async ({ page }) => {
    await entrar(page);

    const r = await page.evaluate(async () => {
      const g = globalThis.game;
      const cps = g.mission.mission.checkpoints;
      // Ir al ULTIMO control primero: no tiene que contar.
      await globalThis.__ir(g.mission.mission.route[cps[cps.length - 1].atRouteIndex]);
      const trasSaltar = g.mission.nextCheckpoint;

      // Y ahora al primero, que si.
      await globalThis.__ir(g.mission.mission.route[cps[0].atRouteIndex]);
      return { trasSaltar, trasElPrimero: g.mission.nextCheckpoint };
    });

    expect(r.trasSaltar, 'el ultimo control conto sin los anteriores').toBe(0);
    expect(r.trasElPrimero).toBe(1);
  });
});

test.describe('ganar', () => {
  test('con todos los controles, la meta completa la mision', async ({ page }) => {
    const errores = [];
    page.on('pageerror', (e) => errores.push(e.message));
    page.on('console', (m) => {
      if (m.type() === 'error') errores.push(m.text());
    });

    await entrar(page);

    const r = await page.evaluate(async () => {
      const g = globalThis.game;
      const tomados = await globalThis.__tomarControles();
      await globalThis.__irAMeta();
      return { tomados, total: g.mission.mission.checkpoints.length };
    });

    expect(r.tomados).toBe(r.total);
    await expect(page.locator('#screen-complete')).toBeVisible();
    expect(errores).toEqual([]);
  });

  test('el marcador cuenta lo que dice contar', async ({ page }) => {
    await entrar(page);

    await page.evaluate(async () => {
      const g = globalThis.game;
      // Una partida con hechos concretos que despues se verifican.
      g.stats.zombisEliminados = 7;
      g.player.health = 42;
      g.stats.golpesRecibidos = 3;
      await globalThis.__tomarControles();
      await globalThis.__irAMeta();
    });

    await expect(page.locator('#screen-complete')).toBeVisible();
    const m = await leerMarcador(page, 'win');

    expect(m['ZOMBIS ELIMINADOS']).toBe('7');
    expect(m['VIDA RESTANTE']).toBe('42');
    expect(m['GOLPES RECIBIDOS']).toBe('3');
    expect(m['TIEMPO']).toMatch(/^\d+:\d{2}$/);

    // Sin muertes, esa fila no ocupa lugar.
    expect(m['MUERTES']).toBeUndefined();
  });

  test('hay UN solo reloj: el subtitulo no contradice al marcador', async ({ page }) => {
    /*
     * Hubo dos relojes, `mission.elapsed` y `stats.tiempo`. Avanzaban con
     * el mismo dt y por eso coincidian, asi que el problema estuvo
     * invisible hasta que la pantalla de victoria mostro uno en el
     * subtitulo y el otro en el marcador: 0:00 arriba y 11:42 abajo.
     *
     * Esta prueba fija un tiempo y exige que NINGUN otro numero de tiempo
     * aparezca en la pantalla contradiciendolo. Si alguien vuelve a
     * agregar un segundo reloj, se cae aca.
     */
    await entrar(page);

    await page.evaluate(async () => {
      await globalThis.__tomarControles();
      globalThis.game.stats.tiempo = 11 * 60 + 42;
      await globalThis.__irAMeta();
    });
    await expect(page.locator('#screen-complete')).toBeVisible();

    const m = await leerMarcador(page, 'win');
    expect(m['TIEMPO']).toBe('11:42');

    // El subtitulo no puede traer un tiempo propio.
    const subtitulo = await page.locator('#complete-detail').textContent();
    expect(subtitulo, `el subtitulo trae un reloj propio: "${subtitulo}"`).not.toMatch(
      /\d+:\d{2}/
    );
  });

  test('la primera victoria es record; una mas lenta no lo pisa', async ({ page }) => {
    await entrar(page);

    // --- Primera, rapida ---------------------------------------------------
    await page.evaluate(async () => {
      await globalThis.__tomarControles();
      globalThis.game.stats.tiempo = 60;
      await globalThis.__irAMeta();
    });
    await expect(page.locator('#screen-complete')).toBeVisible();
    await expect(page.locator('#record')).toBeVisible();

    const mejor = await page.evaluate(() => globalThis.game.progreso.mejorTiempo);
    expect(mejor).toBeCloseTo(60, 0);

    // --- Segunda, mas lenta ------------------------------------------------
    await page.locator('#btn-restart-win').click();
    await expect(page.locator('#screen-hud')).toBeVisible();
    await page.evaluate(AYUDAS);

    await page.evaluate(async () => {
      await globalThis.__tomarControles();
      globalThis.game.stats.tiempo = 200;
      await globalThis.__irAMeta();
    });
    await expect(page.locator('#screen-complete')).toBeVisible();

    // No es record, y el marcador muestra el viejo como referencia.
    await expect(page.locator('#record')).toBeHidden();
    const m = await leerMarcador(page, 'win');
    expect(m['TIEMPO']).toBe('3:20');
    expect(m['MEJOR TIEMPO'], 'el record se piso con un tiempo peor').toBe('1:00');
  });

  test('el record sobrevive a recargar la pagina', async ({ page }) => {
    await entrar(page);
    await page.evaluate(async () => {
      await globalThis.__tomarControles();
      globalThis.game.stats.tiempo = 95;
      await globalThis.__irAMeta();
    });
    await expect(page.locator('#screen-complete')).toBeVisible();

    // Recargar de verdad, sin limpiar el guardado.
    await page.reload();
    await page.locator('#btn-start').click();
    await expect(page.locator('#screen-hud')).toBeVisible();

    const mejor = await page.evaluate(() => globalThis.game.progreso.mejorTiempo);
    expect(mejor, 'el record no sobrevivio a recargar').toBeCloseTo(95, 0);
  });
});

test.describe('perder y reintentar', () => {
  test('morir muestra desde donde se vuelve, y el marcador', async ({ page }) => {
    await entrar(page);

    await page.evaluate(async () => {
      const g = globalThis.game;
      const cps = g.mission.mission.checkpoints;
      await globalThis.__ir(g.mission.mission.route[cps[0].atRouteIndex]);
      g.stats.zombisEliminados = 2;
      g.player.applyDamage(999, 'prueba');
      await globalThis.__esperar(4);
    });

    await expect(page.locator('#screen-gameover')).toBeVisible();
    await expect(page.locator('#gameover-detail')).toContainText('control 1');

    const m = await leerMarcador(page, 'lose');
    expect(m['ZOMBIS ELIMINADOS']).toBe('2');
    expect(m['CONTROLES']).toMatch(/^1 de \d+$/);
    expect(m['DISTANCIA AL OBJETIVO']).toMatch(/^\d+ m$/);
  });

  test('el reloj NO se reinicia al morir, y la muerte queda contada', async ({ page }) => {
    /*
     * Volver desde un control continua el MISMO intento. Es lo que hace
     * que el mejor tiempo signifique algo —morir cuesta— sin castigar con
     * nada mas. Un reloj que se pone en cero convertiria morir en una
     * forma barata de volver a empezar el cronometro.
     */
    await entrar(page);

    const r = await page.evaluate(async () => {
      const g = globalThis.game;
      const cps = g.mission.mission.checkpoints;
      await globalThis.__ir(g.mission.mission.route[cps[0].atRouteIndex]);

      g.stats.tiempo = 120;
      g.player.applyDamage(999, 'prueba');
      await globalThis.__esperar(4);
      const alMorir = g.stats.tiempo;

      document.getElementById('btn-restart-lose').click();
      await globalThis.__esperar(6);

      return {
        alMorir,
        trasReaparecer: g.stats.tiempo,
        muertes: g.stats.muertes,
        vida: g.player.health,
        vidaLlena: g.balance.PLAYER.maxHealth,
        controles: g.mission.nextCheckpoint
      };
    });

    expect(r.alMorir).toBeCloseTo(120, 0);
    expect(r.trasReaparecer, 'el reloj se reinicio al morir').toBeGreaterThanOrEqual(120);
    expect(r.muertes).toBe(1);
    // Reaparece ENTERO y conservando los controles ya tomados. El numero se
    // lee del balance: lo que importa es "lleno", no cuanto es lleno.
    expect(r.vida).toBe(r.vidaLlena);
    expect(r.controles).toBe(1);
  });

  test('empezar de nuevo SI pone el reloj en cero', async ({ page }) => {
    await entrar(page);

    const r = await page.evaluate(async () => {
      const g = globalThis.game;
      await globalThis.__tomarControles();
      g.stats.tiempo = 300;
      g.stats.zombisEliminados = 9;

      // Reiniciar desde la pausa: eso si es un intento nuevo.
      document.getElementById('btn-pause').click();
      await globalThis.__esperar(3);
      document.getElementById('btn-restart-pause').click();
      await globalThis.__esperar(6);

      return {
        tiempo: g.stats.tiempo,
        zombis: g.stats.zombisEliminados,
        muertes: g.stats.muertes,
        controles: g.mission.nextCheckpoint
      };
    });

    expect(r.tiempo).toBeLessThan(5);
    expect(r.zombis).toBe(0);
    expect(r.muertes).toBe(0);
    expect(r.controles).toBe(0);
  });
});

test.describe('reinicio limpio', () => {
  test('reiniciar cinco veces deja el mundo igual cada vez', async ({ page }) => {
    /*
     * La tarea 9.7: "ni un zombi duplicado, ni un temporizador que quedo
     * corriendo".
     *
     * Se compara el estado completo contra el de la primera vez. Con la
     * semilla fija, dos arranques tienen que dar EXACTAMENTE lo mismo: si
     * algo se acumula, el numero crece y la comparacion lo muestra.
     */
    const errores = [];
    page.on('pageerror', (e) => errores.push(e.message));
    page.on('console', (m) => {
      if (m.type() === 'error') errores.push(m.text());
    });

    await entrar(page);

    /*
     * La foto NO incluye `zombis.stats.vivos`.
     *
     * Ese numero depende de cuantos zombis se encendieron cerca del
     * jugador en ese cuadro exacto, asi que cambia entre dos arranques
     * identicos sin que nada este mal. Incluirlo hacia fallar la prueba
     * por un motivo que no tiene nada que ver con lo que mide.
     *
     * Lo que SI detecta una duplicacion es `zombisTotal` —los puestos del
     * mapa— y, sobre todo, el total de entidades de la escena: si algo se
     * acumula al reiniciar, ese numero crece y no vuelve a bajar.
     *
     * Los objetos, el inventario y la curacion salieron de la foto en la
     * Fase 16, con el sistema entero. El total de entidades los cubria
     * igual: era el numero que de verdad detectaba la acumulacion.
     */
    const foto = () =>
      page.evaluate(() => {
        const g = globalThis.game;
        let entidades = 0;
        const contar = (e) => {
          entidades++;
          for (const h of e.children) contar(h);
        };
        contar(g.app.root);

        return {
          entidadesEnEscena: entidades,
          zombisTotal: g.zombis.stats.total,
          controles: g.mission.nextCheckpoint
        };
      });

    const primera = await foto();

    for (let i = 0; i < 5; i++) {
      /*
       * Ensuciar el estado antes de reiniciar.
       *
       * Eran dos cosas: cambiar de arma y avanzar controles. El cambio de
       * arma se fue en la 16.4 (D-29) y no se reemplaza por otra suciedad:
       * lo que esta prueba cuida es que **el mundo** salga identico tras
       * cinco reinicios, y avanzar controles es lo que de verdad lo mueve.
       */
      await page.evaluate(async () => {
        const g = globalThis.game;
        await globalThis.__ir(
          g.mission.mission.route[g.mission.mission.checkpoints[0].atRouteIndex]
        );
      });

      await page.locator('#btn-pause').click();
      await page.locator('#btn-restart-pause').click();
      await expect(page.locator('#screen-hud')).toBeVisible();
      await page.evaluate(AYUDAS);

      const ahora = await foto();
      expect(ahora, `el mundo cambio tras el reinicio numero ${i + 1}`).toEqual(primera);
    }

    expect(errores).toEqual([]);
  });
});

/**
 * ===========================================================================
 * LA CADENA ENTERA: QUINCE PUERTAS, QUINCE CONTROLES Y LA META (21.8)
 * ===========================================================================
 * **El criterio de salida de la fase 21.** De Av. Independencia 3250 a
 * Billinghurst 250, sin saltearse ninguna puerta.
 *
 * ---------------------------------------------------------------------------
 * QUE PRUEBA, Y QUE NO. CONVIENE SER EXACTO
 * ---------------------------------------------------------------------------
 * Prueba **la cadena**: que cada cuadra se pueda limpiar, que su puerta abra,
 * que cruzarla caminando marque el control, que la ventana del mundo acompañe
 * sin dejar a Gus adentro de nada, y que la meta llegue al final.
 *
 * **No** prueba la navegación con obstáculos: eso lo cubre
 * `recorrido.spec.js`, que mide la ruta entera con todos los autos y árboles
 * puestos. Y no lo prueba por un motivo concreto: la primera versión de esta
 * prueba era un conductor automático con el teclado, y pasó **siete minutos
 * esquivando autos sin avanzar un solo control**. Un robot que sepa manejar es
 * un proyecto aparte; lo que esta prueba tiene que contestar es si la misión se
 * puede terminar.
 *
 * Así que avanza por el eje de la calle a pasos cortos, y **cada puerta se
 * cruza caminando de verdad** — que es lo único que verifica que la hoja se
 * corrió y su colisión se fue.
 */
test('la cadena completa: las 15 puertas, los 15 controles y la meta', async ({ page }) => {
  test.setTimeout(900000);

  const errores = [];
  page.on('pageerror', (e) => errores.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error') errores.push(m.text());
  });

  await page.goto('/');
  await page.locator('#btn-start').click();
  await expect(page.locator('#screen-hud')).toBeVisible();

  // El caudal se acelera: lo que se mide es la cadena, no el ritmo (fase 23).
  await page.evaluate(() => {
    globalThis.game.zombis.caudal.segundos = 0.4;
  });

  const cuantos = await page.evaluate(() => globalThis.game.esclusa.puertas.length);
  expect(cuantos).toBe(15);

  let despegues = 0;

  for (let i = 0; i < cuantos; i++) {
    /*
     * 1. Caminar hasta la puerta, a pasos cortos sobre el eje de la calle.
     *
     * Va PRIMERO, y la primera versión lo tenía al final: con Gus parado en el
     * punto de aparición, los zombis del fondo de la cuadra **no entran** —la
     * ventana de encendido son 55 m— así que el tramo no se podía limpiar y la
     * puerta del control 1 no abría nunca. La prueba decía "no abrió" cuando
     * lo correcto era "el jugador no llegó".
     */
    await page.evaluate(async (indice) => {
      const g = globalThis.game;
      const desde = { x: g.player.position.x, z: g.player.position.z };
      const ck = g.mission.mission.checkpoints[indice].plano;
      const meta = { x: ck.x - ck.dirX * 8, z: ck.z - ck.dirZ * 8 };
      const pasos = 24;
      for (let k = 1; k <= pasos; k++) {
        const u = k / pasos;
        g.player.teleport(
          desde.x + (meta.x - desde.x) * u,
          desde.z + (meta.z - desde.z) * u,
          g.player.yaw
        );
        await new Promise((r) => requestAnimationFrame(r));
      }
    }, i);

    // 2. Limpiar la cuadra hasta que la puerta abra, matando lo que entra.
    const limpio = await page.evaluate(async (indice) => {
      const g = globalThis.game;
      const tramo = g.esclusa.puertas[indice].tramo;
      let t = 0;
      let listo;
      const fin = new Promise((res) => { listo = res; });
      const paso = (dt) => {
        t += dt;
        if (g.state.current === 'CARTAS') {
          const elegida = g.cartas.pantalla.cartas[0]?.id;
          g.cartas.pantalla.ocultar();
          if (elegida) g.cartas.tomar(elegida);
        }
        for (const z of g.zombis.enJuego) {
          if (z.vivo) z.recibirDaño(999, { fuente: 'prueba' });
        }
        if (t > 25 || g.esclusa.estado(tramo) !== 'CERRADA') {
          g.app.off('update', paso);
          listo();
        }
      };
      g.app.on('update', paso);
      await fin;
      return {
        abrio: g.esclusa.estado(tramo) !== 'CERRADA',
        vivos: g.zombis.vivosEnTramo(tramo),
        segundos: +t.toFixed(1)
      };
    }, i);

    expect(
      limpio.abrio,
      `la puerta del control ${i + 1} no abrió: quedan ${limpio.vivos} vivos`
    ).toBe(true);

    // 3. Cruzarla CAMINANDO. Es lo único que prueba que la hoja y su colisión
    //    se fueron de verdad.
    await page.evaluate((indice) => {
      const g = globalThis.game;
      const ck = g.mission.mission.checkpoints[indice];
      const p = ck.plano;
      // Seis metros antes de la hoja, encarado hacia ella.
      g.player.teleport(p.x - p.dirX * 6, p.z - p.dirZ * 6, g.rumbo.rumboHacia(p.dirX, p.dirZ));
      g.camera.reset(g.player.yaw);
      g.camera.setStreetHeading(g.mission.streetHeading(g.player.position));
      g.camera.snapToStreet();
    }, i);

    await page.keyboard.down('KeyW');
    const cruce = await page.evaluate(
      async (indice) =>
        new Promise((listo) => {
          const g = globalThis.game;
          let t = 0;
          let despegado = 0;
          const paso = (dt) => {
            t += dt;
            if (g.player.ultimoDespegue > 0) despegado++;
            if (g.state.current === 'CARTAS') {
              const elegida = g.cartas.pantalla.cartas[0]?.id;
              g.cartas.pantalla.ocultar();
              if (elegida) g.cartas.tomar(elegida);
            }
            if (g.mission.nextCheckpoint > indice || t > 6) {
              g.app.off('update', paso);
              listo({ control: g.mission.nextCheckpoint, despegado });
            }
          };
          g.app.on('update', paso);
        }),
      i
    );
    await page.keyboard.up('KeyW');
    despegues += cruce.despegado;

    expect(
      cruce.control,
      `cruzó la puerta ${i + 1} pero el control no se marcó`
    ).toBe(i + 1);

    console.log(
      `[cadena] control ${i + 1}/15 · la puerta abrió en ${limpio.segundos}s y se cruzó caminando`
    );

  }

  // 4. La meta.
  await page.evaluate(async () => {
    const g = globalThis.game;
    const meta = g.mission.mission.route[g.mission.mission.goal.atRouteIndex];
    g.player.teleport(meta.x, meta.z, g.player.yaw);
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  });

  await expect(page.locator('#screen-complete')).toBeVisible();

  /*
   * Y ni un despegue cruzando puertas: si algo apareció encima de Gus, el
   * mundo se está construyendo tarde (21.3).
   */
  expect(despegues, 'hubo que despegar a Gus de algo al cruzar una puerta').toBe(0);
  expect(errores).toEqual([]);
});
