# API del Backend – TecReview

## Tabla de contenidos
- [Descripción general](#descripción-general)
- [Entidades y DTOs relevantes](#entidades-y-dtos-relevantes)
- [Rutas de `CategoriaController`](#rutas-de-categoriacontroller)
- [Manejo de errores (`ErrorResponse`)](#manejo-de-errores)
- [Entorno y ejecución](#entorno-y-ejecución)
- [Ejecución de pruebas](#ejecución-de-pruebas)

---

## Descripción general
El backend está construido con **Spring Boot 4** (Java 21) y utiliza **JPA** para la persistencia. Las pruebas usan una base de datos en memoria **H2** configurada en `src/main/resources/application.properties`. No existen dependencias de OpenAPI/Swagger en el proyecto.

---

## Entidades y DTOs relevantes
| Clase | Paquete | Comentario |
|-------|---------|------------|
| `Categoria` | `entity` | Entidad JPA con campos `idCategoria`, `nombre`, `descripcion` y `estado` (boolean) que indica si está activa. |
| `CategoriaRequest` | `dto` | DTO de entrada para crear/actualizar una categoría (`nombre`, `descripcion`). |
| `CategoriaResponse` | `dto` | DTO de salida con los mismos campos que la entidad, incluido `estado`. |
| `ErrorResponse` | `exception` | DTO estándar para respuestas de error (ver sección abajo). |

---

## Rutas de `CategoriaController`
| HTTP | Ruta | Descripción | Cuerpo de petición | Código de respuesta | Cuerpo de respuesta |
|------|------|-------------|--------------------|---------------------|---------------------|
| `GET` | `/api/categorias` | Lista todas las categorías **activas**. | – | `200 OK` | Array de `CategoriaResponse` |
| `GET` | `/api/categorias/{id}` | Obtiene la categoría por id. Si la categoría **no existe** o está **inactiva** se devuelve 404. | – | `200 OK` (exitoso) <br> `404 NOT FOUND` (no encontrada o inactiva) | `CategoriaResponse` (200) <br> `ErrorResponse` (404) |
| `POST` | `/api/categorias` | Crea una nueva categoría (estado = true). | `CategoriaRequest` (JSON) | `201 CREATED` | `CategoriaResponse` |
| `PUT` | `/api/categorias/{id}` | Actualiza nombre y descripción de la categoría existente. | `CategoriaRequest` (JSON) | `200 OK` | `CategoriaResponse` |
| `DELETE` | `/api/categorias/{id}` | **Eliminación lógica**: marca la categoría como `estado = false`. | – | `204 NO CONTENT` (eliminación correcta) <br> `409 CONFLICT` (la categoría ya estaba inactiva) | – (204) <br> `ErrorResponse` (409) |

### Detalles de los errores
| Código | Situación | Mensaje en `ErrorResponse.message` |
|--------|-----------|-----------------------------------|
| `404` | `ResourceNotFoundException` lanzada por `CategoriaService.obtenerPorId` cuando la categoría no existe **o** está inactiva. | `Categoría no encontrada con id {id}` |
| `409` | `ConflictException` lanzada por `CategoriaService.eliminar` si la categoría ya está inactiva. | `Categoría ya está inactiva` |
| `500` | Cualquier excepción no controlada (`Exception`). | `An unexpected error occurred. Please try again later.` |

---

## Manejo de errores (`ErrorResponse`)
```java
public class ErrorResponse {
    private LocalDateTime timestamp; // momento del error
    private int status;              // código HTTP
    private String error;            // frase del código (e.g., "Not Found")
    private String message;          // mensaje específico de la excepción
    private String path;             // URI solicitada
}
```
El `GlobalExceptionHandler` captura:
- `ConflictException` → 409
- `ResourceNotFoundException` → 404
- cualquier otra `Exception` → 500 con mensaje genérico.
Todos los errores se registran con **SLF4J** (`log.error("Unexpected server error", ex)`) sin exponer datos sensibles al cliente.

---

## Entorno y ejecución
| Requisito | Valor | Comentario |
|-----------|-------|------------|
| Java | 21 | Versión especificada en `pom.xml` (`<java.version>21</java.version>`). |
| Maven | 3.x (wrapper incluido) | Usa `./mvnw`. |
| Base de datos | H2 (memoria) para pruebas; PostgreSQL (runtime) configurado vía variables de entorno. |
| Variables de entorno (sin valores) |
| `SPRING_DATASOURCE_URL` |
| `SPRING_DATASOURCE_USERNAME` |
| `SPRING_DATASOURCE_PASSWORD` |
| `SPRING_JPA_HIBERNATE_DDL_AUTO` |
| `DOTENV_CONFIG_PATH` |
| `...` | Se cargan desde `.env` o `.env.example`. No se deben versionar ni exponer valores. |

Para lanzar la aplicación en modo desarrollo:
```bash
./mvnw spring-boot:run   # o java -jar target/backend-0.0.1-SNAPSHOT.jar
```
El servidor escucha por defecto en `http://localhost:8080`.

---

## Ejecución de pruebas
```bash
# Ejecuta todos los tests (incluye integración y unidad)
./mvnw -B clean test
```
- Las pruebas usan H2; no afectan la base de datos de producción.
- `CategoriaControllerIntegrationTest` verifica los escenarios de 404, 204 → 404 y 409.
- `CategoriaServiceTest` cubre la lógica de negocio.

---

## Rutas añadidas en la auditoría (fases 1 a 3)
Este archivo describe en detalle solo `CategoriaController`. La referencia completa de la API está en `proyectos/docs/api.md`. Las rutas añadidas en la auditoría son:

| Fase | Controlador | Rutas | Documentación |
|---|---|---|---|
| 1 | `RevisionResenasController` | `/api/moderacion/resenas/en-revision`, `/{id}/revision/{aprobar\|rechazar}` | `docs/api.md` §30 |
| 2 | `ModeracionReportesOfertaController` | `/api/moderacion/ofertas/reportes/**` | `docs/api.md` §31 |
| 3 | `AdministracionOfertasController` | `/api/admin/ofertas`, `/api/admin/productos/{id}/establecimientos/{idEstablecimiento}` | `docs/api.md` §32 |
| Caso 6 | `AdministracionCuentasController` | `/api/admin/usuarios/{id}/estado` | `docs/api.md` §33 |
| Caso 6 | `ModeracionResumenController` | `/api/moderacion/pendientes/resumen` | `docs/api.md` §33.4 |
| Caso 6 | `UsuarioController`, `AdministracionCuentasController` | `/api/usuarios/me/reincidencia`, `/api/admin/usuarios/reincidentes` | `docs/api.md` §33.5 |
| Caso 6 | `ApelacionController`, `ModeracionApelacionesController` | `/api/apelaciones`, `/api/apelaciones/mias`, `/api/moderacion/apelaciones/**` | `docs/api.md` §33.6 |
| Caso 6 | `AdministracionTerminosController` | `/api/admin/terminos-moderacion/**` | `docs/api.md` §33.7 |
| Comparador, fase 1 | `ExperienciaProductoController` | `/api/productos/resumen-experiencia` (y nuevo criterio de `/rankings/mejor-valorados`) | `docs/api.md` §35 |
| Comparador, fase 2 | `AdministracionEtiquetasExperienciaController`, `EtiquetasCategoriaController` | `/api/admin/etiquetas-experiencia/**`, `/api/categorias/{id}/etiquetas-experiencia` | `docs/api.md` §36 (migración 039) |
| Comparador, fase 3 | `ResenaController` (campo `etiquetas`), `ResenaEtiquetasService` | `POST /api/resenas`, `PUT /api/resenas/{id}` | `docs/api.md` §14.2, §14.3 y §36.3 |

Con `spring.jpa.hibernate.ddl-auto=validate`, el backend no arranca si la base no tiene aplicadas las migraciones que usan sus entidades: como mínimo, hasta `027_terminos_moderacion.sql` (la 025 solo crea un índice y es opcional). Desde la fase 2 del comparador, el backend con `EtiquetaExperiencia` y `ResenaEtiqueta` necesita además `039_etiquetas_experiencia.sql`: aplicarla antes de desplegarlo. La `023_revocar_privilegios_api_publica.sql` no cambia la estructura y se puede aplicar en cualquier momento. Estado completo de la auditoría: `proyectos/docs/auditoria-cierre.md`.

---

## OpenAPI / Swagger
Actualmente el proyecto **no incluye** ninguna dependencia ni configuración de OpenAPI/Swagger (búsqueda en `pom.xml` no encontró `springdoc` ni `swagger`). Si se desea, se puede añadir en el futuro la dependencia `springdoc-openapi-starter-webmvc-ui` y generar la especificación a partir del código existente.

---

## Próximos pasos recomendados
1. Añadir la dependencia y configuración de OpenAPI si se necesita documentación automática.
2. Mantener el `README.md` raíz actualizado con un enlace a este archivo (`API_DOCUMENTATION.md`).
3. Revisar que las variables de entorno necesarias para PostgreSQL estén documentadas en el `.env.example`.

---

*Documento generado a partir del código fuente y de las pruebas actuales. No se han introducido cambios de lógica ni dependencias.*
