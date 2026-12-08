# Viajes

Guías interactivas estáticas para viajes personales. La primera guía es el **Atlas de Roma** para el 10–14 de diciembre de 2026.

## Abrir localmente

La aplicación no requiere compilación ni dependencias de desarrollo. Desde la raíz del proyecto, sirve los archivos con cualquier servidor estático, por ejemplo:

```powershell
python -m http.server 8080
```

Después abre `http://localhost:8080/`. La portada enlaza a `http://localhost:8080/trips/roma-2026/`.

## Estructura

```text
.
├── index.html                 # Portada de guías
├── Roma.html                  # Fuente original funcional del atlas de Roma
├── trips/roma-2026/index.html # Punto de entrada estable de la guía
├── docker/nginx.conf          # Servidor estático
├── Dockerfile
├── compose.yaml
└── scripts/validate-roma.mjs  # Validación sin dependencias externas
```

La migración sigue siendo deliberadamente incremental: `Roma.html` conserva los datos, estilos y lógica de la guía en un único archivo, mientras que la ruta del viaje ofrece una entrada estable. La versión inicial queda preservada en el historial de Git; los cambios posteriores se aplican directamente sobre esta guía funcional y se validan antes de publicar.

## Validación

Con Node.js 20 o superior:

```powershell
node scripts/validate-roma.mjs
```

La comprobación asegura que se conservan los cinco días, al menos 70 paradas, coordenadas e identificadores, los tres niveles de prioridad y los elementos esenciales de mapa, rutas peatonales, persistencia y diseño móvil. No sustituye una comprobación visual ni confirma la disponibilidad de los servicios externos.

## Despliegue con Docker Compose

El sitio se sirve internamente mediante Nginx en el puerto `80`. No publica puertos en el host: Caddy lo descubre mediante etiquetas Docker y lo alcanza a través de la red Docker externa `caddy`.

```powershell
docker compose up -d --build
```

La URL de acceso es `https://viajes.local.pj.home.arpa`, siempre que el DNS interno resuelva ese nombre a la IP del host de Caddy. La configuración global de Caddy no requiere cambios.

Para comprobar el despliegue en el servidor:

```bash
docker compose config
docker compose ps
docker inspect viajes --format '{{json .Config.Labels}}'
docker inspect viajes --format '{{json .NetworkSettings.Networks}}'
docker logs caddy --tail 100
```

Para actualizar, descarga los cambios y vuelve a ejecutar `docker compose up -d --build`. Para volver a la versión anterior, consulta el historial con `git log --oneline`, cambia al commit deseado con `git checkout <commit>` y ejecuta de nuevo el mismo comando de Compose.

## Dependencias externas de Roma

- Leaflet 1.9.4 desde unpkg.
- Cartografía de Esri (callejero, topográfico y satélite); la guía conserva este proveedor porque es el que funcionaba en la versión recibida.
- Rutas peatonales bajo demanda mediante el servicio público `routing.openstreetmap.de`.
- Enlaces de navegación y búsquedas a Google Maps/Google y consultas a TheFork.
- Fotografías ilustrativas de platos desde URLs externas, con degradación visual si no cargan.

Por tanto, la interfaz básica puede servirse desde la propia infraestructura, pero mapa, rutas, enlaces y fotografías requieren conexión a esos terceros. Los horarios, precios y eventos de diciembre deben reconfirmarse cerca del viaje.
