# Flujos, estados y piezas de la moderación

Rutas Java relativas a `proyectos/backend/src/main/java/com/example/backend/`.
Migraciones en `proyectos/backend/src/main/resources/db/migration/` (copia en `proyectos/docs/sql/`).

## 1. Filtro automático de reseñas

- `service/AnalizadorContenido.java`: el **motor común** de reseñas y comunidad (desde la fase 0
  de la comunidad).
  - Listas `PALABRAS_BLOQUEADAS`, `PALABRAS_OFENSIVAS`, `FRASES_AMENAZA` y derivaciones.
  - Normalización: NFKC, homoglifos, leet y separadores.
  - Patrones de enlaces y teléfono.
  - Términos agregados (`FuenteTerminosModeracion`).
  - Constantes `MOTIVO_*`.
  - `analizar(texto, otrosTextosDelAutor)` devuelve `ResultadoModeracion(riesgo, motivos)`.
- `service/ResenaModerationService.java`: aplica la política híbrida de reseñas y mantiene
  sus constantes y estáticos por compatibilidad. `DecisionModeracionResena` expone el riesgo,
  la etapa, el estado, los motivos y si la segunda validación superó el caso.
  - NINGUNO/BAJO: publicación automática.
  - MEDIO: segunda validación contextual; solo se libera una excepción positiva explícita cuando
    es la única señal. Las demás señales medias quedan pendientes.
  - ALTO: revisión humana.
  - CRITICO: contención prioritaria cuando el texto identifica explícitamente un dato de contacto
    personal; los teléfonos sin ese contexto siguen retenidos como ALTO.
  - Toda edición o reenvío vuelve a ejecutar la política. La revisión previa por reincidencia
    sigue prevaleciendo.
- El formulario muestra avisos preventivos, pero no bloquea el envío por palabras: el backend
  es la autoridad final.
- Revisión humana: `controller/RevisionResenasController.java` (`/api/moderacion/resenas/en-revision`,
  aprobar/rechazar) + `service/RevisionResenasService.java`. Salir de `PENDIENTE` exige un evento
  `APROBAR` o `RECHAZAR` en `resena_moderacion_auditoria` (migración 020). La cola prioriza
  CRITICO, luego ALTO y después MEDIO.
- UI: `components/moderacion/ColaRevisionAutomatica.tsx`.
- Migraciones: 012 (moderación automática), 020 (revisión y estado `RECHAZADA`).

## 2. Reportes de reseñas

- Crear: `POST /api/reportes` (y ruta anidada) → `ReporteResenaController`, `ReporteResenaService`.
- Estados: `entity/EstadoReporte.java` = `PENDIENTE, EN_REVISION, ACEPTADO, RECHAZADO`
  (CHECK `chk_reporte_resena_estado`).
- Auto-ocultamiento: trigger de la migración 006, umbral **3 reportes activos** →
  `resena.oculta_por_reportes`. **No cambiar** (decisión H-07).
- Cambio de estado: `PATCH /api/moderacion/reportes/{idReporte}/estado`;
  historial: `GET /api/moderacion/reportes/{idReporte}/historial`.
- Colas: `GET /api/moderacion/resenas/reportadas`, `/pendientes`, `GET /api/moderacion/reportes?estado=`.
- Acciones: ocultar, publicar, rechazar reporte individual, rechazar en lote
  (`ModeracionResenasController`, cuerpo `AccionModeracionRequest {motivo}`).
- Historiales: `reporte_resena_historial` (reasignaciones, 007), `reporte_resena_decision_auditoria`
  (decisiones, 010), `resena_moderacion_auditoria` (ocultar/restaurar/aprobar/rechazar, 010/020).
- Integridad multirol y auditoría: 008, 009, 011.

## 3. Reportes de ofertas

- Crear: `POST /api/reportes/ofertas` (`ReporteOfertaController`, `ReporteOfertaService`).
  Cuerpo: `idProducto`, `idEstablecimiento`, `motivo` ∈ `precio_incorrecto | enlace_incorrecto`,
  `descripcion` ≤ 2000. Respuestas: 201, 400, 401, 403, 404, 409 (abierto duplicado), 429.
- Moderación: `/api/moderacion/ofertas/reportes` (listar, `/{id}`, `/{id}/en-revision`,
  `/{id}/aceptar`, `/{id}/rechazar`) → `ModeracionReportesOfertaService`.
- Migraciones: 018 (tabla), 021 (índice único parcial, `reporte_oferta_historial` append-only,
  trigger de transiciones, columnas de origen inmutables, trigger diferido que exige evento).
- UI: `components/ReportarOfertaModal.tsx`, `components/moderacion/ColaReportesOfertas.tsx`.
- Documentación: `proyectos/docs/api.md` §31, `proyectos/frontend/docs/reportes-precio-enlace.md`.

