import test from 'node:test'
import assert from 'node:assert/strict'
import { mount } from '../src/studio/studio.js'

// Exercise the browser controller without installing browser dependencies.
test('write, checkpoint, restore, insert a shared citation and clear only indexes', async () => {
    const storage = () => {
        const map = new Map()
        return { getItem: key => map.get(key) ?? null, setItem: (key, value) => map.set(key, value),
            removeItem: key => map.delete(key) }
    }
    globalThis.localStorage = storage()
    globalThis.sessionStorage = storage()
    globalThis.window = { addEventListener() {} }
    globalThis.document = { body: { classList: { remove() {} } } }
    const nodes = new Map()
    const listeners = {}
    function get(selector) {
        if (!nodes.has(selector)) nodes.set(selector, {
            value: '', id: selector.slice(1), focus() {}, setSelectionRange() {},
            close() { this.open = false }, showModal() { this.open = true }, scrollIntoView() {},
        })
        return nodes.get(selector)
    }
    const remove = mount({ querySelector: get, querySelectorAll: () => [],
        addEventListener(type, fn) { listeners[type] = fn } })
    const click = (action, id, panel) => listeners.click({
        target: { closest: () => ({ dataset: { action, id, panel }, closest: () => true }) },
    })
    const saved = () => JSON.parse(localStorage.getItem('reasonlearn.studio.v1'))
    const old = get('#source').value
    click('snapshot')
    get('#source').value = old + 'changed'
    listeners.input({ target: get('#source') })
    assert.equal(saved().papers[0].text, old + 'changed')
    click('restore', '0')
    assert.equal(saved().papers[0].text, old)
    click('new')
    get('#new-title').value = 'Third paper'
    listeners.submit({ preventDefault() {} })
    click(null, null, 'library')
    assert.match(get('#matches').innerHTML, /Binary signals, Coding notes/)
    click('cite', 'shannon1948')
    assert.match(saved().papers[2].text, /\\cite\{shannon1948\}/)
    click(null, null, 'workers')
    click('review')
    assert.match(get('#panel').innerHTML, /Similarity check/)
    click('prompt', '0')
    click('ask')
    assert.match(get('#answer').textContent, /Copy prompt/)
    let disposed = false
    window.LanguageModel = {
        availability: async () => 'available',
        create: async () => ({
            prompt: async request => request.includes('Third paper') ? 'Revise title.\nAdd context.' : '',
            destroy: () => { disposed = true },
        }),
    }
    click('ask')
    await new Promise(resolve => setImmediate(resolve))
    assert.equal(disposed, true)
    assert.equal(get('#use-answer').hidden, false)
    click('annotate')
    assert.match(saved().papers[2].text, /% Revise title.\n% Add context./)
    click(null, null, 'people')
    get('#note').value = '<check> the reference'
    get('#note-section').value = 'Introduction'
    click('add-note')
    assert.match(get('#panel').innerHTML, /&lt;check&gt;/)
    click('resolve', '0')
    assert.equal(saved().papers[2].notes[0].done, true)
    click('compile')
    assert.match(get('#rl-dialog').innerHTML, /latexmk/)
    click('clear')
    assert.equal(sessionStorage.getItem('reasonlearn.index.v1'), null)
    assert.equal(saved().papers.length, 3)
    click('reindex')
    assert.equal(JSON.parse(sessionStorage.getItem('reasonlearn.index.v1')).length, 3)
    remove()
})
