# Primera beta de DevPulse

Versión 1.0.0-beta.1. La fase parte de 06637d3, que incorpora la corrección de Compare posterior al informe 06. El candidato conserva la experiencia anónima, los seis temas, Analytics, Repository Intelligence y los tres modos de Insights.

La confirmación cloud de macOS utiliza un diálogo nativo perteneciente a una sola operación. Si se cancela o vence el plazo, se destruye el proceso de ese diálogo. Cancelación y plazo tienen prioridad sobre la aprobación antes de iniciar el transporte. La prueba stale_consent_cannot_start_transport cubre una aprobación y cancelación simultáneas y una respuesta tardía tras el plazo. Cancelar una operación ya enviada puede detener la espera del cliente; el proveedor controla el trabajo que ya recibió.

El titular MIT es Perrodevs, propietario del repositorio y autor registrado con correo noreply. Se empaquetan LICENSE y THIRD_PARTY_NOTICES.md junto con la app. Los proveedores mantienen sus propias licencias. El workflow de validación usa pull_request y permisos de lectura. Los dos workflows de paquetes son manuales. Ninguno publica una release.

## Registro de entrega

DevPulse 1.0.0-beta.1 se publicó como prerelease bajo licencia MIT con autorización final del propietario. [Repositorio público](https://github.com/Perrodevs/devpulse) · [Primera beta pública](https://github.com/Perrodevs/devpulse/releases/tag/v1.0.0-beta.1)

Descargas verificadas sin autenticación: [DMG Apple Silicon](https://github.com/Perrodevs/devpulse/releases/download/v1.0.0-beta.1/DevPulse_1.0.0-beta.1_aarch64.dmg) · [Instalador Windows x64](https://github.com/Perrodevs/devpulse/releases/download/v1.0.0-beta.1/DevPulse_1.0.0-beta.1_x64-setup.exe) · [SHA256SUMS.txt](https://github.com/Perrodevs/devpulse/releases/download/v1.0.0-beta.1/SHA256SUMS.txt)

[Notas oficiales](BETA_RELEASE_NOTES.md) · [Estado de preparación](RELEASE_READINESS.md) · [Retrospectiva](PROJECT_RETROSPECTIVE.md)

## Resultado verificado del candidato

El tag anotado v1.0.0-beta.1 (objeto `301706b52d2a4dc8fa9fd51b26a5f388121cbb06`) apunta a `59f1e6ab90e569a41eb18f0f682426e57054755c`. Ambos instaladores proceden de ese commit. El checkpoint de main fue a319dc4.

| Artefacto | Bytes | SHA-256 |
| --- | ---: | --- |
| DevPulse_1.0.0-beta.1_aarch64.dmg | 4 916 118 | `eee742a04452b513ec9ee59d7fe4d8df0a0224f76cc5f98ff1c3626796ebbad4` |
| DevPulse_1.0.0-beta.1_x64-setup.exe | 3 528 238 | `42ab7ce6ea1e6ed7f0262ed22137cc10edbce41a5f31d1c9d25cf9bf9053c52a` |
| SHA256SUMS.txt | 202 | Manifiesto de los dos archivos anteriores |

### Pruebas

- macOS 27.0 arm64, Apple M5 Pro. Lint, TypeScript, build Vite, rustfmt y Clippy aprobados. Vitest 53/53, Playwright 28/28, Rust 15 regulares aprobadas. De cuatro integraciones opcionales excluidas de la invocación regular se ejecutaron dos de Ollama y pasaron. Las dos de calendario siguieron omitidas. Vite advierte del tamaño del fragmento principal y de la compatibilidad futura del cargador de configuración.
- El DMG pasó hdiutil verify. Se montó de solo lectura y se instaló la app en Applications. Firma ad hoc verificada con codesign, arquitectura arm64, versión visible 1.0.0-beta.1 y CFBundleVersion 10001. Tres aperturas y cierres con ventana en 0.46 / 0.22 / 0.23 segundos, sin puertos TCP en escucha en el proceso principal. Los recursos de producción están empaquetados.
- En la ventana instalada se verificaron bienvenida, dashboard, About, seis temas (se restauró el anterior), Analytics y comparación pública octocat/Perrodevs. En Repository Explorer se abrió octocat/Hello-World, se generaron 12 hallazgos Built-in, se reabrió el resultado desde el historial y se cotejó el JSON guardado por el diálogo nativo. El llavero pasó las pruebas aisladas y Settings indicó GitHub anónimo.
- Con un plazo de cuatro segundos se observó la ventana nativa de consentimiento, su desaparición al expirar, salida de su proceso y el mensaje de timeout en la app. Pulsar Cancel en una segunda solicitud produjo el estado de cancelación. Ollama descubrió smollm2:135m y completó generación sintética en la app. LM Studio no atendía en 1234 y no se contactó a un proveedor cloud real.
- [Windows Actions](https://github.com/Perrodevs/devpulse/actions/runs/47038948055) compiló el mismo commit en windows-2022. El digest del ZIP coincidió con GitHub. Se verificó el NSIS, el PE32+ x64 interno, la ausencia de firmas Authenticode y las licencias empaquetadas (con CRLF en Windows). El recurso PE numérico de devpulse.exe usa 1.0.0.0 y sus cadenas incluyen la versión completa de la beta. Prueba interactiva de Windows pendiente. El antecedente Intel es Rosetta sobre la versión 0.6.0. La beta distribuye solo DMG Apple Silicon y NSIS x64.

### Privacidad, comunidad y dependencias

La revisión cubrió los 231 archivos del candidato, las tres ramas, los dos tags históricos y 45 commits accesibles. Gitleaks no detectó secretos. Se revisaron los blobs históricos para rutas personales, configuraciones ignoradas, identidades Git con noreply y coincidencias con aspecto de correo. Los avisos legales de terceros conservan los créditos de origen. La galería se mantuvo idéntica a la revisada en 0.6.0; se repitió OCR en 40 imágenes y diez fotogramas del tour sin detecciones de los patrones examinados. Los cinco logs de Actions revisados tampoco dieron detecciones. No había issues, pull requests ni releases. Los ejecutables revisados no contenían la ruta personal de la máquina de desarrollo. La auditoría de código y dependencias no identificó bloqueos críticos o altos conocidos.

npm audit informó cero vulnerabilidades en 311 dependencias. Cargo audit informó cero vulnerabilidades y cuatro avisos de mantenimiento (chrono, zbus_names, zvariant, zvariant_derive). Los últimos tres están en el lockfile y fuera de las resoluciones de los dos objetivos revisados. Se conserva el seguimiento de dependencias transitivas sin actualizar el árbol en masa.

Descripción y topics configurados. Issues habilitados. Los reportes privados de vulnerabilidades quedaron habilitados y GitHub confirmó ese estado después de cambiar la visibilidad.

### Commits y publicación

- 57f487b — consentimiento nativo ligado a una operación y regresión de confirmaciones tardías.
- afc312b — licencia MIT y avisos distribuidos.
- 5162589 — versión visible y metadatos.
- 1e1cc18 — validación y empaquetado manual.
- 59f1e6a — candidato, documentación de comunidad, notas y retrospectiva.
- a319dc4 — informe de verificación previo a la autorización de publicación.

## Comprobación pública

En una sesión sin autenticación se verificaron el repositorio, la página de la prerelease, el árbol del tag, la licencia y el informe. Se cotejaron 35 archivos de documentación, capturas y código con los archivos locales. GitHub marcó la publicación como prerelease y reconoció la licencia MIT. Las notas publicadas coinciden con el texto oficial en inglés.

Los tres adjuntos se descargaron de sus URL públicas y coincidieron byte por byte con los archivos autorizados. Los SHA-256 de ambos instaladores coincidieron tanto con los valores aprobados como con el manifiesto descargado. El manifiesto tiene SHA-256 `3a73efc32f2610ad155f6b2b5978b756d1cbfd303755ef9f6078884669a581b5`. El escaneo anterior al cambio de visibilidad cubrió 46 commits sin detecciones de secretos.
