import { test, expect } from '@playwright/test';

/**
 * ===========================================================================
 * EL ARMA EN EL JUEGO DE VERDAD
 * ===========================================================================
 * Las pruebas unitarias cubren la balistica con numeros. Lo que no pueden
 * cubrir es el cableado: que el rayo use el escenario de verdad y que el
 * ruido llegue a los zombis de verdad.
 *
 * Esa separacion ya costo una fase: el arco del cuchillo tenia pruebas
 * unitarias impecables y en el juego golpeaba para atras, porque nadie
 * habia probado las dos puntas juntas.
 *
 * Desde la 16.4 hay **un arma sola** (D-29), asi que ya no hace falta
 * equiparla: viene puesta.
 */

/** Deja correr N cuadros reales del juego. */
const CUADROS = `(n) => new Promise((r) => {
  let i = 0;
  const paso = () => (++i >= n ? r() : requestAnimationFrame(paso));
  requestAnimationFrame(paso);
})`;

async function entrar(page) {
  await page.goto('/');
  await page.locator('#btn-start').click();
  await expect(page.locator('#screen-hud')).toBeVisible();
}

/**
 * Lleva al jugador frente a un zombi, a la distancia pedida, con la pistola.
 * Devuelve lo necesario para seguir operando desde la prueba.
 */
async function prepararTiro(page, distancia) {
  return page.evaluate(
    async ([distancia, cuadrosSrc]) => {
      const esperar = eval(cuadrosSrc);
      const g = globalThis.game;

      /*
       * El jugador se para **sobre el eje de la calle**, no desplazado en Z.
       *
       * Decia `z + 18` y `z + distancia`, dando por sentado que la calle
       * corria norte-sur. Era cierto con el mapa de tres cuadras; desde la
       * 18.3 el primer tramo corre **este-oeste**, asi que ese
       * desplazamiento dejaba al jugador adentro de la hilera de edificios
       * y el tiro chocaba contra una pared a dos metros.
       *
       * Es la tercera prueba de la misma tanda que suponia la direccion de
       * la calle. **Lo que no se puede suponer no es la coordenada, es la
       * direccion.**
       */
      const r = g.mission.mission.route;
      const largo = Math.hypot(r[1].x - r[0].x, r[1].z - r[0].z) || 1;
      const eje = { x: (r[1].x - r[0].x) / largo, z: (r[1].z - r[0].z) / largo };

      const zona = g.mission.mission.zonas.find((z) => z.tipo === 'zombis');
      g.player.teleport(zona.x - eje.x * 18, zona.z - eje.z * 18);

      /*
       * Se espera POR CONDICION a que haya un zombi, no por cuadros.
       *
       * Eran 30 cuadros fijos y alcanzaban de casualidad. En la 19C.3 los
       * zombis dejaron de encenderse mientras el jugador los este MIRANDO:
       * aparecer en medio de la calle vacia que estas mirando rompe el
       * juego mas de lo que lo llena. La prueba teletransporta al jugador
       * justo a la boca de la cuadra, con los puestos a la vista, asi que
       * cae de lleno en la valvula de escape de esa regla —los dos
       * segundos tras los cuales se enciende igual— y 30 cuadros caian
       * exactamente encima de ese limite.
       *
       * Es la regla de siempre en este proyecto, otra vez: **el navegador
       * de las pruebas corre a cuatro cuadros por segundo, asi que nada se
       * espera por tiempo; se espera porque pasó.**
       */
      let victima = null;
      for (let i = 0; i < 400 && !victima; i++) {
        await esperar(1);
        victima = g.zombis.enJuego.find((z) => z.vivo);
      }
      if (!victima) return { sinZombis: true };

      const q = victima.posicion;
      const parado = { x: q.x - eje.x * distancia, z: q.z - eje.z * distancia };
      const rumbo = g.rumbo.rumboEntre(parado, q);
      g.player.teleport(parado.x, parado.z, rumbo);
      g.player.yaw = rumbo;

      /*
       * La victima arranca ENTERA, siempre.
       *
       * Desde la 17.5 Gus dispara solo, asi que entre que la pagina abre y
       * que la prueba prepara el tiro puede haberle sacado uno o dos tiros
       * a este mismo zombi. La prueba mide "cuatro tiros matan", y cuatro
       * tiros no matan a uno que ya venia con dos: lo mataban dos.
       *
       * Fallaba solo en la corrida completa, que es cuando la pagina lleva
       * mas tiempo abierta. Es la misma familia de problema que la 17.5
       * dejo anotada: las pruebas viejas daban por sentado que nada pasa
       * si el jugador no lo pide.
       */
      victima.health.actual = victima.health.maximo;

      /*
       * Y la victima queda como **unico candidato**: los demas se van
       * lejos.
       *
       * Desde la 17.5 el tiro sale hacia `blanco.rumbo` —el combate elige a
       * quien le dispara— y no hacia `player.yaw`. Esta prueba apuntaba a
       * mano y daba por sentado que el arma le hacia caso, asi que medía el
       * daño de un tiro que iba hacia otro zombi.
       *
       * Forzar el blanco entre dos cuadros no alcanza: el bucle del juego
       * vuelve a elegir con la lista entera antes de que el tiro se
       * resuelva. Sacando a los demas del alcance, el juego elige a la
       * victima por su cuenta y la prueba vuelve a medir lo suyo: que a
       * diez metros el rayo llega y el daño se aplica.
       */
      for (const z of g.zombis.enJuego) {
        if (z === victima || !z.vivo) continue;
        z.entity.setPosition(parado.x + 400, 0, parado.z + 400);
      }

      // Se guarda para las llamadas siguientes de la misma prueba.
      globalThis.__tiro = { parado, rumbo, victima };
      return { parado, rumbo, vida: victima.health.actual };
    },
    [distancia, CUADROS]
  );
}

