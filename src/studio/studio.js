import { icon } from './design.js'
import { audit, bibliography, example, indexPaper, parseBib, similarity, template } from './research.js'

const escape = s => String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
const date = time => new Date(time).toLocaleString()
const button = (action, text, id = '') => `<button data-action="${action}" data-id="${escape(id)}">${text}</button>`
const storageKey = 'reasonlearn.studio.v1'
const cacheKey = 'reasonlearn.index.v1'

export function initial() {
    return { active: 0, bib: bibliography, papers: [
        { name: 'Binary signals', text: example, versions: [] },
        { name: 'Coding notes', text: template('Coding notes').replace('Describe the question and explain why it matters.',
            'How does a source code reduce redundancy? See \\cite{shannon1948}.'), versions: [] },
    ] }
}

export function reader(source, bib) {
    const { keys } = indexPaper(source)
    const refs = parseBib(bib).entries
    const heading = source.match(/\\title\{([^}]*)\}/)?.[1] || 'Untitled paper'
    const author = source.match(/\\author\{([^}]*)\}/)?.[1] || ''
    let section = 0
    const body = source.split('\\begin{document}').pop().split('\\end{document}')[0]
        .replace(/(^|[^\\])%.*$/gm, '$1').replace(/\\maketitle|\\bibliography(?:style)?\{[^}]*\}/g, '')
    const content = escape(body)
        .replace(/\\section\*?\{([^}]*)\}/g, (_, name) => `<h4>${++section} &nbsp; ${name}</h4>`)
        .replace(/\\subsection\*?\{([^}]*)\}/g, '<h5>$1</h5>')
        .replace(/\\cite[tp]?\{([^}]+)\}/g, (_, ids) => '<sup>[' + ids.split(',').map(id => {
            const key = id.trim()
            return refs.some(r => escape(r.key) === key) ? keys.map(escape).indexOf(key) + 1 : '?'
        }).join(', ') + ']</sup>')
        .replace(/\\\[([\s\S]*?)\\\]/g, '<div class="rl-math">$1</div>')
        .replace(/\\log_2/g, 'log₂').replace(/\$([^$]+)\$/g, '<i>$1</i>')
        .replace(/\\textbf\{([^}]*)\}/g, '<b>$1</b>').replace(/\\emph\{([^}]*)\}/g, '<i>$1</i>')
    return `<article><h3>${escape(heading)}</h3><center>${escape(author)}</center>${content}
        ${keys.length ? '<h4>References</h4>' : ''}
        ${keys.map((key, i) => {
            const r = refs.find(r => r.key === key)
            return `<div class="rl-ref">[${i + 1}] ${escape(r ? [r.author, r.title, r.year].filter(Boolean).join('. ') : 'Missing ' + key)}</div>`
        }).join('')}</article>`
}

