# What DevPulse stores and sends

The offline demo and Built-in analysis run on the device. DevPulse has no analytics, telemetry or application account. Opening a live developer or repository sends that public identity to GitHub. Loading a remote avatar can contact GitHub's avatar host. Clicking an external link opens the system browser.

Public REST requests use anonymous access. The optional GitHub token authorizes a fixed GraphQL query. Rust discards restricted contributions and private or internal repositories and returns verified public records to the interface. Missing provenance or coverage can make a metric unavailable. HTTP work necessarily exposes ordinary connection metadata, such as the requesting IP, to its destination.

| Stored on the device | Control |
| --- | --- |
| Appearance, onboarding, saved provider address/model, window geometry | Change them in Settings or through the native window |
| Public REST cache and saved Insights evidence | Settings → Local data → Clear query cache |
| Recent developers and favorites | Clear profile history in Settings or Developers. Favorites can be removed individually |
| Up to 30 generated reports with evidence, engine, model and reported usage | Insights → Clear history |
| Optional GitHub credential and provider keys | Disconnect GitHub or remove the key for the configured endpoint. Revoke at the issuer to invalidate the credential there |
| Exported reports | The user selects where to save each file and can delete it there |

Local model requests go to the configured loopback service. Its operator controls any onward traffic. For cloud AI, DevPulse shows the selected evidence and destination and requests native confirmation per operation. A connection test requests model names. A generation test uses synthetic evidence. A report generation sends the selected evidence, model settings and instructions. Only the selected endpoint receives its configured key. Credentials and raw provider transcripts are excluded from report history and exports. The provider controls its own retention and billing.

The browser preview uses separate origin storage. The installed app uses its local webview store and the OS credential manager. People with access to the same OS account can read its saved public reports. [Credential handling](CREDENTIAL_SECURITY.md) · [Security audit](SECURITY_AUDIT.md)
