const THEME_KEY = "nirvana.scheme";
const DEFAULT_THEME = "blackmoney";
const key = (v) => String(v || "").toLowerCase().replace(/[^a-z0-9]/g, "");

const palettes = new Map();
fetch("/site/content.json")
  .then((r) => (r.ok ? r.json() : null))
  .then((data) => {
    for (const t of data?.palettes || []) palettes.set(key(t.name), t);
    let saved = null;
    try {
      saved = localStorage.getItem(THEME_KEY);
    } catch {}
    applyTheme(saved && palettes.has(saved) ? saved : DEFAULT_THEME);
  })
  .catch(() => {});

function applyTheme(name, remember = false) {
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
  const label = document.querySelector(".kb-theme-label");
  if (label) label.textContent = key(name);
  if (remember) {
    try {
      localStorage.setItem(THEME_KEY, key(name));
    } catch {}
  }
  return true;
}

document.querySelector(".kb-theme-btn")?.addEventListener("click", () => {
  const keys = [...palettes.keys()];
  if (!keys.length) return;
  const label = document.querySelector(".kb-theme-label");
  const current = key(label?.textContent || DEFAULT_THEME);
  const next = keys[(keys.indexOf(current) + 1) % keys.length] || DEFAULT_THEME;
  applyTheme(next, true);
});

for (const btn of document.querySelectorAll(".kb-copy[data-copy]")) {
  btn.addEventListener("click", () => {
    const pre = btn.closest(".kb-snip")?.querySelector("pre code");
    if (!pre) return;
    const done = () => {
      const prev = btn.textContent;
      btn.textContent = "copied ✓";
      btn.classList.add("is-done");
      setTimeout(() => {
        btn.textContent = prev;
        btn.classList.remove("is-done");
      }, 1200);
    };
    if (navigator.clipboard?.writeText) navigator.clipboard.writeText(pre.textContent || "").then(done).catch(done);
    else done();
  });
}

document.addEventListener("keydown", (e) => {
  if (e.key === "/" && !e.ctrlKey && !e.metaKey && !e.altKey) {
    const active = document.activeElement;
    if (active && active.closest("input, textarea")) return;
    e.preventDefault();
    location.href = "/site/blogs/?search=1";
  }
});

const canvasMount = document.querySelector(".kb-canvas-mount[data-canvas-src]");
if (canvasMount) {
  Promise.all([
    import("/site/blogs/canvas.js"),
    fetch(canvasMount.dataset.canvasSrc).then((r) => (r.ok ? r.json() : null)),
  ])
    .then(([{ renderCanvas }, canvasData]) => {
      if (!canvasData) {
        canvasMount.textContent = "Could not load canvas.";
        return;
      }
      document.querySelector(".kb-page")?.classList.add("is-canvas-page");
      canvasMount.replaceChildren(
        renderCanvas(canvasData, {
          baseDir: canvasData.baseDir || "",
          assetMap: canvasData.assets || null,
        }),
      );
    })
    .catch(() => {
      canvasMount.textContent = "Could not load canvas.";
    });
}