export function mount(root) {
    const find = sel => root.querySelector(sel)
    const panel = find('#panel')
    const modal = find('#rl-dialog')
    const controller = new AbortController()
    const on = (type, fn) => root.addEventListener(type, fn, { signal: controller.signal })
    let state = initial()
    let view = 'file'
    let memoryOnly = false
    let cache = []
    try {
        const data = JSON.parse(localStorage.getItem(storageKey))
        if (data?.papers?.[data.active] && typeof data.bib === 'string') state = data
    } catch { memoryOnly = true }
    const current = () => state.papers[state.active]
    function reindex() {
        cache = state.papers.map(p => indexPaper(p.text))
        try { sessionStorage.setItem(cacheKey, JSON.stringify(cache)) } catch { /* memory index */ }
    }
    function save() {
        reindex()
        try { localStorage.setItem(storageKey, JSON.stringify(state)); memoryOnly = false }
        catch { memoryOnly = true }
        find('#saved').textContent = memoryOnly ? 'Unsaved · export files' : '✓ Saved locally'
        find('#storage').textContent = memoryOnly ? 'Memory only' : 'Local only'
        counts()
    }
    function counts() {
        const idx = cache[state.active] || indexPaper(current().text)
        find('#counts').textContent = `${idx.words} words · ${idx.keys.length} citations · ${idx.sections.length} sections`
    }
    function dialog(title, html) {
        modal.innerHTML = `<div class="rl-title"><h3>${title}</h3>${button('close', 'Close ×')}</div>${html}`
        if (!modal.open) modal.showModal()
    }
    function checkpoint() {
        const p = current()
        p.versions.unshift({ text: p.text, bib: state.bib, time: Date.now() })
        p.versions.length = Math.min(p.versions.length, 24)
        save()
    }
    function exportFile(name, value) {
        const url = URL.createObjectURL(new Blob([value], { type: 'text/plain' }))
        const link = document.createElement('a')
        link.href = url
        link.download = name
        link.click()
        setTimeout(() => URL.revokeObjectURL(url), 1000)
    }
    function editor() {
        panel.innerHTML = `<div class="rl-editor">
          <aside><b>${icon('index')} Outline</b><div id="outline"></div>
            <b>Project files</b><button data-action="source">${icon('file')} main.tex</button>
            <button data-panel="library">${icon('library')} shared.bib</button></aside>
          <div class="rl-code"><div class="rl-strip">${icon('code')} main.tex ${button('tex', 'Export ↓')}</div>
            <div class="rl-write"><pre id="numbers" aria-hidden="true"></pre>
              <textarea aria-label="LaTeX source" id="source" wrap="off" spellcheck="false"></textarea></div></div>
          <div class="rl-reader"><div class="rl-strip">${icon('file')} Reading preview <small>Approximate</small></div>
            <div id="paper"></div></div></div>`
        const area = find('#source')
        area.value = current().text
        area.onscroll = () => { find('#numbers').scrollTop = area.scrollTop }
        updateReader()
    }
    function updateReader() {
        const s = current().text
        find('#paper').innerHTML = reader(s, state.bib)
        find('#numbers').textContent = s.split('\n').map((_, i) => i + 1).join('\n')
        find('#outline').innerHTML = indexPaper(s).sections.map(x => button('line', escape(x.name), x.line)).join('')
    }
    function references() {
        const search = find('#search').value.toLowerCase()
        const { entries, issues } = parseBib(state.bib)
        find('#matches').innerHTML = issues.map(x => `<p>${escape(x)}</p>`).join('') +
            (entries.filter(r => r.raw.toLowerCase().includes(search)).map(r => {
                const used = state.papers.filter((p, i) => (cache[i] || indexPaper(p.text)).keys.includes(r.key))
                return `<article><code>@${escape(r.key)}</code><h4>${escape(r.title || 'Untitled')}</h4>
                  <p>${escape([r.author, r.year, r.doi].filter(Boolean).join(' · '))}</p>
                  <small>Cited in ${escape(used.map(p => p.name).join(', ') || 'no papers')}</small>
                  <div>${button('cite', 'Insert citation', r.key)}</div></article>`
            }).join('') || '<p>No matching references.</p>')
    }
    function library() {
        panel.innerHTML = `<div class="rl-split">
          <section><div class="rl-title"><h3>Shared references</h3>${button('bib','Export .bib ↓')}</div>
            <input id="search" type="search" placeholder="Search by author, title, key or DOI" aria-label="Find references">
            <div id="matches"></div></section>
          <section><div class="rl-title"><h3>shared.bib</h3>${button('import', 'Import .bib')}</div>
            <p>Changes apply to every paper in this browser.</p>
            <input hidden id="bib-file" type="file" accept=".bib,text/plain">
            <textarea id="bib" aria-label="Shared BibTeX" spellcheck="false"></textarea></section></div>`
        find('#bib').value = state.bib
        references()
    }
    function workers() {
        const p = current()
        const issues = audit(p.text, state.bib)
        const idx = indexPaper(p.text)
        const comparisons = state.papers.filter(other => other !== p).map(other => {
            const result = similarity(p.text, other.text)
            return `<p>${escape(other.name)} · <strong>${result.score}%</strong> phrase overlap</p>
              ${result.example ? '<code>' + escape(result.example) + '</code>' : ''}`
        }).join('')
        panel.innerHTML = `<section class="rl-pane"><div class="rl-title"><h3>Paper agents</h3>${button('review', 'Run local checks')}</div>
          <p>Indexing, citation checks and similarity run locally. Autonomous edits and online verification are preview features.</p>
          <div class="rl-process"><span>01 &nbsp; Read manuscript</span>${icon('arrow')}<span>02 &nbsp; Run checks</span>${icon('arrow')}<span>03 &nbsp; Review findings</span></div>
          <div class="rl-jobs">
          <article>${icon('index')}<h4>Index builder</h4><p>${idx.sections.length} sections · ${idx.keys.length} citation keys</p>
          ${idx.sections.map(s => button('line', escape(s.name), s.line)).join('')}</article>
          <article>${icon('library')}<h4>Citation & draft review</h4>
          ${issues.map(x => `<p>${escape(x)}</p>`).join('') || '<p>No local issues found.</p>'}
          <button data-panel="library">Open library →</button></article>
          <article>${icon('search')}<h4>Similarity check</h4>${comparisons || '<p>Add a second paper to compare.</p>'}
          <small>Shared five-word phrases across local drafts.</small></article></div>
          <p id="review-result" role="status"></p></section>`
    }
    function versions() {
        const p = current()
        panel.innerHTML = `<section class="rl-pane"><div class="rl-title"><h3>Version history</h3>${button('snapshot', 'Save checkpoint')}</div>
          <p>Keep up to 24 checkpoints per paper. Restoring the source leaves your shared library unchanged.</p>
          ${p.versions.map((v, i) => `<article><div class="rl-title"><strong>${date(v.time)}</strong>
            <div>${button('oldbib', 'Download .bib', i)} ${button('restore', 'Restore source', i)}</div></div>
            <details><summary>Compare with current draft</summary><div class="rl-compare"><pre>${escape(v.text)}</pre><pre>${escape(p.text)}</pre></div></details></article>`).join('') ||
            '<article>Save a checkpoint to compare or restore your work later.</article>'}</section>`
    }
    function cachePanel() {
        panel.innerHTML = `<section class="rl-pane"><h3>Cache management</h3><p>Only generated indexes are cleared. Drafts, shared references and checkpoints are preserved.</p>
          <article><h4>Paper index</h4><p>${cache.length} papers · ${cache.length ? new Blob([JSON.stringify(cache)]).size : 0} bytes</p>
          ${button('reindex','Rebuild index')} ${button('clear','Clear cache')}</article>
          <article><h4>PDF build cache</h4><p>Preview · No compilation server connected.</p></article></section>`
    }
    function team() {
        panel.innerHTML = `<section class="rl-pane"><h3>Real-time collaboration · Preview</h3>
          <p>Example session with two coauthors. No one else can see this browser draft.</p>
          <div class="rl-split"><article><h4>Shared manuscript</h4>
          <p>Aisha K. · Editing the introduction</p><blockquote>How much information does a <mark>single bit</mark> convey?<span class="rl-cursor">AK</span></blockquote>
          <p>Jon L. · Reviewing references</p></article>
          <article><h4>Inline discussion</h4><p>Jon · Could we add a numerical example?</p>
          <p>Aisha · I added the entropy at p = 1/4 in Results.</p><small>Invites and comments require the collaboration service.</small></article></div></section>`
    }

    const views = { file: editor, library, workers, people: team, version: versions, cache: cachePanel }
    function show(key, scroll = false) {
        view = key
        find('#papers').innerHTML = state.papers.map((p, i) =>
            `<option value="${i}" ${i === state.active ? 'selected' : ''}>${escape(p.name)}</option>`).join('')
        root.querySelectorAll('.rl-tabs button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.panel === key)))
        views[key]()
        counts()
        if (scroll) find('#workspace').scrollIntoView({ block: 'start' })
    }
    let caret = null
    on('input', e => {
        const field = e.target
        if (field.id === 'source') { current().text = field.value; save(); updateReader() }
        if (field.id === 'bib') { state.bib = field.value; save(); references() }
        if (field.id === 'search') references()
    })
    on('focusout', e => {
        if (e.target.id === 'source') caret = e.target.selectionStart
    })
    on('change', async e => {
        const field = e.target
        if (field.id === 'papers') {
            state.active = Number(field.value)
            caret = null
            save()
            show('file')
        }
        if (field.id === 'bib-file' && field.files[0]) {
            const file = field.files[0]
            if (file.size > 500000) return dialog('Import limit', '<p>Choose a .bib file under 500 KB.</p>')
            const incoming = await file.text()
            if (!parseBib(incoming).entries.length) return dialog('Import failed','<p>No readable BibTeX entries found.</p>')
            checkpoint()
            state.bib += '\n\n' + incoming
            save()
            show('library')
        }
    })
    on('submit', e => {
        e.preventDefault()
        const name = find('#new-title').value.trim()
        if (!name) return
        state.active = state.papers.push({ name, text: template(name), versions: [] }) - 1
        caret = null
        save()
        modal.close()
        show('file', true)
    })
    function focusMode(enabled) {
        find('#workspace').classList.toggle('rl-focus', enabled)
        document.body.classList.toggle('rl-locked', enabled)
    }
    on('click', e => {
        const b = e.target.closest('button')
        if (!b) return
        const { action, id, panel: key } = b.dataset
        if (key) return show(key, !b.closest('#workspace'))
        const p = current()
        if (action === 'open' || action === 'expand') {
            if (action === 'open') show('file')
            focusMode(action === 'open' || !find('#workspace').classList.contains('rl-focus'))
        }
        if (action === 'close') modal.close()
        if (action === 'new') dialog('New paper', '<form><label>Paper title<input id="new-title" maxlength="100" required autofocus></label><button class="rl-primary">Create paper</button></form>')
        if (action === 'snapshot') { checkpoint(); versions() }
        if (action === 'restore') {
            const text = p.versions[id].text
            checkpoint()
            p.text = text
            caret = null
            save()
            show('file')
        }
        if (action === 'bib' || action === 'oldbib') exportFile('shared.bib', action === 'bib' ? state.bib : p.versions[id].bib)
        if (action === 'tex') exportFile('main.tex', p.text)
        if (action === 'import') find('#bib-file').click()
        if (action === 'cite') {
            const end = p.text.search(/\\(?:bibliographystyle|bibliography|end\{document\})/)
            const pos = caret ?? (end < 0 ? p.text.length : end)
            const insert = '\\cite{' + id + '}'
            p.text = p.text.slice(0, pos) + insert + p.text.slice(pos)
            caret = pos + insert.length
            save()
            show('file')
            find('#source').focus()
            find('#source').setSelectionRange(caret, caret)
        }
        if (action === 'review') {
            reindex()
            workers()
            find('#review-result').textContent = 'Local checks complete · ' + new Date().toLocaleTimeString()
        }
        if (action === 'line' || action === 'source') {
            if (view !== 'file') show('file')
            const field = find('#source')
            field.focus()
            if (id) {
                const offset = p.text.split('\n').slice(0, Number(id) - 1).join('\n').length + (id === '1' ? 0 : 1)
                field.setSelectionRange(offset, offset)
                field.scrollTop = (Number(id) - 1) * 23
            }
        }
        if (action === 'reindex') { reindex(); cachePanel() }
        if (action === 'clear') {
            cache = []
            try { sessionStorage.removeItem(cacheKey) } catch { /* memory index */ }
            cachePanel()
        }
        if (action === 'compile') {
            const issues = audit(p.text, state.bib)
            dialog('Compile paper · Preview', `<p>The PDF service is not connected. Export both files into one folder to compile with TeX Live.</p>
              <article><strong>Local preflight</strong><p>${escape(issues.join(' · ') || 'No local issues found.')}</p></article>
              <div class="rl-process"><span>pdfLaTeX</span>${icon('arrow')}<span>BibTeX</span>${icon('arrow')}<span>PDF</span></div>
              <pre>latexmk -pdf main.tex</pre><div class="rl-actions">${button('tex','main.tex ↓')}${button('bib','shared.bib ↓')}</div>`)
        }
    })
    window.addEventListener('keydown', e => {
        if (e.key === 'Escape' && !modal.open) focusMode(false)
    }, { signal: controller.signal })
    reindex()
    find('#saved').textContent = memoryOnly ? 'Memory only' : 'Local draft'
    if (memoryOnly) find('#storage').textContent = 'Export to keep edits'
    show('file')
    return () => { controller.abort(); document.body.classList.remove('rl-locked') }
}