/** Aprieta el gatillo una vez y deja que el disparo se resuelva. */
async function tirar(page) {
  return page.evaluate(async (cuadrosSrc) => {
    const esperar = eval(cuadrosSrc);
    const g = globalThis.game;
    const { parado, rumbo, victima } = globalThis.__tiro;

    const antes = victima.health.actual;

    /*
     * Se espera a que el arma ESTE LISTA y a que el tiro se resuelva.
     *
     * Antes era `atacar()` y seis cuadros. Dejo de alcanzar en la 17.5:
     * con el combate automatico el arma puede estar en `ESPERANDO` cuando
     * la prueba aprieta el gatillo, y `atacar()` devuelve `false` sin
     * hacer nada. La prueba media el daño de un tiro que nunca salio.
     */
    const disparos0 = g.stats.disparos;
    for (let i = 0; i < 60 && g.stats.disparos === disparos0; i++) {
      // Mantener la pose: el zombi empuja y la IA mueve al jugador.
      g.player.entity.setPosition(parado.x, 0, parado.z);
      g.player.yaw = rumbo;

      /*
       * El blanco se fija EN LA VICTIMA, cuadro a cuadro.
       *
       * Desde la 17.5 el tiro sale hacia `blanco.rumbo`, no hacia
       * `player.yaw`: el combate automatico elige a quien le dispara. Esta
       * prueba apuntaba a mano y daba por sentado que el arma le hacia
       * caso, asi que medía el daño de un tiro que iba hacia **otro
       * zombi**.
       *
       * Forzando la eleccion sobre una lista de uno, la prueba vuelve a
       * medir lo que vino a medir: que a diez metros el rayo llega y el
       * daño se aplica. A quien le dispara el juego tiene sus propias
       * pruebas en `blanco.test.js` y `combate.spec.js`.
       */
      if (g.arma.puedeAtacar) g.arma.atacar();
      await esperar(1);
    }
    for (let i = 0; i < 4; i++) {
      g.player.entity.setPosition(parado.x, 0, parado.z);
      g.player.yaw = rumbo;
      await esperar(1);
    }

    return {
      vidaAntes: antes,
      vidaDespues: victima.health.actual,
      distancia: Math.hypot(victima.posicion.x - parado.x, victima.posicion.z - parado.z)
    };
  }, CUADROS);
}

