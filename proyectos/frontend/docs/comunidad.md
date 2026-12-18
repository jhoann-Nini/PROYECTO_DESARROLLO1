# Comunidad (fase 1): páginas del foro

**Fecha:** 25 de noviembre de 2026. API: `docs/api.md` §34. Especificación: `docs/superpowers/specs/2026-11-24-comunidad-design.md`.

| Ruta | Contenido |
|---|---|
| `/comunidad` | Foro general: lista por cursor («Cargar más»), orden por actividad o más nuevas, «Nueva publicación» |
| `/comunidad/publicacion/[id]` | La publicación y su árbol: dos niveles al cargar y «Ver N respuestas» para el tercero; responder, «Me gusta», editar y eliminar lo propio |
| `/productos/[id]/comunidad` | La misma lista filtrada por producto; el detalle del producto enlaza «Comunidad (N)» |

## Componentes (`src/components/comunidad/`)

- `ListaPublicaciones`, `TarjetaPublicacion` y `FormularioPublicacion`. El formulario avisa antes de enviar si el filtro (`analizarComentario`, el mismo de las reseñas) dejará el texto en revisión.
- `HiloRespuestas` (un nivel por petición, recursivo) y `RespuestaItem`.
  - El árbol usa listas anidadas con `aria-level`.
  - «Responder» abre el formulario en línea y lo enfoca.
- `FormularioRespuesta` y `BotonMeGusta`. El «Me gusta» es optimista: se revierte si el servidor lo rechaza.
- `ContenidoNoVisible`: «Esta respuesta fue eliminada», «no está disponible» o «está en revisión». La respuesta conserva su lugar y sus hijas.
- `TextoPlano`: solo texto con saltos de línea; los enlaces no se convierten en vínculos.
- `usePaginacionCursor` (`src/hooks/`): primera página, «Cargar más» y reinicio al cambiar el orden.

## Estados

- **Cargando:** `role="status"` con `aria-busy`.
- **Vacío y error:** `EstadoVacio`; el error ofrece «Reintentar».
- **`401`:** abre `AuthModal`. En las lecturas públicas (`apiFetchConSesionOpcional`), un `401` por token caducado repite la lectura sin token y la muestra como sin sesión.
- **`403`, `409` y `429`:** muestran el mensaje del servidor (suspensión, bloqueo con fecha, hilo cerrado o cuota).
- **`404`:** «Esta publicación no existe o ya no está disponible».

Los límites de texto (`LIMITES_COMUNIDAD`) coinciden con el backend: título de 5 a 150 caracteres, publicación hasta 5000 y respuesta hasta 3000.

## Fase 2: reportar y moderar

- **Reportar** (`ReportarContenidoModal`): botón «Reportar» en las publicaciones y respuestas ajenas.
  - Sin sesión abre el inicio de sesión.
  - Motivo; descripción obligatoria con «Otro».
  - El `409` («ya lo reportaste») y el `429` muestran el mensaje del servidor.
  - Diálogo con foco atrapado; Escape cierra.
- **Pestaña «Comunidad»** del panel de moderación (`ColaComunidad`), con el contador de pendientes:
  - **En revisión:** lo retenido por el filtro, con el riesgo y los motivos; aprobar o rechazar exige un motivo.
  - **Reportes:** contenido, reportante, motivo y reportes activos; aceptar (sin cambios, ocultar o eliminar) o rechazar, con justificación.
  - Un `409` recarga la cola.
- **Avisos al autor:**
  - lo rechazado («solo tú y los moderadores pueden verla»);
  - lo que está en revisión;
  - con el producto desactivado, la conversación no admite respuestas.
- **E2E:**
  - `e2e/simulada/comunidad-reportar.spec.ts` y `moderacion-comunidad.spec.ts`;
  - `e2e/pila-completa/moderacion-reportes.spec.ts` (`npm run test:e2e:pila`).

## Fase 3: apelaciones y reincidencia unificada

- **Perfil, «Decisiones del foro»** (`DecisionesComunidad`), junto a las decisiones de reseñas:
  - decisiones de los últimos 90 días sobre publicaciones y respuestas propias: qué se decidió, motivo, texto revisado y enlace «Ver la publicación»;
  - «Apelar» mientras `apelable`: plazo, motivo obligatorio (hasta 1000 caracteres); un `409` muestra el mensaje del servidor;
  - estado de la apelación («En revisión», «Aceptada», «Rechazada») y la respuesta de moderación;
  - si el contenido fue eliminado, avisa de que no se recupera y no ofrece el enlace;
  - si el hilo ya no está disponible (`publicacionDisponible` falso, por ejemplo porque un moderador eliminó la publicación de una respuesta), lo dice y tampoco ofrece el enlace.
- **Pestaña «Comunidad», vista «Apelaciones»** (`ColaComunidad`):
  - motivo del autor, decisión original (moderadora, fecha y motivo) y texto revisado;
  - aceptar (respuesta opcional) o rechazar (obligatoria); al aceptar dice si se publicó o restauró, si solo se anuló la falta o si sigue eliminado;
  - quien tomó la decisión la ve con los botones desactivados;
  - un `409` recarga y explica.
