import assert from "node:assert/strict"
import { test } from "node:test"
import { SITE_SLUGS } from "@/config/site-config"
import { getSitemapInputs } from "./dependencies"
import { getSitemapPaths } from "./paths"

test("every published URL has exactly one dependency group", () => {
  const { groups } = getSitemapInputs()
  const paths = groups.flatMap((group) => group.paths)
  assert.equal(paths.length, new Set(paths).size)
  assert.deepEqual(new Set(paths), new Set(getSitemapPaths()))
  assert(!paths.includes(SITE_SLUGS.terms))
  assert(!paths.includes(SITE_SLUGS.privacy))
  assert(!paths.includes("/design-preview"))

  for (const group of groups) {
    for (const dependency of ["src/app/components", "src/config", "src/lib", "public"]) {
      assert(group.dependencies.includes(dependency), `Missing shared dependency: ${dependency}`)
    }
  }
})

test("each route family tracks its own template and content", () => {
  const { groups } = getSitemapInputs()
  for (const [path, dependency] of [
    ["/", "src/app/(main)/page.tsx"],
    ["/about", "src/app/(main)/about"],
    ["/services", "src/app/(main)/services"],
    ["/contact", "src/app/contact"],
  ]) {
    const group = groups.find((candidate) => candidate.paths.includes(path))
    assert.ok(group, `Missing route family for ${path}`)
    assert(group.dependencies.includes(dependency), `${path} does not track ${dependency}`)
  }
})
