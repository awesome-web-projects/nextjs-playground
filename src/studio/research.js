// Local analysis for the editor and paper review panels.
export const bibliography = `@article{shannon1948,
  author = {Claude E. Shannon},
  title = {A Mathematical Theory of Communication},
  journal = {Bell System Technical Journal},
  year = {1948},
  volume = {27},
  pages = {379--423},
  doi = {10.1002/j.1538-7305.1948.tb01338.x}
}`

export function template(title) {
    return String.raw`\documentclass[11pt]{article}
\usepackage[T1]{fontenc}
\title{${title.replace(/[{}\\$%&#_^~]/g, ' ')}}
\author{Research group}
\date{}
\begin{document}
\maketitle

\section{Introduction}
Describe the question and explain why it matters.

\section{Methods}
Describe the evidence and the analysis.

\bibliographystyle{plain}
\bibliography{shared}
\end{document}
`
}

export const example = template('Measuring information in binary signals')
    .replace('Describe the question and explain why it matters.', String.raw`How much information does a single bit convey?
Shannon's theory connects uncertainty with the probabilities
of the possible outcomes \cite{shannon1948}.`)
    .replace('Describe the evidence and the analysis.', String.raw`For a binary source with probabilities $p$ and $1-p$,
the entropy in bits is
\[
 H(p) = -p\log_2 p - (1-p)\log_2(1-p).
\]

\section{Results}
At $p=1/2$, both outcomes are equally likely and $H(p)=1$.
At $p=1/4$, entropy falls to approximately $0.811$ bits.`)

function splitFields(text) {
    const parts = []
    let depth = 0, quoted = false, start = 0
    for (let i = 0; i < text.length; i++) {
        const c = text[i]
        if (c === '\\') { i++; continue }
        if (c === '{') depth++
        if (c === '}') depth--
        if (c === '"' && !depth) quoted = !quoted
        if (c === ',' && !depth && !quoted) {
            parts.push(text.slice(start, i))
            start = i + 1
        }
    }
    return [...parts, text.slice(start)]
}

export function parseBib(text) {
    const entries = [], issues = []
    const pattern = /@(\w+)\s*([{(])/g
    let match
    while ((match = pattern.exec(text))) {
        const braces = match[2] === '{'
        let i = pattern.lastIndex, depth = 0, quoted = false
        for (; i < text.length; i++) {
            const c = text[i]
            if (c === '\\') { i++; continue }
            if (!depth && !quoted && c === (braces ? '}' : ')')) break
            if (c === '{') depth++
            if (c === '}') depth--
            if (!depth && c === '"') quoted = !quoted
        }
        if (i >= text.length) { issues.push('Unclosed entry at character ' + match.index); break }
        const [id, ...fields] = splitFields(text.slice(pattern.lastIndex, i))
        pattern.lastIndex = i + 1
        const type = match[1].toLowerCase()
        if (['comment', 'string', 'preamble'].includes(type)) continue
        const key = id.trim()
        if (!key || /[\s{}\\%]/.test(key)) { issues.push('Invalid citation key: ' + key); continue }
        const data = {}
        for (const field of fields) {
            if (!field.trim()) continue
            const part = field.match(/^\s*(\w+)\s*=\s*([\s\S]+?)\s*$/)
            if (!part) { issues.push('Invalid field in ' + key); continue }
            data[part[1].toLowerCase()] = part[2].replace(/^[{"]|[}"]$/g, '').replace(/[{}]/g, '')
        }
        entries.push({ ...data, key, type, raw: text.slice(match.index, i + 1) })
    }
    if (text.trim() && !entries.length) issues.push('No usable BibTeX entries.')
    return { entries, issues }
}

export const normalize = s => s.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '')
const strip = text => text.replace(/(^|[^\\])%.*$/gm, '$1')

export function indexPaper(text) {
    const clean = strip(text)
    const sections = [...clean.matchAll(/\\(?:chapter|(?:sub)*section)\*?\s*\{([^}]+)\}/g)]
        .map(m => ({ name: m[1], line: clean.slice(0, m.index).split('\n').length }))
    const keys = [...clean.matchAll(/\\(?:no|[tpa]|auto|text|par|full)?cite[tp]?\*?(?:\s*\[[^\]]*\])*\s*\{([^}]*)\}/g)]
        .flatMap(m => m[1].split(',').map(k => k.trim()))
    return { sections, keys: [...new Set(keys)], words: prose(clean).length }
}

function prose(text) {
    return (text.split('\\begin{document}').pop().split('\\end{document}')[0]
        .replace(/\\(?:cite\w*|ref|label|bibliography\w*|(?:sub)*section)\*?\{[^}]*\}/g, ' ')
        .replace(/\\[a-z]+/gi, ' ').toLowerCase().match(/[\p{L}\p{N}]+/gu) || [])
}

export function similarity(a, b) {
    function phrases(text) {
        const words = prose(strip(text))
        return new Set(words.slice(4).map((_, i) => words.slice(i, i + 5).join(' ')))
    }
    const left = phrases(a), right = phrases(b)
    const common = [...left].filter(x => right.has(x))
    return { score: Math.round(100 * common.length / (left.size + right.size - common.length || 1)),
        example: common[0] || '' }
}

export function audit(source, bib) {
    const { entries, issues } = parseBib(bib)
    const seen = new Map()
    for (const entry of entries) {
        const { key, title, year, author, editor, doi } = entry
        for (const token of ['key:' + key, title && 'title:' + normalize(title), doi && 'doi:' + doi.toLowerCase()]) {
            if (!token) continue
            if (seen.has(token)) issues.push('Duplicate ' + token.split(':')[0] + ' · ' + seen.get(token) + ' / ' + key)
            seen.set(token, key)
        }
        if (!title || !(author || editor) || !year) issues.push(key + ' · Check title, author/editor and year.')
        if (doi && !/^10\.\d{4,9}\/\S+$/i.test(doi)) issues.push(key + ' · Invalid DOI format.')
    }
    const { keys, sections } = indexPaper(source)
    for (const key of keys) if (key !== '*' && !seen.has('key:' + key)) issues.push('Unresolved citation: ' + key)
    if (keys.length && !/\\bibliography\s*\{shared\}/.test(strip(source))) issues.push('Include \\bibliography{shared}.')
    if (keys.length && !/\\bibliographystyle\s*\{/.test(strip(source))) issues.push('Add a bibliography style.')
    if (!sections.length) issues.push('No section headings indexed.')
    if (!source.includes('\\end{document}')) issues.push('Missing end of document.')
    if (/TODO|FIXME|Describe the question|Describe the evidence/.test(source)) issues.push('Unfinished draft text detected.')
    return issues
}
