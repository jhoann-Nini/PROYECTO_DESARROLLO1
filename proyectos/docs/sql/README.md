# Gobierno y trazabilidad de migraciones SQL

**Estado observado:** 16 de diciembre de 2026  
**Base conectada:** Supabase DESARROLLO1, PostgreSQL 17.6.1  
**Registro de aplicación:** `public.schema_version`

## 1. Fuentes de verdad y alcance

TecReview mantiene dos registros distintos:

1. **`public.schema_version`**: registro propio del proyecto, actualizado por las migraciones SQL. En la base consultada contiene 41 entradas aplicadas, desde `001_sincronizacion_modelo_s1_18` hasta `040_notificacion_resena_revisada`. Es la referencia operativa para conocer qué scripts del proyecto se registraron como aplicados.
2. **`supabase_migrations.schema_migrations`**: historial administrado por Supabase CLI. La consulta `supabase migration list`/MCP `list_migrations` devolvió solo cuatro entradas: `015_ampliar_url_imagen_producto`, `019_secure_function_search_path`, `033_reportes_resenas_sin_ocultamiento_automatico` y `034_retiro_logico_resenas_moderacion`.

**No son registros equivalentes.** No se debe interpretar la ausencia de una versión en el historial de Supabase CLI como prueba de que el script no se aplicó. En este proyecto, varios scripts se ejecutaron manualmente y se registraron en `public.schema_version`.

Consultas de comprobación:

```sql
SELECT version, descripcion, aplicado_en
FROM public.schema_version
ORDER BY aplicado_en, version;

SELECT version, name
FROM supabase_migrations.schema_migrations
ORDER BY version;
```

Si cualquiera de las dos fuentes no está disponible, registrar la limitación y comprobar objetos, restricciones, funciones y triggers antes de ejecutar una migración.

## 2. Archivos SQL: qué se ejecuta y qué no

La copia canónica de trabajo está en `proyectos/docs/sql/`. El backend conserva los scripts de migración en `proyectos/backend/src/main/resources/db/migration/`; la comparación de Git blobs confirmó 42 archivos con contenido idéntico en ambas carpetas. El archivo `003_custom_access_token_email_verified.sql` existe solo en `proyectos/docs/sql/`, porque es una configuración especial de Auth y no una migración numerada de esquema. Son copias para referencia/pruebas, **no dos conjuntos que deban ejecutarse**.

Reglas:

- Ejecutar cada migración una sola vez y en el orden de dependencias indicado en su encabezado y en `schema_version`.
- No ejecutar un `*.sql` mediante comodín ni ordenar solo por el prefijo numérico.
- No ejecutar `004_titulo_ventajas_desventajas_resenas_obsoleta.sql`: es un archivo histórico explícitamente no ejecutable.
- La versión activa 004 es `004_resenas_titulo_ventajas_desventajas.sql`.
- `003_custom_access_token_email_verified.sql` es una función/configuración especial de Supabase Auth. No es una versión de la cadena `schema_version`; se gestiona por separado junto con la configuración del Custom Access Token Hook.
- Existen dos migraciones con prefijo 032: `032_auditoria_decisiones_automaticas_resenas` y `032_notificaciones`. Son versiones diferentes por su nombre completo. La primera se aplicó antes que la segunda y la migración 033 depende expresamente de la primera. No renombrar ni reescribir versiones ya aplicadas.
- Las migraciones 035–038 son generadas desde fixtures de catálogo; no editar sus SQL a mano. Regenerar desde sus fuentes JSON y preservar sus respaldos/reversiones documentados. La 042 también es generada (`generadores/alta_sql.py`).

## 3. Dependencias que deben respetarse

La cadena de comunidad y moderación comprobada en los encabezados es:

| Versión | Requisito principal |
|---|---|
| 028 `rls_tablas_publicas` | Esquema público existente; habilita RLS sin políticas, coherente con el acceso exclusivo del backend. |
| 029 `comunidad` | Prepara publicaciones, respuestas y reacciones. |
| 030 `moderacion_comunidad` | Requiere las tablas de comunidad creadas por 029. |
| 031 `apelaciones_comunidad` | Requiere decisiones/auditoría de moderación creadas por 030. |
| 032 `auditoria_decisiones_automaticas_resenas` | Preflight exige 031. |
| 032 `notificaciones` | Preflight exige 031. |
| 033 `reportes_resenas_sin_ocultamiento_automatico` | Preflight exige `032_auditoria_decisiones_automaticas_resenas`. |
| 034 `retiro_logico_resenas_moderacion` | Preflight exige 033. |
| 035 `fichas_v3_celulares` | Preflight exige 034. |
| 036 `fichas_v3_tablets` | Preflight exige 035. |
| 037 `fichas_v3_portatiles` | Preflight exige 036. |
| 038 `fichas_v3_auriculares` | Preflight exige 037. |
| 039 `etiquetas_experiencia` | Preflight exige 038. |
| 040 `notificacion_resena_revisada` | Preflight exige 039. |
| 042 `productos_2026` | Preflight exige `041_traducir_evidencias_fichas_v3`. Inserta 22 productos y 44 ofertas; exige que existan las categorías, marcas y tiendas que usa y que no haya productos con esos nombres. **Pendiente de aplicar en Supabase.** |

