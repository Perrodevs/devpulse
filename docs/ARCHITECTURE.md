# Arquitectura

Next.js App Router resuelve las ocho vistas mediante una ruta opcional con segmentos validados. Una ruta desconocida produce 404. El layout compartido mantiene navegación, apariencia y búsqueda entre vistas. Los componentes de servidor esperan al proveedor y entregan objetos serializables a la interfaz. Suspense muestra la carga y la frontera de lectura convierte una respuesta vacía o una excepción en una vista recuperable.

| Directorio            | Responsabilidad                                          |
| --------------------- | -------------------------------------------------------- |
| src/app               | Layout, rutas, metadatos y estilos                       |
| src/config            | Registro de navegación                                   |
| src/domain            | Contratos de datos y proveedor                           |
| src/data              | Fixture determinista y proveedor de demostración         |
| src/features          | Dashboard, directorio, calendario, lenguajes y actividad |
| src/components        | Shell, paleta, identidad, métricas y estados             |
| src/lib               | Formato, periodos, niveles y filtrado                    |
| tests/unit, tests/e2e | Invariantes y flujos de usuario                          |
| screenshots           | Capturas reales del navegador                            |

En la demostración, el snapshot termina el 31 de diciembre de 2025 UTC. Los periodos son los últimos 3, 6 o 12 meses de ese año. Las contribuciones y la cronología se filtran por periodo. Repositorios, seguidores, estrellas y lenguajes describen el snapshot final. Las minigráficas representan muestras del periodo. El porcentaje por lenguaje representa volumen de código simulado. El calendario usa fechas UTC y una semilla fija.

En la demo, la paleta consulta un índice de nombres recibido del servidor. La búsqueda de repositorios combina texto, topics y lenguaje. El tema se guarda en localStorage. La demo funciona sin credenciales.

## Fase 02

App Router resuelve /developer/[username] antes de la ruta genérica. LiveWorkspace carga perfil y detalle de forma progresiva y cancela peticiones cuando cambia la cuenta. Reutiliza el shell, identidad, directorio, calendario y visualización de lenguajes. El origen demo o GitHub queda identificado en el shell. ProfileSearch conserva solo usernames públicos de consultas exitosas.

El handler src/app/api/developer/[username]/route.ts valida la entrada y delega en src/data/github/provider.ts. El cliente externo concentra origen, timeout y cuotas. normalize.ts verifica respuestas con Zod y convierte campos REST al dominio. contributions.ts verifica y agrupa registros GraphQL. src/domain/github.ts define los tipos serializables y DataProvider admite contratos de entrada y salida por proveedor. Las vistas no importan clientes externos ni tokens.

[Motor y endpoints](GITHUB_ENGINE.md) · [Criterios de cálculo](DATA_METHODOLOGY.md)

## Fase 02.5

El modelo de preferencias y el catálogo viven en src/preferences. El layout inicializa los atributos visuales antes de pintar. El store del cliente difunde los cambios mediante useSyncExternalStore. Las dos vistas del selector reutilizan ThemePicker. El shell monta Guidance, que coordina bienvenida y tutorial con la navegación. Settings y la paleta pueden solicitar una guía sin modificar el estado del motor de GitHub. La búsqueda de bienvenida reutiliza el endpoint público de identidad.

[Motor de temas](THEME_ENGINE.md) · [Interacción y foco](ONBOARDING.md) · [Adaptación futura a escritorio](DESKTOP_MIGRATION_PLAN.md)
