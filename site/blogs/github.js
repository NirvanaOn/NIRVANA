import { parseFrontmatter, extractTitle, extractSummary, estimateReadTime, IMAGE_EXT_RE } from "./md.js";
import { extractCanvasSummary } from "./canvas.js";

const THEME_KEY = "nirvana.scheme";
const DEFAULT_THEME = "blackmoney";
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const CACHE_TTL_MS = 5 * 60 * 1000;

export const key = (v) => String(v || "").toLowerCase().replace(/[^a-z0-9]/g, "");
export const make = (tag, cls, text) => {
  const el = document.createElement(tag);
  if (cls) el.className = cls;
  if (text !== undefined) el.textContent = text;
  return el;
};
export const loadJson = (url) => fetch(url).then((r) => (r.ok ? r.json() : null)).catch(() => null);
export const loadText = (url) => fetch(url).then((r) => (r.ok ? r.text() : null)).catch(() => null);

export function fmtDate(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso || "");
  return m ? `${m[3]} ${MONTHS[Number(m[2]) - 1] || m[2]} ${m[1]}` : iso || "";
}

export function initTheme(palettesList) {
  const palettes = new Map((palettesList || []).map((t) => [key(t.name), t]));
  let current = DEFAULT_THEME;

  function apply(name, remember = false) {
    const t = palettes.get(key(name));
    if (!t) return false;
    const fg = t.fg || t.kinds?.text || "#ebe6db";
    const bg = t.bg || "#0b0b0a";
    const mix = (a, b, r) => `#${[1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - r) + parseInt(b.slice(i, i + 2), 16) * r).toString(16).padStart(2, "0")).join("")}`;
    const vars = {
      "--bg": bg,
      "--ink": fg,
      "--dim": t.kinds?.comment || mix(fg, bg, 0.55),
      "--chrome": mix(fg, bg, 0.25),
      "--accent": t.accent,
      "--line": t.cursorline || mix(fg, bg, 0.92),
      "--kw": t.kinds?.keyword,
      "--str": t.kinds?.string,
      "--fn": t.kinds?.function,
      "--ty": t.kinds?.type,
      "--link": t.kinds?.function || t.accent,
    };
    for (const [k, v] of Object.entries(vars)) if (v) document.body.style.setProperty(k, v);
    document.documentElement.style.colorScheme = t.light ? "light" : "dark";
    current = key(name);
    if (remember) {
      try {
        localStorage.setItem(THEME_KEY, current);
      } catch {}
    }
    return true;
  }

  let saved = null;
  try {
    saved = localStorage.getItem(THEME_KEY);
  } catch {}
  apply(saved && palettes.has(saved) ? saved : DEFAULT_THEME);

  return {
    current: () => current,
    cycle() {
      const keys = [...palettes.keys()];
      if (!keys.length) return current;
      const next = keys[(keys.indexOf(current) + 1) % keys.length] || DEFAULT_THEME;
      apply(next, true);
      return current;
    },
  };
}

