# Manual de Usuario - TecReview

## 1. Información general

**Nombre del proyecto:** TecnoReview

**Tipo de sistema:** Plataforma web de reseñas y comparación tecnológica.

**Objetivo:** Permitir a los usuarios consultar productos tecnológicos, buscar información, revisar opiniones y valoraciones, comparar productos y consultar establecimientos relacionados.

**Estado:** En desarrollo.

---

# 2. Introducción

TecnoReview es una plataforma web orientada a la consulta y comparación de productos tecnológicos.

El sistema permite que los usuarios encuentren información sobre diferentes productos, consulten sus características, revisen opiniones de otros usuarios y realicen comparaciones.

Además, la plataforma contempla información sobre establecimientos donde pueden encontrarse productos tecnológicos y permite consultar su ubicación mediante Google Maps.

---

# 3. Requisitos para utilizar el sistema

Para utilizar TecnoReview se necesita:

- Un computador, tablet o teléfono.
- Un navegador web actualizado.
- Conexión a Internet.
- JavaScript habilitado en el navegador.

Algunas funciones requieren una cuenta registrada.

---

# 4. Tipos de usuario

TecnoReview contempla los siguientes perfiles:

| Perfil                           | Descripción |
|---                               |---|
| Visitante                        | Puede consultar información pública sin iniciar sesión. |
| Usuario registrado               | Puede utilizar funciones relacionadas con reseñas y valoraciones. |
| Administrador                    | Puede administrar información del sistema según sus permisos. |
| Representante de establecimiento | Puede gestionar información de establecimientos según los permisos definidos. |

Los permisos definitivos pueden variar de acuerdo con la implementación final del sistema.

---

# 5. Acceso a la plataforma

El usuario debe ingresar a la dirección web correspondiente a TecnoReview.

La página principal mostrará las opciones disponibles para consultar productos y utilizar las funciones de la plataforma.

La interfaz estará diseñada para adaptarse a diferentes tamaños de pantalla.

---

# 6. Página principal

La página principal permitirá acceder a las funcionalidades principales.

Entre las opciones previstas se encuentran:

- Productos.
- Categorías.
- Marcas.
- Búsqueda.
- Comparador.
- Establecimientos.
- Inicio de sesión.
- Registro.

La distribución visual definitiva dependerá de la implementación del frontend.

---

# 7. Registro de usuario

Para utilizar las funciones que requieren una cuenta, el usuario debe registrarse.

## Paso 1

Seleccionar la opción:

```text
Registrarse
```

Paso 2

Completar los datos solicitados.

Por ejemplo:

Nombre
Correo electrónico
Contraseña
Paso 3

Enviar el formulario.

El sistema validará la información proporcionada.

Paso 4

Si la información es correcta, el usuario será registrado.

Después podrá iniciar sesión utilizando sus credenciales.

---

# 8. Inicio de sesión

Para iniciar sesión:

Seleccionar Iniciar sesión.
Introducir el correo electrónico.
Introducir la contraseña.
Seleccionar el botón correspondiente.

Ejemplo:

Correo:
<usuario@example.com>

Contraseña:
********

[ Iniciar sesión ]

Si los datos son correctos, el sistema permitirá acceder a las funciones correspondientes al usuario.

Si existe un error, el sistema deberá mostrar un mensaje informativo.

---

# 9. Consulta de productos

Los visitantes y usuarios registrados podrán consultar los productos disponibles.

Para hacerlo:

Entrar a la sección Productos.
Revisar el listado.
Seleccionar el producto que se desea consultar.

La lista puede mostrar información resumida como:

Nombre
Marca
Categoría
Información básica

---

# 10. Búsqueda de productos

TecnoReview contará con una función de búsqueda.

El usuario podrá introducir el nombre o término que desea encontrar.

Ejemplo:

Buscar:
laptop

El sistema mostrará los productos relacionados con la búsqueda.

La búsqueda estará orientada a facilitar la localización de productos dentro del catálogo.

---

# 11. Filtros

Los productos podrán organizarse utilizando filtros.

Entre los filtros contemplados se encuentran:

