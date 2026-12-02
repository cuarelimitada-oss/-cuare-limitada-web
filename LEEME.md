# Cuare Limitada — web

Web estática (HTML + CSS + JS). No necesita instalar nada.

## Fotos
Las fotos actuales son de stock con licencia Creative Commons (créditos en `creditos.html`).
Para poner fotos propias, guárdalas en `assets/img/` en formato **.webp** con el nombre exacto de la tabla: reemplazan a la actual o llenan el espacio "Foto próximamente".

| Archivo | Dónde se ve | Hoy |
|---|---|---|
| hero-gran-formato.webp | Fondo de la portada | Stock |
| plotter-hp-latex-360.webp | Plotter (portada y sección propia) | Stock referencial |
| plotter-hp-latex-industria.webp | Plotter, foto pequeña | Stock referencial |
| servicio-papel-mural.webp | Servicio papel mural | Stock |
| servicio-vinilo.webp | Servicio vinilo y stickers | Stock |
| servicio-rotulacion.webp | Servicio rotulación vehicular | Stock |
| servicio-dtf.webp | Servicio DTF textil | Stock |
| servicio-dtf-uv.webp | Servicio DTF UV | Stock |
| servicio-lonas.webp | Servicio lonas y pendones | Vacío (tarjeta de color) |
| impresora-hp-e52645.webp | HP LaserJet E52645 | Vacío |
| impresora-hp-m402.webp | HP LaserJet M402 | Vacío |
| impresora-hp-m404.webp | HP LaserJet M404 | Vacío |
| impresora-canon-mf113w.webp | Canon MF113W | Vacío |
| impresora-brother-hl2270dw.webp | Brother HL-2270DW | Vacío |
| impresora-brother-hll2320d.webp | Brother HL-L2320D | Vacío |
| monitores-puesto.webp | Monitores, foto grande | Stock |
| monitor-lg-22m38a.webp | Monitores, foto pequeña | Stock |
| monitor-lg-w1943c.webp | Monitores, foto pequeña | Stock |
| toner-consumibles.webp | Franja de tóner | Stock |
| proceso-revision.webp | Cómo trabajamos | Stock |

Si cambias una foto de stock por una propia, borra su entrada en `assets/credits.json`.

## Video de la portada
`assets/video/portada-impresion.mp4` (computador) y `portada-impresion-movil.mp4` (celular), de Pexels. Para usar un video propio, reemplaza esos dos archivos con el mismo nombre (MP4, horizontal, sin sonido, idealmente menos de 5 MB).

## Banners de la portada
Son 4 (gran formato con video, estampado DTF, impresoras y monitores) y rotan cada 7 segundos. Están en `index.html`, dentro de `<section class="banner">`: cada `<article class="slide">` es uno. Para cambiar un texto, edítalo ahí; para cambiar una foto, cambia el `src` de su `<img>`.

## Buscador de la cabecera
Lista sola todo lo que tiene `data-item` en `index.html`. Si agregas un producto o servicio, copia una tarjeta existente y cambia sus `data-item`, `data-desc` y `data-price`: aparece en el buscador automáticamente.

## Datos de contacto
Correo, teléfono, WhatsApp y dirección: `lib/manifest.js` (y los mismos textos en `index.html`).
Los botones "Cotizar" abren WhatsApp con un mensaje ya escrito.

## Publicar
- **Vercel**: cada cambio que subas a GitHub se publica solo.
- **Hostinger**: sube todo el contenido de esta carpeta (incluido `.htaccess`) a `public_html`. La carpeta `assets/photos/source/` son los originales: no hace falta subirla.

En cada cambio de `styles.css` o `main.js`, sube el número `?v=20261201-3` en `index.html` y `creditos.html`.
