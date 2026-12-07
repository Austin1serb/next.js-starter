import "server-only"
import { ALL_PAGES, SITE_SLUGS } from "@/config/site-config"

// Example: generated catalog URLs, using the same published params as the route.
// import { getCatalogPaths } from "../(main)/catalog/_lib/published-paths"

const ignored: readonly string[] = [SITE_SLUGS.terms, SITE_SLUGS.privacy]

/** All published URLs share the same date-tracking system. */
export function getSitemapPaths() {
  const configured = ALL_PAGES.filter(
    (path) =>
      path.startsWith("/") &&
      !path.startsWith("//") &&
      !path.includes("#") &&
      !ignored.includes(path)
  )
  return [
    ...new Set([
      ...configured,
      // ...getCatalogPaths(),
    ]),
  ]
}

// Example: src/app/(main)/catalog/_lib/published-paths.ts
// import { catalog } from "../_content/catalog"
// export function getCatalogParams() {
//   return catalog.filter((item) => item.published).map(({ slug }) => ({ slug }))
// }
// export function getCatalogPaths() {
//   return getCatalogParams().map(({ slug }) => `/catalog/${slug}`)
// }
//
// Example: src/app/(main)/catalog/[slug]/page.tsx
// import { getCatalogParams } from "../_lib/published-paths"
// export function generateStaticParams() {
//   return getCatalogParams()
// }
// Add the catalog family to dependencies.ts as well.
