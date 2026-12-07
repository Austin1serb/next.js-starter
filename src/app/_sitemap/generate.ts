import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs"
import { dirname } from "node:path"
import process from "node:process"
import {
  changedPaths,
  fingerprintGroups,
  readState,
  reconcileState,
  STATE_FILE,
} from "./fingerprint"

async function main() {
  const args = process.argv.slice(2)
  const check = args.includes("--check")
  const initialize = args.includes("--init")
  if (args.some((arg) => arg !== "--check" && arg !== "--init") || (check && initialize)) {
    throw new Error("Usage: npm run sitemap:update -- [--check | --init]")
  }

  const previous = readState()
  if (initialize && previous) {
    throw new Error("Sitemap state already exists. Run npm run sitemap:update.")
  }
  if (!initialize && !previous) {
    throw new Error("Missing sitemap state. Run npm run sitemap:update -- --init once.")
  }

  Object.assign(process.env, { NODE_ENV: "production" })
  const { getSitemapInputs } = await import("./dependencies")
  const { groups, initialDates } = getSitemapInputs()
  const next = reconcileState(
    fingerprintGroups(groups),
    previous,
    new Date().toISOString(),
    initialDates
  )
  const changed = previous ? changedPaths(previous, next) : []
  if (check && changed.length) {
    throw new Error(
      `Stale sitemap dates for ${changed.length} URLs: ${changed.slice(0, 10).join(", ")}. Run npm run sitemap:update and commit ${STATE_FILE}.`
    )
  }

  const output = `${JSON.stringify(next, null, 2)}\n`
  if (!check && (!existsSync(STATE_FILE) || readFileSync(STATE_FILE, "utf8") !== output)) {
    mkdirSync(dirname(STATE_FILE), { recursive: true })
    writeFileSync(STATE_FILE, output)
  }
  console.info(
    `Sitemap dates: ${Object.keys(next.pages).length} URLs, ${changed.length} changed${initialize ? " (initial baseline)" : ""}.`
  )
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error)
  process.exitCode = 1
})
