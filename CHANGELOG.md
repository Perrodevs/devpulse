# Changelog

## Unreleased

- Load chart components on demand to keep Recharts out of the entry bundle.
- Add Repository Doctor with weighted coverage and local JSON and Markdown reports.
- Rank filtered projects locally and explain priority points, with a quick wins filter.

## 1.0.0-beta.1 · First public beta

- [Primera beta publicada](https://github.com/Perrodevs/devpulse/releases/tag/v1.0.0-beta.1) desde 59f1e6a. Los hashes de los paquetes y los resultados completos figuran en docs/PHASE_07_REPORT.md.
- Guía de instalación de la beta, matrices de compatibilidad y normas de participación.
- Validación para pull requests y empaquetado manual por plataforma con permisos de lectura.
- Licencia MIT de Perrodevs y avisos de terceros incluidos en la distribución.

- La confirmación cloud en macOS se cierra cuando vence o se cancela su solicitud.

- Compare muestra eventos públicos recientes cuando falta cobertura del calendario, y redondea los porcentajes de lenguaje con su unidad. El feed incluye estrellas otorgadas y cambios de repositorio a público. Los ejes de conteos usan enteros.

## 0.6.0 · Security and release readiness

- DMG Apple Silicon y NSIS Windows x64 de revisión. Se documentaron auditoría, privacidad, atribuciones y criterios para la publicación.
- Pruebas de cancelación con Ollama real y de campos públicos no confiables. Medición de arranque, memoria y CPU por ciclo nativo.
- La recuperación sin conexión descarta evidencias con fechas futuras y respeta un borrado concurrente.
- La limpieza de caché incluye snapshots de Insights. Analytics conserva datos parciales como desconocidos y la preview limita el tamaño de las respuestas GitHub.
- El token de GitHub se introduce en el diálogo nativo. Las solicitudes cloud requieren confirmación nativa antes de salir.

## 0.5.0 · Hybrid AI Insights

- README e informe con diagrama, capacidades y capturas reales de Insights, Settings y Ollama en macOS.
- El adaptador de LM Studio solicita el esquema JSON de la respuesta; el adaptador compatible personalizado valida el JSON a la vuelta.
- Briefings generativos con referencias y enfoques validados; pruebas de contratos simulados, cancelación, llavero y Ollama real.
- Insights y Settings permiten preparar contexto, autorizar una generación, cancelar, volver a Built-in y exportar o borrar el historial local.
- Transporte nativo de Ollama y APIs compatibles, control de destino, cancelación y credenciales por endpoint en el almacén del sistema.
- Interpretación determinista de perfiles, repositorios, tecnologías y comparaciones.
- Contratos tipados para proveedores y selección de evidencias verificables.

## 0.4.0 · Repository Intelligence

- Presentación en inglés con insignias locales, cinco capturas verificadas, matriz de capacidades por autenticación y soporte por plataforma.
- Comparación de dos repositorios públicos con las barras de Compare Developers y cobertura por repositorio.
- Explorer permite abrir owner/repository, volver a los resultados de la sesión y consultar indicadores de mantenimiento.
- Lecturas REST anónimas de repositorios con validación pública, caché y cobertura independiente por sección.

## 0.3.0 · Advanced Developer Analytics

- Evidencia nativa de Analytics, comparación pública y exportaciones. Informe de pruebas, límites y metodología de la fase 03.
- Compare usa el acento del tema activo y el historial excluye favoritos cuya fecha de visita se borró.
- Exportaciones JSON, CSV y Markdown con diálogo de guardado nativo, evidencia de ecosistemas por topics y pruebas de los seis temas.
- Compilación manual de Windows x64 con instalador NSIS como artefacto privado.
- Analytics y Compare muestran datos por periodo, Technology Profile y cobertura por perfil. Developers guarda favoritos e historial local.
- Métricas por intervalos UTC, cobertura explícita, series semanales y mensuales y agregados de repositorios propios.

## 0.2.6 · Desktop Foundation

- Guías de compilación y credenciales, informe con capturas y resultados por plataforma. El calendario con token fine-grained propio y la ejecución en Windows quedan pendientes de prueba.
- Fast Refresh permite ver ediciones de componentes React en la preview sin recargar el documento. Comprobado en el servidor del proyecto.
- Bundle macOS firmado ad hoc e instalador NSIS por usuario configurado para Windows. La revisión de dependencias sustituyó chrono por time.
- GitHub Connection valida la credencial antes de guardarla en el llavero del sistema. El motor Rust limita las operaciones a GitHub y filtra la procedencia de cada contribución antes de entregarla al dashboard.
- Caché local de REST público y controles para limpiar caché e historial. Modo anónimo verificado en la app nativa.
- Shell React/Vite empaquetable, navegación local, iconos de escritorio y configuración Tauri 2.
- Checkpoint verificado y decisión de migrar el shell de Next.js a Vite/Tauri 2.

## 0.2.5 · Aprobación provisional del supervisor (95/100)

- La bienvenida de cinco pasos permite seleccionar tema, consultar un perfil público o elegir la demo. Settings y la paleta permiten repetir la bienvenida y el tutorial contextual sobre seis controles del dashboard.
- Galería de los seis temas, cinco pasos de bienvenida y vídeo del tour. Plan documentado de migración a escritorio.
- Pruebas de primer inicio, preferencias, accesibilidad y navegación. El recorrido resalta tarjetas concretas incluso en directorios largos.
- Seis temas semánticos con selector, persistencia y migración de la preferencia anterior.

## 0.2.0 · Pendiente de aprobación

- Integración real comprobada en octocat y torvalds por REST y GraphQL. Evidencias de escritorio y móvil incluidas en el informe.
- Manejo diferenciado de credenciales rechazadas y cuotas GraphQL, incluso con respuesta HTTP 200.
- Perfiles compartibles, búsqueda con historial local, métricas verificadas, directorio filtrable y estados parciales. Vista de desarrollo separada de las pruebas E2E.
- Motor GitHub con validación de recursos públicos, caché, cancelación y degradación por sección.
- Repositorio privado, protocolo de commits verificados y vistas locales con HMR.

## 0.1.0

- Dashboard, shell responsive, proveedor demo, búsqueda, filtros, métricas, calendario y pruebas de la fase 01. Aprobación provisional del supervisor (92/100).
