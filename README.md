# personal-website

Personal site of Kaluan Bernardo, live at https://kaluan.tech and deployed to GitHub Pages on every push to `main`.

Every page, in Portuguese (`/`) and English (`/en/`), comes from one plain Node script in `pt/`. Astro 5 only builds the redirects and hosts the Keystatic editor in development.

## Development

```bash
npm install
npm run build        # astro build, then pt/montar.mjs writes both languages over dist/
npm run preview
```

## Pages (`pt/`)

`pt/montar.mjs --publicar dist` writes the Portuguese pages and then calls itself with `--en` for the English ones. Both share the structure, styles, photos and TV; only the text differs.

| | Portuguese | English |
| --- | --- | --- |
| Projects, posts, publications, résumé | `dados.mjs` | `dados.en.mjs` |
| Structure and interface text | inside `L('...')` in `montar.mjs` | `ingles.mjs` |
| Text written by the browser scripts | `falas.js` | `falas.en.js` |
| Project demos | `demos.js` | `demos.en.js` |

The build stops with an error when a phrase has no translation, a translation is no longer used, or the two data files fall out of step. Addresses in each language are in the maps at the end of `montar.mjs`.

- Styles: `pt/estilo.css`; blog magazine: `pt/revista.css` and `pt/revista.js`
- Home TV: channels in `pt/tv.js`; the 3D scene is the bundle `pt/tv3d/tv3d.js`, whose original meshes are kept outside this repository. A still poster replaces the 3D scene when WebGL is unavailable (`pt/tv3d/cartazes.cjs`, with `--en` for the English labels)
- Google Analytics 4 is optional, via `PUBLIC_GA_ID`

Sample projects, posts and publications are labelled as examples on the page and carry `noindex`. When replacing one with real content, remove its label too, in both languages.

## Editing content (Keystatic)

> No page reads this content at the moment: the site text lives in `pt/` (see above). The files and the editor are kept for a future migration.

With the dev server running, the admin UI is at:

```
http://localhost:4321/personal-website/keystatic
```

It edits the `.mdoc` files in `src/content/{posts,projects,pubs}` directly. After editing, commit and push as usual — the GitHub Action rebuilds and deploys.

The Keystatic integration only loads in development (`NODE_ENV !== 'production'`), so the admin route is **not** included in the production build and `/keystatic` will 404 on the deployed site. Schema lives at `keystatic.config.ts` and must stay in sync with the Zod schemas at `src/content/config.ts`.

## One-time migration from Notion

This branch supersedes a previous Notion-as-CMS setup. If you had content in the three Notion databases and want to bring it into the new `.mdoc`-based flow:

```bash
# 1. Make sure .env still has NOTION_TOKEN + the three NOTION_DB_* IDs.
cp .env.example .env

# 2. Run the migration script.
npm run migrate:notion

# 3. Review the generated files under src/content/, then commit.
git add src/content
git commit -m "Migrate Notion content to .mdoc"

# 4. Once you're happy with the result, you can clean up:
#    - delete scripts/migrate-notion-to-mdoc.mjs
#    - npm uninstall @notionhq/client notion-to-md
#    - remove the NOTION_* lines from .env and .env.example
```

If you don't have meaningful Notion content (only test entries), skip this section — the repo already includes placeholder `.mdoc` files you can edit via Keystatic.

## Other configuration

1. Copy `.env.example` to `.env` and set `PUBLIC_GA_ID` if you want GA4 enabled.
2. The résumé PDFs are `public/cv-pt.pdf` and `public/cv-en.pdf`; the sharing images are `public/img/compartilhar.png` and `compartilhar-en.png`.

## Content

- `src/content/posts/*.mdoc` — blog posts (one file per post). Set `lang: pt` or `lang: en`.
- `src/content/projects/*.mdoc` — projects grid entries.
- `src/content/pubs/*.mdoc` — academic publications.

Files are Markdoc (a Markdown superset). Plain Markdown works as-is; Markdoc tags are available if needed.

Astro schemas live at `src/content/config.ts`. Keystatic schemas live at `keystatic.config.ts` and must mirror them.

## Deploy

`.github/workflows/deploy.yml` builds with `withastro/action@v3` and publishes to GitHub Pages on every push to `main` (and on manual `workflow_dispatch`). Add a `PUBLIC_GA_ID` repository secret if you want GA enabled in production.
