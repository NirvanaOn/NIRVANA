import { renderMarkdown, resolveUrl, IMAGE_EXT_RE } from "./md.js";

const SVG_NS = "http://www.w3.org/2000/svg";

const OBSIDIAN_COLORS = {
  "1": "#fb464c",
  "2": "#e9973f",
  "3": "#e0de71",
  "4": "#44cf6e",
  "5": "#53dfdd",
  "6": "#a882ff",
};

function parseColor(raw) {
  const c = String(raw || "").trim();
  if (!c) return "";
  if (OBSIDIAN_COLORS[c]) return OBSIDIAN_COLORS[c];
  if (/^#([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(c)) return c;
  return "";
}

function el(tag, cls, text) {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text !== undefined) node.textContent = text;
  return node;
}

function svgEl(tag, attrs = {}) {
  const node = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
  return node;
}

function sideNormal(side) {
  if (side === "top") return [0, -1];
  if (side === "bottom") return [0, 1];
  if (side === "left") return [-1, 0];
  return [1, 0];
}

function autoSides(from, to) {
  const fx = from.x + from.width / 2;
  const fy = from.y + from.height / 2;
  const tx = to.x + to.width / 2;
  const ty = to.y + to.height / 2;
  const dx = tx - fx;
  const dy = ty - fy;
  if (Math.abs(dx) >= Math.abs(dy)) {
    return dx >= 0 ? ["right", "left"] : ["left", "right"];
  }
  return dy >= 0 ? ["bottom", "top"] : ["top", "bottom"];
}

function sideAnchor(node, side) {
  const { x, y, width: w, height: h } = node;
  if (side === "top") return [x + w / 2, y];
  if (side === "bottom") return [x + w / 2, y + h];
  if (side === "left") return [x, y + h / 2];
  return [x + w, y + h / 2];
}

function arrowPoints(tipX, tipY, dirX, dirY, size = 10) {
  const len = Math.hypot(dirX, dirY) || 1;
  const ux = dirX / len;
  const uy = dirY / len;
  const px = -uy;
  const py = ux;
  const baseX = tipX - ux * size;
  const baseY = tipY - uy * size;
  const half = size * 0.45;
  return `${tipX},${tipY} ${baseX + px * half},${baseY + py * half} ${baseX - px * half},${baseY - py * half}`;
}

function openImageModal(src, alt = "") {
  const overlay = el("div", "kb-cv-lightbox");
  overlay.tabIndex = -1;
  overlay.setAttribute("role", "dialog");
  overlay.setAttribute("aria-modal", "true");
  const img = document.createElement("img");
  img.src = src;
  img.alt = alt;
  const cap = el("div", "kb-cv-lightbox-cap");
  const name = el("span", "", alt || src.split("/").pop());
  const closeBtn = el("button", "kb-pill", "close (esc)");
  closeBtn.type = "button";
  cap.append(name, closeBtn);
  overlay.append(img, cap);
  document.body.append(overlay);

  const close = () => {
    document.removeEventListener("keydown", onKey);
    overlay.remove();
  };
  const onKey = (e) => {
    if (e.key === "Escape") close();
  };
  overlay.addEventListener("click", (e) => {
    if (e.target === overlay || e.target === closeBtn) close();
  });
  document.addEventListener("keydown", onKey);
  overlay.focus();
}

