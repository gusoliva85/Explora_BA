# Documento 03 — Plan de trabajo

**Actualizado:** 28 de noviembre de 2026

- **Este documento:** las fases y las tareas. Nada más.
- **El porqué de cada decisión:** [`05_decisiones.md`](05_decisiones.md)
- **Qué pasó haciendo cada tarea:** [`04_bitacora.md`](04_bitacora.md)
- **El diseño del juego:** [`02_documento_mejorado.md`](02_documento_mejorado.md)

---

## Lo importante, en cinco líneas

1. El juego se juega de punta a punta: 16 cuadras, 15 puertas, combate automático y cartas.
2. **Pero se rompe en el camino.** Gus encontró 4 bugs jugando: la puerta no abre, Gus salta de lugar, hay calles abiertas por donde te vas del mapa, y las balas salen del cuerpo.
3. **Ahora estamos en la FASE 21:** arreglar esos 4 bugs. Nada nuevo hasta que se pueda terminar la misión.
4. **Después, la FASE 22:** que Gus, los zombis y las casas se vean de verdad.
5. Las cartas quedan como están. Lo que les falta es la FASE 24.

---

## Las fases, en orden

| Fase | Qué hace | Estado |
|---|---|---|
| 0 a 9 | El juego: mundo, jugador, cámara, zombis, combate, misión, HUD, guardado | ✅ **hecha** |
| 12 | Arte original | ❌ **descartada:** el arte se rehace de cero |
| 12R | La capa visual nueva | ✅ **8 de 17.** Las 9 que faltaban → fases 22 y 25 |
| 16 | La poda: se fueron ítems, munición, cuchillo, bazooka, caminar y 6 botones | ✅ **hecha** |
| 17 | Combate automático: frenás y dispara solo | ✅ **hecha.** El ajuste fino → fase 23 |
| 18 | El recorrido real de Boedo: 16 cuadras con calles de verdad | ✅ **hecha** |
| 19A | La esclusa: la puerta que no abre hasta limpiar la cuadra | ✅ **hecha**, y tiene el bug 21.1 |
| 19B | Las cartas de power-up | ✅ **9 de 14.** Las 5 que faltan → fase 24 |
| 19C | Las 12 cosas que pidió Gus el 21/11 | ✅ **hecha** |
| 19D | Las 5 cosas que pidió Gus el 28/11 | 🔄 **3 de 5.** Las 2 que faltan → fase 23 |
| 20 | Los assets del banco | ➡️ **se hace en la fase 22** |
| **21** | **Que el juego se pueda terminar** | 🔵 **ACÁ ESTAMOS** |
| 22 | Que se vea que es Boedo: Gus, los zombis y las casas | ⬜ |
| 23 | El ritmo: los números que se ajustan jugando | ⬜ |
| 24 | Terminar las cartas | ⬜ |
| 25 | Interfaz y audio | ⬜ |
| 26 | Que corra bien en un teléfono | ⬜ |
| 27 | Publicar la demo | ⬜ |

---

## 🔵 FASE 21 — Que el juego se pueda terminar ← **ACÁ ESTAMOS**

Ir de Av. Independencia 3250 a Billinghurst 250 sin que nada se trabe.
**Regla nueva: cada bug se reproduce con una prueba antes de arreglarlo.**

