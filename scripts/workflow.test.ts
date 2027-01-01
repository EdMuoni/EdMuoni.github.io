import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { test } from 'node:test'

// Check the actual workflow text so accidental removal of either branch guard fails the build.
const workflow = readFileSync(join(import.meta.dirname, '..', '.github', 'workflows', 'deploy.yml'), 'utf8')
const mainOnly = "github.ref == 'refs/heads/main' && github.event_name != 'pull_request'"

// Confirm both uploading a Pages artifact and the deploy job require the main branch.
function assertMainOnly(text: string): void {
  const lines = text.split(/\r?\n/)
  const upload = lines.findIndex((line) => /^\s+- uses: actions\/upload-pages-artifact@/.test(line))
  const deploy = lines.findIndex((line) => /^  deploy:\s*$/.test(line))
  assert.notEqual(upload, -1, 'Pages artifact upload step is missing')
  assert.notEqual(deploy, -1, 'Pages deploy job is missing')
  assert.equal(lines[upload + 1]?.trim(), `if: ${mainOnly}`, 'Pages upload must be limited to main')
  const deployIf = lines.slice(deploy + 1).find((line) => line.trim() && !line.trim().startsWith('#'))
  assert.equal(deployIf?.trim(), `if: ${mainOnly}`, 'Pages deployment must be limited to main')
}

// Check the real workflow, then remove each guard in memory to prove both failures are detected.
test('manual builds on other branches cannot publish the site', () => {
  assertMainOnly(workflow)
  const uploadUnguarded = workflow.replace(mainOnly, "github.event_name != 'pull_request'")
  assert.throws(() => assertMainOnly(uploadUnguarded), /Pages upload must be limited to main/)
  const deployPosition = workflow.lastIndexOf(mainOnly)
  assert.notEqual(deployPosition, -1, 'Pages deployment condition is missing')
  const deployUnguarded = workflow.slice(0, deployPosition) + "github.event_name != 'pull_request'" + workflow.slice(deployPosition + mainOnly.length)
  assert.throws(() => assertMainOnly(deployUnguarded), /Pages deployment must be limited to main/)
})