test.describe('disparar', () => {
  test('a diez metros acierta, y cuatro tiros matan', async ({ page }) => {
    const errores = [];
    page.on('pageerror', (e) => errores.push(e.message));
    page.on('console', (m) => {
      if (m.type() === 'error') errores.push(m.text());
    });

    await entrar(page);
    const prep = await prepararTiro(page, 10);
    expect(prep.sinZombis, 'no habia ningun zombi').toBeFalsy();

    const uno = await tirar(page);
    expect(uno.vidaDespues, 'el primer tiro no hizo daño').toBeLessThan(uno.vidaAntes);

    // El cuarto lo tiene que matar: es el balance declarado (D-31). Eran
    // dos hasta la Fase 17.1. El bucle no cuenta tiros —cuenta hasta que
    // muere— asi que el numero vive en la unitaria y aca se prueba el
    // cableado: que el daño llegue de verdad al zombi del juego.
    const muerto = await page.evaluate(async (cuadrosSrc) => {
      const esperar = eval(cuadrosSrc);
      const g = globalThis.game;
      const { parado, rumbo, victima } = globalThis.__tiro;

      for (let i = 0; i < 300 && victima.health.vivo; i++) {
        g.player.entity.setPosition(parado.x, 0, parado.z);
        g.player.yaw = rumbo;
        if (g.arma.puedeAtacar) g.arma.atacar();
        await esperar(1);
      }
      return { vivo: victima.health.vivo };
    }, CUADROS);

    expect(muerto.vivo).toBe(false);
    expect(errores).toEqual([]);
  });

  test('a veintiocho metros el disparo no llega', async ({ page }) => {
    await entrar(page);
    // Justo mas alla del alcance declarado.
    const prep = await prepararTiro(page, 32);
    test.skip(!!prep.sinZombis, 'no habia zombis');

    const r = await tirar(page);
    expect(r.distancia).toBeGreaterThan(28);
    expect(r.vidaDespues, 'le pego a algo que estaba fuera de alcance').toBe(r.vidaAntes);
  });

  test('una pared para la bala', async ({ page }) => {
    await entrar(page);

    const r = await page.evaluate(async (cuadrosSrc) => {
      const esperar = eval(cuadrosSrc);
      const g = globalThis.game;

      const zona = g.mission.mission.zonas.find((z) => z.tipo === 'zombis');
      g.player.teleport(zona.x, zona.z + 18);
      await esperar(30);

      const victima = g.zombis.enJuego.find((z) => z.vivo);
      if (!victima) return { sinZombis: true };

      /*
       * Se usa el escenario de verdad: se busca una posicion desde la cual
       * el rayo del mundo diga que hay algo en el medio. Es la unica forma
       * de probar que el arma esta conectada al mapa y no a un simulacro.
       */
      const q = victima.posicion;
      let encontrado = null;
      for (let d = 6; d <= 26 && !encontrado; d += 1) {
        for (const signo of [1, -1]) {
          const desde = { x: q.x + signo * d * 0.4, z: q.z + d };
          const hit = g.collision.raycast(desde.x, desde.z, q.x, q.z, 1.2);
          if (hit && hit.t < 0.92) {
            encontrado = desde;
            break;
          }
        }
      }
      if (!encontrado) return { sinPared: true };

      const rumbo = g.rumbo.rumboEntre(encontrado, q);
      g.player.teleport(encontrado.x, encontrado.z, rumbo);
      g.player.yaw = rumbo;

      const antes = victima.health.actual;
      g.arma.atacar();
      for (let i = 0; i < 6; i++) {
        g.player.entity.setPosition(encontrado.x, 0, encontrado.z);
        g.player.yaw = rumbo;
        await esperar(1);
      }
      return { antes, despues: victima.health.actual };
    }, CUADROS);

    test.skip(!!r.sinZombis || !!r.sinPared, 'no se encontro un tiro tapado por el escenario');
    expect(r.despues, 'la bala atraveso una pared').toBe(r.antes);
  });
});