## 4. Autorización

- Roles (texto exacto): `Usuario registrado`, `Moderador`, `Administrador`,
  `Representante de establecimiento`. Cuentas multirrol.
- `config/ModeratorAuthorizationManager.java`, `AdminAuthorizationManager.java`,
  `SecurityConfig.java` + revalidación en el servicio.
- Cuenta suspendida no modera aunque conserve asignaciones. Moderador ≠ permisos de catálogo.

## 5. Invariantes a comprobar en cualquier cambio

1. Rol activo y cuenta activa (en seguridad y en servicio).
2. Sin conflicto de interés (autor, creador del reporte).
3. Transición permitida; estados finales inmutables.
4. Evento de historial en la misma transacción.
5. Justificación cuando la acción la exige.
6. Límite de 10 reportes/hora compartido; un reporte de oferta abierto por usuario y oferta.
7. Pruebas 401/403 para cada endpoint nuevo.

## Documentación de fases

`proyectos/docs/FASE_2_AUDITORIA_Y_OCULTAMIENTO_MODERACION.md`,
`proyectos/docs/FASE_2_AUTORIZACION_REPRESENTANTE.md`,
`proyectos/frontend/docs/moderacion-resenas.md`.


## Comunidad (foro): filtro, reportes y moderación (migraciones 029 y 030)

- **Filtro:** `service/ModeracionComunidad.java` usa el mismo `AnalizadorContenido`. Con riesgo MEDIO
  o ALTO, o un autor en revisión previa, el contenido queda `PENDIENTE`; al editarlo, lo `PENDIENTE` o
  `RECHAZADA` vuelve a `PENDIENTE` (en la base, volver a PENDIENTE solo se admite como edición: cambia `fecha_edicion`).
- **Reportes:**
  - Endpoints: `POST /api/comunidad/{publicaciones|respuestas}/{id}/reportes`, en `ReporteComunidadService`.
  - Tabla `reporte_comunidad`, con destino exclusivo y un reporte abierto por usuario y contenido.
  - Motivos: `spam`, `lenguaje-ofensivo`, `acoso`, `falso` y `otro` (este último con descripción).
  - Nadie reporta lo suyo. El límite de 10 por hora se comparte con reseñas y ofertas.
  - Con 3 reportes no rechazados, el trigger de la 030 oculta el contenido; si bajan de 3, lo restaura.
- **Moderación:**
  - Endpoints: `/api/moderacion/comunidad/**`, en `ModeracionComunidadService`.
  - La cola `en-revision` muestra primero el riesgo ALTO. Si al recalcular no encuentra ningún motivo (el autor
    está en revisión previa o se editó el texto original de una copia), muestra
    `ModeracionComunidadService.MOTIVO_SIN_SENAL_ACTUAL`.
  - Acciones `aprobar`, `rechazar`, `ocultar`, `restaurar` y `eliminar`, siempre con motivo.
  - Fase 4: `cerrar` y `reabrir`, solo sobre publicaciones (`respuestas/{id}/cerrar` da 404). Las dos exigen que
    el hilo no esté eliminado; cerrar, que no esté cerrado, y reabrir, que lo esté. No son faltas ni se pueden
    apelar (`ApelacionComunidadService.APELABLES`). Un hilo cerrado no admite respuestas (servicio y trigger de
    la 029).
  - Resolver reportes: `en-revision`, `aceptar` (con acción `NINGUNA`, `OCULTAR` o `ELIMINAR`) y `rechazar`.
  - La lista de reportes abiertos y el contador del panel no incluyen los de contenido eliminado (ni los de
    respuestas de un hilo eliminado): ya no piden una decisión, pero conservan su estado.
- **Auditoría:** `moderacion_comunidad_auditoria`, de solo inserción y con el texto revisado.
  - Al insertar, los triggers exigen rol activo, que no sea el autor y una acción coherente con el estado.
  - Al confirmar, exigen que el estado final coincida.
  - Cambiar el estado, ocultar, eliminar como moderador o cerrar sin su auditoría en la misma
    transacción falla.
  - Historial de reportes: `reporte_comunidad_historial`.
- **Señales de comportamiento automatizado** (fase 4, `service/SenalesComportamientoComunidad.java`, sin migración):
  - ráfaga: al crear una respuesta, 3 o más del autor en los 60 segundos anteriores (eliminadas incluidas);
  - cuenta de menos de 24 horas con un enlace (solo agrega el motivo: cualquier enlace ya da MEDIO);
  - mismo texto (desde 8 palabras, con `AnalizadorContenido.mismoTexto`) en otro hilo del autor en 30 días; con
    menos palabras no se consulta la base (`AnalizadorContenido.comparableComoDuplicado`).

  Dejan el contenido `PENDIENTE`; no son faltas. La cola las recalcula con la fecha del contenido, con hasta 3
  consultas por elemento.
