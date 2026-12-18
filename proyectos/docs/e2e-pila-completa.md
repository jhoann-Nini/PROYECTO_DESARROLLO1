# E2E de pila completa — TecReview

La capa `pila-completa` ejecuta Playwright contra Next.js y Spring Boot reales, conectados a un PostgreSQL desechable con la cadena de migraciones del proyecto. No utiliza Supabase, Render, Vercel ni credenciales/datos de producción.

## Qué valida

- Reportes y decisiones de moderación del foro.
- Reincidencia y restricciones reales de PostgreSQL.
- Notificaciones generadas por acciones de la comunidad.
- Señales de comportamiento y estados de cuentas.
- Permisos, auditoría y transiciones que dependen del esquema real.

La cobertura de interfaz para revisión automática de reseñas y apelaciones de reseñas también está en `e2e/simulada/moderacion-resenas.spec.ts`; esa suite complementa, pero no reemplaza, la capa de pila completa.

## Ejecución local

Requisitos: Docker, Node.js 22, Java 21 y dependencias del frontend instaladas.

Desde la raíz del repositorio:

```bash
docker run -d --name tecreview-pg-e2e \
  -e POSTGRES_DB=postgres \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=local \
  -p 55433:5432 postgres:17-alpine
```

Espera a que PostgreSQL complete la inicialización. La imagen oficial levanta un servidor temporal durante `initdb`; no basta con que el primer `pg_isready` responda. Espera el segundo mensaje `database system is ready to accept connections` y comprueba:

```bash
docker exec tecreview-pg-e2e pg_isready -U postgres -d postgres
```

Prepara la baseline sintética y aplica las migraciones 001–042:

```bash
E2E_PG_CONTENEDOR=tecreview-pg-e2e \
E2E_PG_DB=postgres \
node proyectos/backend/scripts/preparar-postgres-e2e.mjs
```

Ejecuta Playwright desde el frontend:

```bash
cd proyectos/frontend
E2E_PG_CONTENEDOR=tecreview-pg-e2e \
E2E_PG_URL=jdbc:postgresql://127.0.0.1:55433/postgres \
E2E_PG_PASSWORD=local \
npm run test:e2e:pila
```

Playwright inicia automáticamente Spring Boot, Next.js y un JWKS local. La base usa el usuario `postgres` y la contraseña sintética `local`; no reutilices estos valores fuera del entorno de prueba.

Al terminar:

```bash
docker rm -f tecreview-pg-e2e
```

## CI

El job `E2E (pila completa, PostgreSQL 17)` de `.github/workflows/ci.yml`:

1. Espera a que PostgreSQL 17 complete `initdb`.
2. Ejecuta `preparar-postgres-e2e.mjs`, que crea la baseline, siembra los fixtures sintéticos y aplica los 43 archivos SQL ejecutables (incluidas las dos migraciones 032).
3. Comprueba las 43 entradas de `schema_version`, RLS en todas las tablas públicas y ausencia de privilegios directos de `anon` y `authenticated`.
4. Ejecuta `npm run test:e2e:pila` contra backend, frontend y PostgreSQL reales.
5. Sube el informe de Playwright si falla y elimina el contenedor al terminar.

El job depende de que pasen las suites H2, PostgreSQL, frontend y E2E simulada. Cada ejecución crea su propia base desechable; no modifica ningún entorno persistente.

## Límites de seguridad

- Los usuarios y reseñas de la baseline son sintéticos.
- Los productos se siembran a partir de los fixtures incluidos en las migraciones 035–038; la 042 añade 22 productos más con sus ofertas.
- El contenedor se crea y elimina dentro de la ejecución.
- No configurar una URL de Supabase ni copiar secretos de desarrollo/producción en estas variables.
