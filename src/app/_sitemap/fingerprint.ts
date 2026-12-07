import { createHash } from "node:crypto"
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs"
import { basename, join, normalize } from "node:path"
import { z } from "zod"

export type DependencyGroup = { paths: string[]; dependencies: string[] }
export const STATE_FILE = "src/app/_sitemap/state.json"

const stateSchema = z.object({
  version: z.literal(1),
  pages: z.record(
    z.string().startsWith("/"),
    z.object({
      hash: z.string().regex(/^[a-f0-9]{64}$/u),
      lastModified: z.iso.datetime({ offset: true }).optional(),
    })
  ),
})
export type SitemapState = z.infer<typeof stateSchema>

function compareText(left: string, right: string) {
  if (left < right) {
    return -1
  }
  return Number(left > right)
}

function excluded(path: string) {
  const name = basename(path)
  return (
    path
      .split("/")
      .some(
        (part) =>
          part.startsWith(".") ||
          part === "_scripts" ||
          part === "_sitemap" ||
          part === "__pycache__"
      ) ||
    /\.(?:test|spec|dev)\.[cm]?[jt]sx?$/u.test(name) ||
    /(?:\.tmp(?:\.|$)|\.lock$|\.pyc$)/u.test(name)
  )
}

/** Hash each source once; all URLs in a family share its dependency fingerprint. */
export function fingerprintGroups(groups: DependencyGroup[]) {
  const cache = new Map<string, [string, string][]>()
  function entries(path: string): [string, string][] {
    if (excluded(path)) {
      return []
    }
    const cached = cache.get(path)
    if (cached) {
      return cached
    }
    const files: [string, string][] = statSync(path).isDirectory()
      ? readdirSync(path).flatMap((name) => entries(join(path, name)))
      : [[path, createHash("sha256").update(readFileSync(path)).digest("hex")]]
    cache.set(path, files)
    return files
  }

  const fingerprints = new Map<string, string>()
  for (const group of groups) {
    const sources = [...new Map(group.dependencies.map(normalize).flatMap(entries))].sort(
      ([left], [right]) => compareText(left, right)
    )
    const hash = createHash("sha256").update(JSON.stringify(sources)).digest("hex")
    for (const path of group.paths) {
      if (fingerprints.has(path)) {
        throw new Error(`Duplicate sitemap dependency mapping: ${path}`)
      }
      fingerprints.set(path, hash)
    }
  }
  return fingerprints
}

export function readState(path = STATE_FILE): SitemapState | undefined {
  return existsSync(path) ? stateSchema.parse(JSON.parse(readFileSync(path, "utf8"))) : undefined
}

export function reconcileState(
  fingerprints: ReadonlyMap<string, string>,
  previous: SitemapState | undefined,
  now: string,
  initialDates: Readonly<Record<string, string>> = {}
): SitemapState {
  return {
    version: 1,
    pages: Object.fromEntries(
      [...fingerprints]
        .sort(([left], [right]) => compareText(left, right))
        .map(([path, hash]) => {
          const old = previous?.pages[path]
          const date = previous ? now : initialDates[path]
          return [path, old?.hash === hash ? old : { hash, ...(date && { lastModified: date }) }]
        })
    ),
  }
}

export function changedPaths(previous: SitemapState, next: SitemapState) {
  return [...new Set([...Object.keys(previous.pages), ...Object.keys(next.pages)])]
    .filter((path) => previous.pages[path]?.hash !== next.pages[path]?.hash)
    .sort(compareText)
}
