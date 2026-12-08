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

La migración es deliberadamente incremental: `Roma.html` permanece intacto como fuente de verdad y la ruta del viaje redirige a ella. Esto evita una regresión al separar de golpe sus datos, estilos y lógica. En una siguiente iteración se podrán extraer componentes compartidos y datos por viaje, respaldados por pruebas de comportamiento.

La suma SHA-256 de la fuente conservada al iniciar esta migración es:

```text
F13E83D0AE7E0257965571680CABAFB06BA2B3D7FE1794ABED48FA6ACF78CF33
```

## Validación

Con Node.js 20 o superior:

```powershell
node scripts/validate-roma.mjs
```

La comprobación asegura que se conservan los cinco días, al menos 70 paradas, coordenadas e identificadores, los tres niveles de prioridad y los elementos esenciales de mapa, rutas peatonales, persistencia y diseño móvil. No sustituye una comprobación visual ni confirma la disponibilidad de los servicios externos.

## Despliegue con Docker Compose

```powershell
docker compose up -d --build
```

El sitio queda expuesto en el puerto `8080` por defecto. Para usar otro, define `VIAJES_PORT`, por ejemplo:

```powershell
$env:VIAJES_PORT = 8090
docker compose up -d --build
```

El contenedor solo sirve archivos estáticos mediante Nginx, se reinicia automáticamente y está preparado para quedar detrás de un reverse proxy. TLS y el dominio se configuran en ese proxy, no dentro del contenedor. Para actualizar, descarga los cambios y vuelve a ejecutar `docker compose up -d --build`.

## Dependencias externas de Roma

- Leaflet 1.9.4 desde unpkg.
- Cartografía de Esri (callejero, topográfico y satélite); la guía conserva este proveedor porque es el que funcionaba en la versión recibida.
- Rutas peatonales bajo demanda mediante el servicio público `routing.openstreetmap.de`.
- Enlaces de navegación y búsquedas a Google Maps/Google y consultas a TheFork.
- Fotografías ilustrativas de platos desde URLs externas, con degradación visual si no cargan.

Por tanto, la interfaz básica puede servirse desde la propia infraestructura, pero mapa, rutas, enlaces y fotografías requieren conexión a esos terceros. Los horarios, precios y eventos de diciembre deben reconfirmarse cerca del viaje.
