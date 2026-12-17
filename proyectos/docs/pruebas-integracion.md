# Pruebas de integración del backend

Este documento describe las pruebas automatizadas disponibles actualmente en el backend de TecReview y cómo ejecutarlas.

Para los escenarios funcionales y textos visibles del flujo de reseñas/valoraciones, consulta [Casos de prueba y textos de la interfaz](./casos-prueba-textos-interfaz-resenas.md).

## Requisitos

- Java JDK 21, según la versión declarada en `proyectos/backend/pom.xml`.
- No es necesario instalar Maven por separado: el repositorio incluye Maven Wrapper (`mvnw.cmd`).

## Ejecutar las pruebas

Abre PowerShell en la carpeta raíz del repositorio y ejecuta:

```powershell
cd proyectos\backend
.\mvnw.cmd test
```

Para ejecutar únicamente la prueba del endpoint de salud:

```powershell
.\mvnw.cmd -Dtest=HealthControllerTest test
```

Para ejecutar únicamente la prueba de carga del contexto:

```powershell
.\mvnw.cmd -Dtest=BackendApplicationTests test
```

Para ejecutar únicamente la prueba de los datos de productos con H2:

```powershell
.\mvnw.cmd -Dtest=ProductoFixtureIntegrationTest test
```

Una ejecución correcta termina con `BUILD SUCCESS`. Maven también guarda los resultados de cada prueba en `target/surefire-reports/`, dentro de `proyectos/backend`.

### Resultado de ejecución anterior

Ejecución realizada el 6 de octubre de 2026:

```text
Tests run: 5, Failures: 0, Errors: 0, Skipped: 0
BUILD SUCCESS
```

### Regresión backend TEC-202 — 14 de diciembre de 2026

Se ejecutaron las suites focalizadas de revisión de reseñas, clasificación/moderación, reportes, reincidencia, apelaciones y reportes del foro. Resultado de Maven:

```text
Tests run: 395, Failures: 0, Errors: 0, Skipped: 0
BUILD SUCCESS
```

Las 17 suites seleccionadas fueron:

- **Reseñas y moderación:** `RevisionResenasIntegrationTest`, `ModeracionResenasIntegrationTest`, `ResenaOcultamientoIntegrationTest`, `ResenaModerationServiceTest`, `ResenaModerationServiceCorpusTest`, `ResenaModerationServiceSpamTest` y `ResenaModerationServiceTerminosTest`.
- **Reportes y autorización:** `ReporteResenaIntegrationTest`, `ModeracionAccionesIntegrationTest` (incluye sus clases anidadas), `ModeracionReportesOfertaIntegrationTest`.
- **Reincidencia:** `ReincidenciaIntegrationTest` y `ReincidenciaUnificadaIntegrationTest`.
- **Apelaciones y foro:** `ApelacionIntegrationTest`, `ApelacionesComunidadIntegrationTest`, `ModeracionComunidadIntegrationTest`, `ComunidadPublicacionesIntegrationTest` y `ComunidadReportesIntegrationTest`.

La ejecución usó la base H2 en memoria configurada para pruebas; no leyó ni modificó datos de Supabase. Esta máquina no tiene Docker, así que no se ejecutaron localmente las suites que requieren PostgreSQL real. La validación PostgreSQL/CI corresponde a TEC-204 y sigue siendo evidencia separada; este resultado local no la reemplaza.

Para repetir la selección en PowerShell desde la raíz del repositorio:

```powershell
cd proyectos\backend
$agent = Join-Path $env:USERPROFILE '.m2\repository\net\bytebuddy\byte-buddy-agent\1.17.8\byte-buddy-agent-1.17.8.jar'
$tests = 'RevisionResenasIntegrationTest,ModeracionResenasIntegrationTest,ReporteResenaIntegrationTest,ResenaOcultamientoIntegrationTest,ReincidenciaUnificadaIntegrationTest,ReincidenciaIntegrationTest,ApelacionIntegrationTest,ModeracionAccionesIntegrationTest,ModeracionComunidadIntegrationTest,ModeracionReportesOfertaIntegrationTest,ComunidadPublicacionesIntegrationTest,ComunidadReportesIntegrationTest,ApelacionesComunidadIntegrationTest,ResenaModerationServiceTest,ResenaModerationServiceTerminosTest,ResenaModerationServiceSpamTest,ResenaModerationServiceCorpusTest'
.\mvnw.cmd "-DargLine=-javaagent:$agent" "-Dtest=$tests" test
```

## Pruebas disponibles

### `HealthControllerTest`

Ubicación: `src/test/java/com/example/backend/controller/HealthControllerTest.java`.

Usa `@WebMvcTest(HealthController.class)` y `MockMvc` para probar la capa web sin iniciar un servidor HTTP externo. Envía una solicitud `GET /api/health` y comprueba que:

- la respuesta tenga estado HTTP `200`;
- el JSON contenga `{"status":"UP"}`.

El controlador también devuelve `"service":"backend"`; la prueba actual no valida ese campo.

### `ProductoControllerTest`

Ubicación: `src/test/java/com/example/backend/controller/ProductoControllerTest.java`.

Prueba con `MockMvc` el listado y la creación de un producto usando un servicio simulado. Comprueba respuestas HTTP y el JSON; no escribe en la base de datos.

### `BackendApplicationTests`

Ubicación: `src/test/java/com/example/backend/BackendApplicationTests.java`.

Usa `@SpringBootTest` para cargar el contexto completo de Spring Boot. La prueba `contextLoads` verifica que la aplicación pueda iniciar su contexto; no envía solicitudes HTTP ni valida operaciones de persistencia.

### `ProductoFixtureIntegrationTest`

Ubicación: `src/test/java/com/example/backend/ProductoFixtureIntegrationTest.java`.

Lee los seis registros de `src/test/resources/fixtures/productos-prueba.json`, crea sus categorías y marcas en H2, envía cada producto por `POST /api/productos` con `MockMvc` y comprueba que queden seis productos activos persistidos. Usa el controlador y servicio reales. La transacción de prueba se revierte al terminar.

## Base de datos de pruebas

`src/test/resources/application.properties` configura una base H2 en memoria (`jdbc:h2:mem:testdb`) y `spring.jpa.hibernate.ddl-auto=create-drop`. La base se crea para la ejecución de pruebas y se descarta al terminar. `ProductoFixtureIntegrationTest` verifica el endpoint `POST /api/productos`, la persistencia y las referencias a categorías y marcas en H2. Ninguna prueba se conecta a Supabase/PostgreSQL.

## Alcance actual y siguiente cobertura

Las pruebas cubren salud, solicitudes al controlador y persistencia local en H2. Aún no son pruebas de extremo a extremo entre frontend, API y Supabase/PostgreSQL.

---

## Pruebas de integración del frontend

### `CP-05`: Consumir endpoint desde el frontend

- **Responsable:** Adrian Caicedo (AC)
- **Tareas vinculadas:** `TEC-22` (S1-13) y `TEC-44` (CP-05).
- **Componentes involucrados:**
  - `proyectos/frontend/src/services/api.ts` (función `obtenerProductos`).
  - `proyectos/frontend/src/app/page.tsx` (consumo reactivo y renderizado).
  - `proyectos/frontend/src/app/productos/page.tsx` (inspector de respuesta JSON).
- **Procedimiento de ejecución:**
  1. Configurar la URL base en `proyectos/frontend/.env.local`: `NEXT_PUBLIC_API_URL=http://localhost:8080`.
  2. Iniciar el frontend con `npm run dev` en `http://localhost:3000`.
  3. Navegar a la página principal y verificar la llamada HTTP asíncrona hacia `/api/productos`.
- **Criterios de aceptación y resultados verificados:**
  - **Solicitud HTTP correcta:** El cliente dispara la petición `GET` al endpoint configurado sin errores de sintaxis ni bloqueos.
  - **Manejo de estado de carga:** Muestra indicadores esqueléticos / mensajes de carga mientras espera la respuesta.
  - **Tolerancia a fallos y manejo de errores:** Si el backend está inactivo o responde con error HTTP, se captura mediante `ApiError` y se presenta un mensaje amigable o activación de datos de respaldo sin que la aplicación se caiga.
  - **Calidad de código:** Pasa `npm test` (9/9 pruebas con Vitest), `npm run lint` con código de salida 0 y `npm run build` con código de salida 0.

### Matriz de validación CP-S1-09 (Integración Frontend–Backend)

