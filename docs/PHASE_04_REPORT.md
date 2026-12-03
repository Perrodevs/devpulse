# DevPulse 0.4.0 · Repository Intelligence

La fase 04 añade exploración y comparación de repositorios públicos desde el navegador de desarrollo y la aplicación de escritorio. Espera revisión del supervisor.

## Qué se puede comprobar

- En **Repository Explorer**, abre `octocat/Hello-World`. La misma ficha se puede abrir desde el directorio de un perfil público. El listado conserva hasta 50 repositorios por sesión y permite buscar por nombre, descripción o topic, filtrar por archivo y ordenar por estrellas, forks, actualización o nombre.
- La ficha muestra metadatos, lenguajes por bytes, última release estable, actividad pública e indicadores de documentación. Los watchers provienen de `subscribers_count`. El contador de trabajo abierto incluye issues y pull requests. La disponibilidad de un README o de una guía refleja la detección de GitHub. Un fallo parcial conserva las demás secciones.
- **Compare repositories** usa las barras de Compare Developers y presenta licencias, antigüedad, última actividad, documentación, release y lenguajes por proyecto. Cada indicador mantiene su propia cobertura.
- En macOS Apple Silicon, la ventana Tauri 0.4.0 cargó `octocat/Hello-World` por REST anónimo. La ficha mostró 1 746 watchers, un README detectado y ausencia de release estable en el momento de la consulta. Desde esa ficha se abrió la comparación con `octocat/Spoon-Knife` y se verificó la presencia de ambos repositorios. [Captura de la ficha nativa](assets/repository-intelligence.webp)

## Implementación y presentación

| Bloque | Archivos principales y decisión |
| --- | --- |
| Transporte GitHub | `src-tauri/src/github.rs`, `src/desktop/transport.ts`, `src/data/github/intelligence.ts`, `vite.config.ts`. Operaciones fijas y anónimas. La identidad pública se valida antes de las cuatro lecturas complementarias. Las solicitudes concurrentes comparten trabajo y caché. |
| Navegación y detalle | `src/features/repository/Explorer.tsx`, `src/features/repository/useRepository.ts`, `src/desktop/main.tsx`. La URL identifica al repositorio y los resultados de la sesión sobreviven a la navegación. |
| Comparación y pruebas | `src/features/repository/RepositoryCompare.tsx`, `src/components/ComparisonMetric.tsx`, `tests/unit/intelligence.test.ts`, `tests/e2e/repository.spec.ts`. Escala común por métrica y datos faltantes identificados por repositorio. |
| Presentación | El [README principal](../README.md) está en inglés e incluye el icono real, insignias descriptivas, matriz con y sin token, evidencia por plataforma, instalación y roadmap. Cinco capturas WebP documentan la [ficha](assets/repository-intelligence.webp), el [dashboard](assets/dashboard.webp), [Analytics](assets/analytics.webp), [Compare Developers](assets/compare-developers.webp) y los [temas](assets/themes.webp). |

## Verificación y límites

Las pruebas específicas cubrieron validación de nombres y visibilidad pública, caché, ausencia del encabezado de autorización, campos faltantes, archivo, cuota, fallo de red, búsqueda y comparación. La suite final pasó en macOS arm64: ESLint, TypeScript, 40 pruebas unitarias, build de Vite, 23 E2E de Playwright, rustfmt, Clippy y cinco pruebas Rust. Las dos pruebas Rust optativas de GraphQL con credencial quedaron omitidas. Se verificaron los destinos relativos del README y la decodificación de sus imágenes locales.

El calendario autenticado desde Settings con un token dedicado y la prueba interactiva de Windows siguen pendientes. La actividad de un repositorio se limita a cinco eventos públicos y la release corresponde a la última estable que identifica GitHub. La compilación de instaladores, la creación de tags y el lanzamiento público quedan fuera de esta entrega.

## Historial de la entrega

| Commit | Alcance |
| --- | --- |
| `356790b` | Motor público de repositorios |
| `00d0f69` | Explorer e indicadores de mantenimiento |
| `8c1dc05` | Comparación pública y pruebas de interfaz |
| `853dd4c` | README, capturas optimizadas, changelog y documentación |
| [Historial de las insignias](https://github.com/Perrodevs/devpulse/commits/main/docs/badges/desktop.svg) | Insignias locales verificadas, independientes del servicio de imágenes externo |

La vista local usa Vite con HMR en el puerto 4173. La ruta directa es `/explorer/octocat/hello-world`.
