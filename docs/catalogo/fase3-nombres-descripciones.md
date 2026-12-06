# Fase 3: cambios de nombre y descripción del catálogo

Propuesta, categoría por categoría, de los cambios de `producto.nombre` y
`producto.descripcion` que acompañan la carga de las fichas V3. Solo se cambia
lo que es ambiguo (no dice qué versión es) o lo que contradice la ficha V3,
incluido lo que la ficha deja como `no_publicado` porque el fabricante no lo
publica. Lo demás se deja como está.

Las cuatro tablas se aprobaron y se aplicaron el 2026-12-06 con las migraciones 035 a 038.

Comparación hecha el 2026-12-04 contra Supabase (solo lectura) y contra
`proyectos/fixtures/fichas-v3/<categoria>/<categoria>.csv`.

## Celulares (migración 035): aprobada y aplicada el 2026-12-06

### Nombres

| id | Nombre actual | Propuesto | Motivo |
|---|---|---|---|
| 15 | Xiaomi Redmi Note 13 | Xiaomi Redmi Note 13 (4G) | Existe también el Redmi Note 13 5G; la ficha es la 4G (Snapdragon 685). |

Los otros 20 nombres coinciden con la ficha.

### Descripciones

| id | Producto | Texto que cambia | Propuesto | Motivo |
|---|---|---|---|---|
| 3 | Xiaomi 14 Ultra | "cámaras Leica de 50 MP con sensor principal de 1″ y teleobjetivos" | "cámaras Leica de 50 MP y teleobjetivos" | La ficha oficial de Xiaomi no da el tamaño del sensor. |
| 6 | Huawei Pura 70 Ultra | "Kirin 9010; " | (se quita) | Huawei no publica el procesador (`no_publicado`). |
| 7 | Samsung Galaxy A55 5G | "Exynos 1480; " | (se quita) | Samsung no publica el modelo del procesador en la fuente usada (`no_publicado`). |
| 12 | Huawei Mate 60 Pro | "plataforma Kirin 9000S; " y "4G, " | (se quitan) | Huawei no publica el procesador ni la red móvil (`no_publicado`). |

Las otras 17 descripciones no contradicen la ficha.

Comprobado el 2026-12-06 contra Supabase (solo lectura): los 21 nombres y las 4
descripciones que cambian coinciden exactamente con lo que espera la migración.

## Tablets (migración 036): aprobada y aplicada el 2026-12-06

### Nombres

| id | Nombre actual | Propuesto | Motivo |
|---|---|---|---|
| 49 | Lenovo Legion Tab | Lenovo Legion Tab (Gen 3) | Hay tres generaciones con el mismo nombre comercial; la ficha es la Gen 3 (8,8″, 165 Hz). |

Los otros 19 nombres coinciden con la ficha.

### Descripciones

| id | Producto | Texto que cambia | Propuesto | Motivo |
|---|---|---|---|---|
| 25 | Galaxy Tab S10+ | "Wi‑Fi 7" | "Wi‑Fi 6E" | La ficha oficial de Samsung dice Wi‑Fi 6E. |
| 26 | Galaxy Tab A9+ | "Snapdragon 695; " | (se quita) | Samsung no publica el procesador (`no_publicado`). |
| 34 | Xiaomi Pad 6S Pro 12.4 | "cuatro altavoces" | "seis altavoces" | La ficha oficial dice seis altavoces. |
| 35 | Redmi Pad Pro | "Wi‑Fi y opción 5G según versión" | "Wi‑Fi 6" | La ficha es la versión Wi‑Fi y no publica red móvil; el Redmi Pad Pro 5G es otro producto. |
| 36 | MatePad Pro 13.2 | " y 144 Hz" y "Kirin 9000S; " | (se quitan) | Huawei no publica la tasa de refresco ni el procesador (`no_publicado`). |
| 49 | Legion Tab (Gen 3) | "144 Hz" | "165 Hz" | La Gen 3 tiene 165 Hz según Lenovo. |
| 69 | OnePlus Pad 2 | "cuatro altavoces Dolby Atmos" | "seis altavoces" | OnePlus anuncia seis altavoces; la ficha no registra Dolby Atmos. |

Las otras 13 descripciones no contradicen la ficha. Una duda que no cambia nada:
el iPad Air 13 (M2) (id 55) dice "GPU de 9/10 núcleos según configuración" y la
ficha no registra los núcleos de GPU, así que no se puede comprobar con ella.

Comprobado el 2026-12-06 contra Supabase (solo lectura): los 20 nombres y las 7
descripciones que cambian coinciden exactamente con lo que espera la migración.

## Portátiles (migración 037): aprobada y aplicada el 2026-12-06

### Nombres

| id | Nombre actual | Propuesto | Motivo |
|---|---|---|---|
| 31 | Dell Inspiron 16 Plus | Dell Inspiron 16 Plus 7640 | Hay varias generaciones; la ficha es la 7640. |
| 32 | Dell G16 | Dell G16 7630 | Hay varias generaciones; la ficha es la 7630. |
| 44 | Lenovo ThinkPad T14 Gen 5 | Lenovo ThinkPad T14 Gen 5 (Intel) | Existe versión AMD; la ficha es la Intel. |
| 45 | Lenovo Yoga 7 14 2-in-1 | Lenovo Yoga 7 2-in-1 14 Gen 10 (AMD) | La ficha es la Gen 10 AMD (14AKP10). |
| 72 | ASUS ROG Zephyrus G14 | ASUS ROG Zephyrus G14 (2024) | El G14 se renueva cada año; la ficha es la GA403 de 2024. |
| 83 | Lenovo ThinkPad E14 Gen 5 | Lenovo ThinkPad E14 Gen 5 (Intel) | Existe versión AMD; la ficha es la Intel. |