export function extractCanvasSummary(canvasData) {
  const nodes = Array.isArray(canvasData?.nodes) ? canvasData.nodes : [];
  const edges = Array.isArray(canvasData?.edges) ? canvasData.edges : [];
  let imgs = 0;
  let cards = 0;
  let previewText = "";
  for (const n of nodes) {
    if (n.type === "group") continue;
    cards++;
    if (n.type === "file" && IMAGE_EXT_RE.test(String(n.file || "").split("#")[0])) imgs++;
    if (!previewText && n.type === "text" && n.text) {
      previewText = String(n.text)
        .replace(/^#+\s*/gm, "")
        .replace(/!\[\[[^\]]+\]\]/g, "")
        .replace(/!\[[^\]]*\]\([^)]+\)/g, "")
        .replace(/[*_`>#=]/g, "")
        .replace(/^\s*-\s*\[[ xX]\]\s*/gm, "")
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, 140);
    }
  }
  const stats = `${cards} card${cards === 1 ? "" : "s"}${imgs ? `, ${imgs} photo${imgs === 1 ? "" : "s"}` : ""}${edges.length ? `, ${edges.length} link${edges.length === 1 ? "" : "s"}` : ""}`;
  return previewText ? `${previewText} (${stats})` : `Obsidian Canvas · ${stats}`;
}

export function renderCanvas(canvasData, { baseDir = "", assetMap = null } = {}) {
  const nodes = Array.isArray(canvasData?.nodes) ? canvasData.nodes : [];
  const edges = Array.isArray(canvasData?.edges) ? canvasData.edges : [];
  const nodeMap = new Map(nodes.map((n) => [n.id, n]));

  const wrap = el("section", "kb-cv-wrap");
  const toolbar = el("div", "kb-cv-toolbar");
  const leftTools = el("div", "kb-cv-tools-group");
  const rightTools = el("div", "kb-cv-tools-group");

  const modeBtn = el("button", "kb-pill", "outline");
  modeBtn.type = "button";
  modeBtn.title = "Switch between interactive Canvas board and linear Outline";

  const findInput = document.createElement("input");
  findInput.type = "search";
  findInput.className = "kb-cv-find-input";
  findInput.placeholder = "find card…";
  findInput.title = "Type to find a card, press Enter to jump";
  findInput.setAttribute("aria-label", "Find card in canvas");

  const statsSpan = el("span", "kb-cv-hint", "dbl-click card to focus · space+drag to pan");
  leftTools.append(modeBtn, findInput, statsSpan);

  const zoomOutBtn = el("button", "kb-pill kb-cv-btn", "−");
  zoomOutBtn.type = "button";
  zoomOutBtn.title = "Zoom out";
  const zoomLabelBtn = el("button", "kb-pill kb-cv-btn", "100%");
  zoomLabelBtn.type = "button";
  zoomLabelBtn.title = "Reset to 100%";
  const zoomInBtn = el("button", "kb-pill kb-cv-btn", "+");
  zoomInBtn.type = "button";
  zoomInBtn.title = "Zoom in";
  const fitBtn = el("button", "kb-pill kb-cv-btn", "fit");
  fitBtn.type = "button";
  fitBtn.title = "Fit entire canvas in view";
  const fullBtn = el("button", "kb-pill kb-cv-btn", "fullscreen");
  fullBtn.type = "button";
  fullBtn.title = "Toggle fullscreen (Esc to exit)";

  rightTools.append(zoomOutBtn, zoomLabelBtn, zoomInBtn, fitBtn, fullBtn);
  toolbar.append(leftTools, rightTools);

  const viewport = el("div", "kb-cv-viewport");
  viewport.tabIndex = 0;
  const stage = el("div", "kb-cv-stage");
  const svg = svgEl("svg", { class: "kb-cv-edges" });
  const edgeLabelsLayer = el("div", "kb-cv-edge-labels");
  const groupsLayer = el("div", "kb-cv-groups");
  const cardsLayer = el("div", "kb-cv-cards");
  stage.append(groupsLayer, svg, edgeLabelsLayer, cardsLayer);
  viewport.append(stage);

  const outline = el("div", "kb-cv-outline");
  outline.hidden = true;

  wrap.append(toolbar, viewport, outline);

  const resolveFile = (node) => node.resolvedSrc || resolveUrl(node.file, baseDir, assetMap);

  // Render groups (sorted largest area first so nested groups sit inside outer groups)
  const groups = nodes.filter((n) => n.type === "group").sort((a, b) => (b.width * b.height) - (a.width * a.height));
  for (const g of groups) {
    const box = el("div", "kb-cv-group");
    box.style.left = `${g.x}px`;
    box.style.top = `${g.y}px`;
    box.style.width = `${g.width}px`;
    box.style.height = `${g.height}px`;
    const color = parseColor(g.color);
    if (color) {
      box.classList.add("has-color");
      box.style.setProperty("--node-color", color);
    }
    if (g.background) {
      const bgSrc = g.resolvedBackground || resolveUrl(g.background, baseDir, assetMap);
      if (bgSrc) {
        const bgImg = document.createElement("img");
        bgImg.className = `kb-cv-group-bg is-${g.backgroundStyle || "cover"}`;
        bgImg.src = bgSrc;
        bgImg.alt = "";
        bgImg.loading = "lazy";
        bgImg.draggable = false;
        box.append(bgImg);
      }
    }
    if (g.label) {
      box.append(el("div", "kb-cv-group-label", g.label));
    }
    groupsLayer.append(box);
  }

  // Render edges
  const edgeEls = [];
  for (const edge of edges) {
    const from = nodeMap.get(edge.fromNode);
    const to = nodeMap.get(edge.toNode);
    if (!from || !to) continue;
    const [autoF, autoT] = autoSides(from, to);
    const fSide = edge.fromSide || autoF;
    const tSide = edge.toSide || autoT;
    const [x1, y1] = sideAnchor(from, fSide);
    const [x2, y2] = sideAnchor(to, tSide);
    const [nx1, ny1] = sideNormal(fSide);
    const [nx2, ny2] = sideNormal(tSide);
    const dist = Math.hypot(x2 - x1, y2 - y1);
    const offset = Math.max(24, Math.min(180, dist * 0.4));
    const cx1 = x1 + nx1 * offset;
    const cy1 = y1 + ny1 * offset;
    const cx2 = x2 + nx2 * offset;
    const cy2 = y2 + ny2 * offset;

    const eColor = parseColor(edge.color);
    const g = svgEl("g", { class: "kb-cv-edge-g" });
    if (eColor) g.style.setProperty("--edge-color", eColor);

    const path = svgEl("path", {
      class: "kb-cv-edge-path",
      d: `M ${x1} ${y1} C ${cx1} ${cy1}, ${cx2} ${cy2}, ${x2} ${y2}`,
    });
    g.append(path);

    if (edge.toEnd !== "none") {
      const tx = Math.abs(x2 - cx2) + Math.abs(y2 - cy2) > 1 ? x2 - cx2 : -nx2;
      const ty = Math.abs(x2 - cx2) + Math.abs(y2 - cy2) > 1 ? y2 - cy2 : -ny2;
      g.append(svgEl("polygon", { class: "kb-cv-edge-arrow", points: arrowPoints(x2, y2, tx, ty, 11) }));
    }
    if (edge.fromEnd === "arrow") {
      const fx = Math.abs(x1 - cx1) + Math.abs(y1 - cy1) > 1 ? x1 - cx1 : -nx1;
      const fy = Math.abs(x1 - cx1) + Math.abs(y1 - cy1) > 1 ? y1 - cy1 : -ny1;
      g.append(svgEl("polygon", { class: "kb-cv-edge-arrow", points: arrowPoints(x1, y1, fx, fy, 11) }));
    }
    svg.append(g);

    let lbl = null;
    if (edge.label) {
      const mx = 0.125 * x1 + 0.375 * cx1 + 0.375 * cx2 + 0.125 * x2;
      const my = 0.125 * y1 + 0.375 * cy1 + 0.375 * cy2 + 0.125 * y2;
      lbl = el("div", "kb-cv-edge-label", edge.label);
      lbl.style.left = `${mx}px`;
      lbl.style.top = `${my}px`;
      if (eColor) lbl.style.setProperty("--edge-color", eColor);
      edgeLabelsLayer.append(lbl);
    }
    edgeEls.push({ fromNode: edge.fromNode, toNode: edge.toNode, g, lbl });
  }

  // Render cards (text, file, link)
  let topZ = 3;
  let selectedCard = null;
  const selectCard = (nodeId, cardEl) => {
    if (selectedCard && selectedCard !== cardEl) selectedCard.classList.remove("is-selected");
    selectedCard = cardEl;
    if (cardEl) {
      cardEl.classList.add("is-selected");
      cardEl.style.zIndex = String(++topZ);
    }
    for (const e of edgeEls) {
      const hit = Boolean(nodeId && (e.fromNode === nodeId || e.toNode === nodeId));
      e.g.classList.toggle("is-active", hit);
      if (e.lbl) e.lbl.classList.toggle("is-active", hit);
    }
  };

  const nonGroups = nodes.filter((n) => n.type !== "group");
  const cardEntries = [];
  const focusNode = (n, card) => {
    selectCard(n.id, card);
    const rect = viewport.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const pad = 64;
    const s = Math.max(0.4, Math.min(1.35, Math.min((rect.width - pad * 2) / Math.max(120, n.width), (rect.height - pad * 2) / Math.max(100, n.height))));
    const tx = rect.width / 2 - (n.x + n.width / 2) * s;
    const ty = rect.height / 2 - (n.y + n.height / 2) * s;
    state.userMoved = true;
    animateTo(tx, ty, s);
  };

  for (const n of nonGroups) {
    const card = el("article", `kb-cv-node is-${n.type || "text"}`);
    if (n.height <= 130) card.classList.add("is-compact");
    if (n.height <= 95 && n.type === "text" && /^\s*```[\s\S]*```\s*$/.test(String(n.text || "")) && String(n.text || "").split("```").length === 3) {
      card.classList.add("is-solo-code");
    }
    card.style.left = `${n.x}px`;
    card.style.top = `${n.y}px`;
    card.style.width = `${n.width}px`;
    card.style.height = `${n.height}px`;
    const color = parseColor(n.color);
    if (color) {
      card.classList.add("has-color");
      card.style.setProperty("--node-color", color);
    }

    card.addEventListener("pointerdown", () => selectCard(n.id, card));
    card.addEventListener("dblclick", (e) => {
      if (e.target.closest("a, button")) return;
      e.stopPropagation();
      focusNode(n, card);
    });
    const searchHaystack = `${n.text || ""} ${n.file || ""} ${n.url || ""} ${n.markdown || ""}`.toLowerCase();
    cardEntries.push({ node: n, card, text: searchHaystack });

    if (n.type === "text") {
      const body = el("div", "kb-cv-node-body blog-article-body");
      body.append(
        renderMarkdown(n.text || "", {
          baseDir,
          assetMap,
          skipFirstH1: false,
          onImageClick: openImageModal,
        }),
      );
      card.append(body);
    } else if (n.type === "file") {
      const filePath = String(n.file || "");
      const fileName = filePath.split("/").pop() || "file";
      const src = resolveFile(n);
      const isImg = IMAGE_EXT_RE.test(filePath.split("#")[0]);
      if (isImg) {
        card.classList.add("is-image");
        if (src) {
          const img = document.createElement("img");
          img.className = "kb-cv-file-img";
          img.src = src;
          img.alt = fileName;
          img.loading = "lazy";
          img.draggable = false;
          card.append(img);
          card.dataset.lightboxSrc = src;
          card.dataset.lightboxAlt = fileName;
        } else {
          card.append(el("div", "kb-cv-file-missing", `Missing image: ${filePath}`));
        }
        const badge = el("div", "kb-cv-file-cap", fileName);
        card.append(badge);
      } else {
        const head = el("div", "kb-cv-file-head");
        head.append(el("span", "kb-cv-file-name", fileName));
        if (n.postHref) {
          const openLink = el("a", "kb-link", "open ↗");
          openLink.href = n.postHref;
          head.append(openLink);
        } else if (src) {
          const openLink = el("a", "kb-link", "file ↗");
          openLink.href = src;
          openLink.target = "_blank";
          openLink.rel = "noopener noreferrer";
          head.append(openLink);
        }
        card.append(head);
        if (n.markdown !== undefined) {
          const body = el("div", "kb-cv-node-body blog-article-body");
          body.append(
            renderMarkdown(n.markdown, {
              baseDir: n.baseDir || baseDir,
              assetMap,
              skipFirstH1: false,
              onImageClick: openImageModal,
            }),
          );
          card.append(body);
        } else {
          const info = el("div", "kb-cv-node-body");
          info.append(el("p", "kb-muted", n.subpath ? `${filePath}${n.subpath}` : filePath));
          card.append(info);
        }
      }
    } else if (n.type === "link") {
      const url = String(n.url || "").trim();
      const safeUrl = /^https?:\/\//i.test(url) ? url : "";
      const body = el("div", "kb-cv-link-card");
      let host = url;
      try {
        host = new URL(url).hostname;
      } catch {}
      body.append(el("span", "kb-cv-link-host", host));
      if (safeUrl) {
        const a = el("a", "kb-link kb-cv-link-url", safeUrl);
        a.href = safeUrl;
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        body.append(a);
      } else {
        body.append(el("span", "kb-muted", url));
      }
      card.append(body);
    }

    cardsLayer.append(card);
  }

  // Build linear Outline view (sorted top-to-bottom, left-to-right)
  const orderedOutline = [...nonGroups].sort((a, b) => Math.round(a.y / 80) - Math.round(b.y / 80) || a.x - b.x);
  for (const n of orderedOutline) {
    const item = el("div", "kb-cv-outline-item");
    const color = parseColor(n.color);
    if (color) item.style.borderLeftColor = color;
    if (n.type === "text") {
      item.append(renderMarkdown(n.text || "", { baseDir, assetMap, skipFirstH1: false, onImageClick: openImageModal }));
    } else if (n.type === "file") {
      const filePath = String(n.file || "");
      const fileName = filePath.split("/").pop() || "file";
      const src = resolveFile(n);
      if (IMAGE_EXT_RE.test(filePath.split("#")[0]) && src) {
        const fig = el("figure", "blog-figure");
        const img = document.createElement("img");
        img.src = src;
        img.alt = fileName;
        img.loading = "lazy";
        img.addEventListener("click", () => openImageModal(src, fileName));
        const cap = el("figcaption", "", fileName);
        fig.append(img, cap);
        item.append(fig);
      } else if (n.markdown !== undefined) {
        item.append(el("div", "kb-cv-file-name", fileName));
        item.append(renderMarkdown(n.markdown, { baseDir: n.baseDir || baseDir, assetMap, skipFirstH1: false, onImageClick: openImageModal }));
      } else {
        item.append(el("p", "blog-p", filePath));
      }
    } else if (n.type === "link" && /^https?:\/\//i.test(String(n.url || ""))) {
      const a = el("a", "kb-link", n.url);
      a.href = n.url;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      item.append(a);
    }
    outline.append(item);
  }

  // Pan & zoom camera state with smooth rAF interpolation
  const state = { tx: 0, ty: 0, scale: 1, userMoved: false, mode: "board" };
  const target = { tx: 0, ty: 0, scale: 1 };
  let animRaf = 0;

  function computeBounds() {
    if (!nodes.length) return { minX: 0, minY: 0, maxX: 800, maxY: 600 };
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    for (const n of nodes) {
      minX = Math.min(minX, n.x);
      minY = Math.min(minY, n.y - (n.type === "group" && n.label ? 32 : 0));
      maxX = Math.max(maxX, n.x + n.width);
      maxY = Math.max(maxY, n.y + n.height);
    }
    return { minX, minY, maxX, maxY };
  }

  function applyTransform() {
    stage.style.transform = `translate3d(${state.tx}px, ${state.ty}px, 0) scale(${state.scale})`;
    const labelScale = Math.max(1, Math.min(1.85, 0.55 / Math.max(0.1, state.scale)));
    viewport.style.setProperty("--cv-label-scale", labelScale.toFixed(3));
    const gridStep = Math.max(12, 24 * state.scale);
    viewport.style.backgroundSize = `${gridStep}px ${gridStep}px`;
    viewport.style.backgroundPosition = `${state.tx}px ${state.ty}px`;
    zoomLabelBtn.textContent = `${Math.round(target.scale * 100)}%`;
  }

  function stepAnim() {
    animRaf = 0;
    const k = 0.24;
    const dScale = target.scale - state.scale;
    const dTx = target.tx - state.tx;
    const dTy = target.ty - state.ty;
    if (Math.abs(dScale) < 0.0004 && Math.abs(dTx) < 0.25 && Math.abs(dTy) < 0.25) {
      state.scale = target.scale;
      state.tx = target.tx;
      state.ty = target.ty;
      applyTransform();
      return;
    }
    state.scale += dScale * k;
    state.tx += dTx * k;
    state.ty += dTy * k;
    applyTransform();
    animRaf = requestAnimationFrame(stepAnim);
  }

  function animateTo(nextTx, nextTy, nextScale, immediate = false) {
    target.tx = nextTx;
    target.ty = nextTy;
    target.scale = nextScale;
    if (immediate) {
      if (animRaf) {
        cancelAnimationFrame(animRaf);
        animRaf = 0;
      }
      state.tx = nextTx;
      state.ty = nextTy;
      state.scale = nextScale;
      applyTransform();
    } else if (!animRaf) {
      animRaf = requestAnimationFrame(stepAnim);
    }
  }

  function fitView(immediate = false) {
    const rect = viewport.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const b = computeBounds();
    const pad = 52;
    const bw = Math.max(200, b.maxX - b.minX);
    const bh = Math.max(160, b.maxY - b.minY);
    const scale = Math.max(0.12, Math.min(1.05, Math.min((rect.width - pad * 2) / bw, (rect.height - pad * 2) / bh)));
    const tx = (rect.width - bw * scale) / 2 - b.minX * scale;
    const ty = (rect.height - bh * scale) / 2 - b.minY * scale;
    animateTo(tx, ty, scale, immediate);
  }

  function zoomAt(factor, clientX = null, clientY = null, immediate = false) {
    const rect = viewport.getBoundingClientRect();
    const cx = clientX !== null ? clientX - rect.left : rect.width / 2;
    const cy = clientY !== null ? clientY - rect.top : rect.height / 2;
    const nextScale = Math.max(0.1, Math.min(2.6, target.scale * factor));
    const ratio = nextScale / target.scale;
    const nextTx = cx - (cx - target.tx) * ratio;
    const nextTy = cy - (cy - target.ty) * ratio;
    state.userMoved = true;
    animateTo(nextTx, nextTy, nextScale, immediate);
  }

  zoomInBtn.addEventListener("click", () => zoomAt(1.14));
  zoomOutBtn.addEventListener("click", () => zoomAt(1 / 1.14));
  zoomLabelBtn.addEventListener("click", () => {
    const rect = viewport.getBoundingClientRect();
    const b = computeBounds();
    state.userMoved = true;
    animateTo(rect.width / 2 - (b.minX + b.maxX) / 2, rect.height / 2 - (b.minY + b.maxY) / 2, 1);
  });
  fitBtn.addEventListener("click", () => {
    state.userMoved = false;
    fitView();
  });

  const toggleFullscreen = () => {
    const on = wrap.classList.toggle("is-fullscreen");
    fullBtn.textContent = on ? "exit" : "fullscreen";
    document.documentElement.classList.toggle("is-canvas-full", on);
    requestAnimationFrame(() => {
      if (!state.userMoved) fitView();
    });
  };
  fullBtn.addEventListener("click", toggleFullscreen);

  modeBtn.addEventListener("click", () => {
    state.mode = state.mode === "board" ? "outline" : "board";
    const isOutline = state.mode === "outline";
    viewport.hidden = isOutline;
    outline.hidden = !isOutline;
    modeBtn.textContent = isOutline ? "board" : "outline";
    zoomInBtn.hidden = isOutline;
    zoomOutBtn.hidden = isOutline;
    zoomLabelBtn.hidden = isOutline;
    fitBtn.hidden = isOutline;
    if (!isOutline) requestAnimationFrame(() => fitView());
  });

  // Pointer drag pan (with image-click lightbox detection & Space+drag)
  let drag = null;
  let pointers = new Map();
  let pinchDist = 0;
  let spaceDown = false;

  viewport.addEventListener("pointerdown", (e) => {
    if (e.button === 2) return;
    if (e.target.closest("a, button, input")) return;
    if (!e.target.closest(".kb-cv-node")) selectCard(null, null);
    const inTextCard = Boolean(e.target.closest(".kb-cv-node.is-text .kb-cv-node-body, .kb-cv-node.is-file:not(.is-image) .kb-cv-node-body"));
    if (inTextCard && e.button === 0 && !e.shiftKey && !spaceDown) {
      // Allow text selection inside text cards; middle-click, Shift+drag, or Space+drag still pans
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      return;
    }
    viewport.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.size === 1) {
      const imgCard = e.target.closest(".kb-cv-node.is-image[data-lightbox-src]");
      drag = {
        startX: e.clientX,
        startY: e.clientY,
        tx: state.tx,
        ty: state.ty,
        moved: false,
        imgCard,
      };
      viewport.classList.add("is-dragging");
    } else if (pointers.size === 2) {
      drag = null;
      const pts = [...pointers.values()];
      pinchDist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
    }
  });

  viewport.addEventListener("pointermove", (e) => {
    if (pointers.has(e.pointerId)) {
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    }
    if (pointers.size === 2 && pinchDist > 0) {
      const pts = [...pointers.values()];
      const nextDist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      const midX = (pts[0].x + pts[1].x) / 2;
      const midY = (pts[0].y + pts[1].y) / 2;
      if (nextDist > 10) {
        zoomAt(nextDist / pinchDist, midX, midY, true);
        pinchDist = nextDist;
      }
      return;
    }
    if (!drag) return;
    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;
    if (Math.abs(dx) > 4 || Math.abs(dy) > 4) drag.moved = true;
    state.userMoved = true;
    animateTo(drag.tx + dx, drag.ty + dy, state.scale, true);
  });

  const endPointer = (e) => {
    pointers.delete(e.pointerId);
    if (pointers.size < 2) pinchDist = 0;
    if (drag) {
      if (!drag.moved && drag.imgCard) {
        openImageModal(drag.imgCard.dataset.lightboxSrc, drag.imgCard.dataset.lightboxAlt);
      }
      drag = null;
      viewport.classList.remove("is-dragging");
    }
  };
  viewport.addEventListener("pointerup", endPointer);
  viewport.addEventListener("pointercancel", endPointer);

  viewport.addEventListener("dblclick", (e) => {
    if (e.target.closest(".kb-cv-node")) return;
    state.userMoved = false;
    fitView();
  });

  viewport.addEventListener(
    "wheel",
    (e) => {
      const scrollable = e.target.closest(".kb-cv-node-body");
      if (scrollable && !e.ctrlKey && !e.metaKey && scrollable.scrollHeight > scrollable.clientHeight + 2) {
        const atTop = scrollable.scrollTop <= 0 && e.deltaY < 0;
        const atBottom = scrollable.scrollTop + scrollable.clientHeight >= scrollable.scrollHeight - 1 && e.deltaY > 0;
        if (!atTop && !atBottom) return;
      }
      e.preventDefault();
      const rawDy = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY;
      const clampedDy = Math.max(-120, Math.min(120, rawDy));
      const sensitivity = e.ctrlKey || e.metaKey ? 0.0016 : 0.0008;
      const factor = Math.exp(-clampedDy * sensitivity);
      zoomAt(factor, e.clientX, e.clientY);
    },
    { passive: false },
  );

  const onKeyDown = (e) => {
    if (e.target.closest("input, textarea")) return;
    if (e.code === "Space" && viewport.matches(":hover")) {
      spaceDown = true;
      viewport.classList.add("is-space");
      e.preventDefault();
    } else if (e.key === "Escape" && wrap.classList.contains("is-fullscreen")) {
      toggleFullscreen();
    } else if (e.key === "=" || e.key === "+") {
      zoomAt(1.14);
    } else if (e.key === "-") {
      zoomAt(1 / 1.14);
    } else if (e.key === "0") {
      state.userMoved = false;
      fitView();
    }
  };
  const onKeyUp = (e) => {
    if (e.code === "Space") {
      spaceDown = false;
      viewport.classList.remove("is-space");
    }
  };
  document.addEventListener("keydown", onKeyDown);
  document.addEventListener("keyup", onKeyUp);

  const ro = new ResizeObserver(() => {
    if (!state.userMoved && state.mode === "board") fitView(true);
  });
  ro.observe(viewport);

  let findIdx = -1;
  let lastFindQuery = "";
  findInput.addEventListener("keydown", (e) => {
    e.stopPropagation();
    if (e.key === "Enter") {
      e.preventDefault();
      const q = findInput.value.trim().toLowerCase();
      if (!q) return;
      const matches = cardEntries.filter((c) => c.text.includes(q));
      if (!matches.length) return;
      findIdx = q === lastFindQuery ? (findIdx + 1) % matches.length : 0;
      lastFindQuery = q;
      if (state.mode === "outline") modeBtn.click();
      focusNode(matches[findIdx].node, matches[findIdx].card);
    } else if (e.key === "Escape") {
      findInput.blur();
    }
  });

  requestAnimationFrame(() => fitView(true));
  return wrap;
}
