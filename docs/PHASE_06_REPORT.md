# Phase 06 · DevPulse Desktop 0.6.0

**READY WITH LIMITATIONS** para revisión privada. En Apple Silicon se instaló el DMG y se comprobó la experiencia anónima de principio a fin, desde abrir un repositorio público hasta generar y guardar un informe. Los dos cambios de seguridad más importantes sacan el PAT de GitHub de la webview y exigen confirmación nativa para solicitudes cloud. La ejecución interactiva en Windows, la firma pública y el calendario autenticado siguen abiertos.

![DevPulse 0.6.0 instalada en macOS, mostrando el análisis Built-in de octocat/Hello-World](assets/phase06-macos.webp)

## Hallazgos y estado inicial

La rama main comenzó limpia en da3b165, coincidente con el remoto privado. Se contrastaron los informes 01–05 con el código y la suite de 0.5.0. La base pasó 47 pruebas unitarias, 27 E2E y 13 Rust regulares. Las tres pruebas opcionales de esa base quedaron omitidas en la ejecución regular.

Se corrigieron tres hallazgos Medium y tres Low. Abarcan entrada de credenciales, consentimiento cloud, tamaño de respuestas, agregados parciales, eliminación de snapshots y cancelación de solicitudes con identificador compartido. Permanece un hallazgo Low de interfaz: macOS puede dejar visible el aviso nativo de una petición que ya expiró. Un hallazgo Informational agrupa los avisos de mantenimiento de dependencias. Cero Critical o High identificados. La tabla de auditoría detalla por hallazgo los archivos, evidencia, impacto, corrección y estado. [Registro técnico](SECURITY_AUDIT.md)

## Verificación de 0.6.0

| Comprobación | Resultado |
| --- | --- |
| ESLint, TypeScript, Vite, rustfmt y Clippy con warnings como errores | Aprobados. El build web avisa del tamaño del fragmento principal (907 kB, 267 kB con gzip) y de importaciones que requerirían extensión con un futuro cargador nativo de configuración de Vite |
| Vitest | 52 aprobadas en diez archivos, cero fallos |
| Playwright en Chromium | 28 aprobadas, cero fallos. Servidor de pruebas separado en 4182 |
| Rust regular | 14 aprobadas, cero fallos, cuatro opcionales omitidas en esta invocación |
| Integración con Ollama real | Dos opcionales ejecutadas por separado y aprobadas: detección/generación y cancelación seguida de otra operación |
| Dos opcionales de calendario GitHub | No ejecutadas. No se configuró un PAT dedicado y la sesión de GitHub CLI destinada a Git/Actions quedó fuera de la aplicación |
| Contratos HTTP y seguridad | Destinos, claves por endpoint, cuotas, respuestas limitadas, errores saneados, cancelación, filtro PUBLIC, selección validada de evidencia y consentimiento ejercitados con fixtures o servicios de prueba locales |
| Auditoría y secretos | npm audit: cero vulnerabilidades. Cargo audit: cero vulnerabilidades y cuatro avisos de mantenimiento en 516 dependencias del lockfile. Gitleaks sin coincidencias en el historial revisado |

### Flujos de uso y precisión

- **Inicio y navegación.** Onboarding, demo, búsqueda de desarrolladores, dashboard, historial, favoritos, Settings y los seis temas pasaron las pruebas de navegación y persistencia. Se ejercitaron estados vacíos, datos dañados, recuperación de red, teclado y movimiento reducido. En el navegador se comprobó el ancho real de la página a 390, 760 y 1280 px y en la app instalada se revisó la ventana.
- **Analytics y comparación.** Pruebas de UTC y extremos inclusivos, año bisiesto, días activos, rachas acotadas, distribuciones por bytes, cobertura parcial, Technology Profile, comparación de desarrolladores y exportaciones. Se distingue un directorio incompleto de uno conocido sin resultados. Las cifras de estrellas y forks son snapshots del momento de consulta.
- **Repositorios.** Explorer e Intelligence muestran identidad pública, estrellas, forks, subscribers como watchers reales, issues abiertos junto con PR abiertos, releases, lenguajes, indicadores de mantenimiento y actividad reciente. La comparación mantiene cobertura independiente por repositorio. En la app se abrió octocat/Hello-World y se pasó directamente a Insights.
- **Análisis y archivos.** Built-in produjo doce hallazgos sobre el repositorio. Se exportó JSON mediante la hoja de guardado de macOS y se verificó el contenido del archivo. Las pruebas automatizadas cubren JSON/CSV/Markdown de Analytics y JSON/Markdown de Insights. Se probó guardar, reabrir y eliminar análisis en el entorno de pruebas.
- **Privacidad.** Se inspeccionaron permisos, CSP, historial Git, capturas, campos de exportación y almacenamiento. Las pruebas del Keychain usaron entradas aisladas. El filtro nativo y el normalizador descartaron registros privados, internos y restringidos en datos controlados. El calendario real con PAT dedicado introducido en Settings sigue pendiente.
- **Accesibilidad básica.** Los mínimos observados entre los tokens de texto principal, secundario, metadatos y acento contra fondo/superficie fueron 6.79:1 Ember, 7.37:1 Obsidian, 6.99:1 Midnight, 8.24:1 Terminal, 4.89:1 Dracula y 5.59:1 Paper. Estas muestras se limitan a los pares indicados. Una auditoría completa con lectores de pantalla queda fuera de esta medición.

