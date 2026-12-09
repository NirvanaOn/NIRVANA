// Hacking & PC telemetry ambient HUD matching glimpse.js's ASCII dot-matrix & pupil tracking aesthetic.
const canvas = document.querySelector(".hack-hud");
if (canvas) {
  const ctx = canvas.getContext("2d");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");

  const PACKETS = [
    "TCP 10.10.14.8:4444  SYN_ACK",
    "TLS 1.3 ECDHE-RSA    [OK]",
    "SSH kaal@node-01     ed25519",
    "MEM 0x7ffd8a2c1000   R|X",
    "PORT 22/tcp  OPEN    OpenSSH",
    "PORT 443/tcp OPEN    tls1.3",
    "ARP 192.168.1.1      00:1a:2b",
    "PID 1337  /bin/zsh   pts/0",
    "SHA256 9f86d081884c  VERIFIED",
    "ICMP seq=42          1.84ms",
  ];

  const SCREEN_CMDS = [
    "$ nmap -sC -sV 10.10.14.8",
    "$ ssh -i id_ed25519 kaal@",
    "$ tcpdump -i eth0 port 443",
    "$ ./exploit.py --check",
  ];

  const PORTS = [
    ["22/tcp", "ssh", "OPEN"],
    ["80/tcp", "http", "OPEN"],
    ["443/tcp", "https", "OPEN"],
    ["445/tcp", "smb", "FILT"],
  ];

  const SYSCALLS = ["execve", "socket", "connect", "mmap", "read", "ptrace", "sendto"];
  const ART_CHARS = " .o+=*BOX@%&#/^";

  const logs = PACKETS.slice(0, 5);
  let logIdx = 5;
  let lastTick = 0;
  let cpu = 0.3412;
  let mem = 0.5824;
  let hexSeed = 0x4a7f9c13;
  let cmdIdx = 0;
  let typedLen = 0;
  let sysIdx = 0;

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

  function drawReticle(cx, cy, r, color, alpha) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.globalAlpha = alpha;
    ctx.lineWidth = 0.75;
    ctx.strokeRect(Math.round(cx - r) + 0.5, Math.round(cy - r) + 0.5, Math.round(r * 2), Math.round(r * 2));
    ctx.restore();
  }

  function drawLeader(x1, y1, x2, y2, color, alpha) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.globalAlpha = alpha;
    ctx.lineWidth = 0.75;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.restore();
  }

  function draw(now) {
    const { w, h } = stageSize();
    ctx.clearRect(0, 0, w, h);

    if (w < 780 || h < 400) {
      if (!reduced.matches) requestAnimationFrame(draw);
      return;
    }

    if (now - lastTick > 600) {
      lastTick = now;
      cpu = Math.max(0.11, Math.min(0.91, cpu + (Math.random() - 0.49) * 0.09));
      mem = Math.max(0.35, Math.min(0.84, mem + (Math.random() - 0.5) * 0.04));
      hexSeed = (hexSeed * 1664525 + 1013904223) >>> 0;
      sysIdx = (sysIdx + 1) % SYSCALLS.length;
      typedLen += 2;
      if (typedLen > SCREEN_CMDS[cmdIdx].length + 6) {
        typedLen = 0;
        cmdIdx = (cmdIdx + 1) % SCREEN_CMDS.length;
      }
      if (Math.random() < 0.55) {
        logs.shift();
        logs.push(PACKETS[logIdx % PACKETS.length]);
        logIdx++;
      }
    }

    const c = themeColors();
    ctx.save();
    ctx.font = '8.5px "Plex Mono", ui-monospace, monospace';
    ctx.textBaseline = "alphabetic";

    // ================= LEFT EMPTY SIDE =================
    const lx = 26;
    const ly1 = 84;

    // 1. ASCII Workstation PC + Pupil-style Tracking Reticle
    const pcLines = [
      "┌────────────────────┐",
      "│ kaal@nirvana:~     │",
      `│ ${SCREEN_CMDS[cmdIdx].slice(0, Math.min(18, typedLen)).padEnd(18, " ")} │`,
      "│ [ok] pts/0 active  │",
      "└────────┬──┬────────┘",
      "       ┌─┴──┴─┐       ",
      "    [════════════]    ",
    ];
    pcLines.forEach((line, i) => {
      ctx.globalAlpha = i === 2 ? 0.88 : 0.48;
      ctx.fillStyle = i === 2 ? c.ink : c.dim;
      ctx.fillText(line, lx, ly1 + i * 10);
    });

    const curCol = Math.min(18, typedLen);
    const curX = lx + 12 + curCol * 5.1;
    const curY = ly1 + 17;
    if (Math.floor(now / 480) % 2 === 0) {
      ctx.globalAlpha = 0.88;
      ctx.fillStyle = c.accent;
      ctx.fillRect(curX, curY - 4, 4, 7);
    }
    drawReticle(curX + 2, curY, 7, c.ink, 0.6);
    drawLeader(curX + 9, curY, lx + 122, ly1 + 6, c.ink, 0.24);

    const pcMeta = [
      `['pc:node'] ${cpu.toFixed(7)}`,
      `mem:${mem.toFixed(7)}`,
      `pid:1337 tty:pts/0`,
      "None",
    ];
    pcMeta.forEach((line, k) => {
      ctx.globalAlpha = k === 0 ? 0.82 : 0.52;
      ctx.fillStyle = k === 0 ? c.ink : c.dim;
      ctx.fillText(line, lx + 124, ly1 + 6 + k * 9.5);
    });

    // 2. ASCII Dot-Matrix Radar + Tracking Blip (mid-left)
    const ly2 = Math.round(h * 0.44);
    const radCx = lx + 30;
    const radCy = ly2 + 28;
    const radR = 24;
    const sweep = (now * 0.0018) % (Math.PI * 2);

    for (let gy = -radR; gy <= radR; gy += 6) {
      for (let gx = -radR; gx <= radR; gx += 5) {
        const d = Math.hypot(gx, gy);
        if (d > radR) continue;
        const ang = (Math.atan2(gy, gx) + Math.PI * 2) % (Math.PI * 2);
        const delta = (sweep - ang + Math.PI * 2) % (Math.PI * 2);
        const glow = delta < 1.1 ? 1 - delta / 1.1 : 0;
        const ch = d > radR - 4 ? "·" : glow > 0.6 ? ":" : "·";
        ctx.globalAlpha = 0.16 + glow * 0.62;
        ctx.fillStyle = glow > 0.65 ? c.accent : c.ink;
        ctx.fillText(ch, radCx + gx, radCy + gy);
      }
    }

    const blipA = 0.95;
    const bx = radCx + Math.cos(blipA) * 14;
    const by = radCy + Math.sin(blipA) * 14;
    drawReticle(bx, by, 6, c.ink, 0.72);
    drawLeader(bx + 6, by, lx + 68, ly2 + 10, c.ink, 0.24);

    ctx.globalAlpha = 0.82;
    ctx.fillStyle = c.ink;
    ctx.fillText("['net:scan'] 0x7fff5a10", lx + 70, ly2 + 10);
    logs.forEach((line, idx) => {
      ctx.globalAlpha = 0.26 + (idx / logs.length) * 0.56;
      ctx.fillStyle = idx === logs.length - 1 ? c.ink : c.dim;
      ctx.fillText(line, lx + 70, ly2 + 22 + idx * 10);
    });

    // 3. Syscall Trace Stream (lower-left above footer)
    const ly3 = h - 108;
    if (ly3 > ly2 + 86) {
      ctx.globalAlpha = 0.78;
      ctx.fillStyle = c.ink;
      ctx.fillText(`['tty:0'] sys_${SYSCALLS[sysIdx]}()`, lx, ly3);
      ctx.globalAlpha = 0.45;
      ctx.fillStyle = c.dim;
      ctx.fillText(`rax=0x${(hexSeed & 0xffff).toString(16).padStart(4, "0")}  ret=0  pts/0`, lx, ly3 + 12);
    }

    // ================= RIGHT EMPTY SIDE =================
    const rx = w - 246;
    const ry1 = 36;

    // 4. Hex Memory Matrix + Active Pointer Reticle (top-right)
    const activeRow = Math.floor(now / 600) % 5;
    ctx.globalAlpha = 0.82;
    ctx.fillStyle = c.ink;
    ctx.fillText(`['sys:hex'] 0x${(0x7ffd1000 + activeRow * 16).toString(16)}`, rx, ry1);

    for (let r = 0; r < 5; r++) {
      const addr = (0x7ffd1000 + r * 16).toString(16);
      let rowHex = "";
      for (let b = 0; b < 6; b++) {
        const v = ((hexSeed >>> ((r * 5 + b) % 24)) ^ (r * 37 + b * 19)) & 0xff;
        rowHex += v.toString(16).padStart(2, "0") + " ";
      }
      const rowY = ry1 + 14 + r * 11;
      const isHot = r === activeRow;
      ctx.globalAlpha = isHot ? 0.88 : 0.38;
      ctx.fillStyle = isHot ? c.accent : c.dim;
      ctx.fillText(`0x${addr}`, rx, rowY);
      ctx.fillStyle = isHot ? c.ink : c.dim;
      ctx.fillText(rowHex.trim(), rx + 52, rowY);
      if (isHot) {
        drawReticle(rx + 62, rowY - 3, 7, c.ink, 0.58);
      }
    }

    // 5. ASCII Network Topology + Packet Pulse + Port Telemetry (mid-right)
    const ry2 = Math.round(h * 0.4);
    const n1x = rx + 14;
    const n2x = rx + 98;
    const n3x = rx + 184;
    const ny = ry2 + 14;

    ctx.globalAlpha = 0.28;
    ctx.strokeStyle = c.ink;
    ctx.lineWidth = 0.75;
    ctx.beginPath();
    ctx.moveTo(n1x + 14, ny);
    ctx.lineTo(n2x - 14, ny);
    ctx.moveTo(n2x + 14, ny);
    ctx.lineTo(n3x - 14, ny);
    ctx.stroke();

    const t = (now * 0.00055) % 1;
    const px = n1x + 14 + t * (n3x - n1x - 28);
    drawReticle(px, ny, 4, c.accent, 0.85);

    [
      [n1x, "[wan]"],
      [n2x, "[fw]"],
      [n3x, "[box]"],
    ].forEach(([nx, lbl]) => {
      ctx.globalAlpha = 0.65;
      ctx.fillStyle = c.ink;
      ctx.fillText(lbl, nx - 12, ny + 3);
    });

    drawLeader(n3x, ny + 8, rx + 8, ry2 + 34, c.ink, 0.22);

    ctx.globalAlpha = 0.82;
    ctx.fillStyle = c.ink;
    ctx.fillText("['probe:tcp'] 10.10.14.8", rx, ry2 + 38);

    const activePort = Math.floor(now / 900) % PORTS.length;
    PORTS.forEach(([port, svc, state], idx) => {
      const y = ry2 + 50 + idx * 10;
      const isHot = idx === activePort;
      ctx.globalAlpha = isHot ? 0.88 : 0.45;
      ctx.fillStyle = isHot ? c.ink : c.dim;
      ctx.fillText(`${port.padEnd(9, " ")}${svc.padEnd(7, " ")}${state}`, rx, y);
    });

    // 6. SSH Keygen Randomart Box (lower-right above :theme / enter)
    const ry3 = h - 156;
    if (ry3 > ry2 + 96) {
      ctx.globalAlpha = 0.75;
      ctx.fillStyle = c.ink;
      ctx.fillText("['key:ed25519'] SHA256", rx, ry3);
      ctx.globalAlpha = 0.45;
      ctx.fillStyle = c.dim;
      ctx.fillText("+--[ED25519 256]--+", rx, ry3 + 12);
      for (let row = 0; row < 4; row++) {
        let art = "|";
        for (let col = 0; col < 17; col++) {
          const idx = ((hexSeed >>> ((row * 4 + col) % 24)) + row * 3 + col) % ART_CHARS.length;
          art += ART_CHARS[idx];
        }
        art += "|";
        ctx.globalAlpha = row === Math.floor(now / 700) % 4 ? 0.78 : 0.42;
        ctx.fillStyle = row === 1 ? c.accent : c.ink;
        ctx.fillText(art, rx, ry3 + 22 + row * 10);
      }
      ctx.globalAlpha = 0.45;
      ctx.fillStyle = c.dim;
      ctx.fillText("+----[SHA256]-----+", rx, ry3 + 62);
    }

    ctx.restore();
    if (!reduced.matches) requestAnimationFrame(draw);
  }

  resize();
  window.addEventListener("resize", resize);
  requestAnimationFrame(draw);
}
