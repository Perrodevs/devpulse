# Arquitectura de DevPulse Desktop

Tauri 2 carga archivos locales generados por Vite en WKWebView en macOS o WebView2 en Windows. React dibuja el dashboard compartido. La dirección interna usa el fragmento de la URL para que abrir un perfil o navegar por el historial funcione dentro del bundle. La preview de desarrollo conserva las rutas HTTP para abrir vistas en el navegador. [Decisión de arquitectura](adr/desktop-architecture.md).

| Módulo | Responsabilidad |
| --- | --- |
| src/desktop | Punto de entrada, navegación, adaptación del transporte IPC y caché REST |
| src/domain, src/data | Contratos, demo local, normalización, cálculo y cobertura |
| src/features, src/components | Dashboard, repositorios, lenguajes, actividad, estados de carga y búsqueda |
| src/preferences | Seis temas, movimiento y estado del onboarding |
| src-tauri/src | Ventana y menú, comandos tipados, repositorio de credenciales, HTTPS con GitHub y filtro GraphQL |
| vite.config.ts | Servidor de desarrollo y preview de pruebas con middleware REST anónimo |

## Carga de un perfil

La vista pide primero la identidad y después sus detalles. El proveedor comparte trabajos simultáneos, controla límites y conserva resultados verificados cuando falla una sección. En escritorio, el adaptador transforma cada operación en un comando nativo. Rust fija la URL y sanea las respuestas autenticadas. El proveedor valida los datos antes de contar repositorios o sumar contribuciones. La demo lee un snapshot local cuyo cierre es el 31 de diciembre de 2025. [Motor](GITHUB_ENGINE.md) · [Cálculos](DATA_METHODOLOGY.md).

## Integración con el sistema

El menú Workspace permite abrir búsqueda y Settings. Los enlaces HTTPS externos se abren en el navegador predeterminado después de validarlos. La ventana principal restaura posición, tamaño y maximización con el plugin window-state. Su tamaño inicial es 1280 × 840 y su mínimo es 760 × 540.

El origen local de la webview conserva temas, movimiento, estado de bienvenida, historial y caché pública. El llavero tiene una entrada independiente para la credencial. La vista de navegador usa su propio almacenamiento de origen. [Temas](THEME_ENGINE.md) · [Bienvenida y tour](ONBOARDING.md) · [Frontera de seguridad](CREDENTIAL_SECURITY.md).

## Evidencia y proveedores opcionales

Insights transforma métricas verificadas en observaciones con identidad, periodo, cobertura y limitaciones. Built-in compone el informe en el dispositivo. Para IA opcional, Rust valida el destino, limita la respuesta y permite una operación de modelo a la vez. El modelo selecciona referencias a evidencias. El cliente valida esas referencias antes de componer el texto. Las pruebas cloud y las generaciones requieren autorización individual y confirmación del sistema. Las claves usan entradas del almacén del SO separadas por servicio y destino.

La caché REST guarda hasta 80 respuestas con caducidad de cinco minutos. Insights conserva hasta 24 snapshots para uso sin conexión y 30 informes en su historial. Borrar la caché invalida trabajos en curso y evita recuperar snapshots descartados. [Privacidad](PRIVACY.md) · [Auditoría](SECURITY_AUDIT.md).
