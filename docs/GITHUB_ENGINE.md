# Motor público de GitHub

Desde la ventana nativa, workspaceResponse usa el mismo proveedor TypeScript que la preview. GitHubClient y SharedReads coordinan errores, cancelación, cuotas y trabajos compartidos. La capa IPC transforma cada lectura en una operación tipada. Rust construye las peticiones a api.github.com y bloquea redirecciones. En la preview, Vite atiende dos secciones de /api/developer/{usuario}, profile y details, con REST anónimo.

| Operación | Fuente y límite |
| --- | --- |
| Identidad | GET /users/{login}, con validación de identidad y campos |
| Repositorios | Dos páginas de hasta 100 repositorios. Contrasta propietario, private y visibility |
| Lenguajes | GET /repos/{owner}/{repo}/languages para hasta ocho repositorios, dos lecturas a la vez |
| Actividad | GET /users/{login}/events/public, hasta 30 eventos. Comprueba actor y marca pública |
| Calendario | Consulta GraphQL fija con login, from y to validados. Requiere el token del almacén del sistema |

## Credenciales y procedencia

Las peticiones REST siempre salen anónimas. La credencial se usa únicamente con la consulta fija de GitHub GraphQL. Rust descarta registros privados, internos y restringidos, y reconstruye únicamente los campos públicos que requiere el normalizador. Una procedencia desconocida, un error GraphQL o una respuesta incompleta deja la métrica indisponible. El normalizador vuelve a validar tipos y fechas UTC. La subdivisión intenta resolver respuestas paginadas antes de abandonar un calendario incompleto. [Reglas de conteo](DATA_METHODOLOGY.md) · [Conexión y permisos](CREDENTIAL_SECURITY.md).

## Cuotas, cancelación y caché

Hay un timeout de 9 segundos por petición y 45 por sección. El proveedor comparte lecturas de la misma clave. Cuando sale el último lector, cancela la petición, incluido el transporte nativo. Se admiten hasta seis trabajos activos por sección, doce peticiones en vuelo y cincuenta inicios por minuto. El motor reconoce agotamiento, Retry-After y límites GraphQL comunicados dentro de HTTP 200. Settings muestra la cuota que GitHub devolvió en la última lectura de cada recurso.

Los resultados normalizados viven cinco minutos en memoria, hasta 128 entradas por sección. En escritorio las respuestas REST anónimas también persisten hasta cinco minutos, con un máximo de 80 entradas y 500 000 caracteres por entrada. Cada lectura persistida se valida otra vez al pasar por el proveedor. Las respuestas GraphQL quedan fuera del almacenamiento persistente. Limpiar la caché invalida los resultados y descarta escrituras pendientes de la generación anterior.

Fuentes oficiales de la API. [Usuarios](https://docs.github.com/en/rest/users/users#get-a-user) · [Repositorios](https://docs.github.com/en/rest/repos/repos) · [Eventos](https://docs.github.com/en/rest/activity/events) · [Cuotas](https://docs.github.com/en/rest/using-the-rest-api/rate-limits-for-the-rest-api) · [Esquema GraphQL](https://docs.github.com/public/fpt/schema.docs.graphql).
