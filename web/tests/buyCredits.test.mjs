/**
 * "Buy AI credits": when the AI allowance is used up and credits would let the person carry on, the
 * API's error carries details.buy_url and the assistant's notice links to it, https only, in a new
 * tab with no opener.
 *
 * Node's own runner; the TypeScript module is loaded with Node's type stripping.
 */

import assert from 'node:assert/strict'
import { test } from 'node:test'
import { readFileSync } from 'node:fs'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { dirname, join } from 'node:path'

const root = dirname(fileURLToPath(import.meta.url))
const src = join(root, '..', 'src')
const { buyCreditsUrl } = await import(pathToFileURL(join(src, 'services', 'buyCredits.ts')).href)

const withUrl = (buy_url) => ({ details: { buy_url } })

test('the buy link is read from the error details', () => {
  assert.equal(
    buyCreditsUrl(withUrl('https://manage.aicountly.com/billing?tab=credits')),
    'https://manage.aicountly.com/billing?tab=credits',
  )
})

test('only an https address is a buy link', () => {
  for (const url of [
    'http://manage.aicountly.com/billing?tab=credits',
    'javascript:alert(1)',
    'data:text/html,hi',
    '//manage.aicountly.com/billing',
    'manage.aicountly.com/billing',
    'https://user:pass@manage.aicountly.com/billing',
    'https://manage.aicountly.com/' + 'a'.repeat(300),
    '',
    42,
    null,
  ]) {
    assert.equal(buyCreditsUrl(withUrl(url)), null, `no link for ${String(url).slice(0, 40)}`)
  }
})

test('no details, no link', () => {
  assert.equal(buyCreditsUrl(new Error('plain')), null)
  assert.equal(buyCreditsUrl({ details: {} }), null)
  assert.equal(buyCreditsUrl(null), null)
  assert.equal(buyCreditsUrl(undefined), null)
})

test("the assistant's notice links to it in a new tab, with no opener", () => {
  const inbox = readFileSync(join(src, 'pages', 'UnifiedInbox.tsx'), 'utf8')
  const refusal = inbox.slice(inbox.indexOf('function AssistantRefusal'))
  assert.ok(refusal.includes('buyCreditsUrl(error)'), 'reads the buy link from the error')
  assert.match(refusal, /<a href=\{buyUrl\} target="_blank" rel="noopener noreferrer"/)
  assert.ok(refusal.includes('Buy AI credits'), 'says what the link does')
  assert.ok(inbox.includes('<AssistantRefusal error='), 'the composer shows the assistant refusal')
})
