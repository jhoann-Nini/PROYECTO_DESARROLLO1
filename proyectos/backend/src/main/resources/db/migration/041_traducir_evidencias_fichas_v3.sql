-- ============================================================
-- MIGRACION 041: TRADUCCION AL ESPANOL DE EVIDENCIAS FICHAS V3
-- ============================================================
-- Traduce al espanol los localizadores y extractos en chino (Huawei Mate 60 Pro)
-- y en ingles dentro de producto.caracteristicas->'evidencias', sin alterar
-- valores normalizados, especificaciones, comparacion, alcance ni URLs de fuentes
-- oficiales (las 7 URLs externas en ingles se preservan por integridad de enlace).
--
-- Alcance detectado: 59 productos, 66 localizadores y 380 extractos.
-- Antes de modificar copia las filas afectadas a respaldo.producto_fase3.
-- Reversion: proyectos/docs/sql/revertir/041_traducir_evidencias_fichas_v3.sql
-- Requisito: 040_notificacion_resena_revisada aplicada.
-- ============================================================

BEGIN;
SET LOCAL lock_timeout = '5s';

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM public.schema_version
                   WHERE version = '040_notificacion_resena_revisada') THEN
        RAISE EXCEPTION 'Preflight fallido: debe estar aplicada la migracion 040_notificacion_resena_revisada.';
    END IF;
    IF EXISTS (SELECT 1 FROM public.schema_version WHERE version = '041_traducir_evidencias_fichas_v3') THEN
        RAISE EXCEPTION 'La migracion 041_traducir_evidencias_fichas_v3 ya esta registrada; no se aplicaran cambios.';
    END IF;
END $$;

CREATE SCHEMA IF NOT EXISTS respaldo;
REVOKE ALL ON SCHEMA respaldo FROM PUBLIC;
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
        EXECUTE 'REVOKE ALL ON SCHEMA respaldo FROM anon, authenticated';
    END IF;
END $$;

CREATE TABLE IF NOT EXISTS respaldo.producto_fase3 (
    migracion       varchar(80) NOT NULL,
    id_producto     bigint      NOT NULL,
    nombre          varchar     NOT NULL,
    descripcion     text,
    caracteristicas jsonb,
    respaldado_en   timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (migracion, id_producto)
);

CREATE TEMP TABLE traducciones_localizador (
    original text PRIMARY KEY,
    es       text NOT NULL
) ON COMMIT DROP;

CREATE TEMP TABLE traducciones_extracto (
    original text PRIMARY KEY,
    es       text NOT NULL
) ON COMMIT DROP;

INSERT INTO traducciones_localizador (original, es) VALUES
    ('Battery', 'Batería'),
    ('Battery & charging', 'Batería y carga'),
    ('Bluetooth Specifications', 'Especificaciones de Bluetooth'),
    ('Buttons & ports', 'Botones y puertos'),
    ('Buttons and ports', 'Botones y puertos'),
    ('Camera', 'Cámara'),
    ('Características y nota de la prueba (Immersive Audio desactivado) · Aclaración: Autonomía (no tienen cancelación de ruido)', 'Características y nota de la prueba (Audio Inmersivo desactivado) · Aclaración: Autonomía (sin cancelación de ruido)'),
    ('Características y nota de la prueba (Quiet Mode, cancelación máxima)', 'Características y nota de la prueba (Modo Silencio, cancelación máxima)'),
    ('Charge Time', 'Tiempo de carga'),
    ('Charging', 'Carga'),
    ('Charging Speaker Dock', 'Base de carga con altavoz'),
    ('Connectivity', 'Conectividad'),
    ('Dimension & Weight', 'Dimensiones y peso'),
    ('Dimension & Weight · Aclaración: Dimensiones (abierto)', 'Dimensiones y peso · Aclaración: Dimensiones (abierto)'),
    ('Dimensions & Weight', 'Dimensiones y peso'),
    ('Dimensions & weight', 'Dimensiones y peso'),
    ('Display', 'Pantalla'),
    ('Display, Main Screen', 'Pantalla, Pantalla principal'),
    ('Features', 'Características'),
    ('Features and Benefits', 'Características y beneficios'),
    ('Front camera', 'Cámara frontal'),
    ('Headphones', 'Auriculares'),
    ('Headset Specifications', 'Especificaciones del auricular'),
    ('In the box', 'En la caja'),
    ('Media and audio', 'Multimedia y audio'),
    ('Memory', 'Memoria'),
    ('Memory & Storage', 'Memoria y almacenamiento'),
    ('Memory and storage', 'Memoria y almacenamiento'),
    ('Network & Connectivity', 'Red y conectividad'),
    ('Network Connectivity', 'Conectividad de red'),
    ('Network and Connectivity', 'Network y Connectivity'),
    ('Operating system', 'Sistema operativo'),
    ('Processor', 'Procesador'),
    ('Rear camera', 'Cámara trasera'),
    ('Resolution (Main Display)', 'Resolución (Pantalla principal)'),
    ('SIM Card', 'Tarjeta SIM'),
    ('Specifications', 'Especificaciones'),
    ('Specifications · Aclaración: Peso de cada auricular', 'Especificaciones · Aclaración: Peso de cada auricular'),
    ('Storage', 'Almacenamiento'),
    ('Table 17. Battery specifications', 'Tabla 17. Especificaciones de batería'),
    ('Table 18. Display specifications', 'Tabla 18. Especificaciones de pantalla'),
    ('Table 2. Dimensions and weight', 'Tabla 2. Dimensiones y peso'),
    ('Table 20. Battery specifications', 'Tabla 20. Especificaciones de batería'),
    ('Table 20. Display specifications', 'Tabla 20. Especificaciones de pantalla'),
    ('Table 21. Display specifications', 'Tabla 21. Especificaciones de pantalla'),
    ('Table 22. Display specifications', 'Tabla 22. Especificaciones de pantalla'),
    ('Table 3. Dimensions and weight', 'Tabla 3. Dimensiones y peso'),
    ('Table 9-1 Computer specifications', 'Tabla 9-1. Especificaciones del equipo'),
    ('Tech Specs', 'Especificaciones técnicas'),
    ('Tech Specs, S5507QA', 'Especificaciones técnicas, S5507QA'),
    ('Tech Specs, S5507QA · Aclaración: Brillo máximo en HDR', 'Especificaciones técnicas, S5507QA · Aclaración: Brillo máximo en HDR'),
    ('Tech Specs, SFG14-73-79PW (NX.KSGEK.00R)', 'Especificaciones técnicas, SFG14-73-79PW (NX.KSGEK.00R)'),
    ('Tech Specs, columna UX3405MA', 'Especificaciones técnicas, columna UX3405MA'),
    ('Tech Specs, columna UX3405MA · Aclaración: Brillo máximo en HDR', 'Especificaciones técnicas, columna UX3405MA · Aclaración: Brillo máximo en HDR'),
    ('Tech specs', 'Especificaciones técnicas'),
    ('Technical Specifications', 'Especificaciones técnicas'),
    ('Technical Specifications · Aclaración: Peso de cada auricular', 'Especificaciones técnicas · Aclaración: Peso de cada auricular'),
    ('Technical Specifications, Dimensions', 'Especificaciones técnicas, Dimensiones'),
    ('Technical Specifications, Wireless · Aclaración: Autonomía (no tienen cancelación de ruido)', 'Especificaciones técnicas, Inalámbrico · Aclaración: Autonomía (sin cancelación de ruido)'),
    ('Water Resistance', 'Resistencia al agua'),
    ('Weight', 'Peso'),
    ('Weight (g)', 'Peso (g)'),
    ('Weight · Aclaración: Peso de cada auricular', 'Peso · Aclaración: Peso de cada auricular'),
    ('What''s in the Box?', '¿Qué incluye la caja?'),
    ('What’s in the Box', '¿Qué incluye la caja?'),
    ('What’s in the box', '¿Qué incluye la caja?');

