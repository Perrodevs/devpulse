# Cómo se calculan los datos

## Identidad y repositorios

La cifra de repositorios corresponde a public_repos del perfil. Estrellas y forks suman los contadores de todos los repositorios públicos cuyo propietario coincide con la cuenta, incluidos los forks que posee. El origen de cada repositorio se identifica por separado. Se deduplican por nombre dentro de la cuenta. Para publicar totales debe coincidir la cantidad observada con el contador del perfil y completarse la lectura. Ante truncamiento, error o discrepancia, el directorio puede mostrar filas comprobadas y los totales quedan indisponibles. GitHub puede cambiar durante la paginación, así que las lecturas no constituyen una transacción.

## Lenguajes

Se suman los bytes de las respuestas de lenguajes disponibles. El porcentaje es 100 × bytes del lenguaje / bytes totales medidos. Se consultan hasta los ocho repositorios con más estrellas dentro de la lista recuperada, con desempate por nombre. Se incluyen repositorios originales, forks y archivados. Un mapa vacío válido aporta cero bytes y cuenta como repositorio analizado. Un fallo deja el desglose de ese repositorio sin verificar. Se informa cobertura frente al total del perfil. En cuentas grandes esta selección puede favorecer los proyectos más populares. Los bytes miden volumen de código clasificado por GitHub, no horas ni dominio profesional.

## Calendario público

La ventana termina en la fecha UTC de consulta. Se recorren los últimos doce meses por fechas de calendario. La interfaz recorta el mismo conjunto a tres, seis o doce meses. Se cuentan commits mediante commitCount y una unidad por issue, pull request, revisión de pull request y creación de repositorio. Cada registro requiere isRestricted=false y visibilidad PUBLIC de su repositorio. No se consume el agregado contributionCalendar, ni se distribuyen contribuciones privadas entre días. La actividad de organizaciones o tipos sin una colección verificable puede quedar indisponible.

La consulta lee hasta 50 grupos de repositorios con commits y 100 registros por conexión. Comprueba pageInfo y el número de grupos contra totalRepositoriesWithContributedCommits. Si hay truncamiento, divide el rango en dos intervalos UTC disjuntos, hasta tres niveles. Si una parte sigue incompleta o no se puede validar, todo el calendario queda indisponible. Un día sin registros en una consulta completa vale cero. Las rachas cuentan secuencias de fechas UTC consecutivas dentro del periodo. La racha actual termina en el último día consultado. Las cifras pueden diferir del perfil de GitHub por las categorías incluidas, privacidad, zona horaria y momento de actualización.

## Actividad y tendencias

El feed toma la primera página de 30 eventos de la cuenta e incluye pushes, pull requests, issues, releases, forks, estrellas otorgadas, cambios de repositorio a público y creación de repositorios. Excluye creación de ramas y tags. Un feed vacío describe esa ventana. GitHub documenta hasta 300 eventos en los últimos 30 días y posibles retrasos de hasta seis horas. Los eventos recientes no reconstruyen el calendario. El modo real no muestra tendencias históricas inventadas. [Events API](https://docs.github.com/en/rest/activity/events)

## Fecha de lectura

Last refreshed indica la lectura más reciente de la sección mostrada. Los datos de perfil y detalle tienen TTL independientes. La demo conserva su snapshot fijo de diciembre de 2025.
