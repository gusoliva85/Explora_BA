import { test, expect } from '@playwright/test';

/**
 * ===========================================================================
 * LAS TRES CARTAS, EN UN TELEFONO DE VERDAD (19B.2, 19B.5)
 * ===========================================================================
 * Corre en el perfil `celular`, y no es un detalle: el criterio de salida de
 * la fase dice *"las tres cartas se leen y se eligen con un pulgar"*, y eso
 * no se puede verificar en una ventana de escritorio de 1280 px.
 *
 * ---------------------------------------------------------------------------
 * NO SE LIMPIA UN TRAMO PARA LLEGAR A LA PANTALLA
 * ---------------------------------------------------------------------------
 * Para que una esclusa abra hay que matar a los dieciséis a veintidós zombis
 * del tramo (D-37), y hacer eso con un dedo simulado tardaría minutos y
 * fallaría por motivos que no tienen nada que ver con las cartas.
 *
 * Así que la prueba llama a `game.cartas.ofrecer(n)`, que es **la misma
 * función que llama el evento `CONTROL_ABIERTO`**. Lo que no se prueba acá es
 * el disparador —eso lo cubren las pruebas de la esclusa, con números— y sí
 * todo lo que pasa después: qué sale, qué se ve, qué se toca y qué cambia.
 */

/** Arranca la partida y deja el HUD en pantalla. */
async function empezar(page) {
  await page.goto('/');
  await page.locator('#btn-start').click();
  await expect(page.locator('#screen-hud')).toBeVisible();
}

const ofrecer = (page, control = 1) =>
  page.evaluate((n) => window.game.cartas.ofrecer(n), control);

const tomadas = (page) => page.evaluate(() => window.game.cartas.mods.tomadas);

test.describe('la pantalla de las tres cartas', () => {
  test('al abrir un control salen tres, y el juego espera', async ({ page }) => {
    await empezar(page);
    await ofrecer(page, 1);

    await expect(page.locator('#screen-cartas')).toBeVisible();
    await expect(page.locator('.carta')).toHaveCount(3);

    // El juego NO está corriendo: es su propio estado, no una pausa.
    expect(await page.evaluate(() => window.game.state.current)).toBe('CARTAS');
    expect(await page.evaluate(() => window.game.state.isSimulating)).toBe(false);
  });

  test('las tres del primer control son las del conteo (19B.9)', async ({ page }) => {
    await empezar(page);
    await ofrecer(page, 1);

    const ejes = await page.locator('.carta').evaluateAll((els) =>
      els.map((e) => e.dataset.eje)
    );
    expect(ejes).toEqual(['conteo', 'conteo', 'conteo']);
  });

  test('cada carta trae icono, nombre y la descripcion de Gus', async ({ page }) => {
    await empezar(page);
    await ofrecer(page, 1);

    for (let i = 0; i < 3; i++) {
      const carta = page.locator('.carta').nth(i);
      await expect(carta.locator('svg.icono-carta')).toHaveCount(1);
      await expect(carta.locator('.carta-nombre')).not.toBeEmpty();
      await expect(carta.locator('.carta-texto')).not.toBeEmpty();
    }
  });

  test('el HUD sigue visible: la vida es parte de la decision', async ({ page }) => {
    /*
     * Elegir `Sanar` en vez de una carta de daño se decide mirando la barra
     * de vida. Si el panel la tapara, la decisión que describió Gus
     * —sacrificar ataque por curación— se tomaría de memoria.
     */
    await empezar(page);
    await ofrecer(page, 1);
    await expect(page.locator('#screen-hud')).toBeVisible();
    await expect(page.locator('#health-text')).toBeVisible();
  });
});

test.describe('elegir con un pulgar', () => {
  test('las tres se alcanzan con el dedo y nada las tapa', async ({ page }) => {
    await empezar(page);
    await ofrecer(page, 1);

    const alto = page.viewportSize().height;
    for (let i = 0; i < 3; i++) {
      const caja = await page.locator('.carta').nth(i).boundingBox();
      // 44 px es el mínimo de un blanco táctil; las cartas se diseñaron en
      // 76 para que entren dos renglones de texto.
      expect(caja.height, `la carta ${i + 1} mide ${caja.height} px de alto`)
        .toBeGreaterThanOrEqual(44);
      // Enteras dentro de la pantalla: una carta cortada abajo es una carta
      // que el jugador no sabe que existe.
      expect(caja.y + caja.height).toBeLessThanOrEqual(alto);
    }

    // Y el toque llega a la carta, no a una capa encima. Nada de
    // `dispatchEvent`: se pregunta quién recibe de verdad (ver controles.spec).
    const recibe = await page.evaluate(() => {
      const cartas = [...document.querySelectorAll('.carta')];
      return cartas.map((c) => {
        const r = c.getBoundingClientRect();
        const el = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
        return c.contains(el);
      });
    });
    expect(recibe).toEqual([true, true, true]);
  });

  test('tocar una la toma, la aplica y el juego sigue', async ({ page }) => {
    await empezar(page);
    await ofrecer(page, 1);

    const id = await page.locator('.carta').first().getAttribute('data-carta');
    await page.locator('.carta').first().tap();

    await expect(page.locator('#screen-cartas')).toBeHidden();
    expect(await tomadas(page)).toEqual([id]);
    expect(await page.evaluate(() => window.game.state.current)).toBe('PLAYING');
  });

  test('dos toques apurados no toman dos cartas', async ({ page }) => {
    /*
     * El error que no aparece probando a mano y sí con un pulgar apurado
     * justo después de una pelea: tocar dos cartas en el mismo instante.
     */
    await empezar(page);
    await ofrecer(page, 1);

    await page.evaluate(() => {
      const cartas = [...document.querySelectorAll('.carta')];
      cartas[0].click();
      cartas[1].click();
    });

    await expect(page.locator('#screen-cartas')).toBeHidden();
    expect(await tomadas(page)).toHaveLength(1);
  });
});

