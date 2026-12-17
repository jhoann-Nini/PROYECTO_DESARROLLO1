# Comparador: filas técnicas por categoría

Mejora 2. Se mantiene la restricción de misma categoría de la mejora 1.

## Qué muestra la tabla

- Siempre conserva precio de referencia, disponibilidad, marca y categoría.
  Desde la Fase 4, la disponibilidad sale del resumen de ofertas del backend
  (`GET /api/productos/resumen-ofertas`): «Disponible en N tiendas», «Sin
  tiendas registradas» o «Disponibilidad sin confirmar» si la consulta falla.
  Ya no significa «producto activo en el catálogo».
- Si algún producto tiene ofertas, se añade la fila «Menor precio en tiendas».
- Las filas técnicas se construyen con las características del catálogo real,
  alineadas por ID de producto y en el orden de la selección.
- Aparece una fila técnica si al menos uno de los productos aporta un valor.
  Cuando falta en otro, su celda muestra «Sin dato». No se generan filas
  vacías de una plantilla.
- Si no hay características técnicas, se informa y se muestran solo los datos
  generales.
- «Solo diferencias» compara los textos registrados sin distinguir mayúsculas
  ni espacios («8 GB» = «8gb»). No convierte ni equipara mediciones o unidades
  distintas.
- Fase 4 (H-11): si a un producto le falta el dato, la fila no se marca
  «Distinto», sino «Datos incompletos». Sigue visible en la tabla completa y
  queda fuera de «Solo diferencias».
- En las fichas V3, dos datos conocidos, normalizados y sin conflictos cuyo
  texto es distinto se marcan «Distinto» aunque no tengan regla de orden. Esa
  fila dice «Dato informativo: no señala un ganador» y nunca da insignias. Con
  regla numérica manda la tolerancia: dentro de ella no hay diferencia.

## Categorías y campos

Se reutiliza `obtenerSlugDeCategoria` con el nombre registrado de categoría,
resuelto por la API. No se asignan categorías por IDs fijos ni por el nombre
comercial del producto.

- **Auriculares:** transductores/drivers, cancelación de ruido, micrófonos,
  batería/autonomía, códecs, Bluetooth, conectividad, software y otros campos
  registrados. Se conservan también sus puertos físicos (jack, USB-C, etc.)
  cuando están registrados. No se muestran los campos reconocidos de pantalla, procesador,
  RAM, almacenamiento o cámaras, aunque queden datos residuales de ellos.
- **Celulares y tablets:** se conservan sus datos de pantalla, procesador,
  memoria, cámaras, batería y conectividad; tablets también admite productividad.
- **Portátiles:** se incluyen GPU, puertos y webcam cuando existen, sin tratar
  las cámaras de móvil como especificación del portátil.
- **Categorías desconocidas:** se muestran únicamente los datos registrados,
  sin asumir que son móviles ni añadir campos predeterminados.

Los campos técnicos personalizados con valores válidos se conservan. Sus
etiquetas se derivan de la clave registrada o de la etiqueta explícita, no de
datos técnicos inventados.

## Formatos de características existentes

El módulo `src/data/especificacionesComparador.ts` admite:

1. Campos planos de `caracteristicas`, incluidos aliases como `drivers`,
   `anc`, `cpu`, `gpu` y `disco`. También se reconocen los alias heredados
   `memoria` (RAM) y «CHIPSET & ARQUITECTURA» (procesador) para excluirlos
   correctamente de audio.
2. `secciones` explícitas con título y descripción; se conserva `detalleExtra`
   si contiene un valor.
3. `metricasComparables`, normalizadas con `normalizarDatosFichaTecnica`:
   solo las marcadas `comparable: true`, con sus valores y unidades registrados.

Para la misma clave reconocida, una métrica comparable válida tiene prioridad
sobre una sección válida, y esta sobre el campo plano. Los aliases reconocidos
se agrupan; las características diferentes no se comparan por posición.

Se conservan números finitos, `0`, booleanos (`Sí`/`No`), texto no vacío y listas
de valores simples. Se ignoran nulos, vacíos, valores no finitos y objetos
anidados, en lugar de mostrar JSON como si fuera una especificación.

Los metadatos de versión, variante, fuentes, verificación, tiendas,
benchmarks y puntuaciones no se convierten en filas técnicas. No se incorporan
datos simulados ni se crean valores, unidades o puntuaciones.

## En qué destaca cada producto (Fase 4, H-10)

La antigua «sugerencia», que elegía un ganador por disponibilidad, precio y
cantidad de datos, se reemplazó por **insignias por criterio**
(`generarInsignias` en `data/comparador.ts`). Nunca hay un ganador global.
Cada insignia muestra el criterio, los productos, el dato y su fuente:

| Insignia | Condición |
|---|---|
| Menor precio de referencia | Todos tienen precio de referencia y no empatan todos. Si falta alguno, una nota lo indica y no se compara. |
| Menor precio en tiendas | Al menos dos productos con ofertas; la fuente incluye la fecha del precio. |
| Disponible en más tiendas | Disponibilidad confirmada para todos y no empatan todos. |
| Mejor oferta (fase 5 del comparador con experiencia) | Todos con precio de referencia y disponibilidad confirmada. Descuento = (referencia − menor precio en tiendas) / referencia, solo si es mayor que 0 (misma regla que `RankingService.obtenerOfertasDestacadas`, dos decimales). Al menos dos productos con descuento y el primero supera al segundo por 2 puntos porcentuales o más (`DIFERENCIA_MIN_DESCUENTO_PUNTOS`). Si no, nota con el motivo. El dato es «15 % de descuento · precio en tiendas (referencia …)». |
| Destaca en «atributo» | Fila V3 comparable con `orden_numerico` (mayor, menor u objetivo). Dentro de la tolerancia, los productos empatan. |

- Las filas técnicas legacy no tienen regla declarada y no dan insignias.
- La cantidad de datos técnicos registrados es una **nota informativa**, nunca
  un mérito. Se cuenta sobre todas las filas de la selección, sin el
  denominador fijo «de 6», y no cambia con «Solo diferencias».
- Si nadie destaca, el mensaje lo dice y remite a la tabla.

## Experiencia de usuarios (fase 1 del comparador con experiencia)

Las insignias de arriba son de la dimensión **técnica** (`dimension: "tecnica"`).
La experiencia de usuarios es otra dimensión, con su propio bloque en la tabla
y sus propias insignias (`dimension: "experiencia"`), en
`data/experienciaComparador.ts`. Los datos salen de
`GET /api/productos/resumen-experiencia` (hook `useResumenExperiencia`), que
solo cuenta reseñas válidas (publicadas, visibles, de productos activos y de
cuentas no suspendidas). El frontend no recalcula nada.

| Fila | Clave | Valor |
|---|---|---|
| Calificación de usuarios | `experiencia:calificacion` | Media sin ajustar («4,5 / 5») o «Sin opiniones» |
| Opiniones válidas | `experiencia:opiniones` | «40 opiniones»; con menos de 10, «(pocas para comparar)» |

- Mientras el resumen carga, el bloque no se muestra; si la consulta falla, las
  filas dicen «No disponible» y una nota lo explica. La comparación técnica no
  se ve afectada.
- «Solo diferencias» se aplica igual que a las demás filas.

| Insignia | Condición |
|---|---|
| Mejor valorado por los usuarios | Todos los productos con 10 o más opiniones válidas, un único líder por puntuación ajustada y su límite inferior (90 %) mayor que la puntuación ajustada de cada uno de los demás. Si no, nota «Sin diferencia clara» o qué productos no llegan a 10. |
| Más opiniones válidas | El primero con 10 o más, al menos 1,5 veces las del segundo y 10 más. La fuente aclara que **no indica satisfacción**. |

Solo se comparan productos de la misma categoría. Nunca hay un ganador global.

### Experiencia por aspecto (fase 4)

El resumen trae, por producto, `aspectos`: positivas, negativas, menciones,
proporción positiva y su límite inferior de Wilson al 90 %, calculados en el
backend con las etiquetas de las reseñas válidas (las etiquetas desactivadas no
cuentan).

| Fila | Clave | Valor |
|---|---|---|
| «Batería según usuarios» (una por aspecto con menciones en algún producto) | `experiencia:aspecto:<ASPECTO>` | «80 % positivas · 10 menciones»; con menos de 8, «(pocas para comparar)»; sin datos, «Sin menciones» |

- Las filas van en el bloque «Experiencia de usuarios», separadas de las
  filas técnicas: la batería de la ficha y la batería según usuarios nunca se
  mezclan. Orden: el de `AspectoExperiencia` del backend.
- Con un backend anterior a la fase 4 (sin `aspectos`) no aparecen filas de aspecto.

| Insignia | Condición |
|---|---|
| Mejor experiencia de «aspecto» (p. ej. «Mejor experiencia de batería») | Por cada aspecto con menciones: todos los productos con 8 o más menciones, un único líder por proporción positiva y su límite de Wilson mayor que la proporción de cada uno de los demás. Si no, nota con los productos que no llegan a 8 o «Sin diferencia clara». La fuente aclara que es la opinión de los usuarios, no una medición técnica. |

## Decide según tus prioridades (fase 6)

