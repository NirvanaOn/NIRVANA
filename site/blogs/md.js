// Lightweight, safe Markdown + YAML frontmatter parser & DOM renderer with relative & Obsidian asset resolution.

export const IMAGE_EXT_RE = /\.(png|jpe?g|gif|webp|svg|avif|bmp)$/i;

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
    return t.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/[*_`=]/g, "").slice(0, 180);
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

export function encodePathSegments(pathStr) {
  return String(pathStr || "")
    .split("/")
    .map((seg) => {
      if (!seg || seg === "." || seg === "..") return seg;
      try {
        return encodeURIComponent(decodeURIComponent(seg));
      } catch {
        return encodeURIComponent(seg);
      }
    })
    .join("/");
}

export function lookupAsset(target, assetMap) {
  if (!assetMap || !target) return "";
  const clean = String(target).trim().replace(/^<|>$/g, "").split("#")[0].replace(/\\/g, "/").replace(/^\.\//, "");
  if (!clean) return "";
  let decoded = clean;
  try {
    decoded = decodeURIComponent(clean);
  } catch {}
  const get = (k) => (assetMap instanceof Map ? assetMap.get(k) : assetMap[k]);
  const base = decoded.split("/").pop().toLowerCase();
  return (
    get(decoded) ||
    get(decoded.toLowerCase()) ||
    get(clean) ||
    get(clean.toLowerCase()) ||
    get(base) ||
    ""
  );
}

export function resolveUrl(src, baseDir = "", assetMap = null) {
  let s = String(src || "").trim().replace(/^<|>$/g, "");
  if (!s) return "";
  if (/^(https?:\/\/|data:image\/)/i.test(s)) return s;
  if (/^(javascript|vbscript|data):/i.test(s)) return "";
  if (s.startsWith("/")) return encodePathSegments(s);
  const mapped = lookupAsset(s, assetMap);
  if (mapped) return mapped;
  const clean = s.replace(/\\/g, "/").replace(/^\.\//, "");
  const encoded = encodePathSegments(clean);
  if (!baseDir) return encoded;
  return baseDir.replace(/\/+$/, "") + "/" + encoded;
}

export function parseObsidianEmbed(rawInner) {
  const parts = String(rawInner || "").split("|");
  const target = parts[0].trim();
  let width = null;
  const altParts = [];
  for (const p of parts.slice(1)) {
    const trimmed = p.trim();
    const dm = /^(\d+)(?:x\d+)?$/i.exec(trimmed);
    if (dm && width === null) width = Number(dm[1]);
    else if (trimmed) altParts.push(trimmed);
  }
  return { target, alt: altParts.join(" "), width, isImage: IMAGE_EXT_RE.test(target.split("#")[0]) };
}

export function parseMdImage(tok) {
  const m = /^!\[([^\]]*)\]\((?:<([^>]+)>|([^)\n]+?))(?:\s+"([^"]*)")?\)$/.exec(tok);
  if (!m) return null;
  const rawUrl = (m[2] || m[3] || "").trim();
  return { alt: m[1] || "", rawUrl, title: m[4] || "" };
}

function appendInline(parent, text, baseDir, assetMap, onImageClick) {
  const re = /(`[^`]+`)|(==[^=]+==)|(\*\*\*[^*]+\*\*\*)|(\*\*[^*]+\*\*)|(__[^_]+__)|(\*[^*]+\*)|((?<![A-Za-z0-9_])_[^_\n]+_(?![A-Za-z0-9_]))|(~~[^~]+~~)|(<br\s*\/?>)|(!\[\[[^\]]+\]\])|(\[\[[^\]]+\]\])|(!\[[^\]]*\]\((?:<[^>]+>|[^)\n]+)\))|(\[[^\]]+\]\([^)\s]+\))/gi;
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
      const mark = document.createElement("mark");
      mark.className = "md-mark";
      mark.textContent = tok.slice(2, -2);
      parent.append(mark);
    } else if (m[3]) {
      const strong = document.createElement("strong");
      const em = document.createElement("em");
      em.textContent = tok.slice(3, -3);
      strong.append(em);
      parent.append(strong);
    } else if (m[4] || m[5]) {
      const strong = document.createElement("strong");
      strong.textContent = tok.slice(2, -2);
      parent.append(strong);
    } else if (m[6] || m[7]) {
      const em = document.createElement("em");
      em.textContent = tok.slice(1, -1);
      parent.append(em);
    } else if (m[8]) {
      const del = document.createElement("del");
      del.textContent = tok.slice(2, -2);
      parent.append(del);
    } else if (m[9]) {
      parent.append(document.createElement("br"));
    } else if (m[10]) {
      const emb = parseObsidianEmbed(tok.slice(3, -2));
      const src = emb.isImage ? resolveUrl(emb.target, baseDir, assetMap) : "";
      if (src) {
        const img = document.createElement("img");
        img.className = "blog-inline-img";
        img.src = src;
        img.alt = emb.alt || emb.target.split("/").pop();
        img.loading = "lazy";
        if (emb.width) img.style.maxWidth = `min(100%, ${emb.width}px)`;
        if (onImageClick) img.addEventListener("click", (e) => { e.stopPropagation(); onImageClick(src, img.alt); });
        parent.append(img);
      } else {
        const ref = document.createElement("span");
        ref.className = "md-wikilink";
        ref.textContent = emb.alt || emb.target;
        parent.append(ref);
      }
    } else if (m[11]) {
      const parts = tok.slice(2, -2).split("|");
      const ref = document.createElement("span");
      ref.className = "md-wikilink";
      ref.textContent = (parts[1] || parts[0]).trim();
      parent.append(ref);
    } else if (m[12]) {
      const im = parseMdImage(tok);
      const src = im ? resolveUrl(im.rawUrl, baseDir, assetMap) : "";
      if (im && src) {
        const img = document.createElement("img");
        img.className = "blog-inline-img";
        img.src = src;
        img.alt = im.alt;
        img.loading = "lazy";
        if (onImageClick) img.addEventListener("click", (e) => { e.stopPropagation(); onImageClick(src, img.alt); });
        parent.append(img);
      } else {
        parent.append(tok);
      }
    } else if (m[13]) {
      const lm = /^\[([^\]]+)\]\(([^)\s]+)\)$/.exec(tok);
      const href = lm ? resolveUrl(lm[2], baseDir, assetMap) : "";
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