export async function fetchGitHubNotes(notesRepo, branches, { force = false } = {}) {
  const owner = (notesRepo?.owner || "").trim();
  const repo = (notesRepo?.repo || "").trim();
  const branch = (notesRepo?.branch || "main").trim();
  if (!owner || !repo) return { posts: [], error: null, source: "local" };

  const cacheKey = `nirvana.notes.${owner}/${repo}@${branch}`;
  if (!force) {
    try {
      const cached = JSON.parse(sessionStorage.getItem(cacheKey) || "null");
      if (cached && Date.now() - cached.at < CACHE_TTL_MS) {
        return { posts: cached.posts, error: null, source: "github" };
      }
    } catch {}
  }

  try {
    const treeUrl = `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/git/trees/${encodeURIComponent(branch)}?recursive=1`;
    const tree = await fetch(treeUrl, { cache: force ? "no-cache" : "default" }).then((r) => {
      if (!r.ok) throw new Error(`GitHub API ${r.status}`);
      return r.json();
    });

    const branchIds = new Set((branches || []).map((b) => b.id));
    const blobs = (tree.tree || []).filter((n) => n.type === "blob");
    const rawUrlOf = (filePath) =>
      `https://raw.githubusercontent.com/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/${encodeURIComponent(branch)}/${filePath.split("/").map(encodeURIComponent).join("/")}`;

    const repoAssets = new Map();
    const mdByPath = new Map();
    for (const b of blobs) {
      if (/\.md$/i.test(b.path)) mdByPath.set(b.path, b);
      if (IMAGE_EXT_RE.test(b.path) || /\.pdf$/i.test(b.path)) {
        const url = rawUrlOf(b.path);
        const base = b.path.split("/").pop().toLowerCase();
        repoAssets.set(b.path, url);
        repoAssets.set(b.path.toLowerCase(), url);
        if (!repoAssets.has(base)) repoAssets.set(base, url);
      }
    }

    const mdFiles = blobs.filter((n) => /\.md$/i.test(n.path) && n.path.includes("/") && !/\/README\.md$/i.test(n.path));
    const canvasFiles = blobs.filter((n) => /\.canvas$/i.test(n.path) && !/^\.obsidian\//i.test(n.path));

    const pickAssetsForText = (text) => {
      const normalized = String(text || "").replace(/\\\//g, "/").toLowerCase();
      const out = {};
      for (const [k, v] of repoAssets) {
        const kl = k.toLowerCase();
        const base = kl.split("/").pop();
        if (normalized.includes(kl) || (base && normalized.includes(base))) out[k] = v;
      }
      return out;
    };

    const loadedMd = await Promise.all(
      mdFiles.map(async (file) => {
        const parts = file.path.split("/");
        const folder = parts[0];
        const fileName = parts[parts.length - 1].replace(/\.md$/i, "");
        const raw = await loadText(rawUrlOf(file.path));
        if (!raw) return null;
        const { meta, body } = parseFrontmatter(raw);
        const dirPath = parts.slice(0, -1).join("/");
        const baseDir = rawUrlOf(dirPath);
        const branchId = meta.branch || (branchIds.has(folder) ? folder : folder.toLowerCase());
        return {
          type: "md",
          slug: meta.slug || fileName,
          branch: branchId,
          title: extractTitle(body, meta, fileName),
          date: meta.date || "",
          readTime: meta.readTime || estimateReadTime(body),
          tags: Array.isArray(meta.tags) ? meta.tags : meta.tags ? [meta.tags] : [branchId],
          summary: extractSummary(body, meta),
          markdown: body,
          baseDir,
          assetMap: pickAssetsForText(body),
          rawPath: file.path,
          githubUrl: `https://github.com/${owner}/${repo}/blob/${branch}/${file.path}`,
          href: `/site/blogs/read/?note=${encodeURIComponent(file.path)}`,
          source: "github",
        };
      }),
    );

    const loadedCanvases = await Promise.all(
      canvasFiles.map(async (file) => {
        const parts = file.path.split("/");
        const folder = parts.length > 1 ? parts[0] : "tradecraft";
        const fileName = parts[parts.length - 1].replace(/\.canvas$/i, "");
        const raw = await loadText(rawUrlOf(file.path));
        if (!raw) return null;
        let canvas;
        try {
          canvas = JSON.parse(raw);
        } catch {
          return null;
        }
        const meta = canvas.meta || {};
        const dirPath = parts.slice(0, -1).join("/");
        const baseDir = dirPath ? rawUrlOf(dirPath) : `https://raw.githubusercontent.com/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/${encodeURIComponent(branch)}`;
        const branchId = meta.branch || (branchIds.has(folder) ? folder : folder.toLowerCase());
        const nodes = Array.isArray(canvas.nodes) ? canvas.nodes : [];
        await Promise.all(
          nodes.map(async (n) => {
            if (n.type === "file" && /\.md$/i.test(String(n.file || ""))) {
              const target = mdByPath.get(n.file) || [...mdByPath.values()].find((m) => m.path.endsWith(`/${n.file}`) || m.path.toLowerCase() === n.file.toLowerCase());
              if (target) {
                const mdRaw = await loadText(rawUrlOf(target.path));
                if (mdRaw) n.markdown = parseFrontmatter(mdRaw).body;
              }
            }
          }),
        );
        const cardCount = nodes.filter((n) => n.type !== "group").length;
        return {
          type: "canvas",
          slug: meta.slug || fileName,
          branch: branchId,
          title: meta.title || fileName.replace(/[-_]+/g, " "),
          date: meta.date || "",
          readTime: meta.readTime || `${cardCount} cards`,
          tags: Array.isArray(meta.tags) ? meta.tags : meta.tags ? [meta.tags] : [branchId, "canvas"],
          summary: meta.summary || extractCanvasSummary(canvas),
          canvas,
          baseDir,
          assetMap: pickAssetsForText(raw),
          rawPath: file.path,
          githubUrl: `https://github.com/${owner}/${repo}/blob/${branch}/${file.path}`,
          href: `/site/blogs/read/?note=${encodeURIComponent(file.path)}`,
          source: "github",
        };
      }),
    );

    const posts = [...loadedMd, ...loadedCanvases].filter(Boolean);
    try {
      sessionStorage.setItem(cacheKey, JSON.stringify({ at: Date.now(), posts }));
    } catch {}
    return { posts, error: null, source: "github" };
  } catch (err) {
    return { posts: [], error: err?.message || "Failed to fetch GitHub notes", source: "local" };
  }
}

export async function loadAllNotes({ force = false } = {}) {
  const [content, idx] = await Promise.all([loadJson("/site/content.json"), loadJson("/site/blogs/index.json")]);
  const branches = idx?.branches || [];
  const localRaw = Array.isArray(idx?.items) && idx.items.length ? idx.items : idx?.posts?.length ? await Promise.all(idx.posts.map((slug) => loadJson(`/site/blogs/${slug}.json`))) : [];
  const localPosts = localRaw.filter(Boolean).map((p) => ({
    ...p,
    href: `/site/blogs/${p.slug}/`,
    source: "local",
  }));

  const gh = await fetchGitHubNotes(idx?.notesRepo, branches, { force });
  const merged = new Map();
  for (const p of localPosts) merged.set(`${p.branch}/${p.slug}`, p);
  for (const p of gh.posts) merged.set(`${p.branch}/${p.slug}`, p);

  const posts = [...merged.values()].sort((a, b) => (b.date || "").localeCompare(a.date || "") || a.title.localeCompare(b.title));
  return { content, idx, branches, posts, notesRepo: idx?.notesRepo || null, ghError: gh.error, source: gh.posts.length ? "github" : "local" };
}
