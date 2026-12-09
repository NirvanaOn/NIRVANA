import { make, fmtDate, initTheme, loadAllNotes } from "../github.js";
import { renderMarkdown } from "../md.js";
import { renderCanvas } from "../canvas.js";

const app = document.getElementById("app");
const noteParam = new URLSearchParams(location.search).get("note") || "";

const data = await loadAllNotes();
const theme = initTheme(data.content?.palettes);
const branches = new Map((data.branches || []).map((b) => [b.id, b]));
let post = data.posts.find((p) => p.rawPath === noteParam || `${p.branch}/${p.slug}` === noteParam || p.slug === noteParam);
if (post && post.markdown === undefined && !post.blocks) {
  post = (await fetch(`/site/blogs/${post.slug}.json`).then((r) => (r.ok ? r.json() : null)).catch(() => null)) || post;
}

const header = make("header", "kb-top");
const brand = make("a", "kb-brand");
brand.href = "/site/blogs/";
const logoImg = make("img", "kb-brand-logo");
logoImg.src = "/assets/nirvana-logo.png";
logoImg.alt = "";
logoImg.width = 42;
logoImg.height = 40;
brand.append(logoImg, make("span", "sr-only", data.idx?.title || "NIRVANA"));

const nav = make("nav", "kb-nav");
const homeLink = make("a", "kb-nav-link", "Home");
homeLink.href = "/site/blogs/";
const notesLink = make("a", "kb-nav-link", "Notes");
notesLink.href = "/site/blogs/#notes";
const searchLink = make("a", "kb-pill", "search");
searchLink.href = "/site/blogs/?search=1";
const themeBtn = make("button", "kb-pill");
themeBtn.type = "button";
const dot = make("i", "kb-dot");
const tLabel = make("span", "", theme.current());
themeBtn.append(dot, tLabel);
themeBtn.addEventListener("click", () => (tLabel.textContent = theme.cycle()));
nav.append(homeLink, notesLink, searchLink, themeBtn);
header.append(brand, nav);

const main = make("main", "kb-main");

if (!post) {
  document.title = "Note not found — NIRVANA";
  main.append(
    make("h1", "kb-h1", "Note not found"),
    make("p", "kb-lead", data.ghError ? `GitHub fetch error: ${data.ghError}` : `Could not find "${noteParam}".`),
  );
  const back = make("a", "kb-link", "← Back to all notes");
  back.href = "/site/blogs/";
  main.append(back);
} else {
  document.title = `${post.title} — NIRVANA`;
  const crumb = make("div", "kb-crumb");
  const back = make("a", "kb-link", "← Home");
  back.href = "/site/blogs/";
  crumb.append(back);
  const br = branches.get(post.branch);
  if (br) {
    const brLink = make("a", "kb-link", br.name);
    brLink.href = `/site/blogs/#branch/${br.id}`;
    crumb.append(make("span", "kb-sep", "/"), brLink);
  }
  const metaRight = make("span", "kb-meta-right", [fmtDate(post.date), post.readTime].filter(Boolean).join(" · "));
  crumb.append(metaRight);

  const tags = make("div", "blog-tags");
  for (const t of post.tags || []) tags.append(make("span", "blog-tag", `#${t}`));
  if (post.githubUrl) {
    const gh = make("a", "blog-tag kb-gh-link", "edit on github ↗");
    gh.href = post.githubUrl;
    gh.target = "_blank";
    gh.rel = "noopener noreferrer";
    tags.append(gh);
  }

  const body = make("div", "blog-article-body");
  if (post.type === "canvas" && post.canvas) {
    app.classList.add("is-canvas-page");
    body.append(renderCanvas(post.canvas, { baseDir: post.baseDir || "", assetMap: post.assetMap || null }));
  } else if (post.markdown !== undefined) {
    body.append(renderMarkdown(post.markdown, { baseDir: post.baseDir || "", assetMap: post.assetMap || null }));
  } else {
    for (const b of post.blocks || []) {
      if (b.type === "h2") body.append(make("h2", "blog-h2", b.text));
      else if (b.type === "p") body.append(make("p", "blog-p", b.text));
      else if (b.type === "list") {
        const ul = make("ul", "blog-ul");
        for (const item of b.items || []) ul.append(make("li", "", item));
        body.append(ul);
      } else if (b.type === "code") {
        const box = make("div", "kb-snip");
        const top = make("div", "kb-snip-top");
        top.append(make("span", "kb-snip-title", b.title || b.lang || "code"));
        const copy = make("button", "kb-copy", "copy");
        copy.type = "button";
        copy.addEventListener("click", () => {
          navigator.clipboard?.writeText(b.code).catch(() => {});
          copy.textContent = "copied ✓";
          copy.classList.add("is-done");
          setTimeout(() => {
            copy.textContent = "copy";
            copy.classList.remove("is-done");
          }, 1200);
        });
        top.append(copy);
        const pre = make("pre", "kb-pre");
        pre.append(make("code", "", b.code));
        box.append(top, pre);
        body.append(box);
      }
    }
  }

  main.append(crumb, make("h1", "kb-h1", post.title), tags, body);
}

const foot = make("footer", "kb-foot");
foot.append(make("span", "kb-copy-txt", `© ${new Date().getFullYear()} KAAL`));
const flinks = make("div", "kb-foot-links");
const ed = make("a", "kb-link", "editor");
ed.href = "/site/";
const hm = make("a", "kb-link", "home");
hm.href = "/site/blogs/";
flinks.append(ed, hm);
foot.append(flinks);

app.replaceChildren(header, main, foot);

document.addEventListener("keydown", (e) => {
  if (e.key === "/" && !e.ctrlKey && !e.metaKey && !e.altKey) {
    const active = document.activeElement;
    if (active && active.closest("input, textarea")) return;
    e.preventDefault();
    location.href = "/site/blogs/?search=1";
  }
});
