// Interactive ASCII-glyph & spring-tracked side companions matching glimpse.js's pupil design and NIRVANA theme.
const canvas = document.querySelector(".hack-hud");
if (canvas) {
  const ctx = canvas.getContext("2d");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");

  const GLYPH_POOL = "sudonmapsshtcpip01x7fkaalnirvana.:+*#%@";
  const PC_SILHOUETTE = [
    "  .-------------------------------.  ",
    "  |  kaal@nirvana :: tty0         |  ",
    "  |  $ nmap -sC -sV 10.10.14.8    |  ",
    "  |  PORT 22/ssh    OPEN          |  ",
    "  |  PORT 443/tls   OPEN          |  ",
    "  |  [status] listening...        |  ",
    "  '--------------. .--------------'  ",
    "               __| |__               ",
    "          .---'-------'---.          ",
    "          '---------------'          ",
  ];

  // Fibonacci sphere points for the right-side 3D ASCII cyber-node
  const SPHERE_N = 68;
  const spherePts = Array.from({ length: SPHERE_N }, (_, i) => {
    const phi = Math.acos(1 - (2 * (i + 0.5)) / SPHERE_N);
    const theta = Math.PI * (1 + Math.sqrt(5)) * i;
    return {
      x: Math.sin(phi) * Math.cos(theta),
      y: Math.sin(phi) * Math.sin(theta),
      z: Math.cos(phi),
      ch: GLYPH_POOL[i % GLYPH_POOL.length],
    };
  });

  const pointer = { x: 0, y: 0, active: false, tx: 0.5, ty: 0.5 };
  const smooth = { nx: 0.5, ny: 0.5, rx: 0, ry: 0 };
  const pings = [];

  function themeColors() {
    const cs = getComputedStyle(document.body);
    return {
      ink: cs.getPropertyValue("--ink").trim() || "#ebe6db",
      dim: cs.getPropertyValue("--dim").trim() || "#6d6b66",
      accent: cs.getPropertyValue("--accent").trim() || "#e7c58a",
    };
  }

  function stageSize() {
    const p = canvas.parentElement;
    return {
      w: p ? p.clientWidth : window.innerWidth,
      h: p ? p.clientHeight : window.innerHeight,
    };
  }

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const { w, h } = stageSize();
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  window.addEventListener(
    "pointermove",
    (e) => {
      const { w, h } = stageSize();
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.tx = Math.max(0, Math.min(1, e.clientX / Math.max(1, w)));
      pointer.ty = Math.max(0, Math.min(1, e.clientY / Math.max(1, h)));
      pointer.active = true;
    },
    { passive: true },
  );

  window.addEventListener(
    "pointerdown",
    (e) => {
      if (e.target.closest("a, button")) return;
      pings.push({ x: e.clientX, y: e.clientY, born: performance.now() });
      if (pings.length > 4) pings.shift();
    },
    { passive: true },
  );

  function drawReticle(cx, cy, r, color, alpha) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.globalAlpha = alpha;
    ctx.lineWidth = 0.75;
    ctx.strokeRect(Math.round(cx - r) + 0.5, Math.round(cy - r) + 0.5, Math.round(r * 2), Math.round(r * 2));
    ctx.restore();
  }

  function drawDashedLeader(x1, y1, x2, y2, color, alpha) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.globalAlpha = alpha;
    ctx.lineWidth = 0.75;
    ctx.setLineDash([2, 3]);
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.restore();
  }

  function drawLabelBlock(lines, x, y, color, dim, alpha) {
    ctx.save();
    lines.forEach((line, k) => {
      ctx.globalAlpha = (k === 0 ? 0.84 : 0.52) * alpha;
      ctx.fillStyle = k === 0 ? color : dim;
      ctx.fillText(line, Math.round(x), Math.round(y) + k * 9.5);
    });
    ctx.restore();
  }

  function draw(now) {
    const { w, h } = stageSize();
    ctx.clearRect(0, 0, w, h);

    if (w < 820 || h < 420) {
      if (!reduced.matches) requestAnimationFrame(draw);
      return;
    }

    // Idle gentle orbit if pointer hasn't moved yet
    const targetNx = pointer.active ? pointer.tx : 0.5 + Math.cos(now * 0.0005) * 0.18;
    const targetNy = pointer.active ? pointer.ty : 0.5 + Math.sin(now * 0.0007) * 0.14;
    smooth.nx += (targetNx - smooth.nx) * 0.09;
    smooth.ny += (targetNy - smooth.ny) * 0.09;

    const c = themeColors();
    ctx.save();
    ctx.font = '8px "Plex Mono", ui-monospace, monospace';
    ctx.textBaseline = "alphabetic";

    // ================= LEFT COMPANION: ASCII PC NODE =================
    const pcOriginX = 28 + (smooth.nx - 0.5) * 14;
    const pcOriginY = Math.round(h * 0.42) - 46 + (smooth.ny - 0.5) * 14;

    PC_SILHOUETTE.forEach((row, r) => {
      for (let col = 0; col < row.length; col++) {
        const ch = row[col];
        if (ch === " ") continue;
        const gx = pcOriginX + col * 4.9;
        const gy = pcOriginY + r * 9.5;
        const dist = pointer.active ? Math.hypot(pointer.x - gx, pointer.y - gy) : 999;
        const boost = dist < 90 ? (1 - dist / 90) * 0.45 : 0;
        const isScreenText = r >= 1 && r <= 5 && col >= 4 && col <= 32;
        ctx.globalAlpha = (isScreenText ? 0.62 : 0.34) + boost;
        ctx.fillStyle = boost > 0.2 ? c.accent : isScreenText ? c.ink : c.dim;
        ctx.fillText(ch, gx, gy);
      }
    });

    // Interactive cursor reticle inside the ASCII PC screen tracking pointer
    const scrX = pcOriginX + 26 + smooth.nx * 110;
    const scrY = pcOriginY + 18 + smooth.ny * 32;
    drawReticle(scrX, scrY, 6, c.ink, 0.72);
    drawDashedLeader(scrX + 6, scrY, pcOriginX + 186, pcOriginY + 6, c.ink, 0.25);

    const pcHover = pointer.active && Math.hypot(pointer.x - (pcOriginX + 90), pointer.y - (pcOriginY + 42)) < 110;
    drawLabelBlock(
      [
        `['pc:node'] ${smooth.nx.toFixed(7)}`,
        `${smooth.ny.toFixed(7)}`,
        `tty:pts/0  ${pcHover ? "ACTIVE" : "LISTEN"}`,
        "kaal@nirvana",
      ],
      pcOriginX + 188,
      pcOriginY + 6,
      c.ink,
      c.dim,
      1,
    );

    // ================= RIGHT COMPANION: 3D ASCII CYBER-SPHERE =================
    const sphCx = w - 165 + (smooth.nx - 0.5) * 14;
    const sphCy = Math.round(h * 0.46) + (smooth.ny - 0.5) * 14;
    const sphR = 46;

    const rotY = now * 0.00055 + (smooth.nx - 0.5) * 1.6;
    const rotX = 0.35 + (smooth.ny - 0.5) * 1.1;
    const cosY = Math.cos(rotY);
    const sinY = Math.sin(rotY);
    const cosX = Math.cos(rotX);
    const sinX = Math.sin(rotX);

    let bestPt = null;
    let bestScore = Infinity;
    const projected = [];

    for (const pt of spherePts) {
      // Rotate around Y then X
      const x1 = pt.x * cosY - pt.z * sinY;
      const z1 = pt.x * sinY + pt.z * cosY;
      const y2 = pt.y * cosX - z1 * sinX;
      const z2 = pt.y * sinX + z1 * cosX;
      const sx = sphCx + x1 * sphR;
      const sy = sphCy + y2 * sphR;
      projected.push({ sx, sy, z: z2, ch: pt.ch });

      if (z2 > 0) {
        const d = pointer.active ? Math.hypot(pointer.x - sx, pointer.y - sy) : Math.hypot(x1 - 0.2, y2 + 0.1) * 40;
        if (d < bestScore) {
          bestScore = d;
          bestPt = { sx, sy, z: z2 };
        }
      }
    }

    projected.sort((a, b) => a.z - b.z);
    for (const p of projected) {
      const depth = (p.z + 1) * 0.5;
      const near = pointer.active ? Math.max(0, 1 - Math.hypot(pointer.x - p.sx, pointer.y - p.sy) / 90) : 0;
      ctx.globalAlpha = 0.14 + depth * 0.56 + near * 0.25;
      ctx.fillStyle = near > 0.35 ? c.accent : depth > 0.6 ? c.ink : c.dim;
      ctx.fillText(p.ch, p.sx, p.sy);
    }

    if (bestPt) {
      drawReticle(bestPt.sx, bestPt.sy, 6.5, c.ink, 0.72);
      const lx = sphCx - 54;
      const ly = sphCy - sphR - 34;
      drawDashedLeader(bestPt.sx, bestPt.sy - 6, lx + 42, ly + 30, c.ink, 0.25);
      drawLabelBlock(
        [
          `['net:node'] ${(bestPt.sx / w).toFixed(7)}`,
          `${(bestPt.sy / h).toFixed(7)}`,
          `tls1.3  ${(bestPt.z * 0.99).toFixed(7)}`,
          "None",
        ],
        lx,
        ly,
        c.ink,
        c.dim,
        1,
      );
    }

    // ================= CLICK PING RIPPLE =================
    for (let i = pings.length - 1; i >= 0; i--) {
      const p = pings[i];
      const age = (now - p.born) / 900;
      if (age >= 1) {
        pings.splice(i, 1);
        continue;
      }
      const r = 6 + age * 46;
      const alpha = (1 - age) * 0.65;
      drawReticle(p.x, p.y, r, c.accent, alpha);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = c.ink;
      ctx.fillText(`['ping'] ${(p.x / w).toFixed(4)},${(p.y / h).toFixed(4)}`, p.x + r + 6, p.y + 3);
    }

    ctx.restore();
    if (!reduced.matches) requestAnimationFrame(draw);
  }

  resize();
  window.addEventListener("resize", resize);
  requestAnimationFrame(draw);
}
