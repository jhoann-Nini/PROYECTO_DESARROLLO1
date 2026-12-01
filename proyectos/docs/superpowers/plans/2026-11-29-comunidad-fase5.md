# Comunidad, fase 5: plan de implementación

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Objetivo:** notificaciones dentro de la aplicación, agrupadas, sin duplicados y con preferencias por tipo (P4, CA-16). Sin correo ni push.

**Arquitectura:**
- **Migración 032:** tablas `notificacion` y `preferencia_notificacion`. La base de datos impide notificar a alguien por su propia acción y que haya dos notificaciones sin leer con la misma clave.
- **Backend:** un `NotificacionService` registra las notificaciones desde los servicios del foro, en la misma transacción que la acción (decisión 1). La lectura calcula al momento qué contenido sigue visible.
- **Frontend:** una campana con el contador en la cabecera, que consulta el servidor cada 60 segundos y solo con sesión, y una página `/notificaciones` con la lista y las preferencias.

**Tecnologías:** Spring Boot 4, JPA (`ddl-auto=validate`), PostgreSQL 17, Next.js 16, Vitest y Playwright.

**Especificación:** `proyectos/docs/superpowers/specs/2026-11-24-comunidad-design.md`, fase 5: CA-16, CA-17, CA-18 y P4. El diseño de detalle está en la sección K de la auditoría (https://claude.ai/artifact/NVPGfPiS1vWTVW8p6Y8E7C): tabla de eventos, claves de deduplicación, sondeo de 60 segundos y nada por contenido PENDIENTE. Los endpoints están en la tabla de API del documento compartido.

## Restricciones globales

- **Migración (sección 5 de la especificación):**
  - dos copias idénticas comprobadas con `cmp`;
  - `BEGIN … COMMIT`, con preflight de la 031 y fila en `schema_version`;
  - funciones con `SET search_path = pg_catalog`;
  - RLS sin políticas y `REVOKE ALL` a `anon`, `authenticated` y `PUBLIC`;
  - script `docs/sql/tests/032_verificacion_notificaciones.sql`, aplicable dos veces sin error.
- **Claude no aplica la 032 ni fusiona.** Una persona la aplica en Supabase antes de fusionar. Las entidades se fusionan después de aplicarla (`ddl-auto=validate`).
- **Pruebas `postgres-real`:** siempre con `-Dspring.jpa.hibernate.ddl-auto=validate`, contra la base `limpia` del contenedor `tecreview-pg031-pruebas`, a la que antes se aplica la 032.
- **CA-16:**
  - no se duplican;
  - no llegan por acciones propias;
  - no llegan por contenido PENDIENTE;
  - respetan las preferencias.
- **Privacidad (riesgos de la auditoría):** la notificación guarda solo identificadores. Los textos se arman al leer y únicamente con lo que el destinatario puede ver en ese momento. Los «Me gusta» no revelan quién los dio, y el reporte resuelto no revela qué moderador lo resolvió.
- **Sondeo:** cada 60 segundos y nunca sin sesión.
- **Rama:** `nini`. El PR se abre con el aviso de la 032.

## Decisiones de diseño que se aprueban con este plan

1. **Se registran en la misma transacción que la acción, no con `AFTER_COMMIT`.** La auditoría proponía `@TransactionalEventListener(AFTER_COMMIT)` para no notificar contenido que se deshizo. Hacerlo en la misma transacción logra lo mismo, porque si la acción se revierte, la notificación también, y tiene dos ventajas: no se pierden notificaciones si el servidor cae justo después del commit, y las pruebas H2 con `@Transactional` las ven. El costo es que un error al notificar revertiría la acción. Para evitarlo, las inserciones usan `ON CONFLICT` y no lanzan errores por duplicados.
2. **Eventos, destinatarios y claves.** El actor nunca recibe la notificación (el `CHECK` lo impide). Para cada respuesta nueva visible, cada destinatario recibe una sola notificación, la más específica:

   | Tipo | Cuándo | Destinatario | Clave | Agrupa |
   |---|---|---|---|---|
   | `RESPUESTA_RESPUESTA` | Una respuesta queda visible | El autor de la respuesta contestada: la citada si existe («En respuesta a @usuario», P1) y, si no, la madre | `RESP:{idRespuesta}` | No |
   | `RESPUESTA_PUBLICACION` | Igual | El autor de la publicación, si no recibió la anterior | `RESP:{idRespuesta}` | No |
   | `ACTIVIDAD_HILO` | Igual | Los autores de otras respuestas visibles del hilo que activaron esta preferencia (desactivada por defecto) y no recibieron ninguna de las anteriores | `HILO:{idPublicacion}` | Sí: `cantidad` cuenta las respuestas nuevas |
   | `REACCION_AGRUPADA` | Un «Me gusta» nuevo sobre una publicación o respuesta visible | El autor del contenido | `MG_PUB:{id}` o `MG_RESP:{id}` | Sí: `cantidad` cuenta los «Me gusta» nuevos |
   | `REPORTE_RESUELTO` | Un reporte del foro pasa a ACEPTADO o RECHAZADO | Quien reportó | `REPORTE:{idReporte}` | No |

3. **Qué significa «visible».** Una respuesta notifica cuando queda PUBLICADA y visible para todos, al crearla o al aprobarla (`APROBAR`, también cuando se acepta una apelación). Restaurar un contenido oculto no vuelve a notificar. Las claves sin agrupar (`RESP` y `REPORTE`) se generan una sola vez por destinatario, aunque ya esté leída. Así, si el contenido vuelve a PENDIENTE y se aprueba otra vez, no se repite la notificación.
4. **La agrupación no reordena.** El índice único parcial admite una sola fila sin leer por clave. Un «Me gusta» nuevo suma `cantidad` en esa fila, pero no cambia su `fecha`, para que la paginación por cursor no repita ni salte elementos. Cuando el destinatario la lee, el siguiente evento crea una fila nueva.
5. **Columnas.** Son las de la sección E2 de la auditoría, más dos:
   - `id_reporte`, porque el reporte resuelto necesita su destino;
   - `fecha_lectura`.

   Las preferencias son una fila por usuario con un booleano por tipo. Si el usuario no tiene fila, rigen los valores por defecto: todo activado salvo `actividad_hilo`.
6. **Reportes:** solo los del foro (`reporte_comunidad`). Los de reseñas y ofertas quedan fuera.
7. **Interfaz:**
   - **Campana** junto al botón del perfil, con «Notificaciones, N sin leer», que lleva a `/notificaciones`.
   - **Página `/notificaciones`:**
     - lista con «Cargar más»;
     - «Marcar todas como leídas»;
     - abrir una notificación la marca como leída y lleva al contenido;
     - las que apuntan a contenido que ya no está disponible lo dicen y no tienen enlace;
     - abajo, la sección «Preferencias», con una casilla por tipo y «Guardar».

---

### Task 1: Migración 032 y su verificación (CA-16 en la base, CA-17)

**Archivos:**
- Crear:
  - `backend/src/main/resources/db/migration/032_notificaciones.sql`;
  - su copia idéntica `docs/sql/032_notificaciones.sql`;
  - `docs/sql/tests/032_verificacion_notificaciones.sql`.

**Interfaces que produce:**
- **`notificacion`:**
  - `id_notificacion` BIGSERIAL PK;
  - `id_destinatario` BIGINT NOT NULL, FK a `usuario`;
  - `tipo` VARCHAR(30) NOT NULL, con `CHECK` sobre los 5 tipos;
  - `id_publicacion`, `id_respuesta` e `id_reporte`: BIGINT NULL, con FK a sus tablas;
  - `id_actor` BIGINT NULL, FK a `usuario`;
  - `cantidad` INT NOT NULL DEFAULT 1, `CHECK (cantidad >= 1)`;
  - `leida` BOOLEAN NOT NULL DEFAULT FALSE;
  - `fecha` TIMESTAMP NOT NULL DEFAULT now();
  - `fecha_lectura` TIMESTAMP NULL;
  - `clave_deduplicacion` VARCHAR(80) NOT NULL.

  Las FK usan `ON DELETE RESTRICT`, como el resto del esquema.
- **`CHECK` de `notificacion`:**
  - `chk_notificacion_actor`: `id_actor IS NULL OR id_actor <> id_destinatario`;
  - `chk_notificacion_lectura`: `leida = (fecha_lectura IS NOT NULL)`;
  - `chk_notificacion_destino`: `REPORTE_RESUELTO` exige `id_reporte`; `REACCION_AGRUPADA` exige exactamente uno de `id_publicacion` o `id_respuesta`; los tipos de respuesta y `ACTIVIDAD_HILO` exigen `id_publicacion`.
- **Índices:**
  - `uq_notificacion_sin_leer`: UNIQUE `(id_destinatario, clave_deduplicacion) WHERE NOT leida`;
  - `idx_notificacion_destinatario_fecha`: `(id_destinatario, fecha DESC, id_notificacion DESC)`;
  - `idx_notificacion_sin_leer`: `(id_destinatario) WHERE NOT leida`.
- **Trigger `fn_proteger_update_notificacion`:** solo se pueden cambiar `cantidad`, `id_actor`, `leida` y `fecha_lectura`; `leida` no vuelve de TRUE a FALSE, y `cantidad` no baja.
- **`preferencia_notificacion`:**
  - `id_usuario` BIGINT PK, FK a `usuario`;
  - `respuesta_publicacion`, `respuesta_respuesta`, `reacciones` y `reporte_resuelto`: BOOLEAN NOT NULL DEFAULT TRUE;
  - `actividad_hilo` BOOLEAN NOT NULL DEFAULT FALSE;
  - `fecha_actualizacion` TIMESTAMP NOT NULL DEFAULT now().
- **Ambas tablas:** RLS sin políticas y `REVOKE ALL` a `anon`, `authenticated` y `PUBLIC`. Se inserta `032_notificaciones` en `schema_version`.

- [ ] **Paso 1: escribir el script de verificación primero.** Va dentro de `BEGIN … ROLLBACK`, con `DO` y `RAISE EXCEPTION` en cada fallo, como el de la 031, y termina con «OK: todas las verificaciones de la 032 pasaron». Casos:
  - destinatario igual al actor: falla;
  - dos sin leer con la misma clave: falla; una leída y otra sin leer: se admite;
  - `REPORTE_RESUELTO` sin `id_reporte`: falla; `REACCION_AGRUPADA` con publicación y respuesta a la vez: falla;
  - `leida = TRUE` sin `fecha_lectura`: falla;
  - volver `leida` a FALSE, bajar `cantidad` o cambiar `tipo`: falla;
  - `ON CONFLICT (id_destinatario, clave_deduplicacion) WHERE NOT leida DO UPDATE SET cantidad = notificacion.cantidad + 1` suma sobre la fila sin leer;
  - `anon` y `authenticated` no tienen privilegios y las dos tablas tienen RLS activo (CA-17);
  - los valores por defecto de `preferencia_notificacion` son los de la decisión 5.
- [ ] **Paso 2: comprobar que el script falla sin la migración.** Crear la base desechable `limpia032` en el contenedor: `pg_dump -s` de `limpia` más las filas de `schema_version`. Ejecutar ahí el script. Resultado esperado: falla porque la tabla `notificacion` no existe.
- [ ] **Paso 3: escribir la 032 y su copia.** Comprobar con `cmp backend/src/main/resources/db/migration/032_notificaciones.sql docs/sql/032_notificaciones.sql`.
- [ ] **Paso 4: aplicarla en `limpia032`** y ejecutar el script dos veces. Resultado esperado: «OK…» las dos veces. Aplicar la migración por segunda vez debe fallar en el preflight o no cambiar nada; se documenta en la cabecera cuál de las dos ocurre.
- [ ] **Paso 5: punto de control 1.** Un revisor independiente, con el modelo más capaz, compara la 032 con esta tarea, la sección K de la auditoría y CA-16/17. Los hallazgos críticos o importantes se corrigen.
- [ ] **Paso 6: commit** `feat(db): notificaciones de la comunidad (032)`.
- [ ] **Paso 7: detenerse.** Avisar a la persona de que la 032 está lista para aplicarse en Supabase. Las tareas 2 a 6 pueden avanzar en la rama, aplicando la 032 a la base `limpia` local, pero el PR no se fusiona antes de que la persona confirme que la aplicó.

### Task 2: Entidades y `NotificacionService` (registro, agrupación y preferencias)

**Archivos:**
- Crear:
  - `entity/Notificacion.java`, `entity/TipoNotificacion.java` y `entity/PreferenciaNotificacion.java`;
  - `repository/NotificacionRepository.java` y `repository/PreferenciaNotificacionRepository.java`;
  - `service/NotificacionService.java`.
- Pruebas:
  - `service/NotificacionServiceIntegrationTest.java` (H2, `@SpringBootTest @Transactional`);
  - `controller/NotificacionesPostgresTest.java` (`postgres-real`).

**Interfaces que produce (`NotificacionService`, solo para los servicios del foro):**
- `void respuestaVisible(RespuestaComunidad r)`: aplica la tabla de la decisión 2. Revisa que `r.esVisiblePublicamente()`; si no, no hace nada.
- `void meGusta(Usuario actor, PublicacionComunidad p, RespuestaComunidad r)`: solo uno de los dos no nulo. Lo llama solo quien insertó el «Me gusta» de verdad. No hace nada si el contenido no es visible públicamente o si el actor es el autor.
- `void reporteResuelto(ReporteComunidad reporte, Usuario moderador)`.
- `PreferenciaNotificacion preferencias(Long idUsuario)`: con los valores por defecto si no hay fila.
- **Inserción:** en PostgreSQL usa los métodos nativos del repositorio:
  - `int registrarSinAgrupar(…)`: `ON CONFLICT … WHERE NOT leida DO NOTHING`, precedido de `existsByIdDestinatarioAndClaveDeduplicacion` para la decisión 3;
  - `int registrarAgrupada(…)`: `ON CONFLICT … DO UPDATE SET cantidad = notificacion.cantidad + 1, id_actor = EXCLUDED.id_actor`.

  En H2 se comprueba antes de insertar, con el mismo patrón `postgres` que `ReaccionComunidadService`.

- [ ] **Paso 1: pruebas que fallan** (H2):
  - **Respuestas:**
    - `respuestaDirectaNotificaAlAutorDeLaPublicacion`;
    - `respuestaAUnaRespuestaNotificaSoloLaMasEspecifica`: el autor de la publicación es también el autor de la madre y recibe una sola notificación, `RESPUESTA_RESPUESTA`;
    - `respuestaEnNivel2NotificaALaCitada`: P1; el autor de la citada la recibe, no el de la madre;
    - `responderLoPropioNoNotifica`;
    - `respuestaPendienteNoNotificaHastaAprobarse`.
  - **Actividad del hilo:**
    - `actividadDelHiloSoloConPreferenciaActivadaYAgrupa`: dos respuestas dan una fila con `cantidad = 2`.
  - **«Me gusta»:**
    - `meGustaAgrupaYNoReordena`: tres «Me gusta» de tres usuarios dan una fila, `cantidad = 3` y la `fecha` de la primera;
    - `meGustaDespuesDeLeerCreaUnaFilaNueva`;
    - `meGustaDelAutorNoNotifica`.
  - **Preferencias:**
    - `preferenciaDesactivadaNoNotifica`, para cada tipo;
    - `aprobarDosVecesNoDuplica`: editar a PENDIENTE y aprobar otra vez no crea una segunda `RESP:`.
- [ ] **Paso 2: comprobar que fallan.** Ejecutar `./mvnw test -Dtest=NotificacionServiceIntegrationTest`. Resultado esperado: fallan por las clases que faltan.
- [ ] **Paso 3: implementar** las entidades, que deben pasar la validación de esquema contra la 032, y el servicio.
- [ ] **Paso 4: pruebas `postgres-real`:**
  - `registrarAgrupadaSumaConOnConflict`;
  - `dosMeGustaSimultaneosDejanUnaFila`: dos hilos con su propia transacción, como `ModeracionComunidadConcurrenciaPostgresTest`, en la base desechable;
  - `actorIgualAlDestinatarioLoRechazaLaBase`.
- [ ] **Paso 5: ejecutar** la suite H2 completa y las `postgres-real` de notificaciones. Resultado esperado: todo pasa.
- [ ] **Paso 6: commit** `feat(comunidad): registro de notificaciones con agrupación y preferencias`.

### Task 3: Notificar desde los flujos del foro (CA-16)

**Archivos:**
- Modificar:
  - `service/RespuestaComunidadService.java`: en `crear`, si la respuesta queda PUBLICADA;
  - `service/ModeracionComunidadService.java`: en `aplicar`, después de `APROBAR` sobre una respuesta, también cuando viene de una apelación; y en `resolver`, al pasar un reporte a ACEPTADO o RECHAZADO;
  - `service/ReaccionComunidadService.java`: solo cuando el «Me gusta» se insertó; `darSiNoExiste` ya devuelve el número de filas.
- Prueba: `controller/NotificacionesFlujosIntegrationTest.java` (H2), por HTTP.

**Interfaces que consume:** las de la Task 2.

- [ ] **Paso 1: pruebas que fallan:**
  - `responderPorLaApiNotifica`;
  - `aprobarDesdeLaColaNotifica`;
  - `aceptarApelacionDeUnRechazoNotificaLaRespuesta`;
  - `darMeGustaDosVecesNoSuma`: idempotente;
  - `retirarYVolverADarSumaUno`;
  - `aceptarYRechazarReporteNotificanAlReportante`;
  - `ponerReporteEnRevisionNoNotifica`;
  - `restaurarOcultoNoNotifica`;
  - `respuestaEnHiloCerradoNoLlegaANotificar`: la respuesta da 409 y no hay notificación;
  - `ComunidadNoAfectaCalificacionesTest` sigue pasando.
- [ ] **Paso 2: comprobar que fallan.** Resultado esperado: no hay notificaciones.
- [ ] **Paso 3: implementar** las llamadas.
- [ ] **Paso 4: ejecutar** la suite H2 completa y las `postgres-real` de comunidad (la 032 aplicada en `limpia`). Resultado esperado: todo pasa.
- [ ] **Paso 5: commit** `feat(comunidad): notificar respuestas, «Me gusta» y reportes resueltos`.

### Task 4: API de notificaciones

**Archivos:**
- Crear:
  - `controller/NotificacionesController.java`;
  - en `dto/notificaciones/`: `NotificacionResponse`, `PaginaNotificaciones`, `ResumenNotificacionesResponse` y `PreferenciasNotificacionDto`.
- Modificar: `service/NotificacionService.java`, con la lectura.
- Prueba: `controller/NotificacionesIntegrationTest.java` (H2).

**Interfaces que produce:** todos los endpoints son autenticados (`anyRequest().authenticated()` ya los cubre) y una cuenta suspendida también puede leerlos.
- **`GET /api/notificaciones?cursor=&limite=`:**
  - devuelve `{ items: NotificacionResponse[], nextCursor }`, de la más reciente a la más antigua, con `CursorComunidad` y `limite` de 1 a 50;
  - **`NotificacionResponse`:** `idNotificacion`, `tipo`, `leida`, `fecha`, `cantidad`, `idPublicacion`, `idRespuesta`, `titulo`, `actor`, `resultadoReporte` (`ACEPTADO` o `RECHAZADO`) y `disponible`;
  - **qué se rellena:** `titulo` y `actor` son null si el destinatario ya no puede ver el contenido; en ese caso `disponible` es false y también se ocultan los ids. `actor` solo se rellena en los tipos de respuesta.
- **`GET /api/notificaciones/resumen`:** `{ noLeidas }`.
- **`PUT /api/notificaciones/{id}/leida`:** devuelve `204` y es idempotente. Si la notificación es de otra persona o no existe, `404`.
- **`PUT /api/notificaciones/leidas`:** devuelve `{ marcadas }`.
- **`GET` y `PUT /api/notificaciones/preferencias`:** `{ respuestaPublicacion, respuestaRespuesta, reacciones, actividadHilo, reporteResuelto }`. El `PUT` exige los 5 campos; si falta alguno, `400`.

- [ ] **Paso 1: pruebas que fallan:**
  - **Acceso:**
    - `sinSesion401`, en los seis endpoints;
    - `soloVeLasPropias`;
    - `marcarAjena404`.
  - **Lista:**
    - `paginaPorCursorSinRepetir`: 60 notificaciones y páginas de 25;
    - `contenidoOcultadoDespuesSeMuestraNoDisponible`;
    - `meGustaNoRevelaQuienLoDio`;
    - `reporteResueltoMuestraElResultadoSinModerador`.
  - **Marcar y preferencias:**
    - `marcarLeidaBajaElResumenYEsIdempotente`;
    - `marcarTodas`;
    - `preferenciasPorDefectoYGuardar`;
    - `preferenciasIncompletas400`.
- [ ] **Paso 2: comprobar que fallan.**
- [ ] **Paso 3: implementar.** Para calcular la visibilidad, reutilizar las reglas de `PublicacionComunidadService` y `RespuestaComunidadService.puedeLeer`.
- [ ] **Paso 4: ejecutar** la suite H2 completa. Resultado esperado: todo pasa.
- [ ] **Paso 5: commit** `feat(comunidad): API de notificaciones y preferencias`.

### Task 5: Frontend

**Archivos:**
- Crear:
  - `src/hooks/useResumenNotificaciones.ts`: como `useResumenPendientesModeracion`, con `INTERVALO_RESUMEN_NOTIFICACIONES_MS = 60_000`; con `habilitado = false` no consulta nada;
  - `src/components/notificaciones/CampanaNotificaciones.tsx`;
  - `src/components/notificaciones/textoNotificacion.ts`: una función pura;
  - `src/app/notificaciones/page.tsx` y `NotificacionesCliente.tsx`;
  - `src/types/notificaciones.ts`;
  - las pruebas `*.test.ts(x)` correspondientes.
- Modificar:
  - `src/components/shell/SiteHeader.tsx`: la campana antes del perfil, en los dos casos (con y sin `children`), solo con sesión;
  - `src/services/api.ts`.

**Interfaces que produce:**
- **`textoNotificacion(n: NotificacionComunidad): string`,** con estos textos exactos y en tuteo:
  - `RESPUESTA_PUBLICACION`: «{actor} respondió tu publicación «{titulo}»»;
  - `RESPUESTA_RESPUESTA`: «{actor} respondió tu respuesta en «{titulo}»»;
  - `REACCION_AGRUPADA`, con `cantidad = 1`: «A alguien le gustó tu publicación «{titulo}»» o «A alguien le gustó tu respuesta en «{titulo}»». Con `cantidad > 1`: «A {n} personas les gustó…»;
  - `ACTIVIDAD_HILO`: «Hay una respuesta nueva en «{titulo}»» o «Hay {n} respuestas nuevas en «{titulo}»»;
  - `REPORTE_RESUELTO`: «Revisamos tu reporte sobre «{titulo}»: tomamos medidas.» o «…: no incumple las normas.»;
  - `disponible = false`: «Este contenido ya no está disponible.».
- **Enlace:** `/comunidad/publicacion/{idPublicacion}`.

- [ ] **Paso 1: pruebas que fallan:**
  - **Textos:** `textoNotificacion`, un caso por tipo y por singular o plural.
  - **Campana:**
    - `campanaSinSesionNoConsulta`;
    - `campanaMuestraElContadorYSuNombreAccesible`: «Notificaciones, 3 sin leer», y sin número cuando es 0;
    - `consultaCada60Segundos`, con temporizadores falsos.
  - **Página:**
    - `paginaVaciaMuestraEstadoVacio`;
    - `errorConReintentar`;
    - `cargarMasUsaElCursor`;
    - `abrirMarcaLeidaYNavega`;
    - `noDisponibleSinEnlace`;
    - `marcarTodasActualizaLaLista`;
    - `preferenciasGuardanYAnuncian`;
    - `sinSesionPideIniciarSesion`.
- [ ] **Paso 2: implementar.**
- [ ] **Paso 3: ejecutar** `npx tsc --noEmit`, `npm run lint`, `npm test` y `npm run build`. Resultado esperado: todo pasa.
- [ ] **Paso 4: commit** `feat(comunidad): campana y página de notificaciones`.

### Task 6: Pruebas E2E

- [ ] **Paso 1: capa simulada** (`e2e/simulada/notificaciones.spec.ts`):
  1. Ana ve «Notificaciones, 2 sin leer».
  2. Abre la página y pulsa una notificación: llega a la publicación y el contador baja.
  3. Guarda una preferencia.
- [ ] **Paso 2: pila completa** (`e2e/pila-completa/notificaciones.spec.ts`), con la 032 en la base `postgres` del contenedor:
  1. Bruno responde el hilo de Ana y a Ana le aparece la notificación.
  2. Bruno da «Me gusta» dos veces y retira el segundo: Ana ve una sola notificación agrupada.
  3. Una respuesta de Bruno que queda en revisión no notifica hasta que la moderadora la aprueba.
- [ ] **Paso 3: ejecutar** `npm run test:e2e` y `npm run test:e2e:pila`. Resultado esperado: todo pasa.
- [ ] **Paso 4: commit** `test(comunidad): E2E de notificaciones`.

### Task 7: Documentación, revisión y PR

- [ ] **Paso 1: documentar.**
  - `docs/api.md`: §34.8 Notificaciones.
  - `docs/modelo-datos.md`: la 032.
  - `frontend/docs/comunidad.md`: la fase 5.
  - Skill `supabase-auditor`: la 032 en su referencia de migraciones, si la tiene.
- [ ] **Paso 2: ejecutar los comandos de CA-18,** las `postgres-real` y las E2E de las dos capas. Resultado esperado: todo pasa.
- [ ] **Paso 3: punto de control 2.** Revisión independiente de la rama. Los hallazgos críticos o importantes se corrigen con una prueba que primero falla.
- [ ] **Paso 4: push y PR** con la evidencia y el aviso de que **la 032 debe estar aplicada en Supabase antes de fusionar**. No se fusiona.

## Puntos de atención en la revisión

1. **Respuesta en el nivel 2 a otra del nivel 2.** Debe recibirla el autor de la citada, no el de la madre. Prueba: `respuestaEnNivel2NotificaALaCitada` (Task 2).
2. **Contenido que se oculta o elimina después de notificar.** La notificación no debe revelar el título ni el texto. Prueba: `contenidoOcultadoDespuesSeMuestraNoDisponible` (Task 4).
3. **Dar y retirar «Me gusta» repetidamente** suma `cantidad` cada vez. Es aceptado (decisión 4), pero la idempotencia de dar dos veces sin retirar debe mantenerse. Prueba: `darMeGustaDosVecesNoSuma` (Task 3).
4. **Moderadora que ve contenido PENDIENTE y le da «Me gusta».** No debe notificar. Prueba: añadir `meGustaSobrePendienteNoNotifica` a la Task 2.
5. **El contador en una pestaña abierta sin sesión** (cierre de sesión en otra pestaña). La campana deja de consultar y desaparece. Prueba: añadir `alCerrarSesionLaCampanaDejaDeConsultar` a la Task 5.
