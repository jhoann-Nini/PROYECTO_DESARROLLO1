---
name: moderacion-inteligente
description: Usar cuando en TecReview se trabaje con moderación de reseñas, el filtro automático de contenido, reseñas pendientes o en revisión, reportes de reseñas o de ofertas (precio o enlace incorrecto), colas del panel de moderación, ocultar o restaurar contenido, umbrales de auto-ocultamiento, límites de reportes por hora, historiales de decisiones de moderadores, reincidencia (faltas, revisión previa, bloqueo), apelaciones de decisiones, señales de comportamiento automatizado (ráfagas, cuentas nuevas con enlaces, texto repetido en varios hilos) o el cierre y la reapertura de hilos, tanto en reseñas como en el foro de la comunidad.
---

# Moderación TecReview

## Principio

La moderación de TecReview es **determinista y con doble control**: reglas explícitas en Java,
transiciones forzadas por triggers en PostgreSQL y autorización tanto en `SecurityConfig` como
en el servicio. Las decisiones humanas tienen historiales append-only. Las decisiones automáticas
son calculadas por reglas, pero todavía no tienen un historial append-only propio; no afirmar que
están auditadas históricamente hasta implementar esa persistencia.

**No hay IA ni aprendizaje automático en la moderación actual.** La moderación es determinista:
`AnalizadorContenido` detecta señales y `ResenaModerationService` aplica una política híbrida
exclusiva para reseñas. NINGUNO/BAJO se publican automáticamente; MEDIO pasa por segunda
validación contextual; ALTO queda pendiente y CRITICO se contiene para revisión prioritaria.
El foro conserva su política propia: MEDIO/ALTO quedan pendientes. Una propuesta con modelos
de lenguaje o clasificadores es una funcionalidad nueva y requiere aprobación.

## Cuándo usarla / cuándo no

| Usar | No usar |
|---|---|
| Filtro automático, cola de revisión, reportes, ocultamiento, auditoría | Asignación de roles o verificación de establecimientos (salvo impacto en moderación) |
| Diseñar un flujo nuevo de moderación (p. ej. auto-ocultar ofertas) | Solo estilos del panel sin tocar lógica |
| Revisar por qué una reseña quedó pendiente u oculta | Esquema puro → `supabase-auditor`; contrato HTTP puro → `springboot-api-auditor` |

## Modelo de dominio

Detalle de estados, tablas, endpoints y migraciones:
[references/flujos-estados-moderacion.md](references/flujos-estados-moderacion.md).

Resumen:
- **Reseña**: `estado` (borrado lógico del autor) ≠ `estado_moderacion`
  (`PUBLICADA | PENDIENTE | RECHAZADA`) ≠ `oculta_por_reportes` (automático) ≠
  `oculta_por_moderacion` (manual). No mezclar estas cuatro dimensiones.
- **Política híbrida de reseñas**: `DecisionModeracionResena` expone la decisión efectiva
  (riesgo, etapa, estado, motivos y resultado de la segunda validación). La excepción contextual
  nunca se comparte con el foro; la cola de reseñas prioriza CRITICO, ALTO y MEDIO.
- **Reporte de reseña / de oferta**: `PENDIENTE → EN_REVISION → ACEPTADO | RECHAZADO`;
  los estados finales no cambian.
- **Límite**: `LimiteReportesService.MAX_REPORTES_POR_HORA = 10`, compartido entre reportes
  de reseñas y de ofertas → `429`.
- **Duplicados**: un usuario solo puede tener un reporte de oferta abierto por oferta
  (índice único parcial, migración 021) → `409`.

## Procedimiento

1. **Ubicar el flujo**: reseña (filtro/revisión), reporte de reseña o reporte de oferta.
2. **Trazar la cadena completa** y citar `archivo:línea` en cada eslabón:
   controlador → servicio → repositorio → trigger/función SQL → tabla de historial →
   componente en `proyectos/frontend/src/components/moderacion/`.
3. **Comprobar invariantes** (lista en la referencia): conflicto de interés, rol activo,
   cuenta no suspendida, justificación, transición válida, evento de historial en la misma
   transacción.
