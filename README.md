# DevPulse Desktop 0.3.0

DevPulse permite explorar perfiles públicos de GitHub desde una ventana de escritorio. Busca un usuario o pega la URL de su perfil para ver sus repositorios, lenguajes y actividad. Puedes empezar con la demo, incluso sin conexión. El dashboard explica cuándo un cálculo tiene cobertura parcial.

La primera apertura permite escoger entre seis temas y recorrer los controles del dashboard. Para volver al tutorial, abre **Settings → Help & Getting Started**. La paleta de búsqueda se abre con Cmd/Ctrl + K. **Settings → GitHub Connection** permite habilitar el calendario público con una credencial opcional guardada en el sistema operativo.

Analytics desglosa la actividad por periodo y muestra la cobertura de repositorios y lenguajes. Compare contrasta dos perfiles públicos. Developers conserva las consultas y favoritos en este equipo. Puedes guardar un informe JSON, CSV o Markdown desde Analytics. [Metodología](docs/ADVANCED_ANALYTICS.md) · [Informe de la fase 03](docs/PHASE_03_REPORT.md).

## Abrir en macOS

Abre el DMG de tu arquitectura, arrastra DevPulse a Applications y abre la aplicación. El paquete de desarrollo de esta entrega tiene firma ad hoc. La app carga su interfaz desde el bundle y consulta GitHub directamente. La distribución pública requiere autorización del Product Owner.

## Desarrollo

Desde la raíz, con Node.js 22.13 o posterior, npm y las herramientas de Tauri instaladas, ejecuta:

```sh
npm ci
npm run desktop:dev
```

El comando inicia Vite y la ventana de desarrollo. Para trabajar solo en el navegador usa `npm run dev` y abre la vista local. La guía de compilación explica cómo compartir el servidor si ya está activo. [Vista con recarga en vivo](http://127.0.0.1:4173) · [Perfil de octocat](http://127.0.0.1:4173/developer/octocat).

## Guías

- [Desarrollo, pruebas, firma y compilación por plataforma](docs/DESKTOP_BUILD.md)
- [Conexión de GitHub y almacenamiento de credenciales](docs/CREDENTIAL_SECURITY.md)
- [Arquitectura](docs/ARCHITECTURE.md) · [Decisión de migración](docs/adr/desktop-architecture.md)
- [Motor de GitHub](docs/GITHUB_ENGINE.md) · [Metodología de los datos](docs/DATA_METHODOLOGY.md)
- [Informe de la fase 02.6 y capturas](docs/PHASE_02_6_REPORT.md) · [Roadmap](docs/ROADMAP.md) · [Changelog](CHANGELOG.md)
