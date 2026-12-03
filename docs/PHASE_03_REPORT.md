# DevPulse Desktop 0.3.0 · Revisión de la fase 03

**2 de diciembre de 2026, Monterrey.** Analytics, Compare y Developers funcionan en la aplicación macOS arm64 y la vista de desarrollo. Se mantienen React + Vite, Tauri 2, el motor público y la configuración segura de GitHub. La base de la fase fue b88638b, con el árbol limpio y el repositorio privado. Antes de implementar se revisaron los informes y se ejecutaron lint, build con TypeScript, 31 pruebas unitarias, 20 E2E y cinco pruebas regulares de Rust.

## Evidencia observable

| Flujo | Resultado |
| --- | --- |
| Analytics de demostración | El año 2025 muestra 1 740 contribuciones en 263 días activos. El selector recalcula las series, los promedios, las rachas y el calendario. [Captura](../screenshots/phase-03/analytics-macos.png) |
| Analytics público | La app obtuvo 8 de 8 repositorios de octocat y 8 mapas de lenguajes. El calendario aparece indisponible en modo anónimo. [Perfil](../screenshots/phase-03/octocat-analytics-macos.png) · [Technology Profile](../screenshots/phase-03/technology-macos.png) |
| Compare | La app consultó octocat y torvalds. Indicó cobertura de 8/8 y 13/13 repositorios. Ambas columnas comparten intervalo y escala por indicador. [Comparación nativa](../screenshots/phase-03/compare-macos.png) |
| Developers | Búsqueda, favoritos, fecha de visita, borrado individual y limpieza del historial verificados en E2E, incluida persistencia tras recargar |
| Exportaciones | El diálogo de macOS guardó tres informes del mismo snapshot y un JSON del perfil real. Se leyeron los archivos escritos y se contrastó el total de la demo en los tres formatos. [Diálogo completado](../screenshots/phase-03/export-macos.png) · [Informes guardados](evidence/phase-03/) |
| Revisión en vivo | Vite siguió sirviendo el checkout en 127.0.0.1:4173 con HMR. La instancia temporal de Playwright usó 4182 |

Las fechas en los informes se calculan en UTC. La consulta realizada la noche del 2 de diciembre en Monterrey lleva fecha 3 de diciembre en UTC.

## Pruebas y paquetes

- ESLint, TypeScript y build correctos. **36 pruebas unitarias y 22 E2E aprobadas**. Incluyen años bisiestos, extremos inclusivos, cortes de cobertura, rachas, promedios, cuotas, filtros de privacidad, comparación parcial, preferencias, seis temas, favoritos y exportaciones.
- Rustfmt y Clippy con advertencias como errores correctos. **Cinco pruebas Rust regulares aprobadas**. La prueba de consulta GraphQL en vivo se ejecutó aparte con la sesión de GitHub CLI. Identificó 137 commits públicos de torvalds del 1 al 7 de octubre de 2025 y pasó por el filtro Rust.
- Analytics, Compare y Developers se abrieron en Chromium a 390, 760 y 1280 píxeles de ancho sin desbordar el documento. Los contenedores de tablas admiten desplazamiento propio. Con foco en la gráfica mensual y flecha derecha se mostró el tooltip de febrero de 2025 con 94 contribuciones de demo.
- npm audit de producción y cargo-audit informaron cero vulnerabilidades conocidas. Cargo.lock conserva cuatro avisos de mantenimiento, correspondientes a chrono, zbus_names, zvariant y zvariant_derive. Gitleaks revisó commits y archivos de evidencia.
- La app macOS arm64 se abrió y se inspeccionó en WKWebView. El bundle tiene firma ad hoc. El DMG pasó hdiutil verify, se montó en solo lectura y contenía la misma app que la entregada. SHA-256 del DMG: `e85569ed1f525f23e5de249e37424eb2964db3d8bd23f16539defc690de114fc`.
- El workflow manual de Windows se restringe al repositorio privado, usa permisos de lectura y conserva el instalador durante siete días. El estado de la compilación se identifica abajo.
- La base de distribución de esta fase es macOS arm64. La compatibilidad de esta versión en un Mac Intel físico, la notarización de macOS y la firma pública de Windows quedan pendientes.

## Autenticación, cobertura y tags

El almacén de credenciales dedicado seguía vacío durante la revisión. Se revisó **Settings → GitHub Connection** y se facilitó la configuración local de solo lectura. La prueba con GitHub CLI verifica la consulta y el filtrado. Sigue pendiente ver el calendario desde la app instalada con un token fine-grained dedicado. Las pruebas de filtrado excluyen registros privados, internos y restringidos. El informe real de octocat conserva nulos en los campos de contribución.

El motor limita el directorio a 200 repositorios, los bytes a una muestra de hasta ocho repositorios y los eventos a 30 registros recientes. El historial de estrellas, seguidores y forks carece de una serie verificable. Se conservan sus valores actuales. Los topics de GitHub aportan evidencia declarada por el repositorio y no permiten medir habilidad. [Metodología completa](ADVANCED_ANALYTICS.md).

Los tags remotos comprobados son v0.1.0 y v0.2.5. La fase 02 conservaba una condición pendiente sobre el calendario. La decisión de fase 03 comunica una evaluación provisional de 96/100 para 02.6. Se dejaron pendientes v0.2.0 y v0.2.6 hasta confirmar su aprobación para etiquetar. La versión 0.3.0 queda en revisión, sin release ni tag. Repository Intelligence requiere autorización independiente.

## Versionado

La implementación se sincronizó mediante commits incrementales en el repositorio privado Perrodevs/devpulse.

| Commit | Cambio |
| --- | --- |
| c2f3968 | Métricas verificables y pruebas de periodos |
| cadf8e1 | Analytics, Compare, Technology Profile e historial con favoritos |
| 34fbd94 | Workflow manual privado de Windows x64 |
| e76db77 | Exportación nativa, cobertura de interacción y ecosistemas |
| 17d29ba | Barras de comparación por tema y semántica del historial |

El instalador de desarrollo corresponde al código de 17d29ba. Las capturas y la documentación se incorporan después de ejecutar el binario. [Historial de main](https://github.com/Perrodevs/devpulse/commits/main).

## Resultado de Windows x64

GitHub Actions terminó correctamente en windows-2022 con el target x86_64-pc-windows-msvc sobre el commit 17d29ba. Ejecutó npm ci, las 36 pruebas unitarias y la compilación Tauri/NSIS. El artefacto privado DevPulse-Windows-x64 se descargó y se identificó como instalador NSIS. Se extrajo devpulse.exe y se comprobó su cabecera PE32+ GUI x86-64. El SHA-256 de DevPulse_0.3.0_x64-setup.exe es `744da4f6e037e680cb38baa5b4661c0149ae57385a1b7562e1271f462afead28`. La validación interactiva de instalación, WebView2, Credential Manager y exportación en Windows permanece pendiente. [Ejecución y artefacto](https://github.com/Perrodevs/devpulse/actions/runs/47019186850).
