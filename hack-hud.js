// Interactive "Machine -> Top-to-Bottom Firewall -> Target PC" ASCII scan HUD matching glimpse.js's pupil design.
const canvas = document.querySelector(".hack-hud");
if (canvas) {
  const ctx = canvas.getContext("2d");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");

  const SRC_PC = [
    "  .---------------------------.  ",
    "  | kaal@nirvana :: scanner   |  ",
    "  | $ nmap -sS -Pn 10.10.14.8 |  ",
    "  | [tx] SYN probes active    |  ",
    "  '------------. .------------'  ",
    "             __| |__             ",
    "        .---'-------'---.        ",
    "        '---------------'        ",
  ];

  const DST_PC = [
    "  .---------------------------.  ",
    "  | target :: 10.10.14.8      |  ",
    "  | 22/ssh   [OPEN]           |  ",
    "  | 80/http  [OPEN]           |  ",
    "  | 443/tls  [OPEN]           |  ",
    "  | 445/smb  [FILTERED]       |  ",
    "  '------------. .------------'  ",
    "             __| |__             ",
    "        .---'-------'---.        ",
    "        '---------------'        ",
  ];

  const PROBES = [
    { port: "22/ssh", allow: true },
    { port: "80/http", allow: true },
    { port: "443/tls", allow: true },
    { port: "445/smb", allow: false },
    { port: "3306/sql", allow: false },
  ];

  const pointer = { x: 0, y: 0, active: false, tx: 0.5, ty: 0.45 };
  const smooth = { nx: 0.5, ny: 0.45 };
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

  function spawnPacket(aimY, w, h, burst = false) {
    const p = PROBES[probeIdx % PROBES.length];
    probeIdx++;
    const y0 = Math.round(h * 0.43) + (Math.random() - 0.5) * 16;
    const y1 = Math.max(48, Math.min(h - 60, aimY + (Math.random() - 0.5) * (burst ? 44 : 18)));
    packets.push({
      port: p.port,
      allow: p.allow,
      progress: 0,
      speed: burst ? 0.011 : 0.0075,
      y0,
      y1,
      state: "fly", // fly -> hit_fw -> pass / drop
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
      const { w, h } = stageSize();
      spawnPacket(e.clientY, w, h, true);
      spawnPacket(e.clientY - 18, w, h, true);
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

  function draw(now) {
    const { w, h } = stageSize();
    ctx.clearRect(0, 0, w, h);

    if (w < 840 || h < 420) {
      if (!reduced.matches) requestAnimationFrame(draw);
      return;
    }

    const targetNx = pointer.active ? pointer.tx : 0.5;
    const targetNy = pointer.active ? pointer.ty : 0.45 + Math.sin(now * 0.0009) * 0.15;
    smooth.nx += (targetNx - smooth.nx) * 0.1;
    smooth.ny += (targetNy - smooth.ny) * 0.1;

    const aimY = smooth.ny * h;
    if (now - lastSpawn > 1350) {
      lastSpawn = now;
      spawnPacket(aimY, w, h, false);
    }

    const c = themeColors();
    ctx.save();
    ctx.font = '8px "Plex Mono", ui-monospace, monospace';
    ctx.textBaseline = "alphabetic";

    // Positions: Left Scanner PC -> Top-to-Bottom Firewall -> Right Target PC
    const srcX = 24;
    const srcY = Math.round(h * 0.43) - 36;
    const fwX = w - 238; // Top-to-bottom vertical firewall in right margin before Target PC
    const dstX = w - 196;
    const dstY = Math.round(h * 0.43) - 44;

    // 1. Left: Your Scanning Machine (['src:kaal'])
    SRC_PC.forEach((row, r) => {
      for (let col = 0; col < row.length; col++) {
        const ch = row[col];
        if (ch === " ") continue;
        const gx = srcX + col * 4.8;
        const gy = srcY + r * 9.5;
        const isScreen = r >= 1 && r <= 3 && col >= 4 && col <= 29;
        ctx.globalAlpha = isScreen ? 0.72 : 0.36;
        ctx.fillStyle = isScreen ? c.ink : c.dim;
        ctx.fillText(ch, gx, gy);
      }
    });
    const txX = srcX + 150;
    const txY = srcY + 26;
    drawReticle(txX, txY, 5, c.accent, 0.75);
    drawLabelBlock(
      [`['src:kaal'] 10.10.14.2`, `aim_y:${smooth.ny.toFixed(7)}`, `tx:SYN_SCAN`, "pts/0"],
      srcX + 6,
      srcY + 88,
      c.ink,
      c.dim,
    );

    // 2. Right: Target PC (['dst:target'])
    DST_PC.forEach((row, r) => {
      for (let col = 0; col < row.length; col++) {
        const ch = row[col];
        if (ch === " ") continue;
        const gx = dstX + col * 4.8;
        const gy = dstY + r * 9.5;
        const isScreen = r >= 1 && r <= 5 && col >= 4 && col <= 29;
        ctx.globalAlpha = isScreen ? 0.68 : 0.34;
        ctx.fillStyle = isScreen ? (row.includes("OPEN") ? c.kw : c.ink) : c.dim;
        ctx.fillText(ch, gx, gy);
      }
    });
    drawLabelBlock(
      [`['dst:target'] 10.10.14.8`, `ports:22,80,443`, `fw_filtered:445`, "None"],
      dstX + 8,
      dstY + 106,
      c.ink,
      c.dim,
    );

    // 3. Top-to-Bottom Vertical ASCII Firewall (y = 20 .. h - 20 at fwX)
    const fwTop = 20;
    const fwBot = h - 20;
    for (let y = fwTop; y <= fwBot; y += 10) {
      const distAim = Math.abs(y - aimY);
      const near = distAim < 42 ? 1 - distAim / 42 : 0;
      const pulse = Math.sin(now * 0.004 + y * 0.06) * 0.5 + 0.5;
      const ch = near > 0.45 ? "▓" : pulse > 0.6 ? "▒" : "│";
      ctx.globalAlpha = 0.16 + pulse * 0.14 + near * 0.52;
      ctx.fillStyle = near > 0.45 ? c.accent : c.ink;
      ctx.fillText(ch, fwX, y);
      ctx.fillText("│", fwX + 7, y);
    }

    // Firewall header tag at top
    ctx.globalAlpha = 0.78;
    ctx.fillStyle = c.accent;
    ctx.fillText("['fw:wall']", fwX - 24, 14);

    // Aim reticle on firewall tracking pointer Y
    drawReticle(fwX + 3, aimY, 7, c.ink, 0.7);
    drawDashed(txX + 5, txY, fwX, aimY, c.ink, 0.14);

    // 4. Live Probe Packets flying from Left PC -> Firewall -> Right Target PC
    const fwRatio = (fwX - txX) / Math.max(1, dstX - txX);
    for (let i = packets.length - 1; i >= 0; i--) {
      const p = packets[i];
      p.progress += p.speed;

      if (p.state === "fly" && p.progress >= fwRatio) {
        if (p.allow) {
          p.state = "pass";
          sparks.push({ x: fwX + 3, y: p.y1, born: now, allow: true, port: p.port });
        } else {
          p.state = "drop";
          sparks.push({ x: fwX + 3, y: p.y1, born: now, allow: false, port: p.port });
        }
      }

      if (p.state === "drop") {
        // Deflect slightly backward & fade out
        const backP = fwRatio - (p.progress - fwRatio) * 0.45;
        const px = txX + backP * (dstX - txX);
        const py = p.y0 + backP * (p.y1 - p.y0) + (p.progress - fwRatio) * 140;
        const alpha = Math.max(0, 1 - (p.progress - fwRatio) * 5);
        if (alpha <= 0.02) {
          packets.splice(i, 1);
          continue;
        }
        drawReticle(px, py, 4, c.accent, alpha * 0.8);
        ctx.globalAlpha = alpha * 0.75;
        ctx.fillStyle = c.accent;
        ctx.fillText(`DROP ${p.port}`, px - 54, py - 6);
      } else {
        if (p.progress >= 1) {
          packets.splice(i, 1);
          continue;
        }
        const px = txX + p.progress * (dstX - txX);
        const py = p.y0 + p.progress * (p.y1 - p.y0);
        const col = p.state === "pass" ? c.kw : c.ink;
        drawReticle(px, py, 4, col, 0.85);
        ctx.globalAlpha = 0.72;
        ctx.fillStyle = col;
        ctx.fillText(p.state === "pass" ? `ALLOW ${p.port}` : `SYN ${p.port}`, px + 7, py + 3);
      }
    }

    // Firewall impact reticles
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      const age = (now - s.born) / 700;
      if (age >= 1) {
        sparks.splice(i, 1);
        continue;
      }
      const alpha = (1 - age) * 0.85;
      drawReticle(s.x, s.y, 5 + age * 14, s.allow ? c.kw : c.accent, alpha);
    }

    ctx.restore();
    if (!reduced.matches) requestAnimationFrame(draw);
  }

  resize();
  window.addEventListener("resize", resize);
  requestAnimationFrame(draw);
}
