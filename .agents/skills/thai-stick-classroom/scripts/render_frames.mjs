/**
 * Zero-dependency headless Chrome/Edge CDP frame renderer.
 * Drives window.setFrame(t) inside scene_template.html and pipes JPEG frames
 * straight into ffmpeg stdin to produce scene_raw.mp4 at 1080x1920 30 fps.
 */
import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";

function parseArgs(argv) {
  const args = {};
  for (let i = 2; i < argv.length; i++) {
    const k = argv[i];
    if (k.startsWith("--")) {
      args[k.slice(2)] = argv[i + 1];
      i++;
    }
  }
  return args;
}

function findBrowser() {
  const candidates = [
    "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
    "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  ];
  for (const p of candidates) {
    if (fs.existsSync(p)) return p;
  }
  throw new Error("Could not find Chrome or Edge executable.");
}

function waitForDebugPort(proc, timeoutMs = 15000) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("Timed out waiting for Chrome DevTools URL")), timeoutMs);
    let buf = "";
    const onData = (chunk) => {
      buf += chunk.toString("utf8");
      const m = buf.match(/DevTools listening on (ws:\/\/[^\s]+)/);
      if (m) {
        clearTimeout(timer);
        proc.stderr.off("data", onData);
        resolve(m[1]);
      }
    };
    proc.stderr.on("data", onData);
    proc.once("exit", (code) => {
      clearTimeout(timer);
      reject(new Error(`Browser exited early with code ${code}: ${buf}`));
    });
  });
}

class CDP {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl);
    this.id = 0;
    this.pending = new Map();
    this.ready = new Promise((resolve, reject) => {
      this.ws.addEventListener("open", () => resolve());
      this.ws.addEventListener("error", (e) => reject(e));
    });
    this.ws.addEventListener("message", (ev) => {
      const msg = JSON.parse(ev.data.toString());
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(msg.error.message || JSON.stringify(msg.error)));
        else resolve(msg.result);
      }
    });
  }
  send(method, params = {}) {
    const id = ++this.id;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
  close() {
    try { this.ws.close(); } catch {}
  }
}

async function main() {
  const args = parseArgs(process.argv);
  const templatePath = path.resolve(args.template);
  const timelinePath = path.resolve(args.timeline);
  const outMp4 = path.resolve(args.out);
  const timeline = JSON.parse(fs.readFileSync(timelinePath, "utf8"));

  const width = timeline.width || 1080;
  const height = timeline.height || 1920;
  const fps = timeline.fps || 30;
  const duration = Number(timeline.duration || 12);
  const totalFrames = Math.ceil(duration * fps);

  const browserPath = findBrowser();
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), "thai-stick-cdp-"));

  const chrome = spawn(browserPath, [
    "--headless=new",
    "--disable-gpu",
    "--no-sandbox",
    "--disable-dev-shm-usage",
    "--hide-scrollbars",
    "--mute-audio",
    `--window-size=${width},${height}`,
    "--remote-debugging-port=0",
    `--user-data-dir=${userDataDir}`,
    "about:blank",
  ], { stdio: ["ignore", "ignore", "pipe"] });

  const ff = spawn("ffmpeg", [
    "-y",
    "-f", "image2pipe",
    "-vcodec", "mjpeg",
    "-framerate", String(fps),
    "-i", "-",
    "-c:v", "libx264",
    "-pix_fmt", "yuv420p",
    "-preset", "fast",
    "-crf", "18",
    outMp4,
  ], { stdio: ["pipe", "ignore", "pipe"] });

  let ffErr = "";
  ff.stderr.on("data", (d) => { ffErr += d.toString("utf8"); });

  let cdp = null;
  try {
    const browserWs = await waitForDebugPort(chrome);
    const portMatch = browserWs.match(/:(\d+)\//);
    const listResp = await fetch(`http://127.0.0.1:${portMatch[1]}/json/list`);
    const targets = await listResp.json();
    const pageTarget = targets.find((t) => t.type === "page") || targets[0];
    cdp = new CDP(pageTarget.webSocketDebuggerUrl);
    await cdp.ready;

    await cdp.send("Emulation.setDeviceMetricsOverride", {
      width,
      height,
      deviceScaleFactor: 1,
      mobile: false,
    });
    await cdp.send("Page.enable");
    await cdp.send("Runtime.enable");

    const fileUrl = "file:///" + templatePath.replace(/\\/g, "/");
    await cdp.send("Page.navigate", { url: fileUrl });
    await new Promise((r) => setTimeout(r, 350));

    const initExpr = `window.initScene(${JSON.stringify(timeline)}); true;`;
    await cdp.send("Runtime.evaluate", { expression: initExpr, returnByValue: true });
    await new Promise((r) => setTimeout(r, 150));

    const startTs = Date.now();
    for (let f = 0; f < totalFrames; f++) {
      const t = f / fps;
      await cdp.send("Runtime.evaluate", {
        expression: `window.setFrame(${t.toFixed(4)}); true;`,
        returnByValue: true,
      });
      const shot = await cdp.send("Page.captureScreenshot", {
        format: "jpeg",
        quality: 92,
      });
      const buf = Buffer.from(shot.data, "base64");
      const ok = ff.stdin.write(buf);
      if (!ok) {
        await new Promise((r) => ff.stdin.once("drain", r));
      }
      if (f % 60 === 0 || f === totalFrames - 1) {
        const pct = (((f + 1) / totalFrames) * 100).toFixed(0);
        const elapsed = ((Date.now() - startTs) / 1000).toFixed(1);
        console.log(`[Render] frame ${f + 1}/${totalFrames} (${pct}%) - ${elapsed}s`);
      }
    }
    ff.stdin.end();
    await new Promise((resolve, reject) => {
      ff.once("close", (code) => {
        if (code === 0) resolve();
        else reject(new Error(`ffmpeg exited with ${code}: ${ffErr.slice(-800)}`));
      });
    });
    console.log(`[Render] Done -> ${outMp4}`);
  } finally {
    if (cdp) cdp.close();
    try { chrome.kill(); } catch {}
    try { fs.rmSync(userDataDir, { recursive: true, force: true }); } catch {}
  }
}

main().catch((err) => {
  console.error("[Render] ERROR:", err);
  process.exit(1);
});