Categoría.
Marca.

Ejemplo:

Categoría:
Portátiles

Marca:
Lenovo

Los filtros disponibles dependerán de la información registrada en el sistema.

**Mejor valorados.** En el catálogo, la casilla «4 estrellas o más» deja solo los productos con ese promedio. La opción «Mejor valorados» de «Ordenar por» (catálogo y favoritos) pone primero los de mejor calificación; un producto con muy pocas opiniones puede quedar por debajo de otro con más opiniones y un promedio algo menor. Los productos sin opiniones van al final.

## 11.1 Buscar por presupuesto desde la página principal

1. Ajusta la barra «Presupuesto máximo» al límite deseado en pesos colombianos.
2. Pulsa «Filtrar por presupuesto» o termina el ajuste con ratón, tacto o
   teclado. Se abrirá el catálogo general con ese máximo.
3. Verás productos de cualquier categoría cuyo precio registrado sea menor o
   igual al presupuesto. Los productos sin precio no se consideran dentro del
   límite.
4. Puedes seguir usando búsqueda, categorías, marcas y orden. Para retirar el
   presupuesto, quita el chip «Hasta… COP» o limpia los filtros.

«Destacados para ti» no se filtra ni cambia sus productos al ajustar o confirmar
el presupuesto. La búsqueda de la página principal tampoco se lleva al catálogo
al confirmar ese límite.

El enlace conserva el presupuesto inicial, por ejemplo
`/productos?precioMax=4000000`. Los ajustes posteriores de filtros son locales;
recargar ese enlace vuelve a aplicar el presupuesto inicial. Para abrir sin
límite, usa `/productos` sin parámetros.

---

# 12. Consulta por categoría

El usuario podrá consultar productos agrupados por categorías.

Algunas categorías podrían incluir:

Portátiles
Celulares
Tablets

La lista definitiva de categorías dependerá de los datos registrados durante el desarrollo.

El usuario podrá seleccionar una categoría para consultar los productos relacionados.

## 12.1 Navegación por categorías en el catálogo

En la página principal, la fila de categorías funciona como acceso directo: al
seleccionar un chip (por ejemplo, «Celulares») se abre una página propia de esa
categoría.

Cada página de categoría:

- Muestra el nombre, la descripción y el número de productos encontrados.
- Lista los productos reales registrados en el catálogo para esa categoría.
- Permite buscar dentro de la categoría por nombre, marca o descripción.
- Permite ordenar los resultados por nombre o por precio.
- Abre la ficha técnica del producto al seleccionarlo.
- Incluye un botón para volver al catálogo principal.

Rutas disponibles:

- `/categorias/celulares`
- `/categorias/tablets`
- `/categorias/portatiles`
- `/categorias/auriculares`

El botón «Todos» de la página principal no abre una página nueva: restablece el
catálogo completo en la misma vista.

Si una categoría no tiene productos registrados, la página lo indica en lugar de
mostrar datos de ejemplo. Si el servidor no responde, se muestra un mensaje de
error con la opción «Reintentar».

El contenido de cada página depende de las categorías que existan realmente en la
base de datos; si una categoría cambia de nombre o se elimina, la página puede
mostrar «Categoría no encontrada».

---

# 13. Consulta por marca

El sistema permitirá consultar información relacionada con las marcas registradas.

Por ejemplo:

Lenovo
Samsung
Apple

Las marcas mostradas dependerán del catálogo disponible.

---

# 14. Detalle del producto

Al seleccionar un producto, el usuario podrá acceder a una página de detalle.

Esta página podrá mostrar:

Nombre.
Descripción.
Marca.
Categoría.
Características.
Valoraciones.
Reseñas.
Opiniones positivas.
Opiniones negativas.
Información relacionada con establecimientos.

La información exacta dependerá de los datos registrados para cada producto.

---

# 15. Reseñas

Los usuarios registrados podrán registrar reseñas sobre productos.

Para crear una reseña:

Iniciar sesión.
Buscar el producto.
Entrar al detalle del producto.
Seleccionar la opción para agregar una reseña.
Escribir el contenido.
Enviar la reseña.

