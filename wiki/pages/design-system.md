---
summary: "Read when changing semantic design tokens, shared UI primitives, or the development-only design preview."
paths:
  - src/app/globals.css
  - src/app/components/ui
  - src/app/design-preview
  - src/lib/utils.ts
---

# Design system

[Global styles](../../src/app/globals.css) own semantic color pairs, fluid text sizes, and the shared `site-container` content frame. Register new custom text sizes in [cn's merger](../../src/lib/utils.ts) so foreground overrides preserve typography.

[Section and SectionHeading](../../src/app/components/ui/section.tsx) own the content frame, section rhythm, and optional numbered dividers. Pages own section order and numbering. [Button, ButtonLink and TextLink](../../src/app/components/ui/button.tsx) share control styles; use native buttons for actions and links for navigation.

The [development-only preview](../../src/app/design-preview/page.dev.tsx) at `/design-preview` demonstrates color roles, type scale, actual control primitives, and a sample section composition. Keep examples compact and use real pages for full website layouts. Update samples when semantic tokens or shared primitives change. Development page discovery is configured in `next.config.ts`.