- **Contador:** la pestaña suma `comunidadApelaciones`.
- **Reincidencia unificada:** el estado del perfil (`EstadoCuentaReincidencia`) ya muestra las faltas de los dos espacios; el bloqueo también impide publicar, responder y editar en el foro.
- **E2E:**
  - `e2e/simulada/apelaciones-comunidad.spec.ts`;
  - `e2e/pila-completa/reincidencia-unificada.spec.ts` (`npm run test:e2e:pila`, con `E2E_PG_CONTENEDOR` y `E2E_PG_PASSWORD` del PostgreSQL local con las migraciones).

## Fase 4: cierre de hilos y señales de comportamiento

- **Cerrar o reabrir un hilo** (`ModerarHilo`), en la página de la publicación:
  - solo lo ve quien cumple `puedeModerar` y no es el autor;
  - abre un formulario con «Motivo» (obligatorio, hasta 500 caracteres, con contador), «Confirmar» y «Cancelar»; Escape cancela y el foco vuelve al botón;
  - al confirmar, anuncia «Hilo cerrado» o «Hilo reabierto» en una región `role="status"` siempre montada, y la página deja de ofrecer (o vuelve a ofrecer) el formulario de respuesta;
  - un `409` u otro error muestra el mensaje del servidor, unido al campo con `aria-describedby` y `aria-invalid`; tras un `409` relee la publicación y, si otra persona de moderación ya la cerró o reabrió, cierra el formulario (para que «Confirmar» no haga la acción contraria), lo anuncia y el botón muestra el estado real.
- **Señales de comportamiento automatizado:** solo las evalúa el backend (`docs/api.md` §34.7). El contenido queda en revisión con el aviso de siempre, y la vista «En revisión» del panel muestra el motivo en `motivos`.
- **E2E:**
  - `e2e/simulada/cierre-hilos.spec.ts`;
  - `e2e/pila-completa/senales-comportamiento.spec.ts` (`npm run test:e2e:pila`).

## Fase 5: notificaciones

- **Campana** (`components/notificaciones/CampanaNotificaciones.tsx`) en la cabecera, junto al perfil:
  - «Notificaciones, N sin leer» (o «Notificaciones» sin número), enlace a `/notificaciones`;
  - consulta `GET /api/notificaciones/resumen` cada 60 segundos (`useResumenNotificaciones`) y solo con sesión;
  - usa `useIdSesion` (solo la sesión de Supabase, sin volver a pedir el perfil); la portada le pasa `haySesion` a `SiteHeader` porque ya conoce la sesión;
  - el contador se guarda con su cuenta: al cambiar de cuenta, o al cerrar y abrir sesión, no aparece el número anterior mientras carga el nuevo;
  - se recarga al instante cuando una página dispara `avisarCambioNotificaciones()` (evento `tecreview:notificaciones`), como hace `/notificaciones` al marcar;
  - son unas dos consultas por minuto y pestaña con sesión, más una por cada cambio de sección, dentro del límite general de 100 por minuto.
- **Página `/notificaciones`** (`app/notificaciones/NotificacionesCliente.tsx`):
  - lista con «Cargar más»; abrir una notificación la marca como leída y lleva a la publicación;
  - «Marcar todas como leídas», activo si hay no leídas en la lista o en el contador del servidor (cuenta también las páginas sin cargar); las que apuntan a contenido que ya no está disponible lo dicen, no tienen enlace y tienen «Marcar como leída»;
  - «Preferencias»: una casilla por tipo y «Guardar preferencias», que anuncia «Preferencias guardadas.»;
  - sin sesión, «Iniciar sesión».
- **Textos** (`textoNotificacion.ts`), en tuteo: «Luis respondió tu publicación «…»», «A 3 personas les gustó…», «Hay 2 respuestas nuevas en «…»», «Revisamos tu reporte sobre «…»: tomamos medidas.» o «…: no incumple las normas.»; si el contenido reportado ya no está disponible, «Revisamos un reporte tuyo: tomamos medidas.».
- **E2E:**
  - `e2e/simulada/notificaciones.spec.ts` (la API simulada responde el contador de la campana por defecto);
  - `e2e/pila-completa/notificaciones.spec.ts` (`npm run test:e2e:pila`, con la 032 en el PostgreSQL local).

## Descubrimiento y métricas de moderación (TEC-173)

Definición de indicadores, permisos y criterios en `proyectos/docs/comunidad-descubrimiento-metricas-TEC-173.md`.

- **Descubrimiento (`/comunidad` y `ListaPublicaciones`):** filtro por palabra clave sobre las publicaciones cargadas (título, extracto, autor y producto) con botón «Limpiar búsqueda» y accesos de exploración hacia `/productos` y `/resenas`.
- **Métricas para moderadores (`PanelModeracionModal` + `ColaComunidad`):** desglose visible de pendientes por subcola (`Total pendiente`, `En revisión`, `Reportes` y `Apelaciones`) reutilizando `GET /api/moderacion/resumen`, accesible solo para roles con `puedeModerar`.

