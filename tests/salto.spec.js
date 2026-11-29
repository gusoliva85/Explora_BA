import { test, expect } from '@playwright/test';

/**
 * ===========================================================================
 * QUE GUS NO SE MUEVA SOLO (21.3 y 21.4)
 * ===========================================================================
 * Gus, jugando el 28/11: *"cuando llego al punto, el personaje salta a una
 * posición X"*.
 *
 * ---------------------------------------------------------------------------
 * UN TELETRANSPORTE ES INVISIBLE EN UNA CAPTURA Y OBVIO JUGANDO
 * ---------------------------------------------------------------------------
 * Por eso esto se mide y no se mira. Un salto de quince metros en un cuadro
 * no deja rastro: la captura anterior y la siguiente son dos fotos de Gus
 * parado en dos lugares, las dos correctas. Lo único que lo delata es la
 * **distancia recorrida en un cuadro**, que es un número que nadie estaba
 * mirando.
 *
 * ---------------------------------------------------------------------------
 * COMO MIDE
 * ---------------------------------------------------------------------------
 * Para cada control: lo limpia, espera que la puerta abra, y **cruza
 * caminando** con la tecla apretada, registrando cuadro a cuadro cuánto se
 * movió. Si en un cuadro se movió más de lo que puede correr en ese tiempo,
 * eso no lo hizo el jugador.
 *
 * El margen es de tres veces, no de uno: un cuadro largo —el que construye la
 * cuadra nueva— mueve más metros que uno corto, y eso es correcto. Lo que no
 * puede pasar es un salto de varios metros.
 */

/** Cuántos controles se cruzan. Los quince, uno por uno. */
const SEGUNDOS_LIMPIANDO = 20;
const SEGUNDOS_CAMINANDO = 7;
const CAUDAL_RAPIDO = 0.8;

/** Un salto es moverse más de este múltiplo de lo que Gus puede correr. */
const MARGEN = 3;

test.describe('cruzar un control no mueve a Gus solo', () => {
  test.setTimeout(900000);

  test('ningun control teletransporta al jugador', async ({ page }) => {
    const errores = [];
    page.on('pageerror', (e) => errores.push(e.message));

    await page.goto('/');
    await page.locator('#btn-start').click();
    await expect(page.locator('#screen-hud')).toBeVisible();

    const cuantos = await page.evaluate(() => globalThis.game.esclusa.puertas.length);
    const saltos = [];
    /*
     * `SOLO_CONTROL=4` corre un solo control. Es para depurar: la prueba
     * completa son quince saltos de control y siete minutos, y cuando se está
     * siguiendo una pista eso es demasiado lento para iterar.
     */
    const soloUno = process.env.SOLO_CONTROL ? Number(process.env.SOLO_CONTROL) : null;

    for (let i = 0; i < cuantos; i++) {
      if (soloUno !== null && i + 1 !== soloUno) continue;
      // 1. Limpiar la cuadra para que la puerta abra, igual que en esclusa.spec.
      const abrio = await page.evaluate(
        async ([indice, limite, caudal]) => {
          const g = globalThis.game;
          const tramo = g.esclusa.puertas[indice].tramo;
          g.saltarAControl(tramo);
          g.zombis.caudal.segundos = caudal;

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
            if (t > limite || g.esclusa.estado(tramo) !== 'CERRADA') {
              g.app.off('update', paso);
              listo();
            }
          };
          g.app.on('update', paso);
          await fin;
          return g.esclusa.estado(tramo) !== 'CERRADA';
        },
        [i, SEGUNDOS_LIMPIANDO, CAUDAL_RAPIDO]
      );
      expect(abrio, `el control ${i + 1} no abrió: lo cubre esclusa.spec`).toBe(true);

      // 2. Cruzarla caminando de verdad, con la tecla apretada.
      await page.keyboard.down('KeyW');
      const medicion = await page.evaluate(
        async ([segundos, margen]) => {
          const g = globalThis.game;
          const velocidad = g.balance.PLAYER.speed;

          /*
           * Se espía `teleport` para saber si a Gus LO MUEVEN o se mueve.
           *
           * Es la pregunta que parte el problema en dos: un teletransporte y
           * una expulsión de la colisión se ven iguales desde afuera —Gus
           * aparece en otro lado— y se arreglan en lugares distintos.
           */
          const teleports = [];
          const teleportOriginal = g.player.teleport.bind(g.player);
          g.player.teleport = (x, z, yaw) => {
            teleports.push({ x: +x.toFixed(1), z: +z.toFixed(1), t: +t.toFixed(2) });
            return teleportOriginal(x, z, yaw);
          };
          let anterior = { x: g.player.position.x, z: g.player.position.z };
          const encontrados = [];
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
            const p = g.player.position;
            const d = Math.hypot(p.x - anterior.x, p.z - anterior.z);
            const tope = velocidad * dt * margen;
            if (d > tope && d > 0.5) {
              /*
               * Qué había alrededor en ese instante. Es lo que convierte "Gus
               * salta" en "Gus fue empujado por esto": sin el tag de la caja,
               * el síntoma no dice de dónde viene.
               */
              const cerca = [...g.collision.query(p.x, p.z, 2.5)].map((b) => ({
                tag: b.tag ?? '?',
                dentro: p.x > b.minX && p.x < b.maxX && p.z > b.minZ && p.z < b.maxZ
              }));
              encontrados.push({
                cerca,
                teleports: [...teleports],
                velocidad: +g.player.velocidadActual.toFixed(1),
                checkpoint: g.mission.nextCheckpoint,
                tramoVentana: g.ventana.tramo,
                pendientes: g.ventana.pendientes?.length ?? 0,
                de: { x: +anterior.x.toFixed(1), z: +anterior.z.toFixed(1) },
                a: { x: +p.x.toFixed(1), z: +p.z.toFixed(1) },
                metros: +d.toFixed(1),
                tope: +tope.toFixed(2),
                dt: +dt.toFixed(3)
              });
            }
            anterior = { x: p.x, z: p.z };
            if (t > segundos) {
              g.app.off('update', paso);
              listo();
            }
          };
          g.app.on('update', paso);
          await fin;
          g.player.teleport = teleportOriginal;

          return {
            saltos: encontrados,
            control: g.mission.nextCheckpoint,
            vivo: g.player.health > 0
          };
        },
        [SEGUNDOS_CAMINANDO, MARGEN]
      );
      await page.keyboard.up('KeyW');

      for (const s of medicion.saltos) {
        saltos.push({ control: i + 1, ...s });
        console.log(
          `[control ${i + 1}] SALTO de ${s.metros} m en un cuadro de ${s.dt} s ` +
          `(tope ${s.tope}): ${s.de.x},${s.de.z} → ${s.a.x},${s.a.z} · ` +
        `vel ${s.velocidad}, cp ${s.checkpoint}, ventana ${s.tramoVentana}, ` +
        `pendientes ${s.pendientes}, teleports ${JSON.stringify(s.teleports)}, ` +
        `cerca: ${JSON.stringify(s.cerca)}`
        );
      }
      if (medicion.saltos.length === 0) console.log(`[control ${i + 1}] sin saltos`);
    }

    expect(saltos, 'Gus se movió solo: eso no lo hizo el jugador').toEqual([]);
    expect(errores).toEqual([]);
  });
});
