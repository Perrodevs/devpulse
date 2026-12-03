# Conectar GitHub y proteger la credencial

Los perfiles públicos, la lista de repositorios, los lenguajes y el feed de eventos funcionan de forma anónima dentro de la cuota que GitHub asigna a la IP. GitHub requiere autenticación para el calendario GraphQL. La ventana instalada permite configurarlo desde **Settings → GitHub Connection**.

## Configuración de mínimo privilegio

1. Elige **Connect GitHub** y abre **Open GitHub token settings**. GitHub mostrará el formulario de un token personal fine-grained.
2. Selecciona tu propia cuenta como propietaria, establece una caducidad y elige **Public repositories (read-only)**. Deja vacíos los permisos adicionales de cuenta y de repositorio. El acceso básico de lectura pública es suficiente para intentar la consulta.
3. Pulsa **Enter token securely** e introduce el token en el diálogo de contraseña del sistema. Rust recibe el valor directamente. La app prueba la operación GraphQL real y guarda el secreto solo si puede validar la respuesta.
4. **Validate connection** vuelve a probar el estado actual. La vista informa de las cuotas observadas. Para quitar la credencial del equipo, selecciona **Disconnect**. Para revocarla en GitHub, elimínala también en los ajustes de tokens de tu cuenta.

El formulario admite tokens fine-grained. La suite regular verifica el filtro con registros controlados. En 0.6.0 se comprobó el modo anónimo de la app instalada. Se requiere completar el flujo con un token dedicado para acreditar esa combinación de permisos de extremo a extremo en esta entrega. [Guía oficial de tokens de GitHub](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens).

## Qué recibe cada componente

| Componente | Datos y permisos |
| --- | --- |
| Diálogo nativo | Entrada oculta y transitoria fuera de la webview. No hay API para recuperar el valor almacenado |
| Rust y almacén nativo | Servicio dev.perrodevs.devpulse.github, cuenta public-read. Keychain en macOS y Credential Manager en Windows mediante keyring. Los errores de almacén son visibles |
| REST anónimo | Operaciones de lectura fijas en api.github.com. El token nunca acompaña a estas peticiones |
| GraphQL | Credencial en el encabezado HTTPS para una consulta fija. La interfaz recibe únicamente los registros permitidos o un error saneado |
| Webview | Preferencias, estado del onboarding, historial de usernames públicos y caché REST con caducidad |
| Configuración de ventana | Posición, tamaño y maximización en el directorio de aplicación del sistema |

La capability se limita a la ventana principal local. Autoriza comandos de GitHub, estado de conexión, alta, validación, desconexión, cancelación, apertura de enlaces y escucha de eventos del menú. El frontend carece de comandos genéricos de shell, lectura de archivos o cliente HTTP arbitrario. Los enlaces externos se validan y se delegan en el navegador predeterminado. El binario de distribución restringe la navegación a la interfaz empaquetada.

La CSP restringe scripts y fuentes a recursos locales, permite los estilos en línea de gráficos y limita los avatares remotos al dominio oficial. Rust fija el host de API, valida cada combinación de operación, login, repositorio, página o fecha y desactiva redirecciones. La app no implementa telemetría. [Capabilities de Tauri](https://v2.tauri.app/security/capabilities/) · [CSP de Tauri](https://v2.tauri.app/security/csp/).

## Desconexión y fallos

Al desconectar, Rust elimina la entrada del SO y cancela las lecturas en vuelo. La interfaz invalida el motor y limpia la caché pública. Quitar la credencial local y revocarla en GitHub son operaciones independientes. Un fallo del almacén se informa en Settings y mantiene disponible el flujo REST anónimo. Los tokens se excluyen de archivos de configuración, logs, historial, capturas y repositorio. [Auditoría de la versión 0.6.0](SECURITY_AUDIT.md).
