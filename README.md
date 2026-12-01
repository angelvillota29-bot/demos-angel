# Demos de Ángel Automatizaciones

Tres páginas de demostración (todo es de ejemplo, no se envía ni guarda nada):

- `peluqueria/` — Maison Lumen: peluquería con selector Ella / Él (`?estilo=mujer|hombre`) y reserva de cita.
- `ferreteria/` — Torre & Clavo: ferretería y almacén (`?tipo=ferreteria|almacen`), catálogo, búsqueda y cotización.
- `restaurante/` — Brasa & Sabor: menú por categorías y pedido para domicilio o recoger.

Son sitios estáticos (HTML, CSS y JS) servidos con nginx. En EasyPanel cada uno es una app tipo Dockerfile
con la ruta del repositorio `/peluqueria`, `/ferreteria` o `/restaurante` y puerto 80.