/*
 * ---------------------------------------------------------------------------
 * ACA HABIA UN BLOQUE ENTERO SOBRE EL HUD, Y SE FUE EN TRES PASOS
 * ---------------------------------------------------------------------------
 * Empezo con tres pruebas: que vaciar el cargador arrancara la recarga
 * sola, que el HUD mostrara el contador de balas, y que el boton grande
 * dijera lo que hacia. Las dos primeras se fueron en la 16.2 con la
 * municion; la tercera, en la 16.4 con el cambio de arma.
 *
 * La tercera es la que vale la pena contar, porque **fue la prueba que
 * agarro un error de verdad**: al sacar la municion, el nombre del arma
 * dejo de actualizarse cuando el cambio no venia del boton, y lo agarro
 * esto, no la consola. De ahi salio el criterio que quedo escrito en el
 * controlador: un aviso que viaja colgado de otro desaparece cuando el otro
 * se borra.
 *
 * Hoy el boton dice DISPARAR en el HTML y no hay nada que actualizar.
 */

test.describe('el ruido es la mecanica de la fase', () => {
  test('disparar atrae a los zombis que no te habian visto', async ({ page }) => {
    /*
     * La prueba clave de la Fase 6, tal como la define el roadmap:
     * "disparar con tres zombis alrededor que no te habian visto -> los
     * tres vienen".
     *
     * Se los pone de espaldas y lejos del alcance de vista, para que la
     * unica forma de que reaccionen sea el ruido.
     */
    await entrar(page);

    const r = await page.evaluate(async (cuadrosSrc) => {
      const esperar = eval(cuadrosSrc);
      const g = globalThis.game;

      /*
       * Al centro de la zona, que esta SOBRE la calle.
       *
       * Decia `zona.z + 18`, que con el mapa de tres cuadras caia en la
       * calzada y desde la 18.3 cae adentro de la hilera de edificios: los
       * zombis quedaban del otro lado de una pared, no se activaban, y la
       * prueba se salteaba sola. **Una prueba salteada es una prueba que no
       * corre**, y encima no se nota en el resumen.
       */
      /*
       * Y se le ACORTA EL ALCANCE AL ARMA mientras dura la prueba.
       *
       * Es feo y es necesario, y el motivo dice algo del juego: el ruido
       * llega a 22 m y el tiro a 28, asi que **todo zombi que puede
       * escuchar un disparo tambien puede recibirlo**. Con el combate
       * automatico (D-28), pararse cerca de alguien es dispararle.
       *
       * O sea que "tres zombis que no te vieron, quietos, a tiro de oido"
       * es una situacion que el juego ya no permite tener por accidente.
       * Para medir el ruido hay que impedir que los mate, y la unica forma
       * honesta es quitarle alcance: el estruendo no cambia.
       */
      const armaReal = g.arma.arma;
      g.arma.arma = { ...armaReal, range: 4 };

      const zona = g.mission.mission.zonas.find((z) => z.tipo === 'zombis');
      g.player.teleport(zona.x, zona.z);
      await esperar(30);

      const testigos = g.zombis.enJuego.filter((z) => z.vivo).slice(0, 3);
      if (testigos.length < 3) return { pocos: testigos.length };

      const pos = { x: g.player.position.x, z: g.player.position.z };

      /*
       * Y los que NO son testigos se van lejos.
       *
       * Con el arma acortada Gus no les llega a los testigos, pero si hay
       * otro zombi a cuatro metros le dispara igual — y **el estruendo no
       * se acorto**: 22 m de radio despiertan a los tres testigos antes de
       * que la prueba apriete el gatillo. Los alertaba el juego, no la
       * prueba, y el mensaje de error decia exactamente eso.
       */
      for (const z of g.zombis.enJuego) {
        if (testigos.includes(z) || !z.vivo) continue;
        z.entity.setPosition(pos.x + 400, 0, pos.z + 400);
      }

      /*
       * Mas lejos que el alcance de vista (16 m) y mirando para el otro
       * lado. Asi nada que no sea el ruido los puede despertar.
       */
      const lejos = g.balance.ZOMBIE_STANDARD.sightRange + 3;
      testigos.forEach((z, i) => {
        z.entity.setPosition(pos.x + (i - 1) * 4, 0, pos.z - lejos);
        z.ai.origen = { x: z.posicion.x, z: z.posicion.z };
        z.ai.estado = 'IDLE';
        z.ai.ultimoVisto = null;
        z.ai.rumbo = g.rumbo.rumboHacia(0, -1); // de espaldas al jugador
      });
      await esperar(5);

      const antes = testigos.map((z) => z.ai.estado);
      const alertadosAntes = antes.filter((e) => e !== 'IDLE').length;

      /*
       * El disparo, por la via normal del arma. Se espera a que el arma
       * ESTE LISTA y a que el tiro se resuelva de verdad.
       *
       * Antes era `atacar()` y ocho cuadros. Dejo de andar en la 17.5:
       * con el combate automatico, el arma puede estar en `ESPERANDO`
       * cuando la prueba aprieta el gatillo, y entonces `atacar()`
       * devuelve `false` sin hacer nada. La prueba medira el ruido de un
       * disparo que nunca salio.
       */
      const rumbo = g.rumbo.rumboHacia(0, 1);
      g.player.yaw = rumbo;
      const disparos0 = g.stats.disparos;
      for (let i = 0; i < 60 && g.stats.disparos === disparos0; i++) {
        g.player.entity.setPosition(pos.x, 0, pos.z);
        if (g.arma.puedeAtacar) g.arma.atacar();
        await esperar(1);
      }
      for (let i = 0; i < 8; i++) {
        g.player.entity.setPosition(pos.x, 0, pos.z);
        await esperar(1);
      }

      g.arma.arma = armaReal;
      const despues = testigos.map((z) => z.ai.estado);
      const radio = g.balance.ZOMBIE_STANDARD.sightRange;

      return {
        alertadosAntes,
        alertadosDespues: despues.filter((e) => e !== 'IDLE').length,
        antes,
        despues,
        distancias: testigos.map((z) =>
          Math.hypot(z.posicion.x - pos.x, z.posicion.z - pos.z).toFixed(1)
        ),
        radio
      };
    }, CUADROS);

    test.skip(r.pocos !== undefined, `solo habia ${r.pocos} zombis`);

    expect(r.alertadosAntes, `ya estaban alertados antes de disparar: ${r.antes}`).toBe(0);
    expect(
      r.alertadosDespues,
      `el disparo no los desperto. Estados: ${r.despues}, distancias: ${r.distancias}`
    ).toBe(3);
  });

  /*
   * -------------------------------------------------------------------------
   * ACA ESTABA LA OTRA MITAD DE LA REGLA, Y SE FUE CON EL CUCHILLO
   * -------------------------------------------------------------------------
   * "Matar con el cuchillo al lado de otros NO los despierta": tres zombis
   * en IDLE a diecinueve metros, un cuchillazo, y los tres seguian
   * durmiendo. Era la prueba que le daba sentido al cuchillo —si el cuerpo
   * a cuerpo hiciera el mismo ruido que el disparo, la pistola seria
   * siempre mejor y no habria ninguna decision que tomar— y se fue con el
   * arma en la 16.4 (D-29).
   *
   * **Y con ella se fue la decision que probaba.** Conviene decirlo
   * derecho, porque es el costo real de la poda y no un detalle de
   * pruebas: hoy no hay forma silenciosa de matar. La unica eleccion que le
   * queda al jugador es *donde pararse y cuanto tiempo*, y lo que la hace
   * una eleccion es que el tiro siempre suena.
   *
   * Lo que sostiene esa mecanica ahora es la prueba de arriba —el disparo
   * trae a los que no te vieron— y la unitaria que fija que el estruendo
   * llegue mas lejos que la vista del zombi.
   */
});