| Escenario | Tipo | Pasos ejecutados | Resultado esperado | Resultado observado | Estado |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **1. Carga del frontend en el navegador** | Automatizado + Manual | Iniciar `npm run dev` y abrir `http://localhost:3000` en el navegador. | Interfaz renderizada sin fallos de compilación ni errores de JavaScript. | El frontend carga en el navegador correctamente sin errores. | **APROBADO** |
| **2. Petición GET a `/api/productos`** | Automatizado + Manual | Inspección de red en navegador hacia `http://localhost:8080/api/productos` con backend activo. | Petición recibida por Spring Boot; respuesta HTTP 200 con JSON. | `GET http://localhost:8080/api/productos` responde HTTP 200 con JSON de productos. | **APROBADO** |
| **3. Validación de cabeceras CORS** | Automatizado + Manual | Verificación de cabeceras HTTP y consola del navegador (F12). | `Access-Control-Allow-Origin: http://localhost:3000` presente; consola limpia de bloqueos CORS. | La cabecera CORS permite `http://localhost:3000` y no se generan errores de origen cruzado. | **APROBADO** |
| **4. Visualización de productos en el catálogo** | Automatizado + Manual | Carga de catálogo con backend conectado en `/` y `/productos`. | Renderizado dinámico de tarjetas con nombre, descripción y precio de productos. | Los productos recibidos aparecen correctamente en el catálogo. | **APROBADO** |
| **5. Backend apagado / Desconexión del servidor** | Automatizado + Manual | Cargar frontend con el servicio Spring Boot apagado. | Captura de `ApiError`, activación de modo local y mensaje amigable de desconexión. | El frontend muestra mensaje de desconexión del servidor y activa modo local sin caerse. | **APROBADO** |
| **6. Respuesta de API con lista vacía (`[]`)** | Automatizado + Manual | Simular respuesta HTTP 200 con `[]` en `http://localhost:8080/api/productos` con frontend activo en `http://localhost:3000`. | En `/` activa fallback `PRODUCTOS_MOCK` e indicador "Modo local"; en `/productos` indica "0 productos registrados". | En `/` activa modo local con catálogo de respaldo; en `/productos` muestra "0 productos registrados" sin tarjetas. | **APROBADO** |

**Estado general de CP-S1-09:** **APROBADO**. Se completó la validación de los 6 escenarios de integración entre el frontend y el endpoint `/api/productos` (carga, comunicación HTTP, CORS, renderizado, tolerancia a desconexión y respuesta con lista vacía).

---

### `CP-S1-10`: Manejo de estados vacíos y errores del frontend

- **Componentes involucrados:**
  - `proyectos/frontend/src/services/api.ts` (cliente HTTP y manejo de excepciones `ApiError`).
  - `proyectos/frontend/src/services/api.test.ts` (suite unitaria de 9 pruebas en entorno `node` con Vitest).
  - `proyectos/frontend/src/app/productos/page.tsx` (vista de catálogo con diagnóstico e informe visual de errores).
  - `proyectos/frontend/src/app/productos/page.test.tsx` (suite de 7 pruebas de componentes en entorno `happy-dom` con Testing Library).
  - `proyectos/frontend/src/app/page.tsx` (página principal con consumo reactivo, degradación suave con fallback `PRODUCTOS_MOCK` e insignia "Modo local").
  - `proyectos/frontend/src/app/page.test.tsx` (suite de 7 pruebas de componentes en entorno `happy-dom` con Testing Library).
- **Criterios de calidad verificados:**
  - **Pruebas unitarias y de componentes (`npm test`):** **23 pruebas aprobadas** en 3 archivos (`api.test.ts` [9], `productos/page.test.tsx` [7], `page.test.tsx` [7]).
  - **Análisis estático (`npm run lint`):** Código de salida 0 (ejecución de ESLint finalizada exitosamente sin incidencias reportadas).
  - **Compilación de producción (`npm run build`):** Código de salida 0 (Next.js Turbopack y comprobación TypeScript finalizados exitosamente en 5 rutas estáticas).
  - **Aislamiento:** Las pruebas simulan respuestas de la API mediante mocks (`vi.mock("@/services/api")`) sin llamadas de red ni dependencias de Supabase o backend real.

#### Matriz de validación CP-S1-10 (Cliente API, Vista `/productos` y Vista `/`)

| Escenario | Capa / Tipo | Prueba existente | Evidencia de ejecución | Estado |
| :--- | :--- | :--- | :--- | :---: |
| **1. Respuesta HTTP 200 con lista vacía (`[]`)** | Servicio API + Vistas (`/` y `/productos`) | `api.test.ts` (retorno `[]`), `productos/page.test.tsx` (muestra "0 productos", sin tarjetas) y `page.test.tsx` (activa `PRODUCTOS_MOCK` y "Modo local"). | `npm test` aprobado (23/23 pruebas). | **APROBADO** |
| **2. Backend no disponible / Error de red** | Servicio API + Vistas (`/` y `/productos`) | `api.test.ts` (captura `fetch` reject), `productos/page.test.tsx` (banner de error de conexión) y `page.test.tsx` (fallback a mock y "Modo local"). | Vitest aprobado + Verificado manualmente en navegador. | **APROBADO** |
| **3. Respuesta HTTP 500 del backend** | Servicio API + Vistas (`/` y `/productos`) | `api.test.ts` (status 500), `productos/page.test.tsx` (banner con mensaje de error 500) y `page.test.tsx` (fallback a mock y "Modo local"). | Vitest aprobado en todas las suites. | **APROBADO** |
| **4. Respuesta JSON malformado** | Servicio API + Vistas (`/` y `/productos`) | `api.test.ts` (SyntaxError), `productos/page.test.tsx` (banner con mensaje de JSON no válido) y `page.test.tsx` (fallback a mock y "Modo local"). | Vitest aprobado en todas las suites. | **APROBADO** |
| **5. Estructura inesperada (no array)** | Servicio API + Vistas (`/` y `/productos`) | `api.test.ts` (objeto no array), `productos/page.test.tsx` (banner de formato no esperado) y `page.test.tsx` (fallback a mock y "Modo local"). | Vitest aprobado en todas las suites. | **APROBADO** |
| **6. Estado de carga inicial** | Vistas (`/` y `/productos`) | `productos/page.test.tsx` (muestra "Consultando catálogo...") y `page.test.tsx` (muestra "Cargando catálogo de dispositivos..." e insignia inicial "Modo local"). | Vitest aprobado + Verificado visualmente en navegador. | **APROBADO** |
| **7. Respuesta exitosa con productos** | Servicio API + Vistas (`/` y `/productos`) | `api.test.ts` (retorno tipado), `productos/page.test.tsx` (contador y tarjetas) y `page.test.tsx` (insignia "Servidor conectado" y productos recibidos). | Vitest aprobado en todas las suites. | **APROBADO** |
| **8. Diferencias de resiliencia entre `/` y `/productos`** | Arquitectura / Interfaz | Validado mediante suites automatizadas independientes (`page.test.tsx` confirma resiliencia y fallback en Home; `productos/page.test.tsx` confirma diagnóstico explícito sin mock). | Vitest aprobado en ambas suites de componentes. | **APROBADO** |

**Estado general de CP-S1-10:** **COMPLETADO — PRUEBAS AUTOMATIZADAS**. Se validaron satisfactoriamente los 23 casos de prueba automatizados distribuidos en 3 suites (9 en `api.test.ts`, 7 en `productos/page.test.tsx` y 7 en `page.test.tsx`) simulando respuestas mediante mocks sin dependencias externas de red ni Supabase. No se reclama una cobertura total del código, sino la aprobación y verificación estricta de los 23 escenarios reportados.


---

## S2-20: Pruebas de permisos de edición y eliminación de reseñas

### 1. Alcance y objetivo
Validar de forma automatizada e integral el control de acceso, propiedad y roles para las operaciones de modificación (PUT /api/resenas/{id}) y eliminación (DELETE /api/resenas/{id}):
- **Autor legítimo:** Puede modificar el comentario de su reseña (200 OK) y desactivarla mediante borrado lógico (204 No Content).
- **Usuario no autor (impostor):** Es rechazado con HTTP 403 Forbidden tanto al intentar modificar como al intentar eliminar la reseña de otro usuario.
- **Administrador:** Cuenta con permisos de moderación para eliminar reseñas ajenas (204 No Content), pero tiene estrictamente restringida la edición del contenido de una reseña ajena (403 Forbidden) para preservar la autenticidad e integridad del texto emitido por el autor original.
- **Usuario inactivo / suspendido:** Sus peticiones son rechazadas con HTTP 403 Forbidden.
- **Peticiones anónimas o sin credenciales válidas:** Rechazadas con HTTP 401 Unauthorized y cabecera WWW-Authenticate.
- **Reseñas eliminadas:** Intentar editar o volver a eliminar una reseña previamente desactivada (estado = false) resulta en HTTP 404 Not Found.
- **Frontend resiliente:** Los componentes de interfaz (EditarResena.tsx) capturan fallos del backend (403, errores de red o servidor) mostrando mensajes de error controlados al usuario sin provocar caídas de la aplicación ni estados inconsistentes.

### 2. Matriz de pruebas y resultados (Backend & Frontend)

