// Subtle hacking & PC telemetry ambient HUD overlay for the homepage.
const canvas = document.querySelector(".hack-hud");
if (canvas) {
  const ctx = canvas.getContext("2d");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");

  const PACKETS = [
    "TCP 10.10.14.8:4444  SYN_ACK  ttl=64",
    "TLS 1.3 ECDHE-RSA    [HANDSHAKE_OK]",
    "ETH0 RX 482.4 KB/s   TX 91.2 KB/s",
    "DNS A? nirvana.local -> 127.0.0.1",
    "SSH kaal@node-01     ed25519_auth",
    "MEM 0x7ffd8a2c1000   PROT_EXEC|READ",
    "PORT 22/tcp  OPEN    OpenSSH 9.6p1",
    "PORT 443/tcp OPEN    nginx/tls1.3",
    "ARP 192.168.1.1      00:1a:2b:3c:4d",
    "PID 1337  /bin/zsh   fd=3  pts/0",
    "SHA256 9f86d081884c  VERIFIED",
    "ICMP seq=42          rtt=1.84 ms",
  ];

  const spark = Array.from({ length: 34 }, (_, i) => 0.25 + 0.45 * Math.abs(Math.sin(i * 0.45)));
  const logs = PACKETS.slice(0, 5);
  let logIdx = 5;
  let lastTick = 0;
  let cpu = 0.34;
  let mem = 0.58;
  let net = 0.42;

  function themeColors() {
    const cs = getComputedStyle(document.body);
    return {
      ink: cs.getPropertyValue("--ink").trim() || "#ebe6db",
      dim: cs.getPropertyValue("--dim").trim() || "#6d6b66",
      accent: cs.getPropertyValue("--accent").trim() || "#e7c58a",
      kw: cs.getPropertyValue("--kw").trim() || "#7fd1a0",
      fn: cs.getPropertyValue("--fn").trim() || "#8fd0ee",
    };
  }

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function drawMeter(x, y, w, label, val, color, dim) {
    ctx.fillStyle = dim;
    ctx.fillText(label, x, y);
    const bx = x + 32;
    const bw = w - 66;
    ctx.strokeStyle = dim;
    ctx.globalAlpha = 0.45;
    ctx.strokeRect(bx + 0.5, y - 6.5, bw, 6);
    ctx.globalAlpha = 0.8;
    ctx.fillStyle = color;
    ctx.fillRect(bx + 1.5, y - 5.5, Math.max(2, (bw - 2) * val), 4);
    ctx.globalAlpha = 0.85;
    ctx.fillStyle = dim;
    ctx.fillText(`${Math.round(val * 100)}%`, bx + bw + 6, y);
  }

  function draw(now) {
    const w = window.innerWidth;
    const h = window.innerHeight;
    ctx.clearRect(0, 0, w, h);

    if (w < 980 || h < 540) {
      if (!reduced.matches) requestAnimationFrame(draw);
      return;
    }

    if (now - lastTick > 750) {
      lastTick = now;
      cpu = Math.max(0.12, Math.min(0.92, cpu + (Math.random() - 0.48) * 0.14));
      mem = Math.max(0.35, Math.min(0.84, mem + (Math.random() - 0.5) * 0.05));
      net = Math.max(0.08, Math.min(0.95, net + (Math.random() - 0.48) * 0.22));
      spark.shift();
      spark.push(net);
      if (Math.random() < 0.55) {
        logs.shift();
        logs.push(PACKETS[logIdx % PACKETS.length]);
        logIdx++;
      }
    }

    const c = themeColors();
    ctx.save();
    ctx.font = '9px "Plex Mono", ui-monospace, monospace';
    ctx.textBaseline = "alphabetic";

    // 1. Top-Right: [sys:mon] PC Telemetry & Sparkline
    const rx = w - 236;
    const ry = 32;
    ctx.globalAlpha = 0.65;
    ctx.fillStyle = c.accent;
    ctx.fillText("[sys:mon]", rx, ry);
    ctx.fillStyle = c.dim;
    ctx.fillText("kaal@nirvana", rx + 62, ry);

    // Mini ASCII PC frame
    ctx.globalAlpha = 0.35;
    ctx.strokeStyle = c.ink;
    ctx.lineWidth = 0.8;
    ctx.strokeRect(rx + 168.5, ry - 12.5, 42, 26);
    ctx.strokeRect(rx + 183.5, ry + 13.5, 12, 4);
    ctx.beginPath();
    ctx.moveTo(rx + 177, ry + 18);
    ctx.lineTo(rx + 202, ry + 18);
    ctx.stroke();

    // Blinking prompt inside mini PC screen
    ctx.globalAlpha = 0.75;
    ctx.fillStyle = c.kw;
    ctx.fillText(">_", rx + 173, ry - 1);
    if (Math.floor(now / 520) % 2 === 0) {
      ctx.fillRect(rx + 186, ry - 7, 5, 7);
    }

    drawMeter(rx, ry + 20, 160, "CPU", cpu, c.kw, c.dim);
    drawMeter(rx, ry + 32, 160, "MEM", mem, c.fn, c.dim);
    drawMeter(rx, ry + 44, 160, "NET", net, c.accent, c.dim);

    // Live sparkline
    const sx = rx;
    const sy = ry + 66;
    const sw = 210;
    const sh = 18;
    ctx.globalAlpha = 0.22;
    ctx.strokeStyle = c.dim;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(sx + sw, sy);
    ctx.stroke();

    ctx.globalAlpha = 0.72;
    ctx.strokeStyle = c.kw;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    spark.forEach((v, idx) => {
      const px = sx + (idx / (spark.length - 1)) * sw;
      const py = sy - v * sh;
      if (idx === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.stroke();

    // 2. Bottom-Left: [net:scan] Radar + Packet Stream (well above footer note)
    const lx = 26;
    const ly = h - 132;
    const radX = lx + 20;
    const radY = ly + 22;
    const radR = 17;

    ctx.globalAlpha = 0.35;
    ctx.strokeStyle = c.dim;
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.arc(radX, radY, radR, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(radX, radY, radR * 0.52, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(radX - radR, radY);
    ctx.lineTo(radX + radR, radY);
    ctx.moveTo(radX, radY - radR);
    ctx.lineTo(radX, radY + radR);
    ctx.stroke();

    const angle = (now * 0.0022) % (Math.PI * 2);
    ctx.globalAlpha = 0.78;
    ctx.strokeStyle = c.kw;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(radX, radY);
    ctx.lineTo(radX + Math.cos(angle) * radR, radY + Math.sin(angle) * radR);
    ctx.stroke();

    // Radar blip
    const blipA = 1.1;
    const blipR = 10;
    const diff = ((angle - blipA + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
    const blipAlpha = Math.max(0.15, 1 - Math.abs(diff) / 1.8);
    ctx.globalAlpha = blipAlpha * 0.85;
    ctx.fillStyle = c.accent;
    ctx.beginPath();
    ctx.arc(radX + Math.cos(blipA) * blipR, radY + Math.sin(blipA) * blipR, 2, 0, Math.PI * 2);
    ctx.fill();

    // Packet log lines next to radar
    const tx = lx + 48;
    ctx.globalAlpha = 0.72;
    ctx.fillStyle = c.accent;
    ctx.fillText("[net:scan]", tx, ly + 2);
    ctx.fillStyle = c.dim;
    ctx.fillText("0x7fff5a10", tx + 68, ly + 2);

    logs.forEach((line, idx) => {
      ctx.globalAlpha = 0.25 + (idx / logs.length) * 0.55;
      ctx.fillStyle = idx === logs.length - 1 ? c.ink : c.dim;
      ctx.fillText(line, tx, ly + 16 + idx * 12);
    });

    ctx.restore();
    if (!reduced.matches) requestAnimationFrame(draw);
  }

  resize();
  window.addEventListener("resize", resize);
  requestAnimationFrame(draw);
}
