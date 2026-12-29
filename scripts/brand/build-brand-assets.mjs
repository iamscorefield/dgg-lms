// Builds the DGG Academy logo and sign PNGs in docs/brand (logo lockups, landscape, A4, square and story signs with the LMS QR code).
// Run: node scripts/brand/build-brand-assets.mjs <a temp folder>   (needs Google Chrome installed)
import fs from "node:fs";
import { spawn } from "node:child_process";
import { createRequire } from "node:module";
const require = createRequire("C:/Users/deenp/dgg-lms/package.json");
const QR = require("qrcode");
const OUT = "C:/Users/deenp/dgg-lms/docs/brand";
const crest = "data:image/png;base64," + fs.readFileSync("C:/Users/deenp/dgg-lms/public/images/logo-crest.png").toString("base64");
const URL_TXT = "learning.dglobalgrowthfield.com";
const qr = await QR.toDataURL("https://" + URL_TXT, { margin: 1, width: 900, color: { dark: "#2f1652", light: "#ffffff" } });
const MOTTO = "We Raise Talents, Inspired by Growth";
const font = `<link href="https://fonts.googleapis.com/css2?family=Inter:wght@500;700;800;900&display=swap" rel="stylesheet"><style>*{margin:0;box-sizing:border-box}body{font-family:Inter,Arial,sans-serif}</style>`;

const pages = [
  { name: "dgg-academy-logo-horizontal.png", w: 2400, h: 700, transparent: true, html: `${font}
  <div style="width:2400px;height:700px;display:flex;align-items:center;gap:70px;padding:0 80px">
    <img src="${crest}" style="width:560px;height:560px">
    <div><div style="font-size:190px;font-weight:900;color:#512d7c;letter-spacing:-4px;line-height:1">DGG <span style="color:#f2b42c">Academy</span></div>
    <div style="font-size:64px;font-weight:700;color:#512d7c;margin-top:30px;opacity:.85">${MOTTO}</div></div></div>` },
  { name: "dgg-academy-logo-horizontal-white.png", w: 2400, h: 700, transparent: true, html: `${font}
  <div style="width:2400px;height:700px;display:flex;align-items:center;gap:70px;padding:0 80px">
    <img src="${crest}" style="width:560px;height:560px">
    <div><div style="font-size:190px;font-weight:900;color:#fff;letter-spacing:-4px;line-height:1">DGG <span style="color:#f2b42c">Academy</span></div>
    <div style="font-size:64px;font-weight:700;color:#fff;margin-top:30px;opacity:.9">${MOTTO}</div></div></div>` },
  { name: "dgg-academy-sign-landscape.png", w: 3600, h: 2025, html: `${font}
  <div style="width:3600px;height:2025px;background:radial-gradient(circle at 20% 15%,#6b3fa0 0,#512d7c 40%,#2f1652 100%);display:flex;align-items:center;justify-content:space-between;padding:0 220px;position:relative;overflow:hidden">
    <div style="position:absolute;inset:60px;border:10px solid rgba(242,180,44,.55);border-radius:70px"></div>
    <div style="display:flex;flex-direction:column;align-items:flex-start;max-width:2100px">
      <img src="${crest}" style="width:620px;height:620px">
      <div style="font-size:270px;font-weight:900;color:#fff;letter-spacing:-6px;line-height:1;margin-top:40px">DGG <span style="color:#f2b42c">ACADEMY</span></div>
      <div style="font-size:72px;font-weight:600;font-style:italic;color:#f2b42c;margin-top:36px;line-height:1.2">${MOTTO}</div>
      <div style="font-size:78px;font-weight:700;color:#fff;margin-top:70px;background:rgba(255,255,255,.12);padding:28px 56px;border-radius:999px">${URL_TXT}</div>
    </div>
    <div style="display:flex;flex-direction:column;align-items:center">
      <div style="background:#fff;padding:50px;border-radius:60px;box-shadow:0 30px 80px rgba(0,0,0,.35)"><img src="${qr}" style="width:900px;height:900px;display:block"></div>
      <div style="font-size:76px;font-weight:900;color:#fff;margin-top:50px">Scan to join · Scan to learn</div><div style="font-size:56px;font-weight:600;color:#f2b42c;margin-top:16px">You can start with a free course</div>
    </div>
  </div>` },
  { name: "dgg-academy-sign-portrait-A4.png", w: 2480, h: 3508, html: `${font}
  <div style="width:2480px;height:3508px;background:radial-gradient(circle at 30% 10%,#6b3fa0 0,#512d7c 40%,#2f1652 100%);display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;position:relative;padding:0 160px">
    <div style="position:absolute;inset:70px;border:10px solid rgba(242,180,44,.55);border-radius:70px"></div>
    <img src="${crest}" style="width:820px;height:820px">
    <div style="font-size:250px;font-weight:900;color:#fff;letter-spacing:-6px;line-height:1;margin-top:60px">DGG <span style="color:#f2b42c">ACADEMY</span></div>
    <div style="font-size:78px;font-weight:600;font-style:italic;color:#f2b42c;margin-top:50px;line-height:1.2">${MOTTO}</div>
    <div style="background:#fff;padding:44px;border-radius:56px;margin-top:130px;box-shadow:0 30px 80px rgba(0,0,0,.35)"><img src="${qr}" style="width:760px;height:760px;display:block"></div>
    <div style="font-size:84px;font-weight:900;color:#fff;margin-top:50px">Scan to join · Scan to learn</div><div style="font-size:62px;font-weight:600;color:#f2b42c;margin-top:16px">You can start with a free course</div>
    <div style="font-size:84px;font-weight:700;color:#fff;margin-top:40px;background:rgba(255,255,255,.12);padding:26px 60px;border-radius:999px">${URL_TXT}</div>
  </div>` },
  { name: "dgg-academy-sign-square.png", w: 2160, h: 2160, html: `${font}
  <div style="width:2160px;height:2160px;background:radial-gradient(circle at 30% 10%,#6b3fa0 0,#512d7c 40%,#2f1652 100%);display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;position:relative;padding:0 120px">
    <div style="position:absolute;inset:50px;border:8px solid rgba(242,180,44,.55);border-radius:60px"></div>
    <img src="${crest}" style="width:440px;height:440px">
    <div style="font-size:170px;font-weight:900;color:#fff;letter-spacing:-4px;line-height:1;margin-top:40px">DGG <span style="color:#f2b42c">ACADEMY</span></div>
    <div style="font-size:56px;font-weight:600;font-style:italic;color:#f2b42c;margin-top:28px">${MOTTO}</div>
    <div style="background:#fff;padding:36px;border-radius:48px;margin-top:80px;box-shadow:0 30px 80px rgba(0,0,0,.35)"><img src="${qr}" style="width:620px;height:620px;display:block"></div>
    <div style="font-size:64px;font-weight:900;color:#fff;margin-top:40px">Scan to join · Scan to learn</div>
    <div style="font-size:46px;font-weight:600;color:#f2b42c;margin-top:14px">You can start with a free course</div>
    <div style="font-size:58px;font-weight:700;color:#fff;margin-top:40px;background:rgba(255,255,255,.12);padding:20px 48px;border-radius:999px">${URL_TXT}</div>
  </div>` },
  { name: "dgg-academy-sign-story.png", w: 2160, h: 3840, html: `${font}
  <div style="width:2160px;height:3840px;background:radial-gradient(circle at 30% 10%,#6b3fa0 0,#512d7c 40%,#2f1652 100%);display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;position:relative;padding:0 120px">
    <div style="position:absolute;inset:50px;border:8px solid rgba(242,180,44,.55);border-radius:60px"></div>
    <img src="${crest}" style="width:760px;height:760px">
    <div style="font-size:220px;font-weight:900;color:#fff;letter-spacing:-4px;line-height:1;margin-top:70px">DGG <span style="color:#f2b42c">ACADEMY</span></div>
    <div style="font-size:78px;font-weight:600;font-style:italic;color:#f2b42c;margin-top:49px">${MOTTO}</div>
    <div style="background:#fff;padding:36px;border-radius:48px;margin-top:140px;box-shadow:0 30px 80px rgba(0,0,0,.35)"><img src="${qr}" style="width:900px;height:900px;display:block"></div>
    <div style="font-size:86px;font-weight:900;color:#fff;margin-top:70px">Scan to join · Scan to learn</div>
    <div style="font-size:62px;font-weight:600;color:#f2b42c;margin-top:14px">You can start with a free course</div>
    <div style="font-size:76px;font-weight:700;color:#fff;margin-top:70px;background:rgba(255,255,255,.12);padding:20px 48px;border-radius:999px">${URL_TXT}</div>
  </div>` },
];

