# Comunidad, fase 4: plan de implementación

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Objetivo:**
- **Señales de comportamiento automatizado:** tres señales mandan a revisión (PENDIENTE) lo que publica un posible bot:
  - más de 3 respuestas en 60 segundos;
  - una cuenta de menos de 24 horas que publica enlaces;
  - el mismo texto en varios hilos.
- **Cierre de hilos:** un moderador cierra o reabre una publicación, con motivo y auditoría. Un hilo cerrado no admite respuestas nuevas.

**Arquitectura:**
- **Sin migración.** La 030 ya admite `CERRAR` y `REABRIR` en la auditoría y valida el estado final. La 029 ya impide responder en un hilo cerrado. La 031 no deja apelarlos.
- **Señales:** un componente nuevo, `SenalesComportamientoComunidad`, las calcula con los datos de la base y un instante de referencia. Al crear, el instante es «ahora». En la cola se usa la fecha del contenido, así que la cola muestra el mismo motivo sin guardar nada nuevo.
- **Cierre:** `ModeracionComunidadService.aplicar` admite `CERRAR` y `REABRIR` solo sobre publicaciones. Hay dos endpoints nuevos y un control para moderadores en la página de la publicación.

**Tecnologías:** Spring Boot 4, JPA (`ddl-auto=validate`), PostgreSQL 17, Next.js 16, Vitest y Playwright.

**Especificación:** `proyectos/docs/superpowers/specs/2026-11-24-comunidad-design.md`, fase 4: «pruebas de cada señal» y CA-18. Las señales se definen en la sección de moderación del documento compartido, punto «Señales de comportamiento automatizado». El endpoint `PUT /api/moderacion/comunidad/{tipo}/{id}/cerrar` está en su tabla de API: responde 200, 403 si el contenido es propio, 409 si la transición no es válida y 400 si falta el motivo.

## Restricciones globales

- **Sin migración nueva:** la fase 4 no toca el esquema (sección 8 de la especificación).
- **CA-01 se mantiene:** los casos del corpus compartido dan el mismo resultado. Las señales no se calculan en `AnalizadorContenido.analizar`.
- **Una señal no es una falta:** no cuenta para la reincidencia ni bloquea a nadie. Solo deja el contenido en PENDIENTE para que lo revise un moderador.
- **`CERRAR` y `REABRIR` no son faltas ni se pueden apelar:** ya lo garantizan `ModeracionComunidadAuditoriaRepository` (criterio de falta) y `ApelacionComunidadService.APELABLES`. No se modifican.
- **Nadie modera lo suyo (RN-16):** un moderador no cierra ni reabre su propio hilo (403).
- **El motivo es obligatorio,** de 1 a 500 caracteres (`MOTIVO_MAX`).
- **Rama:** se trabaja en `nini`, encima del PR #173. El PR de la fase 4 se abre cuando el #173 esté fusionado. Claude no fusiona.

## Decisiones de diseño que se aprueban con este plan

1. **Enlaces de cuentas nuevas.** Hoy *cualquier* enlace ya da riesgo MEDIO en `AnalizadorContenido`, así que ese contenido ya queda PENDIENTE sin importar la antigüedad de la cuenta. La señal no cambia ese resultado: solo agrega el motivo «Cuenta de menos de 24 horas que publica un enlace», para que el moderador sepa por qué es sospechoso. No se propone relajar los enlaces de las cuentas antiguas, porque eso cambiaría el comportamiento actual de las reseñas y del foro.
2. **Ráfaga.** Solo cuenta respuestas (la cuota de 5 publicaciones por hora ya frena las publicaciones). Si el autor ya tiene 3 o más respuestas creadas en los últimos 60 segundos, la nueva queda PENDIENTE; las eliminadas también cuentan, igual que en las cuotas (RN-14). Se calcula después de `limites.verificarRespuesta`, que bloquea la fila del usuario, así que dos respuestas simultáneas no se saltan la señal. No se aplica al editar.
3. **Mismo texto en varios hilos:**
   - **Con qué se compara:** con el contenido (no el título) de las publicaciones y respuestas del autor en *otros* hilos, en los 30 días anteriores al instante de referencia. Se toman como máximo los 100 textos más recientes de cada tipo y se incluyen los eliminados.
   - **Cómo se compara:** se reutiliza la comparación de las reseñas, que ignora mayúsculas, tildes y puntuación y exige al menos 8 palabras. Así, textos cortos como «Gracias, me sirvió» no activan la señal.
   - **Lo que no cuenta:** repetir un texto dentro del mismo hilo.
   - **Al editar:** se aplica, igual que la señal de cuenta nueva.
