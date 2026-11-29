import { describe, it, expect } from 'vitest';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

/**
 * ===========================================================================
 * `_assets/` ES FUENTE, NO DESTINO (22.2, D-33)
 * ===========================================================================
 * La carpeta `_assets/` tiene 461 MB de packs descargados y **está fuera del
 * repositorio**. Es el taller, no el juego.
 *
 * ---------------------------------------------------------------------------
 * POR QUE ESTO NO SE PUEDE DEJAR AL CUIDADO DE NADIE
 * ---------------------------------------------------------------------------
 * Una ruta a `_assets/` dentro del juego **anda perfecto en esta máquina** y
 * falla en cualquier otra, y falla de la peor manera: no revienta al compilar
 * —`vite` no sabe que ese archivo tenía que existir— sino en el navegador de
 * otra persona, con una pantalla sin el modelo y un 404 en la consola.
 *
 * Y la tentación es real y permanente: mientras se prueba un modelo, apuntarle
 * directo a la carpeta del pack es más rápido que copiarlo a `public/`.
 *
 * Lo que se usa se copia a `public/modelos/` y se anota en
 * `documentacion/visual/ASSET_AUDIT.md` con su licencia, que además es lo que
 * permite publicar: CC-BY obliga a dar crédito.
 *
 * ---------------------------------------------------------------------------
 * LAS HERRAMIENTAS SI PUEDEN, Y LA DISTINCION ES EL PUNTO
 * ---------------------------------------------------------------------------
 * `tools/` corre a mano, en esta máquina, para medir y convertir: ahí mirar
 * `_assets/` es exactamente su trabajo. Lo que no puede mirarla es `src/`,
 * que es lo que se le manda al jugador.
 */

/** Recorre un directorio y devuelve todos los archivos de código. */
function archivosDe(dir, extensiones = ['.js', '.mjs', '.css', '.html']) {
  const salida = [];
  for (const nombre of readdirSync(dir)) {
    const ruta = join(dir, nombre);
    if (statSync(ruta).isDirectory()) {
      salida.push(...archivosDe(ruta, extensiones));
    } else if (extensiones.some((e) => nombre.endsWith(e))) {
      salida.push(ruta);
    }
  }
  return salida;
}

describe('el juego no mira el taller', () => {
  it('ni un archivo de src/ menciona `_assets/`', () => {
    const culpables = [];
    for (const ruta of archivosDe('src')) {
      const texto = readFileSync(ruta, 'utf8');
      /*
       * Se busca la carpeta con su barra, no la palabra sola: `_assets` suelto
       * aparece en comentarios que hablan del taller, y prohibir hablar de él
       * sería prohibir explicar la regla.
       */
      const lineas = texto.split('\n');
      for (const [i, linea] of lineas.entries()) {
        if (!linea.includes('_assets/')) continue;
        // En un comentario se puede nombrar; en código, no.
        const esComentario = /^\s*(\*|\/\/|\/\*)/.test(linea);
        if (!esComentario) culpables.push(`${relative('.', ruta)}:${i + 1}`);
      }
    }
    expect(culpables, 'hay código del juego que apunta al taller').toEqual([]);
  });

  it('tampoco el index.html', () => {
    expect(readFileSync('index.html', 'utf8')).not.toContain('_assets/');
  });

  it('está en el .gitignore, que es lo que lo mantiene afuera', () => {
    expect(readFileSync('.gitignore', 'utf8')).toMatch(/^_assets\/?$/m);
  });

  it('y las herramientas SI pueden mirarla', () => {
    /*
     * La otra mitad de la regla, y conviene que esté escrita: si mañana
     * alguien "arregla" esta prueba prohibiendo la carpeta en todo el
     * repositorio, rompe las herramientas de medición sin darse cuenta.
     */
    const herramientas = archivosDe('tools')
      .map((r) => readFileSync(r, 'utf8'))
      .join('\n');
    expect(herramientas).toContain('_assets/');
  });
});

describe('lo que SI entra al juego', () => {
  it('cada modelo de public/modelos está anotado en ASSET_AUDIT', () => {
    /*
     * CC-BY obliga a dar crédito, así que un modelo sin fila en el registro no
     * es un olvido administrativo: **es algo que no se puede publicar.**
     */
    let modelos = [];
    try {
      modelos = readdirSync('public/modelos').filter((f) => f.endsWith('.glb'));
    } catch {
      modelos = [];
    }
    if (modelos.length === 0) return;

    const audit = readFileSync('documentacion/visual/ASSET_AUDIT.md', 'utf8');
    const sinFila = modelos.filter((m) => !audit.includes(m));
    expect(sinFila, 'modelos sin licencia anotada: no se pueden publicar').toEqual([]);
  });
});
