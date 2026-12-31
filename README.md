# DocLens AI

A planned PDF assistant using TensorPass AI Connect. See [the development plan](plan.md) for scope and milestones. The landing page supports local PDF preview and a guided sample. Live AI chat is still planned.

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

Search stays local, even after approval. DocLens does not send messages or PDF text to the wallet. Clearing the document session does not revoke wallet access.