4. **Motivos que se muestran en la cola,** en constantes de `SenalesComportamientoComunidad`:
   - `MOTIVO_RAFAGA` = «Más de 3 respuestas en 60 segundos»;
   - `MOTIVO_CUENTA_NUEVA_ENLACE` = «Cuenta de menos de 24 horas que publica un enlace»;
   - `MOTIVO_TEXTO_EN_VARIOS_HILOS` = «Mismo texto que otro hilo del mismo autor».

   Con al menos una señal, el riesgo que muestra la cola es como mínimo MEDIO.
5. **La cola recalcula las señales:**
   - **Instante de referencia:** la ráfaga usa la fecha de creación y solo cuenta las respuestas con un id menor. Las otras dos señales usan la fecha de edición si existe y, si no, la de creación.
   - **Resultado:** el motivo sigue apareciendo aunque ya haya pasado el minuto.
   - **Costo:** son dos o tres consultas por elemento. La cola es pequeña y se acepta.
6. **Cierre de hilos:**
   - **Endpoints:**
     - `PUT /api/moderacion/comunidad/publicaciones/{id}/cerrar`;
     - `PUT /api/moderacion/comunidad/publicaciones/{id}/reabrir`.

     Ambos reciben `{ motivo }`. Las mismas rutas sobre `respuestas/{id}` responden 404, igual que una acción desconocida.
   - **Validez:** se repiten las reglas del trigger de la 030. `CERRAR` vale si el hilo no está cerrado ni eliminado. `REABRIR` vale si está cerrado. Si no, 409.
   - **Respuesta:** `ContenidoModeradoResponse` gana el campo `cerrada`. Es `Boolean` y es `null` en las respuestas, así que el cambio solo agrega un campo al JSON.
   - **Lo que se sigue permitiendo en un hilo cerrado:** editar lo ya publicado, dar «Me gusta» y reportar. La regla RN-07 solo prohíbe responder.
7. **Interfaz de usuario:**
   - **Dónde:** en la página de la publicación, para quien cumple `puedeModerar(usuario)`, no es el autor y ve un hilo no eliminado.
   - **Qué hay:** un botón «Cerrar hilo» o «Reabrir hilo» que abre un formulario con el motivo.
   - **Lo que no cambia:** el panel de moderación. Los motivos de las señales llegan en el campo `motivos` que ya se muestra.

---

### Tarea 1: Señales de comportamiento en el backend

**Archivos:**
- Crear: `backend/src/main/java/com/example/backend/service/SenalesComportamientoComunidad.java`.
- Modificar:
  - `service/AnalizadorContenido.java`: solo expone dos métodos estáticos, sin cambiar `analizar`;
  - `service/ModeracionComunidad.java`;
  - `service/PublicacionComunidadService.java` (`crear` y `editar`);
  - `service/RespuestaComunidadService.java` (`crear` y `editar`);
  - `service/ModeracionComunidadService.java` (`colaEnRevision`);
  - `repository/RespuestaComunidadRepository.java` y `repository/PublicacionComunidadRepository.java`.
- Prueba: `backend/src/test/java/com/example/backend/controller/SenalesComportamientoIntegrationTest.java` (H2, extiende `ComunidadIntegrationTestBase`).

**Interfaces que produce:**
- **`AnalizadorContenido`:**
  - `public static boolean contieneEnlace(String texto)`: usa `PATRON_ENLACES`;
  - `public static boolean mismoTexto(String texto, Collection<String> otros)`: es la lógica actual de `duplicaOtraResena`, que pasa a llamarlo.
- **`SenalesComportamientoComunidad` (`@Component`):**
  - constantes `MAX_RESPUESTAS_RAFAGA = 3`, `VENTANA_RAFAGA_SEGUNDOS = 60`, `HORAS_CUENTA_NUEVA = 24`, `DIAS_TEXTO_REPETIDO = 30`, `MAX_TEXTOS_COMPARADOS = 100` y los tres `MOTIVO_*` de la decisión 4;
  - `List<String> paraPublicacion(Usuario autor, String contenido, Long idPublicacion, LocalDateTime referencia)`: `idPublicacion` es `null` al crear;
  - `List<String> paraRespuesta(Usuario autor, String contenido, Long idPublicacion, Long idRespuesta, LocalDateTime creacion, LocalDateTime referencia, boolean contarRafaga)`: `idRespuesta` es `null` al crear.
