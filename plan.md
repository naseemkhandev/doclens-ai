# DocLens AI roadmap

This roadmap tracks current priorities. Check [open issues](https://github.com/naseemkhandev/doclens-ai/issues) before starting a larger change.

## Available today

- [x] Preview sample chapters, set reading preferences and resume open PDFs from the homepage
- [x] Shared header spacing, panel styles and button states across light and dark themes
- [x] Local PDF preview, text search, zoom and page navigation
- [x] Responsive workspace with a bundled sample and reduced-motion support
- [x] AI Wallet connection, disconnect and provider preference
- [x] Streaming Markdown responses, summaries, source excerpts and page links
- [x] Settings with theme, zoom, keyboard and data controls
- [x] In-memory document history, cancellation and local search controls
- [x] Workspace keyboard shortcuts and a guide that reflects the Enter-to-send setting
- [x] Browse page thumbnails and jump directly to a page number
- [x] Inspect searchable pages, word count and estimated reading time locally
- [x] Highlight cited passages in the PDF reader
- [x] Keep guest reading and search available while checking account status
- [x] Open the full reader and chat directly on the dashboard for guests and signed-in users, with cloud controls in the sidebar
- [x] List cloud, local and sample PDFs together under Recent documents and reuse open documents with their page and chat history
- [x] Open Profile from the dashboard header photo and save a display name and Google photo preference in Neon
- [x] Show Google account details and saved PDF totals on Profile, open and remove cloud copies, and log out from Profile or the dashboard sidebar
- [x] Use matching white Sign in and Log out buttons in the dashboard sidebar and show Google sign-in and guest access over the DocLens meadow background
- [x] Cache the dashboard initial during session checks, redirect guests away from Profile and keep local tools public
- [x] Restore Google sign-in across reloads and revoke sessions on sign-out
- [x] Show file size, the 20 MiB limit and progress during encryption, upload, download and deletion
- [x] Automatically save new PDFs up to 20 MiB while signed in, support manual retries and keep guest files local until explicitly saved
- [x] Encrypt PDFs in the browser, upload to UploadThing and store keys and file details in Neon Postgres
- [x] Warn users about shared storage resets, recheck quota under a database lock and clear completed DocLens copies when a new PDF cannot fit
- [x] Delete a saved PDF and its matching tab entry and chat in one action
- [x] Reuse open files and cache encrypted cloud PDFs for faster reopening after reload
- [x] Handle password prompts, image-only pages and malformed files with generated PDF fixtures and browser tests
- [x] Search any range of up to 100 pages and show the pages searched for each response
- [x] Add keyboard navigation tests for the sidebar, viewer and chat
- [x] Offer conversation export and response regeneration

## Next up

- [ ] Verify the complete workflow on a deployed domain with a real AI Wallet. Test denial, disconnect, streaming and a provider that returns a single response.

## Ideas for discussion

- Opt-in local history with clear retention controls and deletion
- Multi-document comparison with distinct citations for each source

Keep local reading and search usable without Google sign-in, a wallet or cloud credentials. Discuss any new persistence, network requests or changes to provider context before implementing them.

## Search visibility (shipped)

The homepage has a canonical URL, social cards and SoftwareApplication metadata. Robots directives and a homepage-only sitemap limit indexing of app pages.
