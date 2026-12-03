# Convenciones de DevPulse

## Desarrollo

DevPulse es una aplicación local para macOS y Windows. Conserva TypeScript estricto, el lockfile de npm y Cargo.lock. Las vistas componen módulos de src/features y reciben tipos de src/domain. El proveedor TypeScript valida y agrega datos públicos. Rust controla el transporte nativo y el almacén de credenciales. El modo demo usa el mismo shell y datos reproducibles.

Mantén la vista Vite con HMR en loopback, en el puerto 4173. Reutiliza la instancia del proyecto si ya está activa. Las pruebas E2E usan el puerto 4182. La aplicación instalada debe arrancar desde sus recursos empaquetados y funcionar sin un servidor Node. Comprueba en la ventana nativa cualquier cambio en navegación, seguridad o integración del sistema.

Usa los tokens de src/preferences/themes.css y conserva Ember como tema inicial. Verifica teclado, foco, movimiento reducido, estado de bienvenida y vista móvil. Al modificar preferencias, prueba la migración, la persistencia y la aplicación del tema antes del primer render. Mantén las etiquetas de las métricas parciales y los estados de datos indisponibles.

## Integración de GitHub

El alcance incluye exclusivamente datos públicos. Mantén REST anónimo y la operación GraphQL fijada en Rust. Valida argumentos y procedencia de los datos antes de cruzar IPC. Guarda la credencial opcional únicamente en el almacén del sistema. Captura credenciales exclusivamente en el diálogo del sistema. Mantén secretos fuera de la webview, de logs, capturas, fixtures y archivos de entorno. Al cambiar permisos de IPC o destinos de red revisa las capabilities y CSP.

Antes de entregar ejecuta lint, typecheck, tests, build, E2E, rustfmt, Clippy y pruebas Rust. Registra el sistema real usado y qué verificaciones requirieron credencial. Para cambios de empaquetado comprueba el instalador, el arranque y el cierre. [Comandos](docs/DESKTOP_BUILD.md).

## Protocolo permanente de Git y GitHub

Verifica la rama y el remote del repositorio privado Perrodevs/devpulse. Conserva el historial. Usa Conventional Commits incrementales después de cada implementación funcional verificada. Actualiza CHANGELOG.md y haz push de cada commit verificado. Revisa el staging para excluir tokens, credenciales, archivos .env e información sensible.

Crea el tag de cada versión cuando el supervisor apruebe la fase. Se prohíben el force push y la eliminación o reescritura destructiva del historial. El repositorio permanece privado hasta que el Product Owner autorice el lanzamiento oficial. Al entregar, informa los commits con sus hashes, rama, estado del push y URL. La primera beta usa licencia MIT y versión 1.0.0-beta.1. Antes de cambiar la visibilidad, crear el tag o publicar la prerelease, se requiere confirmación final del propietario con el commit y hashes verificados. Para Insights, conserva el consentimiento por solicitud cloud, el transporte nativo y las claves de IA separadas por destino.
