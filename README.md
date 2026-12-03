<p align="center"><img src="src-tauri/icons/128x128.png" alt="DevPulse desktop icon" width="82" height="82"></p>

# DevPulse

**Day 01 / 30 — 30 Days, 30 Projects**

Explore a developer's public GitHub activity, inspect a repository's maintenance history and compare two projects side by side. Start with an offline demo or enter a GitHub username or repository. The public explorer works without an account.

![Development 0.6.0 · Tauri 2 and Rust · React and TypeScript · macOS and Windows x64 targets](docs/badges/desktop.svg)

Version 0.6.0 is a private desktop candidate. The Apple Silicon app and Windows x64 installer have been built. Public distribution awaits signing, further platform verification and Product Owner approval. [Release readiness](docs/RELEASE_READINESS.md)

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
| Developer Analytics | Repository statistics, measured languages and recent public activity. Incomplete directory totals are marked unavailable | Can also use verified public contribution data when available |
| Comparisons | Compare two public developers or two public repositories | Same comparisons, with available public calendar data for developers |
| Favorites and history | Saved locally on this device | Same |
| Report exports | Save Analytics as JSON, CSV or Markdown, including coverage | Same formats |
| Hybrid Insights | Built-in rules, saved evidence, report history and exports. Optional AI settings are independent of GitHub access | Same modes, with available verified public calendar data |
| Themes and onboarding | Ember (default), Obsidian, Midnight, Terminal, Dracula and Paper | Same |
| Live contribution calendar | GitHub requires authentication. An example calendar is available in the offline demo | Optional desktop GraphQL connection. End-to-end verification with a dedicated token entered through Settings is pending |

## Inside the app

| Developer dashboard | Analytics |
| --- | --- |
| ![macOS dashboard with profile activity and language distribution](docs/assets/dashboard.webp) | ![Analytics showing the selected period and coverage](docs/assets/analytics.webp) |
| **Developer comparison** | **Theme selection** |
| ![Two public developer profiles compared in macOS](docs/assets/compare-developers.webp) | ![Appearance selector with the six DevPulse themes](docs/assets/themes.webp) |

The repository view was captured on macOS in 0.4.0. The dashboard, Analytics, developer comparison and themes come from earlier verified builds.

## Hybrid AI Insights

Open **Insights**, choose Developer, Repository, Technology or a comparison, and generate a report. Enter a public GitHub identity or leave the developer field empty for the offline demo. From an existing profile, Analytics or repository view, **Open insights** carries the source into the analysis. Expand any observation to inspect its evidence ID, period, source and coverage.

| Feature | Built-in | Local AI | Cloud AI |
| --- | --- | --- | --- |
| Requirements | Included rules, no AI key | Running Ollama, LM Studio or a compatible loopback server with an available model | Configured public HTTPS provider and model, plus any key it requires |
| Result | Reproducible observations and owner recommendations | Model-composed briefing with references to observations, limitations or actions | Same evidence contract and local validation |
| Processing | On this device, including the demo and previously saved evidence offline | Requests go to the selected loopback server. Its operator controls any forwarding | Each remote call requires explicit permission and native confirmation of the destination |
| Credentials and costs | No AI key or provider fee | On-device compute. DevPulse does not start servers or install models | OS credential store, separate from GitHub. The provider may bill for API usage |
| History and export | Local history, Markdown and JSON | Adds engine, model and usage when reported | Same |

```mermaid
flowchart TD
  G[Public GitHub or offline demo] --> S[Validated snapshot and coverage]
  S --> R[Built-in evidence rules]
  R --> B[Built-in report]
  R --> V[Review selected evidence and destination]
  V -->|Manual request| T[Tauri native provider transport]
  K[OS credential store] -->|Endpoint-specific cloud key| T
  T --> L[Loopback inference]
  T -->|Explicit cloud consent| C[Public HTTPS provider]
  L --> X[Validate evidence references and interpretation]
  C --> X
  X --> H[Local history and exports]
  B --> H
```

