<p align="center"><img src="src-tauri/icons/128x128.png" alt="DevPulse desktop icon" width="82" height="82"></p>

# DevPulse

**Day 01 / 30 — 30 Days, 30 Projects**

Explore a developer's public GitHub activity, inspect a repository's maintenance history and compare two projects side by side. Start with an offline demo or enter a GitHub username or repository. The public explorer works without an account.

![Development version 0.4.0](https://img.shields.io/badge/development-0.4.0-eb9967)
![Desktop stack](https://img.shields.io/badge/desktop-Tauri_2_%2B_Rust-30343b)
![Interface stack](https://img.shields.io/badge/interface-React_%2B_TypeScript-30343b)
![Platform targets](https://img.shields.io/badge/targets-macOS_%7C_Windows_x64-30343b)

Private development preview. Version 0.4.0 is available from source for supervisor review. Public distribution awaits Product Owner approval.

![Repository Intelligence displaying the public octocat/Hello-World repository in the macOS app](docs/assets/repository-intelligence.webp)

## Explore a repository

1. Open **Repository Explorer** and enter `octocat/Hello-World`, or follow a repository from a developer's public profile.
2. Inspect the language mix by bytes, latest stable release, recent public events, archive status and documentation. **Watchers** counts notification subscribers. **Open issues + PRs** includes both types of open work.
3. Choose **Compare repositories** and enter a second name, such as `octocat/Spoon-Knife`. The two columns share a scale for each count and show each repository's own evidence. Return to **Loaded repositories** to filter or sort up to 50 entries from the session.

GitHub may return incomplete data or limit requests. Each section identifies unavailable evidence. The activity sample covers up to five public events, and file indicators reflect what GitHub's community profile detects.

## Feature matrix

| Feature | Without token | With token |
| --- | --- | --- |
| Public developer profiles and repositories | Search by username, inspect repositories and filter results | Same public scope |
| Repository Intelligence | Languages, maintenance indicators, releases and public events | Same anonymous REST reads |
| Developer Analytics | Repository statistics, languages and available activity with coverage labels | Can also use verified public contribution data when available |
| Comparisons | Compare two public developers or two public repositories | Same comparisons, with available public calendar data for developers |
| Favorites and history | Saved locally on this device | Same |
| Report exports | Save Analytics as JSON, CSV or Markdown, including coverage | Same formats |
| Themes and onboarding | Ember (default), Obsidian, Midnight, Terminal, Dracula and Paper | Same |
| Live contribution calendar | GitHub requires authentication. An example calendar is available in the offline demo | Optional desktop GraphQL connection. End-to-end verification with a dedicated token entered through Settings is pending |

## Inside the app

| Developer dashboard | Analytics |
| --- | --- |
| ![macOS dashboard with profile activity and language distribution](docs/assets/dashboard.webp) | ![Analytics showing the selected period and coverage](docs/assets/analytics.webp) |
| **Developer comparison** | **Theme selection** |
| ![Two public developer profiles compared in macOS](docs/assets/compare-developers.webp) | ![Appearance selector with the six DevPulse themes](docs/assets/themes.webp) |

The repository view was captured on macOS in 0.4.0. The dashboard, Analytics, developer comparison and themes come from earlier verified builds.

## Platform support

| Platform | Evidence |
| --- | --- |
| macOS · Apple Silicon | Tested interactively. In 0.4.0 the native app opened a public repository and compared a second one. |
| macOS · Intel | Limited verification. The 0.2.6 x86_64 build opened through Rosetta on Apple Silicon. Physical Intel testing is pending. |
| Windows · x64 | The 0.3.0 executable and NSIS installer built on Windows via GitHub Actions. Interactive Windows testing is pending. |
| Linux | Currently unsupported. |

## Run locally

Use Node.js 22.13 or later and npm. For the desktop window, install stable Rust and the native Tauri prerequisites listed in the [desktop build guide](docs/DESKTOP_BUILD.md). From the repository root:

```sh
npm ci
npm run desktop:dev
```

For development in a browser, run `npm run dev` and open `http://127.0.0.1:4173/explorer`. Vite refreshes the page as source files change. If that server is already running, use the shared-server invocation in the [build guide](docs/DESKTOP_BUILD.md). Native credential storage and the operating system save dialog are available in the desktop window.

## Public data and optional credentials

Repository requests use anonymous, read-only GitHub REST endpoints. The app caches public responses, shares simultaneous lookups and reports quota limits. Preferences, favorites and history stay on the device. DevPulse has no telemetry.

For the public contribution calendar, open **Settings → GitHub Connection** in the desktop app. Create a fine-grained token for public read-only access, then choose **Validate and save**. Rust validates it and stores it in macOS Keychain or Windows Credential Manager. A fixed GraphQL operation filters contributions by public repository visibility. **Disconnect** removes the local credential. [Credential setup and data handling](docs/CREDENTIAL_SECURITY.md)

## Architecture and roadmap

React and TypeScript render the shared interface. Vite serves the development preview and builds the desktop assets. A shared provider validates GitHub responses, aggregates metrics and tracks coverage. Tauri 2 passes typed commands to Rust for HTTPS requests, credential storage and desktop integration. [Architecture](docs/ARCHITECTURE.md) · [GitHub engine](docs/GITHUB_ENGINE.md) · [Analytics methodology](docs/ADVANCED_ANALYTICS.md)

| Milestone | State |
| --- | --- |
| Foundation, GitHub data, personalization and desktop shell | Implemented across phases 01–02.6 |
| Advanced developer analytics | Delivered in 0.3.0 |
| Repository Intelligence and comparison | Implemented in 0.4.0, awaiting review |
| AI Insights, Security & QA, open-source release | Future phases pending authorization |

[Phase 04 report](docs/PHASE_04_REPORT.md) · [Platform evidence](docs/PHASE_03_REPORT.md) · [Roadmap](docs/ROADMAP.md) · [Changelog](CHANGELOG.md)
