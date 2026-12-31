# Security policy

Security fixes target the latest code on the main branch.

## Report a vulnerability privately

Use [GitHub private vulnerability reporting](https://github.com/naseemkhandev/doclens-ai/security/advisories/new) when available. If GitHub does not offer a private report, contact the [maintainer](https://github.com/naseemkhandev) through a private contact method on their profile. If none is listed, ask for a private reporting channel without describing the vulnerability publicly.

Include the affected commit, browser, impact and minimal reproduction steps using a synthetic document. Omit secrets, session data, real documents and personal information. Please allow time for investigation before publishing details.

## Trust boundaries

- Treat PDF contents and generated answers as untrusted. A citation identifies a page and does not establish that a claim is true.
- Connecting the wallet and submitting an AI request are different actions. Local search should never submit text to a provider. Report unexpected data sharing privately.
- The TensorPass site key and Google client ID are public. Keep `DATABASE_URL`, `GOOGLE_CLIENT_SECRET` and `UPLOADTHING_TOKEN` server-side. Keep downloaded OAuth credentials, session proofs, encryption keys and signed upload URLs out of Git, logs, issue reports and screenshots.
- Review dependency updates and run `pnpm audit --prod` before releases. Report suspected upstream issues to the affected project's maintainers privately.

## Cloud library

Opening a PDF keeps it in tab memory. **Save a copy** sends an encrypted copy to UploadThing. Google sign-in uses `openid email` and requires no Drive permissions. AI Wallet access is separate.

- The server exchanges the Google authorization code and uses the verified account’s subject ID to scope library records. Treat the signed one-hour session as a bearer credential. **Disconnect** discards it in the browser. A copied session remains valid until expiry.
- The browser encrypts each copy with AES-GCM using a fresh 256-bit key and a 12-byte initialization vector. UploadThing receives an opaque filename and encrypted bytes. Treat the storage URL as public.
- Neon holds the decryption key, original filename, size, save time, owner ID and storage reference. Anyone with sufficient database access can decrypt the files. Restrict database access and avoid sharing production secrets with untrusted preview builds.
- The server checks ownership before releasing a key or deleting a copy. Keep UploadThing callback signature verification enabled. Resetting the local session leaves cloud records intact. Deleting a saved copy removes the storage object and database entry. Existing downloads and open local copies remain.

See the [cloud library setup](README.md#optional-cloud-library) for configuration and testing.
