import { test, expect } from '@playwright/test';

/**
 * ===========================================================================
 * LA PRUEBA QUE FALTABA: QUE LA PUERTA ABRA (A.1.4)
 * ===========================================================================
 * Gus llegó al portón del control y **la puerta no abrió nunca**. El cartel
 * decía que quedaban seis y la cuadra estaba vacía. La partida se termina ahí.
 *
 * ---------------------------------------------------------------------------
 * HABIA 605 PRUEBAS Y NINGUNA MIRABA ESTO
 * ---------------------------------------------------------------------------
 * Y no fue mala suerte. `tests/esclusa.test.js` prueba la máquina de estados
 * con números y está bien: **abre cuando le dicen que quedan cero**. Lo que
 * nunca verificó nadie es que, en el juego, llegando a la puerta, **ese cero
 * ocurra**.
 *
 * Esa es la diferencia entre probar las piezas y probar el camino del
 * jugador, y es la regla nueva de la Fase A: cada bug se reproduce con una
 * prueba antes de tocar el código.
 *
 * ---------------------------------------------------------------------------
 * COMO MIDE
 * ---------------------------------------------------------------------------
 * Para cada uno de los quince controles: pone a Gus contra la puerta, **mata
 * todo lo que aparezca** y espera. Si la puerta abre, el tramo se puede
 * limpiar. Si no abre, hay zombis contados vivos que el sistema no puede
 * crear, y la partida es imposible de terminar.
 *
 * Matar a mano en vez de disparar es deliberado: lo que se prueba es si **los
 * que faltan pueden aparecer**, no si Gus les acierta. Un fallo de puntería
 * ensuciaría la medición de un bug que no tiene nada que ver con el arma.
 */

/**
 * Cuánto se le da a un tramo para que se pueda limpiar, en segundos.
 *
 * Veinte, **y con el caudal acelerado** (ver abajo). La primera versión daba
 * doce con el caudal del juego, y estaba mal calibrada: con un zombi cada
 * 2 s, una cuadra de doce tarda veinticuatro segundos sólo en entrar. La
 * prueba medía "no abrió" cuando lo correcto era "todavía no".
 *
 * Veinte alcanza para que las dos válvulas tengan tiempo de actuar: la de
 * los 2,5 s —que deja entrar a uno aunque se lo vea— y la de los 5 s, que lo
 * pone donde haya lugar. Con quince, una puerta quedaba sin abrir por **un
 * zombi que iba a entrar un segundo después**, y eso es medir mal.
 */
const PACIENCIA = 20;

/**
 * El caudal, acelerado para la prueba.
 *
 * Lo que esta prueba verifica es **si los que faltan pueden entrar**, no cada
 * cuánto entran — eso es un número de ritmo y se ajusta jugando (23.1). Con el
 * caudal del juego, quince controles tardaban diez minutos de reloj y la
 * prueba se volvía algo que nadie corre.
 *
 * Y no se acelera más de 0,8 s a propósito: los relojes de las válvulas se
 * reinician cada vez que entra uno, así que un caudal demasiado rápido los
 * mantiene siempre en cero y la prueba dejaría de ejercitar justamente lo que
 * hace que la puerta pueda abrir.
 */
const CAUDAL_RAPIDO = 0.8;

/**
 * Pone a Gus contra una puerta, mata todo y devuelve si abrió.
 *
 * @param {import('@playwright/test').Page} page
 * @param {number} i índice de la puerta, de 0 a 14
 */
