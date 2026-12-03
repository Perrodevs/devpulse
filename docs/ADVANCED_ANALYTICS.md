# Metodología de Analytics y Compare

El perfil de origen, la hora de consulta, el intervalo UTC y el estado de cobertura viajan en cada exportación. El selector acepta los últimos 30 o 90 días, los últimos seis o doce meses y un intervalo personalizado dentro de la ventana anual. Los extremos se incluyen. En Compare ambas columnas usan el mismo intervalo, con cierre en la fecha de consulta común más reciente disponible para ambos perfiles.

| Medida | Cálculo y cobertura |
| --- | --- |
| Contribuciones públicas | Suma del calendario verificado por el motor público. Cada día del intervalo debe existir exactamente en secuencia. Una discontinuidad o ausencia de autenticación deja indisponible todo el grupo de métricas |
| Días activos y promedio | Cuenta de días con al menos una contribución. El promedio divide el total entre esos días. Con cero días activos el promedio queda indefinido |
| Rachas | La actual termina en el último día seleccionado. La mayor es la secuencia positiva más larga dentro del intervalo. Una racha que cruza el inicio se recorta |
| Tendencias | Se agrupan los mismos días por mes UTC, semana que empieza en lunes, o día de la semana. La primera y la última agrupación pueden cubrir solo parte del mes o semana |
| Repositorios | Directorio del propietario validado en REST. La ficha especifica cuántos se recuperaron frente al total público. Originales, forks, archivados, lenguajes y licencias describen ese directorio |
| Creación y edad | El mes de creación procede de created_at y se filtra por el periodo. La edad corresponde a días transcurridos entre creación y consulta |
| Actividad pública | Muestra de hasta 30 eventos públicos recientes del actor. Puede incluir proyectos ajenos. Un intervalo sin registros en esta muestra no demuestra inactividad |
| Estrellas y forks | Valores actuales de cada repositorio. Los totales del perfil requieren directorio completo. En Compare cada par de barras comparte escala para esa métrica |
| Tecnología | El mapa de bytes cubre hasta ocho repositorios seleccionados por el motor. El filtro encuentra lenguajes primarios y lenguajes con bytes positivos. Los ecosistemas provienen de coincidencias literales con topics tecnológicos declarados por el repositorio |
| Seguidores | Conteo del perfil en la consulta, independiente del periodo |

Las distribuciones, tamaños de muestras y notas se incluyen en el informe. Los bytes aportan evidencia de volumen de código. Las gráficas admiten foco y exploración con teclado. La tabla de repositorios permite consultar las cifras y ordenar por estrellas o fecha de actualización.

## Persistencia y archivos

Developers conserva usuarios visitados, fecha de última visita y favoritos en la webview. La migración de nombres antiguos muestra fecha desconocida. Limpiar el historial conserva los favoritos y elimina sus fechas. Remove elimina la entrada individual.

JSON conserva tipos, fechas, valores nulos y series. CSV incluye una fila por campo con su ruta y escapa valores interpretables como fórmulas. Markdown incluye un resumen y el detalle. En escritorio, un comando abre un diálogo nativo, crea un archivo temporal en el destino elegido y reemplaza el archivo tras escribir el informe completo. La vista de navegador usa descargas. Las exportaciones se construyen exclusivamente a partir del modelo de análisis.

[Motor público](GITHUB_ENGINE.md) · [Metodología de las fuentes](DATA_METHODOLOGY.md) · [Evidencia de la fase](PHASE_03_REPORT.md).
