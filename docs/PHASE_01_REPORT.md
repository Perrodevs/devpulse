# DevPulse v0.1.0 · Informe de fase 01

## Entrega

Aplicación Next.js local con una vista general, ficha de desarrollador, directorio de repositorios, analítica, configuración y ayuda. Compare y AI Insights tienen rutas navegables que explican su alcance futuro. La interfaz está en inglés conforme a las etiquetas del encargo. La documentación técnica está en español.

## Implementación y aceptación

| Requisito                          | Entrega o evidencia                                                                                                                                                                                                             |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Arquitectura y datos               | App Router, TypeScript estricto y contrato asíncrono DataProvider. Los componentes reciben un snapshot serializable. La [arquitectura](ARCHITECTURE.md) incluye el árbol por responsabilidad.                                   |
| Sistema visual                     | Tokens centrales, dos temas, Geist local, iconos Lucide, avatar y curvas originales. Diálogos y controles nativos mantienen bajas las dependencias.                                                                             |
| Dashboard                          | Identidad, ubicación, fecha de alta, cuatro tarjetas de métricas con tendencia, seguidores y seguidos, calendario de doce meses, distribución de código, tarjetas con metadatos y topics, actividad reciente en una cronología. |
| Interacciones                      | Paleta global, búsqueda de texto y topics, filtro por lenguaje, tres órdenes, periodos de 3/6/12 meses, detalle por fecha, navegación y apariencia persistente.                                                                 |
| Accesibilidad y responsive         | Navegación por teclado, botón para saltar al contenido, foco visible, flechas dentro del calendario, diálogos nativos y menú móvil. E2E en cinco resoluciones sin overflow horizontal.                                          |
| Estados                            | El proveedor simula espera, respuesta vacía y excepción. Settings enlaza los tres escenarios. Playwright verifica carga, recuperación y ausencia de resultados al filtrar.                                                      |
| Privacidad                         | Datos locales ficticios, sin autenticación, tokens ni llamadas a GitHub o IA.                                                                                                                                                   |
| Comparación directa con referencia | Pendiente. El único adjunto disponible fue el texto del encargo. Se usaron sus indicaciones de composición, densidad y paleta.                                                                                                  |

## Dependencias verificadas

Next.js 16.5.0, React y React DOM 19.3.1, Geist 1.9.2, Lucide React 0.577.0 y Recharts 3.11.3. Herramientas de desarrollo: TypeScript 5.9.3, Tailwind y su plugin PostCSS 4.3.5, PostCSS 8.5.34, ESLint 9.39.5 con configuración Next 16.5.0, Prettier 3.10.1, Vitest 4.1.12 y Playwright Test 1.65.2. Tipos de Node, React y React DOM en devDependencies. El lockfile fija las versiones exactas. npm informó que la rama ESLint 9 ya terminó su soporte, conviene revisar la compatibilidad de plugins al actualizarla.

## Verificación local

Entorno de ejecución macOS Apple Silicon, Node 26.13.0 y npm 11.20.0.

| Comando           | Resultado                                        |
| ----------------- | ------------------------------------------------ |
| npm run lint      | Correcto                                         |
| npm run typecheck | Tipos de rutas generados y tsc estricto correcto |
| npm run test      | 6 pruebas unitarias aprobadas                    |
| npm run build     | Compilación de producción correcta               |
| npm run e2e       | 9 pruebas en Chromium aprobadas                  |

Se verificaron el cambio de periodo y el detalle de fecha con teclado, la búsqueda global hasta el directorio filtrado, controles de directorio, persistencia del tema, barra colapsable, ruta futura, estados de datos y navegación móvil. Se renderizó el dashboard en 1440×900, 1920×1080, 390×844, 768×1024 y 1024×768. Se revisaron visualmente las tres capturas solicitadas.

- [Escritorio 1440×900](../screenshots/dashboard-1440x900.png)
- [Escritorio 1920×1080](../screenshots/dashboard-1920x1080.png)
- [Móvil 390×844](../screenshots/dashboard-390x844.png)

## Límites y fase siguiente

Los resultados E2E corresponden a Chromium y viewports emulados. La muestra incluye un solo perfil y un año completo hasta el cierre de 2025. El estado actual del perfil permanece fijo al cambiar el periodo de actividad. La revisión visual directa contra la referencia requiere recibir la imagen.

El [README](../README.md) detalla ejecución y validación. Para la próxima fase, acordar cómo se calcularán y almacenarán las métricas públicas, especialmente el histórico de estrellas y seguidores, antes de sustituir el proveedor. El [roadmap](ROADMAP.md) identifica las funciones pendientes de autorización.
