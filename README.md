# NIRVANA — KAAL

An interactive Neovim-inspired workspace and security knowledge base built for **KAAL** under **NIRVANA**. Includes an animated Linux & pentesting code-wall intro (`/`), an interactive Neovim editor workspace (`/site/`), a modular Linux & Pentesting Command Reference (`site/commands/`), and a Yggdrasil-inspired borderless blog & notes reader (`/site/blogs/`) with live GitHub Markdown + image support.

## Run locally

Serve the repository root over HTTP using Node.js:

```powershell
npx http-server -p 8767 -c-1
```

Then open:
- `http://localhost:8767/` — Terminal intro & code-wall
- `http://localhost:8767/site/` — Interactive editor & wheel navigation
- `http://localhost:8767/site/blogs/` — NIRVANA Notes & Blogs index

## Structure

- `index.html`, `glimpse.js`, `glimpse.css` — Landing terminal intro and code wall
- `site/` — Neovim-inspired editor UI (`editor.js`, `wheel.js`, `bar.js`, `archive.js`, `terminal.js`)
- `site/commands/` — Modular Linux & pentesting command reference (`index.json` + 12 topic modules)
- `site/blogs/` — Static blog pages, branch views, Markdown parser (`md.js`), and GitHub notes fetcher (`github.js`, `read/`)
- `portfolio.config.json` — Identity, themes, and optional GitHub notes repository (`notesRepo`) configuration
- `scripts/build-data.mjs` — Static site data and blog page generator (supports `.md` and Obsidian `.canvas`)
- `scripts/post-canvas.mjs` — One-command Obsidian `.canvas` + image importer

## Update content & rebuild

Edit `portfolio.config.json` or notes under `notes/`, or import an Obsidian Canvas + its photos in one command:

```powershell
node scripts/post-canvas.mjs "C:\path\to\Vault\My Note.canvas" linux
```

Then regenerate the static data and blog HTML pages (already done automatically by `post-canvas.mjs`):

```powershell
node scripts/build-data.mjs
```
