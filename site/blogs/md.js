// Lightweight, safe Markdown + YAML frontmatter parser & DOM renderer with relative image resolution.

export function parseFrontmatter(raw) {
  const text = String(raw || "").replace(/\r\n/g, "\n");
  if (!text.startsWith("---\n")) return { meta: {}, body: text };
  const end = text.indexOf("\n---\n", 4);
  if (end < 0) return { meta: {}, body: text };
  const head = text.slice(4, end);
  const body = text.slice(end + 5);
  const meta = {};
  for (const line of head.split("\n")) {
    const m = /^([A-Za-z0-9_-]+)\s*:\s*(.*)$/.exec(line.trim());
    if (!m) continue;
    const k = m[1];
    let v = m[2].trim();
    if (v.startsWith("[") && v.endsWith("]")) {
      meta[k] = v
        .slice(1, -1)
        .split(",")
        .map((s) => s.trim().replace(/^["']|["']$/g, ""))
        .filter(Boolean);
    } else {
      meta[k] = v.replace(/^["']|["']$/g, "");
    }
  }
  return { meta, body };
}

export function extractSummary(body, meta = {}) {
  if (meta.summary) return meta.summary;
  for (const line of body.split("\n")) {
    const t = line.trim();
    if (!t || t.startsWith("#") || t.startsWith("```") || t.startsWith("![") || t.startsWith("|") || t.startsWith(">")) continue;
    return t.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/[*_`]/g, "").slice(0, 180);
  }
  return "";
}

export function extractTitle(body, meta = {}, fallback = "Untitled") {
  if (meta.title) return meta.title;
  const m = /^#\s+(.+)$/m.exec(body);
  if (m) return m[1].trim();
  return fallback.replace(/[-_]+/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

export function estimateReadTime(body) {
  const words = body.trim().split(/\s+/).filter(Boolean).length;
  return `${Math.max(1, Math.round(words / 200))} min`;
}

export function resolveUrl(src, baseDir = "") {
  const s = String(src || "").trim();
  if (!s) return "";
  if (/^(https?:\/\/|data:image\/|\/)/i.test(s)) return s;
  if (/^(javascript|vbscript|data):/i.test(s)) return "";
  const clean = s.replace(/^\.\//, "");
  if (!baseDir) return clean;
  return baseDir.replace(/\/+$/, "") + "/" + clean;
}

function appendInline(parent, text, baseDir) {
  const re = /(`[^`]+`)|(\*\*[^*]+\*\*)|(\*[^*]+\*)|(!\[[^\]]*\]\([^)]+\))|(\[[^\]]+\]\([^)]+\))/g;
  let last = 0;
  let m;
  while ((m = re.exec(text))) {
    if (m.index > last) parent.append(text.slice(last, m.index));
    const tok = m[0];
    if (m[1]) {
      const code = document.createElement("code");
      code.className = "md-inline-code";
      code.textContent = tok.slice(1, -1);
      parent.append(code);
    } else if (m[2]) {
      const strong = document.createElement("strong");
      strong.textContent = tok.slice(2, -2);
      parent.append(strong);
    } else if (m[3]) {
      const em = document.createElement("em");
      em.textContent = tok.slice(1, -1);
      parent.append(em);
    } else if (m[4]) {
      const im = /^!\[([^\]]*)\]\(([^)\s]+)(?:\s+"[^"]*")?\)$/.exec(tok);
      if (im) {
        const img = document.createElement("img");
        img.className = "blog-inline-img";
        img.src = resolveUrl(im[2], baseDir);
        img.alt = im[1];
        img.loading = "lazy";
        parent.append(img);
      } else {
        parent.append(tok);
      }
    } else if (m[5]) {
      const lm = /^\[([^\]]+)\]\(([^)\s]+)\)$/.exec(tok);
      const href = lm ? resolveUrl(lm[2], baseDir) : "";
      if (lm && href) {
        const a = document.createElement("a");
        a.className = "kb-link";
        a.href = href;
        a.textContent = lm[1];
        if (/^https?:\/\//i.test(href)) {
          a.target = "_blank";
          a.rel = "noopener noreferrer";
        }
        parent.append(a);
      } else {
        parent.append(tok);
      }
    }
    last = m.index + tok.length;
  }
  if (last < text.length) parent.append(text.slice(last));
}

