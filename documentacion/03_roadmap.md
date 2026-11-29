# Documento 03 — Plan de trabajo

**Proyecto:** Explorar BA — supervivencia zombi en Buenos Aires para navegador móvil
**Actualizado:** 22 de noviembre de 2026

> 📖 **El porqué de cada cosa está en [`04_bitacora.md`](04_bitacora.md).**
> Este documento es sólo el plan: qué está hecho, qué falta y qué sigue.
> Si algo necesita una explicación larga, va a la bitácora, no acá.

> ⚠️ **El 7 de noviembre el juego cambió de forma.** Se van los ítems, la
> bazooka, el cuchillo, la munición, caminar y **todos** los botones de
> acción; el combate pasa a ser automático; el recorrido pasa a ser el real
> de Buenos Aires en cuadrícula; **cada control es una esclusa del ejército que
> no abre hasta que no quede un zombi vivo en el tramo, y que se cierra a tus
> espaldas**; la progresión se mueve a
> cartas en los controles; y la meta es la casa de Sergio, el amigo al que
> Gus va a buscar.
> Está todo en [**el cambio del 7 de noviembre**](#-el-cambio-del-7-de-noviembre),
> y lo ejecutan las **fases 16 a 20**. **La 12R queda en pausa** hasta que
> las reglas nuevas estén en pie: no tiene sentido modelar la mano que
> sostiene un cuchillo que se está borrando.

---

## ▶️ La tarea que sigue

### ⛔ **El juego está completo de punta a punta. Lo que falta es jugarlo.**

De Av. Independencia 3250 a Billinghurst 250. Dieciséis cuadras, 1.600 m,
siete esclusas, y Gus pelea solo. **Las fases 16, 17, 18 y la 19A están
hechas en código, y el 21/11 Gus lo jugó y pidió cinco cosas** (19B.0 a
19B.3): sacar el botón, el HUD en una línea, que el arma se vea desde
arriba, y —la grande— **muchos más zombis y que apuren la marcha al
verte**. Las cinco están hechas.

**Lo que no se puede hacer sin un teléfono en la mano**, por orden:

| Qué | De qué fase | La pregunta concreta |
|---|---|---|
| **El ritmo de la horda** | 19C.1 | 16-22 por tramo, y el que persigue corre a **4,4** contra 6,0 (bajó de 5,2 el 22/11). ¿Alcanza el hueco para darse vuelta y disparar? |
| **La emboscada** | 19C.6 | Dos tercios salen de atrás de un auto o de un zaguán, a ~17 m. ¿Asusta, o es injusto? |
| **La cadencia** | 17.9 | *¿Dudás antes de pararte?* Si nunca dudás, muy rápida; si nunca te parás, muy lenta |
| **De dónde aparecen** | 19C.3 | Ahora esperan a no estar a la vista si están a menos de 30 m. ¿Se nota que aparecen, o se nota que llegan? |
| **El joystick a la derecha** | 16.7 | ¿Cae bajo el pulgar sin recolocar la mano? |
| **La brújula de reojo** | 18.14 | ¿Se lee **sin mirarla**, corriendo? |
| **La puerta desde lejos** | 19A.3 | ¿Se ve cerrada a cincuenta metros, o se descubre al chocarla? |
| **El cartel de la esclusa** | 19A.4 | ¿Se entiende sin leer el texto dos veces? |
| **La misión entera** | — | 1.600 m sin tocar nada más que el joystick |

**Y lo que sigue en código es la 19B: las cartas.** Tiene la especificación
completa desde el 8/11 —23 cartas con números— y el gancho ya está puesto:
el evento `CONTROL_ABIERTO` sale cada vez que una esclusa abre, así que las
cartas se enchufan sin tocar nada de la esclusa.

---

## 📊 Dónde estamos

| | Fase | Estado |
|---|---|---|
| ✅ | 0 a 9 — El juego | **Terminadas.** Se juega de principio a fin |
| ❌ | 12 — Arte original | **Descartada.** El arte se rehace desde cero |
| ⏸️ | 12R — La capa visual nueva | **8 de 17.** **En pausa** hasta cerrar la 17. Y se le caen 6 tareas, que se las lleva la 20 |
| ✅ | 16 — La poda | **Cerrada el 20/11.** Ocho tareas |
| 🔄 | **17 — Combate automático** | **Hecha en código.** Falta jugarla en el teléfono: la cadencia (17.9) no se puede ajustar de otra manera |
| 🔄 | 18 — El recorrido real | **Hecha en código.** Falta jugarla |
| 🔄 | 19A — **La esclusa** | **Hecha en código.** Falta el ritmo (19A.11), que se ajusta jugando |
| ✅ | 19C — **Lo que pidió Gus jugando** | **Cerrada el 22/11.** Doce tareas en dos tandas, y cuatro bugs que trababan la partida |
| ⬜ | 19B — Las cartas de power-up | Desbloqueada: la lista llegó el 8/11, con los números |
| ⬜ | 20 — Los assets del banco | Depende de la 16; absorbe 6 tareas de la 12R |
| ⬜ | 10 — Interfaz completa | Pendiente |
| ⬜ | 11 — Audio | Pendiente |
| ⬜ | 13 — Optimización | Pendiente |
| ⬜ | 14 — Publicación | Pendiente |
| ⏸️ | 15 — Ampliación | No se toca hasta que la 14 esté cerrada |

**El orden, y por qué es ése.** La 16 primero porque achica el juego y todo
lo demás se vuelve más barato. La 17 después, porque las reglas nuevas de
combate son el corazón del cambio y hay que poder jugarlas antes de construir
mapa para ellas. La 18 y la 20 pueden ir en paralelo si hiciera falta: la 18
usa los props provisionales que ya existen y la 20 los reemplaza después. La
19A va con la 18, porque un control que marca la llegada es parte del
recorrido; la 19B ya tiene su especificación y espera a la 17 y a la 18. La 12R se retoma
recién cuando el juego nuevo se pueda jugar.

**Lo que hay hoy, después de la poda:** Gus corre por tres cuadras de Boedo
—a una sola velocidad—, los zombis lo detectan por vista y por ruido y lo
persiguen esquivando obstáculos, pelea con **un arma** que siempre hace
ruido, toma los controles en orden, llega a la comisaría, gana o pierde, y
el récord sobrevive a cerrar la pestaña.

En pantalla quedan seis cosas: vida, objetivo, brújula, pausa, el joystick a
la derecha y **un solo botón**, DISPARAR, que se va en la 17.

**Lo que no hay:** arte que valga, audio, menús y ajustes.

---

## 🔥 El cambio del 7 de noviembre

### En una frase

El juego deja de ser *un shooter con inventario y botones que corre hasta la
meta* y pasa a ser **limpiar dieciséis cuadras, de a dos**: cada dos cuadras hay una
puerta que no abre hasta que no quede un zombi vivo, y para matar hay que
frenar, porque moverse y disparar no se pueden a la vez. La única decisión del
jugador es *dónde pararse y cuánto tiempo*. Y la razón para hacerlo es ir a
buscar a Sergio.

### Las veinticuatro decisiones nuevas

Numeradas **D-26 a D-49**, porque D-01 a D-21 son del documento 02 y D-22 a
D-25 son de la 12R.

#### 🔴 D-26 — El recorrido es el real, comprimido a siete cuadras

> ⚠️ **Superada en parte por D-46 el 8/11.** Lo que sigue valiendo: las seis
> ubicaciones, la medición de los 1.623,9 m y el motivo por el que D-04 se
> reabrió. Lo que NO vale más: la compresión a 700 m. El recorrido se camina
> entero, por las calles reales, y son 16 cuadras.

**Qué dice.** Las seis ubicaciones que pidió Gus se conservan, con sus
direcciones y su orden. Lo que **no** se conserva es la geometría: el
recorrido se construye como una cuadrícula de giros de 90° (**D-35**), con
**700 m caminados** en lugar de los 1.623,9 m reales. Los anchos de calle, de
vereda y de cordón no se comprimen, porque son lo que hace que un cuerpo de
1,80 m quepa en la escena.

**Por qué corrige D-04.** D-04 comprimió el recorrido a 350 m con el
argumento de que el real medía *"varios kilómetros, atravesando varios
barrios"*. **Eso estaba mal medido.** El recorrido real mide 1.623,9 m en
cinco tramos de entre 260 y 357 m: ni varios kilómetros ni varios barrios.
El motivo del descarte no existía. Y D-04 además reemplazaba el destino por
una comisaría inventada sobre Carlos Calvo; ahora el destino vuelve a ser
Billinghurst 250.

**La medición, que es el dato de referencia.** Ejes del juego: X = este/oeste,
Z = norte/sur (−Z es al norte), 1 unidad = 1 metro.

| | Dirección | Latitud | Longitud | Tramo | Rumbo |
|---|---|---|---|---|---|
| Inicio | Av. Independencia 3250 | −34,620511 | −58,411406 | — | — |
| | Agrelo 3400 | −34,618206 | −58,413928 | 344,8 m | −42,1° |
| | Maza 379 | −34,615399 | −58,415827 | 356,8 m | −29,2° |
| | Av. Boedo 120 | −34,612672 | −58,417772 | 351,2 m | −30,5° |
| | Mario Bravo 90 | −34,609881 | −58,417396 | 311,5 m | +6,4° |
| **Fin** | **Billinghurst 250** | −34,607771 | −58,416173 | 259,6 m | +25,6° |
| | | | **Total** | **1.623,9 m** | |

Sale de la proyección plana local sobre el punto de inicio (1° de latitud =
110.933,6 m; 1° de longitud = 91.707,7 m a esa latitud). **El cálculo está en
`tools/recorrido-real.mjs`, no escrito a mano**, y lo fija
`tests/trazado.test.js`: si alguien toca una coordenada, avisa.

**Esto NO es lo que se construye.** Lo que se construye es el trazado
ortogonal de **D-35**, que conserva el orden de las seis direcciones, la
proporción del desplazamiento y el largo caminado, pero corre sobre una
cuadrícula.

**Sobre OpenStreetMap.** La NOTA-02 del documento 02 decía que la escala real
se trae de OSM y se generan las manzanas por código. Con el trazado ortogonal
elegido, OSM entra como **guía de forma, no como fuente de geometría**: sirve
para decidir qué calle corre norte-sur y qué calle corre este-oeste, y para
ponerle nombre y altura a los dos controles nuevos (tarea 18.10). **La traza
a escala 1:1 generada desde OSM queda para la Fase 15**, cuando haya varias
misiones y deje de caber en una tabla. Si se usa, exige atribución (ODbL).

#### 🔴 D-35 — Todos los giros son de 90°, y las manzanas son cuadradas

> ⚠️ **Superada en su geometría por D-46 el 8/11.** Lo que sigue valiendo, y
> es lo importante: **los giros de 90° y las manzanas cuadradas**, con las dos
> tareas que eso canceló (18.1 y 18.2). Lo que NO vale más: la escalera de
> siete cuadras y la tabla de abajo. El trazado bueno está en D-46, y es el
> recorrido real caminado sobre las calles reales.

**Qué dice.** El recorrido se construye como una **escalera de cuadras de
100 m sobre una cuadrícula**. Cada tramo corre sobre un eje y cada giro es de
90 grados, o derecho cruzando una avenida. Nunca en diagonal. Las manzanas
son cuadradas.

**El trazado, entonces.** Siete tramos de una cuadra, con un control en cada
esquina. Son **700 m caminados, 117 segundos a 6 m/s**:

| # | Punto | Cartel | x | z | Tramo | Giro |
|---|---|---|---|---|---|---|
| 0 | Inicio | Av. Independencia 3250 | 0 | 0 | — | — |
| 1 | Control 1 | *por asignar* | 0 | −100 | 100 m | derecho |
| 2 | Control 2 | **Agrelo 3400** | −100 | −100 | 100 m | 90° izq |
| 3 | Control 3 | *por asignar* | −100 | −200 | 100 m | 90° der |
| 4 | Control 4 | **Maza 379** | −200 | −200 | 100 m | 90° izq |
| 5 | Control 5 | **Av. Boedo 120** | −200 | −300 | 100 m | 90° der |
| 6 | Control 6 | **Mario Bravo 90** | −200 | −400 | 100 m | derecho |
| 7 | **Fin** | **Billinghurst 250** | −100 | −400 | 100 m | 90° der |

**Por qué esta forma y no otra.** El recorrido real se desplaza 437 m al
oeste y 1.413 m al norte: la proporción es **1 a 3,2**, o sea "mucho más
norte que oeste". Esta escalera se desplaza 100 al oeste y 400 al norte,
**1 a 4**: conserva el carácter —se va al norte bordeando hacia el oeste— con
siete cuadras en lugar de dieciocho. Los dos tramos "derecho" son el cruce de
una avenida, que es lo que se hace con una avenida: se cruza, no se dobla en
ella.

**Lo que esta decisión regala, y es mucho.** D-26 me había dejado dos tareas
que eran las más técnicas de todo el bloque, y las dos **se cancelan**:

| Tarea | Era | Ahora |
|---|---|---|
| 18.1 — abrir el generador a ángulos arbitrarios | La más técnica del bloque | ❌ **No hace falta.** El generador ya exige tramos alineados a un eje, y ahora lo están todos |
| 18.2 — recalcular las ochavas para ángulos raros | Rehacer parte de la 12R.3 | ❌ **No hace falta.** Las cuatro ochavas de la 12R.3 están hechas para 90°, que es exactamente lo que hay |

O sea que pedir giros cuadrados no simplificó el aspecto: **borró las dos
tareas más riesgosas de la fase** y dejó intacta una tarea de la 12R que ya
estaba terminada y medida.

**Los dos controles nuevos.** Gus pidió pasar de 4 controles a 6, con la
distancia total mantenida y los tramos parejos. Los cuatro originales
—Agrelo, Maza, Boedo, Mario Bravo— se conservan en su orden; los dos nuevos
caen en los tramos 1 y 3. **Les falta dirección**, y no la invento: el
documento 02 ya advierte que si el cartel no coincide con el barrio, cualquier
porteño lo nota. Lo cierra la tarea 18.10, con el mapa a la vista o con el
dato de Gus.

#### 🟡 D-36 — El tiro no falla nunca, salvo que haya algo en el medio

**Qué dice.** El disparo automático **siempre pega** en el blanco. Lo único
que lo detiene es una barrera física en la línea de tiro: un árbol, un auto,
un contenedor, una pared. No hay dispersión, no hay fallo por azar.

**Qué cambia en el código.** `WEAPONS.pistol.spreadDegrees` pasa de 2,5 a **0**,
y el apuntado asistido (`aimAssist`) desaparece: existía para perdonarle el
temblor del pulgar a un jugador que apuntaba a mano, y ya no hay nadie
apuntando a mano. El rayo de `ballistics.js` se queda, pero sólo para
preguntar **qué hay en el camino**, que es la única pregunta que queda.

**Por qué está bien.** Con dispersión, el jugador que se paró en el lugar
correcto igual podía perder por azar, y eso rompe lo único que este juego le
pide: elegir dónde pararse. Si el tiro falla, tiene que ser porque hay un
auto en el medio — y eso el jugador lo ve y lo puede resolver moviéndose.
**La cobertura vale para los dos lados** (tarea 17.3): si un árbol te tapa al
zombi, el mismo árbol te tapa a vos.

#### 🔴 D-37 — El control es una esclusa de contención, y se abre matando a todos los zombis del tramo

**Esta es la decisión más grande de todo el cambio.** Las otras ajustan cómo
se juega; ésta define **qué es el juego**.

> 📌 **Esta decisión se escribió dos veces el mismo día.** La primera versión
> era una barricada de autos que explotaba. La reemplaza una **puerta
> corrediza** que además **se cierra atrás**. El porqué del cambio está más
> abajo, en *"por qué la puerta le gana a la barricada"*, y no es estético:
> convierte una adivinanza en un evento.

**Qué dice.** El control es una **barrera de contención del ejército**: una
puerta corrediza que cruza los 16 m de calle —calzada y las dos veredas— y
que forma parte de un operativo que está **sellando la ciudad cuadra por
cuadra** para frenar la infección. Al llegar:

1. Si **quedan zombis vivos** en el tramo, la puerta está cerrada y no se
   pasa. Aparece un cartel de prohibido y un texto: *no podés pasar hasta que
   mates a todos los zombis*.
2. El jugador vuelve, los busca y los mata.
3. Cuando **no queda ninguno vivo en el tramo**, la puerta **se desliza y
   abre**.
4. Se cruza, y **a los 20 m la puerta se cierra sola a tus espaldas**. A esa
   cuadra no se vuelve nunca más.
5. La cuenta arranca de cero: el tramo 2 son los zombis que hay entre el
   control 1 y el control 2.

**Por qué 20 m, y no al instante.** Es un número que ya hacía falta por otro
motivo, así que sale gratis. La cámara se sienta **7 m por detrás de Gus**, y
hasta **14,4 m** cuando el jugador la aleja al máximo. Recién pasados esos
14,4 m la cuadra anterior queda fuera de cuadro y se puede liberar sin que se
vea el vacío (D-42). Veinte da margen. Y de paso regala unos segundos para
volver si entraste mal parado, que es la única retirada que el juego ofrece.

**Por qué es el ejército y no una puerta cualquiera.** Una puerta motorizada
en el medio de una calle de Boedo necesita una explicación o se lee como una
pieza del juego y no del mundo. La contención la da entera y de una sola vez:
explica por qué hay una barrera, por qué sólo abre con la cuadra limpia —es
el protocolo— y por qué se cierra atrás —para que no vuelva a entrar—. Y
agrega historia gratis: **Gus cruza una ciudad que lo está encerrando mientras
busca a Sergio** (D-41, D-43).

**Por qué la puerta le gana a la barricada que explotaba.**

| | Barricada que explota | Puerta que se cierra |
|---|---|---|
| Cuándo se libera la cuadra de atrás | **Hay que adivinarlo** con una distancia. Una vez que explotó, el paso queda abierto y el jugador *podría* volver | **Es un evento**: la puerta se cerró. Determinista y comprobable con una prueba |
| El vacío de la cuadra liberada | El hueco de la explosión **deja ver** lo que ya no existe | **La puerta tapa el agujero.** Resuelve sola la trampa que había que resolver a mano |
| Costo de dibujo | Dos autos, escombros y un efecto | **Una malla y una animación de posición** |
| Credibilidad | Muy alta en una invasión | Alta, con la contención que la explica |

El punto dos es el que decide. En la lista de trampas de D-42, la segunda era
*"no se libera en el control, se libera dos cuadras atrás, porque la cámara
ve para atrás y liberar lo que todavía se ve deja un agujero en pantalla"*.
**La puerta cerrada ES la tapa de ese agujero.** La mecánica se come el
problema técnico en vez de agregarle uno.

**En qué convierte al juego.** Dejaba de ser *"llegá a Billinghurst"* y pasa a
ser **"limpiá dieciséis cuadras, de a dos"**. El recorrido deja de ser una
carrera y se vuelve una serie de siete peleas con una puerta al final de cada
una. Y eso encaja con el combate automático mejor que lo que había: para
matar hay que **frenar**, y frenar es la única decisión del jugador. Un
recorrido que se podía hacer corriendo sin disparar nunca dejaba al combate
de adorno; esta regla lo hace obligatorio.

**Lo que cuesta, y hay que decirlo antes de empezar:**

| | |
|---|---|
| **La misión se alarga mucho.** | Hoy hay ~24 zombis en todo el mapa, unos 3 por tramo. Con la esclusa, la población por tramo pasa a ser la perilla que decide cuánto dura cada cuadra, y "más frenético" quiere más zombis. De 2 minutos puede irse a 10 o 15 |
| **El último zombi escondido.** | Buscar al que falta es la frustración clásica de este tipo de puerta. **No se puede dejar sin resolver**: hace falta un contador en pantalla y, cuando la puerta te frena, que la brújula apunte al zombi vivo más cercano en vez de al control |
| **Un zombi inalcanzable traba la partida para siempre.** | Con las bocacalles tapadas (D-34), un zombi que aparezca en un hueco cerrado no se puede matar y la puerta no abre nunca. Los puestos de aparición tienen que estar sobre la ruta caminable, y lo tiene que verificar una prueba, no el ojo |

**Y hay un hallazgo del código que convierte esto en condición previa.**
Ver la Fase 19A: hoy un zombi del que te alejás **desaparece para siempre sin
morir**. Mientras eso siga así, la puerta no puede abrir nunca.

**Y una cosa más, que cuesta dos líneas y conviene que estén escritas:** al
morir se reaparece **del lado de adentro** de la última puerta cruzada, al
principio del tramo en curso. No del lado de afuera, porque esa cuadra ya no
existe en memoria.

**Corrección: la explosión vuelve a morir.** Hace unas horas escribí que la
barricada rescataba `src/combat/explosion.js` de la poda, porque los autos
explotaban. **Con la puerta no explota nada.** Así que la lista de rescate de
la Fase 16.3 vuelve a tener un solo elemento, `objetivoAutomatico()`, y
`ExplosionFXFree` vuelve a quedar sin uso.

Es la segunda vez en el día que cambio de opinión sobre el mismo archivo, y
queda escrito a propósito: **la dirección correcta es la que borra más**. La
puerta hace menos cosas que la barricada, y por eso es mejor.

#### 🟡 D-38 — La brújula es permanente, y es protagonista

**Qué dice.** La flecha que indica a dónde ir está **siempre** en pantalla,
con la distancia que falta, y es **más grande y más llamativa** que la de hoy.
Y lleva el nombre de la calle por la que se va.

**Lo que ya está y lo que falta.** La brújula existe: una pastilla con flecha
que rota y los metros al objetivo, y ya se muestra siempre que haya objetivo.
Lo que falta es tamaño y presencia —hoy el glifo mide 15 px, que es menos que
el texto de al lado— y el nombre de la calle.

**Y gana un trabajo nuevo por D-37:** cuando la puerta frena al jugador, la
flecha deja de apuntar al control y **apunta al zombi vivo más cercano**. Sin
eso, "matá a todos" es una búsqueda a ciegas.

#### 🟡 D-39 — La escala y el acabado de Gus son la referencia de todo

**Qué dice.** El formato de Gus que hay hoy está bien y es el patrón. Todo lo
que entre de los paquetes nuevos se ajusta **a su escala y a su acabado**, no
al revés:

| | |
|---|---|
| Zombis normales | La misma estatura que Gus, más o menos |
| Jefes | Algo más altos, y nada más |
| Todos | El mismo tipo de textura y el mismo acabado mate |

**Y la cámara se queda como está.** La 12R.1 la dejó en 48°, 15 m y la mira
3 m adelante, y ahí se queda: se mueve lo que haga falta para dejar ver, y
nada más. **En particular, cuando Gus apunta solo a un zombi, la cámara NO
lo sigue.** Era lo primero que iba a querer hacer y queda prohibido: la
cámara acompaña al jugador, no al blanco.

#### 🔵 D-40 — Los nombres de calle son decorado, no información

**Qué dice.** Importan el punto de partida, los controles y el final. Los
nombres intermedios, no. Alcanza con que la calle por la que se va aparezca
**una vez** —en un cartel, en el piso o en la brújula— y nada más. Si el dato
sale del mapa, se usa; si no, no se busca.

**Lo que esto desbloquea.** La tarea 18.10 estaba esperando que Gus o el mapa
dieran la dirección de los dos controles nuevos. **Ya no bloquea nada**: los
controles nuevos pueden no tener dirección, y la calle se nombra donde sea
cómodo.

#### 🟡 D-41 — Billinghurst 250 es la casa de Sergio

**Qué dice.** La meta no es un refugio genérico: es **la casa de Sergio, el
amigo de Gus**. La misión 001 es ir a buscarlo en medio de la invasión.

**Y define de qué va el juego, que hasta ahora no estaba escrito:** la gracia
es **ir juntando a los amigos** para salvarlos. Al llegar a casa de Sergio se
tienen dos personajes y se puede elegir con cuál seguir; la misión siguiente
va a buscar al próximo amigo.

**Qué entra ahora y qué no.** Ahora: que la meta sea la casa de Sergio, con
una fachada que se lea como una casa y no como una comisaría. **La elección
de personaje y las misiones siguientes van a la Fase 15**, y quedan anotadas
ahí para que no se pierdan.

**Esto cierra la decisión abierta 18.11**, que era qué hay en Billinghurst
250. Ya no hay comisaría inventada, ni hace falta inventar nada.

#### 🔴 D-42 — El mundo se construye por tramos, y la esclusa es lo que lo hace fácil

**Gus propuso** construir sólo el tramo en el que está el jugador y liberar el
anterior al pasar el control, en vez de tener el mapa entero vivo todo el
tiempo. **Tiene razón en el principio, y es más importante de lo que parece —
pero el blanco al que lo apuntó es el barato.** Lo medí con
`tools/medir-memoria.mjs`, escrito para esto, sobre el mapa de hoy (3 cuadras,
~350 m):

| Rama | Entidades | Mallas | % de las mallas |
|---|---|---|---|
| **`World` — la ciudad** | **2.026** | **1.954** | **86 %** |
| `Zombi` ×18 | 486 | 234 | 10 % |
| `Gus` | 60 | 37 | 2 % |
| Efectos y objetos | 43 | 36 | 2 % |
| **Total** | **2.621** | **2.262** | |

Y el resto de la medición: **238 llamadas de dibujo** (53 de sombra), 167.924
triángulos, 133 materiales, 16,52 MB de texturas y 4,5 MB de vértices en
memoria de video, 98 MB de heap de JavaScript. Las 238 coinciden exactamente
con el número que el plan ya tenía anotado para el punto de aparición, que es
una buena señal de que la herramienta mide lo que dice medir.

**Por qué los zombis no son el problema.** Ya están hechos como Gus propone, y
mejor: el `SpawnManager` tiene una **reserva de 18 entidades** que se recicla,
y los 25 puntos de aparición del mapa **son sólo coordenadas** — tres números
cada uno, unos dos kilobytes en total. Y lo decisivo:

> `const necesarios = Math.min(this.puestos.length, PERF.maxActiveZombies + 6);`

**La reserva no crece con el mapa.** Con 3 cuadras son 18 entidades y con 7
cuadras son 18 entidades. Liberar los zombis de atrás no ahorra el 10 %:
ahorra **cero**, porque esas entidades se van a volver a usar adelante. Es el
trabajo ya hecho.

**Por qué la ciudad sí es el problema.** Es el 86 % de las mallas y es **lo
único que crece con los metros**. A unas 6,3 entidades por metro, los 1.600 m de
D-46 proyectan ~12.700 entidades, ~11.000 mallas y del orden de **1.100 llamadas
de dibujo**, contra un presupuesto de 150. Eso es la Fase 13 fallando antes de
empezar.

**Qué dice la decisión, entonces.** Se construye por tramos, pero el que se
construye y se libera es **el tramo entero de ciudad** —calzada, veredas,
fachadas, carteles, árboles, autos y sus cajas de colisión—, no los zombis.
Con una **ventana de cuatro cuadras** —la última del tramo anterior, las dos
del tramo actual y la primera del siguiente— viva a la vez:

> **El mapa de 1.600 m cuesta poco más de lo que hoy cuesta el de 300**, porque
> en todo momento hay cuatro cuadras en memoria y hoy hay tres. Y el
> presupuesto de 150 llamadas de dibujo de la Fase 13 pasa a ser alcanzable,
> porque hay que optimizar cuatro cuadras y no dieciséis.

**Por qué cuatro y no tres.** Con los tramos de dos cuadras de D-46, el
jugador tiene **dos cuadras por delante dentro de su propio tramo**: una
ventana de tres lo dejaría viendo cómo se construye la segunda mitad del
tramo que ya está jugando. Cuatro es el mínimo, y es un 33 % más que hoy, no
el doble.

**Y acá está el regalo que hizo Gus sin darse cuenta.** Normalmente el
streaming es difícil porque el jugador puede volver: hay que cargar y
descargar en las dos direcciones, con histéresis para que no parpadee en el
borde. **Con la puerta de D-37 el recorrido es de ida.** Una vez que el
control se abrió, se cruzó y la puerta se cerró, a esa cuadra no se vuelve
nunca. Se carga sólo hacia adelante y se libera sólo hacia atrás, sin
histéresis y sin casos raros. **La mecánica que eligió por razones de juego
vuelve trivial la optimización.** Eso no se planifica, se aprovecha.

**Y con la puerta, además, el disparador deja de ser una heurística.** La
primera versión de D-37 —la barricada que explotaba— dejaba el paso abierto
para siempre, así que liberar la cuadra de atrás había que decidirlo midiendo
distancias y esperando que el jugador no volviera. Con la puerta hay un
evento: *se cerró*. Liberar pasa a ser una consecuencia, no una apuesta, y se
puede verificar con una prueba en vez de con el ojo.

> ⚠️ **Y esto hay que no romperlo después.** Si alguna vez se permite volver
> a una cuadra ya limpiada —por una misión, por un atajo, por lo que sea— se
> vuelve a pagar entero el costo que esta decisión ahorra. La ida sin vuelta
> no es una limitación del juego: es el cimiento de que el mapa entre en un
> teléfono.

**Las cuatro cosas que hay que cuidar, y ninguna es opcional:**

| | |
|---|---|
| **La colisión se libera con la geometría** | Si se destruye una fachada y su caja queda, el jugador choca contra una pared que no existe. Es el peor error posible porque no se ve |
| ~~No se libera en el control~~ ✅ **resuelta por D-37** | Era la trampa fea: la cámara ve para atrás, y liberar lo que todavía se ve deja un agujero. **La puerta cerrada es la tapa de ese agujero**, y el momento de liberar deja de ser una distancia adivinada para ser un evento: puerta cerrada y 20 m adentro |
| **No se construye en un solo frame** | Armar una cuadra de golpe congela el juego justo cuando se abre la puerta, que es el momento más visible de la partida. La cuadra siguiente se construye **mientras se juega la actual**, repartida en varios frames |
| **Destruir de verdad, no soltar la referencia** | Hay que destruir entidades, materiales y mallas, o la memoria sube con cada cuadra. Lo verifica la 13.11, que mide diez reinicios seguidos |

#### 🔵 D-43 — La ciudad se está sellando cuadra por cuadra

**Qué dice.** El operativo que explica las puertas de D-37: el ejército está
**cerrando la ciudad por cuadras** para contener la infección. Cada control es
una esclusa que sólo abre con el tramo limpio y se vuelve a cerrar detrás.

**Por qué es una decisión y no un adorno.** Convierte tres reglas arbitrarias
del juego en una sola idea del mundo:

| La regla | Antes era | Ahora es |
|---|---|---|
| No se pasa hasta matarlos a todos | Una puerta de videojuego | El protocolo de contención |
| No se puede volver atrás | Una limitación técnica | Lo que hace una esclusa |
| Las bocacalles están tapadas (D-34) | Autos puestos a propósito | La misma operación, en los costados |

**Lo mejor es lo que le hace a D-34.** Las bocacalles bloqueadas eran la parte
más arbitraria del diseño: autos cruzados por todos lados porque el juego
necesita que vayas derecho. Con la contención **dejan de ser un truco y pasan
a ser el mismo operativo visto de costado**, y encima explica por qué están
tan prolijamente puestos.

**Qué cambia en el arte, y es poco:** las puertas, y un vocabulario coherente
para los bloqueos — vallas del mismo tipo, pintura de la misma gama, algún
cartel de la operación. Eso es tarea de la 12R.9 y de la 18.7, que ya existen;
no agrega tareas, les da un criterio.

**Y qué NO entra ahora.** De dónde viene el ejército, si hay radio, si hay
sobrevivientes: nada. La contención se cuenta **con lo que se ve**, y nada
más. Contarla con texto es Fase 15, junto con el resto de la campaña de D-41.

#### 🔴 D-44 — Cómo se acumulan los power-ups: el conteo multiplica, el daño suma

**De dónde sale.** El 8/11 Gus explicó para qué sirven las cartas, y no era
lo que yo había entendido. Yo las había leído como quince aumentos sueltos; no
lo son. **Son dos ejes que se multiplican entre sí**, y la partida es la
escalada de ese producto:

> *"Un solo power-up no cambia nada, pero tener muchos cambia totalmente la
> jugabilidad. En las últimas fases tenés 6 o 7 power-ups, tu personaje
> dispara para todos lados y es un lío terrible de proyectiles. Esa es la
> gracia."*

**La fórmula, que hasta hoy no estaba escrita en ninguna parte.** Con quince
cartas que se acumulan en cualquier orden, "se suman" no alcanza como
especificación: hay que decir *qué* se suma y *qué* se multiplica, o el
resultado depende del orden en que se tomaron las cartas.

```
proyectiles_por_ráfaga = (1 + tiro_doble + 2 × diagonales) × (1 + disparo_múltiple)
                          └──────── carriles ────────────┘   └── repeticiones ──┘

daño_por_proyectil      = daño_base × (1 + Σ aditivos − Σ penalidades)

daño_por_ráfaga         = proyectiles_por_ráfaga × daño_por_proyectil
```

**Los carriles y las repeticiones se multiplican.** Es lo que Gus describió
literalmente: *"en cada tiro que antes era uno solo, ahora dispara 4 tiros de
una sola vez"*. Dos carriles por dos repeticiones son cuatro proyectiles, no
tres. Esa multiplicación **es** el juego.

**El daño se suma sobre la base, nunca se compone.** Las penalidades también:
`−25 %` de tiro doble y `−10 %` de disparo múltiple se restan del mismo 100 %
original. Si se compusieran, cada carta nueva valdría menos que la anterior y
el final de la partida se sentiría más chato que el principio — exactamente lo
contrario de lo que se busca.

**La cuenta del ejemplo de Gus, verificada.** Mejora Premium, después tiro
doble, después disparo múltiple, con los números de D-31 y la cadencia de
0,4 s que hay hoy:

| | Proyectiles | Daño c/u | Por ráfaga | Daño por segundo | vs. base |
|---|---|---|---|---|---|
| Nada | 1 | 25,00 | 25,00 | 62,5 | — |
| + Mejora Premium | 1 | 32,50 | 32,50 | 81,3 | 1,30× |
| + Tiro doble | 2 | 23,75 | **47,50** | 118,8 | 1,90× |
| + Disparo múltiple | **4** | 23,75 | **95,00** | **201,9** | **3,23×** |

Tres cartas y el zombi pasa de morir en cuatro tiros a morir en dos ráfagas.
Gus tiene razón: *cambia un montón*. Y la cuarta carta que él nombra —rebote
entre enemigos, tres saltos a −30 % cada uno— lleva los 4 proyectiles a **16
impactos** contra un grupo: unos 240 de daño por ráfaga, casi diez veces la
base. Eso ya es el "lío terrible" que describe, y sale de los números, no de
la intención.

**Y acá está lo que esto me corrige.** Yo había anotado como problema que una
carta Premium de daño sola no cambia nada, y proponía subir los porcentajes.
**Era el diagnóstico correcto y la solución equivocada.** Mirando la fórmula
se ve por qué: una carta de daño vale `proyectiles ×` su porcentaje. Con un
proyectil, el Premium regala 7,5 de daño por ráfaga; con ocho, regala 60. No
es que las cartas de daño sean flojas: **es que el eje del conteo es el que
fija cuánto vale el eje del daño.**

O sea que son flojas al principio y enormes al final, que es precisamente la
curva que Gus quiere. Lo que hay que arreglar no son los porcentajes: es **el
sorteo**, para que una carta de daño no aparezca cuando el jugador todavía
tiene un solo proyectil y no va a notar nada. Eso es la 19B.9, y cambió de
forma.

**El valor marginal de cada carta, medido desde cero.** Sirve para pesar el
sorteo y para no volver a discutirlo de memoria:

| Primera carta de la partida | Daño por ráfaga | Daño por segundo | Tiros para matar |
|---|---|---|---|
| Mejora de Ataque (+15 %) | 28,75 | 71,9 | 4 |
| Mejora Premium (+30 %) | 32,50 | 81,3 | **4** ← no se nota |
| **Tiro doble** | **37,50** | 93,8 | **3** |
| **Disparo múltiple** | **45,00** | 95,6 | **3** |
| Disparos diagonales | 25,00 | 62,5 | 4 |

**Las diagonales son el caso raro y hay que decirlo:** contra un solo zombi
**no hacen absolutamente nada**, porque los dos proyectiles que agrega salen
hacia los costados. Es una carta de multitud. Con el combate automático de
D-28 —donde Gus frena y el blanco es el más cercano— eso se va a sentir como
una carta rota la primera vez que se elija peleando contra uno solo. No está
rota: está mal explicada. Es trabajo de la 19B.5, en el texto de la carta.

#### 🔴 D-45 — "No repetir" no es una regla de variedad: es el techo de todo

**Qué dice la especificación.** *"Si el usuario ya obtuvo la habilidad, no se
vuelve a repetir la misma tarjeta durante la partida."* Cada carta se toma una
vez y nunca más.

**Eso tiene dos consecuencias que no son evidentes, y las dos son buenas.**

**1. Pone un techo duro a la cantidad de proyectiles, y por eso el juego entra
en un teléfono.** Si tiro doble y disparo múltiple sólo se pueden tomar una
vez cada uno, el producto de la fórmula de D-44 tiene un máximo:

```
máximo = (1 + 1 + 2×1) × (1 + 1) = 4 carriles × 2 repeticiones = 8 proyectiles
```

**Ocho por ráfaga, siempre, por más larga que sea la partida.** Con rebote
—tres saltos— son hasta 32 impactos, más uno por el rebote de pared, más 8 por
cada zombi que muera con Muerte Nova. A 2,5 ráfagas por segundo eso es del
orden de **20 proyectiles nuevos por segundo**, que es mucho pero es un número
*conocido*, y con un número conocido se dimensiona una reserva de objetos y se
mide. Es la tarea 19B.10.

**2. Pone un techo a la cantidad de controles, y acá hay que frenar.** Con 15
cartas para Gus y 3 por control, el sorteo se queda sin con qué:

| Control | Cartas usadas | Quedan en el pool | ¿Hay elección? |
|---|---|---|---|
| 1 | 0 | 15 | Sí |
| **7 (hoy, D-46)** | 6 | **9** | Sí, de sobra |
| 13 | 12 | **3** | Las tres últimas: no hay elección |
| 14 | 13 | 2 | **No se pueden repartir tres cartas** |

**Trece controles es el máximo matemático, y el último ya no es una decisión.**
Doce es el último control donde el jugador realmente elige. Esto importa
porque Gus está pensando en pasar a un control por cuadra sobre el recorrido
real —16 controles— y **eso no se puede hacer sin cambiar la regla de no
repetir**, que es justo la regla que sostiene el techo de proyectiles del punto
anterior.

**Las dos decisiones están acopladas, y conviene verlo antes de tocar
cualquiera de las dos:**

> más controles → hace falta que las cartas se puedan repetir o subir de nivel
> → desaparece el máximo de 8 proyectiles → el costo en el teléfono deja de
> tener techo

No es un impedimento: es un precio. Hay salidas —que sólo repitan las cartas
de daño y velocidad, que son las que no agregan proyectiles; o cartas de nivel
2 y 3— y las dos son trabajo real. Queda en decisiones abiertas y **se decide
antes de la 19B.1**, porque el sistema de modificadores se escribe distinto si
las cartas tienen nivel.

**Con los 7 controles de D-46 el pool alcanza de sobra, y la pregunta quedó
cerrada.** Gus eligió el recorrido entero con un control cada dos cuadras, no
un control por cuadra: son 7 y no 16. Nueve cartas sin usar al terminar la
partida significa que dos partidas seguidas no se parecen, que es lo que uno
quiere de un juego así. **La regla de no repetir no se toca, y con ella queda
en pie el techo de 8 proyectiles**, que es lo que hace que esto entre en un
teléfono.

**La única excepción que vale la pena discutir es "Sanar"** —ver D-48 bis—, y
no toca el techo, porque curar no agrega proyectiles.

#### 🔴 D-46 — El recorrido es el real entero: 16 cuadras, 1.600 m, 7 puertas

> **Reemplaza a D-35 y a la parte de D-26 que comprimía a 700 m.** Lo pidió
> Gus el 8/11: *"el recorrido, que son 1.600 metros, tenés que hacer 7
> checkpoints en total dentro de todo ese recorrido. Distribuirlo como
> quieras. Cada 2 cuadras. Tienen que ser todos iguales."*

**Qué dice.** Se deja de comprimir. El recorrido se camina **por las calles
que existen, con los nombres que existen**, y eso da **16 cuadras = 1.600 m**.
Hay una **puerta cada 2 cuadras**: siete puertas de 200 m, todas iguales, y la
casa de Sergio al final del tramo ocho.

**El número no se eligió: se contó.** Este es el punto. Yo venía inventando
una escalera que *imitara la proporción* del recorrido —100 m al oeste y 400
al norte, porque la proporción real es 1 a 3,2—, y eso es dibujar una traza
que se parece. Caminar el recorrido de Gus sobre la cuadrícula real da 4
cuadras al oeste, 1 al este y 11 al norte: **16**. A 100 m la cuadra, 1.600 m,
que es exactamente el número que dijo Gus sin haber hecho la cuenta. No se
ajustó nada para que diera.

**De dónde salen los nombres.** De **OpenStreetMap**, consultado el 8/11/2026
con la API de Overpass sobre todo el corredor. Para cada calle con nombre se
pidieron los centros de sus tramos, y la orientación sale de ver cómo se
reparten: si comparten longitud y cambian de latitud, la calle corre
norte-sur. Es el método más tonto que funciona, y funciona porque un tramo de
calle va de esquina a esquina. Está en `tools/recorrido-real.mjs` y lo fija
`tests/trazado.test.js`. **Esto es por fin la NOTA-02 del documento 02 usada
para lo que servía**: OSM como guía de forma, no como fuente de geometría.

**El trazado completo.** Ejes del juego: X = este/oeste, Z = norte/sur (−Z es
al norte), 1 unidad = 1 metro. ◆ marca las ubicaciones que dio Gus.

| # | Esquina | x | z | Giro | |
|---|---|---|---|---|---|
| 0 | **Av. Independencia 3250** ◆ | 0 | 0 | — | *el arranque* |
| 1 | Av. Independencia y Sánchez de Loria | −100 | 0 | derecho | |
| 2 | Av. Independencia y Virrey Liniers | −200 | 0 | derecho | **PUERTA 1** |
| 3 | Virrey Liniers y México | −200 | −100 | 90° der | |
| 4 | **Agrelo 3400** ◆ | −200 | −200 | derecho | **PUERTA 2** |
| 5 | Agrelo y Maza | −300 | −200 | 90° izq | |
| 6 | Maza y Venezuela | −300 | −300 | 90° der | **PUERTA 3** |
| 7 | **Maza 379** ◆ | −300 | −400 | derecho | |
| 8 | Maza y Moreno | −300 | −500 | derecho | **PUERTA 4** |
| 9 | Maza y Av. Hipólito Yrigoyen | −300 | −600 | derecho | |
| 10 | Maza y Don Bosco | −300 | −700 | derecho | **PUERTA 5** |
| 11 | **Av. Boedo 120** ◆ | −400 | −700 | 90° izq | |
| 12 | Av. Boedo y Av. Rivadavia | −400 | −800 | 90° der | **PUERTA 6** |
| 13 | **Mario Bravo 90** ◆ | −400 | −900 | derecho | |
| 14 | Mario Bravo y Av. Díaz Vélez | −400 | −1000 | derecho | **PUERTA 7** |
| 15 | Av. Díaz Vélez y Billinghurst | −300 | −1000 | 90° der | |
| 16 | **Billinghurst 250** ◆ | −300 | −1100 | 90° izq | **LA CASA DE SERGIO** |

**1.600 m, 267 segundos de carrera pura**, desplazamiento neto 300 m al oeste
y 1.100 al norte — 1 a 3,7 contra el 1 a 3,2 del real, mejor que el 1 a 4 que
daba la escalera inventada. **Todos los giros son de 90° o derecho**, que es
lo que el generador necesita (lo que D-35 ya había conseguido, y se conserva).

**Las cinco ubicaciones de Gus siguen todas en el recorrido**, y ninguna se
perdió al pasar de 7 cuadras a 16. Cuatro caen en el medio de un tramo: ahí
son **un cartel, no un control**. Lo que Gus dio es el recorrido; los controles
los reparte la cuadrícula, que es lo que él pidió cuando dijo *"distribuirlo
como quieras"*.

#### 🔵 D-46 bis — Dos cosas que aparecieron en los datos de OSM, y no estaban en ningún lado

**Maza y Billinghurst son la misma calle.** Al norte de Av. Rivadavia, Maza
pasa a llamarse Billinghurst: los tramos de las dos caen sobre la misma
longitud, Maza siempre al sur de la avenida y Billinghurst siempre al norte.
O sea que **"Maza 379" y "Billinghurst 250" están sobre la misma línea**, y la
casa de Sergio queda sobre la calle por la que el jugador ya subió media
misión.

**Av. Boedo y Mario Bravo también**, con la misma avenida de por medio. Y
**Mario Bravo corre norte-sur**, no este-oeste: yo la había anotado como
este-oeste porque "Mario Bravo 90" suena a numeración de calle transversal.
Todos sus tramos están sobre la longitud −58,4174.

**Y eso explica la única parte del recorrido real que no se entendía:** por
qué las dos últimas patas vuelven un poco al **este** en lugar de seguir al
noroeste, que es lo que venían haciendo. No vuelven: el recorrido sube por la
línea Boedo/Mario Bravo y al final **cruza una cuadra al este** para caer en la
línea Maza/Billinghurst. Un dato que estaba en el recorrido de Gus desde el
primer día y que yo había tomado por ruido de la medición.

**Lo que esto le hace al final de la misión, y es gratis:** el último tramo es
un cruce de una cuadra y después una cuadra para arriba. Eso es un **doblez
final**, no una recta — el jugador no ve la casa de Sergio hasta que gira. Es
el mejor remate posible y no hubo que diseñarlo.

#### 🔴 D-47 — Lo que cuesta el recorrido entero, dicho antes de empezar

El mapa pasa de 7 cuadras a 16: **más del doble**. Es la decisión de alcance
más cara que se tomó, y conviene tener los números a la vista.

| | 3 cuadras (medido) | 7 cuadras (proyectado) | **16 cuadras** |
|---|---|---|---|
| Entidades | 2.621 | ~5.000 | **~12.700** |
| Mallas | 2.262 | ~4.300 | **~11.000** |
| Llamadas de dibujo | **238** | ~480 | **~1.100** |
| Presupuesto | **< 150** | | |

**Tres consecuencias, y ninguna es opcional.**

**1. La construcción por tramos (D-42) deja de ser una tarea y pasa a ser un
cimiento.** Con 16 cuadras vivas el juego no abre en un teléfono: no es que
ande lento, es que no entra. Con la ventana, 16 cuadras cuestan lo mismo que
las 3 de hoy. La tarea 18.12 sube a ser la primera de la Fase 18, no una de
las últimas.

**2. La ventana se mide en tramos, no en cuadras.** Hoy dice "tres cuadras:
anterior, actual y siguiente". Con tramos de 2 cuadras eso ya no alcanza: el
jugador tiene 2 cuadras por delante dentro de su propio tramo. La ventana pasa
a ser **la última cuadra del tramo anterior, las 2 del actual y la primera del
siguiente: 4 cuadras**. Un 33 % más que hoy, no el doble.

**3. La misión dura el doble.** Con 7 puertas y zombis por tramo, de 2 minutos
puede irse a 15 o 20. Eso es lo que Gus quiere —*"así se aprovecha un poquito
más el viaje y no está frenético desde el principio"*— pero cambia dos cosas
que ya están escritas: la sesión de prueba de la 13.12 deja de ser
representativa, y **el daño permanente de D-31 se vuelve mucho más duro**. 120
de vida sin regeneración a lo largo de 1.600 m es un presupuesto distinto al
de 700. Ver la nota sobre "Sanar" en D-48.

**Lo que NO cambia, y es la mitad buena.** La reserva de zombis son 18
entidades y no crece con el mapa; el generador ya exige tramos alineados a un
eje y los 16 lo están; las cuatro ochavas de la 12R.3 están hechas para 90° y
siguen sirviendo. **El doble de ciudad no es el doble de trabajo: es el mismo
trabajo repetido ocho veces más**, y repetir es lo que hace un generador.

#### 🔴 D-48 — Son tres cartas y se elige una: el personaje lo arma el jugador

**Qué dice Gus, y es la mitad del juego que faltaba escribir:**

> *"De esas 3 cartas vos podés seleccionar solo una, no es que elegís las 3.
> El personaje al final va a ser en base a los power-ups que vos elegiste.
> Por ahí elegiste todo lo que sea defensa, conservador; por ahí elegiste solo
> que ataque para todos lados; por ahí elegiste el camino por vampirismo, más
> HP. Cada partida, ninguna va a ser igual a la otra."*

**Una aclaración que me corresponde hacer.** Las cuentas de D-45 ya suponían
una carta por control —en el control 7 hay 6 cartas tomadas, no 18—, así que
los techos de ahí siguen valiendo tal como están. Lo que yo no había escrito
es **para qué sirve que sean tres**, y eso no es un detalle de interfaz: es el
único momento del juego en que el jugador decide algo que no es dónde pararse.

**Lo que agrega, en números.** Con 7 controles y 15 cartas, el jugador ve **21
cartas ofrecidas y se lleva 7**. Eso son **6.435 personajes distintos
posibles** — y, más importante que el número, son 7 momentos en que descartar
dos cosas buenas es la jugada.

**La consecuencia de diseño, que sí es nueva y es una tarea.** Para que haya
decisión, **las tres cartas no pueden salir del mismo eje**. Si salen tres de
daño, no hay elección: hay una carta mejor y dos peores, y el jugador aprieta
la de arriba. El ejemplo que dio Gus —*"si te queda poca vida vas a tener que
sacrificar más ataque por una carta de curación"*— sólo puede pasar si en esa
mano **hay** una de ataque y **hay** una de curación.

Así que el sorteo deja de ser "tres al azar del pool" y pasa a tener forma.
Los cinco ejes:

| Eje | Cartas de Gus (Guerrero) |
|---|---|
| **Conteo** | Disparo múltiple, Tiro doble, Disparos diagonales |
| **Daño** | Mejora de Ataque y su Premium, Ataque crítico y su Premium |
| **Ritmo** | Velocidad de Ataque y su Premium |
| **Aguante** | Aumentar HP, Sanar, Sed de sangre |
| **Caos** | Rebote, Rebote pared, Muerte Nova |

**La regla: las tres cartas de una mano salen de tres ejes distintos.** Es
barato y hace que todas las manos sean una decisión. Es la 19B.9, que con
esto queda definida y deja de ser "pesar el sorteo" a ojo.

**Y una segunda, que sale del mismo ejemplo de Gus:** la probabilidad de que
el eje "aguante" entre en la mano **sube cuando a Gus le falta vida**. No para
regalarle la curación —sigue costándole las otras dos cartas— sino para que la
decisión que Gus describió **ocurra** en vez de depender del azar. Un juego
donde el momento más dramático aparece una de cada cinco partidas no lo tiene.

#### 🟡 D-48 bis — "Sanar" es la única cura de toda la partida, y eso hay que mirarlo

Con **D-31** el daño es permanente, con **D-46** el recorrido pasa a 1.600 m, y
con la regla de no repetir **"Sanar" es una sola carta**. Juntando las tres:

> En una partida de 16 cuadras, Gus tiene **exactamente una** oportunidad de
> recuperar vida, y sólo si esa carta aparece en una de las 7 manos y la
> elige por encima de las otras dos.

**No digo que esté mal: digo que nadie lo decidió.** Salió de tres decisiones
separadas que cada una tenía sentido sola. Las salidas, para mirar jugando:

1. **Dejarlo así.** La vida es un recurso que se gasta y no vuelve, y el juego
   es de aguantar. Es coherente y es duro.
2. **"Sanar" exenta de la regla de no repetir.** La única carta que puede
   volver a salir. Es la excepción más chica posible y no toca el techo de
   proyectiles de D-45, porque Sanar no agrega ninguno.
3. **Que "Aumentar HP" cure lo que agranda.** De 120 a 144 sumando 24 de vida
   actual. Resuelve de paso el otro problema de abajo.

Mi voto es la **2**, y queda como tarea 19B.14, para decidir jugando.

**Y el cambio de nombre que pidió Gus: "HP Boost" pasa a llamarse "Aumentar
HP".** Tiene razón y no es cosmético: el problema era que las dos cartas se
confunden, y "Boost" no dice qué sube. **Aumentar HP** sube el techo,
**Sanar** llena lo que falta. Con 120 de vida base, Aumentar HP lleva el
máximo a 144 **sin curar nada**: tomarla con 30 de vida deja al jugador con 30
de 144.

#### 🔵 D-49 — Los proyectiles diagonales le pegan al que pasaba por ahí

Gus explicó para qué sirven, y confirma exactamente la separación que la
17.3 ter propone:

> *"Tenés 5 zombies delante tuyo. El tiro principal va al zombie más cercano.
> ¿Qué pasa con los otros 2 proyectiles? Se mueven de forma automática en
> diagonal, para adelante. Puede ser que le peguen a alguno de los otros
> zombies. Los otros 2 proyectiles pueden pegar por casualidad. Si lo hacen,
> perfecto, porque ya le está sacando vida adicional."*

**O sea que el tiro apuntado y los proyectiles extra son dos cosas distintas,
y está bien que lo sean:**

| | Apunta | ¿Puede fallar? |
|---|---|---|
| **El tiro principal** | Al zombi más cercano con línea de vista | **No** (D-36) |
| **Los diagonales** | A 45° fijos, adelante | **Sí, y esa es la gracia** |

Lo que yo había anotado como un problema —*"contra un solo zombi las
diagonales no hacen nada"*— deja de serlo cuando la carta se lee como **daño
de regalo contra un grupo** y no como un aumento de daño. Contra un zombi solo
no aportan, y es correcto: es una carta para cuando la cuadra está llena, que
es cuando hace falta.

**Lo que sí queda en pie es que hay que decirlo en la carta.** El texto de
Gus —*"Proyectiles diagonales +1"*— no alcanza para que alguien entienda eso
antes de gastarle un control. Es trabajo de la 19B.5.

#### 🔴 D-27 — El joystick a la derecha

**Qué dice.** El joystick de movimiento pasa a la **mitad derecha** de la
pantalla y la cámara a la izquierda. Es el espejo exacto de lo que hay.

**Por qué.** Sin botones de acción (D-28), la mitad derecha quedaba vacía, y
es la mitad que el pulgar dominante alcanza mejor. El movimiento es ahora la
única cosa que el jugador hace a propósito: va donde mejor se llega.

#### 🔴 D-28 — No hay botones de acción. El combate es automático al estar quieto

**Qué dice.** En pantalla quedan el joystick y el botón de pausa. Nada más.
Gus **dispara solo** al enemigo más cercano, y **sólo mientras está quieto**.
Al moverse deja de disparar.

**Las cinco reglas, tal como las pidió Gus:**

1. Quieto → busca el enemigo más cercano y le dispara.
2. Si lo mata y sigue quieto → busca el siguiente más cercano y sigue.
3. Si se mueve y vuelve a quedarse quieto → **vuelve a buscar**, y le va a
   disparar al que esté más cerca *ahora*, no al de antes.
4. Mientras se mueve no dispara: se mueve libre.
5. El cambio de "moviéndose" a "quieto" es **el único momento** en que se
   recalcula el blanco, además de cuando el blanco muere o se pierde.

**Lo que esto cambia de fondo.** El documento 01 ponía *"decisiones
rápidas"* como pilar, y las decisiones eran de botón: qué arma, cuándo
curarse, cuándo gastar la bazooka. Todas esas decisiones se borran. **La
decisión única pasa a ser espacial:** cuándo frenar, dónde, y cuánto
aguantar antes de volver a moverse. Es un juego distinto, más chico y más
limpio, y conviene saber que el pilar cambió.

#### 🟡 D-29 — Un arma, sin munición y sin recarga

Queda la pistola o revólver, una sola, siempre en la mano. Se van el
cuchillo, la bazooka, el cargador, la reserva, la recarga y el cambio de
arma. Lo que lo reemplaza como variedad son los power-ups de la Fase 19: el
tipo de disparo se **mejora**, no se **elige**.

#### 🟡 D-30 — Correr es la única velocidad

`walkSpeed` desaparece. La velocidad única es la de correr —6,0 m/s, a
revisar jugando— con el mismo movimiento y la misma animación. Se van el
botón, la tecla `Shift` y el estado `isRunning`.

**Ojo con la aceleración:** con `deceleration = 34` y 6 m/s, Gus tarda 0,18 s
en frenar del todo. Eso **no** es "estar quieto", y la Fase 17 va a tener que
poner un umbral: ver la tarea 17.2.

#### 🔴 D-31 — El daño es permanente y no se regenera

Ni Gus ni los zombis recuperan vida nunca. Un zombi al que se le dieron tres
tiros queda con 25 y sigue con 25 aunque Gus se vaya, mate a otros tres y
vuelva media cuadra después: le alcanza un tiro. Vale igual para Gus, salvo
que reciba curación, y la curación hoy no existe.

**Las estadísticas:**

| | Vida | Ataque | Cuentas |
|---|---|---|---|
| **Gus** | 120 | 25 | **4 tiros** matan un zombi normal (25 × 4 = 100) |
| **Zombi normal** | 100 | 10 | **12 golpes** matan a Gus (10 × 12 = 120) |
| Zombi agresivo | 120 | 20 | 5 tiros para matarlo; 6 golpes matan a Gus |

Las de Gus y las del zombi normal las fijó Gus y no se discuten. Las del
agresivo salen del pack CryptZombie y entran en la Fase 20.

#### 🟡 D-32 — La progresión vive en los checkpoints, no en el piso

**Qué dice.** Al llegar a un control, el juego se detiene y muestra **tres
cartas** de mejora. El jugador elige **una**, se aplica sola y se queda para
toda la partida. Las mejoras **se acumulan** y ninguna se pierde. Al morir se
pierden todas y se empieza de cero con las estadísticas estándar.

**Y se hace en dos tiempos, para que el control exista antes que las cartas.**

| Cuándo | Qué hay |
|---|---|
| **Ahora** (Fase 19A) | El control **marca la llegada** y nada más: se guarda el progreso, se avisa en pantalla y se sigue. Es lo que pidió Gus explícitamente |
| **Fase 19B** | Las tres cartas, la acumulación de D-44 y el reinicio a cero |

La 19A se puede hacer ya y no bloquea nada. La 19B ya tiene la **lista
completa de power-ups de Gus**, con los números exactos y las tres familias:
está transcripta en la Fase 19B y el original vive en
`documentacion/habilidades/`. Lo que la 19B espera no es información: es que
el disparo de la Fase 17 exista.

**Qué reemplaza.** Esto deja sin efecto **D-20** (los objetos se levantan
caminándolos) y **D-21** (curarse lleva tiempo y hay que estar quieto): ya no
hay objetos ni curación. Las dos quedan registradas como cerradas y
superadas, no como equivocadas: eran correctas para el juego que había.

#### 🔴 D-33 — Low-poly coherente, y `_assets/` es fuente, no destino

**El estilo.** Low-poly coherente, con la paleta medida de la 12R.0. No se
mezcla fotorrealismo: todo lo que hay hecho y todo lo que trae el banco es
low-poly, y mezclar los dos se ve peor que cualquiera de los dos solo. Lo
"real" lo aporta la traza, los nombres de las calles, los carteles en español
y la silueta del barrio — no el renderizado.

**Descartado con motivo técnico, no de gusto:** la fotogrametría y el
Gaussian Splatting (SuperSplat, gsplat) que propone el documento 01. Un splat
es una nube de puntos **sin superficie**: no se puede colisionar contra él,
no se ilumina, no proyecta sombras y pesa cientos de megabytes. Un zombi lo
atravesaría caminando. Confirma lo que ya decía el documento 02 y cierra la
pregunta.

**La carpeta.** `_assets/` son 461 MB de packs descargados y está en
`.gitignore`. Es la **fuente**. Lo que se usa se copia a `public/modelos/`,
se anota en `documentacion/visual/ASSET_AUDIT.md` y recién entonces existe.
**Está prohibido que el código referencie `_assets/`**: no existe en el
repositorio ni en producción, y una ruta así rompe el juego publicado sin
romperlo en la máquina de desarrollo, que es la peor clase de error.

#### 🟡 D-34 — Ruta única: se van las rutas alternativas

Los dos pasajes —Pasaje Independencia y Pasaje Boedo— se borran. Todas las
bocacalles, veredas laterales y entradas que no sean la ruta marcada quedan
bloqueadas con autos cruzados, contenedores, vallas, escombros y bolsas,
**con colisión de verdad**. El jugador va por la ruta marcada o no va.

**Lo que se pierde:** la decisión "calle corta y peligrosa o pasaje largo y
seguro", que era el ejemplo más claro del pilar de decisiones rápidas del
documento 01. Se pierde a propósito. Lo que la reemplaza es la **cobertura**:
los autos y los obstáculos no van a estar sólo para cortar, van a estar para
poder esconderse detrás y buscar el ángulo, que es lo que pidió Gus.

### Qué se cae, en números

| Se borra | Dónde vive hoy |
|---|---|
| Ítems, inventario y curación | 3 archivos, ~510 líneas, 4 archivos de prueba |
| Munición, cargador y recarga | `balance.js`, `weaponController.js`, HUD, 2 pruebas |
| Bazooka: arma, botón, barra y cohete | `projectile.js`, `weaponController.js`, HUD, 2 pruebas |
| Cuchillo y cuerpo a cuerpo | `balance.js`, `weaponController.js`, `combatFx.js`, 2 pruebas |
| Caminar | `balance.js`, `playerController.js`, `pose.js`, `inputManager.js` |
| 7 botones de acción | `index.html`, `hud.css`, `hud.js`, `inputManager.js` |
| Rutas alternativas | `mission001.js`, `worldBuilder.js` |
| La explosión y su efecto | `explosion.js`, `combatFx.js`, pack `ExplosionFXFree` |

**Lo que se rescata antes de borrar, y son tres cosas, no una:**
**una sola cosa**: `objetivoAutomatico()`, el apuntado de la bazooka, que es
exactamente lo que necesita el combate automático. Vive dentro de
`src/combat/explosion.js`, que la 16.3 borra entero. El detalle —y por qué esa
lista cambió de tamaño dos veces en un día— está en la Fase 16.

---

## ✅ FASE 16 — La poda · **CERRADA el 20/11/2026**

**Objetivo:** que no quede en el juego nada de lo que se va. No
"desactivado": borrado. Lo que queda apagado vuelve solo tres meses después.

- [x] **16.1 Los ítems.** Munición y botiquines, de la vista y del sistema entero ✅ *8/11/2026 — 2.223 líneas menos, 25 archivos*
- [x] **16.2 La munición de la pistola.** Sin cargador, sin reserva, sin recarga ✅ *8/11/2026*
- [x] **16.3 El sistema de bomba.** El contador, la barra, el botón, el arma, el cohete y la explosión ✅ *8/11/2026 — y `objetivoAutomatico()` rescatado a `combat/objetivo.js`*
- [x] **16.4 El cuchillo.** Y con él el cambio de arma: queda un arma sola ✅ *20/11/2026 — 1.311 líneas borradas y 611 escritas, 20 archivos; `tests/arma.test.js` murió entero*
- [x] **16.5 Caminar.** Correr pasa a ser la única velocidad (D-30) ✅ *20/11/2026 — se va `walkSpeed`, `isRunning`, `Pose.CAMINAR` y el botón CORRER; `runSpeed` pasa a llamarse `speed`*
- [x] **16.6 Interactuar.** Ya no hay nada con lo que interactuar ✅ *20/11/2026 — estaba muerto entero desde la 16.1: ni emisor, ni oyente, ni nada que lo mostrara*
- [x] **16.7 El joystick a la derecha** y la cámara a la izquierda (D-27) ✅ *20/11/2026 — y el botón de disparar se muda a la izquierda, provisorio hasta la Fase 17*
- [x] **16.8 Limpieza del HUD.** Borrar el `action-cluster` entero y su CSS. Lo que queda: vida, objetivo, brújula, pausa y joystick ✅ *20/11/2026 — y con ella `bindHudButton()`, que quedó sin un solo llamador*

### ⚠️ Lo que se rescata antes de borrar

**Una sola cosa**, y vive dentro de un archivo que la 16.3 borra entero:

| Qué | Vive en | Para qué |
|---|---|---|
| `objetivoAutomatico()` | `src/combat/explosion.js` | Es el apuntado de la bazooka, y es **exactamente** lo que necesita el combate automático (17.3). Se mueve a su propio archivo *antes* de borrar nada |

**Muere todo lo demás** de la bazooka: el arma, el botón, la barra de 30 s, el
cohete (`projectile.js`), el daño por área y **la explosión**.

> 📌 **Sobre la explosión cambié de opinión dos veces el mismo día**, y queda
> anotado porque el ida y vuelta enseña algo. Primero iba a morir. Después,
> cuando el control era una barricada de autos que explotaba, la rescaté.
> Ahora el control es una puerta corrediza (D-37) y **no explota nada**: la
> explosión vuelve a morir, y con ella el pack `ExplosionFXFree`.
>
> Lo que aprendí no es que me equivoqué dos veces: es que **cada vez que la
> mecánica se simplificó, la lista de rescate se achicó**. La puerta hace
> menos cosas que la barricada y por eso es mejor. Si la próxima vuelta
> agranda la lista, conviene desconfiar de la mecánica, no del plan.

**Y por qué el rescate importa igual.** `objetivoAutomatico()` no tenía por
qué vivir dentro de la bazooka: vive ahí porque la bazooka fue quien lo
necesitó primero. En un borrado grande, lo que se pierde no es el código que
uno recuerda — es el que quedó guardado en el lugar equivocado.

**Criterio de salida**

- [x] ~~No hay un solo botón de acción en pantalla~~ — **queda DISPARAR**, y se va en la Fase 17 con el combate automático (D-28). Los otros cinco ya no están. *Es el único criterio que la fase no pudo cumplir sola: el botón no se puede borrar hasta que algo dispare en su lugar*
- [x] No queda código muerto de nada de lo borrado: ni import, ni rama, ni CSS
- [x] Ninguna constante huérfana en `balance.js`
- [x] El joystick está en la mitad derecha (D-27) — ⚠️ **falta probarlo con el pulgar en el teléfono**
- [x] **`objetivoAutomatico()` sigue vivo**, en `combat/objetivo.js` y con once pruebas propias. *La explosión sí murió: el control pasó a ser una puerta corrediza y no explota nada*
- [x] La consola no tiene un solo error
- [x] Las pruebas que quedan están en verde, y las que murieron están borradas, no comentadas
- [x] La misión se puede terminar

---

## 🔄 FASE 17 — Combate automático · **hecha en código; falta el teléfono**

**Objetivo:** que Gus pelee solo mientras está quieto, con las reglas de D-28
y los números de D-31. Es el corazón del cambio: si esto no se siente bien
jugándolo, no sirve nada de lo que viene después.

- [x] **17.1 Las estadísticas nuevas.** Gus 120/25, zombi normal 100/10. Con una prueba que fije las cuentas: 4 tiros y 12 golpes, en números, no a ojo ✅ *20/11/2026 — y las cuentas quedaron fijadas con `toBe`, no con "alcanza o sobra"*
- [x] **17.2 Definir "quieto".** El umbral y la demora ✅ *20/11/2026 — se mide la ENTRADA, no la velocidad; `avanzarQuieto()` es función pura con 10 pruebas; se ve en `F1`*
- [x] **17.3 Buscar el más cercano.** Con `objetivoAutomatico()` rescatado. **Con línea de vista** (D-36) ✅ *20/11/2026 — `SelectorDeBlanco`, 13 pruebas unitarias y una de punta a punta. El blanco es una foto del momento en que frenó*
- [x] **17.3 bis Sacar la dispersión** (D-36) ✅ *20/11/2026 — se fueron `spreadDegrees`, `aimAssist`, `dispersar()`, `rumboAsistido()` y el generador de azar del combate entero*
- [x] **17.3 ter Rayo y proyectil, las dos cosas.** ✅ *20/11/2026 — la fórmula de D-44 escrita con los ejes en 1, en `combat/rafaga.js`. Los proyectiles que vuelan llegan con la primera carta que produzca un segundo: ver bitácora* ⚠️ **Se decide y se escribe acá, no en la 19B.** Hoy el disparo es un rayo instantáneo. Después de lo que explicó Gus el 8/11 —que la gracia del juego es la **multiplicación de proyectiles** (D-44)— esto deja de ser una duda: **tiene que haber proyectiles que viajen**, porque es el eje principal de progresión de toda la partida. Lo único que queda por decidir es si el tiro apuntado sigue siendo rayo.
  **Mi propuesta:** el **primer** proyectil de cada ráfaga va al blanco elegido y **no falla** (D-36); los demás —el segundo carril, las diagonales, los rebotes— **vuelan y sí pueden errar**. Eso conserva las dos cosas: la promesa de que quedarse quieto sirve, y que el caos de proyectiles del final de la partida sea caos de verdad.
  **Y hay que escribirlo con la fórmula de D-44 adentro desde el primer día**, aunque en la 17 todos los multiplicadores valgan 1: `proyectiles = carriles × repeticiones` con carriles = 1 y repeticiones = 1. Si la 17 escribe "un tiro" en vez de "una ráfaga de uno", la 19B rehace el disparo entero
- [x] **17.4 El blanco se mantiene.** No se recalcula cada frame. Sólo al entrar en quieto, cuando el blanco muere, o cuando sale del alcance o se pierde de vista ✅ *21/11/2026 — se revalida al actual, no se lo compara contra los demás. Y la posición sí se refresca: el zombi camina*
- [x] **17.5 Girar y disparar.** El rumbo de Gus deja de depender del movimiento y pasa a depender del blanco ✅ *21/11/2026 — **el juego ya se juega solo.** Gus encara con giro suavizado y dispara cuando está encarado*
- [x] **17.6 Al moverse, suelta.** ✅ *21/11/2026 — salió gratis: sin blanco no hay a quién dispararle. Lo resolvió la 17.3*
- [x] **17.7 El daño es permanente** (D-31) ✅ *21/11/2026 — verificado: nadie regenera. Lo prueba la secuencia de tres muertes seguidas con ocho tiros*
- [x] **17.8 La marca del blanco.** Sin botón, el jugador necesita ver a quién le está disparando ✅ *21/11/2026 — un anillo rojo que late a los pies del blanco. La cámara no se movió* ⚠️ **Y la cámara no se mueve** (D-39): acompaña al jugador, no al blanco
- [ ] ⛔ **17.9 La cadencia.** Hoy 0,4 s: 1,6 s para matar un zombi ⬅️ **bloqueada: sólo se puede hacer jugando en el teléfono**
- [x] **17.10 La máquina de estados completa, con pruebas.** Moverse → quieto → blanco → muere → siguiente → moverse → quieto → otro blanco ✅ *21/11/2026 — `combateAuto.test.js` compone las tres piezas en el mismo orden que `main`, incluido el cuadro de atraso del giro*

**Decisiones que esta fase tiene que cerrar**

| Pregunta | Propuesta |
|---|---|
| ¿Dispara a través de otros zombis? | No: el primero del rayo se come la bala. Ya funciona así |
| ¿Un tiro o una ráfaga de uno? | **Una ráfaga de uno** (D-44). Cuesta nada ahora y es la diferencia entre que la 19B enchufe cartas o rehaga el disparo |
| ¿Dispara mientras gira hacia el blanco, o espera? | Espera a estar encarado. Si no, el primer tiro de cada blanco sale para cualquier lado |
| ¿Qué pasa si el más cercano está detrás de un auto? | No es blanco válido: busca al siguiente. Cerrado por D-36 |
| ¿Se puede frenar a propósito para disparar desde cobertura? | Sí, y es el juego. Es lo que reemplaza a las decisiones de botón |

**Lo de "quieto" lo decido yo, y así lo voy a hacer.** Gus lo dejó a mi
criterio, así que queda escrito antes de escribirlo en código, para poder
discutirlo mirando el resultado y no la intención:

> **Gus está quieto cuando el joystick está en cero.** No cuando la velocidad
> llega a cero. Los 0,18 s que tarda en frenar por inercia cuentan como
> quieto: el jugador ya soltó, ya decidió. Si esperáramos la velocidad, el
> primer tiro saldría dos décimas tarde y en un juego donde doce golpes te
> matan, dos décimas por parada se sienten como que el personaje duda.
>
> **Y hay un retardo de 0,15 s antes del primer tiro.** No para castigar:
> para que un roce del pulgar no dispare, y para que el jugador vea a Gus
> frenar y encarar antes de que salga la bala. Soltar y volver a tocar dentro
> de esos 0,15 s no cuenta como haber estado quieto.

Si jugándolo se siente lento, lo que baja es el retardo, no la regla.

**Criterio de salida**

- [x] Se mata un zombi normal con exactamente 4 tiros, y un zombi mata a Gus con exactamente 12 golpes — *fijado con `toBe` en `pistola.test.js`; las dos cuentas dan exactas*
- [x] Un zombi herido sigue herido después de alejarse media cuadra y volver — *la vida vive en el zombi y nada la restaura; verificado en la 17.5*
- [x] Al quedarse quieto, el blanco elegido es siempre el más cercano *en ese momento* — *y "en ese momento" resultó ser la parte importante: ver la bitácora de la 17.3*
- [x] Al matar un zombi estando quieto, pasa al siguiente sin que el jugador toque nada — *la elección ya lo hace (17.4); falta que dispare*
- [x] Moviéndose nunca dispara — *sin blanco no hay disparo automático, y moverse suelta el blanco en el acto*
- [ ] Nunca dispara a través de una pared ni de un auto — *la elección ya lo respeta (17.3); falta que lo respete el tiro*
- [x] Se entiende a quién le está disparando, mirando la pantalla del teléfono — *verificado en captura con cuatro zombis en cuadro; falta el teléfono de verdad*
- [ ] Se puede terminar la misión sin tocar nada más que el joystick — *se puede limpiar un grupo sin tocar **nada**, probado de punta a punta. Falta la misión entera y el teléfono*

---

## 🔄 FASE 18 — El recorrido real · **hecha en código; falta el teléfono**

**Objetivo:** el trazado de **D-46** —las 16 cuadras reales—, con la ruta marcada y todo lo
demás bloqueado. Usa los props provisionales que ya existen; la Fase 20 los
reemplaza por modelos.

> ✅ **Las dos tareas más técnicas de esta fase se cancelaron antes de
> empezar.** Eran abrir el generador a ángulos arbitrarios y recalcular las
> ochavas. Al pedir Gus giros de 90° (D-35), el generador ya sirve como está
> y las ochavas de la 12R.3 ya están hechas para 90°. **La fase pasó de 13
> tareas a 11, y de riesgosa a mecánica.**

- [x] ~~18.1 El generador, abierto a ángulos arbitrarios~~ — **cancelada por D-35**
- [x] ~~18.2 Las esquinas que no son esquinas~~ — **cancelada por D-35**
- [x] **18.3 El trazado nuevo en `mission001.js`.** ✅ *21/11/2026 — se importa de `src/config/recorrido.js`, no se copia. 17 esquinas, 7 puertas* Las **diecisiete esquinas de D-46**, importadas de `tools/recorrido-real.mjs` para que no haya dos fuentes de verdad. Las siete puertas salen de `puertas()`, no se escriben a mano
- [x] **18.4 Siete controles** en vez de dos, y la meta en Billinghurst 250 ✅ *21/11/2026 — salen de `puertas()`, uno cada dos cuadras*
- [x] **18.5 Los ocho textos de objetivo**, en voseo, uno por tramo ✅ *21/11/2026 — se arman del trazado; el último está a mano porque no es una esquina más: es la casa de Sergio*
- [x] **18.6 Marcar la ruta.** ✅ *22/11/2026 — el corredor que pintó el ejército (D-43): franja gastada sobre la calzada y tres galones en cada giro. Ámbar, el mismo de los controles, porque en este juego ámbar ya significa "por acá se va"* Dos cosas las decidió una captura y no el plan: la franja arrancó en 0,55 m y se leía como **carril exclusivo de colectivo** —el ancho estaba bien en metros y mal en pantalla, porque lo que decide es la proporción contra el eje discontinuo que tiene al lado—; y las flechas iban antes del cruce, encima del disco del control y de la puerta, así que se leían como una mancha. Ahora van **después**, que además es cuando el giro se puede hacer
- [x] **18.7 Bloquear todo lo que no sea la ruta** (D-34) ✅ *21/11/2026 — 36 cortes de valla generados del trazado, dos por esquina. Y los props puestos a mano pasaron a pertenecer a su cuadra, así se van con ella* Cada bocacalle y cada vereda lateral, con autos cruzados, contenedores, vallas, escombros y bolsas. **Con colisión**, no decorado. Con la cuadrícula las bocacalles son contables: en dieciséis cuadras hay un número fijo y se tapa cada una. **Y con D-43 dejan de ser arbitrarias**: son el mismo operativo de contención que puso las puertas, visto de costado. Mismo tipo de valla, misma gama de pintura
- [x] **18.8 Borrar los pasajes** y las zonas de objetos de `mission001.js` ✅ *21/11/2026 — y con ellos su prueba de punta a punta*
- [x] **18.9 Las zonas de zombis, una por tramo.** ✅ *21/11/2026 — ocho, y **dejaron de ser círculos**: una zona es el corredor de calle del tramo. Y cada una declara su `cantidad`, que es la perilla de 19A.11* **Ocho zonas de dos cuadras** (D-46), con dificultad creciente y la primera floja: hay que dejar aprender a moverse. ⚠️ **Ahora cada zona declara su tramo**, porque la esclusa cuenta por tramo (19A.1), y la cantidad por zona es la perilla que decide cuánto dura cada cuadra (19A.11)
- [x] **18.10 Los carteles.** ✅ *21/11/2026 — doce, generados del trazado. Dos errores de geometría que no se veían mirando y los encontró una prueba* Reusando la 12R.5. **Simplificada por D-40:** importan el inicio, las siete puertas y la casa de Sergio. **Y ya no falta ninguna dirección** (D-46): las diecisiete esquinas tienen nombre real de OpenStreetMap, y las cuatro ubicaciones de Gus que caen en medio de un tramo —Maza 379, Av. Boedo 120, Mario Bravo 90— son carteles de paso
- [x] **18.11 La casa de Sergio** ✅ *21/11/2026 — casa baja de dos plantas con zaguán retirado, reja y tanque, donde todo lo demás es planta baja comercial. Y se queda con su pedazo de hilera para que el generador no la tape*. ✅ *decidido por D-41*. Billinghurst 250 es la casa del amigo al que Gus va a buscar. Hay que modelar una **fachada que se lea como una casa**, no como una comisaría, y que se distinga de la hilera a la que pertenece
- [x] **18.12 La construcción por tramos** (D-42, D-47) ✅ *21/11/2026 — ventana de cuadras, disparada por el control y no por una distancia. El mapa de hoy pasa de 1.419 piezas a 923, y liberar baja las cajas de colisión de 130 a 92* ⚠️ **Primera de la fase, no última.** Ya no es "es probable que haga falta" ni siquiera "está medido y hace falta": con las 16 cuadras de D-46 el juego **no abre** en un teléfono sin esto. La ciudad es el 86 % de las mallas y lo único que crece con los metros; 16 cuadras proyectan ~12.700 entidades y ~1.100 llamadas de dibujo contra un presupuesto de 150. **Ventana de cuatro cuadras** —la última del tramo anterior, las dos del actual y la primera del siguiente, porque con tramos de 2 cuadras la ventana de tres ya no alcanza—, construyendo la siguiente repartida en varios frames mientras se juega la actual, y liberando dos cuadras atrás. Con la puerta el recorrido es de ida, así que no hace falta histéresis, y el disparador es un evento y no una distancia adivinada
- [x] **18.12 bis Liberar de verdad.** ✅ *21/11/2026 — entidades, grupo de agrupado y **cajas de colisión**, medido en el juego: 130 → 92 al soltar una cuadra. `CollisionWorld.remove()` tiene seis pruebas, incluida la del ciclo de cien* Entidades, materiales, mallas **y cajas de colisión**. Una caja que sobrevive a su fachada es una pared invisible, que es el peor error posible porque no se ve. Se mide con `node tools/medir-memoria.mjs` antes y después de cada cuadra
- [x] **18.13 Reescribir `recorrido.spec.js` y `mision.spec.js`** ✅ *22/11/2026* `mision.spec.js` se reescribió sola con la esclusa y el control en la puerta. En `recorrido.spec.js` había algo peor que una prueba vieja: **una prueba verde que había dejado de comprobar lo que decía.** Con las emboscadas (19B.6) dos tercios de los puestos no tienen coordenadas, y `collision.query(undefined, …)` no devuelve nada y `NaN > 5` es `false`, así que se saltaban en silencio. Ahora son dos pruebas porque son dos preguntas: los fijos se recorren como lista, y las emboscadas **se hacen ocurrir** caminando el primer tramo y se comprueba dónde salieron — de frente, en la calle y cerca
- [x] **18.14 La brújula, más grande y protagonista** (D-38) ✅ *21/11/2026 — flecha de 30 px (era 15), metros grandes, y el nombre de la calle. El objetivo se achicó para darle lugar* Hoy existe —una pastilla con flecha que rota y los metros al objetivo— y ya se muestra siempre que haya objetivo, así que lo de "siempre" está. Lo que falta: **tamaño**, porque el glifo mide 15 px y es más chico que el texto de al lado; **presencia**, que se vea de reojo mientras se corre; y **el nombre de la calle** por la que se va, que es donde D-40 dice que puede vivir. Y tiene que seguir funcionando cuando la 19A.6 le cambie el blanco al zombi más cercano

**Criterio de salida**

- [x] Todos los giros del mapa construido son de 90°, verificado por `tests/trazado.test.js`
- [x] Los ocho tramos miden lo mismo —200 m— y los siete controles quedan a distancia pareja
- [x] Las seis direcciones de Gus están en orden y coinciden con los carteles — *salen del mismo trazado, así que no pueden discrepar*
- [x] Billinghurst 250 se lee como una casa, y se distingue de sus vecinas — *por la forma, no por el color: más baja que cualquier vecina, con zaguán y reja. ⚠️ Falta confirmarlo jugando*
- [x] No se puede salir de la ruta por ningún lado — *36 cortes con colisión, dos por esquina; el caminante recorre las 16 cuadras sin salirse*
- [ ] Un jugador que nunca lo vio entiende para dónde ir sin que nadie le diga — *la brújula y los cortes están; sólo lo contesta alguien que no lo vio antes*
- [x] Ningún obstáculo bloquea la ruta que debería dejar pasar — *el recorrido completo da 1,006 veces la línea recta: prácticamente derecho*
- [x] Se puede llegar de Independencia 3250 a Billinghurst 250 sin trabarse — *verificado esquina por esquina en `recorrido.spec.js`*
- [x] Las llamadas de dibujo están medidas: **229-236** con la ventana de cuadras puesta, contra las 274 de construir todo el mapa de tres cuadras de antes. ⚠️ *El peor caso real —una esquina del tramo más cargado— falta medirlo en el teléfono*
- [x] Hay autos y obstáculos detrás de los que se puede cubrir, no sólo para cortar — *333 coberturas sobre la ruta construida, medidas; la prueba las cuenta y excluye los cortes*
- [x] La brújula dice cuánto falta y por dónde vas — ⚠️ *falta verla de reojo **en el teléfono***

---

## ⬜ FASE 19 — La esclusa, y después los power-ups

**Objetivo:** que llegar a un control sea el momento en que la partida cambia.
Reemplaza lo que hacía `CHECKPOINT_DROP` y lo hace mejor: una decisión en vez
de tres cajas tiradas en el piso.

**Va en dos tiempos** (D-32), porque Gus todavía está armando las mejoras.

### 19A — La esclusa · el corazón del juego nuevo (D-37)

> ✅ **La parte obligatoria está hecha (21/11).** El error que volvía la
> partida imposible de terminar —el zombi que desaparecía sin morir— está
> arreglado y con pruebas. Lo que sigue es la puerta.

**La parte obligatoria, antes de la esclusa:**

- [x] **19A.0 El zombi que desaparece sin morir.** ✅ *21/11/2026 — el puesto se libera al apagar un zombi vivo; los de los muertos quedan marcados. Con 8 pruebas, incluida la que demuestra el error al revés* 🐛 **Es un error, no una mejora.** En [src/enemies/spawnManager.js:184](src/enemies/spawnManager.js#L184), cuando el jugador se aleja más de 55 × 1,4 m, el zombi se apaga y se saca de `enJuego` — **pero su puesto queda marcado en `puestosUsados` para siempre**. O sea que un zombi del que te alejaste **se va del juego sin morir y no vuelve nunca**. Hoy es invisible porque nada depende de las muertes. Con D-37, el jugador va a recibir la orden de matar a todos y algunos **ya no existen**: la puerta no abre jamás. Hay que liberar el puesto al apagar un zombi vivo, y dejar marcados sólo los puestos de los muertos
- [x] **19A.1 Zonas con dueño, y el reparto por tramo.** ✅ *21/11/2026 — y las zonas pasaron a ser **una por cuadra**: un tramo son dos cuadras y dos cuadras pueden doblar una esquina* Hoy cada puesto de aparición lleva `zona.nota`, que es un texto. Para contar "los zombis de este tramo" hace falta que cada zona de `mission001.js` declare **a qué tramo pertenece**, y que el `SpawnManager` sepa cuántos hay vivos por tramo. **Y es acá donde entra la otra mitad de lo que pidió Gus:** cada tramo declara **cuántos zombis y de qué tipo** — el estándar de 100/10, el agresivo de 120/20, los esqueletos como mini-jefes — y de ahí se sueltan con posición aleatoria dentro de la zona. No es ahorro de memoria (ver D-42): es la perilla de diseño que hace que cada cuadra se sienta distinta de la anterior
- [x] **19A.2 Puestos alcanzables, verificado por una prueba.** ✅ *21/11/2026 — los 58 puestos, sobre el mapa construido entero* Ningún puesto puede caer en un hueco que las bocacalles tapadas (D-34) dejen aislado. Un zombi ahí adentro traba la partida para siempre. Lo verifica una prueba contra el mapa construido, no el ojo

**La esclusa:**

- [x] **19A.3 Las siete puertas** ✅ *21/11/2026 — puerta corrediza de 16 m, plantada 10 m antes del cruce para cerrar un corredor y no cuatro* (D-46) como puerta corrediza del ejército que cruza los 16 m de calle —calzada y las dos veredas— con colisión. Y el octavo tramo: la casa de Sergio no necesita puerta, pero sí que el último tramo esté limpio
- [x] **19A.4 Cerrada: el cartel.** ✅ *21/11/2026 — símbolo, número grande, explicación en chico. Rojo, no ámbar: ámbar es "por acá se va"* Al tocar la puerta con zombis vivos en el tramo: cartel de prohibido y el texto *no podés pasar hasta que mates a todos los zombis*. Que se lea en el teléfono y no tape el juego
- [x] **19A.5 El contador.** ✅ *21/11/2026 — cuenta **vivos**, contando puestos y no lo que hay en pantalla* Cuántos quedan **vivos** en el tramo, siempre visible. Sin esto, "matá a todos" es una búsqueda a ciegas. ⚠️ **Cuenta vivos, no matados por un disparo:** los power-ups de veneno y fuego pueden matar a un zombi lejos y sin que el jugador lo vea, y si el contador no se entera la puerta no abre nunca
- [x] **19A.6 La brújula cambia de blanco** ✅ *21/11/2026 — mientras la puerta frena, apunta al zombi vivo más cercano* (D-38). Mientras la puerta frene al jugador, la flecha apunta al **zombi vivo más cercano**, no al control
- [x] **19A.7 Abre.** ✅ *21/11/2026 — y la colisión se va con la hoja. Las franjas de peligro también: la primera versión las dejaba atravesadas en la calle con el paso ya libre* Tramo limpio → la puerta se desliza y deja pasar. **Y la colisión se abre con ella**, o el paso queda abierto a la vista y cerrado al caminar. Es una animación de posición, no un efecto: barata y sin partículas
- [x] **19A.8 Y se cierra a los 20 m** ✅ *21/11/2026 — y `SELLADA` no vuelve a abrir aunque el tramo de atrás esté limpio, que siempre lo está* (D-37). El número sale de la cámara: se sienta 7 m detrás de Gus y hasta 14,4 m si el jugador la aleja al máximo. Pasados esos 20 m, la cuadra de atrás ya no se ve y **se dispara el evento que la libera** (D-42)
- [ ] **19A.9 Guardar y reaparecer del lado de adentro.** Al morir se reaparece al principio del tramo en curso, **nunca del lado de afuera de la puerta**: esa cuadra ya no existe en memoria
- [x] **19A.10 El gancho para la 19B.** ✅ *21/11/2026 — `EV.CONTROL_ABIERTO`, con fecha de vencimiento escrita al lado* Un evento `controlAbierto` con el índice del control, para que las cartas se enchufen sin tocar nada de esto
- [ ] **19A.11 El ritmo.** ⬅️ **la movió la 19B.1, y sigue abierta porque es de teléfono.** Decía "hoy hay ~24 zombis en total, unos 3 por tramo"; hoy son **156 en total, de 16 a 22 por tramo**, y el que persigue corre a 5,2 contra los 6,0 del jugador. Lo que falta es la única pregunta que no se contesta midiendo: **¿te obliga a moverte, o directamente te mata?**

**Criterio de salida de la 19A**

- [x] Ningún zombi desaparece sin morir, con una prueba que lo verifique
- [x] El contador llega a cero si y sólo si están todos muertos — *20 pruebas, incluida la del zombi lejos que sigue contando*
- [x] Ningún puesto de aparición queda en un lugar inalcanzable — *58 puestos, verificados contra el mapa construido*
- [x] La puerta no se pasa con un zombi vivo en el tramo — *lo probó sola la prueba del recorrido: se trabó contra la cuarta*
- [ ] El cartel de prohibido se entiende sin leer el texto dos veces
- [x] Al limpiar el tramo la puerta abre, y el paso queda libre **también para la colisión** — *verificado en el juego: 1 caja antes, 0 después*
- [x] La puerta se cierra a los 20 m y no se puede volver — *con números; falta probarlo con el pulgar*
- [ ] Al cerrarse, no se ve ni un pedazo de la cuadra liberada desde ninguna distancia de cámara, incluida la máxima
- [ ] Al morir se reaparece del lado de adentro
- [x] La brújula apunta al zombi que falta cuando la puerta frena
- [ ] Se puede terminar la misión limpiando los siete tramos
- [ ] Una cuadra no se siente larga, medido en el teléfono

### 19C — Lo que pidió Gus jugando · **cerrada**

> ⚠️ **Esto era "19B.0 a 19B.7" y se renumeró el 22/11.** Había dos cosas
> distintas con el mismo número: estas tareas, que salieron de que Gus
> jugara, y las catorce de las cartas, que están especificadas desde el
> 8/11 y **ya se llamaban 19B.1 a 19B.14 en su propia especificación**.
> Las cartas se quedan con el número que ya tenían escrito; lo que salió
> de jugar pasa a 19C.

#### 19C.0 a 19C.3 — Lo que pidió Gus después de jugarlo

**21 de noviembre de 2026.** Gus recorrió el barrio entero con el juego ya
cerrado de punta a punta y trajo cinco cosas. No son correcciones de
errores: son lo que sólo se ve jugando.

- [x] **19C.0 Fuera el botón DISPARAR.** ✅ *21/11 — y con él `bindAimButton`, el apuntado a mano, la mira del piso y cinco pruebas. **D-28 se cumple entero**: no queda un botón de acción en pantalla*
- [x] **19C.0 bis El HUD en una sola línea.** ✅ *21/11 — objetivo | brújula | esclusa. Tres pastillas apiladas tapaban el tercio superior, que es por donde vienen los zombis*
- [x] **19C.0 ter El arma se ve desde arriba.** ✅ *21/11 — era una pistola de 26 cm modelada de perfil y desde la cámara cenital se leía como un cuchillo. Ahora el lomo es la pieza clara y larga: 0,273 de separación contra el asfalto*
- [x] **19C.1 Muchos más zombis.** ✅ *21/11 — de 4-10 por tramo a **16-22**. Y el tope de activos de 12 a 22, que pasa a ser lo que de verdad manda*
- [x] **19C.2 Y que apuren la marcha al verte.** ✅ *21/11 — `chaseSpeed` de 2,9 a **5,2** contra los 6,0 del jugador, con una rampa de un segundo. Escaparse se puede siempre, pero cuesta*
- [x] **19C.3 No aparecen delante de tus ojos.** ✅ *21/11 — a menos de 30 m esperan a no estar en línea de vista, con válvula de escape de 2 s para que la esclusa no se trabe*
- [x] 🐛 **El cadáver que resucitaba al alejarte.** ✅ *21/11 — un muerto sigue activo 6 s, y si te ibas en ese rato se le liberaba el puesto. Con la horda nueva, matar y correr es LA forma de jugar, así que pasaba siempre*

---

#### 19C.4 a 19C.7 — La segunda vuelta de Gus

**22 de noviembre de 2026.** Jugó la horda y trajo cinco cosas más. Cuatro
son correcciones de lo del 21 y una es un bug de verdad.

- [x] **19C.2 bis Más lento.** ✅ *22/11 — `chaseSpeed` de 5,2 a **4,4**. Gus: "me alcanzan y no puedo darme vuelta para disparar". Con el combate automático eso rompe el bucle: si la ventaja no abre el hueco en el que se frena, el paso de frenar desaparece*
- [x] **19C.4 El juego que se trababa al cruzar la puerta.** ✅ *22/11 — la ventana soltaba todas las cuadras sobrantes **y** construía en el mismo cuadro. Ahora una tarea por cuadro, y soltar también hace cola*
- [x] **19C.5 El control **es** la puerta.** ✅ *22/11 — estaba en la esquina, diez metros más allá de la hoja. Y se toma cruzando el plano, no entrando a un círculo: contra una puerta cerrada uno puede apoyarse*
- [x] **19A.9 Reaparecer del lado de adentro.** ✅ *22/11 — ocho metros pasando la hoja. Sale gratis con la 19C.5: antes no había un punto "la puerta" al que referirse*
- [x] **19C.6 Un tercio puesto, dos tercios emboscada.** ✅ *22/11 — salen de atrás de un auto o de un zaguán, a ~17 m de media contra 52 de los fijos. **Y nunca a las espaldas**, que es una regla de cámara y no de gusto*
- [x] 🐛 **El que dejabas atrás no volvía nunca.** ✅ *22/11 — un vivo del que te alejás libera su puesto, pero conservaba la posición original a cien metros. Con la esclusa, la puerta no abría jamás*
- [x] 🐛 **El cupo contaba cadáveres.** ✅ *22/11 — un muerto sigue activo 6 s, así que una pelea grande llenaba el tope con cuerpos y el que faltaba no podía entrar. `enJuego: 22, tope: 22`, los 22 cadáveres*
- [x] 🐛 **Y un fijo a 177 m que nunca apareció.** ✅ *22/11 — si pasás de largo con el cupo lleno queda a tus espaldas, y la ventana son 55 m. Lejos **y atrás** ahora se vuelve emboscada*
- [x] **19C.7 Los edificios de esquina.** ✅ *22/11 — la hilera de fachadas arranca a 10 m de cada punta para no invadir la bocacalle, y ahí no había nada. **76 fugas de hasta 40 m**, medidas con el mismo `moveCircle` que mueve al jugador. Quedan 3, las tres junto a la casa de Sergio*

**Lo que queda de esto es de teléfono:** si la horda obliga a moverte o
directamente te mata. Son los dos números más sensibles del juego y los dos
se acaban de mover juntos.

---

### 19B — Las cartas · **la especificación ya llegó**

> ✅ **El 8/11 Gus entregó la lista completa**, con números exactos, en
> [`documentacion/habilidades/Descripcion de las habilidades.txt`](habilidades/Descripcion%20de%20las%20habilidades.txt)
> y 23 iconos. Ya no falta nada para empezar: falta terminar la 17 y la 18.

#### Lo que trae la especificación, y es más de lo que pedí

**1. Hay clases de personaje, y eso es nuevo.** Las cartas se dividen en tres
familias:

| Familia | Para quién | Cuántas | Se acumulan |
|---|---|---|---|
| **Guerrero** | Personajes que tiran proyectiles físicos — **Gus** | 6 | Sí, suman |
| **Mago** | Personajes que tiran elementos | 8 | **El elemento, NO**: elegir otro reemplaza el anterior. Los orbes sí |
| **Propiedades generales** | Los dos | 9 | Sí, suman |

**Esto encaja con D-41 y conviene verlo.** El juego es ir juntando amigos, y
cada amigo va a ser un personaje con su clase. Gus es Guerrero; el próximo
puede ser Mago. **Las clases no son una capa que se agrega a los power-ups:
son la razón por la que rescatar a alguien cambia cómo se juega.** Eso estaba
implícito en D-41 y ahora tiene mecánica.

**2. Para la demo, el pool es de 15 cartas y no de 23.** Gus es Guerrero, así
que las 8 de Mago **no aparecen**. Eso achica la 19B casi a la mitad, y las
ocho que quedan afuera son justo las más caras: orbes que orbitan, cuatro
estados elementales con su tinte de color.

**3. Hacen falta cuatro sistemas que hoy no existen:**

| Sistema | Lo piden | Cuesta |
|---|---|---|
| **Críticos** | Ataque crítico y su Premium | Bajo: una probabilidad y un multiplicador |
| **Proyectiles que viajan** | Tiro doble, disparos diagonales, rebote, rebote pared, Muerte Nova | **Alto** — ver la advertencia de abajo |
| **Estados sobre el zombi** | Los cuatro elementos: daño por segundo, congelación y un tinte de color | Medio, y sólo para Mago |
| **Robo de vida** | Sed de sangre | Bajo |

#### ⚠️ La advertencia que hay que atender ANTES de la Fase 17

**La especificación dice "proyectil" en todas partes. Hoy el disparo es un
rayo instantáneo.**

No es lo mismo. Un rayo pregunta *"¿a quién le pego ahora?"* y responde al
instante; un proyectil es un objeto que viaja, que puede errarle a algo que
se movió, y que puede rebotar. **Cinco de las quince cartas de Gus necesitan
que la bala sea un objeto que viaja**: tiro doble, diagonales, rebote, rebote
en pared y Muerte Nova.

Si la Fase 17 construye el combate automático sobre el rayo instantáneo que
hay, la 19B va a tener que **rehacer el disparo entero**. Y la decisión no es
obvia, porque choca con **D-36**:

> D-36 dice que el tiro no falla nunca salvo que haya una barrera. Un
> proyectil que viaja **sí puede errar** si el zombi se corrió.

**Mi lectura, para discutir y no para dar por cerrada:** las dos cosas
conviven si se separan *el tiro apuntado* de *los tiros extra*. El tiro
principal va al blanco elegido y no falla (D-36); los proyectiles extra
—diagonales, rebotes— vuelan en una dirección y sí pueden errar, que es
exactamente lo que los hace una decisión y no un número.

Eso hay que decidirlo en la **17.3**, no en la 19B, porque decide cómo se
escribe el disparo. Está anotado ahí.

**Y una cosa que hay que decir:** `src/combat/projectile.js` se borró en la
16.3, el mismo día. Era el cohete de la bazooka —uno solo, con radio de
explosión— y lo que la 19B necesita es otra cosa: muchos, con rebote y
atenuación. Rehacerlo es más barato que haberlo arrastrado, pero el archivo
viejo está en Git por si sirve de punto de partida.

#### 📇 Las veintitrés cartas, con los números exactos

Están acá y no sólo en el `.txt` **a propósito**: son el contenido del juego, y
el contenido del juego vive en el plan. El archivo
[`documentacion/habilidades/Descripcion de las habilidades.txt`](habilidades/Descripcion%20de%20las%20habilidades.txt)
es el original de Gus y manda si hay diferencia.

**GUERRERO** — 6 cartas. Sólo para personajes de proyectil físico. **Se acumulan.**

| Carta | Qué hace | Costo | Texto de la carta |
|---|---|---|---|
| **Disparo múltiple** | +1 **repetición**: un proyectil más justo después del anterior | −10 % daño base, −15 % velocidad de ataque | *"Dispara una proyectil más cada vez"* |
| **Tiro doble** | +1 **carril** hacia adelante | −25 % daño base | *"Proyectil hacia adelante +1"* |
| **Disparos diagonales** | +2 **carriles**: uno en diagonal a cada lado | — | *"Proyectiles diagonales +1"* |
| **Ataque crítico (Premium)** | +10 % probabilidad de crítico, +40 % daño crítico | — | *"¡Aumentó la posibilidad de critar y el daño de los crít"* |
| **Ataque crítico** | +5 % probabilidad, +20 % daño crítico | — | *"Aumenta la probabilidad de crit y el daño de los críticos"* |
| **Sed de sangre** | Recupera **1,5 % de la vida base del enemigo** al matarlo | — | *"Absorves HP cuando matas al enemigo"* |

**MAGO** — 8 cartas. **Los cuatro elementos son excluyentes entre sí**: elegir
otro reemplaza al anterior, no se suman. **Los cuatro orbes sí se acumulan** y
funcionan con cualquier elemento o sin ninguno.

| Carta | Qué hace | Texto de la carta |
|---|---|---|
| **Disparo Rayo** | +25 % daño por impacto. El enemigo brilla **amarillo** | *"Tus ataques causan efecto Rayo"* |
| **Disparo Hielo** | Congela hasta que lo ataquen o **2 s**. +10 % daño. Capa **celeste**. No acumula: reimpactar reinicia el contador | *"Ralentiza a los enemigos"* |
| **Disparo Veneno** | **35 % de daño por segundo durante 8 s**. Capa **violeta**. No acumula: reimpactar reinicia | *"Tus ataques causan efecto veneno"* |
| **Disparo Fuego** | **18 % cada 0,25 s durante 2 s**. Capa **roja**. No acumula: reimpactar reinicia | *"Tus ataques provocan un efecto fuego"* |
| **Círculo de Fuego** | 2 bolas orbitando, **75 % del daño actual** + efecto Fuego. Aplica siempre | *"Dos orbes de llama rodean a tu alrededor"* |
| **Círculo de Hielo** | 2 bolas orbitando, 75 % + congelación. Aplica siempre | *"Dos orbes de hielo rodean a tu alrededor"* |
| **Círculo de Veneno** | 2 bolas orbitando, 75 % + veneno. Aplica siempre | *"Dos orbes venenosos rodean a tu alrededor"* |
| **Círculo de Rayo** | 2 bolas orbitando, 75 % + efecto. Aplica siempre | *"Dos orbes de rayos circulan a tu alrededor"* |

**PROPIEDADES GENERALES** — 9 cartas. Las ven **las dos clases**. **Se acumulan.**

| Carta | Qué hace | Texto de la carta |
|---|---|---|
| **Rebote** | Los proyectiles rebotan hasta **3 veces** entre enemigos cercanos, **−30 % de daño por rebote** | *"Tus ataques rebotan entre los zombies"* |
| **Rebote pared** | Rebotan en las paredes **una sola vez**, **−50 % después del rebote**. Al segundo impacto de pared desaparecen | *"Los proyectiles rebotan contra las paredes"* |
| **Muerte Nova** | Los muertos disparan **8 proyectiles equidistantes** al **30 % de daño** | *"Los enemigos explotan en rayos tras la muerte"* |
| **Mejora de Ataque (Premium)** | **+30 %** del daño base, aditivo | *"¡Ahora puedes hacer un daño más alto!"* |
| **Mejora de Ataque** | **+15 %** del daño base, aditivo | *"Aumenta ligeramente tu ataque"* |
| **Velocidad de Ataque (Premium)** | **+25 %** de la velocidad base, aditivo | *"¡Ahora puedes atacar más rápido!"* |
| **Velocidad de Ataque** | **+12,5 %** de la velocidad base, aditivo | *"Aumenta ligeramente la velocidad de ataque"* |
| **Aumentar HP** | **+20 %** de la vida máxima base. **No cura nada**: sube el techo | *"¡Máx. HP aumentado!"* |
| **Sanar** | Restaura el **40 %** de la salud | *"Restaura parcialmente HP"* |

**Las reglas del sorteo, textuales:** tres cartas por control, se elige una;
sólo aparecen las de la clase del personaje más las generales; **una carta ya
tomada no vuelve a salir en la partida**.

**Dos cosas de esta lista que la demo tiene que mirar.**

*"Sanar" es la curación que D-29 borró.* El botón de curarse se fue en la
16.1 y `Pose.CURARSE` se borró en la 16.3. Esta carta la trae de vuelta, pero
cambiada y mejor: no es un recurso que se administra, es **un premio de una
sola vez**. No contradice a D-31 —el daño sigue sin regenerarse solo— y no
devuelve ningún botón. Lo que sí necesita es que el daño de Gus se pueda
reducir desde afuera del combate, que hoy no está conectado. Tarea 19B.12.

*"Aumentar HP" y "Sanar" son distintas y no hay que mezclarlas.* Gus pidió el
8/11 que la carta deje de llamarse "HP Boost", y tiene razón: el problema era
justamente que las dos se confunden, y "Boost" no dice qué sube. Una sube el
techo, la otra llena lo que falta. Con 120 de vida base, Aumentar HP lleva el
máximo a 144 **sin curar nada**: tomarla con 30 de vida deja al jugador con 30
de 144, que se va a sentir como una carta que no hizo nada. Es el mismo
síntoma de D-44 y la misma solución: el texto de la carta (19B.5).

#### ⚠️ Lo que la 17.3 ter dejó medido, y hay que mirar con la carta en la mano

**El abanico de carriles queda cargado a un lado cuando son pares.** El
carril 0 tiene que ir derecho —es el tiro apuntado, el que no falla
(D-36)— así que los extras se abren alternando: `0, +12, −12, +24…`

Con cantidad impar cierra simétrico. Con cantidad **par** sobra uno de un
lado, y el caso más común de todos es el peor: **`tiro doble` da dos
carriles, o sea `0` y `+12`. Siempre a la derecha.**

No es un error y no se puede "arreglar" acá: no hay forma de centrar un
abanico par alrededor de un rayo fijo. Si jugando se lee como que el arma
apunta torcido, la salida es que `tiro doble` abra a **±6** y mueva el rayo
apuntado al centro del par — **y eso cambia D-36**, así que es una decisión
y no un ajuste. Está fijado con números en `rafaga.test.js` para que la 19B
se tropiece con él cuando la carta exista.

#### 🔢 El balance: lo que cambió al entender para qué sirven las cartas

Esta sección decía que había un problema de números y proponía subir los
porcentajes. **La explicación de Gus del 8/11 la corrigió entera, y el
razonamiento quedó escrito en D-44.** Resumido:

- El eje del **conteo** (tiro doble, disparo múltiple, diagonales)
  **multiplica**; el eje del **daño** suma sobre la base.
- Una carta de daño vale `proyectiles ×` su porcentaje. Con un proyectil, el
  Premium regala 7,5 de daño por ráfaga; con ocho, regala 60.
- Por eso una carta Premium sola no se nota, **y está bien que no se note**:
  las cartas de daño son el multiplicador del final de la partida, no del
  principio.
- Lo que hay que arreglar no son los porcentajes: es **el sorteo**, para que
  una carta de daño no salga cuando todavía no hay proyectiles que multiplicar.

Y el techo está puesto por la regla de no repetir: **8 proyectiles por ráfaga
como máximo absoluto** (D-45). Ese número es el presupuesto de toda la fase.

#### Las tareas

- [x] **19B.1 El sistema.** ✅ *22/11/2026 — `src/cartas/catalogo.js` (las 23, dato puro) y `src/cartas/modificadores.js` (la cuenta). 29 pruebas* Las cuatro reglas están: aditivo, exclusión mutua, límite por clase y no repetir. Y una quinta que no estaba pedida y apareció probando: **los ejes se suman en el orden del catálogo, no en el que se tomaron**, porque en coma flotante sumar no es asociativo y el mazo entero al revés daba 27,500000000000004 contra 27,499999999999996. Aflojar la prueba a "casi igual" habría obligado a elegir cuánto es casi
- [x] **19B.2 Las tres cartas.** ✅ *28/11/2026 — `src/ui/cartas.js`, `State.CARTAS` y el enganche a `CONTROL_ABIERTO`. 12 pruebas en el perfil de celular.* Es **un estado propio y no una pausa**: en pausa se puede reiniciar o irse al menú, y con una decisión a medio tomar eso deja el juego corriendo con tres botones encima. La esclusa sigue sin saber que las cartas existen, como estaba preparado desde la 19A.10. Y el arma recibe los modificadores **como función**, no como números: una carta tomada en el control 3 vale desde el tiro siguiente y no desde la partida siguiente
- [ ] **19B.3 Críticos.** Probabilidad y multiplicador. Base 0 %, y las cartas lo suben
- [ ] **19B.4 Estados sobre el zombi** — fuego, hielo, veneno, rayo: daño en el tiempo, congelación y tinte de color. **Sólo si hay un personaje Mago**, así que puede esperar a la Fase 15
- [x] **19B.5 La pantalla.** ✅ *28/11/2026* Apiladas y no en tres columnas, y está medido: en vertical, tres columnas dejan cada carta en 110 px de ancho y el texto que explica qué hace no entra. Cruzando la pantalla entera van icono a la izquierda, nombre y descripción a la derecha. Sin botón de confirmar —un toque más en el peor momento, y no protege de nada— pero **sí** con confirmación visual, porque sin ella el juego se reanuda antes de que el jugador vea qué tomó. El filo izquierdo lleva el color del eje: es lo que hace ver que son tres cosas distintas y no tres números
- [x] **19B.6 Los iconos, dibujados de cero.** ✅ *28/11/2026 — `src/cartas/iconos.js`, los 23 en SVG, 9 pruebas.* Son SVG **en código y no archivos en `public/`**, y el motivo que decide es el tercero: se pueden probar. Hay una prueba de que **ningún icono es igual a otro**, que es el error natural acá —varios son variaciones del mismo: los cuatro orbes, las dos de ataque, las dos de velocidad— y produce dos cartas distintas que se ven iguales, o sea que el jugador elige mal y no es su culpa. Los otros dos motivos: 23 archivos chicos son 23 pedidos justo cuando el jugador terminó de pelear, y un SVG en línea hereda el color del CSS. ⚠️ Las imágenes de `documentacion/habilidades/` siguen siendo referencia y **no entran a `public/`**: modificarlas no las vuelve usables
- [x] **19B.7 Qué se ve durante la partida.** ✅ *28/11/2026* Una fila de iconos de 26 px arriba. **Sólo iconos: sin nombres y sin números**, porque la pregunta que contesta es *qué tengo* y se mira de reojo corriendo; *cuánto da cada cosa* ya lo contestó la pantalla de elección con el juego detenido. Entran cinco y después un «+2»: siete iconos al lado del objetivo y la brújula empujaban la fila a dos renglones, que es lo que la 19C.2 vino a arreglar
- [x] **19B.8 Al morir se pierde todo** ✅ *28/11/2026, con la prueba que recorre el camino del jugador: morir, tocar REINTENTAR y verificar que el mazo quedó vacío, el techo de vida volvió a 120 y el arma a un carril.* También al volver desde un control, no sólo al arrancar de cero: el reloj ya seguía corriendo (D-14) y ahora además se van las mejoras, así que volver al control 4 es una partida distinta y no un reintento gratis
- [x] **19B.9 El sorteo con forma** (D-44, D-48). ✅ *28/11/2026 — `src/cartas/mano.js`, 17 pruebas.* Las dos reglas quedaron: **(a)** las tres cartas de una mano salen de **tres ejes distintos** —conteo, daño, ritmo, aguante, caos— porque tres del mismo eje no son una decisión; **(b)** las tres del **primer** control salen del eje del conteo, porque una carta de daño con un solo proyectil no se nota (D-44), y ahí la cuenta cerró sin forzar nada: el eje del conteo tiene **exactamente tres cartas**. Y la tercera —que el aguante entre más seguido con poca vida— está, con el peso en 3 y **una prueba de que no sale siempre**, que es el error opuesto y es peor porque no se ve. Lo que apareció escribiéndolo: **se sortea el EJE y después la carta**, porque `daño` tiene cuatro cartas y `ritmo` dos, así que sortear cartas hacía que `daño` saliera el doble de seguido **sin que nadie lo hubiera decidido**. Para el teléfono queda un solo número: el peso 3
- [ ] **19B.14 ¿"Sanar" se puede repetir?** (D-48 bis). Con el daño permanente de D-31 y los 1.600 m de D-46, hoy hay **una sola cura en toda la partida**, y nadie lo decidió: salió de tres decisiones separadas. Mi voto es que sea la única carta exenta de la regla de no repetir, porque no agrega proyectiles y no toca el techo de D-45. Se decide jugando
- [ ] **19B.10 El presupuesto de proyectiles** (D-45). Ocho por ráfaga, hasta 32 impactos con rebote, más 8 por muerte con Muerte Nova, a 2,5 ráfagas por segundo: del orden de **20 proyectiles nuevos por segundo**. Hace falta una reserva de objetos como la de los zombis —que no crece— y un tope duro de proyectiles vivos. **Medido con `tools/medir-memoria.mjs` en el peor caso**, no estimado
- [x] ~~**19B.11 ¿Las cartas se repiten o suben de nivel?**~~ — **cancelada por D-46.** Hacía falta sólo si los controles pasaban a 16. Son 7, y 7 cartas de un pool de 15 no agotan nada. La regla de no repetir queda intacta y con ella el techo de 8 proyectiles de D-45
- [x] **19B.12 Conectar la curación** ✅ *28/11/2026* `heal()` existía desde el botón de curarse de la 16.1 y no lo llamaba nadie; ahora lo llama la carta, una sola vez y al tomarla. Lo que **no** estaba previsto y apareció haciéndolo: **el techo de vida dejó de ser una constante.** `PLAYER.maxHealth` estaba leído directo en tres lugares, y uno era la barra del HUD: con *Aumentar HP* tomada, la barra se habría dibujado al 120 % —desbordada y clavada— con la vida llena. El techo ahora viaja en el evento de daño, porque el HUD no conoce al jugador y no puede preguntárselo
- [ ] **19B.13 Robo de vida** para "Sed de sangre": 1,5 % de la vida base del enemigo al matarlo. Con zombis de 100 son 1,5 por muerte, así que el número hay que mirarlo jugando — una cuadra de ocho zombis devuelve 12 de 120

**Criterio de salida de la 19B**

- [x] Al llegar a un control aparecen tres cartas y el juego espera — *`State.CARTAS`, que no es la pausa*
- [x] Elegir una la aplica al instante y sin que el jugador toque nada más — *el arma pide los números en cada disparo, así que vale desde el tiro siguiente*
- [x] Las quince cartas de Guerrero conviven en cualquier orden, y el resultado no depende del orden en que se tomaron (D-44) — *y EXACTAMENTE, no "casi": ver 19B.1*
- [x] Tomar tres cartas del eje del conteo da **4 carriles y 8 proyectiles**, verificado con la fórmula de D-44 — ⚠️ *el criterio decía "exactamente 4 proyectiles" y la cuenta da 4 **carriles**: 1+1+2 carriles por 1+1 repeticiones son 8. Queda corregido acá, que es justo el tipo de confusión que la fórmula existe para evitar*
- [ ] El peor caso —8 proyectiles, rebote y Muerte Nova sobre una cuadra llena— se mide y entra en el presupuesto de la Fase 13
- [x] Ninguna carta se repite en la misma partida, verificado con una prueba — *con una excepción decidida: el elemento REEMPLAZADO vuelve al mazo, porque si no, cambiar de elemento costaría perder para siempre el que dejaste*
- [ ] Una carta elegida se nota **jugando**, sin mirar números
- [x] Morir devuelve las estadísticas estándar, verificado con una prueba — *`reiniciar()` vacía las tomadas; falta engancharlo al reinicio de la misión, que es la 19B.8*
- [x] Se ve en todo momento qué mejoras se llevan puestas — *fila de iconos, cinco y después «+2»*
- [x] Las tres cartas se leen y se eligen con un pulgar en el teléfono — *verificado en el perfil de celular: 76 px de alto, enteras en pantalla, y el toque llega a la carta y no a una capa encima. **Falta leerlas con un pulgar de verdad***
- [x] Ningún valor de `balance.js` quedó modificado en disco — *se toma el mazo entero y se compara la tabla antes y después*

---

## ⬜ FASE 19D — Lo que pidió Gus el 28/11

> 🗣️ **Cinco cosas, y tres de ellas cambian reglas cerradas.** Gus jugó la
> versión del 22/11 y pidió: que los zombis no aparezcan todos del mismo
> lugar, que corran más lento, que **haya alguno que arroje cosas**, que el
> tramo sea de **una cuadra y no de dos**, y que **no aparezcan todos a la
> vez sino de a poco**.
>
> Las dos últimas son la misma idea mirada desde dos lados, y es la idea
> importante de toda la tanda: **la presión de una cuadra no es una cantidad,
> es un caudal.**

### 🔴 D-50 — El tramo es UNA cuadra: la esclusa cada 100 m

**Qué dijo Gus:** *"quiero que la fase, en vez de durar 200 metros, que es
más o menos dos cuadras, sea una cuadra nada más, 100 metros. Que ahí se
termine."*

**Qué cambia.** `CUADRAS_POR_TRAMO` pasa de 2 a 1, y con eso el recorrido
pasa de **7 controles a 15**. Las dieciséis cuadras y los 1.600 m de D-46 no
se tocan: lo que cambia es cada cuántos metros hay una puerta.

**Por qué es mejor, y no es sólo más corto.** Un tramo de dos cuadras con
giro obliga a limpiar una esquina que el jugador ya pasó: el contador dice
«quedan 2» y los dos están a ciento cincuenta metros atrás, del otro lado de
una esquina que no se ve. Con una cuadra, **todo lo que hay que matar está en
la recta que el jugador está mirando.** La esclusa deja de necesitar que el
jugador se acuerde de por dónde vino.

**Lo que se cae solo.** Los textos de objetivo y las puertas se arman del
trazado, así que se ajustan sin tocarlos (18.5). Lo que **no** se ajusta
solo son dos cosas, y están abajo: la cantidad de zombis y el mazo.

**La consecuencia que hay que atender, y es la que nadie habría buscado:**
con 15 controles y **un mazo de 15 cartas**, la regla de no repetir se queda
sin cartas en el control 13. Es exactamente el problema que la 19B.11 tenía
previsto y que D-46 había cancelado *porque los controles eran siete*. Vuelve,
y vuelve con el número justo. Se resuelve en la 19D.5.

### 🔴 D-51 — Los zombis de una cuadra entran de a uno, con cadencia

**Qué dijo Gus:** *"que no aparezcan todos al mismo tiempo, sino que vayan
apareciendo cada X cantidad de segundos, así si uno no los elimina rápido se
van acumulando, y si los va eliminando se va poniendo al día y tiene más
chance de sobrevivir."*

**Esto no es un ajuste de aparición: es una mecánica nueva, y es buena.** Lo
que describe Gus es una **cola**: la cuadra tiene un caudal de entrada fijo y
el jugador tiene un caudal de salida que depende de su puntería y de sus
cartas. Si mata más rápido de lo que entran, la cuadra se despeja y la puerta
abre; si mata más lento, se le juntan encima.

Y tiene una propiedad que el sistema de hoy no tiene: **el jugador puede
remontar.** Hoy los dieciséis están ahí desde el principio, así que una
cuadra mal empezada se pelea mal hasta el final. Con cola, aflojar un segundo
se paga y recuperarse es posible — que es la diferencia entre difícil y
injusto.

**Lo que decide todo es un número**, y hay que mirarlo en el teléfono: los
segundos entre entradas. Con 1,6 s por muerte (D-31) y una cuadra de diez,
un zombi cada 2 s significa que el jugador va ganando de a 0,4 s por muerte
y la cuadra dura unos veinte segundos. Un zombi cada 1,2 s significa que
nunca se pone al día.

### 🟡 D-52 — No todos aparecen por el mismo agujero

**Qué dijo Gus:** *"en la fase 1 salen como 10 zombis del mismo lugar, y la
gracia es que salgan de forma aleatoria."*

**Y tiene razón, y sé por qué pasa.** Desde la 19C.6 dos tercios de los
zombis son emboscadas: no tienen lugar hasta que el jugador llega, y entonces
se lo buscan **cerca, adelante y tapado**. Las tres condiciones a la vez son
muy exigentes, así que en una cuadra concreta suele haber **un solo lugar que
las cumpla** —el mismo auto, el mismo zaguán— y los once salen de ahí, uno
por cuadro.

Lo que falta es una regla que ya debería haber estado: **dos emboscadas
seguidas no pueden salir del mismo lugar.** Se guarda dónde salieron las
últimas y se pide separación.

### 🟡 D-53 — Los zombis corren más lento

**Qué dijo Gus:** *"que caminen un poquito más lento, porque corren muy
rápido y se complica cuando se juntan todos."*

Es la tercera vez que este número se mueve, y conviene ver la serie completa
porque cuenta algo: **2,9 → 5,2 → 4,4 → ahora.** No es que no se sepa
elegirlo: es que depende de **cuántos hay**, y la cantidad cambió dos veces
en el medio. Con cinco zombis lentos, 5,2 era necesario; con dieciséis que se
juntan, 4,4 sigue siendo mucho.

Y con D-51 la velocidad importa menos, que es lo interesante: si los zombis
entran de a uno, la presión la pone el caudal y no la velocidad. La velocidad
pasa a decidir otra cosa —si se puede abrir hueco para frenar y disparar
(D-30)— que es lo que Gus pidió en la 19C.2 y hay que conservar.

### 🟡 D-54 — Hay un zombi que arroja cosas

**Qué dijo Gus:** *"me gustaría que haya algún zombi que arroje cosas, que
arroje botellas o algo. No que sean muchos: en la primera etapa, dos o tres
nada más. Que esos vayan más lento y puedan arrojar cosas, así no sólo te
tenés que cuidar de los que vienen."*

**Es el primer enemigo con una decisión distinta, y eso es lo que aporta.**
Hoy todos los zombis hacen lo mismo: te buscan y te muerden, así que la única
pregunta es *dónde me paro*. Uno que tira botellas desde lejos cambia la
pregunta: **quedarse quieto para disparar al que viene te deja quieto para el
que tira.** Es presión sobre el único momento en que el juego te pide estar
inmóvil (D-28), y por eso vale más que un zombi más fuerte.

Las reglas, de lo que dijo Gus:

| | |
|---|---|
| Cuántos | 2 o 3 por cuadra, no más. Es una amenaza de fondo, no la cuadra |
| Velocidad | Más lento que el normal: el costo de tirar de lejos |
| Alcance | Tira desde más lejos de lo que ve un zombi normal |
| Lo que tira | Una botella: vuela, tarda, **y se puede esquivar** |

**Y una cosa que hay que decidir ahí:** la botella tiene que poder esquivarse,
o es daño que llega sin que el jugador pueda hacer nada. Que vuele despacio y
se vea salir es lo que la convierte en información en vez de en impuesto.

### Las tareas

- [x] **19D.1 Repartidos, y de a poco.** ✅ *28/11/2026 — `src/enemies/caudal.js` y `HORDA` en el balance. 14 pruebas nuevas y una en navegador que cuenta entradas cuadro a cuadro.* La cadencia es de **2,0 s**, y el número no se eligió a ojo: matar un zombi cuesta 1,6 s (cuatro tiros a 0,4 s, D-31), así que 2,0 le deja al jugador 0,4 s de ganancia por muerte. **Hay una prueba de que el caudal de entrada es menor que el de salida**, porque si se invirtiera la cuadra no se podría despejar y con la esclusa eso es una partida que no termina. Y lo que apareció haciéndolo: los diez del mismo lugar **no eran azar**, eran las tres condiciones de la emboscada (cerca, adelante y tapada) dejando un solo punto válido por cuadra; ahora se recuerdan los tres últimos y se piden 12 m de separación, con la misma válvula de tiempo que el resto. ⏳ *Lo que falta es el teléfono: si la calle se siente vacía al arrancar, la perilla es la cadencia*
- [x] **19D.2 Más lentos** (D-53). ✅ *28/11/2026 — persecución de 4,4 a **3,6**, y caminando de 1,3 a **1,1**.* La serie completa es **2,9 → 5,2 → 4,4 → 3,6**, y cuenta algo: el número no es difícil de elegir, **depende de cuántos hay**, y la cantidad cambió dos veces en el medio. Lo que permitió bajarlo sin perder presión es el caudal de la 19D.1: si entran de a uno, la presión la pone el caudal y la velocidad queda libre para decidir lo único que le toca, que es si se puede abrir el hueco donde uno frena y dispara. La prueba nueva es la cuenta del bucle entero: con 2,4 m/s de ventaja, **dos segundos y medio de corrida compran una muerte**; con 5,2 eran 5,1 s, que es exactamente lo que Gus describió como que no le daba tiempo. 3,6 es el techo de lo lento que puede ser: con 3,0 la ventaja sería de 3,0 y el barrio se cruzaría caminando otra vez
- [x] **19D.3 El tramo de una cuadra** (D-50). ✅ *28/11/2026 — 7 controles pasan a **15**.* Y tres cosas que no estaban en el pedido y había que arreglar para que el cambio no rompiera nada en silencio: **(a)** la curva de dificultad era una lista de ocho números a mano, así que del noveno tramo en adelante devolvía `undefined` y la mitad del recorrido habría tenido la misma dificultad — ahora es una forma calculada; **(b)** los zombis por cuadra bajan de 16-22 a **8-12**, porque el tramo pasó a medir la mitad y porque con el caudal la cantidad ya no pone la presión, sólo decide **cuánto dura la cuadra** (ahora 20 a 28 s, con prueba); **(c)** los carteles iban en todas las puertas, que con 15 habría sido **un cartel en cada esquina** y borraba lo único que los hace valer algo (D-40) — ahora es una regla por prioridad y hay una prueba de que no hay dos en cuadras seguidas, propiedad que nunca se había escrito porque con 7 puertas se cumplía sola
- [ ] **19D.4 El zombi que arroja** (D-54). La variante, su proyectil y el daño
- [ ] **19D.5 El mazo con 15 controles.** Lo que D-50 reabre: hay 15 cartas y 15 controles. Mi propuesta, para discutir: **las cartas de número se pueden repetir una vez agotado el mazo; las de conteo, nunca.** Así el techo de 8 proyectiles de D-45 queda intacto —que es lo que sostiene el presupuesto de memoria de toda la fase— y las últimas manos siguen siendo tres cartas y no una

---

## ⬜ FASE 20 — Los assets del banco

**Objetivo:** meter en el juego lo que sirve de los 461 MB de `_assets/`, con
la regla de D-33. **Absorbe seis tareas de la 12R:** 12R.8 (vehículos),
12R.11 (Gus), 12R.12 (zombis), 12R.13 (armas en la mano), 12R.14 (objetos del
piso, que muere con los ítems) y 12R.A (el barrido de assets).

### Primero: el convertidor NO es un bloqueante. Lo medí

Dije que faltaba un convertidor por Blender y que era bloqueante. **Lo medí y
me equivoqué en el diagnóstico.** Blender no está instalado, es verdad, pero
el problema no es el formato: es el peso, y el peso tiene otra cura.

**Lo que mide `tools/inspeccionar-glb.mjs`**, que escribí para esto, sobre el
zombi estándar:

| | |
|---|---|
| Peso | 3,97 MB |
| **Texturas** | **2,75 MB — el 69 %** · tres PNG de 1024×1024 (base, normal, metallic-roughness) |
| Geometría | 1,05 MB · 14.572 triángulos, 21 huesos |
| Animación | 0,11 MB · **6 animaciones ya nombradas**: Walk, Run, Swipe, Bite, Stumble, Die |

**Tres cosas que esto cambia.** Primero: **Gus se ve a 43 píxeles de alto en
el teléfono**, y para 43 píxeles una textura de 1024×1024 es veinticuatro
veces más de lo que hace falta; a 256×256 esos 2,75 MB se vuelven ~0,17 MB.
Segundo: el estilo es **low-poly mate** (D-33), así que el mapa de normales y
el de metallic-roughness **no se usan**; tirarlos es gratis y es ganancia
directa. Tercero: el zombi **ya trae las seis animaciones que la Fase 17
necesita**, con los nombres puestos. No hay que animar nada.

Resultado: **3,97 MB → ~1,2 MB sin instalar nada y sin tocar la geometría.**
Y eso lo hace un script propio, porque quitar imágenes de un `.glb` es
cirugía de JSON y buffers, no procesamiento de imagen.

**Y los `.fbx` tampoco son un problema.** Los 355 archivos `.fbx` del banco
son **Kaydara FBX Binary** —el formato que todos los convertidores soportan—
y pesan kilobytes: el taxi, 0,08 MB; un banco de plaza, 0,02 MB. Tres salidas,
de más barata a más cara, y se prueban en ese orden:

| | Camino | Costo | Nota |
|---|---|---|---|
| 1 | **Poly Pizza.** Los autos y las armas son de **Quaternius, CC0**, y Poly Pizza los redistribuye en `.glb` por URL directa | **Cero.** No se instala nada | **Ya funcionó en este proyecto**: los dos árboles de la 12R.6 salieron de ahí |
| 2 | **FBX2glTF**, binario suelto | Una descarga | Si Poly Pizza no tiene el modelo exacto |
| 3 | **Blender** por línea de comandos | ~400 MB de instalación | Último recurso, y sirve igual para otras cosas |

**Lo que de verdad no hace falta convertir:** el banco tiene **170 archivos
`.glb`/`.gltf`**. Eso ya cubre el zombi, los esqueletos, Gus, las animaciones
y todo KayKit. Lo único sin `.glb` son los autos, las armas y el CryptZombie.

### La regla de escala, que manda sobre todo lo demás (D-39)

**Gus es el patrón.** Ningún modelo entra sin medirse contra él, y el que no
calza se escala o no entra:

| | Contra Gus |
|---|---|
| Zombi normal y agresivo | La misma estatura, más o menos |
| Esqueletos | La misma estatura |
| Jefes | Algo más altos, y nada más |
| Todos | El mismo tipo de textura y el mismo acabado mate |

Y es más fácil de lo que parece, porque **la mayor parte del banco ya está en
esa escala**: KayKit y Quaternius exportan en metros con proporción humana.
El que hay que vigilar es el zombi de Meshy, que viene de otra pipeline.

**Esto también acota la 20.7.** Gus no se rediseña: el formato que tiene está
bien y gusta. Lo que la 20.7 hace es darle un modelo riggeado **con la misma
escala, las mismas proporciones y el mismo acabado** que el de hoy, más la
campera de cuero de D-24. Si el modelo nuevo no se parece al de hoy puesto al
lado, no entra.

### Las tareas

- [ ] **20.0 Medir a Gus.** Alto, ancho de hombros, y su alto en píxeles en el teléfono. Es la regla con la que se mide todo lo demás, y hoy el número que hay es 43 px de la 12R.1
- [ ] **20.1 El adelgazador.** `tools/adelgazar-glb.mjs`: tira las texturas que el estilo mate no usa, baja la que queda y reescribe el `.glb`. Código propio, sin dependencias. **Es la tarea que desbloquea el peso**, y reemplaza al convertidor que creía necesitar
- [ ] **20.1 bis Los `.fbx`, por el camino 1.** Buscar autos y armas de Quaternius en Poly Pizza como `.glb`. Si falta alguno, recién ahí se evalúa el camino 2
- [ ] **20.2 La regla de la carpeta.** `_assets/` en `.gitignore` ✅ *hecho el 7/11*. Falta una prueba que falle si alguna ruta del **juego** la menciona (las herramientas de medición sí pueden leerla)
- [ ] **20.3 Medir antes de elegir.** Con `tools/inspeccionar-glb.mjs` ✅ *hecho el 7/11*, que dice en qué se le va el peso a cada candidato. Las filas van a `ASSET_AUDIT.md`. Hereda la tabla de la 12R.A
- [ ] **20.4 El zombi estándar.** `skeleton-zombie-mobile.glb`, 100/10. Pasado por la 20.1 tiene que quedar en ~1,2 MB. **Trae sus seis animaciones**: Walk, Run, Swipe, Bite, Stumble, Die
- [ ] **20.5 El zombi agresivo.** CryptZombie, 120/20. Viene en formato Godot sin un solo `.glb`: es el único que no tiene salida por Poly Pizza, así que decide si hace falta el camino 2 o el 3
- [ ] **20.6 Los esqueletos.** KayKit_Skeletons, 0,25 a 0,35 MB, CC0. Mini-jefes
- [ ] **20.7 Gus.** Universal Base Characters + Universal Animation Library, las dos CC0. Buscar el cuerpo y la cara que más se acerquen a `Gus.jpeg` (D-24, cuero negro)
- [ ] **20.8 El arma de Gus.** Ultimate Gun Pack: hay **6 pistolas y 5 revólveres**. **Entregable: una lámina con los once renderizados, para que Gus elija.** Depende de la 20.1 bis
- [ ] **20.9 Los autos.** Realistic Car Pack, CC0, 7 modelos con taxi, sólo `.fbx`. Son los bloqueadores de bocacalles de la 18.7 y la cobertura de la 17. **Ya no son el control**: eso lo hace la puerta (D-37)
- [ ] **20.10 Los efectos.** pvfx-foundry, en hojas de sprites 2D: fogonazo, impacto, sangre. **`ExplosionFXFree` queda sin uso**: con la puerta corrediza de D-37 no explota nada. Vuelve a la Fase 15, por si algo lo necesita
- [ ] **20.11 Las animaciones.** Zombi: quieto, caminar, correr, atacar, morir. Gus: quieto apuntando, disparar, correr
- [ ] **20.12 El presupuesto.** Todos los modelos juntos, 12 MB como techo, de los 25 MB de descarga total. Se mide, no se estima
- [ ] **20.13 La atribución completa** en `ASSET_AUDIT.md`, antes de publicar

**Las licencias, verificadas el 7 de noviembre**

| Pack | Licencia | Entra |
|---|---|---|
| skeleton-zombie 1.0.0 | Propia, uso comercial embebido, crédito opcional. **No se puede redistribuir como asset suelto** | ✅ |
| CryptZombie 1.0.1 | G4G v1.0, uso comercial, sin atribución obligatoria. **Igual: no redistribuir suelto** | ✅ |
| KayKit (City Builder, Skeletons, Animations, Weapons) | **CC0** | ✅ |
| Quaternius (Guns, Cars, Base Characters, Animation Library) | **CC0** | ✅ |
| Bestiary — Dungeon Monsters | Quaternius Asset License v1.0, comercial, sin crédito | ✅ |
| pvfx-foundry | **CC0** sobre las hojas de sprites y los manifiestos | ✅ |

**La única cosa a cuidar:** los dos packs de zombis prohíben redistribuir los
archivos *como colección de assets*. Embeberlos en el juego publicado está
permitido y es exactamente lo que vamos a hacer, pero el `.glb` convertido va
en `public/modelos/` y nunca en una carpeta que parezca un pack para bajar.

**Las dos decisiones que esta fase tiene que cerrar**

**¿Universal Animation Library o KayKit_Character_Animations?** Mi lectura es
**Universal**, y el motivo es la escala: es de proporción humana y la 12R
tiene todo medido contra una puerta de 2,10 m y un auto. KayKit es chibi, de
cabeza grande, y metido en esta escena rompería la única cosa que la 12R
consiguió, que es que nada flote ni se hunda. Pero hay que verlo antes de
decidir: la 20.7 lo pone en pantalla y se mira.

**¿Qué hacemos con KayKit_City_Builder_Bits?** Era el respaldo por si no se
conseguía Buenos Aires. **Para fachadas: no.** Es otro estilo, y las fachadas
de la 12R.4 y la 12R.5 ya están hechas con la paleta medida: reemplazarlas
por un kit genérico es tirar dos tareas terminadas para quedar peor. **Para
mobiliario y props: sí** —bancos, cajas, cestos, bases—, pasados por la
paleta como se hizo con los árboles.

**Criterio de salida**

- [ ] Ninguna ruta del código menciona `_assets/`, y hay una prueba que lo verifica
- [ ] Cada modelo que entró tiene su fila en `ASSET_AUDIT.md` con licencia y atribución
- [ ] El zombi se distingue de Gus de un vistazo, **estando a su misma altura**
- [ ] El Gus nuevo, puesto al lado del de hoy, se reconoce como el mismo personaje
- [ ] Ningún modelo quedó fuera de la escala de Gus, jefes aparte
- [ ] Todos comparten el mismo acabado mate
- [ ] El arma se ve en la mano y no se despega
- [ ] La escala de Gus coincide con puertas, autos y veredas
- [ ] Los modelos juntos no pasan de 12 MB
- [ ] Nada mezcla estilos sin haber pasado por la paleta

---

## ⏸️ FASE 12R — La capa visual nueva

**En pausa hasta cerrar la Fase 17.** No se modela la mano que sostiene un
cuchillo que se está borrando.

**Qué es:** rehacer todo lo visual desde cero siguiendo `documentacion/visual/`.

### Las ocho que están hechas

- [x] **12R.0 — Banco visual y paleta.** 58 colores medidos de la referencia, 16 pruebas, y el banco para compararlos contra el original
- [x] **12R.1 — Cámara y encuadre.** 48° y 15 m con la mira 3 m adelante: Gus pasó de 29 a 43 px. Y la cámara ahora esquiva lo que la tapa aunque sea bajo
- [x] **12R.2 — Sol, cielo y atmósfera.** Tres luces con temperaturas distintas. Y apareció el error gordo: **el sol estaba a 17° creyendo que estaba a 73**
- [x] **12R.3 — El suelo.** Cordón con volumen, vereda con juntas, eje de doble mano y la bocacalle con cuatro ochavas. ⚠️ **La 18.2 la va a tener que retocar:** las ochavas están hechas para 90° y los giros nuevos no son de 90°
- [x] **12R.4 — Fachadas.** Planta baja con profundidad real. Y apareció por qué se veían lisas: **el relieve viejo sobresalía hacia adentro del edificio**
- [x] **12R.5 — Cartelería.** 31 carteles con texto de verdad, pared continua sin huecos, y los vidrios dejaron de ser agujeros negros
- [x] **12R.6 — Árboles.** Tronco que se abre en ramas y copa de cinco volúmenes irregulares
- [x] **12R.7 — Mobiliario urbano.** Cables cruzando la calle. **Murió `src/world/lighting.js`**

### Las que quedan, y a dónde se fueron

| | Tarea | Estado |
|---|---|---|
| ➡️ | 12R.A — Barrido de assets | **Se la lleva la 20.3** |
| ➡️ | 12R.8 — Vehículos | **Se la lleva la 20.9** (Realistic Car Pack) |
| ⬜ | 12R.9 — Abandono: vallas, escombros, bolsas, grafiti | Queda. Y crece: ahora bloquea bocacalles (18.7), con el vocabulario de la contención (D-43) |
| ⬜ | 12R.10 — Composición de la cuadra | Queda. Y crece: dieciséis cuadras en vez de tres. Con la ventana de D-42 se construyen cuatro por vez, así que el trabajo es hacer **una cuadra tipo que se repita bien**, no dieciséis a mano |
| ➡️ | 12R.11 — Gus | **Se la lleva la 20.7** |
| ➡️ | 12R.12 — Zombis | **Se la llevan la 20.4 a la 20.6** |
| ➡️ | 12R.13 — Armas en la mano | **Se la lleva la 20.8**, y es sólo una arma |
| ❌ | 12R.14 — Objetos del piso | **Muere con los ítems** (16.1) |
| ⬜ | 12R.15 — HUD | **Se rehace de cero en la 16.8.** El HUD que iba a arreglar casi no existe más |
| ⬜ | 12R.16 — Medición y cierre | Queda, al final de todo |

### Criterio de salida de la fase

**Entorno**

- [ ] Calzada, cordón y vereda claramente diferenciados
- [ ] Fachadas con ventanas, puertas y balcones de escala coherente
- [ ] Se lee como un barrio porteño, no como edificios genéricos
- [ ] Los árboles no son esferas verdes idénticas sobre cilindros
- [ ] Los autos tienen carrocería y ruedas visibles
- [ ] Nada flota ni se hunde
- [ ] Variedad de alturas, colores, distancias y siluetas
- [ ] La iluminación crea volumen
- [ ] La cámara encuadra al personaje y deja leer la ruta
- [ ] Hay cartelería en español, legible, con los nombres de D-26

**Personajes**

- [ ] Gus no se lee como un conjunto de cubos
- [ ] Se le distingue ropa, calzado, cabeza, brazos y piernas
- [ ] Su escala coincide con puertas, autos y veredas
- [ ] Se mueve con animación real, o está declarado como provisional
- [ ] El zombi se distingue de Gus de un vistazo
- [ ] El arma se ve en la mano y no se despega

**Jugabilidad y costo**

- [ ] Los controles táctiles siguen funcionando, con el joystick a la derecha
- [ ] La misión sigue pudiéndose terminar
- [ ] Ninguna caja de colisión se movió sin decirlo
- [ ] Las llamadas de dibujo del peor caso están medidas
- [ ] No queda arte viejo sin usar en el repositorio

---

## ⬜ FASE 10 — Interfaz completa

**Objetivo:** que el juego tenga principio, menús y ajustes, no sólo partida.

- [ ] 10.1 Menú principal con título, jugar, ajustes y cómo se juega
- [ ] 10.2 Pantalla de controles, distinta según sea teclado o táctil
- [ ] 10.3 Ajustes: sensibilidad de cámara, ángulo, volumen, invertir eje Y
- [ ] 10.4 Guardar los ajustes en `localStorage`
- [ ] 10.5 Pantalla de carga con progreso real, no fingido
- [ ] 10.6 Pausa completa: continuar, reiniciar, ajustes, volver al menú
- [ ] 10.7 Revisar tamaño y posición de los botones con una mano real, en vertical
- [ ] 10.8 Verificar que nada quede tapado por el notch ni por la barra de gestos
- [ ] 10.9 Mensaje claro si el dispositivo no soporta WebGL
- [ ] 10.10 Manejar la pérdida de contexto de WebGL sin que el juego muera
- [ ] 10.11 Revisar la legibilidad de todos los textos en una pantalla chica
- [ ] 10.12 Unificar todos los textos en un solo archivo, en voseo rioplatense
- [ ] 10.13 Revisar que el HUD horizontal también funcione
- [ ] 10.14 **Nueva:** explicar las dos reglas que sin botón no se descubren jugando: que Gus dispara solo cuando se queda quieto, y que la puerta no abre hasta limpiar el tramo
- [ ] 10.15 **Nueva:** la pantalla de "de qué va esto": Gus va a buscar a Sergio mientras el ejército sella la ciudad cuadra por cuadra (D-41, D-43). Hoy el juego no cuenta por qué camina

**Criterio de salida**

- [ ] Todas las pantallas funcionan y ninguna traba el juego
- [ ] Los ajustes se guardan
- [ ] Todos los botones se alcanzan cómodamente con una mano
- [ ] Nada queda tapado por el notch en ningún teléfono probado
- [ ] El tercio central de la pantalla nunca queda tapado por un dedo
- [ ] Alguien que nunca lo jugó entiende la regla de quedarse quieto

---

## ⬜ FASE 11 — Audio

**Objetivo:** que el juego suene, y que el sonido aporte información.

- [ ] 11.1 `AudioManager` con canales separados: efectos, ambiente, interfaz
- [ ] 11.2 Verificar que el audio arranca después del toque inicial
- [ ] 11.3 Los sonidos mínimos de la demo (documento 02, sección 3), menos los de la bazooka y los ítems
- [ ] 11.4 Audio posicional 3D para los zombis
- [ ] 11.5 Variación de tono en los sonidos repetidos, para que no cansen
- [ ] 11.6 Ambiente de calle vacía en bucle
- [ ] 11.7 Gruñidos ocasionales de zombis fuera de la vista
- [ ] 11.8 Control de volumen y silencio total
- [ ] 11.9 Pausar el audio al pausar el juego o cambiar de pestaña
- [ ] 11.10 Todos los sonidos cortos en un solo archivo
- [ ] 11.11 Anotar cada sonido en el registro de licencias
- [ ] 11.12 **Nueva:** un sonido que marque el momento en que Gus pasa a estar quieto y empieza a disparar. Es información de juego, no adorno
- [ ] 11.13 **Nueva:** los tres sonidos de la esclusa — el chirrido de la puerta al abrirse, el golpe al cerrarse atrás, y el ruido seco de chocarla cuando todavía no abre. Los tres son información: "podés pasar", "ya no se vuelve" y "falta alguien"

**Criterio de salida**

- [ ] El audio arranca sin problemas en Chrome Android y en Safari iOS
- [ ] Se puede ubicar a un zombi de oído
- [ ] Ningún sonido cansa a los 10 minutos
- [ ] Todos los sonidos tienen su licencia registrada

---

## ⬜ FASE 13 — Optimización

**Objetivo:** que ande bien en el teléfono de referencia. **Nada se optimiza sin
una medición previa que lo justifique.**

- [x] 13.1 Medir el estado actual y anotar los números de partida ✅ *hecho el 7/11 con `tools/medir-memoria.mjs`*, y están en la tabla de abajo
- [ ] 13.2 Identificar el cuello de botella real: ¿CPU, GPU, memoria o descarga?
- [ ] 13.3 Reducir llamadas de dibujo agrupando geometría estática
- [ ] 13.4 Instanciado para lo que se repite (postes, autos, ventanas)
- [ ] 13.5 Texturas a KTX2/Basis
- [ ] 13.6 Geometría con compresión Draco
- [ ] 13.7 Revisar las sombras: distancia, resolución, qué proyecta y qué no
- [ ] 13.8 Niveles de detalle para los modelos lejanos
- [ ] 13.9 Reutilización de objetos para zombis y partículas
- [ ] 13.10 Carga progresiva: empezar antes de que cargue todo
- [ ] 13.11 Revisar fugas de memoria tras 10 reinicios seguidos
- [ ] 13.12 Sesión de 20 minutos: temperatura, batería, degradación
- [ ] 13.13 Probar en dos teléfonos distintos y dos navegadores
- [ ] 13.14 Probar con 4G real, no sólo con WiFi
- [x] 13.15 ~~carga del mapa por tramos~~ — **se adelantó a la 18.12** (D-42, D-47). La medición lo exigió: no es optimización, es la única forma de que el mapa de 1.600 m entre

**Los presupuestos que hay que cumplir**

**Lo medido el 7 de noviembre**, con `node tools/medir-memoria.mjs` sobre el
mapa de 3 cuadras. Es el punto de partida que pedía la 13.1:

| Métrica | Objetivo | Medido (3 cuadras) | Proyectado a **16 cuadras** (D-46) |
|---|---|---|---|
| Llamadas de dibujo | **< 150** | **238** (53 de sombra) | **~1.100** ❌ |
| Entidades en la escena | — | 2.621 | ~12.700 |
| Mallas dibujables | — | 2.262 | ~11.000 |
| Triángulos por frame | — | 167.924 | ~895.000 |
| Materiales | — | 133 | |
| Texturas en VRAM | — | 16,52 MB | |
| Vértices en VRAM | — | 4,5 MB | |
| Heap de JavaScript | — | 98 MB | |
| FPS sostenidos | ≥ 30 | | |
| Peor frame | < 50 ms | | |
| Descarga total | < 25 MB | | |
| De eso, modelos | < 12 MB | | |
| Tiempo hasta jugar en 4G | < 8 s | | |

**Y el reparto, que es lo que dice dónde trabajar:** la ciudad es el **86 %**
de las mallas, los 18 zombis el 10 % y Gus el 2 %. Con la construcción por
tramos de D-42 —ventana de cuatro cuadras— la columna de la derecha vuelve a
ser poco más que la del medio, y recién entonces bajar de 238 a 150 es un problema de
tamaño normal.

---

## ⬜ FASE 14 — Publicación de la demo

**Objetivo:** una URL que se pueda abrir desde cualquier teléfono.

- [ ] 14.1 Elegir dónde alojarla
- [ ] 14.2 Configurar la compresión del servidor
- [ ] 14.3 Configurar el caché para que la segunda visita cargue rápido
- [ ] 14.4 Página de inicio con título, descripción y requisitos
- [ ] 14.5 Verificar que todos los archivos cargan desde la URL publicada
- [ ] 14.6 Probar desde un teléfono con datos móviles, no con WiFi
- [ ] 14.7 Probar desde un teléfono que nunca abrió el juego (caché vacía)
- [ ] 14.8 Revisar que no haya ninguna clave ni credencial en lo publicado
- [ ] 14.9 Revisar que el registro de licencias esté completo
- [ ] 14.10 Forma de recibir comentarios de quien la pruebe
- [ ] 14.11 Etiquetar la versión estable en Git
- [ ] 14.12 **Nueva:** verificar que ningún archivo publicado venga de `_assets/`

**Criterio de salida**

- [ ] La URL funciona desde varios teléfonos y navegadores
- [ ] Carga en menos de 8 segundos con datos móviles
- [ ] Tres personas la completaron sin ayuda
- [ ] Hay una versión estable etiquetada

---

## ⏸️ FASE 15 — Ampliación

**No se empieza hasta que la 14 esté terminada y la demo la haya jugado gente
de verdad.**

**Y ahora tiene una idea que la ordena** (D-41): el juego es **ir juntando a
los amigos de Gus** para salvarlos de la invasión. Cada misión va a buscar a
uno; al rescatarlo se suma como personaje jugable. Eso convierte a la Fase 15
de "más cosas" en una campaña, y las tres primeras filas de abajo dejan de
ser deseos y pasan a ser el plan.

| Prioridad | Qué |
|---|---|
| **Alta** | **Elegir personaje.** Al rescatar a Sergio hay dos, y se puede jugar con cualquiera. Es lo primero que pide D-41 y no entra en la demo |
| **Alta** | **La misión 002: el próximo amigo.** Reusando el kit modular, el trazado ortogonal y la esclusa |
| **Alta** | **El roster.** Quiénes son los amigos, dónde vive cada uno y en qué se diferencian jugando |
| Alta | Más misiones reusando el kit modular |
| Alta | Los jefes del Bestiary (Imp y Puglin). **Pesan 9 y 7,5 MB: no entran sin recortarlos** |
| Media | **Contar la contención con algo más que la escenografía** (D-43): radio, carteles del operativo, sobrevivientes. Ahora se cuenta sólo con lo que se ve, y alcanza |
| Alta | Más zombis especiales, con las estadísticas que trae cada pack |
| Media | **El recorrido a escala 1:1 desde OpenStreetMap.** Es la NOTA-02 del documento 02, y recién acá tiene sentido: con varias misiones la traza deja de caber en una tabla. Exige atribución (ODbL) |
| Media | Caballito, Almagro y Flores |
| Media | Compañeros |
| Media | Progresión entre misiones, encima de los power-ups de la Fase 19 |
| Baja | Ciclo de día y noche |
| Baja | Que la bomba vuelva, como otra cosa. Gus la dejó pendiente al sacarla |
| Baja | Más armas, o más tipos de disparo en el pool de cartas |
| Muy baja | Multijugador cooperativo |

---

## ✅ Lo que ya está hecho

Fases cerradas y probadas. El detalle de cada una está en la bitácora.

- [x] **Fase 0 — Fundaciones.** Proyecto que se abre, corre y se versiona
- [x] **Fase 1 — Escena y bucle.** Escena 3D con luz y máquina de estados
- [x] **Fase 2 — Movimiento y cámara.** Gus se mueve, con cámara y colisiones
- [x] **Fase 2B — Render y dirección visual.** No estaba planificada; se agregó al plan para que quedara registrada
- [x] **Fase 3 — El mapa.** Tres cuadras de Boedo con dos rutas alternativas
- [x] **Fase 4 — El primer zombi.** Te detecta, te persigue esquivando y te muerde
- [x] **Fase 5 — Cuerpo a cuerpo.** El cuchillo barre un arco y empuja
- [x] **Fase 6 — Pistola y ruido.** Disparar se escucha a 22 m y atrae zombis
- [x] **Fase 7 — Bazooka.** Barra de 30 s, apuntado automático y cohete que viaja
- [x] **Fase 8 — Objetos e inventario.** Munición, botiquines y curación interrumpible
- [x] **Fase 9 — La misión completa.** 🏁 Se gana, se pierde, se reintenta y el récord se guarda

> ⚠️ **De la 5, la 7 y la 8 no va a quedar nada.** Las borra la Fase 16. No
> fue trabajo perdido: fue cómo se descubrió qué juego queríamos. Pero el
> plan tiene que decir que están muertas, no que están hechas.

### ❌ Fase 12 — Arte original: descartada

Se hizo antes de que existiera una referencia visual. Cuando llegó, se comparó
y no se parecía. **El arte se tira entero y lo rehace la Fase 12R.** El texto
queda en la bitácora, porque las preguntas que se hizo siguen siendo las
correctas aunque las respuestas no sirvan.

---

## Cómo se trabaja

1. **Una tarea por vez.** No se empieza la siguiente hasta que la anterior se probó.
2. **Captura antes y después**, con `node tools/captura.mjs`.
3. **Lo visual se mira primero en el banco** (`estilo.html`), contra la
   referencia, antes de enchufarlo al juego.
4. **Lo que se borra, se borra.** No se comenta, no se deja detrás de un
   `if (false)`, no se renombra a `_viejo`. Si hay que volver, está en Git.
5. **Consola sin un solo error.**
6. **`npm test` y `npm run test:e2e` en verde.** La Fase 16 va a matar unas
   diez pruebas, y eso es correcto: una prueba de algo que ya no existe no se
   arregla, se borra. Lo que no se negocia es que no quede ninguna roja.
7. **Llamadas de dibujo con `F1`, antes y después.** 231 al aparecer y 277 en
   la bocacalle, que es el peor caso de hoy. El presupuesto se fija en la
   Fase 13, midiendo el peor caso.
8. **Nada del código referencia `_assets/`** (D-33). Lo que se usa se copia a
   `public/modelos/` y se anota en `ASSET_AUDIT.md`.
9. **Se sube y se prueba en el celular.** Nada se informa como terminado sin eso.
10. **Un commit por tarea**, diciendo qué se reemplazó y si se movió alguna
    caja de colisión.

---

## Decisiones abiertas

Las que todavía no están cerradas, y la tarea que las va a cerrar.

**Las que dependen de Gus** — no las puedo cerrar yo:

| Decisión | La necesito para | Qué hace falta |
|---|---|---|
| ~~La lista de power-ups~~ | 19B.1 | ✅ **Entregada el 8/11**, completa y con números: 23 cartas en `documentacion/habilidades/`. Y trajo algo que no pedí: **clases de personaje** |
| **Cuál es el arma de Gus** | 20.8 | Nada todavía: yo le muestro las once renderizadas y elige |
| ~~¿Un control por cuadra sobre los 1.624 m reales?~~ | 18.3 | ✅ **Cerrada por Gus el 8/11 con D-46:** el recorrido entero, 16 cuadras, y **7 controles cada 2 cuadras**. No son 16 controles, así que la regla de no repetir (D-45) no se toca: 7 cartas de un pool de 15 sobra |

**Las que cierro yo midiendo:**

| Decisión | Se cierra en | Cómo |
|---|---|---|
| ~~Qué cuenta como "quieto"~~ | 17.2 | ✅ **Decidido:** joystick en cero, con 0,15 s de retardo. Está escrito en la Fase 17 y se revisa jugando |
| Si espera a estar encarado antes del primer tiro | 17.3 | Mirándolo: si el primer tiro de cada blanco sale torcido, espera |
| ~~Si el disparo es un rayo o un proyectil que viaja~~ | 17.3 ter | ✅ **Resuelto por D-44:** las dos cosas. El tiro apuntado es rayo y no falla; los proyectiles extra vuelan. La ráfaga se escribe en la 17 con los multiplicadores en 1 |
| La cadencia de la pistola | 17.9 | Jugando. Hoy son 1,6 s por zombi |
| ~~Si el mapa necesita carga por tramos~~ | 18.12 | ✅ **Cerrada por D-47:** con 16 cuadras no es optimización, es la única forma de que abra en un teléfono |
| ~~Cómo se marca la ruta en el piso~~ | 18.6 | ✅ **Las dos cosas:** la franja dice *por dónde se va* y los galones dicen *dónde se dobla*. La brújula sigue diciendo *dónde está el control*, que es otra pregunta |
| Cuántos zombis por tramo, y cuánto dura una cuadra | 19A.10 | Jugando en el teléfono. Es la perilla principal del juego |
| Cómo se ve el cartel de prohibido | 19A.4 | Que se entienda sin leer el texto dos veces |
| Universal Animation Library o KayKit para las animaciones | 20.7 | Poniendo las dos en pantalla al lado de una puerta y un auto |
| Si hace falta FBX2glTF o Blender | 20.1 bis | Buscando primero los autos y las armas en Poly Pizza, que es gratis |
| ~~Si Gus y los zombis llegan a ser `.glb` riggeado (D-22)~~ | 20.4 y 20.7 | ✅ **Resuelto a favor:** el banco los trae, y el zombi trae sus seis animaciones |

Las decisiones **ya cerradas** —D-01 a D-21 en el documento 02, D-22 a D-25
en la bitácora y D-26 a D-49 acá arriba— no se vuelven a discutir salvo que
aparezca un dato nuevo. **D-04 es el ejemplo de qué es un dato nuevo:** se
reabrió porque la distancia que la justificaba estaba mal medida.
**D-20 y D-21 quedan superadas por D-32.**

---

## Comandos

```bash
npm install          # la primera vez
npm run dev          # http://localhost:5173
npm run dev:lan      # para abrirlo desde el celular
npm test             # pruebas unitarias
npm run test:e2e     # pruebas de punta a punta
npm run build        # compilar
node tools/captura.mjs [nombre]   # captura del juego corriendo

node tools/recorrido-real.mjs                  # el recorrido real y el trazado ortogonal
node tools/recorrido-real.mjs --json           # el trazado, para pegar en mission001.js
node tools/inspeccionar-glb.mjs <archivo.glb>  # en que se le va el peso a un modelo
node tools/medir-memoria.mjs                   # en que se gasta la escena (con npm run dev abierto)
```

| Página | Para qué |
|---|---|
| `/` | El juego |
| `/estilo.html` | El banco visual: la paleta contra la referencia, y la escala |

| Tecla | Dónde | Qué hace |
|---|---|---|
| `F1` | El juego | Diagnóstico (tres dedos en el celular) |
| `E` | El banco | Cambia entre muestras y escala |
| `M` | El banco | Alterna el sol del juego con el medido en la referencia |
| `H` | El banco | Esconde el panel |

| Carpeta | Qué es |
|---|---|
| `_assets/` | **Fuente.** 461 MB de packs descargados. En `.gitignore`. El código no la toca nunca |
| `public/modelos/` | **Destino.** Lo que de verdad usa el juego |
| `documentacion/visual/ASSET_AUDIT.md` | El registro. Nada entra a `public/modelos/` sin una fila acá |