| ID | Operación / Endpoint | Rol / Sujeto | Condición previa | Resultado esperado | Resultado obtenido | Estado |
| :--- | :--- | :--- | :--- | :--- | :--- | :---: |
| **S2-20-01** | PUT /api/resenas/{id} | Autor legítimo | Reseña activa (estado = true) | HTTP 200 OK, comentario actualizado | HTTP 200 OK, campo modificado | **APROBADO** |
| **S2-20-02** | DELETE /api/resenas/{id} | Autor legítimo | Reseña activa | HTTP 204 No Content, estado = false | HTTP 204 No Content | **APROBADO** |
| **S2-20-03** | PUT /api/resenas/{id} | Usuario no autor (impostor) | Reseña pertenece a otro usuario | HTTP 403 Forbidden, contenido intacto | HTTP 403 Forbidden | **APROBADO** |
| **S2-20-04** | DELETE /api/resenas/{id} | Usuario no autor (impostor) | Reseña pertenece a otro usuario | HTTP 403 Forbidden, reseña no eliminada | HTTP 403 Forbidden | **APROBADO** |
| **S2-20-05** | DELETE /api/resenas/{id} | Administrador | Reseña activa de usuario estándar | HTTP 204 No Content (moderación permitida) | HTTP 204 No Content | **APROBADO** |
| **S2-20-06** | PUT /api/resenas/{id} | Administrador | Reseña pertenece a usuario estándar | HTTP 403 Forbidden (edición denegada a admin) | HTTP 403 Forbidden | **APROBADO** |
| **S2-20-07** | PUT /api/resenas/{id} | Autor legítimo | Reseña previamente eliminada (estado = false) | HTTP 404 Not Found | HTTP 404 Not Found | **APROBADO** |
| **S2-20-08** | DELETE /api/resenas/{id} | Autor legítimo | Reseña previamente eliminada (estado = false) | HTTP 404 Not Found | HTTP 404 Not Found | **APROBADO** |
| **S2-20-09** | PUT /api/resenas/{id} | Sin token / Anónimo | Token ausente | HTTP 401 Unauthorized | HTTP 401 Unauthorized | **APROBADO** |
| **S2-20-10** | DELETE /api/resenas/{id} | Sin token / Anónimo | Token ausente | HTTP 401 Unauthorized | HTTP 401 Unauthorized | **APROBADO** |
| **S2-20-11** | PUT /api/resenas/{id} | Token inválido / malformado | Token corrupto | HTTP 401 Unauthorized | HTTP 401 Unauthorized | **APROBADO** |
| **S2-20-12** | DELETE /api/resenas/{id} | Token inválido / malformado | Token corrupto | HTTP 401 Unauthorized | HTTP 401 Unauthorized | **APROBADO** |
| **S2-20-13** | UI Modal Editar | Frontend (EditarResena.tsx) | Backend rechaza con 403 o error | Mensaje de error controlado en diálogo, interfaz funcional | Alerta visible, botón reactivado | **APROBADO** |
| **S2-20-14** | UI Modal Eliminar | Frontend (EditarResena.tsx) | Backend rechaza con 403 o error | Mensaje de error controlado en diálogo, interfaz funcional | Alerta visible, botón reactivado | **APROBADO** |

### 3. Cobertura en suites de prueba
- **Backend:** com.example.backend.controller.ResenaPropiedadIntegrationTest (20 pruebas aprobadas con MockMvc y H2 en memoria).
- **Frontend:** proyectos/frontend/src/app/resenas/EditarResena.test.tsx (cobertura de respuestas y captura de errores controlados).

---

## S2-39: Pruebas del endpoint para reportar reseñas

### 1. Alcance y objetivo
Validar de forma automatizada e integral los endpoints para reportar reseñas (`POST /api/resenas/{idResena}/reportes`, `POST /api/reportes/resenas/{idResena}` y `POST /api/reportes`):
- **Registro exitoso:** Usuario autenticado registra reporte con estado inicial `PENDIENTE` (`201 Created`).
- **Autenticación obligatoria:** Solicitudes sin token reciben `401 Unauthorized`.
- **Prevención de autorreporte:** Un usuario no puede reportar su propia reseña (`403 Forbidden`).
- **Integridad de reseñas:** No se pueden reportar reseñas inexistentes o eliminadas lógicamente (`404 Not Found`).
- **Validación de motivos y descripción:** Motivos válidos (`spam`, `lenguaje-ofensivo`, `falso`, `otro`). Si el motivo es `otro`, se exige descripción no vacía (`400 Bad Request`).
- **Prevención de reportes duplicados:** Un usuario no puede emitir múltiples reportes sobre la misma reseña (`409 Conflict`).
- **Múltiples reportantes:** Distintos usuarios pueden reportar una misma reseña de forma independiente.
- **Consulta privada:** El endpoint `/api/reportes/mis-reportes` solo expone los reportes propios del usuario autenticado.
- **Principio Zero-Trust:** El backend ignora campos de identidad o estado inyectados en el cuerpo de la petición.
- **Compatibilidad de rutas y cuerpo:** Validación de las tres rutas soportadas (`POST /api/resenas/{idResena}/reportes`, alias `/api/reportes/resenas/{idResena}`, y ruta plana `/api/reportes` con validación de `idResena` obligatorio).

### 2. Matriz de pruebas y resultados

| ID | Operación / Endpoint | Condición / Escenario | Resultado esperado | Resultado obtenido | Estado |
| :--- | :--- | :--- | :--- | :--- | :---: |
| **S2-39-01** | `POST /api/resenas/{id}/reportes` | Usuario autenticado, datos válidos | `201 Created`, estado `PENDIENTE` | `201 Created` | **APROBADO** |
| **S2-39-02** | `POST /api/resenas/{id}/reportes` | Sin autenticación (anónimo) | `401 Unauthorized` | `401 Unauthorized` | **APROBADO** |
| **S2-39-03** | `POST /api/resenas/{id}/reportes` | Intento de autorreporte | `403 Forbidden` | `403 Forbidden` | **APROBADO** |
| **S2-39-04** | `POST /api/resenas/{id}/reportes` | Reseña inexistente (id no existe) | `404 Not Found` | `404 Not Found` | **APROBADO** |
| **S2-39-05** | `POST /api/resenas/{id}/reportes` | Reseña eliminada lógicamente | `404 Not Found` | `404 Not Found` | **APROBADO** |
| **S2-39-06** | `POST /api/resenas/{id}/reportes` | Motivo 'otro' sin descripción | `400 Bad Request` | `400 Bad Request` | **APROBADO** |
| **S2-39-07** | `POST /api/resenas/{id}/reportes` | Motivo inválido no permitido | `400 Bad Request` | `400 Bad Request` | **APROBADO** |
| **S2-39-08** | `POST /api/resenas/{id}/reportes` | Segundo reporte del mismo usuario | `409 Conflict` | `409 Conflict` | **APROBADO** |
| **S2-39-09** | `POST /api/resenas/{id}/reportes` | Dos usuarios diferentes reportan | `201 Created` para ambos | `201 Created` | **APROBADO** |
| **S2-39-10** | `GET /api/reportes/mis-reportes` | Usuario consulta sus reportes | `200 OK`, solo reportes propios | `200 OK` | **APROBADO** |
| **S2-39-11** | `POST /api/resenas/{id}/reportes` | Verificación de estado inicial | Estado estrictamente `PENDIENTE` | `PENDIENTE` | **APROBADO** |
| **S2-39-12** | `POST /api/resenas/{id}/reportes` | Intento de inyectar idUsuario/estado | Campos ignorados por backend | Ignorados | **APROBADO** |
| **S2-39-13** | `POST /api/reportes/resenas/{id}` | Creación mediante alias de ruta | `201 Created`, reporte persistido | `201 Created` | **APROBADO** |
| **S2-39-14** | `POST /api/reportes` | `idResena` en cuerpo JSON | `201 Created`, reporte persistido | `201 Created` | **APROBADO** |
| **S2-39-15** | `POST /api/reportes` | Ausencia de `idResena` en cuerpo | `400 Bad Request` | `400 Bad Request` | **APROBADO** |

### 3. Cobertura en suites de prueba
- **Backend:** `com.example.backend.controller.ReporteResenaIntegrationTest` (15 pruebas aprobadas al 100% con MockMvc y H2 en memoria).

---

## S2-42: Pruebas del endpoint para listar reseñas pendientes y reportadas

### 1. Alcance y objetivo
Validar de forma automatizada e integral los endpoints de moderación para consultar reseñas reportadas y pendientes (`GET /api/moderacion/resenas/reportadas`, `GET /api/moderacion/resenas/pendientes` y `GET /api/moderacion/reportes`):
- **Moderador y Administrador:** Acceso autorizado (`200 OK`) con agrupación de reseñas, métricas de reportes (`totalReportes`, `reportesPendientes`) y detalle individual de cada reporte.
- **Usuario registrado / Tienda:** Rechazo inmediato con `403 Forbidden`.
- **Usuario inactivo / suspendido:** Rechazo con `403 Forbidden`.
- **Sin autenticación:** Rechazo con `401 Unauthorized`.
- **Filtros funcionales:** Filtrado por `estado` del reporte, `oculta` (filtrando exclusivamente por `ocultaPorReportes` sin mezclar con `ocultaPorModeracion`) e `idProducto`.
- **Aislamiento:** Reseñas sin reportes no aparecen en la cola de moderación.
- **Autorización multirrol estricta:** Un usuario con rol moderador revocado en la tabla multirrol (`usuario_rol.estado = false`) recibe `403 Forbidden`, sin recurrir al campo legado `usuario.id_rol`.
- **Inmutabilidad en lectura:** Las consultas no modifican estados de reseñas, estados de reportes ni insertan registros en las tablas de auditoría.

### 2. Matriz de pruebas y resultados

