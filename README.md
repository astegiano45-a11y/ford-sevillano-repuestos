# Ford Sevillano Repuestos

Tienda online de accesorios y repuestos de Ford Sevillano (Río Grande y Ushuaia, Tierra del Fuego). Etapa 1: catálogo, búsqueda por vehículo, ficha de producto y pedido armado por WhatsApp. No hay pago online.

## Cómo está hecho

Sitio estático, sin instalación ni compilación: HTML, CSS y JavaScript.

- `index.html`: la página (rutas por `#`: `#inicio`, `#accesorios`, `#repuestos`, `#buscar`, `#producto-N`, `#carrito`).
- `styles.css` y `main.js`: diseño y funcionamiento.
- `data/accesorios.js`: catálogo de accesorios con precios.
- `assets/`: logo, fotos de productos y banner (créditos en `assets/banner/CREDITOS.txt`).
- `.htaccess`: caché para hosting Apache (DonWeb).
- `tools/`: scripts para regenerar el catálogo.

## Ver el sitio en la computadora

```
python3 -m http.server 8765
```

y abrir http://localhost:8765/

## Publicar

Subir todo el contenido de la carpeta (incluido `.htaccess`) a la raíz del hosting. Después de cada cambio en CSS o JS, subir el número `?v=` en `index.html` para que los navegadores no usen la versión vieja.

## Actualizar precios de accesorios

Los precios salen de la planilla de accesorios (bloque TALLER: tarjeta y efectivo con instalación). La planilla solo se lee, nunca se edita, y el precio de costo nunca se publica.

1. Exportar la planilla a `.xlsx`.
2. `python3 tools/apply_taller.py planilla.xlsx data/accesorios.js`
3. Subir `data/accesorios.js` y cambiar su `?v=` en `index.html`.
