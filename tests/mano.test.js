import { describe, it, expect } from 'vitest';
import { createRng } from '../src/core/rng.js';
import { Modificadores } from '../src/cartas/modificadores.js';
import { CLASE, EJE, mazoDe } from '../src/cartas/catalogo.js';
import {
  sortearMano,
  CARTAS_POR_MANO,
  VIDA_BAJA,
  PESO_AGUANTE_HERIDO
} from '../src/cartas/mano.js';

/**
 * ===========================================================================
 * EL SORTEO CON FORMA (19B.9)
 * ===========================================================================
 * El sorteo es lo único de las cartas que el jugador **no puede ver**: ve la
 * mano que salió, no las que no salieron. Si reparte mal, el síntoma es que
 * el juego "se siente injusto" o "aburrido", y eso no se puede depurar
 * jugando.
 *
 * Por eso se prueba con muchas manos y con semilla: lo que importa no es una
 * mano, es la distribución.
 */

const mazoDeGus = () => mazoDe(CLASE.GUERRERO);

/** Reparte `n` manos con semillas distintas. */
function muchas(n, opt = {}, disponibles = mazoDeGus()) {
  const manos = [];
  for (let s = 1; s <= n; s++) {
    manos.push(sortearMano(disponibles, createRng(s), opt));
  }
  return manos;
}

describe('la mano', () => {
  it('son tres cartas, y todas del mazo', () => {
    const mazo = mazoDeGus();
    for (const mano of muchas(50)) {
      expect(mano).toHaveLength(CARTAS_POR_MANO);
      for (const c of mano) expect(mazo).toContain(c);
    }
  });

  it('nunca repite una carta dentro de la misma mano', () => {
    for (const mano of muchas(200)) {
      expect(new Set(mano.map((c) => c.id)).size).toBe(mano.length);
    }
  });

  it('con la misma semilla sale la misma mano', () => {
    const a = sortearMano(mazoDeGus(), createRng(7));
    const b = sortearMano(mazoDeGus(), createRng(7));
    expect(a.map((c) => c.id)).toEqual(b.map((c) => c.id));
  });

  it('con semillas distintas no sale siempre la misma', () => {
    const firmas = new Set(muchas(40).map((m) => m.map((c) => c.id).sort().join('|')));
    // No se pide una cifra alta: se pide que el sorteo exista.
    expect(firmas.size).toBeGreaterThan(5);
  });
});

describe('regla (a) — tres ejes distintos', () => {
  it('las tres cartas salen de tres ejes distintos', () => {
    for (const mano of muchas(300)) {
      const ejes = mano.map((c) => c.eje);
      expect(new Set(ejes).size, `ejes repetidos: ${ejes}`).toBe(3);
    }
  });

  it('cada eje vale lo mismo, aunque tenga mas cartas', () => {
    /*
     * Esta es la prueba que justifica sortear EL EJE y no la carta.
     *
     * Para Gus, `dano` tiene cuatro cartas y `ritmo` tiene dos. Sorteando
     * cartas y descartando las de eje repetido, `dano` saldria el doble de
     * seguido. El eje es la pregunta que la mano le hace al jugador, y
     * todas las preguntas valen lo mismo.
     */
    const cuenta = new Map();
    for (const mano of muchas(400)) {
      for (const c of mano) cuenta.set(c.eje, (cuenta.get(c.eje) ?? 0) + 1);
    }
    const dano = cuenta.get(EJE.DANO) ?? 0;
    const ritmo = cuenta.get(EJE.RITMO) ?? 0;
    // Si pesara la cantidad de cartas, `dano` duplicaria a `ritmo`. Se pide
    // que esten en el mismo orden de magnitud, con margen para el azar.
    expect(dano).toBeLessThan(ritmo * 1.6);
    expect(dano).toBeGreaterThan(ritmo * 0.6);
  });

  it('si no quedan tres ejes, completa igual: tres cartas antes que la regla', () => {
    /*
     * Pasa al final de una partida larga. El jugador no sabe que existe una
     * regla de ejes; si se da cuenta de que falta una carta.
     */
    const caos = mazoDeGus().filter((c) => c.eje === EJE.CAOS);
    expect(caos.length).toBeGreaterThanOrEqual(3);
    const mano = sortearMano(caos, createRng(3));
    expect(mano).toHaveLength(3);
    expect(new Set(mano.map((c) => c.eje))).toEqual(new Set([EJE.CAOS]));
  });

  it('con menos de tres cartas en el mazo devuelve lo que hay, sin inventar', () => {
    const dos = mazoDeGus().slice(0, 2);
    expect(sortearMano(dos, createRng(1))).toHaveLength(2);
    expect(sortearMano([], createRng(1))).toHaveLength(0);
  });
});