- [x] **21.1 La puerta no abre.** ✅ *29/11* Eran **cuatro** causas, no una, y las encontró la prueba de a una: **(1)** la esclusa te pide matar a los de la cuadra que quedó atrás y otra regla prohibía que un zombi aparezca a tus espaldas → ahora el tramo que te frena puede entrar por detrás a más de 18 m, que es donde la cámara ya no lo muestra; **(2)** el caudal era uno solo para todo el mapa, así que los zombis del otro lado de la puerta cerrada se quedaban con el turno → ahora el tramo que frena tiene prioridad; **(3)** los cadáveres lejos no se desarmaban nunca y se quedaban con su entidad → después de 3 cuadras no aparecía nadie más; **(4)** el último zombi estaba **abajo de los pies del jugador**: un puesto sorteado a 2-11 m de la puerta no se puede encender nunca, porque el jugador no se mueve de ahí
- [x] **21.2 Prueba: las 15 puertas abren** limpiando su cuadra ✅ *29/11 — `tests/esclusa.spec.js`.* Las 15 abren, entre 10 y 20 s cada una. **Es la prueba que faltaba desde la 19A:** había 605 pruebas y ninguna llegaba a una puerta a ver si abría
- [x] **21.3 Gus salta a otra posición** ✅ *29/11* Eran **dos** cosas: **(1)** el solver de colisiones corregía **un eje a la vez** y el solape podía venir del otro — Gus rozando un edificio en Z por quince centímetros se iba al borde X de la manzana, **a cuatro metros y medio**; ahora sale por el eje de **menor** penetración, que desliza igual y no puede saltar; **(2)** la cuadra siguiente se construía **cuando el jugador ya la estaba pisando**, así que una caja aparecía encima de él; ahora la ventana se adelanta en cuanto la puerta abre y la cuadra se arma **mientras se elige la carta**, con el juego detenido y sin un solo tirón
- [x] **21.4 Prueba: Gus nunca se mueve solo** ✅ *29/11 — `tests/salto.spec.js`.* Cruza los 15 controles caminando de verdad, con la tecla apretada, midiendo la posición **cuadro a cuadro**. Antes del arreglo marcaba saltos de 4,3, 4,5 y 5,1 m; ahora ninguno. Y la instrumentación es la que resolvió el caso: espiar `teleport` descartó el teletransporte en el primer intento, y leer la velocidad —**cero** durante el salto— señaló la colisión
- [x] **21.5 Las bocacalles abiertas** ✅ *29/11, y resultó que **las vallas ya estaban bien puestas**: la prueba empujó a Gus contra las dos bocacalles de las 15 cuadras, hacia atrás y por las cuatro diagonales —105 intentos— y no se escapó por ninguna.* Lo que Gus vio tenía otras dos causas, las dos ya arregladas: **el salto de cinco metros** del solver (21.3), que lo expulsaba fuera del corredor, y **la puerta sellada que no frenaba** (21.5 bis). No hizo falta cerrar nada nuevo
- [x] **21.5 bis La puerta sellada no frena** ✅ *29/11* Al abrirse, la puerta quitaba su caja de colisión; al **sellarse** nadie la reponía, así que se podía volver caminando por una puerta que el juego muestra cerrada —medido: **12 metros**— y llegar a cuadras que la ventana del mundo ya soltó. Contradecía D-37 con todas las letras. Ahora las hojas vuelven a su lugar y la caja se repone. **La esclusa emitía el evento `sella` desde la 19A y no lo escuchaba nadie:** un evento sin oyente, que es justo el riesgo que `NOISE_EMITTED` tiene anotado
- [x] **21.6 Prueba: no hay forma de salirse** ✅ *29/11 — `tests/encierro.spec.js`.* Y la primera versión **no probaba nada**: escribía `game.input.move` desde el navegador y el juego la pisaba al leer la entrada del cuadro siguiente, así que Gus no se movía un centímetro y las dos pruebas pasaban en verde. Lo delató verlas pasar **también sin el arreglo**. Ahora se empuja con el teclado de verdad, y sin el arreglo del sellado la prueba falla con «volvió 12 m»
- [x] **21.7 Las balas salen del cuerpo** ✅ *29/11* El trazado y el fogonazo salen del **ancla del arma**, que existe desde la 12.12, está en la mano derecha y se mueve con la animación: lo único que faltaba era usarla. **El rayo que hace el daño sigue saliendo del centro del cuerpo, y está decidido**: si saliera del caño, un zombi pegado al hombro izquierdo podría quedar tapado por el propio cuerpo de Gus, y el tiro apuntado no falla (D-36). La prueba mide el origen **en el mismo instante del disparo**, porque el brazo se mueve y comparar dos momentos distintos daba 49 cm de error
- [x] **21.8 Prueba: la cadena entera** ✅ *29/11 — `tests/mision.spec.js`.* Los 15 controles: cada cuadra se limpia, **su puerta abre** (entre 1,7 y 7,4 s), se cruza **caminando de verdad** —que es lo único que verifica que la hoja se corrió y su colisión se fue—, el control se marca, y la meta llega al final. Y ni un despegue en toda la partida. ⚠️ *Lo que esta prueba NO hace es navegar entre los obstáculos, y es deliberado: la primera versión era un conductor automático con el teclado y pasó **siete minutos esquivando autos sin avanzar un control**. Un robot que sepa manejar es un proyecto aparte; que la ruta sea transitable con todo puesto ya lo mide `recorrido.spec.js`*
- [ ] **21.9 Gus lo juega en el teléfono** y no encuentra nada que lo trabe