test.describe('la carta cambia el juego, y se ve', () => {
  test('tiro doble duplica los carriles del arma, al instante', async ({ page }) => {
    await empezar(page);
    await page.evaluate(() => window.game.cartas.tomar('tiro-doble'));

    const arma = await page.evaluate(() => ({
      carriles: window.game.arma.efectiva.carriles,
      base: window.game.arma.arma.carriles,
      dano: window.game.arma.efectiva.damage,
      danoBase: window.game.arma.arma.damage
    }));
    expect(arma.base).toBe(1);
    expect(arma.carriles).toBe(2);
    // Y el costo también está: −25 % de daño base.
    expect(arma.dano).toBeCloseTo(arma.danoBase * 0.75, 5);
  });

  test('Aumentar HP sube el techo y NO cura (D-44)', async ({ page }) => {
    await empezar(page);
    const antes = await page.evaluate(() => {
      window.game.player.health = 30;
      window.game.cartas.tomar('aumentar-hp');
      return { vida: window.game.player.health, techo: window.game.player.maxHealth };
    });
    expect(antes.techo).toBe(144);
    expect(antes.vida).toBe(30);
    // La barra tiene que dibujar 30 de 144, no 30 de 120. Es lo que la
    // 19B.12 vino a arreglar: el HUD leía la constante de balance.
    const ancho = await page.locator('#health-fill').evaluate((e) => e.style.width);
    expect(parseFloat(ancho)).toBeCloseTo((30 / 144) * 100, 1);
  });

  test('Sanar llena hasta el techo nuevo, y una sola vez', async ({ page }) => {
    await empezar(page);
    const r = await page.evaluate(() => {
      window.game.cartas.tomar('aumentar-hp');
      window.game.player.health = 10;
      window.game.cartas.tomar('sanar');
      const tras = window.game.player.health;
      // No se puede volver a tomar: la regla de no repetir (19B.1).
      const otra = window.game.cartas.mods.puedeTomar('sanar');
      return { tras, otra, techo: window.game.player.maxHealth };
    });
    // 40 % del techo de 144 son 57,6 sobre los 10 que había.
    expect(r.tras).toBeCloseTo(10 + 0.4 * 144, 5);
    expect(r.otra).toBe(false);
  });

  test('lo que se lleva puesto se ve en el HUD (19B.7)', async ({ page }) => {
    await empezar(page);
    await expect(page.locator('#llevadas')).toBeHidden();

    await page.evaluate(() => {
      window.game.cartas.tomar('tiro-doble');
      window.game.cartas.tomar('ataque');
    });

    await expect(page.locator('#llevadas')).toBeVisible();
    await expect(page.locator('#llevadas svg.icono-carta')).toHaveCount(2);
  });
});

test.describe('al morir se pierde todo (19B.8)', () => {
  test('reiniciar la mision vacia las cartas y baja el techo', async ({ page }) => {
    await empezar(page);
    await page.evaluate(() => {
      window.game.cartas.tomar('aumentar-hp');
      window.game.cartas.tomar('tiro-doble');
    });
    expect(await tomadas(page)).toHaveLength(2);

    // Morir de verdad, y volver desde el botón de la pantalla de derrota:
    // es el camino que recorre el jugador, no una llamada interna.
    await page.evaluate(() => window.game.player.applyDamage(999, 'prueba'));
    await expect(page.locator('#screen-gameover')).toBeVisible();
    await page.locator('#btn-restart-lose').click();
    await expect(page.locator('#screen-hud')).toBeVisible();

    expect(await tomadas(page)).toEqual([]);
    expect(await page.evaluate(() => window.game.player.maxHealth)).toBe(120);
    expect(await page.evaluate(() => window.game.arma.efectiva.carriles)).toBe(1);
    await expect(page.locator('#llevadas')).toBeHidden();
  });
});
