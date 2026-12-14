# Verificación confiable del correo en Supabase Auth

## Objetivo

TecReview solo acepta el claim superior `email_verified: true` en el access token. El claim lo genera Supabase Auth mediante un Custom Access Token Hook que consulta `auth.users.email_confirmed_at`.

No se utiliza `user_metadata.email_verified` ni `raw_user_meta_data` para autorizar. Esa metadata es editable por el usuario y no constituye una fuente de confianza.

## Activación requerida en el proyecto Supabase

> **Orden obligatorio:** primero aplicar y activar el hook; después desplegar el backend que exige el claim. Si se despliega el backend antes, las sesiones actuales sin el claim serán rechazadas.

1. En el proyecto Supabase **DESARROLLO1**, abrir el SQL Editor.
2. Ejecutar el contenido de [003_custom_access_token_email_verified.sql](sql/003_custom_access_token_email_verified.sql).
3. Abrir **Authentication → Hooks**.
4. Activar **Custom Access Token** y seleccionar la función PostgreSQL `public.custom_access_token_hook`.
5. Guardar y comprobar que el hook quede habilitado.
6. Solo después, integrar y desplegar el backend de esta rama.

El hook agrega el claim superior `email_verified` a cada access token nuevo:
- `true` si `auth.users.email_confirmed_at` tiene fecha.
- `false` si no existe confirmación o no se encuentra el usuario.

## Comportamiento del backend

El backend valida el claim superior en la cadena JWT para todas las rutas protegidas. Un token con el claim ausente, falso o con solo `user_metadata.email_verified=true` se rechaza con `401`. La comprobación adicional de `UsuarioService` falla cerrada con `403` si el servicio recibe un JWT sin claim confiable.

Las sesiones emitidas antes de activar el hook no contienen el nuevo claim y serán rechazadas después del despliegue del backend. El usuario deberá renovar la sesión o iniciar sesión nuevamente para obtener un token actualizado.

## Verificación manual posterior a la activación

- Cuenta confirmada: el JWT nuevo debe contener `email_verified: true` en el nivel superior.
- Cuenta sin confirmar: el JWT debe contener `email_verified: false`; no debe acceder a rutas protegidas.
- Suplantación: cambiar `user_metadata.email_verified` a `true` no debe cambiar el claim superior ni conceder acceso.
- Sesión antigua: un token sin el claim superior debe ser rechazado; al renovar la sesión, el token debe reflejar el estado actual de `auth.users.email_confirmed_at`.

No pegar ni guardar access tokens reales, service-role keys ni secretos en evidencias o comentarios de Jira.


## Evidencia de validación registrada

La revisión funcional quedó documentada el 6 de diciembre de 2026 en TEC-193 y TEC-208:

- Una sesión real recién emitida para una cuenta confirmada contenía `email_verified: true` como booleano en el nivel superior del JWT.
- Supabase Auth bloqueó el inicio de sesión de la cuenta de prueba no confirmada.
- Las pruebas del backend rechazan claim ausente, `false`, tipo string y `user_metadata.email_verified=true` sin el claim superior.
- El Custom Access Token Hook estaba habilitado y sus permisos permitían ejecutarlo a `supabase_auth_admin`, pero no a `authenticated` ni `anon`.

Las pruebas automatizadas usan tokens de prueba; no sustituyen la comprobación real del proveedor. No se guardó ni compartió ningún JWT o secreto.
