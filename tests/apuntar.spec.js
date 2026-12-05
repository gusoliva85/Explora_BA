import { test, expect } from '@playwright/test';

/**
 * ===========================================================================
 * GUS SOSTIENE EL ARMA ENTRE TIRO Y TIRO — TAREA 22.4
 * ===========================================================================
 * Las pruebas unitarias de `pose.test.js` fijan que la pose de apuntar
 * existe, que el arma va al frente y que el animador vuelve a ella después
 * de cada culatazo. Lo que no pueden cubrir es **el cableado**, que es
 * justo donde estaba el defecto: la pose se elegía bien y nadie le decía al
 * personaje que había un blanco.
 *
 * Es la misma separación que ya costó una fase con el arco del cuchillo:
 * números impecables, juego mal.
 *
 * Lo que se mide acá es el ángulo real del brazo derecho de Gus, cuadro a
 * cuadro, con un zombi tomado de blanco. Entre tiro y tiro —cadencia 0,4 s
 * contra un gesto de 0,3— el brazo bajaba durante una décima y volvía a
 * subir. Con el arreglo no baja nunca.
 */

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

/*
 * El navegador de las pruebas corre a unos cuatro cuadros por segundo —no
 * tiene GPU—, así que esperar sesenta cuadros son quince segundos reales.
 */
test.setTimeout(240000);

test('con un zombi de blanco, el arma NO baja entre tiro y tiro', async ({ page }) => {
  await entrar(page);

  const medido = await page.evaluate(
    async ([cuadrosSrc]) => {
      const esperar = eval(cuadrosSrc);
      const g = globalThis.game;

      /*
       * La dirección de la calle se calcula, nunca se supone: desde la
       * 18.3 el primer tramo corre este-oeste, y tres pruebas de una misma
       * tanda se rompieron por dar por sentado que corría norte-sur.
       */
      const r = g.mission.mission.route;
      const largo = Math.hypot(r[1].x - r[0].x, r[1].z - r[0].z) || 1;
      const eje = { x: (r[1].x - r[0].x) / largo, z: (r[1].z - r[0].z) / largo };

      const zona = g.mission.mission.zonas.find((z) => z.tipo === 'zombis');
      g.player.teleport(zona.x - eje.x * 18, zona.z - eje.z * 18);

      // Se espera POR CONDICION a que haya un zombi vivo, no por tiempo.
      let victima = null;
      for (let i = 0; i < 400 && !victima; i++) {
        await esperar(1);
        victima = g.zombis.enJuego.find((z) => z.vivo);
      }
      if (!victima) return { sinZombis: true };

      /*
       * El zombi se deja inmortal y quieto a diez metros.
       *
       * Si se muriera, Gus dejaría de tener blanco y bajaría el arma con
       * razón: la prueba mediría lo contrario de lo que quiere medir.
       */
      /*
       * La víctima se vuelve inagotable UNA vez, subiéndole el techo, en
       * vez de curarla en cada cuadro. Así el daño acumulado sirve de
       * contador de tiros: si al final bajó, se disparó.
       */
      victima.health.maximo = 1e6;
      victima.health.actual = 1e6;

      const q = victima.posicion;
      const parado = { x: q.x - eje.x * 10, z: q.z - eje.z * 10 };
      const rumbo = g.rumbo.rumboEntre(parado, q);
      g.player.teleport(parado.x, parado.z, rumbo);
      g.player.yaw = rumbo;
      for (const z of g.zombis.enJuego) {
        if (z === victima || !z.vivo) continue;
        z.entity.setPosition(parado.x + 400, 0, parado.z + 400);
      }

      const angulos = [];
      const estados = [];
      let tiros = 0;
      for (let i = 0; i < 60; i++) {
        await esperar(1);
        if (!g.blanco.actual) continue;
        /*
         * El cuadro en que Gus LEVANTA el arma no cuenta, y es el único que
         * se descarta: viene de la pose de brazos colgando, así que durante
         * la mezcla el brazo pasa por todos los ángulos del medio. Eso es
         * exactamente lo que tiene que pasar —Gus estaba parado y ahora
         * apunta—; lo que esta prueba mide es lo de después.
         */
        const a = g.gus.animador;
        if (a.mezclando > 0 && a.anterior === 'quieto') continue;
        estados.push(g.gus.animador.estado);
        angulos.push(g.gus.brazoD.getLocalEulerAngles().x);
      }
      tiros = 1e6 - victima.health.actual;
      return { angulos, estados, tiros, muestras: angulos.length };
    },
    [CUADROS]
  );

  expect(medido.sinZombis, 'no apareció ningún zombi').toBeFalsy();
  expect(medido.muestras, 'cuadros medidos con blanco tomado').toBeGreaterThan(20);

  /*
   * Hubo tiros en el medio. Sin esto la prueba podría pasar midiendo un
   * tramo en el que nunca se disparó, que es justo donde no hay defecto.
   */
  expect(medido.tiros, 'daño acumulado, que es la cuenta de los tiros').toBeGreaterThan(0);

  const minimo = Math.min(...medido.angulos);
  /*
   * El brazo colgando son -4 grados; apuntando, 88; disparando, 72 en el
   * peor momento del culatazo. El piso en 60 deja pasar el culatazo entero
   * y no deja pasar un solo cuadro de brazo caído.
   */
  expect(minimo, `el brazo bajó hasta ${minimo.toFixed(1)}°`).toBeGreaterThan(60);
  expect(medido.estados, 'nunca vuelve a la pose de brazos colgando').not.toContain('quieto');
});