- **Notificaciones** (fase 5, migración 032, `service/NotificacionService.java`): aprobar una respuesta (también al aceptar
  su apelación) notifica al autor de la contestada o de la publicación (y la actividad del hilo, solo en su primera
  aprobación sin ediciones), y resolver un reporte (ACEPTADO o RECHAZADO)
  notifica al reportante, sin decir qué moderador lo resolvió. Se registran en la misma transacción que la decisión:
  si la decisión falla, no hay notificación. Restaurar un contenido oculto no notifica. Los destinatarios de la
  actividad del hilo se registran ordenados por id, para que dos aprobaciones simultáneas no se interbloqueen.
- **Pruebas:**
  - H2 no ejecuta triggers.
  - `ModeracionComunidadPostgresTest` corre con `-Dtecreview.postgres.real=true` contra un
    PostgreSQL local con las migraciones. Las pruebas de rechazo comprueban el mensaje del trigger
    (`ComunidadIntegrationTestBase.rechazadaPorTrigger`), no solo que falle.
  - `ComunidadIntegrationTestBase.consultasDe` cuenta las sentencias de una petición: las listas del panel y de
    notificaciones no deben crecer con la cantidad de elementos.
  - Script `docs/sql/tests/030_verificacion_moderacion_comunidad.sql`.

## Reincidencia y apelaciones (reseñas: 025 y 026; foro: 031)

- **Reincidencia** (`service/ReincidenciaService.java`): se calcula al leer, sin guardar nada.
  - Historial único: suma las faltas de reseñas (`ResenaModeracionAuditoriaRepository`) y del foro
    (`ModeracionComunidadAuditoriaRepository.FALTA`) de los últimos 90 días.
  - Falta: `RECHAZAR`, `OCULTAR` sin `RESTAURAR` posterior (por id) y, en el foro, `ELIMINAR_MODERADOR`.
    No cuenta si tiene una apelación `ACEPTADA`. En el foro, como máximo una falta por contenido
    (`GROUP BY` publicación o respuesta en `findFechasFaltasDelAutorDesde` y `COUNT(DISTINCT …)` en
    `contarFaltasPorAutorDesde`).
  - Escalones: 2 faltas, revisión previa 30 días; 3, bloqueo 7 días (publicar, editar, responder y
    reportar; no «Me gusta», eliminar lo propio ni apelar); 4, lista del administrador.
- **Apelaciones de reseñas** (026): `ApelacionService`, `/api/apelaciones` y `/api/moderacion/apelaciones`;
  UI `components/perfil/DecisionesModeracion.tsx` y `components/moderacion/ColaApelaciones.tsx`.
- **Apelaciones del foro** (031): `ApelacionComunidadService`, `/api/comunidad/apelaciones` y
  `/api/moderacion/comunidad/apelaciones`; UI `components/perfil/DecisionesComunidad.tsx` y la vista
  «Apelaciones» de `ColaComunidad.tsx`.
  - Se apela `RECHAZAR`, `OCULTAR` o `ELIMINAR_MODERADOR`, solo la más reciente del contenido, en 15 días.
  - Aceptar revierte en la misma transacción con `ModeracionComunidadService.revertirPorApelacion`:
    `APROBAR` un rechazo (la 031 solo lo permite con la apelación del último `RECHAZAR` aceptada en esa
    transacción, `id_transaccion_resolucion = txid_current()`) o `RESTAURAR` un ocultamiento. Una
    eliminación no se deshace: solo se anula la falta.
  - Guardar la apelación resuelta **antes** de la reversión; si no, el trigger rechaza el `APROBAR`.
- **Invariantes propios:**
  - una apelación por decisión, inmutable al resolverse y sin borrado;
  - la resuelve otra persona con rol activo: ni el autor ni el moderador de la decisión;
  - orden de bloqueo: al apelar, usuario y después contenido (lo hace el trigger de la 031; no bloquear
    el contenido desde Java antes de insertar, o se interbloquea con responder); al resolver, apelación
    y después contenido.
- **Pruebas:** `ApelacionesComunidadIntegrationTest` (H2), `ApelacionesComunidadPostgresTest`,
  `ApelacionComunidadConcurrenciaPostgresTest`, `ReincidenciaUnificadaIntegrationTest`; scripts
  `docs/sql/tests/031_*`; E2E `e2e/pila-completa/reincidencia-unificada.spec.ts`.
- **Documentación:** `proyectos/docs/api.md` §33.5, §33.6 y §34.6.
