FROM nginx:stable-alpine

COPY docker/nginx.conf /etc/nginx/conf.d/default.conf
COPY index.html Roma.html /usr/share/nginx/html/
COPY trips/ /usr/share/nginx/html/trips/

EXPOSE 80
