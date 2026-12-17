const paths = {
    arrow: 'M4 12h16m-6-6 6 6-6 6',
    external: 'M5 19 19 5M6 5h13v13',
    file: 'M5 3h9l5 5v13H5zM14 3v5h5M9 12h6m-6 4h6',
    library: 'M4 4v16M8 4v16M12 5v15M16 4l4 15',
    workers: 'M12 2l2.4 7.6L22 12l-7.6 2.4L12 22l-2.4-7.6L2 12l7.6-2.4z',
    version: 'M3 4v6h6M3 10a9 9 0 1 1 1 7m8-10v5l4 3',
    cache: 'M4 6a8 3 0 1 0 16 0 8 3 0 1 0-16 0v12a8 3 0 0 0 16 0V6M4 12a8 3 0 0 0 16 0',
    people: 'M3 20v-2a5 5 0 0 1 5-5h2a5 5 0 0 1 5 5v2M9 4a3 3 0 1 0 0 6 3 3 0 1 0 0-6m7 0a3 3 0 0 1 0 6m1 4q5 0 5 6',
    play: 'M7 4v16l13-8z', plus: 'M12 5v14M5 12h14', close: 'M5 5l14 14M5 19 19 5',
    check: 'M4 12l5 5L20 6', code: 'M8 6l-6 6 6 6M16 6l6 6-6 6',
    expand: 'M3 10V3h7m4 0h7v7M3 14v7h7m4 0h7v-7',
    download: 'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5',
    search: 'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0m-2 5 6 6',
    menu: 'M3 6h18M3 12h18M3 18h18',
    index: 'M4 5h1m4 0h11M4 12h1m4 0h11M4 19h1m4 0h11',
}
export function icon(key) {
    return `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[key]}"/></svg>`
}
const logo = `<a class="rl-logo" href="#top" aria-label="Reasonlearn home"><svg viewBox="0 0 36 36" width="33" height="33" aria-hidden="true"><path fill="#46edff" d="M2 8 17 2v26L2 34z"/><path fill="#6ff3ad" d="M20 2 34 8v26L20 28z"/><path fill="#031010" d="m8 12 9-4v5l-9 4zm0 9 9-4v5l-9 4zm12-4 9 4v5l-9-4z"/></svg>reasonlearn</a>`

// Entropy of a binary source, plotted directly from the manuscript's equation.
function manuscript() {
    const line = Array.from({ length: 101 }, (_, i) => {
        const p = i / 100
        const entropy = i === 0 || i === 100 ? 0 : -p * Math.log2(p) - (1-p) * Math.log2(1-p)
        return (i ? 'L' : 'M') + (20 + i * 2.6).toFixed(1) + ' ' + (95 - 82 * entropy).toFixed(1)
    }).join(' ')
    return `<div class="rl-art">
      <div class="rl-orbit"></div>
      <div class="rl-sheet">
        <div class="rl-folio">INFORMATION THEORY <span>01</span></div>
        <h3>Measuring information<br>in binary signals</h3>
        <div class="rl-byline">Research group &nbsp; · &nbsp; Short communication</div>
        <h4>1 &nbsp; Introduction</h4>
        <p>How much information does a single bit convey? <mark>Shannon’s theory</mark> connects uncertainty with the probabilities of the possible outcomes <sup>[1]</sup>.</p>
        <div class="rl-formula">H(p) = −p log₂ p − (1 − p) log₂ (1 − p)</div>
        <svg viewBox="0 0 300 112" role="img" aria-label="Binary entropy reaches one bit at probability one half">
          <path d="M20 13H280M20 54H280M20 95H280M150 13V95" stroke="#c1cfcf" stroke-dasharray="3 3"/>
          <path d="${line} Z" fill="#d5f4ee" fill-opacity=".7"/>
          <path d="${line}" fill="none" stroke="#037e77" stroke-width="2"/>
          <circle cx="150" cy="13" r="4" fill="#006862"/>
          <g fill="#455657" font-size="9"><text x="6" y="16">1</text><text x="18" y="108">0</text><text x="143" y="108">0.5</text><text x="278" y="108">1</text></g>
        </svg>
        <small>Figure 1. Entropy of a binary source.</small>
      </div>
      <button class="rl-floating rl-formula-card" data-panel="file">${icon('code')}<span>LaTeX source<code>H(p) = −p \\log_2 p …</code></span></button>
      <button class="rl-floating rl-citation-card" data-panel="library">${icon('check')}<span>Citation linked<code>shannon1948 · shared.bib</code></span></button>
    </div>`
}

export const panels = [
    ['file', 'Editor'], ['library', 'References'], ['workers', 'AI assistant'],
    ['people', 'Review'], ['version', 'Versions'], ['cache', 'Cache'],
]

const features = [
    ['file', 'LaTeX & BibTeX', 'Insert equations, jump between sections and read your typeset draft alongside the source.'],
    ['workers', 'AI writing assistant', 'Ask for a sharper abstract or a clearer argument with on-device AI in supported browsers.'],
    ['people', 'Coauthor review', 'Pin notes to sections and send a review file to your coauthors.'],
    ['library', 'Citation verification', 'Catch unresolved citation keys, incomplete metadata and duplicate DOIs before submission.'],
    ['version', 'Version control', 'Save a checkpoint of your paper and bibliography. Compare revisions and restore an earlier draft.'],
    ['cache', 'Cache management', 'Inspect the local index, rebuild it after an import or clear derived data without touching your papers.'],
]

