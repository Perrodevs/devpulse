# Convenciones de DevPulse

Mantén TypeScript estricto. Usa npm y conserva el lockfile. Las rutas componen módulos en src/features y los componentes reciben tipos de src/domain. La lectura de datos pasa por DataProvider en el servidor. Evita que los componentes importen fixtures. Define colores de interfaz en globals.css y colores de lenguaje en lib/metrics.ts.

Mantén navegación por teclado, etiquetas en controles, foco visible y verificación en móvil. Los controles deben tener efectos observables. Identifica las rutas futuras. No agregues GitHub, autenticación, IA, publicación ni acceso privado durante la fase 01. No coloques credenciales en variables NEXT_PUBLIC_.

Antes de entregar ejecuta lint, typecheck, test, build y e2e. Actualiza documentación, pruebas y capturas si cambia el comportamiento. Mantén la información de demostración reproducible.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Protocolo permanente de Git y GitHub

Trabaja en el repositorio privado Perrodevs/devpulse. Verifica rama y remote antes de sincronizar y conserva el historial existente. Registra cambios funcionales y verificados mediante Conventional Commits incrementales, actualiza CHANGELOG.md y ejecuta git push después de cada commit verificado. Crea un tag de versión al finalizar cada fase aprobada por el supervisor. No uses force push, reescritura destructiva ni eliminación de historial.

Excluye tokens, credenciales, archivos .env con valores y datos sensibles. Revisa el staging antes del commit. Solo el Product Owner puede autorizar la publicación del repositorio. En cada entrega informa commits, hashes, rama, estado de push y URL del repositorio.

Durante la fase 02 se permite exclusivamente la integración con datos públicos de GitHub. El token opcional reside en el servidor. Mantén activa la vista de desarrollo con HMR en loopback. Ejecuta las pruebas de producción en un puerto separado.

## Personalización y dirección de producto

DevPulse será una aplicación de escritorio open source para Windows y macOS. Mantén el repositorio privado hasta la autorización de lanzamiento. En fase 02.5 conserva la app local con HMR. La migración a Tauri, las credenciales nativas y los paquetes instalables requieren autorización para fase 02.6.

Usa los tokens de src/preferences/themes.css y mantén Ember como valor predeterminado. Al cambiar el modelo persistido, prueba arranque antes de pintar, migración e hidratación. Respeta el movimiento reducido del sistema y del usuario. Las pruebas del primer inicio empiezan con preferencias vacías. Para cambios visuales verifica demo y datos públicos, navegación por teclado y viewport móvil. La fase 02.5 requiere aprobación del supervisor antes de etiquetarse.