Los demás usuarios ven el primer nombre y una inicial (por ejemplo, «Juan P.»),
no el nombre completo. Si la reseña queda en revisión, se rechaza o se oculta,
su autor la sigue viendo con su estado en la ficha del producto y en
«Mis reseñas» del perfil.

Ejemplo:

Título:
Buena experiencia

Comentario:
El producto tiene buen rendimiento para estudiar.

El sistema validará la información antes de almacenarla.

---

# 16. Valoraciones

Los usuarios registrados podrán valorar productos.

La escala definitiva de valoración será establecida durante la implementación.

Por ejemplo:

1 ★
2 ★
3 ★
4 ★
5 ★

El usuario seleccionará la valoración correspondiente y enviará la información.

El sistema almacenará la valoración asociada al usuario y al producto.

---

# 17. Opiniones positivas y negativas

El sistema contempla la posibilidad de mostrar aspectos positivos y negativos relacionados con los productos.

Estos aspectos pueden ayudar a los usuarios a identificar características favorables y desfavorables mencionadas en las reseñas.

Ejemplo:

Aspectos positivos

- Buena batería
- Buena pantalla

Aspectos negativos

- Cargador lento

La forma definitiva de registrar y presentar esta información dependerá de la implementación.

---

# 18. Comparación de productos

Una de las funciones principales de TecnoReview será la comparación de productos.

Para realizar una comparación:

Seleccionar la sección Comparador.
Seleccionar los productos que se desean comparar.
Confirmar la selección.
Revisar la información presentada.

La comparación permitirá visualizar información de varios productos de manera conjunta.

Ejemplo conceptual:

              Producto A       Producto B

Marca         Marca A          Marca B
Categoría     Portátil         Portátil
Característica A
Característica B
Valoración

Las características mostradas dependerán de la categoría de los productos.

## 18.1 Seleccionar productos de la misma categoría

El comparador permite seleccionar hasta cuatro productos. El primero fija la
categoría: los siguientes deben pertenecer a esa misma categoría registrada en
el catálogo.

- En `/comparador`, el selector muestra únicamente productos compatibles con
  la selección actual.
- Desde una ficha, «Agregar al comparador» se bloquea si el producto pertenece
  a otra categoría y se explica el motivo. Puedes ir a «Ver comparador» para
  vaciar la selección y empezar con otra categoría.
- Al quitar el último producto o pulsar «Vaciar comparador», se libera la
  categoría.
- La selección se conserva en este navegador. Si una selección antigua mezcla
  categorías, se mantiene el primer producto válido y los de su misma
  categoría; se informa de la depuración. También se quitan productos que ya
  no están en el catálogo.
- Si no se puede consultar el catálogo desde la ficha, no se agregan productos
  sin validar. La selección se conserva y aparece «Reintentar comparador».

## 18.2 Filas técnicas según la categoría

La tabla conserva precio, disponibilidad, marca y categoría. Las filas técnicas
se adaptan a los productos seleccionados y muestran únicamente características
registradas:

- En auriculares se muestran datos de audio, como transductores, ANC,
  micrófonos, autonomía o códecs, cuando existen. No se presentan filas de
  pantalla, RAM o cámaras de móvil.
- En portátiles pueden aparecer GPU, puertos o webcam; en celulares y tablets
  se mantienen sus características pertinentes.
- Si un producto tiene un dato y otro no, el segundo muestra «Sin dato». Si
  ninguno lo tiene, no se añade esa fila.
- Cuando faltan todas las características técnicas, se informa y solo se
  muestran los datos generales. No se rellenan especificaciones de ejemplo.
- Debajo de cada dato se indica cómo se compara: «Mayor es mejor», «Dato
  informativo: no señala un ganador» o el motivo por el que no se compara.
- «Solo diferencias» muestra también los datos informativos que son distintos
  (por ejemplo, el procesador) y oculta filas iguales sin cambiar la selección ni la
  sugerencia informativa. La cantidad de información registrada no es una
  puntuación de calidad.

---

## 18.3 Navegación en el móvil

