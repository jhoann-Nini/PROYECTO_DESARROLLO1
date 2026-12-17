# API REST de TecnoReview

## 1. Información general

**Proyecto:** TecReview  
**Tipo de API:** REST  
**Backend:** Spring Boot / Java  
**Frontend:** Next.js + TypeScript  
**Base de datos:** PostgreSQL  
**Proveedor de base de datos:** Supabase  
**Formato de intercambio:** JSON  
**Protocolo:** HTTP/HTTPS  
**Estado:** En desarrollo

---

# 2. Objetivo

La API REST de TecnoReview permite la comunicación entre el frontend y el backend del sistema.

El frontend desarrollado con Next.js realiza solicitudes HTTP al backend desarrollado con Spring Boot.

El backend se encarga de:

- Recibir las solicitudes.
- Validar los datos.
- Aplicar las reglas de negocio.
- Consultar o modificar la base de datos.
- Controlar permisos.
- Devolver respuestas al frontend.

El flujo general es:

```text
Usuario
   ↓
Next.js + TypeScript
   ↓
HTTP/HTTPS
   ↓
Spring Boot REST API
   ↓
Service
   ↓
Repository
   ↓
PostgreSQL / Supabase
```

---

# Organización propuesta del backend

La estructura del backend puede organizarse de la siguiente manera:

backend/
└── src/
    └── main/
        └── java/
            └── ...
                ├── controller/
                ├── service/
                ├── repository/
                ├── entity/
                ├── dto/
                ├── exception/
                └── config/

### Tabla inicial de endpoints

| Recurso          | Método | Endpoint                           | Acceso             |  Estado
| Productos        | GET    | `/api/productos`                   | Público            |
| Producto         | GET    | `/api/productos/{id}`              | Público            |
| Productos        | POST   | `/api/productos`                   | Autorizado         |
| Producto         | PUT    | `/api/productos/{id}`              | Autorizado         |
| Producto         | DELETE | `/api/productos/{id}`              | Autorizado         |
| Búsqueda         | GET    | `/api/productos/buscar`            | Público            |
| Categorías       | GET    | `/api/categorias`                  | Público            |
| Categoría        | POST   | `/api/categorias`                  | Autorizado         |
| Categoría        | PUT    | `/api/categorias/{id}`             | Autorizado         |
| Categoría        | DELETE | `/api/categorias/{id}`             | Autorizado         |
| Marcas           | GET    | `/api/marcas`                      | Público            |
| Marca            | POST   | `/api/marcas`                      | Autorizado         |
| Marca            | PUT    | `/api/marcas/{id}`                 | Autorizado         |
| Marca            | DELETE | `/api/marcas/{id}`                 | Autorizado         |
| Registro         | POST   | `/api/auth/register`               | Público            |
| Login            | POST   | `/api/auth/login`                  | Público            |
| Reseñas          | GET    | `/api/resenas`                     | Público            |
| Reseñas          | GET    | `/api/productos/{id}/resenas`      | Público            |
| Reseña           | POST   | `/api/resenas`                     | Usuario            |
| Reseña           | POST   | `/api/productos/{id}/resenas`      | Usuario            |
| Reseña           | PUT    | `/api/resenas/{id}`                | Usuario autorizado |
| Reseña           | PUT    | `/api/productos/{id}/resenas/{idResena}` | Usuario autorizado |
| Reseña           | DELETE | `/api/resenas/{id}`                | Usuario autorizado |
| Reseña           | DELETE | `/api/productos/{id}/resenas/{idResena}` | Usuario autorizado |
| Comparación      | GET    | `/api/comparador`                  | Público            |
| Establecimientos | GET    | `/api/establecimientos`            | Público            |
| Establecimiento  | GET    | `/api/establecimientos/{id}`       | Público            |
| Establecimiento  | POST   | `/api/establecimientos`            | Administrador      |
| Establecimiento  | PUT    | `/api/establecimientos/{id}`       | Administrador      |
| Establecimiento  | DELETE | `/api/establecimientos/{id}`       | Administrador      |
| Verificación de establecimiento | PUT | `/api/admin/establecimientos/{id}/verificacion` | Administrador (§18.6) |
| Ofertas de producto | GET | `/api/productos/{id}/establecimientos` | Público (§32.1) |
| Ofertas (admin)  | GET    | `/api/admin/ofertas`               | Administrador (§32.2) |
| Oferta (admin)   | PUT    | `/api/admin/productos/{id}/establecimientos/{idEstablecimiento}` | Administrador (§32.3) |
| Oferta (admin)   | DELETE | `/api/admin/productos/{id}/establecimientos/{idEstablecimiento}` | Administrador (§32.4) |
| Resumen de ofertas | GET  | `/api/productos/resumen-ofertas`   | Público (§32.5) |
| Resumen de experiencia | GET | `/api/productos/resumen-experiencia` | Público (§35.1) |
| Etiquetas de experiencia de una categoría | GET | `/api/categorias/{id}/etiquetas-experiencia` | Público (§36.2) |
| Etiquetas de experiencia (admin) | GET, POST | `/api/admin/etiquetas-experiencia` | Administrador (§36.1) |
| Desactivar etiqueta de experiencia | PUT | `/api/admin/etiquetas-experiencia/{id}/desactivar` | Administrador (§36.1) |
| Estado de una cuenta | PUT | `/api/admin/usuarios/{id}/estado` | Administrador (§33.2) |

# 3. Arquitectura de la API

El backend utilizará una arquitectura por capas.

Controller
    ↓
Service
    ↓
Repository
    ↓
Entity
    ↓
PostgreSQL
Controller

Recibe las solicitudes HTTP y define los endpoints.

Ejemplo:

GET /api/productos
Service

Contiene la lógica de negocio.

Ejemplos:

Validar información.
Verificar permisos.
Procesar una reseña.
Preparar una comparación.
Aplicar reglas del sistema.
Repository

Permite realizar operaciones sobre la base de datos.

Entity

Representa las entidades principales de la base de datos.

Ejemplos:

Usuario
Producto
Categoria
Marca
Resena (incluye puntuación de 1 a 5)
Establecimiento

---

# 4. URL base

Durante el desarrollo se utilizará una URL local similar a:

<http://localhost:8080>

La API utilizará el prefijo:

/api

Por lo tanto, un endpoint podría ser:

<http://localhost:8080/api/productos>

La URL definitiva del backend se establecerá cuando se configure el entorno de despliegue.

El frontend no debe depender de una URL escrita directamente en los componentes. Se recomienda utilizar una variable de entorno.

Ejemplo:

NEXT_PUBLIC_API_URL=<http://localhost:8080>

---

# 5. Formato de datos

La API utilizará JSON para enviar y recibir información.

Ejemplo de producto:

{
  "id": 1,
  "nombre": "Laptop Lenovo IdeaPad",
  "descripcion": "Computador portátil para uso académico",
  "marca": "Lenovo",
  "categoria": "Portátiles"
}

La estructura definitiva de los objetos dependerá del modelo de datos implementado en el backend.

---

# 6. Métodos HTTP

La API utilizará principalmente los siguientes métodos:

Método Uso
GET Consultar información
POST Crear información
PUT Actualizar información
DELETE Eliminar información

---

# 7. Productos

Los productos constituyen una de las entidades principales de TecnoReview.

## 7.1 Consultar productos

GET /api/productos

Permite obtener el listado de productos disponibles.

Respuesta esperada
[
  {
    "idProducto": 1,
    "nombre": "Laptop Lenovo IdeaPad",
    "descripcion": "Computador portátil",
    "idCategoria": 1,
    "idMarca": 1,
    "imagen": null,
    "precioReferencia": 2500000,
    "estado": true
  }
]

## 7.2 Consultar un producto

GET /api/productos/{id}

Ejemplo:

GET /api/productos/1

Permite consultar la información detallada de un producto.

## 7.3 Crear producto

POST /api/productos

Este endpoint es de uso exclusivo para usuarios autorizados con el rol **Administrador**.

### Requisitos y Criterios de Validación (TEC-117):
1. **Solo un administrador escribe:** Requiere token Bearer de Supabase Auth correspondiente a un usuario activo con rol activo `Administrador`.
   - Solicitudes no autenticadas retornan `401 Unauthorized`.
   - Solicitudes de usuarios con cualquier otro rol (ej. `Usuario registrado`, `Moderador`, `Tienda`) retornan `403 Forbidden`.
2. **Los enlaces deben empezar por http o https:** El campo `imagen`, si no es nulo o vacío, debe iniciar con `http://` o `https://`. Protocolos ajenos (ej. `ftp://`, `javascript:`) o rutas de texto plano retornan `400 Bad Request` con el mensaje:
   `"Los enlaces deben empezar por http o https"`
3. **El precio no puede ser negativo:** El campo `precioReferencia` debe ser un número decimal mayor o igual a `0.0`. Valores negativos retornan `400 Bad Request` con el mensaje:
   `"El precio no puede ser negativo"`

Ejemplo de solicitud válida:

```json
{
  "nombre": "Samsung Galaxy A55",
  "descripcion": "Teléfono inteligente",
  "idMarca": 2,
  "idCategoria": 1,
  "imagen": "https://images.unsplash.com/photo-example.jpg",
  "precioReferencia": 1500000
}
```

El backend valida los datos mediante Bean Validation antes de persistirlos.

## 7.4 Actualizar producto

PUT /api/productos/{id}

Permite modificar la información de un producto existente.

### Requisitos y Criterios de Validación (TEC-117):
- **Solo un administrador escribe:** Requiere rol activo `Administrador` (`401` si no autenticado, `403` si no es administrador).
- **Validaciones:** Aplican los mismos criterios que en la creación:
  - Enlaces de imagen deben iniciar con `http://` o `https://` (`400 Bad Request`).
  - `precioReferencia` no puede ser negativo (`400 Bad Request`).

Ejemplo:

PUT /api/productos/1

## 7.5 Eliminar producto

DELETE /api/productos/{id}

Permite realizar la eliminación lógica (`estado=false`) de un producto existente.

### Requisitos de Seguridad (TEC-117):
- Requiere rol activo `Administrador`. Usuarios sin este rol son rechazados con `403 Forbidden` y usuarios anónimos con `401 Unauthorized`.
- Responde `204 No Content` al completarse exitosamente.

---

> **Nota de implementación:** el listado actual devuelve únicamente productos activos (`estado=true`). La eliminación es lógica y responde `204 No Content`. Un producto inactivo se considera no encontrado al consultarlo o actualizarlo por ID.

# 8. Búsqueda de productos

La plataforma debe permitir buscar productos.

Un endpoint propuesto es:

GET /api/productos/buscar?nombre=laptop

También pueden implementarse parámetros para filtrar por:

Nombre.
Categoría.
Marca.

Ejemplo:

GET /api/productos?idCategoria=1

La implementación exacta de los parámetros podrá ajustarse durante el desarrollo.

> **Uso actual en el frontend:** el filtro `idCategoria` ya se utiliza en las
> páginas `/categorias/[slug]`. El frontend obtiene primero los IDs reales desde
> `GET /api/categorias`, por lo que nunca envía un ID fijo ni inventado.

---

# 9. Categorías

## 9.1 Consultar categorías

GET /api/categorias

Devuelve las categorías disponibles.

Ejemplo:

[
  {
    "id": 1,
    "nombre": "Portátiles"
  },
  {
    "id": 2,
    "nombre": "Celulares"
  }
]

## 9.2 Crear categoría

POST /api/categorias

Ejemplo:

{
  "nombre": "Tablets"
}

La creación estará restringida a usuarios con permisos correspondientes.

## 9.3 Actualizar categoría

PUT /api/categorias/{id}

## 9.4 Eliminar categoría

DELETE /api/categorias/{id}

# 10. Marcas

## 10.1 Consultar marcas

GET /api/marcas

## 10.2 Crear marca

POST /api/marcas

## 10.3 Actualizar marca

PUT /api/marcas/{id}

## 10.4 Eliminar marca

DELETE /api/marcas/{id}

Las operaciones de modificación estarán restringidas según el sistema de roles.

---

# 11. Usuarios

La API debe permitir gestionar las operaciones relacionadas con los usuarios.

## 11.1 Registro

POST /api/auth/register

Ejemplo:

{
  "nombre": "Juan",
  "correo": "<juan@example.com>",
  "password": "********"
}

El backend debe validar:

Campos obligatorios.
Formato del correo.
Existencia previa del usuario.
Reglas de contraseña.
Información requerida.

---

# 12. Inicio de sesión

POST /api/auth/login

Ejemplo:

{
  "correo": "<juan@example.com>",
  "password": "********"
}

La respuesta dependerá del mecanismo de autenticación que se implemente.

Por ejemplo:

{
  "mensaje": "Inicio de sesión exitoso",
  "usuario": {
    "id": 1,
    "nombre": "Juan",
    "rol": "USUARIO"
  }
}

El mecanismo definitivo de autenticación deberá establecerse durante la implementación del backend.

---

# 13. Roles y autorización

Los perfiles funcionales canónicos de TecReview son:

- `ADMINISTRADOR`
- `MODERADOR`
- `USUARIO_REGISTRADO`
- `REPRESENTANTE_ESTABLECIMIENTO`

Visitante representa acceso público y no es un rol persistido.

Una cuenta puede tener varios roles simultáneamente. Los permisos efectivos corresponden a la unión de las capacidades de sus roles vigentes, sujetos al estado general de la cuenta, a la vigencia de cada asignación, al contexto del recurso, a los permisos específicos y a las reglas de conflicto de interés. El rol o los permisos nunca deben aceptarse desde el cuerpo de la solicitud como autoridad: el backend obtiene la identidad de un JWT validado y consulta el estado vigente de las asignaciones.

Para operaciones de representante, el backend debe comprobar además que exista un vínculo vigente entre la cuenta y el establecimiento objetivo y que la acción concreta esté permitida para ese vínculo. Tener el rol de representante no concede acceso global a todos los establecimientos.

La suspensión de una cuenta bloquea todos sus roles. La suspensión o revocación de un rol individual bloquea solo sus capacidades y conserva los demás roles vigentes. La suspensión del rol Administrador debe surtir efecto en todas las sesiones/dispositivos desde su confirmación; cada solicitud administrativa vuelve a validar el estado vigente. Una cuenta no puede autoasignarse, auto-reactivarse ni cambiar por API una asignación administrativa suspendida.

Los permisos se controlan en el backend. Ocultar botones en el frontend no sustituye la autorización del servidor. Las operaciones no autorizadas responden con `403 Forbidden`; las solicitudes sin autenticación válida responden con `401 Unauthorized`.

**Estado de implementación:** este bloque describe el contrato funcional objetivo aprobado. El código actual todavía contiene una relación JPA de un único rol por usuario y no implementa la matriz completa de perfiles, vínculos y suspensión global; requiere migración y pruebas en una fase posterior.

---

# 14. Reseñas

Los usuarios registrados podrán crear, actualizar y eliminar reseñas sobre productos. La calificación (escala de 1 a 5) está integrada directamente en la reseña.

### 14.1 Consultar reseñas de un producto

GET /api/productos/{productoId}/resenas
GET /api/resenas (admite query param opcional ?idProducto={id})

Ejemplo de respuesta (200 OK):

