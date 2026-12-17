# Reasonlearn paper studio

The landing page and browser editor share the source in `src/studio/`.
Next.js renders the landing page at `/` and the focused editor at `/dashboard`.
The standalone Cloudflare Pages build includes those two routes and all their assets.
It does not include the legacy demo, login or journal pages.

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
The compiler, autonomous workers and coauthor sessions are design previews.
This build does not submit papers to an external service.

## Next.js development

Use `npm ci` and `npm run dev` for the complete app, or `npm run build` for Next.js.
