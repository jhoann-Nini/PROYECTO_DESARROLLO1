# Procedencia de las fichas técnicas V3

Cada ficha guarda sus fuentes, URL y fecha de consulta. El detalle por dato está en
`proyectos/fixtures/fichas-v3/celulares/celulares.csv`. Estas fichas aún no están
cargadas en Supabase.

## Criterios

- Solo se registran datos que aparecen en una fuente del fabricante.
- Lo que no aparece en la fuente queda como `no_publicado`; no se estima.
- `con_fuente` significa que hay evidencia enlazada. No se usa `verificado`.
- GSMArena sirve solo para contrastar: sus datos no entran en las fichas.
- 1 TB se guarda como 1000 GB para poder comparar.
- El brillo se compara solo si la fuente declara la misma condición de medida.

## Lote 1 de móviles (consultado el 2026-12-02)

| Producto | Fuentes oficiales |
|---|---|
| iPhone 15 | [Apple Colombia](https://support.apple.com/es-co/111831), [Apple Newsroom](https://www.apple.com/newsroom/2023/09/apple-debuts-iphone-15-and-iphone-15-plus/) |
| iPhone 16 | [Apple Colombia](https://support.apple.com/es-co/121029) |
| iPhone 16 Pro | [Apple Colombia](https://support.apple.com/es-co/121031) |
| iPhone 16 Pro Max | [Apple Colombia](https://support.apple.com/es-co/121032) |
| Galaxy S24 Ultra | [Samsung Newsroom](https://news.samsung.com/global/enter-the-new-era-of-mobile-ai-with-samsung-galaxy-s24-series), [PDF EE. UU.](https://images.samsung.com/is/content/samsung/assets/us/2401/business/mobile/phones/galaxy/Galaxy_S24_Series_B2B_Spec_Sheet.pdf), Samsung Reino Unido [256 GB](https://www.samsung.com/uk/business/smartphones/galaxy-s/galaxy-s24-ultra-titanium-gray-256gb-sm-s928bztgeub/), [512 GB](https://www.samsung.com/uk/business/smartphones/galaxy-s/galaxy-s24-ultra-titanium-gray-512gb-sm-s928bztheub/) y [1 TB](https://www.samsung.com/uk/business/smartphones/galaxy-s/galaxy-s24-ultra-titanium-gray-1tb-sm-s928bztpeub/) |

## Lote 2 de móviles (consultado el 2026-12-02)

| Producto | Fuentes oficiales |
|---|---|
| Galaxy A55 5G | [Samsung Newsroom](https://news.samsung.com/global/samsung-galaxy-a55-5g-and-galaxy-a35-5g-awesome-innovations-and-security-engineered-for-everyone); Samsung Reino Unido, versiones de 128 y 256 GB |
| Galaxy Z Flip6 y Z Fold6 | [Samsung Newsroom](https://news.samsung.com/global/samsung-galaxy-z-fold-6-and-z-flip-6-elevate-galaxy-ai-to-new-heights), [Samsung Mobile Press](https://www.samsungmobilepress.com/articles/samsung-galaxy-z-fold6-and-z-flip6-elevate-galaxy-ai-to-new-heights); Samsung Reino Unido por versión |
| Pixel 8a, 9 y 9 Pro XL | [Ayuda de Google Pixel](https://support.google.com/pixelphone/answer/7158570?hl=en) |

Las URL exactas de cada versión están en el CSV y en cada ficha.

## Lote 3 de móviles (consultado el 2026-12-02)

| Producto | Fuentes oficiales |
|---|---|
| Xiaomi 14 | [Xiaomi Global](https://www.mi.com/global/product/xiaomi-14/specs/) |
| Xiaomi 14 Ultra | [Xiaomi Global, ficha](https://www.mi.com/global/product/xiaomi-14-ultra/specs/) y [presentación](https://www.mi.com/global/product/xiaomi-14-ultra/) |
| Redmi Note 13 (4G) | [Xiaomi Colombia](https://www.mi.com/co/product/redmi-note-13/specs/) |
| Redmi Note 13 Pro+ 5G | [Xiaomi Colombia](https://www.mi.com/co/product/redmi-note-13-pro-plus-5g/specs/) |
| OnePlus 12 | [OnePlus Global, ficha](https://www.oneplus.com/global/12/specs) y [presentación](https://www.oneplus.com/global/12) |

El producto 15 se trata como la versión 4G por decisión del equipo.

## Lote 4 de móviles (consultado el 2026-12-02)

| Producto | Fuentes oficiales |
|---|---|
| OnePlus Nord 4 | [OnePlus Global, ficha](https://www.oneplus.com/global/nord-4/specs) y [presentación](https://www.oneplus.com/global/nord-4) |
| HUAWEI Pura 70 Ultra | [HUAWEI Colombia, copia del 2025-08-06](https://web.archive.org/web/20250806125312/https://consumer.huawei.com/co/phones/pura70-ultra/specs/) |
| HUAWEI Mate 60 Pro | [HUAWEI China, copia del 2025-02-16](https://web.archive.org/web/20250216031434/https://consumer.huawei.com/cn/phones/mate60-pro/specs/) |
| HUAWEI nova 12s | [HUAWEI Colombia, copia del 2025-03-28](https://web.archive.org/web/20250328083034/https://consumer.huawei.com/co/phones/nova-12s/specs/) |
| Nothing Phone (2a) Special Edition | [Nothing, Phone (2a)](https://checkout.nothing.tech/pages/phone-2a) y [Nothing Community](https://nothing.community/d/10897-introducing-phone-2a-special-edition) |

Las páginas usadas de HUAWEI ya no muestran estas fichas. Se usan copias de Internet Archive de la página oficial.

## Lote 1 de tablets (consultado el 2026-12-02)

| Producto | Fuentes oficiales |
|---|---|
| iPad Air 13 pulgadas (M2) | [Apple Colombia](https://support.apple.com/es-co/119893) |
| iPad Pro 11 pulgadas (M4) | [Apple Colombia](https://support.apple.com/es-co/119892) |
| iPad Pro 13 pulgadas (M4) | [Apple Colombia](https://support.apple.com/es-co/119891) |
| iPad mini (A17 Pro) | [Apple Colombia](https://support.apple.com/es-co/121456) |
| Pixel Tablet | Google Ayuda: [especificaciones](https://support.google.com/googlepixeltablet/answer/13555146?hl=en) y [preguntas frecuentes](https://support.google.com/googlepixeltablet/answer/13555449?hl=en) |

Cada iPad separa las versiones Wi-Fi y Wi-Fi + Cellular. La batería se compara en Wh.

## Lote 2 de tablets (consultado el 2026-12-02)

| Producto | Fuentes oficiales |
|---|---|
| Galaxy Tab S9 Ultra | [Samsung Newsroom](https://news.samsung.com/global/samsung-galaxy-tab-s9-sets-the-new-standard-to-bring-galaxys-premium-experience-to-a-tablet), [Líbano, Wi-Fi 256 GB](https://www.samsung.com/lb/tablets/galaxy-tab-s/galaxy-tab-s9-ultra-wi-fi-graphite-256gb-sm-x910nzaamea/) y [Levante, 5G 256 GB](https://www.samsung.com/levant/tablets/galaxy-tab-s/galaxy-tab-s9-ultra-5g-graphite-256gb-sm-x916bzaamea/) |
| Galaxy Tab S10 Ultra | [Samsung Newsroom Australia](https://news.samsung.com/au/galaxy-tab-s10-series-is-samsungs-ai-ready-tablet) y [Colombia, Wi-Fi 256 GB](https://www.samsung.com/co/tablets/galaxy-tab-s/galaxy-tab-s10-ultra-gray-256gb-sm-x920nzadcoo/) |
| Galaxy Tab S10+ | [Samsung Newsroom Australia](https://news.samsung.com/au/galaxy-tab-s10-series-is-samsungs-ai-ready-tablet) y [Latinoamérica, Wi-Fi 256 GB](https://www.samsung.com/latin_en/tablets/galaxy-tab-s/galaxy-tab-s10-plus-silver-256gb-sm-x820nzsdgto/) |
| Galaxy Tab A9+ | [Samsung Newsroom](https://news.samsung.com/global/samsung-galaxy-tab-a9-and-galaxy-tab-a9-entertainment-and-productivity-engineered-for-everyone), [Colombia, Wi-Fi 64 GB](https://www.samsung.com/co/tablets/galaxy-tab-a/galaxy-tab-a9-plus-wifi-graphite-64gb-sm-x210nzaacoo/) e [India, Wi-Fi 128 GB](https://www.samsung.com/in/tablets/galaxy-tab-a/galaxy-tab-a9-plus-wifi-mystic-navy-128gb-sm-x210ndbeins/) |
| Galaxy Tab S9 FE+ | [Samsung Newsroom Brasil](https://news.samsung.com/br/por-dentro-dos-galaxy-tab-s9-fe-e-galaxy-tab-s9-fe-recem-lancados-no-brasil) y [Colombia, Wi-Fi 256 GB](https://www.samsung.com/co/tablets/galaxy-tab-s/galaxy-tab-s9-fe-plus-wifi-gray-256gb-sm-x610nzaecoo/) |

Cada página de producto describe una sola versión; sus datos se guardan solo en esa versión y quedan `desconocido` en las demás.

## Lote 3 de tablets (consultado el 2026-12-02)

| Producto | Fuentes oficiales |
|---|---|
| Xiaomi Pad 6 | [Xiaomi Colombia](https://www.mi.com/co/product/xiaomi-pad-6/specs/) y [presentación global](https://www.mi.com/global/product/xiaomi-pad-6/) |
| Xiaomi Pad 6S Pro 12.4 | Xiaomi Global: [ficha](https://www.mi.com/global/product/xiaomi-pad-6s-pro-124/specs/) y [presentación](https://www.mi.com/global/product/xiaomi-pad-6s-pro-124/) |
| Redmi Pad Pro | [Xiaomi Colombia](https://www.mi.com/co/product/redmi-pad-pro/specs/) y [presentación global](https://www.mi.com/global/product/redmi-pad-pro/) |
| HUAWEI MatePad Pro 13.2 (original) | [HUAWEI Global, copia del 2024-11-08](https://web.archive.org/web/20241108091244/https://consumer.huawei.com/en/tablets/matepad-pro-13-2/specs/) |
| OnePlus Pad 2 | OnePlus Global: [ficha](https://www.oneplus.com/global/oneplus-pad-2/specs) y [presentación](https://www.oneplus.com/global/oneplus-pad-2); memoria: [OnePlus India](https://www.oneplus.in/buy-oneplus-pad-2) |

## Lote 4 de tablets (consultado el 2026-12-02)

| Producto | Fuentes oficiales |
|---|---|
| Surface Pro 11 (consumo, Snapdragon) | [Microsoft, copia del 2025-01-01](https://web.archive.org/web/20250101192957/https://www.microsoft.com/en-us/surface/devices/surface-pro-11th-edition) (la página actual muestra otro modelo) y [Microsoft Support](https://support.microsoft.com/en-us/surface/models/surface-pro-11th-edition-features) |
| Lenovo Tab P12 | Lenovo: [PSREF](https://psref.lenovo.com/syspool/Sys/PDF/Lenovo_Tablets/Tab_P12/Tab_P12_Spec.pdf) y [hoja de datos](https://psrefstuff.lenovo.com/syspool/Sys/PDF/datasheet/Lenovo-Tab-P12_Datasheet_EN.pdf) |
| Lenovo Tab M11 | Lenovo: [PSREF](https://psref.lenovo.com/syspool/Sys/PDF/Lenovo_Tablets/Tab_M11/Tab_M11_Spec.pdf) y [hoja de datos](https://psrefstuff.lenovo.com/syspool/Sys/PDF/datasheet/Lenovo-Tab-M11_Tab_Datasheet_EN.pdf) |
| Amazon Fire Max 11 | Amazon: [ficha](https://www.amazon.com/dp/B0B1VQ1ZQY) y [nota de prensa](https://press.aboutamazon.com/2023/5/introducing-the-all-new-fire-max-11-amazons-biggest-and-most-powerful-tablet-yet) |
| Lenovo Legion Tab (Gen 3, elegida por el equipo) | Lenovo: [PSREF](https://psref.lenovo.com/syspool/Sys/PDF/Lenovo_Tablets/Legion_Tab_8_8_3/Legion_Tab_8_8_3_Spec.PDF) y [hoja de datos](https://psrefstuff.lenovo.com/syspool/Sys/PDF/datasheet/Lenovo%20Legion%20Tab%20Gen%203%20Datasheet.pdf) |

## Cómo se generaron las fichas de portátiles

Los scripts que producen los JSON y `portatiles.csv` están en `proyectos/fixtures/fichas-v3/generadores/` (ver su `README.md`). Cada cita se comprueba contra el texto de la fuente al generar la ficha.

## Lote 1 de portátiles (consultado el 2026-12-04)

| Producto | Fuente oficial |
|---|---|
| MacBook Pro 14 (M3, 2023) | [Apple Soporte Colombia](https://support.apple.com/es-co/117735) |
| MacBook Pro 16 (M3 Pro, 2023) | [Apple Soporte Colombia](https://support.apple.com/es-co/117737) |
| MacBook Pro 16 (M3 Max, 2023) | [Apple Soporte Colombia](https://support.apple.com/es-co/117737); reemplaza la ficha piloto |
| MacBook Air 13 (M3, 2024) | [Apple Soporte Colombia](https://support.apple.com/es-co/118551) |
| MacBook Air 15 (M3, 2024) | [Apple Soporte Colombia](https://support.apple.com/es-co/118552) |

## Lote 2 de portátiles (consultado el 2026-12-04)

| Producto | Fuente oficial |
|---|---|
| ThinkPad X1 Carbon Gen 12 | [Lenovo PSREF](https://psref.lenovo.com/syspool/Sys/PDF/ThinkPad/ThinkPad_X1_Carbon_Gen_12/ThinkPad_X1_Carbon_Gen_12_Spec.pdf) |
| Legion Pro 5i Gen 9 (16IRX9) | [Lenovo PSREF](https://psref.lenovo.com/syspool/Sys/PDF/Legion/Legion_Pro_5_16IRX9/Legion_Pro_5_16IRX9_Spec.pdf) |
| ThinkPad E14 Gen 5 (Intel) | [Lenovo PSREF](https://psref.lenovo.com/syspool/Sys/PDF/ThinkPad/ThinkPad_E14_Gen_5_Intel/ThinkPad_E14_Gen_5_Intel_Spec.pdf); reemplaza la ficha piloto |
| ThinkPad T14 Gen 5 (Intel, elegida por el equipo) | [Lenovo PSREF](https://psref.lenovo.com/syspool/Sys/PDF/ThinkPad/ThinkPad_T14_Gen_5_Intel/ThinkPad_T14_Gen_5_Intel_Spec.pdf) |
| Yoga 7 2-in-1 14 Gen 10 (AMD 14AKP10, elegida por el equipo) | [Lenovo PSREF](https://psref.lenovo.com/syspool/Sys/PDF/Yoga/Yoga_7_2_in_1_14AKP10/Yoga_7_2_in_1_14AKP10_Spec.pdf) |

## Lote 3 de portátiles (consultado el 2026-12-04)

Fuente: el manual del propietario (Owner's Manual) de Dell, capítulo de especificaciones. Los enlaces se tomaron de dell.com/support; los PDF se descargan de dl.dell.com.

| Producto | Fuente oficial |
|---|---|
| XPS 16 9640 | [Dell Owner's Manual, Rev. A11 (junio de 2026)](https://dl.dell.com/content/manual84320372-xps-16-9640-owner-s-manual.pdf?language=en-us) |
| XPS 13 9340 | [Dell Owner's Manual, Rev. A05 (mayo de 2026)](https://dl.dell.com/content/manual19710215-xps-13-9340-owner-s-manual.pdf?language=en-us) |
| Inspiron 16 Plus 7640 (elegido por el equipo), gráficos integrados | [Dell Owner's Manual, Rev. A08 (marzo de 2026)](https://dl.dell.com/content/manual21448455-inspiron-16-plus-7640-owner-s-manual.pdf?language=en-us) |
| Inspiron 16 Plus 7640, con NVIDIA RTX 4050/4060 | [Dell Owner's Manual, Rev. A06 (mayo de 2026)](https://dl.dell.com/content/manual39996048-inspiron-16-plus-7640-owner-s-manual-nvidia-geforce-rtx-4050-4060-and-intel-graphics.pdf?language=en-us) |
| G16 7630 (elegido por el equipo) | [Dell Owner's Manual, Rev. A09 (agosto de 2026)](https://dl.dell.com/content/manual14440052-dell-g16-7630-owner-s-manual.pdf?language=en-us) |

## Lote 4 de portátiles (consultado el 2026-12-04)

Fuente: la guía de mantenimiento y servicio (Maintenance and Service Guide) de HP, tablas 1-1 (componentes) y 9-1 o 10-1 (medidas y peso), en el servidor público de HP.

| Producto | Fuente oficial |
|---|---|
| Spectre x360 14 (14-eu0000, elegido por el equipo) | [HP, guía de servicio 14-eu0xxx, 1.ª ed. dic. 2023](https://kaas.hpcloud.hp.com/pdf-public/pdf_9312265_en-US-1.pdf) |
| Envy x360 14 (14-fc0000, elegido por el equipo) | [HP, guía de servicio 14-fc0xxx, 1.ª ed. feb. 2024](https://kaas.hpcloud.hp.com/pdf-public/pdf_9789532_en-US-1.pdf) |
| Pavilion Plus 14 (14-ew0000, elegido por el equipo) | [HP, guía de servicio 14-ew0xxx, 1.ª ed. sep. 2023](https://kaas.hpcloud.hp.com/pdf-public/pdf_8652121_en-US-1.pdf); la portada dice "The street/model name goes here", pero la tabla 1-1 nombra el modelo |
| Victus 16 (16-r0000, elegido por el equipo) | [HP, guía de servicio 16-r0xxx, 1.ª ed. mar. 2023](https://kaas.hpcloud.hp.com/pdf-public/pdf_7660048_en-US-1.pdf) |

## Lote 5 de portátiles (consultado el 2026-12-04)

Fuente: las páginas oficiales de especificaciones de ASUS, ROG y Acer. La página del Zenbook mezcla dos generaciones (UX3405MA y UX3405CA); solo se usó la columna del UX3405MA, tomada de los datos por modelo de la propia página. Acer publica una página por configuración y su web no admite descargas directas: el texto se copió desde el navegador.

| Producto | Fuente oficial |
|---|---|
| Zenbook 14 OLED (UX3405MA, elegido por el equipo) | [ASUS, Tech Specs del UX3405](https://www.asus.com/laptops/for-home/zenbook/asus-zenbook-14-oled-ux3405/techspec/) |
| Vivobook S 15 (S5507QA, Snapdragon, elegido por el equipo) | [ASUS, Tech Specs del S5507](https://www.asus.com/laptops/for-home/vivobook/asus-vivobook-s-15-s5507/techspec/) |
| ROG Zephyrus G14 (2024) GA403 (elegido por el equipo) | [ROG, Spec del G14 2024](https://rog.asus.com/laptops/rog-zephyrus/rog-zephyrus-g14-2024/spec/) |
| Swift Go 14 (SFG14-73, elegido por el equipo) | [Acer Reino Unido, SFG14-73-79PW (NX.KSGEK.00R)](https://www.acer.com/gb-en/laptops/swift/swift-go/pdp/NX.KSGEK.00R) |

## Auriculares: plantilla y lote 1 (consultado el 2026-12-04)

Plantilla aprobada (18 datos): tipo, controlador, respuesta en frecuencia, cancelación de ruido, códecs, audio espacial, micrófonos, autonomía con y sin cancelación de ruido, autonomía total con estuche, carga, carga inalámbrica, Bluetooth, multipunto, conector, resistencia IP, peso y peso del estuche. Solo se comparan con números las dos autonomías (horas, más es mejor). El peso no se compara porque mezclaría intraurales y diademas. Generador: `proyectos/fixtures/fichas-v3/generadores/auriculares.py`.

Fuente del lote 1: las fichas técnicas de Apple Soporte Colombia.

| Producto | Fuente oficial |
|---|---|
| AirPods Pro 2 USB-C (2023) | [Apple, AirPods Pro 2 con estuche de carga MagSafe (USB-C)](https://support.apple.com/es-co/111834); la ficha 111851 es la versión de 2022 con Lightning y no se usó |
| AirPods 4 con Cancelación Activa de Ruido | [Apple, AirPods 4 con Cancelación Activa de Ruido](https://support.apple.com/es-co/121204) |
| AirPods Max USB-C | [Apple, AirPods Max 1 (USB-C)](https://support.apple.com/es-co/121205) |

## Auriculares: lote 2 (consultado el 2026-12-04)

Samsung Colombia ya no publica estos tres modelos. Se usaron las páginas oficiales de Samsung Latinoamérica y, para los Buds2 Pro (que ya no figuran allí), la de Samsung Singapur.

| Producto | Fuente oficial |
|---|---|
| Galaxy Buds3 Pro (SM-R630) | [Samsung Latinoamérica, SM-R630NZAALTA](https://www.samsung.com/latin_en/audio-sound/galaxy-buds/galaxy-buds3-pro-silver-sm-r630nzaalta/) |
| Galaxy Buds FE (SM-R400) | [Samsung Latinoamérica, SM-R400NZAALTA](https://www.samsung.com/latin_en/audio-sound/galaxy-buds/galaxy-buds-fe-graphite-sm-r400nzaalta/) |
| Galaxy Buds2 Pro (SM-R510) | [Samsung Singapur, SM-R510NZAAXSP](https://www.samsung.com/sg/audio-sound/galaxy-buds/galaxy-buds2-pro-graphite-sm-r510nzaaxsp/) |

## Auriculares: lote 3 (consultado el 2026-12-04)

Las páginas de producto de Sony (sony.com.co y sony.com) rechazan las descargas directas. Se usaron las Guías de ayuda oficiales de Sony en español (helpguide.sony.net): las páginas de especificaciones, tiempo de funcionamiento, carga, conexión multipunto, partes y cancelación de ruido de cada modelo.

| Producto | Fuente oficial |
|---|---|
| WH-1000XM5 (id 74, se rehízo con las claves unificadas) | [Guía de ayuda WH-1000XM5, Especificaciones](https://helpguide.sony.net/mdr/wh1000xm5/v1/es/contents/TP1000541433.html) |
| WH-CH720N | [Guía de ayuda WH-CH720N, Especificaciones](https://helpguide.sony.net/mdr/2966/v1/es/contents/TP1000783789.html) |
| WF-1000XM5 | [Guía de ayuda WF-1000XM5, Especificaciones](https://helpguide.sony.net/mdr/2963/v1/es/contents/TP1000783700.html) |
| WF-C700N | [Guía de ayuda WF-C700N, Especificaciones](https://helpguide.sony.net/mdr/2968/v1/es/contents/TP1000783700.html) |

La autonomía de Sony depende del códec. Se registra y compara la de AAC, que es la máxima publicada (en el WH-CH720N y el WF-1000XM5, AAC y SBC dan lo mismo).

## Auriculares: lote 4 (consultado el 2026-12-04)

Se tomó la 1.ª generación de los dos QuietComfort Ultra, que es la que describe el catálogo (24 h en los de diadema; la 2.ª generación anuncia 30 h). bose.co (Colombia) rechaza las descargas directas; se usó bose.com. Bose ya no tiene la página de producto de los QC Ultra Earbuds de 1.ª generación: se usaron el artículo de especificaciones de Bose Soporte (copiado desde el navegador, con permiso del equipo) y dos páginas de bose.com que los venden en pack.

| Producto | Fuente oficial |
|---|---|
| QuietComfort Ultra Headphones (1.ª gen.) | [Bose, QCUH-HEADPHONEARN](https://www.bose.com/p/headphones/bose-quietcomfort-ultra-headphones/QCUH-HEADPHONEARN.html) |
| QuietComfort Ultra Earbuds (1.ª gen.) | [Bose Soporte, especificaciones](https://support.bose.com/article/quietcomfort-ultra-earbuds-specifications); [pack con los Headphones](https://www.bose.com/p/sets/SET-QCUH-QCUE.html); [pack con funda de carga inalámbrica](https://www.bose.com/p/earbuds/SET-QCUE-WCC.html) |
| Ultra Open Earbuds (1.ª gen.) | [Bose, ULT-HEADPHONEOPN](https://www.bose.com/p/earbuds/bose-ultra-open-earbuds/ULT-HEADPHONEOPN.html) |

## Auriculares: lote 5 (consultado el 2026-12-04)

jbl.com y jbl.com.co rechazan las descargas directas (403). Se usaron las fichas técnicas oficiales en PDF que JBL publica en sus propios dominios: en español cuando existían (Live Beam 3 y Tour Pro 3) y en inglés en los demás casos. Los Tune Buds son la 1.ª generación (2023), igual que el catálogo (48 h, IP54).

| Producto | Fuente oficial |
|---|---|
| Tune Buds (1.ª gen.) | [JBL, Specsheet EN](https://id.jbl.com/on/demandware.static/-/Sites-masterCatalog_Harman/default/dw44c744a4/pdfs/JBL_Tune_BUDS_%20Specsheet_EN.pdf) |
| Live Beam 3 | [JBL, Specsheet ES](https://support.jbl.com/on/demandware.static/-/Sites-masterCatalog_Harman/default/dw90748d68/pdfs/JBL_Live_Beam_3_Specsheet_ES.pdf) |
| Tour Pro 3 | [JBL, Specsheet ES](https://support.jbl.com/on/demandware.static/-/Sites-masterCatalog_Harman/default/dwf139e58c/pdfs/JBL_Tour_Pro_3_Specsheet_ES.pdf) |
| Tune 770NC | [JBL, Specsheet EN](https://uy.jbl.com/on/demandware.static/-/Sites-masterCatalog_Harman/default/dwd14d26a3/pdfs/JBL%20Tune%20770NC_Specsheet_EN.pdf) |

## Auriculares: lote 6 (consultado el 2026-12-04)

Último lote de auriculares (21 de 21). La ficha V3 que ya tenía Nothing Ear (2) en el catálogo usaba claves propias (`audio.anc_max`, `microphones.count`…) y dos variantes de color sacadas de un localizador de tiendas. Se reconstruyó desde cero con la plantilla de 18 claves, con una sola versión: el color no cambia ninguna especificación.

Logitech ya no tiene página de producto de los G FITS, y razer.com devuelve "no encontrado" para los Hammerhead Pro HyperSpeed. Las fichas de soporte de Logitech y de Razer solo cargan en un navegador: se copiaron desde Chrome, con permiso del equipo.

| Producto | Fuente oficial |
|---|---|
| Logitech G PRO X 2 LIGHTSPEED | [Logitech G, página de producto](https://www.logitechg.com/en-us/shop/p/pro-x-2-wireless-headset.981-001262) (tabla extraída con `extraer/logitech_specs.py`) |
| Logitech G FITS | [Logitech Soporte, Specification](https://support.logi.com/hc/en-us/articles/7406032358039-Specification-Logitech-G-FITS); [nota de prensa de 2022](https://news.logitech.com/press-releases/news-details/2022/Logitech-G-Launches-the-First-Ever-Gaming-Grade-Earbud-Logitech-G-FITS/) |
| Razer Hammerhead Pro HyperSpeed | [Razer Soporte, especificaciones](https://mysupport.razer.com/app/answers/detail/a_id/13068); [Razer Newsroom](https://www.razer.com/newsroom/product-news/introducing-the-thx-certified-razer-hammerhead-pro-hyperspeed-the-ultimate-cross-platform-true-wireless-gaming-earbuds); [Master Guide (PDF)](https://dl.razerzone.com/master-guides/HammerheadProHyperSpeed/HammerheadProHyperSpeed-en.pdf) |
| Nothing Ear (2) | [Nothing Europa, Technical details](https://checkout-eu.nothing.tech/products/ear-2) |

## Fase 3: carga en el catálogo (2026-12-04 a 2026-12-06, completa)

- **Nombre fijo por clave.** El comparador titula cada fila con el nombre del dato de la primera ficha. Para que el título no cambie según el orden, 6 claves con nombres matizados se unificaron (35 datos en 34 fichas): `dimensions.body` en celulares, `display.brightness_peak` en portátiles, y la autonomía con y sin cancelación, el peso y el peso del estuche en auriculares. El matiz (por ejemplo "Peso de cada auricular" o "solo contenido HDR") pasa al localizador de la evidencia como "· Aclaración: …", que la página del producto muestra. Lo hace `generadores/unificar_nombres.py`, y `base.py` aplica la misma regla al regenerar.
- **Migraciones.** Una por categoría: 035 celulares, 036 tablets, 037 portátiles y 038 auriculares (la 034 la usó el equipo para el retiro lógico de reseñas). Las genera `generadores/migracion_sql.py` a partir de los JSON y de `generadores/fase3/<categoria>.json`, que guarda los cambios de nombre y descripción aprobados (`docs/catalogo/fase3-nombres-descripciones.md`). Antes de cambiar nada, cada migración comprueba ids, nombres, descripciones y que la categoría se cargue entera, y copia las filas a `respaldo.producto_fase3`, en un esquema que la API pública no expone. Cada una tiene su script de reversión en `proyectos/docs/sql/revertir/`.
- **Aplicación.** Las cuatro migraciones (035 a 038) se aplicaron el 2026-12-06 desde el editor SQL de Supabase. Se verificó que las fichas cargadas son idénticas, ficha por ficha, a las que produce la migración en una base local. En la 035 y la 036, el editor mostró después el error `relation "fase3_carga" does not exist` sin que se perdiera nada. Desde la 037 cada migración va en un único bloque `DO`, y el generador no reescribe una migración que ya existe.
- **Pruebas.** `fichasTecnicasV3Catalogo.test.ts` (frontend) y `FichasTecnicasV3CatalogoTest` (backend) validan los 84 JSON. `MigracionFichasV3PostgresTest` ejecuta cada migración contra PostgreSQL real: carga, doble aplicación, preflight, reversión y nueva carga.
- **Reglas distintas para la misma clave.** Son intencionales y quedan así: el brillo de los iPhone (exterior) frente al de los Pixel (5 % de pantalla), y la batería en Wh (iPad) frente a mAh (resto de tablets). El comparador no las compara entre sí.
- **Hallazgo del catálogo antiguo:** el Dell G16 (32) tiene las mismas características legacy que el Inspiron 16 Plus (31), y el ASUS Zenbook 14 (70) las del HP Envy x360 14 (53). La carga V3 lo corrige.

## Discrepancias y diferencias con la segunda fuente

| Producto | Dato | Fuente oficial | Segunda fuente | Qué se hizo |
|---|---|---|---|---|
| iPhone 15 | Batería / RAM | No publicado | GSMArena: 3349 mAh / 6 GB | Queda `no_publicado` |
| iPhone 16 | Batería / RAM | No publicado | GSMArena: 3561 mAh / 8 GB | Queda `no_publicado` |
| iPhone 16 Pro | Batería / RAM | No publicado | GSMArena: 3582 mAh / 8 GB | Queda `no_publicado` |
| iPhone 16 Pro Max | Batería / RAM | No publicado | GSMArena: 4685 mAh / 8 GB | Queda `no_publicado` |
| S24 Ultra | Peso | Newsroom: 232 g (Sub6) / 233 g (mmWave); Reino Unido: 232 g | GSMArena: 232 g o 233 g | 232 g con fuente del Reino Unido |
| S24 Ultra | Carga inalámbrica | Sin potencia en W | GSMArena: 15 W | No se registra la potencia |
| Pixel 8a | Peso | 189 g | GSMArena: 188 g | Se usa el dato de Google |
| Pixel 8a | Carga inalámbrica | Sin potencia en W | GSMArena: 7,5 W | No se registra la potencia |
| Z Flip6 | Brillo pico | No publicado | GSMArena: 2600 nits | Queda `no_publicado` |
| Z Flip6 | Versión de 128 GB | No figura | GSMArena: existe | No se registra |
| Z Flip6 y Z Fold6 | Carga inalámbrica | Sin potencia en W | GSMArena: 15 W | No se registra la potencia |
| A55 | Versiones con 6 GB de RAM | No figuran | GSMArena: existen | No se registran |
| Redmi Note 13 (4G) | NFC | Colombia: no aparece; Global: sí, varía según el mercado | GSMArena: según el mercado | Queda `no_publicado` |
| OnePlus 12 | eSIM | Global: según operador; India: no compatible | No contrastado | Se registra "según mercado" |
| Xiaomi 14 | Peso | 193 g | GSMArena: 188 g o 193 g | Se usa el dato de Xiaomi |
| Xiaomi 14 Ultra | Peso | 219,8 g | GSMArena: 219,8, 224,4 o 229,5 g | Se usa el dato de Xiaomi |
| Xiaomi 14 Ultra | Batería | 5000 mAh | GSMArena: 5000 mAh global, 5300 mAh en China | Se usa la versión global |
| Redmi Note 13 Pro+ 5G | Peso | 204,5 g | GSMArena: 199 g o 204,5 g | Se usa el dato de Xiaomi |
| Xiaomi 14, Xiaomi 14 Ultra, Redmi Note 13 (4G), Redmi Note 13 Pro+ y OnePlus 12 | Versiones de memoria | Menos versiones | GSMArena lista más | Solo se registran las oficiales |
| OnePlus Nord 4 | Versiones de memoria | 12+256 GB y 16+512 GB | GSMArena añade 8+128 GB y 8+256 GB | Solo las oficiales |
| HUAWEI Pura 70 Ultra | Versiones de memoria | 16+512 GB y 16 GB+1 TB | GSMArena añade 12+512 GB | Solo las oficiales |
| HUAWEI Pura 70 Ultra | Brillo máximo | No aparece | GSMArena: 2500 nits | Queda `no_publicado` |
| HUAWEI nova 12s | RAM | No aparece | GSMArena: 8 GB | Queda `no_publicado` |
| Nothing Phone (2a) Special Edition | Versiones de memoria | 12+256 GB | El piloto tenía 8+128 GB y 12+256 GB | Solo 12+256 GB |
| iPad mini (A17 Pro) | RAM | No aparece | GSMArena: 8 GB | Queda `no_publicado` |
| iPad Air 13 pulgadas (M2) | Carga | Adaptador de 20 W incluido | GSMArena: 45 W | Se registra el adaptador incluido |
| iPad mini (A17 Pro) | Medidas | Apple Colombia llama "grosor" al alto (195,4 mm) y "profundidad" al grosor (6,3 mm) | No contrastado | Se guardan como alto y grosor |
| Galaxy Tab S9 Ultra y S10 Ultra | Versiones de memoria | 12+256 GB, 12+512 GB y 16 GB+1 TB | GSMArena añade 12 GB+1 TB | Solo las oficiales |
| Galaxy Tab S9 FE+ | Versiones de memoria | 8+128 GB y 12+256 GB | GSMArena añade 6+128 GB y 8+256 GB | Solo las oficiales consultadas |
| Galaxy Tab S9 Ultra | Carga | No aparece | GSMArena: 45 W | Queda `no_publicado` |
| HUAWEI MatePad Pro 13.2 | Edición | Original: cámara de 13 MP y 88 W (copia de 2024) | HUAWEI Colombia (copia de 2025): 50 MP y 100 W, edición posterior | Se usa la original |
| Xiaomi Pad 6S Pro 12.4 | Versiones de memoria | 8+256 GB y 12+512 GB | GSMArena añade 12+256 GB y 16 GB+1 TB | Solo las oficiales |
| Xiaomi Pad 6S Pro 12.4 y OnePlus Pad 2 | Brillo | 900 nits en modo HBM | GSMArena: 900 nits de pico | HBM no se guarda como pico |
| OnePlus Pad 2 | Versiones | Global: 256 GB; India: 8+128 GB y 12+256 GB | GSMArena: las dos de India | Se guardan las dos |
| Surface Pro 11 | Batería | 48 Wh (LCD) y 53 Wh (OLED); una nota de la misma página dice 58 Wh | No contrastado | `conflicto_pendiente`, sin comparar |
| Surface Pro 11 | RAM de 64 GB | Copia de 2025: sí; copia de 2024: solo 16 o 32 GB | No contrastado | Se usa la copia más reciente |
| Surface Pro 11 | Brillo pico | Edición de consumo: no publicado; edición Business: 900 nits (OLED) y 600 nits (LCD) | No contrastado | Queda `no_publicado` |
| Lenovo Tab P12 | Video | PSREF: 8,79 h en línea; hoja de datos: hasta 10 h | No contrastado | Se registra la navegación web (10 h), igual en ambas |
| Lenovo Tab M11 | Cámara trasera | 13 MP; 8 MP en India | GSMArena: 13 MP | Se registran las dos |
| Fire Max 11 | Tipo de panel | No publicado | GSMArena: IPS LCD | Queda `no_publicado` |
| Legion Tab Gen 3 | Carga | Hasta 50 W (cargador incluido de 45 W o 68 W según la versión) | GSMArena: 68 W | Se usa el dato de Lenovo |
| MacBook Pro 14 y 16 (M3) | Batería | 70 Wh y 100 Wh; una nota dice que la capacidad real es 69,6 Wh y 99,6 Wh | No contrastado | Se usa la cifra principal (70 y 100 Wh) |
| MacBook Pro 16 (M3 Max) | Versiones | La ficha piloto tenía una sola configuración (16 núcleos, 48 GB, 1 TB) | — | Ahora hay dos versiones: CPU de 14 y de 16 núcleos |
| Legion Pro 5i Gen 9 | Procesador i5 | PSREF: i5-14500HX | Catálogo: i5-14450HX | Se usa el dato de Lenovo |
| ThinkPad E14 Gen 5 | Versiones | La ficha piloto era un solo modelo (21JK0005RI, Core i5-1335U) | — | Ahora es la plataforma Intel con dos pantallas: WUXGA y 2.2K |
| Yoga 7 14 | RAM | 8, 16, 24 o 32 GB | Catálogo: "6GB o 32GB" | Se usa el dato de Lenovo; el catálogo tiene una errata |
| XPS 13 9340 | Cámara | El manual dice "FHD RGB + IR camera", pero da 1280 x 720 a 30 fps | No contrastado | `conflicto_pendiente`; se registran los dos textos |
| XPS 16 9640 y XPS 13 9340 | Diagonal | 16,28" y 13,37" | Catálogo: 16,3" y 13,4" | Se usa el dato del manual |
| XPS 16 9640 | Wi-Fi | Intel Wi-Fi 7 BE200 | Catálogo: "Intel Killer Wi-Fi 7" | Se usa el dato del manual |
| Inspiron 16 Plus | Modelo | Manuales del 7640 | Catálogo: mezcla el 7640 con el Dell 16 Plus DB16250 | El equipo eligió el 7640; el texto del catálogo se corrige en la fase 3 |
| Inspiron 16 Plus 7640 | Versiones | Dell publica dos manuales: gráficos integrados (P132F001/003) y RTX (P132F002), con RAM, puertos, peso y altavoces distintos | — | Dos versiones, cada una con su propio manual |
| Inspiron 16 Plus 7640 | Peso | Máximo 2,16 kg (integrados) y 2,30 kg (RTX) | Catálogo: de 1,90 kg a 2,24 kg | Se usa el dato del manual |
| G16 7630 | Toda la ficha | Manual del G16 7630 | Catálogo: el texto está copiado del Inspiron 16 Plus | El equipo eligió el 7630; el texto del catálogo se reemplaza en la fase 3 |
| Pavilion Plus 14 y Victus 16 | Modelo | HP no publica guía de servicio para el 14-ew1000 ni para el 16-r1000 | Catálogo: Core Ultra (Pavilion) e Intel de 14.ª gen. (Victus) | El equipo eligió las versiones con guía: 14-ew0000 y 16-r0000 (Intel de 13.ª gen.); nombre y texto del catálogo se corrigen en la fase 3 |
| Envy x360 14 | Resolución WUXGA | La guía dice "WUXGA (1366 × 768)", que no corresponde a WUXGA | No contrastado | `conflicto_pendiente` en las dos versiones LCD |
| Envy x360 14 | Cámara | La guía dice "5.0 MP ... 720p webcam" | No contrastado | Se registra el texto tal cual |
| Spectre x360 14 | Puertos | 2 USB-C Thunderbolt y 1 USB-C 3.2 Gen 2 | Catálogo: 1 USB-A 3.2 Gen 2 | Se usa el dato de HP |
| Pavilion Plus 14 (14-ew0000) | RAM | 16 GB | Catálogo: 16 o 32 GB | Se usa el dato de la guía |
| Victus 16 (16-r0000) | RAM | 16 o 32 GB | Catálogo: "6GB o 32GB" | Se usa el dato de HP; el catálogo tiene una errata |
| Zenbook 14 OLED UX3405 | Todas las características | Ficha de ASUS del UX3405MA | Catálogo: las características son las del HP Envy x360 14 (solo el nombre y la descripción son del Zenbook) | Se usa ASUS; el texto del catálogo se rehace en la fase 3 |
| Vivobook S 15 (S5507QA) | Batería | 70 Wh | Catálogo: 75 Wh en las versiones Snapdragon | Se usa ASUS |
| ROG Zephyrus G14 (2024) | RAM | La página solo lista 32 GB | Catálogo: 16 o 32 GB | Se usa ASUS |
| Swift Go 14 (SFG14-73) | Versiones | Se documenta una configuración (OLED 2880 x 1800 a 90 Hz, 32 GB, 1 TB) | Catálogo: también 2K a 120 Hz, 8 a 32 GB y 1,12 a 1,32 kg | Las demás configuraciones quedan pendientes |
| Swift Go 14 (SFG14-73) | Núcleos del Core Ultra 7 155H | SFG14-73-79PW: 16 núcleos; SFG14-73-750X: 14 núcleos | Mismo procesador en dos páginas de Acer | No se registra el número de núcleos |
| AirPods Max USB-C | Bluetooth | 5.0 | Catálogo: 5.3 | Se usa Apple |
| AirPods (los tres) | Códecs | Apple no los publica | Catálogo: AAC y SBC | No publicado |
| Galaxy Buds FE | Códec propio | "SSC (Samsung Scalable Codec)" | Catálogo: Samsung Seamless Codec | Se usa Samsung |
| Galaxy Buds FE | Resistencia | Samsung no la publica | Catálogo: IPX2 | No publicado |
| Galaxy Buds2 Pro | Autonomía total sin cancelación y tamaño de los altavoces | Samsung no los publica en la página | Catálogo: 29 h; woofer de 10 mm y tweeter de 5,3 mm | No se usan |
| Galaxy Buds3 Pro | Conector del estuche | Samsung no lo indica | Catálogo: USB-C | No publicado |
| QC Ultra Headphones | Tiempo de carga | La ficha dice "Battery Charge Time 3 hours"; las preguntas frecuentes, "Allow up to 2 hours" | Misma página de Bose | `conflicto_pendiente` |
| QC Ultra Headphones | Micrófonos | 8 micrófonos | Catálogo: 10 | Se usa Bose |
| Ultra Open Earbuds | Códecs | AAC y SBC | Catálogo: también aptX Adaptive | Se usa Bose |
| Tour Pro 3 | Controlador | Dinámico de 10,2 mm + armadura balanceada | Catálogo: dinámico de 11 mm | Se usa JBL |
| Tour Pro 3 | Carga rápida | 11 min dan 3 h | Catálogo: 10 min | Se usa JBL |
| Tune 770NC | Autonomía | Tabla: 70 h sin ANC y 44 h con ANC; un párrafo dice "up to 44 hours" con la nota "ANC off" | Misma ficha de JBL | Se usa la tabla (coincide con el titular de 70 h) |
| Tune Buds | Códecs | JBL no los publica | Catálogo: AAC y SBC | `no_publicado` |
| Logitech G FITS | Peso | Soporte: "14.2 g (with eartips and battery)", sin aclarar si es cada auricular o el par | Página de producto retirada: 7,2 g cada uno (no consultable) | Texto, sin comparar |
| Logitech G FITS | Micrófono | Soporte: omnidireccional | Nota de prensa: 2 beamforming por auricular | Se usa la nota de prensa (más específica) |
| Razer Hammerhead Pro HyperSpeed | Autonomía | Razer no la publica en soporte, guía ni nota de prensa (solo 24 h del estuche) | Catálogo: 6,5 + 24 h | `no_publicado`, sin comparar |
| Razer Hammerhead Pro HyperSpeed | Audio espacial | Razer no lo menciona en estas fuentes | Catálogo: THX Spatial Audio | `no_publicado` |
| Nothing Ear (2) | Ficha V3 previa | Claves propias y autonomía con estuche en `battery.playback_anc_on/off` (22,5 h y 36 h) | Plantilla unificada | Reconstruida: 4 h y 6,3 h (solo auriculares) |

## Pendientes

- Versión de iOS de fábrica de los tres iPhone 16: la página consultada solo dice "iOS".
- Tasa de refresco del iPhone 15 y del iPhone 16: la página consultada no la indica.
- S24 Ultra: faltan página y SKU de Colombia; las fuentes son globales, de EE. UU. y del Reino Unido.
- S24 Ultra: el piloto cita una URL de Newsroom que respondió 404 el 2026-12-02.
- A55: procesador, brillo pico y carga inalámbrica no publicados en las fuentes consultadas. Samsung publica 1000 nits en HBM, que no es brillo pico.
- A55 de 12 GB + 256 GB: nueve datos quedan `desconocido` porque ninguna fuente consultada cubre esa versión.
- Wi-Fi del Pixel 8a y del 9 Pro XL: Google lo indica por país y Colombia no figura.
- Samsung Galaxy A55, Z Flip6 y Z Fold6: no se encontró página de Colombia.
- Redmi Note 13 (4G) y Pro+ 5G: carga inalámbrica y versión de USB no publicadas en la fuente consultada.
- Xiaomi 14 y 14 Ultra: no se encontró ficha de Colombia; OnePlus 12 usa la página global.
- Los cuatro Xiaomi: la fuente da HyperOS o MIUI 14, sin la versión de Android.
- HUAWEI Mate 60 Pro: solo se encontró la página de China; faltan procesador, red móvil, SIM y brillo.
- HUAWEI Pura 70 Ultra: faltan procesador y brillo. HUAWEI nova 12s: faltan RAM, brillo, carga inalámbrica y resistencia al agua.
- OnePlus Nord 4 y Nothing Phone (2a) Special Edition: carga inalámbrica no publicada.
- Nothing Phone (2a) Special Edition: los datos salvo la memoria proceden de la página de la Phone (2a), que presenta la Special Edition como un cambio de color. Nothing no publica ficha propia de ella.
- iPad: teclado y resistencia al agua no publicados; además, refresco en iPad Air y mini, y RAM en mini.
- Pixel Tablet: refresco y brillo máximo no publicados. No se contrastó con una segunda fuente.
- Samsung (lote 2 de tablets): brillo máximo no publicado; USB y autonomía solo en algunas versiones (la autonomía de Tab A9+ no se publica); resolución solo en algunas versiones de S9 Ultra, A9+ y S9 FE+.
- Galaxy Tab S9 Ultra: carga no publicada. Tab A9+: modelo del procesador, lápiz y resistencia al agua no publicados. SIM no publicada en S9 Ultra, A9+ y S9 FE+ 5G.
- Tab S10+ y A9+: sin contraste con una segunda fuente.
- Lote 3 de tablets: resistencia al agua no publicada en las cinco; red móvil y SIM no publicadas en las tres Xiaomi y la MatePad.
- MatePad Pro 13.2: procesador, refresco y autonomía no publicados. Pad 6S Pro: autonomía no publicada. Brillo máximo no publicado en las tres Xiaomi y OnePlus Pad 2.
- Xiaomi Pad 6, Redmi Pad Pro y MatePad Pro 13.2: sin contraste con una segunda fuente.
- Lote 4 de tablets: brillo máximo y resistencia al agua no publicados en las cuatro. Tab M11: teclado no publicado.
- Fire Max 11: panel, refresco, batería en mAh, red móvil, SIM y sistema no publicados.
- Surface Pro 11: Microsoft no indica qué memoria lleva cada pantalla, así que RAM y almacenamiento no se comparan. Sin contraste con una segunda fuente.
- Tab M11: Lenovo no indica qué memorias tienen versión con 4G.
- Legion Tab (id 49): brillo máximo, resistencia al agua, lápiz y teclado no publicados. Lenovo también vende 16 GB y 512 GB, pero no se confirmó la combinación: solo se registra 12 + 256 GB.
- Legion Tab: al cargar la ficha hay que revisar la descripción del catálogo, que dice 144 Hz.
- Lote 1 de portátiles: Apple no dice si la pantalla es táctil ni si la memoria se puede ampliar. MacBook Air: refresco no publicado.
- MacBook: RAM y almacenamiento se muestran como opciones y no se comparan, porque Apple no publica cada combinación.
- Lote 1 de portátiles: sin contraste con una segunda fuente.
- Lote 2 de portátiles: Lenovo solo publica brillo típico, así que el brillo máximo queda no publicado. Legion Pro 5i y E14: NPU no publicada.
- Lenovo: el peso es "desde" o "alrededor de", y el Legion tiene grosor variable; no se comparan. E14: la batería es de 47 o 57 Wh según la versión, sin comparar.
- T14 Gen 5: batería de 39,3 o 52,5 Wh según la versión, sin comparar. Yoga 7: brillo máximo HDR publicado solo en las versiones OLED (600 y 1100 nits); la versión IPS queda no publicada.
- Lote 3 de portátiles (Dell): Dell solo publica brillo típico y dice que la autonomía "varía"; brillo máximo y autonomía quedan no publicados. Los manuales no mencionan la NPU.
- Dell: el peso es mínimo, máximo o "depende de la configuración", y el Inspiron y el G16 tienen grosor variable; no se comparan. Batería del Inspiron con gráficos integrados (54, 64 o 90 Wh) y del G16 (56 o 86 Wh) según la versión, sin comparar.
- Inspiron 16 Plus 7640 con gráficos integrados: refresco de 60 o 120 Hz según la pantalla, sin comparar; el manual también lista procesadores Core i5/i7 de 12.ª y 13.ª generación y Core 5/7.
- Lote 3 de portátiles: sin contraste con una segunda fuente.
- Lote 4 de portátiles (HP): las guías de servicio no publican autonomía ni NPU, y el brillo viene sin decir que sea máximo; quedan no publicados. Pavilion Plus y Victus: la guía no dice si la pantalla es táctil.
- HP: el peso se compara porque la guía da un valor único (Spectre 1449 g, Envy 1,39 kg, Victus 2300 g, Pavilion OLED 1449 g); las versiones no OLED del Pavilion pesan 1470 o 1520 g según la batería, sin comparar.
- Victus 16: una de las pantallas FHD no tiene tasa de refresco publicada; queda como versión aparte con el dato no publicado. Pavilion WUXGA y Envy LCD: refresco no publicado.
- Lote 4 de portátiles: sin contraste con una segunda fuente.
- Lote 5 de portátiles: ASUS no publica horas de autonomía en estas páginas (solo describe la prueba). El brillo máximo de ASUS es el de HDR y se guarda sin comparar. El G14 no dice si la pantalla es táctil ni da brillo máximo.
- Zenbook 14: el peso (1,20 a 1,28 kg) y el grosor variable del Vivobook y del G14 se guardan sin comparar. El peso del Swift Go 14 es aproximado y tampoco se compara.
- Swift Go 14: la página de Acer no describe la cámara ni si la memoria se puede ampliar; solo se documentó la configuración SFG14-73-79PW del Reino Unido.
- Lote 5 de portátiles: sin contraste con una segunda fuente.
- Auriculares, lote 1 (Apple): Apple no publica códecs, respuesta en frecuencia, tamaño del controlador ni multipunto. AirPods Pro 2 y AirPods Max solo tienen autonomía con cancelación activada. En los AirPods Max, la nota al pie que corresponde a la autonomía de audio describe una prueba con video; se usa el texto principal.
- Auriculares, lote 2 (Samsung): Samsung no publica respuesta en frecuencia, tiempo de carga, conector del estuche ni multipunto (solo Auto Switch entre dispositivos Galaxy). La autonomía sin cancelación de los Buds2 Pro sale del comparador de la propia página (columna Galaxy Buds2 Pro).
- Auriculares, lote 3 (Sony): las Guías de ayuda no dan tamaño del controlador, audio espacial (360 Reality Audio), resistencia IP ni autonomía total con estuche; el catálogo trae parte de esos datos, pero no se pudo comprobar en una página oficial descargable. La carga rápida solo se registra en el WH-CH720N, donde está en la página de especificaciones. La ficha V3 anterior del WH-1000XM5 tenía 4 variantes de color; la nueva tiene una sola, porque ningún dato técnico cambia con el color.
- Auriculares, lote 4 (Bose): Bose no publica tamaño del controlador, respuesta en frecuencia ni resistencia de los QC Ultra Headphones. En los QC Ultra Earbuds no hay peso publicado, y las 6 h no dicen si la cancelación está activada, por lo que no se comparan. Los pesos de Bose vienen en libras y se guardan como texto, sin comparar.
- Auriculares, lote 5 (JBL): JBL no publica códecs (salvo LDAC en los Tour Pro 3), protección IP de los Tour Pro 3 y del Tune 770NC, ni multipunto de los Tune Buds y los Tour Pro 3. En los Tour Pro 3 se compara la autonomía con ANC normal (8 h); con True Adaptive ANC son 7 h.
- Auriculares, lote 6: el Pro X 2 y los G FITS se comparan por la autonomía sin cancelación (50 h y 10 h por Bluetooth; 7 h por LIGHTSPEED en los G FITS). Los Hammerhead Pro HyperSpeed no comparan nada. La ficha de Nothing Ear (2) en Supabase debe sustituirse por la nueva en la fase 3.

## Productos nuevos de 2026 (migración 041)

22 modelos a la venta en Alkosto y Ktronix. Fuentes consultadas el 16 y el 17 de diciembre de 2026. Precio y existencias leídos el 16 de diciembre de 2026, con el mismo precio en las dos tiendas.

| Producto | Versión con oferta | Fuentes |
|---|---|---|
| Apple iPhone 17 | 256 GB, negro | [Apple Soporte Colombia](https://support.apple.com/es-co/125089) |
| Apple iPhone 18 Pro | 256 GB, negro | [Apple Soporte Colombia](https://support.apple.com/es-co/148590) |
| Samsung Galaxy S26 Ultra | 12 GB + 512 GB, blanco | [Samsung Latinoamérica (empresas)](https://www.samsung.com/latin_en/business/smartphones/galaxy-s/galaxy-s26-ultra-black-512gb-sm-s948bzkkgto/); [Samsung Latinoamérica](https://www.samsung.com/latin_en/smartphones/galaxy-s26-ultra/) |
| Samsung Galaxy S26 FE | 8 GB + 256 GB, violeta | [Samsung Latinoamérica (empresas)](https://www.samsung.com/latin_en/business/smartphones/galaxy-s/galaxy-s26-fe-pistachio-256gb-sm-s741blgkgto/); [Samsung Newsroom Global](https://news.samsung.com/global/samsung-galaxy-s26-fe-delivering-the-latest-flagship-experience-focused-on-what-matters-most) |
| Samsung Galaxy A57 5G | 8 GB + 256 GB, morado | [Samsung Emiratos Árabes Unidos](https://www.samsung.com/ae/smartphones/galaxy-a/galaxy-a57-5g-awesome-gray-256gb-sm-a576bzapmea/); [Samsung Reino Unido Soporte](https://www.samsung.com/uk/support/mobile-devices/what-are-the-differences-between-the-galaxy-a57-5g-and-a37-5g/) |
| Xiaomi Redmi Note 17 5G | 6 GB + 256 GB, negro | [Xiaomi Colombia](https://www.mi.com/co/product/redmi-note-17-5g/specs/) |
| Apple iPad Air 11 M4 | 256 GB, Wi-Fi, blanco estelar | [Apple Soporte Colombia](https://support.apple.com/es-co/126471) |
| Apple iPad mini A20 Pro | 128 GB, Wi-Fi, azul medianoche | [Apple Soporte Colombia](https://support.apple.com/es-co/149482) |
| Samsung Galaxy Tab S12+ | 12 GB + 256 GB, Wi-Fi, gris | [Samsung Reino Unido](https://www.samsung.com/uk/tablets/galaxy-tab-s/galaxy-tab-s12-plus-grey-256gb-sm-x840nzareub/) |
| Samsung Galaxy Tab S10 FE | 8 GB + 128 GB, Wi-Fi, gris | [Samsung Latinoamérica](https://www.samsung.com/latin_en/tablets/galaxy-tab-s/galaxy-tab-s10-fe-gray-128gb-sm-x520nzadgto/) |
| Samsung Galaxy Tab A11 | 8 GB + 128 GB, Wi-Fi, gris | [Samsung España](https://www.samsung.com/es/tablets/galaxy-tab-a/galaxy-tab-a11-gray-128gb-sm-x130nzaeeub/) |
| Apple MacBook Neo | 8 GB + 512 GB, rosa rubor | [Apple Soporte Colombia](https://support.apple.com/es-co/126322) |
| Lenovo Yoga Slim 7 14IMH9 | Core Ultra 7, 16 GB + 1 TB (83CV002GLM) | [Lenovo PSREF](https://psref.lenovo.com/syspool/Sys/PDF/Yoga/Yoga_Slim_7_14IMH9/Yoga_Slim_7_14IMH9_Spec.PDF); [Alkosto](https://www.alkosto.com/computador-portatil-lenovo-14-pulgadas-yoga-slim-7-intel/p/197530189111) |
| HP OmniBook X 14-ka0071la | Core Ultra 7, 16 GB + 512 GB, azul | [HP](https://pcb.inc.hp.com/dc/api/productsheet/pe-mx/2103923107/pdf/DG0D0LA.pdf) |
| Lenovo Legion 5 15IAX10 | RTX 5060, 32 GB + 1 TB (83F00027LM) | [Lenovo PSREF](https://psref.lenovo.com/syspool/Sys/PDF/Legion/Legion_5_15IAX10/Legion_5_15IAX10_Spec.PDF); [Alkosto](https://www.alkosto.com/computador-portatil-gamer-lenovo-legion-5-151-pulgadas/p/198158424431) |
| HP Victus 15-fb3058la | RTX 3050, 12 GB + 512 GB | [HP](https://pcb.inc.hp.com/dc/api/productsheet/pe-mx/2103734527/pdf/D57CNLA.pdf); [HP Colombia](https://www.hp.com/co-es/shop/victus-gaming-laptop-15-fb3058la-d57cnla.html) |
| Apple AirPods 5 con estuche de carga inalámbrica | única | [Apple Soporte Colombia](https://support.apple.com/es-co/148760) |
| Apple AirPods Pro 3 | única | [Apple Soporte Colombia](https://support.apple.com/es-co/125135) |
| Sony WH-1000XM6 | negro | [Sony](https://helpguide.sony.net/mdr/2984/v1/es/print.pdf) |
| Sony WF-1000XM6 | negro | [Sony](https://helpguide.sony.net/mdr/2985/v1/es/print.pdf) |
| Bose QuietComfort Ultra Headphones (2.ª gen.) | blanco | [Bose](https://www.bose.com/p/headphones/bose-quietcomfort-ultra-headphones-2nd-gen/QCUH2-HEADPHONEARN.html) |
| JBL Tune 780NC | negro | [JBL Indonesia](https://id.jbl.com/en/over-ear-headphones/TUNE780NC.html) |

Datos que faltan o que hay que leer con cuidado:

- **HP OmniBook X 14-ka0071la:** la misma ficha de HP da dos resoluciones (1920 x 1200 en la tabla y 2880 x 1800 en la descripción). Queda como conflicto pendiente, sin comparar.
- **Lenovo Yoga Slim 7 y Legion 5:** la configuración vendida (procesador, RAM, SSD y, en el Legion, gráfica, cámara, Wi-Fi y Bluetooth) sale de la ficha de Alkosto, porque PSREF lista todas las opciones. El Yoga es un modelo de 2024 que sigue a la venta.
- **Galaxy A57 5G:** ficha de Emiratos Árabes Unidos, la que publica la versión de 8 GB + 256 GB; procesador y cámaras, de Samsung Reino Unido. Brillo y carga inalámbrica no publicados.
- **Galaxy Tab S12+ (Reino Unido) y Tab A11 (España):** no se usó página de Colombia. Refresco de la Tab S12+ y nombre del procesador de la Tab A11 no publicados.
- **Redmi Note 17 5G:** Wi-Fi, Bluetooth y otras cámaras traseras no publicados en la página de Colombia.
- **iPhone, iPad y MacBook Neo:** RAM de los iPhone y del iPad mini, y refresco de los iPad y del MacBook Neo, no publicados.
- **Bose QC Ultra Headphones (2.ª gen.):** multipunto, controlador y autonomía sin cancelación no publicados en la página. **JBL Tune 780NC:** códecs y resistencia no publicados (página de Indonesia).
- **Sony WF-1000XM6:** versión de Bluetooth y autonomía total con estuche no publicadas en la guía.
- **Imágenes:** solo cinco productos tienen foto con licencia libre comprobada (iPhone 17, iPhone 18 Pro, Galaxy S26 Ultra, Galaxy A57 y MacBook Neo). Los otros 17 quedan sin imagen.
- Sin contraste con una segunda fuente, salvo lo indicado.