export function renderMarkdown(body, { baseDir = "", skipFirstH1 = true, onCopy = null } = {}) {
  const frag = document.createDocumentFragment();
  const lines = String(body || "").replace(/\r\n/g, "\n").split("\n");
  let skippedH1 = false;
  let i = 0;

  const copyAction = (text, btn) => {
    if (onCopy) return onCopy(text, btn);
    const done = () => {
      const prev = btn.textContent;
      btn.textContent = "copied ✓";
      btn.classList.add("is-done");
      setTimeout(() => {
        btn.textContent = prev;
        btn.classList.remove("is-done");
      }, 1200);
    };
    if (navigator.clipboard?.writeText) navigator.clipboard.writeText(text).then(done).catch(done);
    else done();
  };

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i++;
      continue;
    }

    // Fenced code block
    if (trimmed.startsWith("```")) {
      const lang = trimmed.slice(3).trim() || "code";
      const codeLines = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith("```")) {
        codeLines.push(lines[i]);
        i++;
      }
      if (i < lines.length) i++;
      const box = document.createElement("div");
      box.className = "kb-snip";
      const top = document.createElement("div");
      top.className = "kb-snip-top";
      const label = document.createElement("span");
      label.className = "kb-snip-title";
      label.textContent = lang;
      const btn = document.createElement("button");
      btn.className = "kb-copy";
      btn.type = "button";
      btn.textContent = "copy";
      const codeText = codeLines.join("\n");
      btn.addEventListener("click", () => copyAction(codeText, btn));
      top.append(label, btn);
      const pre = document.createElement("pre");
      pre.className = "kb-pre";
      const code = document.createElement("code");
      code.textContent = codeText;
      pre.append(code);
      box.append(top, pre);
      frag.append(box);
      continue;
    }

    // Horizontal rule
    if (/^(-{3,}|\*{3,}|_{3,})$/.test(trimmed)) {
      const hr = document.createElement("hr");
      hr.className = "blog-hr";
      frag.append(hr);
      i++;
      continue;
    }

    // Headings
    const hm = /^(#{1,4})\s+(.+)$/.exec(trimmed);
    if (hm) {
      const level = hm[1].length;
      if (level === 1 && skipFirstH1 && !skippedH1) {
        skippedH1 = true;
        i++;
        continue;
      }
      const h = document.createElement(level <= 2 ? "h2" : "h3");
      h.className = level <= 2 ? "blog-h2" : "blog-h3";
      appendInline(h, hm[2].trim(), baseDir);
      frag.append(h);
      i++;
      continue;
    }

    // Standalone image line: ![alt](url)
    const im = /^!\[([^\]]*)\]\(([^)\s]+)(?:\s+"([^"]*)")?\)$/.exec(trimmed);
    if (im) {
      const src = resolveUrl(im[2], baseDir);
      if (src) {
        const fig = document.createElement("figure");
        fig.className = "blog-figure";
        const img = document.createElement("img");
        img.src = src;
        img.alt = im[1] || "";
        img.loading = "lazy";
        fig.append(img);
        if (im[1] || im[3]) {
          const cap = document.createElement("figcaption");
          cap.textContent = im[3] || im[1];
          fig.append(cap);
        }
        frag.append(fig);
      }
      i++;
      continue;
    }

    // Markdown table
    if (trimmed.startsWith("|") && i + 1 < lines.length && /^\|?[\s:|-]+\|[\s:|-]*$/.test(lines[i + 1].trim())) {
      const splitRow = (r) => r.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((c) => c.trim());
      const headers = splitRow(trimmed);
      i += 2;
      const rows = [];
      while (i < lines.length && lines[i].trim().startsWith("|")) {
        rows.push(splitRow(lines[i]));
        i++;
      }
      const wrap = document.createElement("div");
      wrap.className = "blog-table-wrap";
      const table = document.createElement("table");
      table.className = "blog-table";
      const thead = document.createElement("thead");
      const htr = document.createElement("tr");
      for (const h of headers) {
        const th = document.createElement("th");
        appendInline(th, h, baseDir);
        htr.append(th);
      }
      thead.append(htr);
      const tbody = document.createElement("tbody");
      for (const r of rows) {
        const tr = document.createElement("tr");
        for (const c of r) {
          const td = document.createElement("td");
          appendInline(td, c, baseDir);
          tr.append(td);
        }
        tbody.append(tr);
      }
      table.append(thead, tbody);
      wrap.append(table);
      frag.append(wrap);
      continue;
    }

    // Blockquote
    if (trimmed.startsWith(">")) {
      const qLines = [];
      while (i < lines.length && lines[i].trim().startsWith(">")) {
        qLines.push(lines[i].trim().replace(/^>\s?/, ""));
        i++;
      }
      const bq = document.createElement("blockquote");
      bq.className = "blog-quote";
      appendInline(bq, qLines.join(" "), baseDir);
      frag.append(bq);
      continue;
    }

    // Lists
    if (/^([-*]|\d+\.)\s+/.test(trimmed)) {
      const ordered = /^\d+\.\s+/.test(trimmed);
      const list = document.createElement(ordered ? "ol" : "ul");
      list.className = "blog-ul";
      while (i < lines.length && /^([-*]|\d+\.)\s+/.test(lines[i].trim())) {
        const li = document.createElement("li");
        appendInline(li, lines[i].trim().replace(/^([-*]|\d+\.)\s+/, ""), baseDir);
        list.append(li);
        i++;
      }
      frag.append(list);
      continue;
    }

    // Paragraph
    const pLines = [];
    while (i < lines.length) {
      const t = lines[i].trim();
      if (!t || t.startsWith("#") || t.startsWith("```") || t.startsWith(">") || /^!\[.*\]\(.*\)$/.test(t) || /^([-*]|\d+\.)\s+/.test(t) || /^(-{3,}|\*{3,}|_{3,})$/.test(t)) break;
      pLines.push(t);
      i++;
    }
    const p = document.createElement("p");
    p.className = "blog-p";
    appendInline(p, pLines.join(" "), baseDir);
    frag.append(p);
  }

  return frag;
}
