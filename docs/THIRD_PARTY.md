# Third-party components

The [dependency inventory](DEPENDENCY_LICENSES.tsv) lists declared license expressions and exact versions from the npm lockfile and the Cargo resolution for macOS arm64 and Windows x64. The npm scope comes from the development flag. Native entries include build-time dependencies. These are inventories of resolved packages and can exceed the contents of a shipped binary.

The UI uses React, React DOM, Recharts, Lucide React, Zod and the Tauri API. The native app uses Tauri, keyring, reqwest, Tokio, Serde, rfd, tempfile and additional crates listed in the inventory. GitHub supplies public metadata and optional avatars. User-generated repository data and GitHub trademarks have their own terms.

The bundled Geist and Geist Mono font files are copyright 2023 Vercel, in collaboration with basement.studio, under the SIL Open Font License 1.1. The full notice ships next to the fonts. [Font license](../public/fonts/LICENSE.txt)

To refresh the inventory, inspect the version and license fields in package-lock.json and run Cargo metadata for each target. Redistributed notices accompany both desktop packages. DevPulse code is licensed under MIT by Perrodevs. The app icon and badge are project assets. The UI uses Lucide icons and the existing illustrations. The screenshots depict the application and public GitHub or demo data. [Notices](../THIRD_PARTY_NOTICES.md) · [Project license](../LICENSE)

```sh
cargo metadata --locked --manifest-path src-tauri/Cargo.toml --format-version 1 --filter-platform aarch64-apple-darwin
cargo metadata --locked --manifest-path src-tauri/Cargo.toml --format-version 1 --filter-platform x86_64-pc-windows-msvc
```