/**
 * ===========================================================================
 * EL TIRO SALE DEL ARMA, NO DEL MEDIO DEL CUERPO (21.7)
 * ===========================================================================
 * Gus, jugando el 28/11: *"las balas no salen de donde está la pistola, sino
 * que salen directamente del medio del cuerpo"*.
 *
 * Y no hacía falta jugarlo para confirmarlo: el trazado y el fogonazo se
 * dibujaban desde `player.position`, que es el eje del cuerpo, a 1,20 m de
 * altura. El arma está en la mano derecha, a unos 35 cm del eje y más
 * adelante.
 *
 * ---------------------------------------------------------------------------
 * QUE SE PRUEBA, Y QUE NO
 * ---------------------------------------------------------------------------
 * Se prueba **de dónde sale lo que se ve**: el origen del trazado tiene que
 * caer donde está el arma de Gus, no donde está su ombligo.
 *
 * Lo que NO se prueba acá, porque está decidido al revés a propósito: el rayo
 * que hace el daño sigue saliendo del centro del cuerpo. Si saliera del caño,
 * un zombi pegado al hombro izquierdo podría quedar tapado por el propio
 * cuerpo de Gus, y el tiro apuntado no falla (D-36). Lo que se ve y lo que
 * daña no coinciden, y acá conviene que no coincidan.
 */