---

## FASE 22 — Que se vea que es Boedo

Gus, los zombis, los autos y las casas son cajas. Acá dejan de serlo.
**La escala manda (D-39): todo se mide contra una puerta de 2,10 m.**
Lo que se use se copia a `public/modelos/` y se anota en `visual/ASSET_AUDIT.md`.

- [x] **22.1 El adelgazador** ✅ *29/11 — `tools/adelgazar-glb.mjs`, 14 pruebas.* Tira las texturas que el estilo mate **no puede mostrar**: la de relieve y la de metalness. En el zombi del banco son **1,77 MB de 3,97** —peso que el jugador descarga y no ve nunca— y queda en 2,20 MB con su color, sus 21 huesos y sus 6 animaciones intactos. Lo delicado no es tirar: es **reindexar**, porque un accessor corrido no falla, devuelve otra geometría. Y fija `metallicFactor: 0`, porque sin el mapa glTF usa 1 por omisión y el modelo saldría **cromado**
- [x] **22.2 Prueba: el juego no mira el taller** ✅ *29/11 — `tests/assets.test.js`.* Una ruta a `_assets/` anda perfecto en esta máquina y falla en cualquier otra, **y no al compilar sino en el navegador de otra persona**. La prueba permite nombrarla en comentarios —explicar la regla no puede estar prohibido— y verifica también lo contrario: que las herramientas **sí** puedan mirarla, para que nadie la prohíba de más. Y que cada modelo de `public/modelos/` tenga su fila de licencia: sin eso no se puede publicar
- [x] **22.1 ter El conversor de OBJ** ✅ *29/11 — `tools/obj-a-glb.mjs`, 19 pruebas.* **El bloqueante de la fase no existía.** El plan decía que las armas y los autos estaban sólo en `.fbx` y que hacía falta Blender; los dos packs traen **también OBJ**, que es texto, y su MTL trae **colores planos**, que es justo lo que usa un juego mate (D-33). Convertido: el **taxi en 170 KB** con 3.278 triángulos y medidas de auto real (1,81 × 1,31 × 4,22 m), y las **11 pistolas y revólveres** de la 22.5. Y el conversor **mide** el modelo, que es lo que permite respetar D-39: el pack de autos ya viene en metros y el de armas viene ocho veces más grande — dos packs, dos escalas, por eso se mide y no se asume
- [x] **22.3 Gus** ✅ *4/12 — y el bug no era el modelo: era que **la medición existía y el modelo no la usaba**.* La 12R.0 midió a Gus contra sus dos referencias y dejó cada color en `visual/paleta.js`; `gus.js` seguía con los siete colores elegidos a ojo en la 12.B, todos más oscuros, y por eso Gus era un borrón negro en el asfalto. Los cortes de valor, antes y ahora: campera contra jean **0,131 → 0,230**, campera contra remera **0,035 → 0,508**, campera contra pelo **0,013 → 0,074**. Y lo que faltaba de la foto, ahora puesto: la campera **abierta** con la V de la remera asomando entre las solapas, el cuello parado —que es lo único del cuero que la cámara de 48° ve de verdad—, el cinturón, las suelas claras que hacen que el paso se vea, el reloj y **la nuca**, porque el pelo era una tapa y de espaldas Gus era pelado. Treinta cajas, 360 triángulos de los 1.400 del presupuesto. **Hay lámina nueva: `/gus.html`**, cuatro ángulos con la luz del juego, al lado de una puerta de 2,10 m (D-39) y con el recuadro de 43 píxeles que es lo que se ve jugando *(era 20.7 y 12R.11)*
  - ⚠️ **Lo que se midió y NO entra: el modelo riggeado.** El plan decía «si aparece un CC0 compatible, reemplazo completo». No aparece: los `Universal Base Characters` son **cuerpos base desnudos** —se midió la textura: lo único que no es piel es la ropa interior—, los KayKit son chibi de fantasía y vestir una base pide Blender, que es justo el camino que D-33 evitó. Queda anotado para cuando haya con qué