[
  {
    "idResena": 1,
    "idProducto": 1,
    "nombreProducto": "Galaxy S25",
    "idUsuario": 5,
    "nombreUsuario": "Juan P.",
    "comentario": "El producto tiene buen rendimiento para estudiar y trabajar.",
    "puntuacion": 5,
    "fechaCreacion": "2026-11-01T15:30:00",
    "estado": true,
    "etiquetas": [
      { "clave": "bateria-positiva", "nombre": "Buena duración de batería", "aspecto": "BATERIA", "etiquetaAspecto": "Batería", "polaridad": "POSITIVA" }
    ]
  }
]

`etiquetas` (fase 3) nunca es nulo: es una lista vacía si la reseña no tiene. Viene en el orden de la categoría e incluye etiquetas que un administrador desactivó después, porque es lo que marcó el autor (§36.3).

`nombreUsuario` es el nombre público: el primer nombre y la inicial del siguiente («Juan P.»). Lo mismo vale para `autor` en el foro y `actor` en las notificaciones. El nombre completo solo aparece en el propio perfil y en los paneles de moderación y administración.

### 14.1.1 Consultar mis reseñas

GET /api/resenas/mias

Requiere sesión (`401` sin token). Devuelve las reseñas activas de quien consulta, también las que el público no ve, de la más reciente a la más antigua: `idResena`, `idProducto`, `nombreProducto`, `comentario`, `puntuacion`, `fechaCreacion`, `estadoModeracion` (`PUBLICADA`, `PENDIENTE` o `RECHAZADA`), `ocultaPorModeracion` y `etiquetas`.

### 14.2 Publicar reseña

POST /api/resenas
POST /api/productos/{productoId}/resenas

Requiere encabezado `Authorization: Bearer <token_supabase>`.

Cuerpo de la solicitud (JSON - ResenaRequest):

```json
{
  "idProducto": 1,
  "comentario": "El producto tiene buen rendimiento para estudiar y trabajar.",
  "puntuacion": 5,
  "etiquetas": ["bateria-positiva", "camara-positiva"]
}
```

- `idProducto`: Obligatorio en `/api/resenas` (en `/api/productos/{productoId}/resenas` se extrae de la URL).
- `comentario`: Obligatorio, no vacío, máx. 1000 caracteres.
- `puntuacion`: Obligatoria, entero entre 1 y 5. Si falta o es nula, la API responde `400 Bad Request` con el mensaje «La puntuación es obligatoria.» y no crea la reseña. Antes se asignaba 5 por defecto, lo que inflaba las calificaciones; las reseñas creadas antes de este cambio pueden tener ese 5 artificial y no se distinguen de un 5 elegido.
- `etiquetas`: Opcional (fase 3), claves de etiquetas de experiencia; reglas en §36.3. Si se omite y el usuario ya tenía una reseña activa del producto (el `POST` la actualiza), sus etiquetas no cambian.
- `soloCrear`: Opcional, booleano. Con `true`, si el usuario ya tiene una reseña activa del producto (también en revisión), la API responde `409 Conflict` con «Ya tienes una opinión sobre este producto.» y no la modifica. Si se omite, el `POST` actualiza la existente, como antes. El frontend lo envía siempre y solo lo omite cuando la persona confirma el reemplazo.
- `POST /api/productos/{productoId}/resenas` pasa las etiquetas igual que `POST /api/resenas`. Nota: hoy esa ruta responde `403` a quien no es administrador, porque `SecurityConfig` reserva todo `POST /api/productos/**` a la escritura de catálogo; el frontend usa `POST /api/resenas`.

### 14.3 Actualizar reseña por ID (S2-17)

PUT /api/resenas/{idResena}  
PUT /api/productos/{productoId}/resenas/{idResena}

Permite a un usuario autenticado modificar su propia reseña existente.

**Seguridad y Reglas de Negocio:**
- Requiere encabezado `Authorization: Bearer <token_supabase>`.
- Si la petición es anónima o carece de token válido, devuelve `401 Unauthorized`.
- Si la reseña con `idResena` no existe o está inactiva (`estado = false`), devuelve `404 Not Found`.
- **Validación de producto:** En la ruta anidada `/api/productos/{productoId}/resenas/{idResena}`, se comprueba que la reseña pertenezca al `productoId` indicado en la URL; si no coincide, devuelve `404 Not Found`.
- **Control de autoría:** Solo el autor original de la reseña (`idUsuario`) puede modificarla. Si otro usuario intenta editarla, el servidor devuelve `403 Forbidden` ("No tienes permiso para modificar esta reseña").
- **Fecha de creación inmutable:** La actualización no modifica la fecha original de publicación (`fechaCreacion`).
- **Validación de campos:**
  - `comentario`: Obligatorio, no vacío, máx. 1000 caracteres.
  - `puntuacion`: Opcional, entero entre 1 y 5 (si se omite, se conserva la puntuación previa).
  - `etiquetas`: Opcional (fase 3). Si se omite, no cambian; una lista, incluso vacía, reemplaza el conjunto (§36.3).

**Cuerpo de la solicitud (JSON - ResenaUpdateRequest):**

```json
{
  "comentario": "Comentario modificado con observaciones detalladas.",
  "puntuacion": 5
}
```

**Respuesta exitosa (200 OK - ResenaResponse):**

```json
{
  "idResena": 1,
  "idProducto": 1,
  "nombreProducto": "Galaxy S25",
  "idUsuario": 5,
  "nombreUsuario": "Juan P.",
  "comentario": "Comentario modificado con observaciones detalladas.",
  "puntuacion": 5,
  "fechaCreacion": "2026-11-01T15:30:00",
  "estado": true
}
```

### 14.4 Eliminar reseña (S2-18)

DELETE /api/resenas/{idResena}  
DELETE /api/productos/{productoId}/resenas/{idResena}

Permite eliminar (desactivar de forma lógica) una reseña existente.

**Seguridad y Reglas de Negocio:**
- Requiere encabezado `Authorization: Bearer <token_supabase>`.
- Si la petición es anónima o carece de token válido, devuelve `401 Unauthorized`.
- Si la reseña con `idResena` no existe o ya está inactiva (`estado = false`), devuelve `404 Not Found`.
- **Validación de producto:** En la ruta anidada `/api/productos/{productoId}/resenas/{idResena}`, se comprueba que la reseña pertenezca al `productoId` indicado en la URL; si no coincide, devuelve `404 Not Found`.
- **Control de autoría y moderación:**
  - El autor original de la reseña (`idUsuario`) tiene autorización para eliminarla.
  - Los usuarios con rol `Administrador` pueden eliminar cualquier reseña con fines de moderación.
  - Si otro usuario sin permisos intenta eliminarla, el servidor devuelve `403 Forbidden` ("No tienes permiso para eliminar esta reseña").
- **Eliminación lógica:** Se establece `estado = false` en `public.resena`, de modo que no aparezca en consultas públicas y se preserve la integridad referencial.
- Responde `204 No Content` sin cuerpo en la respuesta.

---

### 14.5 Validación de la propiedad de las reseñas en el backend (S2-19)

El backend aplica el principio de **Zero-Trust** y autorización rigurosa del lado del servidor para garantizar que las operaciones sobre reseñas respeten la autoría legítima:

- **Asociación irrefutable en creación (`POST`):** La identidad del autor (`idUsuario`) se obtiene exclusivamente a partir del token JWT validado de Supabase. El cliente no puede inyectar un autor arbitrario en el cuerpo de la petición.
- **Modificación exclusiva por el autor (`PUT`):** Solo el usuario propietario que creó originalmente la reseña tiene permiso para editarla. Cualquier intento por otro usuario autenticado es rechazado con código `403 Forbidden` (`"No tienes permiso para modificar esta reseña."`).
- **Eliminación por el autor o Administrador (`DELETE`):** La eliminación (lógica con `estado = false`) solo puede ser ejecutada por el autor legítimo de la reseña o por un usuario con rol `Administrador` (para fines de moderación de contenido). Cualquier otro usuario recibe `403 Forbidden` (`"No tienes permiso para eliminar esta reseña."`).
- **Control de estado del usuario:** Cuentas de usuario suspendidas o inactivas (`estado = false`) tienen prohibido registrar, modificar o eliminar reseñas, respondiendo con `403 Forbidden` (`"Usuario inactivo o suspendido."`).
- **Denegación anónima:** Solicitudes sin token Bearer válido reciben de inmediato `401 Unauthorized`.
- **Correspondencia de producto:** En las rutas anidadas `/api/productos/{productoId}/resenas/{idResena}`, el servidor verifica que la reseña pertenezca efectivamente al producto indicado en la URL, respondiendo `404 Not Found` en caso de discrepancia.

---

# 15. Valoraciones

> **Nota:** La puntuación de productos utiliza una escala de 1 a 5 y está integrada directamente en cada **Reseña**. Por tanto, la calificación y el comentario forman una sola entidad y no se gestionan mediante endpoints independientes de valoraciones.

---

La plataforma permitirá comparar productos.

La comparación podrá realizarse consultando varios productos.

Ejemplo:

GET /api/comparador?producto1=1&producto2=2

La respuesta podría contener información como:

{
  "productos": [
    {
      "id": 1,
      "nombre": "Producto A",
      "marca": "Marca A"
    },
    {
      "id": 2,
      "nombre": "Producto B",
      "marca": "Marca B"
    }
  ]
}

La estructura definitiva dependerá de las características que se definan para cada categoría de producto.

La comparación no requiere necesariamente una tabla COMPARACION en la base de datos, ya que puede generarse mediante consultas sobre los productos.

## 18. Establecimientos

TecnoReview también contempla información sobre establecimientos relacionados con productos tecnológicos.

### 18.1 Consultar establecimientos

`GET /api/establecimientos`

- **Acceso:** público, sin JWT.
- **Respuesta `200 OK`:** arreglo de `EstablecimientoResponse` con los establecimientos activos, ordenados por nombre.
- No incluye establecimientos inactivos.

### 18.2 Consultar un establecimiento

`GET /api/establecimientos/{id}`

- **Acceso:** público, sin JWT.
- **`200 OK`:** `EstablecimientoResponse` si el establecimiento está activo.
- **`404 Not Found`:** si no existe o está inactivo.

### 18.3 Crear establecimiento

`POST /api/establecimientos`

- **Acceso:** JWT válido con rol `Administrador` activo.
- **Cuerpo (`EstablecimientoUpdateRequest`):**

```json
{
  "nombre": "Tienda Tecnológica",
  "direccion": "Carrera 10 # 20-30",
  "telefono": "3001234567",
  "correo": "tienda@ejemplo.com",
  "descripcion": "Tienda de tecnología",
  "latitud": 4.08,
  "longitud": -76.19
}
```

- `nombre` es obligatorio y admite hasta 150 caracteres.
- `direccion` admite hasta 255 caracteres; `telefono`, hasta 30.
- `correo` debe tener formato válido y hasta 150 caracteres.
- `latitud` debe estar entre -90 y 90; `longitud`, entre -180 y 180.
- El establecimiento se crea activo (`estado = true`).
- **`201 Created`:** `EstablecimientoResponse` del recurso creado.
- **`400 Bad Request`:** errores de validación.
- **`401 Unauthorized` / `403 Forbidden`:** token ausente o cuenta sin rol Administrador activo.
- Las asignaciones de representantes se gestionan con los endpoints administrativos existentes.

### 18.4 Actualizar establecimiento

`PUT /api/establecimientos/{id}`

- **Acceso:** JWT válido con rol `Administrador` activo.
- Usa el mismo cuerpo y validaciones que la creación.
- No modifica `estado` ni las asignaciones de representantes.
- **`200 OK`:** `EstablecimientoResponse` actualizado.
- **`404 Not Found`:** establecimiento inexistente.
- **`401 Unauthorized` / `403 Forbidden`:** token ausente o cuenta sin rol Administrador activo.

### 18.5 Eliminar establecimiento

`DELETE /api/establecimientos/{id}`

- **Acceso:** JWT válido con rol `Administrador` activo.
- La eliminación es lógica: marca `estado = false` y conserva el registro y las asignaciones históricas.
- **`204 No Content`:** establecimiento desactivado.
- **`409 Conflict`:** el establecimiento ya está inactivo.
- **`404 Not Found`:** establecimiento inexistente.
- **`401 Unauthorized` / `403 Forbidden`:** token ausente o cuenta sin rol Administrador activo.

### 18.6 Verificar o retirar la verificación de un establecimiento (TEC-151)

`PUT /api/admin/establecimientos/{id}/verificacion`

- **Acceso:** JWT válido con rol `Administrador` activo.
- **Cuerpo:** `{ "verificado": true }` (obligatorio, booleano).
- Actualiza `establecimiento.verificado`. Desde la Fase 3, el detalle del producto muestra el sello «Verificada» solo cuando vale `true`.
- Para marketplaces, ver el criterio en `docs/carga-ofertas.md`: por ahora no se marca ningún sitio como verificado.
- **`200 OK`:** `EstablecimientoResponse` actualizado.
- **`400 Bad Request`:** falta `verificado`.
- **`404 Not Found`:** establecimiento inexistente.
- **`401 Unauthorized` / `403 Forbidden`:** token ausente o cuenta sin rol Administrador activo.

### Respuesta de establecimiento

```json
{
  "idEstablecimiento": 1,
  "nombre": "Tienda Tecnológica",
  "direccion": "Carrera 10 # 20-30",
  "telefono": "3001234567",
  "correo": "tienda@ejemplo.com",
  "descripcion": "Tienda de tecnología",
  "latitud": 4.08,
  "longitud": -76.19,
  "estado": true
}
```

**Nota:** las rutas `/api/representante/establecimientos` siguen siendo el mecanismo para que una cuenta con rol Representante consulte y actualice únicamente sus establecimientos asignados. El Administrador conserva alcance global en esas rutas.

 1. Productos y establecimientos

Un producto puede estar disponible en diferentes establecimientos.

Por esta razón, el modelo contempla una relación:

PRODUCTO
    N
    │
    │
    N
ESTABLECIMIENTO

La relación se implementa mediante:

PRODUCTO_ESTABLECIMIENTO

La API podrá incorporar endpoints específicos para administrar esta relación cuando sea necesario.

 1. Google Maps

La plataforma utilizará Google Maps para mostrar la ubicación de los establecimientos.

La integración de Google Maps se realizará principalmente desde el frontend.

Flujo conceptual:

Establecimiento
      ↓
Dirección / coordenadas
      ↓
Next.js
      ↓
Google Maps
      ↓
Mapa mostrado al usuario

La API puede proporcionar al frontend los datos necesarios del establecimiento.

Ejemplo:

{
  "id": 1,
  "nombre": "Tienda Tecnológica",
  "direccion": "Carrera XX # XX-XX",
  "latitud": 4.08,
  "longitud": -76.19
}

Las coordenadas y campos definitivos dependerán de la implementación seleccionada.

 1. Códigos de respuesta HTTP

La API utilizará códigos HTTP para indicar el resultado de las operaciones.

Código Significado
200 Solicitud exitosa
201 Recurso creado
204 Operación exitosa sin contenido
400 Solicitud incorrecta
401 No autenticado
403 Sin permisos
404 Recurso no encontrado
409 Conflicto
500 Error interno del servidor
22. Ejemplo de respuesta exitosa

Una consulta:

