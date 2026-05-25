# Rizhonix Dashboard

Aplicación web responsiva de demostración para el sistema inteligente de riego, fertirrigación y captación ambiental **Rizhonix**.

## Características

- Dashboard con indicadores de humedad, temperatura, nivel de agua y energía solar.
- Secciones de monitoreo, riego, fertirrigación, captación ambiental, historial y configuración.
- Diseño adaptable a celular y escritorio.
- Acciones interactivas de demostración.
- Exportación de historial a CSV.
- Ajustes guardados localmente en el navegador.
- Sin dependencias ni instalación: solo HTML, CSS y JavaScript.

> Los datos mostrados son simulados para fines de presentación del proyecto. Para conectarlo con ESP32 o una base de datos se requiere integrar una API o servicio en tiempo real.

## Abrir localmente

Abre `index.html` en tu navegador.

## Subir a GitHub

1. Crea un repositorio nuevo en GitHub, por ejemplo `rizhonix-dashboard`.
2. Sube el contenido completo de esta carpeta a la raíz del repositorio.
3. Para publicarlo con GitHub Pages:
   - En el repositorio ve a **Settings > Pages**.
   - En **Build and deployment**, selecciona **Deploy from a branch**.
   - Selecciona la rama `main` y la carpeta `/ (root)`.
   - Guarda los cambios.

## Subir con Git desde terminal

```bash
git init
git add .
git commit -m "Dashboard web de Rizhonix"
git branch -M main
git remote add origin https://github.com/TU_USUARIO/rizhonix-dashboard.git
git push -u origin main
```

Después activa GitHub Pages siguiendo los pasos anteriores.

## Estructura

```text
rizhonix-dashboard/
├── index.html
├── styles.css
├── app.js
├── .nojekyll
├── README.md
└── assets/
    └── logo-rizhonix.png
```

## Conexión futura con el prototipo

Para convertir la demostración en una app conectada al sistema físico, se puede sustituir la información simulada por lecturas de:

- ESP32 mediante API REST o MQTT.
- Sensores de humedad, temperatura y nivel de tanque.
- Registros almacenados en Firebase, Supabase o un servidor propio.
