// Interactive top-to-bottom "My Machine -> Firewall -> Target PC" ASCII scan strictly in the side margins.
const canvas = document.querySelector(".hack-hud");
if (canvas) {
  const ctx = canvas.getContext("2d");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");

  const SRC_PC = [
    "  .-----------------------.  ",
    "  | kaal@nirvana :: src   |  ",
    "  | $ nmap -sS 10.10.14.8 |  ",
    "  '---------. .-----------'  ",
    "          __| |__            ",
    "     .---'-------'---.       ",
  ];

  const DST_PC = [
    "  .-----------------------.  ",
    "  | target :: 10.10.14.8  |  ",
    "  | 22/ssh   [OPEN]       |  ",
    "  | 443/tls  [OPEN]       |  ",
    "  | 445/smb  [FILTERED]   |  ",
    "  '---------. .-----------'  ",
    "          __| |__            ",
    "     .---'-------'---.       ",
  ];

  const GLYPH_POOL = "sudonmapsshtcpip01x7fkaalnirvana.:+*#%@";
  const SPHERE_N = 72;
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

  const PROBES = [
    { port: "22/ssh", allow: true },
    { port: "80/http", allow: true },
    { port: "443/tls", allow: true },
    { port: "445/smb", allow: false },
    { port: "3306/sql", allow: false },
  ];

  const EXPLOITS = ["SQLi", "RCE", "SSRF", "JWT", "LFI", "XSS"];

  const pointer = { x: 0, y: 0, active: false, tx: 0.5, ty: 0.45 };
  const smooth = { nx: 0.5, ny: 0.45 };
  const packets = [];
  const sparks = [];
  const popups = [];
  let lastSpawn = 0;
  let probeIdx = 0;
  let flags = 0;
  let streak = 0;
  let targetFlash = 0;
  let revealed = false;

  function themeColors() {
    const cs = getComputedStyle(document.body);
    return {
      ink: cs.getPropertyValue("--ink").trim() || "#ebe6db",
      dim: cs.getPropertyValue("--dim").trim() || "#6d6b66",
      accent: cs.getPropertyValue("--accent").trim() || "#e7c58a",
      kw: cs.getPropertyValue("--kw").trim() || "#7fd1a0",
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

  function spawnPacket(aimOffset = 0, isPlayer = false) {
    const p = PROBES[probeIdx % PROBES.length];
    const ex = EXPLOITS[probeIdx % EXPLOITS.length];
    probeIdx++;
    packets.push({
      port: isPlayer ? ex : p.port,
      allow: p.allow,
      isPlayer,
      progress: 0,
      speed: isPlayer ? 0.017 : 0.009,
      offsetX: Math.max(-54, Math.min(54, aimOffset)),
      state: "fly",
    });
    if (packets.length > 14) packets.shift();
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
      if (!revealed) {
        revealed = true;
        canvas.classList.add("is-on");
        requestAnimationFrame(draw);
      }
      const offset = (smooth.nx - 0.5) * 108;
      spawnPacket(offset, true);
    },
    { passive: true },
  );

  window.addEventListener("keydown", (e) => {
    if (e.code === "Space" && !e.target.closest("input, textarea, a, button")) {
      const offset = (smooth.nx - 0.5) * 108;
      spawnPacket(offset, true);
    }
  });

  function drawReticle(cx, cy, r, color, alpha) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.globalAlpha = alpha;
    ctx.lineWidth = 0.75;
    ctx.strokeRect(Math.round(cx - r) + 0.5, Math.round(cy - r) + 0.5, Math.round(r * 2), Math.round(r * 2));
    ctx.restore();
  }

  function drawDashed(x1, y1, x2, y2, color, alpha) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.globalAlpha = alpha;
    ctx.lineWidth = 0.75;
    ctx.setLineDash([2, 4]);
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.restore();
  }

  function drawLabelBlock(lines, x, y, color, dim) {
    ctx.save();
    lines.forEach((line, k) => {
      ctx.globalAlpha = k === 0 ? 0.84 : 0.5;
      ctx.fillStyle = k === 0 ? color : dim;
      ctx.fillText(line, Math.round(x), Math.round(y) + k * 9.5);
    });
    ctx.restore();
  }

  function drawPc(lines, x, y, c, highlightOpen = false) {
    lines.forEach((row, r) => {
      for (let col = 0; col < row.length; col++) {
        const ch = row[col];
        if (ch === " ") continue;
        const gx = x + col * 4.8;
        const gy = y + r * 9.5;
        const isScreen = r >= 1 && r <= lines.length - 4 && col >= 4 && col <= 24;
        ctx.globalAlpha = isScreen ? 0.74 : 0.36;
        ctx.fillStyle = isScreen ? (highlightOpen && row.includes("OPEN") ? c.kw : c.ink) : c.dim;
        ctx.fillText(ch, gx, gy);
      }
    });
  }

  function draw(now) {
    if (!revealed) return;
    const { w, h } = stageSize();
    ctx.clearRect(0, 0, w, h);

    if (w < 840 || h < 460) {
      if (!reduced.matches) requestAnimationFrame(draw);
      return;
    }

    const targetNx = pointer.active ? pointer.tx : 0.5 + Math.sin(now * 0.0008) * 0.15;
    const targetNy = pointer.active ? pointer.ty : 0.5;
    smooth.nx += (targetNx - smooth.nx) * 0.1;
    smooth.ny += (targetNy - smooth.ny) * 0.1;

    if (now - lastSpawn > 1150) {
      lastSpawn = now;
      spawnPacket((smooth.nx - 0.5) * 40, false);
    }

    const c = themeColors();
    ctx.save();
    ctx.font = '8px "Plex Mono", ui-monospace, monospace';
    ctx.textBaseline = "alphabetic";

    // ================= LEFT SIDE: MINI-CTF (PC -> SLIDING FIREWALL -> TARGET) =================
    const lx = 26;
    const topY = 82;
    const botY = h - 148;
    const fwY = Math.round((topY + 64 + botY) * 0.5);
    const laneX = lx + 78;
    const aimOffset = (smooth.nx - 0.5) * 108;
    const aimX = laneX + aimOffset;

    // Top: Your Machine
    drawPc(SRC_PC, lx, topY, c, false);
    drawReticle(aimX, topY + 58, 4.5, c.accent, 0.78);
    drawLabelBlock(
      [`['src:kaal'] 10.10.14.2`, `aim:${aimOffset.toFixed(1)}px`, `click/space: fire`],
      lx + 148,
      topY + 12,
      c.ink,
      c.dim,
    );

    // Middle: Firewall with a sliding CTF bypass gap!
    const fwStart = lx + 12;
    const fwEnd = lx + 150;
    const gapX = laneX + Math.sin(now * 0.0017) * 44;
    const gapHalf = 15;

    for (let x = fwStart; x <= fwEnd; x += 6) {
      if (Math.abs(x - gapX) < gapHalf) {
        ctx.globalAlpha = 0.28;
        ctx.fillStyle = c.kw;
        ctx.fillText("·", x, fwY);
        continue;
      }
      const pulse = Math.sin(now * 0.005 + x * 0.08) * 0.5 + 0.5;
      const near = Math.abs(x - aimX) < 12 ? 0.45 : 0;
      ctx.globalAlpha = 0.24 + pulse * 0.18 + near;
      ctx.fillStyle = near > 0 ? c.accent : c.ink;
      ctx.fillText(pulse > 0.5 ? "▓" : "▒", x, fwY);
      ctx.fillText("─", x, fwY + 7);
    }
    ctx.globalAlpha = 0.8;
    ctx.fillStyle = c.accent;
    ctx.fillText(`['fw:waf'] hit the gap!`, lx + 156, fwY + 3);

    // Aiming dashed guide line
    drawDashed(aimX, topY + 62, aimX, botY - 4, c.ink, 0.16);

    // Bottom: Target PC (flashes on flag capture)
    const flashed = now - targetFlash < 650;
    drawPc(DST_PC, lx, botY, c, true);
    if (flashed) drawReticle(laneX, botY + 28, 36, c.kw, 0.75);
    drawLabelBlock(
      [
        `['ctf:target'] flags:${flags}  streak:${streak}`,
        flashed ? `NIRVANA{pwned_10_10_14_8}` : `open:22,80,443`,
      ],
      lx + 148,
      botY + 16,
      flashed ? c.kw : c.ink,
      c.dim,
    );

    // Packets & player CTF payloads traveling top-to-bottom
    const startPy = topY + 58;
    const endPy = botY - 4;
    const fwRatio = (fwY - startPy) / Math.max(1, endPy - startPy);

    for (let i = packets.length - 1; i >= 0; i--) {
      const p = packets[i];
      p.progress += p.speed;

      if (p.state === "fly" && p.progress >= fwRatio) {
        const px = laneX + p.offsetX;
        const hitGap = Math.abs(px - gapX) <= gapHalf + 4;
        if (p.isPlayer ? hitGap : hitGap || p.allow) {
          p.state = "pass";
          sparks.push({ x: px, y: fwY, born: now, allow: true });
        } else {
          p.state = "drop";
          if (p.isPlayer) streak = 0;
          sparks.push({ x: px, y: fwY, born: now, allow: false });
        }
      }

      if (p.state === "drop") {
        const backP = fwRatio - (p.progress - fwRatio) * 0.55;
        const py = startPy + backP * (endPy - startPy);
        const px = laneX + p.offsetX + (p.progress - fwRatio) * 45;
        const alpha = Math.max(0, 1 - (p.progress - fwRatio) * 4.5);
        if (alpha <= 0.02) {
          packets.splice(i, 1);
          continue;
        }
        drawReticle(px, py, 4, c.accent, alpha * 0.85);
        ctx.globalAlpha = alpha * 0.8;
        ctx.fillStyle = c.accent;
        ctx.fillText(p.isPlayer ? `WAF_DROP ${p.port}` : `DROP ${p.port}`, px + 7, py + 3);
      } else {
        if (p.progress >= 1) {
          if (p.isPlayer) {
            flags++;
            streak++;
            targetFlash = now;
            popups.push({ x: laneX + p.offsetX, y: endPy - 12, born: now, text: `+1 FLAG (${p.port})` });
          }
          packets.splice(i, 1);
          continue;
        }
        const px = laneX + p.offsetX;
        const py = startPy + p.progress * (endPy - startPy);
        const col = p.state === "pass" ? c.kw : p.isPlayer ? c.accent : c.ink;
        drawReticle(px, py, p.isPlayer ? 5 : 4, col, 0.88);
        ctx.globalAlpha = 0.8;
        ctx.fillStyle = col;
        ctx.fillText(p.state === "pass" ? `BYPASS ${p.port}` : p.isPlayer ? `PWN ${p.port}` : `SYN ${p.port}`, px + 8, py + 3);
      }
    }

    for (let i = popups.length - 1; i >= 0; i--) {
      const pop = popups[i];
      const age = (now - pop.born) / 1100;
      if (age >= 1) {
        popups.splice(i, 1);
        continue;
      }
      ctx.globalAlpha = (1 - age) * 0.92;
      ctx.fillStyle = c.kw;
      ctx.fillText(pop.text, pop.x + 8, pop.y - age * 22);
    }

    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      const age = (now - s.born) / 650;
      if (age >= 1) {
        sparks.splice(i, 1);
        continue;
      }
      drawReticle(s.x, s.y, 4 + age * 12, s.allow ? c.kw : c.accent, (1 - age) * 0.8);
    }

    // ================= RIGHT SIDE: 3D ASCII CYBER-SPHERE + ORBITAL + CIPHER HELIX =================
    const sphCx = w - 122 + (smooth.nx - 0.5) * 14;
    const sphCy = Math.round(h * 0.30) + (smooth.ny - 0.5) * 14;
    const sphR = 46;

    // Outer dashed orbital ring
    ctx.save();
    ctx.strokeStyle = c.dim;
    ctx.globalAlpha = 0.24;
    ctx.lineWidth = 0.75;
    ctx.setLineDash([2, 5]);
    ctx.beginPath();
    ctx.ellipse(sphCx, sphCy, sphR + 14, (sphR + 14) * 0.52, -0.35 + (smooth.nx - 0.5) * 0.4, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    const rotY = now * 0.0006 + (smooth.nx - 0.5) * 1.6;
    const rotX = 0.35 + (smooth.ny - 0.5) * 1.1;
    const cosY = Math.cos(rotY);
    const sinY = Math.sin(rotY);
    const cosX = Math.cos(rotX);
    const sinX = Math.sin(rotX);

    let bestPt = null;
    let bestScore = Infinity;
    const projected = [];

    for (const pt of spherePts) {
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
      ctx.globalAlpha = 0.14 + depth * 0.58 + near * 0.25;
      ctx.fillStyle = near > 0.35 ? c.accent : depth > 0.6 ? c.ink : c.dim;
      ctx.fillText(p.ch, p.sx, p.sy);
    }

    if (bestPt) {
      drawReticle(bestPt.sx, bestPt.sy, 6.5, c.ink, 0.74);
      const lxR = sphCx - 128;
      const lyR = sphCy - sphR - 22;
      drawDashed(bestPt.sx - 6, bestPt.sy - 4, lxR + 94, lyR + 22, c.ink, 0.25);
      drawLabelBlock(
        [
          `['net:sphere'] ${(bestPt.sx / w).toFixed(7)}`,
          `${(bestPt.sy / h).toFixed(7)}`,
          `orbit:${(bestPt.z * 0.99).toFixed(7)}`,
          "None",
        ],
        lxR,
        lyR,
        c.ink,
        c.dim,
      );
    }

    // Unique Bottom-Right: Rotating 3D ASCII Cipher Helix
    const helCx = w - 122;
    const helTop = Math.round(h * 0.55);
    const helRows = 12;
    const hotRow = Math.floor(now / 500) % helRows;

    for (let r = 0; r < helRows; r++) {
      const y = helTop + r * 11;
      const phase = now * 0.0022 + r * 0.55 + (smooth.ny - 0.5) * 2.2;
      const s1 = Math.sin(phase);
      const s2 = Math.sin(phase + Math.PI);
      const x1 = helCx + s1 * 34;
      const x2 = helCx + s2 * 34;
      const z1 = Math.cos(phase);
      const isHot = r === hotRow;

      // Connecting rung
      ctx.globalAlpha = isHot ? 0.45 : 0.14;
      ctx.strokeStyle = isHot ? c.accent : c.dim;
      ctx.lineWidth = 0.75;
      ctx.beginPath();
      ctx.moveTo(x1, y - 3);
      ctx.lineTo(x2, y - 3);
      ctx.stroke();

      const c1 = GLYPH_POOL[(r * 3 + 1) % GLYPH_POOL.length];
      const c2 = GLYPH_POOL[(r * 5 + 7) % GLYPH_POOL.length];
      ctx.globalAlpha = 0.28 + (z1 + 1) * 0.32;
      ctx.fillStyle = z1 > 0 ? c.ink : c.dim;
      ctx.fillText(c1, x1 - 2, y);

      ctx.globalAlpha = 0.28 + (-z1 + 1) * 0.32;
      ctx.fillStyle = z1 <= 0 ? c.accent : c.dim;
      ctx.fillText(c2, x2 - 2, y);

      if (isHot) {
        drawReticle(x1, y - 3, 5.5, c.ink, 0.72);
        drawDashed(x1 - 6, y - 3, helCx - 126, y - 3, c.ink, 0.22);
        drawLabelBlock(
          [`['cipher:dna'] 0x${((r * 29 + Math.floor(now / 600)) & 0xff).toString(16).padStart(2, "0")}`, `entropy:${(0.84 + s1 * 0.12).toFixed(7)}`],
          helCx - 128,
          y - 12,
          c.ink,
          c.dim,
        );
      }
    }

    ctx.restore();
    if (!reduced.matches) requestAnimationFrame(draw);
  }

  resize();
  window.addEventListener("resize", resize);
}
