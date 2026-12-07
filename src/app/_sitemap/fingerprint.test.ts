import assert from "node:assert/strict"
import { mkdirSync, mkdtempSync, renameSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { test } from "node:test"
import { changedPaths, fingerprintGroups, reconcileState } from "./fingerprint"

test("initial dates, unchanged dates, new pages, and removed pages use the same rules", () => {
  const now = "2026-11-30T12:00:00.000Z"
  const published = "2025-01-01T00:00:00.000Z"
  const hashes = new Map([
    ["/blog/post", "a"],
    ["/fonts/sample", "b"],
  ])
  const baseline = reconcileState(hashes, undefined, now, { "/blog/post": published })
  assert.equal(baseline.pages["/blog/post"].lastModified, published)
  assert.equal(baseline.pages["/fonts/sample"].lastModified, undefined)
  assert.deepEqual(reconcileState(hashes, baseline, now), baseline)

  const changed = new Map([
    ["/blog/post", "changed"],
    ["/new", "new"],
  ])
  const next = reconcileState(changed, baseline, now)
  assert.equal(next.pages["/blog/post"].lastModified, now)
  assert.equal(next.pages["/new"].lastModified, now)
  assert.equal(next.pages["/fonts/sample"], undefined)
  assert.deepEqual(changedPaths(baseline, next), ["/blog/post", "/fonts/sample", "/new"])
  assert.deepEqual(reconcileState(changed, next, "2026-12-01T12:00:00.000Z"), next)
})

test("file edits, additions, renames, deletions, and shared changes update the mapped families", (context) => {
  const root = mkdtempSync(join(tmpdir(), "sitemap-files-"))
  context.after(() => rmSync(root, { recursive: true, force: true }))
  const family = join(root, "family")
  const shared = join(root, "shared.ts")
  const content = join(family, "content.json")
  mkdirSync(family)
  writeFileSync(shared, "shared")
  writeFileSync(content, "original")
  const groups = [
    { paths: ["/one", "/two"], dependencies: [shared, family] },
    { paths: ["/other"], dependencies: [shared] },
  ]
  const before = fingerprintGroups(groups)
  writeFileSync(content, "changed")
  const edited = fingerprintGroups(groups)
  assert.notEqual(edited.get("/one"), before.get("/one"))
  assert.equal(edited.get("/one"), edited.get("/two"))
  assert.equal(edited.get("/other"), before.get("/other"))

  const added = join(family, "added.json")
  writeFileSync(added, "new")
  const withAddition = fingerprintGroups(groups)
  assert.notEqual(withAddition.get("/one"), edited.get("/one"))
  const renamed = join(family, "renamed.json")
  renameSync(added, renamed)
  assert.notEqual(fingerprintGroups(groups).get("/one"), withAddition.get("/one"))
  rmSync(renamed)
  assert.deepEqual(fingerprintGroups(groups), edited)
  writeFileSync(shared, "changed shared source")
  const updated = fingerprintGroups(groups)
  for (const path of before.keys()) {
    assert.notEqual(updated.get(path), edited.get(path))
  }
  assert.throws(
    () => fingerprintGroups([{ paths: ["/missing"], dependencies: [added] }]),
    /ENOENT/u
  )
  assert.throws(() => fingerprintGroups([groups[0], groups[0]]), /Duplicate/u)
})

test("generated state, tests, and local caches do not enter content hashes", (context) => {
  const root = mkdtempSync(join(tmpdir(), "sitemap-exclusions-"))
  context.after(() => rmSync(root, { recursive: true, force: true }))
  mkdirSync(join(root, "src/config"), { recursive: true })
  writeFileSync(join(root, "src/config/site-config.ts"), "content")
  mkdirSync(join(root, "src/app/components/global"), { recursive: true })
  const footer = join(root, "src/app/components/global/footer.tsx")
  writeFileSync(footer, "original footer")
  const groups = [{ paths: ["/page"], dependencies: [root] }]
  const before = fingerprintGroups(groups)
  mkdirSync(join(root, "empty-directory"))
  for (const directory of [".cache", "_scripts", "_sitemap"]) {
    mkdirSync(join(root, directory))
    writeFileSync(join(root, directory, "ignored.json"), "generated")
  }
  for (const file of [
    ".DS_Store",
    "page.test.ts",
    "page.dev.tsx",
    "data.json.tmp",
    "data.json.lock",
  ]) {
    writeFileSync(join(root, file), "local")
  }
  assert.deepEqual(fingerprintGroups(groups), before)
  writeFileSync(footer, "updated footer")
  assert.notDeepEqual(fingerprintGroups(groups), before)
  writeFileSync(footer, "original footer")
  writeFileSync(join(root, "src/config/site-config.ts"), "updated content")
  assert.notDeepEqual(fingerprintGroups(groups), before)
})

test("published content datasets participate in fingerprints", (context) => {
  const root = mkdtempSync(join(tmpdir(), "sitemap-csv-"))
  context.after(() => rmSync(root, { recursive: true, force: true }))
  const article = join(root, "article.mdx")
  const dataset = join(root, "research-data.csv")
  writeFileSync(article, "Research article")
  const groups = [{ paths: ["/blog/study"], dependencies: [root] }]
  const before = fingerprintGroups(groups)

  writeFileSync(dataset, "year,count\r\n2026,10\r\n")
  assert.notDeepEqual(fingerprintGroups(groups), before)
  writeFileSync(dataset, "year,count\n2026,20\n")
  assert.notDeepEqual(fingerprintGroups(groups), before)
  rmSync(dataset)
  assert.deepEqual(fingerprintGroups(groups), before)

  writeFileSync(article, "Updated research article")
  assert.notDeepEqual(fingerprintGroups(groups), before)
})
