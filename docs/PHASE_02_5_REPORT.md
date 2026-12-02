# DevPulse 0.2.5 · Personalización y bienvenida

Se entregan seis temas con aplicación inmediata y persistencia local, cinco pasos de bienvenida, recorrido contextual opcional y Settings con apariencia, movimiento, ayuda, restauración y versión. Se conserva el motor público de GitHub. El producto se orienta a escritorio y la vista para revisión continúa disponible en loopback con HMR.

## Cierre de fase 02

Sobre el commit 4fa7842 se repitieron lint, typecheck, build, 16 pruebas unitarias y 14 E2E con éxito. Se revisó publicDays y se ejecutó la prueba que incluye nodos públicos, privados, internos y restringidos. El normalizador exige PUBLIC y descarta isRestricted. Un origen o una colección incompletos impiden mostrar el calendario.

La aplicación activa informó que requiere un token de servidor. Se solicitó al Product Owner configurar GITHUB_TOKEN de lectura pública en .env.local. La prueba GraphQL real con la CLI de la fase 02 figura en su informe. Sigue pendiente comprobar el calendario autenticado desde esta instancia con una credencial de mínimo privilegio. Se conserva el estado indisponible y el tag v0.2.0 queda pendiente.

## Evidencias visuales

Capturas reales de Chromium en 1440×900, salvo la captura móvil de 390×844 y el recorte del selector. Los seis temas se inspeccionaron sobre la demo y se aplicaron al perfil REST real de octocat. En cada caso se verificaron la identidad mostrada y el color calculado de las tarjetas.

| Temas              | Capturas del dashboard                                                                                                      |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------- |
| Obsidian, Ember    | [Obsidian](../screenshots/phase-02-5/dashboard-obsidian.png) · [Ember](../screenshots/phase-02-5/dashboard-ember.png)       |
| Midnight, Terminal | [Midnight](../screenshots/phase-02-5/dashboard-midnight.png) · [Terminal](../screenshots/phase-02-5/dashboard-terminal.png) |
| Dracula, Paper     | [Dracula](../screenshots/phase-02-5/dashboard-dracula.png) · [Paper](../screenshots/phase-02-5/dashboard-paper.png)         |

[Bienvenida](../screenshots/phase-02-5/welcome-1.png) · [Temas](../screenshots/phase-02-5/welcome-2.png) · [Perfil](../screenshots/phase-02-5/welcome-3.png) · [Datos](../screenshots/phase-02-5/welcome-4.png) · [Inicio](../screenshots/phase-02-5/welcome-5.png)

[Selector](../screenshots/phase-02-5/theme-selector.png) · [Settings](../screenshots/phase-02-5/settings.png) · [Móvil](../screenshots/phase-02-5/mobile-welcome.png) · [Octocat real](../screenshots/phase-02-5/live-midnight.png) · [Tour](../screenshots/phase-02-5/tour-heatmap.png) · [Recorrido grabado en MP4](../screenshots/phase-02-5/guided-tour.mp4)

## Verificación de entrega

| Comprobación                     | Resultado                                                          |
| -------------------------------- | ------------------------------------------------------------------ |
| npm run lint y npm run typecheck | Correctos                                                          |
| npm run test                     | 28 pruebas aprobadas                                               |
| npm run build                    | Build de producción correcto                                       |
| npm run e2e                      | 20 pruebas aprobadas en Chromium                                   |
| Revisión de móvil                | Bienvenida con seis opciones, sin overflow horizontal en 390×844   |
| Datos públicos reales            | Perfil de octocat y dashboard REST comprobados en las seis paletas |

Las pruebas cubren los temas antes de pintar y tras hidratación, migración de preferencias, datos inválidos, movimiento reducido del sistema y local, primer inicio, omisión, finalización, repetición, búsqueda, navegación por teclado y tour en ventana redimensionada. Se comprobó que el recorrido salta el calendario indisponible y se cierra al navegar. Las pruebas funcionales de la fase anterior se ejecutan como visitas recurrentes. Las de primer inicio usan almacenamiento vacío. Los E2E que simulan respuestas de GitHub están separados de la inspección con REST real.

## Estado de entrega

Rama main del repositorio privado Perrodevs/devpulse. Commits incrementales de implementación: 541ad82 (temas), df25f4d (bienvenida, ajustes y tour), 0baeceb (regresión y ajuste del resaltado). El commit de documentación y evidencia se identifica en el historial de main. El tag v0.2.5 requiere aprobación del supervisor.

El entorno verificado es Chromium sobre macOS, con pantalla móvil emulada. La validación nativa de escritorio permanece pendiente para la fase 02.6. Los perfiles nuevos dependen de la red y la cuota de GitHub. El almacenamiento de preferencias pertenece al origen del navegador.

[Motor de temas](THEME_ENGINE.md) · [Bienvenida y tutorial](ONBOARDING.md) · [Plan técnico para escritorio](DESKTOP_MIGRATION_PLAN.md)
