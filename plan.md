# DocLens AI roadmap

This roadmap describes priorities, not release commitments. Check [open issues](https://github.com/naseemkhandev/doclens-ai/issues) before starting a larger change.

## Available today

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

## Next up

- [ ] Verify the complete workflow on a deployed domain with a real AI Wallet. Test denial, disconnect, streaming and a provider that returns a single response.
- [x] Handle password prompts, image-only pages and malformed files with generated PDF fixtures and browser tests.
- [x] Search any range of up to 100 pages and show the pages searched for each response.
- [x] Add keyboard navigation tests for the sidebar, viewer and chat.
- [x] Offer conversation export and response regeneration.

## Ideas for discussion

- Opt-in local history with clear retention controls and deletion
- Multi-document comparison with distinct citations for each source

Keep local reading and search usable without a wallet. Discuss any new persistence, network requests or changes to provider context before implementing them.