La barra inferior lleva a Inicio, Catálogo, Comparador y Comunidad. El botón
«Más» abre Reseñas, Blog, Favoritos y Perfil. En la portada, el nombre, «Cerrar
sesión» y «Administración» solo aparecen en pantallas anchas; en el móvil están
en el perfil.

## 18.4 Una opinión por producto

Cada usuario tiene una sola opinión por producto. Si ya hay una y se publica
otra, la aplicación avisa y pide elegir entre «Reemplazar mi opinión» y
«Conservar la anterior». Nada se reemplaza sin confirmarlo.

## 18.5 Filtros del catálogo

La búsqueda, los filtros, el orden y la página quedan en la dirección del
navegador. Al volver de un producto siguen puestos, y el enlace se puede
compartir. Al pulsar «Productos» en el menú, el catálogo se abre sin filtros.

Dos características se calculan con la ficha técnica, y basta con que una
versión del producto las cumpla:

- «Alto rendimiento»: por la gama del procesador. En portátiles, series H, HX y
  HS, Apple Pro o Max y Snapdragon X Elite.
- «Gran batería»: 5000 mAh o más en celulares; en tablets, portátiles y
  audífonos, 12 horas o más según el fabricante. Si el fabricante no publica el
  dato (por ejemplo, los mAh de los iPhone), el producto no aparece.

## 18.6 Recordar sesión

Con «Recordar sesión» marcada, como viene por defecto, la sesión sigue abierta
al volver. Sin marcarla, se cierra al cerrar la pestaña: conviene en
computadores compartidos.

---

# 19. Consulta de establecimientos

TecnoReview contempla una sección para consultar establecimientos relacionados con productos tecnológicos.

El usuario podrá consultar información como:

Nombre.
Dirección.
Información de contacto.
Productos relacionados.
Ubicación.

La información disponible dependerá de los establecimientos registrados.

---

# 20. Consulta de ubicación

Cuando un establecimiento tenga información de ubicación disponible, el usuario podrá consultar su localización mediante Google Maps.

El flujo será:

Establecimiento
      ↓
Consultar ubicación
      ↓
Google Maps
      ↓
Visualización del mapa

La interfaz definitiva dependerá de la integración realizada durante el desarrollo.

---

# 21. Funciones del administrador

El administrador podrá acceder a funciones de gestión según los permisos establecidos.

Entre las operaciones previstas se encuentran:

Gestionar productos.
Gestionar categorías.
Gestionar marcas.
Gestionar establecimientos.
Gestionar usuarios y roles, cuando corresponda.

Las operaciones de administración requieren autenticación y autorización.

---

# 22. Gestión de productos

Un usuario autorizado podrá administrar productos.

Las operaciones principales son:

Crear
Consultar
Actualizar
Eliminar

Para crear un producto se deberá introducir la información solicitada.

Para modificarlo, se seleccionará el producto correspondiente y se actualizarán sus datos.

Para eliminarlo, el sistema deberá solicitar o aplicar la confirmación correspondiente.

---

# 23. Gestión de categorías

Los usuarios con permisos administrativos podrán gestionar las categorías.

Las operaciones contempladas son:

Crear categoría
Consultar categorías
Actualizar categoría
Eliminar categoría

Las categorías deben mantenerse organizadas para facilitar la búsqueda y clasificación de productos.

---

# 24. Gestión de marcas

Los usuarios autorizados podrán administrar las marcas.

Las operaciones contempladas son:

Crear marca
Consultar marcas
Actualizar marca
Eliminar marca

---

# 25. Gestión de establecimientos

Los usuarios autorizados podrán gestionar la información de establecimientos.

Los datos pueden incluir:

Nombre
Dirección
Teléfono
Ubicación
Información relacionada

Los campos definitivos dependerán del modelo de datos implementado.

---

# 26. Cierre de sesión

Cuando el usuario haya terminado de utilizar una cuenta, deberá seleccionar:

Cerrar sesión

Esto finalizará la sesión actual de acuerdo con el mecanismo de autenticación implementado.

