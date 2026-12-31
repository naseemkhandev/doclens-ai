# Security policy

Security fixes target the latest code on the main branch.

## Report a vulnerability privately

Use [GitHub private vulnerability reporting](https://github.com/naseemkhandev/doclens-ai/security/advisories/new) when available. If GitHub does not offer a private report, contact the [maintainer](https://github.com/naseemkhandev) through a private contact method on their profile. If none is listed, ask for a private reporting channel without describing the vulnerability publicly.

Include the affected commit, browser, impact and minimal reproduction steps using a synthetic document. Omit secrets, session data, real documents and personal information. Please allow time for investigation before publishing details.

## Trust boundaries

- Treat PDF contents and generated answers as untrusted. A citation identifies a page and does not establish that a claim is true.
- Connecting the wallet and submitting an AI request are different actions. Local search should never submit text to a provider. Report unexpected data sharing privately.
- The TensorPass site key is public. Never put private credentials in browser configuration, logs, issue reports or test fixtures.
- Review dependency updates and run `pnpm audit --prod` before releases. Report suspected upstream issues to the affected project's maintainers privately.
