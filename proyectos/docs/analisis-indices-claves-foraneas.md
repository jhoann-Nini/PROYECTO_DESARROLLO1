# Análisis de índices de claves foráneas — TEC-174

**Fecha de observación:** 16 de diciembre de 2026  
**Entorno consultado:** Supabase DESARROLLO1, PostgreSQL 17.6.1  
**Alcance:** solo lectura. No se crearon ni eliminaron índices, no se modificaron datos ni migraciones.

## 1. Resumen ejecutivo

La cifra anterior de 23 claves foráneas sin índice ya no coincide con el estado actual del esquema. En la consulta actual:

| Indicador | Resultado |
|---|---:|
| Claves foráneas públicas | 87 |
| Claves foráneas sin índice de cobertura | 31 |
| Claves foráneas con índice de cobertura | 56 |
| Índices reportados como no usados por Supabase Advisor | 43 |
| Tablas públicas observadas | 36 |

El linter de Supabase también informa 31 claves foráneas sin índice. Se contrastó el resultado con una consulta de catálogo a `pg_constraint` y `pg_index`.

**Conclusión:** no se recomienda crear los 31 índices en bloque. La mayoría de las tablas relacionadas tienen cero o muy pocos registros y las consultas medidas terminan en menos de 1 ms. Añadir índices ahora aumentaría almacenamiento y coste de escritura sin una mejora demostrada. Se recomienda priorizar medición continua y reevaluar cuando crezcan las tablas o aparezcan consultas lentas.

## 2. Claves foráneas sin índice de cobertura

| Tabla | Restricción | Columnas FK | Tabla referenciada |
|---|---|---|---|
| apelacion | fk_apelacion_moderador | id_moderador | usuario |
| apelacion_comunidad | fk_apelacion_comunidad_moderador | id_moderador | usuario |
| auditoria_usuario_establecimiento | fk_auditoria_usuario_establecimiento_asignacion | id_usuario_establecimiento | usuario_establecimiento |
| auditoria_usuario_estado | fk_auditoria_usuario_estado_administrador | id_administrador | usuario |
| auditoria_usuario_rol | fk_auditoria_usuario_rol_asignacion | id_usuario_rol | usuario_rol |
| auditoria_usuario_rol | fk_auditoria_usuario_rol_rol | id_rol | rol |
| etiqueta_experiencia | fk_etiqueta_experiencia_creada_por | id_creada_por | usuario |
| etiqueta_experiencia | fk_etiqueta_experiencia_desactivada_por | id_desactivada_por | usuario |
| notificacion | fk_notificacion_actor | id_actor | usuario |
| notificacion | fk_notificacion_auditoria_resena | id_auditoria_resena | resena_moderacion_auditoria |
| notificacion | fk_notificacion_publicacion | id_publicacion | publicacion_comunidad |
| notificacion | fk_notificacion_reporte | id_reporte | reporte_comunidad |
| notificacion | fk_notificacion_respuesta | id_respuesta | respuesta_comunidad |
| notificacion | fk_notificacion_respuesta_publicacion | id_respuesta, id_publicacion | respuesta_comunidad |
| producto | fk9nyueixdsgbycfhf7allg8su | id_categoria | categoria |
| producto | fkpmfw7ds3rfuwge05ehb216r82 | id_marca | marca |
| producto_establecimiento | fkfhmx9to24helftnck2l1mdn95 | id_producto | producto |
| publicacion_comunidad | fk_publicacion_comunidad_eliminada_por | eliminada_por | usuario |
| reporte_resena_historial | fk_historial_responsable_anterior | id_responsable_anterior | usuario |
| resena | fk_resena_moderada_por | moderada_por | usuario |
| respuesta_comunidad | fk_respuesta_comunidad_citada | id_respuesta_citada, id_publicacion | respuesta_comunidad |
| respuesta_comunidad | fk_respuesta_comunidad_eliminada_por | eliminada_por | usuario |
| respuesta_comunidad | fk_respuesta_comunidad_padre | id_respuesta_padre, id_publicacion | respuesta_comunidad |
| termino_moderacion | fk_termino_moderacion_creado_por | id_creado_por | usuario |
| termino_moderacion | fk_termino_moderacion_desactivado_por | id_desactivado_por | usuario |
| usuario | fkmyv3138vvci6kaq3y5kt4cntu | id_rol | rol |
| usuario_establecimiento | fk_usuario_establecimiento_asignado_por | asignado_por | usuario |
| usuario_establecimiento | fk_usuario_establecimiento_revocado_por | revocado_por | usuario |
| usuario_rol | fk_usuario_rol_asignado_por | asignado_por | usuario |
| usuario_rol | fk_usuario_rol_revocado_por | revocado_por | usuario |
| valoracion | fk6jbn9comqvdxr6xhnaodppmqd | id_producto | producto |

La comprobación considera que las columnas de la FK estén cubiertas por las primeras columnas clave de un índice válido. Los índices parciales pueden aparecer como cobertura para el linter; antes de proponer uno nuevo hay que comprobar que el predicado del índice cubra todos los valores relevantes de la FK.

## 3. Estado y tamaño de las tablas

Las estadísticas observadas en `pg_stat_user_tables` muestran un catálogo pequeño:

