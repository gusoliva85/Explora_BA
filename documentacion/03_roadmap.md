# Documento 03 — Plan de trabajo

**Proyecto:** Explorar BA — supervivencia zombi en Buenos Aires para navegador móvil
**Actualizado:** 28 de noviembre de 2026

---

## Cómo se lee este documento

| | |
|---|---|
| **Este documento (03)** | **Qué hay que hacer y en qué orden.** Nada más. Si una tarea necesita media página de explicación, la explicación va a otro documento |
| [`05_decisiones.md`](05_decisiones.md) | **Por qué** el juego es así. Una sección por decisión (D-01 a D-54) |
| [`04_bitacora.md`](04_bitacora.md) | **Qué pasó** haciendo cada tarea: lo que salió mal, lo que se midió, lo que se aprendió |
| [`02_documento_mejorado.md`](02_documento_mejorado.md) | El diseño del juego |

> 🔄 **Reescrito entero el 28/11/2026.** Venía creciendo pegado: 146 KB con el
> plan y los porqués mezclados, fases numeradas fuera de orden, y tareas
> repartidas en sitios donde nadie las iba a encontrar. Gus: *"está muy
> desacomodado, no sé si está bien o está mal, y ni siquiera entiendo la
> prioridad"*. Tenía razón.
>
> **Qué cambió:** las fases pasan a ser **A a G, en el orden en que se hacen**,
> y cada una tiene una pregunta que contesta. Los porqués se mudaron al
> documento 05. Y lo que se mira más adelante está dicho con esas palabras,
> para que no parezca olvidado.
>
> **Los números viejos (16, 17, 19B, 19C…) siguen existiendo** y no se
> renombran: están citados en cientos de comentarios del código y en la
> bitácora. Son identificadores de tareas ya hechas, no el orden del plan.

---

## 1. Dónde estamos, sin maquillaje

**Se puede jugar de punta a punta, y se rompe en el camino.** Eso es lo que hay
hoy, y es lo que decide todo el orden de abajo.

**Lo que funciona:**

- Gus corre por las dieciséis cuadras reales de Boedo, 1.600 m, con la ruta
  pintada en el piso y la brújula marcando el control.
- Los zombis lo ven, lo oyen, lo persiguen esquivando obstáculos y apuran la
  marcha al detectarlo. Entran de a uno cada 2 s.
- El combate es automático: frenás y dispara solo. No hay un botón en pantalla.
- Al abrirse una esclusa aparecen tres cartas y la que elegís cambia el arma
  desde el tiro siguiente.
- El récord sobrevive a cerrar la pestaña. 549 pruebas unitarias y 56 en
  navegador, todas en verde.

**Lo que está roto, y lo encontró Gus jugando el 28/11:**

| | Síntoma | Estado |
|---|---|---|
| 🔴 | **La puerta del control no abre nunca.** Dice "quedan 6" y no hay nadie | **Causa encontrada y medida.** Tarea A.1 |
| 🔴 | **Gus salta a otra posición** al llegar al control | Hay que reproducirlo. Tarea A.2 |
| 🔴 | **Hay bocacalles abiertas**: te salís del recorrido y el juego se rompe | Tarea A.3 |
| 🟡 | **Las balas salen del medio del cuerpo**, no del arma | **Confirmado leyendo el código.** Tarea A.4 |

**Y lo que no está roto pero tampoco está:** el arte. Gus, los zombis, los
autos y las casas son geometría provisoria hecha con cajas. No es un bug, es
una fase que no empezó: la **B**.

**La lección de este repaso, y queda escrita porque es la que ordena el
plan:** las cuatro cosas que Gus encontró en una partida son cosas que **ninguna
prueba miraba**. Había 605 pruebas y ni una llegaba a una puerta a ver si
abría. Se probaba cada pieza por separado y nunca el camino completo.

---

## 2. El orden de las fases

