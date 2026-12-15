# TEC-205 — Propuesta de identidad canónica y variantes

**Estado:** borrador para revisión; no aprobado para migración.

## 1. Decisión que se propone

Conservar cada fila actual de `producto` como un producto comercial concreto y asignarla, solo cuando haya evidencia suficiente, a una identidad canónica. Una identidad canónica agrupa variantes que comparten el mismo modelo de hardware. Las diferencias comerciales y técnicas se registran como atributos de variante; la pertenencia al mismo grupo no significa que todas las variantes sean intercambiables en una comparación.

No se debe fusionar ni borrar productos existentes para crear el grupo. Los `id_producto` actuales continúan siendo las referencias de reseñas, ofertas y demás relaciones.

## 2. Estado actual observado

- La entidad `Producto` contiene nombre, categoría, marca y un campo JSON `caracteristicas`; no declara una relación persistida con una identidad canónica.
- Las fichas técnicas V3 guardan dentro de ese JSON una lista `variantes` con `id`, `modelo`, `sku`, `mercado` e `identificadores`.
- Especificaciones, fuentes y evidencias pueden señalar una `variante_id`; el backend valida referencias internas de la ficha.
- Las migraciones 035–038 cargan fichas por categoría. No establecen una relación canónica entre filas distintas de `producto` ni una restricción de unicidad de identidad entre ellas.
- Por tanto, el código actual permite describir variantes dentro de una ficha, pero no impide que el mismo modelo aparezca en varias filas ni demuestra que dos filas sean el mismo producto.

## 3. Reglas de identidad propuestas

1. **La identidad canónica representa un modelo de hardware**, con marca, categoría y generación/modelo identificables. No se crea a partir de un nombre comercial aproximado.
2. **Una variante representa una configuración vendible** del modelo: SKU/modelo regional, capacidad, memoria, color, conectividad, disposición de teclado u opciones de pantalla, según aplique.
3. **Solo se agrupan variantes equivalentes en el hardware base.** Si cambia generación, procesador/GPU, módem o bandas relevantes, tecnología/conector, tamaño de pantalla u otra característica que cambie la comparación, se usan identidades canónicas distintas. Una relación de familia entre esos modelos requeriría una necesidad y diseño aparte.
4. El color puede ser una variante comercial si no cambia el hardware; no es suficiente por sí solo para unir dos productos.
5. El mercado/región se registra cuando la fuente o el SKU lo especifican. Una diferencia regional que implique hardware, compatibilidad o garantía distinta no se debe ignorar.
6. Las dimensiones varían por categoría; no se exige que todas las categorías tengan el mismo conjunto de atributos.

| Categoría | Diferencias de variante que deben poder distinguirse | Casos que separan identidades canónicas |
|---|---|---|
| Móviles | modelo/SKU regional, RAM, almacenamiento, color, mercado | generación, chipset, módem/bandas o pantalla con diferencias técnicas relevantes |
| Tablets | modelo/SKU, RAM, almacenamiento, Wi-Fi vs celular, color, mercado | generación, chipset, conectividad o pantalla técnicamente distinta |
| Portátiles | SKU/modelo, CPU, GPU, RAM, almacenamiento, panel, teclado, mercado | plataforma/generación, CPU/GPU o panel que altere materialmente las especificaciones comparables |
| Auriculares | modelo/SKU, color, mercado, conector o configuración incluida | generación, tipo de conexión/transductor o hardware que cambie la experiencia técnica |

La tabla es inicial: la auditoría y las fuentes de TEC-170 deben confirmar qué dimensiones existen y cómo se publican en el catálogo real.

## 4. Evidencia, duplicados y conflictos