Panel debajo de «En qué destaca cada producto» (`app/comparador/PanelPrioridades.tsx`,
lógica pura en `data/decisionComparador.ts`). El comprador elige hasta **3** prioridades;
se guardan en `localStorage` con la clave propia `tecreview:comparador:prioridades`
(arreglo de ids). La selección de productos (`tecreview:comparador`) no cambia.

No calcula datos nuevos: `generarInsignias` y `generarInsigniasExperiencia` devuelven,
además de las insignias, `evaluaciones` (una por criterio, con `resultado`
`otorgada` | `sin_diferencia` | `datos_insuficientes`, ganadores, fuente y dimensión), y el
panel las cruza con las prioridades.

| Prioridad | Criterios (id de evaluación) | Dimensión |
|---|---|---|
| Precio | `precio-referencia`, `precio-tiendas`, `mejor-oferta` | técnica |
| Rendimiento | `aspecto:RENDIMIENTO` (no hay pruebas de rendimiento comparables) | experiencia |
| Batería | `v3:battery.*` y `aspecto:BATERIA`, cada uno con su dimensión | ambas |
| Construcción | `aspecto:CONSTRUCCION` | experiencia |
| Experiencia general | `mejor-valorado` (no hay insignia nueva de «experiencia general») | experiencia |
| Propias de la categoría | filas V3 con `orden_numerico`, salvo batería (peso, refresco, brillo, RAM, almacenamiento…) | técnica |

Estado de cada celda (si una prioridad tiene varios criterios, gana el primero de esta lista):

1. **Destaca**: el producto obtuvo la insignia de algún criterio. Se lista el criterio con su dimensión y su fuente.
2. **No destaca**: otro producto obtuvo la insignia.
3. **Empata**: todos tenían datos y nadie destacó.
4. **Sin datos suficientes**: falta información para aplicar la regla (no significa que sea peor).
5. **No aplica**: la prioridad depende de un aspecto que la categoría no tiene entre sus
   etiquetas activas (`GET /api/categorias/{id}/etiquetas-experiencia`). Si esa consulta
   falla, se muestra «Sin datos suficientes». Batería nunca es «No aplica» porque también
   tiene parte técnica.

El resumen dice «Destaca en N de M prioridades» por producto. **No hay puntuación total,
ni pesos, ni ganador global.**

Pruebas: `data/decisionComparador.test.ts`, evaluaciones en `comparador.test.ts` y
`experienciaComparador.test.ts`, panel en `ComparadorCliente.test.tsx` y la E2E
`e2e/simulada/comparador-prioridades.spec.ts`.

### Comentarios de usuarios (TEC-160)

Cuando hay 2 o más productos seleccionados, `ComparadorCliente` muestra debajo del
panel de prioridades la sección independiente «Comentarios de usuarios»
(`app/comparador/ComentariosComparador.tsx` y `hooks/useComentariosComparador.ts`):

- Carga bajo demanda al pulsar «Ver comentarios recientes» mediante
  `GET /api/resenas?idProducto={id}`, evitando peticiones adicionales al entrar a `/comparador`.
- Muestra hasta 2 reseñas públicas recientes por producto (autor, puntuación, fecha y
  comentario) junto con un enlace a `/productos/[id]` cuando el ID es positivo.
- Es información complementaria: no altera filas técnicas, insignias ni la matriz de prioridades.

## Alcance y pruebas

No cambia el modelo compartido del catálogo, el almacenamiento local, las APIs,
las entidades JPA ni la base de datos. Tampoco modifica presupuesto, blog o
favoritos: las mejoras 3–5 siguen pendientes.

Las pruebas del normalizador, la construcción de filas, la sugerencia y la vista
cubren audio y otras categorías, IDs no convencionales, datos faltantes,
formatos existentes, campos ajenos, aliases, valores falsos/cero y cambios
de selección. Se verifican también las regresiones de la mejora 1 mediante la
suite completa.

Primera verificación automatizada: `npm test` con 688 pruebas correctas en 61
archivos, `npx tsc --noEmit`, `npm run lint` y `npm run build` correctos. No se ejecutan
pruebas de backend porque ese módulo no cambia; los escenarios de la tabla usan
respuestas API controladas, no una comprobación manual contra un backend real.

La revisión independiente detectó dos límites del filtro: alias heredados de
memoria/chipset que aún aparecían en audio y puertos físicos de auriculares que
se descartaban. Se corrigieron con regresiones RED→GREEN en el normalizador,
las filas y la sugerencia de la vista: 58 pruebas selectivas correctas.

Cierre posterior a la revisión: **691 pruebas correctas en 61 archivos**,
TypeScript, lint y build de producción correctos. Cambios limitados a esta
mejora; las mejoras 3–5 esperan autorización de la siguiente ejecución.