const dir = process.argv[2];
const chrome = spawn("C:/Program Files/Google/Chrome/Application/chrome.exe", ["--headless=new","--remote-debugging-port=9340",`--user-data-dir=${dir}/cdp-brand`,"about:blank"], { stdio: "ignore" });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
try {
  let targets;
  for (let i = 0; i < 40; i++) { try { targets = await (await fetch("http://127.0.0.1:9340/json")).json(); break; } catch { await sleep(250); } }
  const page = targets.find((t) => t.type === "page");
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((r) => (ws.onopen = r));
  let id = 0; const pending = new Map();
  ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pending.has(d.id)) { pending.get(d.id)(d.result); pending.delete(d.id); } };
  const send = (method, params = {}) => new Promise((r) => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
  await send("Page.enable");
  for (const p of pages) {
    fs.writeFileSync(`${dir}/brand-page.html`, `<!DOCTYPE html><html><head><meta charset="utf-8">${p.html.split("</style>")[0]}</style></head><body>${p.html.split("</style>")[1]}</body></html>`);
    await send("Emulation.setDeviceMetricsOverride", { width: p.w, height: p.h, deviceScaleFactor: 1, mobile: false });
    await send("Emulation.setDefaultBackgroundColorOverride", { color: p.transparent ? { r: 0, g: 0, b: 0, a: 0 } : { r: 255, g: 255, b: 255, a: 1 } });
    await send("Page.navigate", { url: "file:///" + dir.replace(/\\/g, "/") + "/brand-page.html" });
    await sleep(3500);
    await send("Runtime.evaluate", { expression: "document.fonts.ready.then(()=>1)", awaitPromise: true });
    const shot = await send("Page.captureScreenshot", { format: "png", clip: { x: 0, y: 0, width: p.w, height: p.h, scale: 1 } });
    fs.writeFileSync(`${OUT}/${p.name}`, Buffer.from(shot.data, "base64"));
    console.log("wrote", p.name);
  }
  fs.copyFileSync("C:/Users/deenp/dgg-lms/public/images/logo-crest.png", `${OUT}/dgg-academy-logo-crest.png`);
  fs.writeFileSync(`${OUT}/dgg-academy-lms-qr.png`, Buffer.from(qr.split(",")[1], "base64"));
  ws.close();
} finally { chrome.kill(); }