| | Fase | La pregunta que contesta | Estado |
|---|---|---|---|
| 🔵 | **A — Que se pueda terminar** | *¿Se puede ir de Independencia a Billinghurst sin que se rompa?* | **ACÁ ESTAMOS** |
| ⬜ | **B — Que se vea que es Boedo** | *¿Se reconoce a Gus, a un zombi y al barrio?* | Lo mínimo arranca después de A |
| ⬜ | **C — Que se sienta bien** | *¿Da ganas de volver a jugarlo?* | Se ajusta con el teléfono en la mano |
| ⬜ | **D — Terminar las cartas** | *¿La progresión se descontrola como tiene que descontrolarse?* | **Congelada a propósito** (ver §6) |
| ⬜ | **E — Interfaz y audio** | *¿Se entiende sin que nadie lo explique?* | Después de C |
| ⬜ | **F — Que corra en un teléfono** | *¿Aguanta el peor caso a 30 cuadros?* | Al final, midiendo |
| ⬜ | **G — Publicar la demo** | *¿Lo puede abrir alguien que no seas vos?* | El cierre |

**Por qué este orden y no otro.** Arreglar lo que rompe el juego es lo único
que no se puede postergar: cada cosa que se construya encima de una puerta que
no abre hay que probarla con la puerta que no abre. Lo visual va segundo porque
Gus lo pidió —*"algo visual ya, aunque sea poco"*— y porque ver a Gus en vez de
una caja cambia cómo se juzga todo lo demás. El ajuste fino va después de que
haya algo estable para ajustar.

---

## 🔵 3. FASE A — Que el juego se pueda terminar

**Objetivo:** que se pueda ir de Av. Independencia 3250 a Billinghurst 250, los
quince controles, sin que nada se trabe, sin salirse del mapa y sin que Gus
aparezca en un lugar donde no estaba.

**Regla de la fase, y es nueva:** **cada bug se reproduce con una prueba antes
de tocar una línea de código.** No porque sea elegante: porque los cuatro que
Gus encontró llevaban días ahí y ninguna de las 605 pruebas los veía.

### A.1 🔴 La puerta que no abre

**El síntoma.** Llegás al portón, el cartel dice que quedan seis, la cuadra
está vacía y la puerta no abre nunca. La partida se termina ahí.

**La causa, medida el 28/11** (no es una hipótesis: la prueba la reproduce).
Dos reglas que funcionan solas se contradicen cuando se juntan:

1. **La esclusa** (D-37) te pide matar a todos los del tramo, y el tramo es la
   cuadra que **acabás de recorrer**: cuando llegás a la puerta, está a tus
   espaldas.
2. **La emboscada** (19C.6) dice que un zombi *nunca* aparece a tus espaldas,
   porque la cámara es cenital y va detrás de Gus: lo que queda atrás no está
   lejos en pantalla, está **fuera** de la pantalla.

Así que los que faltan sólo podrían aparecer adelante, y adelante es la cuadra
siguiente, que es de otro tramo. **No pueden entrar, y la puerta los espera.**

Y hay un segundo efecto, que salió de la misma medición: el caudal nuevo (D-51)
es **uno solo para todo el mapa**, así que los zombis de la cuadra de adelante
—los que están **del otro lado de una puerta cerrada**— se consumen el turno de
entrada de los que el jugador necesita matar.

**Qué hay que hacer:**

- [ ] **A.1.1** El caudal se reparte por tramo, y **el tramo que te está
      frenando tiene prioridad**. Un zombi al que no podés llegar no puede
      quedarse con el turno de uno al que sí.
- [ ] **A.1.2** Decidir cómo entra el que falta cuando el jugador está contra
      la puerta. Tres caminos, y hay que elegir uno mirándolo:
      **(a)** que entre por detrás pero **lejos** (25-40 m), para que se lo vea
      venir en vez de aparecer encima;
      **(b)** que la cámara se corra hacia atrás cuando la puerta frena, y
      entonces "atrás" vuelva a ser pantalla;
      **(c)** que los últimos del tramo no sean emboscada: que estén puestos en
      la calle desde el principio, visibles.
      *Mi voto es (a) con (c) de respaldo: (b) toca la cámara, que es la
      referencia de escala de todo el arte (D-39).*
- [ ] **A.1.3** Una **válvula de último recurso**: si un tramo pasa más de X
      segundos sin poder encender a nadie y la puerta está cerrada, el zombi
      entra donde sea. Un juego que no se puede terminar es peor que un zombi
      que aparece raro.