### Proveedores de IA

| Motor | Nivel de verificación |
| --- | --- |
| Built-in | Real en la aplicación instalada, con demo y repositorio público. Funciona sin servidor de IA |
| Ollama, smollm2:135m | Real en loopback, puerto 11434. Un modelo detectado, prueba sintética, generación, historial reabierto y cancelación del cliente verificados. La cancelación no acredita cuándo termina el cómputo interno del servidor |
| LM Studio | Aplicación presente, servicio en 1234 sin respuesta. Contrato de generación estructurada comprobado con un servidor de prueba. Ejecución real pendiente |
| Compatible local | Contratos HTTP simulados y validadores de destino. El operador del servicio local controla el procesamiento |
| OpenAI y compatible cloud | Formato, selección de evidencia, claves aisladas y autorización por operación cubiertos mediante simulación. Se solicitó la lista de modelos desde la interfaz, se inspeccionó el aviso del SO y se pulsó Cancel antes del intercambio. La interfaz mostró “Request cancelled.” No hubo solicitudes reales de pago |

### Rendimiento, estabilidad y plataformas

Apple M5 Pro con macOS 27.0 (26A428), Node 26.13.0 y Rust 1.100.0. La prueba inicia el bundle, espera a ver la ventana titulada DevPulse y toma una muestra de CPU y memoria residente del proceso principal después de tres segundos. Luego solicita el cierre y comprueba la salida de ese proceso y sus hijos directos observados. Los servicios compartidos de WebKit no están incluidos en el RSS. Son tres observaciones por arquitectura en un equipo concreto.

| Bundle | Arranque por ciclo | RSS principal por ciclo | CPU muestreada |
| --- | --- | --- | --- |
| arm64 instalado desde DMG | 0.58 / 0.22 / 0.23 s | 109.5 / 109.2 / 109.4 MiB | 0.0% en las tres muestras |
| x86_64 con Rosetta | 1.20 / 0.31 / 0.31 s | 53.4 / 52.4 / 50.4 MiB | 0.0% en las tres muestras |

Los seis ciclos terminaron con salida del proceso, sin hijos directos observados ni puertos TCP en escucha del proceso principal. El ejecutable empaqueta los recursos de Vite y no necesita Node ni un servidor HTTP propio. La única instancia de desarrollo en 4173 sirve el checkout con HMR. En un navegador de prueba aislado se alternó doce veces entre Settings e Insights y se generaron 32 análisis. El historial quedó en 30 y no se observaron errores de página. Los snapshots están limitados a 24. La lista persistente de perfiles visitados y favoritos se controla desde Developers y carece de un tope global.

- **macOS Apple Silicon.** DMG verificado, montado en modo lectura e instalado en Applications. Firma ad hoc verificada con codesign. Probadas la ventana, navegación, GitHub anónimo, Built-in, Ollama, Keychain y exportación.
- **macOS Intel.** Bundle x86_64 compilado y verificado con codesign. Ejecutado mediante Rosetta sobre Apple Silicon. Hardware Intel físico pendiente.
- **Windows x64.** Workflow privado en Windows Server 2022 sobre el commit funcional bbe31c8. Se descargó el artefacto y se cotejó su digest con GitHub. El contenedor NSIS es PE32 y su ejecutable devpulse.exe es PE32+ x86-64. Instalación, WebView2, Credential Manager y desinstalación interactivos pendientes. [Ejecución privada de Windows](https://github.com/Perrodevs/devpulse/actions/runs/47033593299)
- **Firma de distribución.** macOS ad hoc, sin identidad Developer ID Application disponible ni notarización. El instalador de Windows y su ejecutable carecen de firma Authenticode. Gatekeeper conservó su configuración.

### Paquetes de revisión

| Archivo | Objetivo | SHA-256 |
| --- | --- | --- |
| DevPulse_0.6.0_aarch64.dmg | macOS Apple Silicon | `ec05b68609089bb3272b097e215f45278498fb789fe0904d564a2ffb6081d814` |
| DevPulse_0.6.0_x64-setup.exe | Windows x64, NSIS por usuario | `213de1777accc5e06217e4225d16329dce42adfabd8580d9350f450ad608588a` |

La entrega local incluye ambos instaladores. El bundle Intel se encuentra en el directorio local de compilación descrito en la guía. Los binarios no se incorporan al historial Git. Los cambios posteriores a bbe31c8 añaden pruebas y documentación.

### Historial de la entrega

| Commit | Contenido |
| --- | --- |
| 567f819 | Entrada de credenciales y confirmación cloud en el sistema operativo |
| 9f9bde3 | Límites de lectura, integridad de cobertura, limpieza de caché y versión 0.6.0 |
| bbe31c8 | Respeto del borrado durante la recuperación offline, fechas futuras y regresión para identificadores cancelados |
| 30d956c | Cancelación real con Ollama, pruebas de evidencia no confiable y mediciones de ciclo de vida |

El commit de documentación que incorpora este informe puede consultarse con `git log -1 -- docs/PHASE_06_REPORT.md`. La fase 06 termina en main privada. La decisión de iniciar la fase 07 corresponde al supervisor.

[Guía para reproducir las pruebas y los builds](DESKTOP_BUILD.md) · [Auditoría](SECURITY_AUDIT.md) · [Criterios y pendientes para lanzamiento](RELEASE_READINESS.md) · [Metodología de datos](ADVANCED_ANALYTICS.md)
