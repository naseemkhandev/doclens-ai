<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Interface icons

Use named Iconsax components from `iconsax-reactjs` for UI icons, including in generated components. Use ExportSquare for external links and directional arrow components for navigation. Avoid text glyphs, emoji and rotated substitutes for icons.

## Styling

Use Tailwind CSS v4 utilities in React components for new UI and edits. Include responsive, dark mode, focus, and reduced-motion variants where relevant. Reuse shared components and theme tokens. Use Tailwind `@apply` for shared selectors such as rendered Markdown and third-party DOM. Reserve plain CSS for features Tailwind cannot express, such as custom keyframe definitions. Keep required library styles, including the React PDF text layer.