| Tabla | Filas estimadas | Tamaño total |
|---|---:|---:|
| producto | 85 | 2.688 kB |
| etiqueta_experiencia | 48 | 56 kB |
| marca | 22 | 32 kB |
| categoria | 5 | 32 kB |
| usuario | 5 | 64 kB |
| usuario_rol | 7 | 80 kB |
| resena | 2 | 96 kB |
| notificacion | 0 | 40 kB |
| reporte_comunidad | 0 | 64 kB |
| apelacion | 0 | 40 kB |
| apelacion_comunidad | 0 | 40 kB |

La mayor parte de las tablas de auditoría, apelaciones, notificaciones y moderación no tiene todavía volumen que permita justificar un índice adicional mediante una prueba de rendimiento.

## 4. Planes de ejecución medidos

Se ejecutaron consultas de lectura con `EXPLAIN (ANALYZE, BUFFERS)`:

| Consulta | Plan observado | Tiempo de ejecución |
|---|---|---:|
| Productos filtrados por `id_categoria = 1` | Seq Scan; 85 filas estimadas, 21 devueltas, 64 descartadas | 0,520 ms |
| Reseñas filtradas por `id_producto = 1` | Seq Scan; tabla con 2 filas | 0,074 ms |
| Asignaciones por `id_usuario = 1 AND estado = true` | Bitmap Index Scan usando `idx_usuario_rol_usuario_estado` | 0,131 ms |
| Reportes por `id_publicacion = 1` | Index Scan usando `idx_reporte_comunidad_publicacion` | 0,077 ms |

Los Seq Scan de `producto` y `resena` son coherentes con sus tamaños actuales; no son evidencia suficiente para añadir índices. La consulta de roles ya usa el índice compuesto existente. El filtro de reportes también usa un índice existente.

## 5. Índices reportados como no usados

Supabase Advisor reportó 43 índices sin uso desde el último reinicio/periodo de estadísticas disponible. **No se recomienda eliminarlos** con esta evidencia aislada: varias tablas tienen poca carga, algunas rutas son poco frecuentes y los índices pueden proteger operaciones de borrado/actualización por FK o picos futuros.

Antes de retirar cualquiera se requiere:
1. Identificar consultas y restricciones que dependen del índice.
2. Revisar el periodo de estadísticas y el patrón de carga real.
3. Medir planes antes/después en una rama o base de pruebas.
4. Verificar que no sea el único índice que cubre una FK o una ruta crítica.
5. Preparar reversión y validación funcional.

## 6. Priorización recomendada

| Prioridad | Grupo | Decisión |
|---|---|---|
| Revisar cuando crezca el catálogo | `producto(id_categoria)`, `producto(id_marca)`, `producto_establecimiento(id_producto)` | Medir filtros y joins cuando el catálogo supere su volumen actual; hoy no hay latencia que justifique el cambio. |
| Revisar con actividad real | `notificacion`, `reporte_comunidad`, `respuesta_comunidad`, `moderacion_comunidad_auditoria` | Mantener seguimiento de consultas de cola, notificaciones e historial; varias tablas están vacías. |
| Revisar por integridad/auditoría | `auditoria_usuario_rol`, `auditoria_usuario_estado`, `usuario_establecimiento`, `termino_moderacion` | Evaluar cuando crezca el historial; no añadir índices solo para silenciar el linter. |
| Sin acción inmediata | `resena(moderada_por)`, `valoracion(id_producto)`, `apelacion(moderador)` | Volumen actual insuficiente para probar beneficio. |

## 7. Consultas de reproducción

Consulta de catálogo para identificar FKs sin índice de cobertura:

```sql
WITH fk AS (
  SELECT c.conname, c.conrelid, c.conkey,
         pg_get_constraintdef(c.oid) AS definition
  FROM pg_constraint c
  WHERE c.contype = 'f'
    AND c.connamespace = 'public'::regnamespace
)
SELECT f.conrelid::regclass AS table_name,
       f.conname,
       f.definition
FROM fk f
WHERE NOT EXISTS (
  SELECT 1
  FROM pg_index i
  WHERE i.indrelid = f.conrelid
    AND i.indisvalid
    AND i.indisready
    AND i.indexprs IS NULL
    AND ARRAY(
      SELECT i.indkey[g.n - 1]::smallint
      FROM generate_series(1, cardinality(f.conkey)) AS g(n)
      ORDER BY g.n
    ) = f.conkey
)
ORDER BY f.conrelid::regclass::text, f.conname;
```

Ejemplos de medición:

```sql
EXPLAIN (ANALYZE, BUFFERS)
SELECT id_producto, nombre
FROM public.producto
WHERE id_categoria = 1;

EXPLAIN (ANALYZE, BUFFERS)
SELECT id_resena, puntuacion
FROM public.resena
WHERE id_producto = 1;

EXPLAIN (ANALYZE, BUFFERS)
SELECT id_usuario_rol, id_rol
FROM public.usuario_rol
WHERE id_usuario = 1 AND estado = true;
```

## 8. Límites de la evidencia

- El análisis se hizo en el proyecto conectado en Supabase, con consultas de solo lectura.
- Las estadísticas de `pg_stat_user_tables` y los tiempos de `EXPLAIN ANALYZE` representan el estado observado; no son una prueba de carga ni sustituyen una medición con tráfico representativo.
- El advisor informa 31 FKs sin índice y 43 índices no usados en esta observación. Estos valores pueden cambiar al crecer el esquema y la actividad.
- No se ejecutaron `CREATE INDEX`, `DROP INDEX`, migraciones ni cambios de configuración.
- La recomendación es mantener el esquema sin cambios hasta disponer de una consulta lenta reproducible o de un crecimiento de volumen que demuestre beneficio.
