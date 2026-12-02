# DevPulse v0.2.0

Dashboard local para explorar perfiles y repositorios públicos de GitHub. La página inicial conserva la demostración de la fase 01. Introduce un username o su URL pública para abrir un perfil real en /developer/[username]. También puedes buscarlo con Cmd/Ctrl + K.

## Desarrollo local

Requiere Node.js 22.13 o posterior y npm. Desde el proyecto:

```sh
npm ci
npm run dev -- -H 127.0.0.1 -p 4173
```

Abre [DevPulse](http://127.0.0.1:4173) o [el perfil de Octocat](http://127.0.0.1:4173/developer/octocat). El servidor de desarrollo aplica los cambios con HMR. Reutiliza la instancia activa si ya está escuchando en ese puerto.

## Configuración opcional

REST público funciona sin credenciales. Para habilitar el calendario GraphQL, copia .env.example a .env.local y configura GITHUB_TOKEN solo en el servidor. Usa una credencial fine-grained de mínimo privilegio con acceso de lectura únicamente a repositorios públicos, sin permisos de escritura ni acceso privado. Reinicia la instancia si actualizas su entorno. Nunca introduzcas el token en el navegador ni lo agregues a Git. GITHUB_CACHE_TTL_SECONDS admite 30–3600 segundos y por defecto vale 300.

## Verificar

```sh
npm run lint
npm run typecheck
npm test
npm run build
npx playwright install chromium
npm run e2e
```

Playwright inicia su propia build en el puerto 4182 y la detiene al terminar. Las capturas de regresión se generan en test-results/screenshots/. Las evidencias de entrega permanecen en screenshots/. Para ejecutar el build manualmente en otro puerto: `npm run start -- -H 127.0.0.1 -p 4180`.

## Documentación

[Arquitectura](docs/ARCHITECTURE.md) · [Motor de GitHub](docs/GITHUB_ENGINE.md) · [Metodología](docs/DATA_METHODOLOGY.md) · [Sistema visual](docs/DESIGN_SYSTEM.md) · [Informe de fase 02](docs/PHASE_02_REPORT.md) · [Informe de fase 01](docs/PHASE_01_REPORT.md) · [Roadmap](docs/ROADMAP.md) · [Convenciones](AGENTS.md)
