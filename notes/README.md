# NIRVANA Notes (Markdown)

Drop any `.md` file into a branch folder below (`notes/<branch>/your-note.md`), optionally alongside any images (`![diagram](diagram.png)`).

When you push to GitHub (or run `node scripts/build-data.mjs` locally), every `.md` file here is automatically converted into a page at `/site/blogs/<your-note>/` and listed on `/site/blogs/`.

## Optional frontmatter

Frontmatter is completely optional—if you omit it, the first `# Heading`, first paragraph, folder branch, and file date are used automatically:

```markdown
---
title: My Note Title
date: 2026-12-09
tags: [linux, privesc]
summary: Short 1-line summary shown in lists.
---

# My Note Title

Write normal Markdown, code blocks, tables, and `![screenshot](img.png)`.
```