GET /api/productos/1

Podría devolver:

200 OK

Con:

{
  "id": 1,
  "nombre": "Laptop Lenovo IdeaPad",
  "descripcion": "Computador portátil",
  "marca": {
    "id": 1,
    "nombre": "Lenovo"
  },
  "categoria": {
    "id": 1,
    "nombre": "Portátiles"
  }
}
23. Ejemplo de error

Si el producto no existe:

GET /api/productos/999

La API podría responder:

404 Not Found

Con un mensaje:

{
  "mensaje": "Producto no encontrado"
}

La estructura definitiva de los errores deberá mantenerse uniforme en toda la API.

 1. Validación

El backend debe validar los datos recibidos antes de realizar operaciones.

Ejemplos:

Producto
Nombre obligatorio
Categoría válida
Marca válida
Usuario
Correo obligatorio
Correo con formato válido
Contraseña obligatoria
Reseña
Producto existente
Usuario autenticado
Contenido válido
Valoración
Producto existente
Usuario autenticado
Valor dentro de la escala definida
25. Seguridad

La API debe considerar mecanismos de autenticación y autorización.

Las operaciones protegidas deberán comprobar la identidad y permisos del usuario.

Se debe evitar:

Contraseñas almacenadas en texto plano.
Claves API dentro del código fuente.
Credenciales dentro de GitHub.
Acceso no autorizado a endpoints administrativos.
Validaciones únicamente en el frontend.

Las credenciales y variables sensibles deberán manejarse mediante variables de entorno.

 1. Variables de entorno

El backend podrá utilizar variables de entorno para información sensible.

Ejemplo:

DATABASE_URL=
DATABASE_USERNAME=
DATABASE_PASSWORD=

El frontend podrá utilizar:

NEXT_PUBLIC_API_URL=

Las variables reales no deben almacenarse directamente en el repositorio.

 1. Integración con el frontend

Next.js consumirá la API mediante solicitudes HTTP.

Ejemplo conceptual:

const response = await fetch(
  `${process.env.NEXT_PUBLIC_API_URL}/api/productos`
);

const productos = await response.json();

Se recomienda centralizar las llamadas a la API mediante servicios.

Por ejemplo:

frontend/
└── services/
    └── api/
        ├── productos.ts
        ├── usuarios.ts
        ├── resenas.ts
        └── establecimientos.ts

Esto evita tener solicitudes HTTP dispersas por todos los componentes.

 1. Organización propuesta del backend

La estructura del backend puede organizarse de la siguiente manera:

backend/
└── src/
    └── main/
        └── java/
            └── ...
                ├── controller/
                ├── service/
                ├── repository/
                ├── entity/
                ├── dto/
                ├── exception/
                └── config/
controller

Endpoints REST.

service

Reglas de negocio.

repository

Acceso a datos.

entity

Entidades de persistencia.

dto

Objetos utilizados para recibir y devolver información.

exception

Manejo de errores.

config

Configuraciones del backend.

 1. Pruebas de la API

Los endpoints deberán probarse antes de integrarse completamente con el frontend.

Las pruebas podrán realizarse mediante herramientas como:

Postman.
Insomnia.
Herramientas de desarrollo del navegador.
Pruebas automatizadas del backend.

Para cada endpoint se debe comprobar:

Entrada válida
Entrada inválida
Respuesta exitosa
Respuesta de error
Autorización
Persistencia
31. Documentación de endpoints

Cada endpoint implementado debe documentarse con:

Método HTTP.
URL.
Descripción.
Parámetros.
Headers necesarios.
Cuerpo de la solicitud.
Respuesta exitosa.
Posibles errores.
Requisitos de autenticación.
Rol requerido cuando corresponda.

Ejemplo:

GET /api/productos/{id}

Descripción:
Consulta un producto específico.

Parámetro:
id → identificador del producto.

Respuesta:
200 OK → producto encontrado.
404 Not Found → producto inexistente.

Acceso:
Público.
32. Relación con los requisitos

La API permite implementar principalmente los siguientes requisitos:

Requisito Funcionalidad API
RF-01 Registro
RF-02 Login
RF-03 Usuarios y roles
RF-04 Consulta de productos
RF-05 CRUD de productos
RF-06 CRUD de categorías
RF-07 CRUD de marcas
RF-08 Búsqueda
RF-09 Reseñas
RF-10 Valoraciones
RF-11 Opiniones positivas/negativas
RF-12 Comparación
RF-13 Establecimientos
RF-14 Datos para ubicación
RF-15 Comunicación REST
RF-16 Persistencia
33. Relación con las historias de usuario

La API servirá como soporte técnico para historias como:

HU-01 → Registro
HU-02 → Inicio de sesión
HU-03 → Consultar productos
HU-04 → Buscar productos
HU-05 → Filtrar por categoría
HU-06 → Consultar marca
HU-07 → Detalle del producto
HU-08 → Registrar reseña
HU-09 → Valorar producto
HU-10 → Aspectos positivos y negativos
HU-11 → Comparar productos
HU-12 → Consultar establecimientos
HU-13 → Consultar ubicación
HU-14 → Administrar productos
HU-15 → Administrar categorías
HU-16 → Administrar marcas
HU-17 → Administrar establecimientos

 1. Estado de implementación

Los siguientes elementos se consideran inicialmente planificados:

 [x] Configuración de Spring Boot.
 [x] Conexión con PostgreSQL/Supabase.
 [x] Entidades. (las 9 de modelo-datos.md)
 [x] Repositories. (las 9)
 [x] Services. (Categoria, Marca, Producto — faltan Resena, Valoracion, Establecimiento, Usuario)
 [x] Controllers. (Categoria, Marca, Producto)
 [x] DTOs. (Categoria, Marca, Producto)
 [x] Validaciones. (Categoria, Marca, Producto)
 [x] Manejo de excepciones. (GlobalExceptionHandler general para toda la API)
 [ ] Autenticación.
 [ ] Autorización por roles.
 [x] Endpoints de productos.
 [x] Endpoints de categorías.
 [x] Endpoints de marcas.
 [ ] Endpoints de usuarios.
 [x] Endpoints de reseñas (con puntuación integrada de 1 a 5, S2-17, S2-18 y validación de propiedad S2-19).
 [x] Valoraciones (unificadas en reseñas mediante el campo puntuacion).
 [ ] Endpoint de comparación.
 [ ] Endpoints de establecimientos.
 [ ] Pruebas de API.
 [ ] Integración con Next.js.
 [ ] Documentación definitiva.

 1. Consideraciones de diseño

La API debe mantener una estructura consistente.

Se recomienda:

Utilizar nombres claros.
Mantener convenciones REST.
Evitar lógica de negocio en los controllers.
Utilizar DTOs cuando sea necesario.
Validar los datos en el backend.
Controlar los permisos desde el backend.
Mantener respuestas consistentes.
Manejar errores de forma uniforme.
No exponer información sensible.
Mantener separada la configuración de las credenciales.
Documentar cambios importantes.
36. Definición de terminado de un endpoint

Un endpoint se considera terminado cuando:

 Está implementado.
 Tiene ruta definida.
 Utiliza el método HTTP correspondiente.
 Tiene validaciones.
 Tiene manejo de errores.
 Respeta los permisos establecidos.
 Se conecta correctamente con la base de datos cuando corresponde.
 Fue probado.
 La respuesta tiene una estructura clara.
 Está documentado.
 Fue integrado mediante Git/GitHub.
37. Estado del documento

Versión: 1.0
Estado: Borrador
Última actualización: Pendiente
Responsable: Equipo de desarrollo TecnoReview


---

# 26. Contrato objetivo de moderación de reportes

## Estados y transiciones

Los reportes de reseñas utilizan los estados `PENDIENTE`, `EN_REVISION`, `PROCEDENTE`, `NO_PROCEDENTE`, `ESCALADO` y `CERRADO`.

- Un reporte nuevo inicia en `PENDIENTE`.
- Un moderador o administrador autorizado y sin conflicto puede iniciar la revisión.
- Desde `EN_REVISION`, el caso puede resolverse como `PROCEDENTE` o `NO_PROCEDENTE`, o pasar a `ESCALADO`.
- Un caso `ESCALADO` solo puede ser resuelto por un administrador autorizado sin conflicto de interés.
- `PROCEDENTE` se cierra automáticamente solo después de registrar la decisión y aplicar correctamente la acción correctiva.
- `NO_PROCEDENTE` se cierra automáticamente después de guardar la justificación.
- Si la acción correctiva falla, el reporte no se cierra; se conserva para corrección y se registra el error.
- El cierre conserva el reporte y todo su historial.

## Autorización y auditoría

Toda transición se valida en backend. Un usuario sin capacidad de moderación recibe `403 Forbidden` y no altera el reporte. Los intentos denegados se auditan sin guardar contraseñas, tokens ni secretos. El conflicto de interés bloquea la intervención del moderador y provoca el escalamiento; si no hay administrador disponible sin conflicto, el caso permanece escalado hasta que se asigne uno.

## Endpoints

El backend actual documenta e implementa el registro de reportes en `POST /api/resenas/{idResena}/reportes` y la consulta de los reportes propios en `GET /api/reportes/mis-reportes`. La API de asignación, revisión, transición de estados, resolución, escalamiento y consulta administrativa todavía debe definirse y construirse para cumplir el flujo objetivo. No se deben presentar esos endpoints administrativos como existentes hasta que se implementen y prueben.

**Estado de implementación:** el flujo anterior es el contrato funcional aprobado, no una afirmación de que el ciclo completo de moderación esté disponible actualmente. El enum y las operaciones actuales del backend representan una versión parcial y deben alinearse en una fase posterior.

En concreto, el enum Java actual usa `PENDIENTE`, `EN_REVISION`, `ACEPTADO` y `RECHAZADO`; los scripts SQL históricos 006/007 usan esos mismos estados. No equivalen a `PROCEDENTE`, `NO_PROCEDENTE`, `ESCALADO` y `CERRADO` del contrato aprobado. La API actual solo expone registro y consulta de reportes propios; no implementa aún las transiciones ni la resolución administrativa. Esta brecha queda identificada para la fase de implementación.

---

# 27. Endpoint para reportar reseñas (S2-39)

Permite a los usuarios autenticados reportar una reseña que consideren inapropiada, fraudulenta o fuera de lugar. La identidad del reportante se extrae exclusivamente del JWT de Supabase (Zero-Trust); cualquier campo `idUsuario` o `estado` enviado en el cuerpo es ignorado por el backend.

- **Método y ruta canónica:** `POST /api/resenas/{idResena}/reportes`
- **Rutas aliases:**
  - `POST /api/reportes/resenas/{idResena}`
  - `POST /api/reportes` (con `idResena` en el cuerpo JSON)
- **Autenticación:** Requerida (`Bearer <token_jwt>`). Solo usuarios autenticados activos pueden reportar.

### Reglas de negocio (Migración 006):
1. **Autenticación obligatoria:** Usuarios anónimos reciben `401 Unauthorized`.
2. **Prohibición de autorreporte:** Un usuario no puede reportar sus propias reseñas (`403 Forbidden: "No puedes reportar tu propia reseña."`).
3. **Unicidad de reporte:** Un usuario solo puede reportar una vez una misma reseña (`409 Conflict: "Ya has reportado esta reseña previamente."`).
4. **Reseña activa requerida:** No se pueden reportar reseñas inexistentes o eliminadas lógicamente (`404 Not Found`).
5. **Motivos válidos:** `spam`, `lenguaje-ofensivo`, `falso`, `otro`. Cualquier otro valor devuelve `400 Bad Request`.
6. **Descripción condicional:** Si el motivo es `otro`, el campo `descripcion` es obligatorio y no puede consistir únicamente en espacios en blanco (`400 Bad Request`). En los demás motivos, es opcional.
7. **Estado inicial:** Todo reporte creado inicia estrictamente con `estado = PENDIENTE`.
8. **Inmutabilidad:** Los campos `id_resena` e `id_usuario` son inmutables una vez persistidos.

### Cuerpo de la solicitud (Payload):
```json
{
  "idResena": 15,
  "motivo": "spam",
  "descripcion": "Enlaces a tiendas externas sospechosas"
}
```
*(Nota: `idResena` es obligatorio al consumir `POST /api/reportes`; es opcional u omitible al consumir `POST /api/resenas/{idResena}/reportes` o su alias `POST /api/reportes/resenas/{idResena}`).*

### Respuestas:
- `201 Created`:
  ```json
  {
    "idReporte": 42,
    "idResena": 15,
    "motivo": "spam",
    "descripcion": "Enlaces a tiendas externas sospechosas",
    "estado": "PENDIENTE",
    "fechaCreacion": "2026-11-11T01:25:00"
  }
  ```
- `400 Bad Request`: Motivo inválido, motivo 'otro' sin descripción requerida, o ausencia de `idResena` al consumir `POST /api/reportes`.
- `401 Unauthorized`: Token JWT ausente o inválido.
- `403 Forbidden`: Intento de autoreporte o usuario suspendido.
- `404 Not Found`: Reseña inexistente o eliminada lógicamente por su autor.
- `409 Conflict`: El usuario ya reportó previamente la reseña especificada.


---

# 27. Endpoint para reportar reseñas (S2-39)

Permite a los usuarios autenticados reportar una reseña que consideren inapropiada, fraudulenta o fuera de lugar. La identidad del reportante se extrae exclusivamente del JWT de Supabase (Zero-Trust); cualquier campo `idUsuario` o `estado` enviado en el cuerpo es ignorado por el backend.

- **Método y ruta canónica:** `POST /api/resenas/{idResena}/reportes`
- **Rutas aliases:**
  - `POST /api/reportes/resenas/{idResena}`
  - `POST /api/reportes` (con `idResena` en el cuerpo JSON)
- **Autenticación:** Requerida (`Bearer <token_jwt>`). Solo usuarios autenticados activos pueden reportar.

### Reglas de negocio (Migración 006):
1. **Autenticación obligatoria:** Usuarios anónimos reciben `401 Unauthorized`.
2. **Prohibición de autorreporte:** Un usuario no puede reportar sus propias reseñas (`403 Forbidden: "No puedes reportar tu propia reseña."`).
3. **Unicidad de reporte:** Un usuario solo puede reportar una vez una misma reseña (`409 Conflict: "Ya has reportado esta reseña previamente."`).
4. **Reseña activa requerida:** No se pueden reportar reseñas inexistentes o eliminadas lógicamente (`404 Not Found`).
5. **Motivos válidos:** `spam`, `lenguaje-ofensivo`, `falso`, `otro`. Cualquier otro valor devuelve `400 Bad Request`.
6. **Descripción condicional:** Si el motivo es `otro`, el campo `descripcion` es obligatorio y no puede consistir únicamente en espacios en blanco (`400 Bad Request`). En los demás motivos, es opcional.
7. **Estado inicial:** Todo reporte creado inicia estrictamente con `estado = PENDIENTE`.
8. **Inmutabilidad:** Los campos `id_resena` e `id_usuario` son inmutables una vez persistidos.

### Cuerpo de la solicitud (Payload):
```json
{
  "idResena": 15,
  "motivo": "spam",
  "descripcion": "Enlaces a tiendas externas sospechosas"
}
```
*(Nota: `idResena` es obligatorio al consumir `POST /api/reportes`; es opcional u omitible al consumir `POST /api/resenas/{idResena}/reportes`).*

