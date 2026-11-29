# Documento 05 — Las decisiones de diseño

**Proyecto:** Explorar BA — supervivencia zombi en Buenos Aires para navegador móvil
**Actualizado:** 28 de noviembre de 2026

> 📖 **Qué es esto.** Una decisión por sección, con el porqué completo. Este
> documento existe para que el plan ([`03_roadmap.md`](03_roadmap.md)) pueda ser
> corto: ahí están **las tareas**, acá **los porqués**.
>
> Hasta el 28/11 todo esto vivía adentro del roadmap, que llegó a 146 KB
> mezclando las dos cosas. Gus lo dijo con todas las letras: *"está muy
> desacomodado, no sé si está bien o está mal; quiero que esté dividido por
> tema y que ambos estemos alineados"*. Tenía razón: un plan que no se puede
> leer de una sentada no es un plan.
>
> **No se perdió nada.** El texto es el mismo que estaba en el roadmap.

## Dónde vive cada decisión

| Rango | Dónde | Qué son |
|---|---|---|
| **D-01 a D-21** | [`02_documento_mejorado.md`](02_documento_mejorado.md) | Las del diseño original |
| **D-22 a D-25** | [`04_bitacora.md`](04_bitacora.md) | Las que salieron de la capa visual |
| **D-26 a D-49** | este documento | **El cambio del 7 de noviembre**: el juego cambió de forma |
| **D-50 a D-54** | este documento | Lo que pidió Gus el 28 de noviembre, después de jugarlo |

Una decisión cerrada no se vuelve a discutir **salvo que aparezca un dato
nuevo**. D-04 es el ejemplo de qué cuenta como dato nuevo: se reabrió porque
la distancia que la justificaba estaba mal medida.

---

## 🔥 El cambio del 7 de noviembre

> ⚠️ **Dos cosas de esta sección las corrigió D-50 el 28/11**, y el texto se
> dejó tal como se escribió a propósito: cuando acá se lee *"cada dos cuadras"*
> y *"siete puertas"*, hoy son **una cuadra y quince puertas**. Lo demás vale
> entero. Reescribir una decisión vieja para que coincida con la nueva borra
> justamente lo que este documento sirve para guardar, que es **cómo se pensaba
> cuando se decidió**.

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

---

## Lo que pidió Gus el 28 de noviembre

Cinco cosas, después de jugar la versión del 22/11. Tres cambian reglas que
estaban cerradas, y las dos primeras son la misma idea mirada desde dos lados:
**la presión de una cuadra no es una cantidad, es un caudal.**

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

---

### 🔴 D-55 — Tiro doble son dos pistolas en paralelo, no un abanico

**Qué dijo Gus el 29/11**, probando el juego:

> *"Cuando tienen que salir dos tiros al mismo tiempo —el disparo doble— el
> personaje tiene **dos pistolas**, y las dos pistolas van derecho, no se
> dividen. Cuando son disparos ampliados a los costados, esos sí salen para
> los costados, pero el que va derecho sale siempre."*

**Y esto corrige el código, no lo aclara.** Hoy `carriles` es un solo eje y
todos los carriles extra se abren **en ángulo**, alternando `0, +12°, −12°…`.
O sea que *tiro doble* produce hoy un abanico de dos tiros, uno derecho y uno
a doce grados — justo lo que Gus dice que no es.

Y era un problema conocido: la 17.3 ter dejó medido que **con cantidad par el
abanico queda cargado a un lado**, y que el caso más común de todos era el
peor: *tiro doble* da `0` y `+12`, siempre a la derecha. Quedó anotado como
"si jugando se lee como que el arma apunta torcido, hay que decidir algo".
**Gus lo jugó y decidió, y la respuesta es mejor que las dos que yo había
propuesto**, porque no mueve el tiro apuntado ni inventa una simetría: las dos
balas van derecho porque **son dos manos**.

**Lo que hay que separar, y hoy está mezclado en un solo número:**

| Eje | Qué hace | Quién lo suma |
|---|---|---|
| **Carriles paralelos** | Más balas **rectas**, separadas de costado por el ancho de los hombros | *Tiro doble* (la segunda pistola) |
| **Carriles en ángulo** | Balas que se abren a los costados | *Disparos diagonales* |

**Y la regla que no se toca:** el tiro del medio —el apuntado, el que no falla
por D-36— **sale siempre y va derecho**. Es la promesa del juego.

**Consecuencia visual, y es la parte linda:** si *tiro doble* es la segunda
pistola, entonces **la carta se ve en la mano de Gus**. Hoy las armas en la
mano son una sola; la carta pasa a tener un efecto que el jugador nota sin
leer ningún número, que es exactamente lo que D-44 pide de las cartas.