INSERT INTO traducciones_extracto (original, es) VALUES
    ('(2) USB Gen4® Type-C Thunderbolt™ (right side) / USB 3.2 Gen 2 Type-C® (left side, supports HP Sleep & Charge) / Audio-out (headphone)/audio-in (microphone) combo jack', '(2) USB Gen4® Type-C Thunderbolt™ (right side) / USB 3.2 Gen 2 Type-C® (left side, admite HP Sleep & Charge) / Audio-out (headphone)/audio-in (microphone) combo jack'),
    ('*Wireless Charging Support', '*Inalámbrico Carga Support'),
    ('1 TB, PCIe-4 × 4 / 512 GB, PCIe-4 × 4 / 256 GB (not available in China)', '1 TB, PCIe-4 × 4 / 512 GB, PCIe-4 × 4 / 256 GB (not disponible in China)'),
    ('1 x USB Type-C charging cable', '1 x USB Type-C carga cable'),
    ('1 x USB-C Charging Cable / 1 x Detachable audio cable', '1 x USB-C Carga Cable / 1 x Detachable audio cable'),
    ('1.19 kg (2.6 lbs) with OLED', '1.19 kg (2.6 lbs) con OLED'),
    ('1.22 kg (2.7 lbs) with FHD+ and QHD+', '1.22 kg (2.7 lbs) con FHD+ y QHD+'),
    ('10.95-inch display', '10.95-inch pantalla'),
    ('1080P FHD IR Camera for Windows Hello', '1080P FHD cámara infrarroja (IR) para Windows Hello'),
    ('10MP Selfie Camera', '10MP Cámara frontal'),
    ('10MP Selfie Camera / 4MP Under Display Camera', '10MP Cámara frontal / 4MP Cámara bajo pantalla'),
    ('10MP Telephoto Camera / PDAF, OIS, F2.4 / 3X optical zoom', '10MP Cámara teleobjetivo / PDAF, OIS, F2.4 / 3X zoom óptico'),
    ('10MP Ultra HD rear-facing camera', '10MP Ultra HD cámara trasera'),
    ('11-inch, 2000 x 1200 resolution display', '11-inch, 2000 x 1200 resolution pantalla'),
    ('12 hours / of YouTube video', '12 horas / of YouTube video'),
    ('12.1 hours HD video playback', '12.1 horas Reproducción de video HD'),
    ('1200 万像素超广角摄像头（F2.2 光圈）', 'Cámara ultra gran angular de 12 MP (apertura f/2.2)'),
    ('120Hz ProXDR Display with LTPO', '120Hz ProXDR Pantalla con LTPO'),
    ('12GB Memory with 1TB internal storage', '12GB Memoria con 1TB de almacenamiento interno'),
    ('12GB Memory with 256GB internal storage', '12GB Memoria con 256GB de almacenamiento interno'),
    ('12GB Memory with 512GB internal storage', '12GB Memoria con 512GB de almacenamiento interno'),
    ('12MP Front Camera', '12MP Front Cámara'),
    ('12MP Ultra-Wide Camera / F2.2', '12MP Cámara ultra gran angular / F2.2'),
    ('12MP Ultra-Wide Camera / F2.2, FOV 120˚', '12MP Cámara ultra gran angular / F2.2, campo de visión 120˚'),
    ('12MP Ultra-Wide Camera / F2.2, Pixel size: 1.12μm, FOV: 123˚', '12MP Cámara ultra gran angular / F2.2, Pixel size: 1.12μm, campo de visión: 123˚'),
    ('13 MP ultrawide camera / 120° field of view', '13 MP ultrawide cámara / 120° field of view'),
    ('13.2 inches', '13.2 pulgadas'),
    ('1300 万像素超广角摄像头', 'Cámara frontal ultra gran angular de 13 MP'),
    ('13th Generation Intel® U, P or H Series Core i3 / i5 / i7 Processor', '13th Generation Intel® U, P or H Series Core i3 / i5 / i7 Procesador'),
    ('13” PixelSense™ Flow display', '13” Pantalla PixelSense™ Flow'),
    ('1440p Quad HD camera with ultrawide field of view', '1440p Quad HD cámara con campo de visión ultra amplio'),
    ('14th Generation Intel® Core™ i5 / i7 / i9 Processor', '14th Generation Intel® Core™ i5 / i7 / i9 Procesador'),
    ('15W Power Adapter sold separately', '15W Power adaptador sold separately'),
    ('15W max charging rate', '15W max carga rate'),
    ('16-inch, 2.5K with Dolby Vision / Wide-viewing angle (WVA)', '16-inch, 2.5K con Dolby Vision / Wide-viewing angle (WVA)'),
    ('16GB LPDDR5X on boardMax Total system memory up to:16GB', '16GB LPDDR5X on boardMax Total system memory hasta:16GB'),
    ('16GB soldered memory / 32GB soldered memory / 64GB soldered memory', '16GB soldada memory / 32GB soldada memory / 64GB soldada memory'),
    ('1x Thunderbolt™ 4 / USB4® 40Gbps / 1x USB-C® 3.2 Gen 2 / 1x USB 3.2 Gen 1 (Always On) / 1x USB 2.0 / 1x HDMI® 2.1, up to 4K/60Hz / 1x Ethernet (RJ-45)', '1x Thunderbolt™ 4 / USB4® 40Gbps / 1x USB-C® 3.2 Gen 2 / 1x USB 3.2 Gen 1 (Always On) / 1x USB 2.0 / 1x HDMI® 2.1, hasta 4K/60Hz / 1x Ethernet (RJ-45)'),
    ('1x Type-C USB 4 with support for DisplayPort™ / power delivery (data speed up to 40Gbps) / 1x USB 3.2 Gen 2 Type-C with support for DisplayPort™ (data speed up to 10Gbps) / 2x USB 3.2 Gen 2 Type-A (data speed up to 10Gbps) / 1x HDMI 2.1 FRL / 1x card reader (microSD) (UHS-II) / 1x 3.5mm Combo Audio Jack', '1x Type-C USB 4 con soporte para DisplayPort™ / suministro de energía (Power Delivery) (data speed hasta 40Gbps) / 1x USB 3.2 Gen 2 Type-C con soporte para DisplayPort™ (data speed hasta 10Gbps) / 2x USB 3.2 Gen 2 Type-A (data speed hasta 10Gbps) / 1x HDMI 2.1 FRL / 1x card reader (microSD) (UHS-II) / 1x 3.5mm Combo Audio Jack'),
    ('1x USB-C® (USB 10Gbps), with USB PD 45-65W and DisplayPort™ 1.4a / 1x USB-A (USB 5Gbps), Always On / 1x HDMI® 2.1, up to 4K/60Hz / 1x microSD card reader', '1x USB-C® (USB 10Gbps), con USB PD 45-65W y DisplayPort™ 1.4a / 1x USB-A (USB 5Gbps), Always On / 1x HDMI® 2.1, hasta 4K/60Hz / 1x microSD card reader'),
    ('2 W stereo speakers with Dolby® Atmos®', '2 W altavoces estéreo con Dolby® Atmos®'),
    ('2 x Woofers / 2 x Tweeters', '2 x Woofers / 2 x altavoces de agudos (tweeters)'),
    ('200MP Wide Camera / OIS F1.7, FOV 85˚', '200MP Wide Cámara / OIS F1.7, campo de visión 85˚'),
    ('256GB / 512GB / 1TB / M.2 2242 SSD up to 1TB each', '256GB / 512GB / 1TB / M.2 2242 SSD hasta 1TB each'),
    ('2720 × 1260 像素', '2720 × 1260 píxeles'),
    ('2x 2712 superliner speaker with Dolby Atmos®', '2x 2712 superliner speaker con Dolby Atmos®'),
    ('2x Thunderbolt™ 4 with support for display / power delivery (data speed up to 40Gbps) / 1x USB 3.2 Gen 1 Type-A (data speed up to 5Gbps), 1x 3.5mm Combo Audio Jack / 1x HDMI 2.1 TMDS', '2x Thunderbolt™ 4 con soporte para pantalla / suministro de energía (Power Delivery) (data speed hasta 40Gbps) / 1x USB 3.2 Gen 1 Type-A (data speed hasta 5Gbps), 1x 3.5mm Combo Audio Jack / 1x HDMI 2.1 TMDS'),
    ('2x USB 4.0 Gen 3 Type-C with support for display / power delivery (data speed up to 40Gbps) / 2x USB 3.2 Gen 1 Type-A (data speed up to 5Gbps), 1x 3.5mm Combo Audio Jack / 1x HDMI 2.1 TMDS, Micro SD card reader', '2x USB 4.0 Gen 3 Type-C con soporte para pantalla / suministro de energía (Power Delivery) (data speed hasta 40Gbps) / 2x USB 3.2 Gen 1 Type-A (data speed hasta 5Gbps), 1x 3.5mm Combo Audio Jack / 1x HDMI 2.1 TMDS, Micro SD card reader'),
    ('2x USB-C® (Thunderbolt™ 4 / USB4® 40Gbps) / 1x USB-A (USB 5Gbps / USB 3.2 Gen 1), Always On / 1x HDMI® 2.1, up to 4K/60Hz / 1x Ethernet (RJ-45)', '2x USB-C® (Thunderbolt™ 4 / USB4® 40Gbps) / 1x USB-A (USB 5Gbps / USB 3.2 Gen 1), Always On / 1x HDMI® 2.1, hasta 4K/60Hz / 1x Ethernet (RJ-45)'),
    ('2x USB-C® (Thunderbolt™ 4 / USB4® 40Gbps) / 1x USB-A (USB 5Gbps / USB 3.2 Gen 1), Always On / 1x HDMI® 2.1, up to 4K/60Hz / 1x Headphone / microphone combo jack (3.5mm)', '2x USB-C® (Thunderbolt™ 4 / USB4® 40Gbps) / 1x USB-A (USB 5Gbps / USB 3.2 Gen 1), Always On / 1x HDMI® 2.1, hasta 4K/60Hz / 1x Headphone / microphone combo jack (3.5mm)'),
    ('300W slim tip (3-pin) AC adapter / Super Rapid Charge Pro', '300W slim tip (3-pin) adaptador de CA / Super Rapid Charge Pro'),
    ('32MP Front Camera', '32MP Front Cámara'),
    ('32MP in-display selfie camera', '32MP cámara frontal bajo pantalla'),
    ('39.3Wh Rechargeable Li-ion Battery / 52.5Wh Rechargeable Li-ion Battery', '39.3Wh Batería recargable de iones de litio / 52.5Wh Batería recargable de iones de litio'),
    ('3x USB-A (USB 5Gbps / USB 3.2 Gen 1) / 1x USB-C® (USB 10Gbps / USB 3.2 Gen 2), with Lenovo® PD 140W / 1x HDMI® 2.1, up to 8K/60Hz / 1x Ethernet (RJ-45)', '3x USB-A (USB 5Gbps / USB 3.2 Gen 1) / 1x USB-C® (USB 10Gbps / USB 3.2 Gen 2), con Lenovo® PD 140W / 1x HDMI® 2.1, hasta 8K/60Hz / 1x Ethernet (RJ-45)'),
    ('4 speakers, optimized with Dolby Atmos®', '4 altavoces, optimized con Dolby Atmos®'),
    ('4 stereo speakers, 2W x2 (woofers), 2W x2 (tweeters)', '4 stereo altavoces, 2W x2 (woofers), 2W x2 (tweeters)'),
    ('4-speaker (dual force woofer) system with Smart Amplifier Technology, 2 Tweeters', '4-altavoces (woofer de doble fuerza) con tecnología de amplificador inteligente, 2 altavoces de agudos (tweeters)'),
    ('45W USB-C® (2-pin) AC adapter / 65W USB-C® (2-pin) AC adapter / charge up to 80% in 1hr) with 65W AC adapter', '45W USB-C® (2-pin) adaptador de CA / 65W USB-C® (2-pin) adaptador de CA / carga hasta 80% in 1hr) con 65W adaptador de CA'),
    ('47Wh Rechargeable Li-ion Battery / 57Wh Rechargeable Li-ion Battery', '47Wh Batería recargable de iones de litio / 57Wh Batería recargable de iones de litio'),
    ('48 MP Quad PD telephoto camera / ƒ/2.8 aperture / 5x optical zoom', '48 MP Quad PD telephoto cámara / ƒ/2.8 aperture / 5x zoom óptico'),
    ('48 MP Quad PD ultrawide camera / ƒ/1.7 aperture / 123° field of view', '48 MP Quad PD ultrawide cámara / ƒ/1.7 aperture / 123° field of view'),
    ('4800 万像素超微距长焦摄像头（F3.0 光圈，OIS 光学防抖） / 支持 3.5 倍光学变焦', 'Cámara teleobjetivo macro de 48 MP (apertura f/3.0, OIS) / admite zoom óptico de 3,5x'),
    ('5 MP Front Camera', '5 MP Front Cámara'),
    ('5.0MP + IR discrete / 5.0MP, with privacy shutter / No camera', '5.0MP + IR discrete / 5.0MP, con privacy shutter / No cámara'),
    ('5.0MP + IR, with privacy shutter / FHD 1080p + IR, with privacy shutter', '5.0MP + IR, con privacy shutter / FHD 1080p + IR, con privacy shutter'),
    ('50 MP Octa PD wide camera', '50 MP Octa PD wide cámara'),
    ('50 MP Octa PD wide camera / ƒ/1.68 aperture', '50 MP Octa PD wide cámara / ƒ/1.68 aperture'),
    ('5000 mAh（典型值）', '5000 mAh (valor típico)'),
    ('5000 万像素超光变摄像头（F1.4-F4.0 光圈，OIS 光学防抖）', 'Cámara principal de 50 MP con apertura variable (f/1.4–f/4.0, estabilización óptica OIS)'),
    ('50MP Main Camera / F1.8, AF, OIS', '50MP Main Cámara / F1.8, AF, OIS'),
    ('50MP Telephoto Camera / 5x Optical Zoom, OIS F3.4 / 10MP Telephoto Camera / 3x Optical Zoom, OIS F2.4', '50MP Cámara teleobjetivo / 5x Optical Zoom, OIS F3.4 / 10MP Cámara teleobjetivo / 3x Optical Zoom, OIS F2.4'),
    ('50MP Wide-angle Camera / Dual Pixel AF, OIS, F1.8', '50MP Cámara gran angular / Dual Pixel AF, OIS, F1.8'),
    ('50W wireless HyperCharge', '50W carga inalámbrica HyperCharge'),
    ('57Wh Rechargeable Li-ion Battery', '57Wh Batería recargable de iones de litio'),
    ('5G connectivity supported on Galaxy Tab A9+ only', '5G connectivity supported on Galaxy Tab A9+ únicamente'),
    ('5MP Macro Camera', '5MP Macro Cámara'),
    ('6 speakers for immersive stereo sound', '6 altavoces para sonido estéreo envolvente'),
    ('6.82 英寸', '6,82 pulgadas'),
    ('60 W AC adapter, USB Type-C', '60 W adaptador de CA, USB Type-C'),
    ('64 MP Quad PD wide camera', '64 MP Quad PD wide cámara'),
    ('64 MP Quad PD wide camera / ƒ/1.89 aperture / Optical and electronic image stabilization on wide', '64 MP Quad PD wide cámara / ƒ/1.89 aperture / Optical y electronic image stabilization on wide'),
    ('65W USB-C® (2-pin) AC adapter / charge up to 80% in 1hr', '65W USB-C® (2-pin) adaptador de CA / carga hasta 80% in 1hr'),
    ('65W USB-C® slim (2-pin, wall-mount) AC adapter / get 3 hours of runtime with a 15-minute charge', '65W USB-C® slim (2-pin, wall-mount) adaptador de CA / get 3 horas of runtime con a 15-minute carga'),
    ('70Wh Rechargeable Li-ion Battery', '70Wh Batería recargable de iones de litio'),
    ('8 GB + 256 GB (with Expandable', '8 GB + 256 GB (con almacenamiento expandible'),
    ('8 MP Rear Camera', '8 MP Cámara trasera'),
    ('8 MP front and back-facing', '8 MP front y back-facing'),
    ('8 MP front and back-facing with 1080p HD video recording and rear auto-focus', '8 MP front y back-facing con 1080p HD video recording y rear auto-focus'),
    ('80W wireless HyperCharge', '80W carga inalámbrica HyperCharge'),
    ('80Wh Rechargeable Li-ion Battery', '80Wh Batería recargable de iones de litio'),
    ('8GB soldered memory / 16GB soldered memory / 24GB soldered memory / 32GB soldered memory', '8GB soldada memory / 16GB soldada memory / 24GB soldada memory / 32GB soldada memory'),
    ('9W power adapter included in the box / under 3.5 hours with 15W adapter', '9W power adapter included in the box / under 3.5 horas con 15W adapter'),
    ('AC adapter: HP 65 W USB Type-C AC adapter', 'adaptador de CA: HP 65 W USB Type-C adaptador de CA'),
    ('AMD Ryzen™ 9 8945HS Processor 4GHz (24MB Cache, up to 5.2 GHz, 8 cores, 16 Threads)', 'AMD Ryzen™ 9 8945HS Procesador 4GHz (24MB caché, hasta 5.2 GHz, 8 núcleos, 16 hilos)'),
    ('AMD Ryzen™ AI 5 / 7 300 Series Processor', 'AMD Ryzen™ AI 5 / 7 300 Series Procesador'),
    ('AMD XDNA™ NPU up to 16TOPS', 'AMD XDNA™ NPU hasta 16TOPS'),
    ('Active Noise Cancellation Yes / Ambient Sound Yes / Adaptive Noise Control automatically assesses and reduces unwanted external noise', 'Active Noise Cancellation Yes / Ambient Sound Yes / Adaptive Noise Control automatically assesses y reduces unwanted external noise'),
    ('Active Noise Cancelling with Smart Ambient / With Ambient Aware, you can tune into your surroundings', 'Active Noise Cancelling con Smart Ambient / With Ambient Aware, you can tune into your surroundings'),
    ('Adaptive Noise Cancelling Wireless Over-Ear Headphones / Lightweight, comfortable and foldable design', 'Adaptive Noise Cancelling Inalámbrico Over-Ear Headphones / Lightweight, comfortable y foldable design'),
    ('Adaptive Noise Cancelling with Smart Ambient / Ambient Aware and TalkThru', 'Adaptive Noise Cancelling con Smart Ambient / Ambient Aware y TalkThru'),
    ('Audio Playback Time up to 18 (Earbud 5) / the case provides up to 18 hours of battery life', 'Audio Playback Time hasta 18 (Earbud 5) / the case provides hasta 18 horas of battery life'),
    ('Auriculares True Wireless con cancelación de ruido / 5 tamaños de almohadilla + 1 juego de gomas de espuma', 'Auriculares True Inalámbrico con cancelación de ruido / 5 tamaños de almohadilla + 1 juego de gomas de espuma'),
    ('B&O HD Audio / Dual speakers', 'B&O HD Audio / Dual altavoces'),
    ('B&O Play / Dual speakers', 'B&O Play / Dual altavoces'),
    ('Battery Capacity Nominal (Wh) 48', 'Capacidad de batería Nominal (Wh) 48'),
    ('Battery Capacity Nominal (Wh) 53', 'Capacidad de batería Nominal (Wh) 53'),
    ('Battery Charge Time 1 hour', 'Tiempo de carga de la batería 1 hour'),
    ('Battery Charge Time 3 hours / Allow up to 2 hours for the headphones to fully charge', 'Tiempo de carga de la batería 3 horas / Allow hasta 2 horas para the headphones to fully carga'),
    ('Battery Energy 65 Wh', 'Energía de la batería 65 Wh'),
    ('Battery Life (rechargeable) up to 50h', 'Batería Life (rechargeable) hasta 50h'),
    ('Battery: 3 cell, 59 WHr', 'Batería: 3 cell, 59 WHr'),
    ('Battery: 5,400 mAh / typical capacity of 2700mAh (7.82V), equivalent to 5400mAh', 'Batería: 5,400 mAh / typical capacity of 2700mAh (7.82V), equivalent to 5400mAh'),
    ('Battery: 5,500 mAh / typical capacity of 2750mAh (7.82V), equivalent to 5500mAh', 'Batería: 5,500 mAh / typical capacity of 2750mAh (7.82V), equivalent to 5500mAh'),
    ('Bluetooth 5.3 wireless card / Bluetooth 5.4 wireless card', 'Bluetooth 5.3 inalámbrico card / Bluetooth 5.4 inalámbrico card'),
    ('Bluetooth 5.4 wireless card', 'Bluetooth 5.4 inalámbrico card'),
    ('Bluetooth wireless card Bluetooth 5.4', 'Bluetooth inalámbrico card Bluetooth 5.4'),
    ('Bluetooth® Wireless 5.4', 'Bluetooth® inalámbrico 5.4'),
    ('Book Cover Keyboard Slim will be available soon and will only be supported for Tab A9+ only', 'Book Cover Keyboard Slim estará disponible próximamente y será compatible únicamente con Tab A9+ únicamente'),
    ('Bose Ultra Open Earbuds Wireless Charging Case Cover', 'Bose Ultra Open Earbuds Inalámbrico Carga Case Cover'),
    ('Case Weight (g) 40 g', 'Case Peso (g) 40 g'),
    ('Case Weight (g) 43.4 g', 'Case Peso (g) 43.4 g'),
    ('Case Weight (g) 46.5', 'Case Peso (g) 46.5'),
    ('Charging Case: 46 g', 'Carga Case: 46 g'),
    ('Charging Interface(s) USB C PORT', 'Interfaz de carga: puerto USB-C'),
    ('Charging Interface(s) USB C PORT / Audio cable included Yes', 'Interfaz de carga: puerto USB-C / Cable de audio incluido: Sí'),
    ('Charging cable / 3.5mm wired connection', 'Carga cable / 3.5mm wired connection'),
    ('Charging case: 42 g', 'Carga case: 42 g'),
    ('Charging time: 2 hrs / A quick 5-minute recharge gives you 3 additional hours of music', 'Carga time: 2 hrs / A quick 5-minute recharge gives you 3 additional horas of music'),
    ('Charging time: 2 hrs from empty / Speed Charge for just 15 minutes to get 4 hours of playtime', 'Carga time: 2 hrs desde empty / Speed Charge para just 15 minutos to get 4 horas of playtime'),
    ('Clear Voice Technology with 3 mics per bud', 'Clear Voice Technology con 3 mics per bud'),
    ('Comprehensive system featuring 8 microphones for advanced feedback and adaptive feed-forward noise reduction', 'Comprehensive system featuring 8 microphones para advanced feedback y adaptive feed-forward noise reduction'),
    ('Connection Type 2.4 GHz LIGHTSPEED / LIGHTSPEED wireless, Bluetooth®, and 3.5mm wired connection options', 'Connection Type 2.4 GHz LIGHTSPEED / LIGHTSPEED inalámbrico, Bluetooth®, y 3.5mm wired connection options'),
    ('Core Ultra 5 / 7 Processor (Series 1)', 'Core Ultra 5 / 7 Procesador (Series 1)'),
    ('Display Screen Type OLED', 'Tipo de pantalla OLED'),
    ('Display-panel native resolution 2560 x 1600', 'Pantalla-panel native resolution 2560 x 1600'),
    ('Display-panel native resolution 2560 x 1600 2560 x 1600', 'Pantalla-panel native resolution 2560 x 1600 2560 x 1600'),
    ('Dual Connection / Stay connected to multiple devices at the same time with Dual Connection', 'Dual Connection / Stay connected to multiple devices at the same time con Dual Connection'),
    ('Dual SIM (Single Nano SIM and eSIM', 'Dual SIM (Single Nano SIM y eSIM'),
    ('Dual SIM (Single Nano SIM and eSIM)', 'Dual SIM (Single Nano SIM y eSIM)'),
    ('Dual speakers / Poly studio', 'Dual altavoces / Poly studio'),
    ('Dual-channel DDR5 / Memory speed 4800 MT/s', 'Dual-channel DDR5 / Memoria speed 4800 MT/s'),
    ('Dynamic AMOLED 2X / Infinity Flex Display', 'Dynamic AMOLED 2X / Infinity Flex Pantalla'),
    ('Dynamic AMOLED 2X Display', 'Dynamic AMOLED 2X Pantalla'),
    ('Dynamic refresh rate up to 120Hz / Dynamic refresh rate: up to 120Hz', 'Frecuencia de actualización dinámica hasta 120Hz / Frecuencia de actualización dinámica: hasta 120Hz'),
    ('Ear and head pads Memory Foam Leatherette / Headband Steel', 'Ear y head pads Memoria Foam Leatherette / Headband Steel'),
    ('Earbud Weight (g) 5.4', 'Earbud Peso (g) 5.4'),
    ('Earbud Weight (g) 5.5 g', 'Earbud Peso (g) 5.5 g'),
    ('Earbud Weight (g) 5.6 g', 'Earbud Peso (g) 5.6 g'),
    ('Earbuds provide up to 5hrs of play time with ANC on', 'Earbuds provide hasta 5hrs of play time con ANC on'),
    ('Enhanced 2-Way Speaker / planar tweeter', 'Enhanced 2-Way Altavoz / planar tweeter'),
    ('FHD 1080p, with E-shutter / HD 720p, with E-shutter', 'FHD 1080p, con E-shutter / HD 720p, con E-shutter'),
    ('FHD MIPI RGB and IR camera / 1920 x 1080 (FHD) at 30 fps', 'FHD MIPI RGB y IR cámara / 1920 x 1080 (FHD) at 30 fps'),
    ('FHD RGB + IR camera / 1280 x 720 at 30 fps', 'FHD RGB + IR cámara / 1280 x 720 at 30 fps'),
    ('FHD camera / 1920 x 1080 (FHD) at 30 fps', 'FHD cámara / 1920 x 1080 (FHD) at 30 fps'),
    ('FHD camera with IR function to support Windows Hello, With privacy shutter', 'FHD cámara con IR function to support Windows Hello, With privacy shutter'),
    ('Fast Wireless Charging 2.0', 'Carga inalámbrica rápida 2.0'),
    ('Fast charging with ANC off: 10 mins for 8 hours', 'Fast carga con ANC off: 10 mins para 8 horas'),
    ('Four Dolby Atmos speakers', 'Four Dolby Atmos altavoces'),
    ('Front camera 8 megapixels (MP)', 'Cámara frontal 8 megapixels (MP)'),
    ('Front camera: 32 MP / f/2.2', 'Cámara frontal: 32 MP / f/2.2'),
    ('HD 720p, with privacy shutter / FHD 1080p + IR hybrid / FHD 1080p, with privacy shutter', 'HD 720p, con privacy shutter / FHD 1080p + IR hybrid / FHD 1080p, con privacy shutter'),
    ('HD RGB camera / 1280 x 720 (HD) at 30 fps', 'HD RGB cámara / 1280 x 720 (HD) at 30 fps'),
    ('HP True Vision FHD Camera / 1080p by 30 frames per second', 'HP True Vision FHD Cámara / 1080p by 30 frames per second'),
    ('HP Wide Vision 5 MP Camera / 5 MP by 30 frames per second', 'HP Wide Vision 5 MP Cámara / 5 MP by 30 frames per second'),
    ('HP Wide Vision 9 MP Camera: with shutter door, indicator LED, 1× infrared (IR) LED', 'HP Wide Vision 9 MP Cámara: con shutter door, indicator LED, 1× infrared (IR) LED'),
    ('IP48 / submersion in up to 1.5 meters of freshwater for up to 30 minutes', 'IP48 / submersion in hasta 1.5 metros of freshwater para hasta 30 minutos'),
    ('IP54 buds / IP55 case water and dust resistance', 'IP54 buds / IP55 case water y dust resistance'),
    ('IP67 dust and water resistance', 'IP67 dust y water resistance'),
    ('IP68 dust and water resistance', 'IP68 dust y water resistance'),
    ('IPX Rating: IP54 water and dust resistant', 'IPX Rating: IP54 water y dust resistant'),
    ('Integrated AMD Ryzen™ AI, up to 50 TOPS', 'Integrated AMD Ryzen™ AI, hasta 50 TOPS'),
    ('Integrated Intel® AI Boost, up to 11 TOPS', 'Integrated Intel® AI Boost, hasta 11 TOPS'),
    ('Intel® AI Boost NPU up to 11TOPS', 'Intel® AI Boost NPU hasta 11TOPS'),
    ('Intel® Arc™ Graphics*Intel® Arc™ Graphics is only available in models with Intel® Core™ Ultra 9-185H/ Ultra 7-155H/ Ultra 5-125H processors and at least 16 GB of dual-channel memory.', 'Intel® Arc™ Graphics*Intel® Arc™ Graphics is únicamente disponible in models con Intel® Core™ Ultra 9-185H/ Ultra 7-155H/ Ultra 5-125H processors y at least 16 GB of dual-channel memory.'),
    ('Intel® Core™ Ultra 9 Processor 185H / Intel® Core™ Ultra 7 Processor 155H / Intel® Core™ Ultra 5 Processor 125H', 'Intel® Core™ Ultra 9 Procesador 185H / Intel® Core™ Ultra 7 Procesador 155H / Intel® Core™ Ultra 5 Procesador 125H'),
    ('Intel® U or H Series Core Ultra 5 / 7 Processor (Series 1)', 'Intel® U or H Series Core Ultra 5 / 7 Procesador (Series 1)'),
    ('Internet Usage Time(Wi-Fi) (Hours) Up to 11 / Video Playback Time (Hours, Wireless) Up to 16', 'Internet Usage Time(Wi-Fi) (Horas) Hasta 11 / Video Playback Time (Horas, Inalámbrico) Hasta 16'),
    ('Launched with Android 14', 'Launched con Android 14'),
    ('Leica ultra-wide camera50MP115° FOV / f/2.2', 'Leica ultra-wide camera50MP115° campo de visión / f/2.2'),
    ('Lenovo® Keyboard Pack for Tab P12', 'Lenovo® Keyboard Pack para Tab P12'),
    ('Local video (1080p) playback@150nits: 25.5 hr', 'Local video (1080p) playback@150nits: 25.5 h'),
    ('Local video (1080p) playback@150nits: 7.1 hr', 'Local video (1080p) playback@150nits: 7.1 h'),
    ('Local video playback: up to 13.9 hr', 'Reproducción de video local: hasta 13.9 h'),
    ('Local video playback: up to 20.7 hr', 'Reproducción de video local: hasta 20.7 h'),
    ('Local video playback: up to 23.4 hr', 'Reproducción de video local: hasta 23.4 h'),
    ('Logitech G FITS Charging Dock 71.32 51.87 26.37 52 g', 'Logitech G FITS Carga Dock 71.32 51.87 26.37 52 g'),
    ('Logitech G FITS True Wireless Gaming Earbuds 35 22.6 24.5 14.2 g (with eartips and battery)', 'Logitech G FITS True Inalámbrico Gaming Earbuds 35 22.6 24.5 14.2 g (con eartips y battery)'),
    ('M.2 2230 solid-state drive PCIe NVMe Gen4 x4 Up to 1 TB / M.2 2280 solid-state drive PCIe NVMe Gen4 x4 Up to 2 TB / Two M.2 2230/2280 slots for solid-state drives', 'M.2 2230 solid-state drive PCIe NVMe Gen4 x4 Hasta 1 TB / M.2 2280 solid-state drive PCIe NVMe Gen4 x4 Hasta 2 TB / Two M.2 2230/2280 slots para solid-state drives'),
    ('M.2 2230 solid-state drive PCIe NVMe Gen4 x4, up to 64 Gbps Up to 1 TB / M.2 2280 solid-state drive PCIe NVMe Gen4 x4, up to 64 Gbps Up to 2 TB', 'M.2 2230 solid-state drive PCIe NVMe Gen4 x4, hasta 64 Gbps Hasta 1 TB / M.2 2280 solid-state drive PCIe NVMe Gen4 x4, hasta 64 Gbps Hasta 2 TB'),
    ('M.2 2230 solid-state drive PCIe NVMe Gen4 x4, up to 64 Gbps Up to 1 TB / M.2 2280 solid-state drive PCIe NVMe Gen4 x4, up to 64 Gbps Up to 2 TB / One M.2 slot for a M.2 2230 solid-state drive', 'M.2 2230 solid-state drive PCIe NVMe Gen4 x4, hasta 64 Gbps Hasta 1 TB / M.2 2280 solid-state drive PCIe NVMe Gen4 x4, hasta 64 Gbps Hasta 2 TB / One M.2 slot para a M.2 2230 solid-state drive'),
    ('M.2 2280 SSD up to 1TB / Two M.2 2280 PCIe® 4.0 x4 slots', 'M.2 2280 SSD hasta 1TB / Two M.2 2280 PCIe® 4.0 x4 slots'),
    ('Made for Amazon Stylus Pen (sold separately)', 'Made para Amazon Stylus Pen (sold separately)'),
    ('Main camera:50MP / f/1.8 / Depth camera:2MP', 'Cámara principal:50MP / f/1.8 / Cámara de profundidad:2MP'),
    ('Maximum Battery Run Time 10 Hours', 'Autonomía máxima de batería 10 Horas'),
    ('Maximum Power Supply Wattage 100 W', 'Maximum fuente de alimentación Wattage 100 W'),
    ('Memory Slot: No expansion possible', 'Ranura de memoria: sin posibilidad de expansión'),
    ('Memory slots No memory slots', 'Memoria slots No memory slots'),
    ('Memory slots Onboard memory Onboard memory Onboard memory', 'Memoria slots Onboard memory Onboard memory Onboard memory'),
    ('Memory slots Two DIMM slots', 'Memoria slots Two DIMM slots'),
    ('Memory slots Two SODIMM slots', 'Memoria slots Two SODIMM slots'),
    ('Memory type DDR5 / Memory speed 5600 MT/s', 'Memoria type DDR5 / Memoria speed 5600 MT/s'),
    ('Memory type LPDDR5/LPDDR5x', 'Memoria type LPDDR5/LPDDR5x'),
    ('Memory type LPDDR5x LPDDR5x LPDDR5x / Memory speed 6400 MT/s 6400 MT/s 7467 MT/s', 'Memoria type LPDDR5x LPDDR5x LPDDR5x / Memoria speed 6400 MT/s 6400 MT/s 7467 MT/s'),
    ('Models with OLED panel Starting at 1.38 kg', 'Models con OLED panel Starting at 1.38 kg'),
    ('Models with Trackpad Starting at 1.08 kg', 'Models con Trackpad Starting at 1.08 kg'),
    ('Models with black cover and 39.3Wh battery Starting at 1.31 kg', 'Models con black cover y 39.3Wh battery Starting at 1.31 kg'),
    ('Multifunction Controls BT/BT gaming mode/2.4G Dongle link / Wireless Protocols Proprietary 2.4GHz protocol', 'Multifunction Controls BT/BT gaming mode/2.4G Dongle link / Inalámbrico Protocols Proprietary 2.4GHz protocol'),
    ('Music Play Time (Hours, ANC Off) Up to 7', 'Music Play Time (Horas, ANC Off) Hasta 7'),
    ('Music Play Time (Hours, ANC On) Up to 6', 'Music Play Time (Horas, ANC On) Hasta 6'),
    ('Music playtime with BT on and ANC off: Up to 12 hrs', 'Music playtime con BT on y ANC off: Hasta 12 hrs'),
    ('Music playtime with BT on and ANC off: Up to 70 hrs', 'Music playtime con BT on y ANC off: Hasta 70 hrs'),
    ('Music playtime with BT on and ANC on: Up to 10 hrs', 'Music playtime con BT on y ANC on: Hasta 10 hrs'),
    ('Music playtime with BT on and ANC on: Up to 44 hrs', 'Music playtime con BT on y ANC on: Hasta 44 hrs'),
    ('NanoSIM and eSIM support', 'Compatible con NanoSIM y eSIM'),
    ('Never miss a beat with 48 (12+36) hours of battery life or 10 hours, plus 30 hours in the case when noise cancelling is engaged', 'Never miss a beat con 48 (12+36) horas of battery life or 10 horas, plus 30 horas in the case when noise cancelling is engaged'),
    ('Number of USB4 Ports 2 / Number of Thunderbolt Ports 2 / Number of USB 3.2 Gen 1 Type-A Ports 2 / Number of HDMI Outputs 1 / Memory Card Supported microSD', 'Cantidad de puertos USB4 2 / Cantidad de puertos Thunderbolt 2 / Cantidad de puertos USB 3.2 Gen 1 Tipo A 2 / Cantidad de salidas HDMI 1 / Memoria Card Supported microSD'),
    ('Number of speakers 2 / 2Wx2=4W', 'Number of altavoces 2 / 2Wx2=4W'),
    ('Number of speakers 4 / 2Wx4=8W', 'Number of altavoces 4 / 2Wx4=8W'),
    ('Number of speakers Two / Average 2W', 'Number of altavoces Two / Average 2W'),
    ('One Nano SIM* and Multi eSIM', 'One Nano SIM* y Multi eSIM'),
    ('One RJ45 port / Three USB 3.2 Gen 1 ports / One Thunderbolt 4 port with DisplayPort, for computers / One USB-C 3.2 Gen 2 port with DisplayPort, for / One HDMI 2.1 port / One universal audio jack', 'One RJ45 port / Three USB 3.2 Gen 1 ports / One Thunderbolt 4 port con DisplayPort, para computers / One USB-C 3.2 Gen 2 port con DisplayPort, para / One HDMI 2.1 port / One universal audio jack'),
    ('One drive, up to 1TB M.2 2242 SSD', 'One drive, hasta 1TB M.2 2242 SSD'),
    ('One drive, up to 2TB M.2 2280 SSD', 'One drive, hasta 2TB M.2 2280 SSD'),
    ('Online video playback: 16.06 hr', 'Online video playback: 16.06 h'),
    ('Periscope Telephoto Camera / with 3X optical zoom / Megapixels: 64 / Aperture: ƒ/2.6', 'Periscope Cámara teleobjetivo / con 3X zoom óptico / Megapixels: 64 / Aperture: ƒ/2.6'),
    ('Playback with ANC off: Up to 36 hours with case / Playback with ANC on: Up to 22.5 hours with case', 'Playback con ANC off: Hasta 36 horas con case / Playback con ANC on: Hasta 22.5 horas con case'),
    ('Playback with ANC off: Up to 36 hours with case and 6.3 hours with buds only', 'Playback con ANC off: Hasta 36 horas con case y 6.3 horas con buds únicamente'),
    ('Playback with ANC on: Up to 22.5 hours with case and 4 hours with buds only', 'Playback con ANC on: Hasta 22.5 horas con case y 4 horas con buds únicamente'),
    ('Processor Type Core™ Ultra 7 / Processor Model 155H', 'Procesador Type Core™ Ultra 7 / Procesador Model 155H'),
    ('Qi-compatible, fast wireless charging case', 'Qi-compatible, fast inalámbrico carga case'),
    ('Quad JBL® speakers', 'Quad JBL® altavoces'),
    ('Quad Speaker', 'Quad Altavoz'),
    ('Quad speakers / Supports Poly Studio', 'Quad altavoces / Admite Poly Studio'),
    ('Quad speakers, powered by Dolby Atmos', 'Quad altavoces, powered by Dolby Atmos'),
    ('Qualcomm Snapdragon® 8 Gen 2 for Galaxy', 'Qualcomm Snapdragon® 8 Gen 2 para Galaxy'),
    ('Qualcomm® Hexagon™ NPU up to 45TOPS', 'Qualcomm® Hexagon™ NPU hasta 45TOPS'),
    ('ROG Nebula Display / Anti-glare and low-reflection(AGLR) display', 'ROG Nebula Pantalla / Pantalla antirreflejo de baja reflectancia (AGLR)'),
    ('Rated IP54 for water and dust resistance', 'Certificación IP54 de resistencia al agua y al polvo'),
    ('Rear Dual Camera', 'Rear Dual Cámara'),
    ('Rear camera 8 megapixels (MP)', 'Rear cámara 8 megapixels (MP)'),
    ('Rectangle Conn, 180W AC Adapter / TYPE-C, 100W AC Adapter', 'Rectangle Conn, 180W AC adaptador / TYPE-C, 100W AC adaptador'),
    ('Redmi Smart Pen and Redmi Pad Pro Keyboard is sold separately', 'Redmi Smart Pen y Redmi Pad Pro Keyboard se venden por separado'),
    ('Refresh Rate: Up to 120 Hz', 'Frecuencia de actualización: Hasta 120 Hz'),
    ('Screen Resolution 2880 x 1800', 'Resolución de pantalla 2880 x 1800'),
    ('Size: 6.82 inches', 'Size: 6.82 pulgadas'),
    ('Snapdragon® 8 Gen 3 Mobile Platform for Galaxy', 'Snapdragon® 8 Gen 3 Mobile Platform para Galaxy'),
    ('Snapdragon® 8 Gen 3 for Galaxy', 'Snapdragon® 8 Gen 3 para Galaxy'),
    ('Snapdragon® X Elite (12 Core), with OLED display', 'Snapdragon® X Elite (12 Core), con pantalla OLED'),
    ('Snapdragon® X Plus (10 Core), with LCD display', 'Snapdragon® X Plus (10 Core), con pantalla LCD'),
    ('Snapdragon® X Plus X1P 64 100 Processor / Snapdragon® X Plus X1P 42 100 Processor / Snapdragon® X Elite X1E 78 100 Processor', 'Snapdragon® X Plus X1P 64 100 Procesador / Snapdragon® X Plus X1P 42 100 Procesador / Snapdragon® X Elite X1E 78 100 Procesador'),
    ('Speaker Custom 1-way', 'Altavoz Custom 1-way'),
    ('Speaker Custom Coaxial 2-way', 'Altavoz Custom Coaxial 2-way'),
    ('Standard Memory 32 GB', 'Memoria estándar 32 GB'),
    ('Standard Refresh Rate 90 Hz', 'Standard Frecuencia de actualización 90 Hz'),
    ('Stereo speakers, 2W x2, Dolby Atmos®', 'Stereo altavoces, 2W x2, Dolby Atmos®'),
    ('Stereo speakers, 2W x2, Dolby Audio™', 'Stereo altavoces, 2W x2, Dolby Audio™'),
    ('Stereo speakers, 2W x2, optimized with Nahimic Audio', 'Stereo altavoces, 2W x2, optimized con Nahimic Audio'),
    ('Super AMOLED Display', 'Super AMOLED Pantalla'),
    ('Super Fast Charging (25W)', 'Super Fast Carga (25W)'),
    ('Supports 120W HyperCharge, Charge to 100% in 35 minutes', 'Admite 120W HyperCharge, Carga al 100 % en 35 minutos'),
    ('Supports 5G', 'Compatible con 5G'),
    ('Supports 88 W wired charging power', 'Admite 88 W potencia de carga por cable'),
    ('Supports USI 2.0 stylus pens', 'Admite USI 2.0 stylus pens'),
    ('Supports fast charging with minimum 65W power supply / 39W Power Supply (In select markets', 'Admite fast carga con minimum 65W fuente de alimentación / 39W fuente de alimentación (En mercados seleccionados'),
    ('Surface Pro Keyboard with Slim Pen', 'Surface Pro Keyboard con Slim Pen'),
    ('Surface Pro with LCD display', 'Surface Pro con pantalla LCD'),
    ('Surface Pro with OLED display', 'Surface Pro con pantalla OLED'),
    ('System Memory Technology LPDDR5X / System Memory Speed (MT/s) 6.40 GT/s', 'Tecnología de memoria del sistema LPDDR5X / Velocidad de memoria del sistema (MT/s) 6.40 GT/s'),
    ('TYPE-C, 65W AC Adapter', 'TYPE-C, 65W AC adaptador'),
    ('TYPE-C, 90W AC Adapter / TYPE-C, 65W AC Adapter', 'TYPE-C, 90W AC adaptador / TYPE-C, 65W AC adaptador'),
    ('The OnePlus Stylo 2, OnePlus Smart Keyboard, and OnePlus Folio Case 2 will be sold separately', 'The OnePlus Stylo 2, OnePlus Smart Keyboard, y OnePlus Folio Case 2 will be sold separately'),
    ('The Samsung Seamless Codec compresses and encodes up to 24bit/96kHz audio', 'The Samsung Seamless Codec compresses y encodes hasta 24bit/96kHz audio'),
    ('The Tune Buds are equipped with 4 microphones', 'The Tune Buds are equipped con 4 microphones'),
    ('The Ultra Earbuds have the Bluetooth multipoint feature allowing them to connect to two source devices at the same time', 'The Ultra Earbuds have the Bluetooth multipoint incluyen allowing them to connect to two source devices at the same time'),
    ('The Ultra Open Earbuds have the Bluetooth multipoint feature allowing them to connect to two source devices at the same time', 'The Ultra Open Earbuds have the Bluetooth multipoint incluyen allowing them to connect to two source devices at the same time'),
    ('The earbuds play for up to 6 hours (up to 4 hours with Immersive Audio)', 'The earbuds play para hasta 6 horas (hasta 4 horas con Immersive Audio)'),
    ('The earbuds play for up to 6 hours (up to 4 hours with Immersive Audio)¹ and the case holds up to 3 additional full charges.', 'The earbuds play para hasta 6 horas (hasta 4 horas con Immersive Audio)¹ y the case holds hasta 3 additional full charges.'),
    ('The headphones play up to 24 hours on Quiet or Aware Mode', 'The headphones play hasta 24 horas on Quiet or Aware Mode'),
    ('Three Thunderbolt 4 Gen 2 Type-C ports with DisplayPort / Two Thunderbolt 4 Gen 2 Type-C ports with DisplayPort / One USB 3.2 Gen 2 Type-C port with Power Delivery and / One headphone/microphone combo jack (3.5mm) / One microSD card slot v6.0', 'Three Thunderbolt 4 Gen 2 Type-C ports con DisplayPort / Two Thunderbolt 4 Gen 2 Type-C ports con DisplayPort / One USB 3.2 Gen 2 Type-C port con Power Delivery y / One headphone/microphone combo jack (3.5mm) / One microSD card slot v6.0'),
    ('Total Music Play Time (Hours, ANC On) Up to 26 / Total Music Play Time (Hours, ANC Off) Up to 30', 'Total Music Play Time (Horas, ANC On) Hasta 26 / Total Music Play Time (Horas, ANC Off) Hasta 30'),
    ('True wireless Noise Cancelling earbuds / 1 x 3 sizes of eartips', 'True inalámbrico Noise Cancelling earbuds / 1 x 3 sizes of eartips'),
    ('Two Thunderbolt 4 ports with Power Delivery (Type-C) / A USB-C to 3.5 mm AUX audio adapter can be / Media-card reader Not supported', 'Two Thunderbolt 4 ports con Power Delivery (Type-C) / A USB-C to 3.5 mm AUX audio adapter can be / Media-card reader Not supported'),
    ('Two USB 3.2 Gen 1 (5 Gbps) ports / One Thunderbolt 4 (40 Gbps) port with DisplayPort Alt / One HDMI 2.1 port / One microSD-card slot / One universal audio jack', 'Two USB 3.2 Gen 1 (5 Gbps) ports / One Thunderbolt 4 (40 Gbps) port con DisplayPort Alt / One HDMI 2.1 port / One microSD-card slot / One universal audio jack'),
    ('Two USB 3.2 Gen 1 (5 Gbps) ports / One Thunderbolt 4 port with DisplayPort Alt Mode and / One HDMI 1.4 port / One SD-card slot / One universal audio jack', 'Two USB 3.2 Gen 1 (5 Gbps) ports / One Thunderbolt 4 port con DisplayPort Alt Mode y / One HDMI 1.4 port / One SD-card slot / One universal audio jack'),
    ('Two tweeter speakers / Two woofer speakers', 'Two tweeter altavoces / Two woofer altavoces'),
    ('Type-C, supports USB 3.1 Gen 1', 'Type-C, admite USB 3.1 Gen 1'),
    ('USB 10 Gbps port with HP Sleep and Charge / Use a standard USB Type-A charging cable / High-definition multimedia interface (HDMI) port / USB Type-C power connector and 10 Gbps / Thunderbolt™ port with HP Sleep and Charge / Audio-out (headphone)/Audio-in (microphone) combo jack', 'USB 10 Gbps port con HP Sleep y Charge / Use a standard USB Type-A carga cable / High-definition multimedia interface (HDMI) port / USB Type-C power connector y 10 Gbps / Thunderbolt™ port con HP Sleep y Charge / Audio-out (headphone)/Audio-in (microphone) combo jack'),
    ('USB-A to USB-C charging cable', 'USB-A to USB-C carga cable'),
    ('Ultra-wide camera', 'Cámara ultra gran angular'),
    ('Ultra-wide camera / F2.2 / 114° FOV', 'Cámara ultra gran angular / F2.2 / 114° campo de visión'),
    ('Up to 12 hours of video streaming', 'Hasta 12 horas of video streaming'),
    ('Up to 120Hz refresh rate', 'Hasta 120Hz refresh rate'),
    ('Up to 14 hours of local video playback', 'Hasta 14 horas de reproducción de video local'),
    ('Up to 14 hours of reading, browsing the web, watching videos, and listening to music', 'Hasta 14 horas of reading, browsing the web, watching videos, y listening to music'),
    ('Up to 16 hours of video playback', 'Hasta 16 horas of video playback'),
    ('Up to 18 watts (wired charging)', 'Hasta 18 watts (wired carga)'),
    ('Up to 32GB DDR5-5600 offering', 'Hasta 32GB DDR5-5600 offering'),
    ('Up to 40 dB / Personalised ANC / Environment Adaptive ANC / Transparency Mode', 'Hasta 40 dB / Personalised ANC / Environment Adaptive ANC / Transparency Mode'),
    ('Up to 40GB (8GB soldered + 32GB SO-DIMM) / Up to 48GB (16GB soldered + 32GB SO-DIMM)', 'Hasta 40GB (8GB soldada + 32GB SO-DIMM) / Hasta 48GB (16GB soldada + 32GB SO-DIMM)'),
    ('Up to 50% charge in around 30 min. with 25W Adapter', 'Hasta 50% carga en aproximadamente 30 min. con 25W adaptador'),
    ('Up to 50% charge in around 30min. with 25W Adapter', 'Hasta 50% carga en aproximadamente 30min. con 25W adaptador'),
    ('Up to 5hours (ANC on) Up to 8hours (ANC off)', 'Hasta 5hours (ANC on) Hasta 8hours (ANC off)'),
    ('Up to 64GB DDR5-5600', 'Hasta 64GB DDR5-5600'),
    ('Up to 65% charge in around 30 mins with 45W Adapter', 'Hasta 65% carga en aproximadamente 30 mins con 45W adaptador'),
    ('Up to 7 hours of play time (up to 4 hours with Immersive Audio or Auto Volume)', 'Hasta 7 horas of play time (hasta 4 horas con Immersive Audio or Auto Volume)'),
    ('Up to 90Hz', 'Hasta 90Hz'),
    ('Up to two Nano SIM* and Multi eSIM', 'Hasta two Nano SIM* y Multi eSIM'),
    ('Video Playback Time (Hours, Wireless) Up to 16', 'Video Playback Time (Horas, Inalámbrico) Hasta 16'),
    ('Video playback: 10 hr', 'Video playback: 10 h'),
    ('WLAN Frequency 2.4 GHz and 5 GHz', 'Frecuencia WLAN 2.4 GHz y 5 GHz'),
    ('Weight (Approximate) 1.32 kg', 'Peso (Approximate) 1.32 kg'),
    ('Weight (g) 232', 'Peso (g) 232'),
    ('Weight 1.39 kg', 'Peso 1.39 kg'),
    ('Weight 12.17 oz (345 g)', 'Peso 12.17 oz (345 g)'),
    ('Weight 1449 g', 'Peso 1449 g'),
    ('Weight 2.87 kg (6.32 lb)', 'Peso 2.87 kg (6.32 lb)'),
    ('Weight 2300 g', 'Peso 2300 g'),
    ('Weight: 193g', 'Peso: 193g'),
    ('Weight: 199.5g', 'Peso: 199.5g'),
    ('Weight: 219.8g', 'Peso: 219.8g'),
    ('Weight: 220 g', 'Peso: 220 g'),
    ('Weight: 232 g', 'Peso: 232 g'),
    ('Weight: 4.5 g', 'Peso: 4.5 g'),
    ('Weight: 51.9 g', 'Peso: 51.9 g'),
    ('Weight: 584g', 'Peso: 584g'),
    ('Weight: 590g', 'Peso: 590g'),
    ('When connected via Bluetooth, they can listen for 10 hours', 'When connected via Bluetooth, they can listen para 10 horas'),
    ('Wi-Fi 6E(802.11ax) (Triple band) 2*2 Wireless Card', 'Wi-Fi 6E(802.11ax) (Triple banda) 2*2 tarjeta inalámbrica'),
    ('Wi-Fi 7(802.11be) (Triple band)2*2 Wireless Card', 'Wi-Fi 7(802.11be) (Triple banda)2*2 tarjeta inalámbrica'),
    ('Wide Camera / Ultra-Wide Camera', 'Wide Cámara / Cámara ultra gran angular'),
    ('Width 295.3 mm / Depth 199.1 mm / 14.8 mm (0.58 in.) with OLED', 'Width 295.3 mm / Depth 199.1 mm / 14.8 mm (0.58 in.) con OLED'),
    ('Width 295.3 mm / Depth 199.1 mm / 15.3 mm (0.60 in.) with FHD+ and QHD+', 'Width 295.3 mm / Depth 199.1 mm / 15.3 mm (0.60 in.) con FHD+ y QHD+'),
    ('Will the Bose Wireless Charging Case Cover work with any wireless charger?', 'Will the Bose Inalámbrico Carga Case Cover work con any inalámbrico charger?'),
    ('Windows 11 Pro / Windows 11 Home - ASUS recommends Windows 11 Pro for business', 'Windows 11 Pro / Windows 11 Home - ASUS recommends Windows 11 Pro para business'),
    ('Windows 11 Pro / Windows 11 Home - ASUS recommends Windows 11 Pro for business / No preinstalled OS', 'Windows 11 Pro / Windows 11 Home - ASUS recommends Windows 11 Pro para business / No preinstalled OS'),
    ('Windows® 11 Pro / Windows 11 Home for Developed Market (ML)', 'Windows® 11 Pro / Windows 11 Home para Developed Market (ML)'),
    ('Wired charging: USB Type-C', 'Wired carga: USB Type-C'),
    ('Wireless LAN Model Killer Wi-Fi 6E AX1675i', 'Modelo de red inalámbrica Killer Wi-Fi 6E AX1675i'),
    ('Wireless charging (Qi-certified)', 'Inalámbrico carga (Qi-certified)'),
    ('Wireless charging: Qi Certified up to 2.5W', 'Inalámbrico carga: Qi Certified hasta 2.5W'),
    ('Wireless via USB-C dongle or Bluetooth 5.3 / 2.4 GHz wireless via USB-C dongle', 'Inalámbrico via USB-C dongle or Bluetooth 5.3 / 2.4 GHz inalámbrico via USB-C dongle'),
    ('With multipoint connectivity, you can seamlessly connect to two devices simultaneously via Bluetooth', 'Con conectividad multipunto puedes conectar dos dispositivos simultáneamente por Bluetooth'),
    ('With the Razer Hammerhead Pro HyperSpeed simultaneously connected to a PC or gaming console (via USB Type C wireless dongle) and a mobile device (via Bluetooth)', 'With the Razer Hammerhead Pro HyperSpeed simultaneously connected to a PC or gaming console (via USB Type C inalámbrico dongle) y a mobile device (via Bluetooth)'),
    ('Xiaomi Smart Pen (2nd generation) and Xiaomi Pad 6 Keyboard are sold separately', 'Xiaomi Smart Pen (2nd generation) y Xiaomi Pad 6 Keyboard are sold separately'),
    ('a maximum of 15 Watts to achieve the fastest charging speed', 'a maximum of 15 Watts to achieve the fastest carga speed'),
    ('can also connect with two Bluetooth® devices simultaneously', 'can also connect con two Bluetooth® devices simultaneously'),
    ('display of up to 2,600nit', 'pantalla of hasta 2,600nit'),
    ('fast wireless charging case that holds an additional 24 hours of battery life', 'fast inalámbrico carga case that holds an additional 24 horas of battery life'),
    ('iPhone 15 and iPhone 15 Plus feature iOS 17', 'iPhone 15 y iPhone 15 Plus incluyen iOS 17'),
    ('integrated speakers', 'integrated altavoces'),
    ('liquid crystal display (LCD), widescreen ultra extended graphics array (WUXGA / typical brightness:', 'liquid crystal pantalla (LCD), widescreen ultra extended graphics array (WUXGA / typical brightness:'),
    ('low power (LP) touchscreen display panel', 'low power (LP) touchscreen pantalla panel'),
    ('rated as IP67. Based on lab test conditions for submersion in up to 1 meter of freshwater for up to 30 minutes', 'rated as IP67. Based on lab test conditions para submersion in hasta 1 meter of freshwater para hasta 30 minutos'),
    ('six-pack of upgraded speakers', 'six-pack of upgraded altavoces'),
    ('submersion in up to 1.5 meters of freshwater for up to 30 minutes', 'submersion in hasta 1.5 metros of freshwater para hasta 30 minutos'),
    ('supports IP65 water and dust resistance', 'admite IP65 water y dust resistance'),
    ('supports Rapid Charge (charge up to 80% in 1hr) with 65W AC adapter', 'admite Rapid Charge (carga hasta 80% in 1hr) con 65W adaptador de CA'),
    ('three sets of ear tips for the left and right ear (S, M(default), L)', 'three sets of ear tips para the left y right ear (S, M(default), L)'),
    ('touchscreen display panel with narrow bent bezel; typical brightness: 300 nits', 'touchscreen pantalla panel con narrow bent bezel; typical brightness: 300 nits'),
    ('touchscreen display panel with narrow bent bezel; typical brightness: 400 nits', 'touchscreen pantalla panel con narrow bent bezel; typical brightness: 400 nits'),
    ('true wireless', 'true inalámbrico'),
    ('up to 120 Hz', 'hasta 120 Hz'),
    ('up to 15W (Pixel 9)', 'hasta 15W (Pixel 9)'),
    ('up to 2,000 nits (peak brightness) / Peak brightness measured at 5% on-pixel ratio', 'hasta 2,000 nits (peak brightness) / Peak brightness measured at 5% on-pixel ratio'),
    ('up to 2,700 nits (peak brightness) / Peak brightness measured at 5% on-pixel ratio', 'hasta 2,700 nits (peak brightness) / Peak brightness measured at 5% on-pixel ratio'),
    ('up to 23W (Pixel 9 Pro XL)', 'hasta 23W (Pixel 9 Pro XL)'),
    ('up to 27W on Pixel 9', 'hasta 27W on Pixel 9'),
    ('up to 3,000 nits (peak brightness) / Peak brightness measured at 5% on-pixel ratio', 'hasta 3,000 nits (peak brightness) / Peak brightness measured at 5% on-pixel ratio'),
    ('up to 37W on Pixel 9 Pro XL', 'hasta 37W on Pixel 9 Pro XL'),
    ('up to a depth of 1.5 meters, up to 30 minutes', 'hasta a depth of 1.5 metros, hasta 30 minutos'),
    ('up to an extra 19.5 hours of battery life in the charging case', 'hasta an extra 19.5 horas of battery life in the carga case'),
    ('up to seven hours of listening time and an additional eight hours with the charging case on LIGHTSPEED / they can listen for 10 hours with an additional 12 hours with the charging case', 'hasta seven horas of listening time y an additional eight horas con the carga case on LIGHTSPEED / they can listen para 10 horas con an additional 12 horas con the carga case'),
    ('water resistant in up to 5 feet of freshwater for up to 30 minutes', 'water resistant in hasta 5 pies of freshwater para hasta 30 minutos'),
    ('手机支持最大超级快充 88 W', 'Admite carga rápida Huawei SuperCharge de hasta 88 W'),
    ('支持 1-120 Hz LTPO 自适应刷新率', 'Admite frecuencia de actualización adaptativa LTPO de 1 a 120 Hz'),
    ('支持 50 W 华为无线超级快充', 'Admite carga rápida inalámbrica Huawei SuperCharge de hasta 50 W'),
    ('支持读卡器模式', 'Admite modo lector de tarjetas'),
    ('水深 6 米；（2）试验时间 30 分钟', 'Profundidad de hasta 6 metros; tiempo de prueba de 30 minutos'),
    ('鸿蒙操作系统 4.0 或鸿蒙操作系统 4.2', 'HarmonyOS 4.0 o HarmonyOS 4.2');

