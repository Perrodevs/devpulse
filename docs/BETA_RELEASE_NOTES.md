# DevPulse v1.0.0-beta.1 — First Public Beta

DevPulse brings public GitHub analytics, repository intelligence and evidence-based insights to a local desktop workspace. Start with the offline demo or enter a public GitHub username. A GitHub token and generative AI are optional.

- Explore developer profiles, compare public activity over UTC periods, inspect technology profiles and save favorites and exports. The optional authenticated calendar filters for public contributions. Coverage and rate limits appear alongside metrics.
- Inspect a repository’s language mix, releases, maintenance indicators and recent events. Compare two repositories on the same metric scale.
- Generate reproducible Built-in Insights without an API key. Connect a local Ollama model or configure an optional compatible endpoint. Cloud requests require explicit consent and may incur provider charges.
- Six themes, onboarding, local history and native save dialogs are included. Credentials use the OS store. DevPulse has no telemetry.

## Packages and verification

Download the arm64 DMG for Apple Silicon or the experimental NSIS installer for Windows x64 together with SHA256SUMS.txt. Verify the downloaded file against its matching SHA-256 entry. Mount the DMG and drag DevPulse into Applications, or run the Windows installer. The macOS app is ad hoc signed and unnotarized. The Windows installer lacks a commercial signature. Operating-system security policy may block either package. [Installation and security warnings](https://github.com/Perrodevs/devpulse#installation-and-quick-start)

## Known limitations

Interactive Windows testing and physical Intel Mac verification remain pending. This release provides no Intel installer. Linux is unsupported. The optional calendar still needs verification with a dedicated PAT from Settings. Ollama was exercised with a real local model. LM Studio and cloud providers have contract tests, with live validation pending.

## Participate

DevPulse is MIT licensed. Use the contributing guide for changes and keep sensitive reports in a private channel. [Contributing](https://github.com/Perrodevs/devpulse/blob/main/CONTRIBUTING.md) · [Security](https://github.com/Perrodevs/devpulse/blob/main/SECURITY.md) · [License](https://github.com/Perrodevs/devpulse/blob/main/LICENSE)
