# Generadores de las fichas V3

Scripts que producen los JSON de `../portatiles/` y la tabla `../portatiles/portatiles.csv`
a partir del texto de las fuentes oficiales. Sirven para revisar de dónde sale cada dato
y para regenerar una ficha después de corregir un error.

No escriben en Supabase. Solo generan archivos locales.

## Qué hace cada archivo

| Archivo | Función |
|---|---|
| `base.py` | Funciones comunes: clase `F` (una ficha), `add()` (una especificación con su evidencia), unidades y reglas de comparación. Comprueba que cada cita aparece literal en el texto de la fuente; si no, imprime `NO LITERAL`. |
| `auriculares.py` | Igual que `portatiles.py`, para `auriculares/` y `auriculares.csv` (lotes `lote_aur*.py`). |
| `portatiles.py` | Ejecuta un lote, guarda sus JSON en `portatiles/` y reemplaza en `portatiles.csv` solo las filas de los productos del lote. |
| `comun.py` | Ayudas compartidas por los lotes 4 y 5 de portátiles y los de auriculares (entradas `t`, `n`, `np` y `na`). |
| `lote1_apple.py` … `lote5_asus_acer.py`, `lote_aur1_apple.py` … `lote_aur6_gaming_nothing.py` | Los datos de cada lote: producto, versiones, fuente, citas y valores. |
| `unificar_nombres.py` | Fase 3: deja un nombre fijo por clave en los JSON y pasa el matiz al localizador de la evidencia (la misma regla que aplica `base.py`). |
| `celulares.py`, `tablets.py` | Igual que `portatiles.py`, para celulares y tablets. Solo sirven para los lotes de 2026. |
| `lote_2026_*.py` | Los 22 modelos que añade la migración 041 (fuentes consultadas el 16 y el 17 de diciembre de 2026; sus textos van en `web/alta/`). |
| `alta_sql.py` | Genera una migración que da de alta productos nuevos con ficha y ofertas, su copia en `docs/sql` y su reversión. |
| `alta/041_productos_2026.json` | Nombre, marca, descripción, precio, imagen y enlaces de tienda de cada producto nuevo. |
| `migracion_sql.py` | Fase 3: genera la migración de una categoría (`035`–`038`) y su reversión a partir de los JSON y de `fase3/<categoria>.json`. |
| `fase3/<categoria>.json` | Categoría en la BD, número de migración y cambios de nombre y descripción aprobados por producto. |
| `extraer/html_a_texto.py` | Convierte una página HTML guardada en texto plano. |
| `extraer/logitech_specs.py` | Saca las características y la tabla Technical Specifications de una página de logitechg.com (datos embebidos). |
| `extraer/asus_por_modelo.py` | Separa por modelo las columnas de una página Tech Specs de ASUS (cuando la página mezcla varias generaciones). |
| `validar/Val.java` | Valida los JSON con el validador del backend (`FichaTecnicaV3Dispatcher`). |
| `validar/validar.mjs` | Valida los JSON con el validador del frontend (`validarDatosFichaTecnicaV3`). |

## Textos de las fuentes

Los scripts leen el texto de cada fuente en `generadores/web/<archivo>.txt`. Esa carpeta
no se sube al repositorio (`.gitignore`): contiene PDFs y páginas de los fabricantes.
Para regenerar un lote hay que volver a descargar sus fuentes. Las URL están en cada
`lote*.py` y en `docs/catalogo/procedencia-fichas-tecnicas.md`.

- PDFs (Dell, HP, Lenovo): `pdftotext -layout fuente.pdf web/<marca>/<archivo>.txt`.
- Páginas HTML: `python3 -I extraer/html_a_texto.py pagina.html > web/<archivo>.txt`.
- ASUS: `python3 -I extraer/asus_por_modelo.py pagina.html` y guardar solo el bloque del modelo
  (por ejemplo `=== MODEL UX3405MA`) en `web/asus/<archivo>.txt`.
- Acer: acer.com no responde a descargas directas; la tabla se copió desde el navegador
  (pares etiqueta y valor, uno por línea).

Nombres que espera cada lote: el segundo argumento de `fu()`, `hf()`, `af()`, `mac()` o
`lnv()` en el archivo del lote (por ejemplo `dell/xps16`, `hp/spectre`, `asus/zen1`, `acer/79pw`).
Si una página cambia, la cita deja de aparecer y el script lo avisa con `NO LITERAL`.

## Uso

Desde esta carpeta, con los textos en `web/`:

```bash
python3 -I portatiles.py "$PWD" "$PWD/.." lote5_asus_acer.py
```

El primer argumento es la carpeta de los scripts (y de `web/`); el segundo, la carpeta
`fichas-v3`. Cada lote termina con `no literales 0` si todas las citas se encontraron.

Validación (deben salir todos válidos):

```bash
# Frontend (TypeScript), desde proyectos/frontend
npx esbuild ../fixtures/fichas-v3/generadores/validar/validar.mjs --bundle --platform=node --outfile=/tmp/validar.cjs
node /tmp/validar.cjs ../fixtures/fichas-v3/portatiles/*.json

# Backend (Java), desde proyectos/backend, con el proyecto ya compilado (./mvnw compile)
JARS=$(find ~/.m2 -name 'spring-web-7*.jar' -o -name 'spring-core-7*.jar' -o -name 'jackson-*3.*.jar' \
  -o -name 'jackson-annotations-2*.jar' -o -name 'commons-logging*.jar' -o -name 'jspecify*.jar' | grep -v sources | tr '\n' ':')
javac -cp "target/classes:$JARS" -d /tmp/val ../fixtures/fichas-v3/generadores/validar/Val.java
java -cp "/tmp/val:target/classes:$JARS" Val ../fixtures/fichas-v3/portatiles/*.json
```

## Migraciones de la fase 3

Desde `proyectos/`:

```bash
python3 -I fixtures/fichas-v3/generadores/migracion_sql.py fixtures/fichas-v3 \
  fixtures/fichas-v3/generadores/fase3/celulares.json \
  backend/src/main/resources/db/migration docs/sql/revertir
```

No se editan a mano: si cambia una ficha o un nombre aprobado, se regeneran y se vuelve a pasar
`MigracionFichasV3PostgresTest`.

## Altas de productos (041)

Desde `proyectos/`:

```bash
python3 -I fixtures/fichas-v3/generadores/alta_sql.py fixtures/fichas-v3 \
  fixtures/fichas-v3/generadores/alta/041_productos_2026.json \
  backend/src/main/resources/db/migration docs/sql
```

Los productos nuevos aún no tienen id: en los CSV llevan ids provisionales `N01`–`N22`. El id real
lo da la base al aplicar la 041 y queda en `respaldo.producto_alta`.

## Estado

- Comprobado el 2026-12-04: con los textos de las fuentes, los lotes 3, 4 y 5 regeneran
  exactamente los JSON y el CSV actuales.
- Los lotes 1 (Apple) y 2 (Lenovo) se reconstruyeron después de perder la copia de trabajo;
  no se han vuelto a ejecutar porque sus textos de fuente ya no estaban guardados.
- Los generadores de los 21 celulares y 20 tablets de la fase 2 no se recuperaron y no están aquí.