| ID | Endpoint / Operación | Rol / Condición | Resultado esperado | Resultado obtenido | Estado |
| :--- | :--- | :--- | :--- | :--- | :---: |
| **S2-42-01** | `GET /api/moderacion/resenas/reportadas` | Administrador activo | `200 OK` con reseñas reportadas | `200 OK` | **APROBADO** |
| **S2-42-02** | `GET /api/moderacion/resenas/reportadas` | Moderador activo | `200 OK` con reseñas reportadas | `200 OK` | **APROBADO** |
| **S2-42-03** | `GET /api/moderacion/resenas/reportadas` | Usuario regular | `403 Forbidden` | `403 Forbidden` | **APROBADO** |
| **S2-42-04** | `GET /api/moderacion/resenas/reportadas` | Representante tienda (sin mod) | `403 Forbidden` | `403 Forbidden` | **APROBADO** |
| **S2-42-05** | `GET /api/moderacion/resenas/reportadas` | Moderador suspendido (`estado=false`) | `403 Forbidden` | `403 Forbidden` | **APROBADO** |
| **S2-42-06** | `GET /api/moderacion/resenas/reportadas` | Sin autenticación | `401 Unauthorized` | `401 Unauthorized` | **APROBADO** |
| **S2-42-07** | `GET /api/moderacion/resenas/reportadas?estado=PENDIENTE` | Moderador activo | `200 OK` solo reportes con estado PENDIENTE | `200 OK` | **APROBADO** |
| **S2-42-08** | `GET /api/moderacion/resenas/reportadas?idProducto=X` | Moderador activo | `200 OK` filtrado por producto específico | `200 OK` | **APROBADO** |
| **S2-42-09** | `GET /api/moderacion/resenas/reportadas?oculta=true` | Moderador activo | `200 OK` solo reseñas con `ocultaPorReportes=true` | `200 OK` | **APROBADO** |
| **S2-42-10** | `GET /api/moderacion/resenas/reportadas` | Reseñas limpias (sin reportes) | Excluidas de la respuesta | Excluidas | **APROBADO** |
| **S2-42-11** | `GET /api/moderacion/resenas/reportadas` | Moderador activo | Agrupación correcta con datos de producto y autor | Datos correctos | **APROBADO** |
| **S2-42-12** | `GET /api/moderacion/resenas/reportadas` | Moderador activo | Conteos `totalReportes` y `reportesPendientes` | Conteos exactos | **APROBADO** |
| **S2-42-13** | `GET /api/moderacion/resenas/reportadas` | Moderador revocado (`usuario_rol.estado=false`) | `403 Forbidden` (no usa rol legado) | `403 Forbidden` | **APROBADO** |
| **S2-42-14** | `GET /api/moderacion/resenas/reportadas` | Moderador activo | Inmutabilidad: sin cambios en estados ni auditoría | 0 alteraciones | **APROBADO** |
| **S2-42-15** | `GET /api/moderacion/resenas/pendientes` | Moderador activo | `200 OK` atajo a reportes pendientes | `200 OK` | **APROBADO** |
| **S2-42-16** | `GET /api/moderacion/reportes` | Moderador activo | `200 OK` (filtro PENDIENTE por defecto y filtrado explícito por estado) | `200 OK` | **APROBADO** |
| **S2-42-17** | `GET /api/moderacion/resenas/pendientes` y `?estado=PENDIENTE` | Reportes mixtos (2 PENDIENTE, 1 ACEPTADO) | `totalReportes=3`, `reportesPendientes=2`, 3 reportes en historial | `totalReportes=3`, `reportesPendientes=2` | **APROBADO** |

### 3. Cobertura de pruebas
- **Suite:** `com.example.backend.controller.ModeracionResenasIntegrationTest` (17 pruebas ejecutadas y aprobadas al 100%).


---

## S2-43: Pruebas de acciones operativas de moderación (Ocultar, Publicar, Rechazar)

### 1. Alcance y objetivo
Validar de forma automatizada las operaciones de moderación sobre reseñas y reportes:
- **Ocultar reseña:** Modificación de `ocultaPorModeracion = true` y persistencia obligatoria del evento en `resena_moderacion_auditoria` con `saveAndFlush`.
- **Publicar / restaurar reseña:** Reversión de `ocultaPorModeracion = false` y persistencia del evento `RESTAURAR` en `resena_moderacion_auditoria`.
- **Rechazo de reportes individual y en lote:** Transición de reportes en `EN_REVISION` a `RECHAZADO` con registro individual en `reporte_resena_decision_auditoria`.
- **Control de acceso y autorización multirrol:** Moderadores y administradores activos autorizados. Rechazo con `403 Forbidden` a usuarios regulares, representantes de tienda, cuentas suspendidas y moderadores revocados en la tabla `usuario_rol`. Rechazo con `401 Unauthorized` a llamadas anónimas.
- **Conflicto de interés:** Prohibición estricta de moderar reseñas propias o resolver reportes propios (`403 Forbidden`).
- **Respeto a la máquina de estados:** Intentar rechazar un reporte en `PENDIENTE` sin pasar por `EN_REVISION` devuelve `409 Conflict`.
- **Independencia de flags:** Las acciones manuales no modifican ni sobreescriben `ocultaPorReportes` ni el borrado lógico.
- **Recálculo de umbral:** Al bajar los reportes activos no rechazados a menos de 3, se restablece `ocultaPorReportes = false`.
- **Integridad de auditoría:** Cada acción válida genera exactamente un evento en la misma transacción; solicitudes rechazadas no generan auditoría.

### 2. Matriz de pruebas y resultados

| ID | Operación / Endpoint | Rol / Condición | Resultado esperado | Resultado obtenido | Estado |
| :--- | :--- | :--- | :--- | :--- | :---: |
| **S2-43-01** | `PUT /api/moderacion/resenas/{id}/ocultar` | Moderador activo | `200 OK`, `ocultaPorModeracion = true` | `200 OK` | **APROBADO** |
| **S2-43-02** | `POST /api/moderacion/resenas/{id}/ocultar` | Administrador activo | `200 OK`, `ocultaPorModeracion = true` | `200 OK` | **APROBADO** |
| **S2-43-03** | `PUT /api/moderacion/resenas/{id}/ocultar` | Usuario regular | `403 Forbidden` | `403 Forbidden` | **APROBADO** |
| **S2-43-04** | `PUT /api/moderacion/resenas/{id}/ocultar` | Representante tienda | `403 Forbidden` | `403 Forbidden` | **APROBADO** |
| **S2-43-05** | `PUT /api/moderacion/resenas/{id}/ocultar` | Moderador suspendido (`estado=false`) | `403 Forbidden` | `403 Forbidden` | **APROBADO** |
| **S2-43-06** | `PUT /api/moderacion/resenas/{id}/ocultar` | Moderador revocado en multirrol | `403 Forbidden` (no usa rol legado) | `403 Forbidden` | **APROBADO** |
| **S2-43-07** | `PUT /api/moderacion/resenas/{id}/ocultar` | Solicitud anónima | `401 Unauthorized` | `401 Unauthorized` | **APROBADO** |
| **S2-43-08** | `PUT /api/moderacion/resenas/{id}/ocultar` | Moderador sobre reseña propia | `403 Forbidden` (conflicto de interés) | `403 Forbidden` | **APROBADO** |
| **S2-43-09** | `PUT /api/moderacion/resenas/{id}/ocultar` | Reseña inexistente | `404 Not Found` | `404 Not Found` | **APROBADO** |
| **S2-43-10** | `PUT /api/moderacion/resenas/{id}/ocultar` | Reseña eliminada por su autor | `409 Conflict` | `409 Conflict` | **APROBADO** |
| **S2-43-11** | `PUT /api/moderacion/resenas/{id}/publicar` | Reseña eliminada por su autor | `409 Conflict` | `409 Conflict` | **APROBADO** |
| **S2-43-12** | `PUT /api/moderacion/resenas/{id}/ocultar` | Reseña ya oculta manualmente | `409 Conflict` | `409 Conflict` | **APROBADO** |
| **S2-43-13** | `PUT /api/moderacion/resenas/{id}/publicar` | Reseña visible (no oculta) | `409 Conflict` | `409 Conflict` | **APROBADO** |
| **S2-43-14** | `PUT /api/moderacion/resenas/{id}/ocultar` | Reseña con reportes independientes | `ocultaPorModeracion = true`, `ocultaPorReportes` sin alterar | `ocultaPorReportes=false` | **APROBADO** |
| **S2-43-15** | `PUT /api/moderacion/resenas/{id}/publicar` | Reseña con ambas causas de ocultamiento | `ocultaPorModeracion = false`, conserva `ocultaPorReportes = true` | Conserva `ocultaPorReportes` | **APROBADO** |
| **S2-43-16** | `PUT /api/moderacion/reportes/{id}/rechazar` | Reporte en estado PENDIENTE | `409 Conflict` (máquina de estados estricta) | `409 Conflict` | **APROBADO** |
| **S2-43-17** | `PUT /api/moderacion/reportes/{id}/rechazar` | Reporte en EN_REVISION asignado | `200 OK`, `estado = RECHAZADO` | `200 OK` | **APROBADO** |
| **S2-43-18** | `PUT /api/moderacion/reportes/{id}/rechazar` | Moderador autor del reporte | `403 Forbidden` (no autorresolución) | `403 Forbidden` | **APROBADO** |
| **S2-43-19** | `PUT /api/moderacion/reportes/{id}/rechazar` | Reseña con 3 reportes, queda en 2 activos | `200 OK`, restablece `ocultaPorReportes = false` | `ocultaPorReportes=false` | **APROBADO** |
| **S2-43-20** | `PUT /api/moderacion/resenas/{id}/rechazar-reportes` | Todos en EN_REVISION | `200 OK`, todos en RECHAZADO, `ocultaPorReportes = false` | `200 OK` | **APROBADO** |
| **S2-43-21** | `PUT /api/moderacion/resenas/{id}/rechazar-reportes` | Existen reportes aún en PENDIENTE | `409 Conflict` | `409 Conflict` | **APROBADO** |
| **S2-43-22** | `PUT /api/moderacion/resenas/{id}/ocultar` | Moderador activo | Genera 1 registro en `resena_moderacion_auditoria` (`OCULTAR`) | 1 registro auditado | **APROBADO** |
| **S2-43-23** | `PUT /api/moderacion/resenas/{id}/publicar` | Moderador activo | Genera 1 registro en `resena_moderacion_auditoria` (`RESTAURAR`) | 1 registro auditado | **APROBADO** |
| **S2-43-24** | `PUT /api/moderacion/reportes/{id}/rechazar` | Admin activo | Genera 1 registro en `reporte_resena_decision_auditoria` (`RECHAZADO`) | 1 registro auditado | **APROBADO** |
| **S2-43-25** | `PUT /api/moderacion/resenas/{id}/ocultar` | Solicitud rechazada por 403 | 0 registros generados en tablas de auditoría | 0 registros | **APROBADO** |