export function renderMarkdown(body, { baseDir = "", assetMap = null, skipFirstH1 = true, onCopy = null, onImageClick = null } = {}) {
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
    const hm = /^(#{1,6})\s+(.+)$/.exec(trimmed);
    if (hm) {
      const level = hm[1].length;
      if (level === 1 && skipFirstH1 && !skippedH1) {
        skippedH1 = true;
        i++;
        continue;
      }
      const h = document.createElement(level <= 2 ? "h2" : "h3");
      h.className = level <= 2 ? "blog-h2" : "blog-h3";
      appendInline(h, hm[2].trim(), baseDir, assetMap, onImageClick);
      frag.append(h);
      i++;
      continue;
    }

    // Standalone Obsidian image embed: ![[img.png]] or ![[img.png|400]]
    const wm = /^!\[\[([^\]]+)\]\]$/.exec(trimmed);
    if (wm) {
      const emb = parseObsidianEmbed(wm[1]);
      if (emb.isImage) {
        const src = resolveUrl(emb.target, baseDir, assetMap);
        if (src) {
          const fig = document.createElement("figure");
          fig.className = "blog-figure";
          const img = document.createElement("img");
          img.src = src;
          img.alt = emb.alt || emb.target.split("/").pop();
          img.loading = "lazy";
          if (emb.width) img.style.maxWidth = `min(100%, ${emb.width}px)`;
          if (onImageClick) img.addEventListener("click", (e) => { e.stopPropagation(); onImageClick(src, img.alt); });
          fig.append(img);
          if (emb.alt) {
            const cap = document.createElement("figcaption");
            cap.textContent = emb.alt;
            fig.append(cap);
          }
          frag.append(fig);
        }
        i++;
        continue;
      }
    }

    // Standalone image line: ![alt](url)
    const im = parseMdImage(trimmed);
    if (im) {
      const src = resolveUrl(im.rawUrl, baseDir, assetMap);
      if (src) {
        const fig = document.createElement("figure");
        fig.className = "blog-figure";
        const img = document.createElement("img");
        img.src = src;
        img.alt = im.alt;
        img.loading = "lazy";
        if (onImageClick) img.addEventListener("click", (e) => { e.stopPropagation(); onImageClick(src, img.alt); });
        fig.append(img);
        if (im.alt || im.title) {
          const cap = document.createElement("figcaption");
          cap.textContent = im.title || im.alt;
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
        appendInline(th, h, baseDir, assetMap, onImageClick);
        htr.append(th);
      }
      thead.append(htr);
      const tbody = document.createElement("tbody");
      for (const r of rows) {
        const tr = document.createElement("tr");
        for (const c of r) {
          const td = document.createElement("td");
          appendInline(td, c, baseDir, assetMap, onImageClick);
          tr.append(td);
        }
        tbody.append(tr);
      }
      table.append(thead, tbody);
      wrap.append(table);
      frag.append(wrap);
      continue;
    }

    // Blockquote / Obsidian callout (supports multi-paragraph, lists, and code inside callouts)
    if (trimmed.startsWith(">")) {
      const qLines = [];
      while (i < lines.length && lines[i].trim().startsWith(">")) {
        qLines.push(lines[i].replace(/^\s*>\s?/, ""));
        i++;
      }
      const bq = document.createElement("blockquote");
      bq.className = "blog-quote";
      const firstCallout = /^\[!([A-Za-z0-9_-]+)\][+-]?\s*(.*)$/.exec((qLines[0] || "").trim());
      if (firstCallout) {
        const kind = firstCallout[1].toLowerCase();
        bq.classList.add("blog-callout", `is-${kind}`);
        const title = document.createElement("div");
        title.className = "blog-callout-title";
        title.textContent = firstCallout[2] || firstCallout[1].toUpperCase();
        bq.append(title);
        const rest = qLines.slice(1).join("\n").trim();
        if (rest) {
          const bodyWrap = document.createElement("div");
          bodyWrap.className = "blog-callout-body";
          bodyWrap.append(renderMarkdown(rest, { baseDir, assetMap, skipFirstH1: false, onCopy, onImageClick }));
          bq.append(bodyWrap);
        }
      } else {
        const inner = qLines.join("\n").trim();
        if (inner) bq.append(renderMarkdown(inner, { baseDir, assetMap, skipFirstH1: false, onCopy, onImageClick }));
      }
      frag.append(bq);
      continue;
    }

    // Lists (supports task checkboxes - [ ] / - [x] and nested indentation)
    if (/^([-*+]|\d+\.)\s+/.test(trimmed)) {
      const ordered = /^\d+\.\s+/.test(trimmed);
      const list = document.createElement(ordered ? "ol" : "ul");
      list.className = "blog-ul";
      while (i < lines.length && /^(\s*)([-*+]|\d+\.)\s+/.test(lines[i])) {
        const lm = /^(\s*)([-*+]|\d+\.)\s+(.*)$/.exec(lines[i]);
        const indent = Math.floor(lm[1].replace(/\t/g, "  ").length / 2);
        const rawItem = lm[3].trim();
        const li = document.createElement("li");
        if (indent > 0) li.style.marginLeft = `${Math.min(indent, 4) * 18}px`;
        const taskMatch = /^\[( |x|X)\]\s+(.*)$/.exec(rawItem);
        if (taskMatch) {
          li.className = "blog-task-item";
          const cb = document.createElement("input");
          cb.type = "checkbox";
          cb.disabled = true;
          cb.checked = taskMatch[1].toLowerCase() === "x";
          const span = document.createElement("span");
          appendInline(span, taskMatch[2], baseDir, assetMap, onImageClick);
          li.append(cb, span);
        } else {
          appendInline(li, rawItem, baseDir, assetMap, onImageClick);
        }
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
      if (
        !t ||
        t.startsWith("#") ||
        t.startsWith("```") ||
        t.startsWith(">") ||
        /^!\[\[[^\]]+\]\]$/.test(t) ||
        parseMdImage(t) ||
        /^([-*]|\d+\.)\s+/.test(t) ||
        /^(-{3,}|\*{3,}|_{3,})$/.test(t)
      ) {
        break;
      }
      pLines.push(t);
      i++;
    }
    const p = document.createElement("p");
    p.className = "blog-p";
    appendInline(p, pLines.join(" "), baseDir, assetMap, onImageClick);
    frag.append(p);
  }

  return frag;
}