4. **Proponer el cambio** indicando: archivos Java, migración SQL nueva (nunca editar una
   aplicada), DTO y endpoint, componente de UI, documentación (`proyectos/docs/api.md`, `proyectos/docs/FASE_*`,
   `frontend/docs/moderacion-resenas.md` o `reportes-precio-enlace.md`) y pruebas.
5. **Pruebas primero**: un test que demuestre el rechazo de la transición o acción indebida.
   Si depende de un trigger, H2 no lo ejecuta: hace falta un test con PostgreSQL
   (patrón `ReporteResenaPostgresIntegrationTest`, Testcontainers).

## Reglas obligatorias

- Decisiones ya aprobadas en la auditoría:
  - No cambiar el umbral de auto-ocultamiento de reseñas (3 reportes activos, migración 006; hallazgo H-07).
  - Mantener el motivo `enlace_incorrecto` hasta la Fase 3.
- No modificar ni borrar filas de historiales append-only; no editar migraciones aplicadas.
- Toda acción de moderación nueva valida rol en `SecurityConfig` **y** en el servicio.
- Un moderador no modera contenido propio ni resuelve reportes que creó o que afectan a su
  reseña.
- No ejecutar migraciones ni cambiar datos en Supabase (ver `supabase-auditor`).
- Los textos de la interfaz no deben afirmar "verificado" sin respaldo (Fase 1, H-02/H-03).

## Validaciones

Desde `proyectos/backend`:

```bash
./mvnw test -Dtest='Moderacion*,ReporteResena*,ReporteOferta*,Resena*,RevisionResenas*,Reincidencia*,Apelacion*,Comunidad*'
```

Las `*PostgresTest` y `*ConcurrenciaPostgresTest` corren con `-Dtecreview.postgres.real=true` contra un
PostgreSQL local con las migraciones (ver la referencia); las de concurrencia confirman datos y van
aparte, en una base desechable. Al apuntar el datasource a ese PostgreSQL, pasa siempre
`-Dspring.jpa.hibernate.ddl-auto=validate`: las propiedades de prueba usan `create-drop` y, sin
ese parámetro, Hibernate rehace las tablas de la base local y borra sus triggers.

Las suites de integración de la comunidad (`Comunidad*IntegrationTest`, `ModeracionComunidad*`,
`ApelacionesComunidad*`, `Notificacion*`, `Senales*`) también pasan contra ese PostgreSQL con la misma
propiedad; conviene correrlas allí cuando un cambio toca triggers. Dos reglas para que sigan pasando:
- **No suponer la base vacía:** filtrar por los datos de la prueba (sus usuarios, sus publicaciones) o
  comparar con lo que había antes; nunca `findAll().isEmpty()` ni `findAll().get(0)`.
- **Crear los datos por caminos que los triggers aceptan:** un reporte nace PENDIENTE y lo resuelve el
  servicio; la fecha pasada de una respuesta se pone al insertarla (no se puede cambiar después); las
  notificaciones usan la clave de su tipo. Tras un `INSERT … ON CONFLICT` nativo, vaciar la caché de JPA
  antes de releer.

`ReporteResenaPostgresIntegrationTest` necesita Docker. Desde `proyectos/frontend`:

```bash
npx vitest run src/components/moderacion src/app/resenas src/components/ReportarOfertaModal.test.tsx
```

## Criterios de aceptación

- Cada transición nueva tiene un test positivo y uno de rechazo.
- Las acciones nuevas tienen pruebas de 401 y 403 y quedan registradas en el historial.
- Límites y conflictos de interés siguen cubiertos por pruebas.
- Documentación de API y de fase actualizada.

## Errores frecuentes

| Error | Corrección |
|---|---|
| Usar `estado=false` para ocultar por moderación | `estado` es el borrado lógico del autor; usar `oculta_por_moderacion` |
| Cambiar `estado` de un reporte con `save()` sin evento de historial | El trigger diferido exige el evento en la misma transacción |
| Confiar solo en los tests H2 para lógica de triggers | Añadir prueba en PostgreSQL o verificación SQL documentada |
| Describir el filtro como "IA" en la documentación o la interfaz | Es un filtro por reglas: describirlo así |