### Respuestas:
- `201 Created`:
  ```json
  {
    "idReporte": 42,
    "idResena": 15,
    "motivo": "spam",
    "descripcion": "Enlaces a tiendas externas sospechosas",
    "estado": "PENDIENTE",
    "fechaCreacion": "2026-11-11T01:25:00"
  }
  ```
- `400 Bad Request`: Motivo inválido, o motivo 'otro' sin descripción requerida.
- `401 Unauthorized`: Token JWT ausente o inválido.
- `403 Forbidden`: Intento de autoreporte o usuario suspendido.
- `404 Not Found`: Reseña inexistente o eliminada lógicamente por su autor.
- `409 Conflict`: El usuario ya reportó previamente la reseña especificada.

---

# Endpoints administrativos de asignaciones (Fase 1)

Todas las rutas de esta sección requieren un JWT de Supabase válido y una asignación activa del rol `Administrador`. El backend identifica al actor mediante el claim `sub`; el cliente no puede indicar quién realiza la operación.

## Asignar o reactivar un rol

`POST /api/admin/usuarios/{usuarioId}/roles/{rolId}`

Cuerpo opcional:

```json
{ "motivo": "Asignación autorizada" }
```

- Respuesta: `201 Created`.
- Rechaza usuarios inactivos, roles inexistentes y asignaciones que ya estén activas.
- Si la pareja usuario/rol existe revocada, la reactiva y registra el evento `REACTIVADO`.

## Revocar un rol

`DELETE /api/admin/usuarios/{usuarioId}/roles/{rolId}`

Cuerpo opcional: `{"motivo":"Cambio de responsabilidades"}`.

- Respuesta: `204 No Content`.
- Registra fecha, actor y motivo tanto en la asignación como en auditoría.
- No permite revocar el último rol activo de Administrador.

## Asignar o reactivar representante

`POST /api/admin/usuarios/{usuarioId}/establecimientos/{establecimientoId}/representacion`

Cuerpo opcional:

```json
{ "motivo": "Representante autorizado" }
```

- Respuesta: `201 Created`.
- Rechaza usuarios o establecimientos inactivos y asignaciones ya activas.
- Reactiva una relación previamente revocada y registra el evento.

## Revocar representante

`DELETE /api/admin/usuarios/{usuarioId}/establecimientos/{establecimientoId}/representacion`

Cuerpo opcional: `{"motivo":"Fin de representación"}`.

- Respuesta: `204 No Content`.
- Registra fecha, actor y motivo; no elimina la relación ni los eventos anteriores.

## Códigos de respuesta

- `401 Unauthorized`: token ausente o inválido.
- `403 Forbidden`: cuenta autenticada sin rol Administrador activo.
- `404 Not Found`: usuario, rol, establecimiento o asignación inexistente.
- `409 Conflict`: operación duplicada, recurso inactivo o intento de retirar el último administrador.
- `201 Created` / `204 No Content`: operación exitosa.

**Migraciones:** `008_multirole_y_representantes.sql` y `009_auditoria_asignaciones.sql` ya fueron aplicadas y validadas por el equipo según `usuarios-y-roles.md`. No deben volver a ejecutarse.

---

# Consultas administrativas de apoyo (Fase 1)

Estas consultas son de solo lectura y permiten localizar cuentas y conocer el catálogo de roles antes de usar los endpoints de asignación. Todas requieren un JWT de Supabase válido y una asignación activa del rol `Administrador`.

## Listar o buscar usuarios

`GET /api/admin/usuarios`

- **Parámetro opcional:** `correo`. Si se envía, filtra por coincidencia parcial sin distinguir mayúsculas.
- **Respuesta `200 OK`:** arreglo de `UsuarioAdminResponse`, ordenado por nombre:

```json
[
  {
    "idUsuario": 12,
    "nombre": "María López",
    "correo": "maria@ejemplo.com",
    "rol": "Usuario registrado",
    "activo": true,
    "fechaRegistro": "2026-11-13T10:15:00",
    "roles": ["Usuario registrado"]
  }
]
```

- `roles` contiene únicamente las asignaciones activas, ordenadas alfabéticamente.
- `rol` conserva el rol principal por compatibilidad y toma el primer elemento de `roles`; si no hay roles activos, vale `"Sin roles activos"`.
- No expone contraseña, `password` ni `supabaseUid`.
- **`401 Unauthorized` / `403 Forbidden`:** token ausente o cuenta sin rol Administrador activo.

## Listar roles

`GET /api/admin/roles`

- **Respuesta `200 OK`:** arreglo de `RolResponse`, ordenado por nombre:

```json
[
  { "idRol": 1, "nombre": "Administrador", "descripcion": "Administración global" },
  { "idRol": 2, "nombre": "Usuario registrado", "descripcion": "Participación en la comunidad" }
]
```

- **`401 Unauthorized` / `403 Forbidden`:** token ausente o cuenta sin rol Administrador activo.

**Pendiente para una iteración posterior:** los endpoints para listar asignaciones activas por usuario o establecimiento y para leer el historial de auditoría. Esta iteración no los implementa.

---

# 28. Moderación de reseñas y consulta de reportes (S2-42)

Esta sección describe los endpoints del módulo de moderación para listar reseñas pendientes y reportadas, así como la consulta plana de reportes de moderación.

## 28.1 Listar reseñas reportadas

Permite a moderadores y administradores activos consultar la cola de reseñas que han acumulado reportes, ordenadas prioritariamente por cantidad de reportes pendientes y, en empate, por total de reportes.

- **Método y ruta:** `GET /api/moderacion/resenas/reportadas`
- **Autenticación:** Requerida (`Bearer <token_jwt>`). Solo accesible para usuarios activos con rol `Moderador` o `Administrador` en la tabla multirrol `usuario_rol`.
- **Parámetros de consulta (Query Params):**
  - `estado` (opcional, `EstadoReporte`): Criterio de selección de reseñas. Filtra la cola para incluir únicamente reseñas que posean al menos un reporte en el estado especificado (`PENDIENTE`, `EN_REVISION`, `ACEPTADO`, `RECHAZADO`), sin falsear las métricas globales de la reseña.
  - `oculta` (opcional, `Boolean`): Filtra por `ocultaPorReportes` (`true` o `false`).
  - `idProducto` (opcional, `Long`): Filtra reseñas asociadas al producto especificado.
- **Criterio de ordenamiento determinista:**
  Las reseñas se ordenan priorizando: 1) Mayor cantidad de reportes pendientes (`reportesPendientes` DESC); 2) En empate, mayor cantidad de reportes totales (`totalReportes` DESC); 3) En persistencia de empate, desempate determinista por identificador de reseña (`idResena` DESC).
- **Semántica de campos en la respuesta:**
  - `totalReportes`: Cantidad total de reportes asociados a la reseña, independientemente del filtro aplicado.
  - `reportesPendientes`: Cantidad real de reportes en estado `PENDIENTE` asociados a la reseña.
  - `reportes`: Historial completo de reportes asociados a la reseña, proporcionando el contexto íntegro de moderación para la toma de decisiones.
- **Códigos de respuesta:**
  - `200 OK`: Lista JSON con objetos `ResenaReportadaResponse`:
    ```json
    [
      {
        "idResena": 1,
        "idProducto": 10,
        "nombreProducto": "Smartphone Pro",
        "idAutor": 5,
        "nombreAutor": "Usuario Autor",
        "comentario": "Texto de la reseña reportada...",
        "puntuacion": 1,
        "fechaCreacion": "2026-11-10T20:00:00",
        "estado": true,
        "ocultaPorReportes": false,
        "totalReportes": 2,
        "reportesPendientes": 2,
        "reportes": [
          {
            "idReporte": 101,
            "idUsuarioReportante": 8,
            "nombreReportante": "Usuario Reportante",
            "motivo": "spam",
            "descripcion": "Publicidad encubierta",
            "estado": "PENDIENTE",
            "fechaCreacion": "2026-11-10T21:00:00"
          }
        ]
      }
    ]
    ```
  - `401 Unauthorized`: Token ausente o inválido.
  - `403 Forbidden`: Usuario inactivo, suspendido o sin rol activo de `Moderador` o `Administrador` (por ejemplo, `Usuario registrado`, `Representante de establecimiento` o rol revocado).

## 28.2 Listar reseñas con reportes pendientes (atajo)

- **Método y ruta:** `GET /api/moderacion/resenas/pendientes`
- **Autenticación:** Requerida (`Bearer <token_jwt>`). Solo accesible para `Moderador` o `Administrador` activos.
- **Parámetros:** `oculta` (opcional), `idProducto` (opcional).
- **Comportamiento:** Retorna las reseñas con al menos un reporte en estado `PENDIENTE`.

## 28.3 Consulta plana de reportes de moderación

- **Método y ruta:** `GET /api/moderacion/reportes`
- **Autenticación:** Requerida (`Bearer <token_jwt>`). Solo accesible para `Moderador` o `Administrador` activos.
- **Parámetros:** `estado` (opcional, `EstadoReporte`, valor por defecto: `PENDIENTE`). Si no se envía el parámetro, conserva la compatibilidad con la bandeja de moderación base de Fase 2 filtrando por reportes pendientes.
- **Respuesta `200 OK`:** Lista de `ReporteResenaResponse` (`idReporte`, `idResena`, `motivo`, `descripcion`, `estado`, `fechaCreacion`).


---

# 29. Acciones operativas de moderación de reseñas (S2-43)

Esta sección describe las acciones operativas de moderación sobre reseñas y reportes: **Ocultar**, **Publicar** y **Rechazar**.
Todos los endpoints operan exclusivamente bajo la raíz `/api/moderacion/**`.

**Reglas de autorización:**
- Accesibles para usuarios con cuenta activa y asignación activa de rol `Moderador` o `Administrador` en la tabla multirrol `usuario_rol`.
- Denegadas (`403 Forbidden`) para `Usuario registrado`, `Representante de establecimiento` y usuarios inactivos o suspendidos.
- Prohibición estricta de conflicto de interés: un moderador o administrador no puede moderar sus propias reseñas ni resolver reportes propios (`403 Forbidden`).
- Máquina de estados estricta (Migraciones 007, 010 y 011): un reporte debe encontrarse en estado `EN_REVISION` para ser resuelto (`RECHAZADO` o `ACEPTADO`). Los reportes en estado `PENDIENTE` no pueden ser rechazados directamente (`409 Conflict`).
- Independencia de flags: las acciones manuales operan exclusivamente sobre `ocultaPorModeracion`. El ocultamiento automático por reportes (`ocultaPorReportes`) y el borrado lógico del autor permanecen independientes.

## 29.1 Ocultar reseña
Establece `ocultaPorModeracion = true`, `moderadaPor = actor`, `fechaModeracion = ahora` y `motivoModeracion = motivo`. Registra de manera transaccional un evento de auditoría inmutable en `resena_moderacion_auditoria` (`accion = 'OCULTAR'`).

- **Métodos y ruta:** `PUT /api/moderacion/resenas/{idResena}/ocultar` (alias: `POST /api/moderacion/resenas/{idResena}/ocultar`)
- **Autenticación:** Requerida (`Bearer <token_jwt>`). `Moderador` o `Administrador` activo.
- **Cuerpo (opcional):**
  ```json
  {
    "motivo": "Contenido ofensivo verificado por moderación"
  }
  ```
- **Códigos de respuesta:**
  - `200 OK`: Retorna `ResenaReportadaResponse` con `ocultaPorModeracion: true`.
  - `400 Bad Request`: Identificador inválido o motivo mayor a 2000 caracteres.
  - `401 Unauthorized`: Token ausente o inválido.
  - `403 Forbidden`: Sin rol activo de moderación, cuenta suspendida o intento de automoderación.
  - `404 Not Found`: Reseña inexistente.
  - `409 Conflict`: Reseña ya oculta manualmente o reseña eliminada previamente por su autor.

## 29.2 Publicar reseña (restaurar visibilidad manual)
Restaura la visibilidad manual (`ocultaPorModeracion = false`, `moderadaPor = null`, `fechaModeracion = null`, `motivoModeracion = null`). Registra transaccionalmente un evento en `resena_moderacion_auditoria` (`accion = 'RESTAURAR'`). No altera `ocultaPorReportes`.

- **Métodos y ruta:** `PUT /api/moderacion/resenas/{idResena}/publicar` (alias: `POST /api/moderacion/resenas/{idResena}/publicar`)
- **Autenticación:** Requerida (`Bearer <token_jwt>`). `Moderador` o `Administrador` activo.
- **Cuerpo (opcional):**
  ```json
  {
    "motivo": "Reseña verificada y legítima tras revisión"
  }
  ```
- **Códigos de respuesta:**
  - `200 OK`: Retorna `ResenaReportadaResponse` con `ocultaPorModeracion: false`.
  - `401 Unauthorized`: Token ausente o inválido.
  - `403 Forbidden`: Sin permisos de moderación, cuenta suspendida o automoderación.
  - `404 Not Found`: Reseña inexistente.
  - `409 Conflict`: La reseña no estaba oculta manualmente, o fue eliminada por su autor impidiendo su republicación.

## 29.3 Rechazar reporte individual
Actualiza el estado de un reporte específico en `EN_REVISION` a `RECHAZADO`. Registra transaccionalmente la decisión en `reporte_resena_decision_auditoria`. Recalcula los reportes activos no rechazados de la reseña: si bajan de 3, restablece automáticamente `ocultaPorReportes = false`.

- **Métodos y ruta:** `PUT /api/moderacion/reportes/{idReporte}/rechazar` (alias: `POST /api/moderacion/reportes/{idReporte}/rechazar`)
- **Autenticación:** Requerida (`Bearer <token_jwt>`). `Moderador` responsable o `Administrador` activo.
- **Cuerpo (opcional):**
  ```json
  {
    "motivo": "Reporte infundado tras verificar el producto"
  }
  ```
- **Códigos de respuesta:**
  - `200 OK`: Retorna `ReporteResenaResponse` con `estado: "RECHAZADO"`.
  - `401 Unauthorized`: Token ausente o inválido.
  - `403 Forbidden`: Moderador no responsable asignado, cuenta suspendida o conflicto de interés (actor reportante o autor).
  - `404 Not Found`: Reporte inexistente.
  - `409 Conflict`: Reporte en estado `PENDIENTE` (debe pasar a `EN_REVISION` primero) o reporte ya finalizado.

## 29.4 Rechazar reportes de una reseña en lote
Marca los reportes en estado `EN_REVISION` de una reseña como `RECHAZADO`, registrando su evento de decisión individual para cada reporte en `reporte_resena_decision_auditoria`. Si los reportes no rechazados quedan por debajo del umbral de 3 y la reseña sigue activa, restablece `ocultaPorReportes = false`.

- **Métodos y rutas:** `PUT /api/moderacion/resenas/{idResena}/rechazar-reportes` (alias: `/rechazar`)
- **Autenticación:** Requerida (`Bearer <token_jwt>`). `Moderador` o `Administrador` activo.
- **Códigos de respuesta:**
  - `200 OK`: Retorna `ResenaReportadaResponse` actualizado con los reportes en `RECHAZADO`.
  - `401 Unauthorized`: Token ausente o inválido.
  - `403 Forbidden`: Sin permisos de moderación, cuenta suspendida o autor de la reseña.
  - `404 Not Found`: Reseña inexistente.
  - `409 Conflict`: Si existen reportes todavía en estado `PENDIENTE` que requieren revisión previa.

