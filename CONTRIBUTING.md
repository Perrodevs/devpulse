# Contributing to DevPulse

Agree on the scope of a change with a maintainer and start from the current main branch. Keep GitHub data public, preserve coverage labels and keep credential entry inside the OS dialog. To report a sensitive issue, follow [Security reporting](SECURITY.md).

1. Install Node 22.13+, npm, stable Rust and the native prerequisites for your platform. Run `npm ci`. Use `npm run desktop:dev` for desktop work and `npm run dev` for the live browser preview. [Desktop build guide](docs/DESKTOP_BUILD.md)
2. Keep changes focused. Add a regression test for a bug, preserve both lockfiles and update the changelog. Use demo data or synthetic fixtures for shared evidence.
3. Run lint, TypeScript, unit tests, the production build, E2E, rustfmt, Clippy and Rust tests. Include which OS, architecture and optional integrations you actually tested. The build guide gives the exact commands.
4. Use Conventional Commits and describe the user-visible effect, verification and remaining limitations in the pull request. Share only sanitized screenshots and logs.

Contributions are made under the project’s MIT license. Follow the [community code of conduct](CODE_OF_CONDUCT.md). Third-party notices are listed in the [dependency inventory](docs/THIRD_PARTY.md).
