import assert from "node:assert/strict"
import { spawnSync } from "node:child_process"
import {
  copyFileSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import process from "node:process"
import { test } from "node:test"
import { fileURLToPath } from "node:url"
import { readState, STATE_FILE } from "./fingerprint"

test("CLI initialization, checks, and updates preserve dates until content changes", (context) => {
  const sourceRoot = fileURLToPath(new URL("../../../", import.meta.url))
  const root = mkdtempSync(join(tmpdir(), "sitemap-cli-test-"))
  context.after(() => rmSync(root, { recursive: true, force: true }))
  const module = "src/app/_sitemap"
  mkdirSync(join(root, module), { recursive: true })
  writeFileSync(join(root, "package.json"), '{"type":"module"}\n')
  writeFileSync(join(root, "src/content.txt"), "Original content\n")
  writeFileSync(
    join(root, module, "dependencies.ts"),
    `import process from "node:process"
if (process.env.NODE_ENV !== "production") throw new Error("Expected production configuration")
export function getSitemapInputs() {
  return { groups: [{ paths: ["/sample"], dependencies: ["src/content.txt"] }], initialDates: {} }
}
`
  )
  for (const file of ["generate.ts", "fingerprint.ts"]) {
    copyFileSync(join(sourceRoot, module, file), join(root, module, file))
  }
  symlinkSync(join(sourceRoot, "node_modules"), join(root, "node_modules"), "dir")

  function run(args: string[], expectedStatus = 0) {
    const result = spawnSync(
      process.execPath,
      ["--conditions=react-server", "--import", "tsx", `${module}/generate.ts`, ...args],
      { cwd: root, env: { ...process.env, NODE_ENV: "development" }, encoding: "utf8" }
    )
    assert.ifError(result.error)
    assert.equal(result.status, expectedStatus, `${result.stdout}${result.stderr}`)
  }

  const statePath = join(root, STATE_FILE)
  run(["--init"])
  const initial = readState(statePath)
  assert.ok(initial)
  assert.equal(initial.pages["/sample"].lastModified, undefined)
  const baseline = readFileSync(statePath, "utf8")
  run(["--check"])
  run(["--init"], 1)
  assert.equal(readFileSync(statePath, "utf8"), baseline)

  writeFileSync(join(root, "src/content.txt"), "Updated content\n")
  run(["--check"], 1)
  assert.equal(readFileSync(statePath, "utf8"), baseline)
  run([])
  const updated = readState(statePath)
  assert.ok(updated)
  assert.notEqual(updated.pages["/sample"].hash, initial.pages["/sample"].hash)
  assert.ok(updated.pages["/sample"].lastModified)
  const generated = readFileSync(statePath, "utf8")
  run([])
  run(["--check"])
  assert.equal(readFileSync(statePath, "utf8"), generated)
})