# 30. Revisión de reseñas retenidas por el filtro automático (Fase 1, migración 020)

La moderación de reseñas es híbrida y determinista. `AnalizadorContenido` detecta señales y `ResenaModerationService` aplica la decisión: NINGUNO/BAJO se publican automáticamente; MEDIO pasa por una segunda validación contextual; ALTO queda pendiente de revisión humana; CRITICO se contiene y prioriza cuando hay contexto explícito de dato de contacto personal. Los teléfonos se retienen siempre: si no hay contexto personal explícito se clasifican como ALTO. Una reseña pendiente no es pública ni cuenta en promedios o rankings hasta que se apruebe. Esta cola es distinta de la de reportes: ningún usuario reportó estas reseñas.

**Estados de `estadoModeracion`:** `PUBLICADA`, `PENDIENTE` y `RECHAZADA`.

**Reglas:**
- Las rutas están bajo `/api/moderacion/**`: requieren cuenta activa y rol activo `Moderador` o `Administrador`.
- Un moderador no puede revisar su propia reseña (`403`).
- Cada decisión registra primero un evento `APROBAR` o `RECHAZAR` en `resena_moderacion_auditoria` (moderador, motivo y fecha) y después cambia el estado, en la misma transacción. La migración 020 lo exige en PostgreSQL.
- Crear, editar o reenviar vuelve a ejecutar la política híbrida. Las ediciones de una reseña ya `PENDIENTE` o `RECHAZADA` vuelven a evaluarse, pero permanecen `PENDIENTE` hasta que un moderador las apruebe: la migración 020 exige un evento humano `APROBAR` para salir de ese estado. Una edición de una reseña `PUBLICADA` sí aplica directamente la decisión híbrida; la revisión previa por reincidencia prevalece.
- `RECHAZADA` no puede pasar directamente a `PUBLICADA`; debe volver a `PENDIENTE` y obtener una aprobación humana auditada. La edición de una reseña `PENDIENTE` no elimina esa obligación.

La respuesta de crear o editar una reseña (`POST /api/resenas`, `PUT /api/resenas/{id}`) incluye `estadoModeracion`; el frontend la usa para informar si fue publicada o quedó pendiente. Los formularios muestran avisos preventivos y no bloquean el envío por palabras: el backend es la autoridad final.

**Trazabilidad automática pendiente:** las acciones humanas continúan registrándose en `resena_moderacion_auditoria`. Esta política no añade todavía un historial append-only de decisiones automáticas; `DecisionModeracionResena` es un resultado en memoria. Se requiere una migración futura para registrar las decisiones del sistema sin atribuirlas falsamente a un moderador.

## 30.1 Listar reseñas en revisión
- **Ruta:** `GET /api/moderacion/resenas/en-revision`
- **Respuesta `200`:** lista de `ResenaEnRevisionResponse`, ordenada por riesgo efectivo (CRITICO, ALTO, MEDIO) y luego por el orden del repositorio:
  ```json
  [{
    "idResena": 7,
    "idProducto": 3,
    "nombreProducto": "Samsung Galaxy Buds FE",
    "idUsuario": 11,
    "nombreUsuario": "laura",
    "comentario": "Más barato en www.otra-tienda.com",
    "puntuacion": 4,
    "fechaCreacion": "2026-11-20T10:00:00",
    "estadoModeracion": "PENDIENTE",
    "ocultaPorModeracion": false,
    "ocultaPorReportes": false,
    "motivosDeteccion": ["Contiene un enlace o dominio web"],
    "riesgo": "MEDIO"
  }]
  ```
  `motivosDeteccion` se recalcula sobre el comentario actual; puede incluir lenguaje no permitido, enlace, texto repetido, número de teléfono, texto duplicado o revisión previa. `riesgo` informa el nivel efectivo (`MEDIO`, `ALTO` o `CRITICO`).
- **Errores:** `401` sin token, `403` sin rol de moderación.

## 30.2 Aprobar una reseña en revisión
- **Ruta:** `PUT /api/moderacion/resenas/{idResena}/revision/aprobar` (alias `POST`)
- **Cuerpo (opcional):** `{ "motivo": "Enlace a la página oficial del fabricante" }`. Si se omite, se registra `Contenido revisado y aprobado por moderación`.
- **Respuesta `200`:** `ResenaEnRevisionResponse` con `estadoModeracion: "PUBLICADA"`.
- **Errores:** `400` motivo de más de 2000 caracteres; `401`; `403` sin rol o reseña propia; `404` reseña inexistente; `409` la reseña no está `PENDIENTE` o fue eliminada por su autor.

## 30.3 Rechazar una reseña en revisión
- **Ruta:** `PUT /api/moderacion/resenas/{idResena}/revision/rechazar` (alias `POST`)
- **Cuerpo (obligatorio):** `{ "motivo": "Insulto directo a otro usuario" }`
- **Respuesta `200`:** `ResenaEnRevisionResponse` con `estadoModeracion: "RECHAZADA"`.
- **Errores:** `400` motivo vacío o de más de 2000 caracteres; `401`; `403`; `404`; `409` igual que en 30.2.

El historial de estas decisiones se consulta con el endpoint existente `GET /api/moderacion/resenas/{idResena}/historial`, que ahora puede devolver las acciones `APROBAR` y `RECHAZAR` además de `OCULTAR` y `RESTAURAR`.

---

# 31. Reportes de precio y enlace de ofertas (TEC-147, TEC-148 y Fase 2, migraciones 018 y 021)

Un usuario registrado puede reportar que el precio o el enlace de una oferta (`producto_establecimiento`) es incorrecto. Los moderadores revisan esos reportes en una cola propia, separada de la de reseñas.

**Ciclo de estados:** `PENDIENTE` → `EN_REVISION` → `ACEPTADO` | `RECHAZADO`. Los dos últimos son finales.

**Reglas:**
- Un usuario solo puede tener **un reporte abierto** (`PENDIENTE` o `EN_REVISION`) por oferta. Cuando se cierra, puede volver a reportarla.
- **Límite compartido:** como máximo **10 reportes por hora** por usuario, sumando reportes de reseñas y de ofertas. Aplica también a `POST /api/resenas/{idResena}/reportes` y sus alias.
- Cada cambio de estado registra primero un evento en `reporte_oferta_historial` (moderador, estado anterior y nuevo, justificación y fecha) y después cambia el estado, en la misma transacción. La migración 021 lo exige en PostgreSQL y el historial no admite `UPDATE`, `DELETE` ni `TRUNCATE`.
- Un moderador no puede resolver un reporte creado por él (`403`).
- **Aceptar no modifica la oferta.** El moderador corrige el precio desde la administración de establecimientos. El motivo `enlace_incorrecto` se conserva, aunque las ofertas todavía no tienen un campo de URL (pendiente de la Fase 3).

## 31.1 Crear un reporte de oferta
- **Ruta:** `POST /api/reportes/ofertas` (requiere JWT)
- **Cuerpo:**
  ```json
  { "idProducto": 3, "idEstablecimiento": 8, "motivo": "precio_incorrecto", "descripcion": "En la tienda cuesta 120.000" }
  ```
  `motivo`: `precio_incorrecto` o `enlace_incorrecto`. `descripcion`: opcional, máximo 2000 caracteres. El usuario se toma del JWT.
- **Respuesta `201`:** `{ idReporte, idProducto, idEstablecimiento, motivo, descripcion, estado: "PENDIENTE", fechaCreacion }`.
- **Errores:**
  - `400` validación;
  - `401` sin token;
  - `403` usuario inactivo;
  - `404` la oferta no existe;
  - `409` `Ya tienes un reporte abierto sobre esta oferta. Espera a que moderación lo revise.`;
  - `429` `Alcanzaste el límite de 10 reportes por hora. Intenta de nuevo más tarde.`

## 31.2 Listar reportes de ofertas (moderación)
- **Ruta:** `GET /api/moderacion/ofertas/reportes?estado=PENDIENTE` (`estado` es opcional)
- **Respuesta `200`:** lista de `ReporteOfertaModeracionResponse`, del más antiguo al más reciente:
  ```json
  [{
    "idReporte": 5,
    "idProducto": 3, "nombreProducto": "Samsung Galaxy Buds FE",
    "idEstablecimiento": 8, "nombreEstablecimiento": "Tienda Centro",
    "precioActual": 95000.00, "disponibilidadActual": true,
    "idUsuario": 11, "nombreUsuario": "laura",
    "motivo": "precio_incorrecto", "descripcion": "En la tienda cuesta 120.000",
    "estado": "EN_REVISION",
    "fechaCreacion": "2026-11-20T10:00:00", "fechaActualizacion": "2026-11-20T11:00:00",
    "historial": [{
      "idHistorial": 1, "estadoAnterior": "PENDIENTE", "estadoNuevo": "EN_REVISION",
      "idModerador": 2, "nombreModerador": "mod", "justificacion": null,
      "fechaEvento": "2026-11-20T11:00:00"
    }]
  }]
  ```
  `precioActual` y `disponibilidadActual` son los valores vigentes de la oferta, para contrastarlos con el reporte.
- **Errores:** `400` estado inválido; `401`; `403` sin rol activo de `Moderador` o `Administrador`.

## 31.3 Consultar un reporte
- **Ruta:** `GET /api/moderacion/ofertas/reportes/{idReporte}`
- **Respuesta `200`:** `ReporteOfertaModeracionResponse` con su historial.
- **Errores:** `401`; `403`; `404`.

## 31.4 Tomar, aceptar o rechazar
- **Rutas** (alias `POST`):
  - `PUT /api/moderacion/ofertas/reportes/{idReporte}/en-revision`: solo desde `PENDIENTE`.
  - `PUT /api/moderacion/ofertas/reportes/{idReporte}/aceptar`
  - `PUT /api/moderacion/ofertas/reportes/{idReporte}/rechazar`
- **Cuerpo:** `{ "motivo": "El precio coincide con la tienda" }`. Es obligatorio para rechazar y opcional para tomar o aceptar.
- Aceptar o rechazar un reporte `PENDIENTE` lo pasa antes por `EN_REVISION` en la misma transacción, así que el historial registra los dos pasos.
- **Respuesta `200`:** `ReporteOfertaModeracionResponse` actualizado.
- **Errores:**
  - `400` justificación vacía al rechazar, o de más de 2000 caracteres;
  - `401`;
  - `403` sin rol, o reporte propio;
  - `404`;
  - `409` el reporte ya fue resuelto, o se intenta tomar uno que no está `PENDIENTE`.

---

# 32. Ofertas por tienda: consulta pública y administración (Fase 3, migración 022)

Una oferta (`producto_establecimiento`) es el precio, la disponibilidad y el enlace de un producto en una tienda. **Es la única fuente de «Dónde comprar»** en el detalle del producto; el JSON `caracteristicas.tiendas` solo existe en los datos mock.

**Reglas:**
- `fechaActualizacionPrecio` la fija PostgreSQL: un trigger la actualiza al crear la oferta y cuando cambian el precio, la disponibilidad o el enlace. El cliente no la envía.
- `urlOferta` es opcional; si se envía, debe empezar por `http://` o `https://`, sin espacios y con máximo 2048 caracteres. Un enlace vacío se guarda como `null`.
- `verificado` refleja `establecimiento.verificado` (TEC-151). El frontend muestra el sello «Verificada» solo cuando vale `true`.
- Una oferta con reportes (§31) no se puede eliminar, porque su historial depende de ella: se marca como no disponible.

## 32.1 Ofertas disponibles de un producto (público)
- **Ruta:** `GET /api/productos/{idProducto}/establecimientos`
- **Respuesta `200`:** ofertas disponibles de tiendas activas, de menor a mayor precio:
  ```json
  [{
    "idEstablecimiento": 8, "nombre": "Tienda Centro",
    "direccion": null, "telefono": null, "correo": null, "latitud": null, "longitud": null,
    "precio": 95000.00, "disponibilidad": true,
    "verificado": true,
    "urlOferta": "https://tienda.co/buds",
    "fechaActualizacionPrecio": "2026-11-20T10:00:00"
  }]
  ```
  Los tres últimos campos se añadieron en la Fase 3; el resto del contrato no cambia.
- **Errores:** `404` producto inexistente o inactivo.

## 32.2 Listar ofertas (administración)
- **Ruta:** `GET /api/admin/ofertas?idProducto=3` (`idProducto` es opcional)
- **Respuesta `200`:** lista de `OfertaAdminResponse`, incluidas las no disponibles: `idProducto`, `nombreProducto`, `idEstablecimiento`, `nombreEstablecimiento`, `establecimientoActivo`, `establecimientoVerificado`, `precio`, `disponibilidad`, `urlOferta`, `fechaActualizacionPrecio` y `reportesAbiertos` (reportes `PENDIENTE` o `EN_REVISION`).
- **Errores:** `401`; `403` sin rol activo de `Administrador` o con la cuenta suspendida.

## 32.3 Crear o actualizar una oferta
- **Ruta:** `PUT /api/admin/productos/{idProducto}/establecimientos/{idEstablecimiento}`
- **Cuerpo:**
  ```json
  { "precio": 95000, "disponibilidad": true, "urlOferta": "https://tienda.co/buds" }
  ```
  `precio`: obligatorio, mayor que cero, hasta 10 enteros y 2 decimales. `disponibilidad`: obligatoria. `urlOferta`: opcional.
- Si la oferta no existe, la crea; si existe, la actualiza.
- **Respuesta `200`:** `OfertaAdminResponse`.
- **Errores:** `400` validación; `401`; `403`; `404` producto o tienda inexistentes; `409` dos administradores crearon la misma oferta a la vez.

## 32.4 Eliminar una oferta
- **Ruta:** `DELETE /api/admin/productos/{idProducto}/establecimientos/{idEstablecimiento}`
- **Respuesta `204`.**
- **Errores:** `401`; `403`; `404` la oferta no existe; `409` `La oferta tiene reportes asociados y no se puede eliminar. Márcala como no disponible.`

## 32.5 Resumen de ofertas de todos los productos (Fase 4)
- **Ruta:** `GET /api/productos/resumen-ofertas` (público)
- **Respuesta `200`:** una entrada por producto activo con ofertas disponibles, con precio mayor que cero, en tiendas activas:
  ```json
  [{ "idProducto": 3, "tiendasDisponibles": 2, "menorPrecio": 89000.00, "fechaActualizacionMasReciente": "2026-11-20T10:00:00" }]
  ```
  Un producto que no aparece no tiene ofertas disponibles. El frontend lo usa para mostrar la disponibilidad real en el catálogo y el comparador con una sola consulta.

---

# 33. Moderación inteligente y suspensión de cuentas (Caso 6, migración 024)

## 33.1 Niveles de riesgo del filtro automático
Al crear o editar una reseña (`POST /api/resenas`, `PUT /api/resenas/{id}`), el filtro por reglas asigna un nivel:
- `NINGUNO` y `BAJO` → `estadoModeracion: "PUBLICADA"`. `BAJO` son palabras ambiguas sobre el producto («odio que la batería…»).
- `MEDIO` → `PENDIENTE`: insultos, vulgaridades, palabras ambiguas dirigidas a una persona, enlaces, texto repetido y señales de spam (§33.3).
- `ALTO` → `PENDIENTE`: posibles amenazas o acoso.