Las migraciones 001–027 también contienen precondiciones de esquema y datos; antes de ejecutarlas se deben revisar sus encabezados, preflight y scripts de verificación. En particular, la migración 005 transforma datos de valoraciones/reseñas de prueba; las cargas de catálogo 035–038 requieren las categorías y productos esperados.

## 4. Procedimiento de actualización de una base existente

1. Confirmar proyecto, entorno y ventana de cambio. No usar producción para pruebas.
2. Consultar `public.schema_version` y el historial de Supabase CLI. Guardar ambos resultados como evidencia.
3. Verificar la versión actual del esquema y los objetos que requiere la siguiente migración.
4. Leer el encabezado completo del SQL: preflight, dependencias, lock timeout, datos afectados, verificación y reversión.
5. Confirmar que la versión exacta no está registrada. No volver a ejecutar una migración ya aplicada solo porque falte en el historial de CLI.
6. Aplicar una migración por vez en el entorno de destino aprobado.
7. Confirmar el registro nuevo en `public.schema_version` y verificar los objetos/constraints/triggers del script.
8. Ejecutar las pruebas PostgreSQL asociadas y adjuntar resultados.
9. Registrar la versión de aplicación, fecha, operador, entorno y evidencia en el ticket correspondiente.

No se deben aplicar migraciones en producción como parte de una prueba local o de CI.

## 5. Instalación desde una base vacía: bloqueo conocido

**Actualmente no existe una baseline reproducible de esquema inicial en el repositorio.** La primera migración numerada, 001, empieza con `ALTER TABLE` sobre tablas preexistentes como `establecimiento` y `valoracion`; no crea el esquema base. Las carpetas `proyectos/docs/sql/` y `proyectos/backend/src/main/resources/db/migration/` contienen las migraciones incrementales 001–040, pero no un script inicial que cree todas las tablas y datos base necesarios.

Además, existen migraciones que esperan datos previos (por ejemplo, 005 y las cargas 035–038). La preparación actual de E2E de pila completa solo inserta roles, levanta un JWKS local y genera tokens; no construye el esquema inicial.

Por eso **no se puede afirmar que la cadena 001–040 se instala desde cero**. Esta limitación corresponde a TEC-200/TEC-204 y debe resolverse con una baseline inicial versionada, fixture de datos de partida y prueba automatizada en PostgreSQL desechable. No se debe fabricar una baseline a partir del esquema actual sin identificar qué objetos pertenecen al esquema original y cuáles fueron añadidos por las migraciones.

## 6. Próximo estándar para nuevas migraciones

- Usar un identificador único y creciente: la siguiente migración debe ser 043, sin reutilizar prefijos.
- Incluir preflight explícito, dependencias, idempotencia cuando aplique, restricciones de bloqueo, estrategia de reversión y verificación PostgreSQL.
- Registrar la versión exacta en `public.schema_version`.
- Alinear el historial de Supabase CLI de forma deliberada y documentar las diferencias; no reparar el historial con versiones ficticias.
- Ejecutar en CI contra PostgreSQL real, nunca contra la base de producción.
- Mantener un único archivo canónico y sincronizar la copia de recursos del backend mediante el proceso definido por el proyecto.

## 7. Evidencia de la observación

- `public.schema_version`: 41 entradas, con dos identificadores distintos que comienzan por 032.
- Supabase CLI migration history: 4 entradas (015, 019, 033, 034).
- Las carpetas contienen 42 archivos SQL coincidentes; `003_custom_access_token_email_verified.sql` solo está en la carpeta documental. No hay un script de esquema inicial en esas carpetas.
- La migración 028 documenta RLS sin políticas y la migración 023 revoca privilegios de API pública; el backend usa conexión PostgreSQL.
- Ningún SQL fue ejecutado ni modificado en la base conectada durante esta auditoría.
