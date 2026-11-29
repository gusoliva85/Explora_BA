import { test, expect } from '@playwright/test';

/**
 * ===========================================================================
 * NO HAY FORMA DE SALIRSE DEL RECORRIDO (21.5 y 21.6)
 * ===========================================================================
 * Gus, jugando el 28/11: *"hay muchas partes de la calle que están abiertas y
 * me puedo ir, se rompe el juego"*.
 *
 * Y se rompe de verdad, no es una molestia: afuera del corredor **no hay mundo
 * construido**. La ciudad se arma por tramos (18.12), así que lo que hay del
 * otro lado de una bocacalle no es un barrio sin terminar, es nada.
 *
 * ---------------------------------------------------------------------------
 * SE EMPUJA CON EL TECLADO DE VERDAD, Y NO ES UN DETALLE
 * ---------------------------------------------------------------------------
 * La primera versión de esta prueba escribía `game.input.move` desde el
 * navegador, y **no movía a Gus un centímetro**: el juego vuelve a leer la
 * entrada al principio de cada cuadro, así que la asignación se pisaba antes
 * de usarse. Las dos pruebas pasaban en verde sin ejercitar nada.
 *
 * Lo peor es que pasaban **también sin el arreglo**, que es la señal de que una
 * prueba no está probando. De ahí la regla: antes de darla por buena hay que
 * verla fallar.
 *
 * Así que se empuja con `keyboard.down`, que entra por el mismo camino que un
 * dedo. Las direcciones son relativas a la cámara —que va alineada a la calle
 * (18.2)— así que **A y D empujan contra las dos bocacalles** de la cuadra y
 * **S empuja hacia atrás**, que es por donde quedó la puerta.
 */

/** Hasta dónde se considera que sigue "en el corredor", en metros del eje. */
const CORREDOR = 9;

/** Cuánto se empuja contra cada salida. */
const SEGUNDOS = 2;

/**
 * Las direcciones con las que se intenta salir, como teclas.
 *
 * Las diagonales están porque **el jugador real no tiene teclas: tiene un
 * joystick analógico** y empuja en cualquier ángulo. Y la diagonal es el caso
 * interesante: donde el corte de la bocacalle se junta con la fachada queda un
 * vértice, y colarse por un vértice es la forma clásica de atravesar dos cajas
 * que por separado frenan bien.
 */
const SALIDAS = [
  [['KeyA'], 'izquierda'],
  [['KeyD'], 'derecha'],
  [['KeyS'], 'atras'],
  [['KeyW', 'KeyA'], 'diagonal adelante-izq'],
  [['KeyW', 'KeyD'], 'diagonal adelante-der'],
  [['KeyS', 'KeyA'], 'diagonal atras-izq'],
  [['KeyS', 'KeyD'], 'diagonal atras-der']
];

/** Mide cuánto se aleja Gus del corredor mientras una tecla está apretada. */
async function empujar(page, teclas, segundos) {
  for (const t of teclas) await page.keyboard.down(t);
  const peor = await page.evaluate(async (s) => {
    const g = globalThis.game;
    const ruta = g.mission.mission.route;
    const alCorredor = (p) => {
      let min = Infinity;
      for (let i = 0; i < ruta.length - 1; i++) {
        const a = ruta[i];
        const b = ruta[i + 1];
        const dx = b.x - a.x;
        const dz = b.z - a.z;
        const l2 = dx * dx + dz * dz || 1;
        let t = ((p.x - a.x) * dx + (p.z - a.z) * dz) / l2;
        t = Math.max(0, Math.min(1, t));
        min = Math.min(min, Math.hypot(p.x - (a.x + dx * t), p.z - (a.z + dz * t)));
      }
      return min;
    };

    let t = 0;
    let max = 0;
    let listo;
    const fin = new Promise((res) => { listo = res; });
    const paso = (dt) => {
      t += dt;
      const d = alCorredor(g.player.position);
      if (d > max) max = d;
      if (t > s) {
        g.app.off('update', paso);
        listo();
      }
    };
    g.app.on('update', paso);
    await fin;
    return +max.toFixed(1);
  }, segundos);
  for (const t of teclas) await page.keyboard.up(t);
  return peor;
}

