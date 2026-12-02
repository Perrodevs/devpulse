# Propuesta para la fase 02.6

El destino aprobado es una aplicación de escritorio open source para Windows y macOS. El repositorio permanece privado hasta que el Product Owner autorice el lanzamiento. Esta fase entrega una vista local con HMR. La construcción y validación de binarios corresponde a la fase siguiente.

| Pieza actual                                         | Trabajo previsto                                                                                                                                                                                                                      |
| ---------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Tokens, fuentes, selector, controles, gráficas, tour | Reutilizar React, CSS y assets en la webview. Probar diálogo, foco, teclado, escalado, movimiento reducido y contraste en ambos sistemas.                                                                                             |
| Preferencias                                         | Reutilizar tipos, validación y defaults. Conservar localStorage como primer adaptador o cargar preferencias persistentes antes de pintar. Separar las preferencias públicas de las credenciales.                                      |
| Rutas y navegación                                   | Sustituir dependencias de next/navigation, Link, páginas de servidor y el layout dinámico por navegación local capaz de abrir cualquier perfil. Mantener rutas lógicas y permitir abrir enlaces externos de forma controlada.         |
| API de GitHub                                        | Sustituir las llamadas a /api/developer por una frontera de transporte. Reproducir o portar validación, filtrado público, TTL, deduplicación, cuotas y cancelación. Mantener los contratos serializables y las pruebas de privacidad. |
| Secretos                                             | Diseñar una integración de credenciales nativa con mínimo privilegio y operaciones de lectura acotadas. La UI recibe resultados públicos.                                                                                             |
| Distribución                                         | Probar paquetes instalables, actualización, identidad de aplicación y requisitos de firma en máquinas Windows y macOS antes del lanzamiento.                                                                                          |

## Secuencia propuesta

1. Decidir el empaquetado del frontend y construir un prototipo offline que renderice la demo. La guía de integración de Tauri contempla exportación estática de Next.js. Las rutas dinámicas actuales y el servidor de API requieren adaptación. [Guía oficial de Next.js en Tauri](https://v2.tauri.app/start/frontend/nextjs/)
2. Definir dos operaciones nativas, lectura de perfil y detalle, con validación de username, host de destino fijo y filtrado de visibilidad. Conceder capacidades específicas a la ventana local. [Capacidades de Tauri](https://v2.tauri.app/security/capabilities/)
3. Migrar preferencias y definir cómo se recuperarán si cambian el origen o el identificador de la aplicación. Probar inicio sin token antes del flujo con credencial.
4. Ejecutar el mismo corpus de fixtures, comparar las métricas públicas y repetir las pruebas visuales con ambas webviews. Añadir comprobaciones en máquinas reales de instalación, accesibilidad y persistencia tras actualizar.
5. Solicitar aprobación de la fase y del Product Owner antes de firmar un lanzamiento o cambiar la visibilidad del repositorio.