### 3. Cobertura de suites
- **Suite focalizada:** `com.example.backend.controller.ModeracionAccionesIntegrationTest` (25 pruebas ejecutadas y aprobadas al 100%).
- **Suite completa del backend:** 351 pruebas ejecutadas, 0 fallos, 0 errores, 0 omitidas (`BUILD SUCCESS`).

---

## TEC-117: Pruebas de criterios de validación de productos (Admin, Enlaces y Precio)

### 1. Alcance y objetivo
Verificar de extremo a extremo los tres criterios clave establecidos en la historia de usuario para la administración de productos:
1. **Solo un administrador escribe:** Únicamente usuarios autenticados con rol activo `Administrador` pueden invocar `POST /api/productos`, `PUT /api/productos/{id}` y `DELETE /api/productos/{id}`. Solicitudes anónimas devuelven `401 Unauthorized`; usuarios autenticados con roles no administrativos (ej. `Usuario registrado`) devuelven `403 Forbidden`. En el frontend, el panel de administración valida el rol con `esAdministrador(usuarioSesion)`.
2. **Los enlaces deben empezar por http o https:** Si se proporciona el campo `imagen`, este debe comenzar por `http://` o `https://`. Protocolos ajenos (ej. `ftp://`, `javascript:`) o texto plano sin esquema son rechazados con código `400 Bad Request` y mensaje `"Los enlaces deben empezar por http o https"`.
3. **El precio no puede ser negativo:** El campo `precioReferencia` debe ser un valor decimal `>= 0.0`. Valores negativos son rechazados con código `400 Bad Request` y mensaje `"El precio no puede ser negativo"`.

### 2. Matriz de pruebas y resultados

| ID | Operación / Endpoint | Rol / Condición | Resultado esperado | Resultado obtenido | Estado |
| :--- | :--- | :--- | :--- | :--- | :---: |
| **TEC-117-01** | `POST /api/productos` | Sin token (anónimo) | `401 Unauthorized` | `401 Unauthorized` | **APROBADO** |
| **TEC-117-02** | `POST /api/productos` | Rol `Usuario registrado` | `403 Forbidden` | `403 Forbidden` | **APROBADO** |
| **TEC-117-03** | `PUT /api/productos/{id}` | Rol `Usuario registrado` | `403 Forbidden` | `403 Forbidden` | **APROBADO** |
| **TEC-117-04** | `DELETE /api/productos/{id}` | Rol `Usuario registrado` | `403 Forbidden` | `403 Forbidden` | **APROBADO** |
| **TEC-117-05** | `POST /api/productos` | Rol `Administrador` | `201 Created`, producto creado con ID generado | `201 Created` | **APROBADO** |
| **TEC-117-06** | `PUT /api/productos/{id}` | Rol `Administrador` | `200 OK`, producto actualizado | `200 OK` | **APROBADO** |
| **TEC-117-07** | `DELETE /api/productos/{id}` | Rol `Administrador` | `204 No Content`, borrado lógico exitoso | `204 No Content` | **APROBADO** |
| **TEC-117-08** | `POST /api/productos` | Enlace con protocolo `ftp://` | `400 Bad Request` ("Los enlaces deben empezar por http o https") | `400 Bad Request` | **APROBADO** |
| **TEC-117-09** | `POST /api/productos` | Enlace sin protocolo (`foto.png`) | `400 Bad Request` ("Los enlaces deben empezar por http o https") | `400 Bad Request` | **APROBADO** |
| **TEC-117-10** | `POST /api/productos` | Enlace con `http://` y `https://` | `201 Created` | `201 Created` | **APROBADO** |
| **TEC-117-11** | `POST /api/productos` | Enlace nulo o vacío (opcional) | `201 Created` | `201 Created` | **APROBADO** |
| **TEC-117-12** | `POST /api/productos` | Precio negativo (`precioReferencia = -25.50`) | `400 Bad Request` ("El precio no puede ser negativo") | `400 Bad Request` | **APROBADO** |
| **TEC-117-13** | `POST /api/productos` | Precio cero (`precioReferencia = 0.0`) | `201 Created` | `201 Created` | **APROBADO** |
| **TEC-117-14** | `POST /api/productos` | Precio positivo (`precioReferencia = 129.99`) | `201 Created` | `201 Created` | **APROBADO** |
| **TEC-117-15** | `PUT /api/productos/{id}` | Actualización con precio negativo o url inválida | `400 Bad Request` con mensaje descriptivo | `400 Bad Request` | **APROBADO** |

### 3. Cobertura de pruebas
- **Backend (Suite de Integración con Spring Security y Base de Datos):**
  - `com.example.backend.controller.ProductoCriteriosValidacionIntegrationTest` (11 pruebas aprobadas al 100%).
- **Backend (Suite de Validación DTO y Bean Validation):**
  - `com.example.backend.controller.ProductoControllerValidationTest` (12 pruebas aprobadas al 100%).
- **Frontend (Componente y Formulario Modal):**
  - `src/components/AdminPanelModal.test.tsx` (Suite "TEC-117: Criterios de validación de productos" con 4 casos de prueba de validación y control de acceso).
- **Regresión total del backend:** 310 pruebas ejecutadas, 0 fallos, 0 errores.

---

## S2-72: Integración de la cola de reportes en el panel del administrador (TEC-149)

### 1. Alcance y objetivo
Integrar la cola de moderación y reportes de la comunidad en el panel de administración central (`AdminPanelModal`), permitiendo al administrador:
1. **Acceso y navegación unificada:** Pestaña accesible `"🚩 Cola de Reportes"` con indicador badge del total de reportes pendientes acumulados.
2. **Visualización y métricas:** Consulta de métricas clave (Total reseñas reportadas, Reportes pendientes, Reseñas ocultas) e información de contexto para reportes de ofertas/precios y reseñas (`TEC-127 / TEC-149`).
3. **Filtros dinámicos:** Filtrado por estado del reporte (`TODOS`, `PENDIENTE`, `EN_REVISION`, `ACEPTADO`, `RECHAZADO`) y por visibilidad actual (solo reseñas ocultas).
4. **Detalle desplegable de reportes:** Inspección de motivo, descripción, reportante, fecha y estado de cada reporte recibido.
5. **Acciones de moderación con auditoría:**
   - `🛑 Ocultar reseña`: Deshabilita la visibilidad pública de la reseña con captura opcional de motivo de auditoría (`PUT /api/moderacion/resenas/{id}/ocultar`).
   - `✅ Publicar / Restaurar`: Restablece la visibilidad de reseñas ocultadas por moderación (`PUT /api/moderacion/resenas/{id}/publicar`).
   - `⚠️ Rechazar reportes`: Desestima los reportes pendientes de una reseña y restaura la visibilidad si estaba oculta por acumulación de reportes (`PUT /api/moderacion/resenas/{id}/rechazar-reportes`).

### 2. Matriz de pruebas y resultados

| ID | Componente / Flujo | Condición / Acción | Resultado esperado | Resultado obtenido | Estado |
| :--- | :--- | :--- | :--- | :--- | :---: |
| **S2-72-01** | `AdminPanelModal` | Renderizado con rol Administrador | Pestaña "Cola de Reportes" visible con badge numérico de pendientes | Badge visible con valor `2` | **APROBADO** |
| **S2-72-02** | `AdminPanelModal` | Clic en pestaña "Cola de Reportes" | Carga y renderiza lista de reseñas reportadas, tarjetas y métricas | Tarjetas con comentarios y datos visibles | **APROBADO** |
| **S2-72-03** | `AdminPanelModal` | Filtro "Solo reseñas actualmente ocultas" | Oculta reseñas visibles y preserva solo las ocultas por moderador o reportes | Reseñas filtradas correctamente | **APROBADO** |
| **S2-72-04** | `AdminPanelModal` | Filtro por estado `ACEPTADO` | Muestra solo reseñas que contienen reportes en dicho estado | Filtrado reactivo exitoso | **APROBADO** |
| **S2-72-05** | `AdminPanelModal` | Clic en "Ver motivos de reportes" | Expande tabla de detalle con motivo, descripción, autor y estado | Detalle desplegado correctamente | **APROBADO** |
| **S2-72-06** | `AdminPanelModal` | Acción "Ocultar reseña" con motivo | Abre diálogo accesible, captura justificación e invoca `ocultarResenaReportada` | Modal ejecutado y estado actualizado | **APROBADO** |
| **S2-72-07** | `AdminPanelModal` | Acción "Publicar / Restaurar" | Abre diálogo de confirmación e invoca `publicarResenaReportada` | Reseña restaurada exitosamente | **APROBADO** |
| **S2-72-08** | `AdminPanelModal` | Acción "Rechazar reportes" | Abre diálogo de confirmación e invoca `rechazarReportesResenaReportada` | Reportes rechazados exitosamente | **APROBADO** |
| **S2-72-09** | `AdminPanelModal` | Error de comunicación con la API | Muestra mensaje de error amigable y botón "Reintentar" funcional | Recuperación ante fallos validada | **APROBADO** |

