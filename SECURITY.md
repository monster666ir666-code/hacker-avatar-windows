# Security

- API keys are entered locally, encrypted with Electron `safeStorage` (Windows DPAPI) and never sent anywhere except the AI endpoint the user configures.
- The renderer runs with context isolation, sandboxing and no Node integration.
- Custom avatar images and settings stay in the app's local user-data folder.

Please do not open a public issue containing a real API key or private data. Report sensitive problems privately to the repository owner.
