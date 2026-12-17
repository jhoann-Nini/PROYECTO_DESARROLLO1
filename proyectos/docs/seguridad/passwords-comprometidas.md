# Comprobación gratuita de contraseñas comprometidas

## Qué se implementa

TecReview consulta Have I Been Pwned Pwned Passwords al registrar una cuenta y al guardar una contraseña nueva desde el flujo de recuperación de cuenta.

La consulta usa el modelo **k-anonymity**:
1. El navegador calcula SHA-1 de la contraseña mediante Web Crypto.
2. Solo envía los primeros cinco caracteres hexadecimales del hash al endpoint `/range/{prefix}`.
3. Compara localmente el sufijo completo con los resultados.
4. No envía la contraseña ni el hash completo y no guarda la contraseña en almacenamiento.

La petición usa `Add-Padding: true`, `cache: no-store` y `referrerPolicy: no-referrer`.

## Comportamiento ante fallos

La operación se bloquea si la contraseña aparece en el corpus o si el servicio no está disponible. Se muestra un mensaje para elegir otra contraseña o volver a intentarlo más tarde. Esta decisión evita que el flujo de la interfaz omita silenciosamente la comprobación.

## Alcance y riesgo residual

Esta integración es un **control compensatorio en el frontend**, no activa la protección nativa de Supabase Auth. La clave pública/anon de Supabase permite que un cliente modificado invoque directamente los endpoints de Auth; por tanto, una comprobación en el navegador puede eludirse fuera de los formularios oficiales de TecReview.

Para imponer el control también ante llamadas directas sería necesario interponer un flujo de autenticación server-side que controle todos los caminos de alta y cambio de contraseña, o habilitar la protección nativa de Supabase (no disponible en el plan Free). No se incorpora una clave service-role ni se cambia el plan del proyecto.

## Pruebas

- Detección de un hash conocido comprometido.
- Verificación de que la petición solo contiene el prefijo de cinco caracteres.
- Contraseña ausente de los resultados.
- Error HTTP y fallo de red: bloqueo seguro.
- Integración del bloqueo en el formulario de registro.

## Estado del Security Advisor

La advertencia **Leaked Password Protection Disabled** puede seguir apareciendo porque el ajuste nativo de Supabase permanece deshabilitado en el plan Free. La integración propia debe documentarse como mitigación parcial y no como sustitución equivalente de la función nativa.
