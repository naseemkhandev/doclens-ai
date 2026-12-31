<div align="center">
  <img src="docs/images/doclens-mark.png" width="72" alt="">
  <h1>DocLens AI</h1>
  <p><strong>Ask a question. Open the page behind the answer.</strong></p>
  <p>Search PDFs in your browser or connect your own AI account for answers and summaries.</p>

  [![CI](https://github.com/naseemkhandev/doclens-ai/actions/workflows/ci.yml/badge.svg)](https://github.com/naseemkhandev/doclens-ai/actions/workflows/ci.yml)
  [![License: MIT](https://img.shields.io/badge/license-MIT-7652cf)](LICENSE)
  [![Node.js 26](https://img.shields.io/badge/Node.js-26-38764a)](.nvmrc)
  [![pnpm 12.14.0](https://img.shields.io/badge/pnpm-12.14.0-f5bf42)](package.json)

  [Quick start](#quick-start) · [Cloud library](#optional-cloud-library) · [AI Wallet](#connect-ai-wallet) · [Privacy](#where-your-data-goes) · [Deploy](#deploy-on-vercel) · [Contribute](CONTRIBUTING.md) · [Roadmap](plan.md)
</div>

![DocLens workspace showing a question about fragile roots and the cited passage on page 2 of Alpine Meadows](docs/images/workspace.jpg)

## Try it in a minute

1. [Start the app](#quick-start) and select **Try a sample document**. The three-page [Alpine Meadows field guide](public/alpine-meadows.pdf) is included.
2. Choose **How can I protect fragile roots?** Local search returns passages from the PDF without an account.
3. Select **Page 2** to open *Walking gently*. On a phone, switch between **Document** and **Chat**.
4. Optionally [connect a wallet](#connect-ai-wallet) to summarize the PDF, ask follow-up questions and compare an answer with its source excerpts.

<details>
<summary>Preview the landing page and wallet setup</summary>

![DocLens upload area and sample document button](docs/images/home.jpg)

<img src="docs/images/connect.png" alt="AI Wallet setup with provider choices" width="380">

</details>

## Reader tools on the homepage

Select **Reader** in the main navigation to reach three tools. All three work without signing in.

- **Explore the field guide** previews a passage from each chapter. Select **Open page** to jump to that page in the bundled PDF.
- **Set up your reader** changes the default zoom and Enter-to-send preference for this browser. The same controls are available in Settings.
- **Open in this tab** lists the sample and your open PDFs. Use the DocLens logo to return home, then select a document to resume its page and conversation. Reloading clears the tab’s documents and chats. Saved cloud copies remain accessible from the dashboard sidebar.

## Quick start

Use Node.js 26 and pnpm 12.14.0. The repository pins both versions in [.nvmrc](.nvmrc) and [package.json](package.json). If needed, [install pnpm](https://pnpm.io/installation) first.

```sh
git clone https://github.com/naseemkhandev/doclens-ai.git
cd doclens-ai
pnpm install --frozen-lockfile
pnpm dev
```

Open [localhost:3000](http://localhost:3000). You can read and search documents immediately. Local mode needs no database, provider credentials or environment file.

## Optional cloud library

> **Keep your original PDFs.** Cloud storage is temporary. If the next encrypted PDF cannot fit in the shared free allowance, DocLens permanently deletes **all users’ completed DocLens cloud copies** to make room. This can happen before the new upload finishes. Open files in your tab remain available until you close or reload it.

### Guests and signed-in users

Open [the workspace](https://doclens.naseemkhan.dev/dashboard) to read, search, browse pages and export a conversation as a guest. You can use a PDF up to **20 MiB (20,971,520 bytes)** with or without an account. Local tools remain available while DocLens checks your session. On the [sign-in page](app/sign-in/page.tsx), **Continue as guest** returns you to the reader with the current document, or the sample if no PDF is open.

The [dashboard](app/dashboard/page.tsx) at `/dashboard` opens the PDF reader and chat directly for everyone. Older `/workspace` links open the same view. Use **New document** to choose a PDF. Sign out before choosing a file you want to keep local.

1. Select the white **Sign in** button below **Settings** in the dashboard’s left sidebar. On a phone, select **Toggle sidebar** first. You can also sign in from the home or Settings header. Choose **Sign in with Google** on `/sign-in`. DocLens returns to the reader with your current PDF or the sample. Visiting `/sign-in` while signed in also opens the dashboard.
2. While signed in, choose a PDF up to **20 MiB** on the home page or dashboard. It opens immediately while the browser encrypts and uploads it. Keep the tab open until the upload finishes. If it fails, select **Retry upload**. The sidebar lists local files, cloud copies and the sample together under **Recent documents**. A cloud icon marks saved files. On mobile, select **Toggle sidebar** first. For a file you opened as a guest, choose **Save a copy** there to upload it.
3. Select a saved filename to reopen it in the reader. Open PDFs switch immediately. After a reload, DocLens checks your access and uses encrypted browser data when available. A cache miss requires fetching the encrypted PDF from storage. On another device, sign in with the same Google account first. Chats and reading position stay in the original tab.
4. **The trash button permanently deletes the saved PDF without a confirmation prompt.** It also closes the matching PDF and chat in this tab. If it was active, the sample opens. Your original file on disk is unchanged. Resetting the local session leaves saved copies intact.

Google sign-in and AI Wallet access are independent. The Google session lasts up to seven days in this browser. **Log out** in the left sidebar revokes it and keeps the dashboard open in guest mode. PDFs and chats already open in this tab remain visible. On shared devices, also use **Settings → Data & privacy → Reset session**.

### Profile

Select your photo or initial in the dashboard header, or **Profile** in the Settings header, to open [your profile](app/profile/page.tsx) at `/profile`. Edit **Display name**, choose whether to show your Google photo and select **Save changes**. Clear the name to restore the default. These preferences follow your DocLens account across devices. If you signed in before photo support was added, log out and sign back in to refresh your Google details.

Select **Settings** in the profile header for appearance, reader controls, AI connection and privacy options. Your profile shows the email verified by Google, the number of saved PDFs and their combined original size. Select a filename to reopen it in the reader, or use the trash button to delete it immediately.

Use **Back to workspace** at the left of the Profile or Settings header to return to the current PDF. **Log out** on Profile returns you to sign-in. Guests visiting `/profile` go to `/sign-in`. The dashboard and local settings stay available to guests. Guests can return to the workspace without signing in.

### Configure the library

For upgrades, rerun [db/library.sql](db/library.sql) before deployment to add the profile and session tables and expiry index. Existing uploads are preserved.

Start with [.env.example](.env.example) if you need a new `.env.local`. Add these values to your local file and to the deployment environment that will serve the library.

| Variable | Where to get it | Visibility |
| --- | --- | --- |
| `DATABASE_URL` | Run [db/library.sql](db/library.sql) in your Neon database and copy its pooled TLS connection string. | Server only |
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID` | Create a [Google OAuth web client](https://developers.google.com/identity/oauth2/web/guides/use-code-model) and copy the client ID. | Public at build time |
| `GOOGLE_CLIENT_SECRET` | Use the secret from the same Google web client. | Server only |
| `UPLOADTHING_TOKEN` | Copy the SDK v7 token from the [UploadThing dashboard](https://uploadthing.com/dashboard). The SDK uses this token alone. | Server only |

Register `http://localhost:3000` and your exact production origin under **Authorized JavaScript origins**. The hosted DocLens origin is `https://doclens.naseemkhan.dev`. Google sign-in uses the popup flow with `openid email profile`. It requires no Google Drive access. AI Wallet setup is independent.

Restart `pnpm dev` or rebuild the deployment after configuration changes. Without the public client ID, **Recent documents** shows only local files and the sample. For production, make sure UploadThing can reach the signed callback at `/api/uploadthing`. A local production build also needs a publicly reachable callback for real uploads.

[UploadThing storage](https://uploadthing.com/) is shared across apps on the account. Local and deployed environments sharing the same Neon database and UploadThing app can reset each other’s saved PDFs. Use separate test resources to isolate production.

The [capacity check](lib/storage-capacity.ts) runs when a signed-in user prepares an upload. It includes the 28 encryption bytes and checks the shared 2 GiB free allowance twice before deletion. It leaves unrelated objects, pending uploads and sessions alone. If clearing DocLens cannot free enough space, the PDF stays local and **Retry upload** remains available. Review the quota check before changing storage plans.

Picking the same file again from your device creates another copy. Opening the sample, a recent document or a cloud copy never starts an upload. See [security guidance](SECURITY.md#cloud-library) for how encryption keys and access are managed.

## Connect AI Wallet

DocLens uses [TensorPass AI Connect](https://github.com/tensorpass/aiconnect). This is an independent community project.

1. In `.env.local`, set `NEXT_PUBLIC_TENSORPASS_SITE_KEY` to the **public site key** for your domain. Restart the dev server after changing it. Never use a provider secret here.
2. In the workspace, choose **Connect AI**. If no wallet is detected, follow **Set up AI Wallet**. Some extensions need a page reload, so try the sample first.
3. Pick a preferred provider if supported and approve in the wallet. Your wallet determines which accounts and models are available.
4. Select **Summarize PDF** or send a question. Responses stream when supported. You can stop a request, copy a response, expand **Source excerpts** or switch back to **Local search**.
5. Select **AI connected** to review or disconnect the account. Clearing documents does not revoke wallet access.

Without a site key, the SDK may warn about missing configuration. Automated tests simulate wallet responses. Live access depends on your domain, wallet and provider. Provider limits and charges may apply.

## Follow a citation

Select a page link in chat to scroll to the matching excerpt. The gold highlight follows zoom changes. Clear it with the close button or navigate to another page. If an AI citation refers to several excerpts on the same page, the inline link selects the first. Open the source list to choose a specific excerpt.

## Browse PDF pages

Select the page counter in the reader toolbar to open **Browse pages**. Choose a thumbnail or enter a page number and press Enter. Previews render locally in groups of six. Press Escape to return without changing pages.

Select the chart icon in **Browse pages** to open **Document statistics**. DocLens checks every page locally and estimates reading time at 200 words per minute using selectable text. You can jump to the first page without text. Closing the statistics view stops an unfinished scan.

## Keyboard shortcuts

Open **Shortcuts** in the workspace sidebar or press `?` outside a text field. Press `B` to toggle the sidebar, Left or Right to change pages, `+` or `-` to zoom, and `0` to fit the page width. Press `/` to focus the question box and Escape to return to the reader without losing your draft. The guide reflects your Enter-to-send preference.

## Export and regenerate answers

Use **Export conversation** in the chat header to download the current document’s completed turns as plain text or JSON. Both include local matches and page references. Extra AI source excerpts are optional. Downloads stay on your device after you reset the session and may contain private text.

**Regenerate response** sends the latest AI question or summary again with the same excerpts in the same connected provider session. Provider usage may apply. A successful reply replaces the original. Stopping or failing keeps the original answer.

## Personalize the workspace

The theme switch in the header applies across Home, Sign in, Dashboard, Profile and Settings. Gold buttons mark primary actions, including **Upload PDF** and **New document**. The sidebar keeps **Sign in** or **Log out** white in both themes.

Open **Settings** in the workspace sidebar or visit [local settings](http://localhost:3000/settings).

- **Appearance** follows your system theme by default. Light and Dark override it until you select System again. Your browser remembers this choice, the default PDF zoom and Enter-to-send on this device. When Enter-to-send is off, press Ctrl + Enter or Command + Enter to submit.
- **AI connection** lets you connect or manage the wallet.
- **Data & privacy** can clear chats while keeping documents open, or reset the session and return to the sample. Both actions ask for confirmation and preserve preferences.

## Where your data goes

| Action | Data flow |
| --- | --- |
| Open a PDF | React PDF and PDF.js read the file in the browser. DocLens keeps open files and history in tab memory. The browser can also cache up to five encrypted cloud PDFs. Logging out clears this cache. |
| Sign in to the library | Google verifies your account. DocLens stores a session token in an HTTP-only cookie. Neon stores its hash, your Google subject ID, email and expiry. Neon also stores your Google name and photo URL, display name and photo visibility setting. The dashboard and profile fetch your saved filenames and sizes. The dashboard can display a cached initial while verifying your session. Only that initial and its expiry are stored in localStorage for account display. |
| Choose a PDF while signed in or select **Save a copy** | Your browser encrypts the PDF and sends it to UploadThing. Neon stores the key, Google subject ID, filename, size, save time and storage reference. Database administrators with access to these records can decrypt saved files. |
| Local search | The browser ranks text by matching question terms. No question or PDF text goes to an AI provider. |
| Connect AI | The SDK checks wallet status and requests approval. Connecting alone does not send PDF text. |
| Ask AI | Your provider receives the question, selected excerpts and up to two recent AI turns for that document and wallet session. |
| Summarize | The provider receives sampled text from across the PDF and the summary request. A short document may fit in full. |
| Clear session | **Settings → Data & privacy → Reset session** resets local documents and history. Reloading also clears them. Cloud copies and provider records remain. |

Only use documents you have permission to share. Review your provider’s data practices before using AI mode. Keep private PDFs outside the project, especially the publicly served `public/` directory.

### Limits worth knowing

- Open one PDF at a time, up to **20 MiB per file**. Multiple documents can stay open in the same tab.
- For a password-protected PDF, enter the password in the reader. DocLens uses it locally and does not save it in your settings.
- Pages without selectable text remain viewable. To search a scan, run optical character recognition (OCR) on the file and reopen the searchable copy.
- Questions search the first 100 pages by default. Use **Search pages** above the chat input to choose the current page or any range of up to 100 pages. Each response lists the pages checked and any without selectable text. The selection stays with that document for the session. Local search returns up to three matches. AI questions use up to eight excerpts.
- Summaries sample up to **16 evenly spaced pages** with a 16,000-character text budget. The UI labels incomplete coverage.
- Citation buttons link only to pages included in the request. Check the source yourself, since a valid page number does not guarantee a correct interpretation.

## How it works

```mermaid
flowchart LR
  A[PDF in browser] --> B[PDF.js text by page]
  A -->|Signed-in autosave or manual save| K[Browser encryption]
  L[Google sign-in] --> M[Library API]
  M --> N[Neon keys and file details]
  M -->|Key| K
  K --> O[UploadThing encrypted files]
  B --> C{Mode}
  C -->|Local| D[Rank matching passages]
  C -->|AI| E[Select excerpts]
  E --> F[TensorPass AI Wallet]
  F --> G[Connected provider]
  G --> H[Markdown answer]
  H --> I[Page references]
  D --> I
  I --> J[PDF viewer]
```

| Area | Implementation |
| --- | --- |
| Interface | [Next.js App Router](app), React, TypeScript, Tailwind CSS, Motion and Iconsax |
| Reader and chat | [Workspace](components/workspace/workspace.tsx) and [Markdown rendering](components/chat/answer.tsx) |
| Authentication | [Account controls](components/account.tsx) and [server sessions](lib/library-server.ts) |
| Cloud library | [Dashboard](app/dashboard/page.tsx), [saved files](components/workspace/library.tsx), [automatic uploads](lib/cloud-save.ts), [browser encryption](lib/library.ts), [library API](app/api/library/route.ts), [UploadThing route](app/api/uploadthing/route.ts) and [Neon schema](db/library.sql) |
| AI account access | [AI Connect integration](hooks/use-connection.ts) |
| Retrieval | [Page sampling, ranking and citation handling](lib/document-chat.ts) |
| Reader controls | [PDF viewer and toolbar](components/pdf) |
| Profile and preferences | [Profile](app/profile/page.tsx), [Settings panels](components/settings) |
| Browser interactions | [Shared hooks](hooks) for uploads, wallet access and chat requests |
| Session state | [Zustand document store](lib/documents.ts) |

## Test and build

```sh
pnpm check
pnpm build
pnpm exec playwright install chromium
pnpm test:e2e
```

`pnpm check` runs ESLint, TypeScript and Vitest. Playwright starts the production build on port 3187. With Chrome installed, macOS and Linux users can skip the Chromium download and run `PLAYWRIGHT_CHANNEL=chrome pnpm test:e2e`. No wallet or live provider is needed for CI.

**Troubleshooting** · If the PDF worker version differs from the renderer, reinstall with the committed lockfile. Update `react-pdf` and `pdfjs-dist` together. If a build fails while fetching Geist, check access to Google Fonts from the build environment.

### Test the cloud library

The default Playwright run checks the guest file limit and skips scenarios requiring mock Google sign-in. On macOS or Linux, use the mock client ID for both the build and the test. These tests simulate Google and storage requests to check redirects, cancelled sign-in, guest access, browser encryption, automatic uploads from both pickers, manual guest-file saves, retry, reopening on mobile and deletion. The last command restores the normal build.

```sh
NEXT_PUBLIC_GOOGLE_CLIENT_ID=doclens-test pnpm build
NEXT_PUBLIC_GOOGLE_CLIENT_ID=doclens-test pnpm exec playwright test library.spec.ts
pnpm build
```

For a live check, use a disposable PDF on [localhost](http://localhost:3000/dashboard) or your deployed workspace. Sign in, choose the PDF, wait for the automatic save, reload and reopen it without signing in again. Delete the test copy, sign out and verify that local search still works and the cloud library requires sign-in.

## Deploy on Vercel

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fnaseemkhandev%2Fdoclens-ai)

For an existing fork, [import the GitHub repository](https://vercel.com/new) and select the **Next.js** preset. Use the repository root and leave the build and output settings at their framework defaults.

| Setting | Value |
| --- | --- |
| [Node.js version](https://vercel.com/docs/functions/runtimes/node-js/node-js-versions) | 26.x |
| [Package manager](https://vercel.com/docs/package-managers) | Set `ENABLE_EXPERIMENTAL_COREPACK=1` for Preview and Production to use the exact pnpm version in package.json. |
| [Cloud library variables](https://vercel.com/docs/environment-variables) | Set the [four library variables](#configure-the-library) for Production and redeploy. For previews, use isolated credentials and register the exact preview origin with Google. |
| AI Wallet | Add `NEXT_PUBLIC_TENSORPASS_SITE_KEY` for the production domain. Use a separate key for an authorized preview domain or test local mode there. |

You can deploy local search first, then register the stable domain with TensorPass. Follow the [AI Connect domain verification instructions](https://github.com/tensorpass/aiconnect) and redeploy after changing public variables. Verify the sample, page links, wallet approval, a real answer and disconnect on the production URL.

## Contribute

Anyone can fork the project and open a pull request. Start with the [contribution guide](CONTRIBUTING.md), [roadmap](plan.md) or [open issues](https://github.com/naseemkhandev/doclens-ai/issues). Documentation, accessibility improvements and reproducible bug reports are welcome.

Please follow the [code of conduct](CODE_OF_CONDUCT.md). Report vulnerabilities through the [security policy](SECURITY.md), never in a public issue.

## License and credits

[MIT](LICENSE) © 2026 Naseem Khan and DocLens AI contributors. Dependencies retain their own licenses. See the [TensorPass notice](NOTICE). The sample field guide and generated meadow artwork were created for this project.

## Search visibility

Only the homepage appears in the sitemap. Other app pages request no indexing. Social previews and structured data use static product information and never read visitor documents.
