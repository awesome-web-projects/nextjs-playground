// Portable local preview. Inline only the trusted application modules and static design.
import { readFile, writeFile } from 'node:fs/promises'
import './build-pages.mjs'

const load = file => readFile('out/' + file, 'utf8')
const modules = await Promise.all(['design.js','research.js','studio.js','start.js'].map(load))
const bundle = modules.join('\n').replace(/^import .*$/gm, '').replace(/^export /gm, '')
const css = await load('site.css')
const icon = await load('reasonlearn.svg')
const html = (await load('index.html'))
    .replace('./reasonlearn.svg', 'data:image/svg+xml,' + encodeURIComponent(icon))
    .replace('<link rel="stylesheet" href="./site.css">', () => '<style>' + css + '</style>')
    .replace('<script type="module" src="./start.js"></script>', '')
    .replace('</body>', () => '<script>\n' + bundle + '\n</script></body>')
await writeFile('Reasonlearn.html', html)
