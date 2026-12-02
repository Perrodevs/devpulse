# ADR 001 · React + Vite en Tauri 2

Decisión para 0.2.6. La base comprobada es 8fcf3ac. Se verificaron 28 pruebas unitarias, 20 E2E, ESLint, TypeScript y la build original.

La alternativa A exportaría Next a archivos estáticos. El servidor de API, el layout asíncrono y las rutas de perfiles arbitrarios igualmente necesitarían reemplazo y se conservarían convenciones SSR sin uso. Elegimos B, Vite con React, navegación local y recursos empaquetados. Se mantienen componentes, CSS, modelos, cálculos, filtros y pruebas. La vista Vite con HMR se reserva para desarrollo. La aplicación instalada usa el protocolo de recursos de Tauri.

El proveedor TypeScript conserva paginación, validación, agregación y deduplicación. Rust restringe los destinos de red, posee la credencial del SO y ejecuta una operación GraphQL fija. Solo se transfieren datos públicos al lado de presentación. La caché ordinaria permanece separada del llavero. El coste principal es validar dos fronteras, navegación y comandos IPC, en cada plataforma.
