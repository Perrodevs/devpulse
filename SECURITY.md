# Reporting security issues

Use **Security → Report a vulnerability** when available. If the form is unavailable, ask the maintainer **Perrodevs** for a private contact method, sharing only a request for contact in a public issue. Keep sensitive details out of public issues, commit messages and screenshots.

Include the affected version or commit, operating system, observed effect, expected behavior and the smallest sanitized evidence needed for triage. Use synthetic data. Remove authorization headers, credentials, local paths and unrelated account data. If a real credential has been exposed, revoke it at the issuing provider, replace it and share only its location through the private channel.

Maintainers verify reports against the affected version, record affected versions, test a fix and coordinate disclosure with the reporter and owner. [Security audit](docs/SECURITY_AUDIT.md) · [Data handling](docs/PRIVACY.md)
