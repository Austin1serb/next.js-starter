---
summary: "Read when changing sitemap modification dates, adding generated route families, or fixing stale state during builds."
paths:
  - src/app/sitemap.ts
  - src/app/_sitemap
  - .husky/pre-commit
  - package.json
---

# Sitemap dates

[Published paths](../../src/app/_sitemap/paths.ts) supplies the URL set for both the [static sitemap](../../src/app/sitemap.ts) and date generation. The sitemap reads `lastModified` from committed [state.json](../../src/app/_sitemap/state.json); dates remain stable across deployments.

## Route ownership

[Dependency mappings](../../src/app/_sitemap/dependencies.ts) assign every published URL to exactly one source family. [Fingerprints](../../src/app/_sitemap/fingerprint.ts) hash sorted file paths and contents, including shared components, configuration, CMS content, and assets. A changed shared dependency can update multiple families. Tests, development pages, local caches, and the sitemap state itself are excluded.

Register new static routes in `SITE_SLUGS` and their source families in the dependency mapping. For generated routes, follow the commented catalog example in `paths.ts` and `dependencies.ts`: share published parameters with `generateStaticParams` and track both the route templates and datasets. Unmapped URLs fail generation.

## Generation

[The generator](../../src/app/_sitemap/generate.ts) preserves dates for matching hashes, dates changed or newly added URLs, and removes retired entries.

- `npm run sitemap:update` refreshes state from the working tree.
- Pre-commit generates the icon sprite, refreshes sitemap state, and stages both outputs.
- `npm run sitemap:check` verifies saved hashes during prebuild. Resolve stale state with `npm run build:icons && npm run sitemap:update`.
- `npm run test:sitemap` verifies fingerprints, route coverage, and date preservation.

Commit state with its source changes. Partial commits can invalidate state because generation reads the working tree. Production builds require no Git history.

## Initialization

`npm run sitemap:update -- --init` initializes a missing state file. Known editorial dates can seed `initialDates`; unknown dates remain absent. Keep the existing baseline when extending the starter. After merging, regenerate against the merged sources to preserve dates for matching hashes.
