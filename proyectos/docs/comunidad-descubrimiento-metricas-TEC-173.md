# Descubrimiento y métricas de moderación de comunidades (TEC-173)

**Tarea:** `TEC-173` (`TASK-S3-12`)  
**Alcance:** Definir indicadores, permisos y criterios de utilidad para mejorar el descubrimiento de comunidades y el seguimiento de moderación en el foro.

## 1. Evaluación inicial

- **Descubrimiento y navegación:** `/comunidad` ofrecía únicamente ordenamiento (`Actividad reciente` / `Más nuevas`) y paginación por cursor, sin filtro por texto sobre las publicaciones cargadas ni accesos directos desde el foro general hacia las comunidades por producto (`/productos/[id]/comunidad`).
- **Métricas para moderadores:** `PanelModeracionModal` ya consultaba `GET /api/moderacion/resumen` (`comunidadRevision`, `comunidadReportes`, `comunidadApelaciones`), pero solo mostraba la suma total en la pestaña «Comunidad». Dentro de `ColaComunidad`, los botones `En revisión`, `Reportes` y `Apelaciones` no mostraban cuántos pendientes tenía cada subcola.

## 2. Indicadores definidos

| Indicador | Fuente | Utilidad operativa |
|---|---|---|
| Total pendiente de comunidad | `comunidadRevision + comunidadReportes + comunidadApelaciones` | Dimensionar la carga total del foro de un vistazo |
| Contenido en revisión | `comunidadRevision` | Priorizar publicaciones/respuestas retenidas por el filtro o señales de comportamiento |
| Reportes de comunidad | `comunidadReportes` | Atender reportes abiertos por usuarios antes de que escale el conflicto |
| Apelaciones de comunidad | `comunidadApelaciones` | Dar seguimiento a decisiones impugnadas dentro del plazo de revisión |

## 3. Permisos y control de acceso

- **Métricas de moderación:** visibles exclusivamente dentro de `PanelModeracionModal` para usuarios con `puedeModerar(usuario)` (`Moderador` o `Administrador`). El backend restringe `GET /api/moderacion/resumen` y todas las colas de moderación mediante `SecurityConfig` y `ModeracionResumenService`.
- **Descubrimiento en `/comunidad`:** público (con o sin sesión), sin exponer contenido oculto, rechazado ni información privada de moderación.

## 4. Criterios de utilidad e implementación

1. **Cero peticiones adicionales:** las métricas reutilizan el objeto `resumen` ya cargado en `PanelModeracionModal` y el filtro de descubrimiento opera sobre las publicaciones ya cargadas en `ListaPublicaciones`, respetando el presupuesto de peticiones de la API.
2. **Accionable para moderadores:** cada subcola en `ColaComunidad` muestra su conteo y un bloque resumen (`Métricas de moderación de comunidad`) para identificar de inmediato qué cola requiere atención.
3. **Descubrimiento claro para usuarios:** barra de búsqueda por palabra clave (título, extracto, autor o producto) en `ListaPublicaciones` con limpieza rápida y accesos de exploración en `/comunidad` hacia productos con comunidad y reseñas.
