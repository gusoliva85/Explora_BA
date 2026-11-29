# Registro de recursos externos

**Qué es esto.** Todo modelo, textura o sonido que no se haya hecho acá, con
su fuente, su autor, su licencia y la comprobación de que de verdad carga.
Lo pide el capítulo 9 del prompt maestro, y además **CC-BY obliga a dar
crédito**: sin esta tabla, el juego no se puede publicar.

**Regla:** nada entra al repositorio sin una fila acá. Y nada se escribe acá
sin haberlo cargado y visto en pantalla.

---

## Modelos

| Recurso | Fuente | Autor | Licencia | Archivo local | Carga | Uso |
|---|---|---|---|---|---|---|
| Tree | [poly.pizza/m/6Yjt8nIwLsD](https://poly.pizza/m/6Yjt8nIwLsD) | Marc Solà | **CC-BY 3.0** | `public/modelos/arbol-01.glb` (69 KB) | ✅ verificada en pantalla | Árbol de vereda |
| Tree-2 | [poly.pizza/m/cRipmFHCEVU](https://poly.pizza/m/cRipmFHCEVU) | Marc Solà | **CC-BY 3.0** | `public/modelos/arbol-02.glb` (53 KB) | ✅ verificada en pantalla | Árbol de vereda |

| Taxi | Realistic Car Pack (Nov 2018) | **Quaternius** | **CC0** | `public/modelos/auto-taxi.glb` (170 KB) | ✅ verificada en pantalla | El taxi de la calle |
| NormalCar1 | ídem | Quaternius | **CC0** | `public/modelos/auto-01.glb` (154 KB) | ✅ | Auto abandonado |
| NormalCar2 | ídem | Quaternius | **CC0** | `public/modelos/auto-02.glb` (163 KB) | ✅ | Auto abandonado |
| SportsCar | ídem | Quaternius | **CC0** | `public/modelos/auto-03.glb` (161 KB) | ✅ | Auto abandonado |
| SportsCar2 | ídem | Quaternius | **CC0** | `public/modelos/auto-04.glb` (165 KB) | ✅ | Auto abandonado |
| SUV | ídem | Quaternius | **CC0** | `public/modelos/auto-suv.glb` (171 KB) | ✅ | Auto abandonado |
| Cop | ídem | Quaternius | **CC0** | `public/modelos/auto-patrulla.glb` (169 KB) | ✅ | Patrullero, 12 % de los autos |

| skeleton-zombie-mobile | skeleton-zombie-free 1.0.0 | **Blaine Ritz / Winged Relay** | Propia: uso comercial **embebido**, crédito opcional. **No redistribuir como pack** | `public/modelos/zombi.glb` (1,22 MB) | ⏳ cargado, **sin usar todavía** | Ver la nota de abajo |
| Pistol_1…6 y Revolver_1…5 | Ultimate Gun Pack | **Quaternius** | **CC0** | `public/modelos/armas/*.glb` (684 KB los once) | ✅ en `armas.html` | **Temporales**: diez se borran cuando Gus elija |

**El zombi, y por qué está cargado pero no se usa (22.6).** Se midió antes de
integrarlo, y el dato dijo que no entra: el modelo tiene **14.572 triángulos**,
y con los 22 zombis que puede haber a la vez son **633.000 triángulos contra
los 62.000 que cuesta el mundo entero**. Diez veces el mundo, en zombis.

Lo que queda anotado para cuando se retome: o un modelo low-poly de verdad
—los del banco que lo son, los KayKit, son esqueletos de fantasía y rompen el
barrio— o un **nivel de detalle**: el modelo para los que están cerca y la
geometría de hoy para los lejanos. La geometría actual, además, no es un
placeholder cualquiera: su verde está medido para no confundirse con el de los
árboles y hay pruebas que lo fijan.

**Los siete autos (22.7).** Convertidos del OBJ del pack con
`tools/obj-a-glb.mjs`: el `.fbx` necesitaba Blender, pero el OBJ es texto y su
MTL trae colores planos, que es lo que este juego usa. **Vienen en metros** —el
taxi mide 1,81 × 1,31 × 4,22— así que entran con escala 1 (D-39).

Medido en pantalla al meterlos: **202 llamadas de dibujo contra las 231 que
había con los autos de cajas.** Bajaron, y no es casualidad: el prop escrito a
mano tenía doce piezas sueltas y el modelo trae seis materiales que el
agrupador junta mejor.

**Atribución que hay que mostrar al publicar:**

> Árboles: "Tree" y "Tree-2" de **Marc Solà**, vía Poly Pizza, bajo licencia
> Creative Commons Attribution (CC-BY).
>
> Vehículos: "Realistic Car Pack" de **Quaternius**, bajo CC0 (dominio
> público). La atribución no es obligatoria; se da igual.

### Lo que se midió antes de elegirlos

| Modelo | Peso | Triángulos | Mallas | Materiales | Draco |
|---|---|---|---|---|---|
| Tree (Marc Solà) | 69 KB | ~930 | 1 | 2 | no |
| Tree-2 (Marc Solà) | 53 KB | ~700 | 1 | 2 | no |
| Trees (Quaternius, CC0) | 3,3 MB | ~32.200 | 5 | 2 | no |
| Birch Trees (Quaternius, CC0) | 4,1 MB | ~27.200 | 5 | 2 | no |
| Pine Trees (Quaternius, CC0) | 97 KB | ~3.700 | 1 | 2 | no |

Los de Quaternius son CC0 —más cómodos de licenciar— y se descartaron igual:
**3 y 4 MB es más que todo el resto del juego junto**, y el juego se abre
desde un enlace en el celular, muchas veces con datos. Los de Marc Solà pesan
122 KB entre los dos y tienen la forma correcta: tronco que se abre en ramas
y copa facetada de varios lóbulos.

### Ajustes que se les hicieron

- **Escala y pivote.** Venían de 1,74 y 2,46 unidades de alto y con el origen
  en el medio del tronco. Se miden al cargar y se escalan al alto pedido
  (5,2 a 7 m), apoyados en el piso.
- **Paleta.** Traían un verde más ácido que el medido de la referencia. Se
  los lleva un 65 % hacia nuestro verde, conservando la variación interna que
  el autor le puso a la copa. El prompt maestro lo pide explícitamente: *"no
  mezclar estilos de assets sin ajustar materiales y paleta"*.
- **El cantero sigue siendo nuestro**, porque tiene que calzar con la vereda.

---

## Lo que NO se pudo bajar, y por qué

| Fuente | Estado | Evidencia |
|---|---|---|
| **threejsassets.com** | ❌ requiere cuenta | Los `.glb` devuelven la página de login: `http 200`, `content-type: text/html`, 54 KB, empiezan con `<!DOC`. Probado con `metropolis-street-tree-01`, `apartment-block-01` y `abandoned-bus` |
| Kenney | ❌ bloquea descargas automáticas | HTTP 403 |
| Quaternius (sitio propio) | ⚠️ sus paquetes están en Google Drive | Se consiguieron igual vía Poly Pizza, que los redistribuye |

Es la biblioteca que nombra el prompt maestro, y **fue un error mío dar por
cerrado el tema ahí**: Poly Pizza sirve `.glb` por URL directa, sin cuenta,
sin compresión Draco y con licencias claras. Si en algún momento hace falta
algo de threejsassets, el único paso que falta es que Gus cree la cuenta
gratuita y baje los archivos a `public/modelos/`.

---

## Texturas

| Recurso | Origen | Licencia | Uso |
|---|---|---|---|
| Carteles de comercio | **Generadas acá**, con canvas, al arrancar | propia | Los 31 carteles de la calle |
| Chapas de calle | **Generadas acá** | propia | Nombres de calle en las esquinas |

No se descarga ninguna textura. Las de los carteles se dibujan en el
navegador: pesan cero en la red.

---

## El banco de assets: `_assets/`

**Qué es.** 461 MB de paquetes que trajo Gus el 7 de noviembre de 2026. Es la
**fuente**, no el destino, y está en `.gitignore` por peso. Decisión **D-33**.

**La regla, y no es negociable.** Nada del código referencia `_assets/`. Lo
que se usa se **copia** a `public/modelos/`, se le agrega una fila en la tabla
de arriba y recién entonces existe para el juego. Una ruta a `_assets/`
funciona en la máquina de Gus y rompe el juego publicado: es la peor clase de
error, porque no se ve hasta que ya está arriba.

### Inventario, medido el 7 de noviembre

| Paquete | Peso | `.glb`/`.gltf` | `.fbx` | Licencia | Para qué |
|---|---|---|---|---|---|
| `skeleton-zombie-free-1.0.0` | 54 MB | 2 | 1 | Propia: comercial embebido, crédito opcional | **Zombi estándar** (100/10) |
| `CryptZombie-Godot-1.0.1` | 18 MB | **0** | **0** | G4G v1.0: comercial, sin atribución | **Zombi agresivo** (120/20) |
| `KayKit_Skeletons_1.1_FREE` | 17 MB | 19 | 32 | **CC0** | Mini-jefes |
| `Bestiary - Dungeon Monsters Kit` | 47 MB | 2 | 2 | Quaternius QAL v1.0 | Jefes — **Fase 15** |
| `Universal Base Characters[Standard]` | 127 MB | 18 | 26 | **CC0** | **Gus** |
| `Universal Animation Library[Standard]` | 61 MB | 2 | 2 | **CC0** | Animaciones de Gus |
| `KayKit_Character_Animations_1.1` | 42 MB | 16 | 16 | **CC0** | Animaciones — alternativa chibi |
| `KayKit_Adventurers_2.0_FREE` | 23 MB | 39 | 70 | **CC0** | Sin uso asignado |
| `Ultimate Gun Pack by Quaternius` | 35 MB | **0** | 55 | **CC0** | **El arma de Gus** |
| `KayKit_FantasyWeaponsBits_1.0_FREE` | 6,3 MB | 31 | 62 | **CC0** | Cuerpo a cuerpo — **no se usa** (D-29) |
| `KayKit_City_Builder_Bits_1.0_FREE` | 9,3 MB | 41 | 82 | **CC0** | Mobiliario y props, **no fachadas** |
| `Realistic Car Pack - Nov 2018` | 7,6 MB | **0** | 7 | **CC0** | **Autos**: bloqueo y cobertura |
| `pvfx-foundry-thirteen-spritesheets` | 16 MB | — | — | **CC0** (hojas y manifiestos) | Fogonazo, impacto, sangre |
| `ExplosionFXFree` | 1,8 MB | — | — | ver pack | Sin uso: la bazooka se fue |

### Los tres hallazgos que cambian el plan

**1. El formato NO es el problema.** Primero escribí que faltaba un
convertidor por Blender y que era bloqueante. Lo medí y el diagnóstico estaba
mal. Dos datos:

- **Los 355 archivos `.fbx` del banco son los 355 `Kaydara FBX Binary`**, que
  es el formato que todo convertidor soporta, y pesan kilobytes: el taxi
  0,08 MB, un banco de plaza 0,02 MB.
- El banco tiene **170 archivos `.glb`/`.gltf`**, que ya cubren el zombi, los
  esqueletos, Gus, las animaciones y todo KayKit. Sin `.glb` quedan sólo los
  autos, las armas y el CryptZombie.

Tres salidas para esos tres, y se prueban en orden de costo:

| | Camino | Costo |
|---|---|---|
| 1 | **Poly Pizza.** Autos y armas son de Quaternius, CC0, y Poly Pizza los redistribuye en `.glb` por URL directa. **Ya funcionó acá**: los árboles de la 12R.6 | Cero |
| 2 | **FBX2glTF**, binario suelto | Una descarga |
| 3 | **Blender** por línea de comandos | ~400 MB |

**2. El problema es el peso, y es casi todo textura.** Medido con
`tools/inspeccionar-glb.mjs`, sobre el zombi estándar:

| | |
|---|---|
| Peso | 3,97 MB |
| **Texturas** | **2,75 MB — el 69 %** · tres PNG de 1024 × 1024: base-color, normal y metallic-roughness |
| Geometría | 1,05 MB · 14.572 triángulos, 21 huesos |
| Animación | 0,11 MB · **6 animaciones ya nombradas**: Walk, Run, Swipe, Bite, Stumble, Die |

Y eso se arregla sin instalar nada:

- **Gus se ve a 43 píxeles de alto** en el teléfono (medido en la 12R.1). Una
  textura de 1024 × 1024 es veinticuatro veces más de lo que hace falta: a
  256 × 256, esos 2,75 MB son 0,17.
- El estilo es **low-poly mate** (D-33), así que **el mapa de normales y el de
  metallic-roughness no se usan**. Tirarlos no es optimizar con pérdida: es
  sacar algo que nunca se iba a dibujar.

**3,97 MB → ~1,2 MB**, con un script propio (tarea 20.1), porque quitar
imágenes de un `.glb` es cirugía de JSON y de buffers, no procesamiento de
imagen.

**El resto de los pesos.** El presupuesto son 25 MB de descarga, de los cuales
12 para modelos:

| Archivo | Peso | Veredicto |
|---|---|---|
| `skeleton-zombie.glb` | 10,05 MB | ❌ se usa el `-mobile` |
| `skeleton-zombie-mobile.glb` | 3,97 MB | ✅ pasado por la 20.1 |
| `Bestiary/Imp.glb` | 8,98 MB | ❌ Fase 15, y adelgazado |
| `Bestiary/Puglin.glb` | 7,49 MB | ❌ Fase 15, y adelgazado |
| `Universal Base Characters` (`.gltf`) | 7,27 MB | ⚠️ pasa por la 20.1 |
| KayKit, personajes | 0,25 a 0,46 MB | ✅ sin problema |
| KayKit, animaciones | 0,55 a 1,39 MB | ✅ sin problema |

Los KayKit son la referencia de lo que pesa un modelo bien exportado:
**veinte veces menos** que el zombi sin adelgazar.

**3. Dos licencias prohíben redistribuir.** `skeleton-zombie` y `CryptZombie`
permiten uso comercial embebido en el juego —que es lo que vamos a hacer— pero
**prohíben redistribuir los archivos como colección de assets**. En la
práctica: el `.glb` convertido va a `public/modelos/` y nunca a una carpeta
que parezca un pack para bajar. Todo el resto es CC0 y no tiene esa
restricción.

### Atribución que hay que mostrar al publicar, además de la de los árboles

> Modelos de **Quaternius** (quaternius.com) y **Kay Lousberg**
> (kaylousberg.com), bajo licencia CC0.
> Zombi: **Blaine Ritz / Winged Relay Asset Studio**.
> Efectos: **PVFX Foundry**, bajo licencia CC0.

Ninguna de las tres exige crédito. Se pone igual: cuesta una línea.
