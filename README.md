# Next.js Service Business Starter

Starter for marketing-focused business sites built with Next.js App Router.

Small [project wiki](wiki/AGENTS.md) included. Replace its [overview](wiki/pages/project-overview.md) when starting a new website; add focused pages only as needed.

## Stack

- Next.js 16
- React 19
- TypeScript
- Tailwind CSS v4
- Motion
- Icons: @react-zero-ui/icon-sprite, which has full lucide and tabler icon sets
- Playwright for testing
- Biome for linting, formatting, import organization, and utility class sorting

## Rendering and Caching

`next.config.ts` enables Cache Components (including Partial Prerendering) and Partial Prefetching. Static marketing pages and the sitemap are prerendered automatically. Use `"use cache"` with `cacheLife` for reusable server data when adding data fetching. Keep request-time reads inside Suspense boundaries; the contact form uses `connection()` to read its runtime Turnstile configuration while the surrounding page is prerendered.

## Code Quality

- `npm run lint` checks lint rules, formatting, and imports.
- `npm run lint:fix` applies formatting, import organization, and safe fixes.
- `npm run format` formats supported files; `npm run format:check` checks formatting.
- `npm run format:classes` applies utility class sorting fixes only.
- `npm run typecheck` runs TypeScript, which Biome does not replace.

Install the `biomejs.biome` VS Code extension for the workspace's format and fix on save settings. Husky checks remain opt-in in `.husky/pre-commit`.

`biome.json` keeps the shared Serbyte rules with React/Next.js domains, Tailwind CSS directives, generated-file exclusions, and Playwright overrides. Next.js source retains global `process.env` access for framework replacement; contact handlers may log warnings and errors.

Biome's file-size limit is 2 MiB so it can resolve Playwright's type declarations, which exceed the default 1 MiB limit. `noUnresolvedImports` remains enabled.

Templated email HTML is excluded because its encoded inline CSS cannot be parsed by Biome. Application accessibility checks remain enabled. Class sorting has a separate fix command; `cn` and `twMerge` are excluded because argument order can affect merged styles.

Biome currently leaves Markdown, MDX, and YAML unformatted. Its utility class sorter does not fully reproduce the Tailwind Prettier plugin; see [Biome's class sorting limitations](https://biomejs.dev/linter/rules/use-sorted-classes/javascript/).

## Design Tokens

Edit the small palette and fluid type scale in `src/app/globals.css`. Colors use roles: `background` for the page, `surface` for cards and panels, `muted` for subdued areas, and `inverse` for dark sections. Pair a surface with its `-foreground` color, such as `bg-surface text-surface-foreground`.

`primary` and `secondary` are the main and supporting brand colors; `accent` adds emphasis. `success`, `warning`, and `danger` communicate status. Use `border` for dividers and visible focus outlines for keyboard navigation. Derive soft fills and states with utilities like `bg-primary/10`, `border-primary/20`, and `hover:bg-primary/90`. Tailwind supplies spacing, radius, and shadows.

The development-only [design system](wiki/pages/design-system.md) at `/design-preview` demonstrates palette, type scale, shared controls, and section composition.

These are project conventions based on [semantic color pairs](https://ui.shadcn.com/docs/theming) and [Tailwind theme variables](https://tailwindcss.com/docs/theme), not a universal token dictionary.

## Environment

Email delivery uses:

- `SMTP_USER`
- `SMTP_PASSWORD`

Use `.env.example` as the starting point.

Set `SITE_NAP.email` in `src/config/site-config.ts` to the recipient for production enquiries.

Contact validation lives in `src/app/contact/utils/validation.ts`; `field-limits.ts` shares length limits with browser controls. The email module owns message formatting, SMTP configuration, and delivery failures. The action coordinates validation, spam handling, and delivery.

### Optional Turnstile

The contact form uses `@marsidev/react-turnstile`. Set both `NEXT_PUBLIC_TURNSTILE_SITEKEY` and `TURNSTILE_SECRET` to enable the widget and server verification. If either key is unset or blank, the widget is hidden and the contact action skips CAPTCHA entirely. No code change is needed to opt out.

Configured sites require a valid token before processing the form. The widget clears expired tokens and resets after each submission attempt. Real keys also require the `contact` action and the hostname from `DOMAIN_URL`; set `TURNSTILE_HOSTNAMES` to a comma-separated allowlist when the same form uses multiple hostnames.

The commented pair in `.env.example` is Cloudflare's public test configuration. Test keys use Siteverify but return synthetic action/hostname values, so those metadata checks apply only to real keys. Use your own widget keys for a live site. See [Cloudflare's testing guide](https://developers.cloudflare.com/turnstile/troubleshooting/testing/) and the [Turnstile Spin skill](https://github.com/cloudflare/skills/blob/main/skills/turnstile-spin/SKILL.md).

## Request Attribution

`src/proxy.ts` selects page GET requests and delegates visit recording to `src/attribution/cookies.ts`, which owns first/last touches, visit counts, and the 30-minute session. Next.js requires the proxy alongside `src/app`. It skips API routes, Next.js internals, file assets, and prefetch requests so background requests do not count as visits.

Cookie serialization bounds individual touches and the recent history by their encoded size. Oversized text is shortened and older history entries are dropped; the total visit count is retained.

## Sitemap

The static sitemap uses the published paths in `src/app/_sitemap/paths.ts` and committed content fingerprints in `state.json` to track real modification dates. Unchanged content preserves its previous date; changed or new route families receive a fresh date. Initial URLs with unknown dates omit `lastModified`.

- `npm run sitemap:update` refreshes the state. The pre-commit hook regenerates the icon sprite, updates the state, and stages both files.
- `npm run sitemap:check` verifies state without writing. The production prebuild runs this after generating the icon sprite.
- `npm run test:sitemap` tests route coverage, fingerprinting, and date preservation.

For new routes, register the URL and its source family in `dependencies.ts`. The commented catalog example in `paths.ts` and `dependencies.ts` shows how to share generated routes with `generateStaticParams`. Include the route templates, shared dependencies, and content dataset. Add any known editorial dates to `initialDates` for initial baselines.

Run `npm run build:icons && npm run sitemap:update` before a local production build after changing tracked sources. Commit the updated state alongside the corresponding source files. The generator hashes the working tree, so avoid partial commits that omit tracked changes.

## Starting a New Site

Update `DOMAIN_URL`, business details, and `SITE_IMAGES` in `src/config/site-config.ts`. The starter uses the existing logo as its default sharing image. Add routes to `SITE_SLUGS` only after creating their pages, and register their source families in `src/app/_sitemap/dependencies.ts`. Replace the wiki overview and sample page content for the new project.

Edit `src/app/cms/home.ts` to change the homepage heading, description, and link labels/destinations. Its layout stays in `src/app/(main)/page.tsx`; shared branding and metadata defaults stay in `src/config/site-config.ts`. Only the homepage has a content file for now.

## Project Layout

src/app/        routes, layouts
src/app/(main)/ main layout and main pages
src/config/     site config and schema config
src/hooks/      shared hooks
src/lib/      shared utilities
src/app/components/ui/ shared ui components
e2e/            Playwright tests