`GET /api/moderacion/resenas/en-revision` (§30.1) añade el campo `riesgo` (`MEDIO` o `ALTO`) y ordena primero las de riesgo `ALTO`. El motivo nuevo `Posible amenaza o acoso` aparece en `motivosDeteccion`, y también `Contiene un insulto dirigido a una persona`.

El historial de moderación de una reseña (`resena_moderacion_auditoria`) guarda `comentario_revisado`: el texto en el momento de cada decisión, copiado por PostgreSQL.

## 33.2 Suspender o reactivar una cuenta
- **Ruta:** `PUT /api/admin/usuarios/{idUsuario}/estado` (requiere rol `Administrador` activo)
- **Cuerpo:** `{ "activo": false, "motivo": "Insultos reiterados" }`. `activo` es obligatorio; `motivo` es obligatorio, máximo 2000 caracteres.
- Una cuenta suspendida no puede publicar reseñas, reportar ni moderar (esas validaciones ya existían).
- Cada cambio queda en `auditoria_usuario_estado`, de solo inserción: administrador, estado anterior y nuevo, motivo y fecha. PostgreSQL exige el evento en la misma transacción.
- **Respuesta `200`:** `UsuarioAdminResponse` con `activo` actualizado.
- **Errores:**
  - `400` falta `activo` o el motivo está vacío;
  - `401`;
  - `403` sin rol de administrador, o intento de cambiar la propia cuenta;
  - `404` cuenta inexistente;
  - `409` `La cuenta ya está activa.` / `La cuenta ya está suspendida.` / `No se puede suspender a un administrador activo; primero retira su rol.`

## 33.3 Señales de spam (Caso 6, prioridad media)
Al crear o editar una reseña, dos señales más la dejan en `PENDIENTE` con riesgo `MEDIO`. Solo las evalúa el backend:
- **Teléfono** → motivo `Contiene un número de teléfono`. De 10 a 13 dígitos, con espacios, guiones, puntos o paréntesis entre ellos y un `+` opcional («+57 300 123 4567», «(601) 555-1234»). Los precios («$1.299.000»), los precios seguidos y las especificaciones («5000 mAh») no cuentan.
- **Mismo texto en otro producto** → motivo `Texto idéntico a otra reseña del mismo autor`. Se compara con las otras reseñas activas del autor, sin distinguir mayúsculas, tildes ni puntuación. Solo aplica desde 8 palabras: «Excelente producto» en varios productos se publica.

La cola (`GET /api/moderacion/resenas/en-revision`, §30.1) recalcula los dos motivos con el contexto del autor. Limitaciones: no detecta teléfonos escritos con palabras («tres cero cero…») ni textos casi iguales con cambios mínimos.

## 33.4 Contador de pendientes
- **Ruta:** `GET /api/moderacion/pendientes/resumen` (requiere rol `Moderador` o `Administrador` activo)
- **Respuesta `200`:**
  ```json
  { "revisionAutomatica": 3, "reportesResenas": 1, "reportesOfertas": 0, "apelaciones": 0,
    "comunidadRevision": 0, "comunidadReportes": 0, "comunidadApelaciones": 1, "total": 5 }
  ```
  - `revisionAutomatica`: reseñas activas en `PENDIENTE` (§30.1).
  - `reportesResenas` y `reportesOfertas`: reportes en `PENDIENTE` o `EN_REVISION`.
  - `apelaciones`: apelaciones de reseñas pendientes (§33.6).
  - `comunidadRevision`, `comunidadReportes` y `comunidadApelaciones`: la comunidad (§34.5 y §34.6).
  - `total` suma todos los anteriores.
- Solo devuelve cantidades: no expone contenido, autores ni reportantes.
- **Errores:** `401`; `403` sin rol de moderación o con la cuenta suspendida.

## 33.5 Reincidencia con restricciones graduales
Las restricciones se calculan a partir del historial de moderación; no se guardan. Diseño: `docs/superpowers/specs/2026-11-22-reincidencia-design.md`.

- **Historial único (comunidad, fase 3, P2):** las faltas de las reseñas y las del foro suman juntas, y los escalones aplican en los dos espacios.
- **Falta en una reseña:** un `RECHAZAR`, o un `OCULTAR` sin un `RESTAURAR` posterior en la misma reseña, en los últimos 90 días. Cuenta también si el autor eliminó la reseña. El ocultamiento automático por 3 reportes no cuenta.
- **Falta en el foro** (`moderacion_comunidad_auditoria`, 030): un `RECHAZAR`, un `ELIMINAR_MODERADOR`, o un `OCULTAR` sin un `RESTAURAR` posterior sobre el mismo contenido, en los últimos 90 días. «Posterior» se decide por id de auditoría. Cuenta también si el autor eliminó el contenido. El ocultamiento por reportes no cuenta.
  - **Como máximo una falta por contenido:** varias decisiones sobre la misma publicación o respuesta (por ejemplo, ocultarla y después eliminarla) cuentan como una sola, con la fecha de la más reciente. Si se acepta la apelación de la última, una decisión anterior sobre ese contenido que siga contando mantiene esa falta.
- **No cuentan** las decisiones con una apelación `ACEPTADA` (§33.6 y §34.6). Aceptar una apelación levanta la restricción en la petición siguiente, sin caché.
- **Escalones.** Los plazos se cuentan desde la falta más reciente:

  | Faltas | Restricción |
  |---|---|
  | 1 | Aviso en el perfil |
  | 2 | Revisión previa durante 30 días: las reseñas, publicaciones y respuestas nuevas o editadas quedan en `PENDIENTE` |
  | 3 | Bloqueo durante 7 días: crear o editar reseñas, reportar reseñas u ofertas, y publicar, responder o editar en el foro devuelve `403` con `Tu cuenta no puede publicar ni reportar hasta el dd/MM/yyyy HH:mm por reincidencia.` Eliminar contenido propio, dar o retirar «Me gusta» y apelar siguen permitidos |
  | 4 o más | Aparece en la lista del administrador, que decide si suspende la cuenta (§33.2) |

- **Cola de revisión (§30.1):** con 2 faltas o más, una reseña cuyo texto no tiene otros motivos muestra `riesgo: "MEDIO"` y el motivo `Revisión previa por reincidencia`.

### `GET /api/usuarios/me/reincidencia`
Cualquier usuario autenticado.
```json
{ "faltas": 2, "nivel": "REVISION_PREVIA", "ultimaFalta": "2026-11-20T10:00:00",
  "revisionPreviaHasta": "2026-12-20T10:00:00", "bloqueoHasta": null,
  "proximaCaducidad": "2027-02-18T10:00:00" }
```
- `nivel`: `NINGUNO`, `AVISO`, `REVISION_PREVIA` o `BLOQUEO`, el más alto vigente.
- `proximaCaducidad`: fecha en que deja de contar la falta más antigua.
- **Errores:** `401`.

### `GET /api/admin/usuarios/reincidentes`
Solo `Administrador`. Lista las cuentas **activas** con 4 faltas o más (sumando reseñas y foro), ordenadas por número de faltas:
`[{ "idUsuario": 9, "nombre": "…", "correo": "…", "faltas": 5, "ultimaFalta": "…" }]`.
**Errores:** `401`; `403` sin rol de administrador.

## 33.6 Apelaciones (Caso 6, migración 026)
El autor puede apelar un rechazo (`RECHAZAR`) o un ocultamiento (`OCULTAR`) de una reseña propia que no haya eliminado. Diseño: `docs/superpowers/specs/2026-11-22-apelaciones-design.md`.

- **Plazo:** 15 días desde la decisión.
- **Una sola apelación por decisión.** Se apela la decisión más reciente de la reseña.
- **Quién resuelve:** un moderador o administrador activo, que no sea el moderador de la decisión original ni el autor. PostgreSQL lo hace cumplir con los triggers de la 026.
- **Si se acepta:**
  - un rechazo se publica, registrando `APROBAR`;
  - un ocultamiento se restaura, registrando `RESTAURAR`;
  - en los dos casos, la falta deja de contar para la reincidencia (§33.5);
  - si la reseña cambió desde la decisión (editada, ya restaurada o eliminada), solo se anula la falta y no se publica nada.
- **Si se rechaza:** la decisión queda firme.
- **Bloqueo y suspensión:** un usuario bloqueado por reincidencia sí puede apelar. Una cuenta suspendida no puede.

### `POST /api/apelaciones`
Autor autenticado. Cuerpo: `{ "idResena": 8, "motivo": "No era ofensivo" }`; el motivo es obligatorio, máximo 1000 caracteres.
- **Respuesta `201`:** `{ idApelacion, estado: "PENDIENTE", motivo, respuesta: null, fechaSolicitud, fechaResolucion: null }`.
- **Errores:**
  - `400` motivo vacío o largo;
  - `401`;
  - `403` reseña ajena o cuenta suspendida;
  - `404` reseña inexistente o eliminada;
  - `409` sin decisión apelable, ya apelada, fuera de plazo u ocultamiento ya restaurado.

### `GET /api/apelaciones/mias`
Decisiones `RECHAZAR` u `OCULTAR` de los últimos 90 días sobre reseñas activas del autor. Cada elemento trae:
- `idAuditoria`, `idResena`, `nombreProducto`, `comentarioRevisado`, `accion`, `motivoDecision`, `fechaDecision`;
- `plazoHasta`;
- `apelable`, que indica si todavía puede apelarla;
- `apelacion`, con el mismo formato que la respuesta de `POST`, o `null` si no la apeló.

### `GET /api/moderacion/apelaciones?estado=PENDIENTE|ACEPTADA|RECHAZADA`
Moderador o administrador. Por defecto devuelve las `PENDIENTE`, de la más antigua a la más reciente. Cada elemento trae:
- `idApelacion`, `estado`, `motivoApelacion`, `respuesta`, `fechaSolicitud`, `fechaResolucion`;
- `idResena`, `nombreProducto`, `comentarioRevisado`, `accion`, `motivoDecision`, `fechaDecision`;
- `idAutor`, `nombreAutor`, `nombreModeradorOriginal`, `nombreModeradorResolucion`;
- `puedeResolver`, que es `false` si quien consulta tomó la decisión original o es el autor.

### `PUT /api/moderacion/apelaciones/{id}/aceptar` y `/rechazar`
Cuerpo: `{ "respuesta": "…" }`, máximo 1000 caracteres.
- Al aceptar, la respuesta es opcional; si no se envía se guarda `Apelación aceptada: la decisión se revirtió.`
- Al rechazar, la respuesta es obligatoria.
- **Errores:**
  - `400` rechazo sin respuesta;
  - `401`;
  - `403` sin rol de moderación, o `Tú tomaste la decisión original; debe resolverla otra persona.`, o `No puedes resolver una apelación sobre tu propia reseña.`;
  - `404`;
  - `409` `Esta apelación ya fue resuelta.`

El contador (§33.4) incluye `apelaciones`, las pendientes, y las suma al `total`.

## 33.7 Lista de palabras administrable (Caso 6, migración 027)
Los administradores agregan términos al filtro automático sin desplegar código. Diseño: `docs/superpowers/specs/2026-11-22-lista-palabras-design.md`.

- **Solo los evalúa el backend:** el formulario del navegador no los conoce, así que el autor no recibe aviso previo. La lista base sigue en el código y no se modifica desde la API.
- **Categorías:**
  - `AMENAZA` → riesgo `ALTO`, primero en la cola;
  - `ACOSO`, `DISCRIMINACION`, `INSULTO` y `SPAM` → riesgo `MEDIO`;
  - en todos los casos la reseña queda en `PENDIENTE`.
- **Detección:** sin importar mayúsculas ni tildes, y detectando números en lugar de letras, separadores, letras repetidas y plural simple. Siempre palabra completa: «patán» no marca «patanería», y «carro» no marca «caro». Las frases admiten cualquier separador entre palabras.
- **Motivo en la cola (§30.1):** `Contiene «patán», de la lista de moderación (Insulto)`. Solo lo ven los moderadores.
- **Efecto:** aplica a reseñas nuevas o editadas. El backend guarda los términos en memoria y los recarga tras cada cambio o cada 5 minutos; si la base de datos falla, conserva la última carga.

### `GET /api/admin/terminos-moderacion?estado=ACTIVOS|INACTIVOS|TODOS`
Solo `Administrador`. Por defecto devuelve los `ACTIVOS`. Cada elemento trae `idTermino`, `termino`, `categoria`, `etiquetaCategoria`, `activo`, `creadoPor`, `fechaCreacion`, `desactivadoPor` y `fechaDesactivacion`.

### `POST /api/admin/terminos-moderacion`
Cuerpo: `{ "termino": "patán", "categoria": "INSULTO" }`. El término tiene de 2 a 60 caracteres y debe incluir letras.
- **Respuesta `201`.**
- **Errores:**
  - `400` término inválido o categoría desconocida;
  - `401`;
  - `403` sin rol de administrador;
  - `409` `Ese término ya está activo en la lista.` o `Ese término ya está en la lista base del filtro.`

### `PUT /api/admin/terminos-moderacion/{id}/desactivar`
Los términos no se borran: se desactivan, registrando quién y cuándo. Para reactivarlo, se vuelve a agregar.
- **Respuesta `200`.**
- **Errores:** `404`; `409` `Ese término ya está desactivado.`


# 34. Comunidad: publicaciones, respuestas y «Me gusta» (fase 1, migración 029)

Foro general y comunidades por producto, separados de reseñas y valoraciones: **no cambian calificaciones, reseñas ni rankings**. Especificación: `docs/superpowers/specs/2026-11-24-comunidad-design.md`.

**Reglas comunes:**
- **Lecturas (`GET`):** públicas. Con sesión, el backend añade `meGustaPropio` y `esAutor` y deja ver el contenido propio en revisión.
- **Escrituras:** requieren sesión (`401` sin ella).
  - **Cuenta suspendida:** `403` en cualquier escritura.
  - **Bloqueo por reincidencia (§33.5):** `403` al publicar, responder y editar. No impide dar ni retirar «Me gusta».
- **Contenido:** solo texto plano. Los largos cuentan caracteres reales (un emoji es uno). Un texto hecho solo de espacios invisibles o con el carácter NUL devuelve `400`.
  - Título de 5 a 150 caracteres, sin contar espacios de los extremos.
  - Publicación de 1 a 5000 caracteres; respuesta de 1 a 3000.
  - Fuera de límites: `400`.
- **Filtro:** el mismo de las reseñas (§33.1). Con riesgo MEDIO o ALTO, o con el autor en revisión previa, el contenido queda `PENDIENTE`, y solo lo ven su autor y los moderadores. Editar vuelve a pasar por el filtro: lo `PENDIENTE` o `RECHAZADO` vuelve a `PENDIENTE`.
- **Cuotas:** 5 publicaciones y 20 respuestas en 60 minutos, contando las eliminadas. La siguiente devuelve `429`.
- **Paginación por cursor:**
  - `limite` de 1 a 50 (por defecto 20).
  - `nextCursor` es opaco y es nulo en la última página.
  - Un cursor inválido, de otro orden o de otra lista (otro producto, otra publicación u otra respuesta madre) devuelve `400`.