### Descripciones

| id | Producto | Texto que cambia | Propuesto | Motivo |
|---|---|---|---|---|
| 44 | ThinkPad T14 Gen 5 | "con opciones Intel Core Ultra o AMD Ryzen PRO según modelo" | "con procesadores Intel Core Ultra" | La ficha es la versión Intel. |
| 45 | Yoga 7 2-in-1 14 Gen 10 | "AMD Ryzen serie 8000 o Intel Core Ultra" y "Wi‑Fi 6E" | "AMD Ryzen AI 300" y "Wi‑Fi 7" | Lo que publica Lenovo para la Gen 10 AMD. |
| 48 | Legion Pro 5i Gen 9 | "Intel Core i9 HX" | "Intel Core i5, i7 o i9" | Lenovo ofrece los tres. |
| 51 | Spectre x360 14 | "Wi‑Fi 7" | "Wi‑Fi 6E" | La ficha de HP dice Intel AX211 (Wi‑Fi 6E). |
| 52 | Pavilion Plus 14 | "Intel Core Ultra" | "Intel Core de 13.ª generación" | El 14-ew0000 lleva Core i5/i7 de 13.ª generación. |
| 53 | Envy x360 14 | "Intel Core Ultra o AMD Ryzen" y "Wi‑Fi 6E/7" | "Intel Core Ultra" y "Wi‑Fi 6E" | El 14-fc0000 es Intel con AX211. |
| 54 | Victus 16 | "Intel Core o AMD Ryzen" | "Intel Core" | El 16-r0000 es Intel. |
| 70 | Zenbook 14 OLED | "OLED táctil … 3K y 120 Hz en algunas variantes" | "OLED, con pantalla 3K a 120 Hz y táctil en algunas variantes" | La variante WUXGA no es táctil. |
| 71 | Vivobook S 15 | "Snapdragon X Plus/X Elite según variante" y "autonomía anunciada de larga duración" | "Snapdragon X Plus" (se quita la autonomía) | La ficha es solo X Plus; ASUS no publica la autonomía. |
| 79 | Swift Go 14 | "opciones 2.8K a 90 Hz o 2K a 120 Hz" | "2.8K a 90 Hz" | La ficha es un solo modelo (SFG14-73-79PW). |

Las otras 12 descripciones no contradicen la ficha.

## Auriculares (migración 038): aprobada y aplicada el 2026-12-06

### Nombres

| id | Nombre actual | Propuesto | Motivo |
|---|---|---|---|
| 37 | JBL Tune Buds | JBL Tune Buds (1.ª gen.) | Existe una segunda generación; la ficha es la primera. |
| 66 | Bose QuietComfort Ultra Earbuds | … (1.ª gen.) | Ídem. |
| 67 | Bose QuietComfort Ultra Headphones | … (1.ª gen.) | Ídem. |
| 68 | Bose Ultra Open Earbuds | … (1.ª gen.) | Ídem. |

### Descripciones

| id | Producto | Texto que cambia | Propuesto | Motivo |
|---|---|---|---|---|
| 21 | Galaxy Buds3 Pro | "carga USB‑C e inalámbrica" | "carga inalámbrica" | Samsung no publica el puerto en la fuente usada. |
| 24 | Galaxy Buds FE | "estuche USB‑C; " | (se quita) | Ídem. |
| 28 | Galaxy Buds2 Pro | "; estuche de carga inalámbrica USB‑C" | (se quita) | No publica ni el puerto ni la carga inalámbrica. |
| 37 | Tune Buds | "cancelación activa de ruido adaptativa" | "cancelación activa de ruido" | JBL la llama ANC con Smart Ambient, no adaptativa. |
| 42 | G Fits | "moldes de espuma moldeables" | "puntas LIGHTFORM rellenas de gel" | Logitech dice "Gel-Filled Tips". |
| 63 | AirPods 4 con cancelación | "y versión con cancelación activa de ruido" | "y cancelación activa de ruido" | El producto ya es la versión con cancelación. |
| 66 | QC Ultra Earbuds | "seis micrófonos" | "micrófonos integrados" | Bose no publica el número. |
| 67 | QC Ultra Headphones | "audio USB‑C" | "carga USB‑C y cable de audio incluido" | Bose da USB‑C para carga y un cable de audio. |
| 68 | Ultra Open Earbuds | "estuche de carga inalámbrica" | "funda de carga inalámbrica opcional para el estuche" | Bose la vende como accesorio. |
| 73 | WF-1000XM5 | "resistencia IPX4; " | (se quita) | Sony no publica la protección en la fuente usada. |
| 75 | WF-C700N | "resistencia IPX4; autonomía total de hasta 15 h con estuche y" | (se quita) | Sony no publica ni la protección ni la autonomía total. |
| 80 | Hammerhead Pro HyperSpeed | ", THX Spatial Audio" | (se quita) | Razer no lo publica en la fuente usada. |

Las otras 9 descripciones no contradicen la ficha.

Comprobado el 2026-12-06 contra Supabase (solo lectura): los 43 nombres y las 22
descripciones que cambian coinciden exactamente con lo que esperan la 037 y la 038.
