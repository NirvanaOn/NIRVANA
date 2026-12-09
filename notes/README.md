# NIRVANA Notes (Markdown & Obsidian Canvas)

Drop any `.md` or Obsidian `.canvas` file into a branch folder below (`notes/<branch>/your-note.md` or `notes/<branch>/your-note.canvas`).

## Posting Obsidian Canvas + Photos (Fastest Way)

Run one command pointing to your Obsidian `.canvas` file and target branch:

```powershell
node scripts/post-canvas.mjs "C:\path\to\ObsidianVault\My Note.canvas" linux
```

This automatically finds your Obsidian default image folder (from `.obsidian/app.json`), copies only the photos used in that Canvas into `notes/images/`, copies the `.canvas` into `notes/<branch>/`, and rebuilds the blog.

Or manually:
1. Copy your `.canvas` file into `notes/<branch>/`.
2. Copy your Obsidian image folder into `notes/images/` (or any folder inside `notes/`).
3. Run `node scripts/build-data.mjs` (or push — Vercel rebuilds automatically).

## Optional frontmatter (for `.md` notes)

Frontmatter is completely optional—if you omit it, the first `# Heading`, first paragraph, folder branch, and file date are used automatically:

```markdown
---
title: My Note Title
date: 2026-12-09
tags: [linux, privesc]
summary: Short 1-line summary shown in lists.
---

# My Note Title

Write normal Markdown, Obsidian `![[photo.png]]` embeds, code blocks, tables, and `![screenshot](img.png)`.
```
