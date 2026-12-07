import type { MetadataRoute } from "next"
import { DOMAIN_URL } from "@/config/site-config"
import { getSitemapPaths } from "./_sitemap/paths"
import lastmodState from "./_sitemap/state.json" with { type: "json" }

const pageDates: Readonly<Record<string, { hash: string; lastModified?: string }>> =
  lastmodState.pages

export default function sitemap(): MetadataRoute.Sitemap {
  return getSitemapPaths().map((path) => ({
    url: new URL(path, DOMAIN_URL).toString(),
    lastModified: pageDates[path]?.lastModified,
    // Optional: include preferred page images using absolute URLs.
    // images: getPageImages(path).map((src) => new URL(src, DOMAIN_URL).toString()),
  }))
}