- [ ] **A.1.4** La prueba que faltaba: **para cada uno de los quince
      controles**, poner a Gus en la puerta, matar todo lo que aparezca y
      verificar que abre. Es la prueba que tendría que haber existido desde la
      19A.

### A.2 🔴 Gus salta a otra posición

**El síntoma, en palabras de Gus:** *"cuando llego al punto, el personaje salta
a una posición X"*.

- [ ] **A.2.1** Reproducirlo con una medición: caminar los quince controles
      registrando la posición **cuadro a cuadro**, y marcar todo cuadro donde
      Gus se mueva más de lo que puede correr en ese tiempo.
- [ ] **A.2.2** Arreglarlo. Los tres sospechosos, por orden: el punto de
      reaparición del control (que está ocho metros pasando la puerta), el
      reencuadre de la cámara al cambiar de calle, y la ventana de mundo que
      suelta y construye cuadras al cruzar.
- [ ] **A.2.3** Que la prueba de A.2.1 quede para siempre. Un teletransporte
      es invisible en una captura y obvio jugando.

### A.3 🔴 Las bocacalles abiertas

**El síntoma.** Hay cruces por los que te podés ir del recorrido. Afuera no hay
mundo construido, así que el juego se rompe.

- [ ] **A.3.1** Auditar las **diecisiete esquinas**: cada una tiene hasta tres
      salidas que no son la ruta, y cada una tiene que estar cerrada con algo
      que se vea y que frene.
- [ ] **A.3.2** Una **contención dura** detrás de lo que se ve: un límite que
      no deje salir del corredor ni aprovechando un hueco entre dos props. Y
      que sea tapia, valla o escombro —nunca una pared invisible—, porque un
      jugador que choca con nada cree que el juego está roto, y tiene razón.
- [ ] **A.3.3** La prueba: empujar a Gus contra **cada** bocacalle que no es
      ruta durante unos segundos y verificar que sigue adentro del corredor.
- [ ] **A.3.4** Y una red por si todo lo anterior falla: si Gus termina fuera
      del corredor, volverlo a la calle en vez de dejarlo caer. Con un aviso en
      el diagnóstico, porque es un síntoma y no una solución.

### A.4 🟡 Las balas salen del cuerpo

**Confirmado leyendo el código**, no hace falta reproducirlo: el trazado y el
fogonazo se dibujan desde la posición del jugador, a 1,20 m de altura. O sea
desde el pecho, en el eje del cuerpo. El arma está en la mano derecha, unos
35 cm al costado y más adelante.

- [ ] **A.4.1** Que el trazado y el fogonazo salgan del **ancla del arma**, que
      ya existe en la mano de Gus y ya se mueve con la animación.
- [ ] **A.4.2** Decidir, y escribirlo: **el rayo que hace el daño sigue saliendo
      del centro del cuerpo** (D-36: el tiro apuntado no falla). Si saliera del
      caño, un zombi pegado al hombro izquierdo podría quedar tapado por el
      propio cuerpo de Gus. Lo que se ve y lo que daña pueden no coincidir, y
      acá conviene que no coincidan — pero tiene que estar decidido, no ser un
      accidente.
- [ ] **A.4.3** Prueba: comparar el origen del trazado con la posición del
      ancla del arma, en el juego corriendo.

### A.5 La prueba que faltaba: la partida entera

- [ ] **A.5.1** Una prueba que **juega los 1.600 metros**: avanza, limpia cada
      cuadra, cruza los quince controles y llega a lo de Sergio. Si algo traba
      la partida, falla ahí y no en el teléfono de Gus.
- [ ] **A.5.2** Que corra en el navegador de verdad y que reporte cuánto tardó.
      Ese número es el presupuesto de duración de la demo.

### Criterio de salida de la Fase A

- [ ] Las quince puertas abren limpiando su cuadra, verificado con una prueba
- [ ] Gus nunca cambia de posición sin que el jugador lo haya movido
- [ ] No hay forma de salir del corredor, y lo que frena se ve
- [ ] Los tiros salen del arma
- [ ] **Una prueba recorre los 1.600 m y llega**
- [ ] Gus lo juega en el teléfono de punta a punta y no encuentra nada que lo trabe

---

## ⬜ 4. FASE B — Que se vea que es Boedo

