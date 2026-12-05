import { defineConfig } from 'vite';

export default defineConfig({
  server: {
    port: 5173,
    // `npm run dev:lan` agrega --host para poder abrir el juego desde el celular
    // usando la IP de la PC en la misma red WiFi.
    strictPort: false
  },
  build: {
    target: 'es2020',
    outDir: 'dist',
    sourcemap: true,
    chunkSizeWarningLimit: 2000,
    /*
     * Dos paginas: el juego y la escena de prueba de estilo (Fase 12.A).
     *
     * `estilo.html` se compila junto con el juego a proposito. Una guia de
     * estilo que solo funciona en desarrollo deja de abrirse en cuanto
     * alguien quiere mirarla desde el telefono, que es justo donde hay que
     * mirarla. Pesa poco: comparte todo el codigo con el juego.
     */
    rollupOptions: {
      input: {
        main: 'index.html',
        estilo: 'estilo.html',
        /*
         * La lámina de las once armas (22.5). Se compila con el juego por el
         * mismo motivo que el banco visual: Gus la tiene que poder abrir
         * **desde el celular**, que es donde va a decidir, y una página que
         * sólo existe en desarrollo no se abre desde ningún teléfono.
         *
         * Se va cuando elija: con el arma decidida, las otras diez salen de
         * `public/modelos/armas/` y esta página deja de tener para qué.
         */
        armas: 'armas.html',
        /*
         * La lámina de Gus (22.3). Mismo motivo que las dos de arriba: lo
         * visual se mira primero fuera del juego, y se mira **desde el
         * teléfono**, que es donde Gus mide cuarenta y tres píxeles.
         */
        gus: 'gus.html'
      }
    }
  },
  test: {
    environment: 'node',
    include: ['tests/**/*.test.js']
  }
});