describe('regla (b) — el primer control es todo conteo', () => {
  it('las tres del primer control son las tres del eje del conteo', () => {
    for (const mano of muchas(50, { primera: true })) {
      expect(mano.map((c) => c.eje)).toEqual([EJE.CONTEO, EJE.CONTEO, EJE.CONTEO]);
      expect(new Set(mano.map((c) => c.id))).toEqual(
        new Set(['disparo-multiple', 'tiro-doble', 'disparos-diagonales'])
      );
    }
  });

  it('y eso es lo que hace que la primera carta SE NOTE (D-44)', () => {
    /*
     * Es el porque de la regla, puesto en numeros. Una carta de daño con un
     * solo proyectil regala 7,5 de daño por rafaga; una de conteo DUPLICA
     * la rafaga. Con un proyectil, lo unico que se nota es el conteo.
     */
    const conConteo = new Modificadores(CLASE.GUERRERO);
    conConteo.tomar('tiro-doble');
    const conDano = new Modificadores(CLASE.GUERRERO);
    conDano.tomar('ataque-premium');

    const base = new Modificadores(CLASE.GUERRERO).valores();
    expect(conConteo.valores().proyectiles).toBe(base.proyectiles * 2);
    expect(conDano.valores().proyectiles).toBe(base.proyectiles);
  });

  it('si el conteo ya se agoto, la primera mano se reparte normal', () => {
    const sinConteo = mazoDeGus().filter((c) => c.eje !== EJE.CONTEO);
    const mano = sortearMano(sinConteo, createRng(5), { primera: true });
    expect(mano).toHaveLength(3);
    expect(new Set(mano.map((c) => c.eje)).size).toBe(3);
  });

  it('con el conteo a medias, completa sin repetir el eje', () => {
    const mazo = mazoDeGus().filter((c) => c.id !== 'tiro-doble');
    for (const mano of muchas(30, { primera: true }, mazo)) {
      const conteo = mano.filter((c) => c.eje === EJE.CONTEO);
      expect(conteo).toHaveLength(2);
      /*
       * Dos de conteo y una de otro eje: son DOS ejes, no tres, y eso es
       * correcto. La regla (b) manda sobre la (a) en el primer control —si
       * hay conteo, sale conteo— y la (a) sólo gobierna lo que se completa.
       */
      expect(new Set(mano.map((c) => c.eje)).size).toBe(2);
      expect(mano.filter((c) => c.eje !== EJE.CONTEO)).toHaveLength(1);
    }
  });
});

describe('la tercera regla — el aguante pesa cuando falta vida', () => {
  const frecuenciaAguante = (vidaFraccion) => {
    const manos = muchas(400, { vidaFraccion });
    const con = manos.filter((m) => m.some((c) => c.eje === EJE.AGUANTE));
    return con.length / manos.length;
  };

  it('herido, el aguante aparece mas seguido que entero', () => {
    const entero = frecuenciaAguante(1);
    const herido = frecuenciaAguante(0.15);
    expect(herido).toBeGreaterThan(entero);
  });

  it('pero NO siempre: la decision la toma el jugador, no el juego', () => {
    /*
     * El error opuesto, y es peor porque no se ve: si estar herido
     * garantizara curacion, el juego estaria eligiendo por el jugador. El
     * peso es 3, no infinito.
     */
    expect(frecuenciaAguante(0.05)).toBeLessThan(0.95);
  });

  it('el umbral es el que dice el modulo, y 0,4 son cinco mordidas', () => {
    expect(VIDA_BAJA).toBe(0.4);
    expect(PESO_AGUANTE_HERIDO).toBe(3);
    // Justo arriba del umbral todavia no pesa; justo abajo, si.
    const arriba = frecuenciaAguante(VIDA_BAJA);
    const abajo = frecuenciaAguante(VIDA_BAJA - 0.01);
    expect(abajo).toBeGreaterThan(arriba);
  });
});

describe('el sorteo contra lo que ya se tomo', () => {
  it('una carta tomada no vuelve a salir', () => {
    const mods = new Modificadores(CLASE.GUERRERO);
    mods.tomar('tiro-doble');
    mods.tomar('ataque');
    for (const mano of muchas(100, {}, mods.disponibles)) {
      const ids = mano.map((c) => c.id);
      expect(ids).not.toContain('tiro-doble');
      expect(ids).not.toContain('ataque');
    }
  });

  it('siete controles de una partida entera siempre dan tres cartas', () => {
    /*
     * Es la partida completa de D-46: siete controles, mazo de quince. La
     * regla de no repetir no agota nada, y esta prueba es la que lo
     * sostiene — si manaña el recorrido creciera, se cae aca y no jugando.
     */
    const mods = new Modificadores(CLASE.GUERRERO);
    const rng = createRng(42);
    for (let control = 1; control <= 7; control++) {
      const mano = sortearMano(mods.disponibles, rng, { primera: control === 1 });
      expect(mano, `control ${control}`).toHaveLength(3);
      expect(mods.tomar(mano[0].id).ok).toBe(true);
    }
    expect(mods.tomadas).toHaveLength(7);
    expect(mods.disponibles).toHaveLength(8);
  });
});
