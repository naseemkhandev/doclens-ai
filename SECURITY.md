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

While signed in, selecting a new PDF automatically sends an encrypted copy to UploadThing. Files opened as a guest stay in tab memory until the user selects **Save a copy**. The sample, recent document list and cloud downloads do not trigger uploads. Google sign-in uses `openid email profile` and requires no Drive permissions. AI Wallet access is separate.

- The server exchanges the Google authorization code and uses the verified account’s subject ID to scope library records. The browser receives a random session token in an HTTP-only, same-site Lax cookie scoped to `/api` and marked Secure in production. Treat it as a bearer credential. Neon stores the token hash, account ID, email and expiry. The dashboard is public. Only cloud actions require Google sign-in. The library API and upload middleware independently check the session before granting access to cloud files. Guests can use local tools without one.
- Neon stores the Google name and photo URL alongside DocLens display preferences, keyed by the verified Google subject. Profile edits accept only a display name of up to 60 characters and a photo visibility preference. The browser loads the Google-hosted photo without a referrer when enabled and falls back to an initial. Hiding the photo preserves its URL. The sidebar and profile load only the current owner’s saved PDF records. Signing out hides profile data while open documents and chats remain in tab memory.
- Sessions expire after seven days. **Sign out** revokes the database record and clears the cookie. A new sign-in replaces the current browser session and removes expired session records. Expired records may remain until another sign-in. Clear open documents separately on a shared computer.
- Both guests and signed-in users have a 20 MiB PDF limit. The server checks that the account shown at selection still matches the session before preparing a key. Upload authorization checks the encrypted size against the declared file size plus 28 bytes for the initialization vector and authentication tag. The browser checks the PDF header locally.
- The browser encrypts each copy with AES-GCM using a fresh 256-bit key and a 12-byte initialization vector. UploadThing receives an opaque filename and encrypted bytes. Treat the storage URL as public.
- Neon holds the decryption key, original filename, size, save time, owner ID and storage reference. Anyone with sufficient database access can decrypt the files. Restrict database access and avoid sharing production secrets with untrusted preview builds.
- The server checks ownership before releasing a key or processing an individual deletion. Keep UploadThing callback signature verification enabled. Resetting the local session leaves cloud records intact. Deleting a saved copy removes the storage object and database entry. Deletion also closes the matching document and chat in the current tab and evicts its cached bytes. Other tabs and original files on disk are unaffected.
- [Browser caching](lib/pdf-cache.ts) stores up to five encrypted cloud PDFs by opaque ID in Cache Storage. Keys, filenames and plaintext stay out of this cache. Reopening a cached file requires a fresh authorized key request. Cache cleanup on deletion, logout or session expiry is best effort.

The dashboard uses `doclens.profile.v1` in localStorage for an initial and expiry only. A cached initial can appear on a shared device during verification. The app clears it on logout or session expiry and checks the server when the entry changes in another tab. Cached data cannot authorize uploads, reveal the library or grant access to Profile.

### Shared storage reset

Any authenticated upload request that exceeds the remaining shared free allowance can trigger permanent deletion of every user’s completed DocLens cloud copies. The request can trigger cleanup even if the new upload is abandoned. Keep original documents elsewhere. Environments sharing both the database and storage share this deletion scope.

The [server](lib/storage-capacity.ts) rechecks usage under a PostgreSQL advisory lock and targets only completed storage keys recorded in Neon. It skips cleanup on ambiguous usage data or insufficient reclaimable capacity. Storage deletion and database changes are separate operations. A failure can leave a partial reset or stale records. Reconcile affected keys against provider records before removing stale metadata. Never test a full reset against production.

See the [cloud library setup](README.md#optional-cloud-library) for configuration and testing.