### 3. Cobertura de pruebas
- **Frontend:** `src/components/AdminPanelModal.test.tsx` (Suite "S2-72 / TEC-149: Integración de la Cola de Reportes del Administrador" con 8 casos de prueba exhaustivos).
- **Backend:** `com.example.backend.controller.ModeracionAccionesIntegrationTest` y endpoints bajo `/api/moderacion/**` (352 pruebas ejecutadas y aprobadas al 100%).
## HU-S2-14: Límite de peticiones general (TEC-121)

### 1. Alcance y objetivo
Implementar y verificar el mecanismo de rate limiting general para la API REST (`/api/**`), asegurando la resiliencia y estabilidad de la plataforma contra abusos, scraping no autorizado y ataques de denegación de servicio (DoS).

Criterios validados:
1. **Límite general por ventana temporal:** Se admiten hasta 100 peticiones en una ventana fija de 60 segundos por cliente (configurable mediante `ratelimit.general.limit` y `ratelimit.general.window-seconds`).
2. **Cabeceras HTTP informativas:** Toda solicitud evaluada incluye `X-RateLimit-Limit`, `X-RateLimit-Remaining` y `X-RateLimit-Reset`.
3. **Respuesta HTTP 429:** Al exceder el límite, el servidor interrumpe la ejecución devolviendo `429 Too Many Requests`, la cabecera `Retry-After: <segundos>` y el cuerpo estándar `ErrorResponse` en formato JSON.
4. **Exclusiones:** Solicitudes preflight `OPTIONS` y endpoint de salud `/api/health` quedan excluidos de la limitación y no consumen cuota.
5. **Aislamiento por cliente:** Clientes con diferentes IPs o usuarios autenticados disponen de contadores independientes.
6. **Recuperación automática:** Una vez transcurrida la ventana de tiempo, la cuota del cliente se restablece automáticamente.

### 2. Matriz de pruebas y resultados

| ID | Componente / Flujo | Condición / Escenario | Resultado esperado | Resultado obtenido | Estado |
| :--- | :--- | :--- | :--- | :--- | :---: |
| **S2-14-01** | `GeneralRateLimiterService` | Peticiones consecutivas 1 a 5 (límite 5) | Permite todas las solicitudes, decrementando `remaining` de 4 a 0 | Cuota consumida secuencialmente | **APROBADO** |
| **S2-14-02** | `GeneralRateLimiterService` | Petición 6 (límite superado) | `allowed = false`, `remaining = 0`, `retryAfterSeconds > 0` | Bloqueado con retryAfter | **APROBADO** |
| **S2-14-03** | `GeneralRateLimiterService` | Clientes A e IP B independientes | Bloqueo de cliente A no afecta la cuota disponible de cliente B | Aislamiento verificado | **APROBADO** |
| **S2-14-04** | `GeneralRateLimiterService` | Expiración de ventana temporal | Tras transcurrir la ventana, la siguiente petición se autoriza (`allowed = true`) | Cuota restablecida | **APROBADO** |
| **S2-14-05** | `GeneralRateLimiterService` | Servicio deshabilitado (`enabled = false`) | Permite solicitudes ilimitadas sin bloqueo | Solicitudes permitidas | **APROBADO** |
| **S2-14-06** | `GeneralRateLimiterService` | Limpieza de buckets expirados | Elimina buckets inactivos liberando memoria del servidor | Buckets eliminados | **APROBADO** |
| **S2-14-07** | `GeneralRateLimiterService` | Reinicio manual (`reset()`) | Vacía el mapa concurrente de clientes activos | Mapa restablecido | **APROBADO** |
| **S2-14-08** | `GeneralRateLimitingFilter` | Petición a `/api/categorias` dentro de cuota | Retorna `200 OK` con cabeceras `X-RateLimit-Limit`, `Remaining`, `Reset` | Cabeceras presentes | **APROBADO** |
| **S2-14-09** | `GeneralRateLimitingFilter` | Peticiones sucesivas a la API | Decrementa secuencialmente `X-RateLimit-Remaining` en la respuesta | Decremento verificado | **APROBADO** |
| **S2-14-10** | `GeneralRateLimitingFilter` | Petición que excede el límite (101 en ventana) | Retorna `429 Too Many Requests`, cabecera `Retry-After` y JSON de `ErrorResponse` | HTTP 429 con mensaje oficial | **APROBADO** |
| **S2-14-11** | `GeneralRateLimitingFilter` | Petición a `/api/health` | Excluida de rate limit; no genera bucket ni decrementa cuota | Retorna `200 OK` sin headers de límite | **APROBADO** |
| **S2-14-12** | `GeneralRateLimitingFilter` | Preflight `OPTIONS /api/productos` | Excluida de rate limit; no consume cuota | Retorna `200 OK` sin headers de límite | **APROBADO** |
| **S2-14-13** | `GeneralRateLimitingFilter` | Peticiones con IPs distintas en `X-Forwarded-For` | Bloqueo de IP 1 conserva cuota íntegra para IP 2 | Aislamiento por IP verificado | **APROBADO** |

### 3. Cobertura de pruebas
- **Pruebas unitarias de servicio:** `com.example.backend.service.GeneralRateLimiterServiceTest` (7 pruebas aprobadas al 100%).
- **Pruebas de integración web y seguridad:** `com.example.backend.controller.GeneralRateLimitingIntegrationTest` (6 pruebas aprobadas al 100%).
- **Regresión total del backend:** 365 pruebas ejecutadas, 0 fallos, 0 errores (`BUILD SUCCESS`).

---

## S2-77: Pruebas 403 (TEC-154 / TEC-128)

### 1. Alcance y objetivo
Verificar de manera exhaustiva las políticas de autorización basadas en roles de Spring Security y las reglas de inmutabilidad asociadas a la historia **TEC-128 (HU-S2-15 — Tienda verificada)** mediante la subtarea **TEC-154 (S2-77: Pruebas 403)**.

El objetivo principal es asegurar el principio de denegación por defecto (*Fail-Closed*): cualquier usuario o entidad que intente realizar operaciones de creación, edición, eliminación o gestión administrativa sobre tiendas/establecimientos sin contar con el rol verificado en base de datos correspondiente debe ser rechazado inmediatamente con HTTP `403 Forbidden` (o `401 Unauthorized` si es anónimo), garantizando la completa inmutabilidad de los datos en el servidor.

Criterios validados:
1. **Creación de tiendas (`POST /api/establecimientos`):** Denegada con `403 Forbidden` para usuarios registrados, moderadores, representantes de establecimientos, cuentas suspendidas/inactivas, tokens válidos de Supabase sin registro en la tabla `public.usuario` e intentos de elevación de privilegios mediante claims falsos de JWT.
2. **Actualización administrativa (`PUT /api/establecimientos/{id}`):** Denegada con `403 Forbidden` para usuarios registrados, moderadores, representantes de tiendas ajenas/globales y cuentas suspendidas. La tienda objetivo conserva todos sus atributos originales intactos.
3. **Eliminación lógica (`DELETE /api/establecimientos/{id}`):** Denegada con `403 Forbidden` para usuarios no administradores. El estado lógico de la tienda permanece inalterado (`estado = true`).
4. **Rutas contextuales de representante (`/api/representante/**`):** Denegadas con `403 Forbidden` para usuarios ordinarios, moderadores, representantes con asignación de rol revocada (`usuario_rol.estado = false`) y representantes con cuenta suspendida.
5. **Rutas de administración de roles y usuarios (`/api/admin/**`):** Denegadas con `403 Forbidden` para usuarios ordinarios, moderadores y representantes.
6. **Inmutabilidad y Fail-Closed:** Ante cada solicitud 403 rechazada, no se insertan nuevos registros, no se modifican columnas existentes y no se alteran estados booleanos en base de datos.
7. **Contraste positivo:** Un usuario con rol `Administrador` activo y verificado en base de datos puede ejecutar con éxito `POST` (201 Created), `PUT` (200 OK) y `DELETE` (204 No Content).

### 2. Matriz de pruebas y resultados

