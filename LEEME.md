# Cuare Limitada — web

## Cómo poner las fotos
Guarda cada foto en `assets/img/` con estos nombres exactos (formato .webp). Aparecen solas, sin tocar el código:

| Archivo | Dónde se ve |
|---|---|
| hero-impresora.webp | Foto principal de la portada |
| impresora-hp-e52645.webp | HP LaserJet E52645 (tarjeta grande) |
| impresora-hp-m402.webp | HP LaserJet M402 |
| impresora-hp-m404.webp | HP LaserJet M404 |
| impresora-canon-mf113w.webp | Canon MF113W |
| impresora-brother-hl2270dw.webp | Brother HL-2270DW |
| impresora-brother-hll2320d.webp | Brother HL-L2320D (franja ancha) |
| monitor-lg-22m38a.webp | LG 22M38A |
| monitor-lg-22en33.webp | LG 22EN33 |
| monitor-lg-e2042c.webp | LG E2042C |
| monitor-lg-20m38a.webp | LG 20M38A |
| monitor-lg-w1943c.webp | LG W1943C |

## Datos que debes completar
- Correo, teléfono y dirección: `lib/manifest.js` (y los mismos textos en `index.html`, sección Contacto).
- Precios: vienen del inventario (precio de venta usado). El Canon MF113W no tenía precio, por eso dice "Consultar precio".

## Publicar en Hostinger
Sube todo el contenido de esta carpeta (incluido `.htaccess`) a `public_html`. En cada cambio, sube el número `?v=20261129` en `index.html`.
