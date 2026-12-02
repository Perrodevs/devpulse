# Convenciones de DevPulse

Mantén TypeScript estricto. Usa npm y conserva el lockfile. Las rutas componen módulos en src/features y los componentes reciben tipos de src/domain. La lectura de datos pasa por DataProvider en el servidor. Evita que los componentes importen fixtures. Define colores de interfaz en globals.css y colores de lenguaje en lib/metrics.ts.

Mantén navegación por teclado, etiquetas en controles, foco visible y verificación en móvil. Los controles deben tener efectos observables. Identifica las rutas futuras. No agregues GitHub, autenticación, IA, publicación ni acceso privado durante la fase 01. No coloques credenciales en variables NEXT_PUBLIC_.

Antes de entregar ejecuta lint, typecheck, test, build y e2e. Actualiza documentación, pruebas y capturas si cambia el comportamiento. Mantén la información de demostración reproducible.
