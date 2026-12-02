# DevPulse Desktop 0.2.6 · Entrega para revisión

**2 de diciembre de 2026.** La aplicación se compiló y ejecutó en macOS Apple Silicon. La interfaz React, la demo y el proveedor de GitHub se conservaron al migrar el shell a Vite y Tauri 2. Esta decisión elimina el servidor de Next.js de la aplicación instalada. El repositorio permanece privado y el tag v0.2.6 queda sujeto a aprobación. [ADR](adr/desktop-architecture.md).

## Qué se puede revisar

| Entregable | Comprobación |
| --- | --- |
| DevPulse.app arm64 | Dashboard renderizado en una ventana WKWebView desde tauri://localhost. Ventana, menú y perfil público operativos |
| DevPulse_0.2.6_aarch64.dmg | Imagen verificada, montada en solo lectura y desmontada. Contiene la misma app que la copia de revisión y un enlace a Applications |
| DevPulse.app x86_64 | Compilación cruzada y firma comprobadas. Se abrió el dashboard en Apple Silicon mediante Rosetta. Falta la prueba en hardware Intel |
| Windows x64 | Configuración NSIS por usuario, icono ICO y backend de Credential Manager. Pendientes compilación, instalación y ejecución en Windows |
| Vista local en desarrollo | Vite escuchando en 127.0.0.1:4173. Safari mostró la bienvenida de 0.2.6. Una edición y su reversión llegaron al mismo documento de Chromium mediante Fast Refresh |

La app arm64 y la imagen se generan en `src-tauri/target/release/bundle/macos/` y `src-tauri/target/release/bundle/dmg/`. El bundle Intel está en `src-tauri/target/x86_64-apple-darwin/release/bundle/macos/`. SHA-256 de la imagen arm64 entregada: `7721cf26455fe29a03d3dd202f4270dd281e7182cd31a291d6ce5cdd0cccf34b`. La firma ad hoc del bundle pasó la validación estricta. La distribución notarizada queda pendiente para el lanzamiento.

## Evidencia visual nativa

| Primera apertura | Dashboard |
| --- | --- |
| ![Bienvenida en macOS](../screenshots/phase-02-6/welcome-macos.png) | ![Dashboard Ember en macOS](../screenshots/phase-02-6/dashboard-macos.png) |
| ![Perfil público de octocat](../screenshots/phase-02-6/octocat-macos.png) | ![GitHub Connection en modo anónimo](../screenshots/phase-02-6/github-connection.png) |

## Verificaciones ejecutadas

| Área | Resultado observado |
| --- | --- |
| Base de la migración | Checkpoint en 8fcf3ac, con 28 unitarias y 20 E2E aprobadas antes de reemplazar el shell |
| Frontend | ESLint, TypeScript y build correctos. 31 pruebas unitarias y 20 E2E de Chromium aprobadas |
| Flujos preservados | Navegación y búsqueda, directorio, lenguajes, actividad y cobertura parcial, demo, los seis temas, teclado, onboarding y tutorial. Se comprobó el primer inicio, recarga y vistas móviles emuladas |
| Rust | rustfmt, Clippy con advertencias como errores y cinco pruebas regulares aprobadas. Cubren validación de endpoints/fechas, procedencia pública, enlaces externos y ciclo de vida de una entrada real de prueba en Keychain |
| GitHub en ventana nativa | REST anónimo mostró octocat con 8 repositorios públicos. Validate connection devolvió cuota REST. El calendario informa que requiere credencial |
| GraphQL real | Una prueba adicional ejecutó la consulta fija con GitHub CLI autorizado y pasó la respuesta por el filtro Rust. Se verificaron 137 commits públicos de torvalds del 1 al 7 de octubre de 2025. El conjunto de pruebas incluye además casos privados, internos, restringidos y de procedencia incompleta |
| Proceso y ventana | Tres ciclos de apertura/cierre del bundle. La ventana apareció con título DevPulse. El proceso de la app tenía cero sockets TCP en escucha y salió en cada ciclo. No quedaron procesos hijos directos. La ventana restauró 1100 × 700 en (190, 105) durante la prueba |
| Preferencias y atajos | Paper persistió tras cerrar y volver a abrir. Se restauró Ember al terminar. Cmd + K abrió la paleta y Cmd + coma abrió Settings |
| Dependencias | npm audit informó cero vulnerabilidades. cargo-audit sobre Cargo.lock informó cero vulnerabilidades y un aviso de mantenimiento de chrono, entrada transitiva opcional de serde_with. cargo tree para el target macOS no muestra chrono activo. El código nativo usa time |
| Desarrollo | Se comprobó una sola instancia Vite con HMR y se inició Tauri de desarrollo compartiendo el mismo servidor. El preview temporal de Playwright terminó al finalizar las pruebas |

## Credencial y límites de la evidencia

En el momento de la prueba, la app instalada mostraba **Anonymous · public REST**. La prueba de guardado, lectura y borrado en Keychain usó un marcador aislado. La consulta GraphQL real usó la sesión de GitHub CLI. Sigue pendiente validar, guardar, usar y desconectar un token fine-grained de solo lectura pública desde Settings, y comprobar allí el calendario renderizado. La prueba opcional del llavero de DevPulse está documentada para ese momento. [Credenciales](CREDENTIAL_SECURITY.md) · [Cómo repetir las pruebas](DESKTOP_BUILD.md).

El dashboard atribuye cero a un día únicamente cuando logra verificar el intervalo. Un límite, una procedencia incierta o un intervalo truncado conserva la métrica como indisponible. La cuota anónima y el muestreo de hasta 200 repositorios u ocho mapas de lenguaje también limitan lo que puede concluirse de un perfil. [Metodología](DATA_METHODOLOGY.md).

## Git y siguiente decisión

La rama de trabajo es main. El checkpoint remoto checkpoint/pre-desktop-0.2.5 conserva 8fcf3ac y el tag v0.2.5 identifica la fase aprobada provisionalmente con 95/100.

| Commit | Entrega |
| --- | --- |
| 8b9d60d | Decisión de arquitectura y checkpoint |
| 997c4ea | Shell React/Vite, navegación local y ventana Tauri |
| d81b0ae | Motor GitHub nativo, almacén seguro y Settings |
| c58bc77 | Bundles por plataforma, pruebas de escritorio y capturas |
| 96a4ecf | Fast Refresh comprobado en la instancia de desarrollo |

Antes de autorizar la fase 03 conviene completar la validación del token dedicado y la instalación real en Windows x64. El lanzamiento público y la firma de distribución quedan a decisión del Product Owner. [Historial privado](https://github.com/Perrodevs/devpulse/commits/main).
