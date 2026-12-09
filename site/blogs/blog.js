import { make, fmtDate, initTheme, loadAllNotes } from "./github.js";

const app = document.getElementById("app");
let data = await loadAllNotes();
const theme = initTheme(data.content?.palettes);

let view = "home";
let activeBranch = "";
let searchOpen = false;
let query = "";

function branchMapOf() {
  return new Map((data.branches || []).map((b) => [b.id, b]));
}

function countsOf() {
  const counts = new Map((data.branches || []).map((b) => [b.id, 0]));
  for (const p of data.posts) if (counts.has(p.branch)) counts.set(p.branch, counts.get(p.branch) + 1);
  return counts;
}

function syncFromHash() {
  const raw = decodeURIComponent(location.hash.slice(1));
  const bm = branchMapOf();
  if (!raw) {
    view = "home";
    activeBranch = "";
  } else if (raw === "notes") {
    view = "notes";
  } else if (raw.startsWith("branch/") && bm.has(raw.slice(7))) {
    view = "branch";
    activeBranch = raw.slice(7);
  } else {
    const post = data.posts.find((p) => p.slug === raw);
    if (post) {
      location.replace(post.href);
      return;
    }
    view = "home";
  }
}

function go(sub = "") {
  const nextHash = sub ? `#${sub}` : "";
  if (location.hash !== nextHash) history.pushState(null, "", nextHash || location.pathname);
  syncFromHash();
  render();
  window.scrollTo({ top: 0 });
}

function buildTop() {
  const header = make("header", "kb-top");
  const brand = make("button", "kb-brand");
  brand.type = "button";
  const logoImg = make("img", "kb-brand-logo");
  logoImg.src = "/assets/nirvana-logo.png";
  logoImg.alt = "";
  logoImg.width = 42;
  logoImg.height = 40;
  brand.append(logoImg, make("span", "sr-only", data.idx?.title || "NIRVANA"));
  brand.addEventListener("click", () => {
    searchOpen = false;
    go("");
  });

  const nav = make("nav", "kb-nav");
  const homeBtn = make("button", `kb-nav-link${view === "home" ? " is-on" : ""}`, "Home");
  homeBtn.type = "button";
  homeBtn.addEventListener("click", () => {
    searchOpen = false;
    go("");
  });

  const notesBtn = make("button", `kb-nav-link${view === "notes" ? " is-on" : ""}`, "Notes");
  notesBtn.type = "button";
  notesBtn.addEventListener("click", () => {
    searchOpen = false;
    go("notes");
  });

  const searchBtn = make("button", `kb-pill${searchOpen ? " is-on" : ""}`, "search");
  searchBtn.type = "button";
  searchBtn.addEventListener("click", () => {
    searchOpen = !searchOpen;
    render();
    if (searchOpen) app.querySelector(".kb-search-input")?.focus();
  });

  if (data.notesRepo?.owner && data.notesRepo?.repo) {
    const syncBtn = make("button", "kb-pill", "↻ sync");
    syncBtn.type = "button";
    syncBtn.title = `Fetch latest from ${data.notesRepo.owner}/${data.notesRepo.repo}`;
    syncBtn.addEventListener("click", async () => {
      syncBtn.textContent = "syncing…";
      data = await loadAllNotes({ force: true });
      render();
    });
    nav.append(homeBtn, notesBtn, searchBtn, syncBtn);
  } else {
    nav.append(homeBtn, notesBtn, searchBtn);
  }

  const themeBtn = make("button", "kb-pill");
  themeBtn.type = "button";
  const dot = make("i", "kb-dot");
  const label = make("span", "", theme.current());
  themeBtn.append(dot, label);
  themeBtn.title = "Switch theme";
  themeBtn.addEventListener("click", () => {
    label.textContent = theme.cycle();
  });

  nav.append(themeBtn);
  header.append(brand, nav);
  return header;
}

