import test from 'node:test'
import assert from 'node:assert/strict'
import worker from '../worker.js'

test('the Worker forwards requests and preserves asset responses', async () => {
    for (const path of ['/', '/dashboard/', '/site.css', '/missing']) {
        const request = new Request('https://example.org' + path)
        const response = new Response(path, { status: path === '/missing' ? 404 : 200 })
        const ASSETS = {
            async fetch(input) {
                assert.equal(input, request)
                return response
            },
        }
        assert.equal(await worker.fetch(request, { ASSETS }), response)
    }
})