| ID | Endpoint | Actor / Rol Evaluado | Escenario | Resultado esperado | Resultado obtenido | Estado |
| :--- | :--- | :--- | :--- | :--- | :--- | :---: |
| **S2-77-01** | `POST /api/establecimientos` | Anónimo (sin token) | Petición sin cabecera Authorization | `401 Unauthorized`, BD intacta | HTTP 401 | **APROBADO** |
| **S2-77-02** | `POST /api/establecimientos` | Usuario registrado estándar | Intento de alta de tienda | `403 Forbidden`, BD intacta | HTTP 403 | **APROBADO** |
| **S2-77-03** | `POST /api/establecimientos` | Moderador | Intento de alta de tienda | `403 Forbidden`, BD intacta | HTTP 403 | **APROBADO** |
| **S2-77-04** | `POST /api/establecimientos` | Representante de establecimiento | Intento de alta de tienda global | `403 Forbidden`, BD intacta | HTTP 403 | **APROBADO** |
| **S2-77-05** | `POST /api/establecimientos` | Administrador inactivo/suspendido | Cuenta con `estado = false` | `403 Forbidden`, BD intacta | HTTP 403 | **APROBADO** |
| **S2-77-06** | `POST /api/establecimientos` | Token sin usuario en BD | Sub válido pero sin fila en `usuario` | `403 Forbidden`, BD intacta | HTTP 403 | **APROBADO** |
| **S2-77-07** | `POST /api/establecimientos` | Usuario registrado con spoofing | JWT con claim `role: Administrador` | `403 Forbidden`, BD intacta | HTTP 403 | **APROBADO** |
| **S2-77-08** | `PUT /api/establecimientos/{id}` | Anónimo (sin token) | Intento de modificación sin token | `401 Unauthorized`, tienda intacta | HTTP 401 | **APROBADO** |
| **S2-77-09** | `PUT /api/establecimientos/{id}` | Usuario registrado estándar | Intento de modificar datos de tienda | `403 Forbidden`, tienda intacta | HTTP 403 | **APROBADO** |
| **S2-77-10** | `PUT /api/establecimientos/{id}` | Moderador | Intento de modificar datos de tienda | `403 Forbidden`, tienda intacta | HTTP 403 | **APROBADO** |
| **S2-77-11** | `PUT /api/establecimientos/{id}` | Representante de establecimiento | Modificación en ruta administrativa global | `403 Forbidden`, tienda intacta | HTTP 403 | **APROBADO** |
| **S2-77-12** | `PUT /api/establecimientos/{id}` | Administrador inactivo/suspendido | Cuenta con `estado = false` | `403 Forbidden`, tienda intacta | HTTP 403 | **APROBADO** |
| **S2-77-13** | `DELETE /api/establecimientos/{id}` | Anónimo (sin token) | Intento de borrado sin token | `401 Unauthorized`, estado = true | HTTP 401 | **APROBADO** |
| **S2-77-14** | `DELETE /api/establecimientos/{id}` | Usuario registrado estándar | Intento de desactivar tienda | `403 Forbidden`, estado = true | HTTP 403 | **APROBADO** |
| **S2-77-15** | `DELETE /api/establecimientos/{id}` | Moderador | Intento de desactivar tienda | `403 Forbidden`, estado = true | HTTP 403 | **APROBADO** |
| **S2-77-16** | `DELETE /api/establecimientos/{id}` | Representante de establecimiento | Intento de desactivación administrativa | `403 Forbidden`, estado = true | HTTP 403 | **APROBADO** |
| **S2-77-17** | `DELETE /api/establecimientos/{id}` | Administrador inactivo/suspendido | Cuenta con `estado = false` | `403 Forbidden`, estado = true | HTTP 403 | **APROBADO** |
| **S2-77-18** | `GET /api/representante/establecimientos` | Usuario registrado estándar | Intento de listar tiendas de representante | `403 Forbidden` | HTTP 403 | **APROBADO** |
| **S2-77-19** | `GET /api/representante/establecimientos` | Moderador | Intento de listar tiendas de representante | `403 Forbidden` | HTTP 403 | **APROBADO** |
| **S2-77-20** | `GET /api/representante/establecimientos` | Representante con rol revocado | `usuario_rol.estado = false` | `403 Forbidden` | HTTP 403 | **APROBADO** |
| **S2-77-21** | `GET /api/representante/establecimientos` | Representante con cuenta inactiva | `usuario.estado = false` | `403 Forbidden` | HTTP 403 | **APROBADO** |
| **S2-77-22** | `PUT /api/representante/establecimientos/{id}` | Usuario registrado estándar | Intento de actualizar tienda por ruta rep | `403 Forbidden`, tienda intacta | HTTP 403 | **APROBADO** |
| **S2-77-23** | `GET /api/admin/roles` | Usuario registrado estándar | Intento de consultar roles del sistema | `403 Forbidden` | HTTP 403 | **APROBADO** |
| **S2-77-24** | `GET /api/admin/usuarios` | Moderador | Intento de consultar usuarios admin | `403 Forbidden` | HTTP 403 | **APROBADO** |
| **S2-77-25** | `POST /api/admin/representantes` | Representante de establecimiento | Intento de autoasignar o asignar representante | `403 Forbidden` | HTTP 403 | **APROBADO** |
| **S2-77-26** | `POST /api/establecimientos` | Administrador activo | Creación legítima de tienda | `201 Created`, estado = true | HTTP 201 | **APROBADO** |
| **S2-77-27** | `PUT /api/establecimientos/{id}` | Administrador activo | Actualización legítima de tienda | `200 OK`, datos modificados | HTTP 200 | **APROBADO** |
| **S2-77-28** | `DELETE /api/establecimientos/{id}` | Administrador activo | Eliminación lógica de tienda | `204 No Content`, estado = false | HTTP 204 | **APROBADO** |

### 3. Cobertura de pruebas
- **Pruebas de integración de seguridad y control 403:** `com.example.backend.controller.TiendaVerificada403IntegrationTest` (28 pruebas aprobadas al 100% en 8.6 segundos).
- **Regresión total del backend:** **409 pruebas ejecutadas, 0 fallos, 0 errores** (`BUILD SUCCESS` en 39.5 segundos).



## HU-S2-13 / TEC-139: Pruebas 401 y 403 de todos los endpoints nuevos

### 1. Alcance y objetivo
Verificar exhaustivamente la seguridad perimetral y los controles de acceso basados en roles (RBAC) para todos los endpoints introducidos en el Sprint 2:
- **HTTP 401 Unauthorized:** Solicitudes sin cabecera `Authorization` o con credenciales anónimas.
- **HTTP 403 Forbidden:** Solicitudes de usuarios autenticados sin los permisos, roles o asignaciones requeridas (usuarios estándar, representantes de tienda accediendo a moderación, moderadores accediendo a administración de roles, o restricciones de integridad de negocio como el intento de auto-reportar la propia reseña).
- **Contraste positivo (200 OK / 201 Created):** Comprobación de que las solicitudes con roles autorizados se procesan satisfactoriamente.

### 2. Matriz de pruebas y resultados