- **Evidencia fuerte para proponer agrupación:** GTIN/EAN/UPC verificado para el mismo mercado; o código de modelo del fabricante más categoría y configuración coincidentes. Un SKU de vendedor no sustituye al código del fabricante.
- **Evidencia complementaria:** ficha oficial del fabricante, página de soporte o documento oficial que enumere las configuraciones. Guardar URL, fecha de consulta, localizador y alcance de variante, reutilizando el patrón de fuentes/evidencias V3.
- **No basta:** nombre normalizado, slug, fotografía, texto de tienda o similitud difusa. Estos datos pueden sugerir un candidato, nunca autorizar una fusión automática.
- Si faltan identificadores, mantener la fila sin identidad confirmada. No inventar SKU, mercado ni equivalencias.
- Si un identificador lleva a dos configuraciones incompatibles, si una fila contradice la fuente o si el mismo código aparece en mercados distintos sin aclaración, registrar conflicto para revisión manual; conservar los productos separados hasta resolverlo.
- Los duplicados exactos candidatos deben conservar ambos `id_producto` hasta que la auditoría apruebe cuál es la identidad y cómo tratar referencias históricas.

## 5. Modelo conceptual y contratos API propuestos

Modelo conceptual, sujeto a aprobación:

```text
IdentidadCanónica 1 ─── N ProductoComercialExistente
                               └── atributos de variante y evidencia
```

La relación de cada producto a una identidad es cero o una. `cero` significa pendiente/no identificado; nunca se asigna a dos identidades. Los atributos y las fuentes que justifican la relación deben poder señalar la variante concreta.

Contratos a evaluar luego de aprobar el modelo:

- Mantener `id_producto` y las rutas actuales.
- Exponer en el detalle del producto un bloque opcional `identidadCanonica` con estado, identificador/nombre de modelo y atributos de variante.
- Ofrecer una consulta de variantes de la misma identidad, siempre diferenciando el producto solicitado de sus hermanos.
- El catálogo conserva filas comerciales individuales por defecto. No colapsar resultados por nombre.
- El comparador solo presenta como equivalentes las dimensiones y especificaciones que realmente coincidan; no hereda sin evidencia una especificación particular de una variante a todas las demás.

Los nombres concretos de tablas, campos, rutas y comportamiento del comparador quedan pendientes de aprobación. Este documento no autoriza cambios de esquema ni contratos.

## 6. Migración segura propuesta

1. Auditar el catálogo y cerrar la procedencia de identificadores/variantes antes del backfill.
2. Añadir el modelo aprobado de forma aditiva y con relación opcional; no borrar, renumerar, fusionar ni cambiar los productos actuales.
3. Asignar automáticamente solo casos que satisfagan reglas aprobadas con evidencia verificable. Los incompletos y conflictos permanecen sin agrupar.
4. Prevalidar conteos, productos sin match, posibles colisiones, referencias afectadas y valores únicos antes de aplicar.
5. Probar la migración en PostgreSQL temporal contra un esquema representativo. Verificar preservación de productos, reseñas y ofertas, unicidad y rollback.
6. Desplegar primero backend compatible con filas sin identidad; luego cargar relaciones revisadas. No hacer escrituras en Supabase hasta que el equipo apruebe el diseño, el SQL y el plan de reversión.

## 7. Dependencia y decisiones abiertas

TEC-205 declara dependencia de TEC-170, que Jira todavía muestra **Por hacer**. Además, la descripción actual de TEC-170 trata disponibilidad y trazabilidad de precios, mientras TEC-205 menciona auditoría de fichas y procedencia del catálogo. Hay que confirmar si TEC-170 cubrirá esa auditoría o si falta otra dependencia antes de aprobar la identidad.

Antes de crear una migración, el equipo debe aprobar expresamente:

1. Si la identidad canónica agrupa modelos base o SKUs comerciales; esta propuesta recomienda modelo de hardware, con la fila actual como variante comercial.
2. Qué identificadores del fabricante/GTIN están disponibles y cuáles se consideran evidencia suficiente por categoría y mercado.
3. Qué diferencias regionales crean una identidad separada y cuáles son solo atributos de variante.
4. Qué campos exactos se muestran y filtran en catálogo/comparador y cómo se evita comparar configuraciones distintas.
5. Cómo se revisan y resuelven duplicados, datos incompletos y conflictos.
6. Qué subset del catálogo está auditado y puede recibir backfill; todo lo demás debe quedar sin agrupar.

**Siguiente paso:** revisar este borrador junto con el resultado de TEC-170 y aprobar o corregir las reglas. Solo después se diseña la migración y el contrato API definitivos.

