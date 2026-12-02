# DevPulse v0.1.0

Dashboard local de inteligencia de desarrolladores. Explora a Alex Morgan, un perfil ficticio con seis repositorios y 365 días de actividad reproducible durante 2025.

## Ejecutar

Requiere Node.js 22.13 o posterior y npm. Desde este directorio:

```sh
npm ci
npm run dev -- -H 127.0.0.1
```

Abre http://127.0.0.1:3000. Para ejecutar la compilación de producción usa `npm run build` y `npm start -- -H 127.0.0.1`. No se requieren cuenta, archivo .env ni credenciales.

## Verificar

```sh
npm run lint
npm run typecheck
npm test
npm run build
npx playwright install chromium
npm run e2e
```

Playwright arranca el servidor de producción en loopback, puerto 4173, o reutiliza una instancia local activa. Ejecuta E2E sobre un build actualizado. Las capturas de escritorio y móvil se guardan en screenshots/. Usa `npm run format` para aplicar Prettier.

## Explorar

En Overview, selecciona el periodo e inspecciona una fecha del calendario. En Repositories puedes buscar texto o topics, filtrar por lenguaje y ordenar. Con Cmd/Ctrl + K puedes abrir vistas y localizar un repositorio. Settings permite probar los estados de carga, error y vacío.

## Documentación

- [Arquitectura y directorios](docs/ARCHITECTURE.md)
- [Sistema visual](docs/DESIGN_SYSTEM.md)
- [Roadmap](docs/ROADMAP.md)
- [Informe de entrega y evidencias](docs/PHASE_01_REPORT.md)
- [Convenciones para agentes](AGENTS.md)
