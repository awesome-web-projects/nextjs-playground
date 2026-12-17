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

// Contour lines are drawn as Bézier curves so they scale with the viewport.
function contours() {
    const lines = Array.from({ length: 44 }, (_, i) =>
        `<path d="M-20 ${36 + i * 6} C130 ${40 + i * 10} 138 ${506 - i * 11} 310 ${360 - i * 2} S540 ${260 + i * 3} 650 515"/>`).join('')
    return `<svg class="rl-contours" viewBox="0 0 1440 520" preserveAspectRatio="none" fill="none" aria-hidden="true">
        <defs><linearGradient id="rl-waves"><stop stop-color="#00dcff" stop-opacity=".56"/><stop offset=".8" stop-color="#00d8ff" stop-opacity="0"/></linearGradient>
        <linearGradient id="rl-green"><stop stop-color="#52f6af" stop-opacity=".5"/><stop offset=".83" stop-color="#50f2ac" stop-opacity="0"/></linearGradient></defs>
        <g stroke="url(#rl-waves)" stroke-width=".8">${lines}</g>
        <g transform="translate(1440 0) scale(-1 1)" stroke="url(#rl-green)" stroke-width=".8">${lines}</g></svg>`
}

export const panels = [
    ['file', 'Editor'], ['library', 'References'], ['workers', 'Workers'],
    ['people', 'Team'], ['version', 'Versions'], ['cache', 'Cache'],
]

const features = [
    ['file', 'LaTeX & BibTeX', 'Write equations, navigate sections and see a reading preview alongside your source. Explore the PDF compilation workflow.'],
    ['workers', 'Paper agents', 'Follow indexing, citation checks and similarity scans in one queue. Inspect each finding before you edit.'],
    ['people', 'Real-time collaboration', 'Preview coauthor cursors, inline feedback and a shared editing session.'],
    ['library', 'Citation verification', 'Find missing keys, incomplete metadata and repeated DOIs before submission.'],
    ['version', 'Version control', 'Save a checkpoint of your paper and bibliography. Compare revisions and restore an earlier draft.'],
    ['cache', 'Cache management', 'Inspect the local index, rebuild it after an import or clear derived data without touching your papers.'],
]

export function page(studioOnly = false) {
    return `<div id="top" class="rl ${studioOnly ? 'studio-only' : ''}">
    <header class="rl-nav rl-width">${studioOnly ? logo.replace('#top', '/') : logo}
      <nav><a href="#workspace">Workspace</a><a href="#features">Features</a><a href="#library">References</a><a href="#questions">FAQ</a></nav>
      <button data-action="open" class="rl-primary">Open studio ${icon('external')}</button>
    </header>
    <section class="rl-hero">
      ${contours()}
      <div class="rl-kicker"><i></i> Research workspace <span>Preview</span></div>
      <h1>One workspace for<br><em>your next paper.</em></h1>
      <p>Write in LaTeX, share a BibTeX library across papers and check citations without leaving your draft.</p>
      <div class="rl-actions"><button data-action="open" class="rl-primary">Start writing ${icon('arrow')}</button>
      <button data-panel="workers">${icon('workers')} Explore paper agents</button></div>
    </section>
    <section id="workspace" class="rl-shell rl-width" aria-label="Interactive paper studio">
      <div class="rl-bar">
        <div class="rl-project">${icon('file')}<select id="papers" aria-label="Active paper"></select></div>
        <button data-action="new" title="New paper" aria-label="New paper">${icon('plus')}</button>
        <span id="saved" role="status"></span>
        <button class="rl-faces" data-panel="people" title="Collaboration preview" aria-label="Collaboration preview"><span>AK</span><span>JL</span><span>+</span></button>
        <button class="rl-primary" data-action="compile">${icon('play')} Compile</button>
        <button data-action="expand" aria-label="Toggle focused workspace" title="Toggle focus mode">${icon('expand')}</button>
      </div>
      <div class="rl-tabs" role="group" aria-label="Studio tools">${panels.map(([key, label]) =>
        `<button data-panel="${key}" aria-pressed="${key === 'file'}">${icon(key)}${label}</button>`).join('')}</div>
      <div id="panel"></div>
      <div class="rl-status"><span><i></i> Browser workspace</span><span id="counts"></span><span id="storage">Local only</span></div>
    </section>
    <section class="rl-width rl-section" id="features">
      <div class="rl-overline">01 / Research tools</div>
      <h2>Stay close to the manuscript.</h2>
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
      <h2>Inside the preview.</h2>
      <details><summary>Where are my papers stored?</summary><p>Drafts, shared references and versions stay in this browser on this device. Export your files before clearing site data.</p></details>
      <details><summary>Can I compile and collaborate here?</summary><p>The reading view approximates common LaTeX commands. Compilation, cloud sync, agent execution and real-time coauthor sessions are interface previews. Export the TeX and shared.bib files for a local build.</p></details>
      <details><summary>What do the checks cover?</summary><p>Local checks compare citation keys with your BibTeX entries, flag metadata issues and measure five-word phrase overlap across papers here. They do not verify a source online or judge plagiarism.</p></details>
    </section>
    <footer class="rl-width">${logo}<a href="#top">Back to top ↑</a></footer>
    <dialog id="rl-dialog"></dialog>
    </div>`
}
