import { describe, it, expect } from 'vitest';
import { CARTAS } from '../src/cartas/catalogo.js';
import { icono, faltantes, LADO, TINTA } from '../src/cartas/iconos.js';

/**
 * ===========================================================================
 * LOS VEINTITRES ICONOS (19B.6)
 * ===========================================================================
 * Que falte un icono se descubre jugando, y se descubre como un cuadrado
 * vacío en la pantalla de elección — o sea en el único momento de la partida
 * en que el juego está detenido esperando que el jugador lea algo. Por eso
 * esto se prueba y no se mira.
 */

describe('estan todos', () => {
  it('las veintitres cartas tienen icono', () => {
    expect(faltantes()).toEqual([]);
  });

  it('ningun icono es igual a otro', () => {
    /*
     * La prueba que de verdad importa de este archivo.
     *
     * Veintitrés dibujos de dos trazos hechos a mano, y varios son
     * variaciones del mismo —los cuatro orbes, las dos de ataque, las dos
     * de velocidad—. Copiar y pegar y olvidarse de cambiar el color es el
     * error natural acá, y produce dos cartas distintas que se ven iguales:
     * el jugador elige mal y no es su culpa.
     */
    const svgs = CARTAS.map((c) => icono(c.id));
    expect(new Set(svgs).size).toBe(CARTAS.length);
  });
});

describe('la familia', () => {
  const todos = CARTAS.map((c) => ({ id: c.id, svg: icono(c.id) }));

  it('todos son cuadrados del mismo tamaño', () => {
    for (const { id, svg } of todos) {
      expect(svg, id).toContain(`viewBox="0 0 ${LADO} ${LADO}"`);
    }
  });

  it('todos llevan el mismo marco verde y el mismo fondo claro', () => {
    // Es lo único que los hace una familia, y es lo único que ninguno puede
    // decidir por su cuenta: el marco y el fondo los pone `icono()`.
    for (const { id, svg } of todos) {
      expect(svg, id).toContain(TINTA.marco);
      expect(svg, id).toContain(TINTA.fondo);
    }
  });

  it('cada uno dibuja algo adentro del marco', () => {
    for (const { id, svg } of todos) {
      // El marco es un `<rect>`; adentro tiene que haber al menos otra
      // forma. Un icono que es sólo el marco es el cuadrado vacío.
      const formas = svg.match(/<(path|circle|ellipse|rect|g)\b/g) ?? [];
      expect(formas.length, `${id} es sólo el marco`).toBeGreaterThan(1);
    }
  });

  it('cierran bien y no dejan etiquetas abiertas', () => {
    for (const { id, svg } of todos) {
      expect(svg.startsWith('<svg '), id).toBe(true);
      expect(svg.endsWith('</svg>'), id).toBe(true);
      const abre = (svg.match(/<g\b/g) ?? []).length;
      const cierra = (svg.match(/<\/g>/g) ?? []).length;
      expect(cierra, `${id} tiene ${abre} <g> y ${cierra} </g>`).toBe(abre);
    }
  });

  it('un id que no existe devuelve el marco vacio, no una excepcion', () => {
    /*
     * Es a propósito: la pantalla de cartas se dibuja en el momento más
     * frágil de la partida. Un icono que falta tiene que dejar un cuadrado
     * y seguir, no tirar la pantalla entera y trabar la puerta.
     */
    const svg = icono('no-existe');
    expect(svg).toContain('<svg ');
    expect(svg).toContain(TINTA.marco);
  });
});

describe('el tamaño es opcional, y por eso sirve para las dos pantallas', () => {
  /** Sólo la etiqueta `<svg …>`: adentro hay un `<rect>` que sí tiene ancho. */
  const etiquetaSvg = (svg) => svg.slice(0, svg.indexOf('>') + 1);

  it('sin medida, escala al contenedor', () => {
    expect(etiquetaSvg(icono('sanar'))).not.toContain('width=');
  });

  it('con medida, sale fija', () => {
    const chico = icono('sanar', { lado: 26 });
    expect(chico).toContain('width="26"');
    expect(chico).toContain('height="26"');
    // Y el dibujo es el MISMO: la fila del HUD (19B.7) y la carta grande no
    // son dos iconos, es uno con otro tamaño.
    expect(chico.replace(' width="26" height="26"', '')).toBe(icono('sanar'));
  });
});