-- Identificar productos con evidencias a traducir y respaldar antes de modificar.
CREATE TEMP TABLE productos_a_traducir ON COMMIT DROP AS
SELECT DISTINCT p.id_producto
  FROM public.producto p,
       jsonb_array_elements(COALESCE(p.caracteristicas->'evidencias', '[]'::jsonb)) AS ev
 WHERE p.caracteristicas->>'version_esquema' = '3'
   AND (
       EXISTS (SELECT 1 FROM traducciones_localizador tl WHERE tl.original = ev->>'localizador')
       OR EXISTS (SELECT 1 FROM traducciones_extracto te WHERE te.original = ev->>'extracto')
   );

DELETE FROM respaldo.producto_fase3 WHERE migracion = '041_traducir_evidencias_fichas_v3';

INSERT INTO respaldo.producto_fase3 (migracion, id_producto, nombre, descripcion, caracteristicas)
SELECT '041_traducir_evidencias_fichas_v3', p.id_producto, p.nombre, p.descripcion, p.caracteristicas
  FROM public.producto p
 WHERE p.id_producto IN (SELECT id_producto FROM productos_a_traducir);

UPDATE public.producto p
   SET caracteristicas = jsonb_set(
       p.caracteristicas,
       '{evidencias}',
       (
           SELECT jsonb_agg(
               ev || jsonb_build_object(
                   'localizador', COALESCE((SELECT tl.es FROM traducciones_localizador tl WHERE tl.original = ev->>'localizador'), ev->>'localizador'),
                   'extracto', COALESCE((SELECT te.es FROM traducciones_extracto te WHERE te.original = ev->>'extracto'), ev->>'extracto')
               )
               ORDER BY ord
           )
           FROM jsonb_array_elements(p.caracteristicas->'evidencias') WITH ORDINALITY AS t(ev, ord)
       ),
       false
   )
 WHERE p.id_producto IN (SELECT id_producto FROM productos_a_traducir);