**Objetivo:** que Gus se reconozca como Gus, que un zombi se vea como un zombi
y que la calle se vea como Boedo. **Lo mínimo primero**, porque Gus lo pidió
así: *"algo visual ya, aunque sea poco"*.

**La regla que manda sobre todo lo demás** (D-39): la escala. Una puerta mide
2,10 m y todo se mide contra eso. Un modelo que no respeta la escala no entra,
por lindo que sea.

**Y la otra regla** (D-33): `_assets/` es **fuente, no destino**. Nada del
juego la menciona. Lo que se usa se copia a `public/modelos/` y se anota en
`documentacion/visual/ASSET_AUDIT.md` con su licencia.

### B.0 Lo que hay que tener antes de tocar un modelo

- [ ] **B.0.1 El adelgazador** (`tools/adelgazar-glb.mjs`): tira las texturas
      que el estilo mate no usa, baja la que queda y reescribe el `.glb`. Es lo
      que decide si los modelos entran en el presupuesto de descarga. *Ya está
      medido que no hace falta Blender.*
- [ ] **B.0.2** Una prueba que falle si alguna ruta del **juego** menciona
      `_assets/` (las herramientas de medición sí pueden).

### B.1 Gus (lo primero que se ve)

- [ ] **B.1.1** Buscar cuerpo y cara en Universal Base Characters (CC0) contra
      la foto de `documentacion/personajes/Gus.jpeg`: campera de cuero negro
      (D-24).
- [ ] **B.1.2** Las animaciones mínimas: **quieto apuntando, correr, disparar,
      morir**. Universal Animation Library contra KayKit: decide la escala, y
      hay que verlo en pantalla al lado de una puerta antes de elegir.
- [ ] **B.1.3** Medir a Gus en píxeles en el teléfono, antes y después. Si se
      reconoce peor que la caja actual, no entra.

### B.2 El zombi

- [ ] **B.2.1** El zombi estándar (`skeleton-zombie-mobile.glb`), que **trae
      sus seis animaciones**: caminar, correr, golpear, morder, trastabillar y
      morir.
- [ ] **B.2.2** Que las tres variantes de ropa sigan existiendo: con dieciséis
      en pantalla, tres variantes agrupan de a cuatro y no rompen el lote.
- [ ] **B.2.3** El zombi que arroja cosas necesita verse distinto **antes** de
      existir (ver C.3): si no se distingue de lejos, es injusto.

### B.3 La calle argentina

- [ ] **B.3.1** Las fachadas: planta baja con profundidad, persiana, reja y
      zaguán. El kit ya existe; lo que falta es **la cuadra tipo que se repita
      bien**, no dieciséis hechas a mano.
- [ ] **B.3.2** Las direcciones reales en los portales: los números que dio Gus
      caen en cuadras concretas y hoy sólo están en los carteles de esquina.
- [ ] **B.3.3** El abandono: vallas, escombros, bolsas, grafiti. Y hace doble
      trabajo, porque es **lo que cierra las bocacalles** de A.3.
- [ ] **B.3.4** Los autos (Realistic Car Pack, CC0, con taxi). Son el 90 % de
      la cobertura que usa el combate y lo que tapa las emboscadas.

### Criterio de salida de la Fase B

- [ ] Gus puesto al lado del Gus de hoy se reconoce como el mismo personaje
- [ ] Un zombi se ve venir y se distingue de un prop
- [ ] La cuadra se lee como Boedo y no como un pasillo gris
- [ ] Nada flota ni se hunde: todo medido contra la puerta de 2,10 m
- [ ] Todos los modelos juntos entran en **12 MB**, medido y no estimado
- [ ] `ASSET_AUDIT.md` tiene la licencia de cada cosa que entró

---

## ⬜ 5. FASE C — Que se sienta bien

**Objetivo:** los números que sólo se pueden ajustar **jugando en el teléfono**,
más las dos cosas de jugabilidad que quedaron pendientes.

**Esta fase no se puede hacer sin Gus.** Son preguntas, no tareas: cada una se
contesta jugando y la respuesta es un número.

### C.1 Las perillas, por orden de importancia