**Set up an optional model.** Open **Settings → Intelligence** in the desktop window. Select a provider, test the connection, choose a discovered model or enter its ID, run the synthetic generation test, then save. Ollama defaults to `http://127.0.0.1:11434`. LM Studio defaults to `http://127.0.0.1:1234/v1`. For OpenAI, use the official API endpoint and an appropriate API account. Enter a key in the native secure dialog. Removing it from DevPulse and revoking it at the provider are separate actions.

**What leaves the app.** Review the exact structured evidence before generation. It contains selected metrics, dates, source identifiers, coverage and limitations. Source code, repository files and GitHub credentials are excluded. The model chooses evidence and how to present it. DevPulse renders validated observations, caveats and owner actions using the original values. Unsupported references and extra model claims are rejected. A failed request leaves Built-in available, and the user chooses whether to switch.

**What was tested in 0.6.0.** Ollama discovered the installed model, generated a briefing and supported cancellation. The saved report reopened on Apple Silicon. LM Studio and compatible local servers were tested against simulated HTTP contracts. The official OpenAI request format, consent flow and key isolation were tested without contacting a paid endpoint. Compatible cloud providers can differ in model names and supported generation parameters. [Ollama chat](https://docs.ollama.com/api/chat) · [LM Studio compatibility](https://lmstudio.ai/docs/developer/openai-compat) · [OpenAI Chat Completions](https://platform.openai.com/docs/api-reference/chat/create)

| Insights on macOS | Intelligence settings |
| --- | --- |
| ![Built-in interpretation of the public octocat/Hello-World repository](docs/assets/insights.webp) | ![Desktop settings showing a successful generation with local Ollama](docs/assets/intelligence-settings.webp) |

![Local Ollama briefing in the native Insights window with evidence references and token usage](docs/assets/local-ai-briefing.webp)

## Platform support

| Platform | Evidence |
| --- | --- |
| macOS · Apple Silicon | 0.6.0 DMG installed and opened. Public REST, Built-in, local Ollama, native JSON export and Keychain checks passed. Ad hoc signature. |
| macOS · Intel | Limited verification. The 0.6.0 x86_64 bundle opened and closed three times through Rosetta on Apple Silicon. Physical Intel testing is pending. |
| Windows · x64 | The 0.6.0 NSIS installer built on Windows via private GitHub Actions. The packaged executable was verified as x64. Interactive Windows testing is pending. |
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

For the public contribution calendar, open **Settings → GitHub Connection** in the desktop app. Create a fine-grained token for public read-only access, then choose **Connect GitHub → Enter token securely** and enter it in the system dialog. Rust validates it and stores it in macOS Keychain or Windows Credential Manager. A fixed GraphQL operation filters contributions by public repository visibility. **Disconnect** removes the local credential. [Credential setup and data handling](docs/CREDENTIAL_SECURITY.md)

## Architecture and roadmap

React and TypeScript render the shared interface. Vite serves the development preview and builds the desktop assets. A shared provider validates GitHub responses, aggregates metrics and tracks coverage. Tauri 2 passes typed commands to Rust for HTTPS requests, credential storage and desktop integration. [Architecture](docs/ARCHITECTURE.md) · [GitHub engine](docs/GITHUB_ENGINE.md) · [Analytics methodology](docs/ADVANCED_ANALYTICS.md)

| Milestone | State |
| --- | --- |
| Foundation, GitHub data, personalization and desktop shell | Implemented across phases 01–02.6 |
| Advanced developer analytics | Delivered in 0.3.0 |
| Repository Intelligence and comparison | Implemented in 0.4.0, awaiting review |
| Hybrid AI Insights | Implemented in 0.5.0, awaiting review |
| Security and release readiness | 0.6.0 private candidate, ready with limitations |
| Open-source release | Pending Product Owner authorization |

[Phase 06 report](docs/PHASE_06_REPORT.md) · [Security audit](docs/SECURITY_AUDIT.md) · [Privacy](docs/PRIVACY.md) · [Contributing](CONTRIBUTING.md) · [Security reports](SECURITY.md) · [Third-party licenses](docs/THIRD_PARTY.md)

[Phase 05 verification](docs/PHASE_05_REPORT.md) · [Phase 04 report](docs/PHASE_04_REPORT.md) · [Platform evidence](docs/PHASE_03_REPORT.md) · [Roadmap](docs/ROADMAP.md) · [Changelog](CHANGELOG.md)
