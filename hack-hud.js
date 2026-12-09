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

  const PROBES = [
    { port: "22/ssh", allow: true },
    { port: "80/http", allow: true },
    { port: "443/tls", allow: true },
    { port: "445/smb", allow: false },
    { port: "3306/sql", allow: false },
  ];

  const pointer = { x: 0, y: 0, active: false, tx: 0.5, ty: 0.5 };
  const smooth = { nx: 0.5, ny: 0.5 };
  const packets = [];
  const sparks = [];
  let lastSpawn = 0;
  let probeIdx = 0;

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

  function spawnPacket(aimOffset = 0, burst = false) {
    const p = PROBES[probeIdx % PROBES.length];
    probeIdx++;
    packets.push({
      port: p.port,
      allow: p.allow,
      progress: 0,
      speed: burst ? 0.015 : 0.009,
      offsetX: aimOffset + (Math.random() - 0.5) * (burst ? 44 : 26),
      state: "fly",
    });
    if (packets.length > 10) packets.shift();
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
      const offset = (smooth.nx - 0.5) * 40;
      spawnPacket(offset, true);
      spawnPacket(offset + 14, true);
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

    // ================= LEFT SIDE: TOP-TO-BOTTOM SCAN (PC -> FIREWALL -> TARGET) =================
    const lx = 26;
    const topY = 82;
    const botY = h - 148;
    const fwY = Math.round((topY + 64 + botY) * 0.5);
    const laneX = lx + 68;

    // Top: Your Machine
    drawPc(SRC_PC, lx, topY, c, false);
    drawLabelBlock([`['src:kaal'] 10.10.14.2`, `tx:SYN_SCAN`], lx + 144, topY + 12, c.ink, c.dim);

    // Middle: Firewall barrier across left side
    const fwStart = lx + 4;
    const fwEnd = lx + 160;
    for (let x = fwStart; x <= fwEnd; x += 6) {
      const pulse = Math.sin(now * 0.005 + x * 0.08) * 0.5 + 0.5;
      const near = Math.abs(x - (laneX + (smooth.nx - 0.5) * 40)) < 20 ? 0.5 : 0;
      ctx.globalAlpha = 0.22 + pulse * 0.18 + near;
      ctx.fillStyle = near > 0 ? c.accent : c.ink;
      ctx.fillText(pulse > 0.5 ? "▓" : "▒", x, fwY);
      ctx.fillText("─", x, fwY + 7);
    }
    ctx.globalAlpha = 0.78;
    ctx.fillStyle = c.accent;
    ctx.fillText("['fw:rules'] DROP 445,3306", lx + 166, fwY + 3);

    // Subtle vertical lane line from Top PC -> Firewall -> Bottom PC
    drawDashed(laneX, topY + 58, laneX, botY - 4, c.ink, 0.16);

    // Bottom: Target PC
    drawPc(DST_PC, lx, botY, c, true);
    drawLabelBlock([`['dst:target'] 10.10.14.8`, `open:22,80,443`], lx + 144, botY + 16, c.ink, c.dim);

    // Packets traveling strictly top-to-bottom on the left side
    const startPy = topY + 58;
    const endPy = botY - 4;
    const fwRatio = (fwY - startPy) / Math.max(1, endPy - startPy);

    for (let i = packets.length - 1; i >= 0; i--) {
      const p = packets[i];
      p.progress += p.speed;

      if (p.state === "fly" && p.progress >= fwRatio) {
        p.state = p.allow ? "pass" : "drop";
        sparks.push({ x: laneX + p.offsetX, y: fwY, born: now, allow: p.allow });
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
        ctx.globalAlpha = alpha * 0.78;
        ctx.fillStyle = c.accent;
        ctx.fillText(`DROP ${p.port}`, px + 7, py + 3);
      } else {
        if (p.progress >= 1) {
          packets.splice(i, 1);
          continue;
        }
        const px = laneX + p.offsetX;
        const py = startPy + p.progress * (endPy - startPy);
        const col = p.state === "pass" ? c.kw : c.ink;
        drawReticle(px, py, 4, col, 0.85);
        ctx.globalAlpha = 0.75;
        ctx.fillStyle = col;
        ctx.fillText(p.state === "pass" ? `ALLOW ${p.port}` : `SYN ${p.port}`, px + 7, py + 3);
      }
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

    // ================= RIGHT SIDE: TOP-TO-BOTTOM VERTICAL FIREWALL MONITOR =================
    const rx = w - 210;
    const fwWallX = w - 236;
    const aimY = smooth.ny * h;

    // Top-to-bottom vertical ASCII firewall column on right side
    for (let y = 24; y <= h - 24; y += 10) {
      const distAim = Math.abs(y - aimY);
      const near = distAim < 44 ? 1 - distAim / 44 : 0;
      const pulse = Math.sin(now * 0.004 + y * 0.07) * 0.5 + 0.5;
      const ch = near > 0.45 ? "▓" : pulse > 0.55 ? "▒" : "│";
      ctx.globalAlpha = 0.16 + pulse * 0.15 + near * 0.55;
      ctx.fillStyle = near > 0.45 ? c.accent : c.ink;
      ctx.fillText(ch, fwWallX, y);
      ctx.fillText("│", fwWallX + 7, y);
    }

    // Tracking reticle on right firewall following cursor Y
    const clampedAimY = Math.max(40, Math.min(h - 44, aimY));
    drawReticle(fwWallX + 3, clampedAimY, 6, c.ink, 0.72);
    drawDashed(fwWallX + 9, clampedAimY, rx, clampedAimY, c.ink, 0.24);

    drawLabelBlock(
      [
        `['fw:inspect'] ${(clampedAimY / h).toFixed(7)}`,
        `allow: 22,80,443`,
        `drop:  445,3306`,
        `state: ACTIVE`,
      ],
      rx + 4,
      Math.max(36, Math.min(h - 96, clampedAimY - 12)),
      c.ink,
      c.dim,
    );

    ctx.restore();
    if (!reduced.matches) requestAnimationFrame(draw);
  }

  resize();
  window.addEventListener("resize", resize);
  requestAnimationFrame(draw);
}
