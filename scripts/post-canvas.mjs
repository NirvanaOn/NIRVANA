// Import an Obsidian .canvas note + its referenced photos from your Obsidian vault into notes/ and rebuild the site.
// Usage:
//   node scripts/post-canvas.mjs "C:\path\to\Vault\My Topic.canvas" linux
//   node scripts/post-canvas.mjs "C:\path\to\Vault\My Topic.canvas" --branch web --images "C:\path\to\Images"
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseFrontmatter, parseObsidianEmbed, IMAGE_EXT_RE } from "../site/blogs/md.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);

function usage() {
  console.log(`Usage:
  node scripts/post-canvas.mjs <path-to-note.canvas> [branch] [--images <folder>]

Examples:
  node scripts/post-canvas.mjs "C:\\Obsidian\\MyVault\\AD Attack Paths.canvas" active-directory
  node scripts/post-canvas.mjs "C:\\Obsidian\\MyVault\\Linux PrivEsc.canvas" linux

Options:
  branch             Target folder under notes/ (default: tradecraft)
  --images <folder>  Explicit Obsidian default image folder (auto-detected from .obsidian/app.json if omitted)`);
}

if (!args.length || args.includes("--help") || args.includes("-h")) {
  usage();
  process.exit(args.length ? 0 : 1);
}

let canvasArg = "";
let branchArg = "";
let imagesArg = "";
for (let i = 0; i < args.length; i++) {
  const a = args[i];
  if (a === "--branch" && args[i + 1]) {
    branchArg = args[++i];
  } else if (a === "--images" && args[i + 1]) {
    imagesArg = args[++i];
  } else if (!a.startsWith("-") && !canvasArg) {
    canvasArg = a;
  } else if (!a.startsWith("-") && !branchArg) {
    branchArg = a;
  }
}

const canvasSrc = path.resolve(canvasArg);
if (!fs.existsSync(canvasSrc)) {
  console.error("Canvas file not found:", canvasSrc);
  process.exit(1);
}

let canvas;
try {
  canvas = JSON.parse(fs.readFileSync(canvasSrc, "utf8"));
} catch (err) {
  console.error("Invalid .canvas JSON:", err?.message || err);
  process.exit(1);
}

const configPath = path.join(ROOT, "portfolio.config.json");
const config = fs.existsSync(configPath) ? JSON.parse(fs.readFileSync(configPath, "utf8")) : {};

function findVaultRoot(startDir) {
  let cur = startDir;
  while (true) {
    if (fs.existsSync(path.join(cur, ".obsidian"))) return cur;
    const parent = path.dirname(cur);
    if (parent === cur) return null;
    cur = parent;
  }
}

const canvasDir = path.dirname(canvasSrc);
const vaultRoot = findVaultRoot(canvasDir) || (config.obsidian?.vaultDir ? path.resolve(config.obsidian.vaultDir) : null) || canvasDir;

let attachmentRel = imagesArg ? "" : config.obsidian?.imageFolder || "";
if (!attachmentRel && !imagesArg) {
  const appJson = path.join(vaultRoot, ".obsidian", "app.json");
  if (fs.existsSync(appJson)) {
    try {
      const appCfg = JSON.parse(fs.readFileSync(appJson, "utf8"));
      if (typeof appCfg.attachmentFolderPath === "string") {
        attachmentRel = appCfg.attachmentFolderPath.replace(/^\.\//, "");
      }
    } catch {}
  }
}

const attachmentDir = imagesArg
  ? path.resolve(imagesArg)
  : attachmentRel
    ? path.resolve(vaultRoot, attachmentRel)
    : null;

function indexDir(dir, base, map) {
  if (!dir || !fs.existsSync(dir)) return;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    if (ent.name === ".obsidian" || ent.name === ".git" || ent.name === "node_modules") continue;
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) {
      indexDir(full, base, map);
    } else if (ent.isFile()) {
      const rel = path.relative(base, full).replace(/\\/g, "/");
      const low = rel.toLowerCase();
      const fileBase = ent.name.toLowerCase();
      if (!map.has(rel)) map.set(rel, full);
      if (!map.has(low)) map.set(low, full);
      if (!map.has(fileBase)) map.set(fileBase, full);
    }
  }
}

// Build search priority: 1) explicit/detected attachment folder, 2) canvas folder, 3) entire vault
const vaultFiles = new Map();
if (attachmentDir && fs.existsSync(attachmentDir)) {
  indexDir(attachmentDir, attachmentDir, vaultFiles);
}
indexDir(canvasDir, canvasDir, vaultFiles);
indexDir(vaultRoot, vaultRoot, vaultFiles);