| | Qué se ajusta | La pregunta concreta | Hoy |
|---|---|---|---|
| 1 | **El caudal de la cuadra** | *¿Se puede remontar si aflojás, o se te junta todo?* | uno cada **2,0 s** |
| 2 | **Cuántos por cuadra** | *¿La cuadra se termina, o se hace larga?* | **8 a 12** |
| 3 | **La velocidad del que persigue** | *¿Alcanza el hueco para darse vuelta y disparar?* | **3,6** contra 6,0 |
| 4 | **La cadencia del arma** | *¿Dudás antes de pararte?* Si nunca dudás es muy rápida; si nunca te parás, muy lenta | **0,4 s** |
| 5 | **La emboscada** | *¿Asusta, o es injusta?* | dos tercios, a 9-20 m |
| 6 | **De dónde aparecen** | *¿Se nota que aparecen, o se nota que llegan?* | esperan a no estar a la vista |

### C.2 Lo que hay que mirar en pantalla, no en números

- [ ] **C.2.1** El joystick a la derecha: *¿cae bajo el pulgar sin recolocar la
      mano?*
- [ ] **C.2.2** La brújula: *¿se lee **sin mirarla**, corriendo?*
- [ ] **C.2.3** La puerta desde lejos: *¿se ve cerrada a cincuenta metros, o te
      enterás al chocarla?*
- [ ] **C.2.4** El cartel de la esclusa: *¿se entiende sin leerlo dos veces?*
- [ ] **C.2.5** Las tres cartas: *¿se leen y se eligen con un pulgar?*

### C.3 El zombi que arroja cosas (D-54)

Lo pidió Gus el 28/11, y es el primer enemigo con una decisión distinta: hoy
todos te buscan y te muerden, así que la única pregunta es *dónde me paro*. Uno
que tira botellas desde lejos cambia la pregunta, porque **quedarte quieto para
disparar al que viene te deja quieto para el que tira**.

- [ ] **C.3.1** La variante: más lento que el normal, dos o tres por cuadra, y
      **que se distinga de lejos** (depende de B.2.3).
- [ ] **C.3.2** La botella: vuela, **tarda**, y se puede esquivar. Si llega sin
      que el jugador pueda hacer nada, es un impuesto y no una amenaza.
- [ ] **C.3.3** El daño y el alcance, ajustados jugando.
- [ ] **C.3.4** Es el primer proyectil que viaja en el juego, así que **se hace
      con la reserva de objetos** que la fase F necesita de todas formas.

### C.4 El mazo con quince controles (19D.5)

Lo reabrió D-50: hay **quince controles y quince cartas**, así que la regla de
no repetir se queda sin cartas en el control trece.

- [ ] **C.4.1** Decidir. Mi propuesta: **las cartas que son números se pueden
      repetir una vez agotado el mazo; las que suman proyectiles, nunca.** Así
      el techo de 8 proyectiles (D-45) queda intacto —es lo que sostiene el
      presupuesto de memoria— y las últimas manos siguen siendo tres cartas.

---

## ⬜ 6. FASE D — Terminar las cartas · **congelada a propósito**

**Las cartas funcionan y se juegan.** Quince cartas, tres por control, el
sorteo con forma, los iconos y la pantalla. Lo que falta es **la mitad caprichosa**,
y está congelada por decisión del 28/11: primero que el juego se pueda
terminar.

**Lo que falta, cuando se retome:**

- [ ] **D.1 Proyectiles que viajan.** Hoy los carriles extra son rayos
      instantáneos en su ángulo: salen en una dirección y pueden errar, que es
      lo que importa de D-36. Pero sin objetos en el aire no hay **rebote,
      rebote de pared ni Muerte Nova**: las tres cartas que necesitan que la
      bala sea una cosa.
- [ ] **D.2 El presupuesto de proyectiles** (D-45): ocho por ráfaga, hasta 32
      impactos con rebote, más 8 por muerte con Muerte Nova, a 2,5 ráfagas por
      segundo. Del orden de **20 proyectiles nuevos por segundo**. Hace falta
      una reserva de objetos que no crezca y un tope duro, **medido con
      `tools/medir-memoria.mjs` en el peor caso**.
- [ ] **D.3 Críticos:** probabilidad y multiplicador. Base 0 %, y las cartas lo
      suben. Es barato y queda esperando a D.1 para que valga.