- **Repositorios:**
  - `RespuestaComunidadRepository.contarDelAutorEntre(Long idAutor, LocalDateTime desde, LocalDateTime hasta, Long antesDeId)`: al crear se pasa `Long.MAX_VALUE` en lugar de `null`, para no depender del tipo de un parámetro nulo en PostgreSQL;
  - `RespuestaComunidadRepository.contenidosDelAutorFueraDe(Long idAutor, Long idPublicacion, LocalDateTime desde, LocalDateTime hasta, Pageable)`;
  - `PublicacionComunidadRepository.contenidosDelAutorFueraDe(…)`, con la misma firma, ordenados por fecha descendente. `idPublicacion = -1` significa «ninguna».
- **`ModeracionComunidad`:**
  - `EstadoModeracion estadoInicial(String texto, boolean revisionPrevia, List<String> senales)`;
  - `estadoTrasEdicion(EstadoModeracion actual, String texto, boolean revisionPrevia, List<String> senales)`.

  Con señales, el resultado es PENDIENTE. Las firmas actuales se mantienen y delegan con `List.of()`.

- [ ] **Paso 1: pruebas que fallan**, en `SenalesComportamientoIntegrationTest`:
  - **Ráfaga:**
    - `cuartaRespuestaEnUnMinutoQuedaPendiente`: 3 PUBLICADA y la cuarta PENDIENTE;
    - `cuartaRespuestaPasadoElMinutoSePublica`: se mueve `fecha_creacion` de las tres primeras 61 segundos atrás;
    - `rafagaCuentaRespuestasEliminadas`.
  - **Cuenta nueva:**
    - `cuentaNuevaConEnlaceMuestraMotivoEnLaCola`: la cola trae `MOTIVO_CUENTA_NUEVA_ENLACE` además de `MOTIVO_ENLACE`;
    - `cuentaAntiguaConEnlaceNoMuestraMotivoDeCuentaNueva`: `fecha_registro` de hace 25 horas; sigue PENDIENTE por el enlace (decisión 1).
  - **Texto repetido:**
    - `mismoTextoEnOtroHiloQuedaPendiente`: texto de 8 palabras como respuesta en el hilo A y luego en el hilo B;
    - `mismoTextoEnElMismoHiloNoEsSenal`;
    - `textoCortoRepetidoNoEsSenal`: «Gracias, me sirvió mucho» en dos hilos se publica;
    - `publicacionConElTextoDeOtraPublicacionQuedaPendiente`;
    - `editarParaCopiarOtroHiloVuelveAPendiente`.
  - **Cola y límites:**
    - `colaMuestraSenalDeRafagaDespuesDelMinuto`: tras mover las fechas, la cuarta sigue con `MOTIVO_RAFAGA` y riesgo `MEDIO`;
    - `senalNoCuentaComoFalta`: después de la ráfaga, `ReincidenciaService` da 0 faltas.
- [ ] **Paso 2: comprobar que fallan.** Ejecutar `cd backend && ./mvnw test -Dtest=SenalesComportamientoIntegrationTest`. Resultado esperado: fallan por las clases y los métodos que faltan.
- [ ] **Paso 3: implementar.**
  - En `RespuestaComunidadService.crear`, las señales se calculan después de `limites.verificarRespuesta(autor)`, con `referencia = PublicacionComunidad.ahora()`.
  - En `colaEnRevision`, las señales se suman a `motivos` sin repetir. El riesgo es el máximo entre el análisis y `MEDIO` si hay señales.
- [ ] **Paso 4: comprobar que pasan.** Ejecutar esa suite y la suite H2 completa (`./mvnw test`), incluidos `ResenaModerationServiceCorpusTest` (CA-01) y `ComunidadNoAfectaCalificacionesTest`. Resultado esperado: todo pasa.
- [ ] **Paso 5: commit** `feat(comunidad): señales de comportamiento automatizado`.

### Tarea 2: Cierre y reapertura de hilos en el backend

**Archivos:**
- Modificar:
  - `controller/ModeracionComunidadController.java`: un mapa de acciones de publicación con `cerrar` y `reabrir`; el de respuestas no cambia;
  - `service/ModeracionComunidadService.java` (`aplicar`);
  - `dto/comunidad/ContenidoModeradoResponse.java` (campo `Boolean cerrada`).
