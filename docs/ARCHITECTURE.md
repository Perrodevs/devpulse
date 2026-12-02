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

El snapshot termina el 31 de diciembre de 2025 UTC. Los periodos son los últimos 3, 6 o 12 meses de ese año. Las contribuciones y la cronología se filtran por periodo. Repositorios, seguidores, estrellas y lenguajes describen el snapshot final. Las minigráficas representan muestras del periodo. El porcentaje por lenguaje representa volumen de código simulado. El calendario usa fechas UTC y una semilla fija.

La paleta consulta un índice de nombres recibido del servidor. La búsqueda de repositorios combina texto, topics y lenguaje. El tema se guarda en localStorage. No hay cuenta, cookies de sesión, API externa ni configuración secreta.
