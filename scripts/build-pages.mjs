import { mkdir, copyFile, writeFile } from 'node:fs/promises'
import { page } from '../src/studio/design.js'

// Same landing page and local editor as Next.js. No server or npm install required.
// Keep Worker assets separate from Next's out/ directory.
const output = process.argv.includes('--worker') ? '.worker-assets' : 'out'
await mkdir(output + '/dashboard', { recursive: true })
for (const file of ['design.js', 'studio.js', 'research.js', 'site.css']) {
    await copyFile('src/studio/' + file, output + '/' + file)
}
await copyFile('public/reasonlearn.svg', output + '/reasonlearn.svg')
await writeFile(output + '/start.js', "import { mount } from './studio.js'\nmount(document.querySelector('main'))\n")
for (const studioOnly of [false, true]) {
    const base = studioOnly ? '../' : './'
    const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#05090b">
<title>Reasonlearn | Research paper studio</title>
<meta name="description" content="Write in LaTeX, refine research papers with on-device AI and manage shared BibTeX references.">
<link rel="icon" href="${base}reasonlearn.svg">
<link rel="stylesheet" href="${base}site.css">
<script type="module" src="${base}start.js"></script>
</head>
<body>
<noscript>Enable JavaScript to edit papers in Reasonlearn.</noscript>
<main>${page(studioOnly)}</main>
</body></html>`
    await writeFile(output + (studioOnly ? '/dashboard/index.html' : '/index.html'), html)
}
await writeFile(output + '/_headers', `/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: no-referrer
  Content-Security-Policy: default-src 'self'; connect-src 'none'; object-src 'none'; frame-ancestors 'none'; base-uri 'none'
`)
console.log('Cloudflare site built in ' + output + '/')