export function page(studioOnly = false) {
    return `<div id="top" class="rl ${studioOnly ? 'studio-only' : ''}">
    <header class="rl-nav rl-width">${studioOnly ? logo.replace('#top', '../') : logo}
      <nav><a href="#workspace">Editor</a><a href="#features">Features</a><a href="#library">References</a><a href="#questions">FAQ</a></nav>
      <button data-action="open" class="rl-primary">Open studio ${icon('external')}</button>
    </header>
    <section class="rl-hero">
      <div class="rl-width rl-hero-grid">
        <div class="rl-lead">
          <div class="rl-kicker">${icon('workers')} AI-assisted LaTeX studio</div>
          <h1>Write the paper.<br><em>Keep the flow.</em></h1>
          <p>Draft in LaTeX, refine your arguments with AI and manage citations across papers. All in one browser workspace.</p>
          <div class="rl-actions"><button data-action="new" class="rl-primary">${icon('plus')} New paper</button>
          <button data-panel="workers">${icon('workers')} Try the assistant</button></div>
          <small>Start without an account · Drafts stay on this device</small>
        </div>
        ${manuscript()}
      </div>
    </section>
    <div class="rl-width rl-desk-heading"><div><div class="rl-overline">Workspace</div><h2>Paper studio</h2></div>
      <button data-action="commands">${icon('search')} Quick actions <kbd>⌘ K</kbd></button></div>
    <section id="workspace" class="rl-shell rl-width" aria-label="Interactive paper studio">
      <div class="rl-bar">
        <div class="rl-project">${icon('file')}<select id="papers" aria-label="Active paper"></select></div>
        <button data-action="new" title="New paper" aria-label="New paper">${icon('plus')}</button>
        <span id="saved" role="status"></span>
        <button class="rl-faces" data-panel="people" title="Review notes" aria-label="Review notes">${icon("people")} Notes</button>
        <button class="rl-primary" data-action="compile">${icon('play')} Compile</button>
        <button data-action="expand" aria-label="Toggle focused workspace" title="Toggle focus mode">${icon('expand')}</button>
      </div>
      <div class="rl-tabs" role="group" aria-label="Studio tools">${panels.map(([key, label]) =>
        `<button data-panel="${key}" aria-pressed="${key === 'file'}">${icon(key)}${label}</button>`).join('')}</div>
      <div id="panel"></div>
      <div class="rl-status"><span><i></i> On device</span><span id="counts"></span><span id="storage">Local only</span></div>
    </section>
    <section class="rl-width rl-section" id="features">
      <div class="rl-overline">01 / Research tools</div>
      <h2>From equations to final edits.</h2>
      <div class="rl-cards">${features.map(([key, title, copy]) =>
        `<button data-panel="${key}"><span>${icon(key)}${icon('external')}</span><strong>${title}</strong><span>${copy}</span></button>`).join('')}</div>
    </section>
    <section class="rl-width rl-section rl-library" id="library">
      <div><div class="rl-overline">02 / Shared bibliography</div>
      <h2>One reference.<br>Every paper.</h2>
      <p>Import BibTeX once. Search by title, author, DOI or citation key, then see where a source appears across your papers.</p>
      <button data-panel="library">Browse references ${icon('arrow')}</button></div>
      <div class="rl-diagram"><div class="rl-cite">${icon('library')} shared.bib <span>Auto-indexed</span></div>
      <strong>A Mathematical Theory of Communication</strong>
      <small>Claude E. Shannon · 1948</small><code>\\cite{shannon1948}</code>
      <div class="rl-branches"><span>${icon('file')} Binary signals</span><span>${icon('file')} Coding notes</span></div></div>
    </section>
    <section class="rl-width rl-section" id="questions"><div class="rl-overline">03 / Questions</div>
      <h2>Common questions.</h2>
      <details><summary>Where are my papers stored?</summary><p>Drafts, shared references and versions stay in this browser on this device. Export your files before clearing site data.</p></details>
      <details><summary>How do I create a PDF?</summary><p>Choose Compile for a citation check and a printable reading view. For full LaTeX typesetting, download main.tex and shared.bib and run latexmk -pdf main.tex with TeX Live.</p></details>
      <details><summary>How does the AI assistant work?</summary><p>The assistant uses a browser language model where available. You choose when to start it. The citation, outline and similarity checks work independently in every browser.</p></details>
      <details><summary>How can I work with coauthors?</summary><p>Save section notes in Review and export them for your coauthors. Each browser keeps its own copy of the manuscript.</p></details>
      <details><summary>What do the checks cover?</summary><p>Local checks compare citation keys with your BibTeX entries, flag metadata issues and measure five-word phrase overlap across papers here. Use the original publication to confirm each claim.</p></details>
    </section>
    <footer class="rl-width">${logo}<a href="#top">Back to top ↑</a></footer>
    <dialog id="rl-dialog"></dialog>
    </div>`
}