Se recomienda cerrar sesión cuando se utilice TecnoReview desde un dispositivo compartido.

---

# 27. Mensajes de error

El sistema debe mostrar mensajes claros cuando una operación no pueda realizarse.

Ejemplos:

"Producto no encontrado."

"Los datos ingresados no son válidos."

"Debe iniciar sesión para realizar esta acción."

"No tiene permisos para realizar esta operación."

"Ha ocurrido un error. Intente nuevamente."

Los mensajes definitivos dependerán de la implementación.

---

# 28. Problemas comunes

No puedo iniciar sesión

Verificar:

Correo electrónico.
Contraseña.
Conexión a Internet.

Si el problema continúa, se debe verificar que la cuenta haya sido registrada correctamente.

No encuentro un producto

Se recomienda:

Revisar la escritura del nombre.
Utilizar términos más generales.
Revisar las categorías.
Revisar los filtros.
No puedo publicar una reseña

Verificar que:

La sesión esté iniciada.
El producto exista.
El formulario esté completo.
La información ingresada sea válida.
No puedo administrar un producto

Es posible que el usuario no tenga los permisos necesarios.

Las operaciones administrativas están restringidas según el rol.

No aparece la ubicación

Verificar:

Que el establecimiento tenga información de ubicación.
Que exista conexión a Internet.
Que la integración con Google Maps esté disponible.

---

# 29. Uso responsable de las reseñas

Las reseñas deben utilizarse de manera responsable.

Se recomienda:

Escribir opiniones relacionadas con el producto.
Utilizar lenguaje respetuoso.
Evitar información personal de terceros.
Evitar contenido ofensivo.
Proporcionar información útil para otros usuarios.

El sistema podrá establecer reglas adicionales para la publicación de contenido.

---

# 30. Privacidad y seguridad

Los usuarios deben evitar compartir públicamente información sensible dentro de las reseñas.

No se deben publicar:

Contraseñas.
Datos bancarios.
Información privada de terceros.
Credenciales de acceso.
Claves de API.

Las credenciales de acceso deben mantenerse privadas.

---

# 31. Flujo general de uso

Un usuario típico puede utilizar TecnoReview de la siguiente manera:

          Inicio
             ↓
      Buscar producto
             ↓
       Aplicar filtros
             ↓
       Ver producto
             ↓
     ┌───────┴────────┐
     ↓                ↓
 Consultar        Comparar
 reseñas          productos
     ↓                ↓
 Valorar             ↓
 producto             ↓
     └───────┬────────┘
             ↓
     Consultar establecimiento
             ↓
       Ver ubicación
             ↓
            Fin

# 32. Flujo para un usuario registrado

Registro
   ↓
Inicio de sesión
   ↓
Consulta de productos
   ↓
Búsqueda
   ↓
Detalle del producto
   ↓
Reseña / valoración
   ↓
Comparación
   ↓
Consulta de establecimientos
   ↓
Cerrar sesión

---

# 33. Recomendaciones de uso

Para aprovechar correctamente la plataforma:

Mantener actualizada la cuenta.
Utilizar búsquedas específicas.
Revisar las características antes de comparar.
Consultar varias reseñas.
Utilizar las valoraciones como información complementaria.
Revisar los establecimientos disponibles.
Comprobar la ubicación antes de desplazarse.
Cerrar sesión en dispositivos compartidos.

---

# 34. Compatibilidad

TecnoReview será desarrollado como una aplicación web responsive.

Se espera que pueda utilizarse desde:

Computadores.
Portátiles.
Tablets.
Teléfonos inteligentes.

La compatibilidad definitiva dependerá de las pruebas realizadas durante el desarrollo.

---

# 35. Estado del sistema

Durante el desarrollo del proyecto algunas funcionalidades pueden encontrarse en diferentes estados.

Por ejemplo:

En desarrollo
En pruebas
Disponible
Pendiente

Las funcionalidades definitivas estarán disponibles en la versión final del proyecto.

---

# 36. Estado del documento

Versión: 1.0
Estado: Borrador
Última actualización: Pendiente
Responsable: Equipo de desarrollo TecnoReview
