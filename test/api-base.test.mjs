import test from 'node:test'
import assert from 'node:assert/strict'
import { normalizeApiBase, validateApiBase, buildApiUrl, guardStartupApiBase, detectForm } from '../lib/api-base.js'

test('api-base: standalone 与 hosted 归一化及防 /api/api', () => {
  assert.equal(normalizeApiBase(''), '')
  assert.equal(normalizeApiBase('/'), '')
  assert.equal(normalizeApiBase('/api/mld/'), '/api/mld')
  assert.equal(validateApiBase('/api/mld').ok, true)
  assert.equal(validateApiBase('/api').ok, false)
  assert.equal(validateApiBase('https://evil.example/api/mld').ok, false)
  assert.equal(buildApiUrl('/api/mld', '/api/bootstrap'), '/api/mld/api/bootstrap')
  assert.equal(detectForm(''), 'standalone')
  assert.equal(detectForm('/api/mld'), 'hosted')
  assert.equal(guardStartupApiBase('/api').ok, false)
})
