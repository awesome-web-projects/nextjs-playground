import test from 'node:test'
import assert from 'node:assert/strict'
import { audit, bibliography, example, parseBib, similarity, indexPaper } from '../src/studio/research.js'
import { reader, initial } from '../src/studio/studio.js'
import { page, panels } from '../src/studio/design.js'

test('both drafts use one indexed source', () => {
    for (const p of initial().papers) assert.deepEqual(indexPaper(p.text).keys, ['shannon1948'])
    assert.deepEqual(audit(example, bibliography), [])
    assert.equal(indexPaper(example).sections.length, 3)
})
test('BibTeX handles grouped titles, quoted author lists and multiple keys', () => {
    const refs = parseBib('@book(test, title={{A}, B},author="One, Two",year=2020)\n' + bibliography)
    assert.equal(refs.entries.length, 2)
    assert.equal(refs.entries[0].title, 'A, B')
    assert.equal(refs.entries[0].author, 'One, Two')
    assert.deepEqual(indexPaper('\\citep[p.1]{a, b} % \\cite{ignore}').keys, ['a', 'b'])
})
test('review catches duplicates, unresolved keys and malformed data', () => {
    assert.match(audit(example, '').join(' '), /Unresolved citation/)
    assert.match(audit(example, bibliography + bibliography).join(' '), /Duplicate doi/)
    assert.match(parseBib('@book{unclosed').issues.join(' '), /Unclosed/)
})
test('overlap uses prose rather than the common LaTeX preamble', () => {
    assert.equal(similarity(example, example).score, 100)
    assert.equal(similarity(example, initial().papers[1].text).score, 0)
})
test('reader escapes manuscript and bibliography input', () => {
    const html = reader(example + '', bibliography.replace('Shannon', '<img src=x>'))
    assert.ok(html.includes('log₂') && html.includes('&lt;img') && !html.includes('<img'))
    assert.ok(!reader('<script>alert(1)</script>', '').includes('<script>'))
})
test('the landing page and standalone studio expose every tool', () => {
    for (const mode of [false, true]) {
        for (const [key] of panels) assert.ok(page(mode).includes('data-panel="' + key + '"'))
    }
})

test('syntax coloring preserves the source and escapes HTML', async () => {
    const { highlight } = await import('../src/studio/studio.js')
    const source = String.raw`\section{Results} $x^2$ % <img>`
    const html = highlight(source)
    for (const token of ['command', 'math', 'comment', 'brace']) assert.ok(html.includes('tok-' + token))
    assert.equal(html.replace(/<[^>]+>/g, ''), source.replace('<img>', '&lt;img&gt;'))
})