| ID | Endpoint | Método | Perfil / Condición | Código Esperado | Código Obtenido | Estado |
| :--- | :--- | :---: | :--- | :---: | :---: | :---: |
| **S2-13-01** | `/api/resenas/{id}/reportes` | `POST` | Anónimo (sin token) | `401 Unauthorized` | `401 Unauthorized` | **APROBADO** |
| **S2-13-02** | `/api/resenas/{id}/reportes` | `POST` | Autor de la reseña (autorreporte) | `403 Forbidden` | `403 Forbidden` | **APROBADO** |
| **S2-13-03** | `/api/reportes/resenas/{id}` | `POST` | Anónimo (ruta alterna) | `401 Unauthorized` | `401 Unauthorized` | **APROBADO** |
| **S2-13-04** | `/api/reportes` | `POST` | Anónimo (ID en payload) | `401 Unauthorized` | `401 Unauthorized` | **APROBADO** |
| **S2-13-05** | `/api/reportes/mis-reportes` | `GET` | Anónimo | `401 Unauthorized` | `401 Unauthorized` | **APROBADO** |
| **S2-13-06** | `/api/moderacion/reportes` | `GET` | Anónimo | `401 Unauthorized` | `401 Unauthorized` | **APROBADO** |
| **S2-13-07** | `/api/moderacion/reportes` | `GET` | Usuario estándar (sin rol) | `403 Forbidden` | `403 Forbidden` | **APROBADO** |
| **S2-13-08** | `/api/moderacion/reportes` | `GET` | Representante de tienda | `403 Forbidden` | `403 Forbidden` | **APROBADO** |
| **S2-13-09** | `/api/moderacion/resenas/reportadas` | `GET` | Anónimo | `401 Unauthorized` | `401 Unauthorized` | **APROBADO** |
| **S2-13-10** | `/api/moderacion/resenas/reportadas` | `GET` | Usuario estándar | `403 Forbidden` | `403 Forbidden` | **APROBADO** |
| **S2-13-11** | `/api/moderacion/resenas/pendientes` | `GET` | Anónimo | `401 Unauthorized` | `401 Unauthorized` | **APROBADO** |
| **S2-13-12** | `/api/moderacion/resenas/pendientes` | `GET` | Usuario estándar | `403 Forbidden` | `403 Forbidden` | **APROBADO** |
| **S2-13-13** | `/api/moderacion/reportes/{id}/estado` | `PATCH` | Anónimo | `401 Unauthorized` | `401 Unauthorized` | **APROBADO** |
| **S2-13-14** | `/api/moderacion/reportes/{id}/estado` | `PATCH` | Usuario estándar | `403 Forbidden` | `403 Forbidden` | **APROBADO** |
| **S2-13-15** | `/api/moderacion/reportes/{id}/historial` | `GET` | Anónimo | `401 Unauthorized` | `401 Unauthorized` | **APROBADO** |
| **S2-13-16** | `/api/moderacion/reportes/{id}/historial` | `GET` | Usuario estándar | `403 Forbidden` | `403 Forbidden` | **APROBADO** |
| **S2-13-17** | `/api/moderacion/resenas/{id}/ocultar` | `POST` | Anónimo | `401 Unauthorized` | `401 Unauthorized` | **APROBADO** |
| **S2-13-18** | `/api/moderacion/resenas/{id}/ocultar` | `POST` | Usuario estándar | `403 Forbidden` | `403 Forbidden` | **APROBADO** |
| **S2-13-19** | `/api/moderacion/resenas/{id}/ocultar` | `PUT` | Anónimo | `401 Unauthorized` | `401 Unauthorized` | **APROBADO** |
| **S2-13-20** | `/api/moderacion/resenas/{id}/ocultar` | `PUT` | Usuario estándar | `403 Forbidden` | `403 Forbidden` | **APROBADO** |
| **S2-13-21** | `/api/moderacion/resenas/{id}/publicar` | `POST` | Anónimo | `401 Unauthorized` | `401 Unauthorized` | **APROBADO** |
| **S2-13-22** | `/api/moderacion/resenas/{id}/publicar` | `POST` | Usuario estándar | `403 Forbidden` | `403 Forbidden` | **APROBADO** |
| **S2-13-23** | `/api/moderacion/resenas/{id}/publicar` | `PUT` | Anónimo | `401 Unauthorized` | `401 Unauthorized` | **APROBADO** |
| **S2-13-24** | `/api/moderacion/resenas/{id}/publicar` | `PUT` | Usuario estándar | `403 Forbidden` | `403 Forbidden` | **APROBADO** |
| **S2-13-25** | `/api/moderacion/resenas/{id}/rechazar-reportes` | `POST` | Anónimo | `401 Unauthorized` | `401 Unauthorized` | **APROBADO** |
| **S2-13-26** | `/api/moderacion/resenas/{id}/rechazar-reportes` | `POST` | Usuario estándar | `403 Forbidden` | `403 Forbidden` | **APROBADO** |
| **S2-13-27** | `/api/moderacion/resenas/{id}/rechazar-reportes` | `PUT` | Anónimo | `401 Unauthorized` | `401 Unauthorized` | **APROBADO** |
| **S2-13-28** | `/api/moderacion/resenas/{id}/rechazar-reportes` | `PUT` | Usuario estándar | `403 Forbidden` | `403 Forbidden` | **APROBADO** |
| **S2-13-29** | `/api/admin/usuarios` | `GET` | Anónimo | `401 Unauthorized` | `401 Unauthorized` | **APROBADO** |
| **S2-13-30** | `/api/admin/usuarios` | `GET` | Moderador (sin rol Admin) | `403 Forbidden` | `403 Forbidden` | **APROBADO** |
| **S2-13-31** | `/api/admin/roles` | `GET` | Anónimo | `401 Unauthorized` | `401 Unauthorized` | **APROBADO** |
| **S2-13-32** | `/api/admin/roles` | `POST` | Moderador (sin rol Admin) | `403 Forbidden` | `403 Forbidden` | **APROBADO** |
| **S2-13-33** | `/api/admin/roles` | `DELETE` | Moderador (sin rol Admin) | `403 Forbidden` | `403 Forbidden` | **APROBADO** |
| **S2-13-34** | `/api/admin/representantes` | `POST` | Moderador (sin rol Admin) | `403 Forbidden` | `403 Forbidden` | **APROBADO** |
| **S2-13-35** | `/api/admin/representantes` | `DELETE` | Moderador (sin rol Admin) | `403 Forbidden` | `403 Forbidden` | **APROBADO** |
| **S2-13-36** | `/api/establecimientos` | `POST` | Anónimo | `401 Unauthorized` | `401 Unauthorized` | **APROBADO** |
| **S2-13-37** | `/api/establecimientos` | `POST` | Usuario estándar | `403 Forbidden` | `403 Forbidden` | **APROBADO** |
| **S2-13-38** | `/api/resenas/{id}/reportes` | `POST` | Usuario autenticado (reseña ajena) | `201 Created` | `201 Created` | **APROBADO** |
| **S2-13-39** | `/api/moderacion/reportes` | `GET` | Moderador activo | `200 OK` | `200 OK` | **APROBADO** |
| **S2-13-40** | `/api/admin/usuarios` | `GET` | Administrador activo | `200 OK` | `200 OK` | **APROBADO** |

### 3. Cobertura y ejecución
- **Clase de prueba:** `com.example.backend.controller.EndpointsNuevos401y403IntegrationTest`.
- **Total pruebas ejecutadas:** 40 pruebas automatizadas, 0 fallos, 0 errores (100% éxito).
- **Tiempo de ejecución:** ~12.43 s en entorno H2 / Spring Security MockMvc.


---

## Estado de CI más reciente — 18 de noviembre de 2026

Se consultó la ejecución de GitHub Actions asociada al commit 52d3782 de la rama main (ejecución 44344635976). Los dos trabajos terminaron en estado success.

| Componente | Validación | Resultado registrado |
|---|---|---:|
| Backend (Java 21 / Maven) | ./mvnw test --no-transfer-progress | 477 pruebas; 0 fallos, 0 errores, 0 omitidas |
| Frontend (Node 22 / Vitest) | npm test | 73 archivos; 993 pruebas aprobadas |
| Frontend | npx tsc --noEmit | Correcto |
| Frontend | npm run lint | Correcto |
| Frontend | npm run build | Correcto; Next.js 16.3.5 |

**Resultado global del CI:** correcto. La evidencia puede consultarse en [la ejecución 44344635976](https://github.com/jhoann-Nini/PROYECTO_DESARROLLO1/actions/runs/44344635976).

### Alcance y límites de esta evidencia

- El backend de CI ejecuta las pruebas configuradas por Maven; no ejecuta migraciones contra Supabase de producción.
- El frontend de CI ejecuta pruebas Vitest, verificación de tipos, lint y build.
- El resultado del CI no sustituye pruebas manuales de aceptación ni demuestra el estado de una base PostgreSQL remota.
- En el log de Maven aparecen avisos durante el cierre de conexiones del pool y un mensaje de Surefire al finalizar el proceso; aun así, el resumen reporta BUILD SUCCESS y 477 pruebas sin fallos ni errores.

El resultado de cinco pruebas fechado el 6 de octubre de 2026, documentado en la sección histórica de este archivo, no representa la última ejecución. Se conserva como antecedente, no como estado actual.



## Separación explícita entre H2 y PostgreSQL real (TEC-199 / TEC-200 / TEC-204)

El backend mantiene dos perfiles de ejecución para que los resultados no se mezclen:

- **H2:** `./mvnw -Ph2-tests test --no-transfer-progress`. Ejecuta las pruebas unitarias y de integración que usan H2; excluye las clases cuyo nombre contiene `Postgres`.
- **PostgreSQL 16:** `./mvnw -Ppostgres-tests test --no-transfer-progress`. Ejecuta únicamente las clases `*Postgres*Test`. Requiere Docker; Testcontainers crea bases PostgreSQL desechables por suite y las elimina al terminar.
- **CI:** los jobs `Backend H2` y `PostgreSQL 16 (Testcontainers)` ejecutan esos perfiles por separado. El job PostgreSQL comprueba primero que Docker esté disponible. Los dos jobs bloquean la PR si sus pruebas fallan.

### Cobertura PostgreSQL añadida

- `Migracion020ReincidenciaPostgresTest`: ejecuta el archivo real `020_revision_resenas_moderacion_automatica.sql` y verifica que el rechazo se audite mientras la reseña está `PENDIENTE`, que luego pueda pasar a `RECHAZADA`, que el orden inverso falle y que una transición sin auditoría no se confirme.
- `EstadisticasResenasPostgresIntegrationTest`: ejecuta las consultas JPQL reales de `ResenaRepository` contra PostgreSQL y verifica promedio, cantidad, ranking de mejor valorados y más comentados. Una reseña con `oculta_por_reportes = true` sigue contando si permanece publicada y visible; las reseñas pendientes, ocultas por moderación, eliminadas y de cuentas suspendidas quedan excluidas.
- Se mantienen las pruebas PostgreSQL existentes de las migraciones 030, 033, 034, 035–039 y los flujos de moderación, reportes y apelaciones.

### Estado de la corrección del helper de reincidencia

La secuencia de `ReincidenciaIntegrationTest.faltas()` ya fue corregida en la PR #186: crea la reseña `PENDIENTE`, inserta la auditoría `RECHAZAR` y después actualiza a `RECHAZADA`. La nueva prueba de la migración 020 protege directamente el contrato de los triggers en PostgreSQL.

### Límite de la evidencia

Las pruebas de migración ejecutan scripts reales sobre esquemas previos mínimos y aislados; no equivalen a reproducir desde cero todas las migraciones históricas 001–039 en una sola base. La validación integral de esa cadena y del camino de actualización de una instalación completa requiere una definición de baseline reproducible. No se usan credenciales ni datos de Supabase de producción.