test('el trazado del disparo sale del arma y no del cuerpo', async ({ page }) => {
  await entrar(page);

  const medicion = await page.evaluate(async () => {
    const g = globalThis.game;

    // Se espía el efecto en vez de leer el estado: lo que importa es el dato
    // que llega al dibujo, que es lo que el jugador ve.
    const original = g.efectos.mostrarDisparo.bind(g.efectos);
    const vistos = [];
    g.efectos.mostrarDisparo = (desde, hasta, altura, acerto) => {
      /*
       * El arma y el cuerpo se anotan EN EL MISMO INSTANTE del disparo.
       *
       * La primera versión leía la posición del ancla al final de la medición,
       * y fallaba por un motivo que vale anotar: **el brazo se mueve**. La
       * animación del disparo lo balancea, así que treinta centímetros después
       * el ancla ya está en otro lado, y la prueba terminaba comparando dos
       * momentos distintos.
       */
      const arma = g.gus.anclaArma.getPosition();
      const cuerpo = g.player.position;
      vistos.push({
        x: desde.x,
        z: desde.z,
        altura,
        arma: { x: arma.x, y: arma.y, z: arma.z },
        cuerpo: { x: cuerpo.x, z: cuerpo.z }
      });
      return original(desde, hasta, altura, acerto);
    };

    // Un zombi enfrente y quieto: el combate automático hace el resto (D-28).
    const z = g.zombis.reserva.find((e) => !e.activo);
    const p = g.player.position;
    z.activar(p.x, p.z - 12, () => 0.5);
    z.tramo = 0;
    g.zombis.enJuego.push(z);

    await new Promise((listo) => {
      let t = 0;
      const paso = (dt) => {
        t += dt;
        if (vistos.length > 0 || t > 8) {
          g.app.off('update', paso);
          listo();
        }
      };
      g.app.on('update', paso);
    });

    g.efectos.mostrarDisparo = original;

    return { disparos: vistos.length, origen: vistos[0] ?? null };
  });

  expect(medicion.disparos, 'no disparó: la prueba no midió nada').toBeGreaterThan(0);

  const { origen } = medicion;
  const { arma, cuerpo } = origen;
  const alArma = Math.hypot(origen.x - arma.x, origen.z - arma.z);
  const alCuerpo = Math.hypot(origen.x - cuerpo.x, origen.z - cuerpo.z);

  /*
   * Diez centímetros: medido en el mismo instante, el origen tiene que ser el
   * ancla del arma, no una aproximación. Lo que la prueba cuida es **de qué
   * parte del cuerpo sale el tiro**.
   */
  expect(alArma, `el trazado sale a ${alArma.toFixed(2)} m del arma`).toBeLessThan(0.1);
  expect(
    alArma,
    `el trazado sale a ${alArma.toFixed(2)} m del arma y a ${alCuerpo.toFixed(2)} m del cuerpo`
  ).toBeLessThan(alCuerpo);

  // Y a la altura del arma, no a la del pecho por tabla.
  expect(Math.abs(origen.altura - arma.y)).toBeLessThan(0.1);
});
