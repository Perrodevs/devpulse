<p align="center"><img src="src-tauri/icons/128x128.png" alt="DevPulse desktop icon" width="82" height="82"></p>

# DevPulse

**Day 01 / 30 — 30 Days, 30 Projects**

DevPulse is an open-source, privacy-first desktop application for GitHub analytics, repository intelligence, and hybrid AI insights. Explore a developer's public GitHub activity, inspect a repository's maintenance history and compare two projects side by side. Start with an offline demo or enter a GitHub username or repository. The public explorer works without an account.

![Beta 1.0.0-beta.1 · Tauri 2 and Rust · React and TypeScript · macOS and Windows x64 targets](docs/badges/desktop.svg)

**1.0.0-beta.1 · MIT.** Apple Silicon is the primary platform. Windows x64 is experimental. [Release readiness](docs/RELEASE_READINESS.md)

## Installation and quick start

1. Open the [v1.0.0-beta.1 release](https://github.com/Perrodevs/devpulse/releases/tag/v1.0.0-beta.1). Download the arm64 DMG for macOS or the x64 setup executable for Windows, together with SHA256SUMS.txt.
2. Compare the checksum with the matching line in that file. On macOS, run `shasum -a 256 DevPulse_1.0.0-beta.1_aarch64.dmg`. In PowerShell, run `Get-FileHash .\DevPulse_1.0.0-beta.1_x64-setup.exe -Algorithm SHA256`.
3. On macOS, open the DMG and copy DevPulse into Applications. On Windows, run the per-user installer. This beta uses an ad hoc macOS signature and has no notarization or commercial Windows signature. Gatekeeper or SmartScreen may warn or block installation. Follow your device policy and review the platform guidance. [Apple app security](https://support.apple.com/guide/mac-help/open-a-mac-app-from-an-unknown-developer-mh40616/mac) · [Microsoft SmartScreen](https://learn.microsoft.com/en-us/windows/security/operating-system-security/virus-and-threat-protection/microsoft-defender-smartscreen/)
4. Open DevPulse and choose the offline demo or enter a public GitHub username. Try Repository Explorer with `octocat/Hello-World`, then choose **Open insights**. Built-in runs on your device without an API key.

![Repository Intelligence displaying the public octocat/Hello-World repository in the macOS app](docs/assets/repository-intelligence.webp)

## Local recommendations (development branch)

In **Repositories** or a public profile, open **Project Intelligence**. The top three suggestions follow the directory filters. Expand the list or select **Quick wins only** for metadata edits. Archived repositories and forks are excluded. The ranking uses the current snapshot and makes no extra requests.

A missing description adds 30 points, an unspecified license identifier adds 25, at least 90 days since the last GitHub update adds 20, and missing topics add 15. Stars add up to 10 points using the ceiling of log₂(stars + 1). Higher scores mean higher review priority. An update can reflect metadata changes. Inactivity alone does not establish abandonment.

Open a public repository in **Repository Explorer** to see **Repository Doctor**. Expand **Evidence and weights** to inspect seven checks. A higher score means more of the known signals were detected. For example, a detected README (30) and a missing issue template (10) with all other signals unavailable yield 75/100 with 40% weighted coverage. Review coverage before comparing scores. Stable releases may be irrelevant for a website. Tests and CI are outside this assessment.

Use **Save Markdown** or **Save JSON** to keep the evidence and suggested actions. Both features use built-in rules and require no model or AI key. Opening a live repository still requires GitHub data.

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
| macOS · Apple Silicon | Native arm64 DMG with an ad hoc signature. See the beta verification report below. |
| macOS · Intel | Source build only for this beta. Limited verification. The 0.6.0 x86_64 bundle opened and closed three times through Rosetta on Apple Silicon. Physical Intel testing is pending. |
| Windows · x64 | Experimental NSIS installer built on Windows. Interactive installation, Credential Manager and WebView2 verification remain pending. |
| Linux | Currently unsupported. |

## Development

Use Node.js 22.13 or later and npm. For the desktop window, install stable Rust and the native Tauri prerequisites listed in the [desktop build guide](docs/DESKTOP_BUILD.md). From the repository root:

```sh
npm ci
npm run desktop:dev
```

For development in a browser, run `npm run dev` and open `http://127.0.0.1:4173/explorer`. Vite refreshes the page as source files change. If that server is already running, use the shared-server invocation in the [build guide](docs/DESKTOP_BUILD.md). Native credential storage and the operating system save dialog are available in the desktop window.

## Privacy and GitHub authentication

Repository requests use anonymous, read-only GitHub REST endpoints. The app caches public responses, shares simultaneous lookups and reports quota limits. Preferences, favorites and history stay on the device. DevPulse has no telemetry.

For the public contribution calendar, open **Settings → GitHub Connection** in the desktop app. Create a fine-grained token for public read-only access, then choose **Connect GitHub → Enter token securely** and enter it in the system dialog. Rust validates it and stores it in macOS Keychain or Windows Credential Manager. A fixed GraphQL operation filters contributions by public repository visibility. **Disconnect** removes the local credential. [Credential setup and data handling](docs/CREDENTIAL_SECURITY.md)

## Known limitations

The optional authenticated calendar still needs an end-to-end verification with a dedicated token entered through Settings. Comparisons can use recent public events while calendar data is unavailable. GitHub rate limits and incomplete coverage affect which metrics appear.

| Insights provider | Verification |
| --- | --- |
| Built-in | Verified locally, including offline demo |
| Ollama | Real local model, generation and cancellation |
| LM Studio and custom local | HTTP contract tests. Live LM Studio pending |
| OpenAI and custom cloud | Simulated contracts and consent checks. Live provider pending. External charges may apply |

## Architecture and roadmap

React and TypeScript render the shared interface. Vite serves the development preview and builds the desktop assets. A shared provider validates GitHub responses, aggregates metrics and tracks coverage. Tauri 2 passes typed commands to Rust for HTTPS requests, credential storage and desktop integration. [Architecture](docs/ARCHITECTURE.md) · [GitHub engine](docs/GITHUB_ENGINE.md) · [Analytics methodology](docs/ADVANCED_ANALYTICS.md)

| Milestone | State |
| --- | --- |
| Foundation, GitHub data, personalization and desktop shell | Implemented across phases 01–02.6 |
| Advanced developer analytics | Delivered in 0.3.0 |
| Repository Intelligence and comparison | Delivered in 0.4.0 |
| Hybrid AI Insights | Delivered in 0.5.0 |
| Security and release readiness | 0.6.0 private candidate, ready with limitations |
| Open-source release | First public beta published under MIT |

[Phase 06 report](docs/PHASE_06_REPORT.md) · [Security audit](docs/SECURITY_AUDIT.md) · [Privacy](docs/PRIVACY.md) · [Contributing](CONTRIBUTING.md) · [Security reports](SECURITY.md) · [Third-party licenses](docs/THIRD_PARTY.md)

[Phase 05 verification](docs/PHASE_05_REPORT.md) · [Phase 04 report](docs/PHASE_04_REPORT.md) · [Platform evidence](docs/PHASE_03_REPORT.md) · [Roadmap](docs/ROADMAP.md) · [Changelog](CHANGELOG.md)


## Contributing, security and license

Read the contribution guide before submitting a change. Report sensitive issues privately as described in the security policy. DevPulse is distributed under MIT. Its dependencies retain their respective licenses. [Contributing](CONTRIBUTING.md) · [Community conduct](CODE_OF_CONDUCT.md) · [Security](SECURITY.md) · [MIT license](LICENSE) · [Third-party notices](THIRD_PARTY_NOTICES.md) · [Beta verification](docs/PHASE_07_REPORT.md)