DO $$
DECLARE
    v_chinos bigint;
    v_invalidos bigint;
BEGIN
    SELECT count(*)
      INTO v_chinos
      FROM public.producto p
     WHERE p.caracteristicas->>'version_esquema' = '3'
       AND COALESCE(p.caracteristicas->'evidencias', '[]'::jsonb)::text ~ '[\u4e00-\u9fff]';
    IF v_chinos > 0 THEN
        RAISE EXCEPTION 'Verificacion fallida: aun quedan % fichas V3 con caracteres chinos en evidencias.', v_chinos;
    END IF;

    SELECT count(*)
      INTO v_invalidos
      FROM respaldo.producto_fase3 r
      JOIN public.producto p ON p.id_producto = r.id_producto
     WHERE r.migracion = '041_traducir_evidencias_fichas_v3'
       AND (
           p.caracteristicas->>'version_esquema' <> '3'
           OR jsonb_array_length(p.caracteristicas->'evidencias') <> jsonb_array_length(r.caracteristicas->'evidencias')
       );
    IF v_invalidos > 0 THEN
        RAISE EXCEPTION 'Verificacion fallida: % productos modificaron su estructura o numero de evidencias.', v_invalidos;
    END IF;
END $$;

INSERT INTO public.schema_version (version, descripcion)
VALUES (
    '041_traducir_evidencias_fichas_v3',
    'Traduce al espanol localizadores y extractos en chino/ingles de evidencias en fichas V3.'
);

COMMIT;
