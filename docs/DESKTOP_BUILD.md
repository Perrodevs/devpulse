# Compilar y probar DevPulse Desktop

Ejecuta los comandos desde la raíz del repositorio. El entorno usado para esta entrega fue macOS 27.0 arm64, Node 26.13.0 y Rust 1.100.0. Para desarrollar necesitas Node 22.13 o posterior, npm, Rust estable y las herramientas nativas de la plataforma. En macOS instala las herramientas de línea de comandos de Xcode. En Windows x64 instala Visual Studio Build Tools con desarrollo de escritorio C++, Windows SDK y WebView2. [Requisitos oficiales de Tauri](https://v2.tauri.app/start/prerequisites/).

## Desarrollo local

```sh
npm ci
npm run desktop:dev
```

El comando inicia la ventana nativa de desarrollo y Vite en 127.0.0.1:4173. Para la vista de navegador basta con `npm run dev`. Si Vite ya está sirviendo este checkout, la ventana nativa puede compartir esa instancia. Desde zsh:

```sh
npm run desktop:dev -- --config '{"build":{"beforeDevCommand":null}}'
```

La opción strictPort evita iniciar otra instancia en un puerto diferente. En macOS, `lsof -nP -iTCP:4173 -sTCP:LISTEN` identifica el proceso del preview. Comprobar su directorio con `lsof -a -p PID -d cwd` permite distinguir checkouts. La vista de desarrollo admite Fast Refresh. La aplicación empaquetada abre sus recursos locales sin servidor.

## Verificaciones

```sh
npm run lint
npm run typecheck
npm test
npm run build
npx playwright install chromium
npm run e2e
cargo fmt --manifest-path src-tauri/Cargo.toml -- --check
cargo clippy --locked --manifest-path src-tauri/Cargo.toml --all-targets -- -D warnings
cargo test --locked --manifest-path src-tauri/Cargo.toml
npm audit
cargo audit --file src-tauri/Cargo.lock
```

Playwright usa un servidor temporal en 4182 y requiere la build de Vite anterior. Para ejecutar el último comando, instala cargo-audit con `cargo install cargo-audit --locked` si aún no está disponible. La prueba del llavero usa una entrada independiente, guarda un marcador de prueba y verifica su eliminación.

Las dos pruebas opcionales de GitHub se ejecutan de forma explícita. La primera usa una sesión ya autorizada de GitHub CLI para comprobar la consulta y el filtro. La segunda requiere una credencial configurada por el usuario en DevPulse.

```sh
cargo test --locked --manifest-path src-tauri/Cargo.toml live_public_query_through_cli -- --ignored --nocapture
cargo test --locked --manifest-path src-tauri/Cargo.toml live_connection_from_desktop_vault -- --ignored
```

Para repetir la integración de Ollama con el modelo local ya instalado y el servidor en 11434, ejecuta ambas pruebas por separado.

```sh
cargo test --locked --manifest-path src-tauri/Cargo.toml existing_ollama -- --ignored
cargo test --locked --manifest-path src-tauri/Cargo.toml cancel_live_ollama_job -- --ignored
```

## macOS

```sh
CI=true npm run desktop:build -- --bundles app,dmg
codesign --verify --deep --strict src-tauri/target/release/bundle/macos/DevPulse.app
hdiutil verify src-tauri/target/release/bundle/dmg/DevPulse_0.6.0_aarch64.dmg
open src-tauri/target/release/bundle/macos/DevPulse.app
```

El nombre del DMG anterior corresponde a Apple Silicon. Con CI=true, Tauri omite el paso cosmético que automatiza Finder. Esto permite crear el DMG incluso si Finder tarda en responder. [Empaquetador oficial](https://github.com/tauri-apps/tauri/blob/dev/crates/tauri-bundler/src/bundle/macos/dmg/mod.rs).

Para repetir los tres ciclos de arranque y cierre, empieza con DevPulse cerrado. El script usa las herramientas del sistema para observar el título de la ventana, los procesos y los sockets. Requiere acceso de automatización local para consultar System Events.

```sh
python3 tests/native/macos_lifecycle.py src-tauri/target/release/bundle/macos/DevPulse.app
```

Para generar el bundle Intel desde Apple Silicon:

```sh
rustup target add x86_64-apple-darwin
CI=true npm run desktop:build -- --target x86_64-apple-darwin --bundles app
open src-tauri/target/x86_64-apple-darwin/release/bundle/macos/DevPulse.app
```

El ajuste de macOS usa firma ad hoc local. Para distribución externa hay que configurar una identidad Developer ID Application y el flujo de notarización y grapado de Apple. Las credenciales de firma pertenecen al entorno de distribución. [Firma y notarización para macOS](https://v2.tauri.app/distribute/sign/macos/).

## Windows x64

En una consola de Windows con las herramientas descritas arriba:

```powershell
rustup target add x86_64-pc-windows-msvc
npm ci
npm run desktop:build -- --target x86_64-pc-windows-msvc --bundles nsis
```

El instalador se genera en `src-tauri/target/x86_64-pc-windows-msvc/release/bundle/nsis/`. La configuración solicita instalación para el usuario actual y usa el icono ICO. La verificación en Windows debe incluir arranque en WebView2, teclado y menú, Credential Manager, cierre, reapertura y desinstalación. Para firma de distribución se requiere una identidad de firma de código válida para Windows. [Firma para Windows](https://v2.tauri.app/distribute/sign/windows/).

El workflow manual Windows desktop test build crea el instalador NSIS x64 y conserva el artefacto privado durante siete días. Puede iniciarse desde Actions o con `gh workflow run windows-desktop.yml --ref main`.

## Paquetes de la primera beta

Los workflows manuales Package macOS Apple Silicon y Package Windows x64 generan artefactos para la referencia elegida y tienen permiso de lectura. El mantenedor comprueba el SHA del commit antes de preparar los archivos de GitHub Releases. El workflow de validación de pull requests ejecuta las suites web y Rust. La publicación requiere confirmación separada.

La versión pública y visible es 1.0.0-beta.1. En macOS el número de compilación interno es 10001. Para una compilación macOS de distribución desde este checkout usa `RUSTFLAGS="--remap-path-prefix=$HOME=/build" CI=true npm run desktop:build -- --bundles app,dmg`. Verifica que los binarios de distribución carezcan de rutas privadas de la máquina de compilación. Incluye las sumas SHA-256 de los instaladores en la prerelease.
