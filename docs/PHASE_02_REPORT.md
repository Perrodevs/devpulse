# DevPulse 0.2.0 · Entrega para revisión

## Resultado

A partir del código verificado de 0.1 se añadió un motor de datos públicos, conservando el dashboard demo y su sistema visual. El buscador acepta usernames y URLs de perfil. La command palette abre perfiles y el campo de búsqueda recuerda las seis cuentas consultadas con éxito. La ruta de perfil carga primero identidad y luego métricas, directorio filtrable, bytes por lenguaje, calendario y feed según disponibilidad. En producción local y en desarrollo se puede iniciar sin token.

## Evidencia de GitHub real

Lecturas REST del 2 de diciembre de 2026. Estrellas y forks incluyen los repositorios públicos propios que son forks.

| Perfil   | Hora UTC de detalle | Repositorios | Estrellas |   Forks | Seguidores | Bytes / repositorios medidos |
| -------- | ------------------- | -----------: | --------: | ------: | ---------: | ---------------------------- |
| octocat  | 19:12:18            |            8 |    22,822 | 171,281 |     25,475 | 225,111 / 8                  |
| torvalds | 19:12:21            |           13 |   271,339 |  68,149 |    334,180 | 1,525,808,487 / 8            |

La prueba real de GraphQL ejecutó la consulta y el normalizador del proveedor con el transporte de la CLI autenticada. Del 3 de diciembre de 2025 al 2 de diciembre de 2026 devolvió 365 fechas por perfil: 0 contribuciones públicas verificadas para octocat y 4,005 para torvalds. El segundo perfil requirió siete consultas por subdivisión del intervalo. La credencial de la CLI permaneció fuera del entorno de DevPulse. La vista local se comprobó en su configuración real sin GITHUB_TOKEN.

- [Octocat, escritorio](../screenshots/live-octocat-1440.png)
- [Octocat, móvil](../screenshots/live-octocat-390.png)
- [Torvalds, escritorio](../screenshots/live-torvalds-1440.png)

## Pruebas

Baseline anterior a la integración: 6 unitarias y 9 E2E aprobadas. Cierre: lint limpio, TypeScript estricto correcto, 16 unitarias Vitest aprobadas, compilación de producción correcta y 14 E2E Chromium aprobadas. Las pruebas de red automatizadas usan fixtures. Las pruebas E2E recorren búsqueda, historial, navegación entre perfiles, filtros y errores, además de la regresión de fase 01. Los perfiles reales se verificaron aparte con navegador y lecturas REST. Las capturas móviles usan viewport emulado. El servidor de desarrollo conservó el puerto 4173 mientras Playwright inició y cerró su servidor temporal en 4182.

## Cambios

| Área                      | Archivos o directorios principales                                                                                                                  |
| ------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| Motor y contratos         | src/data/github/{client,provider,normalize,contributions}.ts, src/domain/{model,github}.ts y src/lib/username.ts                                    |
| Rutas y presentación      | src/app/api/developer/[username]/route.ts, src/app/developer/[username]/page.tsx, src/features/LiveWorkspace.tsx y src/components/ProfileSearch.tsx |
| Componentes reutilizados  | Profile, Shell, Palette, Workspace, Repositories, Languages, Heatmap, métricas y estilos                                                            |
| Pruebas, configuración    | tests/unit/github.test.ts, tests/e2e/profiles.spec.ts, tests/e2e/workspace.spec.ts, playwright.config.ts, .env.example y package*.json              |
| Documentación y evidencia | README, AGENTS, CHANGELOG, ARCHITECTURE, ROADMAP, GITHUB_ENGINE, DATA_METHODOLOGY, este informe y screenshots/live-*.png                            |

## Seguridad y aceptación

Se verificaron búsqueda pública, datos asociados a cada perfil, filtrado de privacidad, estados de cuota/error, cero frente a indisponible, separación de credenciales, modo sin token y preservación de la demo. Las solicitudes tienen origen fijo, validación en servidor, timeouts y límites de trabajo. La revisión de los chunks estáticos de producción no encontró referencias a GITHUB_TOKEN ni al encabezado Bearer de la integración. Solo se versiona .env.example vacío de credenciales.

Queda pendiente la aprobación del supervisor para el tag v0.2.0. El servidor de desarrollo de esta entrega funciona sin credencial propia: para ver el calendario en esa instancia se necesita configurar un token de lectura pública según el README. Los límites de muestreo, caché local y cuota anónima están documentados. El repositorio permanece privado y el servicio se ejecuta en loopback.

[Arquitectura y endpoints](GITHUB_ENGINE.md) · [Metodología](DATA_METHODOLOGY.md) · [Configuración](../README.md) · [Historial de cambios](../CHANGELOG.md)