- [ ] **D.4 Robo de vida** para *Sed de sangre*: 1,5 % de la vida base del
      enemigo al matarlo.
- [ ] **D.5 ¿*Sanar* se puede repetir?** (D-48 bis). Hoy hay **una sola cura en
      toda la partida** y nadie lo decidió: salió de tres decisiones separadas.
      Se decide jugando.

---

## ⬜ 7. FASE E — Interfaz y audio

### E.1 Interfaz

- [ ] **E.1.1** Menú principal de verdad: jugar, ajustes, créditos.
- [ ] **E.1.2** Ajustes: sensibilidad, calidad, volumen, y **zurdo o diestro**.
- [ ] **E.1.3** La pantalla de pausa con lo que falta: ver las cartas que
      llevás, y abandonar la partida.
- [ ] **E.1.4** Primera vez: tres carteles que expliquen *frenar es disparar*,
      la brújula y la esclusa. Sin tutorial, con carteles en la calle.

### E.2 Audio

- [ ] **E.2.1** El disparo, el impacto y el gruñido. El evento de ruido del
      mundo **ya existe y no lo escucha nadie**: lo estaba esperando esta fase.
- [ ] **E.2.2** La puerta: el motor, la chapa, y el momento en que abre. Es el
      premio de cada cuadra y hoy es silencioso.
- [ ] **E.2.3** El ambiente de la calle, y que **baje cuando hay zombis cerca**.
- [ ] **E.2.4** Que todo arranque con el primer toque, que es lo único que los
      navegadores permiten.

---

## ⬜ 8. FASE F — Que corra en un teléfono

- [ ] **F.1** Fijar el presupuesto midiendo el peor caso: una bocacalle con
      todo puesto, veintidós zombis y una ráfaga de ocho proyectiles.
- [ ] **F.2** Llamadas de dibujo: hoy son 231 al aparecer y 277 en la
      bocacalle. El techo se fija acá.
- [ ] **F.3** Memoria: la ventana de cuadras ya existe. Medirla con
      `tools/medir-memoria.mjs` en los 1.600 m, no en tres cuadras.
- [ ] **F.4** 30 cuadros estables en un teléfono de gama media, con el
      diagnóstico apagado.
- [ ] **F.5** Descarga total: **25 MB** como techo, de los cuales 12 son
      modelos.

---

## ⬜ 9. FASE G — Publicar la demo

- [ ] **G.1** Build de producción verificado con `npm run verificar`.
- [ ] **G.2** Que abra en un teléfono que nunca la abrió, desde un link.
- [ ] **G.3** Pantalla de créditos con la atribución completa de
      `ASSET_AUDIT.md`.
- [ ] **G.4** Que alguien que no sea Gus la juegue sin que nadie le explique
      nada, y mirarlo.

---

## 🧊 10. Lo que se mira más adelante, y está dicho

Esto **no está olvidado**: está postergado a propósito, y acá queda por escrito
para no volver a discutirlo cada vez.

| Qué | Por qué espera |
|---|---|
| **Texturas de alta resolución, PBR, materiales ricos** | El estilo es mate y low-poly a propósito (D-33). Una textura de 2K en una pared plana pesa y no se ve |
| **Las ocho cartas de Mago** | Son para un personaje que no existe todavía. Entran cuando entre el segundo amigo rescatado |
| **Estados sobre el zombi** (fuego, hielo, veneno, rayo) | Sólo sirven con un Mago en el equipo. Van con lo de arriba |
| **Rescatar amigos, segundo personaje, mapa grande** | Es la ampliación, y no se toca hasta que la demo esté publicada |
| **Explosiones y vehículos que salen volando** | Con la puerta corrediza no explota nada. Vuelve si algo lo necesita |
| **Mini-jefes (los esqueletos)** | Hay modelos CC0 reservados, pero el juego todavía no tiene una pelea que los justifique |
| **Objetos en el piso, inventario, munición** | **Borrados a propósito** en la poda. No vuelven |

---

## 11. Lo que decide Gus

Lo que yo no puedo cerrar solo, y la tarea donde hace falta.

