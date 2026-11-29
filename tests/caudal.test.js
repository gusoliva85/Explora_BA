import { describe, it, expect } from 'vitest';
import { Caudal, lejosDeTodos, recordarLugar } from '../src/enemies/caudal.js';
import { HORDA, ZOMBIE_STANDARD, WEAPONS, UNITS } from '../src/config/balance.js';

/**
 * ===========================================================================
 * EL CAUDAL DE LA CUADRA (19D.1, D-51 y D-52)
 * ===========================================================================
 * Lo que se prueba acá no es el número de segundos —ése se ajusta en el
 * teléfono— sino las dos cosas que lo vuelven una mecánica y no un retardo:
 *
 *   1. que el caudal de entrada sea **menor** que el de salida del jugador,
 *      porque si no, la cuadra no se puede despejar y la puerta no abre;
 *   2. que dos emboscadas seguidas no salgan del mismo lugar.
 */

const correr = (caudal, segundos, dt = 1 / 60) => {
  let entradas = 0;
  for (let t = 0; t < segundos; t += dt) {
    caudal.update(dt);
    if (caudal.abierto) {
      entradas++;
      caudal.consumir();
    }
  }
  return entradas;
};

describe('la cola', () => {
  it('arranca abierta: el primero entra enseguida', () => {
    /*
     * Si la cuadra arrancara esperando, el jugador cruzaría los primeros
     * metros de cada tramo sin nada enfrente, y eso no se lee como calma: se
     * lee como que el juego todavía no empezó.
     */
    const c = new Caudal(2);
    expect(c.abierto).toBe(true);
  });

  it('despues de uno, espera lo que dice el numero', () => {
    const c = new Caudal(2);
    c.consumir();
    expect(c.abierto).toBe(false);
    c.update(1.9);
    expect(c.abierto).toBe(false);
    c.update(0.2);
    expect(c.abierto).toBe(true);
  });

  it('en diez segundos entran los que tienen que entrar, no uno por cuadro', () => {
    // Con 2 s de cadencia entran en 0, 2, 4, 6 y 8: cinco en diez segundos.
    // El sexto cae justo en el borde y queda para el segundo siguiente.
    expect(correr(new Caudal(2), 10)).toBe(5);
  });

  it('el reloj no depende del tamaño del cuadro', () => {
    /*
     * A 60 y a 20 cuadros por segundo tiene que entrar la misma cantidad. Un
     * caudal contado en cuadros haría el juego más duro en una PC que en un
     * teléfono, que es la peor forma de que algo sea difícil.
     */
    expect(correr(new Caudal(2), 12, 1 / 60)).toBe(correr(new Caudal(2), 12, 1 / 20));
  });

  it('una cuadra entera tarda lo que dice `tiempoDe`', () => {
    const c = new Caudal(2);
    // Diez zombis: el primero entra en cero, así que son nueve esperas.
    expect(c.tiempoDe(10)).toBe(18);
    expect(c.tiempoDe(1)).toBe(0);
    expect(c.tiempoDe(0)).toBe(0);
  });
});

describe('el caudal contra lo que el jugador puede matar', () => {
  /** Lo que cuesta matar un zombi: cuatro tiros a la cadencia del arma (D-31). */
  const SEGUNDOS_POR_MUERTE =
    (ZOMBIE_STANDARD.maxHealth / WEAPONS.pistol.damage) * WEAPONS.pistol.cooldown;

  it('matar un zombi cuesta 1,6 s, y de ahi sale todo lo demas', () => {
    expect(SEGUNDOS_POR_MUERTE).toBeCloseTo(1.6, 5);
  });

  it('entran mas despacio de lo que el jugador los mata', () => {
    /*
     * **La prueba que sostiene la mecánica entera.** Si el caudal de entrada
     * fuera más rápido que el de salida, la cuadra no se podría despejar
     * nunca, y con la esclusa (D-37) eso no es dificultad: es una partida que
     * no se puede terminar. Y no se vería como un error, se sentiría como que
     * el juego es injusto.
     */
    expect(HORDA.segundosEntreApariciones).toBeGreaterThan(SEGUNDOS_POR_MUERTE);
  });

  it('pero no tanto como para que la cuadra se despeje caminando', () => {
    // Al doble del tiempo de matar, el jugador liquida la cuadra sin
    // moverse y la horda deja de poner presión.
    expect(HORDA.segundosEntreApariciones).toBeLessThan(SEGUNDOS_POR_MUERTE * 2);
  });

  it('el margen por muerte es chico y a favor del jugador', () => {
    const margen = HORDA.segundosEntreApariciones - SEGUNDOS_POR_MUERTE;
    expect(margen).toBeGreaterThan(0.2);
    expect(margen).toBeLessThan(0.8);
  });
});

describe('no dos veces por el mismo agujero (D-52)', () => {
  it('un punto pegado al anterior se descarta', () => {
    const usados = [{ x: 0, z: 0 }];
    expect(lejosDeTodos(5, 0, usados, HORDA.separacionEmboscadas)).toBe(false);
    expect(lejosDeTodos(20, 0, usados, HORDA.separacionEmboscadas)).toBe(true);
  });

  it('la separacion es mayor que el ancho de la calle', () => {
    /*
     * Con menos, dos emboscadas podían salir una de cada vereda a la misma
     * altura: a nueve metros una de la otra, y el jugador las lee como el
     * mismo lugar porque las ve salir juntas, de frente.
     */
    expect(HORDA.separacionEmboscadas).toBeGreaterThan(UNITS.streetWidth);
  });

  it('se recuerdan los ultimos y se olvida el mas viejo', () => {
    let l = [];
    for (const x of [0, 30, 60, 90]) l = recordarLugar(l, { x, z: 0 }, 3);
    expect(l.map((p) => p.x)).toEqual([30, 60, 90]);
  });

  it('se recuerdan POCOS, o la cuadra se queda sin lugares', () => {
    /*
     * Cada lugar recordado es una zona prohibida de 12 m de radio. Una
     * cuadra son 100 m: con ocho recordados no queda un solo punto válido, y
     * el que paga es el jugador esperando a un zombi que no puede entrar.
     */
    const cubierto = HORDA.lugaresRecordados * HORDA.separacionEmboscadas * 2;
    expect(cubierto).toBeLessThan(UNITS.blockLength);
  });

  it('no modifica la lista que recibe', () => {
    const original = [{ x: 1, z: 1 }];
    recordarLugar(original, { x: 2, z: 2 }, 3);
    expect(original).toHaveLength(1);
  });
});