function findVaultFile(rawTarget) {
  const clean = String(rawTarget || "").trim().replace(/^<|>$/g, "").split("#")[0].replace(/\\/g, "/").replace(/^\.\//, "");
  if (!clean || /^(https?:\/\/|data:)/i.test(clean)) return null;
  let decoded = clean;
  try {
    decoded = decodeURIComponent(clean);
  } catch {}
  const base = decoded.split("/").pop().toLowerCase();
  const hit =
    vaultFiles.get(decoded) ||
    vaultFiles.get(decoded.toLowerCase()) ||
    vaultFiles.get(clean) ||
    vaultFiles.get(clean.toLowerCase()) ||
    vaultFiles.get(base);
  if (hit) return hit;
  if (attachmentDir) {
    const candidate = path.join(attachmentDir, decoded);
    if (fs.existsSync(candidate)) return candidate;
  }
  const relCandidate = path.join(vaultRoot, decoded);
  if (fs.existsSync(relCandidate)) return relCandidate;
  return null;
}

const destImagesRoot = path.join(ROOT, "notes", "images");
fs.mkdirSync(destImagesRoot, { recursive: true });

let copiedImages = 0;
const missing = [];
const copiedSet = new Set();

function copyAsset(rawTarget) {
  const srcPath = findVaultFile(rawTarget);
  if (!srcPath) {
    if (rawTarget && !/^(https?:\/\/|data:)/i.test(rawTarget)) missing.push(rawTarget);
    return null;
  }
  let relDest = path.basename(srcPath);
  if (attachmentDir && srcPath.startsWith(attachmentDir + path.sep)) {
    relDest = path.relative(attachmentDir, srcPath);
  }
  const destPath = path.join(destImagesRoot, relDest);
  fs.mkdirSync(path.dirname(destPath), { recursive: true });
  if (!copiedSet.has(destPath)) {
    fs.copyFileSync(srcPath, destPath);
    copiedSet.add(destPath);
    copiedImages++;
  }
  return "images/" + relDest.replace(/\\/g, "/");
}

const nodes = Array.isArray(canvas.nodes) ? canvas.nodes : [];
for (const n of nodes) {
  if (n.type === "file" && n.file) {
    if (/\.md$/i.test(String(n.file).split("#")[0])) {
      const mdSrc = findVaultFile(n.file);
      if (mdSrc && fs.existsSync(mdSrc) && n.markdown === undefined) {
        const rawMd = fs.readFileSync(mdSrc, "utf8");
        n.markdown = parseFrontmatter(rawMd).body;
        for (const wm of n.markdown.matchAll(/!\[\[([^\]]+)\]\]/g)) {
          const emb = parseObsidianEmbed(wm[1]);
          if (emb.isImage) copyAsset(emb.target);
        }
        for (const im of n.markdown.matchAll(/!\[[^\]]*\]\((?:<([^>]+)>|([^)\n]+?))(?:\s+"[^"]*")?\)/g)) {
          copyAsset((im[1] || im[2] || "").trim());
        }
      }
    } else {
      const mapped = copyAsset(n.file);
      if (mapped) n.file = mapped;
    }
  } else if (n.type === "group" && n.background) {
    const mapped = copyAsset(n.background);
    if (mapped) n.background = mapped;
  } else if (n.type === "text" && n.text) {
    for (const wm of String(n.text).matchAll(/!\[\[([^\]]+)\]\]/g)) {
      const emb = parseObsidianEmbed(wm[1]);
      if (emb.isImage) copyAsset(emb.target);
    }
    for (const im of String(n.text).matchAll(/!\[[^\]]*\]\((?:<([^>]+)>|([^)\n]+?))(?:\s+"[^"]*")?\)/g)) {
      copyAsset((im[1] || im[2] || "").trim());
    }
  }
}

const branch = (branchArg || canvas.meta?.branch || "tradecraft")
  .toLowerCase()
  .replace(/&/g, "and")
  .replace(/[^a-z0-9-]+/g, "-")
  .replace(/^-|-$/g, "") || "tradecraft";

const destCanvasDir = path.join(ROOT, "notes", branch);
fs.mkdirSync(destCanvasDir, { recursive: true });
const destCanvasPath = path.join(destCanvasDir, path.basename(canvasSrc));
fs.writeFileSync(destCanvasPath, JSON.stringify(canvas, null, 2));

const postSlug = path.basename(canvasSrc, path.extname(canvasSrc))
  .toLowerCase()
  .replace(/&/g, "and")
  .replace(/[^a-z0-9.]+/g, "-")
  .replace(/^-|-$/g, "");

console.log(`Imported canvas -> notes/${branch}/${path.basename(canvasSrc)}`);
console.log(`Copied ${copiedImages} referenced photo(s)/file(s) -> notes/images/`);
if (attachmentDir) console.log(`Detected image folder: ${attachmentDir}`);
if (missing.length) {
  console.warn("Warning: could not find these referenced files:", [...new Set(missing)].join(", "));
}

execFileSync(process.execPath, [path.join(ROOT, "scripts", "build-data.mjs")], { stdio: "inherit" });
console.log(`Ready! Preview at /site/blogs/${postSlug}/`);
