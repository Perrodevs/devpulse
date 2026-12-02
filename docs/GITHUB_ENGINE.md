# Motor de datos de GitHub

El navegador llama a `/api/developer/[username]?section=profile` y después a `section=details`. La primera respuesta permite renderizar la identidad mientras se completa la segunda. Las vistas en `/developer/[username]` son compartibles. El contrato genérico DataProvider conserva el proveedor demo de 0.1 y admite el proveedor de perfiles públicos.

| Llamada oficial                     | Uso y controles                                                                                                                                                                                              |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| GET /users/{login}                  | Identidad y contadores públicos. Verifica login, tipo y tipos de campos.                                                                                                                                     |
| GET /users/{login}/repos            | Dos páginas de hasta 100 filas, orden estable por nombre, propietario coincidente, visibility=public y private=false.                                                                                        |
| GET /repos/{owner}/{repo}/languages | Bytes por lenguaje de hasta ocho repositorios de la lista. Dos lecturas simultáneas.                                                                                                                         |
| GET /users/{login}/events/public    | Hasta 30 eventos recientes. Verifica public=true y actor.                                                                                                                                                    |
| POST /graphql                       | contributionsCollection con variables tipadas y credencial propia del servidor. Consulta exclusivamente los campos de procedencia, visibilidad, restricción, fecha y cantidad necesarios para el calendario. |

REST se consulta anónimamente incluso si hay token. Esto mantiene pública la vista del perfil y el endpoint de bytes, cuya respuesta no incluye visibilidad. GraphQL recibe la credencial solo en el encabezado del servidor. Las URL de entrada se convierten primero en un login. El cliente fija api.github.com, rechaza redirecciones y no navega a webs de perfiles. El avatar lo carga el navegador desde el host oficial. Las URLs de sitios se restringen a HTTP(S) y React escapa el texto.

## Límites y caché

MemoryCache implementa la interfaz asíncrona Cache, con TTL configurable (30–3600 segundos, 300 por defecto) y hasta 128 entradas por sección. SharedReads reúne solicitudes simultáneas de la misma clave. Cancelar un lector no interrumpe a los demás, y al salir el último se cancela el trabajo. Timeout de 9 segundos por petición y 45 segundos por sección. La vista impide refrescos hasta expirar la muestra. Tras errores de cuota respeta el tiempo de espera comunicado.

El proceso admite hasta seis trabajos activos por sección, doce peticiones salientes simultáneas y cincuenta inicios de petición por minuto. GitHub impone además cuotas propias. El cliente suspende llamadas del recurso afectado ante agotamiento, Retry-After o rate limit GraphQL. Los errores se normalizan sin devolver cuerpos remotos, cabeceras privadas ni stacks. Los fallos de enriquecimiento conservan los campos verificados. Una consulta de perfil fallida muestra su estado explícito.

Estos límites y el registro de trabajos son locales al proceso. Para varias instancias harían falta caché, cuotas y coordinación compartidas. La interfaz de caché permite incorporar un adaptador Redis sin cambiar las vistas. La aplicación local no requiere infraestructura adicional.

Documentación oficial consultada: [usuarios](https://docs.github.com/en/rest/users/users#get-a-user), [repositorios y lenguajes](https://docs.github.com/en/rest/repos/repos), [eventos](https://docs.github.com/en/rest/activity/events), [cuotas REST](https://docs.github.com/en/rest/using-the-rest-api/rate-limits-for-the-rest-api), [tipos GraphQL de usuarios](https://docs.github.com/en/graphql/reference/users) y [esquema público](https://docs.github.com/public/fpt/schema.docs.graphql).
