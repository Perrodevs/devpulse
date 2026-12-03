# DevPulse 0.5.0 · Hybrid AI Insights

## Entrega

La fase 05 añade **Insights** y **Settings → Intelligence** a la aplicación existente. Built-in interpreta perfiles, repositorios, tecnologías y comparaciones con reglas locales. Funciona sin token de GitHub y sin clave de IA. La demo está disponible sin conexión. Una consulta anterior también permite trabajar con evidencia guardada cuando falla la red, conservando la fecha del snapshot.

Cada observación tiene identificador, categoría, evidencia, procedencia, periodo, cobertura y limitaciones. Las recomendaciones para propietarios se distinguen de las observaciones para visitantes. Dashboard, Analytics, Compare y Repository Explorer dan acceso al análisis contextual. El historial conserva hasta 30 informes y permite abrirlos, borrar entradas o vaciarlo. Los informes se pueden exportar en Markdown y JSON.

## Arquitectura y privacidad

- **Interpretación.** `src/insights/rules.ts` usa los agregados existentes de Analytics y Repository Intelligence. Los periodos de actividad comparan dos ventanas consecutivas de 30 días únicamente cuando existe calendario completo. Los cambios de lenguajes a través del tiempo requieren datos históricos que esta versión no tiene.
- **Proveedores.** Los contratos de configuración, capacidades, descubrimiento, generación, errores, cancelación, uso y validación viven en `src/insights/`. El backend de Tauri en `src-tauri/src/ai.rs` ofrece dos protocolos de transporte: Ollama y Chat Completions. El ajuste personalizado admite modelos que entregan JSON sin un esquema nativo.
- **Generación con evidencia.** El modelo compone el briefing eligiendo la evidencia, su orden y el enfoque de cada cláusula: observación, limitación o acción para el propietario. Rust y TypeScript validan las referencias. La app escribe cada cláusula con los valores del snapshot. Un identificador inexistente, una estadística escrita por el modelo o un campo añadido invalidan la respuesta. Las repeticiones válidas se consolidan. Este diseño restringe la generación a interpretaciones trazables.
- **Controles nativos.** Conexiones locales limitadas a loopback. Ollama requiere un modelo registrado localmente y descarta entradas remotas identificables. En cloud se exige HTTPS, consentimiento por operación, DNS público y conexión fijada a las direcciones validadas. El cliente desactiva proxies y redirecciones. Los errores visibles excluyen cabeceras y cuerpos del proveedor. Un solo trabajo puede estar activo. Cancelar descarta la solicitud nativa.
- **Datos.** El límite de contexto es 24 000 bytes y el de respuesta HTTP es 256 KiB. Los límites de salida y timeout son configurables. El contexto se revisa antes de enviarlo. La interfaz renderiza texto, sin ejecutar HTML, herramientas ni órdenes del modelo. Las claves entran por un diálogo nativo y se guardan por endpoint en un servicio del almacén del SO separado de GitHub. El historial conserva informes validados. Las solicitudes REST públicas siguen siendo anónimas.
- **Almacenamiento.** La caché de Insights conserva hasta 24 snapshots resumidos. Reutiliza los recientes durante cinco minutos. Ante un fallo de red puede usar la copia guardada con una nota de antigüedad. Las respuestas de acceso denegado o recurso desaparecido no activan ese reemplazo.

## Evidencia de verificación

| Entorno | Resultado |
| --- | --- |
| macOS Apple Silicon, aplicación Tauri | Se abrió `octocat/Hello-World` desde Explorer, se generaron observaciones Built-in y se inspeccionaron los datos, el periodo y la procedencia. [Captura nativa](assets/insights.webp) |
| Ollama real | Se descubrió el modelo ya instalado `smollm2:135m` en loopback. Pasaron la prueba sintética y la generación real del briefing de `octocat/Hello-World`. Ollama informó 1 431 tokens de entrada y 49 de salida en esa consulta. Se volvió a abrir el informe desde el historial con Built-in como motor predeterminado. [Configuración](assets/intelligence-settings.webp) · [Briefing generado](assets/local-ai-briefing.webp) |
| Exportación nativa | El diálogo macOS guardó JSON y Markdown del informe real de Ollama. Se leyeron ambos archivos y se comprobaron modelo, evidencia, fuente, periodo y limitaciones. El JSON también conservó el uso reportado y las referencias de las dos cláusulas. |
| Contratos simulados | Servidores HTTP en loopback verificaron descubrimiento y generación de Ollama, LM Studio y el protocolo compatible local. La petición oficial de OpenAI, el formato personalizado cloud y el consentimiento se probaron con fixtures. Un E2E con IPC simulado verificó que el contenido autorizado coincide con la vista previa. |
| Errores y privacidad | Pruebas de cancelación de una conexión en curso, cuota, credencial rechazada, redirección, respuesta sobredimensionada, datos malformados, texto inyectado, cobertura inconsistente, aislamiento de claves y retorno manual a Built-in. |
| Comprobaciones finales | ESLint, TypeScript, build de Vite, 47 pruebas unitarias y 27 E2E aprobadas, incluidos seis temas, exportaciones e historial. Rustfmt, Clippy y 13 pruebas Rust regulares aprobadas. La prueba optativa real de Ollama pasó por separado. |

## Validaciones pendientes y siguiente revisión

LM Studio no respondió en su puerto local habitual. Su adaptador se verificó contra el contrato simulado. No se contactó ningún proveedor cloud real ni se consumieron créditos. Las dos pruebas optativas GraphQL con credenciales quedaron omitidas. La validación del calendario desde Settings con una credencial dedicada y la ejecución interactiva en Windows continúan pendientes. Esta fase utilizó el binario de desarrollo en macOS. No se generaron instaladores.

Para Security & QA conviene priorizar el diálogo de credenciales y su eliminación en Windows, una ejecución con LM Studio instalado y una prueba cloud con presupuesto autorizado. La compatibilidad depende de los parámetros que acepte el modelo elegido. Un servidor compatible configurado por el usuario puede reenviar solicitudes por su cuenta. Vite advierte sobre el tamaño del paquete principal durante el build.

## Git y estado

Implementación sobre `main`, a partir de `63e5606`, en el repositorio privado Perrodevs/devpulse. El historial se conservó con pushes incrementales. La versión queda pendiente de revisión del supervisor.

| Commit | Entrega |
| --- | --- |
| `2b2fd6b` | Contratos de proveedores y evidencia |
| `1e0a07d` | Reglas deterministas y cobertura |
| `a924c49` | Transporte nativo local/cloud y credenciales |
| `038b53b` | Interfaz, configuración, historial y exportaciones |
| `b65789f` | Briefings con citas, consentimiento y pruebas de límites |
| `6fbe2d7` | Esquema de salida para LM Studio |
| [Commit que incorpora el informe](https://github.com/Perrodevs/devpulse/commits/main/docs/PHASE_05_REPORT.md) | README, capturas, roadmap e informe |

[README con diagrama y tabla de motores](../README.md) · [Historial de main](https://github.com/Perrodevs/devpulse/commits/main)
