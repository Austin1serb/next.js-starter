import { existsSync, readdirSync } from "node:fs"
import { getSitemapPaths } from "./paths"

const main = "src/app/(main)"

const families: [string[], string][] = [
  [["/"], `${main}/page.tsx`],
  [["/about"], `${main}/about`],
  [["/services"], `${main}/services`],
  [["/contact"], "src/app/contact"],
  // Generated catalog pages share their route templates and content dataset.
  // [["/catalog"], `${main}/catalog`],
]

function immediateFiles(directory: string) {
  return readdirSync(directory, { withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => `${directory}/${entry.name}`)
}

function matches(path: string, prefix: string) {
  return prefix.endsWith("-")
    ? path.startsWith(prefix)
    : path === prefix || path.startsWith(`${prefix}/`)
}

/** Track common sources and the content and templates of each published route family. */
export function getSitemapInputs(): {
  groups: { paths: string[]; dependencies: string[] }[]
  initialDates: Record<string, string>
} {
  const common = [
    ...immediateFiles("src"),
    ...immediateFiles("src/app"),
    "src/app/components",
    "src/app/cms",
    "src/config",
    "src/lib",
    "src/hooks",
    ...(existsSync("src/assets") ? ["src/assets"] : []),
    "src/attribution",
    "public",
    `${main}/layout.tsx`,
    "next.config.ts",
    "postcss.config.mjs",
    "tsconfig.json",
    "package.json",
    "package-lock.json",
  ]
  const groups = families.map(([prefixes, owner]) => {
    const paths: string[] = []
    return { prefixes, paths, dependencies: [...common, owner] }
  })
  for (const path of getSitemapPaths()) {
    const owners = groups.filter((group) => group.prefixes.some((prefix) => matches(path, prefix)))
    if (owners.length !== 1) {
      throw new Error(`Expected one sitemap dependency group for ${path}; found ${owners.length}.`)
    }
    owners[0].paths.push(path)
  }
  return {
    groups: groups.map(({ paths, dependencies }) => ({ paths, dependencies })),
    initialDates: {
      // Optionally seed known editorial publication dates during --init.
      // "/catalog/example": "2026-01-01T00:00:00.000Z",
    },
  }
}