| Qué | Para qué | Qué necesito |
|---|---|---|
| **Cómo entra el último zombi del tramo** | A.1.2 | Elegir entre las tres opciones. Te las muestro jugando |
| **Cuál es el arma de Gus** | B.1 | Te muestro los once modelos renderizados y elegís |
| **Las seis perillas del ritmo** | C.1 | Jugarlo en el teléfono y decirme qué se siente mal |
| **Si *Sanar* se puede repetir** | D.5 | Jugarlo con el daño permanente encima |
| **Si el mazo permite repetir cartas de número** | C.4 | Mi propuesta está escrita; falta tu sí o tu no |

---

## 12. Lo que ya está hecho

Los números viejos se conservan porque el código y la bitácora los citan.

| | Qué fue | Dónde está |
|---|---|---|
| ✅ | **Fases 0 a 9** — el juego entero: mundo, jugador, cámara, zombis, combate, misión, HUD, guardado | Se juega |
| ❌ | **Fase 12** — arte original | **Descartada.** El arte se rehace desde cero |
| ✅ | **Fase 12R (8 de 17)** — banco visual y paleta medida, cámara y encuadre, sol y atmósfera, suelo, fachadas, cartelería, árboles, mobiliario | Lo que queda se reparte entre B.3 y E |
| ✅ | **Fase 16** — la poda: se fueron los ítems, la munición, el cuchillo, la bazooka, caminar y los seis botones | Ocho tareas |
| ✅ | **Fase 17** — el combate automático: frenás y dispara solo. Cero botones de acción | Falta la cadencia (C.1) |
| ✅ | **Fase 18** — el recorrido real: dieciséis cuadras de Boedo con nombres de OpenStreetMap, ruta pintada, brújula, carteles, la casa de Sergio y la ciudad por tramos | Falta A.3 |
| ✅ | **Fase 19A** — la esclusa: la puerta que no abre hasta limpiar el tramo y se cierra a tus espaldas | **Tiene el bug A.1** |
| ✅ | **Fase 19B** — las cartas: catálogo de 23, el sorteo con forma, 23 iconos, la pantalla, la fila del HUD, la curación y perderlo todo al morir | Lo que falta es la fase D |
| ✅ | **Fase 19C** — las doce cosas que pidió Gus el 21/11 y los cuatro bugs que trababan la partida | Cerrada |
| ✅ | **Fase 19D (3 de 5)** — el caudal, la separación de emboscadas, los zombis más lentos y el tramo de una cuadra | 19D.4 → C.3, 19D.5 → C.4 |

---

## 13. Cómo se trabaja

1. **Una tarea por vez.** No se empieza la siguiente hasta que la anterior se
   probó.
2. **Cada bug se reproduce con una prueba antes de arreglarlo.** Es la regla
   nueva del 28/11, y existe porque cuatro bugs que rompían el juego
   convivieron con 605 pruebas en verde.
3. **Las pruebas recorren el camino del jugador**, no sólo las piezas. Una
   prueba que verifica que la esclusa cuenta bien no verifica que la puerta
   abra.
4. **Lo que se borra, se borra.** No se comenta, no se deja detrás de un
   `if (false)`, no se renombra a `_viejo`. Si hay que volver, está en Git.
5. **Consola sin un solo error.**
6. **`npm test` y `npm run test:e2e` en verde.** Una prueba de algo que ya no
   existe no se arregla: se borra. Lo que no se negocia es que no quede
   ninguna roja.
7. **Lo visual se mira primero en el banco** (`estilo.html`), contra la
   referencia, antes de enchufarlo al juego.
8. **Captura antes y después**, con `node tools/captura.mjs`.
9. **Nada del código referencia `_assets/`** (D-33).
10. **Se sube y se prueba en el celular.** Nada se informa como terminado sin
    eso.
11. **Un commit por tarea**, diciendo qué se reemplazó y si se movió alguna
    caja de colisión.

---

## 14. Comandos

```bash
npm install          # la primera vez
npm run dev          # http://localhost:5173
npm run dev:lan      # para abrirlo desde el celular, con la IP de la PC
npm test             # pruebas unitarias (rápidas, correr siempre)
npm run test:e2e     # pruebas en navegador real
npm run test:all     # todas
npm run build        # compilar a dist/
npm run preview      # servir dist/ para probar la versión final
npm run verificar    # revisar el build de producción
```
