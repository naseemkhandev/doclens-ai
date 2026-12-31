# Contributing to DocLens AI

Anyone can open an issue or pull request. You can contribute without a wallet, paid subscription or access to the production deployment.

## Pick a change

- For small corrections and reproducible bugs, open a focused pull request directly.
- For a new feature or a change to document storage, network access or AI context, open a [feature request](https://github.com/naseemkhandev/doclens-ai/issues/new/choose) first so we can discuss the trade-offs.
- For a suspected vulnerability, follow [SECURITY.md](SECURITY.md). Do not post a public reproduction.

Read the [code of conduct](CODE_OF_CONDUCT.md). The [roadmap](plan.md) lists useful starting points.

## Work from a fork

Fork the repository on GitHub and replace YOUR-USERNAME below with your handle. Use Node.js 26 and the pnpm version in package.json.

```sh
git clone https://github.com/YOUR-USERNAME/doclens-ai.git
cd doclens-ai
git remote add upstream https://github.com/naseemkhandev/doclens-ai.git
git switch -c fix/keyboard-navigation
pnpm install --frozen-lockfile
pnpm dev
```

Open the bundled sample at [localhost:3000](http://localhost:3000). For wallet work, start with the simulated provider in [the connection tests](tests/e2e/connection.spec.ts).

## Document feature changes

Include Markdown updates in the same pull request whenever you add, change or remove a feature. Update the [README](README.md) with how to use it, the defaults and any setup or limitations. Keep the [roadmap](plan.md) current. Update [security guidance](SECURITY.md) when data handling or access changes, and this guide when development or testing changes. Verify links, UI labels and commands against the implementation.

Run the [profile tests](tests/e2e/profile.spec.ts) with the mock Google client to check guest access, navigation and logout. Check the header photo, initial fallback, profile edits and persistence after reload. The mobile library tests cover inline sidebar files, profile downloads, deletion and sidebar logout. Apply [the library schema](db/library.sql) to an isolated test database before live checks.

Check that guests see **Sign in** below **Settings** in the dashboard sidebar and signed-in users see **Log out** in the same spot. Verify that the [Google logo](public/google-g.png) renders on the sign-in page in both themes and that guests can continue even when the Google script fails.

For authentication and library changes, test guest access, direct access to the reader at `/dashboard`, the redirect from `/sign-in` after login, reload, sign-out and the 20 MiB boundary. Verify automatic uploads from home and dashboard, retry after failure, and that signing in with a guest PDF or reopening a saved copy triggers no upload. Run the [mocked cloud library test](README.md#test-the-cloud-library) alongside the standard checks. Use synthetic PDFs and isolated test resources for any live checks. Keep credentials out of test output. Use the [mocked capacity tests](tests/unit/storage-capacity.test.ts) for shared storage resets. Never fill a shared live account to test cleanup.

## Review checklist

Use the shared [Button variants](components/ui/button.tsx) for buttons and links. Use `action` for gold actions, `outline` for alternatives, `account` for white sidebar actions and `destructive` for deletion. Keep page spacing, focus colors and panel radii in [global theme utilities](app/globals.css). Run the [theme checks](tests/e2e/theme.spec.ts) in Chrome and review hover, focus and disabled states in both themes.

- Keep the change scoped. Explain user-visible behavior and important trade-offs.
- Use TypeScript, Iconsax components, keyboard-accessible controls and reduced-motion support. Check desktop and narrow screens.
- Keep PDF processing local by default. Avoid logging document text, wallet data and conversation content.
- Add a regression test where practical. Keep test inputs synthetic. Use pnpm and commit lockfile changes alongside intentional dependency updates.
- Never commit private PDFs, environment files, credentials or personal screenshots. Review the staged diff before pushing.

```sh
pnpm check
pnpm build
pnpm exec playwright install chromium
pnpm test:e2e
git diff --check
```

## Submit

Commit the intended files, push your branch to your fork and open a pull request targeting `main`. Describe what you tested, include screenshots for UI changes and note any checks you could not run. Documentation-only fixes can list the commands or links you checked.

By submitting a contribution, you agree to license it under the project's [MIT license](LICENSE). Only submit material you have permission to share.
