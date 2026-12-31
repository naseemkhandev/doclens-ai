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