- **Eliminación:** lógica y solo del autor. En la fase 1 el moderador no elimina contenido ajeno; esa acción llega en la fase 2 con su auditoría.

## 34.1 Publicaciones

Las lecturas (`GET`) son públicas y aceptan el token si hay sesión. Con un token caducado o inválido, Spring Security responde `401` aunque la ruta sea pública; el frontend repite entonces la lectura sin token y la muestra como sin sesión.

### `GET /api/comunidad/publicaciones?orden=actividad|recientes&cursor=&limite=`
Publicaciones generales visibles. `actividad` (por defecto) ordena por la fecha de la respuesta visible más reciente que se haya publicado, que no retrocede si esa respuesta se elimina después; `recientes`, por fecha de creación.
- **Respuesta `200`:** `{ items, nextCursor, total }`.
  - `total` cuenta las visibles.
  - Cada elemento lleva `idPublicacion`, `tipo`, `idProducto`, `nombreProducto`, `titulo` y `extracto` (200 caracteres).
  - También `autor`, `fechaCreacion`, `fechaUltimaActividad`, `respuestas` (visibles), `meGusta`, `estadoModeracion` y `cerrada`.
  - `estadoModeracion` solo llega al autor y a los moderadores.

### `GET /api/productos/{id}/comunidad/publicaciones?...`
Las de un producto, con los mismos parámetros. Si el producto no existe, `404`. Las de un producto desactivado siguen visibles.

### `GET /api/comunidad/publicaciones/{id}`
Detalle, con `contenido`, `fechaEdicion`, `meGustaPropio` y `esAutor`. Si la publicación no existe, está eliminada o no es visible para quien la pide, `404`.

### `POST /api/comunidad/publicaciones`
Cuerpo: `{ "tipo": "GENERAL" | "PRODUCTO", "idProducto": 12 | null, "titulo": "…", "contenido": "…" }`.
- **Respuesta `201`:** el detalle, con `estadoModeracion`. Queda `PENDIENTE` si lo retiene el filtro automático (§33.1), una señal de comportamiento (§34.7) o la revisión previa del autor (§33.5).
- **Errores:**
  - `400`:
    - tipo desconocido;
    - una publicación GENERAL con producto o una de PRODUCTO sin él;
    - largos fuera de límite;
  - `404` producto inexistente;
  - `409` producto desactivado;
  - `429` cuota.

### `PUT /api/comunidad/publicaciones/{id}`
Cuerpo: `{ "titulo": "…", "contenido": "…" }`. Solo el autor. El texto nuevo pasa otra vez por el filtro y las señales (§34.7): si lo retienen, vuelve a `PENDIENTE`.
- **Errores:**
  - `403` si no es el autor;
  - `404` si está eliminada;
  - `409` si está oculta por moderación.

### `DELETE /api/comunidad/publicaciones/{id}`
Solo el autor. Responde `204`.
- **Errores:**
  - `403` si no es el autor;
  - `404` si ya estaba eliminada.

## 34.2 Respuestas (tres niveles)

### `GET /api/comunidad/publicaciones/{id}/respuestas?padre=&cursor=&limite=`
Un nivel por petición, en orden de creación. Sin `padre` devuelve las directas. Si la publicación no es visible, `404`.

Cada respuesta lleva:
- `idRespuesta`, `idRespuestaPadre` y `profundidad` (0 a 2);
- `contenido` y `autor`;
- `enRespuestaA`: el nombre del autor citado;
- `estadoVisible`: `VISIBLE`, `ELIMINADA`, `OCULTA` o `EN_REVISION`;
- `estadoModeracion`, solo para el autor y los moderadores;
- `respuestasHijas`, `meGusta`, `meGustaPropio` y `esAutor`;
- las fechas.

Si quien mira no puede leerla, `contenido` y `autor` llegan nulos. La respuesta conserva su lugar y sus hijas.

### `POST /api/comunidad/publicaciones/{id}/respuestas`
Cuerpo: `{ "contenido": "…", "idRespuestaPadre": 34 | null }`. Responder a una respuesta de nivel 2 crea una hermana en el nivel 2, con la misma madre, que la cita (`enRespuestaA`). La fecha de última actividad de la publicación solo cambia si la respuesta queda visible. El estado inicial lo deciden el filtro, las señales de comportamiento (§34.7, incluida la ráfaga) y la revisión previa.
- **Respuesta `201`.**
- **Errores:**
  - `400` si la madre no es de esa publicación;
  - `404` si la publicación no existe o no es visible;
  - `409`:
    - publicación cerrada;
    - producto desactivado;
    - madre eliminada o no legible;
    - la publicación se cerró o se eliminó mientras se respondía;
  - `429` cuota.

### `PUT /api/comunidad/respuestas/{id}` y `DELETE /api/comunidad/respuestas/{id}`
Las mismas reglas que las publicaciones: solo el autor, `409` si está oculta por moderación, y la eliminación es lógica (`204`).

## 34.3 «Me gusta»

### `PUT` y `DELETE /api/comunidad/publicaciones/{id}/me-gusta`
### `PUT` y `DELETE /api/comunidad/respuestas/{id}/me-gusta`
`PUT` da el «Me gusta» y `DELETE` lo retira. Los dos son idempotentes: darlo dos veces deja uno, y retirarlo sin haberlo dado responde `200`.
- **Respuesta `200`:** `{ "meGusta": 3, "meGustaPropio": true }`.
- **Errores:**
  - `401`;
  - `403` cuenta suspendida;
  - `404` si el contenido no existe, está eliminado o no es visible.

## 34.4 Reportes de la comunidad (fase 2, migración 030)

### `POST /api/comunidad/publicaciones/{id}/reportes` y `POST /api/comunidad/respuestas/{id}/reportes`
Cuerpo: `{ "motivo": "spam" | "lenguaje-ofensivo" | "acoso" | "falso" | "otro", "descripcion": "…" | null }`. La descripción es obligatoria con `otro` y tiene hasta 500 caracteres.
- **Respuesta `201`:** `{ idReporte, estado: "PENDIENTE", motivo, fechaCreacion }`.
- **Errores:**
  - `400` motivo desconocido u `otro` sin descripción;
  - `401`;
  - `403` contenido propio, cuenta suspendida o bloqueo por reincidencia;
  - `404` contenido inexistente, eliminado o no visible;
  - `409` ya hay un reporte abierto (PENDIENTE o EN_REVISION) del mismo usuario sobre ese contenido;
  - `429` límite de 10 reportes por hora, compartido con los reportes de reseñas y de ofertas.
- **Ocultamiento automático:** con **3 reportes no rechazados**, el contenido se oculta solo (`oculta_por_reportes`). Si un rechazo los deja en menos de 3, vuelve a verse. Aceptar un reporte no lo restaura.

## 34.5 Moderación de la comunidad (fase 2)

Todo bajo `/api/moderacion/comunidad`, solo para Moderador o Administrador con cuenta activa (`403` en otro caso). Nadie modera su propio contenido ni resuelve un reporte que creó o que afecta a su contenido (`403`). Cada decisión queda en `moderacion_comunidad_auditoria` con el motivo y el texto revisado, y no se puede modificar.

### `GET /en-revision`
Contenido retenido por el filtro (PENDIENTE y no eliminado): publicaciones y respuestas, primero el riesgo ALTO y después lo más antiguo. Cada elemento lleva:
- `tipo` (`PUBLICACION` o `RESPUESTA`), `id`, `idPublicacion` y `titulo` (el de su publicación, en las respuestas);
- `contenido`, `autor` y `fechaCreacion`;
- `riesgo` y `motivos`, calculados al leer. Incluyen las señales de comportamiento (§34.7), con riesgo `MEDIO` como mínimo. Si hoy no se detecta ningún motivo (el autor está en revisión previa o se editó el texto original de una copia), `motivos` trae «Retenido para revisión; hoy no se detecta un motivo…».

### `PUT /{publicaciones|respuestas}/{id}/{aprobar|rechazar|ocultar|restaurar|eliminar}`
Cuerpo: `{ "motivo": "…" }`, de 1 a 500 caracteres.
- **Acciones:**
  - aprobar o rechazar, solo sobre lo PENDIENTE;
  - ocultar, si no está oculto;
  - restaurar, si está oculto por moderación;
  - eliminar, que no se puede deshacer.
- **Respuesta `200`:** `{ tipo, id, estadoModeracion, ocultaPorModeracion, ocultaPorReportes, eliminada, cerrada }`. `cerrada` es `null` en las respuestas.
- **Errores:** `400` sin motivo; `403` contenido propio; `404`; `409` acción que no corresponde al estado actual u otra decisión simultánea.

### `PUT /publicaciones/{id}/{cerrar|reabrir}` (fase 4)
Cierra o reabre un hilo. Cuerpo: `{ "motivo": "…" }`, de 1 a 500 caracteres. Queda en el historial como `CERRAR` o `REABRIR`.
- **Reglas:**
  - cerrar, si no está cerrado ni eliminado;
  - reabrir, si está cerrado y no eliminado;
  - no son faltas ni se pueden apelar.
- **Hilo cerrado:** no admite respuestas nuevas (`409` en `POST …/respuestas`). Se puede seguir editando lo publicado, dar «Me gusta» y reportar.
- **Respuesta `200`:** la misma que las demás decisiones, con `cerrada`.
- **Errores:**
  - `400` sin motivo;
  - `403` hilo propio o sin rol;
  - `404` publicación inexistente, y estas rutas sobre `respuestas/{id}`;
  - `409` transición inválida.

### `GET /{publicaciones|respuestas}/{id}/historial`
Decisiones sobre el contenido, de la más reciente a la más antigua: `accion`, `motivo`, `contenidoRevisado`, `moderador` y `fechaEvento`.

### `GET /reportes?estado=`
Por defecto, los abiertos (PENDIENTE y EN_REVISION). `estado` va en mayúsculas (`ACEPTADO`); otro valor da `400`. Los estados abiertos no incluyen los reportes de contenido eliminado, ni los de respuestas de un hilo eliminado: ya no piden una decisión, aunque conservan su estado. Los resueltos sí los incluyen. Cada reporte lleva:
- el contenido reportado: `tipo`, `idContenido`, `idPublicacion`, `titulo` y `contenido`;
- `autorContenido`, `reportante`, `motivo` y `descripcion`;
- `estado` y `reportesActivos` (los no rechazados del mismo contenido);
- `ocultaPorReportes`, `ocultaPorModeracion` y `eliminada`.

### `PUT /reportes/{id}/en-revision`, `PUT /reportes/{id}/rechazar` y `PUT /reportes/{id}/aceptar`
- **Cuerpo:** `{ "justificacion": "…" }`, de 1 a 2000 caracteres.
- **Al aceptar**, además: `"accion": "NINGUNA" | "OCULTAR" | "ELIMINAR"` y un `"motivo"` opcional, de hasta 500 caracteres. Si falta, se usan los primeros 500 caracteres de la justificación. Con `OCULTAR` o `ELIMINAR`, la decisión sobre el contenido se audita en la misma transacción.
- **Desde PENDIENTE:** aceptar o rechazar pasa primero por EN_REVISION, y cada paso queda en `reporte_comunidad_historial`.
- **Respuesta `200`:** `{ idReporte, estado }`.
- **Errores:** `400`; `403` (reporte propio o sobre contenido propio); `404`; `409` si el reporte ya está resuelto, otra persona lo resolvió a la vez o la acción no corresponde al estado del contenido.

### Contador del panel
`GET /api/moderacion/pendientes/resumen` suma `comunidadRevision` (contenido PENDIENTE), `comunidadReportes` (reportes abiertos de contenido no eliminado, como la lista) y `comunidadApelaciones` (apelaciones del foro pendientes, §34.6) al `total`.

## 34.6 Apelaciones del foro (fase 3, migración 031)

El autor apela una decisión de moderación sobre su publicación o respuesta. Mismas reglas que las de reseñas (§33.6): 15 días desde la decisión, una apelación por decisión y la resuelve otra persona con rol activo que no sea el autor ni el moderador de la decisión. PostgreSQL lo hace cumplir con los triggers de la 031.

- **Se apelan** `RECHAZAR`, `OCULTAR` y `ELIMINAR_MODERADOR`, y solo la decisión más reciente de esas tres sobre el contenido (por id de auditoría).
- **No se apela** si el autor eliminó el contenido, si el ocultamiento ya se restauró, fuera de plazo o si ya la apeló.
- **Si se acepta,** la falta deja de contar (§33.5) y, en la misma transacción:
  - un rechazo se publica, registrando `APROBAR` firmado por quien resuelve. La 031 solo lo permite si en esa transacción se aceptó la apelación del último `RECHAZAR`;
  - un ocultamiento se restaura, registrando `RESTAURAR`;
  - una eliminación no se deshace: solo se anula la falta;
  - si el contenido cambió (editado, ya restaurado, eliminado o con una decisión igual posterior), solo se anula la falta y no se publica nada sin revisión.
- **Si se rechaza:** la decisión queda firme.
- **Bloqueo y suspensión:** un usuario bloqueado por reincidencia sí puede apelar. Una cuenta suspendida no puede.

### `POST /api/comunidad/apelaciones`
Autor autenticado. Cuerpo: `{ "idAuditoria": 41, "motivo": "No insulté a nadie" }`; el motivo es obligatorio, máximo 1000 caracteres.
- **Respuesta `201`:** `{ idApelacion, estado: "PENDIENTE", motivo, respuesta: null, fechaSolicitud, fechaResolucion: null }`.
- **Errores:**
  - `400` sin `idAuditoria`, o motivo vacío o largo;
  - `401`;
  - `403` contenido ajeno o cuenta suspendida;
  - `404` decisión inexistente;
  - `409` decisión no apelable (APROBAR, RESTAURAR…), ya apelada, fuera de plazo, contenido eliminado por su autor, ocultamiento ya restaurado o decisión que no es la más reciente.

### `GET /api/comunidad/apelaciones/mias`
Requiere sesión (también es `GET`, pero no es público). Decisiones `RECHAZAR`, `OCULTAR` y `ELIMINAR_MODERADOR` de los últimos 90 días sobre publicaciones y respuestas del autor, incluidas las eliminadas, de la más reciente a la más antigua. Cada elemento trae:
- `idAuditoria`, `tipo` (`PUBLICACION` o `RESPUESTA`), `idContenido`, `idPublicacion` (el hilo) y `titulo` (el de la publicación);
- `contenidoRevisado`, `accion`, `motivoDecision`, `fechaDecision` y `plazoHasta`;
- `apelable`, que indica si todavía puede apelarla;
- `contenidoEliminado`;
- `publicacionDisponible`: si quien consulta puede abrir el hilo. Es `false`, por ejemplo, si un moderador eliminó la publicación de una respuesta; el perfil no ofrece entonces «Ver la publicación»;
- `apelacion`, con el formato de la respuesta de `POST`, o `null`.

