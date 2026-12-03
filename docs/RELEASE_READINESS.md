# Primera beta pública · 1.0.0-beta.1

**READY FOR PUBLIC BETA WITH LIMITATIONS**. Candidato 59f1e6a. Ambos instaladores y sus hashes están verificados.

El propietario aprobó la licencia MIT y la distribución beta sin certificados comerciales. La beta se publicó con la confirmación final del propietario. Se verificaron las descargas públicas y el tag anotado. Apple Silicon es la plataforma principal; Windows x64 es experimental. La prueba de un PAT dedicado en Settings y las integraciones reales con LM Studio y cloud continúan pendientes. [Verificación y checksums](PHASE_07_REPORT.md)

## Registro histórico de la fase 06

### Decisión para la candidata privada 0.6.0

**READY WITH LIMITATIONS** para revisión privada. El modo anónimo, Built-in, Ollama y la exportación funcionaron en macOS Apple Silicon. Existen paquetes macOS y Windows x64. La aprobación del Product Owner sigue siendo necesaria para iniciar la fase 07.

| Criterio | Resultado en 0.6.0 |
| --- | --- |
| Hallazgos críticos o altos | Cero identificados en el alcance revisado. Cuatro avisos transitivos de mantenimiento en Cargo.lock |
| Exposición de credenciales | Sin detecciones en el escaneo de Git ni en el examen del material de presentación. Entrada fuera del renderer y borrado en Keychain comprobados |
| Datos públicos y uso anónimo | REST comprobado en la app instalada. Filtros de visibilidad y cobertura aprobados con fixtures |
| Integridad y regresiones | Suites regulares aprobadas. Los agregados de repositorios incompletos y la recuperación de caché tienen pruebas de regresión |
| Insights | Built-in y Ollama reales. La configuración y el contrato cloud tienen pruebas simuladas. Cancel real en el aviso del SO confirmado |
| Almacenamiento nativo | Keychain/macOS probado con marcadores aislados. Credential Manager/Windows pendiente de ejecución |
| Instaladores | DMG arm64 verificado e instalado. App x86_64 ejecutada por Rosetta. Instalador Windows compilado y payload x64 inspeccionado |
| Documentación y atribuciones | Guías, privacidad, seguridad, inventario de dependencias, plantillas y matriz de proveedores actualizados |
| Distribución pública | Pendiente de licencia propia, revisión de avisos para binarios, identidad de distribución, pruebas interactivas Windows y autorización del propietario |

## Decisiones antes del lanzamiento

1. Ejecutar el instalador en Windows x64. Verificar WebView2, teclado, enlaces, Credential Manager, guardado, cancelación, cierre, actualización y desinstalación. Probar un Intel físico antes de declarar soporte interactivo verificado en ese hardware.
2. Verificar el calendario con un PAT fine-grained dedicado introducido desde Settings. Mantener las funciones opcionales de LM Studio y cloud identificadas por nivel de prueba. Autorización de consumo y credencial específica son necesarias para una comprobación cloud real.
3. Configurar Developer ID Application para el paquete macOS, notarizarlo y adjuntar el comprobante. Comprobar la política de Gatekeeper en una instalación externa. Para Windows, elegir una identidad Authenticode/servicio de firma, firmar y sellar temporalmente el instalador y el ejecutable, y comprobar las firmas en Windows. [Firma macOS](https://v2.tauri.app/distribute/sign/macos/) · [Firma Windows](https://v2.tauri.app/distribute/sign/windows/)
4. Resolver con el propietario la licencia de DevPulse, ensamblar los avisos aplicables a los binarios y repetir los escaneos con las bases de avisos vigentes. Revisar el aviso nativo que puede permanecer abierto tras un timeout y las advertencias de build descritas en el informe. El propietario decide la fecha y el alcance del lanzamiento.

[Informe y artefactos](PHASE_06_REPORT.md) · [Hallazgos](SECURITY_AUDIT.md) · [Guía de compilación](DESKTOP_BUILD.md)