- [x] **22.4 Las animaciones de Gus** ✅ *4/12 — eran cuatro y faltaba una, y no por olvido.* Correr, disparar y morir estaban desde la 12.B con sus pruebas. **Quieto apuntando no existía porque hasta la fase 17 la situación no existía:** se apuntaba con el pulgar y se disparaba con un botón, así que «parado» era siempre lo mismo. Con el combate automático frenar ES apuntar (D-28). Lo que se veía sin la pose, y es medible: cadencia de 0,4 s contra un gesto de 0,3, así que entre tiro y tiro **Gus bajaba los brazos una décima y los volvía a subir** — un tic, no un apuntado. Ahora el arma sale de donde ya estaba: los ángulos de apuntar son los de disparar ya estabilizado, y hay una prueba que lo fija (menos de 6° entre las dos), porque si no cada tiro empieza con un manotazo de recolocación. Se sumó el **cruce de brazo**, que es lo que hace que el arma se vea tomada con las dos manos y no con dos brazos en paralelo —medido, no deducido: la mano izquierda va de x −0,22 a x −0,01—. Y la decisión de qué animación toca salió de `gus.js`, donde hacía falta un navegador para probar tres comparaciones, a `pose.js`, donde es una función pura: **muerto gana sobre todo, moverse gana sobre apuntar** (porque moverse corta el combate, y si fuera al revés la animación contaría una regla falsa). 11 pruebas unitarias nuevas y `tests/apuntar.spec.js`, que mide el ángulo del brazo cuadro a cuadro en el juego de verdad y **se vio fallar**: sin el arreglo marca «el brazo bajó hasta −4,9°» *(era 20.11)*
- [ ] **22.5 El arma de Gus** ⏳ **te toca a vos.** Las once están convertidas y hay una página para verlas: **abrí `/armas.html` desde el celular**, giran solas y cada una muestra **el tamaño real al que la vas a ver jugando** —un arma que se ve hermosa de cerca puede ser una astilla gris en la partida—. Decime el número y la pongo en la mano. Cuando elijas, las otras diez se borran *(era 20.8)*
- [ ] **22.6 El zombi** ⛔ **medido y no entra, por ahora.** El modelo del banco tiene **14.572 triángulos**, y con los 22 zombis que puede haber a la vez son **633.000 contra los 62.000 que cuesta el mundo entero**: diez veces el mundo, en zombis. La medición se hizo **antes** de reescribir nada. Las dos salidas, para cuando se retome: un modelo low-poly de verdad —los que hay en el banco son esqueletos de fantasía y rompen el barrio— o un **nivel de detalle**, con el modelo para los cercanos y la geometría de hoy para los lejanos. Y la geometría de hoy no es un placeholder cualquiera: su verde está medido para no confundirse con los árboles *(era 20.4 y 12R.12)*
- [x] **22.7 Los autos** ✅ *29/11 — siete modelos del Realistic Car Pack (CC0), 1,2 MB en total.* Vienen **en metros**, así que entran con escala 1 (D-39): el taxi mide 1,81 × 1,31 × 4,22 y el prop de cajas medía 1,82 × 4,3 — misma silueta, pero ahora es un auto. Y **bajaron las llamadas de dibujo de 231 a 202**, porque el prop escrito a mano tenía doce piezas sueltas y el modelo trae seis materiales que el agrupador junta mejor. El de geometría queda de respaldo, igual que el del árbol: si una descarga falla, el juego no se queda sin cobertura, y la cobertura no es decoración —es de lo que el jugador se esconde (19C.6)
- [ ] **22.8 Las fachadas porteñas:** una cuadra tipo que se repita bien, no 16 a mano *(era 12R.10)*
- [ ] **22.9 Las direcciones reales** en los portales, no sólo en los carteles de esquina
- [ ] **22.10 El abandono:** vallas, escombros, bolsas, grafiti. Es además lo que cierra las bocacalles de la 21.5 *(era 12R.9)*
- [ ] **22.11 Los efectos:** fogonazo, impacto, sangre *(era 20.10)*
- [ ] **22.12 Medir:** todos los modelos juntos, 12 MB de techo *(era 20.12 y 12R.16)*
- [ ] **22.13 La atribución completa** en `ASSET_AUDIT.md` *(era 20.13)*

