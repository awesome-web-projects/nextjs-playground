# Reasonlearn paper studio

The landing page and browser editor share the source in `src/studio/`.
Next.js renders the landing page at `/` and the focused editor at `/dashboard`.
The standalone Cloudflare Pages build includes those two routes and all their assets.
It does not include the legacy demo, login or journal pages.

## Cloudflare Workers

For Workers Builds, leave the build command empty and use `npx wrangler deploy`
as the deploy command. Wrangler runs `node scripts/build-pages.mjs --worker`
before packaging `worker.js` and the static files in `.worker-assets/`.
For a local check use `npx wrangler deploy --dry-run`.

The Worker serves the landing page and dashboard. Every asset request runs
through the Worker for invocation logging. No OpenNext build is required.

## Cloudflare Pages

Use Node 22 or newer. The static build has no package dependencies.

```sh
node --test tests/*.test.mjs
node scripts/build-pages.mjs
python3 -m http.server 3000 --bind 127.0.0.1 --directory out
```

The Pages build command is `node scripts/build-pages.mjs` and the output directory is
`out`. To publish via Wrangler, authenticate with `npx wrangler@4 login`. For a new
Pages project, run `npx wrangler@4 pages project create reasonlearn --production-branch main` once.
Deploy with `npx wrangler@4 pages deploy out --project-name reasonlearn --branch main`.
Substitute your Pages project name if different.

Run `node scripts/preview.mjs` to generate a standalone `Reasonlearn.html`.
Browser storage on a local file may be unavailable or differ from the hosted origin.

## Scope

The editor saves drafts and checkpoints in local storage. Use a single tab and
export your TeX and BibTeX for backups. The reading view renders a limited subset
of LaTeX. Review checks compare local citation keys, metadata and five-word phrases.
Use Ctrl+K or Cmd+K for quick actions. Review stores notes by section and
exports a text file for coauthors. Print / Save PDF uses the reading view.
For full typesetting, export the source and shared.bib and run LaTeX locally.

The assistant checks for the browser LanguageModel API. In supported browsers,
the first request may require a model download. Copy prompt includes the
manuscript and instructions for use in an external editor of your choice.
No application server receives drafts. Live coauthor sync and remote builds
remain separate integrations.

## Next.js development

Use `npm ci` and `npm run dev` for the complete app, or `npm run build` for Next.js.