function buildDateList(items, showBranch = false) {
  const bm = branchMapOf();
  const ul = make("ul", "kb-recent");
  for (const post of items) {
    const li = make("li", "kb-recent-row");
    li.append(make("span", "kb-date", fmtDate(post.updated || post.date)));
    const link = make("a", "kb-link", post.title);
    link.href = post.href;
    if (post.type === "canvas") {
      const wrap = make("span", "");
      wrap.append(link, make("span", "kb-row-badge", "canvas"));
      li.append(wrap);
    } else {
      li.append(link);
    }
    const meta = [];
    if (showBranch && bm.has(post.branch)) meta.push(bm.get(post.branch).name);
    if (post.readTime) meta.push(post.readTime);
    if (meta.length) li.append(make("span", "kb-row-branch", meta.join(" · ")));
    ul.append(li);
  }
  return ul;
}

function buildSearchBox() {
  const bm = branchMapOf();
  const wrap = make("div", "kb-search-box");
  const row = make("div", "kb-search-row");
  const slash = make("span", "kb-search-slash", "/");
  const input = document.createElement("input");
  input.type = "search";
  input.className = "kb-search-input";
  input.value = query;
  input.placeholder = "search notes, branches, tags…";
  input.setAttribute("aria-label", "Search notes, branches, and tags");
  const esc = make("button", "kb-search-esc", "esc");
  esc.type = "button";
  esc.addEventListener("click", () => {
    searchOpen = false;
    render();
  });
  row.append(slash, input, esc);

  const results = make("div", "kb-search-results");
  let activeIdx = 0;
  let currentMatches = [];

  const paintActive = () => {
    const rows = results.querySelectorAll(".kb-recent-row");
    rows.forEach((r, idx) => r.classList.toggle("is-active", idx === activeIdx));
  };

  const update = () => {
    const q = query.trim().toLowerCase();
    currentMatches = data.posts.filter((p) => {
      if (!q) return true;
      const br = bm.get(p.branch)?.name || "";
      return [p.title, p.summary, br, ...(p.tags || [])].some((v) => String(v || "").toLowerCase().includes(q));
    });
    activeIdx = 0;
    if (!currentMatches.length) results.replaceChildren(make("p", "kb-muted", `No notes matched "${query}".`));
    else {
      results.replaceChildren(buildDateList(currentMatches, true));
      paintActive();
    }
  };

  input.addEventListener("input", () => {
    query = input.value;
    update();
  });
  input.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      searchOpen = false;
      render();
    } else if (e.key === "ArrowDown" && currentMatches.length) {
      e.preventDefault();
      activeIdx = (activeIdx + 1) % currentMatches.length;
      paintActive();
    } else if (e.key === "ArrowUp" && currentMatches.length) {
      e.preventDefault();
      activeIdx = (activeIdx - 1 + currentMatches.length) % currentMatches.length;
      paintActive();
    } else if (e.key === "Enter" && currentMatches[activeIdx]) {
      e.preventDefault();
      location.href = currentMatches[activeIdx].href;
    }
  });

  wrap.append(row, results);
  update();
  return wrap;
}

function buildFooter() {
  const foot = make("footer", "kb-foot");
  foot.append(make("span", "kb-copy-txt", `© ${new Date().getFullYear()} KAAL`));
  const links = make("div", "kb-foot-links");
  const editorLink = make("a", "kb-link", "editor");
  editorLink.href = "/site/";
  const home = make("button", "kb-link", "home");
  home.type = "button";
  home.addEventListener("click", () => {
    searchOpen = false;
    go("");
  });
  links.append(editorLink, home);
  foot.append(links);
  return foot;
}