### `GET /api/moderacion/comunidad/apelaciones?estado=PENDIENTE|ACEPTADA|RECHAZADA`
Moderador o administrador. Por defecto, las `PENDIENTE`, de la más antigua a la más reciente. Cada elemento trae:
- `idApelacion`, `estado`, `motivoApelacion`, `respuesta`, `fechaSolicitud` y `fechaResolucion`;
- `tipo`, `idContenido`, `idPublicacion`, `titulo`, `contenidoRevisado`, `accion`, `motivoDecision` y `fechaDecision`;
- `idAutor`, `nombreAutor`, `nombreModeradorOriginal` y `nombreModeradorResolucion`;
- `contenidoEliminado` y `puedeResolver` (`false` si quien consulta es el autor o tomó la decisión);
- `contenidoRevertido`: `null` en la cola.

### `PUT /api/moderacion/comunidad/apelaciones/{id}/aceptar` y `/rechazar`
Cuerpo opcional: `{ "respuesta": "…" }`, máximo 1000 caracteres.
- Al aceptar, la respuesta es opcional. Si no se envía se guarda `Apelación aceptada: la decisión se revirtió.`, o, para una eliminación, `Apelación aceptada: la falta se anuló, pero el contenido eliminado no se puede recuperar.`
- Al rechazar, la respuesta es obligatoria.
- **Respuesta `200`:** el elemento de la cola, con `contenidoRevertido`: `true` si se publicó o restauró, `false` si solo se anuló la falta o se rechazó.
- **Errores:**
  - `400` rechazo sin respuesta;
  - `401`;
  - `403` sin rol de moderación, `Tú tomaste la decisión original; debe resolverla otra persona.` o `No puedes resolver una apelación sobre tu propio contenido.`;
  - `404`;
  - `409` `Esta apelación ya fue resuelta.` u otra persona la resolvió a la vez.

## 34.7 Señales de comportamiento automatizado (fase 4, sin migración)

Al crear o editar en el foro, tres señales dejan el contenido en `PENDIENTE`, como el riesgo `MEDIO`. Solo las evalúa el backend (`SenalesComportamientoComunidad`). No son faltas ni bloquean a nadie.

| Señal | Regla | Motivo en la cola |
|---|---|---|
| Ráfaga | Solo al crear una respuesta: el autor ya creó 3 o más respuestas en los 60 segundos anteriores. Las eliminadas también cuentan | «Más de 3 respuestas en 60 segundos» |
| Cuenta nueva con enlace | La cuenta tiene menos de 24 horas y el texto (o el título) trae un enlace. Cualquier enlace ya da `MEDIO`, así que esta señal solo agrega el motivo | «Cuenta de menos de 24 horas que publica un enlace» |
| Mismo texto en varios hilos | El contenido es igual al de una publicación o respuesta del mismo autor en otro hilo, en los 30 días anteriores (hasta 100 textos de cada tipo, eliminados incluidos). Se compara sin mayúsculas, tildes ni puntuación y desde 8 palabras. Repetir en el mismo hilo no cuenta | «Mismo texto que otro hilo del mismo autor» |

La cola (`GET /api/moderacion/comunidad/en-revision`) las recalcula con la fecha del contenido. La ráfaga usa la fecha de creación; las otras dos, la de la última edición o, si no la hay, la de creación. Así el motivo sigue apareciendo cuando ya pasó el minuto.

## 34.8 Notificaciones (fase 5, migración 032)

Solo dentro de la aplicación, sin correo ni push. Todo exige sesión (`401` sin ella); una cuenta suspendida también puede leer. El frontend consulta el resumen cada 60 segundos y solo con sesión.

**Cuándo se generan** (en la misma transacción que la acción):

| Tipo | Cuándo | Destinatario |
|---|---|---|
| `RESPUESTA_RESPUESTA` | Una respuesta queda visible: al crearla publicada o al aprobarla (también al aceptar una apelación) | El autor de la respuesta contestada: la citada («En respuesta a @usuario») o, si no hay, la madre |
| `RESPUESTA_PUBLICACION` | Igual | El autor de la publicación, si no recibió la anterior |
| `ACTIVIDAD_HILO` | Igual, pero solo la primera vez que la respuesta queda visible (reaprobarla tras una edición no cuenta) | Quienes respondieron en el hilo, activaron esta preferencia (desactivada por defecto) y no recibieron una de las anteriores por esta respuesta; agrupa |
| `REACCION_AGRUPADA` | Un «Me gusta» nuevo (dar dos veces no cuenta) | El autor del contenido; agrupa en la fila sin leer |
| `REPORTE_RESUELTO` | Un reporte del foro pasa a ACEPTADO o RECHAZADO | Quien reportó |
| `RESENA_REVISADA` | Se aprueba o rechaza una reseña en revisión (migración 040) | Su autor; no se puede desactivar |

Nunca se notifica al actor, ni por contenido o hilos que no sean visibles para todos. Cada destinatario recibe una sola notificación por respuesta, la más específica que acepte. Las de respuesta y reporte se generan una vez aunque ya estén leídas; restaurar un contenido oculto no vuelve a notificar. Agrupar suma `cantidad` sin cambiar la `fecha`, así que la lista no se reordena.

### `GET /api/notificaciones?cursor=&limite=`
De la más reciente a la más antigua; `limite` de 1 a 50 (por defecto 20). Devuelve `{ items, nextCursor }`. Cada elemento:
- `idNotificacion`, `tipo`, `leida`, `fecha` y `cantidad`;
- `idPublicacion`, `idRespuesta` y `titulo` (el de la publicación);
- `actor`: el autor de la respuesta, solo en los dos tipos de respuesta; los «Me gusta» no dicen quién los dio;
- `resultadoReporte`: `ACEPTADO` o `RECHAZADO`, solo en REPORTE_RESUELTO; no dice qué moderador lo resolvió;
- `resultadoResena` (`APROBADA` o `RECHAZADA`) e `idProducto`: solo en RESENA_REVISADA, donde `titulo` es el nombre del producto; no dice quién decidió, y `resultadoResena` llega aunque la reseña ya no esté;
- `disponible`: false si el destinatario ya no puede ver el contenido; entonces `titulo`, `actor` e identificadores llegan nulos. En REPORTE_RESUELTO, `resultadoReporte` llega igual (un reporte aceptado suele ocultar el contenido).

### `GET /api/notificaciones/resumen`
`{ noLeidas }`.

### `PUT /api/notificaciones/{id}/leida`
`204`, idempotente. `404` si no existe o es de otra persona.

### `PUT /api/notificaciones/leidas`
Marca todas; devuelve `{ marcadas }`.

### `GET` y `PUT /api/notificaciones/preferencias`
`{ respuestaPublicacion, respuestaRespuesta, reacciones, actividadHilo, reporteResuelto }`. Por defecto, todo `true` salvo `actividadHilo`. El `PUT` exige los cinco campos (`400` si falta alguno) y devuelve lo guardado.

---

# 35. Experiencia de usuarios en el comparador (fase 1, sin migración)

**Reseña válida:** activa (`estado = true`), `estadoModeracion = PUBLICADA`, no oculta por moderación, de un producto activo y de una cuenta **no suspendida** (`usuario.estado = true`, decisión D5). Desde esta fase la condición de la cuenta también se aplica a `GET /api/productos/{id}/valoracion-stats` y al ranking de más comentados: las reseñas de una cuenta suspendida dejan de contar y vuelven a contar si se reactiva.

## 35.1 Resumen de experiencia de todos los productos
- **Ruta:** `GET /api/productos/resumen-experiencia` (público, regla `GET /api/productos/**`).
- **Respuesta `200`:** una entrada por producto con al menos una reseña válida, ordenadas por `idProducto`:
  ```json
  [{ "idProducto": 3, "cantidadResenas": 3, "promedio": 4.67,
     "puntuacionAjustada": 3.625, "limiteInferior": 3.0232,
     "distribucion": [0, 0, 0, 1, 2],
     "fechaUltimaResena": "2026-11-05T10:00:00", "versionFormula": "dirichlet-v1",
     "aspectos": [{ "aspecto": "BATERIA", "etiquetaAspecto": "Batería", "positivas": 8,
                    "negativas": 2, "menciones": 10, "proporcionPositiva": 0.8, "limiteInferior": 0.5408 }] }]
  ```
  - `aspectos` (fase 4): por cada aspecto con menciones, cuántas reseñas válidas marcaron la etiqueta positiva y la negativa (una reseña no puede marcar las dos), `proporcionPositiva` = positivas / menciones y `limiteInferior` = límite inferior de Wilson al 90 % (z = 1,645), ambos con cuatro decimales. Mismo predicado de reseña válida que el resto del resumen; **las etiquetas desactivadas no cuentan** (D10) y vuelven a contar si se reactivaran. Orden: el de `AspectoExperiencia`. Lista vacía si el producto no tiene etiquetas.
  - `distribucion`: reseñas con 1, 2, 3, 4 y 5 estrellas, en ese orden.
  - `promedio`: media sin ajustar (dos decimales).
  - `puntuacionAjustada` (S) y `limiteInferior` (LI): media bayesiana con previa de Dirichlet (método de Evan Miller), cuatro decimales:
    `S = Σ k·(n_k + α_k) / (N + A)`, `Var = (Σ k²·(n_k + α_k) / (N + A) − S²) / (N + A + 1)`, `LI = S − 1,2816·√Var` (90 %, una cola).
    La previa es `α_k = 1` (A = 5) mientras la categoría tenga menos de 30 reseñas válidas; desde 30, son 5 opiniones repartidas como la distribución de la categoría.
  - Un producto que no aparece no tiene reseñas válidas.

## 35.2 Ranking de mejor valorados (cambio de criterio, D4)
`GET /api/productos/rankings/mejor-valorados` y `GET /api/rankings/mejor-valorados` mantienen la forma de la respuesta (`promedioPuntuacion` sigue siendo la media sin ajustar), pero:
- solo entran productos con **al menos 3 reseñas válidas**;
- se ordenan por `puntuacionAjustada` descendente, luego por cantidad de reseñas descendente y luego por `idProducto` ascendente.

Así, tres reseñas de 5 estrellas (S = 3,75) quedan por debajo de 20 reseñas con media 4,6 (S = 4,28).

---

# 36. Etiquetas de experiencia (fase 2 del comparador, migración 039)

Etiquetas rápidas por categoría, con un par positivo/negativo por aspecto (`BATERIA`, `CAMARA`, `RENDIMIENTO`, `PANTALLA`, `TEMPERATURA`, `CARGA`, `SONIDO`, `CANCELACION_RUIDO`, `COMODIDAD`, `CONEXION`, `MICROFONO`, `TECLADO`, `REFRIGERACION`, `RUIDO`, `CONSTRUCCION`). La migración 039 carga las 48 aprobadas (6 aspectos × 2 polaridades × 4 categorías) con `creadaPor: null`. **No se renombran ni se borran: se desactivan**, para no cambiar el significado de las reseñas que ya las usan. Las tablas (`etiqueta_experiencia`, `resena_etiqueta`) tienen RLS sin políticas y no son accesibles desde la API pública de Supabase. Desde la fase 3 se marcan dentro de una reseña (§36.3).

Reglas que repiten los triggers de PostgreSQL: alta y desactivación solo por un administrador activo; un único par aspecto-polaridad activo por categoría; en cada reseña, hasta 5 etiquetas, activas, de la categoría del producto y nunca las dos polaridades de un mismo aspecto.

## 36.1 Administración (`/api/admin/etiquetas-experiencia`, solo administradores)
- **`GET ?idCategoria=&estado=ACTIVAS|INACTIVAS|TODAS`** (por defecto `ACTIVAS`; `idCategoria` opcional). Ordenadas por categoría y `orden`.
- **`POST`** `{ "idCategoria": 1, "aspecto": "PANTALLA", "polaridad": "POSITIVA", "nombre": "Pantalla brillante" }` → **`201`**. La `clave` la genera el servidor (`pantalla-positiva`; si ya se usó en una etiqueta desactivada, `pantalla-positiva-2`…). El `orden` reutiliza el de una etiqueta anterior del mismo aspecto y polaridad, o va al final.
- **`PUT /{id}/desactivar`** → **`200`**.
- **Respuesta:** `idEtiqueta`, `idCategoria`, `nombreCategoria`, `clave`, `nombre`, `aspecto`, `etiquetaAspecto`, `polaridad`, `orden`, `activa`, `creadaPor`, `fechaCreacion`, `desactivadaPor`, `fechaDesactivacion`.
- **Errores:** `400` aspecto o polaridad desconocidos, texto fuera de 2–60 caracteres, estado inválido o categoría inactiva; `401`; `403` sin rol activo de Administrador; `404` categoría o etiqueta inexistente; `409` ya hay una etiqueta activa con ese aspecto y polaridad, o la etiqueta ya estaba desactivada.

## 36.2 Etiquetas activas de una categoría
- **Ruta:** `GET /api/categorias/{id}/etiquetas-experiencia` (público, regla `GET /api/categorias/**`).
- **Respuesta `200`:** `[{ "idEtiqueta": 3, "clave": "bateria-positiva", "nombre": "Buena duración de batería", "aspecto": "BATERIA", "etiquetaAspecto": "Batería", "polaridad": "POSITIVA", "orden": 0 }]`, ordenadas por `orden`. Sin datos de administración.
- **Errores:** `404` categoría inexistente.

## 36.3 Etiquetas en una reseña (fase 3)
- **Dónde:** campo `etiquetas` (lista de claves) de `POST /api/resenas` (§14.2) y `PUT /api/resenas/{id}` (§14.3). No hay un endpoint para marcar una etiqueta suelta: solo existen dentro de una reseña, así heredan su moderación, el límite de 5 reseñas por hora, el correo verificado y la regla de una reseña por usuario y producto.
- **Omitido (`null`):** las etiquetas no cambian (compatibilidad con clientes anteriores). **Lista, incluso vacía:** reemplaza el conjunto. Las claves repetidas cuentan una vez.
- **Reglas (`400`, sin guardar nada de la reseña):** más de 5 claves; clave vacía o de más de 60 caracteres; clave que no existe en la categoría del producto («Etiqueta de experiencia no válida para este producto»); dos etiquetas del mismo aspecto; añadir una etiqueta desactivada («ya no está disponible»). Una etiqueta desactivada que la reseña **ya tenía** se puede conservar al reenviarla.
- **Orden de validación:** las etiquetas se validan antes de modificar la reseña y se guardan en su misma transacción. Al reemplazar, primero se borran las que sobran y después se insertan las nuevas, que es lo que esperan los triggers de la 039. Las ediciones simultáneas de una misma reseña se serializan con un bloqueo de la fila de `resena`.
- **Respuesta:** `ResenaResponse.etiquetas` = `[{ "clave", "nombre", "aspecto", "etiquetaAspecto", "polaridad" }]`.
- **Frontend:** el formulario del detalle de producto (`OpinionesProducto`) las ofrece agrupadas por aspecto (máximo 5; elegir la otra polaridad reemplaza la anterior) y las muestra en cada reseña. Si no cargan, publica sin ellas y no envía el campo. Al editar, las etiquetas desactivadas no se ofrecen y se quitan al guardar. Los formularios de la portada, `/resenas` y el modal de ficha técnica todavía no las envían, así que no las cambian.
- **Métricas:** desde la fase 4 se cuentan en `GET /api/productos/resumen-experiencia` (§35.1, campo `aspectos`), solo con reseñas válidas y sin las etiquetas desactivadas (D10).
