# DocLens AI

A PDF assistant using TensorPass AI Connect. See [the development plan](plan.md) for scope and milestones. The landing page supports local PDF preview and a guided sample. Connect AI Wallet to ask questions or choose **Summarize PDF**.

## Local development

Use pnpm from the project root.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open [localhost:3000](http://localhost:3000).

## Checks

Run `pnpm lint`, `pnpm typecheck` and `pnpm build` before submitting changes.
Use `pnpm test` for Vitest. Run `pnpm build` before `pnpm test:e2e` to test the production build with Playwright. Install the browser with `pnpm exec playwright install chromium`.

With Google Chrome already installed, use `PLAYWRIGHT_CHANNEL=chrome pnpm test:e2e` to skip the Chromium download.

## TensorPass AI Wallet

Open the sample in the workspace and choose **Connect AI**. DocLens loads AI Connect on demand. A compatible wallet lets you choose a preferred provider here. Other wallets handle account selection during approval. Select **AI connected** to review the linked account or disconnect.

Set `NEXT_PUBLIC_TENSORPASS_SITE_KEY` in `.env.local` to the public site key for your domain, then restart Next.js. Never use a provider secret here. Without a site key, the SDK warns about the missing configuration. The connection tests use a simulated wallet and do not verify live provider access.

AI mode sends the question, selected PDF text and up to two previous AI turns from this document and wallet session. Responses stream when supported. Select **Local search** to search without sending content. Clearing documents does not disconnect the wallet.

Questions search the first 100 pages for up to eight excerpts. Summaries use a text budget of 16,000 characters across up to 16 evenly spaced pages. Partial summaries are labeled. Citation buttons only open pages included in the request. Check the underlying excerpts for accuracy.