- Pruebas:
  - `controller/ModeracionComunidadIntegrationTest.java` (H2);
  - `controller/ModeracionComunidadPostgresTest.java` (`postgres-real`).

**Interfaces que produce:**
- **Endpoints:**
  - `PUT /api/moderacion/comunidad/publicaciones/{id}/cerrar`, con `{ motivo }`;
  - `PUT /api/moderacion/comunidad/publicaciones/{id}/reabrir`, con `{ motivo }`.

  Los dos responden con `ContenidoModeradoResponse`, que incluye `cerrada`.
- **Errores:** `400` motivo vacío o de más de 500; `403` hilo propio o sin rol; `404` publicación inexistente o la ruta sobre una respuesta; `409` transición inválida.

- [ ] **Paso 1: pruebas que fallan**, en H2:
  - `cerrarHiloAuditaYBloqueaRespuestas`: 200 y `cerrada=true`; el historial trae `CERRAR` con el motivo; `POST` de una respuesta da 409;
  - `reabrirHiloPermiteResponderDeNuevo`;
  - `cerrarHiloYaCerrado409` y `reabrirHiloAbierto409`;
  - `cerrarHiloEliminado409`;
  - `cerrarHiloPropio403`;
  - `cerrarSinMotivo400`;
  - `cerrarRespuesta404`;
  - `usuarioSinRolNoCierra403`;
  - `hiloCerradoAdmiteMeGustaYReporte`;
  - `cerrarNoCuentaComoFaltaNiEsApelable`: el autor tiene 0 faltas; la decisión no aparece en `GET /api/comunidad/apelaciones/mias`, que filtra por `APELABLES`; y apelarla con `POST /api/comunidad/apelaciones` no la acepta (se fija el código que ya devuelve la comprobación de `APELABLES`);
  - `ocultarDespuesDeCerrarSigueSiendoApelable`: el `CERRAR` posterior no pasa a ser «la decisión más reciente».
- [ ] **Paso 2: pruebas `postgres-real`:**
  - `cerrarYReabrirPasanLosTriggers`: con `SET CONSTRAINTS ALL IMMEDIATE`, como en la fase 3;
  - `cambiarCerradaSinAuditoriaFalla`: un `UPDATE` directo de `cerrada` lo rechaza la 030.
- [ ] **Paso 3: comprobar que fallan.** Ejecutar `./mvnw test -Dtest=ModeracionComunidadIntegrationTest`. Resultado esperado: fallan.
- [ ] **Paso 4: implementar.**
  - **Validez en `aplicar`:**
    - `CERRAR`: `p != null && !p.isCerrada() && !eliminada`;
    - `REABRIR`: `p != null && p.isCerrada()`;
    - el cambio es `p.setCerrada(accion == CERRAR)`.
  - **Texto revisado de la auditoría:** el mismo que el resto de decisiones (título y contenido).
- [ ] **Paso 5: comprobar que pasan.** Ejecutar la suite H2 completa y las `postgres-real` de moderación contra el PostgreSQL local, en la base `limpia` del contenedor de pruebas, como en la fase 3. Resultado esperado: todo pasa.
- [ ] **Paso 6: commit** `feat(comunidad): cerrar y reabrir hilos`.

### Tarea 3: Frontend

**Archivos:**
- Crear:
  - `frontend/src/components/comunidad/ModerarHilo.tsx`;
  - `frontend/src/components/comunidad/ModerarHilo.test.tsx`.
- Modificar:
  - `frontend/src/app/comunidad/publicacion/[id]/DetallePublicacionCliente.tsx` (y su prueba);
  - `frontend/src/services/api.ts`;
  - `frontend/src/types/comunidad.ts`.

**Interfaces que produce:**
- **Tipos:** `type DecisionHiloComunidad = "cerrar" | "reabrir"`. `ContenidoModeradoComunidad` gana `cerrada: boolean | null`. Si un `Record<AccionModeracionComunidad, string>` exige etiquetas, se agregan «Hilo cerrado» y «Hilo reabierto».
- **API:** `cambiarCierreHilo(idPublicacion: number, decision: DecisionHiloComunidad, motivo: string): Promise<ContenidoModeradoComunidad>`.
- **Componente:** `ModerarHilo({ idPublicacion, cerrada, onCambio(cerrada: boolean) })`:
  - botón «Cerrar hilo» o «Reabrir hilo»;
  - formulario con «Motivo» (obligatorio, hasta 500 caracteres, con contador);
  - botones «Confirmar» y «Cancelar»;
  - al cerrar el formulario, el foco vuelve al botón.

