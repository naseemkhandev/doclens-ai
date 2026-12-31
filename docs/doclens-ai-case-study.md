---
title: "How I Built DocLens AI, a PDF Reader That Takes You Back to the Source"
description: "A Next.js case study on searching PDFs in the browser, highlighting citations, streaming AI answers, and reopening encrypted files without downloading them again."
slug: "building-doclens-ai"
author: "Naseem Khan"
tags: ["Next.js", "TypeScript", "PDF.js", "AI", "PostgreSQL"]
coverImage: "https://raw.githubusercontent.com/naseemkhandev/doclens-ai/main/docs/images/workspace.jpg"
---

# How I Built DocLens AI, a PDF Reader That Takes You Back to the Source

“How can I protect fragile roots?”

That’s one of the first questions you can ask in DocLens. The answer is simple enough. Stay on marked trails. But the useful part comes when you click **Page 2**. The reader opens *Walking gently* and highlights the passage explaining how even a narrow shortcut can damage roots and expose soil to erosion.

You can try that whole interaction without signing in, uploading a file, or connecting an AI model.

[Try DocLens AI](https://doclens.naseemkhan.dev/) · [Open the reader](https://doclens.naseemkhan.dev/dashboard) · [View the source on GitHub](https://github.com/naseemkhandev/doclens-ai)

![DocLens showing a question about fragile roots alongside the highlighted passage on page two](https://raw.githubusercontent.com/naseemkhandev/doclens-ai/main/docs/images/workspace.jpg)

I built DocLens around a question I kept coming back to while designing the reader. How much work should it take to check an answer? If the reader has to copy a sentence, open another window, and search a PDF again, the citation has only done half its job.

That question shaped everything from the way I store extracted text to the layout of the mobile dashboard. Here’s how the pieces work together, where I ran into trouble, and what I’d change next.

## 1. Making the first question easy to ask

A blank upload screen asks people to find a file before they know whether the tool will help. I included a three-page field guide called [Alpine meadows](https://github.com/naseemkhandev/doclens-ai/blob/main/public/alpine-meadows.pdf) so someone visiting my portfolio can try the entire reading flow in under a minute.

1. Select **Try a sample document** on the homepage.
2. Choose **How can I protect fragile roots?** in the chat.
3. Select **Page 2** under the matching passage.
4. Zoom in and check the highlighted text against the original page.

The homepage also has a chapter preview, controls for default zoom and Enter-to-send, and a list of documents open in the current tab. The last two share state with the workspace. Changing the zoom on the homepage changes how the next PDF opens.

![DocLens homepage with the meadow backdrop, PDF picker and sample document action](https://raw.githubusercontent.com/naseemkhandev/doclens-ai/main/docs/images/home.jpg)

### 1.1 Three capabilities, three different permissions

I wanted readers to understand what happens to a document before they choose a file. I separated reading, saving, and asking an AI provider into independent actions.

| What you want to do | What you need | Where the data goes |
| --- | --- | --- |
| Read a PDF and find matching passages | A browser | Guest documents and local searches stay in the tab |
| Keep a PDF available across devices | Google sign-in | UploadThing stores encrypted bytes. Neon stores metadata and the key |
| Generate an answer or summary | A connected TensorPass AI Wallet | The selected provider receives the relevant text and request context |

Google sign-in enables automatic saving for newly selected PDFs. A PDF already open when you sign in stays local until you choose **Save a copy**. Connecting an AI provider is a separate decision.

## 2. Dividing the work between Next.js and the browser

The most useful architectural decision was deciding which work belonged on the device. A reader already has the PDF. For local search, sending that document to a server would add a network dependency before the first result.

I used the Next.js App Router and TypeScript for the application. The dashboard loads the interactive workspace dynamically with server rendering disabled for that component. That keeps browser-dependent PDF rendering behind the reader route. The visitor sees an opening state while the workspace loads.

| Layer | Implementation | Responsibility |
| --- | --- | --- |
| Interface | React, Tailwind CSS, shadcn/ui, Iconsax | Reader controls, dialogs, themes and responsive layout |
| PDF engine | React-PDF and PDF.js | Page rendering, selectable text, thumbnails and extraction |
| Application state | Zustand | Active document, page, search range, chat history and preferences |
| AI connection | TensorPass AI Wallet | Provider selection, authorization and streamed responses |
| Server | Next.js Route Handlers and Neon Postgres | Sessions, ownership checks, profiles and file records |
| File storage | UploadThing and Web Crypto | Uploading and reopening encrypted documents |
| Verification | Vitest and Playwright | Search logic, storage rules and browser workflows |

The application runs on Vercel. The core reading flow also works locally without Google, Neon, UploadThing, or AI credentials.

## 3. Building search that remembers the page

Flattening a PDF into one long string makes it easy to search. It also loses the one piece of information I need when someone clicks a citation.

I extract text one page at a time and keep the page number attached to each candidate passage. Here’s the core of the [extraction loop](https://github.com/naseemkhandev/doclens-ai/blob/main/lib/document-chat.ts).

```ts
let text = cache.get(page)
if (text === undefined) {
  const data = await (await pdf.getPage(page)).getTextContent()
  text = data.items
    .map((item) => ("str" in item ? item.str : ""))
    .join(" ")
    .replace(/\s+/g, " ")
    .trim()
  cache.set(page, text)
}
```

The first question pays the cost of extracting text from the selected pages. A follow-up question can reuse those strings. If someone changes the range from pages 1–20 to pages 15–30, the overlap is already available.

### 3.1 Ranking passages without a vector database

For local search, I normalize the question, remove common English words, and keep up to 32 distinct terms. I split the page text into sentences and score each sentence by how many terms it contains.

For the question about fragile roots, a sentence containing both *fragile* and *roots* scores higher than one containing only *roots*. I keep the best three local matches as I move through the document.

That makes the ranking easy to explain. It also exposes a limitation. Searching for *trail erosion* can find those exact terms, while *damage from hikers* might miss a relevant passage written in different words. The scoring uses substring matches, so short terms can also match inside longer words.

Before introducing a more complex retrieval system, I’d build a small set of questions with known source pages and measure how often the right page appears in the top three.

### 3.2 Showing what the search covered

A search that checks 100 pages of a 400-page report should make that boundary visible. DocLens starts with the first 100 pages and lets the reader pick the current page or another range of up to 100 pages. Each document keeps its own selection.

The response records which pages had searchable text and which were skipped. This matters with scanned PDFs. A page can look perfectly legible on screen while PDF.js finds no text to search. In that case, DocLens explains how to use optical character recognition and reopen the searchable copy.

## 4. Turning a citation into a working control

A page link gets the reader close. On a dense page, they still have to find the right paragraph.

I used the PDF text layer to close that gap. When someone selects a reference, the reader navigates to the page, finds the source text across the rendered text nodes, and creates a browser range for the match. The [highlight component](https://github.com/naseemkhandev/doclens-ai/blob/main/components/pdf/source-highlight.tsx) registers that range with the CSS Custom Highlight API.

```ts
CSS.highlights.set("doclens-source", new Highlight(range))
```

The subtle bug here is zoom. Changing the PDF scale can replace the text nodes. A range tied to the old nodes can disappear even though the reader is still looking at the same sentence.

I kept the passage and page as the source of truth so the highlight can be rebuilt after rendering. I also made the page jump useful on its own when the browser cannot highlight a match.

One of my favorite browser tests follows that exact sequence. It opens the source, checks that the highlighted range contains *fragile roots*, zooms to 125%, switches to a phone-sized viewport, and checks the citation again.

## 5. Adding AI without losing sight of the evidence

Local search returns excerpts. For explanations, follow-up questions, and summaries, readers can connect an AI provider through TensorPass AI Wallet.

![The DocLens AI Wallet connection flow with provider selection](https://raw.githubusercontent.com/naseemkhandev/doclens-ai/main/docs/images/connect.png)

For a question, the app ranks longer chunks and sends up to eight excerpts. It can include up to two recent turns from the same document and wallet session. Responses appear as Markdown, and the reader can stop generation, regenerate an answer, or export the conversation as plain text or JSON.

I only make a page reference clickable if the page was included in the request. That prevents the interface from turning an unsupported page number into a convincing link. A model can still misinterpret a passage, which is why I keep the original PDF within reach.

### 5.1 What “summarize” means for a long PDF

Question answering and summarization need different retrieval strategies. Ranking passages for the phrase *summarize this document* would tell me very little about which sections matter.

For summaries, I use an evenly spaced sample of up to 16 pages with a combined text budget of 16,000 characters. This is the selection logic from the project.

```ts
const size = Math.min(count, 16)
return Array.from({ length: size }, (_, i) =>
  size > 1 ? 1 + Math.round((i * (count - 1)) / (size - 1)) : i + 1,
)
```

For a 151-page report, that selects pages 1, 11, 21, and so on through 151. If an important exception appears only on page 77, the summary can miss it. The interface flags partial coverage so the reader knows when to narrow the search and inspect a section directly.

## 6. Designing a workspace that survives interruptions

On desktop, I put **Recent documents** on the left, the PDF in the middle, and chat on the right. On a phone, the document and chat share the screen through separate views. Selecting a citation brings the document back into focus.

I keep the current page, conversation, and search range with each document. That lets someone ask a question about one PDF, switch to another, and return to the first without starting over.

A few details made a noticeable difference in everyday use.

- **One document list.** Local files, cloud files, and the sample appear together. A cloud icon identifies saved copies. I match saved entries by ID so two different reports called `report.pdf` can coexist.
- **One set of controls.** The homepage and Settings use the same zoom and keyboard controls. Gold marks primary actions, violet marks selections, and the account action stays white in either theme.
- **Recoverable failures.** A malformed PDF, an incorrect password, or a failed cloud upload gets its own recovery path. A failed upload leaves the local reader usable.
- **Separate lifetimes.** Theme, default zoom, and keyboard preferences survive a reload. Chat history and reading positions live in the current tab. Saving a PDF does not sync its conversation.

## 7. Saving a PDF across devices

The cloud library introduced a different problem. A signed-in reader expects a file to appear on another device, but I wanted the storage service to receive encrypted bytes.

Here’s the path a newly selected PDF takes.

1. The browser checks the file and enforces the **20 MiB** limit.
2. The library API verifies the session, checks available storage, and prepares a record in Neon with a file ID and encryption key.
3. The browser uses Web Crypto to encrypt the PDF with AES-GCM, a fresh 256-bit key, and a 12-byte initialization vector.
4. UploadThing receives the encrypted file under an opaque name. The upload callback completes the storage record.
5. When the reader reopens the PDF, the server verifies ownership before returning the information needed to decrypt it.

The key lives in Neon. Someone with sufficient access to both the key and the stored object could decrypt the document. That’s an important boundary for anyone considering this design for sensitive files.

### 7.1 Keeping sign-in fast without trusting local storage

Google sign-in creates a server-backed session using an HTTP-only cookie. The dashboard can display a cached initial while the session check runs. The server still decides whether to release profile data, file records, or a key.

I tested this by putting a cached initial in the browser without a valid session. The reader remains usable, but the profile and cloud library stay protected.

## 8. Fixing two bugs that made the library feel slow

### 8.1 Why was an open PDF downloading again?

The opening handler originally entered a downloading state before it checked whether the PDF was already in memory. Even when no network transfer was necessary, the interface suggested that it was starting over.

I moved the in-memory lookup ahead of the loading state. Then I added a small [encrypted browser cache](https://github.com/naseemkhandev/doclens-ai/blob/main/lib/pdf-cache.ts) for repeat visits.

| When a reader selects a PDF | What DocLens does |
| --- | --- |
| Already open in the tab | Selects the existing entry and restores its page and chat |
| Encrypted bytes available after reload | Checks access with the server and decrypts the cached bytes |
| New device, missing cache, or invalid cached bytes | Fetches the encrypted file from storage and decrypts it |

The cache holds up to five encrypted PDFs. It contains no decryption keys, original filenames, or plaintext. Signing out clears the cache on a best-effort basis.

I verified the behavior by counting file requests in Playwright. On a cache hit after reload, the test observed one authorization request and zero PDF transfers. With an empty cache, it observed one PDF transfer. That’s a more useful result here than claiming every file opens instantly.

### 8.2 Why did a deleted PDF ask to be saved again?

The original delete handler removed the cloud record and cleared the saved flag. The local document was still open. The interface saw an unsaved file and offered **Save a copy** immediately after the reader had deleted it.

The fix was to treat deletion as a document action. Once the server confirms deletion, DocLens removes the matching entry and its chat from the tab, evicts the cached bytes, and falls back to the sample if the deleted document was active. A failed deletion leaves the entry available.

The trash button performs this action immediately, without a second confirmation. The original file on the reader’s device is untouched.

## 9. What the free storage limit costs

The hardest trade-off in the hosted demo is retention. The project uses a shared 2 GiB storage allowance. When a new upload cannot fit, the server rechecks capacity under a PostgreSQL advisory lock before clearing completed DocLens cloud copies.

**That cleanup can permanently delete saved PDFs for every DocLens user.** It leaves unrelated storage objects alone. Readers should keep their originals and treat the hosted library as temporary storage.

For a service people rely on as an archive, I would replace that policy with per-account quotas, visible usage, and a way for each reader to choose which files to remove. That change would be a higher priority for me than adding another AI feature.

## 10. How I tested the project

The build covered in this article passed **20 Vitest tests and 43 Playwright tests**. I used synthetic documents and mocked cloud services to exercise failure cases without touching real user files.

| Scenario | What I checked |
| --- | --- |
| Image-only and mixed PDFs | The reader distinguishes missing text from an empty search result |
| Citation after zoom | The highlighted text still matches the selected passage |
| Expired session during upload | The local document stays usable |
| Reopening after reload | Cached bytes avoid a second file transfer |
| Deleting from Profile or the sidebar | The PDF disappears and no save prompt returns |
| Mobile navigation | Long filenames stay inside the layout and the reader restores the selected page |

These tests cover application behavior under controlled conditions. Testing the complete workflow on the deployed domain with a real AI Wallet and multiple providers is still on my roadmap.

### 10.1 Running it locally

With Node.js 26 and pnpm installed, you can try the guest workflow directly.

```bash
git clone https://github.com/naseemkhandev/doclens-ai.git
cd doclens-ai
pnpm install --frozen-lockfile
pnpm dev
```

Open [localhost:3000](http://localhost:3000) and choose the sample. The [setup guide](https://github.com/naseemkhandev/doclens-ai#optional-cloud-library) covers Google OAuth, Neon, and UploadThing if you want to run the cloud library as well.

## What I took away from building DocLens

The most useful design decision was keeping a page number attached to every passage. That small piece of data let me build local search, clickable references, source highlighting, and honest coverage labels around the same idea.

The next feature I’d like to explore is comparing two documents. A page number alone stops being enough as soon as two reports both have a page 12. Each citation would need to carry the document identity too, and selecting it should reopen the right file at the right passage.

That’s the standard I’d keep for any new feature. If a reader asks, “Where did that come from?”, the answer should be one click away.

[Try the sample](https://doclens.naseemkhan.dev/dashboard) · [Explore the repository](https://github.com/naseemkhandev/doclens-ai) · [Read the roadmap](https://github.com/naseemkhandev/doclens-ai/blob/main/plan.md)
