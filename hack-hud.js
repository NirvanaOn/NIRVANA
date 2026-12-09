// Subtle hacking & PC telemetry ambient HUD overlay on both empty side margins.
const canvas = document.querySelector(".hack-hud");
if (canvas) {
  const ctx = canvas.getContext("2d");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");

  const PACKETS = [
    "TCP 10.10.14.8:4444  SYN_ACK",
    "TLS 1.3 ECDHE-RSA    [OK]",
    "ETH0 RX 482KB/s  TX  91KB/s",
    "DNS A? nirvana.local 127.0.0.1",
    "SSH kaal@node-01     ed25519",
    "MEM 0x7ffd8a2c1000   R|X",
    "PORT 22/tcp  OPEN    OpenSSH",
    "PORT 443/tcp OPEN    tls1.3",
    "ARP 192.168.1.1      00:1a:2b",
    "PID 1337  /bin/zsh   pts/0",
    "SHA256 9f86d081884c  MATCH",
    "ICMP seq=42          1.84ms",
  ];

  const PORTS = [
    ["22/tcp", "ssh", "OPEN"],
    ["80/tcp", "http", "OPEN"],
    ["443/tcp", "https", "OPEN"],
    ["445/tcp", "smb", "FILT"],
    ["3306/tcp", "mysql", "OPEN"],
  ];

  const spark = Array.from({ length: 34 }, (_, i) => 0.25 + 0.45 * Math.abs(Math.sin(i * 0.45)));
  const logs = PACKETS.slice(0, 6);
  let logIdx = 6;
  let lastTick = 0;
  let cpu = 0.34;
  let mem = 0.58;
  let net = 0.42;
  let hexSeed = 0x4a7f;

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
    const bx = x + 30;
    const bw = w - 62;
    ctx.strokeStyle = dim;
    ctx.globalAlpha = 0.4;
    ctx.strokeRect(bx + 0.5, y - 6.5, bw, 6);
    ctx.globalAlpha = 0.78;
    ctx.fillStyle = color;
    ctx.fillRect(bx + 1.5, y - 5.5, Math.max(2, (bw - 2) * val), 4);
    ctx.globalAlpha = 0.78;
    ctx.fillStyle = dim;
    ctx.fillText(`${Math.round(val * 100)}%`, bx + bw + 6, y);
  }

  function draw(now) {
    const w = window.innerWidth;
    const h = window.innerHeight;
    ctx.clearRect(0, 0, w, h);

    if (w < 1040 || h < 540) {
      if (!reduced.matches) requestAnimationFrame(draw);
      return;
    }

    if (now - lastTick > 700) {
      lastTick = now;
      cpu = Math.max(0.12, Math.min(0.92, cpu + (Math.random() - 0.48) * 0.14));
      mem = Math.max(0.35, Math.min(0.84, mem + (Math.random() - 0.5) * 0.05));
      net = Math.max(0.08, Math.min(0.95, net + (Math.random() - 0.48) * 0.22));
      hexSeed = (hexSeed * 1664525 + 1013904223) >>> 0;
      spark.shift();
      spark.push(net);
      if (Math.random() < 0.6) {
        logs.shift();
        logs.push(PACKETS[logIdx % PACKETS.length]);
        logIdx++;
      }
    }

    const c = themeColors();
    ctx.save();
    ctx.font = '9px "Plex Mono", ui-monospace, monospace';
    ctx.textBaseline = "alphabetic";

    const midY = Math.round(h * 0.46);

    // ================= LEFT EMPTY SIDE =================
    const lx = 28;
    const lyTop = Math.max(96, midY - 120);

    // [pc:node] Mini PC + Telemetry + Sparkline
    ctx.globalAlpha = 0.65;
    ctx.fillStyle = c.accent;
    ctx.fillText("[pc:node]", lx, lyTop);
    ctx.fillStyle = c.dim;
    ctx.fillText("kaal@nirvana", lx + 60, lyTop);

    // Mini PC monitor icon
    ctx.globalAlpha = 0.35;
    ctx.strokeStyle = c.ink;
    ctx.lineWidth = 0.8;
    ctx.strokeRect(lx + 158.5, lyTop - 12.5, 40, 24);
    ctx.strokeRect(lx + 172.5, lyTop + 11.5, 12, 4);
    ctx.beginPath();
    ctx.moveTo(lx + 166, lyTop + 16);
    ctx.lineTo(lx + 190, lyTop + 16);
    ctx.stroke();

    ctx.globalAlpha = 0.72;
    ctx.fillStyle = c.kw;
    ctx.fillText(">_", lx + 163, lyTop - 1);
    if (Math.floor(now / 520) % 2 === 0) {
      ctx.fillRect(lx + 176, lyTop - 7, 5, 7);
    }

    drawMeter(lx, lyTop + 22, 152, "CPU", cpu, c.kw, c.dim);
    drawMeter(lx, lyTop + 34, 152, "MEM", mem, c.fn, c.dim);
    drawMeter(lx, lyTop + 46, 152, "NET", net, c.accent, c.dim);

    // Live waveform sparkline
    const sy = lyTop + 70;
    const sw = 198;
    const sh = 18;
    ctx.globalAlpha = 0.2;
    ctx.strokeStyle = c.dim;
    ctx.beginPath();
    ctx.moveTo(lx, sy);
    ctx.lineTo(lx + sw, sy);
    ctx.stroke();

    ctx.globalAlpha = 0.7;
    ctx.strokeStyle = c.kw;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    spark.forEach((v, idx) => {
      const px = lx + (idx / (spark.length - 1)) * sw;
      const py = sy - v * sh;
      if (idx === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.stroke();

    // [net:scan] Radar + Packet Stream (lower-left side)
    const lyBot = Math.min(h - 140, lyTop + 112);
    const radX = lx + 18;
    const radY = lyBot + 24;
    const radR = 16;

    ctx.globalAlpha = 0.32;
    ctx.strokeStyle = c.dim;
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.arc(radX, radY, radR, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(radX, radY, radR * 0.5, 0, Math.PI * 2);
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

    const blipA = 1.1;
    const diff = ((angle - blipA + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
    ctx.globalAlpha = Math.max(0.15, 1 - Math.abs(diff) / 1.8) * 0.85;
    ctx.fillStyle = c.accent;
    ctx.beginPath();
    ctx.arc(radX + Math.cos(blipA) * 9, radY + Math.sin(blipA) * 9, 2, 0, Math.PI * 2);
    ctx.fill();

    const ptx = lx + 44;
    ctx.globalAlpha = 0.7;
    ctx.fillStyle = c.accent;
    ctx.fillText("[net:scan]", ptx, lyBot + 2);
    ctx.fillStyle = c.dim;
    ctx.fillText("0x7fff5a10", ptx + 66, lyBot + 2);

    logs.forEach((line, idx) => {
      ctx.globalAlpha = 0.25 + (idx / logs.length) * 0.52;
      ctx.fillStyle = idx === logs.length - 1 ? c.ink : c.dim;
      ctx.fillText(line, ptx, lyBot + 16 + idx * 12);
    });

    // ================= RIGHT EMPTY SIDE =================
    const rx = w - 236;
    const ryTop = Math.max(96, midY - 120);

    // [sys:hex] Live Memory Dump Matrix
    ctx.globalAlpha = 0.65;
    ctx.fillStyle = c.accent;
    ctx.fillText("[sys:hex]", rx, ryTop);
    ctx.fillStyle = c.dim;
    ctx.fillText("tty0 · x86_64", rx + 62, ryTop);

    for (let r = 0; r < 5; r++) {
      const addr = (0x7ffd1000 + r * 16).toString(16);
      let rowHex = "";
      for (let b = 0; b < 6; b++) {
        const v = ((hexSeed >>> ((r * 5 + b) % 24)) ^ (r * 37 + b * 19)) & 0xff;
        rowHex += v.toString(16).padStart(2, "0") + " ";
      }
      ctx.globalAlpha = 0.35 + (r === Math.floor(now / 700) % 5 ? 0.42 : 0);
      ctx.fillStyle = c.fn;
      ctx.fillText(`0x${addr}`, rx, ryTop + 18 + r * 12);
      ctx.fillStyle = c.ink;
      ctx.fillText(rowHex.trim(), rx + 58, ryTop + 18 + r * 12);
    }

    // [probe:tcp] Port Scan & Signal Wave (lower-right side)
    const ryBot = Math.min(h - 140, ryTop + 112);
    ctx.globalAlpha = 0.68;
    ctx.fillStyle = c.accent;
    ctx.fillText("[probe:tcp]", rx, ryBot + 2);
    ctx.fillStyle = c.dim;
    ctx.fillText("10.10.14.8", rx + 72, ryBot + 2);

    const activePort = Math.floor(now / 900) % PORTS.length;
    PORTS.forEach(([port, svc, state], idx) => {
      const y = ryBot + 18 + idx * 12;
      const isActive = idx === activePort;
      ctx.globalAlpha = isActive ? 0.85 : 0.45;
      ctx.fillStyle = isActive ? c.ink : c.dim;
      ctx.fillText(port, rx, y);
      ctx.fillStyle = c.fn;
      ctx.fillText(svc, rx + 56, y);
      ctx.fillStyle = state === "OPEN" ? c.kw : c.accent;
      ctx.fillText(state, rx + 112, y);
    });

    // Animated signal bars on right of port table
    const waveX = rx + 150;
    const waveY = ryBot + 64;
    for (let b = 0; b < 8; b++) {
      const barH = 6 + Math.abs(Math.sin(now * 0.004 + b * 0.7)) * 34;
      ctx.globalAlpha = 0.25 + (barH / 40) * 0.55;
      ctx.fillStyle = b % 2 === 0 ? c.kw : c.fn;
      ctx.fillRect(waveX + b * 7, waveY - barH, 4, barH);
    }

    ctx.restore();
    if (!reduced.matches) requestAnimationFrame(draw);
  }

  resize();
  window.addEventListener("resize", resize);
  requestAnimationFrame(draw);
}