- [ ] **Paso 1: pruebas que fallan:**
  - **`ModerarHilo`:**
    - `cerrarExigeMotivo`;
    - `cerrarLlamaALaApiYAvisa`: anuncia «Hilo cerrado» en `role="status"` y llama a `onCambio(true)`;
    - `conflicto409MuestraElMensajeDelServidor`;
    - `escapeCancelaYDevuelveElFoco`.
  - **`DetallePublicacionCliente`:**
    - `moderadorVeCerrarHilo`;
    - `autorModeradorNoVeCerrarHilo`;
    - `usuarioSinRolNoVeCerrarHilo`;
    - `alCerrarDesapareceElFormularioDeRespuesta`.
- [ ] **Paso 2: implementar.**
- [ ] **Paso 3: ejecutar** `npx tsc --noEmit`, `npm run lint`, `npm test` y `npm run build`. Resultado esperado: todo pasa.
- [ ] **Paso 4: commit** `feat(comunidad): control de cierre de hilos para moderadores`.

### Tarea 4: Pruebas E2E

- [ ] **Paso 1: capa simulada** (`frontend/e2e/simulada/cierre-hilos.spec.ts`):
  1. La moderadora abre una publicación de Ana, cierra el hilo con un motivo y ve «Esta publicación está cerrada».
  2. Ana entra y no ve el formulario de respuesta.
- [ ] **Paso 2: pila completa** (`frontend/e2e/pila-completa/senales-comportamiento.spec.ts`), con el backend y los triggers reales:
  1. Bruno envía 4 respuestas seguidas por la API. La cuarta queda en revisión.
  2. La moderadora la ve en la cola con «Más de 3 respuestas en 60 segundos».
  3. La moderadora cierra el hilo y una respuesta nueva de Bruno da 409.
- [ ] **Paso 3: ejecutar** `npm run test:e2e` y `npm run test:e2e:pila`, con `E2E_PG_CONTENEDOR` y `E2E_PG_PASSWORD` del contenedor de pruebas. Resultado esperado: todo pasa.
- [ ] **Paso 4: commit** `test(comunidad): E2E de señales y cierre de hilos`.

### Tarea 5: Documentación, revisión y PR

- [ ] **Paso 1: documentar.**
  - `docs/api.md`: endpoints de cierre en la sección de moderación de la comunidad, el campo `cerrada` y las señales en la creación de publicaciones y respuestas.
  - `frontend/docs/comunidad.md`.
  - Skill `moderacion-inteligente`: las tres señales, sus umbrales y que no son faltas; `CERRAR` y `REABRIR`.
- [ ] **Paso 2: ejecutar los comandos de CA-18,** las pruebas `postgres-real` y las E2E de las dos capas. Resultado esperado: todo pasa.
- [ ] **Paso 3: punto de control 2.** Revisión independiente de la rama. Los hallazgos críticos o importantes se corrigen con una prueba que primero falla.
- [ ] **Paso 4: push y PR** cuando el #173 esté fusionado, con la evidencia y el aviso de que no hay migración. No se fusiona.

## Puntos de atención en la revisión

1. **Un moderador cierra su propio hilo.** Debe dar 403, no 409. Prueba: `cerrarHiloPropio403` (Tarea 2).
2. **La señal desaparece de la cola cuando pasa el minuto.** No debe pasar: la cola recalcula con la fecha de creación. Prueba: `colaMuestraSenalDeRafagaDespuesDelMinuto` (Tarea 1).
3. **Un bot borra sus respuestas para esquivar la ráfaga.** Las eliminadas cuentan. Prueba: `rafagaCuentaRespuestasEliminadas` (Tarea 1).
4. **Frases cortas habituales en muchos hilos** («Gracias, me sirvió mucho»). No deben ir a revisión. Prueba: `textoCortoRepetidoNoEsSenal` (Tarea 1).
5. **Se cierra un hilo mientras alguien escribe su respuesta.** Al enviar, recibe 409 con «La publicación se cerró o se eliminó mientras respondías.», no un 500. Ya lo cubre el trigger de la 029. Prueba: `cerrarYReabrirPasanLosTriggers` incluye responder después de cerrar (Tarea 2).