---

## FASE 23 — El ritmo

Los números que **sólo se pueden ajustar jugando en el teléfono**. Cada tarea
es una pregunta, y la respuesta es un número.

- [ ] **23.1 El caudal de la cuadra:** *¿se puede remontar si aflojás?* Hoy entra uno cada **2,0 s**
- [ ] **23.2 Cuántos por cuadra:** *¿la cuadra se termina o se hace larga?* Hoy **8 a 12**
- [ ] **23.3 La velocidad del que persigue:** *¿alcanza el hueco para darse vuelta y disparar?* Hoy **3,6** contra 6,0
- [ ] **23.4 La cadencia del arma:** *¿dudás antes de pararte?* Hoy **0,4 s** *(era 17.9)*
- [ ] **23.5 La emboscada:** *¿asusta o es injusta?* Hoy dos tercios salen a 9-20 m *(era 19C.6)*
- [ ] **23.6 El joystick a la derecha:** *¿cae bajo el pulgar sin mover la mano?* *(era 16.7)*
- [ ] **23.7 La brújula:** *¿se lee sin mirarla, corriendo?* *(era 18.14)*
- [ ] **23.8 La puerta desde lejos:** *¿se ve cerrada a 50 m?* *(era 19A.3)*
- [ ] **23.9 El cartel de la esclusa:** *¿se entiende sin leerlo dos veces?* *(era 19A.4)*
- [ ] **23.10 Las tres cartas:** *¿se leen y se eligen con un pulgar?* *(era 19B.5)*
- [ ] **23.11 El zombi que tira botellas.** Lento, 2 o 3 por cuadra, que se distinga de lejos y que la botella se pueda esquivar *(era 19D.4)*
- [ ] **23.12 El mazo con 15 controles.** Hay 15 cartas y 15 controles: en el 13 se queda sin cartas. Mi propuesta: las cartas que son números se pueden repetir; las que suman proyectiles, nunca *(era 19D.5)*

---

## FASE 24 — Terminar las cartas

Las cartas **funcionan y se juegan**: 15 cartas, 3 por control, iconos y
pantalla. Lo que falta es la mitad caprichosa, y está frenada a propósito.

- [ ] **24.0 Tiro doble son DOS PISTOLAS en paralelo** (D-55, lo pidió Gus el 29/11). Hoy el código abre **todos** los carriles en abanico, así que *tiro doble* dispara uno derecho y uno a 12° — y eso está mal. Hay que separar dos ejes que hoy son un solo número: **carriles paralelos** (tiro doble: balas rectas separadas por el ancho de los hombros) y **carriles en ángulo** (diagonales). El tiro del medio sale siempre y va derecho (D-36). Y de paso arregla lo que la 17.3 ter dejó medido: con cantidad par, el abanico quedaba cargado a la derecha. **Esta va primera de la fase**, porque las demás cartas se apoyan en cómo salen los proyectiles
- [ ] **24.0 bis La segunda pistola en la mano.** Si *tiro doble* es una pistola más, se tiene que **ver**: es una carta que se nota sin leer un número
- [ ] **24.1 Proyectiles que viajan.** Sin balas que sean objetos no hay rebote, rebote de pared ni Muerte Nova *(era 19B.10)*
- [ ] **24.2 El presupuesto de proyectiles:** 20 por segundo en el peor caso. Reserva de objetos que no crezca, medida y no estimada *(era 19B.10)*
- [ ] **24.3 Críticos:** probabilidad y multiplicador *(era 19B.3)*
- [ ] **24.4 Robo de vida** para *Sed de sangre* *(era 19B.13)*
- [ ] **24.5 ¿*Sanar* se puede repetir?** Hoy hay una sola cura en toda la partida y nadie lo decidió. Se decide jugando *(era 19B.14)*

---

## FASE 25 — Interfaz y audio