function render() {
  const bm = branchMapOf();
  const counts = countsOf();
  const branches = (data.branches || []).filter((br) => (counts.get(br.id) || 0) > 0);
  const posts = [...(data.posts || [])].sort((a, b) => (b.updated || b.date || "").localeCompare(a.updated || a.date || "") || a.title.localeCompare(b.title));
  const main = make("main", "kb-main");

  if (searchOpen) main.append(buildSearchBox());
  if (data.ghError) main.append(make("p", "kb-muted", `GitHub sync warning: ${data.ghError} (showing cached/local notes)`));

  if (view === "branch") {
    const br = bm.get(activeBranch);
    if (!br) return go("");
    const brPosts = posts.filter((p) => p.branch === br.id);
    if (!brPosts.length) return go("");
    document.title = `${br.name} — NIRVANA`;
    const crumb = make("div", "kb-crumb");
    const back = make("button", "kb-link", "← Home");
    back.type = "button";
    back.addEventListener("click", () => go(""));
    crumb.append(back, make("span", "kb-meta-right", `${brPosts.length} note${brPosts.length === 1 ? "" : "s"}`));
    main.append(crumb, make("h1", "kb-h1", br.name), make("p", "kb-lead", br.desc));
    main.append(buildDateList(brPosts));
  } else if (view === "notes") {
    document.title = `All Notes — NIRVANA`;
    const head = make("section", "kb-hero");
    head.append(make("h1", "kb-h1", "All notes"), make("p", "kb-stats", `${posts.length} note${posts.length === 1 ? "" : "s"}, grouped by branch.`));
    main.append(head);

    for (const br of branches) {
      const brPosts = posts.filter((p) => p.branch === br.id).sort((a, b) => a.title.localeCompare(b.title));
      if (!brPosts.length) continue;
      const sec = make("section", "kb-sec");
      const h2 = make("h2", "kb-h2 kb-group-title", br.name);
      h2.append(make("span", "kb-group-count", String(brPosts.length)));
      sec.append(h2, buildDateList(brPosts));
      main.append(sec);
    }

    const other = posts.filter((p) => !bm.has(p.branch)).sort((a, b) => a.title.localeCompare(b.title));
    if (other.length) {
      const sec = make("section", "kb-sec");
      const h2 = make("h2", "kb-h2 kb-group-title", "Other");
      h2.append(make("span", "kb-group-count", String(other.length)));
      sec.append(h2, buildDateList(other));
      main.append(sec);
    }
  } else {
    document.title = `${data.idx?.title || "NIRVANA"} — Notes`;
    const hero = make("section", "kb-hero");
    hero.append(make("h1", "kb-h1", data.idx?.title || "NIRVANA"), make("p", "kb-lead", data.idx?.description || ""));
    const stats = make("p", "kb-stats");
    stats.append(`${posts.length} note${posts.length === 1 ? "" : "s"} across ${branches.length} branch${branches.length === 1 ? "" : "es"}. Press `);
    const kbd = make("kbd", "kb-kbd", "/");
    kbd.addEventListener("click", () => {
      searchOpen = true;
      render();
      app.querySelector(".kb-search-input")?.focus();
    });
    stats.append(kbd, " to search any of them.");
    hero.append(stats);

    const recent = make("section", "kb-sec");
    const recentItems = posts.slice(0, 8);
    recent.append(
      make("h2", "kb-h2", "Recently updated"),
      recentItems.length ? buildDateList(recentItems, true) : make("p", "kb-muted", "No notes published yet."),
    );

    const branchSec = make("section", "kb-sec");
    branchSec.append(make("h2", "kb-h2", "Branches"));
    const bList = make("ul", "kb-branches");
    for (const br of branches) {
      const li = make("li", "kb-branch-row");
      const btn = make("button", "kb-link", br.name);
      btn.type = "button";
      btn.addEventListener("click", () => go(`branch/${br.id}`));
      li.append(btn, make("span", "kb-branch-desc", br.desc), make("span", "kb-branch-count", String(counts.get(br.id) || 0)));
      bList.append(li);
    }
    if (!branches.length) branchSec.append(make("p", "kb-muted", "No active branches yet."));
    else branchSec.append(bList);
    main.append(hero, recent, branchSec);
  }

  app.replaceChildren(buildTop(), main, buildFooter());
}

window.addEventListener("popstate", () => {
  syncFromHash();
  render();
});

document.addEventListener("keydown", (e) => {
  if (e.key === "/" && !e.ctrlKey && !e.metaKey && !e.altKey) {
    const active = document.activeElement;
    if (active && active.closest("input, textarea")) return;
    e.preventDefault();
    searchOpen = true;
    render();
    app.querySelector(".kb-search-input")?.focus();
  }
});

if (new URLSearchParams(location.search).get("search") === "1") {
  searchOpen = true;
}
syncFromHash();
render();
if (searchOpen) app.querySelector(".kb-search-input")?.focus();
