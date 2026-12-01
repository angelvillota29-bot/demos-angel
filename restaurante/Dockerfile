# Sitio estático servido con nginx (EasyPanel: tipo "Dockerfile", puerto 80, ruta del repo /restaurante).
FROM nginx:1.27-alpine
COPY index.html favicon.svg /usr/share/nginx/html/
COPY css /usr/share/nginx/html/css
COPY js /usr/share/nginx/html/js
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