async function limpiarTramo(page, i) {
  return page.evaluate(
    async ([indice, paciencia, caudal]) => {
      const g = globalThis.game;
      const puerta = g.esclusa.puertas[indice];
      const tramo = puerta.tramo;

      /*
       * Saltar a la puerta mueve TRES cosas y no sólo a Gus: la misión —que es
       * quien sabe en qué tramo está—, la ventana del mundo —que es quien
       * tiene las cuadras construidas— y la posición. Por eso lo hace el
       * juego y no la prueba: si mañana ese orden cambia, la prueba se
       * enteraría.
       */
      g.saltarAControl(tramo);
      g.zombis.caudal.segundos = caudal;

      let t = 0;
      let listo;
      const fin = new Promise((res) => { listo = res; });
      const paso = (dt) => {
        t += dt;

        /*
         * Si la puerta abrió, salen las tres cartas y **el juego se detiene
         * esperando un toque** (19B.2). Eso está bien y es el diseño; lo que
         * la prueba tiene que hacer es tocar, porque si no, todo lo que mida
         * de ahí en adelante lo mide con el juego congelado.
         *
         * Se descubrió midiendo: del control 3 en adelante "no entraba
         * nadie", y lo que pasaba era que la partida estaba detenida desde que
         * la puerta del control 2 abrió.
         */
        if (g.state.current === 'CARTAS') {
          const elegida = g.cartas.pantalla.cartas[0]?.id;
          g.cartas.pantalla.ocultar();
          if (elegida) g.cartas.tomar(elegida);
        }

        for (const z of g.zombis.enJuego) {
          if (z.vivo) z.recibirDaño(999, { fuente: 'prueba' });
        }
        if (t > paciencia || g.esclusa.estado(tramo) !== 'CERRADA') {
          g.app.off('update', paso);
          listo();
        }
      };
      g.app.on('update', paso);
      await fin;

      const delTramo = g.zombis.puestos.filter((p) => p.tramo === tramo);
      const pos = g.player.position;

      /*
       * Los que no entraron, con su posición y su distancia al jugador.
       *
       * Es lo único de diagnóstico que queda, y queda porque es lo que
       * resolvió el bug: la primera vez que esto se imprimió, los pendientes
       * estaban **a 2, 8, 10, 11 y 24 metros de la puerta**, o sea abajo de
       * los pies del jugador. Sin este dato habría seguido buscando el error
       * en la emboscada.
       */
      const pendientes = g.zombis.puestos
        .map((pu, k) => ({ pu, k }))
        .filter(({ pu, k }) => pu.tramo === tramo && !g.zombis.puestosUsados.has(k))
        .map(({ pu }) => ({
          fijo: !pu.emboscada,
          d: pu.x !== undefined ? +Math.hypot(pu.x - pos.x, pu.z - pos.z).toFixed(0) : null
        }));

      return {
        control: puerta.control,
        tramo,
        abrio: g.esclusa.estado(tramo) !== 'CERRADA',
        segundos: +t.toFixed(1),
        vivos: g.zombis.vivosEnTramo(tramo),
        puestos: delTramo.length,
        pendientes
      };
    },
    [i, PACIENCIA, CAUDAL_RAPIDO]
  );
}

test.describe('la esclusa, en el juego de verdad', () => {
  test.setTimeout(900000);

  test('las quince puertas abren limpiando su cuadra', async ({ page }) => {
    const errores = [];
    page.on('pageerror', (e) => errores.push(e.message));

    await page.goto('/');
    await page.locator('#btn-start').click();
    await expect(page.locator('#screen-hud')).toBeVisible();

    const cuantas = await page.evaluate(() => globalThis.game.esclusa.puertas.length);
    expect(cuantas).toBe(15);

    const resultados = [];
    for (let i = 0; i < cuantas; i++) {
      const r = await limpiarTramo(page, i);
      resultados.push(r);
      // Se imprime a medida que va, no al final: si la prueba se corta por
      // tiempo, lo medido hasta ahí igual sirve.
      console.log(
        `[control ${r.control}] ${r.abrio ? 'ABRIO' : 'NO ABRIO'} en ${r.segundos}s · ` +
        `quedan ${r.vivos} de ${r.puestos}` +
        (r.pendientes.length ? ` · sin entrar: ${JSON.stringify(r.pendientes)}` : '')
      );
    }

    const trabados = resultados.filter((r) => !r.abrio);
    expect(
      trabados.map(
        (r) => `control ${r.control}: quedan ${r.vivos}, sin entrar ${JSON.stringify(r.pendientes)}`
      ),
      'hay controles donde la puerta no abre: la partida es imposible de terminar'
    ).toEqual([]);
    expect(errores).toEqual([]);
  });
});