- [ ] **25.1 Menú principal:** jugar, ajustes, créditos *(era 10)*
- [ ] **25.2 Ajustes:** sensibilidad, calidad, volumen, zurdo o diestro *(era 10)*
- [ ] **25.3 La pausa completa:** ver las cartas que llevás, abandonar la partida
- [ ] **25.4 Primera vez:** tres carteles en la calle que expliquen que frenar es disparar, la brújula y la esclusa
- [ ] **25.5 El HUD, repaso final** *(era 12R.15)*
- [ ] **25.6 Disparo, impacto y gruñido.** El evento de ruido ya existe y no lo escucha nadie *(era 11)*
- [ ] **25.7 La puerta:** el motor y la chapa. Es el premio de cada cuadra y hoy es muda
- [ ] **25.8 El ambiente de la calle**, que baje cuando hay zombis cerca
- [ ] **25.9 Que el audio arranque con el primer toque**, que es lo único que el navegador permite

---

## FASE 26 — Que corra bien en un teléfono

- [ ] **26.1 Fijar el presupuesto** midiendo el peor caso: bocacalle llena, 22 zombis y una ráfaga de 8
- [ ] **26.2 Llamadas de dibujo:** hoy 231 al aparecer y 277 en la bocacalle
- [ ] **26.3 Memoria**, medida en los 1.600 m y no en tres cuadras
- [ ] **26.4 30 cuadros estables** en un teléfono de gama media
- [ ] **26.5 Descarga total:** 25 MB de techo, 12 de modelos

---

## FASE 27 — Publicar la demo

- [ ] **27.1** Build de producción verificado con `npm run verificar`
- [ ] **27.2** Que abra desde un link en un teléfono que nunca la abrió
- [ ] **27.3** Créditos con la atribución completa
- [ ] **27.4** Que alguien que no sea Gus la juegue sin que nadie le explique nada

---

## 🧊 Lo que se deja para después, y está decidido

No está olvidado: está postergado a propósito.

| Qué | Por qué espera |
|---|---|
| Texturas de alta resolución y materiales ricos | El estilo es mate y low-poly a propósito (D-33) |
| Las 8 cartas de Mago y los estados (fuego, hielo, veneno, rayo) | Son para un personaje que todavía no existe |
| Rescatar amigos, segundo personaje, mapa grande | Es la ampliación: no se toca hasta publicar la demo *(era 15)* |
| Explosiones y autos que salen volando | Con la puerta corrediza no explota nada |
| Mini-jefes (los esqueletos) | Hay modelos reservados, pero no hay pelea que los justifique *(era 20.6)* |
| Objetos en el piso, inventario, munición | Borrados a propósito en la poda. **No vuelven** |

---

## Lo que decide Gus

| Qué | Para qué tarea |
|---|---|
| Cómo entra el último zombi de la cuadra: por detrás y lejos, o puesto en la calle desde el principio | 21.1 |
| Cuál es el arma de Gus, entre 11 modelos | 22.5 |
| Los números del ritmo, jugando | 23.1 a 23.10 |
| Si el mazo permite repetir cartas de número | 23.12 |
| Si *Sanar* se puede repetir | 24.5 |

---

## Cómo se trabaja

1. **Una tarea por vez.** No se empieza la siguiente hasta que la anterior se probó.
2. **Cada bug se reproduce con una prueba antes de arreglarlo, y la prueba se ve fallar.** Regla del 28/11, completada el 29/11: cuatro bugs que rompían la partida convivieron con 605 pruebas en verde, y después una prueba mía pasó sin mover a Gus un centímetro. **Una prueba verde no dice nada si nunca estuvo roja.**
3. **Las pruebas recorren el camino del jugador**, no sólo las piezas.
4. **Lo que se borra, se borra.** Si hay que volver, está en Git.
5. **Consola sin un solo error.**
6. **`npm test` y `npm run test:e2e` en verde.** Ninguna roja.
7. **Lo visual se mira primero en el banco** (`estilo.html`).
8. **Captura antes y después**, con `node tools/captura.mjs`.
9. **Nada del código referencia `_assets/`** (D-33).
10. **Se sube y se prueba en el celular.** Nada se informa como terminado sin eso.
11. **Un commit por tarea.**

---

## Comandos

```bash
npm install          # la primera vez
npm run dev          # http://localhost:5173
npm run dev:lan      # para abrirlo desde el celular
npm test             # pruebas unitarias
npm run test:e2e     # pruebas en navegador real
npm run build        # compilar
npm run verificar    # revisar el build de producción
```
