<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Feature documentation

Whenever you add, change or remove a feature, update the relevant Markdown files in the same change. Document the current behavior in `README.md` and keep `plan.md` aligned with what has shipped. Update `SECURITY.md` for changes to authentication, data handling or trust boundaries and `CONTRIBUTING.md` for changes to development or testing. Keep configuration examples in sync with `.env.example` and use placeholders for secrets.

Before finishing, check the instructions against the implementation, verify local links and heading anchors, and remove obsolete guidance. Mention the documentation updates in the handoff.

## Interface icons

Use named Iconsax components from `iconsax-reactjs` for UI icons, including in generated components. Use ExportSquare for external links and directional arrow components for navigation. Avoid text glyphs, emoji and rotated substitutes for icons.

## Styling

Use Tailwind CSS v4 utilities in React components for new UI and edits. Include responsive, dark mode, focus, and reduced-motion variants where relevant. Reuse shared components and theme tokens. Use Tailwind `@apply` for shared selectors such as rendered Markdown and third-party DOM. Reserve plain CSS for features Tailwind cannot express, such as custom keyframe definitions. Keep required library styles, including the React PDF text layer.

## UI components

Use the project's shadcn/ui components for application controls. Check `components/ui` first, then add missing primitives with `pnpm exec shadcn add` using the configured Base UI style. Adapt generated icons to Iconsax and extend shared variants for recurring styles. Keep native elements for browser-specific behavior such as PDF file inputs. Preserve keyboard access, visible focus, form submission, and light and dark themes.

Every installed or updated shadcn component must inherit the DocLens light and dark tokens from `app/globals.css`. Match the existing pill actions, soft violet selections, card radii, typography and single keyboard focus treatment. Use the shared Button variants for gold actions, high-contrast header controls and secondary actions. Check hover, disabled and focus states in both themes and narrow layouts before shipping. Review generated changes so CLI updates preserve these conventions.