test.describe('el corredor encierra', () => {
  test.setTimeout(900000);

  test('no se puede salir por los costados de ninguna cuadra', async ({ page }) => {
    const errores = [];
    page.on('pageerror', (e) => errores.push(e.message));

    await page.goto('/');
    await page.locator('#btn-start').click();
    await expect(page.locator('#screen-hud')).toBeVisible();

    const cuantos = await page.evaluate(() => globalThis.game.esclusa.puertas.length);
    const fugas = [];

    for (let i = 0; i < cuantos; i++) {
      // Con el mundo de ese tramo construido y Gus donde llega el jugador.
      const donde = await page.evaluate((tramo) => {
        const g = globalThis.game;
        g.saltarAControl(tramo);
        const p = g.player.position;
        return { x: +p.x.toFixed(0), z: +p.z.toFixed(0) };
      }, i);

      for (const [teclas, nombre] of SALIDAS) {
        const metros = await empujar(page, teclas, SEGUNDOS);
        if (metros > CORREDOR) {
          fugas.push({ control: i + 1, hacia: nombre, metros });
          console.log(
            `[fuga] control ${i + 1} (${donde.x},${donde.z}) hacia ${nombre}: ` +
            `se fue a ${metros} m del corredor`
          );
        }
      }
    }

    expect(fugas, 'se puede salir del recorrido: afuera no hay mundo').toEqual([]);
    expect(errores).toEqual([]);
  });

  /**
   * ===========================================================================
   * Y UNA PUERTA SELLADA TAMPOCO SE PUEDE ATRAVESAR (21.5 bis)
   * ===========================================================================
   * D-37 dice que el recorrido es **de ida**: la puerta se cierra a tus
   * espaldas. Y hasta la 21.5 bis se cerraba sólo a la vista — su caja de
   * colisión se iba al abrirla y nunca volvía, así que se podía volver
   * caminando a cuadras que la ventana del mundo ya había soltado.
   */
  test('una puerta sellada frena de verdad', async ({ page }) => {
    await page.goto('/');
    await page.locator('#btn-start').click();
    await expect(page.locator('#screen-hud')).toBeVisible();

    // Abrir la puerta del control 1 y pasar al otro lado, lejos: eso la sella.
    const sellada = await page.evaluate(async () => {
      const g = globalThis.game;
      const puerta = g.esclusa.puertas[0];
      g.saltarAControl(0);
      g.esclusa.estados.set(0, 'ABIERTA');
      g.abrirPuertaDePrueba(0);

      const entrada = g.mission.mission.checkpoints[0].plano;
      g.player.teleport(
        puerta.x + entrada.dirX * 25,
        puerta.z + entrada.dirZ * 25,
        0
      );
      g.mission.nextCheckpoint = 1;

      await new Promise((listo) => {
        let n = 0;
        const paso = () => {
          if (++n > 4) {
            g.app.off('update', paso);
            listo();
          }
        };
        g.app.on('update', paso);
      });
      return g.esclusa.estado(0);
    });
    expect(sellada).toBe('SELLADA');

    // Y ahora se intenta volver, caminando contra la puerta de verdad.
    const antes = await page.evaluate(() => {
      const g = globalThis.game;
      const puerta = g.esclusa.puertas[0];
      const entrada = g.mission.mission.checkpoints[0].plano;
      g.player.teleport(puerta.x + entrada.dirX * 6, puerta.z + entrada.dirZ * 6, 0);
      return {
        x: g.player.position.x,
        z: g.player.position.z,
        dirX: entrada.dirX,
        dirZ: entrada.dirZ
      };
    });

    await page.keyboard.down('KeyS');
    await page.evaluate(
      () =>
        new Promise((listo) => {
          const g = globalThis.game;
          let t = 0;
          const paso = (dt) => {
            t += dt;
            if (t > 3) {
              g.app.off('update', paso);
              listo();
            }
          };
          g.app.on('update', paso);
        })
    );
    await page.keyboard.up('KeyS');

    const avance = await page.evaluate((a) => {
      const p = globalThis.game.player.position;
      // Cuánto avanzó HACIA ATRÁS, proyectado sobre la dirección de entrada.
      return +((p.x - a.x) * -a.dirX + (p.z - a.z) * -a.dirZ).toFixed(1);
    }, antes);

    /*
     * Se le permiten los seis metros que lo separaban de la hoja: lo que no
     * puede es pasar del otro lado.
     */
    expect(avance, `volvió ${avance} m: la puerta sellada no frena`).toBeLessThan(7);
  });
});
